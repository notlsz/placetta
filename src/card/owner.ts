/* The owner's side of the cards (supabase/migrations/20270101120000_guest_cards.sql): what is sent of a store so that a guest's page can
   be its own, and what comes back, which is counts and never a guest. Pure; scripts/card-test.mjs holds it. */
import { planOf, type Plan, WARE } from "../../supabase/functions/_shared/cards.ts";
import { type Band, seedOf } from "../run/look";
import { cardFor } from "../run/regulars";
import type { Ware } from "../run/sample";
import { langOf, type Lang } from "./words";

export type CardShop = { code: string; store_id: string; place: string; shut: boolean; today: string; /** lines today, and in seven days */ lines: number; week: number; /** handed over in seven days */ gifts: number; /** gold lines today */ golds: number; /** the word behind the counter, today and for thirty days on; null for who only looks */ animals: number[] | null };
export type Cards = { name: string; name_zh: string; wall: string; plan: unknown; gold: number; cards: number; /** who first came two to eight weeks ago, and how many of them came again */ old: number; back: number; brought: number; shops: CardShop[] };
/** What goes to the page: a name, a color, its stripe, and up to eleven of its things. A thing's own name is often not one an address can carry. */
export const idOf = (id: string) => (WARE.test(id) ? id : `w${seedOf(id).toString(36)}`);
export function outside(o: { name: string; zh?: string; wall: string; bands: Band[]; wares: Pick<Ware, "id" | "name" | "c" | "pic">[]; place: string; tz: string }): Record<string, unknown> {
  const seen = new Set<string>(), all = o.bands.reduce((s, b) => s + b.w, 0) || 1; return { name: o.name.slice(0, 60), name_zh: o.zh && o.zh !== o.name ? o.zh.slice(0, 60) : "", wall: o.wall, stripe: o.bands.slice(0, 48).map(b => [b.c, Math.round(b.w / all * 1e4) / 1e4]), place: o.place.slice(0, 60), tz: o.tz,
    wares: o.wares.map(w => ({ id: idOf(w.id), en: w.name.en.slice(0, 40), ...(w.name.zh && w.name.zh !== w.name.en ? { zh: w.name.zh.slice(0, 40) } : {}), c: w.c, ...(/^(run|3d)\/[a-z]{1,16}$/.test(w.pic) ? { p: w.pic } : {}) })).filter(w => !seen.has(w.id) && !!seen.add(w.id)).slice(0, 11) };
}
/** The card somebody starts with where they are, or the one they have. */
export const planHere = (x: unknown, iso: string | undefined, today: string): Plan => planOf(x) ?? planOf(cardFor(iso, today))!;
/** The language of whoever walks in there. */
export const tongue = (iso?: string): Lang => ({ kr: "ko", jp: "ja", tw: "hant", hk: "hant", cn: "zh", mx: "es", es: "es", de: "de", at: "de", fr: "fr" } as Record<string, Lang>)[iso ?? ""] ?? langOf("en");
/** How many came again, of those who have had two weeks to. Nothing is said of fewer than twenty. */
export const again = (c: Pick<Cards, "old" | "back">): number | null => (c.old >= 20 ? c.back / c.old : null);
/** Where the code by the register leads: `r` says it was scanned there, and the page takes it out of its address at once. */
export const cardUrl = (code: string, scanned = false) => `https://www.placetta.com/card?s=${code}${scanned ? "&r=1" : ""}`;
/** North America prints on Letter, everybody else on A4. */
export const letterAt = (address: string | undefined) => !address || /\b(USA?|United States|Canada|[A-Z]{2},? \d{5})\b/.test(address);
/** The sample account's: everything works, and nobody in it is real. */
export const sampleCards = (stores: { id: string; place: string }[], today: string, o: { name: string; zh?: string; wall: string }): Cards => ({ name: o.name, name_zh: o.zh ?? "", wall: o.wall, plan: null, gold: 12, cards: 1284, old: 412, back: 187, brought: 96, shops: stores.map((s, i) => ({ code: "sample", store_id: s.id, place: s.place, shut: false, today, lines: [143, 88][i] ?? 40, week: [902, 561][i] ?? 250, gifts: [71, 39][i] ?? 12, golds: [6, 3][i] ?? 1, animals: Array.from({ length: 31 }, (_, k) => seedOf(`${s.id ? "moonleaf" : ""}${today}${k}`) % 10) })) });
