/* Whose turn each license is, and the one step the Licenses page leads with (src/turn.ts, Dec 9).

   The fixture is the founder's own hot pot plan as production held it on 2026-12-09 (ids and statuses, no answers): the
   EIN with every answer in and one row, "Company formed", that comes from the LLC's articles, which were not started.
   The drawer read "1 document still needed" and the list put the EIN under Needs you and the articles last.
   npm run test:turn */
import { B } from "../src/bi";
import type { Application, Approval, Deadline } from "../src/model";
import { docsMissing, focus, ledger, ledgerCounts, LEDGER_KEYS, nextLine, shownStatus, stepRow, stepSay, waitLine, waitsOn } from "../src/turn";

let pass = 0, fail = 0;
const ok = (c: unknown, m: string, d?: unknown) => { if (c) { pass++; console.log("ok   " + m); } else { fail++; console.log("FAIL " + m + (d === undefined ? "" : " " + JSON.stringify(d))); } };
const eq = (a: unknown, b: unknown, m: string) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

const app = (id: string, en: string, zh: string, status: Application["status"], o: Partial<Application> = {}): Application => ({
  id, name: B(en, zh), agency: B("Agency", "机构"), level: "state", status, fees: [], est: B("2 weeks", "2 周"), source: { label: "x.gov", url: "https://x.gov" },
  fields: [], checklist: [], ...o,
});
const dep = (key: string, to: string, en = "Step done", zh = "前一步已完成") => ({ id: "dep-" + key, label: B(en, zh), state: "missing" as const, dep: to });
const doc = (id: string, en: string, zh: string) => ({ id, label: B(en, zh), state: "missing" as const });
const filled = (n: number) => Array.from({ length: n }, (_, i) => ({ id: "f" + i, label: B("Q" + i, "问" + i), value: "answer" }));
const blank = (n: number) => Array.from({ length: n }, (_, i) => ({ id: "b" + i, label: B("Q" + i, "问" + i), value: "" }));

/* the founder's plan, as production held it */
const llc = app("pv-ca-llc-1", "Articles of Organization (California LLC)", "组织章程（加州 LLC）", "todo", { preview: true, fields: blank(11) });
const soi = app("pv-ca-llc-12", "Statement of Information (California LLC)", "信息声明（加州 LLC）", "todo", { preview: true, checklist: [dep("ca-llc-1", llc.id, "Articles filed", "组织章程已提交")] });
const ein = app("pv-irs-ss4", "Application for Employer Identification Number (EIN)", "雇主识别号（EIN）申请", "needs", {
  level: "federal", fields: filled(24), checklist: [dep("entity", llc.id, "Company formed", "公司已成立")],
  next: { en: "Owner supplies LLC name, address, responsible party, member count, dates, signer", zh: "Owner supplies LLC name, address, responsible party, member count, dates, signer" },
});
const sellers = app("pv-ca-cdtfa", "Seller's permit", "销售许可证", "todo", { preview: true, checklist: [dep("ein", ein.id, "EIN issued", "EIN 已签发")] });
const edd = app("pv-ca-edd-de1", "Registration Form for Commercial Employers", "商业雇主登记表", "todo", { preview: true, checklist: [dep("ein", ein.id, "EIN issued", "EIN 已签发"), doc("c0", "Payroll start date", "首次发薪日期"), doc("c1", "Officer list", "负责人名单")] });
const plan = app("pv-oc-plan-check", "Food facility plan check", "食品设施图纸审查", "waiting", { preview: true, critical: true, next: B("The store moved to Newport Beach. Placetta maps the new city's permits", "门店已迁至Newport Beach，快哉将重新梳理当地许可") });
const health = app("pv-oc-health-permit", "Food facility health permit", "食品设施卫生许可证", "waiting", { preview: true, critical: true, checklist: [dep("plan", plan.id, "Approved plan review", "已批准的图纸审查")] });
const city = app("pv-irv-license", "City of Irvine business license", "尔灣市营业执照", "waiting", { preview: true, checklist: [dep("oc-health-permit", health.id), dep("ein", ein.id, "EIN issued", "EIN 已签发")] });
const handler = app("pv-ca-food-handler", "Food handler cards for staff", "员工食品处理员卡", "todo", { preview: true, yours: "certificate", next: B("Your staff earn this themselves with an approved course or exam; Placetta doesn't file it.", "由员工自行通过认可的课程或考试取得，快哉不代为申请。") });
const comp = app("pv-ca-workers-comp", "Workers' compensation insurance", "工伤保险", "todo", { preview: true, yours: "insurance" });
const visa = app("x-visa-us-h1b-1", "H-1B visa, United States", "美国 H-1B 签证", "needs", { fields: [...filled(30), ...blank(38)], checklist: [{ id: "c0", label: B("Form prepared", "表格已准备"), state: "auto" }, doc("c1", "Passport page", "护照资料页"), doc("c2", "Job offer", "录用通知")] });
const corp = app("x-corporation-formation", "Corporation formation in California (Articles of Incorporation)", "在加州设立股份公司（公司章程）", "draft", { fields: [...filled(3), ...blank(8)] });
const apps = [llc, soi, ein, sellers, handler, plan, comp, health, edd, city, visa, corp];
const ws = (o: { apps?: Application[]; approvals?: Approval[]; deadlines?: Deadline[] } = {}) => ({ apps: o.apps ?? apps, approvals: o.approvals ?? [], deadlines: o.deadlines ?? [] });
const today = "2026-12-09";

