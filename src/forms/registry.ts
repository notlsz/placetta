import TIMES from "./times.json";
import { B, type Bi } from "../bi";
import type { Level } from "../model";
import { WORLD_FORMS, businessNamesOut, drop, unaccent, worldPlaces } from "./world";
import { LOCAL_US } from "./local-us";
import { BEACHHEAD } from "./beachhead";
import { TOP_CITIES } from "./topcities";
import { PROOF } from "./proof";
import { countyFor, losAngelesSaid, usPlace } from "./usplace";
import { MORE_US } from "./more-us";
import { MARKETS_US } from "./markets-us";
import { LINES } from "./lines";
import { PLAIN } from "./plain";
import { MAPS } from "./maps";
import { FURNITURE, FURNITURE_FORMS } from "./furniture";
import { PRODUCT_FORMS } from "./states/products";
import { applyFixes } from "./audit";
import { US_GAPS } from "./us-gaps";
import { INTL_FORMS } from "./intl";
import { FINISH_FIXES, FINISH_FORMS } from "./finish";
import { FACTORY_STORE, FACTORY_WORDS, PLANT_WORDS, SECTOR_FORMS, autoShop } from "./sectors";
import { TRADE_FORMS, type TradeKey } from "./trades";
import { WEST_FORMS } from "./states/west";
import { EXPANSION_FIXES, EXPANSION_FORMS } from "./expansion";
import { HKMO_FORMS } from "./hkmo";
import { MACAU_FORMS } from "./macau";
import { simp } from "../zhFold";
import { VERIFY_BLOCKED, VERIFY_FIXES, VERIFY_FORMS, VERIFY_REFERENCE } from "./verify";
import { NATIONS_FIXES, NATIONS_FORMS } from "./nations";
import { MIDWEST_FORMS } from "./states/midwest";
import { applyEntities, buildState, sElection } from "./entities";
import { applyKinds } from "./entityKinds";
import { ENTITY_STATES } from "./entity-data";
import { MIDATLANTIC_FORMS } from "./states/midatlantic";
import { VISA_FORMS } from "./visa";
import { VISA_PORTAL_FORMS } from "./visaPortals";
import { PLAINS_FORMS } from "./states/plains";
import { NEWENGLAND_FORMS, applyNewEngland } from "./states/newengland";
import { SOUTH_FORMS } from "./states/south";
import { SHEET_PAPERS } from "./sheetPapers";
import { STANDING } from "./foreignStanding";
import { servedOut } from "./served";

/* The official forms library: the real government forms, by number, with the agency, how it's filed, the official
   links and fee, and (for the forms Placetta fills) the fields line by line as printed. Sources are the agencies' own
   sites. "form": we read the actual form (the PDF is bundled and filled). "page": the official page is confirmed; the
   filing team re-checks the current requirements before submitting, as it does for every filing. */

export type Segment = "restaurant" | "retail" | "seller" | "warehouse";
/** Where a form applies: "US", a state ("NY"), a US city ("NYC"), a country ("GB") or a city abroad ("GB-LON"). */
export type Where = string;
export type Method = "online" | "pdf_mail" | "pdf_fax" | "portal" | "in_person" | "insurer" | "none";
export type FormField = { id: string; line: string; label: Bi; hint?: Bi; options?: string[] };
/** A licensed trade the line names (a pharmacy, a gun shop, a daycare): its licence (src/forms/trades.ts). */
export type TradeNeeds = { [K in TradeKey]?: boolean };
export type Needs = { food?: boolean; employees?: boolean; imports?: boolean; alcohol?: boolean; hazmat?: boolean; signage?: boolean; buildout?: boolean; newEntity?: boolean; foreignEntity?: boolean; foreignOwned?: boolean; outOfState?: boolean; manhattan?: boolean; cosmetics?: boolean; children?: boolean; forwarder?: boolean; reference?: boolean;
  wood?: boolean; upholstered?: boolean; clothingStorage?: boolean;
  bedding?: boolean; cleaning?: boolean; antimicrobial?: boolean; meat?: boolean; canned?: boolean;   // what it makes, imports or sells (src/forms/states/products.ts)
  salon?: boolean; autoRepair?: boolean; devices?: boolean; manufactures?: boolean; office?: boolean;   // the landing page's sectors (src/forms/sectors.ts)
  makesAlcohol?: boolean; brews?: boolean; makesWine?: boolean; distills?: boolean;   // makes alcohol for sale (a brewery, a winery, a cidery, a distillery, a 酿酒厂: alcoholMaker, src/forms/sectors.ts): TTB's producer approval for what it makes (src/forms/us-gaps.ts), which also registers it as a dealer, and the state's licence for a maker in place of a bar's or a store's (MAKERS_LEFT_OUT)
  tobacco?: boolean; vapes?: boolean;   // sells cigarettes, cigars or other tobacco (a smoke shop, a cigar lounge, a hookah lounge), or e-cigarettes and vapor products (a vape shop): the state's tobacco or vapor retailer licence (src/forms/sectors.ts)
  moneyServices?: boolean;   // sends money, changes currency or cashes cheques: FinCEN's registration, a state money transmitter licence, Hong Kong's MSO licence (src/forms/sectors.ts)
  terrace?: boolean;
  shows?: boolean;   // regular live entertainment, by its own words (live music, a band, a DJ, karaoke, comedy, a jazz bar): Los Angeles's Police Commission permit for café entertainment and shows, San Francisco's Limited Live Performance permit (liveShows, src/plan/preview.ts)
  assembly?: boolean;   // enough seats, by its own words or records, for the city's place of assembly permit (src/plan/seats.ts ASSEMBLY_AT)
  mobile?: boolean;   // a food truck or cart: no premises of its own, so the steps issued for a building, its use or its lease leave its plan (FIXED_PREMISES)
  services?: boolean;   // sells a professional service and no goods (a law firm, an accountant, a consultant): California's seller's permit, which CDTFA issues to those who sell or lease tangible personal property, leaves its plan
  untaxed?: boolean; untaxedNY?: boolean;   // and that service is one Texas and New York don't tax (a law firm, a consultant, a realtor, a tutor), or New York alone (an accounting office: Texas taxes the bookkeeping and payroll work such offices often do): their sales tax permit leaves its plan (untaxedNeeds, src/plan/preview.ts)
  untaxedCT?: boolean; untaxedIA?: boolean;   // or one Connecticut doesn't tax (not consulting, tax returns, accounting or investment advice), or Iowa (not investment counseling): ct-drs-sales or ia-sales leaves its plan
  soloUntaxed?: boolean;   // and, selling only such a service, hires no one: where one tax registration opens both the sales tax and the withholding account, it then opens neither that the business needs, and it leaves its plan (SOLO_LEFT_OUT)
  home?: boolean;   // run from the owner's own home in the US (a home bakery, cottage food, a freelancer working from home): a commercial building's occupancy, use and lease steps leave its plan (HOME_LEFT_OUT)
  bakes?: boolean;   // bakes bread or other bakery products for sale (Hong Kong licenses a bakery on its own: src/forms/expansion.ts)
  corp?: boolean;
  nonprofit?: boolean; partnership?: boolean; llp?: boolean; professional?: boolean; benefit?: boolean } & TradeNeeds;   // the kind of company (src/forms/entityKinds.ts): a nonprofit corporation, a limited partnership, an LLP, a professional LLC or corporation, a benefit corporation   // foreignOwned: a US company (formed in a US state) that a person or company outside the US owns 25% or more of (Form 5472; foreignEntity is a company formed abroad)   // corp: the company is (or will be) a corporation, not an LLC (src/forms/entities.ts)   // terrace: tables and chairs outside on the street (a pavement licence, a terrasse, a Sondernutzung)   // furniture: wood goods, upholstered furniture, clothing storage units (src/forms/furniture.ts)   // reference: listed in the library and answers, never added to a plan

export type SignSpot = { page: number; x: number; y: number; w: number; h: number; date?: { x: number; y: number; size: number } };

export type OfficialForm = {
  id: string;
  form: string;               // the number as the agency prints it
  title: Bi;
  agency: Bi;
  level: Level;
  where: Where;
  segments: Segment[];
  needs?: Needs;              // only when the business does this
  unless?: (keyof Needs)[];   // not when the business does any of these (an importer's license covers California's retail one)
  anyOf?: (keyof Needs)[];    // and at least one of these (a state's bedding law covers mattresses and upholstered furniture alike)
  needsBy?: Partial<Record<Segment, Needs>>;   // and, for a business of that segment, these too: a state's food manufacturer license goes to a warehouse only when it makes food there (a seller's own brand still takes it)
  method: Method;
  how: Bi;                    // how it's filed, in one line
  url: string;                // where it's filed: the portal, or the official PDF
  pdf?: string;               // the official PDF
  info: string;               // the agency's page about it
  fee: number | null;         // government fee in the local currency (USD unless currency says otherwise); null when it varies
  currency?: string;
  feeNote?: Bi;
  takes?: Bi;
  takesDays?: number | null;   // the days a file-by date counts back, when the time came from research (null: none)
  takesSource?: string;       // the agency page that states that time, and when we read it
  renews?: Bi;
  /** The sentence on the agency's own page that states the renewal rule, the page it was read on and the day
      (re-read nightly with the other proofs: scripts/eval/proof-dump.ts, `renews:` rows). */
  renewsProof?: { quote: string; read: string; checked: string };
  fields: FormField[];        // as printed on the form or asked by the portal
  attach?: Bi[];
  foreign?: Bi;               // what's different for a China-based owner
  fill?: "ss4" | "cbp5106";   // Placetta fills the official PDF itself
  esign?: boolean;            // the agency accepts a drawn signature on this form (from its own page)
  sign?: SignSpot;            // where a signature and its date go on the official PDF (PDF points, page from 0)
  checked: "form" | "page" | "known";
  lines?: { status: "mapped" | "page_only"; read: string; seen: string; sources: string[]; submit: { email?: string; fax?: string; portal?: string; signature: string; source: string } };   // the line-by-line research   // known: from Placetta's library of official sites; re-read before filing
  order: number;              // where it falls in an opening: lower first
  plain?: Bi;                 // what this is, in one line a person would say to an owner (src/forms/plain.ts)
  /** Other library forms this one waits on, when the agency's own page says so (Boston's food permit is issued only
      after the common victualler license). The instant plan links them when both are in it. */
  after?: { form: string; label: Bi }[];
  /** Places inside `where` this form doesn't apply to, because a local form replaces it (New Jersey's plan review rule
      is Edison's own entry in Edison). */
  except?: Where[];
  /** The proof behind the source link: a sentence (under 25 words) from the official page that states the requirement,
      the day it was read, and the URL that was fetched to read it (src/forms/proof.ts, scripts/eval/proof.ts). */
  proof?: { quote: string; checked: string; read: string; en?: string; link?: string };   // link: the page the quote is on, when not the form's own (proof.ts)   // en: the quote in English, when the page isn't
  /** A filing only a local professional may make (a notary, a lawyer, a gestor): Placetta prepares it and hands it to one. */
  specialist?: Bi;
  /** Internal only, never shown or cited: a secondary source (a law firm, a blog, an aggregator) that named this filing
      when no official page could be read to confirm it. Staff follow it up; the entry stays unverified (no proof). */
  lead?: string;
  /** The agency's standard processing time, from its own page (src/forms/speed.ts). */
  processing?: Processing;
  /** Paid faster service the agency offers for this filing, each tier from its own page (src/forms/speed.ts). */
  expedite?: Expedite[];
  /** A company filing (src/forms/entities.ts): what it does for which kind of company. */
  entity?: EntityFiling;
};

/* ------------------------------------------------------------------ speed and company filings (shared types)
   Read by the plan (src/plan.ts, src/plan/preview.ts), the price (src/pricing.ts), the approval card and the licenses'
   expedite UX. Each fact carries the official page's own sentence (under 25 words), its URL and the day it was read,
   checked by scripts/eval/proof-read.py like every proof. No tier, fee or time is stated that a page didn't state. */

/** An official page's own sentence backing one fact. */
export type FactSource = { url: string; quote: string; checked: string };
/** A length of time as the agency states it: the quickest it says, the usual, and the longest, in its own unit. */
export type Span = { fast: number; typical: number; slow: number; unit: "business" | "calendar" };
/** One paid (or free) expedite tier: "24-hour", "Same day", "Expedited plan review". feeUsd is on top of the filing fee
 *  (0: free and faster; null: the agency sets it, feeNote says how). hours: the turnaround in hours when the page states
 *  one (24, 2, 1; same day = 8), else null. The one shape for every expedite in the library: the Secretary of State
 *  tiers on registry rows (src/forms/entities.ts) and the plan reviews, building departments and the IRS in
 *  src/forms/expedite.ts. The optional fields are what the opening estimate and the approval card's choice need:
 *    id      a stable id the owner's pick is kept by (else made from the label)
 *    span    the time the estimate uses when it's chosen (else from hours; none: the estimate keeps the standard time)
 *    how     form: a line on the agency's form or portal carries it and Odelia fills it; team: the team asks for it
 *    fill    that line, and the value written when it's chosen (or the standard answer mapped to its expedited one)
 *    tiers   the agency's extra fee for each answer on a line (a size tier), when it depends on one
 *    only    who may use it, when the agency limits it */
export type Expedite = {
  label: Bi; feeUsd: number | null; turnaround: Bi; hours: number | null; source: FactSource; note?: Bi;
  id?: string; feeNote?: Bi; span?: Span; how?: "form" | "team"; only?: Bi;
  fill?: { line: string; value: string | Record<string, string>; standard?: string };
  tiers?: { line: string; extra: Record<string, number> };
};
/** The standard (unexpedited) processing time. days: calendar days when the page states a number, else null. */
export type Processing = { standard: Bi; days: number | null; source: FactSource };
export type EntityKind = "llc" | "corp";
/** form: creates a new company in the state. qualify: registers a company formed elsewhere (another state or country)
 *  to do business in the state. election: a federal tax election for an existing company (IRS Form 2553). */
export type EntityAction = "form" | "qualify" | "election";
export type EntityFiling = {
  kind: EntityKind; action: EntityAction;
  /** Another kind of company the state forms (src/forms/entityKinds.ts): np nonprofit, lp limited partnership, llp
   *  limited liability partnership, pllc professional LLC, pc professional corporation, bc benefit corporation. */
  type?: "np" | "lp" | "llp" | "pllc" | "pc" | "bc";
  /** Must the company keep a registered (or statutory, or resident) agent in the state? With its source. */
  agent?: { required: boolean; source?: FactSource; note?: Bi };
  /** The recurring report Odelia renews: its name, fee, due-date rule in words, and its source. */
  report?: { name: Bi; feeUsd: number | null; due: Bi; source?: FactSource; feeSource?: FactSource };
  /** The sentence that states the filing fee, when the entry's proof (from an earlier pass) states the requirement. */
  feeSource?: FactSource;
  /** Why the row has no proof: the official page refused automated reads (VERIFY_BLOCKED style), for a person to read. */
  blocked?: string;
  /** The portal's flow needs an account login before any form is shown: no playbook is written for it. */
  loginOnly?: boolean;
  /** Why no processing time or expedite tier is stated though the filing itself is verified (the page that has them
      refused automated reads): for a person to read in a browser. */
  speedBlocked?: string;
  /** Who may use it, when the agency limits it (the S election: no nonresident alien shareholders). */
  eligibility?: { note: Bi; source: FactSource };
};

const F = (id: string, line: string, en: string, zh: string, options?: string[], hint?: Bi): FormField => ({ id, line, label: B(en, zh), ...(options ? { options } : {}), ...(hint ? { hint } : {}) });
const ALL: Segment[] = ["restaurant", "retail", "seller", "warehouse"];
const STORES: Segment[] = ["restaurant", "retail"];
/** The Department of Buildings' Place of Assembly page (nyc-paco), read 2026-12-09. */
const NYC_PACO = "https://www.nyc.gov/site/buildings/property-or-business-owner/place-of-assembly-certificate-of-operation.page";

