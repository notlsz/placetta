// The instant plan a new workspace starts with: every license, permit and registration Placetta's own registry knows
// for this kind of business in this place, in the order the agencies want them, with each one's agency, fee, usual
// time, official source and the form's own lines, empty. No model is called: this runs in the browser the moment the
// person presses Start, so the first screen already shows the plan. Each row is marked preview; Odelia verifies it
// against the agency's current source when the plan starts (src/live.ts), keeping the ids.
// Pure functions: Root.tsx writes the result into the new workspace; the tests call it directly.
import { businessNamesOut, unaccent, usTerritory, worldPlaces } from "../forms/world";
import { firmTwin } from "../forms/twins";
import { simp } from "../zhFold";
import { B, same, type Bi } from "../bi";
import { YOURS } from "../core";
import { BAR_NOT_PLACE, BAR_NO_DRINK, CANDY_STORES, placeNamesOut, CONVENIENCE_STORES, DISH_BAR, FISH_STORES, GROCERY_STORES, LIQUOR_STORES, MARKET_WORDS, MEAT_STORES, PRODUCE_STORES, SOLO_STATES, SPECIALTY_STORES, TORTILLA_STORES, UNTAXED_STATES, POURS, SERVICE_BAR, SOFT_BAR, clientsOut, foodTrade, onlyNamesFood, ownWords, formsEntity as formsEntityFor, formsFor, placeInfo, placesOf, segmentOf, selfStep, type OfficialForm, type Segment, type Where, NO_ALCOHOL_WORDS } from "../forms/registry";
import { losAngelesSaid, usPlace } from "../forms/usplace";
import { FURNITURE_KINDS, SECTOR_KINDS, kindFactsAt, kindsOf, type KindFact, type StoreKind } from "../forms/kinds";
import { FURNITURE, furnitureNeeds } from "../forms/furniture";
import { sectorNeeds, alcoholMaker, notAMaker } from "../forms/sectors";
import { LAW_FIRM_NAMED, TRADES, firmNamed, namedTrades, tradesOf } from "../forms/trades";
import { productNeeds, sellsCleaning } from "../forms/states/products";
import { FOOD_PERMITTER, MUNICIPAL_BUILDING, proofCurrent, whoToAsk, type Src } from "./ask";
import { type WorldFact, worldFacts, worldLink, type WorldTopic } from "../world/facts";
import type { Application, CheckItem, Deadline, Field, Level, Store, Workspace } from "../model";
import { publishedDays } from "../plan";
import { openingPath } from "../smart";
import { daysFromNow } from "../time";
import { cycleOf, nextRenewal, PROJECTED_RENEWAL, reportOf } from "../renewal";
import { alsoFor, haveOf, type AlsoRow } from "./also";
import { assemblyRoom, seatsSaid } from "./seats";
import type { Have } from "../forms/lifecycle";

export type PreviewOptions = {
  entity?: string;          // the legal entity, if it exists already (then no formation step)
  /** where that entity was formed: a two-letter state, or "abroad" (a company from another country). A company formed
   *  in another state or abroad registers here (foreign qualification) instead of forming again (src/forms/entities.ts). */
  formedIn?: string;
  /** the company is (or will be) a corporation, not an LLC: its formation or registration is the corporation's. Read
   *  from the entity's name ("Inc.", "Corp.") when not given. */
  corp?: boolean;
  /** a person or company outside the US owns 25% or more of the US company (Form 5472). Read from the words ("a Chinese
   *  parent", "中资") when not given; never set for a company formed abroad (formedIn "abroad" is foreignEntity). */
  foreignOwned?: boolean;
  employees?: boolean;      // hires staff (default yes)
  signage?: boolean;        // puts up a sign (default yes)
  buildout?: boolean;       // builds out the space (default yes)
  imports?: boolean;        // imports the goods it sells (default: read from what it is, "importer", "进口")
  alcohol?: boolean;        // sells beer, wine or spirits (default: read from what it is)
  terrace?: boolean;        // puts tables outside (default: read from what it is)
  shows?: boolean;          // has live music, a DJ, karaoke or shows on a regular basis (default: read from what it is)
  seats?: number;           // people inside at once (default: read from what it is, "60-seat", "60座")
  // the intake's answers (src/plan/intake.ts), each one only when asked; otherwise read from what it is
  manufactures?: boolean;   // makes what it sells
  online?: boolean;         // sells online
  upholstered?: boolean;    // furniture: sells upholstered pieces
  children?: boolean;       // makes or sells products for children 12 or younger
  antimicrobial?: boolean;  // cleaning products: one claims to kill germs (a pesticide: EPA's and each state's registration)
  today?: string;           // YYYY-MM-DD, for tests
  storeId?: string;         // the store the rows belong to, for the projected opening
};
export type PreviewPlan = {
  apps: Application[];
  deadlines: Deadline[];
  projectedOpen: string | null;          // where the chain of permits puts the opening, counted from today
  segment: Segment;
  food: boolean;
  country: string;                       // ISO country, "US" for a US city
  places: Where[];                       // the registry's jurisdictions for the place
  local: boolean;                        // the city has its own local steps in the registry
  fromRegistry: number;                  // rows from the forms library
  generic: number;                       // rows from the generic path (a place the library doesn't cover yet)
  abstained: number;                     // rows that claim nothing and name who to ask (src/plan/ask.ts)
  conflicts: string[];                   // steps two sources disagree on, abstained rather than picked
  layers: Record<Level, number>;
  fees: number;                          // the fees the registry publishes, added up
  varies: number;                        // rows whose fee the agency sets
  kinds: StoreKind[];                    // the kinds of business the words name: food, or furniture (src/forms/kinds.ts)
  facts: PlanFact[];                     // what an official page says differs for those kinds here, each quoted and current
  withheld: string[];                    // facts for this place and kind whose quote isn't current: not stated (fail closed)
  have: Have;                            // what the business does, for the lifecycle's triggers (src/forms/lifecycle.ts)
  yearly: string[];                      // the yearly taxes and reports a business like this files here, by form (California's $800 LLC tax): not steps to open
  also: AlsoRow[];                       // beyond the permits: conditional filings, labels, workplace rules, what an agency decides (src/plan/also.ts)
};
/** A fact about this kind of business here, as the plan states it: only with a current quote from its official page. */
export type PlanFact = { id: string; kinds: StoreKind[]; title: Bi; text: Bi; agency: Bi; level: Level; app?: string; source: { label: string; url: string; quote: string; checked: string } };

/* --------------------------------------------------------------- the US states */

type StateRow = { en: string; zh: string; tax?: [string, string, string]; taxName?: [string, string] };
/** Every state's sales tax agency (none where there is no state sales tax), with its official site. */
const STATES: Record<string, StateRow> = {
  AL: { en: "Alabama", zh: "阿拉巴马州", tax: ["Alabama Department of Revenue", "阿拉巴马州税务局", "https://www.revenue.alabama.gov"] },
  AK: { en: "Alaska", zh: "阿拉斯加州" },
  AZ: { en: "Arizona", zh: "亚利桑那州", tax: ["Arizona Department of Revenue", "亚利桑那州税务局", "https://azdor.gov"] },
  AR: { en: "Arkansas", zh: "阿肯色州", tax: ["Arkansas Department of Finance and Administration", "阿肯色州财政与行政部", "https://www.dfa.arkansas.gov"] },
  CA: { en: "California", zh: "加州", tax: ["California Department of Tax and Fee Administration", "加州税费管理局", "https://www.cdtfa.ca.gov"] },
  CO: { en: "Colorado", zh: "科罗拉多州", tax: ["Colorado Department of Revenue", "科罗拉多州税务局", "https://tax.colorado.gov"] },
  CT: { en: "Connecticut", zh: "康涅狄格州", tax: ["Connecticut Department of Revenue Services", "康涅狄格州税务局", "https://portal.ct.gov/drs"] },
  DE: { en: "Delaware", zh: "特拉华州", tax: ["Delaware Division of Revenue", "特拉华州税务处", "https://revenue.delaware.gov"], taxName: ["Delaware state business license", "特拉华州营业执照"] },
  DC: { en: "District of Columbia", zh: "华盛顿特区", tax: ["DC Office of Tax and Revenue", "华盛顿特区税务局", "https://otr.cfo.dc.gov"] },
  FL: { en: "Florida", zh: "佛罗里达州", tax: ["Florida Department of Revenue", "佛罗里达州税务局", "https://floridarevenue.com"] },
  GA: { en: "Georgia", zh: "佐治亚州", tax: ["Georgia Department of Revenue", "佐治亚州税务局", "https://dor.georgia.gov"] },
  HI: { en: "Hawaii", zh: "夏威夷州", tax: ["Hawaii Department of Taxation", "夏威夷州税务局", "https://tax.hawaii.gov"], taxName: ["General excise tax license", "一般消费税执照"] },
  ID: { en: "Idaho", zh: "爱达荷州", tax: ["Idaho State Tax Commission", "爱达荷州税务委员会", "https://tax.idaho.gov"] },
  IL: { en: "Illinois", zh: "伊利诺伊州", tax: ["Illinois Department of Revenue", "伊利诺伊州税务局", "https://tax.illinois.gov"] },
  IN: { en: "Indiana", zh: "印第安纳州", tax: ["Indiana Department of Revenue", "印第安纳州税务局", "https://www.in.gov/dor"] },
  IA: { en: "Iowa", zh: "艾奥瓦州", tax: ["Iowa Department of Revenue", "艾奥瓦州税务局", "https://tax.iowa.gov"] },
  KS: { en: "Kansas", zh: "堪萨斯州", tax: ["Kansas Department of Revenue", "堪萨斯州税务局", "https://www.ksrevenue.gov"] },
  KY: { en: "Kentucky", zh: "肯塔基州", tax: ["Kentucky Department of Revenue", "肯塔基州税务局", "https://revenue.ky.gov"] },
  LA: { en: "Louisiana", zh: "路易斯安那州", tax: ["Louisiana Department of Revenue", "路易斯安那州税务局", "https://revenue.louisiana.gov"] },
  ME: { en: "Maine", zh: "缅因州", tax: ["Maine Revenue Services", "缅因州税务局", "https://www.maine.gov/revenue"] },
  MD: { en: "Maryland", zh: "马里兰州", tax: ["Comptroller of Maryland", "马里兰州审计长办公室", "https://www.marylandtaxes.gov"] },
  MA: { en: "Massachusetts", zh: "马萨诸塞州", tax: ["Massachusetts Department of Revenue", "马萨诸塞州税务局", "https://www.mass.gov/orgs/massachusetts-department-of-revenue"] },
  MI: { en: "Michigan", zh: "密歇根州", tax: ["Michigan Department of Treasury", "密歇根州财政部", "https://www.michigan.gov/treasury"] },
  MN: { en: "Minnesota", zh: "明尼苏达州", tax: ["Minnesota Department of Revenue", "明尼苏达州税务局", "https://www.revenue.state.mn.us"] },
  MS: { en: "Mississippi", zh: "密西西比州", tax: ["Mississippi Department of Revenue", "密西西比州税务局", "https://www.dor.ms.gov"] },
  MO: { en: "Missouri", zh: "密苏里州", tax: ["Missouri Department of Revenue", "密苏里州税务局", "https://dor.mo.gov"] },
  MT: { en: "Montana", zh: "蒙大拿州" },
  NE: { en: "Nebraska", zh: "内布拉斯加州", tax: ["Nebraska Department of Revenue", "内布拉斯加州税务局", "https://revenue.nebraska.gov"] },
  NV: { en: "Nevada", zh: "内华达州", tax: ["Nevada Department of Taxation", "内华达州税务局", "https://tax.nv.gov"] },
  NH: { en: "New Hampshire", zh: "新罕布什尔州" },
  NJ: { en: "New Jersey", zh: "新泽西州", tax: ["New Jersey Division of Taxation", "新泽西州税务处", "https://www.nj.gov/treasury/taxation"] },
  NM: { en: "New Mexico", zh: "新墨西哥州", tax: ["New Mexico Taxation and Revenue Department", "新墨西哥州税务局", "https://www.tax.newmexico.gov"], taxName: ["Gross receipts tax registration", "总收入税登记"] },
  NY: { en: "New York", zh: "纽约州", tax: ["New York State Department of Taxation and Finance", "纽约州税务与财政局", "https://www.tax.ny.gov"] },
  NC: { en: "North Carolina", zh: "北卡罗来纳州", tax: ["North Carolina Department of Revenue", "北卡罗来纳州税务局", "https://www.ncdor.gov"] },
  ND: { en: "North Dakota", zh: "北达科他州", tax: ["North Dakota Office of State Tax Commissioner", "北达科他州税务专员办公室", "https://www.tax.nd.gov"] },
  OH: { en: "Ohio", zh: "俄亥俄州", tax: ["Ohio Department of Taxation", "俄亥俄州税务局", "https://tax.ohio.gov"] },
  OK: { en: "Oklahoma", zh: "俄克拉荷马州", tax: ["Oklahoma Tax Commission", "俄克拉荷马州税务委员会", "https://oklahoma.gov/tax.html"] },
  OR: { en: "Oregon", zh: "俄勒冈州" },
  PA: { en: "Pennsylvania", zh: "宾夕法尼亚州", tax: ["Pennsylvania Department of Revenue", "宾夕法尼亚州税务局", "https://www.revenue.pa.gov"] },
  RI: { en: "Rhode Island", zh: "罗德岛州", tax: ["Rhode Island Division of Taxation", "罗德岛州税务处", "https://tax.ri.gov"] },
  SC: { en: "South Carolina", zh: "南卡罗来纳州", tax: ["South Carolina Department of Revenue", "南卡罗来纳州税务局", "https://dor.sc.gov"] },
  SD: { en: "South Dakota", zh: "南达科他州", tax: ["South Dakota Department of Revenue", "南达科他州税务局", "https://dor.sd.gov"] },
  TN: { en: "Tennessee", zh: "田纳西州", tax: ["Tennessee Department of Revenue", "田纳西州税务局", "https://www.tn.gov/revenue"] },
  TX: { en: "Texas", zh: "德州", tax: ["Texas Comptroller of Public Accounts", "德州审计长办公室", "https://comptroller.texas.gov"] },
  UT: { en: "Utah", zh: "犹他州", tax: ["Utah State Tax Commission", "犹他州税务委员会", "https://tax.utah.gov"] },
  VT: { en: "Vermont", zh: "佛蒙特州", tax: ["Vermont Department of Taxes", "佛蒙特州税务局", "https://tax.vermont.gov"] },
  VA: { en: "Virginia", zh: "弗吉尼亚州", tax: ["Virginia Department of Taxation", "弗吉尼亚州税务局", "https://www.tax.virginia.gov"] },
  WA: { en: "Washington", zh: "华盛顿州", tax: ["Washington Department of Revenue", "华盛顿州税务局", "https://dor.wa.gov"] },
  WV: { en: "West Virginia", zh: "西弗吉尼亚州", tax: ["West Virginia Tax Division", "西弗吉尼亚州税务处", "https://tax.wv.gov"] },
  WI: { en: "Wisconsin", zh: "威斯康星州", tax: ["Wisconsin Department of Revenue", "威斯康星州税务局", "https://www.revenue.wi.gov"] },
  WY: { en: "Wyoming", zh: "怀俄明州", tax: ["Wyoming Department of Revenue", "怀俄明州税务局", "https://revenue.wyo.gov"] },
};

/** A state's name and, where it has a sales tax, the agency that registers sellers, with its official site. */
export function stateAgency(code: string): { en: string; zh: string; url: string; state: string; stateZh: string } | undefined {
  const st = STATES[code.toUpperCase()];
  return st?.tax ? { en: st.tax[0], zh: st.tax[1], url: st.tax[2], state: st.en, stateZh: st.zh } : undefined;
}

/** A US state's name in English and Chinese, by its two-letter code. */
export const stateName = (code: string): { en: string; zh: string } | undefined => { const s = STATES[code.toUpperCase()]; return s ? { en: s.en, zh: s.zh } : undefined; };

/** The two-letter state in "Flushing, NY", "Columbus, Ohio 43215" or "俄亥俄州哥伦布". */
export function stateOf(where: string): string | undefined {
  // a state's name inside a business's name isn't where it is: "Texas BBQ restaurant in Los Angeles" is in California
  // (src/forms/world.ts, businessNamesOut); "Hollywood, LA" is in California (src/forms/usplace.ts, losAngelesSaid)
  const t = businessNamesOut(unaccent(losAngelesSaid(where))).trim();
  // a US territory is in no state: "Florida, Puerto Rico" is a town there (src/forms/world.ts, usTerritory)
  if (usTerritory(t)) return undefined;
  // the one place reader decides first (src/forms/world.ts, worldPlaces, with the open places database): a place abroad
  // is in no state ("Fes, MA" is Morocco, "Vientiane, LA" Laos), and a town and its code with no comma between is in that
  // state ("Shreveport LA"). Until 2026-12-10 this function read the code at the end on its own.
  const p = worldPlaces(where);
  if (p.country && p.country.code !== "US") return undefined;
  if (p.state && STATES[p.state]) return p.state;
  const m = /,\s*([A-Za-z]{2})\.?(\s+\d{5}(-\d{4})?)?\s*$/.exec(t);
  if (m && STATES[m[1].toUpperCase()]) return m[1].toUpperCase();
  const w = t.toLowerCase();
  if (/district of columbia|washington,?\s*d\.?c\b|华盛顿特区/.test(w)) return "DC";
  const hits = Object.entries(STATES).filter(([code, s]) => code !== "DC" && (new RegExp(`\\b${s.en.toLowerCase()}\\b`).test(w) || t.includes(s.zh)));
  // a state whose name is only part of another's named here isn't named: "West Virginia" holds Virginia, 阿拉斯加州 and
  // 内布拉斯加州 hold 加州 (until 2026-12-09 each was read as the shorter one)
  const own = hits.filter(([, s]) => !hits.some(([, o]) => o !== s && (o.en.toLowerCase().includes(s.en.toLowerCase()) || o.zh.includes(s.zh))));
  return (own[0] ?? hits[0])?.[0];
}
/** The city in "Flushing, NY 11354" or "100 W Main St, Alhambra, CA 91801" (never the street). */
const cityOf = (where: string) => { const c = usPlace(where).city; if (c) return c; const first = where.split(",")[0].replace(/\d{5}(-\d{4})?/g, "").trim(); return /^\d/.test(first) ? "" : first; };

/* --------------------------------------------------------------- the rows */

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const BUFFER = 7;            // a week to gather documents and fix what the agency bounces, as in src/plan.ts
export const AFTER_OPENING = 88;    // library order from which forms are yearly taxes and reports, not steps to open
const YEARLY_TO = 90;        // and up to here they are due every year from every business like it; past it, labels and rules
const FEE_SET = B("Set by the agency's fee schedule. Odelia confirms it before you pay.", "按机构收费标准计算，付款前 Odelia 会确认。");
const FEE_PUB = B("The agency's published fee. Odelia confirms it before you pay.", "机构公布的费用，付款前 Odelia 会确认。");
const NO_TIME = B("The agency doesn't publish a processing time. Placetta tracks it from the day it's filed.", "机构未公布办理时间。快哉从提交之日起跟踪。");
const CONFIRMS = B("Odelia confirms the time with the agency", "Odelia 向机构核实办理时间");
// The generic rows' sources, each with the sentence read on it on 2026-10-18 (scripts/eval/proof-log.json)
const READ = "2026-10-18";
const SRC_DOL = { label: "oui.doleta.gov", url: "https://oui.doleta.gov/unemploy/agencies.asp", quote: "Contacts for State UI Tax Information and Assistance", checked: READ };
const SRC_SBA = { label: "sba.gov", url: "https://www.sba.gov/counseling/launch-your-business/", quote: "You’ll need to register your business, pay taxes, and get licenses and permits in the place you choose to locate your business.", checked: READ };
/** California's plan approval rule (Health and Safety Code 114380), as Alameda County's plan check guide quotes it word for
 *  word (the same sentence as ac-plan-check): statewide. Los Angeles County's page that quoted it is gone (2026-12-09), and
 *  its new plan check page states the county's own steps, not the statute. */
