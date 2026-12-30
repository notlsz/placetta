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
  const n = leadAlert({ ...base, market: null, source: "nonprofit", company: "邻里餐桌", page_lang: "zh", answers: { role: "place" } });
  assert(n.subject.includes("help for a nonprofit to open a place") && /所在的州/.test(n.draft.body) && n.draft.subject === "邻里餐桌 x 快哉");
  for (const x of [g, u]) assert(x.draft.body.split(/[.?!]\s/).length <= 3 && x.draft.body.length < 200);
  // every other request reads as it did
  assert(leadAlert(LEAD).subject === leadAlert({ ...LEAD, source: "landing" }).subject);
});

// 2026-12-26: each page ends in a book that asks three things. What the office asked for changes the first reply, and a
// name nobody was asked for is never missed.
Deno.test("a government's book asks for the pilot, the page review or an answer, and each gets its own first reply", () => {
  const base = { client_id: "c", created_at: "2026-12-26T09:00:00Z", page_lang: "en", email: "ana@city.gov", company: "City of Test", page_url: "https://www.placetta.com/government" };
  const g = (ask: string, more = {}, lang = "en") => leadAlert({ ...base, page_lang: lang, source: "government", answers: { ask, ...more } });
  assert(g("pilot").subject.includes("a government pilot") && g("pilot").draft.body === "Got your note from City of Test. Which permit type would you start with? Reply with one link to its checklist, and we'll set a start date.");
  assert(g("review").subject.includes("a government page review") && g("review").draft.body === "Got your note from City of Test. Which page should we read first? Reply with one link, and we'll set a start date.");
  const q = g("question", { note: "Do you read PDFs?" });
  assert(q.text.includes("They wrote: Do you read PDFs?") && q.draft.body.includes("we'll answer in writing") && !/start date|pilot/.test(q.draft.body));
  assert(g("review", {}, "zh").draft.body.includes("先读哪一页") && g("question", {}, "zh").draft.body.includes("书面答复"));
  assert(!/Name:/.test(g("pilot").text), "no name was asked for, so none is said to be missing");
  // a quote already handed over is still what the reply is about
  assert(g("review", { quote: "261226-MBDA", kind: "review" }).draft.body.startsWith("Your quote is 261226-MBDA."));
});
Deno.test("the plan someone made on the page comes with their note, and a state already picked isn't asked for again", () => {
  const base = { client_id: "c", created_at: "2026-12-26T09:00:00Z", page_lang: "en", email: "ana@example.org", company: "Neighbors' Table", page_url: "https://www.placetta.com/nonprofits" };
  const n = leadAlert({ ...base, source: "nonprofit", market: "California", answers: { role: "start", plan: { state: "california", idea: "pantry" } } });
  assert(n.text.includes("Plan on the page: pantry, california") && n.draft.body === "Got your note from Neighbors' Table. Reply with what you're opening or renewing, and we'll send what it takes and a price in writing.");
  const u = leadAlert({ ...base, source: "university", market: "Austin", answers: { role: "team", plan: { city: "austin-tx", idea: "coffee" } } });
  assert(u.text.includes("Plan on the page: coffee, austin tx") && !/Teams this term/.test(u.text));
});


