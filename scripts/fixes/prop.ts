/* The property harness for scripts/fix-properties.ts: the same one scripts/lessons-properties.ts uses (one seeded
   generator, mulberry32, so a run is the same on every machine; no library). A property is either
   SEARCHED (forAll: generated inputs from a seed, evidence, and a counterexample when one exists) or
   PROVED (forEvery: every member of a finite domain, which is a proof for that domain).
   A failure prints the property, the seed, the case number and the input, so it replays exactly. */
export const SEED = Number(process.env.PROP_SEED ?? 20261204), N = Number(process.env.PROP_N ?? 600);
export type R = () => number;
export const mulberry = (a: number): R => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const int = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
export const pick = <T,>(r: R, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
export const digits = (r: R, n: number) => Array.from({ length: n }, () => int(r, 0, 9)).join("");
export const WORDS = ["the", "store", "opens", "at", "noon", "with", "a", "sign", "permit", "for", "tea", "and", "then", "Odelia", "checks", "it", "please", "note", "county", "today"];
export const words = (r: R, n: number) => Array.from({ length: n }, () => pick(r, WORDS)).join(" ");
/** floats that break math: not-a-number, the infinities, both zeros, the largest and smallest, and ordinary ones */
export const float = (r: R) => { const k = r(); return k < 0.04 ? NaN : k < 0.08 ? Infinity : k < 0.12 ? -Infinity : k < 0.15 ? -0 : k < 0.18 ? Number.MAX_VALUE * (r() < 0.5 ? 1 : -1) : k < 0.21 ? Number.MIN_VALUE * (r() < 0.5 ? 1 : -1) : k < 0.6 ? Math.cos(r() * Math.PI * 4) : (r() - 0.5) * 10 ** int(r, 0, 6); };
/** text that tends to break parsers: empty, spaces, both scripts, punctuation, digits and very long runs */
export const junk = (r: R) => pick(r, ["", " ", "\n", "\t", "  x  ", "中文", "，", "。", "?", "!!", "0", "-1", "1e309", "NaN", "null", "undefined", "<b>", "&amp;", "​", "a".repeat(int(r, 1, 300)), words(r, int(r, 1, 8)), digits(r, int(r, 1, 20))]);

let passed = 0, failed = 0, cases = 0;
const proved: string[] = [], searched: string[] = [], broken: string[] = [];
export const show = (x: unknown) => { try { return JSON.stringify(x, (_k, v) => (typeof v === "number" && !Number.isFinite(v) ? String(v) : v))?.slice(0, 400); } catch { return String(x); } };
/** SEARCHED: n generated inputs. check returns true, or a string saying what was wrong. */
export async function forAll<T>(name: string, gen: (r: R, i: number) => T, check: (x: T) => true | string | Promise<true | string>, n = N) {
  const r = mulberry(SEED ^ [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));
  for (let i = 0; i < n; i++) {
    const x = gen(r, i); cases++;
    let res: true | string;
    try { res = await check(x); } catch (e) { res = "threw " + (e as Error).message; }
    if (res !== true) { failed++; broken.push(name); console.error(`FAIL  ${name}\n      seed ${SEED}, case ${i}: ${show(x)}\n      ${res}`); return; }
  }
  passed++; searched.push(`${name} (${n} cases)`);
}
/** PROVED: every member of a finite domain. */
export async function forEvery<T>(name: string, all: readonly T[], check: (x: T) => true | string | Promise<true | string>) {
  let bad = 0;
  for (const x of all) {
    cases++;
    let res: true | string;
    try { res = await check(x); } catch (e) { res = "threw " + (e as Error).message; }
    if (res !== true) { if (!bad++) console.error(`FAIL  ${name}\n      counterexample: ${show(x)}\n      ${res}`); }
  }
  if (bad) { failed++; broken.push(`${name} (${bad} of ${all.length})`); } else { passed++; proved.push(`${name} (all ${all.length})`); }
}
/** Prints what held and what broke, and exits 1 if anything broke. */
export function report(label: string) {
  console.log(`\nPROVED on every member of its domain: ${proved.length}\n  ` + proved.join("\n  "));
  console.log(`\nSEARCHED with generated inputs (seed ${SEED}): ${searched.length}\n  ` + searched.join("\n  "));
  if (broken.length) console.log(`\nBROKEN: ${broken.length}\n  ` + broken.join("\n  "));
  console.log(`\n${label}: ${passed} properties held, ${failed} failed, ${cases.toLocaleString("en-US")} cases, clock ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
  process.exit(failed ? 1 : 0);
}
