/* What each country's own government says (src/world/facts.ts), from the file the app carries to the plan and to
   Odelia's tools. The rules here are the ones the researcher keeps itself (supabase/functions/research/logic.ts), so a
   fact written by hand is held to the same bar: the page's own sentence, its link, its day, and no number of ours that
   isn't in it. */
import ROWS from "../src/world/facts.json";
import { allCountries } from "../src/geo/allCountries";
import { previewPlan } from "../src/plan/preview";
import { forgetWorld, knowsWorld, learnWorld, WORLD_DAYS, type WorldRow, worldFacts, worldLink, worldSays } from "../src/world/facts";
import { kindOf, numbersStand, official, TOPICS } from "../supabase/functions/research/logic";
import HOSTS from "../supabase/functions/research/hosts.json";
import STARTS from "../supabase/functions/research/starts.json";
import { makeTools, type Made, type Services, type X } from "../src/live";
import { SAMPLE } from "../src/model";

let pass = 0, fail = 0;
const check = (m: string, ok: unknown, got?: unknown) => { if (ok) pass++; else { fail++; console.log(`  FAIL ${m}${got === undefined ? "" : `: ${JSON.stringify(got).slice(0, 400)}`}`); } };
const rows = ROWS as string[][], codes = new Set(allCountries().map(c => c.code)), READ = "2026-12-23";

