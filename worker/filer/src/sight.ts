// Odelia's eyes. She reads a page's own structure first (page.ts): it's exact, fast and names every control. A picture is
// taken only where the structure is blind: a page drawn on a canvas, boxes with no name, a page with nothing to work, or
// a step that just failed. That order is Hybrid Computer Use's (arXiv 2610.41432: accessibility first, vision for "visual
// evidence, canvases, and controls" the tree doesn't expose).
//
// A picture gives no new power. It goes to the strong model, with every private line covered, and never on a page that
// shows a private number, holds a card, or makes an account. A spot on it can be pressed only on a canvas (anything else
// has a selector, and the guards that come with one), only when a second, separate look at that spot reads the same
// words, and never when those words send, pay, delete, agree or declare: those are a person's.
import type { Page } from "playwright-core";
import { isFinal, secretControl, type Control, type PageState } from "./guards.ts";
import { staffGuard } from "./page.ts";
import { wontPress } from "./hands.ts";

export type Picture = { data: string; type: "image/jpeg"; w: number; h: number; why: "canvas" | "unnamed" | "empty" | "failed" | "asked" };
/** What a separate look at one spot says is there: its words, and what the box is asking for when it's a box. */
export type SpotRead = { words: string; kind: "button" | "box" | "choice" | "other" };

/** Numbers that never leave in a picture: an SSN or ITIN, or a card. The text the model reads has its own redaction. */
const PRIVATE = /\b\d{3}-\d{2}-\d{4}\b|\b(?:\d[ -]?){13,19}\b/;
export const showsPrivate = (st: PageState) => PRIVATE.test(st.text) || st.controls.some((c) => c.type === "password" || (secretControl(c) && !!c.value));

/** Why this page needs a look, or null when its structure says enough. canvas: how much of the window one fills. */
export function needsEyes(st: PageState, o: { canvas: number; failed?: boolean; asked?: boolean }): Picture["why"] | null {
  if (o.asked) return "asked";
  if (o.canvas >= 0.08) return "canvas";
  if (!st.controls.length && !st.buttons.length && !st.links.length && st.text.trim().length < 20) return "empty";
  if (st.controls.some((c) => !c.off && !c.label && !c.hint && !c.name)) return "unnamed";
  return o.failed ? "failed" : null;
}

/** The share of the window the largest shown canvas fills; it's brought into view first. */
export async function canvasShare(page: Page): Promise<number> {
  return await page.evaluate(() => {
    const roots: (Document | ShadowRoot)[] = [document]; let best: HTMLCanvasElement | null = null, area = 0;
    for (let i = 0; i < roots.length && roots.length < 200; i++) for (const el of Array.from(roots[i].querySelectorAll("*"))) {
      if (el.shadowRoot) roots.push(el.shadowRoot);
      if (el instanceof HTMLCanvasElement) { const r = el.getBoundingClientRect(), a = r.width * r.height; if (a > area && getComputedStyle(el).visibility !== "hidden" && getComputedStyle(el).pointerEvents !== "none") { best = el; area = a; } }
    }
    const share = Math.min(1, area / Math.max(1, innerWidth * innerHeight));
    if (best && share >= 0.08) { const r = (best as HTMLCanvasElement).getBoundingClientRect(); if (r.bottom < 40 || r.top > innerHeight - 40) (best as HTMLCanvasElement).scrollIntoView({ block: "center" }); }
    return share;
  }).catch(() => 0);
}

/** The window as it is, private lines covered (page.ts staffGuard: no picture if they can't be). */
export async function picture(page: Page, why: Picture["why"]): Promise<Picture | null> {
  try {
    const size = await page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
    const shot = await staffGuard(page).shot();
    return { data: Buffer.from(shot).toString("base64"), type: "image/jpeg", ...size, why };
  } catch { return null; }
}

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** Whether two readings of a spot are the same words. */
export const sameWords = (a: string, b: string) => { const x = norm(a), y = norm(b); return !!x && !!y && (x === y || (Math.min(x.length, y.length) >= 4 && (` ${x} `.includes(` ${y} `) || ` ${y} `.includes(` ${x} `)))); };

/** Whether a spot may be pressed or typed in: null when it may, else what the model is told. Both readings are judged. */
export function spotRefusal(says: string, read: SpotRead | null, typing: boolean): string | null {
  if (!read) return "Refused: that spot couldn't be read a second time. Call need_person.";
  if (!sameWords(says, read.words)) return `Refused: a second look at that spot reads "${read.words.slice(0, 60)}", not "${says.slice(0, 60)}". Look again.`;
  for (const w of [says, read.words]) if (typing ? secretControl({ label: w, name: "", id: "", autocomplete: "" } as Control) : isFinal(w) || wontPress(w))
    return typing ? "Refused: that box asks for a private number. Call need_person." : "Refused: that sends, pays, deletes or agrees to something on a page only a person can check. Call need_person.";
  if (typing && read.kind !== "box") return "Refused: a second look doesn't see a box to type in there.";
  return null;
}

/** What's really under a spot: only a canvas may be worked by its position. */
export async function onCanvas(page: Page, x: number, y: number): Promise<boolean> {
  return await page.evaluate(([px, py]) => {
    let el = document.elementFromPoint(px, py);
    while (el?.shadowRoot) { const in_ = el.shadowRoot.elementFromPoint(px, py); if (!in_ || in_ === el) break; el = in_; }
    return el instanceof HTMLCanvasElement;
  }, [x, y] as const).catch(() => false);
}

/** The piece of the window around a spot, and where the spot is in it, for the second look. */
export async function around(page: Page, x: number, y: number): Promise<{ data: string; type: "image/jpeg"; x: number; y: number } | null> {
  try {
    const { w, h } = await page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
    const cw = Math.min(w, 560), ch = Math.min(h, 180), cx = Math.max(0, Math.min(w - cw, Math.round(x - cw / 2))), cy = Math.max(0, Math.min(h - ch, Math.round(y - ch / 2)));
    const shot = await page.screenshot({ type: "jpeg", quality: 85, clip: { x: cx, y: cy, width: cw, height: ch } });
    return { data: Buffer.from(shot).toString("base64"), type: "image/jpeg", x: Math.round(x - cx), y: Math.round(y - cy) };
  } catch { return null; }
}
