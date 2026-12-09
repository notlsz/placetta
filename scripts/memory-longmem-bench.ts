/* Memory beyond one fact (LongMemEval's and LoCoMo's harder categories, and MemoryArena's point that a memory saturated
   on single-fact recall still fails when the answer takes two steps). Single-fact recall is already at 100% on
   scripts/memory-recall-bench.ts; this measures what that bench can't:
     multi-hop          the answer is in a memory that shares no word with the question, only a name with a memory that
                        does ("who handles paperwork at our Houston landlord?": the landlord is Bayou Realty; Dana Price
                        at Bayou Realty handles the tenant files). Both must be in the first five.
     knowledge update   a fact was replaced: the new one comes first and the old one doesn't come back.
     point in time      asked as of a date: what was true then, a fact since replaced included, a later one left out.
     abstention         asked about something never told: nothing comes back but the pinned and critical lines.
   Run with "before" settings (no hop, no gate, no point in time: origin/main's recall) and "after". Run by npm run
   test:agent (scripts/memory-test.ts) and on its own:
     npm run bench:memory */
import { recall, type RecallOpts } from "../src/odeliaMemory/retrieve";
import { remembered } from "../src/odeliaMemory/observe";
import type { AgentMemory, Observation } from "../src/odeliaMemory/types";
import { benchMemory, QUERIES, HELD_OUT, runBench } from "./memory-recall-bench";

const NOW = "2026-12-09T12:00:00.000Z";

/** Facts that only a name links to the bench's 48. */
const BRIDGES = [
  { id: "bayou_pm", text: "Dana Price at Bayou Realty is the person for tenant files", at: "2026-08-04" },
  { id: "kim_coi", text: "Kim Property Management wants a certificate of insurance before any contractor starts", store: "flushing", at: "2026-05-02" },
  { id: "haus_contact", text: "Jonas Weber at Haus Moebel GmbH answers customs questions", at: "2026-09-21" },
  { id: "chen_email", text: "Maria Chen prefers email and answers within two days", at: "2026-06-25" },
  { id: "lsb_reg", text: "Lone Star Build renews its state registration every May", at: "2026-06-06" },
  { id: "orkin_tech", text: "Orkin sends the same technician, Sam Diaz, each month", at: "2026-03-02" },
  // for the held-out cases
  { id: "ray_out", text: "Ray Ortiz is out until January, his deputy is Luis Gomez", at: "2026-11-20" },
  { id: "formosa_ship", text: "Formosa Tapioca ships from its own depot on Tuesdays", at: "2026-04-03" },
  { id: "gulf_bill", text: "Gulf Coast Pumping bills by invoice at the end of each month", at: "2026-09-01" },
  { id: "apex_time", text: "Apex Hood needs the kitchen empty after 11pm to work", store: "flushing", at: "2026-07-12" },
  { id: "safefire", text: "SafeFire's office number is printed on the tag", at: "2026-03-06" },
];

/** Facts that replaced one of the 48, and when. */
const UPDATES = [
  { id: "hours2", old: "hours", text: "The Flushing store is now open 8am to 11pm every day", store: "flushing", at: "2026-11-01" },
  { id: "accountant2", old: "accountant", text: "Our accountant is now Chen & Park CPA, they file the sales tax returns", at: "2026-10-01" },
  { id: "insurer2", old: "insurer", text: "Our insurance broker is now Harbor Risk, the policy renews every October", at: "2026-10-05" },
  { id: "wechat2", old: "wechat", text: "Send the owner updates on WhatsApp now, not WeChat", at: "2026-11-15" },
];

export type Case = { cat: "multi-hop" | "knowledge update" | "point in time" | "abstention"; q: string; store?: string; asOf?: string; want?: string[]; not?: string[] };
export const CASES: Case[] = [
  { cat: "multi-hop", q: "Who takes care of paperwork at our Houston landlord?", want: ["coi", "bayou_pm"] },
  { cat: "multi-hop", q: "What does the Flushing landlord's agent need before renovation work?", store: "flushing", want: ["n6", "kim_coi"] },
  { cat: "multi-hop", q: "Who is the contact at our European importer?", want: ["eu", "haus_contact"] },
  { cat: "multi-hop", q: "How do I reach the inspector who visited Flushing?", store: "flushing", want: ["inspector", "chen_email"] },
  { cat: "multi-hop", q: "When does our Texas general contractor renew?", want: ["contractor", "lsb_reg"] },
  { cat: "multi-hop", q: "Who comes to do pest control?", want: ["n8", "orkin_tech"] },
  { cat: "knowledge update", q: "What are the Flushing opening hours?", store: "flushing", want: ["hours2"], not: ["hours"] },
  { cat: "knowledge update", q: "Who files our sales tax?", want: ["accountant2"], not: ["accountant"] },
  { cat: "knowledge update", q: "Who is our insurance broker?", want: ["insurer2"], not: ["insurer"] },
  { cat: "knowledge update", q: "How does the owner want to get updates?", want: ["wechat2"], not: ["wechat"] },
  { cat: "point in time", q: "What were the Flushing opening hours?", store: "flushing", asOf: "2026-06-01", want: ["hours"], not: ["hours2"] },
  { cat: "point in time", q: "Who filed our sales tax?", asOf: "2026-08-01", want: ["accountant"], not: ["accountant2"] },
  { cat: "point in time", q: "Who was our insurance broker?", asOf: "2026-03-01", want: ["insurer"], not: ["insurer2"] },
  { cat: "point in time", q: "How did the owner want updates?", asOf: "2026-10-01", want: ["wechat"], not: ["wechat2"] },
  { cat: "point in time", q: "When does the San Jose lease start?", store: "sanjose", asOf: "2026-08-01", not: ["sjlease"] },
  { cat: "abstention", q: "Who is our trademark attorney in Japan?" },
  { cat: "abstention", q: "What is the wifi password at the Seattle office?" },
  { cat: "abstention", q: "Did we register the company in Ontario?" },
  { cat: "abstention", q: "Which bank holds the Miami deposit?" },
  { cat: "abstention", q: "东京办公室的网络密码是什么？" },
  { cat: "abstention", q: "What is the Denver elevator inspection date?" },
];

