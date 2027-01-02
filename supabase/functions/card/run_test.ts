import { answer, type Deps, hash, Refused, type Seen } from "./run.ts";
import { ANIMALS, due, next, planOf, usual, weekOf } from "../_shared/cards.ts";
const ok = (x: unknown, what: string) => { if (!x) throw new Error(what); }, eq = (a: unknown, b: unknown, what: string) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error(`${what}: ${x} is not ${y}`); };
const A = "a".repeat(32), S = "ab2cd3e", refused = async (p: Promise<unknown>) => { try { await p; return ""; } catch (e) { return e instanceof Refused ? `${e.code} ${e.status}` : "other " + e; } };
const PLAN = { way: "count", at: [2, 5], gives: ["A small cookie", "Anything on the shelf"], bring: "One for each of you", year: "A whole cake" };
function world(over: Partial<Seen> = {}) {
  const hits = new Map<string, number>(), asked: unknown[] = [], guests = new Map<string, { n: number; lines: { k: "had" | "gold" | "white"; w?: string; d: string }[]; given: string[]; wait: number }>(), base = { brand: { name: "Your Bakery", name_zh: "", wall: "#F5A3B7", stripe: [["#C8352D", .4]] as [string, number][], wares: [{ id: "guava", en: "Guava roll", c: "#C8352D", p: "guava" }], plan: PLAN, gold: true }, place: "Burbank", shut: false, today: "2027-01-01", shops: 1, ...over };
  const d: Deps = { ip: "203.0.113.9", hit: (k, limit) => { const n = (hits.get(k) ?? 0) + 1; hits.set(k, n); return Promise.resolve(n <= limit); },
    see: (c, w) => { const g = w ? guests.get(w) : null; return Promise.resolve(c === S ? { ...base, me: g ? { n: g.n, brought: false, lines: g.lines, given: g.given, wait: g.wait, todays: g.lines.length } : null } as Seen : null); },
    knit: (c, w, ware, by) => { asked.push(["knit", ware, by]); if (c !== S) return Promise.resolve("none"); let g = guests.get(w); if (!g) guests.set(w, g = { n: guests.size + 1, lines: [], given: [], wait: 0 }); if (g.wait) return Promise.resolve("soon"); g.lines.push({ k: "had", ...(ware ? { w: ware } : {}), d: base.today }); return Promise.resolve("ok"); },
    give: (_c, w, key, a) => { asked.push(["give", key, a]); if (a !== 3) return Promise.resolve("animal"); const g = guests.get(w)!; if (key) g.given.push(key); else g.lines.push({ k: "gold", d: base.today }); return Promise.resolve("ok"); },
    forget: (_c, w) => Promise.resolve(guests.delete(w)) }; return { d, guests, hits, asked };
}
type R = { card: Record<string, unknown>; me: { n: number; lines: unknown[]; due: { key: string; say: string }[]; next: { left: number; say: string } | null; wait: number } | null };
const ask = (b: Record<string, unknown>, d: Deps) => answer({ s: S, who: A, ...b }, d) as unknown as Promise<R>;

Deno.test("a visitor sees the brand, and nothing it keeps to itself", async () => {
  const { d } = world(), r = await answer({ do: "see", s: S }, d) as unknown as R; ok(r.me === null, "no card yet"); eq(Object.keys(r.card).sort(), ["bring", "gold", "name", "name_zh", "place", "shops", "shut", "stripe", "today", "wall", "wares"], "only this");
});
Deno.test("a visit is a line, kept by the phone's word and written down as its hash", async () => {
  const { d, guests } = world(), r = await ask({ do: "knit", w: "guava" }, d); eq(r.me!.lines, [{ k: "had", w: "guava", d: "2027-01-01" }], "one line"); eq(r.me!.next, { left: 1, say: "A small cookie" }, "and what comes next"); ok(!guests.has(A) && guests.has(await hash("card:" + A)), "the word itself is nowhere");
  const two = await ask({ do: "knit" }, d); eq(two.me!.due, [{ key: "2", say: "A small cookie", line: 2 }], "the second is worth something");
});
Deno.test("what was earned is handed over once, by whoever knows the animal", async () => {
  const { d, asked } = world(); await ask({ do: "knit", w: "guava" }, d); eq(await refused(ask({ do: "give", key: "2", a: 3 }, d)), "had 409", "not before it is earned"); await ask({ do: "knit" }, d);
  eq(await refused(ask({ do: "give", key: "2", a: 4 }, d)), "animal 403", "another animal"); eq(await refused(ask({ do: "give", key: "2" }, d)), "animal 403", "none"); eq(await refused(ask({ do: "give", key: "5", a: 3 }, d)), "had 409", "something it hasn't earned never reaches the database"); ok(!asked.some(x => (x as unknown[])[1] === "5"), "asked");
  const r = await ask({ do: "give", key: "2", a: 3 }, d); eq(r.me!.due, [], "given"); eq(await refused(ask({ do: "give", key: "2", a: 3 }, d)), "had 409", "and not again"); const g = await ask({ do: "gold", a: 3 }, d); eq((g.me!.lines.at(-1) as { k: string }).k, "gold", "a gold one, because they felt like it");
});
Deno.test("what can't be is refused, and says why", async () => {
  const { d } = world(); eq(await refused(answer({ do: "knit", s: S }, d)), "who 400", "no word"); eq(await refused(answer({ do: "knit", s: S, who: "Jimmy" }, d)), "who 400", "not a name"); eq(await refused(answer({ do: "see", s: "../etc" }, d)), "none 404", "not a code"); eq(await refused(answer({ do: "see", s: "zzzzzzz" }, d)), "none 404", "no such store"); eq(await refused(answer({ do: "dance", s: S }, d)), "ask 400", "nothing it does"); eq(await refused(ask({ do: "knit", w: "a b" }, d)), "ware 400", "not a thing");
});
Deno.test("an address asks only so often, and isn't written down; a whole store's wifi still fits", async () => {
  const { d, hits } = world(); let n = 0; for (let i = 0; i < 1300; i++) if (!(await refused(answer({ do: "knit", s: S, who: i.toString(16).padStart(32, "0") }, d)))) n++; eq(n, 1200, "an hour"); ok([...hits.keys()].every(k => !k.includes("203.0")), "only a part of its hash");
});
Deno.test("a card that isn't wanted any more is gone", async () => { const { d, guests } = world(); await ask({ do: "knit" }, d); const r = await ask({ do: "forget" }, d); ok(r.me === null && guests.size === 0, "all of it"); });
Deno.test("three lines in a day, and the page waits for tomorrow", async () => { const { d } = world(); await ask({ do: "knit" }, d); await ask({ do: "knit" }, d); const r = await ask({ do: "knit" }, d); eq(r.me!.wait, 720, "tomorrow"); });

