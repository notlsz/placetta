import { assert, assertEquals } from "jsr:@std/assert@1";
import { askedTrip, EXPRESS_VERSION, orderRef, preparedFor, visaCheckoutParams, visaExpressParams, visaEmails, visaFromSession, visaOrder, type Data, tripDetails, unmatchedVisa } from "./order.ts";
import { preparedText, VISA_LINES } from "../../../src/visas/prepare.ts";
import { recordVisa } from "./record.ts";
import { COUNTRY_PRICES, VISA_PRICES, VISA_TIERS, visaKind, visaPrice, visaSellable } from "../../../src/visas/sell.ts";
import { answerFor, sells } from "../../../src/visas/need.ts";
import raw from "../../../site/data/visas.json" with { type: "json" };

const data = raw as unknown as Data;
const sellable = data.places.flatMap((p) => p.routes.filter((r) => r.sell && !r.only).map((r) => ({ p, r })));
const { p: P, r: R } = sellable.find(({ r }) => r.fee)!;
const ok = { to: P.code, route: R.id, from: "CN", tier: "standard", email: "mei@example.com", travel: "2099-05-01" };

Deno.test("what is sold: applications only; never visa-free entry, a visa given at the border, or where the law reserves paid advice", () => {
  assert(sellable.length >= 60, String(sellable.length));
  for (const p of data.places) for (const r of p.routes) {
    if (p.advise) assert(!r.sell, `${r.id}: the law there reserves paid advice`);
    if (/visa-free|visa-exempt|waiver/.test(r.id) && !/authori[sz]ation|\beta\b/i.test(r.name[0])) assert(!r.sell, r.id);
    assertEquals(!!r.sell, visaSellable(r, p.advise ? { advise: 1 } : undefined), `${r.id}: the data and the rule agree`);
  }
  assert(visaSellable({ id: "lk-visa-free", name: ["Visa-free entry with an Electronic Travel Authorization"], online: 1 }), "an ETA is still prepared");
  assert(!visaSellable({ id: "jo-voa", name: ["Visa on arrival for non-restricted nationalities"] }), "nothing to prepare at a border");
});

Deno.test("an order: checked against the published data, never the page's word", () => {
  const o = visaOrder(ok, data, "2026-12-17");
  assert(!("error" in o), JSON.stringify(o));
  const bad = (b: Record<string, unknown>) => "error" in visaOrder({ ...ok, ...b }, data, "2026-12-17");
  assert(bad({ route: "made-up" }) && bad({ to: "ZZ" }) && bad({ tier: "platinum" }) && bad({ email: "nope" }) && bad({ from: "XX" }) && bad({ travel: "2020-01-01" }));
  const free = data.places.flatMap((p) => p.routes.filter((r) => !r.sell).map((r) => ({ p, r })))[0];
  assert(bad({ to: free.p.code, route: free.r.id }), "a route not for sale can't be bought");
  const only = data.places.flatMap((p) => p.routes.filter((r) => r.sell && r.only).map((r) => ({ p, r })))[0];
  if (only) assert(bad({ to: only.p.code, route: only.r.id, from: data.passports.find((x) => !only.r.only!.includes(x[0]))![0] }), "a visa for other passports can't be bought for yours");
  assertEquals((visaOrder({ ...ok, travel: "soon" }, data) as { travel: string | null }).travel, null);
});

Deno.test("its Checkout: Placetta's fee for the tier only, the government's fee named and not charged, back to the thank-you page", () => {
  for (const tier of ["standard", "express"] as const) {
    const o = visaOrder({ ...ok, tier }, data, "2026-12-17");
    assert(!("error" in o));
    const p = visaCheckoutParams(o, "https://www.placetta.com");
    assertEquals([p.mode, p["line_items[0][price_data][unit_amount]"], p["line_items[0][price_data][currency]"], p["metadata[kind]"], p["metadata[tier]"], p.customer_email],
      ["payment", String(visaPrice(visaKind(R), tier, P.code) * 100), "usd", "visa", tier, "mei@example.com"]);
    assertEquals(p["metadata[price_kind]"], visaKind(R));
    assert(!Object.keys(p).some((k) => k.startsWith("line_items[1]")), "one line: the government's fee is never added");
    assert(p["line_items[0][price_data][product_data][description]"].includes(`${R.fee![1]} ${R.fee![0].toLocaleString("en-US")}`), "the government's fee is named");
    assert(p.success_url === "https://www.placetta.com/visas-thanks.html?session_id={CHECKOUT_SESSION_ID}");
    assert(p.cancel_url.includes(`to=${P.code}`) && p.cancel_url.includes("from=CN"), "cancel returns to the same trip");
    assert(p["custom_text[submit][message]"].length <= 1200 && /back in full/.test(p["custom_text[submit][message]"]));
  }
  assert(visaCheckoutParams(visaOrder({ ...ok, lang: "zh" }, data, "2026-12-17") as never, "https://x").locale === "zh");
});

