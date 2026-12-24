// The sample review of 2026-10-23 (docs/LESSONS.md): each bug it found, checked where it was made. Run from
// scripts/agent-test.ts.
//   1. a question about the workspace's own permits went to the forms library and got "I'm not sure"
//   2. one store showed three opening dates (store card, Deadlines, the cost line on Permits)
//   3. Home's badge, "Waiting on you", the chat greeting and "Do this next" disagreed
//   4. a San Jose store's county health permit cited milpitas.gov, and SJ permits cited sjeconomy.com
//   5. the appeal reply read "…, heard by The county environmental health agency."
import { __plansForRecording } from "../src/agent";
import { SAMPLE, type Workspace } from "../src/model";
import { inDays } from "../src/time";
import { openingOf, openingPath, withOpenings, workspaceOpening } from "../src/smart";
import { costToOpen } from "../src/cost";
import { todos, headline } from "../src/doNext";
import { standing } from "../src/feed";
import { FORMS, formById } from "../src/forms/registry";
import { PROOF } from "../src/forms/proof";
import { SAMPLE_WS } from "../src/sample";
import { APPEALS, appealSay, namesBody } from "../src/appeals";
import { denialAppeal, scheduleAppeals } from "../src/finish";
import { approvalRoute, planSplit, planSplitLine, routeOf, takesSaid } from "../src/approvalRoute";
import ROUTES from "../src/forms/filingRoutes.json";
import { channelsFrom } from "../src/channelsRule";
import { ONLINE_FILING } from "../src/onlineFilingWords";
import { B } from "../src/bi";
import { byHand, startsBy, taskKind } from "../src/whiteGlove";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;

const reply = (w: Workspace, text: string, lang: "en" | "zh" = "en") => {
  const p = __plansForRecording.plan({ text }, { lang, current: w });
  return { en: p.reply.text.map(t => t.en).join(" "), zh: p.reply.text.map(t => t.zh).join(""), p };
};

