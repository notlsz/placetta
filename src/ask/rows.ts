/* One permission, as the answer shows it (src/ask/index.ts), whichever of the lists it comes from: the plan engine's rows, the
   forms library, the major licenses, the governments' own lists, the visa routes, or the ones read for this (held.ts). A row is
   "sure" when an official page says it in words we hold; every other row only names the office that decides. */
import { B, same, type Bi } from "../bi";
import { money } from "../time";
import type { Application, Level } from "../model";
import { fromForm } from "../plan/preview";
import { MAX_PROOF_AGE, proofCurrent } from "../plan/ask";
import { FORMS } from "../forms/registry";
import { MAJOR } from "../licenses/major";
import type { LicensePage, PageShard } from "../licenses/pages";
import type { VisaOption } from "../visas";
import FEDERAL from "../../site/data/licenses/US.json";
import { HELD, type Held, type HeldKey } from "./held";

export type AskRow = {
  id: string; name: Bi; by: Bi; sure: boolean; level?: Level;
  fee?: Bi; takes?: Bi; renews?: Bi; note?: Bi;
  /** The page's own words, its address and the day it was last read. */
  says?: string; url?: string; read?: string;
  /** The library's form Odelia fills for it. */
  form?: string;
};

const NO_TIME = /doesn't publish|no standard time published|confirms the time|does not publish/i, FREE = B("Free", "免费");
const cut = (b: Bi): Bi => B(b.en.replace(/: We'll confirm[\s\S]*$/, "").trim(), b.zh.replace(/[：:]我们会向[\s\S]*$/, "").trim());
function feeOf(a: Application): Bi | undefined {
  if (a.abstain) return undefined;
  const fees = a.fees.filter(f => !f.expedite), sum = fees.reduce((s, f) => s + f.amount, 0), open = fees.some(f => f.tbd);
  if (sum > 0) { const m = money(sum, a.currency ?? "USD"); return open ? B(`From ${m}`, `${m} 起`) : same(m); }
  return open || !fees.length ? undefined : FREE;
}
/** A row of the plan engine's (src/plan/preview.ts). */
export function fromApp(a: Application): AskRow {
  const sure = !a.abstain, fee = feeOf(a), takes = sure && a.est.en && !NO_TIME.test(a.est.en) ? a.est : undefined;
  return { id: a.official ?? a.id, name: sure ? a.name : cut(a.name), by: a.agency, sure, level: a.level, ...(fee ? { fee } : {}), ...(takes ? { takes } : {}), ...(a.renews ? { renews: a.renews } : {}),
    ...(a.source.quote ? { says: a.source.quote } : {}), ...(a.source.url ? { url: a.source.url } : {}), ...(a.source.checked ? { read: a.source.checked } : {}), ...(sure && a.official ? { form: a.official } : {}) };
}
const form = new Map(FORMS.map(f => [f.id, f]));
/** Forms of the library, by their own ids. One it doesn't hold is left out. */
export const F = (today: string, ...ids: string[]): AskRow[] => ids.flatMap(id => { const f = form.get(id); return f ? [fromApp(fromForm(f, today))] : []; });
export const has = (id: string) => form.has(id);

const M_BY = new Map(MAJOR.map(m => [m.id, m]));
/** Major licenses (src/licenses/major.ts), by id. */
export const M = (today: string, ...ids: string[]): AskRow[] => ids.flatMap(id => { const m = M_BY.get(id); if (!m) return []; const seen = proofCurrent(m.proof, today); return [{ id: m.id, name: m.name, by: m.agency, sure: !!seen, level: m.state ? "state" as const : "federal" as const, url: m.url, ...(seen ? { says: m.proof.quote, read: seen } : {}), note: m.who }]; });

/** The federal government's own list (site/data/licenses/US.json): the ones a line can lead to, with their names in Chinese. */
const ZH: Record<string, string> = {
  "Air carrier certificate (Part 119)": "航空承运人证书（第 119 部）", "Drone registration": "无人机登记", "Remote pilot certificate for drones (Part 107)": "无人机远程驾驶员证书（第 107 部）", "Airspace authorization for drones": "无人机空域授权", "Part 107 waiver": "第 107 部豁免",
  "Amateur radio license": "业余无线电执照", "GMRS radio license": "GMRS 无线电执照", "Global Entry": "全球入境计划（Global Entry）", "CDC dog import form": "CDC 犬只入境表", "Form D, notice of an exempt securities offering": "D 表：豁免证券发行通知", "EDGAR filer access (Form ID)": "EDGAR 申报权限（ID 表）", "Investment adviser registration (Form ADV)": "投资顾问注册（ADV 表）",
  "Equipment authorization for radio-frequency devices": "射频设备授权", "SAM.gov entity registration and UEI": "SAM.gov 实体注册与 UEI", "Construction stormwater permit (NPDES)": "施工雨水排放许可（NPDES）", "Hazardous waste identification number (Form 8700-12)": "危险废物识别号（8700-12 表）", "CLIA certificate for a laboratory (CMS-116)": "CLIA 实验室证书（CMS-116）", "Defense trade registration, ITAR (Form DS-2032)": "国防贸易注册，ITAR（DS-2032 表）",
  "USDOT number (Form MCS-150)": "USDOT 编号（MCS-150 表）", "Operating authority, the MC number": "营运授权（MC 编号）", "Designation of process agents (Form BOC-3)": "法律文书代收人指定（BOC-3 表）", "Unified Carrier Registration (UCR)": "统一承运人登记（UCR）", "Heavy Highway Vehicle Use Tax return (Form 2290)": "重型公路车辆使用税（2290 表）",
  "Tax-exempt status, 501(c)(3), full application (Form 1023)": "501(c)(3) 免税资格申请（1023 表）", "Tax-exempt status, 501(c)(3), short application (Form 1023-EZ)": "501(c)(3) 免税资格简易申请（1023-EZ 表）", "Filming and still photography permit in a national park": "国家公园拍摄许可", "Commercial use authorization in a national park": "国家公园商业活动许可", "Certificate of documentation for a vessel": "船舶登记证书",
  "Trademark maintenance and renewal (Sections 8, 9 and 15)": "商标维持与续展（第 8、9、15 条）", "Permanent labor certification, PERM (Form ETA-9089)": "永久劳工认证 PERM（ETA-9089 表）", "Aircraft registration (AC Form 8050-1)": "航空器登记（AC 8050-1 表）", "National Provider Identifier (NPI)": "国家医疗服务提供者标识（NPI）", "Certificate of Label Approval for alcohol, COLA (TTB 5100.31)": "酒类标签批准证书 COLA（TTB 5100.31）",
};
const FED = FEDERAL as unknown as PageShard, FED_BY = new Map(FED.rows.map(r => [r[0], r]));
export const L = (...names: string[]): AskRow[] => names.flatMap(n => { const r = FED_BY.get(n); return r ? [{ id: `us:${n.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}`, name: B(n, ZH[n] ?? n), by: same(FED.agencies[r[2]] ?? ""), sure: true, level: "federal" as const, url: r[3], read: FED.read, ...(r[4] ? { says: r[4] } : {}), ...(r[11] ? { takes: same(r[11]) } : {}) }] : []; });

const days = (from: string, to: string) => Math.floor((Date.parse(to + "T12:00:00Z") - Date.parse(from + "T12:00:00Z")) / 86_400_000);
/** The ones read for this (held.ts). Not read again for 90 days, a row stops saying what it said and only names its office. */
export const N = (today: string, ...keys: HeldKey[]): AskRow[] => keys.map(k => { const h: Held = HELD[k], ok = days(h.read, today) <= MAX_PROOF_AGE; return { id: h.id, name: h.name, by: h.by, sure: ok, url: h.url, ...(ok ? { says: h.says, read: h.read, ...(h.fee ? { fee: h.fee } : {}), ...(h.takes ? { takes: h.takes } : {}), ...(h.note ? { note: h.note } : {}) } : {}) }; });

/** A license off a government's own list (src/licenses/pages.ts). */
export const fromPage = (p: LicensePage): AskRow => ({ id: p.id, name: B(p.en ?? p.name, p.en && /[㐀-鿿]/.test(p.name) ? p.name : p.en ?? p.name), by: same([p.agency, p.place && !p.agency.includes(p.place) ? p.place : ""].filter(Boolean).join(", ")), sure: true, url: p.url, read: p.read, ...(p.says ? { says: p.says } : {}), ...(p.fee && p.fee.length < 40 && /\d/.test(p.fee) ? { fee: same(p.fee.replace(/\.$/, "")) } : {}), ...(p.takes ? { takes: same(p.takes) } : {}) });
/** A visa route (src/visas). */
export const fromVisa = (v: VisaOption): AskRow => ({ id: `visa:${v.route.id}`, name: v.route.name, by: v.route.agency, sure: true, url: v.route.url, says: v.route.proof.quote, read: v.seen, note: v.route.who, ...(v.fee ? { fee: v.fee.amount ? same(money(v.fee.amount, v.fee.currency)) : FREE } : {}), ...(v.takes ? { takes: v.takes.text } : {}) });
/** Nothing is held: the office that decides, and nothing else. */
export const who = (id: string, name: Bi, by: Bi, url?: string, note?: Bi): AskRow => ({ id: `ask:${id}`, name, by, sure: false, ...(url ? { url } : {}), ...(note ? { note } : {}) });
