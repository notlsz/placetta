// A paid visa order from /visas (src/visas/sell.ts holds the prices and the rule for what is sold). Pure functions:
// the order checked against the published visa data (never the page's word for a price or a route), the Stripe
// Checkout for it, the order as the database keeps it once Stripe says it's paid, and the two emails that follow.
// visa/index.ts and the Stripe webhook do the calls. Tested in order_test.ts.
import { CHECK_ROUTE, CHECK_TIER, NGO_OFF, VISA_TIERS, ngoPrice, visaBlocked, visaKind, visaKindOf, visaPrice, visaTier, type VisaTier } from "../../../src/visas/sell.ts";
import { prepareVisa, type Prepared, type Trip } from "../../../src/visas/prepare.ts";
import { arrivalCard } from "../../../src/visas/arrival.ts";
import { checkedOf } from "../../../src/visas/checked.ts";
import { answerFor, fitsOf, govSays, sells, type NeedTable } from "../../../src/visas/need.ts";

export type Route = { id: string; name: string[]; agency: string[]; url: string; fee?: [number, string]; online?: number; price?: [number, number]; portal?: string; business?: number; sell?: number; free?: number; auth?: number; on?: string; full?: number; only?: string[]; notFor?: string[] };
export type Place = { code: string; name: string[]; routes: Route[]; advise?: unknown };
export type Data = { places: Place[]; passports: [string, string, string][]; more?: string[][]; blocked?: Record<string, string[]>; need?: NeedTable };
/** The routes that fit a passport, as the page shows them (site/visas.js FITS). */
export const fits = (p: Place, from: string): Route[] => fitsOf(p, from);
/** Why nothing is sold for a trip (src/visas/need.ts answerFor), in both languages: the page says it before there is a
 *  button, and a request that comes anyway is refused with the same answer and nothing charged. */
const NOT_NEEDED: Record<string, { error: string; zh: string }> = {
  own: { error: "That government's own list says your passport needs nothing prepared for a short visit, so there is nothing to pay for.", zh: "该国政府公布的名单显示，你的护照短期前往无需准备，因此不收费。" },
  free: { error: "Your passport doesn't need a visa for a short visit there, so there is nothing to pay for.", zh: "你的护照短期前往当地无需签证，因此不收费。" },
  arrival: { error: "Your passport gets this visa on arrival, so there is nothing to prepare or pay for before you go.", zh: "你的护照可办理落地签证，出发前无需准备，也不收费。" },
  eta: { error: "Your passport needs that government's online travel authorization, not a visa. Apply on its own site; nothing was charged.", zh: "你的护照需要的是该国的在线旅行许可，而非签证。请在其政府网站申请，未收取任何费用。" },
  no: { error: "The public record shows entry there barred or suspended for your passport. Ask its embassy before you book anything. Nothing was charged.", zh: "公开记录显示该国禁止或暂停持你的护照入境。预订前请先咨询其使馆。未收取任何费用。" },
  permit: { error: "That trip runs on a travel permit, not a visa, and Placetta doesn't prepare it. Nothing was charged.", zh: "这一行程使用通行证而非签证，快哉不代办。未收取任何费用。" },
  changed: { error: "The rule for your passport there has changed. Ask Odelia on the page, free: she reads the government's own page first.", zh: "你的护照前往当地的规定最近有变化。请在页面上免费询问 Odelia，她会先查阅政府官方页面。" },
};
const CHECK = (): Route => ({ id: CHECK_ROUTE, name: ["Visa check and preparation", "签证核查与准备"], agency: ["", ""], url: "" });
export type VisaOrder = { route: Route; place: Place; from: string; fromName: string; tier: VisaTier; email: string | null; travel: string | null; lang: "en" | "zh"; ngo?: string | null; track?: Record<string, string> };

/** The trip the page asks Odelia to read now, free (visa "ask"): only one whose rule moved or isn't on record, so nobody
 *  has an answer to give yet. Null for any other: the page already says what is known. */
