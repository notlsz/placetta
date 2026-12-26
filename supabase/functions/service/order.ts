// A paid one-click service (src/services/sell.ts holds what is sold, its price and its deadline). Pure functions: the
// order checked here and never by the page's word for a price, its Stripe Checkout, the order as the database keeps it
// once Stripe says it's paid, and the emails that follow. service/index.ts and the Stripe webhook do the calls. Tested in
// order_test.ts. Built like the visa orders (../visa/order.ts).
import { type DelawareDetails, delawareTax, openNow, type RenewalDetails, type Service, type ServiceDetails, type ServiceId, serviceChecks, serviceOf } from "../../../src/services/sell.ts";
import { DE_TAX, dollars } from "../../../src/services/delaware.ts";

export type ServiceOrder = { service: Service; qty: number; lang: "en" | "zh"; track: Record<string, string> };
type Mail = { subject: string; text: string };
const facs = (n: number) => `${n} ${n === 1 ? "facility" : "facilities"}`;
const usd = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}`;

/** What each service says for itself: on Stripe's page, when its orders are closed, and in the emails after it's paid. */
type Say = {
  /** how many, as the team and the card statement read it */ many: (n: number) => string;
  /** its line on Stripe's page, and the note above the pay button: what isn't Placetta's fee, and that Placetta isn't the agency */
  line: { en: string; zh: string }; note: { en: string; zh: string };
  closed: { error: string; zh: string };
  /** the team's task */ task: (n: number) => string;
  /** after paying: the buyer's next step, and what the team does with it */
  buyer: (v: PaidService, ref: string, link: string) => { en: Mail; zh: Mail };
  team: (v: PaidService, ref: string) => { subject: string; steps: string[] };
};
const NOT_FDA = { en: "Placetta is a private company, not the FDA, and isn't connected with it.", zh: "快哉是私营公司，不是 FDA，与 FDA 无隶属关系。" };
const SAY: Record<ServiceId, Say> = {
  "fda-food-renewal": {
    many: facs, task: (n) => `FDA renewal: ${facs(n)}, submit by Dec 31`,
    line: { en: "Placetta's fee, per facility. The FDA charges nothing for a renewal. Your fee back in full if we can't submit it before the deadline.",
      zh: "快哉的服务费，按设施计。FDA 对续期不收任何费用。如无法在截止日期前为您提交，服务费全额退还。" },
    note: { en: `${NOT_FDA.en} You can also renew by yourself, free, on the FDA's site.`, zh: `${NOT_FDA.zh}您也可以在 FDA 官网免费自行办理。` },
    closed: { error: "Orders for the 2026 renewal are closed. If your registration expired, register again at placetta.com/fda-registration.", zh: "2026 年续期订单已截止。如注册已失效，请在 placetta.com/zh/fda-registration 重新注册。" },
    buyer: (v, ref, link) => ({
      en: { subject: `Your FDA renewal order ${ref}`, text: `We have your order ${ref}: ${v.service.name.en}, ${facs(v.qty)}, ${usd(v.cents)}.\n\nNext, tell us which ${v.qty === 1 ? "facility" : "facilities"} to renew (about two minutes):\n${link}\n\nWe check the registration and the DUNS number first, and send you every line for your approval. Then, on a short call, you sign in to the FDA's site yourself and it goes in when you say yes; the FDA's confirmation is yours to keep. We never take your password. The FDA's deadline is December 31 at 11:59 PM Eastern.\n\nIf we can't submit it before the deadline, your fee comes back in full. Questions: just reply to this email.\n\nPlacetta is a private company and isn't connected with the FDA.` },
      zh: { subject: `您的 FDA 续期订单 ${ref}`, text: `已收到您的订单 ${ref}：${v.service.name.zh}，${v.qty} 处设施，${usd(v.cents)}。\n\n接下来请告诉我们要续期的设施（约两分钟）：\n${link}\n\n我们会先核对注册信息和邓白氏编码（DUNS），把准备好的每一项发给您确认；随后约一次简短通话，由您本人登录 FDA 网站，您点头后提交，FDA 的确认信息归您保存。我们从不索取您的密码。FDA 的截止时间是 12 月 31 日晚 11:59（美国东部时间）。\n\n如无法在截止日期前为您提交，服务费全额退还。有任何问题，直接回复本邮件即可。\n\n快哉是私营公司，与 FDA 无隶属关系。` },
    }),
    team: (v, ref) => ({ subject: `Paid: FDA renewal ${ref}, ${facs(v.qty)}, submit by Dec 31`, steps: [
      "Compare the DUNS record's name and address with the registration.",
      "Send the buyer every line and get a yes.",
      "Book a 15-minute call: the buyer signs in at https://www.access.fda.gov/ themselves, and the renewal goes in while they watch. Never take their password or PIN.",
      "Send them the FDA's confirmation and mark the order done."] }),
  },
  "fda-food-registration": {
    many: facs, task: (n) => `FDA registration: ${facs(n)}, submit within 2 days`,
    line: { en: "Placetta's fee, per facility. The FDA charges nothing for a registration. Your fee back in full if the FDA doesn't confirm it.",
      zh: "快哉的服务费，按设施计。FDA 对注册不收任何费用。如 FDA 未予确认，服务费全额退还。" },
    note: { en: `${NOT_FDA.en} You can also register by yourself, free, on the FDA's site.`, zh: `${NOT_FDA.zh}您也可以在 FDA 官网免费自行办理。` },
    closed: { error: "Orders are closed for now. Write to support@placetta.com.", zh: "暂不接受订单，请写信至 support@placetta.com。" },
    buyer: (v, ref, link) => ({
      en: { subject: `Your FDA registration order ${ref}`, text: `We have your order ${ref}: ${v.service.name.en}, ${facs(v.qty)}, ${usd(v.cents)}.\n\nNext, tell us which ${v.qty === 1 ? "facility" : "facilities"} to register (about two minutes):\n${link}\n\nWe check the DUNS number's name and address first, and send you every line for your approval. Then, on a short call, you sign in to the FDA's site yourself and it goes in when you say yes. We never take your password. The FDA confirms once the DUNS address matches and, for a facility outside the United States, once your U.S. agent says yes to it.\n\nIf the FDA doesn't confirm it, your fee comes back in full. Questions: just reply to this email.\n\nPlacetta is a private company and isn't connected with the FDA.` },
      zh: { subject: `您的 FDA 注册订单 ${ref}`, text: `已收到您的订单 ${ref}：${v.service.name.zh}，${v.qty} 处设施，${usd(v.cents)}。\n\n接下来请告诉我们要注册的设施（约两分钟）：\n${link}\n\n我们会先核对邓白氏编码（DUNS）上的名称和地址，把准备好的每一项发给您确认；随后约一次简短通话，由您本人登录 FDA 网站，您点头后提交。我们从不索取您的密码。FDA 核对邓白氏地址无误后予以确认；美国境外的设施，还须由您的美国代理人向 FDA 确认。\n\n如 FDA 未予确认，服务费全额退还。有任何问题，直接回复本邮件即可。\n\n快哉是私营公司，与 FDA 无隶属关系。` },
    }),
    team: (v, ref) => ({ subject: `Paid: FDA registration ${ref}, ${facs(v.qty)}, submit within 2 days`, steps: [
      "Ask whether a shipment is waiting at a port; if one is, do this order first and write to its broker.",
      "Compare the DUNS record's name and address with what they gave. The FDA gives no number until they match.",
      "Outside the United States: make sure the U.S. agent knows the FDA will ask them to confirm.",
      "Send the buyer every line and get a yes. Then book a 15-minute call: the buyer signs in at https://www.access.fda.gov/ themselves, and it goes in while they watch. Never take their password or PIN.",
      "Send them the registration number when the FDA gives it, and mark the order done. If the FDA doesn't confirm it, refund the fee in full."] }),
  },
  "delaware-annual-report": {
    many: () => "1 company", task: () => "Delaware annual report: ready to sign within 3 business days of their numbers",
    line: { en: "Placetta's fee. Delaware's tax and its $50 report fee aren't included: you pay those to the state yourself. Your fee back in full if Delaware doesn't accept the amount we work out.",
      zh: "快哉的服务费，不含特拉华州的税款和 50 美元年报费，由您直接付给该州。如特拉华州不接受我们算出的税额，服务费全额退还。" },
    note: { en: "Placetta is a private company, not the State of Delaware, and isn't connected with it. You can also file by yourself on the state's site.", zh: "快哉是私营公司，不是特拉华州政府，与其无隶属关系。您也可以在该州官网自行申报。" },
    closed: { error: "Orders for the 2026 report are closed. You can still file it yourself at corp.delaware.gov, or write to support@placetta.com.", zh: "2026 年度年报订单已截止。您仍可在 corp.delaware.gov 自行申报，或写信至 support@placetta.com。" },
    buyer: (v, ref, link) => ({
      en: { subject: `Your Delaware report, order ${ref}`, text: `We have your order ${ref}: ${v.service.name.en}, ${usd(v.cents)}.\n\nNext, tell us about the company (about three minutes):\n${link}\n\nWe count the tax both ways, fill in the report on Delaware's own site by the one that costs you less, and send you the session number within 3 business days of having your numbers. You open it there, read every line, sign it, and pay Delaware directly. We never see your card. It's due March 1.\n\nIf Delaware doesn't accept the amount, your fee comes back in full. Questions: just reply to this email.\n\nPlacetta is a private company and isn't connected with the State of Delaware.` },
      zh: { subject: `您的特拉华州年报订单 ${ref}`, text: `已收到您的订单 ${ref}：${v.service.name.zh}，${usd(v.cents)}。\n\n接下来请填写公司信息（约三分钟）：\n${link}\n\n我们用两种法定方法计算税额，按较低的一种在特拉华州官网填好年报，收齐数字后 3 个工作日内把会话编号发给您。您在官网打开，逐项核对、签署，并直接向该州付款。我们不会看到您的银行卡。截止日期为 3 月 1 日。\n\n如特拉华州不接受该税额，服务费全额退还。有任何问题，直接回复本邮件即可。\n\n快哉是私营公司，与特拉华州政府无隶属关系。` },
    }),
    team: (_v, ref) => ({ subject: `Paid: Delaware annual report ${ref}, ready to sign within 3 business days of their numbers`, steps: [
      "Find the company at https://icis.corp.delaware.gov/ecorp/logintax.aspx by its file number and compare the authorized shares with theirs. Open daily 8:00 AM to 11:45 PM Eastern. If the state doesn't offer the 2026 report yet, try again in January.",
      "Fill in the whole report by the method that costs less, then choose Save Session and Exit. Submit nothing and pay nothing.",
      "Send the buyer the session ID and the file number. It's good for two weeks: they open it, read it, sign it as an officer or director, and pay the state themselves.",
      "Ask for the state's acknowledgement copy, and mark the order done."] }),
  },
};