export const FORMS: OfficialForm[] = [
  /* ------------------------------- federal ------------------------------- */
  {
    id: "irs-ss4", form: "Form SS-4 (Rev. December 2025)", title: B("Application for Employer Identification Number (EIN)", "雇主识别号（EIN）申请"),
    agency: B("Internal Revenue Service", "美国国税局（IRS）"), level: "federal", where: "US", segments: ALL, method: "pdf_fax", order: 10,
    how: B("Owners with an SSN or ITIN apply online. A company whose responsible party has neither (most China-based owners) faxes or mails Form SS-4, or calls the IRS international line.", "负责人有 SSN 或 ITIN 的可在线申请；负责人两者都没有的公司（多数中国股东）需传真或邮寄 SS-4 表，或致电 IRS 国际专线。"),
    url: "https://www.irs.gov/pub/irs-pdf/fss4.pdf", pdf: "https://www.irs.gov/pub/irs-pdf/fss4.pdf", info: "https://www.irs.gov/forms-pubs/about-form-ss-4",
    fee: 0, feeNote: B("The IRS charges nothing. Sites that charge for an EIN are resellers.", "IRS 不收费。收费办理 EIN 的网站都是中介。"),
    takes: B("Fax: about 4 business days. Mail: about 4 to 5 weeks. Phone: issued on the call.", "传真约 4 个工作日；邮寄约 4 至 5 周；电话当场发号。"),
    fill: "ss4", checked: "form",
    // The Signature line under "Name and title" (f1_44), checked by rendering page 1 with pdftoppm.
    sign: { page: 0, x: 100, y: 38, w: 215, h: 20, date: { x: 356, y: 41, size: 9 } },
    foreign: B("Line 7b: a responsible party with no SSN or ITIN writes \"Foreign\" per the instructions. A single-member LLC owned by a foreign company checks \"Other\" on line 9a and writes \"Foreign-owned U.S. disregarded entity\", then files Form 5472 each year.", "第 7b 行：负责人没有 SSN 或 ITIN 时，按说明填写 \"Foreign\"。由外国公司单一持有的 LLC 在第 9a 行勾选 \"Other\"，填写 \"Foreign-owned U.S. disregarded entity\"，此后每年申报 5472 表。"),
    fields: [
      F("l1", "1", "Legal name of entity", "实体法定名称"),
      F("l2", "2", "Trade name of business (if different from line 1)", "营业名称（与第 1 行不同时）"),
      F("l4a", "4a", "Mailing address (room, suite no. and street, or P.O. box)", "邮寄地址（门牌、套房号与街道，或邮政信箱）"),
      F("l4b", "4b", "City, state, and ZIP code (if foreign, see instructions)", "城市、州与邮编（境外地址见说明）"),
      F("l5a", "5a", "Street address (if different; not a P.O. box)", "街道地址（如不同；不可用邮政信箱）"),
      F("l5b", "5b", "City, state, and ZIP code", "城市、州与邮编"),
      F("l6", "6", "County and state where principal business is located", "主要营业地所在县和州"),
      F("l7a", "7a", "Name of responsible party", "负责人姓名"),
      F("l7b", "7b", "SSN, ITIN, or EIN of responsible party", "负责人 SSN、ITIN 或 EIN", undefined, B("Placetta never stores an SSN or ITIN. Write \"Foreign\" if there is none, or \"By hand\" and the signer writes it on the signed copy.", "快哉从不保存 SSN 或 ITIN。没有时填写 \"Foreign\"；或填写 \"手写\"，由签署人在签字件上手写。")),
      F("l8a", "8a", "Is this application for a limited liability company (LLC)?", "是否为有限责任公司（LLC）申请？", ["Yes", "No"]),
      F("l8b", "8b", "If 8a is \"Yes\", the number of LLC members", "若 8a 为\"是\"，LLC 成员人数"),
      F("l8c", "8c", "If 8a is \"Yes\", was the LLC organized in the United States?", "若 8a 为\"是\"，LLC 是否在美国成立？", ["Yes", "No"]),
      F("l9a", "9a", "Type of entity", "实体类型", ["Partnership", "Corporation (form 1120)", "Other: Foreign-owned U.S. disregarded entity", "Sole proprietor"]),
      F("l9b", "9b", "If a corporation, state or foreign country where incorporated", "若为公司，注册所在州或国家"),
      F("l10", "10", "Reason for applying: started new business (specify type)", "申请原因：新成立业务（注明类型）"),
      F("l11", "11", "Date business started or acquired (month, day, year)", "业务开始或收购日期（月、日、年）"),
      F("l12", "12", "Closing month of accounting year", "会计年度结束月份"),
      F("l13", "13", "Highest number of employees expected in the next 12 months (other)", "未来 12 个月预计最多雇员人数（其他类）"),
      F("l15", "15", "First date wages or annuities were paid (month, day, year)", "首次支付工资日期（月、日、年）"),
      F("l16", "16", "Principal activity of the business", "主要业务类别", ["Accommodation & food service", "Retail", "Transportation & warehousing", "Wholesale-other", "Wholesale-agent/broker", "Manufacturing", "Construction", "Health care & social assistance", "Real estate", "Rental & leasing", "Finance & insurance", "Other"]),
      F("l17", "17", "Principal line of merchandise sold or services provided", "主要销售商品或提供的服务"),
      F("l18", "18", "Has the entity on line 1 ever applied for and received an EIN?", "第 1 行实体是否曾申请并获得 EIN？", ["Yes", "No"]),
      F("sign", "Signature", "Name and title of the person signing", "签署人姓名与职务"),
      F("phone", "Signature", "Applicant's telephone number", "申请人电话"),
    ],
  },
  {
    id: "irs-5472", form: "Form 5472", title: B("Information Return of a 25% Foreign-Owned U.S. Corporation or a Foreign Corporation Engaged in a U.S. Trade or Business", "外资持股 25% 以上美国公司信息申报表"),
    agency: B("Internal Revenue Service", "美国国税局（IRS）"), level: "federal", where: "US", segments: ALL, anyOf: ["foreignEntity", "foreignOwned"], method: "pdf_mail", order: 90,
    how: B("Filed each year with Form 1120 (a foreign-owned single-member LLC attaches it to a pro forma 1120). Not filed electronically for a disregarded entity.", "每年随 1120 表一同申报（外资单一成员 LLC 附在形式 1120 表上），视为非独立实体的需纸质邮寄或传真。"),
    url: "https://www.irs.gov/pub/irs-pdf/f5472.pdf", pdf: "https://www.irs.gov/pub/irs-pdf/f5472.pdf", info: "https://www.irs.gov/forms-pubs/about-form-5472",
    fee: 0, feeNote: B("No fee. The penalty for not filing starts at $25,000.", "不收费。未申报罚款起点为 25,000 美元。"), renews: B("Every year, by the tax return due date.", "每年在报税截止日前。"), checked: "page", fields: [],
  },
  {
    id: "fincen-boir", form: "Beneficial Ownership Information Report (BOIR)", title: B("Beneficial ownership report for foreign companies registered in a U.S. state", "在美国州注册的外国公司受益所有人报告"),
    agency: B("Financial Crimes Enforcement Network (FinCEN)", "美国金融犯罪执法网络（FinCEN）"), level: "federal", where: "US", segments: ALL, needs: { foreignEntity: true }, method: "online", order: 25,
    how: B("Filed online. Since March 2025 only foreign companies registered to do business in a U.S. state must file; U.S.-formed companies are exempt.", "在线申报。自 2025 年 3 月起，只有在美国州注册经营的外国公司需要申报；在美国成立的公司豁免。"),
    url: "https://boiefiling.fincen.gov/fileboir", info: "https://www.fincen.gov/boi", fee: 0, takes: B("Due 30 days after the state registration takes effect.", "州注册生效后 30 天内。"), checked: "page", fields: [],
  },
  {
    id: "cbp-5106", form: "CBP Form 5106 (06/26)", title: B("Create/Update Importer Identity Form", "进口商身份创建/更新表"),
    agency: B("U.S. Customs and Border Protection", "美国海关与边境保护局（CBP）"), level: "federal", where: "US", segments: ["seller", "warehouse", "retail"], needs: { imports: true }, method: "pdf_mail", order: 30,
    how: B("Sent to CBP (usually through your customs broker), or created in the ACE portal. Needed before your first entry as importer of record.", "提交给 CBP（通常经由报关行），或在 ACE 门户中创建。以进口商身份首次报关前必须完成。"),
    url: "https://www.cbp.gov/sites/default/files/2026-06/cbp_form_5106.pdf", pdf: "https://www.cbp.gov/sites/default/files/2026-06/cbp_form_5106.pdf", info: "https://www.cbp.gov/newsroom/publications/forms", takes: B("Up to 5 business days.", "最多 5 个工作日。"), takesSource: "https://www.cbp.gov/sites/default/files/documents/Policy%20and%20Procedures%20Form%205106_2.pdf (2026-10-09)",
    fee: 0, fill: "cbp5106", checked: "form",
    foreign: B("A U.S. entity uses its EIN in block 1B. Officers in block 3J give a passport number instead of an SSN; Placetta leaves those for the officer to write by hand.", "美国实体在 1B 栏填写 EIN。3J 栏的高管可用护照号代替 SSN，快哉会留空由本人手写。"),
    fields: [
      F("c1a", "1A", "Importer/Business/Private Party Name", "进口商/企业/个人名称"),
      F("c1b", "1B", "Number type", "号码类型", ["IRS Employer Identification Number (EIN)", "Requesting a CBP-Assigned Number"]),
      F("c1bn", "1B", "EIN", "EIN 号码"),
      F("c1d", "1D", "DIV/AKA/DBA name", "分部/别名/营业名称"),
      F("c1g", "1G", "Type of company", "公司类型", ["Corporation", "Partnership", "LLC", "Sole Proprietorship"]),
      F("c1h", "1H", "Entries you plan to file in a year", "预计每年报关次数", ["1-4 per year", "5-24 per year", "25 or more per year"]),
      F("c1i", "1I", "How the number will be used", "号码用途", ["Importer of Record", "Consignee/Ultimate Consignee"]),
      F("c2a1", "2A", "Mailing address: street address 1", "邮寄地址：街道 1"),
      F("c2acity", "2A", "City", "城市"),
      F("c2ast", "2A", "State/Province", "州/省"),
      F("c2azip", "2A", "Zip code", "邮编"),
      F("c2aiso", "2A", "Country ISO code", "国家 ISO 代码"),
      F("c2atype", "2A", "The address in 2A is a", "2A 地址类型", ["Corporate Office", "Warehouse", "Retail Location", "Office Building", "Business Service Center"]),
      F("c2c", "2C", "Phone number", "电话"),
      F("c2e", "2E", "Email address", "电子邮箱"),
      F("c2f", "2F", "Website", "网站"),
      F("c3a", "3A", "Brief business description", "业务简述"),
      F("c3b", "3B", "6-digit NAICS code", "6 位 NAICS 代码"),
      F("c3c", "3C", "D-U-N-S number", "邓白氏编码（D-U-N-S）"),
      F("c3e", "3E", "Year established", "成立年份"),
      F("c3jpos", "3J", "Officer: company position title", "高管：职务"),
      F("c3jlast", "3J", "Officer: last name", "高管：姓"),
      F("c3jfirst", "3J", "Officer: first name", "高管：名"),
      F("c3jphone", "3J", "Officer: direct phone number", "高管：直线电话"),
      F("c3jmail", "3J", "Officer: direct email", "高管：电子邮箱"),
    ],
  },
  {
    id: "cbp-301", form: "CBP Form 301", title: B("Customs Bond", "海关保证金（关税担保）"),
    agency: B("U.S. Customs and Border Protection", "美国海关与边境保护局（CBP）"), level: "federal", where: "US", segments: ["seller", "warehouse", "retail"], needs: { imports: true }, method: "portal", order: 35,
    how: B("Bought from a CBP-approved surety, usually through your customs broker, who files it electronically. A continuous bond covers a year of entries.", "通过 CBP 认可的担保公司购买，通常由报关行代为电子提交。连续保证金覆盖一年内的全部报关。"),
    url: "https://www.cbp.gov/sites/default/files/2024-05/cbp_form_301.pdf", pdf: "https://www.cbp.gov/sites/default/files/2024-05/cbp_form_301.pdf", info: "https://www.cbp.gov/trade/priority-issues/bonds", takes: B("At least 5 business days for review.", "审核至少需要 5 个工作日。"), takesSource: "https://www.cbp.gov/sites/default/files/documents/Bonds%20General%20Guidelines.pdf (2026-10-09)",
    fee: null, feeNote: B("No CBP fee. The surety charges a premium; a continuous bond is at least $50,000 of coverage.", "CBP 不收费。担保公司收取保费；连续保证金额度至少 50,000 美元。"), renews: B("Continuous bonds renew yearly.", "连续保证金每年续保。"), checked: "form",
    fields: [
      F("broker", "Header", "Broker filer code (when a customs broker files the bond)", "报关行申报人代码（由报关行提交时填写）"),
      F("bond_type", "Section I", "Single transaction bond or continuous bond (not both)", "单次交易保证金或连续保证金（二选一）", ["Single transaction bond", "Continuous bond"]),
      F("transaction", "Section I", "Single transaction only: entry number (or ISF transaction number) this bond secures", "仅限单次保证金：本保证金担保的报关单号（或 ISF 交易号）"),
      F("transaction_date", "Section I", "Single transaction only: transaction date", "仅限单次保证金：交易日期"),
      F("port", "Section I", "Single transaction only: 4-digit port code", "仅限单次保证金：4 位口岸代码"),
      F("effective_date", "Section I", "Continuous bond only: effective date", "仅限连续保证金：生效日期"),
      F("limit_1", "Section II, code 1", "Activity code 1, importer or broker: limit of liability (whole dollars)", "活动代码 1（进口商或报关行）：责任限额（整数美元）", undefined, B("Answer only the activity this bond covers: the answer ticks that box. A continuous bond is at least $50,000.", "只填写本保证金涵盖的活动，填写即勾选该项。连续保证金至少 50,000 美元。")),
      F("limit_1a", "Section II, code 1a", "Activity code 1a, drawback payments refunds: limit of liability (whole dollars)", "活动代码 1a（退税款项）：责任限额（整数美元）"),
      F("limit_16", "Section II, code 16", "Activity code 16, Importer Security Filing (ISF): limit of liability (whole dollars)", "活动代码 16（进口商安全申报 ISF）：责任限额（整数美元）"),
      F("principal", "Principal", "Principal: full name and legal description, physical address (not a P.O. box) and state of incorporation", "委托人：全称及法律形式、实际地址（不可用邮政信箱）及注册州", undefined, B("One per line: the name; the legal description and state (e.g. a Delaware limited liability company); street, City, ST ZIP.", "每项一行：名称；法律形式及注册州（如 a Delaware limited liability company）；街道, 城市, 州 邮编。")),
      F("cbp_id", "Principal", "Principal's CBP identification number (EIN with its 2-digit suffix, e.g. 12-3456789-00, or the CBP-assigned number)", "委托人的 CBP 识别号（EIN 加两位后缀，如 12-3456789-00，或 CBP 分配的号码）"),
      F("trade_names", "Section III", "Trade names or unincorporated divisions that may use this bond, with their CBP identification numbers", "可使用本保证金的商号或非法人分部及其 CBP 识别号", undefined, B("One per line: CBP number, complete name (e.g. 12-3456789-01, Lotus Tea House LLC DBA Lotus Tea).", "每项一行：CBP 识别号, 完整名称（如 12-3456789-01, Lotus Tea House LLC DBA Lotus Tea）。")),
    ],
  },
  {
    id: "cbp-ace", form: "ACE Portal Account Application", title: B("ACE Secure Data Portal account for importers", "ACE 安全数据门户进口商账户"),
    agency: B("U.S. Customs and Border Protection", "美国海关与边境保护局（CBP）"), level: "federal", where: "US", segments: ["seller", "warehouse"], needs: { imports: true }, method: "online", order: 40,
    how: B("Applied for online in ACE. Lets you see your entries, duties and bond.", "在 ACE 在线申请，可查看报关记录、关税和保证金。"),
    url: "https://www.cbp.gov/trade/automated/getting-started/portal-applying", info: "https://www.cbp.gov/trade/automated", fee: 0, checked: "page", fields: [],
  },
  {
    id: "fda-ffr", form: "FDA Food Facility Registration (Form FDA 3537)", title: B("Food Facility Registration", "食品设施注册"),
    agency: B("U.S. Food and Drug Administration", "美国食品药品监督管理局（FDA）"), level: "federal", where: "US", segments: ["seller", "warehouse"], needs: { food: true }, method: "online", order: 45,
    how: B("Filed online in FDA Industry Systems. Required for facilities that make, pack or hold food for U.S. consumption, including foreign ones. Restaurants and retail food stores are exempt.", "在 FDA 行业系统在线提交。生产、包装或储存供美国消费食品的设施（包括境外设施）必须注册；餐厅和零售食品店豁免。"),
    url: "https://www.access.fda.gov/", info: "https://www.fda.gov/food/online-registration-food-facilities", takes: B("Number issued on screen as soon as an online registration with a valid UFI is submitted; foreign facilities wait for U.S. agent confirmation.", "网上提交且 UFI 有效时，注册号当即在页面显示；外国设施需等待美国代理人确认。"), takesSource: "https://fda.gov/media/166887/download?attachment= (2026-10-09)", fee: 0, renews: B("Renew between October 1 and December 31 of every even-numbered year.", "每逢偶数年 10 月 1 日至 12 月 31 日续期。"),
    renewsProof: { quote: "during the period beginning on October 1 and ending on December 31 of each even-numbered year", read: "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-21?part=1&section=1.230", checked: "2026-12-03" }, checked: "page", fields: [],
  },
  {
    id: "irs-w7", form: "Form W-7", title: B("Application for IRS Individual Taxpayer Identification Number (ITIN)", "个人报税识别号（ITIN）申请"),
    agency: B("Internal Revenue Service", "美国国税局（IRS）"), level: "federal", where: "US", segments: ALL, needs: { reference: true }, method: "pdf_mail", order: 11,
    how: B("For people who need a US tax number but can't get a Social Security number. File Form W-7 with a US federal tax return unless an exception applies, and either mail it with original or certified identity documents, use a Certifying Acceptance Agent, or book an IRS Taxpayer Assistance Center.", "适用于需要美国税号但无法取得社会安全号的个人。除符合例外情形外，W-7 表须随美国联邦报税表一并提交；可附原件或签发机构认证副本邮寄，也可通过认证受理代理人（CAA）或预约 IRS 纳税人援助中心办理。"),
    url: "https://www.irs.gov/pub/irs-pdf/fw7.pdf", pdf: "https://www.irs.gov/pub/irs-pdf/fw7.pdf", info: "https://www.irs.gov/instructions/iw7",
    takes: B("Allow 7 weeks for the IRS to send the application status.", "IRS 约 7 周内通知申请结果。"), takesSource: "https://www.irs.gov/instructions/iw7 (2026-10-12)",
    fee: 0, checked: "page",
    // The lines of Form W-7 (Rev. December 2024) as printed; the Acceptance Agent block is for the agent and is left out.
    fields: [
      F("app_type", "Application type", "Application type", "申请类型", ["Apply for a new ITIN", "Renew an existing ITIN"]),
      F("reason", "Reason", "Reason you're submitting Form W-7", "提交 W-7 表的原因", [
        "a. Nonresident alien required to get an ITIN to claim tax treaty benefit",
        "b. Nonresident alien filing a U.S. federal tax return",
        "c. U.S. resident alien (based on days present in the United States) filing a U.S. federal tax return",
        "d. Dependent of U.S. citizen/resident alien",
        "e. Spouse of U.S. citizen/resident alien",
        "f. Nonresident alien student, professor, or researcher filing a U.S. federal tax return or claiming an exception",
        "g. Dependent/spouse of a nonresident alien holding a U.S. visa",
        "h. Other",
      ], B("Box a also needs box h. With b, c, d, e, f or g, a U.S. federal tax return goes with the form unless an exception applies.", "选 a 时还须填写 h 栏。选 b、c、d、e、f 或 g 时，除符合例外情形外，须随表附上美国联邦报税表。")),
      F("relationship", "d", "If d: relationship to the U.S. citizen/resident alien", "如选 d：与美国公民/居民外国人的关系"),
      F("us_person", "d, e", "If d or e: name of the U.S. citizen/resident alien", "如选 d 或 e：美国公民/居民外国人的姓名", undefined, B("Their SSN or ITIN is written by hand on the form after the name; Placetta doesn't print it.", "其 SSN 或 ITIN 由申请人在表上姓名后手写，快哉不打印。")),
      F("other", "h", "If h: the exception or other reason (see instructions)", "如选 h：适用的例外情形或其他原因（见说明）", undefined, B("Also needed with box a, and with box f when claiming an exception: write the exception the instructions name.", "选 a 时必填；选 f 并主张例外情形时也须填写：写明说明中列出的例外情形。")),
      F("treaty_country", "a, f", "Treaty country", "税收协定国家"),
      F("treaty_article", "a, f", "Treaty article number", "税收协定条款编号"),
      F("first_name", "1a", "First name", "名", undefined, B("As on the passport.", "与护照一致。")),
      F("middle_name", "1a", "Middle name", "中间名"),
      F("last_name", "1a", "Last name", "姓"),
      F("birth_name", "1b", "Name at birth, if different (first, middle, last)", "出生时姓名（如不同）（名、中间名、姓）"),
      F("mailing", "2", "Mailing address: street, apartment or rural route number; then city, state or province, country and ZIP or postal code", "邮寄地址：街道、门牌或乡村路线号；然后是城市、州或省、国家及邮编", undefined, B("For a P.O. box, see the instructions.", "使用邮政信箱的，见说明。")),
      F("foreign_address", "3", "Foreign (non-U.S.) address: street; then city, state or province, country and postal code", "外国（非美国）地址：街道；然后是城市、州或省、国家及邮编", undefined, B("Not a P.O. box. Put the street first, then a semicolon or new line.", "不可用邮政信箱。先写街道，再用分号或换行接城市等。")),
      F("dob", "4", "Date of birth (mm/dd/yyyy)", "出生日期（月/日/年）"),
      F("birth_country", "4", "Country of birth", "出生国家"),
      F("birth_city", "4", "City and state or province of birth (optional)", "出生城市及州或省（可选）"),
      F("sex", "5", "Sex", "性别", ["Male", "Female"]),
      F("citizenship", "6a", "Country(ies) of citizenship", "国籍"),
      F("foreign_tin", "6b", "Foreign tax I.D. number (if any)", "外国税号（如有）"),
      F("visa", "6c", "Type of U.S. visa (if any), number, and expiration date", "美国签证类型（如有）、签证号码及到期日"),
      F("id_type", "6d", "Identification document submitted", "提交的身份证明文件", ["Passport", "Driver's license/State I.D.", "USCIS documentation", "Other"], B("For Other, write \"Other: \" and the document.", "选其他时，写 \"Other: \" 加文件名称。")),
      F("id_issuer", "6d", "Issued by", "签发机构"),
      F("id_number", "6d", "Document number (written by hand)", "证件号码（手写）", undefined, B("The applicant writes the number by hand on the form; Placetta doesn't print it.", "由申请人在表上手写，快哉不打印。")),
      F("id_expiry", "6d", "Document expiration date (mm/dd/yyyy)", "证件有效期至（月/日/年）"),
      F("us_entry", "6d", "Date of entry into the United States (mm/dd/yyyy)", "入境美国日期（月/日/年）"),
      F("prev_itin", "6e", "Have you previously received an ITIN or an IRS Number (IRSN)?", "以前是否获得过 ITIN 或 IRS 编号（IRSN）？", ["No/Don't know", "Yes"]),
      F("prev_number", "6f", "ITIN and/or IRSN (written by hand)", "ITIN 和/或 IRSN（手写）", undefined, B("The applicant writes the number by hand on the form; Placetta doesn't print it.", "由申请人在表上手写，快哉不打印。")),
      F("prev_name", "6f", "Name under which it was issued (first, middle, last)", "签发时使用的姓名（名、中间名、姓）"),
      F("school", "6g", "Name of college/university or company", "大学或公司名称"),
      F("school_city", "6g", "City and state", "所在城市及州"),
      F("stay", "6g", "Length of stay", "停留时长"),
      F("phone", "Sign Here", "Applicant's phone number", "申请人电话"),
      F("delegate", "Sign Here", "Name of delegate, if applicable", "代理人姓名（如适用）"),
      F("delegate_rel", "Sign Here", "Delegate's relationship to applicant", "代理人与申请人的关系", ["Parent", "Power of attorney", "Court-appointed guardian"]),
    ],
  },
  {
    id: "uspto-tm", form: "USPTO trademark application", title: B("US trademark application", "美国商标注册申请"),
    agency: B("United States Patent and Trademark Office", "美国专利商标局（USPTO）"), level: "federal", where: "US", segments: ALL, needs: { reference: true }, method: "online", order: 95,
    how: B("Filed online with the USPTO. An applicant domiciled outside the US, including a China-based company, must be represented by a US-licensed attorney, and every applicant gives and keeps current its domicile address.", "向 USPTO 在线提交。住所在美国境外的申请人（包括中国公司）必须委托持美国执照的律师代理；所有申请人都须提供并及时更新住所地址。"),
    url: "https://www.uspto.gov/trademarks/apply", info: "https://www.uspto.gov/trademarks/basics/do-i-need-attorney",
    fee: null, feeNote: B("$350 base application fee for each class of goods or services; other fees may apply.", "每个商品或服务类别基本申请费 350 美元，另可能产生其他费用。"),
    foreign: B("A foreign-domiciled applicant must have a US-licensed attorney represent it.", "住所在境外的申请人必须由持美国执照的律师代理。"),
    checked: "page", fields: [],
  },
  {
    id: "fda-prior-notice", form: "FDA Prior Notice of Imported Food", title: B("Prior Notice for imported food", "进口食品预先通报（Prior Notice）"),
    agency: B("U.S. Food and Drug Administration", "美国食品药品监督管理局（FDA）"), level: "federal", where: "US", segments: ["seller", "warehouse"], needs: { reference: true }, method: "online", order: 47,
    how: B("Submitted for each food shipment before it arrives, through FDA's Prior Notice System Interface or CBP's ABI/ACS, by anyone with the required information. At least 2 hours ahead by road, 4 by rail or air and 8 by water; for international mail, before the food is sent.", "每批进口食品抵达前，由掌握所需信息的任何人通过 FDA 预先通报系统（PNSI）或 CBP 的 ABI/ACS 提交。公路运输至少提前 2 小时，铁路或空运 4 小时，海运 8 小时；国际邮件须在寄出前提交。"),
    url: "https://www.access.fda.gov/", info: "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/guidance-industry-what-you-need-know-about-prior-notice-imported-food-shipments",
    fee: null, checked: "page", fields: [],
  },
  {
    id: "fda-5066", form: "Form FDA 5066", title: B("Cosmetic product facility registration (MoCRA)", "化妆品生产设施注册（MoCRA）"),
    agency: B("U.S. Food and Drug Administration", "美国食品药品监督管理局（FDA）"), level: "federal", where: "US", segments: ["seller", "retail"], needs: { cosmetics: true }, method: "online", order: 46,
    how: B("Filed online in Cosmetics Direct by the facility that makes or processes the cosmetics.", "由生产或加工化妆品的设施在 Cosmetics Direct 在线提交。"),
    url: "https://www.fda.gov/cosmetics/registration-listing-cosmetic-product-facilities-and-products", info: "https://www.fda.gov/cosmetics/registration-listing-cosmetic-product-facilities-and-products", fee: 0, renews: B("Every two years.", "每两年一次。"), checked: "page", fields: [],
  },
  {
    id: "fda-5067", form: "Form FDA 5067", title: B("Cosmetic product listing (MoCRA)", "化妆品产品列名（MoCRA）"),
    agency: B("U.S. Food and Drug Administration", "美国食品药品监督管理局（FDA）"), level: "federal", where: "US", segments: ["seller", "retail"], needs: { cosmetics: true }, method: "online", order: 47,
    how: B("Filed online in Cosmetics Direct by the brand (the responsible person on the label), one listing per product.", "由品牌方（标签上的责任人）在 Cosmetics Direct 在线提交，每个产品一份。"),
    url: "https://www.fda.gov/cosmetics/registration-listing-cosmetic-product-facilities-and-products", info: "https://www.fda.gov/cosmetics/registration-listing-cosmetic-product-facilities-and-products", fee: 0, renews: B("Update every year.", "每年更新。"), checked: "page", fields: [],
  },
  {
    id: "cpsc-cert", form: "General Certificate of Conformity / Children's Product Certificate (16 CFR 1110)", title: B("Product safety certificate, filed electronically at entry", "产品安全合格证书（入境时电子申报）"),
    // not for a food importer: the Consumer Product Safety Act's "consumer product" excludes "(I) food" as the FD&C Act
    // defines it (15 U.S.C. 2052(a)(5)(I), govinfo.gov USCODE-2023); FDA's registration and prior notice cover it instead.
    // Nor for medical devices, which the same definition excludes (2052(a)(5)(H)); FDA's device registration covers them
    agency: B("U.S. Consumer Product Safety Commission", "美国消费品安全委员会（CPSC）"), level: "federal", where: "US", segments: ["seller", "retail"], needs: { imports: true }, unless: ["food", "devices"], method: "online", order: 50,
    how: B("The importer issues the certificate itself (there is no government form) and, under the eFiling rule, files the certificate data with CBP at entry.", "由进口商自行出具证书（无政府表格），并按电子申报规则在入境报关时向 CBP 申报证书数据。"),
    url: "https://www.cpsc.gov/eFiling", info: "https://www.cpsc.gov/Business--Manufacturing/Testing-Certification", fee: 0, checked: "page", fields: [],
  },
  {
    id: "fmc-18", form: "Form FMC-18 (with Form FMC-48 bond)", title: B("Ocean Transportation Intermediary license", "远洋运输中介（OTI）执照"),
    agency: B("Federal Maritime Commission", "美国联邦海事委员会（FMC）"), level: "federal", where: "US", segments: ["warehouse"], needs: { forwarder: true }, method: "online", order: 55,
    how: B("Filed online for freight forwarders and NVOCCs, with a surety bond on Form FMC-48.", "货运代理和无船承运人在线申请，并附 FMC-48 保证金。"),
    url: "https://www2.fmc.gov/form18/Form18/FillingInformation.aspx", info: "https://www.fmc.gov/resources-services/licensing-registration/", fee: null, checked: "page", fields: [],
  },
  {
    id: "ttb-dealer", form: "TTB F 5630.5d (Alcohol Dealer Registration)", title: B("Alcohol dealer registration", "酒类经销商登记"),
    agency: B("Alcohol and Tobacco Tax and Trade Bureau (TTB)", "美国酒类与烟草税务贸易局（TTB）"), level: "federal", where: "US", segments: ["restaurant", "retail"], needs: { alcohol: true }, method: "online", order: 72,
    how: B("Every business that sells beer, wine or spirits, restaurants and bars included, registers each location with TTB before it starts selling (Form 5630.5d or Permits Online), and updates it by July 1 when anything changes.", "凡销售啤酒、葡萄酒或烈酒的企业（包括餐厅和酒吧），须在开始销售前为每个门店向 TTB 登记（5630.5d 表或 Permits Online），信息变更时须在 7 月 1 日前更新。"),
    url: "https://www.ttb.gov/nrc/retail-beverage-alcohol-dealers", info: "https://www.ttb.gov/nrc/retail-beverage-alcohol-dealers",
    fee: 0, feeNote: B("TTB's page lists no fee.", "TTB 页面未列出费用。"), checked: "page", fields: [],
    plain: B("A free federal registration for any place that sells alcohol, done once per location before the first sale.", "任何销售酒类的场所须办理的免费联邦登记，每个门店在首次销售前办理一次。"),
  },
  {
    id: "phmsa-5800", form: "DOT Form F 5800.2", title: B("Hazardous materials registration", "危险品注册"),
    agency: B("Pipeline and Hazardous Materials Safety Administration (DOT)", "美国交通部管道与危险品安全管理局（PHMSA）"), level: "federal", where: "US", segments: ["warehouse"], needs: { hazmat: true }, method: "online", order: 56,
    how: B("Filed online when you ship or offer certain hazardous materials in bulk, such as large lithium battery shipments.", "运输或托运特定数量危险品（如大批锂电池）时在线申请。"),
    url: "https://hazmatonline.phmsa.dot.gov/services/", info: "https://www.phmsa.dot.gov/registration/registration-overview", fee: null, renews: B("Every year by June 30.", "每年 6 月 30 日前。"), checked: "page", fields: [],
  },

  /* --------------------------- New York State --------------------------- */
  {
    id: "ny-dos-1336", form: "DOS-1336-f", title: B("Articles of Organization (New York LLC)", "组织章程（纽约州 LLC）"),
    agency: B("New York Department of State, Division of Corporations", "纽约州务院公司处"), level: "state", where: "NY", segments: ALL, needs: { newEntity: true }, method: "online", order: 12,
    how: B("Filed online with the Department of State, or mailed.", "向纽约州务院在线提交或邮寄。"),
    url: "https://dos.ny.gov/limited-liability-company-articles-organization", info: "https://dos.ny.gov/limited-liability-company-articles-organization",
    fee: 200, takes: B("A few business days online; expedite is extra.", "在线约数个工作日，加急另收费。"), renews: B("Biennial statement every two years ($9).", "每两年提交一次双年报（9 美元）。"), checked: "page",
    fields: [F("name", "First", "Name of the limited liability company", "有限责任公司名称"), F("county", "Second", "County where the office will be located", "办公室所在县"), F("process", "Third", "Address for the Secretary of State to mail process to", "州务卿转送法律文书的地址"), F("agent", "Optional", "Registered agent name and address", "注册代理人姓名与地址"), F("organizer", "Signature", "Organizer name and signature", "组织人姓名与签名")],
  },
  {
    id: "ny-dos-pub", form: "Certificate of Publication", title: B("LLC publication within 120 days", "LLC 成立公告（120 天内）"),
    agency: B("New York Department of State, Division of Corporations", "纽约州务院公司处"), level: "state", where: "NY", segments: ALL, needs: { newEntity: true }, method: "pdf_mail", order: 13,
    how: B("Publish a notice in two newspapers chosen by the county clerk for six weeks, then file the certificate with the affidavits.", "在县书记官指定的两份报纸上连续刊登六周，然后提交证明及刊登宣誓书。"),
    url: "https://dos.ny.gov/certificate-publication-domestic-limited-liability-company-0", info: "https://dos.ny.gov/certificate-publication-domestic-limited-liability-company-0", takes: B("No standard time published; paid expedited processing within 24 hours ($25).", "未公布标准处理时间；付费加急可在 24 小时内处理（25 美元）。"), takesSource: "https://dos.ny.gov/certificate-publication-domestic-limited-liability-company-0 (2026-10-09)",
    fee: 50, feeNote: B("Plus the newspapers' charges, which vary by county.", "另付报社刊登费，各县不同。"), checked: "page", fields: [],
  },
  {
    id: "ny-dtf-17", form: "DTF-17", title: B("Application for Registration as a Sales Tax Vendor (Certificate of Authority)", "销售税经营者登记申请（授权证书）"),
    agency: B("New York State Department of Taxation and Finance", "纽约州税务与财政局"), level: "state", where: "NY", segments: ALL, unless: ["untaxed", "untaxedNY"], method: "online", order: 20,
    how: B("Apply online through New York Business Express at least 20 days before your first sale. Display the certificate at each location.", "首笔销售前至少 20 天通过 New York Business Express 在线申请，并在每个门店张贴证书。"),
    url: "https://www.businessexpress.ny.gov/", info: "https://www.tax.ny.gov/bus/st/register.htm", pdf: "https://www.tax.ny.gov/pdf/current_forms/st/dtf17att_fill_in.pdf",
    fee: 0, takes: B("Usually about two weeks.", "通常约两周。"), checked: "page",
    fields: [F("legal", "Part 1", "Legal name and DBA", "法定名称与营业名称"), F("ein", "Part 1", "Federal EIN", "联邦 EIN"), F("addr", "Part 2", "Business location address", "营业地址"), F("start", "Part 2", "Date you begin selling", "开始销售日期"), F("naics", "Part 3", "NAICS code and what you sell", "NAICS 代码与销售内容"), F("people", "Part 4", "Responsible persons: owners and officers", "责任人：股东与高管")],
    attach: [B("Schedule of locations (DTF-17-ATT) for more than one store", "多家门店需附门店清单（DTF-17-ATT）")],
  },
  {
    id: "ny-dol-100", form: "NYS-100", title: B("New employer registration for unemployment insurance and withholding", "新雇主失业保险与预扣税登记"),
    agency: B("New York State Department of Labor", "纽约州劳工部"), level: "state", where: "NY", segments: ALL, needs: { employees: true }, method: "online", order: 60,
    how: B("Register online once you pay wages in New York.", "在纽约州支付工资后在线登记。"),
    url: "https://dol.ny.gov/register-unemployment-insurance-0", pdf: "https://dol.ny.gov/system/files/documents/2021/02/nys100-1.pdf", info: "https://dol.ny.gov/register-unemployment-insurance-0", fee: 0, checked: "page", fields: [],
  },
  {
    id: "ny-wcb", form: "Workers' compensation and disability (DBL/PFL) coverage", title: B("Proof of workers' comp and disability/paid family leave insurance", "工伤保险与残疾/带薪家庭假保险证明"),
    agency: B("New York State Workers' Compensation Board", "纽约州工伤赔偿委员会"), level: "state", where: "NY", segments: ALL, needs: { employees: true }, method: "insurer", order: 61,
    how: B("Buy the policies from an insurer; the insurer reports coverage to the Board. Agencies ask for the certificates.", "向保险公司购买保单，由保险公司向委员会报备。各机构会要求出示保险证明。"),
    url: "https://www.wcb.ny.gov/content/main/coverage-requirements.jsp", info: "https://www.wcb.ny.gov/content/main/coverage-requirements.jsp", fee: null, checked: "page", fields: [],
  },

  /* ---------------------------- New York City ---------------------------- */
  {
    id: "nyc-fse", form: "Food Service Establishment Permit", title: B("Food Service Establishment Permit", "餐饮服务场所许可证"),
    agency: B("NYC Department of Health and Mental Hygiene", "纽约市卫生与心理健康局"), level: "city", where: "NYC", segments: ["restaurant"], method: "portal", order: 75,
    how: B("Apply on NYC Business. The Health Department inspects before issuing; letter grades follow.", "在 NYC Business 申请，卫生局检查合格后发证，之后实行字母评级。"),
    url: "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit", info: "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit", renews: B("Every year.", "每年续期一次。"), takes: B("You may open 22 days after applying, even before the pre-permit inspection.", "提交申请 22 天后即可开业，即使尚未进行发证前检查。"), takesSource: "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit (2026-10-09)",
    fee: 280, checked: "page",
    fields: [F("legal", "Business", "Legal name and trade name", "法定名称与营业名称"), F("addr", "Premises", "Premises address", "场所地址"), F("owner", "Owner", "Owner or officers", "所有人或高管"), F("fpc", "Supervisor", "Food Protection Certificate number of a supervisor", "主管的食品保护证书编号"), F("seats", "Operation", "Seats and hours", "座位数与营业时间")],
    attach: [B("Food Protection Certificate", "食品保护证书"), B("Certificate of Occupancy or letter of no objection", "占用证或无异议函"), B("Lease", "租约")],
  },
  {
    id: "nyc-fpc", form: "Food Protection Certificate", title: B("Food Protection Certificate (course and exam)", "食品保护证书（课程与考试）"),
    agency: B("NYC Department of Health and Mental Hygiene", "纽约市卫生与心理健康局"), level: "city", where: "NYC", segments: ["restaurant"], method: "online", order: 70,
    how: B("Free online course, then an in-person exam. A certified supervisor must be on site whenever you are open.", "免费在线课程，之后线下考试。营业时必须有持证主管在场。"),
    url: "https://www.nyc.gov/site/doh/business/health-academy/food-protection-online-free.page", info: "https://www.nyc.gov/site/doh/business/health-academy/food-protection-online-free.page", renews: B("Does not expire.", "永久有效，无需续期。"), takes: B("Certificate arrives 2 to 6 weeks after the exam.", "考试后 2 至 6 周收到证书。"), takesSource: "https://www.nyc.gov/assets/doh/downloads/pdf/hany/food-protection-course-faq.pdf (2026-10-09)",
    fee: 24.6, feeNote: B("The exam fee; the course is free.", "考试费用；课程免费。"), checked: "page", fields: [],
  },
  {
    id: "nyc-sign", form: "Sign permit (DOB NOW: Build)", title: B("Sign permit", "招牌许可证"),
    agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", where: "NYC", segments: STORES, needs: { signage: true }, method: "portal", order: 80,
    how: B("Filed in DOB NOW by a registered design professional or licensed sign hanger.", "由注册设计专业人员或持证招牌安装商在 DOB NOW 提交。"),
    url: "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page", info: "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page", fee: null, checked: "page", fields: [],
  },
  {
    id: "nyc-co", form: "Certificate of Occupancy check", title: B("Certificate of Occupancy for the use", "符合用途的占用证"),
    agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", where: "NYC", segments: ["restaurant", "retail", "warehouse"], method: "portal", order: 15,
    how: B("Check the space's existing CO allows your use; a change of use needs an alteration filing and an amended CO.", "核对场所现有占用证是否允许您的用途；改变用途需提交改建申请并更新占用证。"),
    url: "https://www.nyc.gov/site/buildings/property-or-business-owner/certificate-of-occupancy.page", info: "https://www.nyc.gov/site/buildings/property-or-business-owner/certificate-of-occupancy.page", fee: null, checked: "page", fields: [],
  },
  // a dining room for 75 or more (life-assembly): the Department of Buildings' own page, read through curl and again word
  // for word by proof-read.py on 2026-12-09 (the autonomy builder, docs/AUTONOMY.md item 1). A step only when the words or
  // the records say 75 seats or more (needs.assembly, src/plan/seats.ts); otherwise said as a condition.
  {
    id: "nyc-paco", form: "Place of Assembly Certificate of Operation (PACO, DOB NOW: Build)", title: B("Place of Assembly Certificate of Operation", "公共集会场所运营证（PACO）"),
    agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", where: "NYC", segments: ["restaurant"], needs: { assembly: true }, method: "portal", order: 84,
    how: B("A room where 75 or more members of the public gather indoors to eat or drink needs this certificate, applied for in DOB NOW: Build; the Department inspects before the first one, and within a year the Fire Department's annual Place of Assembly Permit follows.", "室内有 75 人或以上公众聚集用餐或饮酒的场所须取得此证书，在 DOB NOW: Build 申请；建筑局在首次签发前检查，一年内还须取得消防局每年一次的公共集会场所许可。"),
    url: "https://www.nyc.gov/site/buildings/industry/dob-now-build-resources-laa.page", info: NYC_PACO,
    fee: null, feeNote: B("Set by the Department of Buildings' fees for the filing.", "按建筑局的申请收费标准计算。"), checked: "page", fields: [],
    renews: B("Issued for one year; the Fire Department's Place of Assembly Permit then renews every year after its inspection", "有效期一年；此后由消防局每年检查后续发公共集会场所许可"),
    proof: { read: NYC_PACO, quote: "A Place of Assembly Certificate of Operation (PACO) is required for premises where 75 or more members of the public gather indoors", checked: "2026-12-09" },
    plain: B("New York City's certificate that a room where 75 or more people eat or drink is safe to fill.", "纽约市证明可容纳 75 人以上用餐或饮酒的场所安全的证书。"),
  },
  {
    id: "nyc-dob-alt", form: "Alteration permit (DOB NOW: Build)", title: B("Building permit for the build-out (DOB alteration)", "装修建筑许可证（建筑局改建许可）"),
    agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", where: "NYC", segments: ["restaurant", "retail", "warehouse"], needs: { buildout: true }, method: "portal", order: 52,
    how: B("Department of Buildings work permits are required for most construction; a registered design professional (PE or RA) files the alteration in DOB NOW: Build, and a change of use also amends the Certificate of Occupancy.", "大多数施工都须取得建筑局工程许可；由注册专业人员（PE 或 RA）在 DOB NOW: Build 提交改建申请，改变用途时还须修改占用证。"),
    url: "https://www.nyc.gov/site/buildings/industry/dob-now-build-resources-laa.page", info: "https://www.nyc.gov/site/buildings/property-or-business-owner/renovating-kitchens-bathrooms.page",
    fee: null, feeNote: B("Set by the Department of Buildings' fees for the work.", "按建筑局的工程收费标准计算。"), checked: "page", fields: [],
    plain: B("The city's permit to build out the space, filed by your architect or engineer.", "市政府的场所装修许可，由您的建筑师或工程师提交。"),
  },
  {
    id: "nyc-cb-notice", form: "30-day notice to the community board", title: B("Community board notice for the liquor license", "酒类执照社区委员会通知"),
    agency: B("Your community board (required by the State Liquor Authority)", "所在社区委员会（纽约州酒类管理局要求）"), level: "city", where: "NYC", segments: ["restaurant"], needs: { alcohol: true }, method: "pdf_mail", order: 70,
    how: B("An on-premises license applicant tells its community board it intends to apply 30 days before filing with the SLA, and sends proof of that notice with the application.", "申请堂饮酒类执照者须在向酒类管理局提交前 30 天通知所在社区委员会，并随申请附上已通知的证明。"),
    url: "https://sla.ny.gov/community-board-faqs", info: "https://sla.ny.gov/community-board-faqs",
    fee: 0, takes: B("Notify the board 30 days before filing.", "提交前 30 天通知。"), takesDays: 30, takesSource: "https://sla.ny.gov/community-board-faqs (2026-10-18)", checked: "page", fields: [],
    plain: B("New York City makes you tell the local community board 30 days before you apply for a liquor license.", "纽约市要求在申请酒类执照前 30 天通知当地社区委员会。"),
  },
  {
    id: "ny-sla-rw", form: "On-Premises Retail License application (Restaurant Wine, rev-01/22/25)", title: B("Restaurant wine license (beer and wine)", "餐厅葡萄酒执照（啤酒与葡萄酒）"),
    agency: B("New York State Liquor Authority", "纽约州酒类管理局"), level: "state", where: "NYC", segments: ["restaurant"], needs: { alcohol: true }, method: "pdf_mail", order: 71,
    how: B("The SLA's license for a restaurant with a kitchen and a full menu to serve beer and wine, not spirits, on the premises. Serving spirits takes an On-Premises Liquor license instead.", "纽约州酒类管理局为有厨房和完整菜单的餐厅发放的执照，可在店内供应啤酒和葡萄酒，但不含烈酒。供应烈酒须改申请堂饮酒类执照（On-Premises Liquor）。"),
    url: "https://sla.ny.gov/restaurant-license-quick-reference-0", info: "https://ht.nyc-business.nyc.gov/nycbusiness/description/restaurant-wine-license",
    fee: 1060, feeNote: B("$960 for the 2-year license in New York City's counties plus a $100 filing fee (SLA fee chart).", "纽约市各县 2 年期执照费 960 美元，另加 100 美元申请费（酒类管理局收费表）。"),
    renews: B("Every 2 years.", "每 2 年。"), checked: "page", fields: [],
    after: [{ form: "nyc-cb-notice", label: B("Community board notified 30 days before", "已提前 30 天通知社区委员会") }],
    plain: B("The state license to serve beer and wine with meals.", "州政府发放的随餐供应啤酒和葡萄酒的执照。"),
  },
  {
    id: "nyc-crt", form: "Commercial Rent Tax", title: B("Commercial Rent Tax registration and returns", "商业租金税登记与申报"),
    agency: B("NYC Department of Finance", "纽约市财政局"), level: "city", where: "NYC", segments: ALL, needs: { manhattan: true }, method: "online", order: 85,
    how: B("Only for Manhattan spaces south of 96th Street above the rent threshold.", "仅适用于曼哈顿 96 街以南且租金超过门槛的场所。"),
    url: "https://nyc-business.nyc.gov/nycbusiness/description/commercial-rent-tax", info: "https://nyc.gov/site/finance/business/business-commercial-rent-tax-crt.page", fee: 0, checked: "page", fields: [],
  },

  /* ------------------------------ California ------------------------------ */
  {
    id: "ca-llc-1", form: "Form LLC-1", title: B("Articles of Organization (California LLC)", "组织章程（加州 LLC）"),
    agency: B("California Secretary of State", "加州州务卿"), level: "state", where: "CA", segments: ALL, needs: { newEntity: true }, method: "online", order: 12,
    how: B("Filed online in bizfile Online.", "在 bizfile Online 在线提交。"),
    url: "https://bizfileonline.sos.ca.gov/", info: "https://www.sos.ca.gov/business-programs/business-entities/forms", takes: B("Online filings are currently reviewed about 3 days after receipt (mail about 8 days), per the Oct 8, 2026 queue.", "截至 2026 年 10 月 8 日，网上提交约在收到后 3 天内开始审核（邮寄约 8 天）。"), takesSource: "https://www.sos.ca.gov/business-programs/business-entities/processing-times (2026-10-09)", fee: 70,
    renews: B("Statement of Information (LLC-12, $20) within 90 days, then every two years.", "90 天内提交信息声明（LLC-12，20 美元），之后每两年一次。"), checked: "page",
    fields: [F("name", "1", "Limited liability company name", "有限责任公司名称"), F("office", "2a", "Initial street address of designated office in California", "加州指定办公室街道地址"), F("mail", "2b", "Initial mailing address, if different", "邮寄地址（如不同）"), F("agent", "3", "Agent for service of process", "法律文书送达代理人"), F("mgmt", "4", "Management", "管理方式", ["One manager", "More than one manager", "All LLC member(s)"])],
  },
  {
    id: "ca-llc-5", form: "Form LLC-5", title: B("Application to Register a Foreign LLC", "外州/外国 LLC 注册申请"),
    agency: B("California Secretary of State", "加州州务卿"), level: "state", where: "CA", segments: ALL, needs: { foreignEntity: true }, method: "online", order: 12,
    how: B("Filed in bizfile Online with a certificate of good standing from the home state or country.", "在 bizfile Online 提交，并附注册地出具的存续证明。"),
    url: "https://bizfileonline.sos.ca.gov/", info: "https://www.sos.ca.gov/business-programs/business-entities/forms", takes: B("Online filings are currently reviewed about 3 days after receipt (mail about 8 days), per the Oct 8, 2026 queue.", "截至 2026 年 10 月 8 日，网上提交约在收到后 3 天内开始审核（邮寄约 8 天）。"), takesSource: "https://www.sos.ca.gov/business-programs/business-entities/processing-times (2026-10-09)", fee: 70, checked: "page", fields: [],
  },
  {
    id: "ca-ftb-3522", form: "FTB 3522", title: B("LLC annual tax ($800)", "LLC 年度税（800 美元）"),
    agency: B("California Franchise Tax Board", "加州特许经营税务委员会"), level: "state", where: "CA", segments: ALL, method: "online", order: 88,
    how: B("Paid every year by every LLC registered or doing business in California.", "所有在加州注册或经营的 LLC 每年缴纳。"),
    url: "https://www.ftb.ca.gov/pay/", pdf: "https://www.ftb.ca.gov/forms/2026/2026-3522.pdf", info: "https://www.ftb.ca.gov/file/business/types/limited-liability-company/index.html",
    fee: 800, renews: B("Every year, by the 15th day of the 4th month of the tax year.", "每年税务年度第 4 个月 15 日前。"), checked: "page", fields: [],
  },
  {
    id: "ca-cdtfa", form: "CDTFA seller's permit (online registration)", title: B("Seller's permit", "销售许可证"),
    agency: B("California Department of Tax and Fee Administration", "加州税费管理局（CDTFA）"), level: "state", where: "CA", segments: ALL, unless: ["services"], method: "online", order: 20,
    how: B("Register online before your first sale; one permit for each location.", "首笔销售前在线登记，每个门店一张。"),
    url: "https://onlineservices.cdtfa.ca.gov/", info: "https://cdtfa.ca.gov/services/registration.htm", renews: B("Does not expire.", "永久有效，无需续期。"), takes: B("Often issued the same day.", "通常可当天发放。"), takesSource: "https://cdtfa.ca.gov/formspubs/pub107/applying-for-a-sellers-permit.htm (2026-10-09)", fee: 0, feeNote: B("Free. CDTFA may ask for a security deposit.", "免费。CDTFA 可能要求缴纳保证金。"), checked: "page",
    fields: [F("legal", "Business", "Ownership type, legal name and FEIN", "所有权类型、法定名称与 FEIN"), F("addr", "Location", "Business location in California", "加州营业地址"), F("sells", "Activity", "What you sell (NAICS)", "销售内容（NAICS）"), F("people", "Owners", "Officers, members or managers", "高管、成员或经理"), F("start", "Sales", "Start date and expected monthly taxable sales", "开始日期与预计月应税销售额")],
  },
  {
    id: "ca-edd-de1", form: "DE 1", title: B("Registration Form for Commercial Employers", "商业雇主登记表"),
    agency: B("California Employment Development Department", "加州就业发展局（EDD）"), level: "state", where: "CA", segments: ALL, needs: { employees: true }, method: "online", order: 60,
    how: B("Register in e-Services for Business within 15 days of paying over $100 in wages.", "支付工资超过 100 美元后 15 天内在 e-Services for Business 登记。"),
    url: "https://edd.ca.gov/en/payroll_taxes/save_time_and_register_online/", pdf: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/de1.pdf", info: "https://edd.ca.gov/en/payroll_taxes/step-3-register-for-a-payroll-tax-account/", takes: B("Mail-in registration takes about 10 to 14 days; online is faster.", "邮寄登记约需 10 至 14 天；网上登记更快。"), takesSource: "https://edd.ca.gov/en/payroll_taxes/step-3-register-for-a-payroll-tax-account/ (2026-10-09)", fee: 0, checked: "page", fields: [],
  },
  {
    id: "ca-abc", form: "Retail alcoholic beverage license (Type 41 on-sale beer and wine; Type 47 with spirits)", title: B("Alcoholic beverage license", "酒类销售执照"),
    agency: B("California Department of Alcoholic Beverage Control", "加州酒类饮料管理局"), level: "state", where: "CA", segments: ["restaurant", "retail"], needs: { alcohol: true }, method: "in_person", order: 71,
    // re-read on ABC's own FAQ 2026-10-18: a Type 41 is "On-Sale Beer & Wine – Eating Place"; on-sale general (Type 47)
    // licenses are limited by county population, which is why many are bought by transfer; ABC's own figure for the
    // investigation is 55 to 65 days, never under 30 (the 3-to-6-month figure was San Francisco's guide, for the whole
    // process). The notice is posted at the premises for 30 days.
    how: B("A restaurant serving beer and wine applies for a Type 41 (on-sale beer and wine, eating place); spirits take a Type 47, whose number is capped by county population, so many are bought from an existing holder by transfer. The notice of application is posted at the premises for 30 days.", "供应啤酒和葡萄酒的餐厅申请 41 类执照（堂饮啤酒和葡萄酒，餐饮场所）；含烈酒须申请 47 类，其数量按县人口设上限，因此多数须向现有持照人受让。申请公告须在场所张贴 30 天。"),
    url: "https://www.abc.ca.gov", info: "https://www.abc.ca.gov/licensing/frequently-asked-questions",
    fee: null, feeNote: B("Set by ABC for the license type and county.", "按执照类型和所在县由酒类管理局核定。"), // ABC's own pages give two figures (read 2026-11-09, growth PR #33; the founder chose to quote both): the FAQ says
    // 55 to 65 days for the investigation; the License Application Requirements page says most investigations take 45 to
    // 50 days and an original license averages about 90 days. takesDays stays on the FAQ's figure. The second page:
    // https://www.abc.ca.gov/licensing/apply-for-a-new-license/license-application-requirements/
    takes: B("ABC's FAQ puts the investigation at about 55 to 65 days, and the license can't issue in under 30; its application requirements page says most investigations take 45 to 50 days and an original license averages about 90 days. San Francisco's guide plans 3 to 6 months for the whole process.", "酒类管理局常见问题称调查约需 55 至 65 天，且不少于 30 天不得发证；其申请要求页面称多数调查需 45 至 50 天，新执照平均约 90 天。旧金山指南建议整个流程预留 3 至 6 个月。"), takesDays: 65,    takesSource: "https://www.abc.ca.gov/licensing/frequently-asked-questions (2026-10-18)", checked: "page", fields: [],
    proof: { quote: "Most investigations take approximately 55-65 days, and by law the license cannot be issued for a minimum of 30 days.", checked: "2026-10-18", read: "https://www.abc.ca.gov/licensing/frequently-asked-questions" },
    // ABC's license fees page gives the fee as yearly (read 2026-12-13): the first year's fee keeps the license active
    // "for approximately one year from the date of issuance", and the renewal notice comes "prior to the license
    // expiration date"; no page gives a day, so no date is read from this line and Odelia asks for the one printed
    // on the license
    renews: B("Every year, by the date printed on the license.", "每年续期，日期以执照所印为准。"),
    renewsProof: { quote: "Annual fees are charged each year and must be paid to keep a license active for the following year.", read: "https://www.abc.ca.gov/licensing/license-fees/", checked: "2026-12-13" },
    plain: B("The state license to sell or serve alcohol. It takes months, so it's filed early.", "州政府发放的酒类销售或供应执照。办理需要数月，要尽早申请。"),
  },
  {
    id: "ca-sb54", form: "SB 54 producer registration", title: B("Packaging producer registration (EPR)", "包装生产者登记（生产者延伸责任）"),
    agency: B("CalRecycle, through Circular Action Alliance", "加州资源回收局（经 Circular Action Alliance）"), level: "state", where: "CA", segments: ["seller", "retail", "restaurant"], needs: { imports: true }, method: "portal", order: 47,
    how: B("A producer of packaged goods sold in California applies to participate in Circular Action Alliance's plan, submits an independent producer application, or obtains a small producer exemption; CalRecycle's PEPRS portal or the PRO takes the registration and the reports.",
      "在加州销售包装商品的生产者须申请加入 Circular Action Alliance 的计划、提交独立生产者申请，或取得小型生产者豁免；登记和申报通过加州资源回收局的 PEPRS 系统或生产者责任组织提交。"),
    url: "https://calrecycle.ca.gov/packaging/packaging-epr/producerguidance/", info: "https://calrecycle.ca.gov/packaging/packaging-epr/producerguidance/", fee: null, checked: "page", fields: [],
    plain: B("California's packaging law (SB 54): the brand joins the producer organization, applies on its own, or claims the small producer exemption.", "加州包装法（SB 54）：品牌加入生产者组织、单独申请，或申请小型生产者豁免。"),
    // read 2026-10-21 with curl (the furniture set's second pass); the typo "Actional" is CalRecycle's own
    proof: { quote: "Producers must apply to participate in the PRO (Circular Actional Alliance) plan, submit an independent producer application, or obtain a small producer exemption.", checked: "2026-10-21", read: "https://calrecycle.ca.gov/packaging/packaging-epr/producerguidance/" },
  },
  {
    id: "ca-prop65", form: "Proposition 65 warnings (no filing)", title: B("Proposition 65 warning labels", "65 号提案警示标签"),
    agency: B("California Office of Environmental Health Hazard Assessment", "加州环境健康危害评估办公室"), level: "state", where: "CA", segments: ["seller", "retail"], method: "none", order: 93,
    how: B("Nothing is filed. Businesses with 10 or more employees warn before exposing Californians to listed chemicals, including online at checkout.", "无需申报。雇员 10 人以上的企业在让加州消费者接触列名化学物质前须给出警示，网上销售也需在结账处提示。"),
    url: "https://www.p65warnings.ca.gov/business-resources/frequently-asked-questions-businesses", info: "https://www.p65warnings.ca.gov/", fee: 0, checked: "page", fields: [],
  },

  /* ------------------------ Los Angeles city/county ------------------------ */
  {
    id: "la-btrc", form: "Business Tax Registration Certificate (BTRC)", title: B("City of Los Angeles business tax registration", "洛杉矶市营业税登记证"),
    agency: B("City of Los Angeles Office of Finance", "洛杉矶市财政办公室"), level: "city", where: "LA", segments: ALL, method: "online", order: 22,
    how: B("Register online within 30 days of starting business in the city.", "在市内开业后 30 天内在线登记。"),
    url: "https://finance.lacity.gov/register-new-business", info: "https://finance.lacity.gov/tax-education/new-business-registration/how-register-btrc", takes: B("Temporary certificate issued immediately; permanent one mailed in 4 to 6 weeks.", "临时证书即时发放；正式证书 4 至 6 周内寄出。"), takesSource: "https://finance.lacity.gov/tax-education/new-business-registration/how-register-btrc (2026-10-09)", fee: null, feeNote: B("Tax depends on the business class and gross receipts.", "税额取决于业务类别和营业总额。"), renews: B("Renew every year.", "每年续期。"), checked: "page", fields: [],
  },
  {
    id: "lac-plan-check", form: "Retail Food Facility Plan Review Service Request (Rev 11/2025)", title: B("Food facility plan check", "食品设施图纸审查"),
    agency: B("Los Angeles County Department of Public Health, Environmental Health", "洛杉矶县公共卫生局环境卫生处"), level: "county", where: "LAC", segments: ["restaurant", "retail"], needs: { buildout: true }, needsBy: { retail: { food: true } }, method: "portal", order: 50,
    how: B("Submit plans before building out; approval comes before the public health permit.", "装修施工前提交图纸，获批后才能申请公共卫生许可证。"),
    url: "http://publichealth.lacounty.gov/eh/i-want-to/submit-electronic-plan.htm", pdf: "http://publichealth.lacounty.gov/eh/docs/inspection/retail-food-facility-plan-review-service-request.pdf", info: "http://publichealth.lacounty.gov/eh/inspection/retail-plan-check.htm", takes: B("Plan review within 20 working days.", "图纸审核在 20 个工作日内完成。"), takesSource: "http://publichealth.lacounty.gov/eh/docs/retailplanchecknew.pdf (2026-10-09)", fee: null, checked: "page",
    fields: [
      F("request_date", "Date of Request", "Date of request", "申请日期"),
      F("contact", "Person Submitting: Name", "Person submitting the plans (receives the returned plans)", "提交图纸的人（接收退回的图纸）"),
      F("contact_title", "Person Submitting: Title", "Title of the person submitting", "提交人职务"),
      F("contact_phone", "Person Submitting: Phone #", "Phone of the person submitting", "提交人电话"),
      F("contact_email", "Person Submitting: Email", "Email of the person submitting", "提交人电子邮箱"),
      F("site", "Food Facility Information: Business Name/DBA, Address", "Food facility name (DBA) and address", "食品设施名称（DBA）及地址"),
      F("facility_phone", "Food Facility Information: Phone #", "Food facility phone", "食品设施电话"),
      F("facility_email", "Food Facility Information: Email", "Food facility email", "食品设施电子邮箱"),
      F("owner", "Business Owner/Corporation Name", "Business owner or corporation name", "业主或公司名称"),
      F("owner_phone", "Business Owner: Phone #", "Owner's phone", "业主电话"),
      F("owner_address", "Business Owner: Address", "Owner's address", "业主地址"),
      F("owner_email", "Business Owner: Email", "Owner's email", "业主电子邮箱"),
      F("scope", "Section 1", "Type of plan review", "图纸审查类型", ["Review of NEW construction plans for a food facility", "Review of REMODELING plans for an existing food facility", "Existing food facility, new owner", "Review of Fire Rebuild Plans for a food facility"]),
      F("built_before_2004", "Section 2", "Was the food facility constructed before 1/1/2004?", "该食品设施是否建于 2004 年 1 月 1 日之前？", ["Yes", "No"]),
      F("prepackaged_only", "Section 2", "Prepackaged foods only?", "是否仅销售预包装食品？", ["Yes", "No"]),
      F("reusable_tableware", "Section 2", "Does the facility have re-usable tableware?", "设施是否使用可重复使用的餐具？", ["Yes", "No"]),
      F("common_restroom", "Section 2", "Does the facility have a common-use restroom?", "设施是否有共用洗手间？", ["Yes", "No"]),
      F("common_janitorial", "Section 2", "Does the facility have a common-use janitorial facility?", "设施是否有共用清洁间？", ["Yes", "No"]),
      F("php_number", "For Remodeling Only", "Current Public Health Permit/License number (remodels only)", "现有公共卫生许可证编号（仅限改建）"),
      F("remodel_operation", "For Remodeling Only", "Open or closed during the remodel (remodels only)", "改建期间是否继续营业（仅限改建）", ["The Facility will remain open during remodeling", "The Facility will remain closed during remodeling"]),
      F("remodel_scope", "For Remodeling Only", "Scope of the remodel (remodels only)", "改建范围说明（仅限改建）"),
      F("square_footage", "Section 3", "Facility type and size (fee line)", "设施类型与面积（收费档）", ["Restaurant/Caterer - NEW: 500 Sq. Ft. or less - $1,044.00", "Restaurant/Caterer - NEW: 501 - 1,999 Sq. Ft. - $1,530.00", "Restaurant/Caterer - Remodel: 501 - 1,999 Sq. Ft. - $1,530.00", "Restaurant/Caterer - NEW: 2,000 - 3,999 Sq. Ft. - $1,865.00", "Restaurant/Caterer - Remodel: 2,000 - 3,999 Sq. Ft. - $1,865.00", "Restaurant/Caterer - NEW: 4,000 - 9,999 Sq. Ft. - $2,276.00", "Restaurant/Caterer - Remodel: 4,000 - 9,999 Sq. Ft. - $2,276.00", "Restaurant/Caterer - NEW: 10,000 Sq. Ft. or more - $2,723.00", "Restaurant/Caterer - Remodel: 10,000 Sq. Ft. or more - $2,723.00", "Restaurant/Caterer - Remodel: 300 Sq. Ft. or less - $315.00", "Restaurant/Caterer - Remodel: 301 - 500 Sq. Ft. - $1,044.00", "Food Market - NEW: 25 - 50 Sq. Ft. - $858.00", "Food Market - NEW: 51 - 1,999 Sq. Ft. - $1,119.00", "Food Market - NEW: 2,000 - 5,999 Sq. Ft. - $1,232.00", "Food Market - Remodel: 2,000 - 5,999 Sq. Ft. - $1,232.00", "Food Market - Remodel: 300 Sq. Ft. or less - $315.00", "Food Market - Remodel: 301 - 1,999 Sq. Ft. - $1,119.00"]),
    ], attach: [B("Scaled floor plan, equipment and finish schedules", "按比例绘制的平面图、设备与装修清单"), B("Menu", "菜单")],
  },
  {
    id: "lac-health-permit", form: "Public Health Permit/License Application", title: B("Public health permit (food facility)", "公共卫生许可证（食品设施）"),
    agency: B("Los Angeles County Department of Public Health, Environmental Health", "洛杉矶县公共卫生局环境卫生处"), level: "county", where: "LAC", segments: ["restaurant", "retail"], needsBy: { retail: { food: true } }, method: "pdf_mail", order: 76,
    how: B("Apply after plan approval and before opening; an inspector visits first.", "图纸获批后、开业前申请，需先通过现场检查。"),
    url: "http://publichealth.lacounty.gov/eh/docs/permit/Public-Health-Permit-License-Application.pdf", pdf: "http://publichealth.lacounty.gov/eh/docs/permit/Public-Health-Permit-License-Application.pdf", info: "http://publichealth.lacounty.gov/eh/inspection/how-to-obtain-restaurant-food-facility-permit.htm", fee: null, renews: B("Every year by June 30.", "每年 6 月 30 日前。"),
    // the county's own notice (2021, on deferring that year's invoices) states the standing rule; its payments page bills each fiscal year the same way
    renewsProof: { quote: "Each year, businesses are required to renew their annual health permit by June 30.", read: "https://publichealth.lacounty.gov/eh/posts/2021/07/29/annual-invoicing-deferred-sept-30-2021.htm", checked: "2026-12-05" }, checked: "page",
    fields: [
      F("application_date", "Date of Application", "Date of application", "申请日期"),
      F("first_operation_date", "First Date of Operation", "First date of operation", "首次营业日期"),
      F("application_type", "Select One", "New business or change of ownership", "新开业或所有权变更", ["New Business", "Change of Ownership"]),
      F("business_type", "Business Type", "Business type (one application per type)", "业务类型（每种类型须单独申请）", ["Food Facility", "Mobile Food Facility", "Shared Kitchen Complex", "Vending Machine", "Certified Farmers Market", "Other"]),
      F("business_name", "Legal Name of Business (DBA)", "Business name (DBA)", "营业名称（DBA）"),
      F("business_address", "Business Street Address, Unit, City, Zip", "Business address", "营业地址"),
      F("business_phone", "Phone", "Business phone", "营业电话"),
      F("business_email", "Email Address (for Reports & Communications)", "Business email (inspection reports are sent here)", "营业电子邮箱（检查报告发送至此）"),
      F("website", "Website address", "Website (N/A if none)", "网站（如无请填 N/A）"),
      F("open_time", "Hours of Operation: Open", "Opening time", "开门时间", undefined, B("One time for every day, or seven times Mon to Sun separated by semicolons (Closed for a day off); 24 hours if always open.", "每天相同则填一个时间，否则按周一至周日填七个时间并以分号分隔（休息日填 Closed）；全天营业填 24 hours。")),
      F("close_time", "Hours of Operation: Closed", "Closing time", "打烊时间", undefined, B("One time for every day, or seven times Mon to Sun separated by semicolons.", "每天相同则填一个时间，否则按周一至周日填七个时间并以分号分隔。")),
      F("ownership_type", "Ownership Information: Type", "Type of ownership", "所有权类型", ["Individual/Sole Proprietorship", "Partnership", "LP", "LLP", "Corporation", "LLC"]),
      F("owner1", "Owner 1: Name", "Owner 1 (the person, or the company for an LLC or corporation)", "所有人 1（个人，或 LLC/公司名称）"),
      F("owner1_phone", "Owner 1: Phone", "Owner 1 phone", "所有人 1 电话"),
      F("owner1_email", "Owner 1: Email", "Owner 1 email", "所有人 1 电子邮箱"),
      F("owner2", "Owner 2", "Owner 2, if any (name, phone, email)", "所有人 2（如有；姓名、电话、电子邮箱）"),
      F("emergency_contact", "Emergency Contact: Name", "Emergency contact name", "紧急联系人姓名"),
      F("emergency_phone", "Emergency Contact: Phone", "Emergency contact phone", "紧急联系人电话"),
      F("emergency_email", "Emergency Contact: Email", "Emergency contact email", "紧急联系人电子邮箱"),
      F("billing_address", "Billing Information", "Billing address (or same as the business address)", "账单地址（或与营业地址相同）"),
      F("print_name", "Print Name", "Name of the person signing", "签署人姓名"),
      F("signer_title", "Title", "Title of the person signing", "签署人职务"),
    ],
  },
  {
    id: "la-ladbs", form: "Application for Building Permit and Certificate of Occupancy", title: B("Building permit and Certificate of Occupancy", "建筑许可证与占用证"),
    agency: B("Los Angeles Department of Building and Safety", "洛杉矶建筑与安全局（LADBS）"), level: "city", where: "LA", segments: ["restaurant", "retail", "warehouse"], needs: { buildout: true }, method: "portal", order: 52,
    how: B("Tenant improvements and changes of use go through plan check; a new use gets a new Certificate of Occupancy.", "租户装修和用途变更需图纸审查；新用途需取得新的占用证。"),
    url: "https://dbs.lacity.gov/services/plan-review-permitting/building-permits", info: "https://dbs.lacity.gov/services/plan-review-permitting/building-permits", takes: B("Plans are returned within weeks, depending on workload.", "图纸视工作量在数周内返还。"), takesSource: "https://dbs.lacity.gov/services/plan-review-permitting/plan-check-permit/regular-plan-check (2026-10-09)", fee: null, checked: "page", fields: [],
  },
  {
    id: "la-alcohol-cup", form: "Conditional Use Permit for alcohol sales", title: B("Conditional use permit to sell alcohol", "酒类销售有条件使用许可"),
    agency: B("Los Angeles Department of City Planning", "洛杉矶市规划局"), level: "city", where: "LA", segments: ["restaurant", "retail"], needs: { alcohol: true }, method: "in_person", order: 70,
    how: B("The city's restaurant checklist requires a Conditional Use Permit from City Planning to serve alcohol, alongside the state ABC license; it usually takes at least 4 to 5 months.", "洛杉矶市餐厅清单要求供应酒类须向市规划局申请有条件使用许可，并另取得州酒类执照；通常至少需要 4 至 5 个月。"),
    url: "https://planning.lacity.gov", info: "https://business.lacity.gov/sites/g/files/wph1606/files/2021-02/Restaurant_Bar%20Checklist_0.pdf",
    fee: null, takes: B("Typically at least 4 to 5 months.", "通常至少 4 至 5 个月。"), takesDays: 150, takesSource: "https://business.lacity.gov/sites/g/files/wph1606/files/2021-02/Restaurant_Bar%20Checklist_0.pdf (2026-10-18)", checked: "page", fields: [],
    plain: B("Los Angeles's own zoning approval to sell alcohol at the address, on top of the state license.", "洛杉矶市对该地址销售酒类的分区批准，州执照之外另需办理。"),
  },
  {
    id: "la-lafd-ops", form: "LAFD operational fire permits", title: B("Fire permits for high-piled storage and hazardous materials", "高堆货物与危险品消防许可证"),
    agency: B("Los Angeles Fire Department, Fire Prevention Bureau", "洛杉矶消防局防火处"), level: "city", where: "LA", segments: ["warehouse", "retail"], needs: { hazmat: true }, method: "portal", order: 78,
    how: B("Needed when storage or batteries cross fire code thresholds; inspected before issue.", "储存或电池数量超过消防规范门槛时需要，发证前检查。"),
    url: "https://lafd.org/operational-fire-permits", info: "https://lafd.org/operational-fire-permits", renews: B("Every year.", "每年续期一次。"), fee: null, checked: "page", fields: [],
  },
  {
    id: "la-cupa-hmbp", form: "Hazardous Materials Business Plan (CERS)", title: B("Hazardous materials business plan", "危险品业务计划"),
    agency: B("Los Angeles Fire Department CUPA", "洛杉矶消防局 CUPA"), level: "city", where: "LA", segments: ["warehouse"], needs: { hazmat: true }, method: "portal", order: 79,
    how: B("Filed in the California Environmental Reporting System when stored materials reach reporting amounts.", "储存量达到申报标准时在加州环境报告系统（CERS）提交。"),
    url: "https://lafd.org/fire-prevention/cupa/hazardous-materials", info: "https://lafd.org/hmbp-threshold-reporting-guidance", fee: null, renews: B("Certify every year.", "每年认证。"), checked: "page", fields: [],
  },

  /* -------------------------------- Texas -------------------------------- */
  {
    id: "tx-205", form: "Form 205", title: B("Certificate of Formation (Texas LLC)", "成立证书（德州 LLC）"),
    agency: B("Texas Secretary of State", "德州州务卿"), level: "state", where: "TX", segments: ALL, needs: { newEntity: true }, method: "online", order: 12,
    how: B("Filed online in SOSDirect, or by mail or fax.", "通过 SOSDirect 在线提交，也可邮寄或传真。"),
    url: "https://www.sos.texas.gov/sites/default/files/form-library/documents/205_boc_1.pdf", pdf: "https://www.sos.texas.gov/sites/default/files/form-library/documents/205_boc_1.pdf", info: "https://www.sos.texas.gov/business/form-205-instructions", takes: B("No standard time published; paid expedited service typically takes 2 to 3 business days.", "未公布标准处理时间；付费加急服务通常需 2 至 3 个工作日。"), takesSource: "https://www.sos.texas.gov/business/fee-schedule/texas-express (2026-12-03)", fee: 300, checked: "page",
    fields: [F("name", "Article 1", "Entity name", "实体名称"), F("agent", "Article 2", "Registered agent and Texas registered office", "注册代理人与德州注册办公室"), F("gov", "Article 3", "Governing authority: managers or members, with names and addresses", "管理方式：经理或成员，及其姓名地址"), F("purpose", "Article 4", "Purpose", "经营目的"), F("organizer", "Organizer", "Organizer name and address", "组织人姓名与地址")],
  },
  {
    id: "tx-304", form: "Form 304", title: B("Application for Registration of a Foreign LLC", "外州/外国 LLC 注册申请"),
    agency: B("Texas Secretary of State", "德州州务卿"), level: "state", where: "TX", segments: ALL, needs: { foreignEntity: true }, method: "online", order: 12,
    how: B("Filed in SOSDirect; the application itself states that the company exists as a valid foreign filing entity, and the instructions ask for no certificate with it.", "通过 SOSDirect 提交；申请表本身即声明公司为有效的外州申报实体，填表说明未要求另附存续证明。"),
    url: "https://www.sos.texas.gov/sites/default/files/form-library/documents/304_boc_1.pdf", pdf: "https://www.sos.texas.gov/sites/default/files/form-library/documents/304_boc_1.pdf", info: "https://www.sos.texas.gov/business/form-304-instructions", takes: B("No standard time published; paid expedited service typically takes 2 to 3 business days.", "未公布标准处理时间；付费加急服务通常需 2 至 3 个工作日。"), takesSource: "https://www.sos.texas.gov/business/fee-schedule/texas-express (2026-12-03)", fee: 750, checked: "page", fields: [],
  },
  {
    id: "tx-503", form: "Form 503", title: B("Assumed Name Certificate (DBA)", "假定名称证书（DBA）"),
    agency: B("Texas Secretary of State", "德州州务卿"), level: "state", where: "TX", segments: ALL, method: "online", order: 14,
    how: B("Filed when the store trades under a name other than the legal name.", "门店使用与法定名称不同的名称经营时提交。"),
    url: "https://www.sos.texas.gov/sites/default/files/form-library/documents/503_boc_1.pdf", pdf: "https://www.sos.texas.gov/sites/default/files/form-library/documents/503_boc_1.pdf", info: "https://www.sos.texas.gov/business/form-503-instructions", takes: B("No standard time published; paid expedited service typically takes 2 to 3 business days.", "未公布标准处理时间；付费加急服务通常需 2 至 3 个工作日。"), takesSource: "https://www.sos.texas.gov/business/fee-schedule/texas-express (2026-12-03)", fee: 25, renews: B("Valid up to 10 years.", "最长有效 10 年。"), checked: "page", fields: [],
  },
  {
    id: "tx-ap201", form: "AP-201", title: B("Texas Sales and Use Tax Permit Application", "德州销售与使用税许可证申请"),
    agency: B("Texas Comptroller of Public Accounts", "德州审计长办公室"), level: "state", where: "TX", segments: ALL, unless: ["untaxed"], method: "online", order: 20,
    how: B("Apply online in eSystems before your first sale; one permit for each location.", "首笔销售前通过 eSystems 在线申请，每个门店一张。"),
    url: "https://comptroller.texas.gov/taxes/permit/", info: "https://comptroller.texas.gov/taxes/permit/", renews: B("Does not expire.", "永久有效，无需续期。"), takes: B("Permit arrives in about 2 to 3 weeks.", "约 2 至 3 周收到许可证。"), takesSource: "https://comptroller.texas.gov/taxes/permit/ (2026-10-09)", fee: 0, feeNote: B("Free. A security may be required.", "免费，可能需要缴纳担保金。"), checked: "page", fields: [],
  },
  {
    id: "tx-franchise", form: "Franchise Tax Report and Public Information Report (05-102)", title: B("Franchise tax annual report", "特许经营税年度报告"),
    agency: B("Texas Comptroller of Public Accounts", "德州审计长办公室"), level: "state", where: "TX", segments: ALL, method: "online", order: 89,
    how: B("Filed every year by May 15, even when no tax is due.", "每年 5 月 15 日前申报，即使无需缴税。"),
    url: "https://comptroller.texas.gov/taxes/franchise/", info: "https://comptroller.texas.gov/taxes/franchise/", fee: 0, renews: B("Every year by May 15.", "每年 5 月 15 日前。"), checked: "page", fields: [],
  },
  {
    id: "tx-twc", form: "Employer registration (unemployment tax)", title: B("Unemployment tax account", "失业保险税账户"),
    agency: B("Texas Workforce Commission", "德州劳动力委员会"), level: "state", where: "TX", segments: ALL, needs: { employees: true }, method: "online", order: 60,
    how: B("Register online once you pay wages in Texas.", "在德州支付工资后在线登记。"),
    url: "https://www.twc.texas.gov/services/register-tax", info: "https://www.twc.texas.gov/services/register-tax", takes: B("Account number issued instantly online.", "网上登记后即时获得账号。"), takesSource: "https://www.twc.texas.gov/services/register-tax (2026-10-09)", fee: 0, checked: "page", fields: [],
  },

  {
    id: "tx-food-manager", form: "Certified Food Manager certificate (DSHS-licensed exam)", title: B("Certified food manager", "注册食品经理"),
    agency: B("Texas Department of State Health Services", "德州卫生服务部"), level: "state", where: "TX", segments: ["restaurant"], needs: { food: true }, method: "online", order: 40,
    how: B("At least one manager passes an exam from a DSHS-licensed certified food manager program. Local health departments require a certified food manager on site whenever the place is open.", "至少一名经理通过德州卫生服务部认可的注册食品经理考试。当地卫生部门要求营业期间始终有一名注册食品经理在场。"),
    url: "https://www.dshs.texas.gov/food-managers", info: "https://www.dshs.texas.gov/food-managers",
    fee: null, feeNote: B("Set by the exam provider.", "由考试机构定价。"), renews: B("Every 5 years.", "每 5 年。"), checked: "page", fields: [],
  },
  {
    id: "tx-food-handler", form: "Accredited food handler course (each food employee)", title: B("Food handler certificates for staff", "员工食品从业人员证书"),
    agency: B("Texas Department of State Health Services", "德州卫生服务部"), level: "state", where: "TX", segments: ["restaurant"], needs: { food: true, employees: true }, method: "online", order: 42,
    how: B("Every employee who works with unpackaged food, equipment or food-contact surfaces finishes an accredited food handler course within 30 days of hire. Certified food managers are exempt.", "凡接触未包装食品、设备或食品接触面的员工，须在入职 30 天内完成经认可的食品从业人员课程。注册食品经理可免。"),
    url: "https://www.dshs.texas.gov/food-handlers", info: "https://www.dshs.texas.gov/food-handlers/faq.aspx",
    fee: null, feeNote: B("Set by each accredited course.", "由各认可课程定价。"), renews: B("Valid to the date on the card, or 2 years if none.", "有效期以证书所载为准；未载明的为 2 年。"), checked: "page", fields: [],
  },

  /* -------------------------------- Houston -------------------------------- */
  {
    id: "hou-co", form: "Certificate of Occupancy (HPW Code 1106)", title: B("Certificate of Occupancy", "占用证"),
    agency: B("City of Houston, Houston Permitting Center", "休斯顿市许可中心"), level: "city", where: "HOU", segments: ["restaurant", "retail", "warehouse"], method: "pdf_mail", order: 54,
    how: B("Form CE-1045-A, emailed to Occupancy Inspections (Occupancy.Inspections@houstontx.gov); iPermits is only for paying afterwards. Needed for a new tenant use or change of use inside city limits.", "填写 CE-1045-A 表，电邮至占用检查科（Occupancy.Inspections@houstontx.gov）；iPermits 仅用于事后缴费。市内新租户用途或用途变更时需要。"),
    url: "https://www.houstonpermittingcenter.org/hpwcode1106", pdf: "https://www.houstonpermittingcenter.org/media/941/download", info: "https://www.houstonpermittingcenter.org/hpwcode1106", fee: null, checked: "page", fields: [],
  },
  {
    id: "hou-sign", form: "On-premises sign permit (HPW Code 1112)", title: B("Sign permit", "招牌许可证"),
    agency: B("City of Houston, Sign Administration", "休斯顿市招牌管理处"), level: "city", where: "HOU", segments: STORES, needs: { signage: true }, method: "portal", order: 80,
    how: B("Filed with the Houston Permitting Center before the sign goes up.", "安装招牌前向休斯顿许可中心提交。"),
    url: "https://www.houstonpermittingcenter.org/hpwcode1112", pdf: "https://www.houstonpermittingcenter.org/media/6006/download", info: "https://houstonpermittingcenter.org/building-code-enforcement/sign-administration", renews: B("Every year.", "每年续期一次。"), takes: B("About 4 to 11 business days.", "约 4 至 11 个工作日。"), takesSource: "https://www.houstonpermittingcenter.org/hpwcode1112 (2026-10-09)", fee: null, checked: "page", fields: [],
  },
  {
    id: "hou-buildout", form: "Buildout Permit (HPW Code 1148)", title: B("Buildout permit (building permit for the space)", "装修许可证（场所建筑许可）"),
    agency: B("City of Houston, Houston Permitting Center", "休斯顿市许可中心"), level: "city", where: "HOU", segments: ["restaurant", "retail", "warehouse"], needs: { buildout: true }, method: "portal", order: 52,
    how: B("For building out empty space in a commercial building: plan review and inspections, with the Fire Marshal and the Health Department reviewing where the work calls for it. The permit stays on site until final approval.", "适用于商业建筑内空置场所的装修：须经图纸审查和检查，视工程需要由消防署和卫生局审查。许可证须留在现场直至最终验收。"),
    url: "https://www.houstonpermittingcenter.org/hpwcode1148", info: "https://www.houstonpermittingcenter.org/hpwcode1148",
    fee: null, feeNote: B("A $33.56 admin fee plus the city fee schedule's permit and plan review fees.", "33.56 美元行政费，另按市收费表缴纳许可费和图纸审查费。"), checked: "page", fields: [],
    plain: B("The city's permit to build out the space, reviewed and inspected before you open.", "市政府的场所装修许可，开业前须经审查和检查。"),
  },
  {
    id: "hou-plan-review", form: "Food establishment plan review", title: B("Food establishment plan review", "食品场所图纸审查"),
    agency: B("Houston Health Department", "休斯顿卫生局"), level: "city", where: "HOU", segments: ["restaurant", "retail"], needs: { buildout: true }, needsBy: { retail: { food: true } }, method: "portal", order: 50,
    how: B("Submit plans before building or remodeling a food establishment.", "新建或改建食品场所前提交图纸。"),
    url: "https://www.houstonhealth.org/food-permits/opening-food-establishment", info: "https://www.houstonhealth.org/food-permits/opening-food-establishment", takes: B("No standard time published; expedited review in 1 to 2 business days.", "未公布标准处理时间；加急审核需 1 至 2 个工作日。"), takesSource: "https://www.houstonhealth.org/media/4206/download (2026-10-09)", fee: null, checked: "page", fields: [],
  },
  {
    id: "hou-food-dealer", form: "Food Dealer permit (HHD1003)", title: B("Food dealer permit", "食品经营许可证"),
    agency: B("Houston Health Department", "休斯顿卫生局"), level: "city", where: "HOU", segments: ["restaurant", "retail"], needsBy: { retail: { food: true } }, method: "pdf_mail", order: 76,
    how: B("The operating permit, issued after plan review and inspection. The application is emailed to Food-COO@houstontx.gov.", "经营许可证，图纸审查和检查合格后发放。申请表电邮至 Food-COO@houstontx.gov。"),
    url: "https://www.houstonpermittingcenter.org/hhd1003", pdf: "https://www.houstonhealth.org/media/14901/download", info: "https://www.houstonpermittingcenter.org/hhd1003", takes: B("Up to 15 business days.", "最多 15 个工作日。"), takesSource: "https://www.houstonpermittingcenter.org/hhd1003 (2026-10-09)", fee: null, renews: B("Every year.", "每年。"), checked: "page", fields: [],
  },
  {
    id: "hou-fire", form: "Fire prevention permits", title: B("Fire permits for hazardous materials and high-piled storage", "危险品与高堆货物消防许可证"),
    agency: B("Houston Fire Department, Fire Marshal's Office", "休斯顿消防局消防署"), level: "city", where: "HOU", segments: ["warehouse", "retail"], needs: { hazmat: true }, method: "in_person", order: 78,
    how: B("Needed when storage or batteries cross fire code thresholds.", "储存或电池数量超过消防规范门槛时需要。"),
    url: "https://www.houstontx.gov/fire/formsandpermits", info: "https://www.houstonpermittingcenter.org/fire-marshal-office", renews: B("Every year.", "每年续期一次。"), fee: null, checked: "page", fields: [],
  },
];

