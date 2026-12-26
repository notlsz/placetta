// Tests for scripts/waiting.mjs. Run: node --test scripts/waiting.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BODY, next, TITLE } from "./waiting.mjs";

test("opens when someone waits, speaks again only for someone new, closes when nobody does", () => {
  assert.equal(next({ waiting: true, fresh: true }, false), "open");
  assert.equal(next({ waiting: true, fresh: false }, false), "open", "the issue was closed by hand and they still wait");
  assert.equal(next({ waiting: true, fresh: true }, true), "tell");
  assert.equal(next({ waiting: true, fresh: false }, true), "nothing");
  assert.equal(next({ waiting: false, fresh: false }, true), "close");
  assert.equal(next({ waiting: false, fresh: false }, false), "nothing");
  for (const bad of [null, undefined, {}, [], { waiting: 1, fresh: 0 }, "x"]) assert.equal(next(bad, true), "unknown");
});
test("the public page and the public log say nothing about who, how many or what for", () => {
  assert.doesNotMatch(TITLE + BODY, /\d|visa|store|order|email/i);
  const code = readFileSync(new URL("./waiting.mjs", import.meta.url), "utf8");
  assert.equal((code.match(/console\.log/g) ?? []).length, 1); assert.match(code, /console\.log\("done"\)/);
});
