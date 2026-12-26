/* What each country's own government says about opening a business there and about its visas, a sentence at a time
   (2026-12-23, the founder: "make placetta research deep all countries worldwide and laws and regulations").

   A fact is one plain sentence of ours, the page's own sentence it rests on, the page, the office and the day it was
   last seen there. The researcher (supabase/functions/research) reads the world's official pages around the clock and
   keeps them in the table world_facts; facts.json holds the ones read by hand on the first day, so a plan has them
   before the table answers. Once the table has answered for a country, its answer is the one used: a sentence that has
   left its page is gone from it. A sentence nobody has seen on its page for 60 days isn't stated.

   This is not the forms registry (src/forms) or the visa library (src/visas): those hold what Placetta can prepare,
   line by line. This says what the government says, with its link, where they hold nothing yet. */
import { B, type Bi } from "../bi";
import { markedLink } from "../../supabase/functions/_shared/web/link.ts";
import type { WorldRow } from "./columns";
import ROWS from "./facts.json";
export type { WorldRow } from "./columns";

export type WorldTopic = "company" | "license" | "food" | "tax" | "hire" | "foreign" | "visit" | "work";
/** What a fact tells: what the step costs, how long the office takes, both, a rule (who, what is needed, a minimum, a
 *  deadline), or what comes later (a renewal, an annual return, a late fee, an appeal). A plan's fee and time come only
 *  from the first three, so a late fee is never shown as the fee, nor a deadline as how long it takes. */
export type WorldKind = "fee" | "time" | "both" | "rule" | "later";
export interface WorldFact { cc: string; topic: WorldTopic; kind: WorldKind; say: Bi; quote: string; url: string; agency: Bi; /** YYYY-MM-DD */ read: string }
export const WORLD_DAYS = 60;
const TOPICS: WorldTopic[] = ["company", "license", "food", "tax", "hire", "foreign", "visit", "work"];
const KINDS: Record<string, number> = { both: 4, fee: 3, time: 2, rule: 1, later: 0 };
const kindOf = (k: unknown): WorldKind => (typeof k === "string" && k in KINDS ? k as WorldKind : "rule");

/** One code per country: the visa library writes Macau MAC, the rest of the app MO. */
export const worldCode = (cc: string | undefined): string | undefined => (cc === "MAC" ? "MO" : cc && /^[A-Z]{2}$/.test(cc) ? cc : undefined);

const HAND: WorldFact[] = (ROWS as string[][]).map(([cc, topic, en, zh, quote, url, aen, azh, read, kind]) => ({ cc, topic: topic as WorldTopic, kind: kindOf(kind), say: B(en, zh), quote, url, agency: B(aen, azh), read }));
const LIVE = new Map<string, WorldFact[]>();

/** The table's answer for a country, kept for as long as the app is open. An empty answer is an answer. */
export function learnWorld(cc: string, rows: readonly WorldRow[]): void {
  const code = worldCode(cc); if (!code || !Array.isArray(rows)) return;
  LIVE.set(code, rows.filter(r => r && r.cc === code && TOPICS.includes(r.topic as WorldTopic) && /^https:\/\//.test(r.url) && r.say_en && r.say_zh && r.quote)
    .map(r => ({ cc: code, topic: r.topic as WorldTopic, kind: kindOf(r.kind), say: B(r.say_en, r.say_zh), quote: r.quote, url: r.url, agency: B(r.agency_en, r.agency_zh), read: r.read_at.slice(0, 10) })));
}
export const knowsWorld = (cc: string | undefined) => { const c = worldCode(cc); return !!c && LIVE.has(c); };
/** For the tests: as if nothing had been asked. */
export const forgetWorld = () => LIVE.clear();

/** What this country's government says on these topics, in the topics' order, as seen on its pages in the last 60 days:
 *  the price and the time of the step itself first, what comes later last. */
export function worldFacts(cc: string | undefined, topics: readonly WorldTopic[], today: string): WorldFact[] {
  const code = worldCode(cc); if (!code) return [];
  const all = LIVE.get(code) ?? HAND.filter(f => f.cc === code), now = Date.parse(today);
  return topics.flatMap(t => all.filter(f => f.topic === t && now - Date.parse(f.read) <= WORLD_DAYS * 864e5).sort((a, b) => KINDS[b.kind] - KINDS[a.kind]));
}
/** The page, opened at the sentence. */
export const worldLink = (f: WorldFact) => markedLink(f.url, f.quote);

/** The same for Odelia's tools: each fact with its sentence, its page and its day. */
export const worldSays = (cc: string | undefined, topics: readonly WorldTopic[], today: string) =>
  worldFacts(cc, topics, today).map(f => ({ about: f.topic, tells: f.kind === "both" ? "fee and time" : f.kind, fact: f.say.en, says: f.quote, source: worldLink(f), agency: f.agency.en, seen: f.read }));
export const WORLD_NOTE = "government_says is what this country's own government pages state, each sentence found word for word on its page on the day in seen. State it with its link, as what the page says that day. It is not every rule and not a verified route or form: for what it leaves out, read the government's page with read_web, and never fill a gap from memory.";
