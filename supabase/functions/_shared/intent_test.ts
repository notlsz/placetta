import { assert, assertEquals } from "jsr:@std/assert@1";
import { alertFor, companyOf, HOT, parseBody, score } from "./intent.ts";

Deno.test("a company reading pricing and clicking a plan is hot; a home network reading pricing once is not", () => {
  assert(score([{ sig: "pricing_view" }, { sig: "price_plan_click" }], { sessions: 1, company: "Chipotle" }) >= HOT);
  assert(score([{ sig: "pricing_view" }], { sessions: 1 }) < HOT);
  assertEquals(score([{ sig: "pricing_view" }, { sig: "pricing_view" }], { sessions: 1 }), 30);
});
Deno.test("consumer and cloud networks are never named as a company", () => {
  assertEquals(companyOf({ company: { name: "Comcast Cable", domain: "comcast.net", type: "isp" } }), null);
  assertEquals(companyOf({ company: { name: "Amazon.com", domain: "amazon.com", type: "hosting" } }), null);
  assertEquals(companyOf({ company: { name: "Darden Restaurants", domain: "darden.com", type: "business" } }), { name: "Darden Restaurants", domain: "darden.com" });
});
Deno.test("the alert names a reply-by time a day out and drafts a short first touch", () => {
  const a = alertFor({ company: "Darden", domain: "darden.com", score: 100, sigs: [{ sig: "pricing_view" }], now: new Date("2026-12-14T12:00:00Z") });
  assert(a.text.includes("15 Dec 2026 12:00 UTC"));
  assertEquals(a.draft.subject, "Darden x Placetta");
  assert(a.draft.body.split(/(?<=[.?])\s/).length <= 3);
});
Deno.test("bodies with unknown signals, odd ids or other sites' paths are dropped", () => {
  assertEquals(parseBody({ s: "abc", sig: "pricing_view", path: "/" }), null);
  assertEquals(parseBody({ s: "abcdefgh12", sig: "nope", path: "/" }), null);
  assertEquals(parseBody({ s: "abcdefgh12", sig: "pricing_view", path: "https://x.com" }), null);
  assertEquals(parseBody({ s: "abcdefgh12", sig: "pricing_view", path: "/", email: "A@B.co" })?.email, "a@b.co");
});
