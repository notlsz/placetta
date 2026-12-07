/* npm run test:presence: the numbers behind Odelia's cursor and her frames (src/presence.ts), at and past their edges.
   Every number that becomes a position, a size, a radius or a time is clamped where it is computed (LESSONS 2026-10: a
   cosine of a turn is negative half the time, and one negative radius took the page white), so here each is fed NaN,
   the infinities, zero, negatives and the absurd, and must come out finite and in range. */

import { aimAt, arcAt, caretAt, clampNum, clipOf, ease, framePath, gapOf, glideMs, inkOn, radiusOf, rgbOf } from "../src/presence";
import { okSpot, placeSpot } from "../src/shotSpot";
import { spotOf } from "../worker/filer/src/spot.ts";

let passed = 0, failed = 0;
const ok = (c: boolean, what: string) => { if (c) passed++; else { failed++; console.error("  FAIL " + what); } };
const eq = (got: unknown, want: unknown, what: string) => ok(JSON.stringify(got) === JSON.stringify(want), `${what}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`);
const fin = (...v: number[]) => v.every(Number.isFinite);
const WILD = [NaN, Infinity, -Infinity, 0, -1, -1e9, 1e9, 1e-12, 0.5, 1, 2];

/* ------------------------------------------------------------------ her frame on a saved page picture (src/shotSpot.ts, worker/filer/src/spot.ts) */
{
  const near = (a: number, b: number) => Math.abs(a - b) < 0.01;
  // the worker's side: a box in the window, the page scrolled, as fractions of the whole page
  const s1 = spotOf({ x: 100, y: 50, width: 200, height: 40 }, { sx: 0, sy: 950, w: 1000, h: 4000 });
  ok(!!s1 && s1[0] === 0.1 && s1[1] === 0.25 && s1[2] === 0.2 && s1[3] === 0.01, "a box is logged as fractions of the whole page, scroll included");
  for (const [box, doc, what] of [
    [null, { sx: 0, sy: 0, w: 1000, h: 1000 }, "no box"], [{ x: 1, y: 1, width: 10, height: 10 }, null, "no page"],
    [{ x: NaN, y: 1, width: 10, height: 10 }, { sx: 0, sy: 0, w: 1000, h: 1000 }, "NaN"], [{ x: 1, y: 1, width: Infinity, height: 10 }, { sx: 0, sy: 0, w: 1000, h: 1000 }, "infinity"],
    [{ x: 1, y: 1, width: 0, height: 10 }, { sx: 0, sy: 0, w: 1000, h: 1000 }, "no width"], [{ x: 1, y: 1, width: 10, height: 10 }, { sx: 0, sy: 0, w: 0, h: 1000 }, "a page with no width"],
    [{ x: 1, y: 1, width: 10, height: 10 }, { sx: 0, sy: 0, w: 1000, h: -5 }, "a page with a negative height"], [{ x: 5000, y: 1, width: 10, height: 10 }, { sx: 0, sy: 0, w: 1000, h: 1000 }, "a box off the page"],
    [{ x: -500, y: -500, width: 10, height: 10 }, { sx: 0, sy: 0, w: 1000, h: 1000 }, "a box above and left of the page"],
  ] as const) ok(spotOf(box as never, doc as never) === undefined, `no spot for ${what}`);
  const edge = spotOf({ x: 950, y: 990, width: 200, height: 200 }, { sx: 0, sy: 0, w: 1000, h: 1000 });
  ok(!!edge && edge[0] + edge[2] <= 1 && edge[1] + edge[3] <= 1 && edge.every(n => n >= 0 && n <= 1), "a box hanging over the page's edge is cut to the page");
  // the app's side: what comes back from the log is checked before it is drawn
  ok(okSpot([0.1, 0.2, 0.3, 0.05])?.join() === "0.1,0.2,0.3,0.05", "a logged spot is read back");
  for (const bad of [null, undefined, "x", [], [0.1, 0.2, 0.3], [0.1, 0.2, 0.3, NaN], [0.1, 0.2, 0, 0.1], [-0.1, 0.2, 0.3, 0.1], [0.9, 0.2, 0.3, 0.1], [0.1, 1.2, 0.3, 0.1], ["0.1", 0.2, 0.3, 0.1], [0.1, 0.2, 0.3, Infinity]])
    ok(okSpot(bad) === null, `a spot that isn't one is refused: ${JSON.stringify(bad)}`);
  // a tall page picture in a short box: the picture slides so her spot is in view, and the frame lands on it
  const fit = { iw: 1280, ih: 6400, cw: 640, ch: 400 };
  const top = placeSpot([0.1, 0.01, 0.3, 0.01], fit)!;
  ok(top.posY === 0 && near(top.left, 64) && near(top.top, 32) && near(top.width, 192) && near(top.height, 32), "near the top nothing slides");
  const mid = placeSpot([0.1, 0.5, 0.3, 0.01], fit)!;
  ok(mid.posY > 0 && mid.posY < 100 && near(mid.top + mid.height / 2, 160), "in the middle the spot sits two fifths down the box");
  const end = placeSpot([0.1, 0.985, 0.3, 0.01], fit)!;
  ok(end.posY === 100 && end.top + end.height <= 400.01 && end.top > 300, "at the foot the picture stops at its own end");
  // shown whole (the browser pane): no slide, plain fractions
  const whole = placeSpot([0.25, 0.5, 0.5, 0.1], { iw: 1000, ih: 2000, cw: 500, ch: 1000, contain: true })!;
  ok(whole.posY === 50 && near(whole.left, 125) && near(whole.top, 500) && near(whole.width, 250) && near(whole.height, 100), "a picture shown whole is framed by plain fractions");
  // a picture wider than its box loses both edges: a spot in the lost edge gets no frame, one inside does
  const wide = { iw: 4000, ih: 1000, cw: 400, ch: 400 };
  ok(placeSpot([0.01, 0.4, 0.02, 0.1], wide) === null, "a spot cropped out of view gets no frame");
  const inWide = placeSpot([0.48, 0.4, 0.04, 0.1], wide)!;
  ok(inWide.left >= 0 && inWide.left + inWide.width <= 400.01, "one in view is framed inside the box");
  for (const f of [null, undefined, { iw: 0, ih: 100, cw: 100, ch: 100 }, { iw: 100, ih: NaN, cw: 100, ch: 100 }, { iw: 100, ih: 100, cw: -1, ch: 100 }, { iw: 100, ih: 100, cw: 100, ch: Infinity }])
    ok(placeSpot([0.1, 0.1, 0.1, 0.1], f as never) === null, `no frame on a picture with no size: ${JSON.stringify(f)}`);
  ok(placeSpot(null, fit) === null && placeSpot([0.1, 0.1, 0.1, NaN] as never, fit) === null, "no frame without a spot");
  // whatever the numbers, a frame is always inside its box and finite
  let wild = 0;
  for (let i = 0; i < 4000; i++) {
    const r = (n: number) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
    const sp = [r(1), r(2), r(3) * 0.5, r(4) * 0.2] as [number, number, number, number];
    const p = placeSpot(sp, { iw: 200 + r(5) * 3000, ih: 200 + r(6) * 9000, cw: 100 + r(7) * 1400, ch: 60 + r(8) * 900, contain: r(9) > 0.7 });
    if (p && !(Number.isFinite(p.posY) && p.posY >= 0 && p.posY <= 100 && p.left >= -0.01 && p.top >= -0.01 && p.width >= 0 && p.height >= 0 && [p.left, p.top, p.width, p.height].every(Number.isFinite))) wild++;
  }
  ok(wild === 0, "4,000 random pictures and spots: every frame finite and inside its box");
}

