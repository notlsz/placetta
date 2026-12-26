import { assertEquals } from "jsr:@std/assert@1";
import { parseBatch } from "./parse.ts";

Deno.test("a page's batch is kept, cut to size", () => {
  const b = parseBatch(JSON.stringify({ s: "abc12345-x", p: "/visas", e: [{ n: "view", t: 0, d: { lang: "en", w: 1300, nested: { a: 1 } } }, { n: "click", l: "x".repeat(300), t: 5 }, { n: "bad name!", t: 1 }] }))!;
  assertEquals(b.events.length, 2);
  assertEquals(b.events[0].data, { lang: "en", w: 1300 });
  assertEquals(b.events[1].label!.length, 120);
});
Deno.test("anything else is refused", () => {
  assertEquals(parseBatch("nope"), null);
  assertEquals(parseBatch(JSON.stringify({ s: "short", p: "/", e: [{ n: "view" }] })), null);
  assertEquals(parseBatch(JSON.stringify({ s: "abc12345", p: "nopath", e: [{ n: "view" }] })), null);
  assertEquals(parseBatch(JSON.stringify({ s: "abc12345", p: "/", e: [] })), null);
});

Deno.test("the visitor and the first source are kept when well formed", () => {
  const b = parseBatch(JSON.stringify({ s: "abc12345", v: "vis-12345678", f: "google/cpc/brand", p: "/", e: [{ n: "view" }] }))!;
  assertEquals([b.visitor, b.first], ["vis-12345678", "google/cpc/brand"]);
  assertEquals(parseBatch(JSON.stringify({ s: "abc12345", v: "<x>", p: "/", e: [{ n: "view" }] }))!.visitor, null);
});