Deno.test("recorded only for a paid visa Checkout that matches its tier's price", () => {
  const s = { id: "cs_test_abcdefghijkl", payment_status: "paid", amount_total: 4900, currency: "usd", metadata: { kind: "visa", route: R.id, to: P.code, from: "CN", tier: "standard", travel: "2099-05-01", lang: "en" }, customer_details: { email: "mei@example.com" } };
  assertEquals(visaFromSession(s)?.cents, 4900);
  assertEquals(visaFromSession({ ...s, payment_status: "unpaid" }), null);
  assertEquals(visaFromSession({ ...s, amount_total: 100 }), null);
  assertEquals(visaFromSession({ ...s, metadata: { ...s.metadata, tier: "express" } }), null, "a standard price under an express tier is refused");
  assertEquals(visaFromSession({ ...s, metadata: { ...s.metadata, kind: "gift" } }), null);
  assert(/^PV-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/.test(orderRef()));
});

Deno.test("the emails: due on a business day, in the traveler's language, the team told what to prepare", () => {
  const v = visaFromSession({ id: "cs_test_abcdefghijkl", payment_status: "paid", amount_total: 8900, currency: "usd", metadata: { kind: "visa", route: R.id, to: P.code, from: "CN", tier: "express", lang: "zh" }, customer_details: { email: "a@b.co" } })!;
  const fri = new Date("2026-12-18T15:00:00Z");   // a Friday: express is due Monday
  const m = visaEmails(v, "PV-ABCD-EFGH", { route: "x", place: "y", passport: "China" }, fri);
  assertEquals(m.due, "2026-12-21");
  assert(m.traveler.subject.includes("PV-ABCD-EFGH") && /[\u4e00-\u9fff]/.test(m.traveler.text) && m.traveler.text.includes("全额退还"));
  assert(m.team.subject.includes("due 2026-12-21") && m.team.text.includes("cs_test_abcdefghijkl") && m.team.text.includes("China (CN)"));
  assert(!/passport number/i.test(m.team.text) && !/[•·—]/.test(m.traveler.text + m.team.text));
});

Deno.test("recordVisa: once per session; only the call that made it sends the emails", async () => {
  const v = visaFromSession({ id: "cs_test_abcdefghijkl", payment_status: "paid", amount_total: 4900, currency: "usd", metadata: { kind: "visa", route: R.id, to: P.code, from: "CN", tier: "standard" }, customer_details: { email: "a@b.co" } })!;
  const made = new Map<string, string>(); const sent: string[] = [];
  const db = { rpc: (_fn: string, a: Record<string, unknown>) => { const s = String(a.p_session), created = !made.has(s); if (created) made.set(s, String(a.p_ref)); return Promise.resolve({ data: { ref: made.get(s), created }, error: null }); } };
  const env = (k: string) => ({ RESEND_API_KEY: "re_x", MAIL_FROM: "Placetta <hello@placetta.com>" } as Record<string, string>)[k];
  const f = ((u: string, i: RequestInit) => { sent.push(String(i.body)); return Promise.resolve(new Response('{"id":"1"}', { status: 200 })); }) as unknown as typeof fetch;
  const a = await recordVisa(db, env, v, data, f), b = await recordVisa(db, env, v, data, f);
  assertEquals(a, b);
  assertEquals(sent.length, 2, "the traveler and the team, once");
  assert(sent.some((x) => x.includes("a@b.co")) && sent.some((x) => x.includes("jim.lau@placetta.com")));
});

// ---- every destination, the embargo and the US (2026-12-17)
import { fits as fitsOf } from "./order.ts";
const world = JSON.parse(Deno.readTextFileSync(new URL("../../../site/data/visas.json", import.meta.url))) as Data;

Deno.test("every country on earth can be chosen: a checked route, the check-and-prepare order, or the government's page", () => {
  const dest = new Set([...world.places.map((p) => p.code), ...(world.more ?? []).map((m) => m[0])]);
  for (const [code] of world.passports) assert(dest.has(code), `${code} can be chosen as a destination`);
  // each place once: every passport's country, and the territories no passport list has (src/visas/territories.ts)
  assert((world.more ?? []).length > 0 && world.places.length + (world.more ?? []).length === dest.size, "each place once");
  assert(dest.size > world.passports.length, "the territories too");
});

Deno.test("a trip no one has checked is sold as check and prepare, Standard only", () => {
  const to = (world.more ?? []).find((m) => !m[3] && !world.blocked?.[m[0]])![0];
  const ok = visaOrder({ to, route: "check", from: "CN", tier: "standard", email: "a@b.co" }, world);
  assert(!("error" in ok), JSON.stringify(ok));
  if (!("error" in ok)) {
    const p = visaCheckoutParams(ok, "https://www.placetta.com");
    assertEquals(p["line_items[0][price_data][unit_amount]"], "4900");
    assert(/checked and prepared by Odelia/.test(p["line_items[0][price_data][product_data][name]"]));
    assert(/fee comes back in full/.test(p["line_items[0][price_data][product_data][description]"]));
  }
  assert("error" in visaOrder({ to, route: "check", from: "CN", tier: "express", email: "a@b.co" }, world), "an unchecked trip can't promise next-day");
});

Deno.test("check and prepare is refused where a checked route already answers the passport", () => {
  const p = world.places.find((x) => !x.advise && x.routes.length && !x.routes.some((r) => r.only || r.notFor))!;
  const from = world.passports.find(([c]) => c !== p.code && !world.blocked?.[c])![0];
  assert(fitsOf(p, from).length > 0);
  assert("error" in visaOrder({ to: p.code, route: "check", from, tier: "standard", email: "a@b.co" }, world));
});

