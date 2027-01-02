/* The front and its line, drawn in the app from the website's own photographs (site/media/plan): the same host serves both, so none
   of them is in the app a second time. Where they can't be had there is no picture, and everything else still works. */
import { front, H, PIECES, W, type Look } from "../site/front";
import { siteFile } from "../siteFile";
import { stand, tail, WHOLE, type One } from "./crowd";

const kept = new Map<string, Promise<HTMLImageElement | null>>();
const loaded = (name: string, start: (i: HTMLImageElement) => void) => { let p = kept.get(name); if (!p) { const i = new Image(); i.decoding = "async"; start(i); p = i.decode().then(() => i, () => null); kept.set(name, p); } return p; };
export const sheet = () => loaded("line", i => { i.src = siteFile("/media/plan/line.webp"); });
const shut = async () => (await loaded("shut", i => { i.src = siteFile("/media/plan/shop-shut.avif"); })) ?? loaded("shut-jpg", i => { i.src = siteFile("/media/plan/shop-shut.jpg"); });
const cafe = async () => (await loaded("cafe", i => { i.src = siteFile("/media/plan/shop-cafe.avif"); })) ?? loaded("cafe-jpg", i => { i.src = siteFile("/media/plan/shop-cafe.jpg"); });

export type Front = { name: string; big: string; small: string; sign: number; paper: number; opened: boolean; zh: boolean; people: One[] };
/** All of the front with whoever is outside, as wide as the canvas. False where the photographs aren't there. */
export async function drawFront(c: HTMLCanvasElement, f: Front, px: number, ratio: number): Promise<boolean> {
  const [a, b, s] = await Promise.all([shut(), f.opened || f.paper > 12 ? cafe() : null, sheet()]); if (!a) return false;
  await Promise.race([Promise.all(['600 60px "Inter"', '400 120px "Newsreader"'].map(x => document.fonts.load(x, f.name + "April"))), new Promise(r => setTimeout(r, 1500))]).catch(() => undefined);
  const n = PIECES.shop.length, off = Math.min(n - 1, Math.floor(f.paper / 100 * n)), look: Look = { shut: a, open: b, scene: "shop", name: f.name, sign: f.sign, off: PIECES.shop.map((_, i) => (b && i < off ? 1 : 0)), whole: f.opened && b ? 1 : 0, words: { big: f.big, small: f.small || " " }, zh: f.zh };
  const v = WHOLE(ratio), k = px / v.w; c.width = Math.round(px); c.height = Math.round(px * ratio); const g = c.getContext("2d"); if (!g) return false; g.imageSmoothingQuality = "high"; g.setTransform(k, 0, 0, k, 0, -v.y * k); front(g, look, [Math.max(0, v.y) + 20, 840]); if (s && !f.opened) for (const o of f.people) stand(g, s, o); return true;
}
export { tail, W, H };