/** The order from the page's request, or why not. */
export function serviceOrder(b: Record<string, unknown>, now = new Date()): ServiceOrder | { error: string; zh: string } {
  const service = serviceOf(b.service);
  if (!service) return { error: "That service isn't on the list.", zh: "列表中没有这项服务。" };
  if (!openNow(service, now)) return SAY[service.id].closed;
  const qty = Number(b.qty ?? 1);
  if (!Number.isInteger(qty) || qty < 1 || qty > service.max) return service.max === 1 ? { error: "One order covers one company.", zh: "每笔订单对应一家公司。" } : { error: `Choose 1 to ${service.max} facilities.`, zh: `请选择 1 至 ${service.max} 处设施。` };
  const id = (x: unknown) => typeof x === "string" && /^[a-z0-9-]{8,36}$/i.test(x) ? x : "";
  const track: Record<string, string> = {};
  if (id(b.sid)) track.pl_sid = id(b.sid);
  if (id(b.vid)) track.pl_vid = id(b.vid);
  if (typeof b.src === "string" && b.src.trim()) track.pl_src = b.src.replace(/[^\w./:-]/g, "").slice(0, 80);
  return { service, qty, lang: b.lang === "zh" ? "zh" : "en", track };
}

/** Its Stripe Checkout: one line, the published price for each unit, and what isn't Placetta's said on the page itself. */
export function serviceCheckoutParams(o: ServiceOrder, origin: string): Record<string, string> {
  const s = o.service, l = o.lang, say = SAY[s.id];
  return {
    mode: "payment",
    success_url: `${origin}${s.thanks}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${l === "zh" ? "/zh" : ""}${s.page}`,
    submit_type: "pay",
    billing_address_collection: "auto",
    "line_items[0][quantity]": String(o.qty),
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(s.usd * 100),
    "line_items[0][price_data][product_data][name]": s.name[l],
    "line_items[0][price_data][product_data][description]": say.line[l],
    "custom_text[submit][message]": say.note[l],
    "invoice_creation[enabled]": "true",
    locale: l === "zh" ? "zh" : "auto",
    "metadata[kind]": "service", "metadata[service]": s.id, "metadata[qty]": String(o.qty), "metadata[usd]": String(s.usd * o.qty), "metadata[lang]": l,
    ...Object.fromEntries(Object.entries(o.track).map(([k, v]) => [`metadata[${k}]`, v])),
    "payment_intent_data[metadata][kind]": "service",
    "payment_intent_data[description]": `${s.name.en}, ${say.many(o.qty)}`,
  };
}

