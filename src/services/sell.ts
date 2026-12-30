/* One-click services with a fixed price (the founder, 2026-12-23: "first goal is $20-100"; 2026-12-24: "get us our first
   order"). What is sold, at what price, until when, and what the buyer gives after paying. The pages (scripts/seo/fda.mjs,
   scripts/seo/delaware.mjs), their scripts (site/fda-renewal.js, src/site/delaware.ts) and the checkout
   (supabase/functions/service) all read this, so a price or a deadline is written once. Each has a date behind it:

   1. The FDA's food facility registration renewal. Every registered food facility renews between October 1 and December 31
      of each even-numbered year; one not renewed by 11:59 PM on December 31 "is considered expired" (FDA, Food Facility
      Registration User Guide: Biennial Registration Renewal, read 2026-12-23). The FDA charges nothing for it, and the
      page says so. $99 is the price Placetta already publishes for a renewal (src/pricing.ts, SIMPLE.renewalUsd).
   2. The same registration made new: for a new facility, and for one that let it expire, which the FDA treats as not
      registered (21 CFR 1.241(b)) until it registers again. $149, the published price of a new registration
      (SIMPLE.licenseOnApprovalUsd). Paid when it's ordered, since WeChat Pay and Alipay can't hold a payment for later,
      and back in full if the FDA doesn't confirm it, so nobody pays for one that didn't come. The page says so.
   3. Delaware's annual report, due March 1: filled in on the state's own site by the method that costs the least
      (src/services/delaware.ts), then opened, read, signed and paid to the state by the buyer from the saved session. $99. */
import { SIMPLE } from "../pricing.ts";
import { DE_TAX, dollars, franchiseTax, readNumber } from "./delaware.ts";

export type Bi = { en: string; zh: string };
export type ServiceId = "fda-food-renewal" | "fda-food-registration" | "delaware-annual-report";
export type Service = {
  id: ServiceId; usd: number; unit: Bi; name: Bi; agency: string;
  /** Most units one order may hold. */
  max: number;
  /** The agency's own deadline, and the last moment an order is taken so it can be submitted before it. A service without
   *  a date has neither, and `days` is when the team has to have it moving. */
  deadline: string | null; ordersUntil: string | null; days?: number;
  /** Its page, and where Stripe brings the buyer back to say what it's for. */
  page: string; thanks: string;
};

export const SERVICES: Record<ServiceId, Service> = {
  "fda-food-renewal": {
    id: "fda-food-renewal", usd: SIMPLE.renewalUsd, max: 20,
    unit: { en: "facility", zh: "处设施" },
    name: { en: "FDA food facility registration renewal, 2026", zh: "FDA 食品设施注册 2026 年续期" }, agency: "U.S. Food and Drug Administration",
    // 11:59 PM Eastern on December 31, 2026, where the FDA's system is; orders stop at noon that day
    deadline: "2027-01-01T04:59:00Z", ordersUntil: "2026-12-31T17:00:00Z",
    page: "/fda-renewal", thanks: "/fda-renewal-thanks",
  },
  "fda-food-registration": {
    id: "fda-food-registration", usd: SIMPLE.licenseOnApprovalUsd, max: 20,
    unit: { en: "facility", zh: "处设施" },
    name: { en: "FDA food facility registration", zh: "FDA 食品设施注册" }, agency: "U.S. Food and Drug Administration",
    deadline: null, ordersUntil: null, days: 2,
    page: "/fda-registration", thanks: "/fda-renewal-thanks",
  },
  "delaware-annual-report": {
    id: "delaware-annual-report", usd: SIMPLE.renewalUsd, max: 1,
    unit: { en: "company", zh: "家公司" },
    name: { en: "Delaware annual report and franchise tax, 2026", zh: "特拉华州 2026 年度公司年报与特许经营税" }, agency: "Delaware Division of Corporations",
    // the state's site closes at 11:45 PM Eastern on March 1, 2027; orders stop at noon on February 26, the Friday before
    deadline: "2027-03-02T04:45:00Z", ordersUntil: "2027-02-26T17:00:00Z",
    page: "/delaware", thanks: "/delaware-thanks",
  },
};
export const serviceOf = (id: unknown): Service | null => (typeof id === "string" && Object.hasOwn(SERVICES, id) ? SERVICES[id as ServiceId] : null);
export const openNow = (s: Service, now = new Date()): boolean => !s.ordersUntil || now.getTime() < Date.parse(s.ordersUntil);
/** The day the team works to: the agency's deadline, or `days` from the order when the agency sets none. */
export const dueOf = (s: Service, now = new Date()): string => s.deadline ?? new Date(now.getTime() + (s.days ?? 2) * 86_400_000).toISOString();