const SRC_CA_PLAN = { label: "health.alamedacountyca.gov", url: "https://health.alamedacountyca.gov/alameda-county-plan-check-guide-for-retail-food-facilities/", quote: "shall receive plan approval before starting any new construction or remodeling of any facility for use as a retail food facility.", checked: READ };
/** Alameda County's plan check guide: the other local agencies a California build-out goes through. */
const SRC_CA_LOCAL = { label: "health.alamedacountyca.gov", url: "https://health.alamedacountyca.gov/alameda-county-plan-check-guide-for-retail-food-facilities/", quote: "Other agencies including local building, fire, zoning and sanitation districts may have jurisdiction over various aspects of a project.", checked: READ };
/** Los Angeles County: the city's building and safety office approves a food facility's plans after the county. */
const SRC_LAC_BUILDING = { label: "publichealth.lacounty.gov", url: "https://admin.publichealth.lacounty.gov/eh/inspection/how-to-obtain-restaurant-food-facility-permit.htm", quote: "then submit the plans to your local building and safety office for approval.", checked: READ };
/** Who licenses alcohol where the state's own license isn't in the library: named, so the row says whose page Odelia reads. */
const ALCOHOL_AGENCY: Record<string, [string, string]> = {
  IL: ["the Illinois Liquor Control Commission, after the local liquor control commissioner", "伊利诺伊州酒类管理委员会（须先取得地方酒类管理专员许可）"],
  NV: ["the city or county liquor licensing office (Nevada licenses alcohol locally)", "所在市或县的酒类执照办公室（内华达州由地方发放酒类执照）"],
  MD: ["the county Board of License Commissioners (liquor board)", "所在县酒类执照委员会"],
  NY: ["the New York State Liquor Authority", "纽约州酒类管理局"],
  AZ: ["the Arizona Department of Liquor Licenses and Control", "亚利桑那州酒类执照与管制局"],
  HI: ["the county liquor commission (the Honolulu Liquor Commission on Oahu)", "所在县酒类委员会（瓦胡岛为檀香山酒类委员会）"],
};
/** The state agency that opens the unemployment insurance account, where the library has no form for it. */
const EMPLOYER_AGENCY: Record<string, [string, string]> = { UT: ["Utah Department of Workforce Services", "犹他州劳动力服务局"] };
/** Who forms a company where it isn't the Secretary of State (the generic formation row names it). */
const FORMATION_AGENCY: Record<string, [string, string]> = {
  DC: ["District of Columbia Department of Licensing and Consumer Protection, Corporations Division", "华盛顿特区许可与消费者保护局公司处"],
  AZ: ["Arizona Corporation Commission", "亚利桑那州公司委员会"], VA: ["Virginia State Corporation Commission", "弗吉尼亚州公司委员会"],
  MD: ["Maryland State Department of Assessments and Taxation", "马里兰州评估与税务局"], HI: ["Hawaii Department of Commerce and Consumer Affairs, Business Registration Division", "夏威夷州商业与消费者事务部企业登记处"],
  UT: ["Utah Division of Corporations and Commercial Code", "犹他州公司与商业法典处"], NJ: ["New Jersey Division of Revenue and Enterprise Services", "新泽西州税务与企业服务处"],
  NY: ["New York Department of State, Division of Corporations", "纽约州州务厅公司处"], PA: ["Pennsylvania Department of State", "宾夕法尼亚州州务厅"],
  MA: ["Massachusetts Secretary of the Commonwealth, Corporations Division", "马萨诸塞州联邦秘书公司处"], FL: ["Florida Department of State, Division of Corporations", "佛罗里达州州务厅公司处"],
  OR: ["Oregon Secretary of State, Corporation Division", "俄勒冈州州务卿公司处"],
};
const confirm = (en: string, zh: string) => B(`We'll confirm with ${en}`, `我们会向${zh}核实`);
/** What a state calls the permit that lets a food place open, where its own term differs from the generic one. */
const FOOD_PERMIT_NAME: Record<string, [string, string]> = {
  MA: ["Food establishment permit", "食品经营场所许可证"], TX: ["Retail food establishment permit", "零售食品经营场所许可证"], NJ: ["Retail food establishment license", "零售食品经营场所执照"],
};
/** The generic rows' sources, for the proof check (scripts/eval/proof.ts). */
/** Texas licenses every food truck and cart itself since July 1, 2026 (HB 2844): DSHS's mobile food vendor page, read
 *  through WebFetch (the shell can't reach dshs.texas.gov) as it stood on 2026-12-08. The page also says "Previously,
 *  MFVs had to get licenses from local health departments for each local jurisdiction they operated in", that "A food
 *  vending vehicle is not a stand or a booth", and lists the fees by type. */
const SRC_TX_MFV = { label: "dshs.texas.gov", url: "https://www.dshs.texas.gov/retail-food-establishments/permits-retail-food-establishments/mobile-food-vendors", quote: "Beginning July 1, 2026, all MFVs must be licensed with the Texas Department of State Health Services", checked: "2026-12-08" };
/** Florida licenses food trucks, carts and event vendors itself: DBPR's Division of Hotels and Restaurants, whose pages
 *  refuse this session's shell, read through WebFetch (the mobile food guide on 2026-12-08, the temporary event guide on
 *  2026-12-09). Section 509.102, Florida Statutes, preempts to the state the "licenses, registrations, permits, and fees"
 *  of mobile food dispensing vehicles, so a city or county may not require its own license or permit for one. */
