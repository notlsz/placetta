/* What a guide page can sell its reader, and when a licence next falls due (2026-12-23).

   Until today a page about one official form offered "the plan for your exact address" and asked for a store address, and
   the page about FDA's food facility registration offered a food factory abroad "my plan for Los Angeles". Someone who
   searched for one filing was never told that Placetta does that filing, or what it costs. offerOf says what the page
   may offer: the published price for one filing (src/pricing.ts, the list the landing page and Stripe use), the visa
   page where that visa is sold, or nothing.

   No offer: an inspection or a course (never charged), insurance bought from an insurer, a rule with nothing to file, a
   filing the law reserves to a local professional, US immigration petitions (not sold: California's immigration
   consultant rules) and trademarks and patents (a partner attorney's price, on its own page). Nor for what isn't a new
   licence, permit, registration or account (NOT_ONE below), nor outside the US, where Placetta isn't live yet and some
   countries keep filing to a licensed profession (docs/growth/PLAYBOOK.md): those pages offer the plan, as before. */
import { COUNTIES } from "../src/forms/usplace.ts";
import { CITIES } from "../src/forms/world.ts";
import type { OfficialForm } from "../src/forms/registry.ts";
import { SIMPLE, licenseTierOf, tierUsd } from "../src/pricing.ts";
import visas from "../site/data/visas.json";

type Bi = { en: string; zh: string };
const B = (en: string, zh: string): Bi => ({ en, zh });

export const RENEWAL_USD = SIMPLE.renewalUsd;
export type Offer =
  | { kind: "file"; tier: "license" | "complex"; usd: number }
  | { kind: "visa"; path: string; usd: number; place: Bi };

type VisaPlace = { code: string; name: string[]; routes: { id: string; sell?: number; price?: number[] | null }[] };
const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const NOT_SOLD = /^uscis-|^uspto-|trademark|patent (application|registration)|application for patent/i;
/* Filings the price of "a new licence" doesn't describe, read one by one off the list of everything offered (2026-12-23):
   an $800 tax to pay had "Get it done for $149" under it, and so did a tax return, a food worker's own exam and one sheet
   of a liquor application. */