/** Held out: written after CASES passed, never tuned on. The number to trust. */
export const HELD_OUT_CASES: Case[] = [
  { cat: "multi-hop", q: "Who covers for our Texas GC's contact person?", want: ["contractor", "ray_out"] },
  { cat: "multi-hop", q: "When does the approved boba supplier deliver?", want: ["franchise", "formosa_ship"] },
  { cat: "multi-hop", q: "How do we pay the Houston grease trap company?", store: "houston", want: ["grease", "gulf_bill"] },
  { cat: "multi-hop", q: "When can the Flushing exhaust hood cleaners come in?", store: "flushing", want: ["hood", "apex_time"] },
  { cat: "multi-hop", q: "How do we contact the fire extinguisher inspectors?", want: ["n10", "safefire"] },
  { cat: "knowledge update", q: "What time does Flushing close?", store: "flushing", want: ["hours2"], not: ["hours"] },
  { cat: "knowledge update", q: "Which app do we message the owner on?", want: ["wechat2"], not: ["wechat"] },
  { cat: "point in time", q: "Which accountant did we use?", asOf: "2026-09-15", want: ["accountant"], not: ["accountant2"] },
  { cat: "point in time", q: "What were Flushing's hours?", store: "flushing", asOf: "2026-08-01", want: ["hours"], not: ["hours2"] },
  { cat: "abstention", q: "Who is our customs broker in Canada?" },
  { cat: "abstention", q: "What is the Boston store's sign size?" },
  { cat: "abstention", q: "When is the Phoenix health permit due?" },
  { cat: "abstention", q: "Who is the landlord in Chicago?" },
  { cat: "abstention", q: "芝加哥店的房东是谁？" },
  { cat: "abstention", q: "What did the Atlanta inspector say?" },
];

/** Second held-out set: written after HELD_OUT_CASES was read and the store-scope rule added for its misses, never tuned
 *  on. HELD_OUT_CASES measured 80.0% (12/15) before that fix; this set is the honest number after it. */
export const HELD_OUT_2: Case[] = [
  { cat: "multi-hop", q: "Is the deputy at our contractor reachable?", want: ["ray_out"] },
  { cat: "multi-hop", q: "Who is our tea supplier's ship day?", want: ["franchise", "formosa_ship"] },
  { cat: "multi-hop", q: "Who answers customs questions for the European furniture importer?", want: ["eu", "haus_contact"] },
  { cat: "point in time", q: "Who was our insurance broker?", asOf: "2026-10-20", want: ["insurer2"], not: ["insurer"] },
  { cat: "point in time", q: "Did we have a liquor decision for Austin?", store: "austin", asOf: "2026-07-01", not: ["liquor"] },
  { cat: "abstention", q: "Who is the property manager in Dallas?" },
  { cat: "abstention", q: "What is the Portland store's occupancy limit?" },
  { cat: "abstention", q: "When does the Orlando lease end?" },
  { cat: "abstention", q: "西雅图门店的营业时间是几点？" },
  { cat: "abstention", q: "Which inspector visited the Vancouver warehouse?" },
  // not abstention: a known place with a question memory can answer must still come back
  { cat: "knowledge update", q: "What are the hours in Flushing now?", store: "flushing", want: ["hours2"], not: ["hours"] },
  { cat: "multi-hop", q: "Who is the person for tenant files at Bayou?", want: ["bayou_pm"] },
];

/** Third held-out set: written after the fixes HELD_OUT_2 led to (two links per match, single words link only when two
 *  memories share them, Chinese particles), run once, never tuned on. The untouched number. */