const SRC_FL_MOBILE = { label: "myfloridalicense.com", url: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/mobilefood-guide/", quote: "There are three categories of mobile food vehicles licensed by the division", checked: "2026-12-08" };
const SRC_FL_EVENT = { label: "myfloridalicense.com", url: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/temporaryevent-guide/", quote: "Temporary event licenses are food service licenses issued by the division to the participants for the duration of the event.", checked: "2026-12-09" };
const FL_HR = B("Florida DBPR, Division of Hotels and Restaurants", "佛罗里达州商业与职业管理部酒店餐饮处");
export const GENERIC_SOURCES = [SRC_DOL, SRC_SBA, SRC_CA_PLAN, SRC_CA_LOCAL, SRC_LAC_BUILDING, SRC_TX_MFV, SRC_FL_MOBILE, SRC_FL_EVENT];
// the state's own pages on food made in a home kitchen (read Dec 9): Texas DSHS's cottage food page, and CDPH's, which
// sends each cottage food operation to its local environmental health department
// TTB's list of the applications Permits Online takes for a new business, by kind: "Brewery - Brewpub", "Bonded Winery –
// Full Operations", "Distilled Spirits Plant" (read 2026-12-10)
const SRC_TTB_PRODUCERS = { label: "ttb.gov", url: "https://www.ttb.gov/online-services/ponl/ponl-help/preview-applications-for-new-permits-registrations-and-notices" };
const SRC_TX_COTTAGE = { label: "dshs.texas.gov", url: "https://www.dshs.texas.gov/retail-food-establishments/permits-retail-food-establishments/texas-cottage-food-production" };
/** A home business's own permit, where the city's page names one (read 2026-12-09). Each takes the place of the
 *  commercial space's occupancy, use or zoning step the plan leaves out for a business run from home (HOME_LEFT_OUT). */
const HOME_PERMIT: { where: Where; level: Level; name: Bi; agency: Bi; source: Src; plain: Bi }[] = [
  { where: "DEN", level: "city", name: B("Denver zoning permit for a home occupation", "丹佛居家经营分区许可"), agency: B("Denver Community Planning and Development", "丹佛社区规划与发展局"),
    source: { label: "denvergov.org", url: "https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Community-Planning-and-Development/Plan-Review-Permits-and-Inspections/Zoning-Permits/Apply-for-Commercial-Zoning-Permits/Home-Businesses" },
    plain: B("Denver asks anyone who runs a business from home and uses the home address as the business address to get a zoning permit for a home occupation, a home office or a daycare alike. It ends when the resident who runs it no longer does so at that address.", "丹佛要求在家经营并以住址作为营业地址的人取得居家经营分区许可，家庭办公室和托儿所均同。经营的住户不再在该地址经营时，许可即失效。") },
  { where: "MIA", level: "city", name: B("City of Miami accessory use for a home office", "迈阿密市家庭办公室附属用途许可"), agency: B("City of Miami", "迈阿密市"),
    source: { label: "miami.gov", url: "https://www.miami.gov/Business-Licenses/Business-Licensing/Get-a-Certificate-of-Use-CU" },
    plain: B("Miami's page says a business using a home office applies for an accessory use rather than a certificate of use. Odelia confirms what it needs for your address.", "迈阿密市的页面说明，使用家庭办公室的企业申请附属用途许可，而非使用证。Odelia 会按您的地址核实所需材料。") },
  { where: "FFX", level: "county", name: B("Fairfax County home-based business permit", "费尔法克斯县居家经营许可"), agency: B("Fairfax County Department of Planning and Development, Zoning", "费尔法克斯县规划与发展局分区处"),
    source: { label: "fairfaxcounty.gov", url: "https://www.fairfaxcounty.gov/planning-development/zoning/home-based-business" },
    plain: B("Fairfax County takes every home-based business application online through its PLUS portal; the administrative permit costs $140, and a business that has customers or clients come to the home needs a special permit from the Board of Zoning Appeals instead.", "费尔法克斯县所有居家经营申请均通过 PLUS 网上门户提交；行政许可费为 140 美元，若有顾客或客户上门，则须向分区上诉委员会申请特别许可。") },
  { where: "DC", level: "city", name: B("DC Home Occupation Permit", "华盛顿特区居家经营许可"), agency: B("DC Department of Buildings", "华盛顿特区建筑局"),
    source: { label: "dob.dc.gov", url: "https://dob.dc.gov/node/1616176" },
    plain: B("The District says a Home Occupation Permit is required for operating a business from your home, and that you get it before your business license; it is filed online by the resident whose primary residence it is.", "特区规定，在家经营须取得居家经营许可，且须在申领营业执照之前取得；由以该住宅为主要居所的居民网上申请。") },
];
const SRC_CA_COTTAGE = { label: "cdph.ca.gov", url: "https://www.cdph.ca.gov/Programs/CEH/DFDCS/Pages/FDBPrograms/FoodSafetyProgram/CottageFoodOperations.aspx" };
/** A certified food manager: a commercial kitchen's, not a home kitchen's (Texas asks its cottage food operator for a food handler course). */
const FOOD_MANAGER = /food (?:protection |safety |service )?manager|food protection certificate/i;
const SRC_EU = { label: "europa.eu", url: "https://europa.eu/youreurope/business/running-business/start-ups/starting-business/index_en.htm" };
const EU = new Set(["FR", "DE", "ES", "IT", "NL", "IE", "BE", "PT", "AT", "SE", "DK", "FI", "PL", "CZ", "HU", "GR"]);

/** The registry forms that register the business for state sales tax, and those that also register it as an employer. */
const TAX_FORMS = new Set(["md-cra", "hi-bb1", "ut-tax", "ny-dtf-17", "ca-cdtfa", "tx-ap201", "az-tpt", "il-tax", "ma-tax", "fl-dor", "dc-otr", "ga-tax", "pa-tax", "wa-bls", "nj-formation",
  "nj-reg", "nv-tax", "va-tax", "co-tax", "mn-tax", "oh-vendor", "ri-tax-permit", "sc-dor-retail"]);
// Colorado's sales tax registration doesn't open the unemployment account (CDLE does, co-ui); Washington's business
// license does (ESD and L&I open theirs from it), as do Arizona's joint application and Pennsylvania's myPATH.
const EMPLOYER_FORMS = new Set(["md-cra", "hi-ui", "ut-ui", "ny-dol-100", "ca-edd-de1", "tx-twc", "az-tpt", "wa-bls", "nj-formation",
  "nj-reg", "pa-tax", "fl-dor", "co-ui", "ma-dua", "il-ides", "nv-esd", "dc-does", "va-vec", "mn-ui", "oh-ui", "or-payroll", "ga-dol"]);
// The two lists above are kept by hand, and every state added since (Nebraska's, Delaware's, ...) was missing from them,
// so its plan listed the library's sales tax permit and, beside it, "Nebraska sales tax permit: We'll confirm with the
// Nebraska Department of Revenue"; the same for its unemployment account (Dec 5, the jurisdiction sweep). A form also
// counts by what it is: a state's sales tax, seller's or business licence registration, a state's unemployment account,
// a country's tax number, a food business's registration where the EU asks for one.
// Rhode Island's "retail sales permit" and South Carolina's "retail license" are each state's sales tax registration in
// other words; neither title says sales tax, so until Dec 9 every plan there listed it and, beside it, "Sales tax
// permit: We'll confirm with" the same Department (jurisdiction sweep P3).
const TAX_TITLE = /sales (and use )?tax|seller'?s permit|transaction privilege|general excise|vendor'?s licen[cs]e|business licen[cs]e and withholding|combined (business )?(tax )?registration|business tax registration/i;
const NATIONAL_TAX_TITLE = /\btax (registration|number|id|identification|file number)|\bvat (number|registration)|\bgst registration|\bruc\b|\bcnpj\b|\brfc\b|partita iva|business number|\babn\b|\bnif\b|\bsiret\b|steuernummer|\butr\b/i;
const EMPLOYER_TITLE = /unemployment|reemployment|employer (account|registration)/i;
const FOOD_REGISTRATION = /food business (health )?(notice|registration|declaration)|(health|sanitary) notice of operation|aviso de funcionamiento|registration of (a )?food (business|establishment)|declaration of (a )?food|food (premises|establishment) (registration|notification|declaration)/i;
/** Licences whose application carries the plans, so no separate plan review is listed beside them: Pennsylvania's
 *  Department of Agriculture takes "the packet and plans" at RA-AGPLANREVIEW@pa.gov (its retail food page). */
const PLANS_WITH_LICENCE = new Set(["pa-pda-retail"]);
/** County licenses that come on top of a city's, never in place of it: inside a city the city's own receipt is needed
 *  too. Miami-Dade's tax collector: "A business located within a municipality is required to obtain both a city receipt
 *  and a County receipt." Orange County's: "you must first obtain a municipal Business Tax Receipt prior to obtaining an
 *  Orange County Business Tax Receipt." Hillsborough's FAQ answers "Do I need a county business tax receipt if I have a
 *  business in the City of Tampa?" with "Yes." (all read 2026-12-09). Until Dec 9 a business in Coral Gables, Hialeah,
 *  Doral, Plant City or Winter Park was given the county's receipt and no word of its own city's. */
const ON_TOP_OF_CITY = new Set(["mdc-btr", "ocfl-business-tax", "hc-business-tax"]);
const isTaxForm = (f: OfficialForm) => TAX_FORMS.has(f.id) || (f.level === "state" && TAX_TITLE.test(f.title.en)) || (f.level === "federal" && f.where !== "US" && NATIONAL_TAX_TITLE.test(f.title.en));
const isEmployerForm = (f: OfficialForm) => EMPLOYER_FORMS.has(f.id) || (f.level === "state" && EMPLOYER_TITLE.test(f.title.en));
/** Every step a row stands for: its own role (roleOf) and what else its form does. A Brazilian company's opening
 *  through Redesim also gives its tax number; Milan's food business notice is the EU's food business registration. */
function rolesAll(f: OfficialForm | null, a: Application): Role[] {
  const own = roleOf(f, a);
  if (!f) return [own];
  return [own, ...(isTaxForm(f) ? ["tax" as const] : []), ...(isEmployerForm(f) ? ["employer" as const] : []), ...(FOOD_REGISTRATION.test(f.title.en) ? ["food" as const] : []), ...(PLANS_WITH_LICENCE.has(f.id) ? ["plan" as const] : [])];
}
/** What it is says it sells alcohol: "restaurant serving beer and wine", "wine bar", "酒吧" (not "no alcohol"). */
// a bar sells alcohol ("Bar in Hong Kong" had no liquor licence until 2026-12-03), and so does an izakaya;
// a counter called a bar for what it serves or does (a juice, taco or blowout bar: SOFT_BAR, DISH_BAR, SERVICE_BAR in
// src/forms/registry.ts) or a bar stool doesn't. A drink word is read with the word beside it (until 2026-12-09 "For
// Goodness Sake Bakery", "Kindred Spirits Bookstore", a cocktail dress boutique and a root beer float shop each got a
// state alcohol license)
const ALCOHOL_WORDS = new RegExp(String.raw`\b(wine|liquor|alcohol(ic)?|soju|brewery|brewpub|pub|tavern|wine bar|cocktail bar|sports bar|izakayas?)\b|(?<!\b(?:root|ginger|birch)\s)\bbeers?\b|(?<!\b(?:kindred|free|high|good|kind|bright|lifted|holy|team|school|wild|restless|twin|gentle|brave|creative|lost|sister|old|ancestral|happy|young|youthful|nature|forest|mountain|ocean)\s)\bspirits\b|(?<!\b(?:shrimp|prawn|fruit|seafood|crab|lobster)\s)\bcocktails?\b(?!\s+(?:dress(?:es)?|attire|wear|gowns?|rings?|napkins?|sauce|shrimp|wieners?|weiners?|sausages?|hats?|fascinators?|jewel(?:le)?ry))|(?<!\bfor\s(?:[\w'’]+\s)?)\bsake\b|(?<!\b(?:${SOFT_BAR}|${DISH_BAR}|${SERVICE_BAR})\s)\bbar\b(?!\s+(?:${BAR_NOT_PLACE}|${BAR_NO_DRINK}))|啤酒|葡萄酒|白酒|洋酒|酒吧|酒水|卖酒`, "i");
// and the drinking places the plan's food test reads (POURS, src/forms/registry.ts): a saloon, a taproom, a cidery, and
// a plural "bars" that isn't gold, steel, pull-up or granola bars (until 2026-12-10 each of those sold alcohol here); and
// the stores that sell it to take home (LIQUOR_STORES): until 2026-12-10 a package store, a bottle shop, a licorería, a
// slijterij, a 酒屋 or a 酒类专卖店 sold none here
const ALCOHOL = new RegExp(`${ALCOHOL_WORDS.source}|${POURS.source}|${LIQUOR_STORES}`, "i");
// and the same words in the other languages (NO_ALCOHOL_WORDS, src/forms/registry.ts)
const NO_ALCOHOL = new RegExp(NO_ALCOHOL_WORDS, "i");
/** Goods for drinking, and the furniture and tours a drinking word names, which sell no alcohol: a wine rack, wine glass,
 *  cocktail shaker or homebrew supply store, "taproom furniture", a wine tour (until 2026-12-09 each got a state alcohol
 *  license and an alcohol dealer registration), a pub or bar crawl, whose bars pour, and a brewery's, winery's or
 *  distillery's packaging or machines (until 2026-12-10 a "Pub crawl company in Austin, TX" and a "Brewery packaging
 *  company" got the state's alcohol permit). Read out before the alcohol words, so a wine bar that also sells glasses
 *  still pours. */
const DRINKWARE = /\b(?:wine|beer|cocktail|bar|whiske?y|liquor|spirits?|sake|taproom|saloon|pub|brewery|brewing|winery|winemaking|distillery|distilling)\s+(?:packaging|containers?|equipment|machines?|machinery|racks?|glass(?:es|ware)?|stemware|shakers?|stools?|cabinets?|carts?|furniture|tables?|signs?|openers?|fridges?|chillers?|decanters?|aerators?|labels?|accessories|tours?|crawls?)\b|\b(?:wine|beer|cider|mead)[- ]?(?:making|brewing) (?:kits?|suppl(?:y|ies)|equipment)\b|\b(?:cocktail|bar|taproom|saloon|pub|brewery) (?:suppl(?:y|ies)|equipment|tools)\b|\bhome ?brew(?:ing)? (?:suppl(?:y|ies)|shops?|stores?|equipment|kits?)\b/gi;
// a firm that serves a bar or a brewery pours nothing itself: "Bar accounting", "Brewery law firm" (ownWords)
// and a kombucha, root beer or coffee brewery brews no alcohol (notAMaker, src/forms/sectors.ts): until 2026-12-10 each got
// Texas's alcohol permit and TTB's dealer registration
// the drinking places named in other languages (POURS) are written with accents off, as the food test reads them: until
// 2026-12-10 a Hungarian söröző poured nothing here, though the food test read it as a bar
// and a town whose name holds "bar" names no bar: "Diamond Bar Plumbing", "Bar Harbor Gift Shop" (placeNamesOut)
export const sellsAlcohol = (what: string) => {
  const t = notAMaker(placeNamesOut(ownWords(what).replace(DRINKWARE, " ").toLowerCase()));
  return (ALCOHOL.test(t) || POURS.test(unaccent(t))) && !NO_ALCOHOL.test(t); };
/** What it is says it sells food or drink from a vehicle or cart: "food truck", "taco truck", "coffee cart", "餐车". Until
 *  Dec 9 only "food" and four kinds of truck counted, so a coffee cart or a hot dog cart was planned as a building; and
 *  the meals a truck is named for (EATS, src/forms/registry.ts): a burrito, birria or halal truck or cart got no food step. */
export const MOBILE = /\b(?:food|coffee|espresso|tea|boba|bubble tea|taco|ice[- ]?cream|hot[- ]?dogs?|pizza|burgers?|juice|smoothies?|cr[eê]pes?|waffles?|kebabs?|noodles?|dumplings?|bbq|barbecue|desserts?|pretzels?|churros?|street food|lunch|snacks?) (?:trucks?|carts?|trailers?|vans?)\b|\b(?:burritos?|birria|halal|elotes?|lobster rolls?|po['’]?[- ]?boys?|pupusas?|poutine|bao|tortas?|paletas?|shaved? ice|snow ?cones?|kettle ?corn|lemonade|pierogi(?:es|s)?|teriyaki|bento|gyros?|falafel|tamales?|arepas?|empanadas?|seafood|fried chicken|chicken wings?|wings|ramen|sushi|poke|pho|grilled cheese|cheesesteaks?|frozen yogh?urt|fro-?yo|fish (?:and|&) chips|donuts?|doughnuts?|cupcakes?|cookies?|bagels?|sandwich(?:es)?|salads?|soups?|tacos|mac (?:and|&) cheese|kebab|shawarma|bubble waffles?) (?:trucks?|carts?|trailers?|vans?)\b|\bcatering trucks?\b|\bmobile (?:(?:food|coffee|kitchen|cafe)\b|café)|餐车|流动餐|流动摊|(?:咖啡|奶茶|冰淇淋|小吃|美食|热狗)车/i;
export const mobileFood = (what: string) => MOBILE.test(ownWords(simp(what)));
/** What it is says it sells from a stall, stand or booth at a market or an event: "tea stall at the farmers market",
 *  "farmers market stand", "pop-up booth at street fairs", "craft fair vendor", "夜市摊位". The stall stands on ground the
 *  market or the event holds, for its days, so it has no building to build out, sign or occupy. California's Health and
 *  Safety Code 113930 calls a food one a "temporary food facility" that "operates at a fixed location for the duration of
 *  an approved community event or at a swap meet"; Texas permits a temporary food establishment that "operates for a
 *  period of no more than 14 consecutive days in conjunction with a single event or celebration". Until Dec 10 each was
 *  planned as a restaurant: Los Angeles's plan check and building permit, Austin's certificate of occupancy, building
 *  permit and sign permit. A food court's or a hawker centre's stall, a bare "tea stand" and goods "sold at markets"
 *  (which may mean shops) are not read as one. */
const STALL_AT = "(?:farmers?['’]? ?markets?|flea markets?|swap ?meets?|night markets?|(?:craft|art|street|county|state|christmas|holiday|makers?['’]?|artisan|vintage|antique|weekend|sunday|saturday) (?:fairs?|markets?|shows?|festivals?)|street fairs?|festivals?|fairs|bazaars?)";
const STALL_MOD = "(?:(?:the|a|local|our|weekend|weekly|sunday|saturday|community) )*";
const STALL = new RegExp(`\\b(?:stalls?|stands?|booths?|kiosks?) (?:at|in|on) ${STALL_MOD}(?:[a-z]+ )?(?:${STALL_AT}|markets|events)\\b|\\b(?:vendors?|traders?|stallholders?|vending|trading) (?:at|in|on) ${STALL_MOD}(?:[a-z]+ )?${STALL_AT}\\b|\\b${STALL_AT} (?:[a-z]+ ){0,2}(?:stalls?|stands?|booths?|vendors?|traders?|stallholders?|pitch(?:es)?)\\b|\\b(?:market|pop-?up|bazaar) (?:stalls?|stands?|booths?|vendors?|traders?|stallholders?|pitch(?:es)?)\\b|\\bevent (?:stalls?|booths?)\\b|(?:市集|夜市|集市|庙会|展会|农夫市集|农贸市场|跳蚤市场|快闪)的?摊|摆摊`, "i");
// "kettle corn at fairs and festivals", "tamales at the farmers market": the events themselves, where no shop is named
const STALL_EVENTS = new RegExp(`\\b(?:at|in) ${STALL_MOD}(?:farmers?['’]? ?markets?|flea markets?|swap ?meets?|night markets?|(?:craft|street|county|state|art|christmas|holiday) fairs?|fairs|festivals)\\b`, "i");
// The same stall written in the other languages people write here (2026-12-10 bug hunt: a "Puesto de tamales en el
// mercado de agricultores", a "Marktstand mit Crêpes", a 屋台 or a 노점 in Austin was still planned as a restaurant). A
// stall noun and a market or event word together, or a word that is itself a market stall (tianguis, Marktstand, 屋台).
const STALL_NOUN_ABROAD = String.raw`puestos?|casetas?|kioscos?|stands?|[eé]tals?|[eé]choppes?|st[aä]nde?|verkaufsst[aä]nde?|bancarell\p{L}*|barracas?|bancas?|quầy|sạp|tezgah\p{L}*|vendedor(?:es|as?)?|marchands?|h[aä]ndler\p{L}*|venditor[ei]|ambulante`;
const STALL_AT_ABROAD = String.raw`mercados? (?:de agricultores|de productores|campesinos?|de pulgas|de las pulgas|navide[ñn]os?|nocturnos?|de artesan[ií]as?|del agricultor)|mercadillos?|tianguis|ferias?|march[eé]s?(?: (?:fermiers?|de producteurs|aux puces|de no[eë]l|nocturnes?))?|foires?|f[eê]tes?|(?:wochen|bauern|floh|weihnachts|jahr|nacht|kunsthandwerker)m[aä]rkte?n?|volksfest\p{L}*|mercat(?:o|i|ino|ini)|sagr[ae]|fier[ae]|feiras?(?: livres?)?|chợ(?: [dđ]êm)?|pazar\p{L}*|festivale?s?|festiv(?:al|als)`;
const STALL_SELF_ABROAD = String.raw`tianguis|mercadillos?|marktst[aä]nde?|marktst[aä]nden|bancarell\p{L}*|flohmarkt\p{L}*|bauernmarkt\p{L}*|wochenmarkt\p{L}*|barracas? de feira`;
const STALL_CJK_ABROAD = "屋台|露店|マルシェ|ファーマーズマーケット|フリーマーケット|フリマ|朝市|夜市|노점|노점상|장터|플리마켓|파머스 ?마켓|야시장|농산물 ?시장[^。]*(?:부스|노점|가판)";
const L0S = String.raw`(?<![\p{L}\p{N}])`, L1S = String.raw`(?![\p{L}\p{N}])`;
const STALL_ABROAD = new RegExp(`${L0S}(?:${STALL_SELF_ABROAD})${L1S}|${STALL_CJK_ABROAD}`, "iu");
const STALL_NOUN_ABROAD_RE = new RegExp(`${L0S}(?:${STALL_NOUN_ABROAD})${L1S}`, "iu"), STALL_AT_ABROAD_RE = new RegExp(`${L0S}(?:${STALL_AT_ABROAD})${L1S}`, "iu");
/** A place of its own named beside the stall: "Bakery that also sells at the farmers market", "Bakery and cafe with a
 *  booth at the farmers market", "Coffee roastery selling at farmers markets", "Brewery pouring at festivals", "Panadería
 *  que también vende en el tianguis". Until this bug hunt (2026-12-10) each was planned as a stall alone, so a bakery or
 *  a café with a shop lost its food permit, its certificate of occupancy, its building, plan review and sign steps. A
 *  word that only says what the stall is ("Bakery stall", "puesto de panadería", "パン屋の屋台", "bakery goods") is no
 *  place of its own. */
const PREMISES = /\b(?:bakery|bakeries|roaster(?:y|ies)|roasting (?:house|company)|breweries|brewery|brewpub|winery|wineries|distiller(?:y|ies)|taprooms?|tasting rooms?|creamer(?:y|ies)|factory|factories|taqueria|pizzeria|gelateria|patisserie|p[aâ]tisserie|creperie|cr[eê]perie|delicatessen|deli|butcher(?: shop)?|chocolate shop|tea ?house|tea room|coffeehouse|food hall)\b/i;
const PREMISES_ABROAD = /(?<![\p{L}\p{N}])(?:panader[ií]as?|pasteler[ií]as?|cafeter[ií]as?|caf[eé]s?|restaurantes?|restaurants?|tiendas?|local(?:es)? comercial(?:es)?|taquer[ií]as?|tostador(?:a|es)|cervecer[ií]as?|boulangeries?|p[aâ]tisseries?|boutiques?|magasins?|b[aä]ckerei\p{L}*|konditorei\p{L}*|caf[eé]s?|gesch[aä]ft\p{L}*|laden|r[oö]sterei\p{L}*|brauerei\p{L}*|panetteri[ae]|pasticceri[ae]|ristorant[ei]|negozi[oi]?|torrefazion[ei]|padarias?|confeitarias?|lojas?|torrefa[çc][aã]o|ti[eệ]m(?: b[aá]nh)?|nh[aà] h[aà]ng|qu[aá]n|f[ıi]r[ıi]n|lokanta|d[uü]kkan)(?![\p{L}\p{N}])|パン屋|ベーカリー|カフェ|喫茶店|レストラン|店舗|焙煎所|醸造所|ブルワリー|빵집|베이커리|카페|식당|가게|매장|양조장|로스터리/iu;
const PREMISES_ABROAD_WORDS = String.raw`panader[ií]as?|pasteler[ií]as?|cafeter[ií]as?|caf[eé]s?|restaurantes?|restaurants?|tiendas?|taquer[ií]as?|cervecer[ií]as?|boulangeries?|p[aâ]tisseries?|boutiques?|magasins?|b[aä]ckerei\p{L}*|konditorei\p{L}*|gesch[aä]ft\p{L}*|laden|r[oö]sterei\p{L}*|brauerei\p{L}*|panetteri[ae]|pasticceri[ae]|ristorant[ei]|negozi[oi]?|torrefazion[ei]|padarias?|confeitarias?|lojas?|f[ıi]r[ıi]n|lokanta|d[uü]kkan`;
// what only names the stall: "bakery stall", "coffee shop booth", "puesto de panadería", "Bäckerei-Stand", "パン屋の屋台",
// "bakery goods" (the stall's wares)
const STALL_OF = /\b(?:bakery|roastery|brewery|winery|distillery|creamery|taqueria|pizzeria|gelateria|creperie|crêperie|deli|tea ?house|coffee ?house|restaurant|cafe|café|diner|bistro|eatery|grill|coffee shop|tea shop|shop|store)(?:['’]s)?[ -]+(?:pop-?up |market |farmers?['’]? ?market |night market )?(?:stalls?|stands?|booths?|kiosks?|vendors?|tents?|tables?|goods|items|products|treats)\b/gi;
const STALL_OF_ABROAD = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${STALL_NOUN_ABROAD})(?: (?:de|du|de la|des|di|della|da|do|von|der|c[uủ]a))? (?:\p{L}+ ){0,2}(?:${PREMISES_ABROAD_WORDS})(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])(?:${PREMISES_ABROAD_WORDS})-?(?:stand|st[aä]nde)(?![\p{L}\p{N}])|(?:パン屋|ベーカリー|カフェ|喫茶店|レストラン)の?(?:屋台|露店)|(?:빵집|베이커리|카페|식당) ?(?:부스|노점)`, "giu");
const ownPremises = (w: string) => { const rest = w.replace(STALL_OF, " ").replace(/\b(?:farmers?['’]? ?markets?|flea markets?|night markets?|swap ?meets?)\b/gi, " "); const abroad = rest.replace(STALL_OF_ABROAD, " ");
  return STOREFRONT.test(rest) || PREMISES.test(rest) || PREMISES_ABROAD.test(abroad); };
export const eventStall = (what: string) => { const w = ownWords(simp(what));
  return (STALL.test(w) || STALL_EVENTS.test(w) || STALL_ABROAD.test(w) || (STALL_NOUN_ABROAD_RE.test(w) && STALL_AT_ABROAD_RE.test(w))) && !ownPremises(w); };
/** What it is says it is run from the owner's own home: "home bakery", "cottage food", "cakes from my home", "home-based
 *  consulting", "graphic designer working from home", "家庭烘焙", "私房蛋糕", "在家办公". Until Dec 9 a home baker in Houston
 *  was told to get a buildout permit and a certificate of occupancy, and so was a freelancer working from home. A
 *  nursing home's or a funeral home's kitchen is no home kitchen, "home cooking" is a kind of food, and "home-based care"
 *  is care given in the patient's home. */
const AT_HOME = /\bcottage food\b|(?<!\b(?:nursing|care|retirement|funeral|group|mobile|tiny|model|rest|open|show) )\bhome[- ](?:based\b(?! (?:health|nursing|hospice|therapy|primary|medical|senior|elder|patient)\b| care\b)|day ?care\b)|\b(?:from|out of|in) (?:my|our|her|his|their) (?:own )?(?:home|house|apartment)\b(?! (?:towns?|country|state|city)\b)|\b(?:works?|working|run|runs|running|operat\w*|based|from) (?:from|out of|at) home\b|(?<!\baway )\bfrom home\b(?! (?:depot|goods|improvement|decor)\b)|\bmicroenterprise home kitchen\b|在家(?:做|烘焙|烤|制作|办公|工作|经营|开)|居家经营|居家创业/i;
/** Words that name a kind of home kitchen or home office, and that a shop or a restaurant also takes as its name or its
 *  goods: "The Cottage Kitchen" café, "Mama's Home Kitchen" restaurant, a home bakery supply store, a 私房菜馆 (a
 *  private-kitchen restaurant) or a 居家办公用品店 (a home office supplies shop). Until Dec 9 each was read as run from
 *  home and lost its building's steps. They count only where the words name no premises (STOREFRONT). */
const AT_HOME_NAMED = /\bcottage (?:bak(?:er|ers|ery|eries|ing)|kitchens?)\b|(?<!\b(?:nursing|care|retirement|funeral|group|mobile|tiny|model|rest|open|show) )\bhome[- ](?:bak(?:er|ers|ery|eries|ing)\b|kitchens?\b(?! (?:stores?|shops?|supply|supplies|goods|ware|remodel\w*|design\w*|cabinets?|showrooms?)\b))|\bhome(?:bak(?:er|ery|ing))\b|家庭烘焙|家庭厨房|自家厨房|私房(?:烘焙|蛋糕|甜品|菜)|居家办公/i;
const STOREFRONT = /\b(?:restaurants?|cafes?|diners?|bistros?|eatery|eateries|grill|brasserie|supply|supplies|showrooms?|outlets?|storefronts?)\b|\bcafés?(?![a-zà-ÿ])|(?<!\b(?:online|etsy|web|ebay|amazon|instagram|shopify) )\b(?:stores?|shops?)\b|餐厅|餐馆|饭店|饭馆|菜馆|酒楼|食府|用品|门店|店(?!铺?(?:在|开在)?网)/i;
export const atHome = (what: string) => { const w = simp(what); return AT_HOME.test(w) || (AT_HOME_NAMED.test(w) && !STOREFRONT.test(w)); };
/** What it is says it sells a professional service and no goods: a law firm, an accountant or bookkeeper, a consultant,
 *  a recruiter, an insurance or real estate agency, a financial adviser, a translator or a tutor ("律师事务所", "会计事务所",
 *  "代账", "咨询公司", "猎头"). Until Dec 9 each was planned as a shop: California's seller's permit, which CDTFA issues to
 *  those who "sell or lease tangible personal property", Prop 65 product warnings, and the EU's product safety operator.
 *  A business that names goods besides ("consulting and equipment sales", "tutoring and books") still sells goods.
 *  A firm named for the law before its legal form is a law firm too (LAW_NAMED). */
const SERVICES_ONLY = /\b(?:law (?:firm|office|practice|group)s?|attorneys?(?: at law)?|lawyers?|legal services|accounting(?: (?:firm|practice|services|office)s?)?|accountants?|cpa(?: firm)?|bookkeep(?:ing|ers?)|tax (?:preparation|preparers?|prep|services|advis[eo]rs?)|(?:management |business |strategy |hr |it )?consult(?:ing|ancy|ancies|ants?)\b|recruit(?:ing|ment) (?:agency|firm)|staffing (?:agency|firm)|headhunt\w*|insurance (?:agency|agents?|brokers?|brokerage)|real estate (?:agency|agents?|brokerage|brokers?|office)|realtors?|financial (?:advis[eo]rs?|planners?|planning)|translation (?:agency|services|company|office)|translators?|interpret(?:ers?|ing services)|tutor(?:s|ing)?\b)|律师事务所|律所|会计事务所|会计师事务所|代账|代理记账|咨询公司|咨询服务|管理咨询|猎头|保险代理|房产中介|地产中介|翻译公司|补习|家教|培训|辅导班|人力资源|劳务派遣|人才中介|职业介绍/i;
/** A firm named for the law before its legal form: "Smith Law PLLC", "Injury Law LLC", "Elder Law Group, P.C.". Until
 *  2026-12-10 such a line started no account (src/plan/line.ts, LEGAL_FORM), and once its legal form started one it was
 *  planned as a shop, with the sales tax permit a "Law firm" doesn't get. "Mother-in-law LLC" isn't one. And a firm
 *  named for the law after a name of its own, "Smith Law" or "Garcia Family Law" (LAW_FIRM_NAMED, src/forms/trades.ts):
 *  until 2026-12-10 the same. */
const LAW_NAMED = new RegExp(String.raw`\b(?<!-)(?:law|legal)(?: (?:group|offices?|partners|associates))?,? (?:pllc|p\.l\.l\.c\b|llp|l\.l\.p\b|llc|l\.l\.c\b|p\.?c\b|p\.?a\b|inc\b|ltd\b)|${firmNamed(LAW_FIRM_NAMED)}`, "i");
const SELLS_GOODS = /\b(?:\w*(?<!work|photo)shops?|\w*stores?|retail\w*|boutiques?|sells?|selling|sales|products?|goods|suppl(?:y|ies)|brands?|makers?|kits?|boxe?s?|equipment|merchandise|(?:text|note|work|e|story|comic|cook|picture)?books?|software|apps?|e-?commerce|online store|import\w*|wholesal\w*|distribut\w*|manufactur\w*|food|restaurants?|cafe|bakery)\b|商店|门店|零售|销售|产品|商品|批发|进口|餐|店|卖|售/i;
// what it sells keeps the clients named before the service: a "Restaurant consulting" firm may sell a kitchen's
// equipment, so it keeps a shop's steps (LESSONS 2026-12-09 "a law firm was told to get a seller's permit": a service
// that may sell goods keeps its steps), where its trade, its food and its drink leave them out (ownWords). A law firm
// or an accountant sells none, whoever it serves ("Gun shop accounting", "Restaurant law firm", 餐厅会计事务所: until
// Dec 9 each was told to get a seller's or a sales tax permit), so its clients are left out first.
const LAW_ACCOUNTS = /\b(?:law|legal|attorneys?|lawyers?|accounting|accountants?|cpas?|tax)\b|会计|律师|律所/i;
/** How much of a line the sales tax readers below read, as kindOf does (KIND_READS, src/plan/prefill.ts): what a person
 *  wrote past this many characters isn't what the business sells. Until 2026-12-10 they read the whole line, and
 *  "sales tax: a long line is read in under a second" failed CI at 1,018 ms on 200,000 Chinese characters. */
const LINE_READS = 2000;
const lineHead = (what: string) => what.length > LINE_READS ? what.slice(0, LINE_READS) : what;
// The same firms in the other languages people write here (2026-12-10 bug hunt: a "Bufete de abogados" in Houston, a
// 律師事務所 in Flushing, a "Cabinet d'avocats", an Anwaltskanzlei, a 法律事務所 or a 법률사무소 got the state's sales tax
// permit, and in California a seller's permit, because these lists were English and Simplified Chinese only). Letters
// on either side are any script's (\p{L}), so a word inside a longer word isn't read.
const L0 = String.raw`(?<![\p{L}\p{N}])`, L1 = String.raw`(?![\p{L}\p{N}])`;
const ABROAD = (words: string, cjk: string) => new RegExp(`${L0}(?:${words})${L1}|${cjk}`, "iu");
const LAW_ABROAD = String.raw`abogad[oa]s?|bufetes?(?: de abogados)?|despachos? (?:de abogados|jur[ií]dicos?)|asesor[ií]a jur[ií]dica|servicios (?:legales|jur[ií]dicos)|avocats?|avocates?|cabinet d'avocats?|(?:rechts)?anw[aä]lt(?:e|in|innen|s|skanzlei|sb[uü]ro)?|anwaltskanzlei|rechtsanwaltskanzlei|kanzlei|studio legale|avvocat[oaie]|advocacia|advogad[oa]s?|escrit[oó]rio de advocacia|lu[aậ]t s[uư]|v[aă]n ph[oò]ng lu[aậ]t|c[oô]ng ty lu[aậ]t|hukuk b[uü]rosu|avukat(?:l[ıi]k)?(?: b[uü]rosu)?|адвокат\p{L}*|юридическ\p{L}*|юрист\p{L}*`;
const LAW_CJK = "律师|法律事务所|弁护士|律师行|법률사무소|법무법인|변호사";
const ACCOUNTS_ABROAD = String.raw`contador(?:es|as?)?(?: p[uú]blicos?)?|contadur[ií]a|despachos? contables?|asesor[ií]a contable|contabilidad|expert-comptables?|experts?-comptables?|cabinet comptable|comptables?|wirtschaftspr[uü]f\p{L}*|commercialist[ai]|ragionier[ei]|studio (?:commerciale|contabile)|contabilidade|escrit[oó]rio de contabilidade|contadores?|k[eế] to[aá]n|muhasebe(?:ci)?|mali m[uü]şavir(?:lik)?`;
const ACCOUNTS_CJK = "会计|税理士|회계사|회계법인|회계사무소|세무사|세무회계";
const CONSULT_ABROAD = String.raw`consultor[ií]as?|consultor(?:es|as?)?|asesor[ií]as? (?:de gesti[oó]n|empresariales?|de negocios|estrat[eé]gicas?)|conseil(?: en (?:gestion|strat[eé]gie|management))?|cabinet de conseil|consultants?|unternehmensberat\p{L}*|managementberat\p{L}*|steuerberat\p{L}*|consulenz[ae]|consulent[ei]|consultoria|t[uư] v[aấ]n|dan[ıi]şmanl[ıi]k|консалтинг\p{L}*`;
// (and a Spanish tax preparer, "Servicios de Impuestos García", which until 2026-12-10 got Texas's and California's
// sales tax permit, where its twin "Tax preparation service" got neither; Connecticut taxes it, as it does the English)
const TAX_PREP_ABROAD = String.raw`servicios? de impuestos|preparaci[oó]n de impuestos|preparador(?:es|as?)? de impuestos|declaraci[oó]n(?:es)? de impuestos|^impuestos(?! (?:sobre|a la|al|de ventas?|a las ventas))`;
const FIN_ABROAD = String.raw`asesor(?:es|a)? financier[oa]s?|conseillers? financiers?|finanzberat\p{L}*|consulent[ei] finanziari[oe]?|consultor(?:es|a)? financeir[oa]s?`;
const UNTAXED_WORDS_ABROAD = String.raw`${CONSULT_ABROAD}|agencias? inmobiliarias?|inmobiliarias?|agentes? inmobiliarios?|bienes ra[ií]ces|corredor(?:es|a)? de bienes ra[ií]ces|agences? immobili[eè]res?|agents? immobiliers?|immobilienmakler\p{L}*|maklerb[uü]ro|agenzi[ae] immobiliar[ei]|imobili[aá]rias?|corretor(?:es|a)? de im[oó]veis|b[aấ]t [dđ][oộ]ng s[aả]n|emlak(?: ofisi)?|недвижимост\p{L}*|${FIN_ABROAD}|traducci[oó]n(?:es)?|traductor(?:es|as?)?|int[eé]rpretes?|traduction|traduct(?:eur|rice)s?|interpr[eè]tes?|[uü]bersetz\p{L}*|dolmetsch\p{L}*|traduzion[ei]|tradu[çc][aã]o|tradutor(?:es|as?)?|d[iị]ch thu[aậ]t|[cç]eviri|перевод\p{L}*|tutor[ií]as?|clases particulares|profesor(?:es|a)? particular(?:es)?|cours particuliers|soutien scolaire|nachhilfe\p{L}*|ripetizioni|aulas particulares|refor[çc]o escolar|gia s[uư]|[oö]zel ders|${TAX_PREP_ABROAD}`;
const UNTAXED_CJK = "律师|法律事务所|弁护士|律师行|会计事务所|会计师|会计士|税理士|翻訳|通訳|家庭教师|学习塾|进学塾|个别指导|コンサルティング|経営コンサル|不动産仲介|不动産会社|不动産屋|법률사무소|법무법인|변호사|회계사|회계법인|세무사|번역|통역|과외|컨설팅|공인중개사|부동산";
const TAXED_ABROAD = String.raw`inform[aá]tic\p{L}*|informatique|software|logiciels?|datos|donn[eé]es|daten|dati|dados|ciberseguridad|cybers[eé]curit[eé]|seguridad|s[eé]curit[eé]|sicherheit\p{L}*|sicurezza|seguran[çc]a|seguros?|assurances?|versicherung\p{L}*|assicurazion[ei]|n[oó]minas?|paie|lohn\p{L}*|buchhalt\p{L}*|buchf[uü]hrung|tenedur[ií]a|limpieza|nettoyage|reinigung\p{L}*|pulizi[ae]|limpeza|dise[ñn]o|design|conception|gestaltung|impresi[oó]n|imprenta|druckerei|tipograf[ií]a|fotograf\p{L}*|photograph\p{L}*|reclutamiento|recrutement|personalvermittlung|zeitarbeit|selecci[oó]n de personal|web|redes|r[eé]seaux|netzwerk\p{L}*|reparaci[oó]n|r[eé]paration|reparatur\p{L}*|mantenimiento|maintenance|wartung|b[aả]o hi[eể]m|ph[aầ]n m[eề]m|yaz[ıi]l[ıi]m|sigorta|программ\p{L}*`;
const TAXED_CJK = "システム|ソフト|データ|セキュリティ|保险|保険|记帐|給与计算|清掃|デザイン|印刷|写真|소프트웨어|데이터|보안|보험|기장|청소|디자인|인쇄|사진|급여";
const SELLS_ABROAD = String.raw`tiendas?|librer[ií]as?|librair\p{L}*|buchhandlung\p{L}*|livrarias?|papeler[ií]as?|farmacias?|ventas?|vend[eo]\p{L}*|vendita|vente|productos?|produits?|produkte?|prodotti|produtos?|mercanc[ií]as?|magasins?|laden|gesch[aä]ft|negozio|negozi|lojas?|comercio|cửa hàng|b[aá]n h[aà]ng|ma[gğ]aza|sat[ıi][şs]|магазин\p{L}*|продаж\p{L}*`;
const SELLS_CJK = "販売|贩卖|판매|매장|상점|쇼핑몰";
const SERVICES_ONLY_ABROAD = ABROAD(`${LAW_ABROAD}|${ACCOUNTS_ABROAD}|${UNTAXED_WORDS_ABROAD}`, UNTAXED_CJK);
const UNTAXED_ABROAD = SERVICES_ONLY_ABROAD;
const TAXED_ABROAD_RE = ABROAD(TAXED_ABROAD, TAXED_CJK), SELLS_GOODS_ABROAD = ABROAD(SELLS_ABROAD, SELLS_CJK);
const LAW_ACCOUNTS_ABROAD = ABROAD(`${LAW_ABROAD}|${ACCOUNTS_ABROAD}`, `${LAW_CJK}|${ACCOUNTS_CJK}`);
const ACCOUNTS_ONLY_ABROAD = ABROAD(ACCOUNTS_ABROAD, ACCOUNTS_CJK);
const lawAccounts = (w: string) => LAW_ACCOUNTS.test(w) || LAW_ACCOUNTS_ABROAD.test(w);
const sellsGoods = (w: string) => SELLS_GOODS.test(w) || SELLS_GOODS_ABROAD.test(w);
/** A firm named for the agency it is ("Smith Insurance", "Bay Area Staffing", "Garcia Insurance Group") sells that
 *  service as the agency does: until 2026-12-10 each was planned as a shop, with California's seller's permit, which
 *  "Insurance agency" and "Staffing agency" don't get; and so does a brokerage named for its trade ("Smith Realty",
 *  "Smith Real Estate"), which until 2026-12-10 got the seller's permit "Real estate brokerage" doesn't. */
const NAMED_SERVICES = new Set(["insurance", "employmentAgency", "realEstate"]);
const namedService = (w: string) => namedTrades(w).some(k => NAMED_SERVICES.has(k));
/** A mortgage broker or lender sells no goods and makes a loan, a service no state of UNTAXED_STATES, nor Texas or New
 *  York, taxes: Texas Pub. 96-259 lists the 16 services Texas taxes, and none is brokering or making a loan (read Dec
 *  10); New York's "Do I Need to Register for Sales Tax?": "Sales of services are generally exempt ... unless they are
 *  specifically taxable". Until 2026-12-10 "Mortgage broker" was planned as a shop, with California's seller's permit
 *  and the sales tax permit of Texas, New York, Ohio and Arizona. Connecticut's and Iowa's lists weren't read for it,
 *  so it keeps theirs. A firm named for its loans ("Smith Mortgage", "Garcia Home Loans", "Smith Lending") or, in
 *  Spanish, for them first ("Préstamos García", "Hipotecas López") is the same lender. */
const MORTGAGE = new RegExp(String.raw`\bmortgage (?:brokers?|brokerages?|lenders?|lending|compan(?:y|ies)|loan originators?|`
  + String.raw`bankers?|banking|offices?)\b|房贷经纪|按揭经纪|按揭公司`, "i");
const mortgage = (w: string) => MORTGAGE.test(w) || namedTrades(w).includes("lending")
  || (/^(?:pr[eé]stamos|pr[eé]stamistas?|hipotecas)\b/i.test(w.trim()) && tradesOf(w).includes("lending"));
/** An insurance agency named in Spanish, "Seguros García" or "Agencia de Seguros López": until 2026-12-10 it got
 *  California's seller's permit, which "Insurance agency" doesn't. Texas taxes insurance services, so it keeps Texas's
 *  (TAXED_ABROAD). "Seguros" names the agency only first: "Viajes Seguros" is a travel agency. */
const INSURANCE_ABROAD = ABROAD(String.raw`^seguros|agencias? de seguros|aseguranzas?|corredor(?:es|as?)? de seguros`, "(?!)");
/** An insurance or staffing agency sells no goods either, whoever it serves ("Restaurant insurance", "Bar staffing"),
 *  as a law firm or an accountant doesn't (LAW_ACCOUNTS), so its clients are left out first. */
const AGENCY_ONLY = /^(?:insurance|staffing)(?: (?:agency|agencies|agents?|brokers?|brokerage|services?|solutions|group))?$/i;
export const servicesOnly = (what: string) => { const w = simp(lineHead(what)), own = ownWords(w); return segmentOf(w) === "retail" && (SERVICES_ONLY.test(w) || LAW_NAMED.test(w) || SERVICES_ONLY_ABROAD.test(w) || INSURANCE_ABROAD.test(w) || namedService(w) || mortgage(w)) && !sellsGoods(lawAccounts(own) || AGENCY_ONLY.test(own.trim()) ? own : clientsOut(w)); };
/** A service Texas and New York don't tax: neither state taxes legal, consulting, real estate, financial planning,
 *  translation or tutoring work (Texas Pub. 96-259 lists the services it taxes, and Pub. 94-127 calls consulting and
 *  tax returns nontaxable; New York's TB-ST-175: "Sales of services are generally exempt ... unless they are
 *  specifically taxable"), so a law firm there needs no sales tax permit. An accounting office needs none in New York
 *  (TB-ST-175 names it) but may in Texas, which taxes accounts payable, billing and payroll work. A line that names a
 *  service either state taxes beside it (IT, data, security, insurance, payroll, cleaning, design, staffing) keeps it;
 *  a law firm or an accountant is read without the clients it names ("Insurance law firm", "Auto repair shop accounting"). */
const UNTAXED = /\b(?:law (?:firm|office|practice|group)s?|attorneys?(?: at law)?|lawyers?|legal services|(?:management |business |strategy |hr |human resources )?consult(?:ing|ancy|ancies|ants?)|real estate (?:agency|agencies|agents?|brokerage|brokers?|offices?)|realtors?|realty|(?<=\S\s)real ?estate(?=\s*$)|financial (?:advis[eo]rs?|planners?|planning)|translation (?:agency|services|company|office)|translators?|interpret(?:ers?|ing services)|tutor(?:s|ing)?|tax (?:preparation|preparers?|prep|advis[eo]rs?)|accounting(?: (?:firm|practice|office)s?)?|accountants?|cpas?(?: firm)?)\b|律师事务所|律所|会计事务所|会计师事务所|咨询公司|管理咨询|房产中介|地产中介|翻译公司|补习|家教|培训|辅导班/i;
const TAXED = /\b(?:it|i\.t\.|tech\w*|computers?|software|data|cyber\w*|security|network\w*|cloud|information|insurance|payroll|bookkeep\w*|billing|credit|collections?|debt|telecom\w*|telephone|answering|clean\w*|janitorial|landscap\w*|pest|repairs?|maintenance|parking|storage|interior|decorat\w*|design\w*|staffing|recruit\w*|headhunt\w*|temp\w*|investigat\w*|detective|amusement|entertainment|events?|hotels?|print\w*|photo\w*|video\w*|web\w*|hosting|massage|tattoo\w*|groom\w*|alarms?|lawns?|pools?|towing|moving|laundry|shipping|couriers?|delivery|spas?)\b|代账|记账|保险|猎头|派遣|软件|数据|信息|安保|保洁|装修|设计|印刷|摄影/i;
/** Connecticut and Iowa tax some of these services by name, so there the service decides. Connecticut's DRS lists
 *  "Business analysis, management, management consulting, and public relations services" and "Lobbying or consulting
 *  services" (portal.ct.gov, Services Subject to Sales and Use Taxes, read Dec 10), and SN 91(17) taxed tax
 *  preparation, which an accounting office often does, and its 1992 word on investment advice is archived: a law firm,
 *  a realtor, a translator or a tutor gets no sales tax permit there, the others keep it. Iowa taxes services "only when
 *  specified by Iowa law" (revenue.iowa.gov), and Iowa Code 423.2(6) names "Investment counseling" and none of the rest:
 *  a financial advisor keeps Iowa's permit, the others get none. */
const CT_TAXED = /\bconsult|\btax (?:preparation|preparers?|prep|advis)|\bfinancial|\baccount|\bcpas?\b|咨询|会计/i, IA_TAXED = /\bfinancial/i;
// The same in the other languages read above: consulting, accounting or tax advice, and financial advice, keep Connecticut's
// permit; financial advice keeps Iowa's.
const CT_TAXED_ABROAD = ABROAD(`${CONSULT_ABROAD}|${ACCOUNTS_ABROAD}|${FIN_ABROAD}|${TAX_PREP_ABROAD}`, `${ACCOUNTS_CJK}|コンサルティング|経営コンサル|컨설팅`), IA_TAXED_ABROAD = ABROAD(FIN_ABROAD, "(?!)");
export const untaxedNeeds = (what: string): { untaxed?: true; untaxedNY?: true; untaxedCT?: true; untaxedIA?: true } => { what = lineHead(what); const own = ownWords(simp(what)), w = lawAccounts(own) ? own : simp(what); return !(UNTAXED.test(w) || LAW_NAMED.test(w) || UNTAXED_ABROAD.test(w) || mortgage(w)) || TAXED.test(w) || TAXED_ABROAD_RE.test(w) ? {} : { ...(/\baccount|\bcpas?\b|会计/i.test(w) || ACCOUNTS_ONLY_ABROAD.test(w) ? { untaxedNY: true } : { untaxed: true }), ...(CT_TAXED.test(w) || CT_TAXED_ABROAD.test(w) || mortgage(w) ? {} : { untaxedCT: true }), ...(IA_TAXED.test(w) || IA_TAXED_ABROAD.test(w) || mortgage(w) ? {} : { untaxedIA: true }) } as const; };
/** A business that sells only a service (servicesOnly): what its state doesn't tax (untaxedNeeds), and, when it hires no
 *  one, that the one registration some states open for sales tax and withholding together covers nothing it does
 *  (soloUntaxed, SOLO_LEFT_OUT in src/forms/registry.ts). */
export const serviceNeeds = (what: string, employees: boolean) => { const u = untaxedNeeds(what); return { services: true as const, ...u, ...(!employees && (u.untaxed || u.untaxedNY) ? { soloUntaxed: true as const } : {}) }; };
/** A step that already permits a vehicle or a pitch: where the library lists one, the row naming who to ask is left out. */
const VEHICLE_STEP = /\b(?:mobile|street|trucks?|carts?|vans?|vehicles?|pitch(?:es)?|hawk\w*|vend\w*|market stalls?)\b|流动|摊|餐车|小贩/i;
/** What it is says it bakes bread, cakes or pastry for sale. */
export const bakes = (what: string) => /\bbaker(y|ies)\b|\bbak(es?|ing)\b|\bbread\b|\bpastr(y|ies)\b|\bcakes?\b|\bpatisserie\b|烘焙|面包|蛋糕|饼店|西饼|糕点/i.test(what);
/** What it is says it imports what it sells, in Simplified or Traditional (進口, 進出口): until 2026-12-10 a 进出口公司 was
 *  read as importing nothing, and got a shop's building steps where an "Import export company" got CBP's. */
export const imports = (what: string) => /\bimport(s|er|ers|ing)?\b|进口|进出口|跨境/i.test(simp(ownWords(what)));
/** What it is says it puts tables outside: "café with a terrace", "outdoor seating", "露台". */
export const terrace = (what: string) => /\bterrace\b|\bterrasse\b|outdoor (seating|tables)|sidewalk (cafe|café|seating|tables)|pavement (cafe|café|tables)|patio|露台|外摆/i.test(what);

/** What it is says it has live entertainment on a regular basis: "jazz bar", "restaurant with live music", "karaoke",
 *  "a DJ on weekends", "comedy club", "驻唱", "卡拉OK". Its own words only ("Live music booking agency for restaurants" is
 *  an agency), and never when they say it has none ("no live music"). The city's entertainment permit is then a step of
 *  the plan (la-police-ces, sf-llp, chi-ppa), not an "if you plan" line (docs/AUTONOMY.md items 8, 10 and 35). */
const SHOWS = /\blive[- ](?:music|bands?|jazz|blues|entertainment|performances?|performers?|shows?|djs?|comedy|acts?|singers?|musicians?)\b|\b(?:jazz|blues|piano|karaoke|comedy|cabaret) (?:bar|club|lounge|night)s?\b|\bkaraoke\b|\bdjs?\b|\bstand-?up comedy\b|\bcomedy (?:shows?|nights?)\b|\bopen[- ]mic\b|\bcabaret\b|\bburlesque\b|\bdrag (?:shows?|brunch|nights?)\b|\bdinner theat(?:er|re)\b|\bmusic venue\b|m[uú]sica en vivo|现场(?:音乐|演出|乐队|表演|演奏)|驻唱|乐队演出|卡拉\s*ok|\bktv\b|爵士(?:酒)?吧|脱口秀/i;
// a business that serves performers or sells to them has no stage of its own: "DJ equipment store", "Live music booking agency"
const SHOWS_TRADE = /\b(?:booking|talent|equipment|gear|rentals?|hire|suppl(?:y|ies)|lessons?|school|academy|agency|instruments?|records?|vinyl)\b|租赁|培训|经纪|器材/i;
// Their own words that say there is none, in each language a business writes them (2026-12-18, the bug hunt): until then
// only "no/without live music" in English and 不/无/没有 in Simplified Chinese counted, so "Restaurante sin música en
// vivo", "we don't have live music", "without any live music", "never live music", "live music: none" and 沒有現場音樂
// put Los Angeles's Police Commission permit in the plan from the owner's own words, and "sans musique live", "keine
// Livemusik", "senza musica dal vivo", "sem música ao vivo", ライブ演奏なし, 라이브 음악 없음 and "không có nhạc sống"
// let an app's "Live music" listing outweigh them (src/plan/showsStep.ts). A "no" about one kind next to another the
// business has ("Live music, no DJs") isn't none: what's left once the denied words are read out still says a show.
const SHOW_NOUN = "(?:live[- ]?)?(?:music|bands?|djs?|karaoke|entertainment|shows?|performances?|performers?|musicians?|singers?|acts?|comedy)";
const NO_SHOWS_G = new RegExp([
  `\\b(?:no|without(?:\\s+any)?|never(?:\\s+any)?|not\\s+any|none\\s+of\\s+the|(?:do|does|will|would)\\s*n[o']?t\\s+(?:have|offer|host|do|feature|play)(?:\\s+any)?|(?:don|doesn|won)'?t\\s+(?:have|offer|host|do|feature|play)(?:\\s+any)?)\\s+${SHOW_NOUN}\\b(?:\\s+(?:or|and|nor|/)\\s+${SHOW_NOUN}\\b)*`,
  `\\b${SHOW_NOUN}\\s*[:：=]\\s*(?:none|no|n/?a)(?=\\s*(?:[.,;)]|$))`,
  "\\b(?:sin|no hay|no tenemos|no ofrecemos|nada de)\\s+(?:m[uú]sica|bandas?|djs?|karaoke|espect[aá]culos?|shows?|conciertos?)(?:\\s+(?:en vivo|en directo))?",
  "\\b(?:sans|pas de|aucune?)\\s+(?:musique|concerts?|groupes?|djs?|karaok[eé]|spectacles?)(?:\\s+(?:live|en direct|en live))?",
  "\\b(?:keine?n?|ohne)\\s+(?:live-?)?(?:musik|bands?|djs?|karaoke|konzerte?|auftritte?|unterhaltung)",
  "\\b(?:senza|niente|nessuna?)\\s+(?:musica|band|dj|karaoke|concerti|spettacoli)(?:\\s+dal vivo)?",
  "\\b(?:sem|n[aã]o temos|nada de)\\s+(?:m[uú]sica|bandas?|djs?|karaok[eê]|shows?|espet[aá]culos?)(?:\\s+ao vivo)?",
  "(?:ライブ|生演奏|演奏|カラオケ|音楽)[^。、,，]{0,6}?(?:なし|無し|ありません|はない|がない|しない|しません)",
  "(?:라이브|공연|밴드|노래방|음악)[^.,，、]{0,8}?(?:없음|없습니다|없어요|없다|안\\s?함|안\\s?합니다)",
  "\\bkh[oô]ng\\s+(?:c[oó]\\s+)?(?:nh[aạ]c|ban nh[aạ]c|karaoke|bi[eể]u di[eễ]n|djs?)(?:\\s+s[oố]ng)?",
  "(?:不|无|無|没有|沒有|不会有|不設|不设|不提供|从不|從不|禁止)(?:设|提供|安排)?(?:现场|現場|驻唱|駐唱|演出|乐队|樂隊|卡拉\\s*ok|ktv)",
  "(?:现场|現場)(?:音乐|音樂|演出|表演)\\s*[:：]\\s*(?:无|無|没有|沒有|否)",
].join("|"), "gi");
const NO_SHOWS = new RegExp(NO_SHOWS_G.source, "i");
const noneSaid = (w: string) => NO_SHOWS.test(w) && !SHOWS.test(w.replace(NO_SHOWS_G, " "));
/** Their own words say there is none: "no live music", "without a DJ", "不设驻唱". What an app lists never outweighs it. */
export const noShows = (what: string) => noneSaid(simp(ownWords(what)));
export const liveShows = (what: string) => { const w = simp(ownWords(what)); return SHOWS.test(w) && !noneSaid(w) && !SHOWS_TRADE.test(w); };

type Role = "entity" | "ein" | "tax" | "employer" | "plan" | "food" | "license" | "building" | "publication" | "other";
/** What a form does in an opening, so the rows can be chained in order. */
function roleOf(f: OfficialForm | null, a: Application): Role {
  // an abstention's "We'll confirm with <office>" names who to ask, not what the step is
  const k = `${a.official ?? a.id} ${a.name.en.replace(/:\s*We'll confirm with .*$/, "")}`.toLowerCase();
  if (f?.id === "irs-ss4") return "ein";
  if (f?.id === "ny-dos-pub") return "publication";
  if (f?.needs?.newEntity || a.id === "pv-g-formation") return "entity";
  if (f ? isTaxForm(f) : /-tax$/.test(a.id)) return "tax";
  if (f ? isEmployerForm(f) : /employer/.test(a.id)) return "employer";
  if (/plan (check|review)/.test(k)) return "plan";
  if (/building permit|tenant improvement|finish-out|build-out/.test(k)) return "building";
  // the permit that lets a food place open: a food form (or one only restaurants file) that issues a permit or licence,
  // not a course, a plan review, a sign or the building. Chicago's business licence is its food licence. Boston's common
  // victualler licence comes before the health permit, so it isn't the permit itself. A tax license only restaurants
  // need (New Hampshire's meals and rentals tax license, from its Department of Revenue Administration) isn't either.
  // a general business license a county or city issues to restaurants among others (unincorporated Los Angeles County's)
  if (/business (tax|license|licence|registration|certificate)/.test(k) && !/food/.test(k) && (a.level === "city" || a.level === "county")) return "license";
  const foodForm = f ? !!f.needs?.food || f.id === "chi-license" || (f.level !== "federal" && f.segments.includes("restaurant") && !f.segments.includes("seller") && !f.segments.includes("warehouse")) : /food/.test(a.id);
  if (foodForm && /permit|licen|approval|dealer|food business registration/.test(k) && !/manager|handler|protection certificate|pre-opening|\bplan\b|\bsign|occupancy|publication|building|fire|hazard|insurance|assembly|formula|premises|victualler|wine|liquor|alcohol|beer|community board|cleanliness|\btax\b|entertainment|live performance/.test(k)) return "food";
  if (/business (tax|license|licence|registration|certificate)|certificate of use|commercial activity|occupational tax|municipal (trade )?licen[cs]e|trade licen[cs]e/.test(k) && (a.level === "city" || a.level === "county")) return "license";   // a county licenses businesses in its unincorporated towns; Riyadh's Balady and Doha's municipality license the premises
  return "other";
}

/** A fixed food place's own health permit or plan review, which a food truck's plan leaves out (the vehicle holds its
 *  own: src/forms/mobileFood.ts). The guides' food-truck pages use it (scripts/build-guides.mts). */
export const fixedFoodStep = (f: OfficialForm, today: string) => !f.needs?.truck && ["food", "plan"].includes(roleOf(f, fromForm(f, today)));

const WHEN = {
  ship: B("Before the first shipment", "首批货物发运前"),
  sale: B("Before the first sale", "首笔销售前"),
  store: B("Before this store opens", "本店开业前"),
};

const ORDER: Record<Role, number> = { entity: 5, ein: 10, publication: 13, tax: 20, plan: 50, license: 55, employer: 60, building: 65, food: 76, other: 50 };

/** "the California Secretary of State", "your county's health department": an agency as the object of "confirm with". */
const theAgency = (a: Bi): Bi => B(/^(the|your)\b/i.test(a.en) ? a.en : `the ${a.en}`, a.zh);
const NO_QUOTE = B("Placetta has no current quote from the agency's own page saying this applies here, so Odelia doesn't claim it: she confirms with the agency before it counts in your plan, and never states a fee for it.",
  "快哉目前没有机构官方页面上说明此项适用于此地的最新原文，所以 Odelia 不会断言：她会先向机构核实，再计入您的计划，也不会为此报出费用。");
/** Fail closed: the row says Odelia doesn't know, names who to ask, and states no fee or time. Ids, forms and lines stay. */
function abstain(a: Application, ask: Bi, feeNote: Bi = NO_QUOTE): Application {
  const said = confirm(ask.en, ask.zh);
  const name = /We'll confirm with/.test(a.name.en) ? a.name : B(`${a.name.en}: ${said.en}`, `${a.name.zh}：${said.zh}`);
  const { quote: _q, checked: _c, quoteEn: _e, ...source } = a.source;
  return { ...a, name, abstain: true, fees: [{ label: B("Government fee", "政府规费"), amount: 0, tbd: true }], feeNote, est: CONFIRMS, source };
}

export function fromForm(f: OfficialForm, today: string): Application {
  const fields: Field[] = f.fields.map(o => ({
    id: o.id,
    label: o.line ? B(`${/^\d/.test(o.line) ? "Line " : ""}${o.line}: ${o.label.en}`, `${/^\d/.test(o.line) ? "第 " + o.line + " 行" : o.line}：${o.label.zh}`) : o.label,
    value: "",
  }));
  const checklist: CheckItem[] = (f.attach ?? []).map((l, k) => ({ id: "c" + k, label: l, state: "missing" as const }));
  // the quote behind the row, as last seen on its page (src/plan/ask.ts): none, or none recent enough, and the row abstains
  const seen = f.proof ? proofCurrent(f.proof, today) : undefined;
  const a: Application = {
    id: "pv-" + f.id, name: f.title, agency: f.agency, level: f.level, status: "todo", official: f.id, preview: true, plain: f.plain ?? f.how,
    fees: [{ label: B("Government fee", "政府规费"), amount: f.fee ?? 0, ...(f.fee == null ? { tbd: true } : {}) }],
    ...(f.currency && f.currency !== "USD" ? { currency: f.currency } : {}),
    feeNote: f.feeNote ?? (f.fee == null ? FEE_SET : FEE_PUB),
    est: f.takes ?? NO_TIME, renews: f.renews,
    source: { label: host(f.info || f.url), url: f.info || f.url, ...(f.proof && seen ? { quote: f.proof.quote, checked: seen, ...(f.proof.en ? { quoteEn: f.proof.en } : {}) } : {}) }, form: same(f.form), fields, checklist,
    ...(f.specialist ? { specialist: f.specialist } : {}),
  };
  // a certificate staff earn or insurance from an insurer: the owner's step, with nothing for Placetta to fill
  const yours = selfStep(f);
  if (yours) { a.yours = yours; a.fields = []; a.next = YOURS[yours]; }
  return seen ? a : abstain(a, theAgency(f.agency));
}

/** A step the library has no form for. With `ask`, it claims nothing and names who to ask (an abstention); without it,
    it claims the step, which needs a quote from its source page seen recently, else it abstains too. */
type GenericRow = { id: string; level: Level; name: Bi; agency: Bi; plain: Bi; source: Src; ask?: Bi; est?: Bi; feeNote?: Bi; fee?: number; currency?: string };
function generic(g: GenericRow, today: string): Application {
  const a: Application = {
    id: "pv-g-" + g.id, name: g.name, agency: g.agency, level: g.level, status: "todo", preview: true, plain: g.plain,
    fees: [{ label: B("Government fee", "政府规费"), amount: g.fee ?? 0, ...(g.fee == null ? { tbd: true } : {}) }],
    ...(g.currency && g.currency !== "USD" ? { currency: g.currency } : {}),
    feeNote: g.feeNote ?? B("Not in Placetta's registry yet for this place. Odelia reads the agency's page and confirms the fee.", "这个地方的费用还没有收录在快哉的登记库中。Odelia 会查阅机构页面并确认。"),
    est: g.est ?? CONFIRMS, source: g.source, fields: [], checklist: [],
  };
  if (g.ask) return abstain(a, g.ask, a.feeNote);
  const seen = g.source.quote ? proofCurrent({ read: g.source.url, quote: g.source.quote }, today) : undefined;
  return seen ? { ...a, source: { ...g.source, checked: seen } } : abstain(a, theAgency(g.agency));
}

/** A step the library has no form for, told by the country's own government pages (src/world/facts.ts): their words, the
 *  page and the day. The row claims the step and what those sentences say, and no more: the fee stays unsummed, in the
 *  page's own words, and what the pages leave out is what Odelia confirms. */
function told(g: GenericRow, facts: WorldFact[]): Application {
  const lead = facts.find(f => f.kind !== "later") ?? facts[0], fee = facts.find(f => f.kind === "fee" || f.kind === "both"), takes = facts.find(f => f.kind === "time" || f.kind === "both");
  // what to do now first; what comes after opening (the annual return, a late fee) only when there is room for it
  const rest = [...facts.filter(f => f.kind !== "later"), ...facts.filter(f => f.kind === "later")].slice(0, 3);
  return {
    id: "pv-g-" + g.id, name: g.name, agency: lead.agency, level: g.level, status: "todo", preview: true, told: true,
    plain: B(rest.map(f => f.say.en).join(" "), rest.map(f => f.say.zh).join("")),
    fees: [{ label: B("Government fee", "政府规费"), amount: 0, tbd: true }],
    ...(g.currency && g.currency !== "USD" ? { currency: g.currency } : {}),
    feeNote: fee ? fee.say : B("The government's pages Placetta has read don't state this fee. Odelia confirms it with the office before you pay anything.", "快哉读到的政府页面没有写明这项费用。付款之前，Odelia 会先向主管机关核实。"),
    est: takes ? takes.say : CONFIRMS, source: { label: host(lead.url), url: worldLink(lead), quote: lead.quote, checked: lead.read }, fields: [], checklist: [],
  };
}

/* --------------------------------------------------------------- the plan */

/** Whether the business makes, serves, sells or imports food. An importer or seller of tea, coffee or drinks deals in
 *  food too (FDA registers it; CPSC's certificate isn't for it). Whole words, and never a furniture brand: "teak", a
 *  "coffee table" or a "tea cabinet" isn't food. The instant plan and find_official_forms read it the same way. */
export function dealsInFood(what: string, segment: Segment = segmentOf(what)): boolean {
  // a firm that serves restaurants sells no food: "Restaurant accounting", "Bakery law firm" (ownWords)
  what = ownWords(what);
  if (onlyNamesFood(what, part => foodWords(part, segmentOf(part)))) return false;
  return foodWords(what, segment);
}
function foodWords(what: string, segment: Segment): boolean {
  // and a plant that makes food or a wholesaler that sells it: a tortilla factory, a produce wholesaler (foodTrade)
  return segment === "restaurant" || !!foodTrade(what) || FOOD_GOODS.test(what) || FOOD_STORES.test(what)
    || (!FURNITURE.test(what) && /\b(teas?|coffees?|beverages?|drinks?|juices?|candy|candies|confectionery|spices?(?! girls\b)|sauces?|seasonings?|noodles?)\b|茶|咖啡|饮料|饮品|糖果|调料|酱/i.test(what));
}
/** A store for food to take home, in the languages Placetta speaks: the lists the form's kind and the Grocery chip read.
 *  A market is for food, not a stock, flea or art market and not market research (MARKET_WORDS): until Dec 9 "market"
 *  anywhere in the words, "marketing" too, meant food. */
const FOOD_STORES = new RegExp([GROCERY_STORES, MEAT_STORES, FISH_STORES, PRODUCE_STORES, CANDY_STORES, SPECIALTY_STORES, CONVENIENCE_STORES, TORTILLA_STORES, MARKET_WORDS].join("|"), "i");
/** Food a shop sells packaged or by weight: a butcher, a cheese shop, a chocolate shop, a convenience store, 豆腐 or 泡菜. */
const FOOD_GOODS = /grocer|supermarket|food|snack|chocolate(?! (?:labs?|labradors?|lab puppies)\b)|fudge|popcorn|jerky|\bjams?\b|kimchi|tofu|cheese(?! (?:graters?|knives?|boards?|slicers?|cloths?|planes?)\b)|butcher(?!['’]?s? (?:blocks?|paper|knives?|twine|aprons?|block countertops?)\b)|\bmeats?\b(?! (?:smokers?|grinders?|slicers?|thermometers?|hooks?|tenderizers?|probes?)\b)|seafood|convenience store|bodega|超市|生鲜|食品|零食|巧克力|泡菜|豆腐|肉店|肉铺|鲜肉|海鲜|便利店/i;

/** Where an existing company was formed, against the store's state: "here" (nothing to register), "other" (another US
 *  state: it registers here as a foreign company), "abroad" (another country: the same registration, and the federal
 *  filings a foreign company owes), or undefined when it isn't known. */
export function companyHome(formedIn: string | undefined, where: string): "here" | "other" | "abroad" | undefined {
  const f = (formedIn ?? "").trim();
  if (!f) return undefined;
  if (/^(abroad|foreign|overseas|境外|海外)$/i.test(f)) return "abroad";
  const st = usPlace(where).state ?? stateOf(where);
  const code = /^[A-Za-z]{2}$/.test(f) && STATES[f.toUpperCase()] ? f.toUpperCase() : stateOf(f);
  if (!code) return "abroad";   // a country, not a US state
  return st && code === st ? "here" : "other";
}

/** Whether the words say the US company has an owner outside the US: a Chinese, foreign or overseas parent, owner or
 *  investor ("US subsidiary of a Chinese company", "中资", "海外母公司"). Ownership words only: a "Chinese restaurant",
 *  "imports from China" or a "foreign film" says nothing about who owns the company. */
const OWNED_ABROAD = /\b(chinese|china|foreign|overseas|offshore|non-us|non-u\.s\.)[- ](owned|parent|parent company|company|corporation|holding|shareholders?|owners?|investors?|headquarter(s|ed)|hq)\b|\b(foreign|overseas)[- ]invested\b|\b(subsidiary|branch|arm) of (a |an |the )?(chinese|china|foreign|overseas)\b|\bowned by (a |an )?(chinese|china|foreign|overseas)\b|\b(parent|headquarters|hq)( company)? (is )?(in|from) (china|abroad|overseas)\b|中资|外资|港资|台资|中国(公司|企业|集团)|海外母公司|境外母公司|中国母公司|国内母公司|母公司在(中国|国内|海外|境外)|总部在(中国|国内|海外|境外)|境外股东|外国股东|海外股东|中国股东|境外投资|外商投资|外商独资/i;
export const ownedAbroad = (what: string) => OWNED_ABROAD.test(what);
/** The business fact the first workspace keeps for the intake's ownership answer (src/plan/start.ts). */
export const FOREIGN_OWNED_LABEL = B("Owned 25% or more from outside the US", "25% 或以上股份由美国境外持有");
/** That fact, read back: true or false when it is on file, undefined when it isn't. */
export function ownedAbroadFact(facts: { label: { en: string }; value: { en: string } }[]): boolean | undefined {
  const f = facts.find(x => x.label.en === FOREIGN_OWNED_LABEL.en);
  return f ? /^yes\b/i.test(f.value.en.trim()) : undefined;
}

/** Words that say the business is (or will be) a corporation, not an LLC. */
const CORP_WORDS = /\b(c|s)[- ]?corp(oration)?\b|\bcorporation\b|\bincorporated\b|[CS] ?型公司|股份有限公司/i;

export function previewPlan(what: string, where: string, opening?: string, o: PreviewOptions = {}): PreviewPlan {
  // what it is, read in Simplified (src/zhFold.ts): a 火鍋店 is a 火锅店. Only for matching; nothing here shows these words.
  what = simp(what);
  // and a firm named for its trade first, in French or Portuguese, as its English twin ("Assurances Dupont" is an
  // "Insurance agency"): only for matching too
  what = firmTwin(what) ?? what;
  const today = o.today ?? daysFromNow(0);
  const segment = segmentOf(what);
  // what it is, without the clients a service firm names: "Furniture store consulting" sells no furniture (ownWords)
  const own = ownWords(what);
  const food = dealsInFood(what, segment);
  // a food truck or cart has no premises to build out or put a sign on
  const mobile = mobileFood(what);
  const info = placeInfo(where), places = placesOf(where);
  const country = info.country ?? "US";
  const us = country === "US";
  // food from the owner's own home kitchen in the US: made under the state's home food rules, in a home that is no
  // commercial space to build out, sign or occupy (HOME_LEFT_OUT)
  const fromHome = us && !mobile && atHome(what), homeFood = fromHome && food;
  // a stall or booth at a market or an event in the US: no premises of its own, like a truck (eventStall); its food is
  // permitted for the event (TEMPORARY_FOOD)
  const stall = us && !mobile && !fromHome && eventStall(what);
  // sells a professional service and no goods: no seller's permit for goods, and no product steps (SERVICES_ONLY)
  const services = !food && !mobile && servicesOnly(what);
  const employees = o.employees ?? true, buildout = o.buildout ?? !(mobile || stall || fromHome);
  // a maker of alcohol sells what it makes (alcoholMaker): until 2026-12-10 a distillery or a winery sold none on its plan
  const maker = alcoholMaker(what);
  const alcohol = o.alcohol ?? (sellsAlcohol(what) || !!maker.makesAlcohol);
  // a furniture brand: wood goods, upholstered furniture and clothing storage units, read from what it is (src/forms/furniture.ts)
  // the company: none yet, it's formed here; one formed in another state or abroad registers here instead
  const legal = (o.entity ?? "").trim(), home = companyHome(o.formedIn, where);
  // a corporation by its legal name ("Acme Inc."), or by the words before one is formed ("AI startup (C-corp)", "C 型公司")
  const corp = o.corp ?? (/\b(inc|incorporated|corp|corporation)\.?\s*$/i.test(legal) || CORP_WORDS.test(what));
  const needs = { food, employees, signage: o.signage ?? !(mobile || stall || fromHome), buildout, newEntity: !legal, imports: o.imports ?? imports(what), alcohol, terrace: o.terrace ?? terrace(what), ...(!(mobile || stall || fromHome) && (o.shows ?? liveShows(what)) ? { shows: true } : {}), ...(assemblyRoom(places, o.seats ?? seatsSaid(what)) ? { assembly: true } : {}), ...(mobile || stall ? { mobile: true } : {}), ...(mobile && !stall ? { truck: true } : {}), ...(fromHome ? { home: true } : {}), ...(services ? serviceNeeds(what, employees) : {}), ...(bakes(own) ? { bakes: true } : {}), ...furnitureNeeds(own), ...sectorNeeds(what), ...(foodTrade(what) === "plant" ? { manufactures: true } : {}), ...productNeeds(own),
    ...(legal && home === "abroad" ? { foreignEntity: true } : legal && home === "other" ? { outOfState: true } : {}), ...(corp ? { corp: true } : {}),
    // a US company (new, or formed in a state) with an owner outside the US: Form 5472 each year. A company formed abroad
    // is foreignEntity instead, which carries its own 5472 and 1120-F
    ...(!(legal && home === "abroad") && (o.foreignOwned ?? ownedAbroad(what)) ? { foreignOwned: true } : {}),
    // the intake's answers win over what the words suggest
    ...(o.upholstered !== undefined && FURNITURE.test(what) ? { upholstered: o.upholstered } : {}), ...(o.children !== undefined ? { children: o.children } : {}),
    ...(o.antimicrobial !== undefined && sellsCleaning(what) ? { antimicrobial: o.antimicrobial } : {}) };
  const every = formsFor({ segment, where, needs }), forms = every.filter(f => f.order < AFTER_OPENING);
  const rows: { a: Application; f: OfficialForm | null; order: number }[] = forms.map(f => ({ a: fromForm(f, today), f, order: f.order }));
  const roles = () => new Set(rows.flatMap(r => rolesAll(r.f, r.a)));
  const city = cityOf(where);

  if (us) {
    const up = usPlace(where);
    const code = up.state ?? stateOf(where), st = code ? STATES[code] : undefined;
    const county = up.county;
    // who to ask about a city's own steps: its own .gov site (an unincorporated place's county's), else USA.gov's directory
    const wc = info.city, countyRun = !!wc && wc.country === "US" && /county/i.test(wc.en);
    const ask = whoToAsk((countyRun ? wc!.en : city) || undefined, code);
    const stEn = st?.en ?? "your state", stZh = st?.zh ?? "所在州";
    // the local office to confirm with: the county where the place is unincorporated, the city otherwise
    // a city the library names is incorporated when the county table lists it as a city or CISA's .gov registry has a city
    // domain for it; a covered county-run place (Fairfax County's Annandale and Tysons) is its county; anywhere else the
    // row can't say whether a city or the county decides, so it says so instead of naming a "City of" that may not exist
    const incorporated = !!city && ((!!county && !up.unincorporated) || ask.site === "city" || (!!wc && !countyRun));
    const localEn = up.unincorporated && county ? `${county.en}` : countyRun ? wc!.en : incorporated ? `the City of ${city}` : city ? `the local government for ${city} (city or county)` : "your city";
    const localZh = up.unincorporated && county ? county.zh : countyRun ? wc!.zh : incorporated ? `${city}市` : city ? `${city}当地政府（市或县）` : "所在城市";
    const buildingEn = !up.unincorporated && !countyRun && !incorporated && city ? `the building office for ${city} (city or county)` : `${localEn} building department`;
    const buildingZh = !up.unincorporated && !countyRun && !incorporated && city ? `${city}的建筑部门（市或县）` : `${localZh}建筑部门`;
    // whose health department: a city that runs its own (Pasadena, Berkeley), the county's named one; where the state's
    // own page says the city or town permits food places (Massachusetts's boards of health), the city's; where the state
    // leaves it to each place (Texas) or the library names no one, the row abstains and names both the city and the county
    const permitter = code ? FOOD_PERMITTER[code] : undefined;
    const named = up.ownHealth ?? county?.health;
    const cityBoard = permitter?.who === "city" && city && !up.unincorporated;
    const health = cityBoard ? B(`City of ${city} Board of Health`, `${city}市卫生局`)
      : named && permitter?.who !== "varies" ? B(named.en, named.zh)
      : city && county ? B(`the ${city} or ${county.en} health department`, `${city}或${county.zh}卫生部门`)
      : county ? B(`${county.en} health department`, `${county.zh}卫生部门`)
      : city ? B(`the ${city} health department`, `${city}卫生部门`) : B("your city or county health department", "所在市或县卫生部门");
    // a health office the library or the state's own page names is certain; otherwise who it is is part of what to confirm
    const healthKnown = !!cityBoard || (!!named && permitter?.who !== "varies");
    const healthLevel: Level = cityBoard || up.ownHealth || !county ? "city" : "county";
    const healthAsk = permitter?.who === "varies" && code === "TX" ? B(`${health.en} (or the Texas Department of State Health Services where neither permits food places)`, `${health.zh}（两者都不发证时为德州州卫生服务部）`) : health;
    // (New York City by a borough's or a neighbourhood's name too: until 2026-12-25 a shop in the Bronx, Jamaica or Elmhurst
    // had the city's own steps and two rows saying its city's weren't known)
    const local = (info.local || places.includes("NYC")) && !up.unincorporated;
    // the state layer: sales tax, then the employer account. The state's tax agency is named, but with no quote from its
    // page on record the row abstains (src/plan/ask.ts) and names that agency as who to ask
    // a business that sells only a service: California issues its seller's permit only to those who sell or lease goods
    // (CDTFA's Publication 73), so the library's permit left its plan (`services`) and no row stands in for it
    // (and Texas, New York, Connecticut, Iowa and the states of UNTAXED_STATES issue theirs only to those who sell goods
    // or a service they tax: untaxedNeeds)
    if (st?.tax && !forms.some(isTaxForm) && !(needs.soloUntaxed && SOLO_STATES.has(code!)) && !(code === "CA" ? services : code === "TX" ? needs.untaxed : code === "CT" ? needs.untaxedCT : code === "IA" ? needs.untaxedIA : (code === "NY" || UNTAXED_STATES.has(code!)) && (needs.untaxed || needs.untaxedNY))) rows.push({ order: ORDER.tax, f: null, a: generic({
      id: `${code!.toLowerCase()}-tax`, level: "state", name: st.taxName ? B(st.taxName[0], st.taxName[1]) : B(`${st.en} sales tax permit`, `${st.zh}销售税许可证`), agency: B(st.tax[0], st.tax[1]),
      source: { label: host(st.tax[2]), url: st.tax[2] }, ask: B(`the ${st.tax[0]}`, st.tax[1]),
      plain: code === "DE" ? B("Delaware has no sales tax, but every business there holds a state business license from the Division of Revenue.", "特拉华州没有销售税，但每家企业都要向州税务处取得营业执照。")
        : B(`Lets you charge sales tax in ${st.en}. Apply before your first sale; most states issue it free.`, `让您可以在${st.zh}收取销售税。首笔销售前申请，多数州免费发放。`),
    }, today) });
    if (employees && !forms.some(isEmployerForm)) {
      const ag = (code && EMPLOYER_AGENCY[code]) ?? [`${stEn} unemployment insurance agency`, `${stZh}失业保险机构`];
      rows.push({ order: ORDER.employer, f: null, a: generic({
        id: "employer", level: "state", name: B("New employer registration (unemployment insurance)", "新雇主登记（失业保险）"), ask: B(`the ${ag[0]}`, ag[1]), agency: B(ag[0], ag[1]), source: SRC_DOL,
        plain: B("Registers you as an employer with the state once you have staff on payroll. Odelia confirms the agency's form.", "有员工发薪后，向州政府登记为雇主。Odelia 会核实该机构的表格。"),
      }, today) });
    }
    // the company, where the library has no formation filing for the state
    const former = (code && FORMATION_AGENCY[code]) ?? [`${stEn} Secretary of State`, `${stZh}州务卿`];
    if (st && needs.newEntity && !forms.some(f => formsEntityFor(f))) rows.push({ order: ORDER.entity, f: null, a: generic({
      id: "formation", level: "state", name: B("Company formation (LLC or corporation)", "成立公司（LLC 或公司）"), ask: B(`the ${former[0]}`, former[1]),
      agency: B(former[0], former[1]), source: SRC_SBA,
      plain: B("The company is formed with the state first; its name and number go on every other filing.", "公司须先在州政府成立；其名称和编号会用在其他所有申请上。"),
    }, today) });
    // the local layer, where the registry has no steps for this city yet (a covered city's registry list stands as it
    // is, except that a food place always gets its operating permit listed). Every local abstention links the office's
    // own site (whoToAsk), so the person knows exactly where to ask.
    const foodPlace = food && (segment === "restaurant" || segment === "retail");
    // California's plan approval rule is statewide, so the step is certain and only the county is named; elsewhere,
    // where the library has no plan review for the place, the row says whom Odelia confirms it with
    // the state's own food permit, where the library holds it (Delaware's, Iowa's): who reviews the plans too
    const stateFoodRow = rows.find(r => r.f && r.f.level === "state" && roleOf(r.f, r.a) === "food"), stateFood = stateFoodRow?.a;
    // the same office for a truck's or a stall's permit, which replaces the food place's own (Kansas's Department of
    // Agriculture, Rhode Island's Department of Health): never a city or county health department that may not exist
    // ("the Wichita health department"), unless the state permit's own text says this city runs its own program (DEC's:
    // "In Anchorage, the Anchorage Health Department's food safety program applies instead")
    const cityOwn = (how: string) => !!city && new RegExp(`\\b${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(how);
    const stateFoodOffice = stateFood && !cityOwn(stateFoodRow?.f?.how?.en ?? "") ? stateFood : undefined;
    if (foodPlace && buildout && !local && !roles().has("plan")) rows.push({ order: ORDER.plan, f: null, a: generic(code === "CA" && named ? {
      id: "plan-review", level: healthLevel, name: B("Food facility plan check", "食品设施图纸审查"), agency: health, source: SRC_CA_PLAN,
      plain: B("California requires the health department's approval of your plans before any construction starts.", "加州要求在任何施工开始前取得卫生部门对图纸的批准。"),
    } : stateFood ? {
      // where the state itself permits food places (Delaware's Division of Public Health), the plans go to that office:
      // no city health department is named that may not exist (Dec 5: "the Dover health department")
      id: "plan-review", level: "state", name: B("Food facility plan review", "食品设施图纸审查"), ask: theAgency(stateFood.agency), agency: stateFood.agency, source: { label: host(stateFood.source.url), url: stateFood.source.url },
      plain: B("The office that permits a food place usually reviews its plans before construction. Odelia confirms whether this one does, and what it needs, before you build.", "为餐饮场所发证的机构通常会在施工前审查图纸。Odelia 会在您施工前核实该机构是否审查及所需材料。"),
    } : {
      id: "plan-review", level: healthLevel, name: B("Food facility plan review", "食品设施图纸审查"), ask: healthAsk, agency: health, source: cityBoard || !healthKnown ? ask.source : code === "CA" ? SRC_CA_PLAN : SRC_SBA,
      plain: B("Most health departments review a food place's plans before construction. Odelia confirms this one's rules before you build.", "多数卫生部门会在施工前审查餐饮场所的图纸。Odelia 会在您施工前核实当地规定。"),
    }, today) });
    if (foodPlace && !roles().has("food")) {
      const term = (code && FOOD_PERMIT_NAME[code]) ?? ["Food establishment health permit", "餐饮场所卫生许可证"];
      rows.push({ order: ORDER.food, f: null, a: generic(cityBoard ? {
        // the state's own page: the city or town's board of health permits every food establishment
        id: "food-permit", level: "city", name: B(term[0], term[1]), agency: health, source: permitter!.src, est: B("Issued after the opening inspection", "开业检查通过后发放"),
        plain: B("The local board of health permits every food establishment and inspects it before it opens.", "当地卫生局为每家食品经营场所发放许可，并在开业前检查。"),
      } : {
        id: "food-permit", level: healthLevel, name: B(term[0], term[1]), ask: healthAsk, agency: health, source: !healthKnown ? permitter?.src ?? ask.source : SRC_SBA, est: B("Issued after the opening inspection", "开业检查通过后发放"),
        plain: B("The permit that lets a food place open, issued after an inspection. Odelia confirms the issuing office and its form.", "让餐饮场所开业的许可证，检查通过后发放。Odelia 会核实发证机构及其表格。"),
      }, today) });
    }
    // a food truck or cart: the fixed facility's plan check and health permit don't apply. The health office permits the
    // vehicle itself, usually with a commissary it works from; the library has none of those forms yet, so the row
    // abstains and names who decides, instead of listing a restaurant's permits
    // (since 2026-12-18 the library holds the truck's own permit where Placetta files it: src/forms/mobileFood.ts; then that
    // row stays and the generic one isn't added)
    const truckOwn = rows.some(r => !!r.f?.needs?.truck);
    if (mobile && foodPlace) {
      for (let k = rows.length - 1; k >= 0; k--) if (!rows[k].f?.needs?.truck && ["food", "plan"].includes(roleOf(rows[k].f, rows[k].a))) rows.splice(k, 1);
    }
    if (mobile && foodPlace && !truckOwn) {
      // Texas: the state licenses every truck and cart since July 1, 2026, in place of each city's or county's health
      // department (SRC_TX_MFV); the city's fire, location and zoning rules still apply (HB 2844, Sec. 437B.101)
      if (code === "TX") rows.push({ order: ORDER.food, f: null, a: generic({
        id: "tx-mobile-food", level: "state", name: B("Mobile food vendor license (Texas DSHS)", "流动食品摊贩执照（德州州卫生服务部）"),
        agency: B("Texas Department of State Health Services", "德州州卫生服务部"), source: SRC_TX_MFV,
        feeNote: B("By what the truck or cart does with food: $309 if it sells no food that needs time or temperature control for safety (Type I); $618 plus a $400 pre-licensing inspection if it sells such food prepackaged with limited handling, or prepared to order and served at once (Type II); $876 plus a $500 pre-licensing inspection if it cooks, hot holds, cools or reheats food (Type III).", "按餐车或推车如何处理食品收费：不卖任何需控制时间和温度以保安全的食品的为 309 美元（第一类）；卖这类食品但为预包装、处理很少，或现点现做、即时食用的为 618 美元，另加 400 美元发证前检查费（第二类）；在车上烹饪、热保温、冷却或复热食品的为 876 美元，另加 500 美元发证前检查费（第三类）。"),
        est: B("Issued after the pre-licensing inspection; good for a year from it", "发证前检查通过后发放；自检查之日起有效一年"),
        plain: B("Since July 1, 2026, every food truck and cart in Texas is licensed by the state health department, once, instead of by each city's or county's. Apply on DSHS's Online Licensing Services. The city's fire, location and zoning rules still apply.", "自 2026 年 7 月 1 日起，德州所有餐车和食品推车统一由州卫生部门发证一次，不再由各市或县分别发证。在州卫生服务部的在线执照系统申请。所在城市的消防、经营地点和分区规定仍然适用。"),
      }, today) });
      // Florida: DBPR's Division of Hotels and Restaurants licenses trucks and carts, and section 509.102 bars a city or
      // county from requiring its own license or permit for one (SRC_FL_MOBILE)
      else if (code === "FL") rows.push({ order: ORDER.food, f: null, a: generic({
        id: "fl-mobile-food", level: "state", name: B("Mobile food vehicle license (Florida DBPR)", "流动食品车辆执照（佛罗里达州商业与职业管理部）"), agency: FL_HR, source: SRC_FL_MOBILE,
        feeNote: B("Set by the county and the date of application; paid when applying.", "按所在县和申请日期计算；申请时缴纳。"),
        plain: B("Florida's Division of Hotels and Restaurants licenses food trucks and carts (as a mobile food dispensing vehicle or a hot dog cart), and state law bars a city or county from requiring its own license or permit for one (section 509.102, Florida Statutes). A vehicle the division hasn't licensed before, one remodeled or one closed over 18 months needs plan review: apply for both together on DBPR Online, then pass the licensing inspection.", "佛罗里达州由商业与职业管理部酒店餐饮处为餐车和食品推车发证（按流动食品售卖车或热狗推车），州法律禁止市或县另行要求执照或许可（《佛罗里达州法规》第 509.102 条）。该处从未发证的车辆、改装过或停业超过 18 个月的车辆须做图纸审查：在 DBPR Online 一并申请，然后通过发证检查。"),
      }, today) });
      else if (stateFoodOffice) rows.push({ order: ORDER.food, f: null, a: generic({
        id: "mobile-food", level: "state", name: B("Mobile food facility permit (the vehicle, and its commissary)", "流动食品设施许可（车辆及其后勤厨房）"),
        ask: theAgency(stateFoodOffice.agency), agency: stateFoodOffice.agency, source: { label: host(stateFoodOffice.source.url), url: stateFoodOffice.source.url },
        plain: B("A food truck or cart is permitted as a vehicle, not a building. Here the state's office permits food places itself, so it is the one to ask; it inspects the vehicle and usually the commissary it works from. Odelia confirms the office and its forms.", "餐车或食品推车按车辆而非建筑发证。此地由州机构直接为餐饮场所发证，因此应向该机构申请；它检查车辆，通常还会检查其后勤厨房。Odelia 会核实办理机构及表格。"),
      }, today) });
      else rows.push({ order: ORDER.food, f: null, a: generic({
        id: "mobile-food", level: healthLevel, name: B("Mobile food facility permit (the vehicle, and its commissary)", "流动食品设施许可（车辆及其后勤厨房）"), ask: healthAsk, agency: health, source: ask.source,
        plain: B("A food truck or cart is permitted as a vehicle, not a building: the health office inspects it and usually the commissary it works from. Odelia confirms the office and its forms.", "餐车或食品推车按车辆而非建筑发证：卫生部门检查车辆，通常还会检查其后勤厨房。Odelia 会核实办理机构及表格。"),
      }, today) });
    }
    // a stall or booth at a market or an event (TEMPORARY_FOOD): permitted for the event, not as a building. California's
    // HSC 113930 names it a temporary food facility, Texas a temporary food establishment, and a weekly market's stall is
    // often permitted for the year. The library has none of those forms yet, so the row names who decides.
    if (stall && foodPlace) {
      for (let k = rows.length - 1; k >= 0; k--) if (["food", "plan"].includes(roleOf(rows[k].f, rows[k].a))) rows.splice(k, 1);
      // Florida: the state licenses each food vendor at a temporary event, for the event or the year (SRC_FL_EVENT)
      if (code === "FL") rows.push({ order: ORDER.food, f: null, a: generic({
        id: "fl-temporary-food", level: "state", name: B("Temporary food service event license (Florida DBPR)", "临时食品服务活动执照（佛罗里达州商业与职业管理部）"), agency: FL_HR, source: SRC_FL_EVENT,
        feeNote: B("$91 for a 1 to 3 day event, $105 for 4 to 30 days, or $456 for an annual license good for a year.", "1 至 3 天的活动 91 美元，4 至 30 天 105 美元，有效一年的年度执照 456 美元。"),
        plain: B("In Florida the state's Division of Hotels and Restaurants licenses each food vendor at a market or event, for the event or for the year; the inspector issues it once the stall passes inspection, and the event's sponsor tells the division beforehand. A stall selling only popcorn, prepackaged food or drinks that need no preparation needs none.", "在佛罗里达州，市集或活动上的每个食品摊贩由州酒店餐饮处按活动或按年发证；摊位通过检查后由检查员当场发放，活动主办方须事先通知该处。只卖爆米花、预包装食品或无需加工的饮料的摊位无需此执照。"),
      }, today) });
      else if (stateFoodOffice) rows.push({ order: ORDER.food, f: null, a: generic({
        id: "temporary-food", level: "state", name: B("Temporary food facility permit (for each market or event)", "临时食品设施许可（每个市集或活动）"),
        ask: theAgency(stateFoodOffice.agency), agency: stateFoodOffice.agency, source: { label: host(stateFoodOffice.source.url), url: stateFoodOffice.source.url },
        plain: B("A market or event stall is permitted for the event, not as a building. Here the state's office permits food places itself, so it is the one to ask for the temporary food permit, for each event or for the year at a weekly market, often applied for through the organizer. Food not made at the stall comes from a permitted kitchen. Odelia confirms the office and its forms.", "市集或活动摊位按活动而非建筑发证。此地由州机构直接为餐饮场所发证，因此临时食品许可（每场活动一份，每周开放的市集通常按年发放，常经由主办方申请）应向该机构申请。不在摊位现做的食品须来自持证厨房。Odelia 会核实办理机构及表格。"),
      }, today) });
      else rows.push({ order: ORDER.food, f: null, a: generic({
        id: "temporary-food", level: healthLevel, name: B("Temporary food facility permit (for each market or event)", "临时食品设施许可（每个市集或活动）"), ask: healthAsk, agency: health, source: ask.source,
        plain: B("A market or event stall is permitted for the event, not as a building: the health office issues a temporary food permit for each event, or for the year at a weekly market, often applied for through the organizer. Food not made at the stall comes from a permitted kitchen. Odelia confirms the office and its forms.", "市集或活动摊位按活动而非建筑发证：卫生部门为每场活动发放临时食品许可，每周开放的市集通常按年发放，常经由主办方申请。不在摊位现做的食品须来自持证厨房。Odelia 会核实办理机构及表格。"),
      }, today) });
    }
    // food from the owner's own home kitchen: the state's home food rules (a cottage food law) decide what may be made and
    // sold, and whether it is registered, permitted or neither; a food establishment's permit, its plan review and its
    // certified manager are for a commercial kitchen. Texas's page says a local health department "may NOT regulate the
    // production of food at a cottage food production operation", and one that sells food needing time or temperature
    // control registers with DSHS; California's says CDPH "does not issue permits or register CFO's" and to contact the
    // local environmental health department. The library has no home food forms yet, so the row names who decides.
    if (homeFood && foodPlace) {
      for (let k = rows.length - 1; k >= 0; k--) if (["food", "plan"].includes(roleOf(rows[k].f, rows[k].a)) || FOOD_MANAGER.test(rows[k].a.name.en)) rows.splice(k, 1);
      const tx = code === "TX", localEh = code === "CA" && !!named;
      const who = tx ? B("the Texas Department of State Health Services", "德州州卫生服务部") : localEh ? health : B(`${health.en}, or the state health or agriculture department in ${stEn}`, `${health.zh}，或${stZh}卫生或农业部门`);
      rows.push({ order: ORDER.food, f: null, a: generic({
        id: "home-food", level: tx ? "state" : localEh ? healthLevel : "state",
        name: B("Home food business registration or permit (cottage food), or your state's exemption", "家庭食品经营登记或许可（家庭厨房食品），或州的豁免"),
        ask: who, agency: tx ? B("Texas Department of State Health Services", "德州州卫生服务部") : localEh ? health : B(`State health or agriculture department, ${stEn}`, `${stZh}卫生或农业部门`),
        source: tx ? SRC_TX_COTTAGE : code === "CA" ? SRC_CA_COTTAGE : ask.source,
        plain: tx ? B("Texas's cottage food law covers food made in a home kitchen: no city or county health department may regulate how it is made, and one that sells food needing time or temperature control for safety registers with DSHS. Odelia confirms what you make is on the law's list, and whether your city asks for a home occupation permit.", "德州家庭厨房食品法适用于在家庭厨房制作的食品：市或县卫生部门不得监管其制作，出售须控制时间或温度以保安全的食品的经营者须向州卫生服务部登记。Odelia 会核实您制作的食品是否在该法清单内，以及所在城市是否要求居家经营许可。")
          : B("Food made in your own home kitchen and sold falls under your state's home food rules (a cottage food law, where it has one): they list what you may make and how you may sell it, and whether you register, need a permit or neither. Odelia confirms them for your address, and whether your city asks for a home occupation permit.", "在自家厨房制作并出售的食品适用州的家庭食品规定（如有，即家庭厨房食品法）：规定列明可制作的食品和销售方式，以及须登记、须取得许可还是均不需要。Odelia 会按您的地址核实，并确认所在城市是否要求居家经营许可。"),
      }, today) });
    }
    // a maker of alcohol (alcoholMaker) holds its state's licence for a maker, which no bar's, restaurant's or store's
    // licence in the library is (MAKERS_LEFT_OUT), and a city's own alcohol step (Los Angeles's conditional use permit)
    // doesn't take its place: until 2026-12-10 a distillery in Austin had no state alcohol step at all
    const makes = !!needs.makesAlcohol;
    // and a state's training for the staff who pour (ca-abc-rbs, which needs employees) licenses no one, so a brewery in
    // Los Angeles or San Francisco keeps its maker's row beside it
    if (alcohol && !forms.some(f => f.needs?.alcohol && f.level !== "federal" && (!makes || f.level === "state" && !f.needs.employees))) {
      const ag = (code && ALCOHOL_AGENCY[code]) ?? [`the ${stEn} alcoholic beverage control agency`, `${stZh}酒类管理机构`];
      rows.push({ order: 71, f: null, a: generic({
        id: "alcohol", level: "state", name: makes ? B(`${stEn} alcohol manufacturer's license`, `${stZh}酒类生产执照`) : B(`${stEn} alcohol license`, `${stZh}酒类执照`),
        ask: B(ag[0], ag[1]), agency: B(ag[0].replace(/^the /, ""), ag[1]), source: SRC_SBA,
        plain: makes ? B("Making beer, wine or spirits takes the state's license for a maker (a brewery, winery or distillery license, or a brewpub's own), which is not a bar's or a store's. Many states let a maker pour or sell what it makes where it makes it, and some need a separate retail license for that. Odelia confirms the license type for your place.", "酿造啤酒、葡萄酒或烈酒须取得州政府为生产者颁发的执照（啤酒厂、葡萄酒厂或蒸馏酒厂执照，或自酿酒吧的专门执照），与酒吧或商店的执照不同。许多州允许生产者在生产地供应或销售自产酒类，有些州则须另办零售执照。Odelia 会核实您适用的执照类型。") : B("Selling beer, wine or spirits takes a license, often from both the state and the city or county. Odelia confirms the agency and the license type for your place.", "销售啤酒、葡萄酒或烈酒须取得执照，通常须同时取得州和市或县的批准。Odelia 会核实您所在地的机构和执照类型。"),
      }, today) });
    }
    // a maker whose words don't say what it makes (酿酒厂, 酒厂, "liquor producer"): TTB's approval is one of three, by
    // what it makes, so the row names all three and abstains (the three, each with TTB's own sentence, are in
    // src/forms/us-gaps.ts)
    if (makes && !needs.brews && !needs.makesWine && !needs.distills) rows.push({ order: 33, f: null, a: generic({
      id: "ttb-producer", level: "federal", name: B("TTB approval to make alcohol: a Brewer's Notice, a bonded winery or a distilled spirits plant", "TTB 酒类生产批准：啤酒厂通知、保税葡萄酒厂或蒸馏酒厂"),
      ask: B("the Alcohol and Tobacco Tax and Trade Bureau (TTB)", "美国酒类与烟草税务贸易局（TTB）"), agency: B("Alcohol and Tobacco Tax and Trade Bureau (TTB)", "美国酒类与烟草税务贸易局（TTB）"), source: SRC_TTB_PRODUCERS,
      plain: B("Before making beer, wine or spirits for sale, a producer gets TTB's approval for what it makes, through Permits Online: a Brewer's Notice for beer or sake, a bonded winery for wine, cider or mead, a distilled spirits plant for spirits. TTB charges no fee for it. Odelia confirms which one from what you make.", "在生产销售用的啤酒、葡萄酒或烈酒之前，生产者须通过 Permits Online 就所产酒类取得 TTB 的批准：啤酒或清酒为啤酒厂通知，葡萄酒、苹果酒或蜂蜜酒为保税葡萄酒厂，烈酒为蒸馏酒厂。TTB 不收取费用。Odelia 会根据您生产的酒类核实应办哪一项。"),
    }, today) });
    // a store that sells cigarettes, other tobacco or vapes: most states license each location (src/forms/sectors.ts names
    // Texas, California, New York, Illinois, Florida and Washington from their own pages); elsewhere the row names who to
    // ask rather than leave the main licence out (Dec 9: a smoke shop or a vape shop got no tobacco licence anywhere)
    const smokes = (["tobacco", "vapes"] as const).filter(k => needs[k]);
    if (smokes.length && !forms.some(f => f.level === "state" && smokes.some(k => f.needs?.[k] || f.anyOf?.includes(k)))) {
      const sold = smokes.length === 2 ? B("tobacco and vapor", "烟草和蒸气产品") : smokes[0] === "tobacco" ? B("tobacco", "烟草") : B("vapor product", "蒸气产品");
      rows.push({ order: 73, f: null, a: generic({
        id: "tobacco-retailer", level: "state", name: B(`${st ? stEn : "State"} ${sold.en} retailer license, if one is required`, `${stZh}${sold.zh}零售执照（如需）`),
        ask: B(`${st ? `the ${stEn}` : "your state's"} agency that licenses ${sold.en} sellers (often the revenue department)`, `${stZh}负责${sold.zh}销售许可的机构（通常为税务部门）`),
        agency: B(`${st ? stEn : "State"} ${sold.en} retailer licensing`, `${stZh}${sold.zh}零售许可机构`), source: SRC_SBA,
        plain: B("Most states license each store that sells cigarettes, other tobacco or vapes, and many cities and counties add a permit of their own. Sales are to people 21 and older under federal law. Odelia confirms which apply at your address.", "多数州要求销售香烟、其他烟草或电子烟的每家商店取得执照，许多市县另有许可。根据联邦法律，只能向 21 岁及以上人士销售。Odelia 会核实您地址适用的要求。"),
      }, today) });
    }
    // the local license: named in the library for the cities it covers; Texas cities mostly have none; elsewhere the row
    // names the city (or, unincorporated, the county) Odelia confirms with, and the zoning or use sign-off many ask first
    // a Florida county's business tax receipt comes on top of the city's, so inside a city it doesn't stand in for the
    // city's own receipt (ON_TOP_OF_CITY)
    const localRow = !rows.some(r => rolesAll(r.f, r.a).includes("license") && !(r.f && ON_TOP_OF_CITY.has(r.f.id) && !up.unincorporated)) && !local && code !== "TX";
    if (localRow) rows.push({ order: ORDER.license, f: null, a: generic({
      id: "local-license", level: up.unincorporated ? "county" : "city",
      name: fromHome ? B("Local business license or tax registration, and any home occupation permit it needs", "当地营业执照或营业税登记，以及所需的居家经营许可")
        : B("Local business license or tax registration, and any zoning or use certificate it needs", "当地营业执照或营业税登记，以及所需的分区或用途证明"), ask: B(localEn, localZh),
      agency: up.unincorporated && county ? B(`${county.en} business licensing`, `${county.zh}营业执照部门`) : city ? B(localEn.replace(/^the /, ""), localZh) : B("Your city", "所在城市"), source: ask.source,
      plain: fromHome ? B("Most cities and some counties register every business inside their limits, one run from a home too, and many set rules for a business in a home or ask for a home occupation permit. Odelia confirms the office and the form for your address.", "多数城市和部分县会登记辖区内每家企业（包括居家经营的企业），许多还对居家经营设有规定或要求居家经营许可。Odelia 会核实您地址所属的办理机构和表格。")
        : B("Most cities and some counties register every business inside their limits and charge a yearly tax, and many check the zoning first. Odelia confirms the office and the form for your address.", "多数城市和部分县会登记辖区内每家企业并收取年费，许多还会先核查分区。Odelia 会核实您地址所属的办理机构和表格。"),
    }, today) });
    // a business run from the owner's own home: many cities set rules for it, and some ask for a home occupation permit
    // in place of a commercial space's occupancy, use and zoning steps (HOME_LEFT_OUT), each in its own words (HOME_PERMIT).
    // Elsewhere, where the local license row above doesn't already name it, the row names who Odelia confirms with
    const homePermit = fromHome ? HOME_PERMIT.find(h => places.includes(h.where)) : undefined;
    if (fromHome && (homePermit || !localRow)) rows.push({ order: ORDER.license, f: null, a: generic(homePermit ? {
      id: "home-occupation", level: homePermit.level, name: homePermit.name, agency: homePermit.agency, source: homePermit.source, plain: homePermit.plain,
    } : {
      id: "home-occupation", level: up.unincorporated ? "county" : "city", name: B("Home occupation permit or registration, if your city asks for one", "居家经营许可或登记（如城市要求）"), ask: B(localEn, localZh),
      agency: up.unincorporated && county ? B(`${county.en} planning and zoning`, `${county.zh}规划与分区部门`) : city ? B(localEn.replace(/^the /, ""), localZh) : B("Your city", "所在城市"), source: ask.source,
      plain: B("Many cities set rules for a business run from a home (how much of it the business may use, customers, employees, signs), and some ask for a home occupation permit or registration. Odelia confirms them for your address.", "许多城市对居家经营设有规定（可使用的住宅面积、顾客、雇员、招牌等），部分还要求居家经营许可或登记。Odelia 会按您的地址核实。"),
    }, today) });
    // the occupancy sign-off after a build-out: Texas cities license through the Certificate of Occupancy instead of a
    // business license (Houston, Dallas, Plano and Sugar Land all do); elsewhere the building office's final approval
    if (code === "TX" && !info.local && segment !== "seller" && !mobile && !stall && !fromHome && !forms.some(f => /certificate of occupancy/i.test(f.title.en))) rows.push({ order: 62, f: null, a: generic({
      id: "occupancy", level: "city", name: B("Certificate of Occupancy", "占用证"), ask: B(localEn, localZh),
      agency: city ? B(localEn.replace(/^the /, ""), localZh) : B("Your city", "所在城市"), source: ask.source,
      plain: B("Texas cities rarely sell a business license, but most require a Certificate of Occupancy before a business moves in. Odelia confirms your city's.", "德州城市很少发放营业执照，但多数要求企业入驻前取得占用证。Odelia 会核实您所在城市的要求。"),
    }, today) });
    else if (buildout && segment !== "seller" && !local && code !== "TX" && !forms.some(f => /occupancy/i.test(f.title.en))) rows.push({ order: 67, f: null, a: generic({
      id: "occupancy", level: up.unincorporated ? "county" : "city", name: B("Certificate of occupancy (or final sign-off) once the work passes inspection", "工程验收后的占用证（或最终验收）"), ask: B(buildingEn, buildingZh),
      agency: B(buildingEn.replace(/^the /, ""), buildingZh), source: ask.source,
      plain: B("After the final inspection, most building offices issue a certificate of occupancy or sign the work off before you open. Odelia confirms which one yours issues.", "最终检查后，多数建筑部门会在开业前签发占用证或验收。Odelia 会核实您所在地签发哪一种。"),
    }, today) });
    // the build-out: Los Angeles County's cities approve plans in their building and safety office after the county, and
    // New Jersey's construction permit comes from the municipality (both from their own pages); elsewhere the row names
    // the office Odelia confirms with
    if (buildout && segment !== "seller" && !local && !roles().has("building")) {
      const lacCity = county?.code === "LAC" && !up.unincorporated && city && !/^los angeles$/i.test(city);
      const municipal = code ? MUNICIPAL_BUILDING[code] : undefined;
      rows.push({ order: ORDER.building, f: null, a: generic(lacCity ? {
        id: "building", level: "city", name: B("Building permit for the build-out", "装修建筑许可证"), agency: B(`City of ${city} Building and Safety`, `${city}市建筑与安全部门`), source: SRC_LAC_BUILDING,
        plain: B("The city's building and safety office approves the plans and inspects the build-out.", "市建筑与安全部门审批图纸并检查装修。"),
      } : municipal && city ? {
        id: "building", level: "city", name: B("Construction permit for the build-out", "装修施工许可证"), agency: B(`${city} construction official (the municipal enforcing agency)`, `${city}施工官员（市镇执法机构）`), source: municipal,
        plain: B("New Jersey's Uniform Construction Code: work on an existing building needs a construction permit from the municipality's enforcing agency, which inspects it.", "新泽西州统一建筑规范：改建现有建筑须向市镇执法机构申请施工许可，并由其检查。"),
      } : {
        id: "building", level: up.unincorporated ? "county" : "city", name: B("Building permit for the build-out", "装修建筑许可证"), ask: B(buildingEn, buildingZh),
        agency: B(buildingEn.replace(/^the /, ""), buildingZh), source: ask.source,
        plain: B("Building out a space almost always takes a permit and inspections from the local building office. Odelia confirms which office and what it needs.", "装修场所几乎都需要当地建筑部门的许可和检查。Odelia 会核实具体机构及所需材料。"),
      }, today) });
    }
    // a covered city whose library steps hold no building permit: the build-out still needs one, so rather than leave it
    // out silently the row abstains and names the city's building office (Denver's and Miami's weren't quotable yet)
    if (buildout && segment !== "seller" && local && !roles().has("building")) rows.push({ order: ORDER.building, f: null, a: generic({
      id: "building", level: "city", name: B("Building permit for the build-out", "装修建筑许可证"), ask: B(buildingEn, buildingZh),
      agency: B(buildingEn.replace(/^the /, ""), buildingZh), source: ask.source,
      plain: B("Building out a space almost always takes a permit and inspections from the local building office. Odelia confirms which office and what it needs.", "装修场所几乎都需要当地建筑部门的许可和检查。Odelia 会核实具体机构及所需材料。"),
    }, today) });
  } else {
    // abroad: the registry's national and city steps; for a country it doesn't cover yet, the EU's common three
    const c = info.country, eu = !!c && EU.has(c), cur = info.currency;
    const cn = { en: info.city?.en ?? where, zh: info.city?.zh ?? where };
    if (!rows.length && eu) {
      rows.push({ order: 10, f: null, a: generic({ id: "company", level: "federal", name: B("Company registration", "公司注册"), agency: B(`${cn.en}'s national business register`, `${cn.zh}所在国的企业登记机关`), source: SRC_EU, currency: cur,
        plain: B("Registers the company in the national business register. Every EU country has one portal for it.", "在国家企业登记机关注册公司。每个欧盟国家都有一个统一的办理入口。") }, today) });
      rows.push({ order: 25, f: null, a: generic({ id: "vat", level: "federal", name: B("Tax and VAT registration", "税务与增值税登记"), agency: B("National tax authority", "国家税务机关"), source: SRC_EU, currency: cur,
        plain: B("Gives the company its tax and VAT numbers before it starts trading.", "在开始经营前为公司取得税号和增值税号。") }, today) });
    }
    // A country the registry holds nothing for (most of the world): the plan names the four steps a shop anywhere goes
    // through and claims none of them. Each row says who Odelia confirms with, in that country, and states no form, fee
    // or time: she reads the government's own pages there when the plan starts (docs/WORLD.md). Until 2026-12-03 these
    // places were planned as the United States, with an IRS employer number.
    // The same for a country the registry holds one stray step for (Tel Aviv's sign permit and nothing else): the steps
    // it lacks are named, unclaimed, beside it.
    // (A country the registry does hold keeps exactly its own rows: each of those cites its government page, and an
    // unsourced row beside them would break that.)
    const thin = rows.length < 2;
    if (thin && !eu) {
      const has = roles();
      const k = worldPlaces(where).country, kn = { en: k?.en ?? cn.en, zh: k?.zh ?? cn.zh };
      const town = info.city?.en ?? cityOf(where), townZh = info.city?.zh ?? town;
      const local = town && town !== kn.en ? { en: `the local government for ${town}`, zh: `${townZh}当地政府` } : { en: `the local government where the business opens in ${kn.en}`, zh: `${kn.zh}营业所在地的地方政府` };
      const NOT_READ = B("Not in Placetta's registry yet for this country. Odelia reads the government's own page and confirms what it asks for and what it costs.", "快哉的登记库尚未收录这个国家。Odelia 会查阅政府官方页面，确认所需材料和费用。");
      const NONE: Src = { label: "", url: "" };
      // where the country's own pages have been read (src/world/facts.ts), the row says what they say, with the sentence and
      // its link; where they haven't, it names who Odelia confirms with and claims nothing, as before
      const says = (topics: WorldTopic[]) => worldFacts(k?.code, topics, today);
      const row = (order: number, id: string, level: Level, name: Bi, agency: Bi, plain: Bi, topics: WorldTopic[] = []) => {
        const g: GenericRow = { id, level, name, agency, plain, source: NONE, ask: agency, feeNote: NOT_READ, currency: cur }, facts = says(topics);
        rows.push({ order, f: null, a: facts.length ? told(g, facts) : generic(g, today) });
      };
      if (thin && needs.newEntity && !has.has("entity")) row(10, "company", "federal", B("Company or business registration", "公司或商业登记"), B(`${kn.en}'s company registry`, `${kn.zh}的公司登记机关`),
        B(`Registers the business in ${kn.en} so it can trade, hire and sign a lease. Which register, and whether a local agent or notary must file, is what Odelia confirms first.`, `在${kn.zh}登记企业，之后才能经营、雇人和签租约。Odelia 会先确认向哪个机关登记，以及是否须由当地代理人或公证人办理。`), needs.foreignOwned === false ? ["company"] : ["company", "foreign"]);
      if (thin && !has.has("tax")) row(25, "tax", "federal", B("Tax registration", "税务登记"), B(`${kn.en}'s tax authority`, `${kn.zh}的税务机关`),
        B(`Registers the business with the tax authority in ${kn.en}, for its tax number and any sales tax or VAT.`, `向${kn.zh}税务机关登记，取得税号并办理销售税或增值税事项。`), ["tax"]);
      // a food truck or cart gets its own row for where it may trade instead (below)
      if (thin && !has.has("license") && !mobile) row(ORDER.license, "local-license", "city", B("Local business licence or premises permit", "当地营业执照或经营场所许可"), B(local.en, local.zh),
        B("Most places ask a shop for a licence or a permit for its premises before it opens. Odelia confirms which office issues it here.", "多数地方要求门店在开业前取得营业执照或场所许可。Odelia 会确认这里由哪个机关签发。"), ["license"]);
      if (food && !has.has("food")) row(ORDER.food, "food", "city", B("Food business licence or registration", "食品经营许可或登记"), B(`the food safety authority for ${town && town !== kn.en ? town : kn.en}`, `${town && town !== kn.en ? townZh : kn.zh}的食品安全监管机构`),
        B("A place that makes or serves food is licensed or registered, and usually inspected, before it opens.", "制作或供应食品的场所须在开业前取得许可或登记，通常还要接受检查。"), ["food"]);
    }
    if (food && !roles().has("food") && (eu || c === "GB")) rows.push({ order: ORDER.food, f: null, a: generic({ id: "food", level: "city", name: B("Food business registration", "食品企业登记"), agency: B("Local food safety authority", "当地食品安全监管机构"), source: SRC_EU, currency: cur,
      plain: B("Food businesses in the EU register with the local authority before opening, which then inspects.", "欧盟的食品企业在开业前向当地监管机构登记，之后接受检查。") }, today) });
    // the licence the business is about, where the library holds none for it here: a food place's food licence, a bar's
    // alcohol licence, each naming who to ask and claiming nothing. Until Dec 5 a restaurant in Bangkok, Jakarta, Doha or
    // London, Ontario (where the library holds the company and tax steps) listed no food licence, and a bar almost
    // anywhere abroad no alcohol licence at all (the jurisdiction sweep, P7: scripts/jurisdiction-sweep.ts)
    {
      const k = worldPlaces(where).country, kn = { en: k?.en ?? cn.en, zh: k?.zh ?? cn.zh };
      const town = info.city?.en ?? cityOf(where), townZh = info.city?.zh ?? town;
      const here = town && town !== kn.en ? { en: town, zh: townZh } : kn;
      const NOT_HELD = B("Not in Placetta's library yet for this place. Odelia reads the authority's own page and confirms what it asks for and what it costs.", "快哉的资料库尚未收录此地的这项许可。Odelia 会查阅主管机构的官方页面，确认所需材料和费用。");
      const ask = (en: string, zh: string) => ({ source: { label: "", url: "" } as Src, ask: B(en, zh), agency: B(en.replace(/^the /, ""), zh), feeNote: NOT_HELD, currency: cur });
      // a city's own licence for the premises (Riyadh's Balady licence, Doha's municipal trade licence) is where a food
      // place is licensed there, so no second row is listed beside it
      const premises = rows.some(r => r.a.level !== "federal" && rolesAll(r.f, r.a).includes("license"));
      if (food && !roles().has("food") && !premises) {
        const g: GenericRow = { id: "food", level: "city", name: B("Food business licence or registration", "食品经营许可或登记"),
          ...ask(`the food safety authority for ${here.en}`, `${here.zh}的食品安全监管机构`),
          plain: B("A place that makes or serves food is licensed or registered, and usually inspected, before it opens.", "制作或供应食品的场所须在开业前取得许可或登记，通常还要接受检查。") }, says = worldFacts(k?.code, ["food"], today);
        rows.push({ order: ORDER.food, f: null, a: says.length ? told(g, says) : generic(g, today) });
      }
      // a food truck or cart trades from a vehicle: the premises' own permits are left out (FIXED_PREMISES), and where and
      // when it may trade is permitted on its own. Where the library holds no such permit, the row names who to ask.
      if (mobile && food && !rows.some(r => VEHICLE_STEP.test(`${r.a.name.en} ${r.a.name.zh}`))) rows.push({ order: ORDER.license, f: null, a: generic({ id: "mobile-trading", level: "city", name: B("Permit to sell from a food truck or cart (street vending, market or pitch)", "餐车或食品推车的流动经营许可（街头摆卖、市集或摊位）"),
        ...ask(`the authority that permits street vending and food vehicles in ${here.en}`, `${here.zh}负责街头摆卖和流动餐车的发证机构`),
        plain: B("A food truck or cart is permitted as a vehicle, not a building: most places permit where and when it may trade (a street vending, market or pitch permit), and the food authority registers or inspects the vehicle. Odelia confirms who issues each here and what they need.", "餐车或食品推车按车辆而非建筑发证：多数地方会另行许可其经营地点和时间（街头摆卖、市集或摊位许可），并由食品监管机构登记或检查车辆。Odelia 会确认这里由谁办理及所需材料。") }, today) });
      if (alcohol && !forms.some(f => f.needs?.alcohol || f.anyOf?.includes("alcohol")) && !rows.some(r => /alcohol|liquor|酒/i.test(`${r.a.name.en} ${r.a.name.zh}`))) rows.push({ order: 71, f: null, a: generic({ id: "alcohol", level: "city", name: B("Alcohol licence", "酒类牌照"),
        ...ask(`the authority that licenses alcohol sales in ${here.en}`, `${here.zh}的酒类销售发牌机构`),
        plain: B("Selling beer, wine or spirits takes a licence almost everywhere, and the premises are usually checked first. Odelia confirms who issues it here and what it needs.", "几乎所有地方销售啤酒、葡萄酒或烈酒都须持牌，通常还会先检查场所。Odelia 会确认这里由谁发牌及所需材料。") }, today) });
    }
  }

  // a business that sends money, changes currency or cashes cheques is licensed for it wherever it operates: a US state's
  // money transmitter licence (beside FinCEN's registration), another country's financial regulator. Where the library
  // holds no such licence for the place, the row names who to ask rather than leaving the main licence out (Dec 5, the
  // QA report: a money transfer business in New York and Hong Kong got no money licence at all)
  if (needs.moneyServices) {
    const held = (lvl: Level[]) => forms.some(f => f.needs?.moneyServices && lvl.includes(f.level) && f.where !== "US");
    const NONE: Src = { label: "", url: "" };
    const NOT_HELD = B("Not in Placetta's library yet for this place. Odelia reads the regulator's own page and confirms the licence, what it asks for and what it costs.", "快哉的资料库尚未收录此地的这项执照。Odelia 会查阅监管机构的官方页面，确认执照、所需材料和费用。");
    if (us) {
      const code = usPlace(where).state ?? stateOf(where), st = code ? STATES[code] : undefined;
      if (!held(["state"])) rows.push({ order: 34, f: null, a: generic({ id: "money-transmitter", level: "state", name: B("Money transmitter licence", "货币转移执照"),
        agency: B(st ? `${st.en}'s financial regulator` : "your state's financial regulator", st ? `${st.zh}金融监管机构` : "所在州金融监管机构"),
        plain: B("Nearly every state licenses a business that receives money to send it on, before it starts; FinCEN's registration doesn't replace it.", "几乎每个州都要求收取并转送资金的企业在营业前取得执照；向 FinCEN 登记不能代替它。"),
        source: NONE, ask: B(st ? `${st.en}'s financial regulator` : "your state's financial regulator", st ? `${st.zh}金融监管机构` : "所在州金融监管机构"), feeNote: NOT_HELD }, today) });
    } else if (!held(["federal", "state", "county", "city"])) {
      const k = worldPlaces(where).country, kn = { en: k?.en ?? country, zh: k?.zh ?? country };
      rows.push({ order: 34, f: null, a: generic({ id: "money-services", level: "federal", name: B("Money services licence", "金钱服务牌照"),
        agency: B(`${kn.en}'s financial regulator`, `${kn.zh}的金融监管机构`),
        plain: B(`A business that sends money or changes currency is licensed by ${kn.en}'s regulator before it starts.`, `汇款或货币兑换企业须在营业前取得${kn.zh}监管机构的牌照。`),
        source: NONE, ask: B(`${kn.en}'s financial regulator`, `${kn.zh}的金融监管机构`), feeNote: NOT_HELD, currency: info.currency }, today) });
    }
  }

  // a trade licensed before the doors open (src/forms/trades.ts): a pharmacy, a gun shop, a car dealer, a child care
  // centre, a funeral home, a hotel. The library's licence for the place where it holds one (ATF's and DEA's federally,
  // Hong Kong's and Macau's); otherwise the row names who licenses the trade there, a US state's agency or another
  // country's regulator, and claims nothing, as for money services (Dec 9: none of 19 licensed trades got its licence)
  const trades = TRADES.filter(t => needs[t.key]);
  if (trades.length) {
    const covers = (lvl: Level[], k: (typeof trades)[number]["key"]) => forms.some(f => lvl.includes(f.level) && (f.needs?.[k] || f.anyOf?.includes(k)));
    const NONE: Src = { label: "", url: "" };
    const NOT_HELD = B("Not in Placetta's library yet for this place. Odelia reads the regulator's own page and confirms the licence, what it asks for and what it costs.", "快哉的资料库尚未收录此地的这项执照。Odelia 会查阅监管机构的官方页面，确认执照、所需材料和费用。");
    const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
    if (us) {
      const code = usPlace(where).state ?? stateOf(where), st = code ? STATES[code] : undefined;
      for (const t of trades) {
        if (covers(["state"], t.key)) continue;
        const who = B(st ? t.us.en.replace("{st}", st.en) : t.us.en.replace(/^the \{st\} /, "your state's "), t.us.zh.replace("{st}", st ? st.zh : "所在州"));
        rows.push({ order: 72, f: null, a: generic({ id: `trade-${t.key}`, level: "state",
          name: B(`${st ? st.en : "State"} ${t.licence.en}`, `${st ? st.zh : "所在州"}${t.licence.zh}`),
          ask: who, agency: B(cap(who.en.replace(/^the /, "")), who.zh), source: SRC_SBA, plain: t.plain }, today) });
      }
    } else {
      const k = worldPlaces(where).country, kn = { en: k?.en ?? country, zh: k?.zh ?? country };
      for (const t of trades) {
        // a trade few countries license (a locksmith, a tow company) gets no row abroad
        if (!t.abroad || covers(["federal", "state", "county", "city"], t.key)) continue;
        const who = B(t.abroad.en.replace("{c}", kn.en), t.abroad.zh.replace("{c}", kn.zh));
        rows.push({ order: 72, f: null, a: generic({ id: `trade-${t.key}`, level: "federal", name: B(cap(t.licence.en), t.licence.zh),
          ask: who, agency: who, source: NONE, feeNote: NOT_HELD, currency: info.currency,
          plain: B(`Most countries license this trade before the business opens. Odelia confirms with ${who.en} whether it needs a licence in ${kn.en}, on which form and with what, from the regulator's own page.`,
            `多数国家要求这类行业在开业前取得执照。Odelia 会通过${who.zh}的官方页面，核实在${kn.zh}是否需要执照、使用哪张表格以及所需材料。`) }, today) });
      }
    }
  }

  // sources that disagree: two claimed permits to open the same food place from different offices at different levels
  // (a county's and a city's) mean the library's pages contradict each other about who issues it. Odelia doesn't pick
  // one: both rows abstain and name both offices.
  const conflicts: string[] = [];
  const openers = rows.filter(r => !r.a.abstain && roleOf(r.f, r.a) === "food");
  if (new Set(openers.map(r => r.a.agency.en)).size > 1 && new Set(openers.map(r => r.a.level)).size > 1) {
    const who = B(openers.map(r => theAgency(r.a.agency).en).join(" or "), openers.map(r => r.a.agency.zh).join("或"));
    conflicts.push(`the permit to open: ${openers.map(r => `${r.a.official ?? r.a.id} (${r.a.agency.en})`).join(" vs ")}`);
    for (const r of openers) r.a = abstain(r.a, who, B("Two official sources name different offices for this permit, so Odelia doesn't pick one: she confirms which office issues it before it counts in your plan.", "两个官方来源对发证机构说法不一，Odelia 不会自行选择：她会先核实由哪个机构发证，再计入您的计划。"));
  }

  // in filing order: the company first (its number goes on everything else), then the library's order
  rows.sort((x, y) => (roleOf(x.f, x.a) === "entity" ? ORDER.entity : x.order) - (roleOf(y.f, y.a) === "entity" ? ORDER.entity : y.order));
  // an importer's plan in three milestones, the way a broker, a test lab and a licensing service each split it: what
  // clears the first shipment (the importer number, bond, ISF, the entry declarations and product certificates), what
  // the first sale needs (sales tax, state product licenses, packaging EPR), and each store's own steps; the company
  // and the EIN come first and carry no milestone
  if (needs.imports) for (const r of rows) {
    const role = roleOf(r.f, r.a), lvl = r.a.level;
    if (role === "entity" || role === "ein" || role === "publication" || role === "employer") continue;
    const store = role === "plan" || role === "building" || role === "food" || (role === "license" && segment !== "seller");
    r.a.when = store ? WHEN.store : lvl === "federal" && r.order >= 30 && r.order < 45 ? WHEN.ship : role === "tax" || role === "license" || (r.order >= 45 && r.order < 50) ? WHEN.sale : undefined;
  }
  // and in that order: the company, then the first shipment, the first sale and the store (a stable sort keeps the
  // library's order inside each milestone)
  if (needs.imports) {
    const rank = (r: typeof rows[number]) => { const role = roleOf(r.f, r.a); return role === "entity" || role === "ein" || role === "publication" ? 0
      : r.a.when === WHEN.ship ? 1 : r.a.when === WHEN.sale ? 2 : r.a.when === WHEN.store ? 3 : r.order < 30 ? 0 : r.order < 45 ? 1 : r.order < 60 ? 2 : 3; };
    rows.sort((x, y) => rank(x) - rank(y));
  }
  // a place of assembly permit only the business's words put in ("120-seat restaurant", no count asked or answered) is
  // marked as the words', so the store's own count later holds it to that room (src/plan/seatsStep.ts wordsUndone), as a
  // copy's is (src/replicate.ts; docs/AUTONOMY.md item 123)
  const said = o.seats === undefined ? seatsSaid(what) : undefined;
  if (said !== undefined && needs.assembly) for (const r of rows) if (r.f?.needs?.assembly) r.a = { ...r.a, seatsWords: said };
  const apps = rows.map(r => r.a);
  const byRole = new Map<Role, Application>();
  for (const r of rows) { const role = roleOf(r.f, r.a); if (!byRole.has(role)) byRole.set(role, r.a); }
  // what each step waits on, as the agencies ask for it: the company before the EIN, the EIN before every registration,
  // the plan review before the building permit and the operating permit
  const short = (a: Application): Bi => {
    const acr = /\(([A-Z]{2,6})\)/.exec(a.name.en)?.[1];
    if (acr) return B(acr, acr + " ");
    const en = a.name.en.replace(/:\s*We'll confirm with .*$/, ""), zh = a.name.zh.replace(/：我们会向.*核实$/, "");
    return B(en.replace(/^Application for (Registration as an? |)/, "").replace(/\s*\(.*\)$/, ""), zh.replace(/（.*）$/, "").replace(/申请$/, ""));
  };
  const link = (a: Application, d: Application | undefined, key: string, label: Bi) => { if (d && d.id !== a.id && !a.checklist.some(c => c.dep === d.id)) { const s = short(d); a.checklist = [{ id: "dep-" + key, label, state: "missing", dep: d.id }, ...a.checklist]; a.next = B(`After the ${s.en}`, `${s.zh}之后`); } };
  const dep = (a: Application, on: Role, label: Bi) => link(a, byRole.get(on), on, label);
  for (const r of rows) {
    const role = roleOf(r.f, r.a);
    if (role === "ein") dep(r.a, "entity", B("Company formed", "公司已成立"));
    if (role === "publication") dep(r.a, "entity", B("Articles filed", "组织章程已提交"));
    if (role === "tax" || role === "employer" || role === "license") dep(r.a, "ein", B("EIN issued", "EIN 已签发"));
    if (role === "building" || role === "food") dep(r.a, "plan", B("Approved plan review", "已批准的图纸审查"));
    // what the agency's own page says this step waits on, when that step is in the plan too
    for (const w of r.f?.after ?? []) link(r.a, apps.find(x => x.official === w.form), w.form, w.label);
    if (role === (food ? "food" : "license") || role === "plan") r.a.critical = true;
  }

  // what differs for this kind of food business here (a milk tea shop, a coffee shop, a bakery), each fact stated only
  // while its official quote is current; it goes on the row it bears on (the permit to open, the plan review, the build-out)
  // (food kinds only for a food business; furniture's for a showroom or an importer, but not a warehouse, which stores
  // goods it doesn't label or sell; a furniture plant is a warehouse-path site that makes and labels them, so it keeps them)
  const kinds = kindsOf(own).filter(k => segment === "restaurant" || ((segment !== "warehouse" || (!!needs.manufactures && FURNITURE_KINDS.includes(k))) && (FURNITURE_KINDS.includes(k) || SECTOR_KINDS.includes(k))));
  const withheld: string[] = [];
  const near: Record<NonNullable<KindFact["about"]>, Role[]> = { food: ["food", "plan", "license"], plan: ["plan", "building", "food"], building: ["building", "plan", "food"], license: ["license", "food"] };
  // a fact about buying or leasing the site itself (CFIUS, a state's land rule for a foreign buyer) holds for a
  // furniture warehouse too: it buys or leases land like any other segment
  const siteKinds = segment === "warehouse" ? kindsOf(own).filter(k => FURNITURE_KINDS.includes(k)) : [];
  const siteFacts = siteKinds.length ? kindFactsAt(siteKinds, places, needs).filter(k => k.site) : [];
  const facts: PlanFact[] = [...kindFactsAt(kinds, places, needs), ...siteFacts.filter(k => !kinds.some(x => k.kinds.includes(x)))].flatMap(k => {
    const seen = proofCurrent(k.proof, today);
    if (!seen) { withheld.push(k.id); return []; }
    const app = (k.form ?? []).map(id => apps.find(a => a.official === id)).find(Boolean) ?? (k.about ? near[k.about].map(x => byRole.get(x)).find(Boolean) : undefined);
    const source = { label: host(k.proof.read), url: k.proof.read, quote: k.proof.quote, checked: seen };
    if (app) app.notes = [...(app.notes ?? []), { id: k.id, title: k.title, text: k.text, source }];
    return [{ id: k.id, kinds: k.kinds.filter(x => kinds.includes(x)), title: k.title, text: k.text, agency: k.agency, level: k.level, ...(app ? { app: app.id } : {}), source }];
  });

  // deadlines: the opening, and the day each permit has to be filed by to be in hand for it
  const deadlines: Deadline[] = [];
  if (opening) {
    deadlines.push({ id: "pv-dl-open", date: opening, kind: "milestone", title: B("Target opening", "目标开业日") });
    for (const r of rows) {
      // an abstention states no processing time, so it sets no file-by date
      if (!r.f || r.a.abstain) continue;
      const days = r.f.takesDays !== undefined ? r.f.takesDays : publishedDays(r.f.takes);
      if (days == null) continue;
      deadlines.push({ id: "pv-dl-" + r.f.id, date: addDays(opening, -(days + BUFFER)), kind: "due", app: r.a.id, agency: r.a.agency, title: B(`File the ${r.a.name.en.replace(/^Application for (Registration as a |)/, "")}`, `提交${r.a.name.zh}`) });
    }
    // what recurs: a claimed step whose agency publishes a cycle ("Every year.", "Every 2 years.") lands on the renewal
    // calendar, counted from the target opening until the agency's approval day is on record (src/finish.ts
    // scheduleRenewals then replaces it with the date counted from that day)
    for (const r of rows) {
      if (r.a.abstain) continue;
      const c = cycleOf(r.a.renews);
      if (!c) continue;
      const name = r.a.name.en.replace(/^Application for (Registration as a |)/, "");
      // a company's recurring report is filed, not renewed ("Annual Report: Every year"): named as itself
      const rep = reportOf(r.a.renews?.en), repZh = reportOf(r.a.renews?.zh);
      deadlines.push({ id: PROJECTED_RENEWAL + (r.f?.id ?? r.a.id), date: nextRenewal(opening, c), kind: "renewal", app: r.a.id, agency: r.a.agency,
        title: rep ? B(`File: ${rep.name}, ${name} (counted from the target opening)`, `提交：${repZh?.name ?? rep.name}，${r.a.name.zh}（按目标开业日推算）`)
          : B(`Renew: ${name} (counted from the target opening)`, `续办：${r.a.name.zh}（按目标开业日推算）`) });
    }
  }

  // where the chain puts the opening, with the same arithmetic the store cards use
  const store: Store = { id: o.storeId ?? "store", name: same(where), address: where, stage: "opening", plannedOpen: opening, rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: apps.map(a => a.id) };
  const w = { apps, approvals: [], stores: [store], facts: [], deadlines } as unknown as Workspace;
  // nothing confirmed (a country the registry doesn't hold): no opening date is counted from steps nobody has read.
  // A row told by the government's own page (told, 2026-12-23) says that page's sentence and is not a step the registry
  // holds: one office's "3 to 5 working days" is not when a restaurant opens, with three steps beside it unread
  const projectedOpen = apps.length && apps.some(a => !a.abstain && !a.told) ? openingPath(store, w, today).landing : null;

  const layers: Record<Level, number> = { federal: 0, state: 0, county: 0, city: 0 };
  for (const a of apps) layers[a.level]++;
  // beyond the permits to open: the conditional filings, the labels, the workplace rules and what an agency decides
  const have = haveOf(own, segment, needs, { manufactures: o.manufactures, online: o.online, mobile, home: fromHome });
  const also = alsoFor({ places, segment, have, today });
  return {
    apps, deadlines, projectedOpen, segment, food, country, places, local: info.local,
    fromRegistry: rows.filter(r => r.f).length, generic: rows.filter(r => !r.f).length, layers, abstained: apps.filter(a => a.abstain).length, conflicts,
    fees: apps.reduce((s, a) => s + a.fees.reduce((t, f) => t + f.amount, 0), 0), varies: apps.filter(a => a.fees.some(f => f.tbd)).length,
    kinds, facts, withheld, have, also, yearly: every.filter(f => f.order >= AFTER_OPENING && f.order < YEARLY_TO && !!f.renews).map(f => f.id),
  };
}

/** What the agent's forms tool (find_official_forms, src/live.ts) says about a business and place, with the flags the
    model passes: for each library form whether Odelia may claim it (a current quote from its page, and no conflict), and
    the steps the library has no form for, as the instant plan lists them (claims with their quote, or abstentions that
    name who to ask with that office's own link). One source of truth with the instant plan. */
export function libraryAnswer(what: string, where: string, needs: { employees?: boolean; buildout?: boolean; signage?: boolean; newEntity?: boolean; imports?: boolean; alcohol?: boolean; manufactures?: boolean; online?: boolean; upholstered?: boolean; children?: boolean;
  foreignEntity?: boolean; foreignOwned?: boolean; corp?: boolean; seats?: number }, today = daysFromNow(0)) {
  const p = previewPlan(what, where, undefined, { entity: needs.newEntity ? undefined : "existing", employees: !!needs.employees, buildout: !!needs.buildout, signage: !!needs.signage, imports: !!needs.imports, alcohol: !!needs.alcohol,
    manufactures: needs.manufactures, online: needs.online, upholstered: needs.upholstered, children: needs.children, seats: needs.seats, today,
    // who owns the company and where it was formed: the yearly federal returns (Form 5472, 1120-F, the pro forma 1120)
    ...(needs.foreignEntity && !needs.newEntity ? { formedIn: "abroad" } : {}), ...(needs.foreignOwned !== undefined ? { foreignOwned: needs.foreignOwned } : {}), ...(needs.corp ? { corp: true } : {}) });
  const byForm = new Map(p.apps.filter(a => a.official).map(a => [a.official!, a]));
  return {
    claim: (f: OfficialForm) => { const a = byForm.get(f.id); return a ? !a.abstain : !!(f.proof && proofCurrent(f.proof, today)); },
    row: (f: OfficialForm) => byForm.get(f.id),
    steps: p.apps.filter(a => !a.official), conflicts: p.conflicts,
    // what differs for this kind of business here, each with its official quote (only current ones)
    facts: p.facts,
    // beyond the permits: conditional filings, labels, workplace rules and what an agency decides (src/plan/also.ts)
    also: p.also, have: p.have,
  };
}