/* the file */
{
  const bad = (f: (r: string[]) => boolean) => rows.filter(f).map(r => `${r[0]} ${r[1]}: ${r[2]}`);
  const none = (m: string, f: (r: string[]) => boolean) => { const b = bad(f); check(m, !b.length, b.slice(0, 4)); };
  none("ten fields each: country, topic, two sentences, the page's, its address, the office twice, the day, what it tells", r => r.length !== 10 || r.some(x => typeof x !== "string" || !x.trim()));
  none("a country the app knows", r => !codes.has(r[0]));
  none("a topic the researcher knows", r => !(TOPICS as readonly string[]).includes(r[1]));
  none("no country Placetta doesn't serve", r => ["RU", "IR", "KP", "SY", "BY", "CU"].includes(r[0]));
  none("a whole English sentence and a whole Chinese one", r => !/^[A-Z0-9$€£].{12,}[.]$/.test(r[2]) || !/[\u4e00-\u9fff].*。$/.test(r[3]));
  none("what it tells is held to its words: a fee names a sum, a time a length", r => kindOf(r[9], r[2]) !== r[9]);
  none("every number of ours is in the page's sentence", r => !numbersStand(r[2], r[4]) || !numbersStand(r[3], r[4]));
  none("the page's sentence is a sentence, not a page", r => r[4].length < 12 || r[4].length > 420);
  none("an https page, without a fragment", r => !/^https:\/\/[^\s#]+$/.test(r[5]));
  none("the day it was read", r => !/^20\d\d-\d\d-\d\d$/.test(r[8]));
  const seen = new Set<string>(); none("each once", r => { const k = r[0] + r[1] + r[2]; const twice = seen.has(k); seen.add(k); return twice; });
  // a page is the government's by its name, or its desk is on the researcher's list, which a person keeps
const knownOf = (cc: string) => new Set([...Object.values((STARTS as Record<string, Record<string, string[]>>)[cc] ?? {}).flat().map(u => new URL(u).hostname.replace(/^www\./, "")), ...((HOSTS as Record<string, string[]>)[cc] ?? [])]);
  none("that country's own government's page", r => !official(r[5], knownOf(r[0]), r[0]));
}

/* what may be said, and when */
{
  forgetWorld();
  check("a country's facts, in the topics' order", worldFacts("GH", ["company", "foreign"], READ).map(f => f.topic).join() === "company,company,foreign,foreign,foreign", worldFacts("GH", ["company", "foreign"], READ).map(f => f.topic));
  check("the link opens the page at the sentence", worldFacts("GH", ["company"], READ).every(f => worldLink(f).startsWith(f.url + "#:~:text=")), worldFacts("GH", ["company"], READ).map(worldLink));
  const later = new Date(Date.parse(READ) + (WORLD_DAYS + 1) * 864e5).toISOString().slice(0, 10);
  check("a sentence nobody has seen for 60 days isn't stated", worldFacts("GH", ["company"], later).length === 0);
  const row = (o: Partial<WorldRow> = {}): WorldRow => ({ cc: "GH", topic: "company", say_en: "Incorporating a company costs GHS 610.", say_zh: "设立公司收费 610 塞地。", quote: "Pay Incorporation and filing fee of GHS 610.", url: "https://orc.gov.gh/fees", agency_en: "Registrar of Companies", agency_zh: "公司注册处", read_at: READ + "T04:00:00Z", ...o });
  learnWorld("GH", [row(), row({ url: "javascript:alert(1)", say_en: "A page that isn't one." }), row({ cc: "NG", say_en: "Another country's." }), null as never]);
  check("once the table has answered, its answer is the one used", knowsWorld("GH") && worldFacts("GH", ["company", "foreign"], READ).map(f => f.say.en).join() === "Incorporating a company costs GHS 610.", worldFacts("GH", ["company", "foreign"], READ).map(f => f.say.en));
  learnWorld("GH", []); check("an empty answer is an answer: what has gone from its page isn't said from the file", worldFacts("GH", ["company"], READ).length === 0);
  learnWorld("MAC", []); check("Macau by either of its codes", knowsWorld("MO") && worldFacts("MAC", ["visit"], READ).length === 0);
  forgetWorld();
}

/* the plan of a country the registry holds nothing for */
{
  const plan = (place: string, today = READ) => previewPlan("Tea shop", place, undefined, { today }).apps, find = (apps: ReturnType<typeof plan>, id: string) => apps.find(a => a.id === "pv-g-" + id);
  const gh = find(plan("Accra, Ghana"), "company");
  check("Accra's company step says what the registrar's page says, with the sentence, the link and the day", !!gh && !gh.abstain && /GHS 585/.test(gh.plain!.en) && /585/.test(gh.plain!.zh) && gh.source.quote === "Pay Incorporation and filing fee of GHS 585 at the in-house bank." && gh.source.checked === READ && /^https:\/\/orc\.gov\.gh\//.test(gh.source.url), gh && { plain: gh.plain, source: gh.source });
  check("its fee is in the page's words and in no sum", !!gh && gh.fees[0].tbd && gh.fees[0].amount === 0 && /GHS 585/.test(gh.feeNote!.en), gh?.fees);
  check("what comes after opening isn't said before what opening asks for", !!gh && gh.plain!.en.indexOf("500,000") > 0 && !/[Aa]nnual return/.test(gh.plain!.en), gh?.plain);
  const ws = find(plan("Apia, Samoa"), "company"); check("a late fee is never the fee, nor a late filing's days how long it takes", !!ws && /SAT\$250/.test(ws.feeNote!.en) && !/late/i.test(ws.feeNote!.en + JSON.stringify(ws.est)), ws && { fee: ws.feeNote, est: ws.est });
  const bi = plan("Bujumbura, Burundi").find(a => a.id === "pv-g-tax"); check("a deadline is a rule, not how long the office takes", !!bi && !bi.abstain && /15 calendar days/.test(bi.plain!.en) && !/15/.test(JSON.stringify(bi.est)), bi && { plain: bi.plain, est: bi.est });
  const old = find(plan("Accra, Ghana", "2027-03-15"), "company"); check("the same step claims nothing once the page hasn't been seen for 60 days", !!old?.abstain && !/585/.test(JSON.stringify(old)), old?.plain);
  const er = find(plan("Asmara, Eritrea"), "company"); check("a country nothing has been read for names who Odelia confirms with, as before", !!er?.abstain && /Eritrea/.test(er.agency.en), er?.agency);
  check("every step of every plan told from these pages carries its sentence and its link", [...new Set(rows.map(r => r[0]))].every(cc => plan(allCountries().find(c => c.code === cc)!.en).every(a => a.abstain || !a.id.startsWith("pv-g-") || (!!a.source.quote && /^https:/.test(a.source.url)))));
}

/* Odelia */
{
  let w0 = structuredClone(SAMPLE); const svc = {} as Services, made: Made = { apps: new Set(), approvals: [], memory: [], skills: [], files: [], lastToolAt: 0 };
  const tools = makeTools(() => w0, p => { w0 = p(w0); }, () => undefined, made, "en", () => 0, false, { model: {} as X["model"], files: new Map(), svc, signal: new AbortController().signal } as X);
  const run = (name: string, i: Record<string, unknown>) => Promise.resolve(tools.find(t => t.name === name)!.execute(i, {} as never)) as Promise<Record<string, any>>;   // eslint-disable-line @typescript-eslint/no-explicit-any
  const w = await run("visa_options", { country: "Seychelles" });
  check("a work visa the library doesn't hold: what Seychelles' own pages say, each with its sentence, link and day", w.covered === false && w.government_says?.length > 0 && w.government_says.every((g: Record<string, string>) => g.says && g.source.startsWith("https://") && g.seen) && /never fill a gap from memory/.test(w.government_says_note), w.government_says);
  const v = await run("visa_options", { country: "Benin", purpose: "visit" }); check("a visitor's question gets the visitor's facts and no others", v.government_says?.length > 0 && v.government_says.every((g: Record<string, string>) => g.about === "visit"), v.government_says);
  const l = await run("license_rules", { question: "open a shop", place: "Accra, Ghana" }); check("a licence question in Ghana gets what a foreign owner needs too", l.government_says?.some((g: Record<string, string>) => g.about === "foreign" && /500,000/.test(g.fact)), l.government_says);
  const n = await run("license_rules", { question: "open a shop", place: "Asmara, Eritrea" }); check("nothing read, nothing said", n.covered === false && !("government_says" in n), Object.keys(n));
  svc.world = () => Promise.resolve([{ cc: "GH", topic: "company", say_en: "Incorporating a company costs GHS 610.", say_zh: "设立公司收费 610 塞地。", quote: "Incorporation costs GHS 610.", url: "https://orc.gov.gh/fees", agency_en: "Registrar", agency_zh: "注册处", read_at: READ }]);
  const live = await run("license_rules", { question: "open a shop", place: "Accra, Ghana" }); check("the table's answer today, not the file's", live.government_says?.length === 1 && /610/.test(live.government_says[0].fact), live.government_says);
  forgetWorld(); svc.world = () => Promise.reject(new Error("down")); const down = await run("license_rules", { question: "open a shop", place: "Accra, Ghana" }); check("the table down: the file's facts, and no error to the person", down.government_says?.some((g: Record<string, string>) => /585/.test(g.fact)), down);
  check("the tool's shape is the module's", JSON.stringify(worldSays("GH", ["company"], READ)[0]).includes('"seen":"2026-12-23"'));
}
console.log(`test:world: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