FORMS.push(...WORLD_FORMS, ...LOCAL_US, ...MORE_US, ...MARKETS_US, ...BEACHHEAD, ...TOP_CITIES, ...FURNITURE_FORMS, ...US_GAPS, ...INTL_FORMS, ...FINISH_FORMS, ...SECTOR_FORMS, ...TRADE_FORMS, ...EXPANSION_FORMS, ...MACAU_FORMS, ...HKMO_FORMS, ...VERIFY_FORMS, ...NATIONS_FORMS);
// each region's state filings (src/forms/states), one line each
FORMS.push(...MIDATLANTIC_FORMS);
FORMS.push(...VISA_FORMS, ...VISA_PORTAL_FORMS);   // the agency's own form for a visa route (src/forms/visa.ts): reference only, opened by picking a visa
FORMS.push(...PLAINS_FORMS);
FORMS.push(...WEST_FORMS);
FORMS.push(...MIDWEST_FORMS);
FORMS.push(...NEWENGLAND_FORMS);
FORMS.push(...SOUTH_FORMS);
FORMS.push(...PRODUCT_FORMS);

/** A step that isn't a filing Placetta makes for the business: insurance bought from an insurer (workers' compensation)
 *  or a certificate a person earns with a course or an exam (food handler cards, the food protection or food safety
 *  manager certificate, allergen awareness training). It stays in the plan as the owner's step. */
