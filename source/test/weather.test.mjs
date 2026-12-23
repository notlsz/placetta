import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
import * as w from "../site/js/weather.mjs";
const csv = s => readFileSync(new URL("./sample/" + s + ".csv", import.meta.url), "utf8");
test("local airport time to a real moment, both sides of daylight time", () => {
  assert.equal(w.moment("2026-12-20", "16:10", "America/Los_Angeles").toISOString(), "2026-12-21T00:10:00.000Z");
  assert.equal(w.moment("2026-07-04", "08:00", "America/New_York").toISOString(), "2026-07-04T12:00:00.000Z");
  assert.equal(w.moment("2026-12-20", "23:30", "Pacific/Honolulu").toISOString(), "2026-12-21T09:30:00.000Z");
  assert.equal(w.moment("2026-11-01", "12:00", "America/Chicago").toISOString(), "2026-11-01T18:00:00.000Z");
  assert.equal(w.local(new Date("2026-12-21T00:10:00Z"), "Asia/Shanghai"), "2026-12-21 08:10");
});
test("codes become plain words", () => {
  assert.deepEqual(w.sky("-SN BR"), ["light snow", "mist"]); assert.deepEqual(w.sky("+SN FG"), ["heavy snow", "fog"]); assert.deepEqual(w.sky("-FZRA"), ["freezing rain"]);
  assert.deepEqual(w.sky("+TSRA"), ["heavy thunderstorm with rain"]); assert.deepEqual(w.sky("VCSH"), []); assert.deepEqual(w.sky(""), []); assert.deepEqual(w.sky("BLSN"), ["blowing snow"]);
});
test("visibility reads like a pilot would say it", () => { assert.equal(w.miles(.25), "1/4 mile"); assert.equal(w.miles(2.5), "2 1/2 miles"); assert.equal(w.miles(1), "1 mile"); assert.equal(w.miles(10), "10 miles"); assert.equal(w.miles(6.21), "6 miles"); assert.equal(w.miles(0), "0 miles"); });
test("Seattle's real snowstorm on December 20 is found and described from the readings", () => {
  const r = w.parse(csv("SEA")); assert(r.length > 40); const s = w.sum(r); assert(s.helps); assert.match(s.text, /^Snow in \d+ of \d+ reports/); assert.match(s.text, /visibility down to 1\/4 mile/); assert.match(s.text, /cloud base as low as \d+ feet/); assert.match(s.worst.raw, /SN/);
  const snow = r.filter(x => x.sky.some(y => /snow/.test(y))).length; assert(s.text.includes(`Snow in ${snow} of ${r.length} reports`));
});
test("a fine day in Honolulu is reported as fine", () => { const s = w.sum(w.parse(csv("PHNL"))); assert.equal(s.helps, false); assert(!/snow|fog|thunder/i.test(s.text) || /^No rain, snow/.test(s.text)); });
test("foreign airports read too", () => { for (const a of ["EGLL", "ZSPD", "RJTT", "CYVR"]) assert(w.parse(csv(a)).length > 20, a); });
test("an error page is not taken for a record", () => assert.throws(() => w.parse("<html>busy</html>")));
test("the window runs from two hours before departure and never past 72 hours", () => { const p = new Date("2026-12-20T20:00:00Z"); let [a, b] = w.span(p, new Date("2026-12-21T18:00:00Z")); assert.equal(+p - +a, 72e5); assert.equal(b.toISOString(), "2026-12-21T18:00:00.000Z"); [a, b] = w.span(p, new Date("2026-12-30T18:00:00Z")); assert.equal(+b - +a, 72 * 36e5); });
test("the page keeps the bad hours and stays in time order", () => { const r = w.parse(csv("SEA")), c = w.choose(r, 20); assert.equal(c.length, 20); for (let i = 1; i < c.length; i++) assert(c[i].at >= c[i - 1].at); assert(c.some(x => x.vis === .25)); });
test("a busy archive is asked again, a broken one is reported", async () => {
  let n = 0; const ok = { status: 200, ok: true, text: async () => csv("SEA") }, busy = { status: 429, ok: false }, r = await w.record("SEA", new Date(0), new Date(1e6), async () => ++n < 3 ? busy : ok, async () => {}); assert.equal(n, 3); assert(r.length > 40);
  await assert.rejects(w.record("SEA", new Date(0), new Date(1e6), async () => busy, async () => {})); await assert.rejects(w.record("SEA", new Date(0), new Date(1e6), async () => ({ status: 500, ok: false }), async () => {}));
});
