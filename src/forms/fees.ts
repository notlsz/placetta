/* What a filing costs where the library had no amount, read on the agency's own page: the sentence or the line it stands in,
   the page, and the day it was read. Laid over the library at the end of src/forms/registry.ts, as proof.ts and plain.ts
   are, and read again every night with the other proofs (scripts/eval/proof-dump.ts, the `fee:` rows).

   Written for the free plans (docs/LESSONS.md, 2026-12-25): half of their lines said "Varies", in the two cities asked for
   most as often as anywhere. A schedule changes every July, so each note says which one it is from. */
import { B, type Bi } from "../bi";

type Read = { fee?: number; span?: [number, number?]; note: Bi; read: string; quote: string; checked: string };
const DAY = "2026-12-25";
const LAC = "https://admin.publichealth.lacounty.gov/eh/docs/permit/public-health-financial-management-fee-schedule.pdf", SCC = "https://files.santaclaracounty.gov/exjcpb1761/2026-08/feeschedule-fy27.pdf", OC = "https://www.ochealthinfo.com/sites/healthcare/files/2026-06/HCA_EH_Fees_Food_and_Pool.pdf", BR = "https://www.ird.gov.hk/chi/pdf/brfee_table.pdf";

/** fee: one amount for everyone. span: the least and the most a new store pays, or the least alone ("From $289"). Every
 *  number of either stands in the note, or is the sum of two that do (npm run test:registry). */