const STAFF_CERT = /food handler|food (protection|safety|service)? ?manager|manager (food|certification)|food protection certificate|allergen awareness|食品处理员|食品(保护|安全)?经理|过敏原/i;
export function selfStep(f: Pick<OfficialForm, "method" | "title" | "form"> | undefined): "certificate" | "insurance" | undefined {
  if (!f) return undefined;
  if (f.method === "insurer" || /workers'? comp/i.test(`${f.title.en} ${f.form}`)) return "insurance";
  if (STAFF_CERT.test(`${f.title.en} ${f.form}`)) return "certificate";
  return undefined;
}

/* County steps are filed under the county (src/forms/usplace.ts), not the city they were first researched for, so every
   city in the county gets them: Alameda County's food permits apply in Fremont as in Oakland, King County's in Bellevue
   as in Seattle, the Southern Nevada Health District's in Henderson as in Las Vegas. */
const COUNTY_OF_FORM: Record<string, string> = {
  "ac-plan-check": "ALA", "ac-health-permit": "ALA", "oc-plan-check": "ORC", "oc-health-permit": "ORC", "sdc-plan-check": "SDC", "sdc-health-permit": "SDC",
  "sacc-plan-review": "SACC", "sacc-health-permit": "SACC", "kc-plan-review": "KC", "sea-food": "KC",
  "snhd-food-handler": "SNHD", "snhd-cfsm": "SNHD", "snhd-plan-review": "SNHD", "lv-food": "SNHD",
  "mc-plan-review": "MARI", "mc-food-permit": "MARI", "mc-food-handler": "MARI", "mult-plan-review": "MULT", "mult-food-license": "MULT",
  "fulton-plan-review": "FULC", "fulton-food-permit": "FULC", "hc-business-tax": "HILL", "ocfl-business-tax": "ORFL", "mdc-btr": "MDC",
};
for (const f of FORMS) if (COUNTY_OF_FORM[f.id]) f.where = COUNTY_OF_FORM[f.id];
/* A food truck or cart has no premises of its own (src/plan/preview.ts mobileFood): these steps are each issued for a
   building, its use, its land use or its lease, in their own words (the title, how it's filed, or the agency's sentence),
   so a truck's plan leaves them out and a restaurant's keeps them. Until Dec 9 a taco truck in Houston was told to get a
   Certificate of Occupancy, one in Amsterdam a catering permit "for the premises", one in Hong Kong a restaurant licence
   and a building safety certificate. Steps whose own words cover any business, or a vehicle too (a food business
   registration, a city's business licence, Oakland's zoning clearance "every business" gets), stay. test:lessons
   checks each one's words ("food truck:"). */
export const FIXED_PREMISES = new Set([
  // the United States: the certificate of occupancy or use for the space, and approvals tied to a fixed place
  "nyc-co", "nyc-paco", "hou-co", "dal-co", "aus-co", "sat-co", "ftw-co", "pla-co", "sl-co", "bos-co", "dc-co", "jc-co", "sdg-co", "alh-co", "pal-occupancy", "rock-occupancy", "phx-co",
  // Austin's pre-opening inspection is its fixed food establishment program's ("restaurants, convenience stores,
  // manufacturers"); a truck holds the state's Mobile Food Vending Permit, a booth the event's temporary food permit
  "aus-food-preopening",
  "mia-cu", "ffx-nonrup", "den-zoning", "sf-fire-assembly", "sf-formula-retail", "bos-cv", "bos-site", "la-alcohol-cup",
  // Europe: a permit for the premises, a building permit or change of use, a planning permit for the use
  "nl-exploitatie", "nl-brand", "gb-business-rates", "ie-dub-planning", "ie-ork-planning", "de-muc-bau", "de-ham-bau", "at-vie-betriebsanlage", "at-grz-betriebsanlage",
  "ch-zrh-baubewilligung", "ch-brn-baubewilligung", "pt-lis-utilizacao", "be-bru-urbanisme", "be-bru-horeca", "dk-cph-byggetilladelse", "dk-aar-byggetilladelse",
  "se-sto-bygglov", "se-got-bygglov", "fi-hel-build", "pl-waw-use", "tr-ist-imar-itfaiye",
  // the Gulf, Asia, Australia and the Americas: the premises' zoning, lease, building, fire and restaurant licences
  "ae-dxb-premises", "ae-auh-premises", "ae-shj-premises", "hk-ird-stamp-tenancy", "hk-bd-building-safety-ubw", "hk-fsd-fire-safety-certificate", "hk-fehd-restaurant",
  "hk-fehd-provisional-licence", "hk-fire-service-installations-annual", "mac-dsf-lease-notification", "mac-food-beverage", "cn-fire", "my-kul-licence", "mel-food-registration",
  "ca-tor-eating", "ca-mtl-occupation", "mx-cdmx-zonificacion", "mx-cdmx-vecinal", "mx-gdl-uso-suelo", "mx-cun-uso-suelo", "mx-spg-edificacion", "mx-zap-uso-suelo",
  "mx-qro-uso-suelo", "mx-tij-uso-suelo", "mx-pue-uso-suelo",
]);
for (const f of FORMS) if (FIXED_PREMISES.has(f.id) && !f.unless?.includes("mobile")) f.unless = [...(f.unless ?? []), "mobile"];
/** The US steps of FIXED_PREMISES, left out of the plan of a business run from the owner's own home in the US. A home
 *  kitchen's food is made and sold under the state's home food rules (a cottage food law): Texas's page says a local
 *  health department "may NOT regulate the production of food at a cottage food production operation". A commercial
 *  space's certificate of occupancy is for a commercial building: Houston's says "All commercial properties in the City
 *  of Houston are required to obtain and display a Certificate of Occupancy". Abroad a business at home is registered by
 *  each country's own rules, so nothing there changes yet (docs/FLOW-RUNS.md, open work). test:lessons checks that this
 *  is every US step of FIXED_PREMISES. */
export const HOME_LEFT_OUT = new Set(["nyc-co", "nyc-paco", "hou-co", "dal-co", "aus-co", "sat-co", "ftw-co", "pla-co", "sl-co", "bos-co", "dc-co", "jc-co", "sdg-co", "alh-co",
  "pal-occupancy", "rock-occupancy", "phx-co", "aus-food-preopening", "mia-cu", "ffx-nonrup", "den-zoning", "sf-fire-assembly", "sf-formula-retail", "bos-cv", "bos-site", "la-alcohol-cup"]);
for (const f of FORMS) if (HOME_LEFT_OUT.has(f.id) && !f.unless?.includes("home")) f.unless = [...(f.unless ?? []), "home"];
/** The states that issue their sales tax registration only to those who sell goods or a service they tax, and tax none
 *  of the services untaxedNeeds reads (legal, consulting, real estate, financial planning, translation, tutoring, tax
 *  returns, accounting), each on its revenue department's own page, read Dec 9: Indiana ("If you sell goods or tangible
 *  personal property, you must register"), Kansas (Pub. 1510 names "accounting", "consulting" and "legal services" "NOT
 *  TAXABLE"), Maine ("make regular sales of a tangible property or taxable services"), Michigan ("Individuals or
 *  businesses that sell tangible personal property to the final consumer need a sales tax license"), Minnesota ("If you
 *  sell only nontaxable items, you do not need to register for a sales tax account"), Missouri, Nebraska, Nevada
 *  ("consulting services ... are not subject to Sales Tax"), North Dakota, Ohio (ORC 5739.01 lists the services it
 *  taxes), Rhode Island, Tennessee and Wisconsin; and, read Dec 10, Arizona ("Arizona generally does not tax
 *  professional services", azdor.gov, and its employer registration is a step of its own, az-jt1) and Vermont ("Vermont
 *  sales tax applies to retail sales of tangible personal property" and enumerated charges: utilities, telecom, rentals,
 *  admissions, printing; 32 V.S.A. § 9771 as Legislative Counsel sets it out, and myVTax opens each tax as its own
 *  account), Idaho (IDAPA 35.01.02.011: the tax "does not apply to the sale of services except as stated in statute or
 *  rule", its example an attorney's will; tax.idaho.gov lists the taxable services: admissions, facility use, lodging,
 *  making or customizing goods, printing, prepared food, rentals) and Wyoming (its Department of Revenue's Sales Tax
 *  101, June 2023, lists "Professional services (accountants, tax preparers, engineers, doctors, attorneys, lawyers,
 *  consultants, teachers" as not taxable); Idaho's and Wyoming's employer registrations are steps of their own. Left as
 *  they were: the states whose one registration also opens the withholding or unemployment account (Illinois's REG-1,
 *  South Carolina's Retail License, Florida's, Georgia's, Massachusetts's ...), which a firm with staff still files,
 *  Connecticut and Iowa, which tax management consulting and investment counseling and so are decided by the service
 *  (untaxedNeeds, src/plan/preview.ts, and UNTAXED_BY_SERVICE below), New Jersey and DC, and Oklahoma,
 *  whose rules have lawyers and accountants collect sales tax on photocopying and fax (OAC 710:65-19-1, -192). */
export const UNTAXED_STATES = new Set(["AZ", "ID", "IN", "KS", "ME", "MI", "MN", "MO", "NE", "NV", "ND", "OH", "RI", "TN", "VT", "WI", "WY"]);
/** Those states' sales tax registrations, left out of an untaxed service's plan, and no generic row stands in for
 *  them (src/plan/preview.ts). Each registers sales tax alone: the state's withholding account is a step of its own
 *  (Arizona's, Idaho's, Indiana's, Kansas's, Michigan's, Minnesota's, Vermont's, Wisconsin's ...). test:lessons checks that this is every sales tax registration a
 *  retail plan in those states gets. */
export const UNTAXED_LEFT_OUT = new Set(["az-tpt", "id-ibr", "in-sales", "ks-kdor-sales", "me-mrs-sales", "mi-sales", "mn-tax", "mo-sales", "ne-dor-sales", "nv-tax", "nd-tax-sales",
  "oh-vendor", "oh-vendor-state", "ri-tax-permit", "tn-dor-sales", "vt-tax-sales", "wi-seller", "wy-sales-tax"]);
for (const f of FORMS) if (UNTAXED_LEFT_OUT.has(f.id)) f.unless = [...new Set([...(f.unless ?? []), "untaxed" as const, "untaxedNY" as const])];
/** Connecticut's and Iowa's sales tax permits, left out of the plan of a service that state doesn't tax: a law firm,
 *  a realtor, a translator or a tutor in Connecticut; any of them but a financial advisor in Iowa (untaxedNeeds). Each
 *  registers sales tax alone: ct-drs-withholding and ia-withholding are steps of their own. */
export const UNTAXED_BY_SERVICE: Record<string, "untaxedCT" | "untaxedIA"> = { "ct-drs-sales": "untaxedCT", "ia-sales": "untaxedIA" };
for (const f of FORMS) if (UNTAXED_BY_SERVICE[f.id]) f.unless = [...new Set([...(f.unless ?? []), UNTAXED_BY_SERVICE[f.id]])];
/** The states whose one tax registration opens both the sales tax and the withholding account, and which issue the
 *  sales tax part only to those who sell goods or a service they tax, each on its own page, read Dec 10: Colorado ("A
 *  license is not required for persons engaged exclusively in the business of selling commodities or services which are
 *  exempt from taxation", CR 0100; "In general, the tax does not apply to sales of services"), Illinois ("Illinois does
 *  not tax sales of service"), Massachusetts (its exempt services: "Accounting, Insurance, Legal and medical services"),
 *  Maryland ("You will need a sales and use tax license if you are required to collect sales and use tax on your sales
 *  of tangible personal property and taxable services", Form CRA), South Carolina ("If the service you are providing
 *  is not one of the specifically taxed services under Sales and Use Tax, then you would not need a Retail License"),
 *  Alabama ("Businesses which sell tangible personal property to the end user must register for an Alabama Sales Tax
 *  Account Number"; withholding: "If you are an employer with employees working in the state of Alabama, you must
 *  register"), Florida (a professional service is "not subject to tax pursuant to s. 212.08(7)(v), F.S.", TAA 25A-011;
 *  reemployment tax from a "Quarterly payroll of $1,500 or more", GT-300015) and Mississippi ("the law requires that a
 *  person have a sales tax permit before beginning or operating a business" that collects sales tax, and its list of
 *  taxed services, Miss. Code 27-65-23, names none of these).
 *  A law firm, a consultant or a tutor there that hires no one needs neither part, so the registration leaves its
 *  plan; with staff it keeps it for the withholding account. Not yet: Georgia, whose FAQ has a dealer register "regardless
 *  of whether all sales will be ... exempt", Utah, whose Pub 25 names "professional firms" among those that usually need
 *  a license, Louisiana, which taxes some information services, Kentucky, whose Form 10A100 also opens an LLC's or a
 *  corporation's income tax account, North Carolina, whose NC-BR has "Every business that purchases taxable tangible
 *  personal property" register to remit use tax, Pennsylvania, which takes a business's use tax through myPATH, West
 *  Virginia, where "Any person who is engaging in any business activity in the state of West Virginia must register",
 *  and Arkansas, whose list of taxed services wasn't read. */
export const SOLO_STATES = new Set(["AL", "CO", "FL", "IL", "MA", "MD", "MS", "SC"]);
export const SOLO_LEFT_OUT = new Set(["al-tax", "co-tax", "fl-dor", "il-tax", "ma-tax", "md-cra", "ms-dor-tax", "sc-dor-retail"]);
for (const f of FORMS) if (SOLO_LEFT_OUT.has(f.id)) f.unless = [...new Set([...(f.unless ?? []), "soloUntaxed" as const])];
/** The licences and notices for selling alcohol at retail, which a maker's plan leaves out (alcoholMaker,
 *  src/forms/sectors.ts): a bar's, a restaurant's or a store's state licence, and New York's community board notice,
 *  which "an on-premises license applicant" gives. Its state licenses it as a maker (the plan's own row names the agency
 *  and says a separate retail licence may be needed to pour or sell there), and TTB's dealer registration comes with
 *  its producer approval: TTB's dealer page says the brewer's notice or the winery's or plant's application "will
 *  automatically register you as a dealer at that location" (read 2026-12-10). Until 2026-12-10 a New York sake brewery
 *  was told to apply for a restaurant wine licence, and a brewery anywhere to register as a dealer on its own. */
export const MAKERS_LEFT_OUT = new Set(["ttb-dealer", "nyc-cb-notice", "ny-sla-rw", "ca-abc", "ga-alcohol", "tx-tabc", "va-abc", "wa-lcb", "nj-abc", "ma-alcohol", "pa-plcb", "fl-abt", "ut-alcohol"]);
for (const f of FORMS) if (MAKERS_LEFT_OUT.has(f.id)) f.unless = [...new Set([...(f.unless ?? []), "makesAlcohol" as const])];
// Edison's plan review fee is in the township code (ecode360), which refuses automated reads; the requirement itself is
// New Jersey's food code, read on nj.gov. Edison's retail food license is linked to the township's own application.
{
  const nj = "https://www.nj.gov/health/ceohs/documents/phfpp/Chapter%2024%20w%20Cottage%20Food%20Rules%201-18-22.pdf";
  const edi = FORMS.find(f => f.id === "edi-plan-review"); if (edi) { edi.info = nj; edi.url = nj; }
  const lic = FORMS.find(f => f.id === "edi-food-license"); if (lic) lic.info = lic.url;
}

/* Processing times for filings whose library entry had none, read from each agency's own page (research/times.json,
   kept as src/forms/times.json). An agency that publishes no time says so in words, with no file-by date from it. */
for (const f of FORMS) {
  const t = (TIMES as Record<string, { en: string; zh: string; days: number | null; source: string }>)[f.id];
  if (t && !f.takes) { f.takes = B(t.en, t.zh); f.takesDays = t.days; f.takesSource = t.source; }
}
// The line-by-line research (src/forms/lines.ts): each form's questions as the agency prints them, the attachments it
// lists, and how it is submitted. It replaces a shorter list of lines, never a longer one.
for (const f of FORMS) {
  const l = LINES[f.id];
  if (!l) continue;
  if (l.fields.length >= f.fields.length) f.fields = l.fields;
  const have = new Set((f.attach ?? []).map(a => a.en.toLowerCase()));
  f.attach = [...(f.attach ?? []), ...l.attach.filter(a => !have.has(a.en.toLowerCase()))];
  if (l.status === "mapped") f.checked = "form";
  f.lines = { status: l.status, read: l.read, seen: l.seen, sources: l.sources, submit: { email: l.submit.email, fax: l.submit.fax, portal: l.submit.portal, signature: l.submit.signature, source: l.submit.source } };
}
// The forms Placetta fills on the agency's own PDF by a box map (src/forms/maps): a map lists the form's lines as printed
// on that PDF, with the agency's link to it. They replace a shorter list of lines, never a longer one.
for (const f of FORMS) {
  const m = MAPS[f.id];
  if (!m) continue;
  if (m.url && !f.pdf) f.pdf = m.url;
  if (!m.lines?.length || m.lines.length < f.fields.length) continue;
  f.fields = m.lines.map(l => ({ id: l.id, line: l.line, label: B(l.en, l.zh), ...(l.options ? { options: l.options } : {}), ...(l.hint ? { hint: B(l.hint.en, l.hint.zh) } : {}) }));
  f.checked = "form";
}
// What each form is, the way a person would say it (src/forms/plain.ts): shown on the instant plan a new workspace starts with.
for (const f of FORMS) { const p = PLAIN[f.id]; if (p && !f.plain) f.plain = p; }
// The sentence on each source page that states the requirement, with the day it was read (src/forms/proof.ts). A proof
// read from another page than the one linked moves the link to that page, so the link and the quote always match.
for (const f of FORMS) { const p = PROOF[f.id]; if (p && !f.proof) { f.proof = p; if (p.link && p.link !== (f.info || f.url)) f.info = p.link; } }

// The source audit (src/forms/audit.ts): links moved to the pages the agencies use now, proofs whose page is gone replaced
// or taken away. Last, so it wins over every layer above.
// then the finishing pass's proofs for entries already in the library (src/forms/finish.ts)
// and last the verification pass of 2026-10-23 (src/forms/verify.ts): proofs for rows that had none, and links that
// pointed at another city's page; a filing that applies only to some businesses becomes a library reference
export const AUDIT_MISSING = [...applyFixes(FORMS), ...applyFixes(FORMS, FINISH_FIXES), ...applyFixes(FORMS, EXPANSION_FIXES), ...applyFixes(FORMS, VERIFY_FIXES), ...applyFixes(FORMS, NATIONS_FIXES),
  ...VERIFY_REFERENCE.filter(id => { const f = FORMS.find(x => x.id === id); if (f) f.needs = { ...f.needs, reference: true }; return !f; })];

/* Company formation and foreign qualification in every state and DC (src/forms/entities.ts, the data in
   src/forms/entity-data.ts): the LLC's and the corporation's formation, and the registration of a company formed
   elsewhere, each with its processing time, expedite tiers, registered agent rule and recurring report. Last, so the
   rows the library already had (California's LLC-1, Texas's Form 205) get this pass's facts; plus the S election. */
export const ENTITY_ROWS = ENTITY_STATES.flatMap(buildState);
export const ENTITY_MISSING = [...applyEntities(FORMS, ENTITY_ROWS), ...sElection(FORMS, {
  foreign: ["https://www.irs.gov/instructions/i2553", "It has no nonresident alien shareholders (other than as potential current beneficiaries of an ESBT)."],
  due: ["https://www.irs.gov/instructions/i2553", "Form 2553 generally must be filed no later than 2 months and 15 days after the date entered for item E."],
})];
// filings only an LLC makes stay out of a corporation's plan: New York's LLC publication, California's LLC tax and the
// LLC's Statement of Information (a corporation files its own, src/forms/entity-data.ts)
for (const id of ["ny-dos-pub", "ca-ftb-3522", "ca-llc-12"]) { const f = FORMS.find(g => g.id === id); if (f && !(f.unless ?? []).includes("corp")) f.unless = [...(f.unless ?? []), "corp"]; }
// a company row whose official page couldn't be read says what blocked it, as every unverified entry does
for (const x of ENTITY_ROWS) { const f = FORMS.find(g => g.id === x.form.id); if (f && !f.proof && f.entity?.blocked) VERIFY_BLOCKED[f.id] = f.entity.blocked; }
ENTITY_MISSING.push(...applyNewEngland(FORMS));
// every other kind of company each state forms: nonprofit, LP, LLP, professional, benefit (src/forms/entityKinds.ts)
ENTITY_MISSING.push(...applyKinds(FORMS));   // New England's agent sources and the federal audit's fixes (src/forms/states/newengland.ts)
// the papers the filer's "What goes with it" sheet names for a filing (src/forms/sheetPapers.ts) join the form's own list,
// so the checklist asks for them before the filing goes out. Last, so no pass above replaces the list after them
// so does the paper each state asks for with an out-of-state company's registration (src/forms/foreignStanding.ts)
for (const [id, papers] of [...Object.entries(SHEET_PAPERS), ...Object.entries(STANDING).map(([id, s]) => [id, s.paper] as const)]) {
  const f = FORMS.find(g => g.id === id);
  if (!f) continue;
  const have = new Set((f.attach ?? []).map(a => a.en.toLowerCase()));
  f.attach = [...(f.attach ?? []), ...papers.filter(a => !have.has(a.en.toLowerCase()))];
}

export const formById = (id: string) => FORMS.find(f => f.id === id);

/** Who a service serves, which names no goods it sells: "accounting firm for restaurants", "law firm serving retailers",
 *  "IT consulting for manufacturers", "software consulting", "电商代账". Until Dec 9 each of these read as selling goods,
 *  so the firm got a seller's permit (and an IT consultant for
 *  manufacturers a factory's air and stormwater permits, an insurance agent for importers a customs bond); and "bookstore and tutoring" or "补习班和书店" read as selling none, since a word
 *  list held "books" and "stores" but not "bookstore", and no 店 or 卖. Cut (ownWords) up to the next part, and only from a
 *  business that names a service it sells (SERVICE_FIRM): a "coffee shop for students" still serves coffee. */
const CLIENTS = /\b(?:for|serving|helping|that (?:serves?|helps?)|who (?:serves?|helps?))\s+(?:(?!,|;| and (?:a|an|also|our|we|it|sells?|selling)\b| plus\b| as well as\b).)*|\b(?:software|e-?commerce|retail|product|import|wholesale|manufacturing|distribution)\s+(?=(?:consult\w*|accounting|bookkeeping|law|legal|recruit\w*|staffing|insurance|tax)\b)|(?:零售|电商|产品|进口|批发|商品|贸易)(?=咨询|代账|代理记账|会计|律师|猎头|翻译|保险代理)|\bsales tax\b|(?:为|给)[^，,；;。]*?(?:提供|做)/gi;
const SERVICE_FIRM = /\b(?:law (?:firm|office|practice)s?|attorneys?|lawyers?|legal services|accounting|accountants?|cpa|bookkeep\w*|tax (?:preparation|preparers?|prep|services|advis[eo]rs?)|consult(?:ing|ancy|ancies|ants?)|recruit(?:ing|ment|ers?)|staffing|headhunt\w*|insurance (?:agency|agents?|brokers?|brokerage)|marketing|advertising|translation|translators?|tutor(?:s|ing)?|(?:it|hr|payroll) services|agency|agencies)\b|律师|会计|代账|代理记账|咨询|猎头|翻译|营销|广告|保险代理/i;
/** The words that say what a business itself does and sells, without whom it serves (CLIENTS). */
export const clientsOut = (what: string) => SERVICE_FIRM.test(what) ? what.replace(CLIENTS, " ") : what;
/** The same, and the clients a line names before the service ("Pharmacy consulting", "Restaurant accounting", 药房咨询:
 *  servedOut, src/forms/served.ts): what the business is, for its trade, its food and its drink. */
export const ownWords = (what: string) => servedOut(clientsOut(what));

/** What kind of business it is, from what it sells. */
/** Goods for a kitchen or a home that a food word sits inside of ("kitchen", "restaurant", "tea" in "teak"). */
// and the stores that sell a cook's or a bartender's tools: a "BBQ grill shop", a "pizza oven store", a "tea kettle store" or
// a "bar supply store" sells grills, ovens, kettles and shakers (until Dec 9 each was a restaurant with a health permit)
const HOUSEWARES = /kitchen\s*wares?\b|\bcookware\b|\b(kitchen|restaurant)\s+(suppl(y|ies)|equipment)\b|\bcabinet(s|ry)?\b|\bbench(es)?\b|\bteak\b|\b(?:grills?|smokers?|ovens?|kettles?|griddles?)\s+(?:stores?|shops?|suppl(?:y|ies)|dealers?|showrooms?|retailers?|outlets?)\b|\bpizza ovens?\b|\btea ?kettles?\b|\bbar ?(?:suppl(?:y|ies)|equipment|tools|ware)\b|\b(?:waffle|pancake|crepe|snow ?cone|shaved? ice|kettle ?corn|popcorn|cotton candy) (?:irons?|makers?|machines?)\b|\bpie (?:tins?|plates?|dishes|pans?)\b|\bbakeware\b|厨具|厨房用品|橱柜/;
/** The counters called a "bar" for what they serve or do, which pour no alcohol: a soft drink ("juice bar", "kava bar",
 *  "mocktail bar"), a dish ("salad bar", "taco bar", "ramen bar") or a service ("blowout bar", "brow bar", "salt bar",
 *  "phone repair bar"), and the things called a bar ("sound bar", "crowbar", "grab bar"). A bar named for a drink with
 *  alcohol, a crowd or a place ("wine bar", "sports bar", "hotel bar"), by a name ("Moe's Bar") or alone is a drinking
 *  place. One list for the plan's alcohol (sellsAlcohol, src/plan/preview.ts), the form's kind (DRINKS, src/plan/line.ts)
 *  and the food test (NOT_FOOD_PLACE): until 2026-12-09 each kept its own, and 72 of 99 such counters sold alcohol on
 *  the plan, 45 went on their forms as a drinking place, and a makeup bar got a health permit. */
export const SOFT_BAR = String.raw`juice|smoothies?|kava|kombucha|mocktails?|sober|dry|zero[- ]?proof|non-?alcoholic|alcohol[- ]free|booze[- ]free|matcha|chai|boba|bubble tea|milk ?teas?|teas?|coffee|espresso|milk|milk ?shakes?|shakes?|sodas?|water|cocoa|hot ?chocolate|(?:non-?alcoholic|alcohol[- ]free|soft) (?:beverages?|drinks?)`;
export const DISH_BAR = String.raw`dairy|salads?|cereal|poke|tacos?|burritos?|nachos?|ramen|noodles?|pho|dumplings?|crepes?|pancakes?|waffles?|toast|breakfast|brunch|lunch|sandwich(?:es)?|soups?|pasta|hummus|olives?|pickles?|jerky|nuts?|oat(?:meal)?|dates?|bagels?|bowls?|a[cç]a[ií]|yogh?urt|fro-?yo|ice cream|gelato|cookies?|donuts?|doughnuts?|cupcakes?|cakes?|pies?|desserts?|sweets?|candy|chocolate|popcorn|pretzels?|hot ?dogs?|fruit|snacks?|sushi|raw|granola|energy|protein|spices?|potato(?:es)?|cheese|salsa|guacamole`;
export const SERVICE_BAR = String.raw`nail|brow|eyebrow|lash|wax(?:ing)?|blow[- ]?dry|blow[- ]?out|beauty|makeup|glam|hair|braids?|beard|threading|spray[- ]?tan|tan(?:ning)?|piercing|massage|wellness|cryo|float|salt|oxygen|iv|hydration|drip|vitamin|botox|facial|skin ?care|perfume|fragrance|scent|candles?|lego|slime|crafts?|beads?|jewelry|charms?|tech|phone|repair|genius|soap|shampoo|terrarium|plants?|flowers?|floral|sand|handle|side|tool|light|sound|crow|grab|towel`;
/** What follows "bar" when it is no place at all: the bar exam and its courses, the Bar Method, a bar stool or cart; and
 *  what a French "bar à" serves that is no drink: a bar à ongles is a nail bar (until 2026-12-10 a drinking place). */
export const BAR_NOT_PLACE = String.raw`exams?|association|review|prep|course|method|codes?|stools?|tables?|cabinets?|carts?|suppl\w*|equipment|charts?|graphs?|soap|[àa] (?:ongles|sourcils|cils|barbe|tresses|maquillage|brushing)`;
/** What follows "bar" when it names an eating place that pours nothing: a Polish bar mleczny is a milk bar, a cheap
 *  cafeteria (WORLD_EATS). Until 2026-12-10 it was a place that sold alcohol. */
export const BAR_NO_DRINK = String.raw`mleczn(?:y|e|ych)`;
/** A burger, as a word of its own ("Burger joint", "Burgers"), after the food it is made of ("Cheeseburger",
 *  "Smashburger") or before a word for its place ("Burgerladen", "Burgerbar"); a "Hamburger" but before a German firm's
 *  word. Not a citizen (a German Bürger, a Dutch burger: "Bürgerenergie", "Burgerzaken"), nor a town's own adjective
 *  before a business ("Augsburger Malerbetrieb", "Salzburger Reisebüro", "Hamburger Spedition"): until 2026-12-10
 *  "burger" read anywhere made each of them a restaurant with the EU's food hygiene registration. */
export const BURGER_WORDS = String.raw`(?:\b|(?<=\b(?:cheese|veggie|vegan|veg|beef|bison|turkey|chicken|fish|smash|bacon|lamb|tofu|plant|bean|salmon|mushroom|double|mini|slider|steak|wagyu|angus|pork|shrimp|crab|jumbo|super|big)))burgers?(?:\b|(?=laden|bude|bar|haus|grill|house|joint|shop|truck|stube|imbiss|ville|fi\b))|\bhamburgers?\b(?!\s+(?:spedition(?:en)?|logisti[ck]|transporte?|umz(?:u|ue|ü)ge|maler\w*|elektro\w*|sanit(?:a|ae|ä)r\w*|heizung\w*|dachdecker\w*|bau\w*|immobilien\w*|hausverwaltung|(?:geb(?:a|ae|ä)ude)?reinigung|steuer\w*|kanzlei|rechtsanw(?:a|ae|ä)lt\w*|versicherung\w*|sparkasse|bank|hafen\w*|reederei|werft|kontor|handel\w*|dienst\w*|technik|werkstatt|autohaus|verlag|druckerei|agentur|beratung|gmbh|ag|kg|ohg|ug|verein|stiftung|hochbahn|verkehrs\w*|stadtwerke)\b)`;
/** A sandwich, not a sandwich panel, board or sign: "Sandwich panel supplier" builds walls and roofs (until 2026-12-10
 *  a restaurant, and its maker a food plant with FDA's food facility registration). */
export const SANDWICH = String.raw`(?<!\b(?:panneaux?|pannell[io]|panel(?:es)?)\s)sandwich(?!\s*(?:pane(?:ls?|el|elen|ele|aux)|platten?|elements?|boards?|signs?|structures?|composites?|cladding|construction|walls?|roofs?)\b)`;
/** What a place that makes or serves food says it serves, read with accents off and in Simplified (segmentOf). */
const FOOD_PLACE = new RegExp(String.raw`\bteas?\b|teahouse|tearoom|teashop|matcha|coffee|restaurant|food|kitchen(?!er|ware)|bakery|bakeries|hot ?pot|malatang|noodle|dessert(?!e)|ice cream|bubble ?(?:tea|waffle)s?|boba(?!th)|cafe(?!e)|\bbar\b|\bpub\b|tavern(?!ier|y\b)|brewery|creperie|\bcrepes?\b|patisserie|boulangerie|brasserie|bistro|trattoria|pizzeria|pizza(?!zz)|osteria|taqueria|\btacos?\b|panaderia|pasteleria|izakaya|\bramen|\bsushi(?!l)|\bdeli\b|\bdiner\b|eatery|juice|smoothie|dumpling|\bbbq\b|barbecue|steakhouse|${BURGER_WORDS}|kebab|shawarma|gelato|gelateria|heladeria|\bdoner\b|donut|doughnut|bagel|${SANDWICH}|canteen|cafeteria|catering|\bcakes?\b|cupcake|cheesecake|pastr(?:y|ies)|\bbread\b|\bpies?\b|macarons?|\bcookies?\b|churros?|pretzels?|\bwaffles?\b|\bpoke\b|\bacai\b|tamales?|mooncakes?|dim sum|\bpho\b|banh mi|\bgrill\b|\bbar (?:and|&) grille\b|gastropub|\b(?:chicken|buffalo|hot|bbq|boneless|fried) wings\b|\bwings (?:and|&) (?:fries|beer|rings)\b|\bwing (?:shop|joint|spot|stop|bar|place|house)\b|(?:fried|hot|rotisserie) chicken|chicken (?:wings?|shop|joint|spot|place|restaurant|house|tenders?)|hot ?dog (?:stands?|carts?|shops?|joints?|places?|spots?|trucks?|restaurants?|stops?|houses?|kiosks?|vendors?)\b|hot ?dogs\b|\bsalads?\b(?!\s+(?:spinners?|tongs))|empanadas?|falafel|\bgyros?\b|\barepas?\b|\boysters?\b|\bcurry (?:house|shop|restaurant|place|kitchen|spot|joint|bar|stand|truck|cafe|hut)s?\b|\b(?:thai|indian|japanese|malaysian|katsu|green|red|yellow) curry\b|biryani|tandoori|\bsoup\b|food hall|披萨|比萨(?:店|饼|餐|馆|铺)|炸鸡|汉堡(?:店|包|餐|馆|铺|王)|鸡翅|热狗|沙拉(?:店|馆|吧|铺|餐)|河粉|越南粉|肠粉|粉店|快餐|奶茶|茶|咖啡|餐|火锅|麻辣烫|面(?:馆|条|食|店|包|点|档)|(?:拉|削|肉|酱|凉|担|干|汤|捞|拌|冷|烩|炒|煮|鸡|虾|鱼|蟹|粉)面|米线|米粉|螺蛳粉|酸辣粉|甜品|冰淇淋|冰激凌|冰淇凌|冰激淋|雪糕|冷饮|冰室|糖水|刨冰|冰沙|冰粉|冻酸奶|烘焙|食|酒吧|蛋糕|糕点|西饼|饼店|月饼|饼干|点心|包子|饺子|小吃|烧烤|烤肉|串串|卤味|菜馆|饭馆|饭店|酒楼|酒家|排档|(?:川|湘|粤|鲁|闽|徽|东北|家常|私房|客家|潮州|潮汕|本帮|上海|西北|云南|台湾|江西|贵州|新疆|淮扬)菜(?![市场場篮刀板籽种园地苗])|烤鸭|烧腊|烧味|便当|[凉涼]皮|煎饼|牛杂|豆花|鸡排|盐酥鸡|[云雲]吞|馄饨|车仔面|饭堂|粥|寿司|(?:日本|日式|韩国|韩式|泰国|泰式|越南|法式|意式|西班牙)料理|料理(?:店|馆)|\bristorant[ei]\b|\bb(?:a|ae)ckerei(?:en)?\b|\btortillerias?\b|\bcarnicerias?\b|レストラン|カフェ|喫茶|居酒屋|ラーメン|식당|음식점|카페|레스토랑|베이커리|빵집|분식|치킨|횟집|고깃집`);
/** The bakeries, cafés, tea houses, eateries, sweet shops and bars named in the other languages Placetta speaks (35 of
 *  them, site/locale.js), written with accents off (segmentOf reads them so; the first screen's chips and a form's kind
 *  read the line both ways). Until 2026-12-10 the food test read English, Chinese, Spanish, French, Italian, German and
 *  a few Japanese and Korean words only: a padaria in Newark, a nhà hàng or a quán ăn in Houston, a restoran or a warung
 *  in Jakarta, a ravintola in Helsinki, a ресторан, a مطعم, a ढाबा, a ร้านอาหาร, a パン屋 or a 커피숍 got no food
 *  step, and an English "bake shop" or "bakehouse" none either. Each list starts with the words of countries Placetta
 *  reads in languages it doesn't speak (Polish, Czech, Slovak, Hungarian, Romanian, Greek, Hebrew, Ukrainian, Serbian,
 *  Croatian, Slovenian, Bulgarian, Baltic, Persian, Urdu): until 2026-12-10 a piekarnia, a pekárna, an étterem, a
 *  ταβέρνα, a מסעדה or a رستوران started no account, in its own country or in Chicago. A stem that names something
 *  else too is held to its endings: pekar- is a surname, מאפיין a feature, φούρνος μικροκυμάτων a microwave. */
export const WORLD_BAKES = String.raw`\bpiekarni[aeiy]?\b|\bcukierni[aeiy]?\b|\bpaczkarni[aeiy]?\b|\bpekarn[aeiyu]\b|\bpekarnic[aeiu]\b|\bpekar[aeiu]\b|\bpekaren\b|\bpekarne\b|\bcukrarn[aeyu]\b|\bcukraren\b|\bcukrarni\b|\bpekseg(?:ek)?\b|\bcukraszd[ak]\b|\bbrutari(?:e|a|i|ile)\b|\bcofetari(?:e|a|i|ile)\b|\bpatiseri(?:e|a|i|ile)\b|\bslasticarn[aeiu]\b|\bposlasticarn[aeiu]c?[aeiu]?\b|\bkepykl[aoe]s?\b|\bmaiznic[aeu]\b|\bkonditorej[aeu]\b|\bpagariari\b|\bkondiitri(?:ari|pood)?\b|αρτοποιει|φουρνο[ςσι]|φουρνων|ζαχαροπλαστει|מאפייה|מאפיות|בית מאפה|קונדיטורי|نانوایی|قنادی|شیرینی[ ‌]?فروشی|بیکری|пекар[ау](?![а-яёіїєґ])|кондитерськ|сладкарниц|посластичарниц|\bbake ?shops?\b|\bbake ?houses?\b|\bpatisseries?\b|\bpadarias?\b|\bconfeitarias?\b|\bpastelarias?\b|\bdocerias?\b|\bpanificadoras?\b|\breposterias?\b|\bpanetterias?\b|\bpanifici[o]?\b|\bpasticcerias?\b|\bpasticcerie\b|\bkonditore(?:i|ien)\b|\bbanketbakker(?:ij|ijen|s)?\b|\bbakkerij(?:en)?\b|\bb(?:a|ä|ae)ckerei(?:en)?\b|\bbager(?:i|ier|iet)\b|\bbaker(?:i|iet)\b|\bkonditori(?:et|a|er)?\b|leipomo|\bpanaderyas?\b|\btoko (?:roti|kue)\b|\bkedai roti\b|\bti[eệ]m b[aá]nh\b|\bf[ıi]r[ıi]n(?:lar[ıi])?(?![a-zıçşğöü])|\bpastane(?:si|ler)?(?![a-zıçşğöü])|\bpastahane\b|\bduka la mikate\b|\bgidan burodi\b|пекарн|булочн|кондитерск|مخبز|مخابز|बेकरी|বেকারি|બેકરી|பேக்கரி|బేకరీ|ಬೇಕರಿ|ബേക്കറി|เบเกอรี่|ร้านขนมปัง|ዳቦ ቤት|パン屋|ベーカリー|ケーキ(?:屋|店)|洋菓子|和菓子|菓子店|パティスリー|빵집|베이커리|제과점|떡집|케이크`;
/** A market that sells food, not a stock, flea, art or labor market and not market research: the Grocery chip
 *  (src/plan/line.ts), the form's kind (src/plan/prefill.ts) and the food permit (src/plan/preview.ts) read it alike. */
export const MARKET_WORDS = String.raw`(?<!\b(?:flea|stock|art|antiques?|craft|swap|black|capital|job|housing|financial|crypto|bond|money|labou?r|real estate|forex|equity|commodit(?:y|ies)|vintage) )\b(?:mini|hyper|super)?markets?\b(?! (?:research|analysis|analytics|data|maker|making|cap|intelligence|strategy|entry)\b)`;
/** Stores that sell food to take home, one list per kind, in the languages Placetta speaks, read lower or upper case
 *  with accents on or off. Each feeds the form's kind and NAICS code (src/plan/prefill.ts), the food permit
 *  (FOOD_GOODS, src/plan/preview.ts) and the first screen's Grocery chip (src/plan/line.ts). Until 2026-12-10 a
 *  fishmonger, a produce stand, a corner store, an açougue, a Metzgerei, a 八百屋 or a 편의점 got no food permit, and a
 *  butcher, a candy store or a cheese shop went on the forms as a retail store with no NAICS code; and until 2026-12-10
 *  a "Mercado mexicano" in Los Angeles got none, and 在洛杉矶开一家韩国市场 or 亚洲市场 started no account. A mercado de
 *  valores, de pulgas or de trabajo (a stock, flea or job market), a study of a market and 中国市场营销 sell no food; a
 *  mercado de carnes is a butcher's and a mercado de mariscos or de pescados a fishmonger's (until 2026-12-10 each was a
 *  store with no food permit). Each list starts with the words of countries Placetta reads in languages it doesn't
 *  speak (Polish, Czech, Slovak, Hungarian, Romanian, Greek, Hebrew, Ukrainian, Serbian, Croatian, Slovenian,
 *  Bulgarian, Lithuanian, Latvian, Estonian, Persian, Urdu): until 2026-12-10 a sklep spożywczy, a řeznictví, a
 *  măcelărie, a παντοπωλείο, an אטליז or a سوپرمارکت started no account, in its own country or in Chicago, and a sklep
 *  monopolowy or a κάβα sold no alcohol. A word that names something else too is held to its endings or its neighbours:
 *  гастроном- is also gastronomy, a bare alimentară is food safety or the food industry, Hentes is a surname, and a
 *  вносител на хранителни стоки imports food. */
export const GROCERY_STORES = String.raw`\bsklep(?:y|u)? spo[zż]ywcz(?:y|e|ego|ych)\b|\bspo[zż]ywczak\b|\bdelikatesy\b|\bpotravin(?:y|a)\b|\bsamoobsluh[ay]\b|\bsm[ií][sš]en[eé] zbo[zž][ií](?![a-zà-ž])|(?<![a-zà-ž])[eé]lelmiszer(?:bolt|[uü]zlet|[aá]ruh[aá]z)(?:ok|a)?(?![a-zà-ž])|\bvegyesbolt\b|(?<![a-zà-ž])k[oö]z[eé]rt(?![a-zà-ž])|\bmagazin(?:ul|e)? alimentar(?:e)?\b|\bb[aă]c[aă]ni(?:e|a)(?![a-zà-ž])|παντοπωλε[ιί]|σο[υύ]περ ?μ[αά]ρκετ|מכולת|סופרמרקט|продуктови[йи] магазин|продуктова крамниц|гастроном(?:а|у|е|і|ом|и|ы|ів|ов|ах|ам)?(?![а-яёіїєґ])|\bsamoposlug[aeu]\b|самопослуг|\btrgovin[aeu] (?:z [zž]ivili|mje[sš]ovitom robom|namirnic(?:ama|a))(?![a-zà-ž])|\bprodavnic[aeu] (?:namirnica|prehrambenih proizvoda)\b|хранителен магазин|(?<!(?:^|[^а-яё])(?:на|с|от) )хранителни стоки|\bmaisto (?:prek(?:iu|ių) )?parduotuv(?:e|ė)(?![a-zà-ž])|\bp[aā]rtikas veikal(?:s|a|i)\b|\btoidupood\b|\btoidukauplus\b|سوپر ?مارکت|خواربار[ \u200c]?فروشی|بقالی|کریانہ|کریانے|جنرل ا?سٹور|\bsupermercados?\b|(?<!\b(?:estudios?|investigaci[oó]n|an[aá]lisis|pesquisas?|estudos?|an[aá]lises?|cuota|participa[cç][aã]o|nichos?) de )(?<!\b(?:estudio|pesquisa|analise|analisis) del? )\bmercad(?:os?|itos?|inhos?)\b(?! (?:de (?:carnes?|mariscos|pescados?|peixes?|frutos do mar|valores|pulgas?|las pulgas|capitales?|capitais|trabajo|trabalho|acciones|a[cç][oõ]es|divisas|cambio|c[aâ]mbio|seguros|bonos|criptomonedas|vivienda|arte|antig[uü]edades)|libre|livre|negro|financieros?|financeiros?|imobili[aá]rios?|inmobiliarios?|laborales?|burs[aá]til|digital|online)\b)|\bmercearias?\b|(?<![a-zà-ÿ])[eé]piceries?\b(?! fines?)|\balimentari\b|\balimentaci[oó]n\b|\blebensmittel(?:laden|gesch[aä]ft|markt|handel)\b|\bsupermarkt(?:en)?\b|\bkruideniers?\b|\bdagligvare(?:butikk|handel)\b|\blivsmedelsbutik(?:en)?\b|\bruokakauppa\b|\btoko sembako\b|\bsi[eê]u th[iị]\b|(?<![а-яё])(?:продуктов(?:ый|ая) (?:магазин|лавка)|магазин продуктов|бакале(?:я|йная))|بقالة|سوبر ?ماركت|किराना|किराने की दुकान|ร้านขายของชำ|ซูเปอร์มาร์เก็ต|スーパーマーケット|(?<![ァ-ヶー])スーパー(?![ァ-ヶー銭])|食料品店|食品店|杂货店|雜貨店|食杂店|菜市[场場]|菜[场場]|[农農]贸市[场場]|農貿市[场場]|(?:亚洲|亞洲|东方|東方|华人|華人|中华|中華|中国|中國|韩国|韓国|韓國|日本|越南|泰国|泰國|墨西哥|拉丁|拉美|印度|菲律宾|菲律賓|欧洲|歐洲|俄罗斯|俄羅斯|中东|中東|清真|生鲜|生鮮)(?:超级|超級)?市[场場](?!营销|營銷|调研|調研|调查|調查|調査|研究|分析|份额|份額|占有率|行情|推广|推廣|开发|開發|开拓|開拓|准入|部)|슈퍼마켓|(?<![스])마트|식료품점`;
export const MEAT_STORES = String.raw`\bsklep(?:y|u)? mi[eę]sn(?:y|e|ego|ych)\b|\bmasarni[aeiy]?\b|(?<![a-zà-ž])[rř]eznictv[ií](?![a-zà-ž])|\buzen[aá][rř]stv[ií](?![a-zà-ž])|\bm[aä]siarstv(?:o|a)\b|\bud[eé]n[aá]rstv(?:o|a)\b|\bhentes(?:[uü]zlet|bolt)\b|\bm[aă]cel[aă]ri(?:e|a|i|ile)\b|κρεοπωλε[ιί]|אטליז|м['’ʼ]?ясн(?:а|и[йи]) (?:лавка|магазин|крамниц)|\bmesar[aeu]\b|\bmesnic[aeu]\b|месар[аеу](?![а-яё])|месниц|месарниц|(?<![a-zà-ž])m[eė]sin[eė](?![a-zà-ž])|\bm[eė]sos parduotuv(?:e|ė)(?![a-zà-ž])|\bga[lļ]as veikal(?:s|a|i)\b|\blihapood\b|\blihakauplus\b|قصابی|قصائی|قصاب کی دکان|گوشت کی دکان|\bbutchers?\b(?!['’]?s? (?:blocks?|paper|knives?|twine|aprons?|suppl(?:y|ies)|equipment|tools?|counter ?tops?|block countertops?))|\bbutcher(?:y|ies) (?:shops?|stores?|counters?)\b|\bmeat (?:markets?|shops?|stores?|counters?|lockers?)\b|\bcarnicer[ií]as?\b|\bmercad(?:os?|itos?|inhos?) de carnes?\b|\ba[cç]ougues?\b|\bboucheries?\b|\bmacelleri[ae]\b|\bmetzgerei(?:en)?\b|\bfleischerei(?:en)?\b|\bslagerij(?:en)?\b|\bslakter(?:i|forretning)?\b|\bslagter(?:i|forretning)?\b|\bkasap(?:lar|ç[ıi])?(?![a-zıçşğöü])|\btoko daging\b|\b(?:ti[eệ]m|c[uử]a h[aà]ng|qu[aầ]y) th[iị]t\b|\bkarnehan\b|\bbucha ya nyama\b|(?<![а-яё])мясн(?:ая|ой) (?:лавка|магазин)|ملحمة|ملاحم|محل جزارة|कसाई|मांस की दुकान|ร้านขายเนื้อ|精肉店|肉屋|肉店|肉铺|肉舖|鲜肉店|鮮肉店|정육점`;
export const FISH_STORES = String.raw`\bsklep(?:y|u)? rybn(?:y|e|ego|ych)\b|\bryb[aá]rn[aey]\b|\bpredaj[nň]a r[yý]b\b|\bhal(?:bolt|[uü]zlet)(?:ok)?\b|\bpesc[aă]ri(?:e|ile)\b|ιχθυοπωλε[ιί]|ψαρ[αά]δικ|חנות דגים|חנויות דגים|рибн(?:а|и[йи]) (?:лавка|магазин|крамниц)|\bribarnic[aeu]\b|рибарниц|(?<![a-zà-ž])[zž]uvies parduotuv(?:e|ė)(?![a-zà-ž])|\bzivju veikal(?:s|a|i)\b|\bkalapood\b|\bkalakauplus\b|ماهی[ \u200c]?فروشی|مچھلی کی دکان|(?<!\b(?:tropical|aquarium|pet|koi|betta|saltwater|freshwater|reef|bait|gold) )\bfish ?(?:mongers?|markets?|shops?|stores?|counters?)\b|\bseafood (?:markets?|shops?|stores?|counters?)\b|\bpescader[ií]as?\b|\bmercad(?:os?|itos?|inhos?) de (?:mariscos|pescados?|peixes?|frutos do mar)\b|\bpeixarias?\b|\bpoissonneries?\b|\bpescheri[ae]\b|\bfisch(?:gesch[aä]ft|handlung|laden|markt)\b|\bvis(?:winkel|handel|boer)\b|\bfisk(?:ebutikk|eforretning|handlare?|affär)\b|\bkalakauppa\b|\bbal[ıi]k[çc][ıi](?:lar)?(?![a-zıçşğöü])|\btoko ikan\b|\bc[uử]a h[aà]ng h[aả]i s[aả]n\b|(?<![а-яё])рыбн(?:ая|ый) (?:лавка|магазин)|محل سمك|محل أسماك|सीफूड की दुकान|मछली की दुकान|ร้านขายปลา|魚屋|鱼屋|鮮魚店|鲜鱼店|魚店|鱼店|水产店|水產店|海鲜店|海鮮店|생선가게|생선 가게|수산물 ?가게`;
export const PRODUCE_STORES = String.raw`\bwarzywniak(?:i|u)?\b|\bovoce a zelenin[ay]\b|\bzelenin[ay] a ovoce\b|\bovocie a zelenin[ay]\b|\bzelovoc\b|(?<![a-zà-ž])z[oö]lds[eé]g(?:es|bolt)(?![a-zà-ž])|(?<![a-zà-ž])z[oö]lds[eé]g[- ]gy[uü]m[oö]lcs|\baprozar(?:ul|e|uri)?\b|μαν[αά]βικ|οπωροπωλε[ιί]|ירקני|овочев(?:а|и[йи]) (?:лавка|магазин|крамниц)|фрукти (?:та|й) овочі|овочі (?:та|й) фрукти|\bpiljar(?:a|e|u|nica)\b|\bvo[cć]e i povr[cć]e(?![a-zà-ž])|\bsadje in zelenjava\b|пиљар|воће и поврће|плод и зеленчук|\bdar[zž]ovi(?:u|ų) parduotuv(?:e|ė)(?![a-zà-ž])|\bd[aā]rze[nņ]u veikal(?:s|a|i)\b|\bk[oö][oö]giviljapood\b|میوه[ \u200c]?فروشی|سبزی[ \u200c]?فروشی|سبزی کی دکان|پھل کی دکان|\bproduce (?:stands?|markets?|shops?|stores?|stalls?)\b|\bfruits? (?:and|&|n['’]?) (?:veg(?:etables?|gies)?) (?:stores?|shops?|stands?|markets?|stalls?)\b|\b(?:fruit|vegetable|veggie) (?:stands?|shops?|stores?|markets?|stalls?)\b|\bgreengrocers?\b|\bfruter[ií]as?\b|\bverduler[ií]as?\b|\bhortifrutis?\b|\bsacol[aã]o\b|\bquitandas?\b|\bprimeurs?\b|\bfruttivendol[oi]\b|\bortofrutta\b|\bobst(?:-| und )gem[uü]se(?:laden|handel|stand)?\b|\bgem[uü]se(?:laden|h[aä]ndler|stand)\b|\bgroente(?:boer|winkel)\b|\bmanav(?:lar)?(?![a-zıçşğöü])|\btoko (?:buah|sayur)\b|\bfrukt(?:butikk|aff[aä]r)\b|\bhedelm[aä]kauppa\b|(?<![а-яё])(?:овощн(?:ая|ой) (?:лавка|магазин)|фруктов(?:ая|ый) (?:лавка|магазин))|محل خضار|محل فواكه|خضار وفواكه|सब्ज़ी की दुकान|सब्जी की दुकान|फल की दुकान|ร้านขายผลไม้|ร้านผลไม้|八百屋|青果店|果物屋|果物店|水果店|蔬菜店|果蔬店|과일 ?가게|채소 ?가게|청과물?`;
export const CANDY_STORES = String.raw`\bcandy (?:stores?|shops?|stands?|kiosks?|counters?)\b|\bchocolate (?:shops?|stores?|boutiques?)\b|\bchocolatiers?\b|\bconfectioners?\b|\bconfectioner(?:y|ies)\b(?! (?:equipment|machines?|machinery|supplies|suppl(?:y|ier)|wholesal\w*|distribut\w*|manufactur\w*|factor(?:y|ies)|plants?))|\bsweet ?shops?\b|\bdulcer[ií]as?\b|\bchocolater[ií]as?\b|\bbomboner[ií]as?\b|\bconfiser(?:ie|ies)\b|\bchocolateries?\b|\bs[uü](?:ß|ss)waren(?:laden|gesch[aä]ft)\b|\bsnoepwinkel\b|\bgodis(?:butik(?:en)?|aff[aä]r)\b|\bgodtebutikk\b|\bkarkkikauppa\b|(?<![a-zıçşğöü])[sş]ekerci(?:ler)?(?![a-zıçşğöü])|\btoko (?:permen|cokelat)\b|(?<![а-яё])(?:магазин сладостей|кондитерская лавка|конфетн(?:ая|ый) (?:лавка|магазин))|محل شوكولاتة|ร้านขนม|駄菓子屋|お菓子屋|菓子店|糖果店|巧克力店|사탕 ?가게|과자 ?가게|초콜릿 ?가게`;
/** A store that sells tea leaves or coffee beans to take home: NAICS 445298 ("coffee and tea (i.e., packaged)
 *  retailers"), with the other specialty food stores. Not a milk tea or bubble tea store, which pours what it sells, and
 *  not a 茶庄园 (a tea estate). Until 2026-12-10 a "Loose leaf tea shop", a "Coffee bean store" or a 茶叶店 got a
 *  restaurant's plan review, and a Teeladen or a "Tienda de té" no food permit at all. */
export const TEA_COFFEE_STORES = String.raw`(?<!\b(?:milk|bubble|boba|fruit|iced?|cheese|pearl|thai|cream|sweet) )\b(?:(?:loose[- ]?leaf|leaf|bulk|packaged|specialty|artisan(?:al)?|premium|fine|organic|chinese|japanese|green) )?teas? (?:stores?|merchants?|retailers?|emporiums?)\b|\b(?:loose[- ]?leaf|leaf|bulk|packaged) teas? (?:shops?|boutiques?)\b|\bcoffee beans? (?:shops?|stores?|merchants?|retailers?|sellers?|boutiques?)\b|\bwhole[- ]?bean coffee (?:shops?|stores?|retailers?)\b|\b(?:coffee (?:and|&) tea|tea (?:and|&) coffee) (?:stores?|merchants?|retailers?)\b|\btee(?:laden|l[aä]den|handel|handlung|gesch[aä]ft)\b|\bthee(?:winkels?|handel)\b|\btiendas? de (?:t[eé]s?|caf[eé] en grano)(?![a-zà-ÿ])|\bboutiques? de th[eé]s?(?![a-zà-ÿ])|\blojas? de ch[aá]s?(?![a-zà-ÿ])|\bnegoz(?:io|i) di t[eèé](?![a-zà-ÿ])|茶[叶葉](?:店|铺|舖|专卖店|專賣店|专卖|專賣|専[門门]店|商行|行|庄|莊|零售|販売)|茶[庄莊](?![园園])|(?<!奶)茶行(?![业業])|咖啡豆(?:店|专卖店|專賣店|商行|零售)|(?:コーヒー|珈琲)豆(?:店|屋|専[門门]店|販売)|日本茶専[門门]店|원두 ?(?:판매점|가게|상점)|(?<![а-яё])(?:ча[йи]н(?:ый|ыи|ая) (?:магазин|лавка)|магазин чая)`;
/** A store that sells milk, butter, cheese and other dairy products: NAICS 445298 ("dairy product retailers"), with the
 *  other specialty food stores, in the languages Placetta speaks. Until 2026-12-10 a "Dairy store", a "Milk shop", a
 *  lechería, a crémerie, a latteria, a 乳品店 or a 牛乳屋 got no food permit at all. A dairy farm or a dairy plant is none,
 *  and a "cửa hàng sửa xe" repairs motorbikes. */
export const DAIRY_STORES = String.raw`\bdairy (?:stores?|shops?|markets?|outlets?|boutiques?)\b|\bmilk (?:stores?|shops?)\b|\blecher[ií]as?\b|\bcr[eèé]meries?\b|\blatteri[ae]\b|\bmilch(?:laden|l[aä]den|gesch[aä]ft|handel)\b|\bzuivel(?:winkels?|handel)\b|\bmelkwinkels?\b|\bleiterias?\b|\blojas? de latic[ií]nios\b|\btiendas? de l[aá]cteos\b|\bmejeributik(?:ker|ken|en)?\b|\bmeieributikk(?:en)?\b|\bmaitokauppa\b|(?<![a-zıçşğöü])s[uü]t (?:[uü]r[uü]nleri )?d[uü]kkan[ıi]?(?![a-zıçşğöü])|(?<![а-яё])(?:молочн(?:ый|ая|ые) (?:магазин|лавка)|магазин молочн(?:ой|ых) продук)|\bc[uử]a h[aà]ng s[uữ]a\b(?! (?:xe|ch[uữ]a|[dđ]i[eệ]n|m[aá]y|[dđ][oồ]ng h[oồ]|nh[aà]|qu[aầ]n [aá]o|gi[aà]y|[oô] t[oô])\b)|\btoko susu\b|\bduka la maziwa\b|(?:محل|متجر|محلات) (?:ال)?[أا]لبان|दूध (?:की )?दुकान|দুধের দোকান|ร้านขายนม|乳品店|奶制品店|乳[製制]品(?:店|専[門门]店)|牛乳(?:屋|店)|牛奶店|유제품 ?(?:가게|매장|전문점)|우유 ?가게`;
export const SPECIALTY_STORES = String.raw`\bcheese ?(?:shops?|stores?|mongers?|counters?|boutiques?)\b|\bfromageries?\b|\bqueser[ií]as?\b|\bk[aä]se(?:laden|gesch[aä]ft|theke)\b|\bkaas(?:winkel|boer|handel)\b|\bformaggeri[ae]\b|\bost(?:butikk|aff[aä]r)\b|\bjuustokauppa\b|\bspice (?:shops?|stores?|markets?|merchants?|stalls?)\b|\bspecialty food (?:stores?|shops?)\b|\bgourmet (?:food )?(?:shops?|stores?|markets?|grocers?)\b|\bfine food (?:shops?|stores?)\b|\bcharcuterie (?:shops?|stores?|counters?)\b|\bfeinkost(?:laden|gesch[aä]ft)?\b|(?<![a-zà-ÿ])[eé]piceries? fines?\b|\bultramarinos\b|\bsalumeri[ae]\b|\bhalal (?:markets?|grocer(?:y|ies)|meat (?:shops?|stores?)|food (?:stores?|shops?))\b|\bkosher (?:markets?|grocer(?:y|ies)|food (?:stores?|shops?))\b|\bhealth food (?:stores?|shops?)\b|\borganic (?:food |grocery )?(?:stores?|shops?|markets?)\b|\bbaharat[çc][ıi](?:lar)?(?![a-zıçşğöü])|\bpeynirci(?:ler)?(?![a-zıçşğöü])|(?<![а-яё])сырн(?:ая|ый) (?:лавка|магазин)|チーズ専門店|チーズ専门店|チーズ屋|乾物屋|奶酪店|熟食店|干货店|乾貨店|乾货店|调料店|香料店|치즈 ?가게|반찬 ?가게|${TEA_COFFEE_STORES}|${DAIRY_STORES}`;
export const CONVENIENCE_STORES = String.raw`\bve[cč]erk[aeyu]\b|\bve[cč]ierk[aeyu]\b|\bsklep(?:y|u)? osiedlow(?:y|e|ego)\b|(?<![a-zà-ž])[eé]jjel[- ]nappali(?![a-zà-ž])|ψιλικ[αά]?τζ[ιί]δικ|פיצוציי|денонощ(?:ен|ни) магазин|\bconvenience (?:stores?|shops?|marts?)\b(?! (?:robber\w*|lawyers?|attorneys?|insurance|equipment|suppl(?:y|ies)|shelving|fixtures?|pos))|\bcorner (?:stores?|shops?)\b|\bbodegas?\b|\bminisuper(?:s|mercados?)?\b|\bmini ?marts?\b|\babarrotes\b|\bsp[aä]tis?\b|\bsp[aä]tkauf\b|\bavondwinkel\b|\bn[aæ]rbutikk(?:en)?\b|\bkioskk?i\b|\bbakkal(?:lar|iye)?(?![a-zıçşğöü])|\btoko kelontong\b|\bwarung kelontong\b|\bkedai runcit\b|\bsari-?sari(?: stores?)?\b|\bt[aạ]p h[oó]a\b|\bduka la rejareja\b|(?<![а-яё])(?:магазин у дома|минимаркет)|ร้านโชห่วย|ร้านสะดวกซื้อ|コンビニ(?:エンスストア)?|便利店|便利商店|小卖部|小賣部|士多|편의점|구멍가게`;
export const TORTILLA_STORES = String.raw`\btortiller[ií]as?\b|\btortilla (?:shops?|stores?|stands?)\b`;
/** Words that say a store or bar sells no alcohol, in the languages Placetta speaks: read by the alcohol test
 *  (sellsAlcohol, src/plan/preview.ts) and the liquor store kind (src/plan/prefill.ts), so both agree. Until 2026-12-10 the
 *  two read only "no", "without" or "non-" before a drink and "alcohol-free", so a "Zero-proof bottle shop", a "Sober bottle
 *  shop", an "Alcohol free wine shop", a "Tienda de vinos sin alcohol", an "alkoholfreie Weinhandlung", a ノンアルコール
 *  ワインショップ or a 無酒精葡萄酒專賣 got a state alcohol license and went on the forms as a liquor store. */
export const NO_ALCOHOL_WORDS = String.raw`\b(?:no|without|non-?)\s*(?:alcohol|beer|wine|liquor)|\bnon[- ]?alc\b|\balcohol[- ]?free\b|\bzero[- ]?(?:proof|alcohol|abv)\b|\b0(?:[.,]0)?\s?% (?:alcohol|abv)\b|\bsober (?:bottle|spirits?|drinks?|bars?|curious|shops?|stores?)\b|\bde-?alcoholi[sz]ed\b|\bsin alcohol\b|\bsem [aá]lcool\b|\bsans alcool\b|\balkoholfrei\w*|\banalcolic\w*|\balcoholvrij\w*|\balkoholfri\w*|\balkols[üu]z(?![a-zıçşğöü])|безалкогольн\S*|ノンアル(?:コール)?|무알(?:코올|콜)|不(?:卖|售|賣)酒|[无無]酒精`;
/** A store that sells beer, wine or spirits to take home: NAICS 445320, "Beer, Wine, and Liquor Retailers", in the
 *  languages Placetta speaks. It sells alcohol (the state's alcohol license and TTB's dealer registration,
 *  src/plan/preview.ts) and pours none, so it is no food place. Until 2026-12-10 a "Package store" (what Texas,
 *  Massachusetts, Connecticut and Georgia call one), a "Bottle shop", a "Whiskey shop", a licorería, a caviste, a
 *  Weinhandlung, a slijterij, a tekel bayi, a винный магазин, a 酒屋, a 酒类专卖店 or a 주류 판매점 sold no alcohol on the
 *  plan, and none went on the forms as a liquor store. A baby or water bottle shop, a 居酒屋 (a bar) and a 酒店 (a hotel
 *  in Chinese) are none. Its first words are those of countries Placetta reads in languages it doesn't speak: until
 *  2026-12-10 a sklep monopolowy, a vinotéka, an italbolt, a κάβα or an alkoholipood started no account. Κάβα is read
 *  only as a whole Greek word. And a Spanish store named "Licores" or "Vinos y Licores" before a name of its own (until
 *  2026-12-10 "Vinos y Licores García" got no alcohol permit; a liqueur maker's "Licores artesanales" is none). */
export const LIQUOR_STORES = String.raw`^\s*(?:vinos?,? (?:cervezas? )?y )?licores\b(?! (?:artesanales|de frutas|caseros))|\bsklep(?:y|u)? monopolow(?:y|e|ego)\b|\bmonopolowy\b|\bvinot[eé]k[aeyu]\b|\bitalbolt\b|\bitaldiszkont\b|\bborbolt\b|חנות משקאות|חנות אלכוהול|магазин за алкохол|(?<![α-ωά-ώ])κ[αά]βα(?![α-ωά-ώ])|\balkoholipood\b|\balkohola veikal(?:s|a|i)\b|\balkoholio parduotuv(?:e|ė)(?![a-zà-ž])|\bliquor (?:stores?|shops?|marts?|outlets?|warehouses?|depots?|emporiums?|barns?|boutiques?)\b|(?<!\b(?:mail(?:ing|box(?:es)?)?|ship(?:ping)?|post(?:al)?|parcels?|couriers?|ups|fedex|dhl|usps|pack(?:ing)?|print(?:ing)?|copy)\b[^.,;\n]{0,24})\bpackage (?:stores?|liquors?)\b|(?<!\b(?:baby|water|glass|plastic|spray|squeeze|feeding|hot water|sports?|travel|reusable|perfume|fragrance|cologne|antique|vintage|collectibles?|empty|pill|soap|essential oil|milk|ink|apothecary) )\bbottle (?:shops?|stores?)\b|\boff[- ]?licen[cs]es?\b|(?<!\b(?:root|ginger|birch)\s)\b(?:wines?|beers?|craft beers?|whiske?ys?|bourbons?|tequilas?|mezcals?|vodkas?|sake|liquors?|(?:beer|wine),? (?:and|&) (?:wines?|beers?|spirits|liquors?)|beer, wine,? (?:and|&) (?:spirits|liquors?))\s+(?:shops?|stores?|merchants?|boutiques?|retailers?|outlets?|marts?|emporiums?|cellars? (?:shops?|stores?))\b|\blicorer[ií]as?\b|\btiendas? de (?:vinos?|licores|cervezas?|bebidas alcoh[oó]licas)\b|\bvinater[ií]as?\b|\b(?:expendios?|dep[oó]sitos?) de (?:cervezas?|vinos?|licores|bebidas alcoh[oó]licas)\b|\blojas? de (?:vinhos?|bebidas alco[oó]licas)\b|\bgarrafeiras?\b|\bcaves? [àa] (?:vins?|bi[eè]res?|whiske?y)\b|\bcavistes?\b|\bmagasins? de (?:vins?|spiritueux)\b|\bmagasins? d['’]alcools?\b|\bnegozi[oi]? di (?:vini?|liquori|alcolici)\b|\bwein(?:handlung(?:en)?|h[aä]ndler(?:in)?|laden|gesch[aä]ft)\b|\bspirituosen(?:handlung(?:en)?|gesch[aä]ft|laden|h[aä]ndler)\b|\bgetr[aä]nke(?:m[aä]rkte?|handel|laden)\b|\bslijterij(?:en)?\b|\bwijn(?:handel(?:s|aar)?|winkels?)\b|\bdrank(?:enhandel|winkels?)\b|\bvin(?:handel(?:en|er)?|butik(?:k|ken|er)?)\b|\bviinikauppa\b|\btekel bayi(?:i|si)?(?![a-zıçşğöü])|(?<![a-zıçşğöü])(?:i|İ|i̇)[çc]ki d[üu]kkan[ıi]?(?![a-zıçşğöü])|(?<![a-zıçşğöü])[şs]arap d[üu]kkan[ıi]?(?![a-zıçşğöü])|(?<![а-яё])(?:винн(?:[ыи][йи]|ые|ого) магазин|алкомаркет|магазин(?:ы)? (?:алкогол[яь]|вина|вин|спиртного|алкогольных напитков|(?:разливного )?пива)|пивн(?:ой|ые) магазин)|\bc[uử]a h[aà]ng r[uư][oơợ]u\b|\bti[eệ]m r[uư][oơợ]u\b|\btoko (?:minuman keras|minuman beralkohol|miras|wine)\b|\bkedai (?:arak|minuman keras)\b|(?:متجر|محل|محلات) (?:ال)?(?:خمور|مشروبات (?:ال)?كحولية)|शराब (?:की )?दुकान|वाइन शॉप|মদের দোকান|ร้านขาย(?:เหล้า|ไวน์|สุรา)|(?<!居)酒屋|酒販店|酒販売店|リカーショップ|ワインショップ|酒行(?!业|業)|酒[类類](?:专卖|專賣|商店|零售)|(?:红|紅|葡萄|洋|白)酒(?:专卖|專賣|行(?!业|業)|铺|鋪|商行)|[烟菸]酒(?:店|行(?!业|業)|商行)|酒[铺鋪]|주류 ?(?:판매점|전문점|매장|할인점)|와인 ?(?:샵|숍|가게|매장|전문점)|술 ?가게|보틀 ?샵`
  // and a store named for what it sells after a name of its own ("Smith Liquors", "Lee's Liquor", "Smith Wine &
  // Spirits"), and not the liquor a chocolate maker, a chemist or a paper mill makes: until 2026-12-10 "Smith Liquors"
  // got no state alcohol licence (the firm's legal form may follow, as FIRM_NAMED reads it in src/forms/tradeData.ts)
  + String.raw`|(?<=\S\s)(?:(?<!\b(?:chocolate|cocoa|cacao|mother|pot|black|white|brown|green|red|malt)\s)liquors?|(?:beer|wines?),? (?:&|and) (?:wines?|spirits|liquors?)|beer, wine,? (?:&|and) (?:spirits|liquors?))(?:,?\s+(?:llc|l\.l\.c\.?|inc\.?|co\.?|corp\.?|company|ltd\.?))?\.?$`;

export const WORLD_SWEETS = String.raw`\blodziarni[aeiy]?\b|\bzmrzlinarn[aeyu]\b|\bfagyizo\b|παγωτατζιδικ|גלידרי|\bsữa chua\b|\b(?:quan|tiem|kem) sua chua\b|\bsorveterias?\b|\bchurrer[ií]as?\b|\bjuguer[ií]as?\b|\bacaiterias?\b|\bgelaterias?\b|\bgelaterie\b|\bhelader[ií]as?\b|\bcreperias?\b|\bijssalons?\b|\beisdielen?\b|\bglass(?:bar|kiosk)(?:er|en)?\b|\bisbutik(?:ker|ken)?\b|\bj[aä][aä]tel[oö]baari\b|\bdondurmac[ıi]|\btatl[ıi]c[ıi]|\bmuhallebic[ıi]|حلويات|मिठाई|মিষ্টির দোকান|ร้านไอศกรีม|アイスクリーム(?:屋|店)|ジェラート|かき氷|아이스크림|빙수|디저트`;
export const WORLD_CAFES = String.raw`\bkawiarni[aeiy]?\b|\bkavarn[aeyu]\b|\bkaviaren\b|\bkaviarn[eia]\b|\bkavezo\b|\bkafic[ia]?\b|\bkavan[aeiu]\b|\bkavine(?:s)?\b|\bkafejnic[aeu]\b|\bkohvik(?:ud|u)?\b|καφετερι|καφενει|בית קפה|בתי קפה|کافه|کیفے|кав.?ярн|кафене(?![а-яё])|кафић|\bkafe\b|\bkafeterya\b|\bcaffetteri[ae]\b|\bcafetaria\b|\bkaffeehaus\b|\bkaffeebar\b|\bkoffie(?:huis|bar|zaak)\b|kahvila|\bkahve(?:hane|ci|c[ıi])?(?![a-zıçşğöü])|\bkopitiam\b|\bkedai kopi\b|\bwarung kopi\b|\bwarkop\b|\bkapihan\b|\bqu[aá]n c[aà] ph[eê]|\bc[aà] ph[eê]|(?<![а-яё])кафе(?![а-яё])|кафетери|кофе[йи]н|مقهى|مقاهي|كافيه|कैफ़े|कैफे|ক্যাফে|કાફે|கஃபே|కేఫ్|ಕೆಫೆ|കഫേ|ร้านกาแฟ|คาเฟ่|ካፌ|カフェ|喫茶|吃茶|珈琲|コーヒー(?:店|屋|ショップ)|카페|커피숍|커피 ?전문점|다방`;
export const WORLD_TEAS = String.raw`\btr[aà] s[uữ]a\b|\bqu[aá]n tr[aà]\b|\bsalons? de the\b|\bcasa de (?:cha|te)\b|\bsala da te\b|\bteestuben?\b|\bthee(?:huis|salon)\b|\b[cç]ay ocag[ıi]|\b[cç]ay bah[cç]e(?:si|leri)\b|\b[cç]ay evi\b|\bsal[oó]n(?:es)? de t[eé]\b|\bsal[aã]o de ch[aá]\b|\bteter[ií]as?\b|\bteeh[aä]us(?:er)?\b|\bteehuone\b|\btehus(?:et)?\b|\btesalong(?:en)?\b|\bti[eệ]m tr[aà]\b|\b(?:kedai|rumah|warung) teh\b|(?<![а-яё])ча[йи]н(?:ая|ую)(?! (?:лавк|посуд|сервиз|церемони|упаковк))|ча[йи]хан|चाय की (?:दुकान|टपरी)|ચાની દુકાન|டீ ?கடை|தேநீர் கடை|టీ కొట్టు|ಟೀ ಅಂಗಡಿ|ചായക്കട|ร้านน้ำชา|ሻይ ቤት|찻집|ティールーム|ティーハウス|ร้านชา|ชานม|밀크티|버블티|タピオカ|ミルクティー|চায়ের দোকান`;
/** A Mexican or Central American eatery named for what it serves before a name of its own ("Mariscos Jalisco", "Mariscos
 *  El Pariente", "Cocina Mexicana Lupita", "Fonda Doña María", "Carnitas Uruapan", "Pollos Asados García"), read at the
 *  start of the line, and not a firm that ships or sells the food ("Distribuidora de mariscos", "Mariscos congelados al
 *  mayoreo") or a kitchen it builds or furnishes ("Cocina integral", "Cocina y Baños García"). Until 2026-12-11 each
 *  started no account and got no food permit, where "Seafood restaurant", "Mexican restaurant" or "Taquería García" got
 *  both. */
export const ES_EATS_FIRST = String.raw`^\s*(?:mariscos|cocteler[ií]as?|fondas?|carnitas|menuder[ií]as?|pozoler[ií]as?|gorditas|tlayudas|pollos? (?:asados?|a la le[nñ]a|al carb[oó]n)|cocina(?! (?:y ba[nñ]os?|integral(?:es)?|industrial(?:es)?|equipos?)\b)(?: (?:mexicana|salvadore[nñ]a|guatemalteca|hondure[nñ]a|colombiana|peruana|cubana|venezolana|latina|oaxaque[nñ]a|poblana|jalisciense|michoacana|yucateca|criolla|casera|econ[oó]mica|de (?:mam[aá]|la abuela|do[nñ]a|leña|le[nñ]a)))?)\b(?! (?:congelad[oa]s|al mayoreo|mayoristas?|distribuidora|importadora)\b)`;
export const WORLD_EATS = ES_EATS_FIRST + String.raw`|\brestauracj[aeiy]\b|\bpierogarni[aeiy]?\b|\bjadlodajni[aeiy]?\b|\bbary? mleczn(?:y|e|ych)\b|\brestaurac[ei]\b|\brestauraci[ae]\b|\betterem\b|\bettermek?\b|\bvendeglok?\b|\bkafan[aeiu]\b|\bgostiln[aeiu]\b|\bgostionic[aeiu]\b|\brestoran(?:as|ai|a|e|u)\b|\brestorans\b|εστιατορι|ταβερν|ψησταρι|σουβλατζιδικ|מסעד|رستوران|ریستوران|ریسٹورنٹ|ڈھاب[ہا]|کبابی|اغذیه[ ‌]?فروشی|їдальн|піцері|закусвалн|кафан[аеиу](?![а-яё])|\blanchonetes?\b|\bpizzarias?\b|\bchurrascarias?\b|\bhamburguer[ií]as?\b|\btapiocarias?\b|\bmarmitarias?\b|\brotisserias?\b|\besfiharias?\b|\btemakerias?\b|\blonch?er[ií]as?\b|\bmarisquer[ií]as?\b|\brosticer[ií]as?\b|\bbirrier[ií]as?\b|\bpoller[ií]as?\b|\basaderos?\b|\basador(?:es)?\b|\bantojitos\b|\bcocinas? econ[oó]micas?\b|\bsangucher[ií]as?\b|\bhamburgueser[ií]as?\b|\btraiteurs?\b|\bfriteries?\b|\bsandwicheries?\b|\brestauration rapide\b|\bristorant[ei]\b|\brosticcerie?\b|\brosticcerias?\b|\btavola calda\b|\bpaninotec(?:a|he)\b|\bpiadiner(?:ia|ie)\b|\bfriggitori(?:a|e)\b|\bfocaccer(?:ia|ie)\b|\bimbiss(?:e|bude|buden|stand|stande)?\b|\bgastst[aä]tten?\b|\bwirtsh(?:aus|auser|[aä]user)\b|\bsnackbars?\b|\bfrituur\b|\bfrituren\b|\bfriettent(?:en)?\b|\bpatatzaak\b|\blunchrooms?\b|\bbroodjeszaak\b|\bpannenkoekenhuis\b|\brestaurang(?:er|en)?\b|\bgatuk[oö]k\b|\bkorvkiosk\b|\bp[oø]lsevogn\b|\bgatekj[oø]kken\b|ravintola|\bgrilli\b|\brestoran(?:lar[ıi]|[ıi])?(?![a-zıçşğöü])|\blokanta(?:s[ıi]|lar)?(?![a-zıçşğöü])|\bkebap(?:c[ıi]|ç[ıi])?(?![a-zıçşğöü])|\bpideci\b|\bpide salonu(?![a-zıçşğöü])|\blahmacun(?:cu)?\b|\bsimitc[ıi]|\bb[oö]rekc[ıi]|\bk[oö]ftec[ıi]|\b[cç]orbac[ıi]|\bocakbas[ıi]|\bb[uü]fe(?![a-zıçşğöü])|\bi[sş]kembec[ıi]|\brumah makan\b|\bwarung\b(?!\s+(?:kelontong|sembako|pulsa|internet|telekomunikasi|kosmetik|baju|pakaian))|\bkedai (?:makan|makanan|mee|mi|nasi)\b|\bwarteg\b|\bangkringan\b|\bkantin\b|\bkainan\b|\bkarinderyas?\b|\bcarinderias?\b|\brestawran\b|\bihawan\b|\blugawan\b|\btapsi(?:lugan|logan|han)\b|\bturo-turo\b|\bnh[aà] h[aà]ng\b|\bqu[aá]n (?:[aă]n|c[oơ]m|b[uú]n|ph[oở]|l[aẩ]u|n[uư][oớ]ng|[oố]c|chay|b[aá]nh)\b|\bm[gk]ahawa\b|\bgidan abinci\b|ምግብ ቤት|ሬስቶራንት|ресторан|столов(?:ая|ой)|закусочн|пиццери|шаурм|чебуречн|пельменн|блинн(?:ая|ой)|бистро|бургерн|пышечн(?:ая|ые)|пончиков(?:ая|ые)|вареничн(?:ая|ые)|хинкальн(?:ая|ые)|пирожков(?:ая|ые)|шашлычн(?:ая|ые)|(?<![а-яё])кулинария(?![а-яё])|трактир|корчм|харчевн|مطعم|مطاعم|مشويات|شاورما|रेस्टोरेंट|रेस्टोरेन्ट|रेस्तरां|रेस्तराँ|ढाबा|भोजनालय|उपाहारगृह|खानावळ|রেস্তোরাঁ|রেস্তোরা|রেস্টুরেন্ট|খাবারের দোকান|રેસ્ટોરન્ટ|ભોજનાલય|உணவகம்|உணவு விடுதி|రెస్టారెంట్|భోజనశాల|ರೆಸ್ಟೋರೆಂಟ್|ರೆಸ್ಟೊರೆಂಟ್|റെസ്റ്റോറന്റ്|ഭക്ഷണശാല|ร้านอาหาร|ภัตตาคาร|ร้านก๋วยเตี๋ยว|レストラン|居酒屋|焼肉|焼き?[鳥鸟]|うどん|そば屋|蕎麦|天ぷら|天麩羅|とんかつ|お好み焼き|たこ焼き|カレー(?:屋|店)|弁当(?:屋|店)|定食|食堂|ラーメン|寿司|ピザ(?:屋|店)|ハンバーガー|식당|음식점|레스토랑|분식|치킨|횟집|고(?:깃|기)집|김밥|국밥|포장마차|포차|족발|삼겹살|피자|햄버거|냉면|칼국수|짜장|떡볶이|이자카야`;
/** Chinese dishes and the places named for them that the lists above lacked, read on the fold (src/zhFold.ts); where
 *  the fold keeps a character as typed because Japanese writes it too (湯, 籠, 韓, 農), both forms stand here. One list
 *  for the plan's food test, the first screen's Restaurant chip and a form's kind, as EATS is. Until 2026-12-10 a
 *  小笼包店, 肉夹馍店, 日料店, 牛排馆 or 夜宵店 in New York got no food service permit, a 酸菜鱼店 or 烤鱼店 was a fish
 *  market, and 开一家牛肉面 or 开一家自助餐 started no account. A cuisine stops before a market (上海菜市场 sells food to
 *  take home) and a dish before the tool that makes it (豆浆机, 烤鸡炉, 砂锅批发). */
const ZH_EATS = String.raw`小[笼籠]|[汤湯]包|生煎|[夹夾][馍饃]|泡[馍饃]|[驴驢]肉火烧|手抓饼|烧饼|油条|豆[浆漿](?!机)|早点(?:铺|店|摊|档)|(?<!通)宵夜|夜宵|胡辣[汤湯]|[牛羊]肉[汤湯]|[汤湯]馆|[关關]东煮|寿喜烧|天[妇婦]罗|刺身|鱼生(?!意)|章鱼烧|[铁鐵]板烧|日料|[韩韓]料|部[队隊]锅|(?:拉|削|肉|[酱醬]|[凉涼]|[担擔]|[干乾]|[汤湯]|[捞撈]|拌|冷|[烩燴]|炒|煮|鸡|[虾蝦]|鱼|蟹|粉|小)面(?![膜具积试部霜板罩包])|米[线線]|米粉|螺[蛳螄]粉|酸辣粉|[凉涼]粉|(?:盖[浇澆]?|[猪豬][脚腳]|[卤鹵]肉|鲁肉|煲仔|拌|炒|[焖燜]|排骨|鸡腿|叉烧|烧[鹅鵝]|烧腊|咖[喱哩]|蛋包)饭(?![盒锅碗卡])|(?:[黄黃][焖燜]|椰子|[钵缽鉢]{2}|大[盘盤]|口水|白切|盐焗|手撕|烤)鸡(?![蛋炉]|机|设备|饲料|苗|场)|[咸鹹]酥鸡|叉烧|烧[鹅鵝]|烧[鸭鴨]|烧卖|烧[麦麥]|冒菜|(?:烤|炸|[牛羊]肉)串|小龙[虾蝦]|(?:酸菜|水煮|烤|剁椒)鱼(?![缸竿饵苗塘])|砂锅(?![批厂专用器炉])|臭豆腐|蚵仔煎|(?:川|湘|粤|鲁|闽|徽|东北|家常|私房|客家|潮州|潮汕|本帮|上海|西北|云南|台湾|江西|贵州|新疆|淮扬|[斋齋]|素)菜(?![市场場篮刀板籽种园地苗])|[斋齋]饭|素[斋齋]|素食|[农農]家乐|自助餐|(?:中|西|日|[韩韓]|泰|越南|法|意|印度|墨西哥|早|午|晚)餐(?![具盒巾桌椅车肉])|塔可|[卷捲]饼|咖[喱哩](?![块粉酱料])|牛排(?!刀)|外卖(?:店|档|铺|厨房)|早茶|茶点`;
/** And the Chinese sweets and drinks a dessert shop is named for (SWEETS), and the bakeries (BAKES): until 2026-12-10 a
 *  甜点店, 蛋挞店, 酸奶店, 果汁店 or 鸡蛋仔店 went on the forms as a retail store and got no food permit. */
const ZH_SWEETS = String.raw`鸡蛋仔|豆腐花|豆花|糖水|[双雙]皮奶|[龟龜]苓膏|水果[捞撈]|冰粉|甜点|酸奶(?!机)|[优優]格|雪糕(?!机)|冰沙(?!机)|刨冰(?!机)|果汁(?!机)|鲜榨|奶昔(?!机)|芋[圆圓]|仙草|[杨楊]枝甘露`;
const ZH_BAKES = String.raw`西点|西饼|糕点|蛋[挞撻]|菠[萝蘿]包|和果子|饼家|饼屋|面包坊|烘焙坊`;
export const WORLD_POURS = String.raw`\bhospod(?:a|y|e|u|ou)\b|\bhospudk[aeyu]\b|\bpivnic[eiy]\b|\bpiwiarni[aeiy]?\b|\bkocsm(?:a|ak|aja)\b|\bsorozo\b|\bkrcm[aey]\b|\bkorts\b|μπυραρι|פאב|\bkneipen?\b|\bkroeg(?:en)?\b|\bkrog(?:ar|en)?\b|\bbotecos?\b|\bbotequi[mn]s?\b|\bcervejarias?\b|\bbrouwerij(?:en)?\b|\bchiringuitos?\b|\bmeyhane(?:s[ıi]|ler)?(?![a-zıçşğöü])|\bbirahane(?:s[ıi]|ler)?(?![a-zıçşğöü])|\bbaari\b|\bqu[aá]n nh[aậ]u\b|(?<![а-яё])бар(?![а-яё])|(?<![а-яё])паб(?![а-яё])|пивн(?:ая(?! (?:кружк|посуд|бутылк|тар))|ой бар)|пивнушк|рюмочн(?:ая|ые)|술집|호프`;
/** The bakeries more places are named for, in English, Spanish and French: a pie shop, a panadería, a pastelería or a
 *  boulangerie bakes what it sells, so a form calls it a retail bakery (NAICS 311811, src/plan/prefill.ts). A pizza pie
 *  or a pot pie is a meal, not a bakery's. */
const BAKES_NAMED = /(?<!\b(?:pizza|pot) )\bpies?\b(?!\s+(?:charts?|tins?|plates?|dishes|pans?|crusts? (?:suppl|machines?)))|panader[ií]as?|pasteler[ií]as?|boulangeries?/i;
export const BAKES = new RegExp(`${BAKES_NAMED.source}|${WORLD_BAKES}|${ZH_BAKES}`, "i");
/** The sweets more places that serve food are named for, which the first screen's chip reads as desserts (KINDS,
 *  src/plan/line.ts) and a form as a dessert shop (src/plan/prefill.ts). Read case and accents either way. */
const SWEET_NAMED = /\bfro-?yo\b|\bfrozen yogh?urt\b|\byogh?urt (?:shops?|bars?|cafes?|places?|spots?|stores?|stands?|trucks?|parlou?rs?)\b|paleter[ií]as?|\bpaletas?\b|never[ií]as?|\bcreamer(?:y|ies)\b|\bshaved? ice\b|\bsnow ?cones?\b|\bmochi\b|\bkolaches?\b|\bmacarons?\b|\bcinnamon rolls?\b/i;
const SWEET_WORDS = new RegExp(`${SWEET_NAMED.source}|${WORLD_SWEETS}|${ZH_SWEETS}`, "i");
export const SWEETS = new RegExp(`${SWEET_WORDS.source}|${BAKES.source}`, "i");
/** The meals more places that serve food are named for, and what those places call themselves: the Yelp food categories
 *  and the Food Code's own words that the lists above lacked. One list for the plan's food test (segmentOf), the first
 *  screen's Restaurant chip and a form's kind (MEALS, src/plan/line.ts), and a truck's or a cart's food (MOBILE,
 *  src/plan/preview.ts). Until 2026-12-09 a burrito, po'boy, bento or frozen yogurt shop and a halal cart started a plan
 *  with no food step, and a crab shack, a smokehouse, a cantina or a breakfast spot started none. */
const EATS_NAMED = /\b(?:seafood|crab|lobster|clam|shrimp|oyster|fish|rib|chicken|taco|burger|bbq|barbecue|shake|hot ?dog|chowder|crawfish|snack) shacks?\b|smokehouses?|chophouses?|\bsteak ?houses?\b|\bcantinas?\b|pupuser[ií]as?|\bpupusas?\b|cevicher[ií]as?|\bceviche\b|\bsupper clubs?\b(?!\s+(?:bands?|musicians?))|\bdinner theat(?:er|re)s?\b|\b(?:breakfast|brunch|lunch) (?:spots?|places?|joints?|cafes?|restaurants?|diners?|counters?|bars?|shops?|trucks?|carts?|houses?|clubs?|kitchens?|stands?)\b|\bluncheonettes?\b|\bconcession (?:stands?|trailers?|carts?|trucks?|booths?)\b|\bsnack (?:stands?|carts?|trucks?|kiosks?|shops?|booths?)\b|\brotisserie\b(?!\s+(?:ovens?|grills?|motors?|kits?|spits?|equipment|machines?|baskets?))|\bburritos?\b(?!\s+(?:blankets?|costumes?|plush\w*|toys?|stickers?|socks?))|\bbirria\b|\bhalal (?:carts?|trucks?|stands?|grill|kitchen|guys)\b|\belotes?\b|\blobster rolls?\b|\bpo['’]?[- ]?boys?\b|\bpoutine\b|\bbao(?: buns?)?\b|\bbaozi\b|\bsteamed buns?\b|\b(?:pork |bbq |char siu |cha siu )?buns? (?:shops?|houses?|stands?|stalls?|carts?|trucks?|kiosks?|places?|joints?|spots?|bars?|cafes?)\b|\btortas?\b|\bkettle ?corn\b|\blemonade (?:stands?|carts?|trucks?|bars?|shops?|kiosks?)\b|\bpierogi(?:es|s)?\b|\bteriyaki\b|\bbento\b(?!\s+box(?:es)?\s+(?:stores?|shops?|brands?|retail\w*|online|wholesal\w*|suppl\w*|makers?))|\bonigiri\b|\bhoagies?\b|\bpot pies?\b|\bsubs? (?:shops?|shacks?|stands?|spots?|places?|joints?)\b|\bsoul food\b|brasser(?:ie|y)s?|\bgrilled cheese\b|\bmac (?:and|&|n['’]?) cheese\b|\bcheesesteaks?\b|\bfish (?:and|&|n['’]?) chips\b|\bfish fry\b|\b(?:grain|rice|burrito) bowls?\b|\b(?:crawfish|crab|seafood|shrimp|cajun) boils?\b|\bpancakes\b|\bpancake (?:house|shop|spot|place|cafe|restaurant|stand|truck|kitchen|parlou?r)s?\b|\bwaffles\b|\bwaffle (?:house|shop|spot|place|cafe|bar|stand|truck|cart|joint)s?\b|\bchicken (?:and|&|n['’]?) waffles\b/i;
/** What a business that cooks meals ahead to sell or deliver is called: a meal prep company, a prepared or healthy
 *  meals service, Meals on Wheels, and the same in the other languages Placetta speaks (comidas preparadas, viandas,
 *  marmitas, refeições prontas, portage de repas, Essen auf Rädern, pasti pronti, 备餐, 健康餐, 配餐, 宅配弁当, 配食, 도시락). It cooks
 *  the food it sells, so a city's food permit applies as it does to a caterer. Until 2026-12-10 "Meal prep company in
 *  Austin, TX" got no food permit, food manager or plan review, and "Prepared meals delivery in Austin, TX", "Comidas
 *  preparadas en Houston, TX" or 备餐公司 started no account. What such a business buys or sells that is no meal (its
 *  containers, its software, a coach, a meal plan, a driver) is read as none. */
