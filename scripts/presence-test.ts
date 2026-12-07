/* npm run test:presence: the numbers behind Odelia's cursor and her frames (src/presence.ts), at and past their edges.
   Every number that becomes a position, a size, a radius or a time is clamped where it is computed (LESSONS 2026-10: a
   cosine of a turn is negative half the time, and one negative radius took the page white), so here each is fed NaN,
   the infinities, zero, negatives and the absurd, and must come out finite and in range. */

import { aimAt, arcAt, caretAt, clampNum, clipOf, ease, framePath, gapOf, glideMs, inkOn, radiusOf, rgbOf } from "../src/presence";

let passed = 0, failed = 0;
const ok = (c: boolean, what: string) => { if (c) passed++; else { failed++; console.error("  FAIL " + what); } };
const eq = (got: unknown, want: unknown, what: string) => ok(JSON.stringify(got) === JSON.stringify(want), `${what}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`);
const fin = (...v: number[]) => v.every(Number.isFinite);
const WILD = [NaN, Infinity, -Infinity, 0, -1, -1e9, 1e9, 1e-12, 0.5, 1, 2];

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
