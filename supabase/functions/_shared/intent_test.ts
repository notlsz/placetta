import { assert, assertEquals } from "jsr:@std/assert@1";
import { alertFor, companyOf, freshLead, HOT, leadAlert, leadId, parseBody, score } from "./intent.ts";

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

const LEAD = { client_id: "3f2c1a90-1b2c-4d3e-8f4a-5b6c7d8e9f00", created_at: "2026-12-23T10:00:00Z", page_lang: "en", market: "Ningbo", email: "ops@acme.cn", company: "Acme Foods",
  answers: { file: "fda-ffr", name: "Food Facility Registration", need: "renewal" }, utm: {}, page_url: "https://www.placetta.com/guides/forms/fda-ffr", referrer: "https://www.google.com/" };
Deno.test("a saved request is read by its id alone, and only while it's new", () => {
  assertEquals(leadId({ lead: LEAD.client_id }), LEAD.client_id);
  assertEquals(leadId({ lead: "1 or 1=1" }), null);
  assertEquals(leadId({ s: "abcdefgh12", sig: "pricing_view" }), null);
  assert(freshLead(LEAD, new Date("2026-12-23T10:03:00Z")));
  assert(!freshLead(LEAD, new Date("2026-12-23T10:11:00Z")));
});
Deno.test("the team's email names the filing, the person and the page, and drafts a reply that states nothing new", () => {
  const a = leadAlert(LEAD);
  assertEquals(a.subject, "New request: Food Facility Registration (renewal), Acme Foods");
  for (const x of ["ops@acme.cn", "Ningbo", "/guides/forms/fda-ffr", "google.com"]) assert(a.text.includes(x), x);
  assertEquals(a.draft.subject, "Acme Foods x Placetta");
  assert(a.draft.body.includes("current license or registration number"));
  assert(a.draft.body.split(/(?<=[.?])\s/).length <= 3);
});
Deno.test("a Chinese page's request gets a Chinese draft, and a line break can't add a header", () => {
  const a = leadAlert({ ...LEAD, page_lang: "zh", company: "宁波食品\r\nBcc: x@y.z", answers: { ...LEAD.answers, name: "FDA 食品设施注册" } });
  assert(/已收到您的申请：FDA 食品设施注册（续期）/.test(a.draft.body));
  assert(!/[\r\n]/.test(a.subject) && !/[\r\n]/.test(a.draft.subject));
  assertEquals(leadAlert(LEAD).replyTo, "ops@acme.cn");
  assertEquals(leadAlert({ ...LEAD, email: "a@b.co\r\nBcc: x@y.zz" }).replyTo, undefined);
});
Deno.test("a plan request without a filing says so", () => {
  const a = leadAlert({ ...LEAD, answers: { business: "restaurant", city: "Los Angeles" } });
  assertEquals(a.subject, "New request: a plan for restaurant in Los Angeles, Acme Foods");
});