export const MEAL_PREP = String.raw`\bmeal[- ]?prep(?:s|ping|pers?|ped)?\b(?!\s+(?:containers?|bags?|lunch ?boxes|boxes|bowls?|lids|trays|packaging|labels?|software|apps?|platforms?|scales?|tips|guides?|recipes?|ideas|blogs?|coach\w*|consult\w*|class(?:es)?|courses?|plans?|planning|planners?|drivers?|couriers?)\b)|\b(?:prepared|ready[- ]to[- ]eat|ready[- ]made|home[- ]?cooked|homemade|healthy|fresh|keto|vegan|paleo|fitness|diet|family|senior|weekly|chef[- ]prepared|frozen) meals?\b(?!\s+(?:containers?|bags?|lunch ?boxes|boxes|bowls?|lids|trays|packaging|labels?|software|apps?|platforms?|scales?|tips|guides?|recipes?|ideas|blogs?|coach\w*|consult\w*|class(?:es)?|courses?|plans?|planning|planners?|drivers?|couriers?)\b)|\bmeals? (?:to go|deliver(?:y|ies|ed)|services?)\b(?!\s+(?:containers?|bags?|lunch ?boxes|boxes|bowls?|lids|trays|packaging|labels?|software|apps?|platforms?|scales?|tips|guides?|recipes?|ideas|blogs?|coach\w*|consult\w*|class(?:es)?|courses?|plans?|planning|planners?|drivers?|couriers?)\b)|\bmeals on wheels\b|\bcomidas? (?:preparadas|caseras|saludables|para llevar|a domicilio)\b|\bpreparaci[oó]n de comidas\b|\bservicios? de comidas\b|\bviandas?\b|\bmarmit(?:as?|inhas?)\b(?!\s+(?:industriales|el[eé]tricas|de (?:acero|cocci[oó]n|vapor)|a gas)\b)|\brefei[cç](?:[oõ]es|ao|ão) (?:prontas?|congeladas?|saud[aá]ve(?:l|is)|caseiras?|fitness)\b|\bportage de repas\b|\brepas (?:[aà] domicile|pr[eé]par[eé]s|livr[eé]s)\b|\bessen auf r(?:a|ae|ä)dern\b|\bmahlzeiten(?:dienst|service|lieferung)\b|\bpasti (?:pronti|a domicilio|preparati)\b|备餐|健康餐|营养餐|减脂餐|[配送]餐(?![员具车机箱盒])|盒饭|月子餐|(?:宅配|仕出し)弁当|配食|宅食|作り置き|도시락(?!\s*(?:통|가방|용기))`;
/** A meal kit, the ingredients for a meal packed to cook at home, in English, Korean and Japanese: food a city's permit
 *  covers, sold as a retailer sells it (KINDS, src/plan/prefill.ts). Until 2026-12-10 one got no food step. */