const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Readable order numbers: PS-XXXX-XXXX (no 0, O, 1, I or L). */
export function serviceRef(rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const out: string[] = [];
  while (out.length < 8) for (const b of rand(12)) if (b < 248 && out.length < 8) out.push(ALPHA[b % 31]);
  return `PS-${out.slice(0, 4).join("")}-${out.slice(4).join("")}`;
}

export type PaidService = { session: string; cents: number; service: Service; qty: number; email: string | null; lang: "en" | "zh" };
/** A paid service Checkout, as the row the database keeps; null when it isn't one, isn't paid, or isn't its price. */
export function serviceFromSession(s: { id?: unknown; payment_status?: unknown; amount_total?: unknown; currency?: unknown; metadata?: Record<string, unknown> | null; customer_details?: { email?: unknown } | null; customer_email?: unknown }): PaidService | null {
  const m = s.metadata ?? {}, service = serviceOf(m.service), qty = Number(m.qty);
  if (m.kind !== "service" || s.payment_status !== "paid" || typeof s.id !== "string" || !service) return null;
  if (!Number.isInteger(qty) || qty < 1 || qty > service.max) return null;
  const cents = Number(s.amount_total);
  if (cents !== service.usd * 100 * qty || String(s.currency ?? "").toLowerCase() !== "usd") return null;
  const email = typeof s.customer_details?.email === "string" ? s.customer_details.email : typeof s.customer_email === "string" ? s.customer_email : null;
  return { session: s.id, cents, service, qty, email, lang: m.lang === "zh" ? "zh" : "en" };
}