Deno.test("never to or from a whole-country embargo, never the US, never where the law restricts paid advice", () => {
  const blocked = Object.keys(world.blocked ?? {});
  assert(blocked.length >= 1, "the OFAC list is read into the data");
  const free = (world.more ?? []).find((m) => !m[3] && !world.blocked?.[m[0]])![0];
  for (const c of blocked) {
    assert("error" in visaOrder({ to: c, route: "check", from: "GB", tier: "standard", email: "a@b.co" }, world), `to ${c}`);
    assert("error" in visaOrder({ to: free, route: "check", from: c, tier: "standard", email: "a@b.co" }, world), `from ${c}`);
  }
  for (const p of world.places.filter((x) => x.advise)) {
    assert(!p.routes.some((r) => r.sell), `${p.code}: nothing marked for sale`);
    for (const r of [...p.routes.map((x) => x.id), "check"]) assert("error" in visaOrder({ to: p.code, route: r, from: "CN", tier: "standard", email: "a@b.co" }, world), `${p.code} ${r}`);
  }
  assert(world.places.find((p) => p.code === "US")?.advise, "the US shows the government's page, not a price");
});

Deno.test("one press: an order with nothing typed is an order, and Stripe's page takes the email", () => {
  const o = visaOrder({ to: P.code, route: R.id, from: "CN", tier: "express" }, data);
  assert(!("error" in o), JSON.stringify(o));
  if ("error" in o) return;
  assertEquals([o.email, o.travel], [null, null]);
  const p = visaCheckoutParams(o, "https://www.placetta.com");
  assert(!("customer_email" in p), "no email is sent to Stripe when none was typed");
  assertEquals([p.submit_type, p["line_items[0][price_data][unit_amount]"]], ["pay", String(visaPrice(visaKind(R), "express", P.code) * 100)]);
  // nothing that adds a field to Stripe's page: no phone, no shipping, no named payment methods (so wallets and Link show)
  for (const k of Object.keys(p)) assert(!/^(phone_number_collection|shipping_address_collection|payment_method_types|custom_fields)/.test(k), k);
  // the email Stripe collected is the one the order keeps
  const v = visaFromSession({ id: "cs_test_abcdefghijkl", payment_status: "paid", amount_total: 8900, currency: "usd", metadata: { kind: "visa", route: R.id, to: P.code, from: "CN", tier: "express", lang: "en" }, customer_details: { email: "paid@example.com" } });
  assertEquals(v?.email, "paid@example.com");
});

Deno.test("one tap: the wallet session charges exactly what the hosted one does, and is recorded the same way", () => {
  for (const tier of ["standard", "express"] as const) {
    const o = visaOrder({ to: P.code, route: R.id, from: "CN", tier }, data);
    if ("error" in o) throw new Error(o.error);
    const h = visaCheckoutParams(o, "https://www.placetta.com"), e = visaExpressParams(o, "https://www.placetta.com");
    for (const k of Object.keys(h).filter((k) => /^(mode|line_items|metadata|payment_intent_data|invoice_creation)/.test(k))) assertEquals(e[k], h[k], k);
    assertEquals([e.ui_mode, e["metadata[via]"]], ["elements", "express"]);
    assertEquals(e.return_url, "https://www.placetta.com/visas-thanks.html?session_id={CHECKOUT_SESSION_ID}");
    for (const k of ["success_url", "cancel_url", "submit_type", "locale", "custom_text[submit][message]"]) assert(!(k in e), k);
    for (const k of Object.keys(e)) assert(!/^(payment_method_types|phone_number_collection|shipping_address_collection)/.test(k), k);
    const v = visaFromSession({ id: "cs_live_abcdefghijkl", payment_status: "paid", amount_total: visaPrice(visaKind(R), tier, P.code) * 100, currency: "usd",
      metadata: Object.fromEntries(Object.entries(e).filter(([k]) => k.startsWith("metadata[")).map(([k, x]) => [k.slice(9, -1), x])), customer_details: { email: "tap@example.com" } });
    assertEquals([v?.tier, v?.email], [tier, "tap@example.com"]);
  }
  assert(/^\d{4}-\d{2}-\d{2}\.[a-z]+$/.test(EXPRESS_VERSION));
});

Deno.test("the day the page promises is the day the email names, every day of the week, at both speeds", async () => {
  await import("../../../site/visas.js");
  const g = globalThis as unknown as { __visaReadyBy: (today: string, n: number) => Date; __visaDays: Record<string, number>; __visaTiers: Record<string, number> };
  for (const tier of ["standard", "express"] as const) {
    assertEquals([g.__visaTiers[tier], g.__visaDays[tier]], [VISA_TIERS[tier].usd, VISA_TIERS[tier].days]);
    for (let d = 14; d <= 27; d++) {
      const today = `2026-12-${d}`, v = visaFromSession({ id: "cs_test_abcdefghijkl", payment_status: "paid", amount_total: VISA_TIERS[tier].usd * 100, currency: "usd", metadata: { kind: "visa", route: R.id, to: P.code, from: "CN", tier } })!;
      const mail = visaEmails(v, "PV-TEST-TEST", { route: "r", place: "p", passport: "c" }, new Date(today + "T15:00:00Z"));
      assertEquals(g.__visaReadyBy(today, VISA_TIERS[tier].days).toISOString().slice(0, 10), mail.due, `${tier} ordered ${today}`);
    }
  }
});

