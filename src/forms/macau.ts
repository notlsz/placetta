// Macau (2026-12-03). Until now Macau lived only in the licence library (src/licenses/major.ts), which answers
// questions; the plan a new business gets at sign-up comes from this registry, and a shop in Macau was planned as one
// in Missouri ("Macau, MO"). These are the three steps the government's own pages state for opening a shop or a
// restaurant there, each quoted from the page as read on 2026-12-03 with curl (scripts/eval/proof-read.py):
// IPIM's investor questions (company registration), the Financial Services Bureau's service page (business tax,
// Form M/1) and the Municipal Affairs Bureau's (the food and beverage establishment licence).
//
// Not read, so not here: the registration system's own fee for a smaller food place.
// 2026-12-06 (the fixing task, 01:00 UTC on the 7th): the licence's term, read on the service's Renewal page: two years from the date of
// issue, for the licence and the registration certificate alike, renewed in the 90 days before it ends.
// Macau's other filings (taxes, Social Security Fund, works, signage and the rest) are in src/forms/hkmo.ts.
import type { OfficialForm } from "./registry";
import { E, type EuEntry } from "./euEntry";

export const READ_MACAU = "2026-12-03";
const M = (o: EuEntry, renewsProof?: OfficialForm["renewsProof"]): OfficialForm => { const f = E(o); if (f.proof) f.proof.checked = READ_MACAU; if (renewsProof) f.renewsProof = renewsProof; return f; };

const IPIM = "https://www.ipim.gov.mo/en/investment-promotion/business-information/q-a/";
const DSF_M1 = "https://www.gov.mo/en/services/ps-1351/ps-1351b/";
const IAM_FOOD = "https://www.gov.mo/en/services/ps-1142/ps-1142a/";
/** The service's own description: what a food and beverage establishment is. */
const IAM_FOOD_ABOUT = "https://www.gov.mo/en/services/ps-1142/";
/** The service's Renewal page: the term, when to apply and what a renewal costs. */
const IAM_FOOD_RENEWAL = "https://www.gov.mo/en/services/ps-1142/ps-1142d/";

export const MACAU_FORMS: OfficialForm[] = [
  M({ id: "mac-company", where: "MAC", level: "federal", needs: { newEntity: true }, method: "in_person", order: 10, cur: "MOP",
    form: "Company registration", title: ["Company registration (Commerce and Movable Property Registry)", "公司登记（商业及动产登记局）"],
    agency: ["Commerce and Movable Property Registry, through IPIM's one-stop service", "商业及动产登记局（经澳门贸易投资促进局一站式服务）"],
    how: ["The documents are handed to IPIM's one-stop service, which forwards them to the registry to register the company and to the Financial Services Bureau to declare the opening.", "文件交澳门贸易投资促进局一站式服务，由其转交登记局办理公司登记，并向财政局申报开业。"],
    url: IPIM, plain: ["Forms the Macau company; restaurants and some other businesses still need their own licence before they open.", "设立澳门公司；餐厅等业务开业前仍须取得相应牌照。"],
    proof: [IPIM, "IPIM will immediately forward the documents to the Commerce and Movable Property Registry to register the company"] }),
  M({ id: "mac-business-tax", where: "MAC", level: "federal", method: "in_person", order: 20, cur: "MOP",
    form: "Business Tax M/1, New Registration/Amendment Form", title: ["Business tax registration (Form M/1)", "营业税开业申报（M/1 表格）"],
    agency: ["Financial Services Bureau (DSF)", "财政局"],
    how: ["Declared on Form M/1, in duplicate, by the applicant in person or by an authorized person at the Bureau's tax counters, 30 days before the business is expected to start.", "以 M/1 表格一式两份申报，由申请人亲自或授权他人到财政局税务柜台办理，须在预计开业日前 30 日提交。"],
    url: DSF_M1, plain: ["Declares the business to the tax office; it doesn't replace the licence the business's own regulator issues.", "向财政局申报开业；不能代替主管部门发出的行政准照。"],
    proof: [DSF_M1, "Business shall only be started running after the settlement and payment of the Business Tax;"] }),
  // 2026-12-03, re-read: the page defines who this is for ("to be consumed on site"), and has two systems. A bakery or
  // a counter that only sells to take away was being told it needs this licence; the row now says whom it covers.
  M({ id: "mac-food-beverage", where: "MAC", level: "city", segs: ["restaurant"], needs: { food: true }, method: "online", order: 75, cur: "MOP",
    form: "Licence and registration certificate of food and beverage establishments, first-time application", title: ["Food and beverage establishment licence or registration", "饮食场所牌照或登记"],
    agency: ["Municipal Affairs Bureau (IAM)", "市政署"],
    how: ["For a place where food and drinks are consumed on site, whatever its name or size; a counter that only sells to take away isn't one, and Odelia confirms with IAM what it needs instead. Applied for online on the government's Business & Associations Platform, with the owner's own Macao One Account, on IAM's designated form with proof of the right to use the premises. The licence system covers a unit over 120 square metres or one needing higher-risk works, among other cases; the rest apply under the registration system.", "适用于供顾客在场所内饮食的场所，不论名称或规模；只做外卖的柜台不属此类，Odelia 会向市政署核实其所需手续。在政府“商社通”平台以经营者本人的“一户通”账户网上申请，使用市政署指定表格，并附场所使用权证明。可使用面积超过 120 平方米或需进行较高风险工程等情况适用牌照制度，其余适用登记制度。"],
    url: IAM_FOOD, info: IAM_FOOD_ABOUT, feeNote: ["Under the licence system: MOP 6,000 for the first inspection and issue, plus MOP 600 stamp duty. What the registration system charges isn't read here yet.", "牌照制度：首次检查及发出牌照费澳门元 6,000，另加印花税澳门元 600。登记制度的收费尚未在此核实。"],
    takes: ["Under the licence system, 35 working days from complete documents, not counting construction.", "牌照制度下，递交齐全文件后 35 个工作日，不计工程期。"],
    plain: ["The place may open to the public only after the licence or registration certificate is issued.", "饮食场所须于发出牌照或登记证明后方可对外开放。"],
    renews: ["Every two years.", "每两年。"],
    proof: [IAM_FOOD_ABOUT, "provides the public with the services of food and beverages to be consumed on site"] },
    { quote: "the valid period of the license and registration certificate is two years from the date of issue", read: IAM_FOOD_RENEWAL, checked: "2026-12-06" }),
];