/** The task it puts on the team's list. */
export const serviceTask = (v: PaidService): string => SAY[v.service.id].task(v.qty);
/** The two emails of a paid order: the buyer's (what happens next) and the team's (what to do, by when). */
export function paidEmails(v: PaidService, ref: string, site: string) {
  const say = SAY[v.service.id], t = say.team(v, ref);
  const buyer = say.buyer(v, ref, `${site}${v.service.thanks}?session_id=${v.session}`)[v.lang];
  const team = { subject: t.subject,
    text: `${ref}\n${v.service.name.en}\n${v.qty} at ${usd(v.service.usd * 100)}: ${usd(v.cents)}\nBuyer: ${v.email ?? "no email"} (${v.lang})\nStripe Checkout: ${v.session}\n\nTheir details come next, from the thank-you page. If they haven't come within 2 hours, write to them.\n${t.steps.map((x, i) => `${i + 1}. ${x}`).join("\n")}` };
  return { buyer, team };
}

const given = (x: number | null, or = "not given") => (x === null ? or : x.toLocaleString("en-US"));
/** The email the team works from once the details are in, and the buyer's copy of what is still open. */
export function detailEmails(id: ServiceId, d: ServiceDetails, ref: string, lang: "en" | "zh") {
  const checks = serviceChecks(id, d), zh = lang === "zh", stop = checks.some((c) => c.level === "stop");
  const open = (k: "en" | "zh") => checks.map((c) => `- ${c[k]}`).join("\n"), before = checks.map((c) => `- ${c.level === "stop" ? "STOP: " : ""}${c.en}`).join("\n");
  const head = `${ref}\nContact: ${d.contact}, ${d.email}${d.phone ? `, ${d.phone}` : ""}`;
  if (id === "delaware-annual-report") {
    const c = d as DelawareDetails, t = delawareTax(c);
    const team = { subject: `Company in: ${ref}, ${c.company}${stop ? " (something to settle first)" : " (ready to fill in)"}`,
      text: `${head}\nSays they may file for the company: yes\n\n${c.company}\nFile number: ${c.file || "not given, look it up by name"}\nDoes: ${c.does}\nMain address: ${c.address}\nAuthorized shares: ${given(c.authorizedShares)}, ${c.noPar ? "no par value" : `par $${c.par ?? "not given"}`}\nIssued shares: ${given(c.issued)}\nTotal assets: ${c.assets === null ? "not given" : dollars(c.assets)}\nFormed in 2026: ${c.formed || "no"}\nChanged in 2026: ${c.changed || "nothing said"}\nSigns: ${c.signer || "not given"}\nDirectors:\n${c.directors || "not given"}\n\n${t ? `By shares: ${dollars(t.byShares)}. By assets: ${t.byAssets === null ? "can't be counted yet" : dollars(t.byAssets)}. File at ${dollars(t.tax)}, plus the ${dollars(DE_TAX.reportFee)} report fee.` : "The tax can't be counted yet."}\n\nBefore it's filled in:\n${before}` };
    const buyer = { subject: zh ? `已收到公司信息（${ref}）` : `We have ${c.company} (${ref})`,
      text: zh ? `已收到 ${c.company} 的信息。\n\n提交之前：\n${open("zh")}\n\n年报填好后，我们会把会话编号发给您，由您在特拉华州官网核对、签署并付款。请勿通过邮件发送银行卡号或密码。`
        : `We have ${c.company}.\n\nBefore it goes in:\n${open("en")}\n\nWhen the report is filled in, we send you its session number. You read it, sign it and pay on Delaware's own site. Please never send a card number or a password by email.` };
    return { team, buyer, checks };
  }
  const r = d as RenewalDetails, anew = id === "fda-food-registration";
  const lines = r.facilities.map((f, i) => [`${i + 1}. ${f.name}`, `   ${f.address}`, `   FDA registration: ${f.number || "not given"}${anew && f.number ? " (the old one)" : ""}`, `   DUNS: ${f.duns || "not given"}`, `   Outside the US: ${f.foreign ? `yes, U.S. agent: ${f.agent || "not given"}` : "no"}`,
    anew ? `   Makes, packs or stores: ${f.does}` : `   Changed since the last renewal: ${f.changed || "nothing said"}`].join("\n")).join("\n\n");
  const team = { subject: `Facilities in: ${ref}${stop ? " (something to settle first)" : " (ready to prepare)"}`,
    text: `${head}\nSays they may ${anew ? "register" : "renew for"} the facility: yes\n\n${lines}\n\nBefore submitting:\n${before}` };
  const buyer = { subject: zh ? `已收到设施信息（${ref}）` : `We have your facilities (${ref})`,
    text: zh ? `已收到 ${r.facilities.length} 处设施的信息：${r.facilities.map((f) => f.name).join("、")}。\n\n提交之前：\n${open("zh")}\n\n我们会把准备好的每一项发给您确认，您确认后才会提交。请勿通过邮件发送密码。`
      : `We have ${r.facilities.length === 1 ? r.facilities[0].name : `${r.facilities.length} facilities: ${r.facilities.map((f) => f.name).join(", ")}`}.\n\nBefore it goes in:\n${open("en")}\n\nWe send you every line for your approval and submit only after you say yes. Please never send a password by email.` };
  return { team, buyer, checks };
}