export const MEAL_KITS = String.raw`\bmeal[- ]?kits?\b(?!\s+(?:containers?|bags?|lunch ?boxes|boxes|bowls?|lids|trays|packaging|labels?|software|apps?|platforms?|scales?|tips|guides?|recipes?|ideas|blogs?|coach\w*|consult\w*|class(?:es)?|courses?|plans?|planning|planners?|drivers?|couriers?)\b)|밀키트|ミールキット`;
/** What a caterer is called: a caterer or a catering company, a party service, a servicio de banquetes, a bufê para
 *  festas, a traiteur, and 케이터링, ケータリング, 仕出し, 外烩, 到会服务 or 宴会承办. It cooks the food it serves at others'
 *  events, so a city's food permit applies, and on the forms it is a caterer: NAICS 722320, "single event-based food
 *  services". Until 2026-12-10 "Caterer in Austin, TX", "Banquetes en Houston, TX", "Partyservice", 케이터링 and 仕出し
 *  started no account, and "Wedding caterer", 宴会承办公司 and 外烩公司 were a shop with no food permit. What a caterer
 *  buys, rents or uses (catering supplies, equipment, vans, software, staffing) and a banquet hall or salón de
 *  banquetes, which may only rent the room, are not read as one. */
export const CATERING = String.raw`\bcaterers?\b|\bcatering\b(?!\s+(?:suppl(?:y|ies)|equipment|vans?|vehicles?|uniforms?|disposables|software|apps?|platforms?|staff(?:ing)?|agenc(?:y|ies)|consult\w*|classes|courses?|jobs?))|\bcatering(?:service|firma|unternehmen|betrieb)\b|\bparty-?service\b|(?<!\bsal[oó]n(?:es)? (?:de |para )|\bsal[oó]n(?:es)? de eventos y )\bbanquetes\b(?!\s+(?:salon|hall))|\bservicios? de (?:catering|banquetes|buffet)\b|\bbuf[eê]s? (?:para (?:festas|eventos)|em domic[ií]lio)\b|\bservi[cç]o de buf[eê]\b|\btraiteurs?\b(?!\s+(?:equipment|suppl\w*|software))|케이터링|출장 ?뷔페|ケータリング|仕出し|外[烩燴]|到[会會](?:服[务務]|厨师|廚師)|宴[会會]承[办辦]|酒席承[办辦]|包[办辦](?:酒席|宴席)|上[门門](?:宴席|做席)`;
export const EATS = new RegExp(`${EATS_NAMED.source}|${WORLD_EATS}|${ZH_EATS}|${MEAL_PREP}|${MEAL_KITS}|${CATERING}`, "i");
/** The drinking places the lists above lacked: a drinking place on a form (DRINKS, src/plan/line.ts), one that sells
 *  alcohol (ALCOHOL, src/plan/preview.ts), and a food establishment like any bar. Until 2026-12-09 a saloon, a taproom, a
 *  biergarten, a cidery or a meadery started no plan, and the first three sold no alcohol on the plan; a speakeasy did
 *  neither until 2026-12-09.
 *  A tasting room or a taproom pours what the word before it names: a chocolate, olive oil, tea, coffee or kombucha one
 *  pours no alcohol (b018788bd gave each a state alcohol license and a bar's code on the forms), and a massage or spa
 *  "saloon" is no bar. And the drinking places named in Spanish and German: a cervecería, a taberna, a Weinstube; and a
 *  mezcalería, a tequilería or a pulquería, which pour mezcal, tequila or pulque (until 2026-12-10 each started no
 *  account). */
