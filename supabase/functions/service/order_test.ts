import { assert, assertEquals } from "jsr:@std/assert@1";
import { delawareDetails, dueOf, openNow, renewalChecks, renewalDetails, serviceChecks, serviceDetails, SERVICES } from "../../../src/services/sell.ts";
import { DE_TAX, daysInYear, franchiseTax, readNumber, taxByAssets, taxByShares } from "../../../src/services/delaware.ts";
import { SIMPLE } from "../../../src/pricing.ts";
import { detailEmails, paidEmails, serviceCheckoutParams, serviceFromSession, serviceOrder, serviceRef, serviceTask } from "./order.ts";
import { recordService } from "./record.ts";

const S = SERVICES["fda-food-renewal"], day = new Date("2026-12-23T12:00:00Z");
const facility = { name: "Lotus Foods Co.", address: "88 Harbor Road, Oakland, CA 94607", number: "12345678901", duns: "123456789" };
const given = { contact: "Mei Chen", email: "mei@lotus.example", phone: "", authorized: true, facilities: [facility] };

Deno.test("the price is the published renewal, and orders stop before the FDA's own deadline", () => {
  assertEquals(S.usd, 99);
  assert(Date.parse(S.ordersUntil!) < Date.parse(S.deadline!));
  // 11:59 PM on December 31 in New York
  assertEquals(new Date(S.deadline!).toLocaleString("en-US", { timeZone: "America/New_York" }), "12/31/2026, 11:59:00 PM");
  assert(openNow(S, day) && !openNow(S, new Date("2026-12-31T17:00:01Z")));
  assert("error" in serviceOrder({ service: S.id }, new Date("2027-01-02T00:00:00Z")), "no order is taken once it can't be submitted in time");
});

Deno.test("an order: checked here, never the page's word for what it costs", () => {
  const o = serviceOrder({ service: S.id, qty: 3, usd: 1, price: 1, lang: "zh", sid: "abcdefgh1", src: "direct" }, day);
  assert(!("error" in o));
  const p = serviceCheckoutParams(o, "https://www.placetta.com");
  assertEquals([p["line_items[0][price_data][unit_amount]"], p["line_items[0][quantity]"], p["metadata[usd]"], p["metadata[kind]"], p["metadata[pl_sid]"]], ["9900", "3", "297", "service", "abcdefgh1"]);
  for (const bad of [{ service: "x" }, { service: "constructor" }, { service: S.id, qty: 0 }, { service: S.id, qty: 1.5 }, { service: S.id, qty: 21 }, { service: S.id, qty: "many" }]) assert("error" in serviceOrder(bad, day), JSON.stringify(bad));
});

