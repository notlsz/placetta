/* Finding customers (src/leadgen): the adjacent-business map, the lead records and their score, and Odelia's three
   tools end to end. Run: npm run test:leads

   The measure is sales, so the tests follow a lead to one: found with its source, drafted, approved by the owner,
   followed up on its date, won with what it was worth, and the next search reordered by that. And the lines that must
   hold: a private person is never a row, a contact is only what the business publishes, nothing is sent without a yes. */
import { GENERAL, KINDS, leadPlan, TRADES, tradeOf } from "../src/leadgen/adjacent";
import { checkLead, goneQuiet, lawfulNote, leadsDue, leadStats, MAX_LEADS, MAX_UNANSWERED, moveLead, nextOf, planFor, saveLeads, senderOf, sentCount, stageOf, STOP_SAY, type Lead } from "../src/leadgen/leads";
import { defaultShield, pageKey, phoneKey } from "../src/security/secure";
import { scanServerResults } from "../src/security/web";
import { makeTools, READ_ONLY, rules, type Made, type X } from "../src/live";
import { dropApproval, normalizeState, restoreAside, setAside } from "../src/core";
import { same, type Workspace } from "../src/model";
import { TOOL_SCOPES } from "../src/security/policy";
import { changes, ACTIONS } from "../src/autonomy";
import { groupOf, groupsFor } from "../src/toolIntent";
import { BUILTIN } from "../src/skills";
import { ideas } from "../src/ideas.ts";
import { MAX_TOOLS } from "../supabase/functions/agent-run/limits";
import { exitWhenWritten } from "./exit-when-written.mjs";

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
// a draft the owner set aside ("Not needed" on Updates, or "Don't do this" on the card) was never sent: not a contact
{ const w6: Workspace = { ...ws, approvals: [{ id: "ap-msg-9", kind: "send", title: same("Message to Tern Homes"), does: [], action: same("Approve & send") }] };
  const w7 = setAside("ap-msg-9", same("Not needed"))((moveLead(w6, "lead-2", { stage: "drafted", approval: "ap-msg-9" }, NOW) as { ws: Workspace }).ws);
  eq([stageOf(w7.leads![1], w7), w7.approvals.length, w7.closed.find(a => a.id === "ap-msg-9")?.withdrawn?.by], ["found", 0, "you"], "set aside: gone from the approvals, kept as not sent, the lead still uncontacted");
  // Undo on Updates (Dec 4): the card is open again, exactly as it was, and no longer read as set aside
  const w8 = restoreAside("ap-msg-9")(w7);
  eq([w8.approvals.map(a => a.id), w8.approvals[0].withdrawn, w8.closed.some(a => a.id === "ap-msg-9"), stageOf(w8.leads![1], w8)], [["ap-msg-9"], undefined, false, "drafted"], "Undo puts it back: open again, not in closed, the lead drafted again");
  eq(restoreAside("ap-none")(w7), w7, "Undo of something never set aside changes nothing"); }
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

/** A page as the search service hands it back inside the model's turn (web_fetch): what serverRun scans. */
const fetched = (url: string, text: string) => ({ type: "web_fetch_tool_result", tool_use_id: "srv_" + url.length, content: { type: "web_fetch_result", url, content: { type: "document", source: { type: "text", media_type: "text/plain", data: text }, title: url } } });

const kit = (start: Workspace, request = "") => {
  let w = start;
  const made: Made = { apps: new Set(), approvals: [], memory: [], skills: [], files: [], lastToolAt: 0 };
  // the run's shield: what it read on the web this run is what a lead may cite (serverRun passes the same one)
  const shield = defaultShield(undefined, "owner");
  const x = { model: {} as X["model"], files: new Map(), signal: new AbortController().signal, shield, request } as X;
  const tools = makeTools(() => w, p => { w = p(w); }, () => undefined, made, "en", () => 0, false, x);
  const call = async (name: string, i: Record<string, unknown>) => { const t = tools.find(t => t.name === name); if (!t) return { err: "no tool " + name }; try { return { r: await t.execute(i) as Record<string, unknown> }; } catch (e) { return { err: (e as Error).message }; } };
  /** the agent read these pages this run (web_fetch), the way the server's scan records them */
  const read = (...pages: [string, string][]) => scanServerResults(pages.map(([u, t]) => fetched(u, t)) as never, shield);
  return { call, get: () => w, set: (f: (w: Workspace) => Workspace) => { w = f(w); }, tools, made, read, shield };
};

