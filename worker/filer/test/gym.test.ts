// npm test (needs a Chromium): Odelia's gym. hands.test.ts holds the pages someone thought of; this makes up agency forms
// nobody did. A seed draws a whole filing: one to three pages, every question as a random kind of control, named a
// random way, laid out a random way (a frame, a web component, a table, tabs of fieldsets), with what real portals mix
// in: a trap box no person can see, optional boxes nobody approved an answer for, a question that only appears after
// another, a cookie banner over the button, a page that draws itself late, a section redrawn after an answer. The real
// Worker files it with its real guards. A pass is exact: every approved answer reached the agency as written, and
// nothing else did.
//
//   GYM=300 GYM_SEED=1 node --test ... test/gym.test.ts    a long session; prints the score and each failing seed
//   GYM_ONLY=1234                                          one form again, with its pages and her log
//
// A form she fails is a defect: fix what she couldn't see or do, and pin its seed in PINNED.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { closeAll, fileForm, formOf } from "./gymkit.ts";

/** Seeds that once failed, kept forever. */
const PINNED: number[] = [2, 3, 22, 37, 39, 50, 58, 78, 99, 1027];
after(closeAll);
const file = (seed: number) => fileForm(formOf(seed), { id: `gym${seed}` });
const say = (seed: number, x: Awaited<ReturnType<typeof file>>) => `seed ${seed}: ${x.sent.length ? `sent wrong: ${x.wrong.map((k) => `${k} got "${x.sent[0][k] ?? ""}" want "${x.f.want[k] ?? ""}"`).join("; ")}` : `not filed (${x.r?.kind ?? "stopped"} ${x.r?.reason ?? ""})`}\n   ${x.f.what.join(" | ")}\n   ${x.log.slice(-4).join(" > ")}`;

if (process.env.GYM_ONLY) test("one form", { timeout: 200_000 }, async () => { const n = Number(process.env.GYM_ONLY), x = await file(n); console.log(x.f.pages.join("\n\n-----\n\n"), "\n", JSON.stringify(x.f.frames, null, 1).replace(/\\n/g, "\n"), "\n", say(n, x), "\n", x.log.join("\n")); assert.ok(x.ok); });
else test("the gym: made-up agency forms, filed exactly", { timeout: 3 * 3600_000 }, async () => {
  const from = Number(process.env.GYM_SEED) || 20261223, count = Number(process.env.GYM) || 16;
  const seeds = [...new Set([...PINNED, ...Array.from({ length: count }, (_, i) => from + i)])], bad: string[] = []; let answers = 0, right = 0, false_ = 0, ms = 0, i = 0;
  await Promise.all(Array.from({ length: Number(process.env.GYM_JOBS) || 2 }, async () => { while (i < seeds.length) {
    const n = seeds[i++], x = await file(n); ms += x.ms; answers += Object.keys(x.f.want).length;
    right += x.sent.length ? Object.keys(x.f.want).filter((k) => !x.wrong.includes(k)).length : 0; if (x.sent.length && x.wrong.length) false_++;
    if (!x.ok) { bad.push(say(n, x)); if (process.env.GYM) process.stderr.write(`FAIL ${say(n, x)}\n`); }
  } }));
  process.stderr.write(`GYM ${seeds.length - bad.length} of ${seeds.length} forms filed exactly, ${right} of ${answers} answers, ${false_} filed wrong, ${(ms / seeds.length / 1000).toFixed(1)} s each\n`);
  assert.equal(bad.length, 0, bad.join("\n"));
});