Deno.test("trip details: every field checked, and a passport number never taken", () => {
  const ok = { name: "Ada Lovelace", born: "1990-05-04", arrive: "2099-02-10", leave: "2099-02-20", purpose: "tourism", stay: "Nairobi Serena Hotel", phone: "+1 415 555 0100" };
  const good = tripDetails(ok, "2026-12-18");
  if (!("details" in good) || good.details.name !== "Ada Lovelace") throw new Error("a full trip is taken: " + JSON.stringify(good));
  for (const [bad, why] of [[{ ...ok, name: "Ada" }, "one name"], [{ ...ok, born: "2030-01-01" }, "born in the future"], [{ ...ok, arrive: "2020-01-01" }, "arriving in the past"],
    [{ ...ok, leave: "2099-01-01" }, "leaving before arriving"], [{ ...ok, purpose: "spying" }, "an unknown purpose"], [{ ...ok, phone: "12" }, "no phone"],
    [{ ...ok, note: "my passport number is E12345678" }, "a passport number"]] as const)
    if (!("error" in tripDetails(bad, "2026-12-18"))) throw new Error(`refused: ${why}`);
});

Deno.test("prepared with no account: every portal route's form answered line for line, the passport number left to the traveler", () => {
  const trip = { name: "Mei Chen", surname: "CHEN", given: "MEI", sex: "female", born: "1994-03-02", pob: "Shanghai", issued: "2020-01-05", expires: "2030-01-04",
    arrive: "2099-05-01", leave: "2099-05-10", purpose: "business", stay: "Hotel Lotte, Hanoi", phone: "+86 138 0000 0000", job: "Buyer, Moonleaf Tea", home: "1 Main St, Shanghai", entry: "Noi Bai airport" };
  const got = tripDetails(trip, "2026-12-20");
  assert(!("error" in got), "the full form is accepted");
  const t = (got as { details: typeof trip }).details;
  assertEquals(t.name, "MEI CHEN");
  const portals = data.places.flatMap((p) => p.routes.filter((r) => r.portal).map((r) => ({ p, r })));
  assert(portals.length >= 30, "every portal route is in the published data with its address");
  for (const { p, r } of portals) {
    const pr = preparedFor({ route: r.id, to: p.code, from: "CN" }, t, data, "mei@example.com")!;
    assert(pr && pr.where.online && pr.where.url === r.portal, `${r.id}: opens the government's own form`);
    assertEquals(pr.lines.map((l) => l.id), VISA_LINES.map((l) => l.id), `${r.id}: the form's lines, in its order`);
    assertEquals(pr.filled, pr.of, `${r.id}: every line but the passport number answered`);
    const pass = pr.lines.find((l) => l.id === "vp_passport")!;
    assert(!pass.value && pass.yours, `${r.id}: the passport number is the traveler's`);
    assert(pr.attach.some((a) => /invitation/.test(a[0])), `${r.id}: a business trip lists the invitation letter`);
  }
  // the visa isn't the last thing asked: India's e-Arrival card is the last step, with the government's own address, in
  // the email too; a country with no such form keeps its own last step
  const inR = portals.find((x) => x.p.code === "IN")!, last = preparedFor({ route: inR.r.id, to: "IN", from: "US" }, t, data, "mei@example.com")!;
  assert(/^Before landing: .*e-Arrival card/.test(last.steps.at(-1)![0]) && /^落地前：/.test(last.steps.at(-1)![1]) && /^https:\/\/indianvisaonline\.gov\.in\//.test(last.steps.at(-1)![2] ?? ""), "India: the arrival card is the last step");
  assert(/6\. Before landing: .*https:\/\/indianvisaonline\.gov\.in\/earrival\//.test(preparedText(last, 0, "India", "PV-AAAA-BBBB")), "and the email says it, with the address");
  const keR = portals.find((x) => x.p.code === "KE")!;
  assert(preparedFor({ route: keR.r.id, to: "KE", from: "US" }, t, data, "mei@example.com")!.steps.every((s) => !/Before landing/.test(s[0])), "Kenya: nothing said about a form it doesn't ask for");
  // a route with no online form still says where to apply and answers what it can
  const consular = data.places.flatMap((p) => p.routes.filter((r) => r.sell && !r.portal && !r.only).map((r) => ({ p, r })))[0];
  const pc = preparedFor({ route: consular.r.id, to: consular.p.code, from: "CN" }, t, data, null)!;
  assert(!pc.where.online && pc.where.url === consular.r.url && pc.lines.find((l) => l.id === "vp_email")!.yours, "no email given: that line is the traveler's, never guessed");
  // a trip Odelia checks first: the traveler's own lines at once, and what that government says as soon as she has read it.
  // It is never called ready by itself, and until there is a page no step sends anyone to a page that isn't there
  const kw = preparedFor({ route: "check", to: "KW", from: "CN" }, t, data, "mei@example.com")!;
  assert(kw.where.url === "" && !kw.rule && !kw.ready && !kw.where.online && kw.lines.length === VISA_LINES.length && kw.steps.every((s) => !/page, above/.test(s[0])), "before she has read it: the lines, no page, no rule");
  const read = { at: "2026-12-24T19:00:00Z", page: "https://www.moi.gov.kw/visas", facts: [{ kind: "rule", say_en: "Chinese citizens apply for a visit visa online.", say_zh: "中国公民须在线申请访问签证。", quote: "Visit visas are applied for online.", url: "https://www.moi.gov.kw/visas", agency_en: "Ministry of Interior", agency_zh: "内政部" },
    { kind: "fee", say_en: "It is free.", say_zh: "免费。", quote: "Free", url: "http://not-https.example/x", agency_en: "x", agency_zh: "x" }] };
  const kr = preparedFor({ route: "check", to: "KW", from: "CN", checked: read }, t, data, "mei@example.com")!;
  assert(kr.where.url === read.page && kr.rule?.length === 1 && !kr.ready && /page, above/.test(kr.steps[0][0]), "read: her page and the government's sentence, and only from an https page");
  const said = preparedText(kr, 0, "Kuwait", "PV-AAAA-BBBB");
  assert(/What the government's own pages say:\n- Chinese citizens apply for a visit visa online\. https:\/\/www\.moi\.gov\.kw\/visas/.test(said) && !/not-https/.test(said) && !/undefined|\n\n\n\n/.test(preparedText(kw, 1, "科威特", "PV-AAAA-BBBB")), "the email says it with the page, and one with nothing read yet has no hole in it");
  // where a government's own page settles the trip (GOV_SAYS), that page is there from the start
  assert(/gov\.br\//.test(preparedFor({ route: "check", to: "BR", from: "US" }, t, data, null)!.where.url), "Brazil for an American: the foreign ministry's page at once");
  assertEquals(preparedFor({ route: "check", to: "ZZ", from: "CN" }, t, data, null), null);
  // an unknown route: nothing is prepared, and the fee goes back on its day (visa_order_owed)
  assertEquals(preparedFor({ route: "nope", to: consular.p.code, from: "CN" }, t, data, null), null);
  // the email: both languages, the form's address, never a passport number line with a value
  const text = preparedText(preparedFor({ route: portals[0].r.id, to: portals[0].p.code, from: "CN" }, t, data, "mei@example.com")!, 0, "Vietnam", "PV-AAAA-BBBB");
  assert(!/one button/.test(text), "without the page there is no button to speak of");
  assert(text.includes(portals[0].r.portal!) && /Passport number: You type this/.test(text));
  assert(/护照号码：由你在政府网站/.test(preparedText(preparedFor({ route: portals[0].r.id, to: portals[0].p.code, from: "CN" }, t, data, null)!, 1, "越南", "PV-AAAA-BBBB")));
});

Deno.test("prepared: only the whole name given, it is split as the passport writes it, and a short passport is flagged", () => {
  const got = tripDetails({ name: "Mei Ling Chen", born: "1994-03-02", arrive: "2099-05-01", leave: "2099-05-10", purpose: "tourism", stay: "Hanoi", phone: "+86 138 0000 0000", expires: "2099-08-01" }, "2026-12-20") as { details: Parameters<typeof preparedFor>[1] };
  const r = data.places.flatMap((p) => p.routes.filter((x) => x.portal).map((x) => ({ p, x })))[0];
  const pr = preparedFor({ route: r.x.id, to: r.p.code, from: "CN" }, got.details, data, null)!;
  assertEquals(pr.lines.find((l) => l.id === "vp_surname")!.value, "CHEN");
  assertEquals(pr.lines.find((l) => l.id === "vp_given")!.value, "MEI LING");
  assert(pr.warn.length === 1 && /six months/.test(pr.warn[0][0]), "a passport ending under six months after the trip is flagged");
  assert(pr.filled < pr.of && pr.lines.filter((l) => l.yours).length === pr.of - pr.filled + 1, "what wasn't given is marked, not guessed");
  for (const [bad, why] of [[{ sex: "x" }, "an unknown sex"], [{ issued: "2099-01-01" }, "an issue date in the future"], [{ expires: "2020-01-01" }, "a passport that has run out"]] as const)
    if (!("error" in tripDetails({ name: "Mei Chen", born: "1994-03-02", arrive: "2099-05-01", purpose: "tourism", stay: "Hanoi", phone: "+86 138 0000 0000", ...bad }, "2026-12-20"))) throw new Error(`refused: ${why}`);
});

Deno.test("accuracy: names in the passport's letters, the trip checked against the visa, ready when nothing is left to settle, and never waiting for a person", () => {
  const base = { born: "1990-05-04", arrive: "2027-05-01", leave: "2027-05-10", purpose: "tourism", stay: "Hanoi", phone: "+1 415 555 0100", sex: "female",
    pob: "Seville", issued: "2022-03-01", expires: "2032-02-28", job: "Buyer", home: "1 Market St", entry: "Noi Bai" };
  // a name in another script is refused, the passport's own Latin letters asked for
  for (const [sn, gn] of [["陈", "美"], ["Иванова", "Анна"], ["김", "민지"]]) assert("error" in tripDetails({ ...base, surname: sn, given: gn, name: "" }, "2026-12-20"), `${sn}: refused`);
  const t = (tripDetails({ ...base, surname: "Núñez-O'Brien", given: "José María", name: "" }, "2026-12-20") as { details: Parameters<typeof preparedFor>[1] }).details;
  const portal = data.places.flatMap((p) => p.routes.filter((r) => r.portal).map((r) => ({ p, r })));
  const vn = portal.find((x) => x.r.id === "vn-evisa") ?? portal[0];
  const pr = preparedFor({ route: vn.r.id, to: vn.p.code, from: "US" }, t, data, "jose@example.com")!;
  assertEquals(pr.lines.find((l) => l.id === "vp_surname")!.value, "NUNEZ-O'BRIEN");
  assertEquals(pr.lines.find((l) => l.id === "vp_given")!.value, "JOSE MARIA");
  assert(pr.ready, "every line answered on the government's online form, nothing to fix: ready on its own");
  // not ready: a line missing, a business trip the visa may not cover, a study trip, a consulate visa
  const { home: _h, ...noHome } = t;
  const open = preparedFor({ route: vn.r.id, to: vn.p.code, from: "US" }, noHome, data, "jose@example.com")!;
  assert(open.ready && open.filled === open.of - 1 && open.lines.find((l) => l.id === "vp_home")!.yours![0].startsWith("Not given"), "a line nobody gave is said, and holds nothing up");
  assert(preparedFor({ route: vn.r.id, to: vn.p.code, from: "US" }, t, data, null)!.ready, "nor does an email Stripe didn't have");
  const short = preparedFor({ route: vn.r.id, to: vn.p.code, from: "US" }, { ...t, expires: "2027-05-04" }, data, "jose@example.com")!;
  assert(!short.ready && short.blocks.join() === "passport", "a passport that ends before the trip does is settled first");
  const tourist = portal.find((x) => !x.r.business && !/business/i.test(x.r.name[0]))!;
  const biz = preparedFor({ route: tourist.r.id, to: tourist.p.code, from: "US" }, { ...t, purpose: "business" }, data, "jose@example.com")!;
  assert(!biz.ready && biz.blocks.join() === "purpose" && /business trip/.test(biz.warn[0][0]), `${tourist.r.id}: a business trip on a visa not shown to cover it is the traveler's to settle`);
  const ph = portal.find((x) => x.r.business)!;
  assert(preparedFor({ route: ph.r.id, to: ph.p.code, from: "US" }, { ...t, purpose: "business" }, data, "jose@example.com")!.ready, `${ph.r.id}: a visa that covers business, ready`);
  assert(!preparedFor({ route: vn.r.id, to: vn.p.code, from: "US" }, { ...t, purpose: "study" }, data, "jose@example.com")!.ready, "a study trip is settled first");
  const consular = data.places.flatMap((p) => p.routes.filter((r) => r.sell && !r.portal && !r.only).map((r) => ({ p, r })))[0];
  const paper = preparedFor({ route: consular.r.id, to: consular.p.code, from: "US" }, t, data, "jose@example.com")!;
  assert(paper.ready && /^To the visa officer,/.test(paper.letter!) && /JOSE MARIA NUNEZ-O'BRIEN/.test(paper.letter!) && /My passport number is ____/.test(paper.letter!) && /____ \(signature\)/.test(paper.letter!), "no online form: ready too, with a letter whose passport number and signature are left to the traveler");
  assert(preparedText(paper, 0, "France", "PV-AAAA-BBBB").includes(paper.letter!) && !preparedText(pr, 0, "Vietnam", "PV-AAAA-BBBB").includes("To the visa officer"), "the letter is in the email, and only where one is needed");
  // the check order: nothing to send until the rule is read, and none of it a person's
  const unread = preparedFor({ route: "check", to: "KW", from: "CN" }, t, data, null)!;
  assert(!unread.ready && unread.blocks.join() === "rule", "a rule not read yet: not ready");
  for (const x of [open, short, biz, paper, unread, pr]) assert(!/\bteam\b|团队/.test(JSON.stringify(x)), "no application says it waits for a team");
});

Deno.test("each destination has its own price, by the kind of visa, and a paid Checkout must match its kind's price", () => {
  const kinds = new Set<string>();
  for (const { p, r } of sellable) { const k = visaKind(r); kinds.add(k); assertEquals(r.price, [visaPrice(k, "standard", p.code), visaPrice(k, "express", p.code)], `${p.code} ${r.id}: the data's price is its kind's or its country's`); }
  // a country's own price (COUNTRY_PRICES) and its kind's elsewhere
  const at = (c: string) => data.places.find((x) => x.code === c)!.routes.find((x) => x.sell)?.price;
  assertEquals([at("CN"), at("IN"), at("FR")], [[COUNTRY_PRICES.CN.standard, COUNTRY_PRICES.CN.express], [COUNTRY_PRICES.IN.standard, COUNTRY_PRICES.IN.express], [VISA_PRICES.embassy.standard, VISA_PRICES.embassy.express]]);
  assertEquals([...kinds].sort(), ["authorization", "embassy", "evisa"], "all three kinds are on sale");
  assertEquals([VISA_PRICES.authorization.standard < VISA_PRICES.evisa.standard, VISA_PRICES.evisa.standard < VISA_PRICES.embassy.standard], [true, true]);
  assertEquals(visaKind({ id: "eu-schengen-visa", name: ["Short-stay Schengen visa"] }), "embassy");
  assertEquals(visaKind({ id: "vn-evisa", name: ["Vietnam e-Visa"], online: 1 }), "evisa");
  assertEquals(visaKind({ id: "ke-eta", name: ["Kenya Electronic Travel Authorisation"], online: 1 }), "authorization");
  const s = (cents: number, price_kind?: string) => visaFromSession({ id: "cs_test_abcdefghijkl", payment_status: "paid", amount_total: cents, currency: "usd", metadata: { kind: "visa", route: "eu-schengen-visa", to: "FR", from: "CN", tier: "standard", ...(price_kind ? { price_kind } : {}) }, customer_details: { email: "a@b.co" } });
  assertEquals(s(9900, "embassy")?.cents, 9900);
  assertEquals(s(4900, "embassy"), null, "an embassy visa paid at the eVisa's price is refused");
  assertEquals(s(9900, "nonsense"), null);
  assertEquals(s(4900)?.cents, 4900, "a Checkout from before the change, with no kind, was the eVisa's price");
  const cn = (cents: number) => visaFromSession({ id: "cs_test_abcdefghijkl", payment_status: "paid", amount_total: cents, currency: "usd", metadata: { kind: "visa", route: "cn-visit", to: "CN", from: "US", tier: "standard", price_kind: "embassy" }, customer_details: { email: "a@b.co" } });
  assertEquals([cn(11900)?.cents, cn(9900)], [11900, null], "China is paid at its own price, not the kind's");
  assertEquals(s(2900, "authorization")?.cents, 2900);
});

Deno.test("paid at the price the Checkout was opened with: a price changed since is still an order, and one that fits nothing is told, never dropped", () => {
  const s = (cents: number, meta: Record<string, string>, more = {}) => ({ id: "cs_test_abcdefghijkl", payment_status: "paid", amount_total: cents, currency: "usd", metadata: { kind: "visa", route: "vn-evisa", to: "VN", from: "US", tier: "standard", price_kind: "evisa", ...meta }, customer_details: { email: "a@b.co" }, ...more });
  assertEquals(visaFromSession(s(3900, { usd: "39" }))?.cents, 3900, "39 was the price when it was opened");
  for (const x of [s(100, { usd: "39" }), s(3900, { usd: "39" }, { currency: "eur" })]) { assertEquals(visaFromSession(x), null); const u = unmatchedVisa(x)!; assertEquals([u.session, u.detail.to, u.detail.cents], ["cs_test_abcdefghijkl", "VN", x.amount_total]); }
  assert(!/a@b/.test(JSON.stringify(unmatchedVisa(s(100, {})))), "the team's note names no traveler");
  assertEquals([unmatchedVisa(s(3900, { usd: "39" })), unmatchedVisa({ ...s(100, {}), payment_status: "unpaid" }), unmatchedVisa(s(100, { kind: "gift" }))], [null, null, null]);
});

Deno.test("the nonprofit rate: a quarter off Placetta's fee, the organization named, and the paid amount checked against it", async () => {
  const { NGO_OFF, ngoPrice } = await import("../../../src/visas/sell.ts");
  assertEquals(NGO_OFF, 25);
  assert("error" in visaOrder({ ...ok, ngo: 1, org: " " }, data), "an organization is named");
  const o = visaOrder({ ...ok, ngo: 1, org: "Médecins Sans Frontières" }, data);
  assert(!("error" in o));
  const p = visaCheckoutParams(o, "https://www.placetta.com"), full = R.price![0];
  assertEquals(p["line_items[0][price_data][unit_amount]"], String(ngoPrice(full) * 100));
  assertEquals(p["metadata[ngo]"], "Médecins Sans Frontières");
  assert(/nonprofit rate/.test(p["line_items[0][price_data][product_data][name]"]));
  const session = { id: "cs_1", payment_status: "paid", currency: "usd", metadata: Object.fromEntries(Object.entries(p).filter(([k]) => k.startsWith("metadata[")).map(([k, v]) => [k.slice(9, -1), v])) };
  assertEquals(visaFromSession({ ...session, amount_total: ngoPrice(full) * 100 })?.ngo, "Médecins Sans Frontières");
  assertEquals(visaFromSession({ ...session, amount_total: full * 100 }), null, "the full price on a nonprofit order is refused");
  const team = visaEmails(visaFromSession({ ...session, amount_total: ngoPrice(full) * 100 })!, "PV-TEST-0001", { route: "r", place: "p", passport: "China" }).team.text;
  assert(/confirm Médecins Sans Frontières/.test(team));
});

Deno.test("every country and territory on earth can be chosen, and Vatican City is entered through Italy", () => {
  const all = new Set([...data.places.map((p) => p.code), ...(data.more ?? []).map((m) => m[0])]);
  for (const c of ["VA", "GU", "PR", "RE", "AQ", "GL", "XK", "PN", "SJ"]) assert(all.has(c), c);
  assert(all.size >= 249, String(all.size));
  const va = data.places.find((p) => p.code === "VA") as unknown as { via: string[]; routes: { id: string }[] };
  assertEquals(va.via[0], "IT");
  assertEquals(va.routes.map((r) => r.id), data.places.find((p) => p.code === "IT")!.routes.map((r) => r.id));
  const gu = data.more!.find((m) => m[0] === "GU")!;
  assert(gu[3], "Guam is held like the United States");
});

Deno.test("the website's visitor and first source ride to Stripe, so a payment is credited to what brought it", () => {
  const o = visaOrder({ ...ok, sid: "sess-12345678", vid: "vis-12345678", src: "google/cpc<script>" }, data);
  assert(!("error" in o));
  const p = visaCheckoutParams(o, "https://www.placetta.com");
  assertEquals([p["metadata[pl_sid]"], p["metadata[pl_vid]"], p["metadata[pl_src]"]], ["sess-12345678", "vis-12345678", "google/cpcscript"]);
  const bad = visaCheckoutParams(visaOrder({ ...ok, sid: "x", vid: "../../" }, data) as Exclude<ReturnType<typeof visaOrder>, { error: string }>, "https://www.placetta.com");
  assertEquals([bad["metadata[pl_sid]"], bad["metadata[pl_vid]"]], [undefined, undefined]);
});

/* 2026-12-24: 8,850 of the 37,000 trips the page offered to prepare for a fee needed no visa (an American going to France
   was shown a $99 Schengen visa), and a route with no list of its own was sold to every passport (Korea's K-ETA to
   Chinese travellers, who need a visa; Türkiye's e-visa to nationalities it refuses). */
Deno.test("nothing is sold where the passport needs nothing, and never another nationality's visa", () => {
  const say = (from: string, to: string, route: string) => { const o = visaOrder({ from, to, route, tier: "standard" }, data, "2026-12-24"); return "error" in o ? o.error : o.route.id; };
  const no = (from: string, to: string, route: string, why: RegExp) => { const e = say(from, to, route); assert(why.test(e), `${from} to ${to} (${route}): ${e}`); };
  no("US", "FR", "eu-schengen-visa", /needs nothing prepared|doesn't need a visa/);
  no("DE", "FR", "eu-schengen-visa", /doesn't need a visa/);
  no("GB", "CN", "cn-visit", /needs nothing prepared/);
  no("US", "JP", "check", /needs nothing prepared/);
  no("CN", "KR", "kr-k-eta", /isn't for your passport/);
  no("PK", "TR", "tr-evisa", /isn't for your passport/);
  no("US", "KZ", "kz-qazeta", /doesn't need a visa/);
  no("CN", "HK", "hk-visit", /travel permit/);
  no("IL", "DZ", "dz-visa", /barred or suspended/);
  no("US", "NP", "check", /on arrival/);
  no("US", "SR", "check", /has changed/);
  no("GB", "GG", "gg-uk-visa", /page has every step/);
  assertEquals([say("CN", "FR", "eu-schengen-visa"), say("CN", "JP", "check"), say("CN", "KR", "check"), say("PK", "TR", "check"), say("BR", "KR", "kr-k-eta"), say("US", "CN", "cn-visit"), say("US", "VN", "vn-evisa"), say("CN", "KW", "check")],
    ["eu-schengen-visa", "check", "check", "check", "kr-k-eta", "cn-visit", "vn-evisa", "check"], "the ones that do need one can be ordered");
});
Deno.test("read while you wait: only a trip nobody has an answer for, and never one the page answers, sells or can't touch", () => {
  assertEquals(askedTrip({ to: "sr", from: "us" }, data), { to: "SR", from: "US" }); assertEquals(askedTrip({ to: "RU", from: "CN" }, data), { to: "RU", from: "CN" });
  for (const [to, from] of [["FR", "US"], ["KW", "CN"], ["TH", "US"], ["GB", "RU"], ["US", "SR"], ["CU", "US"], ["SR", "IR"], ["SR", ""], ["", "US"], ["ZZ", "US"]]) assertEquals(askedTrip({ to, from }, data), null, `${from} to ${to}`);
  let n = 0; for (const p of [...data.places.map((x) => x.code), ...(data.more ?? []).map((m) => m[0])]) for (const [f] of data.passports) if (askedTrip({ to: p, from: f }, data)) n++;
  assert(n > 8000 && n < 12000, `${n} trips can be read on the spot`); console.log(`   ${n} trips can be read on the spot`);
});

Deno.test("every passport to every place: an order is taken exactly where the page offers one, for the route it names", () => {
  const places = [...data.places, ...(data.more ?? []).map((m) => ({ code: m[0], name: [m[1], m[2]], routes: [], ...(m[3] ? { advise: 1 } : {}) }))];
  let pairs = 0, sold = 0, wrong = 0; const first: string[] = [];
  for (const p of places) for (const [from] of data.passports) {
    if (from === p.code) continue;
    pairs++;
    const a = answerFor(p, from, data.need!), open = sells(a) && !p.advise && !data.blocked?.[from] && !data.blocked?.[p.code];
    const offered = open ? (a.st === "need" ? ["check"] : [a.r!.id, a.also?.sell ? a.also.id : ""]) : [];
    if (open) sold++;
    for (const route of ["check", ...p.routes.map((r) => r.id)]) {
      const o = visaOrder({ from, to: p.code, route, tier: "standard" }, data, "2026-12-24"), took = !("error" in o);
      if (took !== offered.includes(route)) { wrong++; if (first.length < 8) first.push(`${from} to ${p.code} ${route}: ${took ? "taken" : (o as { error: string }).error} (${a.st})`); }
    }
  }
  assertEquals(wrong, 0, first.join("; "));
  assert(pairs > 53_000 && sold > 15_000 && sold < 28_000, `${pairs} pairs, ${sold} with something to prepare`);
});