Deno.test("the payment page says the FDA charges nothing and that Placetta isn't the FDA, in both languages", () => {
  for (const lang of ["en", "zh"] as const) {
    const o = serviceOrder({ service: S.id, lang }, day); assert(!("error" in o));
    const p = serviceCheckoutParams(o, "https://www.placetta.com"), said = p["line_items[0][price_data][product_data][description]"] + p["custom_text[submit][message]"];
    assert(lang === "en" ? /FDA charges nothing/.test(said) && /not the FDA/.test(said) && /free, on the FDA's site/.test(said) : /FDA 对续期不收任何费用/.test(said) && /不是 FDA/.test(said) && /免费自行办理/.test(said));
  }
});

Deno.test("an order is recorded only when it was paid, in dollars, at its price", () => {
  const paid = { id: "cs_live_abcdefghijkl", payment_status: "paid", amount_total: 9900, currency: "usd", metadata: { kind: "service", service: S.id, qty: "1", lang: "en" }, customer_details: { email: "a@b.test" } };
  assertEquals(serviceFromSession(paid)?.email, "a@b.test");
  for (const x of [{ payment_status: "unpaid" }, { amount_total: 100 }, { currency: "eur" }, { metadata: { ...paid.metadata, kind: "visa" } }, { metadata: { ...paid.metadata, qty: "2" } }, { metadata: { ...paid.metadata, service: "other" } }]) assertEquals(serviceFromSession({ ...paid, ...x }), null, JSON.stringify(x));
});

Deno.test("the buyer and the team are written to once, whoever records it first", async () => {
  const sent: { to: string[]; subject: string }[] = []; let made = true;
  const db = { rpc: (_fn: string, _a: Record<string, unknown>) => Promise.resolve({ data: { ref: "PS-AAAA-BBBB", created: made }, error: null }) };
  const env = (k: string) => ({ RESEND_API_KEY: "re_x", MAIL_FROM: "Placetta <orders@placetta.com>" } as Record<string, string>)[k];
  const f = ((_u: string, i: { body: string }) => { sent.push(JSON.parse(i.body)); return Promise.resolve(new Response("{\"id\":\"1\"}", { status: 200 })); }) as unknown as typeof fetch;
  const v = { session: "cs_live_abcdefghijkl", cents: 9900, service: S, qty: 1, email: "a@b.test", lang: "en" as const };
  await recordService(db, env, v, f); assertEquals(sent.length, 2);
  made = false; await recordService(db, env, v, f); assertEquals(sent.length, 2);
  assert(/^PS-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(serviceRef()));
  assert(/isn't connected with the FDA/.test(paidEmails(v, "PS-AAAA-BBBB", "https://www.placetta.com").buyer.text));
});

Deno.test("the facilities: half-right numbers and secrets are refused, a missing number is said first", () => {
  const ok = renewalDetails(given, 1); assert(!("error" in ok), JSON.stringify(ok));
  const bad = (x: Record<string, unknown>, f: Record<string, unknown> = {}) => "error" in renewalDetails({ ...given, facilities: [{ ...facility, ...f }], ...x }, 1);
  assert(bad({ authorized: false }) && bad({ email: "mei@lotus" }) && bad({ contact: " " }) && bad({ facilities: [] }) && bad({ facilities: [facility, facility] }));
  assert(bad({}, { number: "123" }) && bad({}, { duns: "12-345" }) && bad({}, { name: "" }) && bad({}, { address: "Oakland" }) && bad({}, { changed: "my password is hunter22" }) && bad({}, { agent: "PIN: 88123456" }) && bad({}, { changed: "密码：abc12345" }));
  const late = renewalDetails({ ...given, facilities: [{ ...facility, number: "", duns: "", foreign: true }] }, 1); assert(!("error" in late));
  const c = renewalChecks(late.details);
  assertEquals(c.map((x) => x.level), ["stop", "stop", "stop"]);
  assert(/DUNS/.test(c[0].en) && c.every((x) => x.zh.length > 5));
  const m = detailEmails("fda-food-renewal", late.details, "PS-AAAA-BBBB", "zh");
  assert(/STOP/.test(m.team.text) && /请勿通过邮件发送密码/.test(m.buyer.text));
});

/* ------------------------------------------------------------------ a new FDA registration, and Delaware's report */
const R = SERVICES["fda-food-registration"], D = SERVICES["delaware-annual-report"];
const company = { contact: "Ada Reyes", email: "ada@finch.example", phone: "", authorized: true, company: "Finch Labs, Inc.", file: "7654321", does: "Software for dentists", address: "1 Market Street, San Francisco, CA 94105",
  authorizedShares: "10,000,000", issued: "8,000,000", assets: "$100,000", par: "0.0001", formed: "", changed: "", directors: "Ada Reyes, 1 Market Street\nLee Park, 2 Pine Street", signer: "Ada Reyes, CEO, 1 Market Street" };

Deno.test("each service sells at its published price, and only while it can still be done in time", () => {
  assertEquals([S.usd, R.usd, D.usd], [SIMPLE.renewalUsd, SIMPLE.licenseOnApprovalUsd, SIMPLE.renewalUsd]);
  // the renewal closes at noon Eastern on December 31; a new registration has no last day, so January's buyers have a door
  const after = new Date("2027-01-04T15:00:00Z");
  assert(!openNow(S, after) && openNow(R, after) && openNow(D, after));
  const shut = serviceOrder({ service: S.id }, after); assert("error" in shut && /fda-registration/.test(shut.error) && /fda-registration/.test(shut.zh), "a closed renewal says where to go");
  // Delaware: the state's site shuts at 11:45 PM Eastern on March 1, and orders stop the Friday before
  assertEquals(new Date(D.deadline!).toLocaleString("en-US", { timeZone: "America/New_York" }), "3/1/2027, 11:45:00 PM");
  assertEquals(new Date(D.ordersUntil!).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "long", hour: "numeric" }).replace(",", ""), "Friday 12 PM");   // one version of Deno writes a comma there, another doesn't
  assert(openNow(D, new Date("2027-02-26T16:59:59Z")) && !openNow(D, new Date("2027-02-26T17:00:00Z")));
  assertEquals([dueOf(S), dueOf(D), dueOf(R, new Date("2027-01-04T15:00:00Z"))], [S.deadline, D.deadline, "2027-01-06T15:00:00.000Z"]);
  assert("error" in serviceOrder({ service: D.id, qty: 2 }, day), "one order, one company");
});