Deno.test("what a card earns: the numbers, again every round, and nothing twice", () => {
  const p = planOf(PLAN)!, L = (n: number) => Array.from({ length: n }, () => ({ k: "had" as const, w: "guava", d: "2026-11-02" })); eq(due(p, L(7), [], "2027-01-01").map(x => x.key), ["2", "5", "7"], "two, five, and two more"); eq(due(p, L(7), ["5"], "2027-01-01").map(x => [x.key, x.say]), [["2", "A small cookie"], ["7", "A small cookie"]], "not what was given"); eq(next(p, L(7)), { left: 3, say: "Anything on the shelf" }, "three more"); eq(next(p, L(5)), { left: 2, say: "A small cookie" }, "and round again");
  eq(due(p, [{ k: "had", d: "2026-01-02" }, { k: "white", d: "2026-01-02" }], ["2"], "2027-01-01"), [{ key: "f1", say: "One for each of you", line: 2 }], "one for bringing somebody"); eq(due(p, [{ k: "had", d: "2026-01-02" }], [], "2027-01-02").map(x => x.key), ["y1"], "a year old today"); eq(due(p, [{ k: "had", d: "2026-01-02" }], [], "2027-02-03"), [], "and a month later it isn't news"); eq(due(p, [{ k: "had", d: "2024-02-29" }], [], "2027-02-28").map(x => x.key), ["y3"], "a leap day has one every year"); eq(due(p, [], [], "2027-01-01"), [], "nobody yet");
});
Deno.test("a week's own, and a season's", () => {
  const w = planOf({ way: "week", gives: ["Half off your usual"] })!, l = [{ k: "had" as const, w: "pie", d: "2026-12-30" }, { k: "had" as const, w: "tea", d: "2026-12-31" }, { k: "had" as const, w: "pie", d: "2027-01-01" }]; eq(weekOf("2027-01-01"), "2026-w53", "the year's first Friday is the last week's"); eq(weekOf("2027-01-04"), "2027-w01", "and Monday is the first's"); eq(weekOf("2026-06-15"), "2026-w25", "June"); eq(due(w, l, [], "2027-01-01").map(x => x.key), ["2026-w53"], "this week's"); eq(due(w, l, ["2026-w53"], "2027-01-03"), [], "once"); eq(due(w, l, ["2026-w53"], "2027-01-04").map(x => x.key), ["2027-w01"], "and on Monday there is another"); eq(usual(l), "pie", "what they have most"); eq(next(w, l), null, "nothing to count");
  const s = planOf({ way: "season", at: [3], gives: ["This winter's own"], from: "2026-12-01", to: "2027-02-28", of: ["pie"], need: 2 })!; eq(due(s, l, [], "2027-01-01").map(x => x.key), ["s2026-12-01"], "three, two of them pies"); eq(due(s, [...l.slice(1), { k: "had", w: "tea", d: "2027-01-01" }], [], "2027-01-01"), [], "one pie isn't two"); eq(next(s, l.slice(1)), { left: 1, say: "This winter's own" }, "one more"); eq(due(s, l.map(x => ({ ...x, d: "2026-11-30" })), [], "2027-01-01"), [], "nor are last season's");
});
Deno.test("a plan is words and numbers that rise, or nothing", () => {
  eq(planOf({ way: "count", at: [12, 5, 5, -1, 3.5, 9999], gives: ["<b>A cookie</b> https://x.co", "Anything"] }), { way: "count", at: [5, 12], gives: ["b A cookie /b x.co", "Anything"] }, "tidied"); eq(planOf({ way: "count", at: [], gives: ["x"] }), null, "no number"); eq(planOf({ way: "count", at: [5, 9], gives: ["x"] }), null, "a number with nothing to give"); eq(planOf({ way: "lottery", at: [5], gives: ["x"] }), null, "never by chance"); eq(planOf(null), null, "nothing"); eq(planOf({ way: "season", at: [5], gives: ["x"], from: "2027-02-30", to: "2027-03-01" }), null, "a day that isn't"); ok(ANIMALS.length === 10 && new Set(ANIMALS).size === 10, "ten animals");
});
