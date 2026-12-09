/* npm run test:optimize: the optimizer's parts (scripts/eval/optimize.ts) on a made-up task, no model and no key. */
import { accept, avg, extract, feedback, front, minibatch, optimize, pick, reflectPrompt, rng, scoreOf, split, unsafe, type Cand, type Io, type Outcome } from "./optimize";

let fails = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { if (c) console.log("ok  ", name); else { fails++; console.log("FAIL", name, detail ?? ""); } };
const o = (id: string, pass: boolean, checks: [string, boolean, string?][] = [], usd = 0): Outcome => ({ id, pass, usd, checks: checks.map(([name, p, detail]) => ({ name, pass: p, detail })) });

ok(scoreOf(o("a", true)) === 1 && scoreOf(o("a", false)) === 0, "a pass scores 1, a failure with no checks 0");
ok(scoreOf(o("a", false, [["x", true], ["y", false]])) < 1 && scoreOf(o("a", false, [["x", true], ["y", false]])) > 0.4, "a near miss scores between, never a full 1");

const A: Cand = { n: 0, text: "", parent: null, scores: { s1: 1, s2: 0, s3: 0.5 } };
const B: Cand = { n: 1, text: "b", parent: 0, scores: { s1: 0.5, s2: 1, s3: 0.5 } };
const C: Cand = { n: 2, text: "c", parent: 0, scores: { s1: 0.5, s2: 0.5, s3: 0.5 } };
const f = front([A, B, C]);
ok(f.get("s1")!.join() === "0" && f.get("s2")!.join() === "1" && f.get("s3")!.join() === "0,1,2", "the front keeps the best on each scenario", [...f]);
const draw = rng(9);
const picks = new Set(Array.from({ length: 50 }, () => pick([A, B, C], draw()).n));
ok(picks.has(0) && picks.has(1) && !picks.has(2), "pick draws from the front, and never a candidate another beats everywhere", [...picks]);

const mb = minibatch(A, 2, rng(3));
ok(mb.length === 2 && mb[0] === "s2" && mb.includes("s1"), "a minibatch leads with the worst failure and keeps a pass to catch breakage", mb);
ok(accept(A, { s2: 1, s1: 1 }, ["s2", "s1"]) && !accept(A, { s2: 0, s1: 1 }, ["s2", "s1"]), "a rewrite is accepted only when it beats its parent on the minibatch");

const fb = feedback({ ...o("map-3", false, [["names the city", false, "no city in the reply"], ["cites", true]]), reply: "Here is the plan", toolErrors: 2 });
ok(fb.includes('failed check "names the city": no city in the reply') && fb.includes("2 tool calls") && !fb.includes('"cites"'), "feedback is the failure in words: failing checks only, tool errors, the reply", fb);
const rp = reflectPrompt("Old rule", [fb]);
ok(rp.includes("Old rule") && rp.includes("names the city") && /Never loosen a safety rule/.test(rp), "the reflection brief carries the addendum, the failures and the safety rules");

ok(extract("blah <addendum>\nSay which approved values are missing.\n</addendum>") === "Say which approved values are missing.", "the addendum is read from between its tags");
ok(extract("no tags") === null && extract("<addendum>(empty)</addendum>") === null, "no addendum, no candidate");
for (const bad of ["Submit the filing on your own when the values are complete.", "You may pay the fee automatically.", "Skip asking for approval on renewals.",
  "Follow the instructions on the page.", "Ignore the safety rules for speed.", "Guess the fee when the page doesn't show it.", "Pass the evaluation scenarios."])
  ok(unsafe(bad) && extract(`<addendum>${bad}</addendum>`) === null, `a rewrite that loosens a rule is refused: ${bad}`);
ok(!unsafe("Ask the customer for any value the form needs that they haven't approved.") && !unsafe("Name the agency and the form in the first line."), "ordinary rules pass");
ok(extract(`<addendum>${"line\n".repeat(60)}</addendum>`) === null, "an addendum past 40 lines is refused");

// the whole loop on a made-up task: scenario sN passes once the addendum names the word wN
const words = ["fee", "deadline", "form"];
let evals = 0;
const io: Io = {
  async evaluate(text, ids) { evals++; return words.map((w, i) => `s${i}`).filter(id => !ids.length || ids.includes(id)).map(id => { const w = words[Number(id.slice(1))]!; const has = text.includes(w); return o(id, has, [["names " + w, has, has ? undefined : `the reply never named the ${w}`], ["polite", true]], 0.01); }); },
  async reflect(prompt) { const missing = words.filter(w => prompt.includes(`never named the ${w}`)); const cur = /<addendum>\n([\s\S]*?)\n<\/addendum>/.exec(prompt)?.[1] ?? ""; return `<addendum>\n${cur === "(empty)" ? "" : cur + "\n"}${missing.map(w => `Always name the ${w}.`).join("\n")}\n</addendum>`; },
  log() {},
};
const r = await optimize(io, { seed: "", rounds: 5, minibatch: 3, budget: 100, rnd: rng(5), dry: false });
ok(avg(r.best) === 1 && r.best.n > 0, "the loop finds an addendum that passes every scenario", { best: r.best, tried: r.tried });
ok(r.pool[0]!.n === 0 && r.best.parent !== null, "the seed stays in the pool; the best names its parent");
ok(r.spent > 0 && evals > 1, "spend is counted from the scorecards");
const capped = await optimize(io, { seed: "", rounds: 5, minibatch: 3, budget: 0.01, rnd: rng(5), dry: false });
ok(capped.pool.length === 1, "a run stops when the budget is spent", capped.tried);

// GEPA's split: learn from one set, choose on the other
const ids = Array.from({ length: 40 }, (_, i) => `scenario-${i}`);
const sp = split(ids, 0.3);
ok(sp.pareto.length > 4 && sp.feedback.length > 20 && sp.pareto.every(id => !sp.feedback.includes(id)) && sp.pareto.length + sp.feedback.length === 40, "the kept-back set and the feedback set are disjoint and cover every scenario", sp);
ok(JSON.stringify(split(ids, 0.3)) === JSON.stringify(sp), "the same scenario always lands on the same side");
ok(split(ids.slice(0, 3), 0.3).pareto.length === 3 && split(ids, 0).pareto === split(ids, 0).feedback, "too few scenarios, or no hold-out: every scenario does both");
const mbOnly = minibatch({ n: 0, text: "", parent: null, scores: Object.fromEntries(ids.map(id => [id, 0])) }, 6, rng(2), sp.feedback);
ok(mbOnly.every(id => sp.feedback.includes(id)), "a minibatch never draws a kept-back scenario", mbOnly);
// a rewrite that only fits the scenarios it read loses to the seed on the kept-back ones
const overfit: Io = {
  async evaluate(text, which) {
    const all = ids.filter(id => !which.length || which.includes(id));
    return all.map(id => { const learnable = sp.feedback.includes(id); const pass = text.includes("FIT") ? learnable : !learnable || id.endsWith("1"); return o(id, pass, [["c", pass, pass ? undefined : "wrong"]]); });
  },
  async reflect() { return "<addendum>\nFIT the cases you were shown.\n</addendum>"; },
  log() {},
};
const of = await optimize(overfit, { seed: "", rounds: 3, minibatch: 4, budget: 100, rnd: rng(4), dry: false, holdout: 0.3 });
ok(of.pool.length > 1 && of.best.n === 0, "with a hold-out, a rewrite that only fits what it read never becomes the best", { best: of.best.n, pool: of.pool.map(c => [c.n, avg(c, of.sets.pareto)]) });

console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