export function askedTrip(b: Record<string, unknown>, data: Data): { to: string; from: string } | null {
  const to = String(b.to ?? "").toUpperCase(), from = String(b.from ?? "").toUpperCase(), extra = data.more?.find((m) => m[0] === to);
  const place: Place | undefined = data.places.find((p) => p.code === to) ?? (extra ? { code: to, name: [extra[1], extra[2]], routes: [], ...(extra[3] ? { advise: extra.slice(3) } : {}) } : undefined);
  if (!place || place.advise || !data.need || !data.passports.some((p) => p[0] === from) || visaBlocked(data.blocked ?? {}, from, to)) return null;
  return answerFor(place, from, data.need).st === "changed" ? { to, from } : null;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
/** The order from the page's request, checked against the published data, or why not. */
export function visaOrder(b: Record<string, unknown>, data: Data, today = new Date().toISOString().slice(0, 10)): VisaOrder | { error: string; zh: string } {
  const to = String(b.to ?? "").toUpperCase(), from = String(b.from ?? "").toUpperCase();
  const pass = data.passports.find((p) => p[0] === from);
  if (!pass) return { error: "Choose your passport first.", zh: "请先选择你的护照。" };
  // an unchecked destination is a place with no route yet; a held one keeps its reason in the 4th to 6th fields
  const extra = data.more?.find((m) => m[0] === to);
  const place: Place | undefined = data.places.find((p) => p.code === to) ?? (extra ? { code: to, name: [extra[1], extra[2]], routes: [], ...(extra[3] ? { advise: extra.slice(3) } : {}) } : undefined);
  if (!place) return { error: "Choose your trip again: that country isn't on the list.", zh: "请重新选择行程：列表中没有这个国家。" };
  if (visaBlocked(data.blocked ?? {}, from, to)) return { error: "Placetta can't prepare this trip: a United States embargo covers it.", zh: "快哉无法办理这一行程：美国的全面禁运涵盖此地。" };
  if (place.advise) return { error: "Odelia doesn't prepare this one for a fee. The government's own page has every step.", zh: "这项签证 Odelia 不收费代办，政府官方页面有全部步骤。" };
  let route: Route | undefined;
  // the answer the page gave, worked out again here: nothing is sold where no visa is needed (2026-12-24)
  const said = data.need ? answerFor(place, from, data.need) : null;
  if (said && !sells(said)) return NOT_NEEDED[said.st ?? "changed"] ?? NOT_NEEDED.changed;
  if (b.route === CHECK_ROUTE) {
    // checked and prepared: only where no route Odelia already prepares is this passport's
    if (said ? said.st !== "need" : fits(place, from).length) return { error: "This trip already has a checked answer. Choose your trip again.", zh: "这一行程已有核实过的答案，请重新选择。" };
    route = CHECK();
  } else {
    route = place.routes.find((r) => r.id === b.route);
    if (!route) return { error: "Choose your trip again: that visa isn't on the list.", zh: "请重新选择行程：列表中没有这个签证。" };
    if (!route.sell) return { error: "Odelia doesn't prepare this one for a fee. The government's own page has every step.", zh: "这项签证 Odelia 不收费代办，政府官方页面有全部步骤。" };
    // this passport's own route, never another nationality's (an e-visa its portal refuses, an authorization for visa-free visitors)
    if (said ? route.id !== said.r?.id && route.id !== said.also?.id : !fits(place, from).includes(route)) return { error: "That visa isn't for your passport. Choose your trip again.", zh: "这项签证不适用于你的护照，请重新选择。" };
  }
  const tier = visaTier(b.tier);
  if (!tier) return { error: "Choose Standard or Express.", zh: "请选择标准或加急。" };
  if (route.id === CHECK_ROUTE && tier !== CHECK_TIER) return { error: "A trip Odelia checks first is prepared at the Standard speed.", zh: "需要先核查的行程按标准速度办理。" };
  // the page asks for nothing but the trip: Stripe's page takes the email with the payment. One sent along (a link
  // from an email, a returning traveler) fills that page in; a mistyped one is still refused rather than dropped.
  const typed = String(b.email ?? "").trim().slice(0, 200), email = typed || null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Check your email address.", zh: "请检查邮箱地址。" };
  const t = String(b.travel ?? "");
  const travel = ISO_DAY.test(t) ? t : null;
  if (travel && travel < today) return { error: "Your travel date is in the past.", zh: "出行日期已经过去。" };
  // the nonprofit rate: the organization is named with the order, and confirmed by the team before anything is prepared
  let ngo: string | null = null;
  if (b.ngo) {
    ngo = String(b.org ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
    if (ngo.length < 2) return { error: "Name the nonprofit, NGO or humanitarian organization you work for.", zh: "请填写您任职的非营利组织、NGO 或人道援助机构名称。" };
  }
  // the website's visitor, session and first source (site/track.js), carried to the payment so revenue is credited
  const id = (x: unknown) => typeof x === "string" && /^[a-z0-9-]{8,36}$/i.test(x) ? x : "";
  const track: Record<string, string> = {};
  if (id(b.sid)) track.pl_sid = id(b.sid);
  if (id(b.vid)) track.pl_vid = id(b.vid);
  if (typeof b.src === "string" && b.src.trim()) track.pl_src = b.src.replace(/[^\w./:-]/g, "").slice(0, 80);
  return { route, place, from, fromName: pass[1], tier, email, travel, lang: b.lang === "zh" ? "zh" : "en", ngo, track };
}

/** The Stripe Checkout for one order: one line, Placetta's fee for this tier, paid now. The government's fee is not
 *  on it: it is shown on the page and paid to the government. Kept to the fewest steps Stripe has: no payment method
 *  types are named, so the page shows every one the account has on (cards, the wallets a device has, Link, and the
 *  local ones Stripe picks by country); no address or phone is asked for; the email is Stripe's one field. Where Stripe
 *  shows a local currency (Adaptive Pricing), amount_total and currency stay in dollars at this API version
 *  (_shared/stripe_catalog.ts VERSION, 2025-03-31), which visaFromSession relies on. */
export function visaCheckoutParams(o: VisaOrder, origin: string): Record<string, string> {
  const t = VISA_TIERS[o.tier], check = o.route.id === CHECK_ROUTE, kind = check ? "check" : visaKind(o.route), full = visaPrice(kind, o.tier, o.place.code), usd = o.ngo ? ngoPrice(full) : full;
  const name = (check ? `${o.place.name[0]} visa, checked and prepared by Odelia` : `${o.place.name[0]} visa, prepared by Odelia (${t.name.en})`) + (o.ngo ? `, nonprofit rate (${NGO_OFF}% off)` : "");
  const gov = o.route.fee ? ` The government's fee (${o.route.fee[1]} ${o.route.fee[0].toLocaleString("en-US")}) is paid to the government, not here.` : " Any government fee is paid to the government, not here.";
  const what = check ? `Odelia reads ${o.place.name[0]}'s own rule for a ${o.fromName} passport and prepares what it asks for. If you don't need a visa, or she can't prepare it, your fee comes back in full.` : `${o.route.name[0]}. ${t.when.en}.`;
  return {
    mode: "payment",
    success_url: `${origin}/visas-thanks.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/visas.html?to=${o.place.code}&from=${o.from}`,
    ...(o.email ? { customer_email: o.email } : {}),
    submit_type: "pay",
    billing_address_collection: "auto",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(usd * 100),
    "line_items[0][price_data][product_data][name]": name,
    "line_items[0][price_data][product_data][description]": `${what}${gov}${check ? "" : " Your fee back in full if Odelia can't prepare it."}`.slice(0, 500),
    "custom_text[submit][message]": (o.lang === "zh"
      ? `**Odelia 准备申请所需的一切，${t.when.zh}。** 政府收费直接付给政府。如果 Odelia 无法准备，服务费全额退还。`
      : `**Odelia prepares everything the application needs. ${t.when.en}.** The government's fee is paid to the government. If Odelia can't prepare it, your fee comes back in full.`),
    "invoice_creation[enabled]": "true",
    locale: o.lang === "zh" ? "zh" : "auto",
    "metadata[kind]": "visa", "metadata[route]": o.route.id, "metadata[to]": o.place.code, "metadata[from]": o.from,
    "metadata[tier]": o.tier, "metadata[usd]": String(usd), "metadata[price_kind]": kind, ...(o.ngo ? { "metadata[ngo]": o.ngo } : {}), ...Object.fromEntries(Object.entries(o.track ?? {}).map(([k, v]) => [`metadata[${k}]`, v])), "metadata[travel]": o.travel ?? "", "metadata[lang]": o.lang,
    "payment_intent_data[metadata][kind]": "visa",
    "payment_intent_data[description]": name,
  };
}

/** The same order as visaCheckoutParams, for the wallet buttons on /visas itself (Stripe's Express Checkout Element:
 *  Apple Pay, Google Pay, Link): one tap, no page in between, as Amazon's Buy Now. Same line, same price, same metadata,
 *  so the webhook and the receipt record it exactly as a hosted Checkout; only what the hosted page draws is left out
 *  (its URLs, its text, its button word, its language), and Stripe brings the traveller back to return_url. Created
 *  with EXPRESS_VERSION, the API version whose ui_mode is "elements" (Stripe changelog, 2026-03-25 and Endive). */
export const EXPRESS_VERSION = "2026-10-28.endive";
const HOSTED_ONLY = ["success_url", "cancel_url", "submit_type", "locale", "custom_text[submit][message]"];
export function visaExpressParams(o: VisaOrder, origin: string): Record<string, string> {
  const p = visaCheckoutParams(o, origin);
  for (const k of HOSTED_ONLY) delete p[k];
  return { ...p, ui_mode: "elements", return_url: `${origin}/visas-thanks.html?session_id={CHECKOUT_SESSION_ID}`, "metadata[via]": "express" };
}

/** Readable order numbers: PV-XXXX-XXXX, from the gift card's alphabet (no 0, O, 1, I or L). */
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function orderRef(rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const out: string[] = [];
  while (out.length < 8) for (const b of rand(12)) if (b < 248 && out.length < 8) out.push(ALPHA[b % 31]);
  return `PV-${out.slice(0, 4).join("")}-${out.slice(4).join("")}`;
}

export type PaidVisa = { session: string; cents: number; route: string; to: string; from: string; tier: VisaTier; travel: string | null; email: string | null; lang: "en" | "zh"; ngo?: string | null };
/** A paid visa Checkout, as the row the database keeps; null when it isn't one, isn't paid, or doesn't match its price. */
export function visaFromSession(s: { id?: unknown; payment_status?: unknown; amount_total?: unknown; currency?: unknown; currency_conversion?: unknown; metadata?: Record<string, unknown> | null; customer_details?: { email?: unknown } | null; customer_email?: unknown }): PaidVisa | null {
  const m = s.metadata ?? {};
  const tier = visaTier(m.tier);
  if (m.kind !== "visa" || s.payment_status !== "paid" || typeof s.id !== "string" || !tier) return null;
  // paid in the traveler's own currency (Stripe's Adaptive Pricing): the dollars it was made from
  const conv = s.currency_conversion as { source_currency?: unknown; amount_total?: unknown } | null | undefined, local = String(s.currency ?? "").toLowerCase() !== "usd" && conv?.source_currency === "usd";
  const cents = Number(local ? conv!.amount_total : s.amount_total), currency = local ? "usd" : String(s.currency ?? "").toLowerCase();
  // the price this function put on the Checkout when it made it (metadata only our own key can write): a price list that
  // changed while the page was open must not lose a payment (docs/LESSONS.md, 2026-12-29). One from before that has
  // none: the price of its kind and destination, or the one price of its speed
  const quoted = /^[1-9]\d{0,3}$/.test(String(m.usd ?? "")) ? Number(m.usd) : 0;
  const kind = m.price_kind === undefined ? null : visaKindOf(m.price_kind);
  const list = m.price_kind === undefined ? VISA_TIERS[tier].usd : kind ? visaPrice(kind, tier, String(m.to ?? "").toUpperCase()) : 0;
  const ngo = typeof m.ngo === "string" && m.ngo.trim() ? m.ngo.trim().slice(0, 120) : null, due = quoted || (ngo && list ? ngoPrice(list) : list);
  if (!due || due > 1000 || cents !== due * 100 || currency !== "usd") return null;
  const email = typeof s.customer_details?.email === "string" ? s.customer_details.email : typeof s.customer_email === "string" ? s.customer_email : null;
  return { session: s.id, cents, route: String(m.route ?? ""), to: String(m.to ?? ""), from: String(m.from ?? ""), tier,
    travel: /^\d{4}-\d{2}-\d{2}$/.test(String(m.travel ?? "")) ? String(m.travel) : null, email, lang: m.lang === "zh" ? "zh" : "en", ...(ngo ? { ngo } : {}) };
}

/** A Checkout that says it is a visa and is paid, and still makes no order (no speed, another amount): money nobody may
 *  lose sight of. What the team needs to find it, nothing of the traveler. */
export function unmatchedVisa(s: Parameters<typeof visaFromSession>[0]): { session: string; detail: Record<string, unknown> } | null {
  if (s.metadata?.kind !== "visa" || s.payment_status !== "paid" || typeof s.id !== "string" || visaFromSession(s)) return null;
  return { session: s.id, detail: { cents: Number(s.amount_total) || 0, currency: String(s.currency ?? ""), to: String(s.metadata.to ?? "").slice(0, 3), route: String(s.metadata.route ?? "").slice(0, 80) } };
}

/** The thank-you page of an order, where the trip is given: the address Stripe brought the traveler to. */
export const tripAt = (session: string, site = "https://www.placetta.com") => `${site}/visas-thanks.html?session_id=${encodeURIComponent(session)}#trip`;

/** The two emails a paid order sends: the traveler's (what happens next) and the team's (what to prepare, by when). */
export function visaEmails(v: PaidVisa, ref: string, names: { route: string; place: string; passport: string }, now = new Date()) {
  const t = VISA_TIERS[v.tier];
  // the business day it is due: weekends skipped
  const due = new Date(now); let left = t.days;
  while (left > 0) { due.setUTCDate(due.getUTCDate() + 1); if (due.getUTCDay() % 6 !== 0) left--; }
  const dueDay = due.toISOString().slice(0, 10), usd = `$${(v.cents / 100).toLocaleString("en-US")}`;
  const traveler = v.lang === "zh"
    ? { subject: `你的${names.place}签证订单 ${ref}`, text: `已收到你的订单 ${ref}：${names.route}，${t.name.zh}，${usd}。\n\n${v.route === "check" ? "Odelia 正在查阅政府针对你护照的官方规定。" : ""}${dueDay} 前，你会拿到申请所需的一切，使用政府官方表格，并附上在官方网站提交的每一步。${`如果还没有填写行程，只需一分钟${v.route === "check" ? "" : "，Odelia 收到后立即准备"}：\n\n${tripAt(v.session)}\n\n这个链接也是你的订单页面：以后随时可以在那里查看进度。\n\n`}我们从不索要护照号码：护照号码由你自己在政府网站填写。\n\n政府收费直接付给政府。如果 Odelia 无法准备，服务费全额退还。\n\n直接回复本邮件即可联系我们。` }
    : { subject: `Your ${names.place} visa order ${ref}`, text: `We have your order ${ref}: ${names.route}, ${t.name.en}, ${usd}.\n\n${v.route === "check" ? "Odelia is reading the government's own rule for your passport now. " : ""}By ${dueDay} you'll have everything the application needs, on the government's own form, with each step to submit it there. ${`If you haven't given your trip yet, it takes a minute${v.route === "check" ? "" : ", and Odelia prepares the application the moment you send it"}:\n\n${tripAt(v.session)}\n\nThat link is your order's own page: come back to it any time to see where it stands.\n\n`}Never your passport number: you type that on the government's site yourself.\n\nThe government's fee is paid to the government. If Odelia can't prepare it, your fee comes back in full.\n\nReply to this email to reach us.` };
  const team = { subject: `Paid visa order ${ref}: ${names.place}, ${t.name.en}, due ${dueDay}`,
    text: `${ref}\n${names.route}\nPassport: ${names.passport} (${v.from})\nTo: ${names.place} (${v.to})\nTier: ${t.name.en}, ${usd}, due ${dueDay}\n${v.ngo ? `Nonprofit rate: confirm ${v.ngo} employs the traveler before preparing; refund in full if not.\n` : ""}Travel: ${v.travel ?? "not given"}\nTraveler: ${v.email ?? "no email"} (${v.lang})\nStripe Checkout: ${v.session}\n\nOdelia prepares it when the trip is in. If she can't by its day, the fee goes back by itself.` };
  return { traveler, team, due: dueDay };
}

/** The trip details the thank-you page sends: every field a visa form asks first, each checked and cut to size. A
 *  passport number is refused wherever it shows up: the traveler types it on the government's own site. */
export type TripDetails = Trip;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
export function tripDetails(x: unknown, today = new Date().toISOString().slice(0, 10)): { details: TripDetails } | { error: string; zh: string } {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const s = (k: string, n: number) => (typeof o[k] === "string" ? (o[k] as string).replace(/\s+/g, " ").trim().slice(0, n) : "");
  const d = { name: s("name", 120), born: s("born", 10), arrive: s("arrive", 10), leave: s("leave", 10), purpose: s("purpose", 20), stay: s("stay", 200), phone: s("phone", 40), note: s("note", 500),
    surname: s("surname", 60), given: s("given", 80), sex: s("sex", 6).toLowerCase(), pob: s("pob", 80), issued: s("issued", 10), expires: s("expires", 10),
    job: s("job", 120), home: s("home", 200), entry: s("entry", 80) };
  // the passport's two name lines, as the form asks them; the whole name is kept for the team and the emails
  if (d.surname && d.given) d.name = `${d.given} ${d.surname}`;
  if (d.name.split(" ").filter(Boolean).length < 2) return { error: "Write your full name as it is on your passport.", zh: "请填写与护照一致的全名。" };
  // the Latin letters printed on the passport, as every visa portal asks: a name in another script would be typed wrong
  if (/[^\p{Script=Latin}\s'.\-]/u.test(`${d.surname} ${d.given} ${d.name}`)) return { error: "Write your name in the Latin letters printed on your passport, as in its bottom lines.", zh: "请按护照上印的拉丁字母（护照底部两行）填写姓名。" };
  if (d.sex && d.sex !== "male" && d.sex !== "female") return { error: "Pick the sex your passport shows.", zh: "请选择护照上的性别。" };
  if (d.issued && (!DAY.test(d.issued) || d.issued > today || d.issued < d.born)) return { error: "The passport's issue date isn't a real date.", zh: "护照签发日期无效。" };
  if (d.expires && (!DAY.test(d.expires) || d.expires < today)) return { error: "Your passport has run out. Renew it first: no visa is issued on it.", zh: "护照已过期。请先换发护照：过期护照无法签发签证。" };
  if (!DAY.test(d.born) || d.born > today || d.born < "1900-01-01") return { error: "Your date of birth isn't a real date.", zh: "出生日期无效。" };
  if (!DAY.test(d.arrive) || d.arrive < today) return { error: "The arrival date must be today or later.", zh: "入境日期须为今天或之后。" };
  if (d.leave && (!DAY.test(d.leave) || d.leave < d.arrive)) return { error: "The departure date must be after you arrive.", zh: "离境日期须晚于入境日期。" };
  if (!["tourism", "business", "family", "transit", "study", "other"].includes(d.purpose)) return { error: "Pick why you're going.", zh: "请选择出行目的。" };
  if (d.stay.length < 3) return { error: "Say where you'll stay: a hotel, or a city.", zh: "请填写住宿地点：酒店或城市。" };
  if (d.phone.replace(/\D/g, "").length < 7) return { error: "Leave a phone number we can reach you on.", zh: "请留下可以联系到你的电话。" };
  // a passport number is never taken: nine-ish letters and digits mixed, or the words themselves
  const all = Object.values(d).join(" ");
  if (/passport\s*(no|number|#)|护照号/i.test(all) || /\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{8,9}\b/.test(d.note.toUpperCase()))
    return { error: "Leave the passport number out: you'll type it on the government's site yourself.", zh: "请勿填写护照号码：它由你本人在政府网站填写。" };
  const out: TripDetails = { name: d.name, born: d.born, arrive: d.arrive, purpose: d.purpose, stay: d.stay, phone: d.phone };
  for (const k of ["leave", "note", "surname", "given", "sex", "pob", "issued", "expires", "job", "home", "entry"] as const) if (d[k]) out[k] = d[k];
  return { details: out };
}

/** The application Odelia prepares from the trip details, the moment they're in: the government's form and every line
 *  of it answered (src/visas/prepare.ts). For a trip she reads the rule for first (the check order): the same lines, with
 *  what that government's pages say once she has read them (`checked`, from the order) and the page to apply at, or the one
 *  the library knows until then. Null for an order whose route is no longer in the published data: the team prepares it. */
export function preparedFor(o: { route: string; to: string; from: string; checked?: unknown }, trip: Trip, data: Data, email: string | null): Prepared | null {
  const pass = data.passports.find((p) => p[0] === o.from), place = data.places.find((p) => p.code === o.to);
  if (o.route === CHECK_ROUTE) {
    const more = data.more?.find((m) => m[0] === o.to), name = place?.name ?? more?.slice(1, 3);
    if (!pass || !name) return null;
    const checked = checkedOf(o.checked), f = checked?.facts[0], known = data.need ? govSays(data.need, o.from, o.to)?.url ?? (place ? answerFor(place, o.from, data.need).r0?.url : undefined) : undefined;
    return prepareVisa({ route: { name: [`Visa for ${name[0]}`, `${name[1]}签证`], url: checked?.page ?? known ?? "", agency: f ? [f.agency_en, f.agency_zh] : ["", ""] },
      passport: [pass[1], pass[2]], email, trip, card: arrivalCard(o.to, o.from), checked, unread: !checked });
  }
  const route = place?.routes.find((r) => r.id === o.route);
  if (!route || !pass) return null;
  return prepareVisa({ route: { name: route.name, url: route.url, agency: route.agency, ...(route.portal ? { portal: route.portal } : {}), business: !!route.business },
    passport: [pass[1], pass[2]], email, trip, card: arrivalCard(o.to, o.from) });
}
