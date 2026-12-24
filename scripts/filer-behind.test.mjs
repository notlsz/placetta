// npm run test:fda (with the other small script tests): the nightly check of which filing worker is live.
import test from "node:test";
import assert from "node:assert/strict";
import { verdict } from "./filer-behind.mjs";
const now = Date.parse("2026-12-23T12:00:00Z"), c = (sha, date) => ({ sha: sha.repeat(8).slice(0, 40), date });
const list = [c("aaaaa1", "2026-12-23T09:00:00Z"), c("bbbbb2", "2026-12-20T09:00:00Z"), c("ccccc3", "2026-11-05T09:00:00Z")];
test("the newest is current; under a day behind is fine", () => {
  assert.equal(verdict({ commit: list[0].sha.slice(0, 9) }, list, now).code, 0);
  assert.equal(verdict({ commit: list[1].sha.slice(0, 9) }, list, now).code, 0);
});
test("older: how many changes never reached her, since when, and what to press", () => {
  const v = verdict({ commit: list[2].sha.slice(0, 9) }, list, now);
  assert.equal(v.code, 1); assert.match(v.say, /2 changes .* 2026-12-20/); assert.match(v.say, /RENDER_FILER_DEPLOY_HOOK/);
});
test("a build from before it said which it was is behind; no answer is said, not guessed", () => {
  assert.equal(verdict({ version: "2026-11-05" }, list, now).code, 1);
  assert.equal(verdict(null, list, now).code, 2);
});