console.log("# The EIN that waited on the company");
eq(docsMissing(ein).length, 0, "the EIN's one open row comes from another step, so no document is missing");
eq(waitsOn(ein, apps).map(a => a.id), [llc.id], "the EIN waits on the LLC's articles");
eq(shownStatus(ein, apps), "waiting", "with every answer in, the EIN is Waiting, not Needs you");
eq(waitLine(ein, apps)?.en, "Waits on the Articles of Organization (California LLC), not started yet", "it says what it waits on, in English");
eq(waitLine(ein, apps)?.zh, "等组织章程（加州 LLC）完成（尚未开始）", "and in Chinese");
eq(nextLine(ein, apps, "zh"), "等组织章程（加州 LLC）完成（尚未开始）", "the list's next step says it too, over Odelia's English-only line");
eq(nextLine(ein, apps, "en"), "Waits on the Articles of Organization (California LLC), not started yet", "in English as well");
const llcDone = apps.map(a => (a.id === llc.id ? { ...a, status: "approved" as const } : a.id === ein.id ? { ...a, checklist: [{ ...a.checklist[0], state: "done" as const }] } : a));
eq(shownStatus(llcDone.find(a => a.id === ein.id)!, llcDone), "needs", "once the company is formed, the EIN is the owner's again");
eq(waitsOn(llcDone.find(a => a.id === ein.id)!, llcDone).length, 0, "and waits on nothing");

