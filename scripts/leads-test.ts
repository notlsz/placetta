/* Finding customers (src/leadgen): the adjacent-business map, the lead records and their score, and Odelia's three
   tools end to end. Run: npm run test:leads

   The measure is sales, so the tests follow a lead to one: found with its source, drafted, approved by the owner,
   followed up on its date, won with what it was worth, and the next search reordered by that. And the lines that must
   hold: a private person is never a row, a contact is only what the business publishes, nothing is sent without a yes. */
import { GENERAL, KINDS, leadPlan, TRADES, tradeOf } from "../src/leadgen/adjacent";
import { checkLead, leadsDue, leadStats, MAX_LEADS, moveLead, nextOf, planFor, saveLeads, stageOf, type Lead } from "../src/leadgen/leads";
import { makeTools, READ_ONLY, rules, type Made, type X } from "../src/live";
import { dropApproval, normalizeState } from "../src/core";
import { same, type Workspace } from "../src/model";
import { TOOL_SCOPES } from "../src/security/policy";
import { changes, ACTIONS } from "../src/autonomy";
import { groupOf, groupsFor } from "../src/toolIntent";
import { BUILTIN } from "../src/skills";
import { ideas } from "../src/ideas.ts";

let fails = 0, n = 0;
const ok = (cond: unknown, m: string, extra?: unknown) => { n++; if (cond) console.log("ok  ", m); else { console.error("FAIL", m, extra === undefined ? "" : JSON.stringify(extra).slice(0, 700)); fails++; } };
const eq = (a: unknown, b: unknown, m: string) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

/* ---------------- the map ---------------- */

