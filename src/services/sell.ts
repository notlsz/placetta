/* One-click services with a fixed price and a date behind them (the founder, 2026-12-23: "first goal is $20-100").
   What is sold, at what price, until when, and what the buyer gives after paying. The page (scripts/seo/fda.mjs), its
   script (site/fda-renewal.js) and the checkout (supabase/functions/service) all read this, so a price or a deadline is
   written once.

   The first one: the FDA's food facility registration renewal. Every registered food facility renews between October 1
   and December 31 of each even-numbered year; one not renewed by 11:59 PM on December 31 "is considered expired" (FDA,
   Food Facility Registration User Guide: Biennial Registration Renewal, read 2026-12-23). The FDA charges nothing for
   it, and the page says so. $99 is the price Placetta already publishes for a renewal (src/pricing.ts, SIMPLE.renewalUsd). */
import { SIMPLE } from "../pricing.ts";

export type Bi = { en: string; zh: string };
export type ServiceId = "fda-food-renewal";
export type Service = {
  id: ServiceId; usd: number; unit: Bi; name: Bi; agency: string;
  /** Most units one order may hold. */
  max: number;
  /** The agency's own deadline, and the last moment an order is taken so it can be submitted before it. */
  deadline: string; ordersUntil: string;
  page: string;
};

export const SERVICES: Record<ServiceId, Service> = {
  "fda-food-renewal": {
    id: "fda-food-renewal", usd: SIMPLE.renewalUsd, max: 20,
    unit: { en: "facility", zh: "处设施" },
    name: { en: "FDA food facility registration renewal, 2026", zh: "FDA 食品设施注册 2026 年续期" }, agency: "U.S. Food and Drug Administration",
    // 11:59 PM Eastern on December 31, 2026, where the FDA's system is; orders stop at noon that day
    deadline: "2027-01-01T04:59:00Z", ordersUntil: "2026-12-31T17:00:00Z",
    page: "/fda-renewal",
  },
};
export const serviceOf = (id: unknown): Service | null => (typeof id === "string" && Object.hasOwn(SERVICES, id) ? SERVICES[id as ServiceId] : null);
export const openNow = (s: Service, now = new Date()): boolean => now.getTime() < Date.parse(s.ordersUntil);

/** One facility, as the buyer gives it after paying. No password and no PIN is ever asked for here: how Placetta gets into
 *  the FDA's system is settled with the buyer, never typed into a web page. */
export type Facility = { name: string; address: string; number: string; duns: string; foreign: boolean; agent: string; changed: string };
export type RenewalDetails = { contact: string; email: string; phone: string; authorized: true; facilities: Facility[] };

const clean = (x: unknown, n: number) => (typeof x === "string" ? x.normalize("NFKC").replace(/\s+/g, " ").trim().slice(0, n) : "");
const digits = (x: string) => x.replace(/\D/g, "");

/** The details checked and cut to size, or why not, in both languages. */
export function renewalDetails(x: unknown, qty: number): { details: RenewalDetails } | { error: string; zh: string } {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  const contact = clean(o.contact, 120), email = clean(o.email, 200), phone = clean(o.phone, 40);
  if (contact.split(" ").join("").length < 2) return { error: "Tell us who to talk to about this renewal.", zh: "请填写本次续期的联系人姓名。" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { error: "Check the email address.", zh: "请检查邮箱地址。" };
  if (o.authorized !== true) return { error: "Tick the box that says you may renew this registration.", zh: "请勾选确认您有权办理本次续期。" };
  const list = Array.isArray(o.facilities) ? o.facilities.slice(0, 50) : [];
  if (!list.length || list.length > qty) return { error: `This order covers ${qty} ${qty === 1 ? "facility" : "facilities"}.`, zh: `本订单包含 ${qty} 处设施。` };
  const facilities: Facility[] = [];
  for (const [i, f0] of list.entries()) {
    const f = (f0 && typeof f0 === "object" ? f0 : {}) as Record<string, unknown>, at = list.length > 1 ? ` (${i + 1})` : "";
    const name = clean(f.name, 160), address = clean(f.address, 240), number = digits(clean(f.number, 40)), duns = digits(clean(f.duns, 40));
    if (name.length < 2) return { error: `Write the facility's name as it is registered${at}.`, zh: `请按注册信息填写设施名称${at}。` };
    if (address.length < 8) return { error: `Write the facility's street address${at}.`, zh: `请填写设施的街道地址${at}。` };
    // the FDA's registration number is 11 digits; a DUNS number is 9. Either may be left for later, never half right
    if (number && number.length !== 11) return { error: `An FDA registration number has 11 digits${at}. Leave it empty if you don't have it at hand.`, zh: `FDA 注册号为 11 位数字${at}。手边没有可先留空。` };
    if (duns && duns.length !== 9) return { error: `A DUNS number has 9 digits${at}. Leave it empty if you don't have one.`, zh: `邓白氏编码（DUNS）为 9 位数字${at}。没有可先留空。` };
    facilities.push({ name, address, number, duns, foreign: f.foreign === true, agent: clean(f.agent, 200), changed: clean(f.changed, 500) });
  }
  // an account password or a PIN written into any line is refused: it would sit in an email and a database
  const all = JSON.stringify([contact, phone, facilities]);
  if (/\b(password|passcode|pin)\b\s*(is|:|=|#)?\s*\S{4,}/i.test(all) || /密码\s*[:：是]?\s*\S{4,}/.test(all)) return { error: "Leave passwords and PINs out. We settle access with you directly.", zh: "请勿填写密码或 PIN 码，访问方式我们会与您单独确认。" };
  return { details: { contact, email, phone, authorized: true, facilities } };
}

/** What still has to be settled before a renewal can be submitted, most urgent first, for the buyer and the team. */
export function renewalChecks(d: RenewalDetails): { level: "stop" | "check"; en: string; zh: string }[] {
  const out: { level: "stop" | "check"; en: string; zh: string }[] = [];
  d.facilities.forEach((f) => {
    const w = d.facilities.length > 1 ? `${f.name}: ` : "", z = d.facilities.length > 1 ? `${f.name}：` : "";
    if (!f.duns) out.push({ level: "stop", en: `${w}The FDA takes a DUNS number as the facility's identifier, and the renewal can't go in without an accepted one. Ask Dun & Bradstreet for it today: getting one can take time.`, zh: `${z}FDA 以邓白氏编码（DUNS）作为设施标识，没有被接受的标识无法提交续期。请今天就向邓白氏申请：办理需要时间。` });
    else out.push({ level: "check", en: `${w}The name and address on DUNS ${f.duns} have to match the registration. We check it first.`, zh: `${z}邓白氏编码 ${f.duns} 上的名称和地址须与注册信息一致，我们会先核对。` });
    if (!f.number) out.push({ level: "stop", en: `${w}Find the 11-digit registration number. It's on the FDA's confirmation from when the facility registered or last renewed.`, zh: `${z}请找到 11 位注册号，它在设施注册或上次续期时 FDA 的确认信息中。` });
    if (f.foreign && !f.agent) out.push({ level: "stop", en: `${w}A facility outside the United States needs a U.S. agent on its registration. Tell us who yours is.`, zh: `${z}美国境外的设施须在注册中列明美国代理人（U.S. agent），请告诉我们是谁。` });
  });
  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "stop" ? -1 : 1));
}