Deno.test("every service's payment page says what isn't in the price and that Placetta isn't the agency, and comes back to its own page", () => {
  for (const x of [S, R, D]) for (const lang of ["en", "zh"] as const) {
    const o = serviceOrder({ service: x.id, lang }, day); assert(!("error" in o));
    const p = serviceCheckoutParams(o, "https://www.placetta.com"), said = p["line_items[0][price_data][product_data][description]"] + p["custom_text[submit][message]"];
    assert(lang === "en" ? /private company, not/.test(said) && /by yourself/.test(said) && /back in full/.test(said) : /私营公司，不是/.test(said) && /自行/.test(said) && /全额退还/.test(said), said);
    assertEquals(p.cancel_url, `https://www.placetta.com${lang === "zh" ? "/zh" : ""}${x.page}`);
    assert(p.success_url.startsWith(`https://www.placetta.com${x.thanks}?`) && p["line_items[0][price_data][unit_amount]"] === String(x.usd * 100));
  }
  const de = serviceOrder({ service: D.id }, day); assert(!("error" in de));
  assert(/\$50 report fee aren't included/.test(serviceCheckoutParams(de, "https://www.placetta.com")["line_items[0][price_data][product_data][description]"]), "nobody pays $99 thinking it covers the state's tax");
});

Deno.test("Delaware's tax: the state's own worked examples, and the bill every founder gets", () => {
  // corp.delaware.gov/frtaxcalc/, read 2026-12-24
  assertEquals([taxByShares(5_000), taxByShares(5_001), taxByShares(10_000), taxByShares(10_005), taxByShares(100_000)], [175, 250, 250, 335, 1015]);
  assertEquals(taxByAssets([{ shares: 1_000_000, par: 1 }, { shares: 250_000, par: 5 }], 485_000, 1_000_000), 1600);
  const t = franchiseTax({ classes: [{ shares: 10_000_000, par: 0.0001 }], issued: 8_000_000, assets: 100_000 });
  assertEquals([t.byShares, t.byAssets, t.tax, t.lower], [85_165, 400, 400, "assets"]);
  // a million exactly is one million; a dollar over it is the next
  assertEquals([taxByAssets([{ shares: 10_000_000, par: 0.0001 }], 10_000_000, 1_000_000), taxByAssets([{ shares: 10_000_000, par: 0.0001 }], 10_000_000, 1_000_010)], [400, 800]);
  // nothing in the bank, no par value, one share, the most there is
  assertEquals(franchiseTax({ classes: [{ shares: 10_000_000, par: 0.00001 }], issued: 8_000_000, assets: 0 }).tax, 400);
  assertEquals(franchiseTax({ classes: [{ shares: 10_000_000, par: null }], issued: 8_000_000, assets: 0 }).byAssets, null);
  assertEquals([franchiseTax({ classes: [{ shares: 1_500, par: 1 }], issued: 1_500, assets: 9_000 }).tax, taxByShares(1e9)], [175, DE_TAX.most]);
  // formed in the year: only its days, on either way of counting
  const july = franchiseTax({ classes: [{ shares: 10_000_000, par: 0.0001 }], issued: 8_000_000, assets: 5_000, formed: "2026-07-01" });
  assertEquals([july.days, july.tax], [184, 201.64]);
  assertEquals([daysInYear("2026-12-31"), daysInYear("2026-01-01"), daysInYear("2025-07-01"), daysInYear("2026-02-30"), daysInYear("July 1")], [1, null, null, null, null]);
});

Deno.test("the tax never comes out above either way of counting, below the least, or lower for a bigger company", () => {
  let seed = 7; const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let i = 0; i < 4000; i++) {
    const shares = 1 + rnd(200_000_000), issued = 1 + rnd(shares), assets = rnd(80_000_000) + rnd(100) / 100, par = [0, 0.00001, 0.0001, 0.01, 1][rnd(5)];
    const t = franchiseTax({ classes: [{ shares, par }], issued, assets }), more = franchiseTax({ classes: [{ shares, par }], issued, assets: assets + 5_000_000 });
    assert(t.tax === Math.min(t.byShares, t.byAssets!) && t.tax >= 175 && t.tax <= 200_000 && t.byAssets! % 400 === 0 && more.byAssets! >= t.byAssets!, JSON.stringify({ shares, issued, assets, par, t }));
  }
});

Deno.test("numbers as founders write them", () => {
  for (const [a, b] of [["10,000,000", 1e7], ["10M", 1e7], ["$250k", 250_000], ["1.1 million", 1_100_000], ["1000万", 1e7], ["1亿", 1e8], ["１０，０００", 10_000], ["0.0001", 0.0001], ["8 000 000 股", 8e6]] as [string, number][]) assertEquals(readNumber(a), b, a);
  for (const a of ["", "ten", "1.2.3", "-5", "10M shares each", "NaN", "Infinity", "1e9"]) assertEquals(readNumber(a), null, a);
});