console.log("\n# One step at a time, most urgent first");
const f = focus(ws(), today);
eq(f.steps[0]?.app.id, llc.id, "the page leads with the LLC's articles: everything after the company waits on them");
eq(f.steps[0]?.kind, "start", "its button starts it");
eq(f.steps[0]?.unblocks.map(a => a.id).sort(), [ein.id, soi.id, sellers.id, edd.id, city.id].sort(), "five steps wait on it, down the chain: the EIN, the statement of information, the seller's permit, employer registration and the city license");
ok(/^5 steps wait on it: the Statement of Information, the EIN, the seller's permit and 2 more\./.test(stepSay(f.steps[0]).why.en), "its why line names what waits on it", stepSay(f.steps[0]).why.en);
eq(f.steps.map(s => s.app.id).slice(-2), [handler.id, comp.id], "the staff's own certificates and the insurance come last");
ok(!f.steps.some(s => s.app.id === ein.id || s.app.id === corp.id || s.app.id === plan.id), "nothing waiting on another step, nothing Odelia is preparing and nothing being remapped is the owner's step", f.steps.map(s => s.app.id));
ok(f.waiting.some(a => a.id === ein.id) && f.waiting.some(a => a.id === plan.id) && f.odelia.some(a => a.id === corp.id), "those are counted under the card instead");
eq(f.steps.find(s => s.app.id === visa.id)?.kind, "upload", "the visa's step is its first missing document");
eq(f.steps.find(s => s.app.id === visa.id)?.doc?.id, "c1", "which is the passport page, not the form Placetta prepares");

const card: Approval = { id: "ap1", kind: "file", app: visa.id, title: B("File it", "提交"), does: [], action: B("File", "提交") };
eq(focus(ws({ approvals: [card] }), today).steps.slice(0, 2).map(s => s.app.id), [visa.id, llc.id], "a filing ready for a yes comes first, a two-second step; then the LLC's articles");
// a step on the chain that sets the opening date comes before a quick yes
const crit = apps.map(a => (a.id === city.id ? { ...a, critical: true } : a));
const fc = focus(ws({ apps: crit, approvals: [card] }), today);
eq(fc.steps[0]?.app.id, llc.id, "the opening waits on the city license, which waits on the LLC: the LLC comes first");
eq(fc.steps[1]?.app.id, visa.id, "then the quick yes");
const due: Deadline = { id: "d1", date: "2026-12-14", kind: "due", title: B("Due", "到期"), app: visa.id };
eq(focus(ws({ deadlines: [due] }), today).steps[0]?.app.id, visa.id, "a date within 30 days comes before everything");
eq(focus(ws({ deadlines: [due] }), today).steps[0]?.days, 5, "and says how many days are left");
ok(/^It is due in 5 days\./.test(stepSay(focus(ws({ deadlines: [due] }), today).steps[0]).why.en), "its why line leads with the date");

console.log("\n# Later, and loops");
const key = f.steps[0].key;
eq(focus(ws(), today, [key]).steps.at(-1)?.key, key, "Later puts a step at the end for this visit");
const a1 = app("a1", "First", "一", "needs", { checklist: [dep("a2", "a2")] }), a2 = app("a2", "Second", "二", "needs", { checklist: [dep("a1", "a1")] });
const loop = focus(ws({ apps: [a1, a2] }), today);
ok(Array.isArray(loop.steps), "two steps that wait on each other don't loop", loop.steps.length);

console.log("\n# Odelia's one-language lines");
const odd = app("o1", "City business license", "城市营业执照", "needs", { next: { en: "Call the city first", zh: "Call the city first" }, checklist: [doc("c0", "Lease", "租约")] });
eq(nextLine(odd, [odd], "zh"), "还差 1 份文件：租约", "a line Odelia wrote in English only is said from the record in Chinese");
eq(nextLine(odd, [odd], "en"), "Call the city first", "and stays hers in English");
const both = app("o2", "Sign permit", "招牌许可", "needs", { next: B("Upload the sign drawing", "上传招牌图纸") });
eq(nextLine(both, [both], "zh"), "上传招牌图纸", "a line written in both languages is kept as written");

console.log("\n# Every license on one line (Dec 9, round 2: name, time left, next step)");
{
  const rows = ledger(ws(), today);
  eq(rows.map(r => r.app.id).sort(), apps.map(a => a.id).sort(), "every license is one row, none twice, none left out");
  // the summary over the table (Dec 17): five counts that add up to every license, each license in one place
  const n = ledgerCounts(rows);
  eq(LEDGER_KEYS.reduce((sum, k) => sum + n[k.g], 0), apps.length, "the five counts over the table add up to every license");
  eq(LEDGER_KEYS.map(k => k.g).join(), "done,agency,odelia,waiting,you", "the bar runs from approved to the owner's own turn");
  eq(ledgerCounts([...rows, { ...rows[0], key: "again" }])[rows[0].group], n[rows[0].group], "a license with two steps of the owner's is counted once");
  ok(LEDGER_KEYS.every(k => k.en.trim() && k.zh.trim()), "each count is named in both languages");
  eq(rows[0].app.id, llc.id, "the first row is the step to do now: the LLC's articles");
  ok(rows.every(r => r.now.en.trim() && r.now.zh.trim()), "every row says its next step in both languages", rows.filter(r => !r.now.zh.trim()).map(r => r.app.id));
  const er = rows.find(r => r.app.id === ein.id)!;
  eq([er.group, er.now.en, er.now.zh], ["waiting", "Waits on the Articles of Organization", "等组织章程完成"], "the EIN waits on the articles, said in a few words");
  eq(er.why?.en, "That step isn't started yet", "and why: the articles aren't started");
  const groups = rows.map(r => r.group);
  ok(groups.every((g, i) => i === 0 || ["you", "waiting", "odelia", "agency", "done"].indexOf(g) >= ["you", "waiting", "odelia", "agency", "done"].indexOf(groups[i - 1])), "groups run in order: you, an earlier step, Odelia, the agency, done", groups);
  ok(rows.filter(r => r.group === "you").every(r => r.act && r.step), "each of the owner's rows has its button");
  ok(rows.filter(r => r.group !== "you").every(r => !r.act), "no button where the owner has nothing to do");
  const hr = rows.find(r => r.app.id === handler.id)!;
  ok(hr.now.zh && !/^[A-Za-z ]+$/.test(hr.now.zh), "a line Odelia wrote in English only reads in Chinese from the record", hr.now);
  // dates: the days to a license's nearest date, past ones too; an approved license's date is its renewal
  const lic = app("d1", "Business license", "营业执照", "approved");
  const dl = (id: string, date: string, kind: Deadline["kind"], to: string): Deadline => ({ id, date, kind, app: to, title: B("x", "x") });
  const dr = ledger(ws({ apps: [...apps, lic], deadlines: [dl("x1", "2026-12-04", "due", visa.id), dl("x2", "2027-03-01", "renewal", lic.id), dl("x3", "2026-12-20", "estimate", llc.id)] }), today);
  eq(dr.find(r => r.app.id === visa.id)?.days, -5, "a date already past counts, as days late");
  eq([dr.find(r => r.app.id === lic.id)?.group, dr.find(r => r.app.id === lic.id)?.date], ["done", "2027-03-01"], "an approved license shows its renewal");
  eq(dr.find(r => r.app.id === llc.id)?.date, undefined, "an estimate is not a deadline");
  const rk = (k: string) => stepRow({ key: "k", app: visa, kind: k as never, unblocks: [], opening: false, empty: 3, doc: { id: "c", label: B("Signed lease", "已签租约") } });
  eq(rk("upload").now.en, "Upload the signed lease", "an upload names the document");
  eq(rk("answer").now.en, "Answer 3 questions", "answers say how many");
  ok(["approve", "pay", "upload", "answer", "go", "start", "specialist"].every(k => rk(k).now.en.length <= 44 && rk(k).act.en.length <= 14), "every step's line and button stay short");
  // a row never says one thing twice: Odelia's row read "Odelia is preparing it" over "Odelia is finishing it" (Dec 9)
  const busy = app("x-busy", "Employer payroll tax registration", "雇主工资税登记", "draft", { next: B("Odelia is finishing it. No fee", "Odelia 正在完成填写，无需费用") });
  const or = ledger(ws({ apps: [...apps, busy] }), today).find(r => r.app.id === busy.id)!;
  eq([or.group, or.now.en, or.why?.en], ["odelia", "Odelia is finishing it", "Then you approve it"], "Odelia's row: what she is doing, then what comes to the owner");
  const twice = (r: { now: { en: string }; why?: { en: string } }) => !!r.why && /^odelia\b/i.test(r.now.en) && /^odelia\b/i.test(r.why.en);
  ok(!ledger(ws({ apps: [...apps, busy] }), today).some(twice), "no row says what Odelia does twice");
  const card = stepRow({ key: "k", app: handler, kind: "staff", unblocks: [], opening: false, empty: 0, person: true, doc: { id: "p1", label: B("C. Ortiz", "C. Ortiz") } });
  eq([card.now.en, card.why?.en, card.act.en], ["C. Ortiz must get their own card", "Upload it once they have it", "Upload"], "a staff card names who gets it, and the owner's part");
  // filed: next year's renewal is not its date (the sample's tax certificate under review read "Dec 7, 2027"), and the
  // line under it says when the agency should decide; a long typical time is left out, not cut off
  const btc = app("x-btc", "Business Tax Certificate", "营业税证书", "review", { est: B("If you pay during registration, the account activates in 2 to 3 business days; otherwise the invoice is mailed within 5 to 10 business days.", "登记时付款的，账户在 2 至 3 个工作日内激活；否则账单在 5 至 10 个工作日内寄出。") });
  const filedRows = (dls: Deadline[]) => ledger(ws({ apps: [...apps, btc], deadlines: dls }), today).find(r => r.app.id === btc.id)!;
  const fr = filedRows([dl("b1", "2026-12-21", "estimate", btc.id), dl("b2", "2027-12-07", "renewal", btc.id)]);
  eq([fr.group, fr.date, fr.now.en, fr.why?.en, fr.why?.zh], ["agency", undefined, "The agency is reviewing it", "Decision expected Dec 21", "预计12月21日出结果"], "a filed license: no date of its own, and when the agency should decide");
  eq(filedRows([dl("b1", "2026-12-01", "estimate", btc.id)]).why?.en, "Decision was expected Dec 1", "a decision past its expected date says so");
  eq(filedRows([]).why, undefined, "with no expected date, a typical time too long for one line is left out");
  ok(ledger(ws(), today).every(r => !r.why || r.why.en.length <= 60), "no row's second line runs past a short line", ledger(ws(), today).filter(r => r.why && r.why.en.length > 60).map(r => r.why!.en));
  // the overview shows each row's status beside its line, so no line repeats the status (Dec 9): an approved license
  // says what comes after ("Issued. First sales tax return later this year"), a denied one what to do and who said no
  const issued = app("x-seller", "Seller's permit", "卖家许可证", "approved", { next: B("Issued. First sales tax return later this year", "已签发，年内需提交首次销售税申报") });
  const plain = app("x-plain", "Health permit", "卫生许可证", "approved");
  const turned = app("x-den", "Sign permit", "招牌许可", "needs", { filed: { status: "rejected" } as never, next: B("Denied by the Department of Buildings. Appeal or fix and file again", "被纽约市建筑局驳回：上诉，或修改后重新提交"), fields: filled(2) });
  const ov = ledger(ws({ apps: [...apps, issued, plain, turned] }), today), rowOf = (x: Application) => ov.find(r => r.app.id === x.id)!;
  eq([rowOf(issued).now.en, rowOf(issued).now.zh], ["First sales tax return later this year", "年内需提交首次销售税申报"], "an approved license says what comes after, in its own words");
  eq([rowOf(plain).now.en, rowOf(plain).now.zh], ["Nothing to do now", "目前无需操作"], "an approved license with nothing after says so");
  eq([rowOf(turned).group, rowOf(turned).now.en, rowOf(turned).why?.en, rowOf(turned).why?.zh], ["you", "Fix and file again, or appeal", "Denied by the Department of Buildings", "被纽约市建筑局驳回"], "a denied license: what to do about it, and who said no");
  ok(ov.every(r => !/^(Approved|Denied|In review|Preparing|Waiting|Not started|Needs you|Ready to file)$/.test(r.now.en)), "no row's line is only its status again", ov.map(r => r.now.en));
}

console.log(`\nturn: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
