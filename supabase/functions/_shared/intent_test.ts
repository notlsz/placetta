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

// 2026-12-25: /government, /universities and /nonprofits. Each says who is asking and what for, and the first reply asks one
// thing in two or three short sentences; what somebody typed never adds a line of its own to the email.
Deno.test("a government, a university and a nonprofit are each told apart, with a first reply that asks one thing", () => {
  const base = { ...LEAD, company: "King County, Washington", market: "King County, Washington", email: "pat@kingcounty.gov" };
  const g = leadAlert({ ...base, source: "government", answers: { quote: "261225-MBDA", kind: "pilot", numbers: { apps: 150, back: 40 } } });
  assertEquals(g.subject, "New request: a quote, and has it: the 90-day pilot, 261225-MBDA, King County, Washington");
  assert(g.text.includes("Their numbers: apps 150, back 40") && g.draft.subject === "King County, Washington x Placetta");
  assertEquals(g.draft.body, "Your quote is 261225-MBDA. Which permit type would you start with? Reply with one link to its checklist, and we'll set a start date.");
  const u = leadAlert({ ...base, source: "university", company: "Test University", answers: { first: "Ana", last: "Ruiz", role: "center", teams: 40, note: "Spring term\r\nBcc: x@y.z" } });
  assert(u.subject.includes("a university rate for an entrepreneurship center") && u.text.includes("Teams this term: 40") && u.text.includes("They wrote: Spring term Bcc: x@y.z") && !/\nBcc:/.test(u.text));
  assert(/how many student teams/.test(u.draft.body) && !/%|\$/.test(u.draft.body));
  const n = leadAlert({ ...base, source: "nonprofit", company: "邻里餐桌", page_lang: "zh", answers: { role: "place" } });
  assert(n.subject.includes("help for a nonprofit to open a place") && /所在的州/.test(n.draft.body) && n.draft.subject === "邻里餐桌 x 快哉");
  for (const x of [g, u]) assert(x.draft.body.split(/[.?!]\s/).length <= 3 && x.draft.body.length < 200);
  // every other request reads as it did
  assert(leadAlert(LEAD).subject === leadAlert({ ...LEAD, source: "landing" }).subject);
});