const NOT_ONE = new Set([
  "irs-5472", "irs-1120", "irs-1120f", "irs-7004", "irs-w7", "irs-2848", "irs-8821", "irs-8832", "irs-2553", "irs-8822b",   // returns, elections and who may act
  "ca-ftb-3522", "tx-franchise", "ca-llc-12", "nyc-crt",                                              // a tax or a yearly report, not a new licence
  "wa-food-worker", "il-food-handler", "chi-sanitation", "phl-food-safety", "oh-pic", "moco-cfsm", "ca-abc-rbs",             // a person's own exam
  "ca-abc-217", "ca-abc-258", "ca-abc-255", "ca-abc-140", "ca-abc-247", "ca-abc-211", "ca-abc-243", "ca-abc-256",            // sheets of one liquor application
  "cbp-301", "fda-prior-notice", "cbp-isf", "aphis-ppq505", "epa-noa-3540-1", "fsis-9540-1", "cpsc-cert",                    // a bond, or filed for each shipment
]);
const NOT_ONE_LIKE = /\b(tax return|training|questionnaire|power of attorney|signature sheet|each (imported |ocean )?shipment|annual tax|food (handler|worker)s?)\b/i;
const STATES = new Set("AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LOU ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split(" "));
/** A US filing: federal, a state's (seven share their code with a country, whose filings are in its own money), or a US city's or county's. */
export function inUs(f: OfficialForm): boolean {
  if (f.where === "US") return true;
  if (STATES.has(f.where)) return (f.currency ?? "USD") === "USD";
  const city = CITIES.find(c => c.code === f.where);
  return city ? city.country === "US" : f.where in COUNTIES || US_LOCAL.has(f.where);
}
// local agencies whose codes no list of cities or counties holds
const US_LOCAL = new Set(["LA", "NYC", "LAC", "LACU", "LVC", "CLK", "SNHD"]);

export function offerOf(f: OfficialForm): Offer | null {
  if (f.id.startsWith("visa-")) {
    const id = f.id.slice(5);
    for (const p of (visas as unknown as { places: VisaPlace[] }).places) {
      const r = p.routes.find(x => x.id === id);
      if (r) return r.sell && r.price?.length ? { kind: "visa", path: `/visas/${slug(p.name[0])}`, usd: Math.min(...r.price), place: B(p.name[0], p.name[1]) } : null;
    }
    return null;
  }
  if (!inUs(f) || NOT_ONE.has(f.id) || NOT_ONE_LIKE.test(f.title.en) || NOT_SOLD.test(f.id) || NOT_SOLD.test(f.title.en) || f.specialist || f.method === "insurer" || f.method === "none") return null;
  const tier = licenseTierOf(f.title.en);
  return tier === "license" || tier === "complex" ? { kind: "file", tier, usd: tierUsd(tier) } : null;
}

/* ------------------------------------------------------------------ renewals, by the day they fall due

   The day is read from the renewal rule the library already holds (OfficialForm.renews, from the agency's page). Each
   entry names the month and day; dueOf drops it, and says so in the build, when the rule on file no longer names that
   day, so a rule that changes takes its date off the page instead of leaving a wrong one there. */
type Due = { md: string; years?: "even" | "odd"; name?: Bi; place?: Bi; note?: Bi };
const AR = (en: string, zh: string) => B(`${en} annual report`, `${zh}公司年报`);
export const DUE: Record<string, Due> = {
  "fda-ffr": { md: "12-31", years: "even", name: B("FDA food facility registration", "FDA 食品设施注册") },
  "fda-device-reg": { md: "12-31", name: B("FDA medical device establishment registration", "FDA 医疗器械企业注册") },
  "sea-business-license": { md: "12-31" }, "dal-food-permit": { md: "12-31", name: B("Dallas food establishment permit", "达拉斯餐饮许可证") },
  "de-cra": { md: "12-31" }, "edi-food-license": { md: "12-31" }, "bos-food-permit": { md: "12-31", name: B("Boston food service permit", "波士顿餐饮服务许可") },
  "ut-bedding": { md: "12-31" }, "dc-pesticide-reg": { md: "12-31" },
  "mult-food-license": { md: "01-01" }, "az-tpt": { md: "01-01", name: B("Arizona transaction privilege tax license", "亚利桑那州交易特权税执照") },
  "tor-license": { md: "01-31" }, "oh-oda-food": { md: "01-31" },
  "atl-license": { md: "02-15" }, "sf-business-registration": { md: "02-28" },
  "oak-business-tax": { md: "03-01" }, "arl-bpol": { md: "03-01" }, "cmh-food-license": { md: "03-01" }, "epa-pesticide-est": { md: "03-01" },
  "de-corp-form": { md: "03-01", name: B("Delaware corporation annual report and franchise tax", "特拉华州公司年报与特许经营税") },
  "pal-registry": { md: "03-31" }, "ks-kda-food-establishment": { md: "03-31" }, "ks-kda-food-processing": { md: "03-31" }, "wa-wsda-warehouse": { md: "03-31" },
  "wi-datcp-plant": { md: "03-31" }, "ct-llc-form": { md: "03-31", name: AR("Connecticut LLC", "康涅狄格州 LLC") },
  "ga-sos": { md: "04-01", name: B("Georgia annual registration", "佐治亚州公司年度登记") },
  "ia-llc-form": { md: "04-01", years: "odd", name: B("Iowa LLC biennial report", "艾奥瓦州 LLC 两年期报告") },
  "mt-llc-form": { md: "04-15", name: AR("Montana", "蒙大拿州") }, "mi-mdard-food": { md: "04-30" }, "ct-bedding-importer": { md: "04-30" },
  "fl-sunbiz": { md: "05-01", name: AR("Florida", "佛罗里达州") }, "md-trader": { md: "05-01", name: B("Maryland trader's license", "马里兰州贸易商执照") },
  "tx-franchise": { md: "05-15", name: B("Texas franchise tax report", "德州特许经营税年报") },
  "de-llc-form": { md: "06-01", name: B("Delaware LLC annual tax", "特拉华州 LLC 年税") },
  "lac-health-permit": { md: "06-30", name: B("Los Angeles County public health permit", "洛杉矶县公共卫生许可证") }, "phmsa-5800": { md: "06-30", name: B("Hazardous materials registration (PHMSA)", "危险品运输登记（PHMSA）") },
  "ky-llc-form": { md: "06-30", name: AR("Kentucky", "肯塔基州") }, "wv-llc-form": { md: "06-30", name: AR("West Virginia", "西弗吉尼亚州") },
  "or-oda-retail": { md: "06-30" }, "or-oda-processing-warehouse": { md: "06-30" }, "wa-wsda-processor": { md: "06-30" }, "wi-datcp-warehouse": { md: "06-30" }, "ri-tax-permit": { md: "06-30" },
  "al-adai-food": { md: "06-30" }, "tn-tda-warehouse": { md: "06-30" }, "ga-gda-manufacturer": { md: "07-01" }, "ga-gda-retail": { md: "07-01" },
  "hc-business-tax": { md: "09-30" }, "orl-business-tax": { md: "09-30" }, "mia-cu": { md: "09-30" }, "mdc-btr": { md: "09-30" }, "ri-doh-food-wholesale": { md: "09-30" },
  "bos-cv": { md: "10-31", name: B("Boston common victualler license", "波士顿餐饮经营执照") }, "nd-llc-form": { md: "11-15", name: AR("North Dakota", "北达科他州") }, "il-idph-food": { md: "12-01" },
};
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** The rule on file names this day ("December 31", "last day of February", "Before November 16"). */
export function ruleNames(rule: string, md: string): boolean {
  const [m, d] = md.split("-").map(Number), month = MONTHS[m - 1];
  if (m === 2 && d === 28) return /last day of February/i.test(rule);
  const day = (mo: string, n: number) => new RegExp(`\\b${mo} ${n}\\b`).test(rule);
  return day(month, d) || new RegExp(`\\bbefore ${month} ${d + 1}\\b`, "i").test(rule);
}
/** The next day it falls due from `today`, as an ISO date; null when it has no dated rule. */
export function dueOf(f: OfficialForm, today: string): (Due & { iso: string }) | null {
  const d = DUE[f.id];
  if (!d || !f.renews) return null;
  if (!ruleNames(f.renews.en, d.md)) { console.warn(`renewals: ${f.id}'s rule no longer names ${d.md}: "${f.renews.en.slice(0, 80)}"`); return null; }
  let y = +today.slice(0, 4);
  const leap = (n: number) => n % 4 === 0 && (n % 100 !== 0 || n % 400 === 0);
  const at = (n: number) => `${n}-${d.md === "02-28" && leap(n) ? "02-29" : d.md}`;
  while (at(y) < today || (d.years === "even" && y % 2) || (d.years === "odd" && !(y % 2))) y++;
  return { ...d, iso: at(y) };
}
/** Days from today to an ISO date. */
export const daysTo = (iso: string, today: string) => Math.round((Date.parse(iso + "T12:00:00Z") - Date.parse(today + "T12:00:00Z")) / 864e5);
