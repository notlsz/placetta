// Macau (2026-12-03). Until now Macau lived only in the licence library (src/licenses/major.ts), which answers
// questions; the plan a new business gets at sign-up comes from this registry, and a shop in Macau was planned as one
// in Missouri ("Macau, MO"). These are the three steps the government's own pages state for opening a shop or a
// restaurant there, each quoted from the page as read on 2026-12-03 with curl (scripts/eval/proof-read.py):
// IPIM's investor questions (company registration), the Financial Services Bureau's service page (business tax,
// Form M/1) and the Municipal Affairs Bureau's (the food and beverage establishment licence).
//
// Not read, so not here: employer registration with the Social Security Fund, signage, the registration system's own
// fee for a smaller food place, and what a licence's term is. A plan in Macau names these three and nothing more.
import type { OfficialForm } from "./registry";
import { E, type EuEntry } from "./europe";

export const READ_MACAU = "2026-12-03";
const M = (o: EuEntry): OfficialForm => { const f = E(o); if (f.proof) f.proof.checked = READ_MACAU; return f; };

const IPIM = "https://www.ipim.gov.mo/en/investment-promotion/business-information/q-a/";
const DSF_M1 = "https://www.gov.mo/en/services/ps-1351/ps-1351b/";
const IAM_FOOD = "https://www.gov.mo/en/services/ps-1142/ps-1142a/";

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
  M({ id: "mac-food-beverage", where: "MAC", level: "city", segs: ["restaurant"], needs: { food: true }, method: "online", order: 75, cur: "MOP",
    form: "Licence and registration certificate of food and beverage establishments, first-time application", title: ["Food and beverage establishment licence", "饮食场所牌照"],
    agency: ["Municipal Affairs Bureau (IAM)", "市政署"],
    how: ["Applied for online on the government's Business & Associations Platform, with the owner's own Macao One Account, on IAM's designated form with proof of the right to use the premises.", "在政府“商社通”平台以经营者本人的“一户通”账户网上申请，使用市政署指定表格，并附场所使用权证明。"],
    url: IAM_FOOD, feeNote: ["Under the licence system: MOP 6,000 for the first inspection and issue, plus MOP 600 stamp duty. A smaller place may come under the registration system instead.", "牌照制度：首次检查及发出牌照费澳门元 6,000，另加印花税澳门元 600。规模较小的场所可能适用登记制度。"],
    takes: ["35 working days from complete documents, not counting construction.", "递交齐全文件后 35 个工作日，不计工程期。"],
    plain: ["The place may open to the public only after the licence or registration certificate is issued.", "饮食场所须于发出牌照或登记证明后方可对外开放。"],
    proof: [IAM_FOOD, "food and beverage establishments can only be open to the public after issue of the license or registration certificate."] }),
];