// the founder's example, word for word: a furniture store finds its leads through the trades that meet the buyer first
const fur = leadPlan("Furniture store", "Los Angeles");
eq(fur.trade, "furniture", "a furniture store is in the furniture trade");
for (const k of ["interior-designers", "home-builders", "remodelers", "real-estate-agents"]) ok(fur.adjacent.some(a => a.id === k), `furniture: ${k} is an adjacent business`);
ok(fur.signals.some(s => s.id === "building-permits"), "furniture: a building permit just issued is a signal");
ok(fur.adjacent.every(a => a.search.every(q => !/\{/.test(q))) && fur.signals.every(s => s.search.every(q => !/\{/.test(q))), "every search has its city filled in");
ok(fur.adjacent.some(a => a.search.some(q => /Los Angeles/.test(q))), "the searches name the business's city");

// the ten sectors of scripts/sector-accounts-test.ts, as their accounts describe themselves
const SECTORS: [string, string][] = [["Online store selling toys and lingerie", "ecommerce"], ["Restaurant", "restaurant"], ["Milk tea shop", "milk-tea"], ["Hot pot restaurant", "hot-pot"], ["Bakery", "bakery"],
  ["Furniture showroom", "furniture"], ["Toy and lifestyle retail store", "toys-gifts"], ["Import warehouse", "wholesale"], ["Nail salon", "salon"], ["Asian grocery store", "grocery"]];
for (const [what, id] of SECTORS) eq(tradeOf(what).id, id, `"${what}" is ${id}`);
for (const [what, id] of [["家具店", "furniture"], ["奶茶店", "milk-tea"], ["火锅店", "hot-pot"], ["美甲店", "salon"], ["跨境电商", "ecommerce"], ["进口批发", "wholesale"], ["烘焙坊", "bakery"], ["超市", "grocery"]] as const) eq(tradeOf(what).id, id, `"${what}" is ${id}`);
// words inside other words, and two trades in one line
eq(tradeOf("Spanish restaurant").id, "restaurant", "a Spanish restaurant is a restaurant, not a spa");
eq(tradeOf("Restaurant supply company").id, "wholesale", "restaurant supply is wholesale, not a restaurant");
eq(tradeOf("Marketing agency").id, "services", "a marketing agency is a service, not a market");
eq(tradeOf("Office chairs").id, "general", "chairs is not hair");
eq(tradeOf("Seafood restaurant").id, "restaurant", "a seafood restaurant is a restaurant");
const unknown = leadPlan("Dog walking", "Austin");
ok(unknown.general && unknown.adjacent.length >= 2, "a business the map doesn't hold still gets the method, and says it is general");
eq(tradeOf("").id, GENERAL.id, "no description is the general plan");

// every entry is complete, in both languages, in the product's voice
const ids = new Set<string>();
for (const t of [...TRADES, GENERAL]) {
  ok(!ids.has(t.id), `trade id ${t.id} is unique`); ids.add(t.id);
  ok(t.adjacent.length >= 3 && t.signals.length >= 1, `${t.id}: at least three adjacent businesses and a signal`);
  ok(t.adjacent.some(a => a.role === "buyer") || t.id === "restaurant" || t.adjacent.some(a => a.heat === 3), `${t.id}: something can buy or refer within weeks`);
  ok(new Set(t.adjacent.map(a => a.id)).size === t.adjacent.length, `${t.id}: no adjacent kind twice`);
  for (const a of t.adjacent) {
    const texts = [a.name, a.why, a.offer, a.find, t.name, t.buyer, t.moment];
    if (!texts.every(x => x.en.trim() && x.zh.trim() && /[一-鿿]/.test(x.zh))) ok(false, `${t.id}/${a.id}: every line in English and Chinese`);
    if (texts.some(x => /—| · |•/.test(x.en + x.zh))) ok(false, `${t.id}/${a.id}: no em dash or dot separator`);
    if (!a.search.length || ![1, 2, 3].includes(a.heat)) ok(false, `${t.id}/${a.id}: a search and a heat`);
    // the people it names are businesses: nobody is told to list home buyers or residents
    if (/home ?buyers?|new movers?|residents|households/i.test(a.name.en)) ok(false, `${t.id}/${a.id}: an adjacent kind is a business, not a household`);
  }
}
// one id, one kind: a lead's label never comes from another trade's entry of the same name
{ const seen = new Map<string, unknown>(); let clash = "";
  for (const t of [...TRADES, GENERAL]) for (const a of t.adjacent) { if (seen.has(a.id) && seen.get(a.id) !== a) clash = a.id; seen.set(a.id, a); }
  eq(clash, "", "an id shared by two trades is the same entry"); }
ok(TRADES.every(t => String(t.match) !== "/$^/") && TRADES.every(t => t.adjacent.every(Boolean) && t.signals.every(Boolean)), "every trade in the data has its matcher, and every id it lists exists");
ok(Object.keys(KINDS).length >= 30, "the map holds at least thirty kinds of adjacent business", Object.keys(KINDS).length);

// what closed reorders the search
const before = leadPlan("Furniture store", "LA").adjacent.map(a => a.id);
const after = leadPlan("Furniture store", "LA", { "real-estate-agents": { reached: 4, won: 2, value: 9000 }, "interior-designers": { reached: 6, won: 0, value: 0 } }).adjacent.map(a => a.id);
eq(after[0], "real-estate-agents", "the kind that has sold comes first next time");
ok(after.indexOf("interior-designers") > after.indexOf("home-builders"), "a kind reached five times with no sale drops below the untried ones");
ok(before[0] !== "real-estate-agents", "and it did not start there");

/* ---------------- a lead ---------------- */

const good = { name: "Marlowe Interiors", kind: "interior-designers", why: "Portfolio shows three whole-home projects finished this autumn", source: "https://marloweinteriors.example/portfolio?utm_source=x", website: "https://www.marloweinteriors.example", contact: "studio@marloweinteriors.example", contact_source: "https://marloweinteriors.example/contact", where: "Pasadena, CA" };
const c0 = checkLead(good);
ok("lead" in c0 && c0.lead.role === "partner" && c0.lead.heat === 3 && !!c0.lead.offer, "a lead takes its role, heat and offer from its kind");
ok("lead" in c0 && c0.lead.source === "https://marloweinteriors.example/portfolio", "tracking tails are dropped from the source");
for (const [bad, why] of [
  [{ ...good, source: "" }, /source must be the https/], [{ ...good, source: "http://marloweinteriors.example" }, /source must be the https/],
  [{ ...good, why: "" }, /why is required/], [{ ...good, name: "" }, /name is required/],
  [{ ...good, contact_source: "" }, /contact needs contact_source/],
  [{ ...good, name: "Homeowners at 12 Elm Street" }, /private person or household/], [{ ...good, name: "The Chen family" }, /private person or household/],
  [{ ...good, name: "New home buyers in Irvine" }, /private person or household/], [{ ...good, name: "刚买房的业主" }, /private person or household/],
  [{ ...good, role: "person" }, /private person or household/],
  [{ ...good, name: "People who just bought a home in Pasadena" }, /private person or household/], [{ ...good, name: "Recently remodeled homes on Oak Ave" }, /private person or household/],
  [{ ...good, name: "Renters at 200 Main" }, /private person or household/],
  [{ ...good, why: "SSN 123-45-6789 on file" }, /ID or card number/],
] as const) { const r = checkLead(bad); ok("refused" in r && why.test(r.refused), `refused: ${String(why).slice(1, 28)}`, r); }
ok("lead" in checkLead({ ...good, contact: "", contact_source: "" }), "a lead with no contact is still a lead");
for (const nm of ["Chen Family Dental", "Resident Property Management", "Couples Retreat Spa", "Individual Fitness Studio", "家庭服务公司"]) ok("lead" in checkLead({ ...good, name: nm }), `"${nm}" is a business`);

const NOW = "2026-12-03T15:00:00.000Z";
let ws: Workspace = { ...normalizeState("Harbor Home", {}), business: same("Harbor Home"), meta: { what: "Furniture store", city: "Los Angeles" } };
const s1 = saveLeads(ws, [good, { ...good, name: "Marlowe Interiors LLC" }, { ...good, name: "Other name", website: "https://marloweinteriors.example/about" },
  { name: "Tern Homes", kind: "home-builders", why: "Opening a 42-home community in spring", source: "https://ternhomes.example/communities" }, { ...good, name: "The Park family" }], NOW);
eq(s1.saved.map(l => l.name), ["Marlowe Interiors", "Tern Homes"], "the same business is saved once, by name or by website");
eq([s1.already.length, s1.refused.length], [2, 1], "the repeats and the household are reported, not saved");
ws = s1.ws;
eq(ws.leads!.map(l => l.id), ["lead-1", "lead-2"], "leads are numbered");
eq(ws.leads![1].role, "buyer", "a builder buys; a designer refers");
ok(leadsDue(ws, "2026-12-03").length === 2 && leadsDue(ws, "2026-12-02").length === 0, "a new lead is due a first message the day it is found");

// the business's own records say what it is, in order: sign-up, what it sells, then its name
{ const base = normalizeState("Moonleaf Tea", {});
  eq(planFor({ ...base, business: same("Moonleaf Tea") }).trade, "milk-tea", "with nothing else on file, the name says tea");
  eq(planFor({ ...base, business: same("Moonleaf Tea"), meta: { what: "Furniture store" } }).trade, "furniture", "what it said at sign-up comes before its name");
  eq(planFor({ ...base, business: same("Harbor Holdings LLC"), facts: [{ id: "f", group: "operations", label: { en: "What you sell", zh: "销售内容" }, value: same("Nail salon"), source: same("You") }] }).trade, "salon", "what it says it sells is read");
  eq(planFor({ ...base, business: same("Harbor Holdings LLC") }).general, true, "a name that says nothing is the general plan"); }
// stages
const L = (id: string) => ws.leads!.find(l => l.id === id) as Lead;
ok("error" in moveLead(ws, "lead-9", { stage: "won" }, NOW), "an unknown lead is refused");
ok("error" in moveLead(ws, "lead-1", { stage: "won" }, NOW), "won needs what the sale was worth");
ok("error" in moveLead(ws, "lead-1", { stage: "drafted" }, NOW), "drafted needs the message's approval card");
// a draft waiting for the owner
ws = { ...ws, approvals: [{ id: "ap-msg-1", kind: "send", title: same("Message to Marlowe Interiors"), does: [], action: same("Approve & send") }] };
ws = (moveLead(ws, "lead-1", { stage: "drafted", approval: "ap-msg-1" }, NOW) as { ws: Workspace }).ws;
eq(stageOf(L("lead-1"), ws), "drafted", "a lead with a message waiting is a draft");
ok("error" in moveLead(ws, "lead-1", { stage: "contacted" }, NOW), "it can't be marked contacted while the owner hasn't approved");
ok(nextOf(L("lead-1"), ws) === undefined && leadStats(ws).reached === 0, "a draft is not a contact, and nothing is due on it");
// the owner approves: it is contacted, and the follow-up is three days on
ws = dropApproval("ap-msg-1")(ws);
eq(stageOf(L("lead-1"), ws), "contacted", "approved by the owner: contacted");
eq(nextOf(L("lead-1"), ws)?.date, "2026-12-06", "the follow-up is dated three days on");
eq(leadStats(ws).reached, 1, "it counts as reached");
ok(leadsDue(ws, "2026-12-05").every(d => d.lead.id !== "lead-1") && leadsDue(ws, "2026-12-06").some(d => d.lead.id === "lead-1"), "it is due on that day, not before");
// the list is still there after the workspace is saved and loaded (every server run loads it this way)
eq(normalizeState("Harbor Home", JSON.parse(JSON.stringify(ws))).leads?.map(l => l.id), ws.leads?.map(l => l.id), "the leads survive a save and a load");
// no answer: three follow-ups, on day 3, 7 and 14, each a draft the owner approves; then the lead rests
{ let w = ws; const at = (d: string) => `${d}T15:00:00.000Z`;
  const followUp = (k: number, on: string) => {
    w = { ...w, approvals: [...w.approvals, { id: `ap-f${k}`, kind: "send" as const, title: same("Follow-up"), does: [], action: same("Approve & send") }] };
    w = (moveLead(w, "lead-1", { approval: `ap-f${k}` }, at(on)) as { ws: Workspace }).ws;
    const waiting = stageOf(w.leads!.find(l => l.id === "lead-1")!, w);
    w = dropApproval(`ap-f${k}`)(w);
    return waiting; };
  const one = () => w.leads!.find(l => l.id === "lead-1")!;
  eq(followUp(1, "2026-12-06"), "drafted", "a follow-up is a draft waiting for the owner, like the first message");
  eq([stageOf(one(), w), one().followUps, nextOf(one(), w)?.date], ["contacted", 1, "2026-12-10"], "after the first follow-up (day 3) the second is due four days on (day 7)");
  ok(leadsDue(w, "2026-12-09").every(d => d.lead.id !== "lead-1"), "and it is not due again the next morning");
  followUp(2, "2026-12-10");
  eq([one().followUps, nextOf(one(), w)?.date, nextOf(one(), w)?.what.en], [2, "2026-12-17", "Last follow-up: one line, and say it is the last"], "the third is due seven days on (day 14), and it is the last");
  followUp(3, "2026-12-17");
  eq([one().followUps, nextOf(one(), w)], [3, undefined], "after three follow-ups the lead rests: nothing more is due");
  ok(leadsDue(w, "2027-06-01").every(d => d.lead.id !== "lead-1") && stageOf(one(), w) === "contacted" && leadStats(w).reached === 1, "it is never due again, and still counts once as reached");
  const back = (moveLead(w, "lead-1", { stage: "replied" }, at("2026-12-20")) as { ws: Workspace }).ws.leads!.find(l => l.id === "lead-1")!;
  ok(back.followUps === undefined && back.next?.date === "2026-12-21", "a late answer starts it again: answer the next day");
  // the owner reached out themselves: the same three follow-ups
  let h: Workspace = { ...ws, approvals: [], closed: [], leads: [{ ...ws.leads![0], id: "lead-9", stage: "found", approval: undefined, reached: undefined }] };
  h = (moveLead(h, "lead-9", { stage: "contacted" }, at("2026-12-03")) as { ws: Workspace }).ws;
  for (const [k, on] of [[1, "2026-12-06"], [2, "2026-12-10"], [3, "2026-12-17"]] as [number, string][]) {
    h = { ...h, approvals: [{ id: `ap-h${k}`, kind: "send" as const, title: same("Follow-up"), does: [], action: same("Approve & send") }] };
    h = dropApproval(`ap-h${k}`)((moveLead(h, "lead-9", { approval: `ap-h${k}` }, at(on)) as { ws: Workspace }).ws); }
  const nine = h.leads!.find(l => l.id === "lead-9")!;
  ok(nine.followUps === 3 && nextOf(nine, h) === undefined, "a lead the owner wrote to themselves gets the same three, then rests"); }
// a draft taken back is not a contact
{ let w2: Workspace = { ...ws, closed: ws.closed.map(a => ({ ...a, withdrawn: { at: NOW, why: same("changed") } })) };
  eq(stageOf(w2.leads![0], w2), "found", "a draft that was taken back was never sent"); w2 = w2; }
// replied, quoted, won
ws = (moveLead(ws, "lead-1", { stage: "replied" }, "2026-12-07T10:00:00.000Z") as { ws: Workspace }).ws;
eq(L("lead-1").next?.date, "2026-12-08", "a reply is answered the next day");
ws = (moveLead(ws, "lead-1", { stage: "quoted", value: 4200 }, "2026-12-08T10:00:00.000Z") as { ws: Workspace }).ws;
eq([L("lead-1").value, L("lead-1").next?.date], [4200, "2026-12-10"], "a quote keeps its value and is chased in two days");
ws = (moveLead(ws, "lead-1", { stage: "won", value: 4650 }, "2026-12-11T10:00:00.000Z") as { ws: Workspace }).ws;
eq([L("lead-1").won?.value, L("lead-1").next, stageOf(L("lead-1"), ws)], [4650, undefined, "won"], "a sale records what it was worth and has nothing left to do");
// a lead dropped before any message does not count against its kind
ws = (moveLead(ws, "lead-2", { stage: "lost", lost: "Builder is out of state" }, NOW) as { ws: Workspace }).ws;
const st = leadStats(ws);
eq([st.total, st.reached, st.won, st.wonValue, st.rate, st.by.lost], [2, 1, 1, 4650, 1, 1], "the score: found, reached, won, what it was worth");
eq(st.byKind["home-builders"], { reached: 0, won: 0, value: 0 }, "dropped before a message: not counted as reached");
eq(planFor(ws).adjacent[0].id, "interior-designers", "the next search starts with the kind that sold");
// "please stop": lost for good, never reopened, kept so they are not found again
{ let w4 = saveLeads({ ...normalizeState("X", {}), business: same("X") }, [{ name: "Quiet Co", why: "opening soon", source: "https://quiet.example" }], NOW).ws;
  w4 = (moveLead(w4, "lead-1", { stage: "lost", lost: "Asked us to stop emailing" }, NOW) as { ws: Workspace }).ws;
  ok(w4.leads![0].optedOut === true, "a lead who asks us to stop is marked so");
  ok("error" in moveLead(w4, "lead-1", { stage: "contacted" }, NOW) && "error" in moveLead(w4, "lead-1", { stage: "found" }, NOW), "and can't be reopened");
  eq(saveLeads(w4, [{ name: "Quiet Co", why: "now hiring", source: "https://quiet.example/jobs" }], NOW).already, ["Quiet Co"], "and isn't found a second time");
  ok(leadsDue(w4, "2099-01-01").length === 0, "and nothing is ever due on it"); }
// what is due is ordered by how close it is to money
{ const mk = (id: string, stage: Lead["stage"], heat: 1 | 2 | 3): Lead => ({ id, name: id, kind: "other", role: "buyer", why: "w", source: "https://a.example", heat, stage, at: NOW, moved: NOW, next: { date: "2026-12-03", what: same("x") } });
  const w3 = { leads: [mk("f", "found", 3), mk("c", "contacted", 3), mk("q", "quoted", 1), mk("r", "replied", 1)], approvals: [], closed: [] };
  eq(leadsDue(w3, "2026-12-03").map(d => d.lead.id), ["r", "q", "c", "f"], "due today: an answer owed, then a quote, then a follow-up, then a first message"); }
// past the cap, what went nowhere makes room; a sale is kept
{ const many = Array.from({ length: MAX_LEADS + 20 }, (_, i) => ({ name: `Shop ${i}`, why: "opening soon", source: `https://shop${i}.example` }));
  let big = ws; for (let i = 0; i < many.length; i += 40) big = saveLeads(big, many.slice(i, i + 40), NOW).ws;   // forty a call at most
  ok(big.leads!.length === MAX_LEADS && big.leads!.some(l => l.id === "lead-1" && l.stage === "won"), "the list is capped and the sale is kept"); }

/* ---------------- Odelia's tools ---------------- */

const kit = (start: Workspace) => {
  let w = start;
  const made: Made = { apps: new Set(), approvals: [], memory: [], skills: [], files: [], lastToolAt: 0 };
  const x = { model: {} as X["model"], files: new Map(), signal: new AbortController().signal } as X;
  const tools = makeTools(() => w, p => { w = p(w); }, () => undefined, made, "en", () => 0, false, x);
  const call = async (name: string, i: Record<string, unknown>) => { const t = tools.find(t => t.name === name); if (!t) return { err: "no tool " + name }; try { return { r: await t.execute(i) as Record<string, unknown> }; } catch (e) { return { err: (e as Error).message }; } };
  return { call, get: () => w, set: (f: (w: Workspace) => Workspace) => { w = f(w); }, tools, made };
};

await (async () => {
  const k = kit({ ...normalizeState("Harbor Home", {}), business: same("Harbor Home"), meta: { what: "Furniture store", city: "Los Angeles" } });
  for (const t of ["find_customers", "save_leads", "update_lead"]) {
    ok(k.tools.some(x => x.name === t), `${t} is one of her tools`);
    ok(!!TOOL_SCOPES[t], `${t} has a declared scope (a tool without one is refused)`);
    eq(groupOf(t), "customers", `${t} loads with the customers group`);
  }
  ok(READ_ONLY.has("find_customers") && !changes("find_customers", {}), "the plan only reads");
  ok(changes("save_leads", {}) && changes("update_lead", {}) && ACTIONS.leads.tools.includes("save_leads"), "saving and moving a lead are changes the owner's controls see");
  for (const said of ["find me leads", "we need more customers", "who should we sell to? get us sales", "帮我找客户", "获客"]) ok(groupsFor(said).includes("customers"), `"${said}" offers the customer tools`);
  ok(k.tools.length <= 64, `the tools still fit under the server's cap of 64 (${k.tools.length})`);
  const names = k.tools.map(t => t.name);
  const text = rules(k.get(), "en", false, true, [], true, { names });
  ok(/find_customers first/.test(text) && /Never a private person/.test(text) && /won needs what the sale was worth/.test(text), "her instructions say how: the plan first, businesses only, a sale records its worth");
  ok(!/find_customers/.test(rules(k.get(), "en", false, true, [], true, { names: names.filter(x => x !== "find_customers") })), "and never name the tool when she doesn't have it");
  ok(BUILTIN.some(s => s.id === "find-customers" && /only measure is sales/i.test(s.body) && /Never a private person/.test(s.body) && /lead_id/.test(s.body)), "the playbook is built in");

  // 1. the plan
  const p = (await k.call("find_customers", {})).r!;
  const adj = p.adjacent as { kind: string; offer: string; search: string[] }[];
  ok(adj.some(a => a.kind === "interior-designers") && adj.some(a => a.kind === "home-builders") && adj.some(a => a.kind === "real-estate-agents"), "a furniture store's plan names the designers, builders and agents");
  ok(adj.every(a => a.offer && a.search.length) && /Never a private person/.test(String(p.rules)), "each with an offer and a search, and the rule");
  const narrow = (await k.call("find_customers", { what: "Milk tea shop", city: "San Jose" })).r!;
  ok((narrow.adjacent as { kind: string }[]).some(a => a.kind === "student-groups"), "a narrower business can be named");

  ok(/in words/.test((await k.call("find_customers", { what: "??" })).err ?? ""), "edge: a description with no words is refused");

  // 2. saving
  ok(/at least one/.test((await k.call("save_leads", { leads: [] })).err ?? ""), "edge: nothing to save is refused");
  const s = (await k.call("save_leads", { leads: [good, { name: "Tern Homes", kind: "home-builders", why: "Opening a 42-home community in spring", source: "https://ternhomes.example/communities" },
    { name: "Recent home buyers in Pasadena", why: "Closed last month", source: "https://county.example/records" }, { name: "No source Co", why: "x", source: "see their site" }] })).r!;
  eq((s.saved as unknown[]).length, 2, "two businesses are saved");
  eq((s.refused as string[]).length, 2, "the household and the one without a source are refused, with why");
  ok(/private person or household/.test((s.refused as string[])[0]) && /https/.test((s.refused as string[])[1]), "each refusal says what to do instead");
  ok(k.get().audit.some(a => /Saved 2 leads/.test(a.action.en)), "saving is in the activity log");
  eq(((await k.call("save_leads", { leads: [good] })).r!.already_saved as string[]).length, 1, "saving the same business again adds nothing");

  // 3. a first message is a draft, addressed only to the published contact
  ok(/No lead with id/.test((await k.call("draft_message", { to: "x@y.example", message: "hi", lead_id: "lead-77" })).err ?? ""), "edge: a message for an unknown lead is refused");
  ok(/published contact/.test((await k.call("draft_message", { to: "someone.else@gmail.example", message: "Hello", lead_id: "lead-1" })).err ?? ""), "a lead is written to at the address its page publishes, nowhere else");
  const d = (await k.call("draft_message", { to: "studio@marloweinteriors.example", message: "Hello Marlowe Interiors, I saw the three whole-home projects in your portfolio. We keep a trade account for designers: 20% off and samples the same week. Would a price list help? Harbor Home, 100 Main St, Los Angeles. Reply stop and I won't write again.", title: "First note to Marlowe Interiors", lead_id: "lead-1" })).r!;
  ok(!!d.approval_id && d.lead === "lead-1", "the draft goes up for approval and is tied to the lead");
  eq(stageOf(k.get().leads![0], k.get()), "drafted", "the lead shows as a draft waiting for the owner");
  ok(k.get().approvals.some(a => a.id === d.approval_id && a.kind === "send"), "nothing was sent: it is an approval card");
  ok(/still waiting for the owner/.test((await k.call("update_lead", { lead_id: "lead-1", stage: "contacted" })).err ?? ""), "she can't mark it contacted before the owner approves");
  // the owner approves
  k.set(dropApproval(String(d.approval_id)));
  eq(stageOf(k.get().leads![0], k.get()), "contacted", "once the owner approves, the lead is contacted");
  ok(ideas(k.get(), "2099-01-01").some(i => i.id === "leads:due"), "and its follow-up shows up in her Ideas when it is due");

  // "please stop" from a lead ends it: nothing is drafted to them again
  await k.call("update_lead", { lead_id: "lead-2", contact: "sales@ternhomes.example", contact_source: "https://ternhomes.example/contact" });
  ok((await k.call("update_lead", { lead_id: "lead-2", stage: "lost", opted_out: true, why_lost: "Not interested" })).r?.stage === "lost", "a lead who opts out is lost");
  ok(/asked not to be contacted/.test((await k.call("draft_message", { to: "sales@ternhomes.example", message: "One more thing", lead_id: "lead-2" })).err ?? ""), "and no message is drafted to them again");

  // 4. it turns into a sale
  ok(/next_date must be a real calendar date/.test((await k.call("update_lead", { lead_id: "lead-1", next_date: "2026-13-40" })).err ?? ""), "edge: a follow-up date that isn't a date is refused");
  ok(/contact_source/.test((await k.call("update_lead", { lead_id: "lead-1", contact: "sales@ternhomes.example" })).err ?? ""), "edge: a contact without its page is refused");
  ok(/worth/.test((await k.call("update_lead", { lead_id: "lead-1", stage: "won" })).err ?? ""), "won without an amount asks what the sale was worth");
  const won = (await k.call("update_lead", { lead_id: "lead-1", stage: "won", value: 4650 })).r!;
  eq([won.stage, (won.score as { won: number; won_value: number }).won, (won.score as { won_value: number }).won_value], ["won", 1, 4650], "the sale is recorded with its amount");
  ok(k.get().audit.some(a => /Recorded a sale from a lead/.test(a.action.en) && /4,650/.test(a.detail?.en ?? "")), "and it is in the activity log with the amount");
  const again = (await k.call("find_customers", {})).r!;
  eq((again.adjacent as { kind: string }[])[0].kind, "interior-designers", "the next plan starts with the kind that sold");
  ok(/1 won of 1 reached/.test(String((again.adjacent as { so_far?: string }[])[0].so_far)), "and says what it has done so far");
})();

console.log(fails ? `\n${fails} of ${n} failed` : `\nall ${n} passed`);
process.exit(fails ? 1 : 0);