export const FEES: Record<string, Read> = {
  "lac-health-permit": { span: [289], read: LAC, quote: "RESTAURANT (0-30) SEATS HIGH RISK", checked: DAY,
    note: B("On the county's posted schedule (March 2024): a restaurant up to 30 seats $719 to $1,206 a year by risk, up to 60 seats $762 to $1,309, up to 150 seats $838 to $1,375; a food market $289 to $1,341.", "按县政府公布的收费表（2024 年 3 月）：30 座以内的餐厅按风险等级每年 719 至 1,206 美元，60 座以内 762 至 1,309 美元，150 座以内 838 至 1,375 美元；食品店 289 至 1,341 美元。") },
  "lac-plan-check": { span: [1044], read: LAC, quote: "PC - RESTAURANT (501-1,999 SF)", checked: DAY,
    note: B("On the county's posted schedule (March 2024), by floor area: $1,044 up to 500 sq ft, $1,530 up to 1,999, $1,865 up to 3,999, $2,276 up to 9,999. A remodel of 300 sq ft or less is $315.", "按县政府公布的收费表（2024 年 3 月），依面积：500 平方英尺以内 1,044 美元，1,999 以内 1,530 美元，3,999 以内 1,865 美元，9,999 以内 2,276 美元。300 平方英尺以内的改造为 315 美元。") },
  "scc-health-permit": { span: [684, 2924], read: SCC, quote: "FOOD PREP / FOOD SERVICE OPERATION 0-5 EMPLOYEES RISK CAT 2", checked: DAY,
    note: B("By staff and risk, since September 15, 2026: $684 to $2,349 a year with up to 5 people, $873 to $2,552 with 6 to 25, $936 to $2,924 with more. A store where no food is made pays $757 to $1,137.", "2026 年 9 月 15 日起，按员工人数和风险等级：5 人以内每年 684 至 2,349 美元，6 至 25 人 873 至 2,552 美元，更多则 936 至 2,924 美元。不制作食品的店铺为 757 至 1,137 美元。") },
  "scc-plan-check": { span: [2030, 4496], read: SCC, quote: "NEW/MAJ REMODEL-FOOD PREP: PC RC 1 UP TO 1000 SF", checked: DAY,
    note: B("By size and risk, since September 15, 2026: $2,466 to $4,496 for a new kitchen, $2,030 to $2,900 for a store that makes no food. A minor remodel is $1,450.", "2026 年 9 月 15 日起，按面积和风险等级：新建厨房 2,466 至 4,496 美元，不制作食品的店铺 2,030 至 2,900 美元。小型改造为 1,450 美元。") },
  "oc-health-permit": { span: [278, 2805], read: OC, quote: "Restaurant (Minimal Preparation) with seats (e.g. bars)", checked: DAY,
    note: B("July 2026 to June 2027, by seats: $792 to $1,305 a year with limited cooking, $1,238 to $2,043 with a full kitchen, $482 to $633 for a bar or the like. A food market pays $278 to $2,805 by size.", "2026 年 7 月至 2027 年 6 月，按座位数：简单加工每年 792 至 1,305 美元，完整厨房 1,238 至 2,043 美元，酒吧类 482 至 633 美元。食品店按面积 278 至 2,805 美元。") },
  "oc-plan-check": { span: [863, 2768], read: OC, quote: "PLAN CHECK & CONSTRUCTION", checked: DAY,
    note: B("July 2026 to June 2027, by floor area: $1,599 to $2,686 for a new restaurant, $1,586 to $2,768 for a bakery, $863 to $1,633 for a store of packaged food. A remodel is $640 to $1,879.", "2026 年 7 月至 2027 年 6 月，按面积：新建餐厅 1,599 至 2,686 美元，烘焙店 1,586 至 2,768 美元，预包装食品店 863 至 1,633 美元。改造为 640 至 1,879 美元。") },
  "sj-business-tax": { span: [220.35], read: "https://sanjoseca.gov/your-government/departments-offices/finance/business-tax-registration/business-tax-rates", quote: "a $4 state-imposed fee (SB-1186) is annually applied to all non-exempt business tax accounts", checked: DAY,
    note: B("$216.35 a year covers the first two people, then $36.09 for each one up to 35, plus a $4 state fee (the city's rates from July 1, 2024, adjusted for inflation).", "头两名员工每年共 216.35 美元，此后至第 35 名每人 36.09 美元，另加 4 美元州费（2024 年 7 月 1 日起的费率，按通胀调整）。") },
  "nv-sbl": { span: [200, 500], read: "https://www.leg.state.nv.us/NRS/NRS-076.html", quote: "Be accompanied by a fee in the amount of $200, except that if the applicant is a corporation", checked: DAY,
    note: B("$200 a year, or $500 for a corporation.", "每年 200 美元；股份公司（corporation）为 500 美元。") },
  "phmsa-5800": { span: [275, 2600], read: "https://www.phmsa.dot.gov/registration/registration-overview", quote: "the fees listed in the table include a $25 processing fee", checked: DAY,
    // the page's table as read on 2026-12-26 (WebFetch's copy of 2026-12-25 15:09 UTC; the site answers curl 403): one
    // year, 2026-2027, $275 and $2,600 with the $25 in them. The sentence quoted before ("(plus a $25 processing fee
    // for each registration form), and $2,575") is not on the page
    note: B("$275 a year for a small business or a nonprofit, $2,600 for any other; both include the $25 processing fee.", "小企业或非营利机构每年 275 美元，其他企业 2,600 美元，均已含 25 美元处理费。") },
  "gb-confirmation": { fee: 50, read: "https://www.gov.uk/government/news/companies-house-fees-are-changing-from-1-february-2026", quote: "confirmation statement digital filing fee will change to £50", checked: DAY,
    note: B("£50 online, since February 1, 2026.", "在线提交 50 英镑（2026 年 2 月 1 日起）。") },
  "mx-rfc": { fee: 0, read: "https://wwwmat.sat.gob.mx/tramites/33804/inscribe-tu-empresa-en-el-rfc", quote: "Trámite gratuito.", checked: DAY,
    note: B("The SAT charges nothing for it.", "墨西哥税务局（SAT）不收费。") },
  "hk-cr-incorporate": { fee: 1545, read: "https://cr.gov.hk/en/services/fees.htm", quote: "an application for the refund of HK$1,280 may be made", checked: DAY,
    note: B("HK$1,545 online or HK$1,720 on paper; HK$1,280 of the online fee can be claimed back if the application fails. The business registration fee is on top.", "在线 1,545 港元，纸质 1,720 港元；在线申请不成功可申请退还 1,280 港元。商业登记费另计。") },
  "hk-ird-br": { fee: 2350, read: BR, quote: "一年證 1-year certificate", checked: DAY,
    note: B("HK$2,350 for one year or HK$6,170 for three, levy included, for a certificate that starts from April 1, 2026 to March 31, 2027.", "一年证 2,350 港元，三年证 6,170 港元，均含征费；适用于 2026 年 4 月 1 日至 2027 年 3 月 31 日开始生效的登记证。") },
  "hk-ird-br-renewal": { span: [2350, 2350], read: BR, quote: "三年證 3-year certificate", checked: DAY,
    note: B("HK$2,350 for one year or HK$6,170 for three, levy included, at the rates that run to March 31, 2027.", "一年证 2,350 港元，三年证 6,170 港元，均含征费；为 2027 年 3 月 31 日前的费率。") },
};

