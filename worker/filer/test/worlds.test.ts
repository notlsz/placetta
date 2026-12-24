// npm test (needs a Chromium): the filings Placetta sells, on the platforms agencies run (worlds.ts). Each one filed by the
// real Worker, then again by another business from what the first left (mold.ts). A pass is exact: every approved answer
// reached the agency as its own form sends it, and nothing else did.
//
//   WORLDS=100 WORLDS_SEED=5000 node --test ... test/worlds.test.ts   a long session, with the score by filing and platform
//   WORLDS_ONLY=1234                                                   one again, with what she did
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { closeAll, fileForm, Shelf } from "./gymkit.ts";
import { Eyes } from "./handskit.ts";
import { SKINS, worldOf } from "./worlds.ts";
after(closeAll);

/** Seeds that once failed, kept forever. */
const PINNED: number[] = [52015];
type Run = { seed: number; w: ReturnType<typeof worldOf>; a: Awaited<ReturnType<typeof fileForm>>; b: Awaited<ReturnType<typeof fileForm>> | null };
const eyes = (w: ReturnType<typeof worldOf>) => new Eyes(w.vals, w.also);
async function run(seed: number): Promise<Run> {
  const shelf = new Shelf(), w = worldOf(seed), a = await fileForm(w, { vals: w.vals, shelf, model: eyes(w), id: `w${seed}` });
  if (!a.ok) return { seed, w, a, b: null };
  const w2 = worldOf(seed, seed + 77_777);
  return { seed, w, a, b: await fileForm(w2, { vals: w2.vals, shelf, model: eyes(w2), id: `v${seed}` }) };
}
const why = (x: Run["a"]) => (x.sent.length ? `sent wrong: ${x.wrong.map((k) => `${k} got "${x.sent[0][k] ?? ""}" want "${x.f.want[k] ?? ""}"`).join("; ")}` : `not filed (${x.r?.kind ?? "?"} ${x.r?.reason ?? ""})\n    ${x.log.slice(-7).join("\n    ")}`);

if (process.env.WORLDS_ONLY) test("one", { timeout: 300_000 }, async () => { const x = await run(Number(process.env.WORLDS_ONLY)); console.log(x.w.what, "\n", x.w.pages.join("\n-----\n").slice(0, 6000), "\n", Object.values(x.w.frames).join("\n--\n").slice(0, 5000), "\nFIRST", x.a.ok, why(x.a), x.a.log.join("\n"), "\nSECOND", x.b?.ok, x.b && why(x.b), x.b?.log.join("\n")); });
else test("the filings Placetta sells, on the platforms agencies run: filed exactly, then again by another business", { timeout: 3 * 3600_000 }, async () => {
  const from = Number(process.env.WORLDS_SEED) || 41_000, count = Number(process.env.WORLDS) || 12, seeds = [...new Set([...PINNED, ...Array.from({ length: count }, (_, i) => from + i)])];
  const bad: string[] = [], by = new Map<string, [number, number]>(); let i = 0, calls1 = 0, calls2 = 0, ok1 = 0, ok2 = 0, wrong = 0, ms = 0;
  await Promise.all(Array.from({ length: Number(process.env.GYM_JOBS) || 2 }, async () => { while (i < seeds.length) {
    const x = await run(seeds[i++]); ms += x.a.ms + (x.b?.ms ?? 0); calls1 += x.a.calls; calls2 += x.b?.calls ?? 0; if (x.a.ok) ok1++; if (x.b?.ok) ok2++; for (const y of [x.a, x.b]) if (y?.sent.length && y.wrong.length) wrong++;
    for (const k of [x.w.filing, x.w.platform]) { const n = by.get(k) ?? [0, 0]; by.set(k, [n[0] + (x.a.ok && x.b?.ok ? 1 : 0), n[1] + 1]); }
    if (!x.a.ok || !x.b?.ok) { const s = `seed ${x.seed} (${x.w.what[0]}), ${x.a.ok ? "second business" : "first"}: ${why(x.a.ok ? x.b! : x.a)}`; bad.push(s); if (process.env.WORLDS) process.stderr.write(`FAIL ${s}\n`); }
  } }));
  process.stderr.write(`WORLDS ${ok1} of ${seeds.length} filed exactly, ${ok2} of ${ok1} again by another business, ${wrong} sent wrong; model steps ${(calls1 / seeds.length).toFixed(1)} then ${(calls2 / Math.max(1, ok1)).toFixed(1)}; ${(ms / seeds.length / 2000).toFixed(1)} s each\n${process.env.WORLDS ? [...by].sort().map(([k, [a, b]]) => `  ${a} of ${b}  ${k}`).join("\n") + "\n" : ""}`);
  assert.equal(bad.length, 0, bad.join("\n"));
});
assert.equal(SKINS.length, 9);