const HARBOR_ADDRESS = "100 Main St, Los Angeles, CA 90012";
const harbor = (): Workspace => {
  const w0 = normalizeState("Harbor Home", {});
  return { ...w0, business: same("Harbor Home"), meta: { what: "Furniture store", city: "Los Angeles" },
    facts: [...w0.facts, { id: "f-mail", group: "business", label: same("Mailing address"), value: same(HARBOR_ADDRESS), source: same("Owner") }] };
};

await (async () => {
  const k = kit(harbor());
  for (const t of ["find_customers", "save_leads", "update_lead"]) {
    ok(k.tools.some(x => x.name === t), `${t} is one of her tools`);
    ok(!!TOOL_SCOPES[t], `${t} has a declared scope (a tool without one is refused)`);
    eq(groupOf(t), "customers", `${t} loads with the customers group`);
  }
  ok(READ_ONLY.has("find_customers") && !changes("find_customers", {}), "the plan only reads");
  ok(changes("save_leads", {}) && changes("update_lead", {}) && ACTIONS.leads.tools.includes("save_leads"), "saving and moving a lead are changes the owner's controls see");
  for (const said of ["find me leads", "we need more customers", "who should we sell to? get us sales", "帮我找客户", "获客"]) ok(groupsFor(said).includes("customers"), `"${said}" offers the customer tools`);
  ok(k.tools.length <= MAX_TOOLS, `the tools still fit under the server's cap of ${MAX_TOOLS} (${k.tools.length})`);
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

  // 2. saving: only from pages read in this run
  ok(/at least one/.test((await k.call("save_leads", { leads: [] })).err ?? ""), "edge: nothing to save is refused");
  const unreadTry = (await k.call("save_leads", { leads: [good] })).r!;
  ok(!unreadTry.saved || !(unreadTry.saved as unknown[]).length, "a lead whose page wasn't opened in this run is not saved");
  ok(/wasn't opened in this run/.test(String((unreadTry.refused as string[])?.[0])), "and the refusal says to open the page first", unreadTry);
  ok(!k.get().leads?.length, "nothing reached the workspace");
  k.read(["https://marloweinteriors.example/portfolio", "Marlowe Interiors portfolio: three whole-home projects finished this autumn."],
    ["https://www.marloweinteriors.example/contact/", "Studio: studio@MarloweInteriors.example · (626) 555-0142 · 41 Colorado Blvd, Pasadena"],
    ["https://ternhomes.example/communities", "Tern Homes: a 42-home community opens in spring. Sales office: sales@ternhomes.example"]);
  ok(!!k.shield.readPage("https://marloweinteriors.example/portfolio?utm_source=x#top") && !!k.shield.readPage("https://marloweinteriors.example/contact"), "a page read is found again without its tracking tail, its www or its trailing slash");
  ok(k.shield.readPage("https://marloweinteriors.example/contact")!.emails.has("studio@marloweinteriors.example") && k.shield.readPage("https://marloweinteriors.example/contact")!.phones.has(phoneKey("626-555-0142")), "and the contacts it shows are kept with it, an email in any case and a phone however it is printed");
  eq(pageKey("https://WWW.Example.com/a/?utm_medium=x&id=4&fbclid=y"), "example.com/a?id=4", "a page's key: no www, no tracking, no trailing slash");
  const s = (await k.call("save_leads", { leads: [good, { name: "Tern Homes", kind: "home-builders", why: "Opening a 42-home community in spring", source: "https://ternhomes.example/communities" },
    { name: "Recent home buyers in Pasadena", why: "Closed last month", source: "https://county.example/records" }, { name: "No source Co", why: "x", source: "see their site" }] })).r!;
  eq((s.saved as unknown[]).length, 2, "two businesses are saved");
  eq((s.refused as string[]).length, 2, "the household and the one without a source are refused, with why");
  ok((s.refused as string[]).some(r => /private person or household/.test(r)) && (s.refused as string[]).some(r => /https/.test(r)), "each refusal says what to do instead", s.refused);
  ok(k.get().audit.some(a => /Saved 2 leads/.test(a.action.en)), "saving is in the activity log");
  eq(k.get().leads![0].contact, "studio@marloweinteriors.example", "a contact the page it cites shows is kept");
  eq(((await k.call("save_leads", { leads: [good] })).r!.already_saved as string[]).length, 1, "saving the same business again adds nothing");
  // a contact the cited page doesn't show is left off, the lead itself kept
  k.read(["https://oakandlinen.example/about", "Oak & Linen Design opened a second studio in Glendale this month. Write to hello@oakandlinen.example."]);
  const off = (await k.call("save_leads", { leads: [{ name: "Oak & Linen Design", kind: "interior-designers", why: "Opened a second studio in Glendale this month", source: "https://oakandlinen.example/about", contact: "owner.private@gmail.example", contact_source: "https://oakandlinen.example/about" }] })).r!;
  ok((off.saved as { no_contact?: boolean }[]).length === 1 && (off.saved as { no_contact?: boolean }[])[0].no_contact === true, "a contact its page doesn't show: the lead is saved without it");
  ok(/isn't on https:\/\/oakandlinen\.example\/about as it was read/.test(String((off.contact_left_off as string[])?.[0])), "and the reply says which contact was left off and why", off);
  const phoneLead = (await k.call("save_leads", { leads: [{ name: "Casa Verde Staging", kind: "home-stagers", why: "Staging four listings this month", source: "https://oakandlinen.example/about", contact: "+1 626.555.0142", contact_source: "https://marloweinteriors.example/contact" }] })).r!;
  ok(!phoneLead.contact_left_off && k.get().leads!.find(l => l.name === "Casa Verde Staging")?.contact === "+1 626.555.0142", "a phone counts as on the page however the page prints it");
  const typo = (await k.call("save_leads", { leads: [{ name: "Linden Interiors", why: "New showroom", source: "https://lindeninteriors.example/news", contact: "hi@lindeninteriors.example", contact_source: "https://lindeninteriors.example/contact" }] })).r!;
  ok(/wasn't opened in this run/.test(String((typo.refused as string[])?.[0])), "a source on a site never opened is refused");
  k.read(["https://lindeninteriors.example/", "Linden Interiors home page"]);
  const typo2 = (await k.call("save_leads", { leads: [{ name: "Linden Interiors", why: "New showroom", source: "https://lindeninteriors.example/news", contact: "hi@lindeninteriors.example", contact_source: "https://lindeninteriors.example/contact" }] })).r!;
  ok(/Pages read on that site in this run: https:\/\/lindeninteriors\.example/.test(String((typo2.refused as string[])?.[0])), "and when other pages on that site were read, the refusal names them", typo2);

  // 3. a first message is a draft, addressed only to the published contact, by email, within the law
  ok(/No lead with id/.test((await k.call("draft_message", { to: "x@y.example", message: "hi", lead_id: "lead-77" })).err ?? ""), "edge: a message for an unknown lead is refused");
  ok(/published contact/.test((await k.call("draft_message", { to: "someone.else@gmail.example", message: "Hello", lead_id: "lead-1" })).err ?? ""), "a lead is written to at the address its page publishes, nowhere else");
  ok(/by email/.test((await k.call("draft_message", { to: "+1 626 555 0142", message: "Hi, a quick text about our trade program", lead_id: "lead-3" })).err ?? ""), "a lead that hasn't answered is written to by email, not texted (the TCPA)");
  const pitch = "Hello Marlowe Interiors, I saw the three whole-home projects in your portfolio. We keep a trade account for designers: 20% off and samples the same week. Would a price list help?";
  const d = (await k.call("draft_message", { to: "studio@marloweinteriors.example", message: pitch, title: "First note to Marlowe Interiors", lead_id: "lead-1" })).r!;
  ok(!!d.approval_id && d.lead === "lead-1", "the draft goes up for approval and is tied to the lead");
  const card = k.get().approvals.find(a => a.id === d.approval_id)!, msg = card.data?.find(x => x.id === "msg")?.value as unknown, sent = typeof msg === "string" ? msg : (msg as { en?: string } | undefined)?.en ?? "";
  ok(sent.startsWith(pitch) && sent.includes("Harbor Home") && sent.includes(HARBOR_ADDRESS) && sent.includes(STOP_SAY.en), "the card the owner approves carries the sender's name, its postal address and a way to stop (CAN-SPAM)", sent);
  ok(/postal address/.test(String(d.added_for_the_law)), "and the reply says what was added and why", d);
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

  // three messages and no answer: she stops
  { const q = kit(harbor());
    q.read(["https://quietdesign.example/team", "Quiet Design Studio: new office in Burbank. hello@quietdesign.example"]);
    await q.call("save_leads", { leads: [{ name: "Quiet Design Studio", kind: "interior-designers", why: "Opened an office in Burbank", source: "https://quietdesign.example/team", contact: "hello@quietdesign.example", contact_source: "https://quietdesign.example/team" }] });
    const ids: string[] = [];
    for (let m = 1; m <= MAX_UNANSWERED; m++) {
      const r = (await q.call("draft_message", { to: "hello@quietdesign.example", message: `Note ${m}: our trade program for designers.`, lead_id: "lead-1" })).r!;
      ids.push(String(r.approval_id)); q.set(dropApproval(String(r.approval_id)));
    }
    const l = q.get().leads![0];
    eq([sentCount(l, q.get()), goneQuiet(l, q.get()), nextOf(l, q.get())], [3, true, undefined], "three approved messages and no answer: the lead has gone quiet and nothing more is due");
    eq(l.drafts, ids, "each message card is kept with the lead, in order");
    ok(/no answer: stop here/.test((await q.call("draft_message", { to: "hello@quietdesign.example", message: "Note 4", lead_id: "lead-1" })).err ?? ""), "a fourth is refused");
    await q.call("update_lead", { lead_id: "lead-1", stage: "replied", note: "Asked for the price list" });
    ok(!!(await q.call("draft_message", { to: "hello@quietdesign.example", message: "Here is the price list you asked for.", lead_id: "lead-1" })).r?.approval_id, "once they answer, the conversation goes on");
    ok(!!(await q.call("draft_message", { to: "+1 818 555 0199", message: "Texting as you asked: the price list is in your inbox.", lead_id: "lead-1" })).r?.approval_id, "and a text is fine once they have written back"); }
  // no address on record: the first note waits for one, and says to ask
  { const nk = kit({ ...normalizeState("Pine Co", {}), business: same("Pine Co"), meta: { what: "Furniture store", city: "Austin" } });
    nk.read(["https://cedar.example/news", "Cedar Interiors opened a showroom. hi@cedar.example"]);
    await nk.call("save_leads", { leads: [{ name: "Cedar Interiors", kind: "interior-designers", why: "Opened a showroom", source: "https://cedar.example/news", contact: "hi@cedar.example", contact_source: "https://cedar.example/news" }] });
    const e = (await nk.call("draft_message", { to: "hi@cedar.example", message: "Hello Cedar Interiors, a trade account for designers?", lead_id: "lead-1" })).err ?? "";
    ok(/postal address/.test(e) && /ask_owner/.test(e), "with no postal address on record, the first note isn't drafted: she asks the owner for one", e);
    ok(!nk.get().approvals.length, "and no card went up"); }
  // a contact typed by the owner is theirs to give; one found on a page needs the page
  { const ok2 = kit(harbor(), "Add their buyer, Dana, dana@ternhomes.example, to Tern Homes");
    ok2.read(["https://ternhomes.example/communities", "Tern Homes: a 42-home community opens in spring."]);
    await ok2.call("save_leads", { leads: [{ name: "Tern Homes", kind: "home-builders", why: "Opening a 42-home community in spring", source: "https://ternhomes.example/communities" }] });
    ok(/wasn't opened in this run/.test((await ok2.call("update_lead", { lead_id: "lead-1", contact: "press@ternhomes.example", contact_source: "https://ternhomes.example/press" })).err ?? ""), "a contact from a page never opened is refused");
    ok(/isn't on https:\/\/ternhomes\.example\/communities as it was read/.test((await ok2.call("update_lead", { lead_id: "lead-1", contact: "press@ternhomes.example", contact_source: "https://ternhomes.example/communities" })).err ?? ""), "and one its page doesn't show");
    ok(!!(await ok2.call("update_lead", { lead_id: "lead-1", contact: "dana@ternhomes.example", contact_source: "https://ternhomes.example/team", person: "Dana, buyer" })).r, "the owner's own words are enough for a contact they gave"); }
  // the law's lines, by themselves
  { const w = harbor();
    eq(senderOf(w), { name: "Harbor Home", address: HARBOR_ADDRESS }, "the sender is the business's name and its mailing address on record");
    const store = { ...normalizeState("Moonleaf Tea", {}), business: same("Moonleaf Tea"), stores: [{ id: "s1", name: "Flushing", address: "136-20 Roosevelt Ave, Flushing, NY 11354 (Main)" }] } as unknown as Workspace;
    eq(senderOf(store).address, "136-20 Roosevelt Ave, Flushing, NY 11354", "with no mailing address on record, a store's street address serves");
    const full = lawfulNote(`Hi, Harbor Home here. ${HARBOR_ADDRESS}. Reply "no thanks" and we won't write again.`, w);
    ok(!("error" in full) && full.added.length === 0, "a note that already has all three gets nothing added", full);
    const zh = lawfulNote("您好，我们是家具店，想为设计师提供优惠价格。", w);
    ok(!("error" in zh) && zh.message.includes(STOP_SAY.zh) && !zh.message.includes(STOP_SAY.en), "a note in Chinese gets the stop line in Chinese", zh); }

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
exitWhenWritten(fails ? 1 : 0);
