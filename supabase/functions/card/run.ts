/* A guest's card (placetta.com/card): what it can be asked, and what it answers. Pure but for the few ways to the database that
   index.ts hands in, so run_test.ts holds all of it.
     see      the brand, and this phone's scarf if it has one
     knit     a line for this visit, in the color of what they had
     give     something the card has earned, handed over by whoever knows today's animal
     gold     a line the crew gives because they feel like it, the same way
     forget   the card and every line of it, gone
   Nobody is asked who they are. A phone makes up a word (who) and we keep only its hash, mixed with the store's brand by the
   database's own key: there is no list of guests to sell, leak or write to. */
import { A_DAY, CODE, type Due, due, type Line, next, type Plan, planOf, WARE, WHO } from "../_shared/cards.ts";

export type Ware = { id: string; en: string; zh?: string; c: string; p?: string };
export type Seen = { brand: { name: string; name_zh: string; wall: string; stripe: [string, number][]; wares: Ware[]; plan: unknown; gold: boolean }; place: string; shut: boolean; today: string; shops: number; me: { n: number; brought: boolean; lines: Line[]; given: string[]; wait: number | null; todays: number } | null };
export type Deps = { see: (code: string, who: string | null) => Promise<Seen | null>; knit: (code: string, who: string, ware: string | null, by: number | null) => Promise<string>; give: (code: string, who: string, key: string | null, animal: number) => Promise<string>; forget: (code: string, who: string) => Promise<boolean>; hit: (key: string, limit: number, seconds: number) => Promise<boolean>; ip: string };
export class Refused extends Error { constructor(public code: string, public status: number) { super(code); } }
export async function hash(s: string): Promise<string> { const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))); return [...b].map(x => x.toString(16).padStart(2, "0")).join(""); }

const PLAIN: Plan = { way: "count", at: [10], gives: [""] };
export type Me = { n: number; brought: boolean; lines: Line[]; due: Due[]; next: { left: number; say: string } | null; /** minutes until this phone can have another line */ wait: number };
export type Shown = { name: string; name_zh: string; wall: string; stripe: [string, number][]; wares: Ware[]; place: string; shut: boolean; gold: boolean; bring: string; shops: number; today: string };
/** What a page is told: never a secret, a count of anybody else, or what the store set for its crew. */
export function shown(s: Seen): { card: Shown; me: Me | null } {
  const p = planOf(s.brand.plan) ?? PLAIN, m = s.me;
  return { card: { name: s.brand.name, name_zh: s.brand.name_zh, wall: s.brand.wall, stripe: s.brand.stripe, wares: s.brand.wares, place: s.place, shut: s.shut, gold: s.brand.gold, bring: p.bring ?? "", shops: s.shops, today: s.today },
    me: m ? { n: m.n, brought: m.brought, lines: m.lines, due: due(p, m.lines, m.given, s.today), next: next(p, m.lines), wait: m.todays >= A_DAY ? 720 : Math.max(0, m.wait ?? 0) } : null };
}

const LIMITS: Record<string, [number, number]> = { see: [3000, 3600], knit: [1200, 3600], give: [600, 3600], gold: [600, 3600], forget: [60, 3600] };   // a whole store's guests can share its wifi, and its address
const WHY: Record<string, [string, number]> = { none: ["none", 404], shut: ["shut", 409], ware: ["ware", 400], soon: ["soon", 409], animal: ["animal", 403], locked: ["locked", 403], gold: ["gold", 409], had: ["had", 409] };
export async function answer(b: Record<string, unknown>, d: Deps): Promise<Record<string, unknown>> {
  const what = String(b.do ?? ""), code = String(b.s ?? ""), raw = String(b.who ?? ""), limit = LIMITS[what]; if (!limit) throw new Refused("ask", 400); if (!CODE.test(code)) throw new Refused("none", 404);
  const at = (await hash("card:" + d.ip)).slice(0, 20); if (!(await d.hit(`card:${what}:${at}`, limit[0], limit[1]))) throw new Refused("slow", 429);
  const who = WHO.test(raw) ? await hash(`card:${raw}`) : null; if (!who && what !== "see") throw new Refused("who", 400);
  const say = (r: string) => { if (r !== "ok") { const [c, s] = WHY[r] ?? ["down", 500]; throw new Refused(c, s); } };
  if (what === "knit") {
    const ware = b.w == null ? null : String(b.w), by = Number.isInteger(b.by) && Number(b.by) > 0 && Number(b.by) < 1e9 ? Number(b.by) : null; if (ware !== null && !WARE.test(ware)) throw new Refused("ware", 400);
    if (!(await d.hit(`card:all:${code}`, 20_000, 86_400))) throw new Refused("slow", 429); say(await d.knit(code, who!, ware, by));
  } else if (what === "give" || what === "gold") {
    const animal = Number.isInteger(b.a) && Number(b.a) >= 0 && Number(b.a) < 10 ? Number(b.a) : -1, key = what === "give" ? String(b.key ?? "") : null; if (animal < 0) throw new Refused("animal", 403);
    if (key !== null) { const s = await d.see(code, who); if (!s?.me) throw new Refused("none", 404); if (!shown(s).me!.due.some(x => x.key === key)) throw new Refused("had", 409); }
    say(await d.give(code, who!, key, animal));
  } else if (what === "forget") { await d.forget(code, who!); }
  const s = await d.see(code, who); if (!s) throw new Refused("none", 404); return shown(s);
}