console.log("1. clamped where computed");
for (const v of WILD) { const c = clampNum(v, -3, 7); ok(fin(c) && c >= -3 && c <= 7, `clampNum(${v}) stays in [-3, 7] (${c})`); }
eq(clampNum(NaN, 2, 9), 2, "NaN lands on the floor, never through");
eq(clampNum(Infinity, 2, 9), 9, "infinity on the ceiling");

console.log("2. her glide: how long, along what");
for (const d of WILD) { const ms = glideMs(d); ok(Number.isInteger(ms) && ms >= 220 && ms <= 700, `glideMs(${d}) is 220 to 700 ms (${ms})`); }
ok(glideMs(40) < glideMs(900), "a short way is quicker than a long one");
for (const t of WILD) { const e = ease(t); ok(fin(e) && e >= 0 && e <= 1, `ease(${t}) stays in [0, 1] (${e})`); }
eq(ease(0), 0, "starts where she is"); eq(ease(1), 1, "ends where she aims");
ok(ease(0.5) > 0.5, "a quick start into a soft landing (more than half the way at half the time)");
const a = { x: 10, y: 20 }, b = { x: 410, y: 320 };
eq(arcAt(a, b, 0), a, "t 0 is where she starts"); eq(arcAt(a, b, 1), b, "t 1 is where she aims");
const mid = arcAt(a, b, 0.5), line = { x: 210, y: 170 };
ok(Math.hypot(mid.x - line.x, mid.y - line.y) > 10 && Math.hypot(mid.x - line.x, mid.y - line.y) <= 64, "the way bows a little to one side, never more than 64 px");
for (const p of [{ x: NaN, y: 0 }, { x: Infinity, y: -Infinity }, { x: 1e12, y: -1e12 }]) for (const t of WILD) { const q = arcAt(p, b, t); ok(fin(q.x, q.y), `arcAt from ${JSON.stringify(p)} at ${t} is a real point`); }
const still = arcAt(a, a, 0.4);
ok(Math.abs(still.x - a.x) < 1e-9 && Math.abs(still.y - a.y) < 1e-9, "nowhere to go: she stays put");