const POURS_NAMED = /(?<!\b(?:hair|nail|beauty|barber|tattoo|pet|dog|grooming|massage|spa|shoe|shoeshine|tanning|lash|brow|wax|waxing|piercing)\s)\bsaloons?\b|\bspeakeas(?:y|ies)\b|(?<!\b(?:chocolate|cacao|cocoa|olive oil|oils?|vinegars?|teas?|matcha|coffee|espresso|cold brew|kombucha|sodas?|root beer|ginger beer|water|juice|cheeses?|honey|maple|hot sauce|sauces?|spices?|salsa|jerky|perfume|fragrance|candles?)\s)\b(?:tap ?rooms?|tasting rooms?)\b|\bbrew ?pubs?\b|\bbeer (?:gardens?|halls?)\b|biergartens?|\bcider ?houses?\b|\bcider(?:y|ies)\b|\bmeader(?:y|ies)\b|\bcocktail (?:lounges?|bars?)\b|\bcervecer[ií]as?\b|\bmezcaler[ií]as?\b|\btequiler[ií]as?\b|\bpulquer[ií]as?\b|\bsidrer[ií]as?\b|\btabernas?\b|\bvinotecas?\b|\benotecas?\b|\bweinstuben?\b|\bbierstuben?\b|\bbrauh[aä]us(?:er)?\b/i;
/** Things sold or fitted as "bars", which pour nothing: gold or steel bars, pull-up, tow or grab bars, a menu or status
 *  bar, and the packaged bars a store sells (granola, protein, candy, lemon). Read before a plural "bars" only: "Gold Bar"
 *  or "Lemon Bar" alone may be a bar's own name. */
export const GOODS_BAR = String.raw`gold|silver|platinum|bullion|steel|iron|metal|alumin(?:um|ium)|copper|brass|titanium|rebar|tow|roll|sway|torsion|pull[- ]?ups?|chin[- ]?ups?|monkey|parallel|weight|safety|scroll|status|progress|nav(?:igation)?|menu|task|led|lemon|granola|protein|energy|cereal|candy|chocolate|snacks?|nuts?|fruit|oat(?:meal)?|dates?|jerky|popcorn`;
/** A plural "bars" that pours drinks ("Wine bars", "Dive bars", "Bars and nightclubs"), not one named for a soft drink, a
 *  dish, a service or goods (SOFT_BAR, DISH_BAR, SERVICE_BAR, GOODS_BAR), nor "bars of soap". */
const BARS = String.raw`(?<!\b(?:${SOFT_BAR}|${DISH_BAR}|${SERVICE_BAR}|${GOODS_BAR})\s)\bbars\b(?!\s+(?:(?:${BAR_NOT_PLACE})|of\b))`;
/** The drinking places a plural, a nightclub or another language names. NAICS 722410, Drinking Places (Alcoholic
 *  Beverages), "comprises establishments known as bars, taverns, nightclubs, or drinking places primarily engaged in
 *  preparing and serving alcoholic beverages for immediate consumption". Until 2026-12-10 the food test read "bar" and
 *  "pub" in the singular only and named no nightclub, so "Wine bars", "Pubs", NAICS's own "Drinking places (alcoholic
 *  beverages)", a nightclub in any language, a Weinbar, a バー, a 清吧, a 酒馆, a 夜店 or a 와인바 was planned as a retail
 *  store, with no liquor license and no food permit. A firm that promotes, plays at, guards, lights or furnishes a
 *  nightclub is none. */
const DRINKING_PLACES = String.raw`${BARS}|\bpubs\b(?!\s+crawls?)|\bdrinking (?:places?|establishments?)\b|\bjuke joints?\b|\bhonky[- ]?tonks?\b|\bnight ?clubs?\b(?!\s+(?:promot\w*|djs?|disc jockeys?|security|bouncers?|lighting|sound|furniture|design\w*|equipment|suppl\w*|photograph\w*|cleaning|insurance|marketing|consult\w*|staffing|software|apps?|tickets?|ticketing|guides?|tours?|reviews?|directory|listings?|magazines?|wear|apparel|dress(?:es)?|outfits?|fashion|clothing|shoes|music|mix(?:es)?|radio|games?)\b)|\bdiscoth[eè]ques?\b|\bbares\b|\bdiscotec(?:as?|he)\b|\bboates?\b|\bdanceterias?\b|\bcasas? noturnas?\b|\bbirrer[ií](?:as?|e)\b|\blocal[ei] notturn[oi]\b|\bbo[iî]tes? de nuit\b|\bnachtclubs?\b|\bdiskothek(?:en)?\b|\b(?:wein|wijn|vin|cocktail|bier|whiske?y|sport|tapas|hotel|strand|karaoke|piano)bar(?:s|en|er)?\b|\bnattklubb(?:ar|en|er)?\b|\bnatklub(?:ber|ben)?\b|\bpubar\b|\bv(?:æ|ae)rtshus(?:e|et)?\b|\by[öo]kerho(?:t)?\b|\bpubi(?:t)?\b|\bbaarit\b|\bgece kul[uü](?:b[uü]|pleri)(?![a-zıçşğöü])|\bbarlar(?:[ıi])?(?![a-zıçşğöü])|\b(?:kelab|klub) malam\b|\bdiskotek\b|\bh[oộ]p [đd][eê]m\b|\bv[uũ] tr[uư][oơờ]ng\b|ночн(?:о[йи]|ые|ого|ых) клуб(?:ы|а|ов)?|(?<![а-яё])(?:бары|пабы)(?![а-яё])|ملهى ليلي|ملاهي ليلية|حانة|حانات|नाइट ?क्लब|पब(?![\u0900-\u097F])|পানশালা|নাইট ?ক্লাব|ไนท์คลับ|ผับ|บาร์(?!บี|เบอร์|โค้ด)|ナイトクラブ|居酒屋|이자카야|(?<![ァ-ヶー])バー(?![ァ-ヶー])|(?:ワイン|ショット|カクテル|スポーツ|ダイニング|ビア|ビール|ウイスキー|ウィスキー|ジャズ|ダーツ|オーセンティック|ホテル|カラオケ|シガー|ミュージック)バー(?![ァ-ヶー])|(?<!(?<!通)宵)夜店|夜总会|夜總會|清吧|酒馆|酒館|酒廊|迪厅|迪廳|慢摇吧|慢搖吧|啤酒屋|나이트 ?클럽|(?:와인|칵테일|위스키|스포츠|재즈|루프탑) ?바(?![가-힣])|펍(?![가-힣])|주점(?![가-힣])|(?:실내)?포차(?![가-힣])|포장마차|መጠጥ ቤት`;
export const POURS = new RegExp(`${POURS_NAMED.source}|${DRINKING_PLACES}|${WORLD_POURS}`, "i");
/** A plural "bars" that serves food or soft drinks, counted as a food place as the singular is: "Espresso bars", "Raw
 *  bars", "Salad bars" (not gold, granola or nail bars). */
const COUNTER_BARS = new RegExp(String.raw`(?<!\b(?:${SERVICE_BAR}|${GOODS_BAR})\s)\bbars\b(?!\s+(?:(?:${BAR_NOT_PLACE})|of\b))`);
/** Whether these words (lowercase, accents off) name a place that makes, serves or sells food or drink. */
/** The cafés and tea houses named in the other languages Placetta speaks (WORLD_CAFES, WORLD_TEAS). */
const WORLD_DRINKS = new RegExp(`${WORLD_CAFES}|${WORLD_TEAS}`, "i");
const TEA_COFFEE_STORE = new RegExp(TEA_COFFEE_STORES, "i"), TEA_COFFEE_STORES_ALL = new RegExp(TEA_COFFEE_STORES, "gi");
/** A store named for the food it sells, which serves none: the store lists above, and the stores that say "food" (a
 *  health food store, a natural foods store, an Asian food market, a food co-op). Until 2026-12-10 the "food" in
 *  FOOD_PLACE, read anywhere, made each of them a restaurant, and a "Seafood market" too: New York City's food service
 *  establishment permit and food protection certificate, where 海鲜店 in the same city got New York's Article 28 retail
 *  food store licence; 食品店 and 食杂店 (食) likewise. */
const FOOD_WORD_STORES = String.raw`\bfoods? (?:stores?|markets?|marts?|co-?ops?|cooperatives?|emporiums?|outlets?|grocers?|grocer(?:y|ies))\b|\b(?:health|natural|whole|organic|specialty|speciality|gourmet|fine|frozen|bulk|imported|international|asian|european|latin|halal|kosher) foods? shops?\b`;
const BARE_FOOD = /foods?|食/g;
const FOOD_STORE = new RegExp([GROCERY_STORES, MEAT_STORES, FISH_STORES, PRODUCE_STORES, CANDY_STORES, DAIRY_STORES, SPECIALTY_STORES, CONVENIENCE_STORES, TORTILLA_STORES, FOOD_WORD_STORES].join("|"), "i"), FOOD_STORES_ALL = new RegExp(FOOD_STORE.source, "gi");
const servesFood = (t: string) => FOOD_PLACE.test(t) || SWEETS.test(t) || EATS.test(t) || POURS.test(t) || WORLD_DRINKS.test(t) || COUNTER_BARS.test(t);

/** A business whose words name food but which doesn't make, serve or sell it: software, an agency, a consultant, a
 *  photographer, a tutor, a cleaner, a repair or remodeling trade, a salon "bar", the bar exam, food for pets. Until
 *  Dec 9 a marketing agency, a team building company and a 面部护理 (facial) salon were each given a health permit,
 *  and until 2026-12-10 a shop for tableware (餐具), grills (烧烤架), lunch boxes (便当盒) or bun machines (包子机), and
 *  a seller of a brewery's, winery's or distillery's equipment, packaging or labels, a brewery or wine tour and a pub
 *  crawl ("Brewery equipment supplier in Denver, CO" got the city's food licence and plan review), and a caterer's
 *  supplies, equipment or vans ("Catering supplies store" and "Catering van rental" got a restaurant's food steps).
 *  A hot, corn or chili dog is food: "Hot dog food cart" holds "dog food" and, from f5dc522e8 until later on Dec 9, got
 *  no food steps at all. */
/** The same in the other languages Placetta speaks, read lower case with accents off: who consults, sells software
 *  or equipment, cleans, repairs, keeps the books or trains for a food place, and isn't one. Until 2026-12-10 a
 *  "Consulente per ristoranti", "Equipos para panadería", "Konsultan restoran", "Tư vấn nhà hàng", 식당 컨설팅 and
 *  レストラン向けソフトウェア got a restaurant's health permit, plan review and food handler steps. */
const WORLD_NOT_FOOD = String.raw`\b(?:consultor(?:es|as?)?|asesor(?:es|as?)?|assessoria|consulen(?:te|ti|za|ze)|berat(?:er|erin|ung)|[a-z]+(?:beratung|berater|software|maschinen|bedarf|reinigung)|adviseurs?|advies(?:bureau)?|konsult(?:ant|anter|ent|ointi|ing)?|radgiv(?:ning|ere)|konsultan|perunding|konsultasyon|tagapayo|dan[ıi]smanl[ıi]k|ushauri|(?:^|(?:dich vu|cong ty|chuyen) )tu van (?!(?:restaurant|cafe|bakery|kitchen|grill|pho|bistro)\b)|contabilidad|contabilidade|contadores?|comptab[a-z]*|commercialista|contabilita|buchhaltung|steuerberat[a-z]*|boekhoud[a-z]*|regnskap|redovisning|kirjanpito|akuntan[a-z]*|pembukuan|ke toan|muhasebe|uhasibu|limpieza|limpeza|nettoyage|pulizi[ae]|reinigung|schoonmaak|rengoring|stadning|siivous|kebersihan|paglilinis|dich vu ve sinh|ve sinh cong nghiep|temizlik|usafi|mantenimiento|manutencao|entretien|manutenzione|wartung|onderhoud|huolto|reparacion(?:es)?|reparacao|conserto|reparation|riparazion[ei]|reparatur(?:en)?|reparatie|perbaikan|tamir[a-z]*|equipos? (?:de|para|industrial(?:es)?)\b|equipamentos?|equipements?|materiel|attrezzature|macchin(?:e|ari)|maquinas?|maquinaria|apparatuur|utrustning|utstyr|laitteet|peralatan|kagamitan|thiet bi|ekipman[a-z]*|vifaa|logiciels|ohjelmisto|perangkat lunak|aplikasi|phan mem|yaz[ıi]l[ıi]m|programu|pemasaran|periklanan|tiep thi|quang cao|diseno (?:de interiores|grafico|web)|design d'interieur|thiet ke noi that|capacitacion|treinamento|formazione|schulungen?|pelatihan)\b|(?<![а-я])(?:консалтинг|консульт[а-я]*|программн[а-я]*|маркетинг|реклам[а-я]*|уборк[а-я]*|клининг|ремонт[а-я]*|оборудовани[а-я]*|бухгалтер[а-я]*)|استشار|برمجيات|تسويق|إعلان|اعلان|تنظيف|صيانة|معدات|محاسب|परामर्श|सलाहकार|सॉफ्टवेयर|मार्केटिंग|विज्ञापन|सफाई|उपकरण|मरम्मत|ที่ปรึกษา|ซอฟต์แวร์|การตลาด|โฆษณา|ทำความสะอาด|อุปกรณ์|ซ่อม|บัญชี|コンサル|ソフトウェア|アプリ(?!コ)|マーケティング|広告|会計|会计|税理士|清掃|清扫|修理|設備|设备|機器(?!人)|机器(?!人)|器材|内装|顾问|컨설팅|마케팅|대행|소프트웨어|광고|청소|수리(?!취)|인테리어|장비|회계|세무`;
export const NOT_FOOD_PLACE = new RegExp(String.raw`\b(?:software|saas|apps?|platforms?|pos (?:system|software)|consult(?:ing|ancy|ants?)|marketing|advertising|(?:staffing|recruit\w*|talent|design|creative|travel|insurance) agenc(?:y|ies)|photograph\w*|videograph\w*|tutor\w*|recruit\w*|staffing|repair\w*|remodel\w*|renovat\w*|restor(?:e|es|ed|ing|ation|ations)\b|(?:general|building|construction|kitchen|renovation) contractors?|cleaning (?:services?|company|companies|business)|equipment (?:rental|repair|sales|leasing)|interior design\w*|(?:tent|party|event) rentals?|team ?building|(?:internet|cyber|net|pc|lan|computer) ?cafes?|blog\w*|vlog\w*|influencers?|food critics?|catering (?:suppl(?:y|ies)|vans?|vehicles?|uniforms?|disposables)|(?:food(?:[- ]?service)?|restaurant|catering|traiteur|bakery|coffee|espresso|tea|beverage|drinks?|ice cream|pizza|juice|candy|meat|dairy|brewery|brewing|winery|winemaking|distillery|distilling|beer|wine) (?:packaging|equipment|machines?|machinery|containers?|labels?|appliances?|utensils?|displays?)|(?:brewery|winery|distillery|wine|beer|pub|bar) (?:tours?|crawls?)|(?:(?:coffee|tea|espresso) (?:mugs?|cups?|grinders?|makers?|filters?|kettles?|presses|tumblers?|scales?|accessor(?:y|ies))|tea (?:towels?|lights?|tree (?:oil|soaps?|shampoos?))|(?<!\b(?:afternoon|high|cream) )tea sets?)(?! (?:cafe|bistro|restaurant|house|room|lounge|diner|bakery|kitchen|bar|eatery|parlou?r|garden)\b)|tea ceremony (?:class(?:es)?|lessons?|schools?|instructors?|teachers?|workshops?)|cafe racers?(?= (?:motorcycles?|motorbikes?|bikes?|garages?|parts|builds?|builders?|customs?|conversions?|kits?|seats?|clubs?|shops?|stores?)\b))\b|\b(?:${SERVICE_BAR}) bars?\b|\bbar (?:${BAR_NOT_PLACE})\b|\b(?:pet|(?<!\b(?:hot|corn|chili|chilli|chili cheese)[- ]?)dog|doggie|doggy|puppy|cat|kitty|animal|bird|fish|horse)s? (?:food|treats?|bakery|bakeries|biscuits?|chews?)\b|\b(?:consultori[ao]s?|asesori[ao]s?|fotografia|publicidad|mercadotecnia|conseil|photographie|publicite|logiciel)\b|${WORLD_NOT_FOOD}|软件|咨询|培训|招聘|装修|面试|面部|面膜|茶几|茶具|茶器|茶道(?:教室|课|班)|咖啡杯|咖啡器具|(?:冰淇淋|冰激凌|雪糕|冰沙|咖啡|奶茶|豆浆|面包|榨汁|制冰|饮料|爆米花|棉花糖)机|营销|广告|设计公司|设计工作室|摄影|策划|博主|自媒体|检测|清洁公司|保洁|维修|餐具|便当盒(?!饭)|(?:煎饼|饭)锅|(?:便当|饭|餐|点心|烤肉|烧烤|煎饼|包子|豆花|鸡排|[云雲]吞|馄饨|[凉涼]皮|牛杂|烤鸭|烤鱼|烤串|[牛羊]肉串|章鱼烧|鸡蛋仔|[铁鐵]板烧|[关關]东煮|手抓饼|[卷捲]饼|蛋[挞撻]|冰粉|酸奶|果汁|奶昔|豆[浆漿]|小[笼籠]包?|生煎|[夹夾][馍饃]|臭豆腐)(?:盒|礼盒)?(?:架|[炉爐]|机(?!场)|模具|设备|器具|用品|包装)`);
/** Whether a food word in these words only names what another business serves (NOT_FOOD_PLACE), read part by part. A
 *  business that names two trades ("catering and event staffing", "coffee shop with a mobile app", 奶茶店和美甲) still
 *  makes or serves food: until Dec 9 one service word anywhere took the food steps away from a caterer, a coffee shop
 *  or a bakery that also tutors. Who it serves ("for restaurants") is cut first, and a vetoed part with a food word
 *  of its own ("bar consulting") covers the parts before it ("restaurant and bar consulting"). */