Deno.test("Delaware's details: checked, never a card or Social Security number, and what's missing is said first", () => {
  const ok = delawareDetails(company); assert(!("error" in ok), JSON.stringify(ok));
  assertEquals([ok.details.authorizedShares, ok.details.issued, ok.details.assets, ok.details.par], [10_000_000, 8_000_000, 100_000, 0.0001]);
  assertEquals(ok.details.directors.split("\n").length, 2);
  assert(serviceChecks(D.id, ok.details).every((c) => c.level === "check") && /\$400, plus the state's \$50/.test(serviceChecks(D.id, ok.details).map((c) => c.en).join(" ")));
  for (const x of [{ company: "" }, { does: "" }, { address: "SF" }, { authorized: false }, { email: "ada" }, { file: "12" }, { issued: "11M" }, { directors: "Ada Reyes, SSN 123-45-6789" }, { changed: "pay with 4242 4242 4242 4242" }, { signer: "password: hunter22" }]) assert("error" in delawareDetails({ ...company, ...x }), JSON.stringify(x));
  const few = delawareDetails({ ...company, issued: "", assets: "", directors: "", signer: "" }); assert(!("error" in few));
  const c = serviceChecks(D.id, few.details);
  assertEquals(c.filter((x) => x.level === "stop").length, 4); assertEquals(c[0].level, "stop");
  assert(!c.some((x) => /85,165/.test(x.en)), "the state's own bill is never read back as what they owe");
  assert(c.every((x) => x.zh.length > 5));
  const m = detailEmails(D.id, ok.details, "PS-AAAA-BBBB", "en");
  assert(/By shares: \$85,165\. By assets: \$400\. File at \$400, plus the \$50 report fee/.test(m.team.text) && /Ada Reyes, 1 Market Street\nLee Park/.test(m.team.text) && /never send a card number/.test(m.buyer.text));
});

Deno.test("a new registration asks what the facility makes, not for a number it doesn't have, and says the U.S. agent will be asked", () => {
  const f = { ...facility, number: "", does: "Packs dried noodles", foreign: true, agent: "Mei Chen, +1 510 555 0100" };
  const ok = serviceDetails(R.id, { ...given, facilities: [f] }, 1); assert(!("error" in ok), JSON.stringify(ok));
  const c = serviceChecks(R.id, ok.details);
  assert(c.every((x) => x.level === "check") && /U\.S\. agent to confirm/.test(c.map((x) => x.en).join(" ")), JSON.stringify(c));
  assert("error" in serviceDetails(R.id, { ...given, facilities: [{ ...f, does: "" }] }, 1), "what it makes is asked");
  assert(!("error" in serviceDetails(S.id, { ...given, facilities: [facility] }, 1)), "and isn't asked of a renewal");
  assert(/Makes, packs or stores: Packs dried noodles/.test(detailEmails(R.id, ok.details, "PS-AAAA-BBBB", "en").team.text));
});

Deno.test("the team's task and first email say what to do, by when, for each service", () => {
  const v = (service: typeof S, lang: "en" | "zh" = "en") => ({ session: "cs_live_abcdefghijkl", cents: service.usd * 100, service, qty: 1, email: "a@b.test", lang });
  assertEquals([serviceTask(v(S)), serviceTask(v(R)), serviceTask(v(D))].map((t) => /Dec 31|2 days|3 business days/.test(t)), [true, true, true]);
  for (const x of [S, R, D]) {
    const m = paidEmails(v(x), "PS-AAAA-BBBB", "https://www.placetta.com"), z = paidEmails(v(x, "zh"), "PS-AAAA-BBBB", "https://www.placetta.com");
    assert(m.buyer.text.includes(`https://www.placetta.com${x.thanks}?session_id=cs_live_abcdefghijkl`) && z.buyer.text.includes(x.thanks) && /[一-龥]/.test(z.buyer.subject) && /isn't connected with/.test(m.buyer.text));
    assert(!/undefined|\[object/.test(m.buyer.text + z.buyer.text + m.team.text), x.id);
  }
  assert(/Submit nothing and pay nothing/.test(paidEmails(v(D), "PS-AAAA-BBBB", "https://www.placetta.com").team.text), "the buyer signs and pays the state, never us");
  assert(/shipment is waiting at a port/.test(paidEmails(v(R), "PS-AAAA-BBBB", "https://www.placetta.com").team.text));
});