console.log("3. where she aims, and the room around her frame");
const btn = { left: 100, top: 40, width: 120, height: 36 }, sec = { left: 300, top: 200, width: 700, height: 420 };
const at = aimAt(btn);
ok(at.x > btn.left && at.x < btn.left + btn.width && at.y > btn.top && at.y < btn.top + btn.height, "a button: inside it");
const hs = aimAt(sec);
ok(hs.x - sec.left <= 14 && hs.y - sec.top <= 12, "a block: its heading's corner, not over its words");
const tiny = aimAt({ left: 5, top: 5, width: 4, height: 2 });
ok(tiny.x >= 5 && tiny.x <= 9 && tiny.y >= 5 && tiny.y <= 7, "something tiny: still on it");
for (const v of WILD) { const p = aimAt({ left: v, top: v, width: v, height: v }), c = caretAt({ left: v, top: v, width: v, height: v }); ok(fin(p.x, p.y, c.x, c.y), `aimAt and caretAt of a box of ${v} are real points`); }
const car = caretAt({ left: 20, top: 10, width: 300, height: 36 });
ok(car.x === 34 && car.y > 10 && car.y < 46, "a box she types in: the start of its words");
for (const pad of WILD) { const g = gapOf(pad, pad), p = gapOf(pad, pad, true); ok(fin(g, p) && g >= 4 && g <= 11 && p >= 3 && p <= 8, `gapOf(${pad}) is 4 to 11 px, a footprint 3 to 8 (${g}, ${p})`); }
ok(gapOf(0, 0) > gapOf(20, 20), "words to the edge get more room than a padded card");
for (const css of ["", "12px", "999px", "-40px", "NaNpx", "50%", "abc"]) { const r = radiusOf(css, 6); ok(fin(r) && r >= 4 && r <= 20, `radiusOf("${css}") is 4 to 20 (${r})`); }

console.log("4. the line around the thing");
const d = framePath(200, 80, 12);
ok(!/NaN|Infinity/.test(d) && d.startsWith("M0 80V12"), "named: from the square corner under her name, straight up");
ok(framePath(200, 80, 12, false).startsWith("M12 80A12 12 0 0 1 0 68V12"), "no name: that corner round like the rest");
for (const [w, h, r] of [[NaN, 10, 3], [0, 0, 0], [1e9, -5, 1e9], [Infinity, Infinity, NaN], [30, 6, 50]] as const) {
  const p = framePath(w, h, r), q = framePath(w, h, r, false);
  ok(!/NaN|Infinity|-\d/.test(p.replace(/A[\d.]+ [\d.]+ 0 0 1/g, "")) && !/NaN|Infinity/.test(q), `framePath(${w}, ${h}, ${r}) draws real numbers`);
}
ok(/A3 3/.test(framePath(30, 6, 50)), "a corner never rounder than half the shorter side");

console.log("5. what shows inside what clips it");
eq(clipOf({ left: 10, top: 10, width: 50, height: 20 }, [{ left: 0, top: 0, width: 400, height: 300 }]), { left: 10, top: 10, width: 50, height: 20 }, "inside: all of it");
eq(clipOf({ left: 10, top: 10, width: 50, height: 20 }, [{ left: 0, top: 0, width: 30, height: 300 }]), { left: 10, top: 10, width: 20, height: 20 }, "half under a drawer's edge: the half that shows");
eq(clipOf({ left: 500, top: 10, width: 50, height: 20 }, [{ left: 0, top: 0, width: 400, height: 300 }]), null, "scrolled out: nothing");
eq(clipOf({ left: 5, top: 5, width: 10, height: 10 }, []), { left: 5, top: 5, width: 10, height: 10 }, "nothing clips it: all of it");

console.log("6. her name reads on her color, whatever color the customer picks");
const WHITE = "#FFFFFF", INK = "#0F1B33";
eq(inkOn("#4D73A3"), WHITE, "Placetta's own blue: white");
eq(inkOn("#A3C0E3"), INK, "its dark-theme blue: ink");
eq(inkOn("#FFEB3B"), INK, "a yellow: ink");
eq(inkOn("#1F3A5F"), WHITE, "a navy: white");
eq(inkOn("rgb(255, 255, 255)"), INK, "white: ink");
eq(inkOn("rgb(0 0 0)"), WHITE, "black, written the new way: white");
for (const junk of ["", "blue", "#12", "rgb(nope)", "var(--x)"]) eq(inkOn(junk), WHITE, `"${junk}": white, never a crash`);
eq(rgbOf("#abc"), [170, 187, 204], "#rgb");
eq(rgbOf("rgba(300, -4, 12.5, .5)"), [255, 0, 12.5], "out of range: held to 0 to 255");
eq(rgbOf("hsl(1, 2%, 3%)"), null, "a form it doesn't read: none");

console.log(failed ? `\ntest:presence FAILED: ${failed} of ${passed + failed}` : `\ntest:presence: all ${passed} checks passed`);
process.exit(failed ? 1 : 0);