export const HELD_OUT_3: Case[] = [
  { cat: "multi-hop", q: "Who is the technician our pest company sends?", want: ["n8", "orkin_tech"] },
  { cat: "multi-hop", q: "Who replaces Ray while he is away?", want: ["ray_out"] },
  { cat: "multi-hop", q: "What does our Flushing property manager require from contractors?", store: "flushing", want: ["n6", "kim_coi"] },
  { cat: "multi-hop", q: "When does the hood cleaning company need the kitchen?", store: "flushing", want: ["hood", "apex_time"] },
  { cat: "knowledge update", q: "Who is our CPA firm?", want: ["accountant2"], not: ["accountant"] },
  { cat: "point in time", q: "Which messaging app did the owner use?", asOf: "2026-09-10", want: ["wechat"], not: ["wechat2"] },
  { cat: "abstention", q: "Who is our notary in Las Vegas?" },
  { cat: "abstention", q: "What is the Brooklyn store's fire code occupancy?" },
  { cat: "abstention", q: "Which agent handles the Toronto lease?" },
  { cat: "abstention", q: "波士顿店的消防检查是什么时候？" },
  { cat: "abstention", q: "What did the Paris landlord ask for?" },
];

export function longMemory(): AgentMemory {
  const { mem } = benchMemory();
  const add = (id: string, text: string, at: string, store?: string): Observation => {
    const it = remembered(text, { ref: `run-${id}`, at: `${at}T12:00:00.000Z`, by: "u-owner", scope: store ? { kind: "store", id: store } : undefined });
    if (!it) throw new Error(`memory refused ${id}`);
    const o = { ...it, id } as Observation;
    mem.items.push(o);
    return o;
  };
  for (const b of BRIDGES) add(b.id, b.text, b.at, b.store);
  for (const u of UPDATES) {
    const n = add(u.id, u.text, u.at, u.store);
    mem.items = mem.items.map(o => (o.id === u.old ? { ...o, status: "superseded" as const, validTo: n.validFrom, supersededBy: n.id } : o));
  }
  return mem;
}

export const BEFORE: Partial<RecallOpts> = { hops: 0, gate: false };
export const AFTER: Partial<RecallOpts> = {};

export type LongResult = { score: number; byCat: Record<string, { n: number; pass: number }>; fails: string[] };
export function runLong(settings: Partial<RecallOpts>, pointInTime = true, set: Case[] = CASES): LongResult {
  const mem = longMemory();
  const byCat: LongResult["byCat"] = {}, fails: string[] = [];
  let pass = 0;
  for (const c of set) {
    const got = recall(mem, c.q, { me: "u-owner", scope: { store: c.store }, now: NOW, budget: 900, ...settings, ...(pointInTime && c.asOf ? { asOf: c.asOf } : {}) });
    const ids = got.filter(r => !(r.item.pinned || r.item.critical)).map(r => r.item.id);
    const top5 = ids.slice(0, 5);
    const ok = c.cat === "abstention" ? ids.length === 0
      : (c.want ?? []).every(w => top5.includes(w)) && (c.not ?? []).every(n => !ids.includes(n))
        && (c.cat !== "knowledge update" || ids[0] === c.want![0]);
    const k = (byCat[c.cat] ??= { n: 0, pass: 0 });
    k.n++;
    if (ok) { pass++; k.pass++; } else fails.push(`${c.cat}: "${c.q}"${c.asOf ? ` as of ${c.asOf}` : ""} wanted ${(c.want ?? ["nothing"]).join("+")}${c.not ? ` not ${c.not.join(",")}` : ""}, got ${ids.slice(0, 5).join(", ") || "nothing"}`);
  }
  return { score: pass / set.length, byCat, fails };
}

/** Single-fact recall must not drop for any of this. */
export function singleFact() {
  return { tuned: runBench(undefined, QUERIES), held: runBench(undefined, HELD_OUT) };
}

if (typeof process !== "undefined" && /memory-longmem-bench|\.mlb\./.test(process.argv[1] ?? "")) {
  for (const [name, s, pit, set] of [["tuned, before (origin/main recall)", BEFORE, false, CASES], ["tuned, after", AFTER, true, CASES], ["held out, before", BEFORE, false, HELD_OUT_CASES], ["held out, after", AFTER, true, HELD_OUT_CASES], ["held out 2, before", BEFORE, false, HELD_OUT_2], ["held out 2, after", AFTER, true, HELD_OUT_2], ["held out 3, before", BEFORE, false, HELD_OUT_3], ["held out 3, after", AFTER, true, HELD_OUT_3]] as const) {
    const r = runLong(s, pit, set);
    console.log(`${name}: ${(r.score * 100).toFixed(1)}% (${Math.round(r.score * set.length)}/${set.length})`);
    for (const [k, v] of Object.entries(r.byCat)) console.log(`  ${k}: ${v.pass}/${v.n}`);
    for (const f of r.fails) console.log("  fail " + f);
  }
  const sf = singleFact();
  console.log(`single fact, after: tuned ${(sf.tuned.recallAt5 * 100).toFixed(1)}% held out ${(sf.held.recallAt5 * 100).toFixed(1)}% (MRR ${sf.held.mrr.toFixed(3)})`);
  for (const m of [...sf.tuned.misses, ...sf.held.misses]) console.log("  miss " + m);
}