/** The same two ends for forms whose own note already gave them. */
export const SPAN: Record<string, [number, number?]> = {
  "irv-license": [78.37, 156.88], "mia-cu": [50], "az-tpt": [12], "tx-dshs-mfv": [309, 1376], "chi-license": [660], "bos-food-permit": [100], "bos-cv": [100],
  "aus-food-permit": [309, 927], "phl-food-license": [299, 415], "ftw-food-permit": [258, 773], "mc-food-permit": [373, 411], "pla-food-permit": [240, 750],
  "edi-food-license": [175, 900], "jc-food-license": [350, 1000], "den-food-license": [150], "fulton-plan-review": [450, 750], "fulton-food-permit": [450, 750],
  "ftw-plan-review": [175, 525], "mc-plan-review": [728, 919], "sacc-plan-review": [567, 4597], "mult-plan-review": [1185, 1265], "mult-food-license": [890, 1545],
  "dc-bedding": [34, 476], "ga-gda-retail": [100, 300], "nyc-mfv-permit": [75, 200], "chi-mobile-food": [700, 1000], "or-oda-retail": [159, 824], "mi-mdard-food": [186, 471],
  "ffx-food-permit": [80], "fl-dbpr": [292, 407], "de-gewerbe-muc": [50, 60], "ie-fsc": [125, 12500], "fi-ytj": [300, 400], "mel-food-registration": [1133, 2029.1],
  "akl-food-registration": [297, 396], "ch-zrh-patent": [341, 451], "at-grz-betriebsanlage": [14.3], "se-got-livsmedel": [1786], "mx-gdl-licencia": [675, 675], "ca-on-extra-provincial": [330, 330],
  ...Object.fromEntries(Object.entries(FEES).flatMap(([id, x]) => (x.span ? [[id, x.span]] : []))),
};

/** Laid over the library: the amount and the note, where it had no amount of its own. Returns what it couldn't place. */
export function applyFees(forms: { id: string; fee: number | null; feeNote?: Bi }[]): string[] {
  return Object.entries(FEES).flatMap(([id, x]) => { const f = forms.find((g) => g.id === id); if (!f || f.fee !== null) return [id]; if (x.fee !== undefined) f.fee = x.fee; f.feeNote = x.note; return []; });
}

export const VARIES = B("Varies", "视情况而定"), ITS_PAGE = B("See its page", "见官网"), NO_FILING = B("Nothing to file", "无需申报"), NONE_LISTED = B("None listed", "官网未列费用");
const SAYS: [RegExp, Bi][] = [
  [/(?:lists?|names?|states?) no (?:registration )?fee|doesn't state a fee/i, NONE_LISTED],
  [/surety/i, B("Surety's price", "担保公司定价")],
  [/exam provider/i, B("Exam price", "考试机构定价")],
  [/\bcourses?\b.*(?:provider|sets its own|$)/i, B("Course price", "课程机构定价")],
  [/gross (?:receipts|sales|annual sales)|annual food sales/i, B("By sales", "按营业额")],
  [/square (?:foot|met)|by size|the size|seats|floor area|facility type and size/i, B("By size", "按规模")],
  [/project value|for the work|scope of work|construction cost|for the project|building fees|building permit fees|plan review fees/i, B("By the work", "按工程")],
  [/risk|by type|permit type|business (?:type|class|category)|by (?:a )?business classification|class and size/i, B("By type", "按类型")],
];
/** A permit for building work, by its name: priced by the work everywhere, whatever the city's table. */
const WORK = /building permit|construction permit|permit for (?:the |a )?(?:tenant|build-?out|interior)|building final|fire protection system/i;
/** Cover an insurer sells, by its name, where the library says it's applied for some other way. Never a registration with
 *  a state's own insurance fund. */
const COVER = /^employees' compensation insurance|^workers' compensation insurance|^employers' liability insurance/i;

export type FeeSays = { span: [number, number?] } | { word: Bi };
/** What stands where the amount would, for a filing whose agency sets no one amount (fee: null). Five things used to be one
 *  word there, "Varies": a range the note gives, a price somebody else sets, what the fee goes by, a page that names none,
 *  and a fee nobody here has read. "Varies" is left for a note that says how in a way these don't. */
export function feeSays(f: { id: string; title: Bi; method: string; feeNote?: Bi }): FeeSays {
  const note = f.feeNote?.en ?? "", title = f.title.en;
  if (SPAN[f.id]) return { span: SPAN[f.id] };
  if (f.method === "none") return { word: /training/i.test(title) ? B("Course price", "课程机构定价") : NO_FILING };
  if (f.method === "insurer" || COVER.test(title)) return { word: B("Insurer's price", "保险公司定价") };
  for (const [rx, word] of SAYS) if (rx.test(note)) return { word };
  if (WORK.test(title)) return { word: B("By the work", "按工程") };
  return { word: note ? VARIES : ITS_PAGE };
}

/** The same as a sentence, for a form with no amount and no note. The app said of every one of them "the agency doesn't
 *  publish a fixed fee", which Los Angeles County does, on a schedule by seats and risk. */
export function whyNoFee(f: { id: string; title: Bi; method: string; feeNote?: Bi }): Bi {
  if (f.feeNote) return f.feeNote;
  if (f.method === "none") return B("Nothing is filed, so there is no filing fee.", "无需申报，没有申请费。");
  if (f.method === "insurer" || COVER.test(f.title.en)) return B("The insurer sets the price.", "由保险公司定价。");
  if (WORK.test(f.title.en)) return B("The fee goes by the work, on the agency's own schedule.", "费用按工程计算，以机构的收费表为准。");
  return B("Placetta has no confirmed amount for it yet; check the agency's own page.", "快哉尚未核实这项费用，请以机构官网为准。");
}
