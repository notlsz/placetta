// Tests for scripts/schedule-age.mjs. Run: node --test scripts/schedule-age.test.mjs
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { late, period } from "./schedule-age.mjs";

const H = 3600e3;

test("a cron line's period: its longest promised wait", () => {
  assert.equal(period("29 * * * *"), H);
  assert.equal(period("7,22,37,52 * * * *"), H / 4);
  assert.equal(period("43 7 * * *"), 24 * H);
  assert.equal(period("17 6 * * 1"), 7 * 24 * H);
  assert.equal(period("*/5 * * * *"), null);
  assert.equal(period("0 0 1 * *"), null);
});

test("late: three periods without a start, and never inside GitHub's ordinary two hours", () => {
  const now = Date.parse("2026-12-05T13:00:00Z");
  assert.equal(late(H / 4, now - 1.9 * H, now), false);   // the heartbeat, an ordinary delay
  assert.equal(late(H / 4, now - 5.4 * H, now), true);    // the heartbeat as found on 2026-12-05
  assert.equal(late(H, now - 2.5 * H, now), false);
  assert.equal(late(H, now - 7 * H, now), true);          // the hourly watch as found on 2026-12-05
  assert.equal(late(24 * H, now - 33 * H, now), false);   // a nightly that started nine hours after its minute
  assert.equal(late(24 * H, now - 73 * H, now), true);
});

test("every schedule in .github/workflows is a shape the reader knows", () => {
  for (const f of readdirSync(".github/workflows").filter(f => f.endsWith(".yml"))) {
    for (const m of readFileSync(`.github/workflows/${f}`, "utf8").matchAll(/^\s*-\s*cron:\s*["']([^"']+)["']/gm)) {
      assert.notEqual(period(m[1]), null, `${f}: "${m[1]}" is a schedule scripts/schedule-age.mjs can't read; teach it the shape`);
    }
  }
});