export function onlyNamesFood(text: string, food: (part: string) => boolean): boolean {
  const t = placeNamesOut(foldMarks(simp(text.toLowerCase())));
  if (!NOT_FOOD_PLACE.test(t)) return false;
  const parts = t.replace(/\b(?:for|serving|para|pour|fur)\b.*$/, "")
    .split(/\s*(?:[,;/+&]|\b(?:and|with|plus|that|which|y|et|und|con|avec|mit)\b|和|及|与|兼|、|，|；)\s*/).filter(Boolean);
  let covered = false;
  for (let i = parts.length - 1; i >= 0; i--) {
    const part = parts[i];
    if (NOT_FOOD_PLACE.test(part)) { if (food(part.replace(new RegExp(NOT_FOOD_PLACE.source, "g"), " "))) covered = true; continue; }
    if (!covered && food(part)) return false;
  }
  return true;
}
/** Places whose own names hold a food word. A business named for one, with words of its own after it, is named for
 *  where it is ("Hell's Kitchen Plumbing", "Oyster Bay Dental", "Diamond Bar Nail Salon", "Bar Harbor Gift Shop"):
 *  until 2026-12-10 each was a restaurant, and the last two places that sell alcohol. Alone, the name stays what it
 *  says. */
const FOOD_NAMED_PLACES = /\bhell['’]?s kitchen\b|\boyster bay\b|\bdiamond bar\b|\bbar harbou?r\b/g;
const NAME_FILLER = /\b(?:the|inc|llc|ltd|co|corp|corporation|company|group|of|and)\b|[^\p{L}]/gu;
export function placeNamesOut(t: string): string {
  const rest = t.replace(FOOD_NAMED_PLACES, " ");
  // (alone before the line's own place too: "Oyster Bay in Houston, TX")
  const own = rest.replace(/\s(?:in|at|near)\s[\s\S]*$|[,，][\s\S]*$/, "");
  return rest !== t && own.replace(NAME_FILLER, "") ? rest.replace(/\s+/g, " ").trim() : t;
}
/** Accents off a line, the way segmentOf reads it: "café" is "cafe", "Tiệm trà" "tiem tra", "İçki" "icki". A Cyrillic
 *  letter keeps its mark, as й is a letter of its own and not an и with an accent: until 2026-12-10 a "Чайная" was read
 *  as "чаиная", and no Russian word with a й in the lists segmentOf reads could match. ё is read as е and ї as і, as
 *  before. */
function foldMarks(s: string): string {
  // a German Bürger (a citizen) is no burger: "Bürgerenergie", "Bürgerbüro" (BURGER_WORDS)
  return s.normalize("NFC").replace(/b(?:ü|ue)rger/gi, "buerger").normalize("NFD").replace(/(?<![\u0400-\u04ff])[\u0300-\u036f]+/g, "").normalize("NFC").replace(/ё/g, "е").replace(/ї/g, "і");
}
/** The words of a business read the way segmentOf reads them: lower case, accents off, in Simplified, a service firm's
 *  clients left out. */
const segmentWords = (text: string) => {
  if (wordsLast?.text === text) return wordsLast.words;
  const words = placeNamesOut(ownWords(foldMarks(simp(text.toLowerCase()))));
  wordsLast = { text, words };
  return words;
};
/** A plant that makes or packs food: a food manufacturer, a food processor, a co-packer, a bottling or packing plant,
 *  食品厂. "Factory" counts written in lower case and not after "the": "Cookie factory" makes cookies, "The Cheesecake
 *  Factory" and "Pizza Factory" are restaurants by name. */
const FOOD_PLANT = /\bmanufactur(?:er|ers|ing)\b|\bfood processors?\b|\bprocessing (?:plants?|facilit(?:y|ies)|compan(?:y|ies))\b|\bproduction (?:facilit(?:y|ies)|plants?)\b|\b(?:food|processing|packing|meat|poultry|bottling) plants?\b|\bco-?pack(?:er|ers|ing)\b|\bbottl(?:ing|ers?)\b|\bpacking ?house\b|\b(?:seafood|fish|meat|poultry|beef|pork|dairy|produce|fruit|vegetable|nut|egg)s? (?:processors?|packers?|packing)\b|\bmeat ?packers?\b|\bfabric(?:a|as|ante|antes)\b|\bfabbric(?:a|he|ante|anti)\b|\bfabricants?\b|\busines?\b|\bprocesadoras?\b|\bempacadoras?\b|\bprodutt(?:ore|ori)\b|fabrik|hersteller|gro(?:ß|ss)b[aä]?ckerei|厂|加工|制造|生产基地|工场|공장|제조/;
const PLANT_FACTORY = /(?<!\b[Tt]he )\bfactor(?:y|ies)\b/;
/** A business that sells food on to stores and restaurants: a food wholesaler or distributor, 食品批发. A bakery, a roaster
 *  or a creamery that sells wholesale makes what it sells. */
const FOOD_WHOLESALE = /\bwholesal(?:e|er|ers|ing)\b|\bmayoristas?\b|\bal por mayor\b|\bgrossistes?\b|\bgrossist[ai]\b|\bingrosso\b|\batacad(?:o|ista|istas)\b|gro(?:ß|ss)handel|批发|卸売|卸卖|도매/;
const FOOD_DISTRIBUTOR = /\bdistribut(?:or|ors|ion compan(?:y|ies)|ion business|ing compan(?:y|ies))\b|\bdistribuid(?:or|ora|ores|oras)\b|\bdistributeurs?\b|\bdistributor[ei]\b|经销|分销|유통/;
const MAKES_WHAT_IT_SELLS = /\b(?:bakery|bakeries|bakehouse|roaster(?:y|ies|s)?|creamer(?:y|ies)|canner(?:y|ies))\b|面包|烘焙/;
/** A place that serves or sells food to the people who eat it, which a food plant or a wholesaler isn't: a bakery café
 *  with wholesale accounts, a wholesale and retail bakery and a coffee shop that roasts stay food places. */
const TRADE_NOT_FOOD = /\b(?:kitchens?|grills?)\b/g;
// and goods that only carry a food's name, as segmentOf reads them: a coffee table, a bar stool, kitchenware. Until
// 2026-12-09 (9e389b12b) "Coffee table wholesaler" and "kitchenware wholesale" got FDA's food facility registration
const GOODS_NOT_FOOD = [new RegExp(FURNITURE.source, "gi"), new RegExp(HOUSEWARES.source, "g")];
// restaurants by name, however they're written: "cheesecake factory", "pizza factory in Fresno"
const FACTORY_BY_NAME = /\b(?:cheesecake|spaghetti|pizza) factor(?:y|ies)\b/;
const SERVES_HERE = /\b(?:caf[eé]s?|cafeterias?|coffee ?shops?|restaurants?|bistros?|diners?|delis?|eater(?:y|ies)|pubs?|taverns?|(?<!\b(?:candy|granola|protein|energy|chocolate|cereal|snack|fruit|nut|soap)\s)bars?|shops?|stores?|storefronts?|trucks?|carts?|stands?|kiosks?|counters?|tasting rooms?|taprooms?|brewpubs?|food halls?|retail|dine[- ]in|take-?out|catering|caterers?|restaurantes?|ristoranti?|tiendas?|negozi[oe]?|lojas?|magasins?|boutiques?|laden|panader[ií]as?|boulangeries?|patisseries?|pastelerias?|taquerias?|tortillerias?)\b|店|馆|餐厅|铺|摊|食堂|レストラン|カフェ|식당|가게|카페|레스토랑|매장/;
/** The food a plant makes or a wholesaler sells, beyond what a food place serves: a tortilla, tofu or spice plant, a
 *  produce or seafood wholesaler. */
/** Food made for animals, in the languages the plant words read: a state's commercial feed license, not a food plant's. */
const FOR_PETS = /\b(?:pets?|dogs?|cats?|animals?|mascotas?|perros?|gatos?|chiens?|chats?|animaux|cani|gatti|haustier\w*|hunde\w*|katzen\w*)\b|宠物|狗粮|猫粮|ペット|반려|애견/;
const FOOD_GOODS_MADE = /\b(?:foods?|snacks?|beverages?|drinks?|juices?|tortillas?|tofu|pasta|noodles?|breads?|cand(?:y|ies)|confection\w*|chocolates?|granola|spices?|sauces?|seasonings?|condiments?|produce|seafood|meats?|poultry|dairy|cheeses?|jerky|coffees?|teas?|honey|jams?|pickles?|kimchi|kombucha|popcorn|butcher\w*|ice cream|frozen (?:foods?|meals?|desserts?)|eggs?|fruits?|vegetables?|alimentos?|alimentari|alimentaires?|agroalimentaires?|galletas?|mariscos?|carnes?|embutidos?|pescados?|biscuits?|biscotti|dolci|chocolats?|chocolates|lacteos|laticinios)\b|lebensmittel|nahrungsmittel|backwaren|b[aä]e?ckerei|s[uü]ssigkeiten|식품|과자|음료|김치|食品|零食|饮料|饮品|饺子|面条|豆腐|海鲜|冷冻|肉/;
/** Whether the words say the business makes food at a plant ("plant") or sells it at wholesale ("wholesale"), and name no
 *  place that serves it. Either sells to stores and restaurants: the state's food manufacturer or wholesale license and
 *  FDA's food facility registration apply (the warehouse path), not a restaurant's health permit. Until 2026-12-09 a
 *  "Food manufacturer" in Austin got the city's food enterprise permit and a certified food manager and none of Texas's
 *  food manufacturer license, and a cookie factory in Boston a Common Victualler License. */
export function foodTrade(text: string): "plant" | "wholesale" | undefined {
  if (tradeLast?.text === text) return tradeLast.trade;
  const trade = readFoodTrade(text);
  tradeLast = { text, trade };
  return trade;
}
function readFoodTrade(text: string): "plant" | "wholesale" | undefined {
  const t = segmentWords(text), own = ownWords(text);
  // what it makes or sells has to be food: a kitchen cabinet or grill factory makes no food (TRADE_NOT_FOOD)
  const food = (x: string) => { const y = GOODS_NOT_FOOD.reduce((z, g) => z.replace(g, " "), x.replace(TRADE_NOT_FOOD, " ")); return servesFood(y) || FOOD_GOODS_MADE.test(y); };
  if (SERVES_HERE.test(t) || !food(t) || onlyNamesFood(t, food) || FOR_PETS.test(t)) return undefined;
  // written all in capitals ("COOKIE FACTORY"), the words say nothing about a name: read them in lower case
  const cased = own === own.toUpperCase() ? own.toLowerCase() : own;
  if (FOOD_PLANT.test(t) || (PLANT_FACTORY.test(cased) && !FACTORY_BY_NAME.test(t))) return "plant";
  // a wholesale bakery or a coffee roaster that sells wholesale makes what it sells; a bakery distributor only carries it
  if (FOOD_WHOLESALE.test(t)) return MAKES_WHAT_IT_SELLS.test(t) ? "plant" : "wholesale";
  if (FOOD_DISTRIBUTOR.test(t)) return "wholesale";
  return undefined;
}
// The last line segmentOf, foodTrade and segmentWords read, and what each read it as: the plan, a form's kind and Odelia read one line
// through both several times over, and a 200,000-character line took over a second (CI, Dec 9). Kept with var, which
// holds before this module has finished loading.
var segLast: { text: string; seg: Segment } | undefined, wordsLast: { text: string; words: string } | undefined, tradeLast: { text: string; trade: "plant" | "wholesale" | undefined } | undefined;
export function segmentOf(text: string): Segment {
  if (segLast?.text === text) return segLast.seg;
  const seg = readSegment(text);
  segLast = { text, seg };
  return seg;
}
function readSegment(text: string): Segment {
  // read with accents off: until Dec 5 a "Café", a "Pâtisserie" or a "Taquería" was a retail shop with no food steps,
  // in Seattle as in Paris (the jurisdiction sweep's café, scripts/jurisdiction-sweep.ts)
  const t = segmentWords(text);
  if (/warehouse|3pl|fulfil|logistic|freight|仓|物流|货代/.test(t)) return "warehouse";
  // furniture before food: a "coffee table", a "bar stool", a "kitchen cabinet" or "teak" isn't a food business. A
  // showroom or store is retail; a brand that only imports is a seller; a furniture warehouse took the warehouse path above
  // so are the goods a kitchen uses: "kitchenware", "kitchen supplies" and a "restaurant supply" store sell pots, pans and
  // knives (2026-12-06: since 83bd8b4ac Find licenses gave a kitchenware store a health permit and food handler cards).
  // "Teak garden benches" sells benches, not tea; "kitchen cabinet showroom" sells cabinets
  // a furniture plant is an industrial site like any factory (its air, stormwater and hazardous materials filings);
  // "furniture manufacturer" alone stays a brand, which often contracts its production
  if ((FURNITURE.test(t) || HOUSEWARES.test(t)) && (/\bfactor(y|ies)\b|\bproduction facility\b|\bmanufacturing (plant|facility|site)\b|\bplant\b|\bmill\b|工厂|生产基地/.test(t) || FACTORY_WORDS.test(t) || PLANT_WORDS.test(t)) && !/showroom|门店|展厅/.test(t) && !FACTORY_STORE.test(t)) return "warehouse";
  if (FURNITURE.test(t) || HOUSEWARES.test(t)) return /showroom|store|retail|gallery|shop|门店|展厅/.test(t) || !/import|e-?commerce|online|amazon|seller|wholesal|跨境|电商|进口|进出口|批发/.test(t) ? "retail" : "seller";
  if (/import|e-?commerce|amazon|seller|shein|temu|tiktok shop|跨境|电商|卖家|进口|进出口/.test(t)) return "seller";
  // a food plant or a food wholesaler sells to stores and restaurants, not to the people who eat it (foodTrade)
  if (foodTrade(text)) return "warehouse";
  // what a food place says it serves. Whole words where a food word sits inside another ("tea" in "team", "steam" and
  // "teacher"; "bubble" in "bubble soccer"; 面 "noodles" in 面部 "face" and 面试 "interview"), and the baked goods a cake
  // shop, a pastry shop or a 蛋糕店 sells (until Dec 9 each was a retail shop with no food permit)
  // a store that sells tea leaves or coffee beans to take home sells food and serves none (TEA_COFFEE_STORES), unless
  // the rest of its words serve some: "Tea store and tea bar" pours tea
  if (TEA_COFFEE_STORE.test(t) && !servesFood(t.replace(TEA_COFFEE_STORES_ALL, " "))) return "retail";
  // so does a store named for the food it sells ("Seafood market", "Health food store", 食品店), when only the bare
  // "food" or 食 made it a food place and the rest of its words serve none ("Fish market and grill" serves; 烤肉店 and 焼肉店
  // hold 肉店 inside the dish they serve, and a carnicería is a food place by name)
  if (FOOD_STORE.test(t) && !servesFood(t.replace(FOOD_STORES_ALL, " ")) && !servesFood(t.replace(BARE_FOOD, " "))) return "retail";
  if (servesFood(t) && !onlyNamesFood(t, servesFood)) return "restaurant";
  // a factory is an industrial site, not a store: the stormwater, air and hazardous materials filings sit on that path
  // (src/forms/sectors.ts). A food plant took the same path above, a furniture maker the furniture one. A factory named in
  // any language Placetta speaks is one (FACTORY_WORDS); a factory outlet or a tienda de fábrica sells what a factory made
  // (FACTORY_STORE): until 2026-12-10 "Nike factory store" got an air permit to operate. A 汽车修理工厂 or an
  // Авторемонтный завод repairs cars (autoShop): it keeps the repair shop's registration. So is a plant named for what it
  // does (PLANT_WORDS): until 2026-12-10 a "Machine shop", a "Sawmill" or a 服装厂 was a store
  if ((/\bfactory\b|\bmanufactur(er|ers|ing)\b|\bproduction facility\b|工厂|制造|生产基地/.test(t) || FACTORY_WORDS.test(t) || PLANT_WORDS.test(t)) && !FACTORY_STORE.test(t) && !autoShop(text)) return "warehouse";
  return "retail";
}

const NYC = /\b(new york city|nyc|manhattan|brooklyn|queens|bronx|staten island|flushing|astoria|long island city|elmhurst|sunset park|chinatown, ny)\b|纽约市|法拉盛|曼哈顿|皇后区|布鲁克林/i;
/** A New York City address: a borough or neighborhood by name, "New York, NY" (Manhattan's postal city), or a
    New York ZIP code inside the five boroughs (100-104 Manhattan, Bronx and Staten Island; 111-114 and 116 Queens and
    Brooklyn; 11004-11005 Glen Oaks and Floral Park, Queens). */
const NYC_HOOD = /\b(jackson heights|forest hills|bayside|jamaica|corona|sunnyside|ridgewood|woodside|rego park|fresh meadows|whitestone|college point|williamsburg|bushwick|bensonhurst|bay ridge|park slope|greenpoint|harlem|tribeca|soho|chelsea|midtown|financial district|lower east side|upper (east|west) side)\b/;
function inNYC(w: string, ny: boolean): boolean {
  if (!ny) return false;
  if (NYC.test(w) || /\bnew york,?\s*(ny|new york)\b/.test(w)) return true;
  return /\b(10[0-4]\d\d|11[1-4]\d\d|116\d\d|1100[45])(-\d{4})?\b/.test(w) || NYC_HOOD.test(w);
}
/** Los Angeles by name: "LA" alone, before a comma or one of the words said of the city ("LA County", "the LA area"). After
 *  another name with no comma it is a state's code, not the city: until the 2026-12-09 16:40 bug hunt "Shreveport LA" and
 *  "Metairie LA" took the City of Los Angeles's steps (src/forms/usplace.ts, losAngelesSaid, reads the Los Angeles ones). */
const LA_SAID = /los angeles|洛杉矶|(?:^|[,(]\s*|\b(?:in|at|near|the|of|from|to|around|downtown|greater|metro)\s+)la\b(?![\s-]+(?!(county|area|based|metro|region)\b)[a-z\u00c0-\u024f])/;
/** Places in unincorporated Clark County, Nevada (licensed by the county, not a city): the Strip and the towns around it. */
const CLARK_UNINCORPORATED = /\b(paradise|spring valley|enterprise|winchester|sunrise manor|whitney|summerlin south|unincorporated clark|las vegas (blvd|boulevard) s(outh)?|the strip)\b|拉斯维加斯大道/;
/** Where it is: the jurisdictions whose forms apply, at home and abroad. */
export function placesOf(place: string): Where[] {
  // a place's name inside a business's name isn't where it is: "Texas BBQ restaurant in Los Angeles" gets no Texas steps
  // (src/forms/world.ts, businessNamesOut); "Hollywood, LA" is Los Angeles, not Louisiana (src/forms/usplace.ts, losAngelesSaid)
  const where = businessNamesOut(unaccent(losAngelesSaid(place)));
  const w = where.toLowerCase();
  const world = worldPlaces(where);
  const abroad = !!world.country && world.country.code !== "US";
  const out: Where[] = abroad ? [] : ["US"];
  // the city as the address gives it (the street line dropped: "2140 Dallas Pkwy, Plano" is in Plano, not Dallas)
  const up = abroad ? undefined : usPlace(where);
  const loc = (up?.locality ?? where).toLowerCase(), city = up?.city?.toLowerCase();
  // an address that names a county and no town ("Los Angeles County, CA") is in its unincorporated area: no city's steps,
  // though the county bears a city's name. Until 2026-12-09 "Los Angeles County, CA" took the City of Los Angeles's
  // business tax and Police Commission permits beside unincorporated LA County's steps, and "Sacramento County, CA",
  // "San Diego County, CA", "Dallas County, TX" and "Miami-Dade County, FL" took their cities' steps
  const countyOnly = !!up && !up.city && up.unincorporated && !!up.county;
  if (!abroad) {
    // the state the place says it is in, else its town's (src/forms/world.ts, holding): another place's name inside it
    // isn't that place. Until 2026-12-09 "Manhattan Beach, CA" and "Manhattan, KS" took New York's and New York City's
    // steps, "Houston, MO" the City of Houston's, "California, MD" California's and "Los Angeles, TX" Los Angeles's
    // ("a cafe in East Los Angeles" is that town, so its name is read out first)
    const said = up?.state ?? world.town?.state ?? world.state, at = world.town ? world.town.names.reduce((v, n) => drop(v, n), loc) : loc;
    const ny = said ? said === "NY" : NYC.test(at) || /,\s*ny\b|new york|纽约/.test(at);
    if (ny) out.push("NY");
    if (inNYC(at, ny)) out.push("NYC");
    // the City of Los Angeles itself (its own business tax, LADBS and alcohol CUP); other county cities get the county's
    // steps. "LA" is the city only when no other word of the name follows it ("La Jolla" is San Diego's, "La Crosse" is in
    // Wisconsin), and the city is in California: until 2026-12-09 "a cafe in La Jolla" took the City of Los Angeles's
    // business tax, and "a restaurant in LA" got Los Angeles's steps without California's.
    const la = !countyOnly && (!said || said === "CA") && (city ? /^(los angeles|la)$/.test(city) : LA_SAID.test(at));
    if (said ? said === "CA" : la || /,\s*ca\b|california|(?<!斯)加州|los angeles|洛杉矶|san francisco|\bsf\b|旧金山|san jose|圣何塞|irvine|arcadia|alhambra|san gabriel/.test(at)) out.push("CA");
    if (la) out.push("LA", "LAC");
    if (said ? said === "TX" : /texas|德州|houston|休斯顿|dallas|达拉斯|austin|奥斯汀/.test(at)) out.push("TX");
    if ((!said || said === "TX") && (city ? city === "houston" : /houston|休斯顿/.test(at))) out.push("HOU");
  }
  // an address whose ZIP lies outside the city it's mailed as (30341 "Atlanta" is Chamblee) doesn't take that city's own
  // steps (src/forms/usplace.ts, ZIP)
  const outside = up?.postal && world.city && world.city.en.toLowerCase() === up.postal ? world.city.code : undefined;
  for (const code of world.codes) if (!out.includes(code) && code !== "US" && code !== outside && !(countyOnly && code === world.city?.code)) out.push(code);
  if (!abroad) {
    // the county whose health department, business tax or building office applies (src/forms/usplace.ts); a city that
    // runs its own health department (Pasadena, Long Beach, Berkeley) doesn't take the county's food steps
    const st = up?.state ?? world.city?.state ?? world.town?.state ?? world.state;
    const c = up?.county ? up : world.city?.state && !outside ? countyFor(world.city.en, world.city.state) : world.town ? countyFor(world.town.en, world.town.state) : undefined;
    if (c?.county && !c.ownHealth && !out.includes(c.county.code)) out.push(c.county.code);
    if (c?.county?.code === "LAC" && c.unincorporated) out.push("LACU");
    // Louisiana's postal code is the City of Los Angeles's code here ("LA"), so Louisiana's own filings are under "LOU"
    // and a Louisiana address never picks up Los Angeles's steps
    const stCode = st === "LA" ? "LOU" : st;
    if (stCode && /^[A-Z]{2,3}$/.test(stCode) && !out.includes(stCode)) out.push(stCode);
  }
  // A "Las Vegas" address is in the City of Las Vegas or in unincorporated Clark County (the Strip is in Paradise), and
  // each licenses its own businesses; Henderson and North Las Vegas license their own too. The Health District's steps
  // (where "SNHD") apply across the county either way.
  // ZIP codes wholly outside city limits (the Strip's 89109, 89119, 89169) count as unincorporated too.
  const clarkTown = CLARK_UNINCORPORATED.test(w) || /\b891(09|19|69)\b/.test(w);
  if (!abroad && clarkTown && out.includes("NV") && !out.includes("SNHD")) out.push("SNHD");
  if (out.includes("SNHD") || out.includes("LV")) {
    if (clarkTown || up?.unincorporated) out.push("CLK");
    else if (city ? city === "las vegas" : /las vegas|拉斯维加斯/.test(loc) && !/north las vegas|henderson/.test(loc)) out.push("LVC");
  }
  // Santa Clara County runs food permits for San José and the rest of the county
  if (!abroad && out.includes("SJ") && !out.includes("SCC")) out.push("SCC");
  if (!abroad && out.includes("SCC") && !out.includes("CA")) out.push("CA");
  return out;
}

/** What the library knows about a place: its country, its city, and whether the city has its own local steps. */
/** Places whose government is also the city's: nothing is licensed by a level below it. */
const TERRITORIES = new Set(["HK", "MAC", "SG", "MC"]);
export function placeInfo(place: string) {
  const where = unaccent(losAngelesSaid(place));
  const p = worldPlaces(where);
  const us = !p.country || p.country.code === "US";
  const loc = us ? usPlace(where).locality : where;
  const usLocal = us && /new york|nyc|flushing|manhattan|brooklyn|queens|los angeles|洛杉矶|houston|休斯顿|纽约|法拉盛/i.test(loc);
  // a city counts as covered only when the library actually holds its own steps: a city-level form for the place, or a
  // form filed under the city's own code (Arlington's and Fairfax County's are county-run). The hand-set "guide" flag
  // alone used to hide a city whose forms were missing, so it got neither its steps nor a row saying whom to ask.
  const places = us ? placesOf(place) : [], st = us ? usPlace(where).state ?? p.city?.state ?? p.town?.state ?? p.state : undefined;
  const own = !us || FORMS.some(f => places.includes(f.where) && f.where !== "US" && (f.where === p.city?.code || (f.where !== st && f.level === "city")));
  // a territory that is its own city (Hong Kong, Macau, Singapore) has no level below its government: where the library
  // holds its forms, its local steps are held. Until Dec 5 Macau's plan said "Macau's own local permits aren't in the
  // library yet" over the Municipal Affairs Bureau's own licences.
  const territory = !!p.country && TERRITORIES.has(p.country.code) && FORMS.some(f => f.where === p.country!.code);
  return { country: p.country?.code ?? (us ? "US" : undefined), city: p.city, ...(p.town ? { town: { en: p.town.en, state: p.town.state } } : {}), local: (p.known || usLocal || territory) && own, currency: p.country?.currency ?? "USD" };
}

/** A form of a US jurisdiction (priced in dollars) at a place abroad: Israel's country code is also Illinois's, so
    Tel Aviv must not pick up Illinois's forms. */
const usFormAbroad = (f: OfficialForm, places: Where[]) => !places.includes("US") ? (!f.currency || f.currency === "USD")
  // and the other way: Delaware's code is Germany's ("DE"), so a Delaware address must not pick up Germany's forms
  : !!f.currency && f.currency !== "USD";

/** The forms an opening needs, in the order they're filed. */
export function formsFor(o: { segment: Segment; where: string; needs?: Needs }): OfficialForm[] {
  const places = placesOf(o.where), have = o.needs ?? {};
  return FORMS.filter(f => places.includes(f.where) && !(f.except ?? []).some(x => places.includes(x)) && !usFormAbroad(f, places) && f.segments.includes(o.segment)
    && Object.keys({ ...f.needs, ...f.needsBy?.[o.segment] }).every(k => needMet(f, k as keyof Needs, have)) && (!f.anyOf?.length || f.anyOf.some(k => needMet(f, k, have))) && !(f.unless ?? []).some(k => have[k]))
    .sort((a, b) => (formsEntity(a) ? 5 : a.order) - (formsEntity(b) ? 5 : b.order));
}

/** Whether a form's need is met. A state's registration for a company formed elsewhere (needs foreignEntity, level
 *  state) applies both to a company from another US state (outOfState: a California LLC opening in New York) and to one
 *  from another country; the federal filings for foreign-owned companies (Form 5472, the BOIR) only to the second. */
export function needMet(f: OfficialForm, k: keyof Needs, have: Needs): boolean {
  if (k === "foreignEntity" && f.level !== "federal") return !!(have.foreignEntity || have.outOfState);
  return !!have[k];
}

/** A form that creates the company itself: filed first, since the EIN and every registration carry its name and number
    (the IRS: "form your entity through the secretary of state before you apply for an EIN"). */
export function formsEntity(f: OfficialForm): boolean {
  return !!f.needs?.newEntity && f.id !== "ny-dos-pub";
}

/** Search the library: by words in the form number, title or agency, and by place and segment. */
export function searchForms(q: { text?: string; where?: string; segment?: Segment }): OfficialForm[] {
  const places = q.where ? placesOf(q.where) : null;
  const words = (q.text ?? "").toLowerCase().split(/\s+/).filter(w => w.length > 1);
  return FORMS.filter(f => (!places || (places.includes(f.where) && !usFormAbroad(f, places))) && (!q.segment || f.segments.includes(q.segment))
    && words.every(w => `${f.form} ${f.title.en} ${f.title.zh} ${f.agency.en} ${f.agency.zh} ${f.id}`.toLowerCase().includes(w)))
    .sort((a, b) => a.order - b.order);
}

export const METHOD: Record<Method, Bi> = {
  online: B("Filed online", "在线提交"), pdf_mail: B("Paper form, mailed", "纸质表格邮寄"), pdf_fax: B("Paper form, faxed or mailed", "纸质表格传真或邮寄"),
  portal: B("Filed on the agency's portal", "在机构门户提交"), in_person: B("Filed in person", "现场办理"), insurer: B("Through your insurer", "通过保险公司办理"), none: B("Nothing to file", "无需申报"),
};