export function reviewFixTests(ok: Ok, eq: Eq) {
  const w = structuredClone(SAMPLE), today = inDays(0);
  const sj = (w.stores ?? []).find(s => s.id === "sanjose")!;
  const open = openingOf(sj, w, today)!;

  console.log("\n# 1. Questions about the workspace's own permits are answered from the workspace");
  for (const q of ["What permits do I still need for San Jose and when will we open?", "What's left?", "what's left to do", "What do I need to do?", "What do we still need?", "还需要哪些许可？", "我还需要做什么？"]) {
    const r = reply(w, q);
    ok(!/not sure|library doesn't have|登记库里还没有/.test(r.en + r.zh), `"${q}" is not answered with "I'm not sure"`, r.en.slice(0, 200));
    // it scans: one summary line, then one short line per permit still to get, then the opening, then the next step
    const first = r.p.reply.text[0], lines = first.en.split("\n"), zl = first.zh.split("\n");
    eq(lines[0], "San Jose, North First St: 2 of 10 done, 1 with the agency, 7 to go.", `"${q}" opens with one summary line`);
    ok(lines.length === 8 && lines.slice(1).every(l => /^[A-Z][^:]+: [a-zO0-9].{0,45}$/.test(l)), `"${q}" then lists the 7, one short line each`, lines);
    ok(lines.includes("Food facility plan check: needs your floor plan and equipment list") && lines.includes("Sign permit: ready, waiting for your approval"), `"${q}" says what each waits on`, lines);
    ok(zl[0] === "圣何塞 North First St 店：10 项中已办好 2 项，1 项在机构审核，还有 7 项。" && zl.length === 8 && zl.includes("食品设施图纸审查：需要您的平面图和设备清单"), `"${q}" the same in Chinese`, zl);
  }
  {
    const r = reply(w, "What's left?"), gap = Math.round((Date.parse(sj.plannedOpen! + "T12:00:00Z") - Date.parse(open + "T12:00:00Z")) / 864e5);
    const fmt = (iso: string, y: boolean) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", ...(y ? { year: "numeric" } : {}) });
    const said = r.p.reply.text[1].en, lead = `Opens around ${fmt(open, true)}, ${gap} days before your ${fmt(sj.plannedOpen!, false)} target.`;
    eq(said.slice(0, lead.length), lead, "the opening says the date and how it sits against the target, plainly");
    // then the range and the step the date hinges on, with where its time comes from (the same estimate as Home)
    ok(/^ Likely [A-Z][a-z]{2} \d{1,2}(, \d{4})? to [A-Z][a-z]{2} \d{1,2}(, \d{4})?\.$/.test(said.slice(lead.length)), "then the likely range", said);
    ok(/^The date depends on the .+\)\.$/.test(r.p.reply.text[2].en), "then the hinge, as its own short paragraph", r.p.reply.text[2].en);
    ok(/^约 .+ 开业，比您定的 .+ 早 \d+ 天。可能在 .+ 至 .+ 之间。$/.test(r.p.reply.text[1].zh) && /^开业日期取决于：.+。$/.test(r.p.reply.text[2].zh), "and in Chinese", r.p.reply.text[1].zh);
    ok(!/where the permits put it|planned:/.test(r.en), "no 'where the permits put it today (planned: …)'");
  }
  for (const q of ["When do we open?", "When will we open?", "什么时候开业？", "What permits do I still need for San Jose and when will we open?"]) {
    const r = reply(w, q);
    const d = new Date(open + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    ok(r.en.includes(d), `"${q}" gives the store card's opening date (${d})`, r.en.slice(0, 300));
    // the stored milestone's Mar 1 is the second date to keep out, unless the live estimate itself lands on Mar 1 (it
    // did on Nov 2, 2026, as today moved: a test pinned to a calendar day must allow for the clock)
    ok((d === "Mar 1, 2027" || !r.en.includes("Mar 1, 2027")) && !/target opening/i.test(r.en), `"${q}" names no second opening date`, r.en);
  }
  const first = todos(w, today)[0];
  ok(reply(w, "What do I need to do?").en.includes(headline(first).en.charAt(0).toLowerCase() + headline(first).en.slice(1)), "the workspace answer's next step is Home's \"Do this next\"");
  const lib = reply(w, "Do I need a seller's permit in Texas?");
  ok(/Texas/.test(lib.en) && !/North First/.test(lib.en), "a requirement question about another place still goes to the forms library", lib.en.slice(0, 200));

  console.log("\n# 2. One opening date per store, from one source");
  eq(openingPath(sj, w, today).landing, open, "the store card's date is openingPath's landing");
  eq(costToOpen(w, { today }).landing, open, "the cost line on Permits shows the same date");
  eq(workspaceOpening(w, today)?.date, open, "Home's opening line shows the same date");
  const ms = withOpenings(w, today).filter(d => d.kind === "milestone");
  eq(ms.map(d => d.date), [open], "Deadlines has one opening milestone, on the same date");
  ok(!SAMPLE.deadlines.some(d => d.id === "dl-open") && !sj.projectedOpen, "the sample keeps no hand-written opening date that could drift");
  const signedUp = { ...w, deadlines: [...w.deadlines, { id: "pv-dl-open", date: "2027-06-15", kind: "milestone" as const, title: { en: "Target opening", zh: "目标开业日" } }] };
  eq(withOpenings(signedUp, today).filter(d => d.kind === "milestone").map(d => d.date), [open], "a stored Target opening milestone is replaced by the permits' date");

  console.log("\n# 3. One count of what needs you");
  const n = todos(w, today).length;
  const s = standing(w, today);
  ok(s.text.en.includes(`${n} things need you`) && s.text.zh.includes(`${n} 项需要您处理`), `the greeting counts ${n}, Home's count`, s.text);
  ok(s.text.en.toLowerCase().includes(headline(first).en.toLowerCase()) && s.text.zh.includes(headline(first).zh), "the greeting's first step is Home's \"Do this next\"", s.text);
  eq(s.approvals, first.kind === "approval" ? [first.a.id] : [], "the greeting's card is that same item");
  ok(!/3 need you/.test(s.text.en) || n === 3, "no fixed \"3 need you\"");
  for (const [q, lang] of [["What's waiting for my approval?", "en"], ["有哪些等我批准？", "zh"]] as const) {
    const r = reply(w, q, lang);
    ok(lang === "en" ? r.en.startsWith(`${n} waiting on you`) : r.zh.startsWith(`${n} 项等您处理`), `"${q}" counts ${n}, like Home`, lang === "en" ? r.en : r.zh);
  }

  console.log("\n# 4. San Jose and Santa Clara County items cite their own agencies");
  const sjForms = FORMS.filter(f => ["SJ", "SCC"].includes(f.where));
  for (const f of sjForms) {
    for (const u of [f.url, f.info, f.proof?.link, f.proof?.read].filter(Boolean) as string[]) {
      const h = new URL(u).hostname;
      ok(/(^|\.)(sanjoseca\.gov|sjpermits\.org|santaclaracounty\.gov|sccgov\.org)$/.test(h), `${f.id} links to its agency (${h})`);
    }
  }
  ok(/deh\.santaclaracounty\.gov/.test(PROOF["scc-health-permit"].read), "the county health permit's quote was read on the county's DEH site");
  const cdtfa = PROOF["ca-cdtfa"];
  ok(/cdtfa\.ca\.gov/.test(cdtfa.read), "the state seller's permit cites the CDTFA, not a city's guide", cdtfa.read);
  const shown = SAMPLE_WS.apps.filter(a => a.official && /^(sj|scc)-/.test(a.official)).map(a => new URL(a.source.url).hostname);
  ok(shown.length >= 5 && shown.every(h => /sanjoseca\.gov$|santaclaracounty\.gov$|sjpermits\.org$/.test(h)), "the sample's Permits table shows only the agencies' own sites", shown);

  console.log("\n# 5. The appeal reply reads as sentences, in English and Chinese");
  for (const ap of APPEALS) {
    const s = appealSay(ap);
    ok(!/, heard by/.test(s.route.en) && !/[a-z,] The [a-z]/.test(s.route.en), `${ap.id}: no capitalized "The" mid-sentence`, s.route.en);
    ok(/^The route: [^]+?\.( Who decides: [a-zA-Z][^]+\.)?$/.test(s.route.en), `${ap.id}: "The route: <name>." and, when the name doesn't say it, "Who decides: <body>."`, s.route.en);
    ok(/^申诉途径：.+。(受理机构：[^：]+。)?$/.test(s.route.zh) && /。$/.test(s.deadline.zh) && /。$/.test(s.next.zh), `${ap.id}: the Chinese reads as sentences`, s.route.zh);
    ok(/\.$/.test(s.deadline.en) && !/\.\./.test(s.deadline.en + s.next.en), `${ap.id}: the deadline and next step end cleanly`, s.deadline.en);
    // who decides is said once: never the body again when the name already names it ("Board of Standards and Appeals")
    const said = namesBody(ap);
    ok(said.en === !/Who decides/.test(s.route.en) && said.zh === !/受理机构/.test(s.route.zh), `${ap.id}: the body is said once`, s.route);
    const core = ap.body.en.split(",")[0].replace(/\s*\([^)]*\)/g, "").replace(/^the\s+/i, "").toLowerCase();
    ok(s.route.en.toLowerCase().split(core).length <= 2, `${ap.id}: no name repeated in the route`, s.route.en);
  }
  eq(appealSay(APPEALS.find(a => a.id === "nyc_bsa_appeal")!).route.en, "The route: Appeal to the NYC Board of Standards and Appeals.", "the BSA route names the Board once");
  const plan = appealSay(APPEALS.find(a => a.id === "ca_health_plan_review")!);
  eq(plan.route.en, "The route: Health plan check rejected (California Retail Food Code). Who decides: the county environmental health agency.", "the reviewed sentence, fixed");
  const r = reply(w, "Our plan check was rejected. Can we appeal?");
  ok(!/heard by The/.test(r.en) && /Who decides: the county environmental health agency\./.test(r.en) && /受理机构：县环境卫生机构。/.test(r.zh), "the agent's appeal reply uses it", r.en);

  console.log("\n# Gap: a denied permit shows its appeal, with the deadline on Deadlines");
  const ws = structuredClone(SAMPLE_WS), denied = ws.apps.find(a => a.filed?.status === "rejected")!;
  ok(!!denied, "the sample has a denied permit");
  const v = denialAppeal(ws, denied, today)!;
  ok(v && v.ap.id === "nyc_bsa_appeal" && !!v.dl && v.dl.verified, "it routes to its appeal, with a confirmed deadline", v && { ap: v.ap.id, dl: v.dl });
  eq(v.dl!.date, inDaysFrom(denied.filed!.decided!, 30), "the deadline is counted by the rule: 30 days from the determination");
  ok(/2 RCNY §1-06\.3\(a\)\(1\)/.test(v.say.deadline.en) && /2 RCNY/.test(v.say.deadline.zh), "it carries the rule's citation, in both languages", v.say.deadline);
  ok(!/\d{4}-\d{2}-\d{2}/.test(v.say.deadline.en + v.say.deadline.zh), "no ISO date in the sentence: the panel's deadline line says the date", v.say.deadline);
  ok(/^Next: /.test(v.say.next.en) && /^下一步：/.test(v.say.next.zh), "and the next step");
  const onCal = scheduleAppeals(ws, today).deadlines.find(d => d.id === v.deadlineId);
  ok(onCal && onCal.date === v.dl!.date && onCal.kind === "due", "the appeal deadline is on Deadlines", onCal);
  ok(denialAppeal(ws, ws.apps.find(a => a.id === "sign")!, today) === null, "a permit that wasn't denied shows no appeal panel");

  console.log("\n# Gap: who files it and how long, on every approval card");
  const sign = SAMPLE_WS.apps.find(a => a.id === "sign")!;
  const rs = approvalRoute({ kind: "file" }, sign)!;
  eq(rs.who.en, "Odelia files online", "the sign permit goes on San José's portal (filing coverage: portal)");
  eq(rs.time?.en, "Average: 2 weeks.", "with the city's published time, from the registry");
  const team = approvalRoute({ kind: "file" }, { official: undefined, est: B("To be confirmed", "待确认") })!;
  ok(team.who.en === "Odelia prepares it and you send it" && !team.time, "a form with no route is prepared for the business to send, and no time is invented", team);
  ok(approvalRoute({ kind: "upload" }) === null, "an upload card is the owner's own step: no route line");
  for (const [form, kind] of Object.entries(ROUTES as Record<string, string>)) if (!["portal", "email", "fax", "mail", "owner", "faxSigned", "emailSigned", "kitReturn", "ownerSigns", "notReady", "specialist", "team"].includes(kind)) ok(false, `${form}: unknown route ${kind}`);
  ok(!rs.steps, "a portal route with no fee on the site lists no step of the person's", rs.steps);

  console.log("\n# M3: route lines for forms abroad, the person's steps, and conservative defaults");
  // an existing US route that Odelia files, where the agency takes its fee on its own site: she files, the person pays
  const llc = approvalRoute({ kind: "file" }, { official: "ca-llc-5", est: undefined })!;
  ok(llc.who.en === "Odelia files online" && !!llc.steps?.some(s => s.en === "You pay the agency's fee on its site" && s.zh.length > 0), "California's foreign LLC: Odelia files online, you pay the fee on the site", llc);
  // gb-food while disabled: never an automatic-filing claim, and it says why
  const gb = approvalRoute({ kind: "file" }, { official: "gb-food", est: undefined })!;
  ok(gb.who.en === "Odelia prepares it and you submit it on the agency's site" && !/Odelia files|Odelia faxes|Odelia mails/.test(gb.who.en), "gb-food: prepared, you submit it on the site", gb);
  ok(!!gb.steps?.some(s => /isn't switched on/.test(s.en)) && gb.steps!.every(s => s.zh.length > 0), "gb-food: says automatic filing isn't switched on, in both languages", gb.steps);
  ok(!/sign|on behalf|authoriz/i.test(JSON.stringify(gb)), "gb-food: claims nothing about its sign-off or on-behalf rule", gb);
  // a form abroad with no route Odelia sends on: a Placetta specialist files it by hand (white glove, the founder 2026-12-04)
  const mx = approvalRoute({ kind: "file" }, { official: "mx-rfc", est: undefined })!;
  ok(mx.who.en === "A Placetta specialist files it for you" && !/Odelia files|Odelia faxes|Odelia mails/.test(mx.who.en) && !mx.steps, "Mexico's RFC: a Placetta specialist files it", mx);
  // missing or unknown route data: conservative, never automatic
  const none = approvalRoute({ kind: "file" }, { official: "no-such-form", est: undefined })!;
  ok(none.who.en === "Odelia prepares it and you send it" && !none.steps, "an unknown form: prepared, you send it", none);
  const blank = approvalRoute({ kind: "file" }, { official: "", est: undefined })!;
  ok(blank.who.en === "Odelia prepares it and you send it", "an empty form id: prepared, you send it", blank);
  ok(routeOf({ official: "__proto__" }) === "team" && routeOf({ official: "constructor" }) === "team", "inherited object keys aren't routes");
  // every form abroad in the route data is either notReady or a kind the card knows; none abroad claims a send today
  const abroad = Object.entries(ROUTES as Record<string, string>).filter(([id]) => (formById(id)?.currency ?? "USD") !== "USD");
  ok(abroad.every(([, k]) => k === "notReady" || k === "specialist"), "forms abroad: notReady (none is switched on) or a Placetta specialist's by hand; none claims Odelia sends it", abroad.filter(([, k]) => k !== "notReady" && k !== "specialist"));

  console.log("\n# M6: the plan card says who acts on what's left, from the route data only");
  const app = (official: string, o: Record<string, unknown> = {}) => ({ official, status: "todo", ...o }) as never;
  const sp = planSplit([app("sj-sign"), app("ca-llc-5"), app("gb-food"), app("mx-rfc"), app("no-such-form"), app("sj-sign", { abstain: true }),
    app("sj-sign", { status: "approved" }), app("x", { yours: "insurance" }), app("sj-sign", { specialist: B("A notary files it", "公证员提交") })]);
  eq(sp, { sends: 2, staff: 1, yours: 3, unsure: 1 }, "portal routes count as Odelia's; a form abroad with no route of its own (mx-rfc) is a Placetta specialist's, by hand; gb-food (not switched on), an unknown form and a local professional's are yours; an abstained step is unsure; approved and owner-only steps aren't counted");
  const line = planSplitLine(sp)!;
  ok(/^Odelia can submit 2 for you once you approve; a Placetta specialist files 1 for you by hand; 3 she prepares for you to send; 1 she can't confirm yet/.test(line.en) && line.zh.includes("2 项") && line.zh.includes("快哉专员") && line.zh.includes("3 项") && line.zh.includes("1 项"), "the line says it in both languages", line);
  ok(!/automatic|guarantee|ready to open|save|hours|%/i.test(line.en), "no automation, savings, readiness or percentage claim", line.en);
  ok(planSplitLine(planSplit([app("sj-sign", { status: "approved" })])) === null, "nothing open: no line");
  eq(planSplit([app("gb-food")]), { sends: 0, staff: 0, yours: 1, unsure: 0 }, "gb-food alone: never counted as Odelia's");

  console.log("\n# M5: the three GOV.UK services say the person submits them; nothing claims automatic filing");
  for (const id of ["gb-incorporate", "gb-vat", "gb-paye"]) {
    const r = approvalRoute({ kind: "file" }, { official: id, est: undefined })!;
    ok(r.who.en === "Odelia prepares it and you submit it on the agency's site" && !!r.steps?.some(x => /isn't switched on/.test(x.en)), `${id}: prepared, you submit it, not switched on`, r);
    ok(!r.steps?.some(x => /pay the agency's fee/.test(x.en)), `${id}: no fee step while it isn't switched on`, r.steps);
  }
  eq(planSplit([app("gb-incorporate"), app("gb-vat"), app("gb-paye")]), { sends: 0, staff: 0, yours: 3, unsure: 0 }, "the plan card counts all three as the person's");

  // the agency's time on its own line: a length of time after "Usually takes", the agency's own sentence as it is
  eq([["About 3 weeks", "约 3 周"], ["5 days", "5 天"], ["Up to 30 days", "最长 30 天"], ["Often issued the same day.", "通常当天签发。"], ["The Department doesn't publish a processing time.", "该部门未公布处理时间。"], ["Usually within 10 days", "通常 10 天内"]].map(([en, zh]) => takesSaid(B(en, zh))),
    [B("Usually takes about 3 weeks", "通常需要约 3 周"), B("Usually takes 5 days", "通常需要 5 天"), B("Usually takes up to 30 days", "通常需要最长 30 天"), B("Often issued the same day.", "通常当天签发。"), B("The Department doesn't publish a processing time.", "该部门未公布处理时间。"), B("Usually within 10 days", "通常 10 天内")], "an agency's time reads as a sentence");

  console.log("\n# White glove: the queue shows when a specialist starts, marked from 40 minutes before");
  {
    const t = { kind: "handoff", detail: { white_glove: true, due_at: "2026-12-07T23:00:00Z" } };
    eq(taskKind(t), "white_glove", "a white-glove handoff is its own kind in the queue");
    eq(taskKind({ kind: "handoff", detail: null }), "handoff", "any other handoff is a handoff");
    const early = startsBy(t, Date.parse("2026-12-07T12:00:00Z"))!, soon = startsBy(t, Date.parse("2026-12-07T22:30:00Z"))!, due = startsBy(t, Date.parse("2026-12-08T00:00:00Z"))!;
    ok(!early.soon && early.text.en === "start by Mon 6:00 PM ET" && early.text.zh.includes("前开始"), "hours before: when to start, New York time", early);
    ok(soon.soon && soon.text.en === "start by Mon 6:00 PM ET", "30 minutes before: marked", soon);
    ok(due.soon && due.text.en === "start now" && due.text.zh === "立即开始" && !/late/i.test(due.text.en), "at the time: start now, never a count of lateness", due);
    eq(startsBy({ detail: { white_glove: true } }), null, "no due time, no claim of one");
    eq(startsBy({ detail: { due_at: "2026-12-07T23:00:00Z" } }), null, "only a white-glove task shows it");
    // who has it, on the owner's card: until 2026-12-24 a specialist's filing read "With Placetta for a check, sent by you"
    const who = (...kinds: string[]) => byHand({ channel: "team", agent_log: kinds.map(kind => ({ kind })) });
    ok(who("check", "white_glove") && who("handoff", "white_glove") && who("needs_you", "take_over") && who("as_agent"), "a specialist files it, sends it as the business's agent, or took it over");
    ok(!who("white_glove", "needs_you") && !who("needs_you", "you_sent") && !who("wet_signature") && !who("handoff") && !who(), "the owner's to send, or sent by them, isn't");
    ok(!byHand({ channel: "portal", agent_log: [{ kind: "white_glove" }] }) && !byHand({ agent_log: null }), "a filing on the agency's site is Odelia's");
  }

  console.log("\n# Gap: channels that aren't set up show nothing to press");
  eq(channelsFrom(null, null), { talk: false, interpreter: false, rehearse: false, calls: false, texts: false, imessage: false }, "with no answer, nothing is set up");
  eq(channelsFrom({ talk: true, interpreter: false, rehearse: true }, { configured: true, voice: false, sms: true, imessage: false }), { talk: true, interpreter: false, rehearse: true, calls: false, texts: true, imessage: false }, "each channel from its own credentials");
  ok(!channelsFrom(null, { configured: false, voice: true, sms: true, imessage: true }).calls, "a line that isn't configured has no calls, whatever else it says");

  console.log("\n# Online filing: every state in both languages, asleep included (wakes on demand)");
  eq(Object.keys(ONLINE_FILING).sort(), ["asleep", "down", "live", "not_set_up", "off"], "every state the file function says");
  for (const [k, v] of Object.entries(ONLINE_FILING)) {
    ok(v.short.en.length > 10 && v.long.en.length > 20 && /[一-鿿]/.test(v.short.zh) && /[一-鿿]/.test(v.long.zh), `${k}: said in English and Chinese`, v);
  }
  ok(/asleep/i.test(ONLINE_FILING.asleep.short.en) && /wakes on demand/i.test(ONLINE_FILING.asleep.short.en) && /休眠/.test(ONLINE_FILING.asleep.short.zh) && /唤醒/.test(ONLINE_FILING.asleep.short.zh), "asleep says it sleeps and wakes on demand", ONLINE_FILING.asleep.short);
  ok(ONLINE_FILING.asleep.live && ONLINE_FILING.live.live && !ONLINE_FILING.down.live, "asleep still files online: no paused banner");
  // when online filing isn't live our team files it, as the file function does (weSaidWeFile): never the owner's to send
  for (const [k, v] of Object.entries(ONLINE_FILING)) if (k !== "live") ok(/Placetta (team|specialist)/.test(v.long.en) && /快哉(团队|专员)/.test(v.long.zh) && !/you to send|yourself/.test(v.long.en) && !/您自行/.test(v.long.zh), `${k}: our team files it`, v.long);
  ok(/another way/.test(ONLINE_FILING.asleep.long.en) && /其他方式/.test(ONLINE_FILING.asleep.long.zh), "asleep says what happens if it doesn't wake", ONLINE_FILING.asleep.long);
}
const inDaysFrom = (iso: string, n: number) => new Date(Date.parse(iso + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