Deno.test("each page's request is told as it was asked, with one question back, in the reader's language", () => {
  const none = { ...LEAD, company: null, answers: {} as Record<string, unknown> };
  const want: [string, Record<string, unknown>, string, RegExp, RegExp][] = [
    ["visas", { market: "Japan", answers: { passport: "United States" } }, "New request: a visa for Japan, ops@acme.cn", /When do you fly\?$/, /您哪天出发？$/],
    ["visas", { market: "Japan" }, "New request: a visa for Japan, ops@acme.cn", /which passport do you hold\?$/, /持哪国护照？$/],
    ["partner", { company: "Lin Realty" }, "New request: the partner program, Lin Realty", /How many openings/, /多少家店？$/],
    ["partner", { company: "Lin Realty", answers: { way: "refer", volume: "1–10" } }, "New request: the partner program, Lin Realty", /How many openings/, /多少家店？$/],
    ["partner", { company: "Lin Realty", answers: { way: "cosell", volume: "30", from: "home" } }, "New request: the partner program, Lin Realty", /Which cities are those stores opening in\?$/, /哪些城市？$/],
    ["sponsor", { company: "Acme POS" }, "New request: sponsoring Placetta, Acme POS", /Which readers/, /哪些读者看到您？$/],
    ["plan_page", { company: "Moon Tea", market: "San Jose", page_url: "https://www.placetta.com/plan?kind=milk-tea-shop&city=san-jose", answers: { business: "milk tea shop", place: "San Jose", city: "san-jose", done: 3, of: 16, open: "2027-04" } },
      "New request: a plan kept, milk tea shop in San Jose, Moon Tea", /^Your plan for a milk tea shop in San Jose is saved: https:\/\/www\.placetta\.com\/plan\?kind=milk-tea-shop&city=san-jose Do you have the space yet\?$/, /店面定了吗？$/],
  ];
  for (const [source, more, subject, en, zh] of want) {
    const a = leadAlert({ ...none, ...more, source } as never), z = leadAlert({ ...none, ...more, source, page_lang: "zh-Hant" } as never);
    assertEquals(a.subject, subject); assert(en.test(a.draft.body), a.draft.body); assert(zh.test(z.draft.body), z.draft.body);
    assert((a.draft.body.match(/\?/g) ?? []).length - (source === "plan_page" ? 1 : 0) === 1, "one question: " + a.draft.body);
    assert(!/asked for a plan\b/.test(a.text) && a.text.includes(a.draft.body), a.text);
  }
  assert(leadAlert({ ...none, source: "partner", company: "Lin Realty", answers: { way: "cosell", volume: "30", from: "home" } } as never).text.startsWith("Lin Realty applied to join the partner program, bringing franchisees, about 30 stores a year."));
  const p = leadAlert({ ...none, source: "plan_page", company: "Moon Tea", market: "San Jose", answers: { business: "auto repair shop", place: "San Jose", done: 3, of: 16, open: "2027-04" } } as never);
  assert(p.text.startsWith("Moon Tea kept a plan: auto repair shop in San Jose, 3 of 16 filings done, opening 2027-04.")); assert(/Your plan for an auto repair shop/.test(p.draft.body));
});

// 2026-12-30: "Book a call" on the site (site/call.js) saves a day, a part of it and the visitor's own zone. The team's email says all
// three, and the reply ready to send gives them an hour and asks for one thing, the number; what somebody typed adds no line of its own.
Deno.test("a call asked for on the site says when, in whose time, and drafts a reply that asks one thing", () => {
  const base = { ...LEAD, company: null, market: null, email: "mei@example.com", source: "call", page_url: "https://www.placetta.com/" }, want = { day: "2027-01-04", part: "afternoon", zone: "America/New_York", what: "Twelve tea shops\r\nBcc: x@y.z in Austin" };
  const a = leadAlert({ ...base, answers: want } as never);
  assert(/call, Monday, January 4 afternoon/.test(a.subject), a.subject); for (const x of ["Monday, January 4, afternoon", "America/New_York", "mei@example.com", "Twelve tea shops Bcc: x@y.z in Austin"]) assert(a.text.includes(x), x);
  assertEquals(a.draft.body.split("\n").filter(Boolean).filter(l => l.includes("?")).length, 1); assert(a.draft.body.includes("Does Monday, January 4 at 2:00 PM, your time, work? Reply with the number to reach you on, and we'll call."), a.draft.body); assertEquals(a.replyTo, "mei@example.com");
  const z = leadAlert({ ...base, page_lang: "zh", answers: want } as never); assert(/1月4日/.test(z.draft.body) && /下午 2 点/.test(z.draft.body) && /回复一个能打给您的号码/.test(z.draft.body), z.draft.body);
  // a row written by hand: a day that isn't one, a part nobody offers
  for (const bad of [{ day: "2027-99-99", part: "midnight" }, { day: "<b>", part: null }, {}]) { const x = leadAlert({ ...base, answers: bad } as never); assert(!/Invalid|undefined|null|<b>|midnight/.test(x.subject + x.text + x.draft.body), x.text); }
});
