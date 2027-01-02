/* The link a crew plays at (placetta.com/shift): whose shop it is, its color, what its games are made of and, when it was sent for one, which game. All of it is in the
   address. Nobody signs in, nothing is asked, and what somebody has practiced stays on their phone (ui/School.tsx). Pure (scripts/run-test.ts). */
import { B } from "../bi";
import { isColor, WALLS } from "./look";
import { type Chain, chain, type Trade, type Ware, WARES } from "./sample";
import type { Game } from "./school";
import { cellOf } from "./sheets";

const TRADES: Trade[] = ["bakery", "tea", "noodles"], PLAY: Game[] = ["pack", "spot", "guest", "first", "keep"], DRAWN = new Set(["boba", "cloche", "coffee", "croissant", "noodles", "wine"]);
/** The four things the games are played with. Two with the same picture can't be told apart in a box, so a store without four pictures of its own plays with its trade's. */
export const toPlay = (c: Chain): Ware[] => { const own = c.wares.filter((w, i, all) => all.findIndex(x => x.pic === w.pic) === i).slice(0, 4); return own.length === 4 ? own : WARES[c.trade].slice(0, 4); };
export type Thing = { pic: string; c: string; name: string };
export type Crew = { name: string; wall: string; trade: Trade; /** the country whose rules hold there */ iso: string; things: Thing[]; game?: Game };
/** "shift?…": the page for this shop, on whichever host the rest of the site is. */
export function crewPath(c: Chain, o: { name: string; wall: string; iso?: string; game?: Game }): string {
  const q = new URLSearchParams(); if (o.name.trim()) q.set("n", o.name.trim().slice(0, 40)); q.set("w", o.wall.replace("#", "")); if (c.trade !== "bakery") q.set("t", c.trade); if (o.iso && o.iso !== "us") q.set("c", o.iso);
  const own = c.sample ? [] : toPlay(c); if (own.length && own.every(w => c.wares.includes(w))) q.set("i", own.map(w => `${w.pic.split("/")[1]}.${w.c.slice(1)}.${w.name.en.replace(/[~.\s]+/g, " ").trim().slice(0, 24)}`).join("~")); if (o.game) q.set("g", o.game); return `shift?${q}`;
}
/** The same as somebody's phone opens it, from a code or a chat. */
export const crewUrl = (...o: Parameters<typeof crewPath>) => `https://www.placetta.com/${crewPath(...o)}`;
/** Anybody can write an address, so only what is a name, a color, a trade or a picture of ours is taken from it. */
export function crewFrom(search: string): Crew {
  const q = new URLSearchParams(search), t = q.get("t") as Trade, trade = TRADES.includes(t) ? t : "bakery", w = `#${(q.get("w") ?? "").toUpperCase()}`, g = q.get("g") as Game, iso = (q.get("c") ?? "us").toLowerCase();
  const things = (q.get("i") ?? "").split("~").slice(0, 4).map(x => { const [p = "", c = "", ...n] = x.split("."), name = n.join(" ").trim().slice(0, 24), pic = cellOf(`run/${p}`) ? `run/${p}` : DRAWN.has(p) ? `3d/${p}` : ""; return pic && isColor(`#${c}`) && name ? { pic, c: `#${c.toUpperCase()}`, name } : null; }).filter((x): x is Thing => !!x);
  return { name: (q.get("n") ?? "").replace(/\s+/g, " ").trim().slice(0, 40), wall: isColor(w) ? w : WALLS[trade === "tea" ? 3 : trade === "noodles" ? 1 : 0], trade, iso: /^[a-z]{2}$/.test(iso) ? iso : "us", things: things.length === 4 ? things : [], ...(PLAY.includes(g) ? { game: g } : {}) };
}
/** What the games are played with: the trade's own set, its things under the store's names and colors when they came along. */
export function crewChain(x: Crew, today: string): Chain { const c = chain(x.trade, today, x.name, { back: 1, only: ["main"] }); return x.things.length ? { ...c, wares: [...x.things.map((t, i) => ({ ...c.wares[i], id: `own${i}`, name: B(t.name, t.name), many: B(t.name, t.name), pic: t.pic, c: t.c })), ...c.wares.slice(4)] } : c; }
