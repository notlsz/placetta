import { answer, type Deps, feed, fold, hash, type Line, Refused } from "./run.ts";
const ok = (x: unknown, what: string) => { if (!x) throw new Error(what); };
const LINE: Line = { code: "ab2cd3e", name: "Moonleaf Tea", name_zh: "月叶奶茶", place: "San Jose", opens: "2027-04", opened: false, way: "cafe", sign: 2, paper: 18, gift: "A free topping, for the first 50; really", shut: false, total: 0 };
function world(l: Line | null = { ...LINE }) {
  const who = new Map<string, { n: number; by: number | null }>(), hits = new Map<string, number>(), d: Deps = { ip: "203.0.113.9", now: () => Date.parse("2026-12-31T20:00:00Z"), line: c => Promise.resolve(l && c === l.code ? l : null),
    place: (_c, w) => { const m = who.get(w); return Promise.resolve(m ? { n: m.n, brought: [...who.values()].filter(x => x.by === m.n).length } : null); },
    join: (c, w, by) => { if (!l || c !== l.code) return Promise.resolve(null); const m = who.get(w); if (m) return Promise.resolve({ n: m.n, new: false }); if (l.shut || l.opened) return Promise.resolve(null); l.total++; who.set(w, { n: l.total, by }); return Promise.resolve({ n: l.total, new: true }); },
    hit: (k, limit) => { const n = (hits.get(k) ?? 0) + 1; hits.set(k, n); return Promise.resolve(n <= limit); } }; return { d, who, hits, l };
}
const A = "a".repeat(32), B = "b".repeat(32), refused = async (p: Promise<unknown>) => { try { await p; return ""; } catch (e) { return e instanceof Refused ? `${e.code} ${e.status}` : "other " + e; } };

Deno.test("a visitor sees the front, and nothing else of the store", async () => {
  const { d } = world(), r = await answer({ do: "see", s: "ab2cd3e" }, d); ok(JSON.stringify(Object.keys(r)) === '["line"]', "no place yet"); ok(!("code" in (r.line as object)) && (r.line as Line).name === "Moonleaf Tea", "its name, not its records");
});
Deno.test("a place is kept by the phone that made it up, and only its hash is written", async () => {
  const { d, who } = world(), r = await answer({ do: "join", s: "ab2cd3e", who: A }, d) as { mine: { n: number } }; ok(r.mine.n === 1, "the first"); ok(!who.has(A) && who.has(await hash("line:" + A)), "the word itself is nowhere");
  const again = await answer({ do: "join", s: "ab2cd3e", who: A }, d) as { mine: { n: number }; line: Line }; ok(again.mine.n === 1 && again.line.total === 1, "pressed twice it is the same place");
  const friend = await answer({ do: "join", s: "ab2cd3e", who: B, by: 1 }, d) as { mine: { n: number } }; ok(friend.mine.n === 2, "a friend stands behind"); const back = await answer({ do: "see", s: "ab2cd3e", who: A }, d) as { mine: { n: number; brought: number } }; ok(back.mine.brought === 1, "and the first one sees it");
});
Deno.test("what can't be is refused, and says why", async () => {
  const { d, l } = world(); ok(await refused(answer({ do: "join", s: "ab2cd3e" }, d)) === "who 400", "no word"); ok(await refused(answer({ do: "join", s: "ab2cd3e", who: "Jimmy" }, d)) === "who 400", "not a name"); ok(await refused(answer({ do: "see", s: "nothere" }, d)) === "none 404", "no such line"); ok(await refused(answer({ do: "see", s: "../etc" }, d)) === "none 404", "not a code"); ok(await refused(answer({ do: "drop", s: "ab2cd3e" }, d)) === "ask 400", "not a question");
  l!.opened = true; ok(await refused(answer({ do: "join", s: "ab2cd3e", who: A }, d)) === "opened 409", "it's open: walk in"); l!.opened = false; l!.shut = true; ok(await refused(answer({ do: "join", s: "ab2cd3e", who: A }, d)) === "shut 409", "closed by its owner");
});
Deno.test("one address can't fill a line, and the address isn't written down", async () => {
  const { d, hits } = world(); let n = 0; for (let i = 0; i < 40; i++) if (!(await refused(answer({ do: "join", s: "ab2cd3e", who: i.toString(16).padStart(32, "0") }, d)))) n++; ok(n === 30, "thirty an hour, got " + n); ok([...hits.keys()].every(k => !k.includes("203.0")), "only a part of its hash");
});
Deno.test("a calendar follows the store: a month until there is a day, then the day, with its number", () => {
  const now = Date.parse("2026-12-31T20:00:00Z"), m = feed(LINE, 38, "en", now), day = feed({ ...LINE, opens: "2027-04-17" }, 38, "zh", now);
  ok(m.includes("DTSTART;VALUE=DATE:20270401") && m.includes("SUMMARY:Moonleaf Tea opens this month") && !m.includes("VALARM"), "a month"); ok(day.includes("DTSTART;VALUE=DATE:20270417") && day.includes("DTEND;VALUE=DATE:20270418") && day.includes("SUMMARY:月叶奶茶 今天开业") && day.includes("TRIGGER:PT9H"), "a day, in Chinese");
  ok(m.replace(/\r\n /g, "").includes("You're number 38 in line.\\nA free topping\\, for the first 50\\; really"), "the number, and the owner's words, escaped"); ok(m.split("\r\n").every(x => new TextEncoder().encode(x).length <= 75), "no line over 75 bytes"); ok(day.split("UID:line-ab2cd3e@placetta.com").length === 2, "one event, always the same one");
  ok(!feed({ ...LINE, opens: "" }, null, "en", now).includes("VEVENT"), "no date, nothing to say"); ok(!feed({ ...LINE, shut: true }, 1, "en", now).includes("VEVENT"), "closed, nothing either"); ok(fold("é".repeat(80)).split("\r\n ").join("") === "é".repeat(80), "folding loses nothing");
});