/** One facility, as the buyer gives it after paying. No password and no PIN is ever asked for here: how Placetta gets into
 *  the FDA's system is settled with the buyer, never typed into a web page. */
export type Facility = { name: string; address: string; number: string; duns: string; foreign: boolean; agent: string;
  /** What changed since it last renewed (a renewal), or what it makes, packs or stores (a new registration). */
  changed: string; does: string };
export type RenewalDetails = { contact: string; email: string; phone: string; authorized: true; facilities: Facility[] };
/** A Delaware corporation, as its annual report asks: the numbers the tax is counted from, and who is on the report. */
export type DelawareDetails = { contact: string; email: string; phone: string; authorized: true; company: string; file: string; does: string; address: string;
  authorizedShares: number | null; issued: number | null; assets: number | null; par: number | null; noPar: boolean; formed: string; changed: string; directors: string; signer: string };
export type ServiceDetails = RenewalDetails | DelawareDetails;
export type Refused = { error: string; zh: string };
export type Check = { level: "stop" | "check"; en: string; zh: string };

const clean = (x: unknown, n: number) => (typeof x === "string" ? x.normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, n) : "");
/** The same with its lines kept: a list of directors, one to a line. */
const lines = (x: unknown, n: number) => (typeof x === "string" ? x.normalize("NFKC").split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n").slice(0, n) : "");
const digits = (x: string) => x.replace(/\D/g, "");
const count = (x: unknown): number | null => (typeof x === "number" ? (Number.isFinite(x) && x >= 0 ? x : null) : typeof x === "string" ? readNumber(x) : null);

/** Who we talk to and their word that they may order this, the same in every service. */
function person(o: Record<string, unknown>, may: Refused): { contact: string; email: string; phone: string } | Refused {
  const contact = clean(o.contact, 120), email = clean(o.email, 200), phone = clean(o.phone, 40);
  if (contact.split(" ").join("").length < 2) return { error: "Tell us who to talk to about this order.", zh: "请填写本订单的联系人姓名。" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Check the email address.", zh: "请检查邮箱地址。" };
  if (o.authorized !== true) return may;
  return { contact, email, phone };
}
/** An account password, a PIN, a Social Security number or a card number written into any line is refused: it would sit in
 *  an email and a database, and nothing sold here needs one. */
function secret(all: string): Refused | null {
  if (/\b(password|passcode|pin)\b\s*(is|:|=|#)?\s*\S{4,}/i.test(all) || /密码\s*[:：是]?\s*\S{4,}/.test(all)) return { error: "Leave passwords and PINs out. We settle access with you directly.", zh: "请勿填写密码或 PIN 码，访问方式我们会与您单独确认。" };
  if (/(?<!\d)\d{3}-\d{2}-\d{4}(?!\d)/.test(all) || /(?<!\d)(?:\d[ -]?){14,15}\d(?!\d)/.test(all)) return { error: "Leave Social Security and card numbers out. Nothing here needs one.", zh: "请勿填写社会安全号码或银行卡号，这里都不需要。" };
  return null;
}

/** The facilities of an FDA order, checked and cut to size, or why not, in both languages. */
export function renewalDetails(x: unknown, qty: number, id: "fda-food-renewal" | "fda-food-registration" = "fda-food-renewal"): { details: RenewalDetails } | Refused {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>, anew = id === "fda-food-registration";
  const who = person(o, anew ? { error: "Tick the box that says you may register this facility.", zh: "请勾选确认您有权为该设施办理注册。" } : { error: "Tick the box that says you may renew this registration.", zh: "请勾选确认您有权办理本次续期。" });
  if ("error" in who) return who;
  const list = Array.isArray(o.facilities) ? o.facilities.slice(0, 50) : [];
  if (!list.length || list.length > qty) return { error: `This order covers ${qty} ${qty === 1 ? "facility" : "facilities"}.`, zh: `本订单包含 ${qty} 处设施。` };
  const facilities: Facility[] = [];
  for (const [i, f0] of list.entries()) {
    const f = (f0 && typeof f0 === "object" ? f0 : {}) as Record<string, unknown>, at = list.length > 1 ? ` (${i + 1})` : "";
    const name = clean(f.name, 160), address = clean(f.address, 240), number = digits(clean(f.number, 40)), duns = digits(clean(f.duns, 40)), does = clean(f.does, 500);
    if (name.length < 2) return anew ? { error: `Write the facility's legal name${at}.`, zh: `请填写设施的法定名称${at}。` } : { error: `Write the facility's name as it is registered${at}.`, zh: `请按注册信息填写设施名称${at}。` };
    if (address.length < 8) return { error: `Write the facility's street address${at}.`, zh: `请填写设施的街道地址${at}。` };
    // the FDA's registration number is 11 digits; a DUNS number is 9. Either may be left for later, never half right
    if (number && number.length !== 11) return { error: `An FDA registration number has 11 digits${at}. Leave it empty if you don't have it at hand.`, zh: `FDA 注册号为 11 位数字${at}。手边没有可先留空。` };
    if (duns && duns.length !== 9) return { error: `A DUNS number has 9 digits${at}. Leave it empty if you don't have one.`, zh: `邓白氏编码（DUNS）为 9 位数字${at}。没有可先留空。` };
    if (anew && does.length < 3) return { error: `Say what the facility makes, packs or stores${at}.`, zh: `请说明该设施生产、包装或储存什么${at}。` };
    facilities.push({ name, address, number, duns, foreign: f.foreign === true, agent: clean(f.agent, 200), changed: clean(f.changed, 500), does });
  }
  return secret(JSON.stringify([who.contact, who.phone, facilities])) ?? { details: { ...who, authorized: true, facilities } };
}

/** What still has to be settled before the FDA's order can be submitted, most urgent first, for the buyer and the team. */
export function renewalChecks(d: RenewalDetails, id: "fda-food-renewal" | "fda-food-registration" = "fda-food-renewal"): Check[] {
  const out: Check[] = [], anew = id === "fda-food-registration";
  d.facilities.forEach((f) => {
    const w = d.facilities.length > 1 ? `${f.name}: ` : "", z = d.facilities.length > 1 ? `${f.name}：` : "";
    if (!f.duns) out.push(anew ? { level: "stop", en: `${w}The FDA takes a DUNS number as the facility's identifier, and gives no registration without an accepted one. Ask Dun & Bradstreet for it today: getting one can take time.`, zh: `${z}FDA 以邓白氏编码（DUNS）作为设施标识，没有被接受的标识不会给予注册。请今天就向邓白氏申请：办理需要时间。` }
      : { level: "stop", en: `${w}The FDA takes a DUNS number as the facility's identifier, and the renewal can't go in without an accepted one. Ask Dun & Bradstreet for it today: getting one can take time.`, zh: `${z}FDA 以邓白氏编码（DUNS）作为设施标识，没有被接受的标识无法提交续期。请今天就向邓白氏申请：办理需要时间。` });
    else out.push({ level: "check", en: `${w}The name and address on DUNS ${f.duns} have to match the registration. We check it first.`, zh: `${z}邓白氏编码 ${f.duns} 上的名称和地址须与注册信息一致，我们会先核对。` });
    if (!f.number && !anew) out.push({ level: "stop", en: `${w}Find the 11-digit registration number. It's on the FDA's confirmation from when the facility registered or last renewed.`, zh: `${z}请找到 11 位注册号，它在设施注册或上次续期时 FDA 的确认信息中。` });
    if (f.foreign && !f.agent) out.push({ level: "stop", en: `${w}A facility outside the United States needs a U.S. agent on its registration. Tell us who yours is.`, zh: `${z}美国境外的设施须在注册中列明美国代理人（U.S. agent），请告诉我们是谁。` });
    // 21 CFR 1.231(a)(5): no number until that person says yes to the FDA
    else if (f.foreign && anew) out.push({ level: "check", en: `${w}The FDA asks your U.S. agent to confirm, and gives no registration number until they do. Tell them to expect it.`, zh: `${z}FDA 会请您的美国代理人确认，对方确认之前不会给出注册号。请提前告知对方留意。` });
  });
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "stop" ? -1 : 1));
}

/** A Delaware report's details, checked the same way. The numbers may wait: what's missing is said first (delawareChecks). */
export function delawareDetails(x: unknown): { details: DelawareDetails } | Refused {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const who = person(o, { error: "Tick the box that says you may file for this company.", zh: "请勾选确认您有权为该公司办理申报。" });
  if ("error" in who) return who;
  const company = clean(o.company, 200), file = digits(clean(o.file, 20)), does = clean(o.does, 300), address = clean(o.address, 300);
  if (company.length < 3) return { error: "Write the company's name as it is on its certificate of incorporation.", zh: "请按公司注册证书填写公司名称。" };
  if (file && (file.length < 5 || file.length > 9)) return { error: "Check the Delaware file number, or leave it empty: we can find it by the company's name.", zh: "请检查特拉华州档案号，或先留空：我们可以按公司名称查到。" };
  if (does.length < 3) return { error: "Say in a few words what the company does. The state now asks every corporation.", zh: "请用几个字说明公司的业务。该州现在要求每家公司填写。" };
  if (address.length < 8) return { error: "Write the company's main address.", zh: "请填写公司的主要营业地址。" };
  const authorizedShares = count(o.authorizedShares), issued = count(o.issued), assets = count(o.assets), par = count(o.par), noPar = o.noPar === true;
  if (authorizedShares !== null && issued !== null && issued > authorizedShares) return { error: "Issued shares can't be more than authorized shares. Check both numbers.", zh: "已发行股数不能超过授权股数，请核对两个数字。" };
  const formed = clean(o.formed, 10), directors = lines(o.directors, 4000), signer = clean(o.signer, 400);
  const details: DelawareDetails = { ...who, authorized: true, company, file, does, address, authorizedShares, issued, assets, par: noPar ? null : par, noPar, formed: /^\d{4}-\d{2}-\d{2}$/.test(formed) ? formed : "", changed: clean(o.changed, 500), directors, signer };
  return secret(JSON.stringify(details)) ?? { details };
}
/** The tax by the buyer's own numbers, or null when one it needs is missing. */
export function delawareTax(d: DelawareDetails) {
  if (!d.authorizedShares) return null;
  return franchiseTax({ classes: [{ shares: d.authorizedShares, par: d.noPar ? null : (d.par ?? 0) }], issued: d.issued ?? 0, assets: d.assets ?? 0, formed: d.formed || null });
}
export function delawareChecks(d: DelawareDetails): Check[] {
  const out: Check[] = [];
  if (!d.noPar && !d.issued) out.push({ level: "stop", en: "How many shares are issued? The lower tax is counted from them. Count founders' and investors' shares, not options.", zh: "已发行多少股？较低的税额由此算出。请计入创始人和投资人的股份，不含期权。" });
  if (!d.noPar && d.assets === null) out.push({ level: "stop", en: "What were total assets at the end of the company's 2026 fiscal year? Delaware takes the figure on Form 1120, Schedule L.", zh: "公司 2026 财年末的总资产是多少？特拉华州以 1120 表附表 L 上的数字为准。" });
  if (!d.directors) out.push({ level: "stop", en: "Send the name and address of every director. The report has to list them all.", zh: "请提供每一位董事的姓名和地址，年报须全部列出。" });
  if (!d.signer) out.push({ level: "stop", en: "Tell us which officer or director signs, with their title and address.", zh: "请告诉我们由哪位高管或董事签署，以及其职务和地址。" });
  if (d.changed) out.push({ level: "check", en: "If the stock itself changed in 2026, Delaware counts each part of the year on its own. We'll ask for the shares and assets around that day.", zh: "如股本在 2026 年内有变更，特拉华州会按各时段分别计算。我们会向您确认变更前后的股数和资产。" });
  out.push({ level: "check", en: "We compare your authorized shares with the state's own record before anything is filled in.", zh: "填写之前，我们先将您的授权股数与该州的记录核对。" });
  // only once every number it's counted from is here: half of them would give the state's own bill back
  const t = d.noPar || (d.issued && d.assets !== null) ? delawareTax(d) : null;
  if (t) out.push({ level: "check", en: `By your numbers the tax is ${t.days === null ? "" : "about "}${dollars(t.tax)}, plus the state's ${dollars(DE_TAX.reportFee)} report fee. You pay both to Delaware when you sign.${t.tax >= DE_TAX.quarterly ? " At $5,000 or more, the state expects it in payments through the year: tell us what you've paid." : ""}`,
    zh: `按您提供的数字，税额${t.days === null ? "" : "约"}为 ${t.tax.toLocaleString("en-US")} 美元，另加该州 ${DE_TAX.reportFee} 美元年报费。签署时由您直接付给特拉华州。${t.tax >= DE_TAX.quarterly ? "税额达到 5,000 美元及以上时，该州要求年内分期预缴，请告诉我们已缴多少。" : ""}` });
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "stop" ? -1 : 1));
}

/** What a service asks for after paying, and what has to be settled first: one door for the checkout. */
export function serviceDetails(id: ServiceId, x: unknown, qty: number): { details: ServiceDetails } | Refused {
  return id === "delaware-annual-report" ? delawareDetails(x) : renewalDetails(x, qty, id);
}
export function serviceChecks(id: ServiceId, d: ServiceDetails): Check[] {
  return id === "delaware-annual-report" ? delawareChecks(d as DelawareDetails) : renewalChecks(d as RenewalDetails, id);
}
