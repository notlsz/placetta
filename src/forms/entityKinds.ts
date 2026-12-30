// Every other kind of company a state forms (the founder, 2026-12-04: "easy incorporation automated across all 50 us
// states, all types of company types"): the nonprofit corporation, the limited partnership, the limited liability
// partnership, the professional LLC and corporation, and the benefit corporation, beside the LLC and the corporation
// (src/forms/entities.ts). Each row is the state's own filing with its fee, and the sentence that states the fee, copied
// from the Secretary of State's (or the equivalent office's) own fee page or the statute and found there by
// scripts/eval/proof-read.py's matcher on READ_KINDS. Nothing is stated that a page didn't state.
//
// A state with no row here for a kind isn't claimed: the plan keeps that state's LLC or corporation row where it fits
// (a professional LLC files the LLC's articles in most states), and Odelia reads the state's own page as a job before
// she prepares anything (the row abstains and names the office). Which rows each state has is ENTITY_KIND_COVERAGE.
//
// What the company is decides which row a plan gets: the workspace's facts ("Entity: New York not-for-profit
// corporation") or what the owner says, read by src/entityHome.ts entityKindNeeds into the Needs flags below.
import { B, type Bi } from "../bi";
import type { Needs, OfficialForm, Segment } from "./registry";
import { ENTITY_STATES } from "./entityStates";

export const READ_KINDS = "2026-12-04";
export type MoreKind = "np" | "lp" | "llp" | "pllc" | "pc" | "bc";
type T = readonly [string, string];
/** [state, kind, fee in USD, [the page read, the sentence as written there], a note on the fee] */
type Row = readonly [string, MoreKind, number, readonly [string, string], T?];

export const KIND_ROWS: Row[] = [
  ["SC", "np", 25, ["https://www.scstatehouse.gov/code/t33c031.php", "following fees when the documents described in this subsection are delivered for filing: (1) Articles of incorporation $25.00"]],
  ["SC", "lp", 10, ["https://www.scstatehouse.gov/code/t33c042.php", "The Secretary of State shall charge ten dollars for filing any document required to be filed pursuant to this chapter."]],
  ["SC", "llp", 100, ["https://www.scstatehouse.gov/code/t33c041.php", "The application or renewal application must be accompanied by a fee of one hundred dollars."], ["$100, and the same again each year: registration lasts one year", "100 美元，每年续期同样费用：登记有效期一年"]],
  ["ND", "np", 40, ["https://www.sos.nd.gov/business/nonprofit-services/register-nonprofit/north-dakota-nonprofit", "NDCC ch. 10-33 ) and are issued a Certificate of Incorporation. Fee Registration - $40"]],
  ["ND", "lp", 110, ["https://www.sos.nd.gov/business/business-services/business-structures/partnership", "NDCC ch. 45-10.2 pertains to LPs. Fees Registration (domestic and foreign) - $110"]],
  ["ND", "llp", 35, ["https://www.sos.nd.gov/business/business-services/business-structures/partnership", "NDCC ch. 45-22 pertains to LLPs. Fees Registration (domestic) Up to 2 partners (each partner is a person or entity) - $35"], ["$35 for up to two partners, plus $3 for each additional partner", "最多两位合伙人 35 美元，每增加一位合伙人加 3 美元"]],
  ["ND", "pc", 100, ["https://sos.nd.gov/business/business-services/business-structures/corporation", "NDCC ch. 10-31 pertains to professional corporations. Fees Registration (domestic) - $100"]],
  ["AZ", "np", 40, ["https://www.azcc.gov/docs/default-source/corps-files/fee-schedules/fee-schedule-corporations6def4cc74b1a47129d16c2b1c3851bda.pdf", "Articles of Incorporation $40.00 $75.00 Nonprofit"], ["$75 with expedited processing", "加急处理为 75 美元"]],
  ["MI", "np", 20, ["https://www.michigan.gov/-/media/Project/Websites/lara/cscl/Folder6/Filing_Fees.pdf?rev=db2522dff4d445a581c925e6f840d3f8", "502 Articles of Incorporation- Non-Profit Filing Fee………………………………………………….$10.00 Franchise Fee……………………………………………..$10.00 Total Fees……….…………………………………….$20.00"]],
  ["MI", "lp", 10, ["https://www.michigan.gov/-/media/Project/Websites/lara/cscl/Folder6/Filing_Fees.pdf?rev=db2522dff4d445a581c925e6f840d3f8", "401 Certificate of Limited Partnership $10 Yes"]],
  ["MI", "pllc", 50, ["https://www.michigan.gov/-/media/Project/Websites/lara/cscl/Folder6/Filing_Fees.pdf?rev=db2522dff4d445a581c925e6f840d3f8", "Articles of Organization – Professional Service 701 $50 Yes"]],
  ["MI", "pc", 60, ["https://www.michigan.gov/-/media/Project/Websites/lara/cscl/Folder6/Filing_Fees.pdf?rev=db2522dff4d445a581c925e6f840d3f8", "501 Articles of Incorporation - Professional Corp Authorized Shares................................................Fee Yes 1-60,000.................................................................$50.00"], ["$50 for up to 60,000 authorized shares plus the $10 nonrefundable fee; more shares cost more", "最多 60,000 股授权股份收费 50 美元，另加 10 美元不可退还费用；股份越多费用越高"]],
  ["TX", "np", 25, ["https://www.sos.texas.gov/business/form-202-instructions", "The filing fee for a Certificate of Formation for a non-profit corporation is $25"]],
  ["TX", "pc", 300, ["https://www.sos.texas.gov/business/form-203-instructions", "The filing fee for a certificate of formation for a professional corporation is $300"]],
  ["TX", "pllc", 300, ["https://www.sos.texas.gov/business/form-206-instructions", "The filing fee for a certificate of formation for an LLC is $300"]],
  ["TX", "lp", 750, ["https://www.sos.texas.gov/business/form-207-instructions", "The filing fee for a certificate of formation for an LP is $750"]],
  ["TX", "llp", 200, ["https://www.sos.texas.gov/business/form-701-instructions", "The filing fee will be calculated by multiplying the number of partners listed in item 3 by $200 per partner."], ["$200 for each partner: the fee is $200 times the number of partners", "每位合伙人 200 美元：费用为 200 美元乘以合伙人人数"]],
  ["DE", "bc", 109, ["https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf", "Corporations – Domestic Incorporation (including Public Benefit Corporations) *$109.00"], ["The minimum: the fee grows with the shares the company authorizes", "最低费用：随公司授权股数增加"]],
  ["DE", "lp", 200, ["https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf", "Limited Partnerships – Domestic & Foreign Limited Partnership $200.00"]],
  ["CA", "pc", 100, ["https://www.sos.ca.gov/business-programs/business-entities/forms/corporations-california-domestic", "Articles of Incorporation - Professional Form ARTS-PC (PDF) $100.00"]],
  ["CA", "np", 30, ["https://www.sos.ca.gov/business-programs/business-entities/forms/corporations-california-domestic", "Articles of Incorporation - Nonprofit Public Benefit Form ARTS-PB (PDF) $30.00"]],
  ["NY", "np", 75, ["https://dos.ny.gov/fee-schedules", "FILING UNDER THE NOT-FOR PROFIT CORPORATION LAW Amount Incorporation $75"]],
  ["NY", "lp", 200, ["https://dos.ny.gov/fee-schedules", "FILING LIMITED PARTNERSHIP CERTIFICATES Rev. 3/16 DOMESTIC Limited Partnership $200"]],
  ["NY", "llp", 200, ["https://dos.ny.gov/fee-schedules", "FILING LIMITED LIABILITY PARTNERSHIP CERTIFICATES Rev. 3/16 DOMESTIC Registration 200"]],
  ["NY", "pllc", 200, ["https://dos.ny.gov/fee-schedules", "Articles of Organization — Professional Service $200"]],
  ["NY", "pc", 125, ["https://dos.ny.gov/fee-schedules", "Incorporation (all corporations) $125"]],
  ["FL", "lp", 965, ["https://dos.fl.gov/sunbiz/forms/fees/", "New Limited Partnership Filing Fees $965.00"]],
  ["FL", "llp", 25, ["https://dos.fl.gov/sunbiz/forms/fees/", "Statement of Qualification - FL or Foreign LLP $25.00"]],
  ["NJ", "np", 50, ["https://www.nj.gov/treasury/revenue/fees.shtml", "Non-Profit Corporation Filing Fees Certificate of incorporation $50.00"]],
  ["NJ", "lp", 100, ["https://www.nj.gov/treasury/revenue/fees.shtml", "Certificate of incorporation or limited partnership $100.00"]],
  ["NJ", "llp", 100, ["https://www.nj.gov/treasury/revenue/fees.shtml", "Limited Liability Partnership (LLP) Filing Fees Certificate of formation $100.00"]],
  ["GA", "np", 100, ["https://georgia.gov/register-corporation", "domestic profit, domestic professional, or domestic nonprofit. Fill out the required information about your business entity (listed above). Pay the $100 filing fee"]],
  ["GA", "pc", 100, ["https://georgia.gov/register-corporation", "domestic profit, domestic professional, or domestic nonprofit. Fill out the required information about your business entity (listed above). Pay the $100 filing fee"]],
  ["PA", "np", 125, ["https://www.pa.gov/agencies/dos/programs/business/fees-and-payments", "Domestic Corporation/Association (Profit and Non-Profit) Fee Articles of Incorporation or like instrument incorporating a corporation or association $125"]],
  ["PA", "lp", 125, ["https://www.pa.gov/agencies/dos/programs/business/fees-and-payments", "Domestic Limited Partnership Fee Registration $125"]],
  ["PA", "llp", 125, ["https://www.pa.gov/agencies/dos/programs/business/fees-and-payments", "Domestic Limited Liability Partnership Fee Registration $125"]],
  ["AL", "np", 200, ["https://www.sos.alabama.gov/business-entities/domestic-corporations", "Domestic Nonprofit Filing Filing Fee Secretary of State: $200.00"]],
  ["AR", "bc", 50, ["https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/corporations", "Articles of Incorporation for a Benefit Corporation N/A $50.00"]],
  ["CO", "np", 50, ["https://www.sos.state.co.us/pubs/info_center/fees/business.html", "Nonprofit corporations Online fee Paper fee Articles of Incorporation $50.00"]],
  ["CO", "lp", 50, ["https://www.sos.state.co.us/pubs/info_center/fees/business.html", "Partnerships Online fee Paper fee Certificate of Limited Partnership $50.00"]],
  ["CO", "llp", 50, ["https://www.sos.state.co.us/pubs/info_center/fees/business.html", "General Partnership Registration (LLP) $50.00"]],
  ["CT", "lp", 120, ["https://portal.ct.gov/-/media/sots/business-services/bsd-forms/fee-schedule-revised-712020.pdf?rev=584e7111891242319ce570a4d20221c0&hash=D46A230464D9BB9B2AE176B451F4FCFB", "D. Certificate of Limited Partnership (no form available) 120"]],
  ["CT", "llp", 120, ["https://portal.ct.gov/-/media/sots/business-services/bsd-forms/fee-schedule-revised-712020.pdf?rev=584e7111891242319ce570a4d20221c0&hash=D46A230464D9BB9B2AE176B451F4FCFB", "C. Certificate of Limited Liability Partnership 120"]],
  ["HI", "lp", 25, ["https://cca.hawaii.gov/wp-content/uploads/2025/12/Form-Fee-Schedule-12-2022.pdf", "Filing Fee Review Fee Certificate of Limited Partnership $25.00* $25.00"]],
  ["HI", "llp", 25, ["https://cca.hawaii.gov/wp-content/uploads/2025/12/Form-Fee-Schedule-12-2022.pdf", "Limited Liability Partnership Fee Schedule Expedited HRS Chapter 425 – Partnerships Filing Fee Review Fee Statement of Qualification $25.00"]],
  ["ID", "np", 30, ["https://sos.idaho.gov/business-forms/", "Nonprofit Articles of Incorporation $30 (base filing fee) $20 (manual processing fee) $50 Total"], ["$20 more on paper", "纸质提交另加 20 美元"]],
  ["ID", "pc", 100, ["https://sos.idaho.gov/business-forms/", "Articles of Incorporation – Professional Business $100 (base filing fee)"], ["$20 more on paper", "纸质提交另加 20 美元"]],
  ["ID", "llp", 100, ["https://sos.idaho.gov/business-forms/", "Statement of Qualification of Limited Liability Partnership $100 (base filing fee)"], ["$20 more on paper", "纸质提交另加 20 美元"]],
  ["ID", "lp", 100, ["https://sos.idaho.gov/business-forms/", "Start a limited partnership Certificate of Limited Partnership $100 (base filing fee)"], ["$20 more on paper", "纸质提交另加 20 美元"]],
  ["IN", "llp", 75, ["https://iga.in.gov/ic/2026/Title_23/Article_0.5/Chapter_9.pdf", "registration for a domestic limited liability partnership: (1) Seventy-five dollars ($75) for an electronic filing."], ["$100 on paper", "纸质提交 100 美元"]],
  ["KY", "np", 8, ["https://www.sos.ky.gov/bus/business-filings/Pages/Fees.aspx", "Domestic Corporations (Non-Profit) Articles of Incorporation: $8.00"]],
  ["KY", "pc", 40, ["https://www.sos.ky.gov/bus/business-filings/Pages/Fees.aspx", "Domestic Corporations (Profit and Professional Service) Articles of Incorporation: $40.00"]],
  ["KY", "lp", 40, ["https://www.sos.ky.gov/bus/business-filings/Pages/Fees.aspx", "Limited Partnerships Certificate of Limited Partnership: $40.00"]],
  ["KY", "pllc", 40, ["https://www.sos.ky.gov/bus/business-filings/Pages/Fees.aspx", "Domestic Limited Liability Company (Profit, Non-Profit or Professional Service) Articles of Organization: $40.00"]],
  ["LA", "llp", 155, ["https://static.sos.la.gov/shared/fee_changes_2026.pdf", "Limited Liability Partnership-Registration $155"]],
  ["MD", "lp", 100, ["https://dat.maryland.gov/Documents/Accessible%20Documents/Charter%20-%20Resource%20Docs/List%20of%20Fees%20for%20Charter%20Services%20and%20Document%20Filings_0326-A.pdf", "Documents Relating to Limited Partnerships Certificate of Limited Partnerships $100"]],
  ["MD", "llp", 100, ["https://dat.maryland.gov/Documents/Accessible%20Documents/Charter%20-%20Resource%20Docs/List%20of%20Fees%20for%20Charter%20Services%20and%20Document%20Filings_0326-A.pdf", "Documents Relating to Limited Liability Partnerships Certificate of Limited Liability Partnership $100 (domestic)"]],
  ["MS", "lp", 50, ["https://www.sos.ms.gov/content/documents/Business/FeeSchedule.pdf", "F0004 Certificate of MS Limited Partnerships $50"]],
  ["MS", "llp", 250, ["https://www.sos.ms.gov/content/documents/Business/FeeSchedule.pdf", "FSO710 Statement of Qualification for Domestic LLP $250"]],
  // Missouri's schedule of fees of October 1, 2026 (read 2026-12-30; src/forms/entity-data-3.ts says why not the older pages)
  ["MO", "lp", 100, ["https://www.sos.mo.gov/CMSImages/Business/fees.pdf?v=2025", "Certificate of Limited Partnership (domestic/foreign)............................................................................................................................................ $100.00"]],
  ["MO", "llp", 55, ["https://www.sos.mo.gov/CMSImages/Business/fees.pdf?v=2025", "2 partners @ $55.00; 3 partners @ $80.00; 4 or more partners @ $105.00"], ["$55 for two partners, $80 for three, $105 for four or more", "两位合伙人 55 美元，三位 80 美元，四位及以上 105 美元"]],
  ["MT", "np", 20, ["https://sosmt.gov/business/fees/", "Articles Of Incorporation – Non-profit Corporation $20.00"]],
  ["MT", "llp", 20, ["https://sosmt.gov/business/fees/", "Registration Of Limited Liability Partnership $20.00"]],
  ["MT", "lp", 10, ["https://sosmt.gov/business/fees/", "Certificate Of Domestic Limited Partnership $10.00"]],
  ["NE", "np", 30, ["https://sos.nebraska.gov/business-services/forms-and-fee-information", "Corporations, Nonprofit; Nonstock Cooperative (Domestic) Name of Filing Fee Online Filing Articles of Incorporation $30 (In-Office)"], ["$25 online", "网上 25 美元"]],
  ["NE", "pllc", 110, ["https://sos.nebraska.gov/business-services/forms-and-fee-information", "Certificate of Organization (Professional Service) $110 (In-Office) / $100 (Online)"], ["$100 online, $110 in the office", "网上 100 美元，现场 110 美元"]],
  ["NE", "lp", 110, ["https://sos.nebraska.gov/business-services/forms-and-fee-information", "Certificate of Domestic Limited Partnership $110"]],
  ["NE", "llp", 110, ["https://sos.nebraska.gov/business-services/forms-and-fee-information", "Limited Liability Partnerships (Domestic & Foreign) Name of Filing Fee Online Filing Statement of Qualification $110"]],
  ["NC", "llp", 125, ["https://sosnc.gov/fees/by_title/_Business_Registration/", "Application for Registration as Registered Limited Liability Partnership $125.00"]],
  ["NC", "lp", 50, ["https://sosnc.gov/fees/by_title/_Business_Registration/", "Certificate of Domestic Limited Partnership $50.00"]],
  ["OK", "np", 25, ["https://oklahoma.gov/sos/businesses/business-services/fees.html", "Certificate of Incorporation - Oklahoma Not For Profit Corporation 18 OS 1142 $25.00"]],
  ["OK", "lp", 100, ["https://oklahoma.gov/sos/businesses/business-services/fees.html", "Certificate of Limited Partnership 54 OS 314 $100.00"]],
  ["OR", "pc", 100, ["https://sos.oregon.gov/business/documents/business-registry-forms/dbc-articles.pdf", "Articles of Incorporation - Business/Professional Corporation (12/18) $100"]],
  ["RI", "pllc", 150, ["https://docs.sos.ri.gov/documents/BusinessServices/business-forms-fee-schedule.pdf", "412 ARTICLES OF ORGANIZATION – PROFESSIONAL LIMITED LIABILITY COMPANY NO $150.00"]],
  ["SD", "llp", 125, ["https://sdsos.gov/general-information/filing-fees.aspx", "Statement of Qualification (Domestic LLP) $125"]],
  ["SD", "lp", 125, ["https://sdsos.gov/general-information/filing-fees.aspx", "Certificate of Limited Partnership (Domestic) $125"]],
  ["SD", "np", 30, ["https://sdsos.gov/general-information/filing-fees.aspx", "Nonprofit Corporations - Domestic & Foreign Articles of Incorporation $30"]],
  ["TN", "np", 100, ["https://sos.tn.gov/businesses/services/business-forms-fees", "Charter Nonprofit Corporation ( PDF , 301.6KB ) SS-4418 $100"]],
  ["VT", "lp", 130, ["https://sos.vermont.gov/business-services/fees-statutes", "Certificate of Limited Partnership 11 V.S.A. § 3411 $130.00"]],
  ["VA", "pllc", 100, ["https://www.scc.virginia.gov/businesses/new-business-resources/business-types/", "Articles of Organization for a Professional Limited Liability Company (Form LLC1103-DOC) $100"]],
  ["VA", "np", 75, ["https://www.scc.virginia.gov/businesses/new-business-resources/business-types/", "Nonstock Corporation File Online or complete Articles of Incorporation (Form SCC819-DOC) $50 $25"], ["A $50 charter fee and a $25 filing fee", "特许费 50 美元，另加申报费 25 美元"]],
  ["WV", "np", 25, ["https://sos.wv.gov/media/335/download?inline=", "Domestic For-Profit Corporation $100.00 Domestic Non-Profit Corporation $25.00"]],
  ["WV", "llp", 250, ["https://sos.wv.gov/media/335/download?inline=", "Statement of Registration -- Domestic Limited Liability Partnership $250.00"]],
  ["WV", "lp", 100, ["https://sos.wv.gov/media/335/download?inline=", "Certificate of Limited Partnership -- Domestic Limited Partnership $100.00"]],
  ["WY", "np", 50, ["https://sos.wyo.gov/Business/docs/BusinessFees.pdf", "Nonprofit Corporations and Cooperative Marketing Associations: Articles of Incorporation*/Continuance/Domestication .........................................$50.00"]],
  ["WY", "lp", 100, ["https://sos.wyo.gov/Business/docs/BusinessFees.pdf", "Limited Partnerships: Certificate of Limited Partnership* (Domestic) ...................................................$100.00"]],
  ["WY", "llp", 100, ["https://sos.wyo.gov/Business/docs/BusinessFees.pdf", "Registered Limited Liability Partnerships: Statement of Registration (Domestic) ................................................................$100.00"]],
  ["RI", "np", 35, ["https://docs.sos.ri.gov/documents/BusinessServices/business-forms-fee-schedule.pdf", "Non-Profit Corporation – Rhode Island Form Description Online Fee Enhanced Fee Filing 200 ARTICLES OF INCORPORATION YES $35.00"]],
  ["RI", "lp", 100, ["https://docs.sos.ri.gov/documents/BusinessServices/business-forms-fee-schedule.pdf", "Limited Partnership – Rhode Island Form Description Online Fee Enhanced Fee Filing 300 CERTIFICATE OF LIMITED PARTNERSHIP YES $100.00"]],
  ["RI", "llp", 150, ["https://docs.sos.ri.gov/documents/BusinessServices/business-forms-fee-schedule.pdf", "Filing 500 STATEMENT OF QUALIFICATION OF LIMITED LIABILITY PARTNERSHIP NO $150.00"]],
  ["RI", "pc", 230, ["https://docs.sos.ri.gov/documents/BusinessServices/business-forms-fee-schedule.pdf", "Professional Service Corporation – Rhode Island Form Description Online Fee Enhanced Fee Filing 112 ARTICLES OF INCORPORATION (UNDER 75,000,000 SHARES) YES $230.00"]],
  ["RI", "bc", 230, ["https://docs.sos.ri.gov/documents/BusinessServices/business-forms-fee-schedule.pdf", "Benefit Corporation – Rhode Island Form Description Online Fee Enhanced Fee Filing 114 ARTICLES OF INCORPORATION (UNDER 75,000,000 SHARES) YES $230.00"]],
  ["WA", "lp", 180, ["https://app.leg.wa.gov/wac/default.aspx?cite=434-112-085", "chapters 23.78 , 23.86, 25.05, 25.10, 25.15, and 25.05 RCW, fees and penalties are: (a) Public organic record One hundred eighty dollars"]],
  ["WA", "llp", 180, ["https://app.leg.wa.gov/wac/default.aspx?cite=434-112-085", "chapters 23.78 , 23.86, 25.05, 25.10, 25.15, and 25.05 RCW, fees and penalties are: (a) Public organic record One hundred eighty dollars"]],
  ["WA", "np", 30, ["https://app.leg.wa.gov/wac/default.aspx?cite=434-112-085", "For domestic and foreign nonprofit entities under Title 24 RCW, fees and penalties are: (a) Public organic record Thirty dollars"], ["Plus the Charitable Asset Protection Account fee", "另加慈善资产保护账户费"]],
  ["VA", "lp", 100, ["https://www.scc.virginia.gov/businesses/new-business-resources/business-types/", "Virginia Limited Partnership File Online or complete Certificate of Limited Partnership (Form LPA-73.11-DOC) $100"]],
  ["VA", "llp", 100, ["https://www.scc.virginia.gov/businesses/new-business-resources/business-types/", "Complete Statement of Registration as a Domestic Limited Liability Partnership (Form UPA-132-DOC) and file it with the State Corporation Commission. $100"]],
  ["OR", "lp", 100, ["https://sos.oregon.gov/business/Documents/business-registry-forms/br-fee-schedule.pdf", "LIMITED PARTNERSHIPS Articles/Certificate of Correction – All Entities Domestic Articles/Certificate of Correction – Nonprofit $50.00 Certificate of Limited Partnership $100.00"]],
];

const KIND: Record<MoreKind, { need: keyof Needs; doc: T; what: T; plain: T; corp?: boolean }> = {
  np: { need: "nonprofit", doc: ["Articles of Incorporation (nonprofit)", "非营利公司章程"], what: ["Nonprofit corporation", "非营利公司"], corp: true,
    plain: ["Creates the nonprofit corporation with the state. Tax-exempt status is the IRS's, applied for after (Form 1023).", "在州政府成立非营利公司。免税资格须之后另向国税局申请（1023 表）。"] },
  lp: { need: "partnership", doc: ["Certificate of Limited Partnership", "有限合伙证书"], what: ["Limited partnership", "有限合伙"],
    plain: ["Creates the limited partnership: at least one general partner who runs it and answers for its debts, and limited partners who invest.", "成立有限合伙：至少一名负责经营并承担无限责任的普通合伙人，以及出资的有限合伙人。"] },
  llp: { need: "llp", doc: ["Registration of a limited liability partnership", "有限责任合伙登记"], what: ["Limited liability partnership", "有限责任合伙"],
    plain: ["Registers a partnership as an LLP, so each partner isn't personally liable for the others' acts. Often only for licensed professions.", "将合伙企业登记为有限责任合伙，合伙人不对其他合伙人的行为承担个人责任。通常仅限持证专业人士。"] },
  pllc: { need: "professional", doc: ["Articles of Organization (professional LLC)", "专业 LLC 组织章程"], what: ["Professional LLC", "专业有限责任公司"],
    plain: ["Creates an LLC whose members are licensed in the profession it practices (doctors, lawyers, accountants, engineers).", "成立由执业资格人士组成、提供其专业服务的 LLC（医生、律师、会计师、工程师等）。"] },
  pc: { need: "professional", doc: ["Articles of Incorporation (professional corporation)", "专业公司章程"], what: ["Professional corporation", "专业股份公司"], corp: true,
    plain: ["Creates a corporation whose shareholders are licensed in the profession it practices.", "成立由执业资格人士持股、提供其专业服务的股份公司。"] },
  bc: { need: "benefit", doc: ["Articles of Incorporation (benefit corporation)", "公益公司章程"], what: ["Benefit corporation", "公益公司"], corp: true,
    plain: ["Creates a corporation with a public benefit in its purpose, which its directors weigh beside profit.", "成立在宗旨中写明公共利益、董事须兼顾公益与利润的股份公司。"] },
};
const ALL: Segment[] = ["restaurant", "retail", "seller", "warehouse"];

/** Kinds a state takes only on paper. Rhode Island's fee schedule has an "Online Filing" column, and it says NO for
 *  Form 412 (professional LLC) and Form 500 (LLP); the forms library offers Form 500 as a PDF with no online link, and
 *  has no Form 412 at all (read 2026-12-07). Wyoming's online registration offers only an LLC, a profit or nonprofit
 *  corporation and a limited partnership, and says "The Wizard is not available for all business entity types"; its
 *  LLP statement is a PDF that says "You're Ready to Mail in Your Documents!" (both read 2026-12-07). Florida's e-filing
 *  page lists no LLP, and its forms page offers the LLP's Statement of Qualification only as a PDF (read 2026-12-07). Maryland
 *  Business Express's list of the types it registers online has no limited partnership or LLP, and SDAT's forms page
 *  gives the LLP's certificate no online link and has no domestic LP certificate (read 2026-12-07). These rows say
 *  paper, and the filer mails them (supabase/functions/file/dest/formation.ts). url is the form itself where the state
 *  offers one; why is the state's own reason, where it isn't the fee schedule. */
const FEE_SCHEDULE_SAYS = B("the state's fee schedule says it isn't filed online", "州收费表注明不能在线提交");
const PAPER: Record<string, { url?: string; why?: Bi }> = {
  "RI-pllc": {},
  "RI-llp": { url: "https://docs.sos.ri.gov/documents/BusinessServices/500-registration-of-partnership.pdf" },
  "FL-llp": { url: "https://form.sunbiz.org/pdf/inhs67.pdf",
    why: B("the state's e-filing doesn't offer this kind", "州的电子提交不提供此类实体") },
  "WY-llp": { url: "https://sos.wyo.gov/Forms/Business/RLLP/RLLP-StatementRegistration.pdf",
    why: B("the state's online registration doesn't offer this kind", "州的在线登记不提供此类实体") },
  "MD-llp": { url: "https://dat.maryland.gov/Documents/Accessible%20Documents/Charter%20-%20Create%20or%20Start%20a%20Business/Certificate%20of%20Limited%20Liability%20Partnership_0326-A.pdf",
    why: B("the state's online registration doesn't offer this kind", "州的在线登记不提供此类实体") },
  "MD-lp": { url: "https://dat.maryland.gov/Pages/sdatforms.aspx",
    why: B("the state's online registration doesn't offer this kind", "州的在线登记不提供此类实体") },
  // Arkansas's corporations forms page gives the benefit corporation's forms no ONLINE link, only PDFs (read 2026-12-07)
  "AR-bc": { url: "https://www.sos.arkansas.gov/uploads/bcs/BenefitCorpArticlesIncorporation_2.pdf" },
  // New York's page for each of these five kinds names only a mailing address, where the business corporation's and the
  // LLC's offer online filing (read 2026-12-08); each url is the kind's own form
  "NY-np": { url: "https://dos.ny.gov/certificate-incorporation-domestic-not-profit-corporations", why: B("the state's page for this kind gives only a mailing address", "州政府此类实体的页面仅列出邮寄地址") },
  "NY-lp": { url: "https://dos.ny.gov/certificate-limited-partnership-domestic-limited-partnership", why: B("the state's page for this kind gives only a mailing address", "州政府此类实体的页面仅列出邮寄地址") },
  "NY-llp": { url: "https://dos.ny.gov/certificate-registration-domestic-limited-liability-partnership", why: B("the state's page for this kind gives only a mailing address", "州政府此类实体的页面仅列出邮寄地址") },
  "NY-pc": { url: "https://dos.ny.gov/certificate-incorporation-domestic-professional-service-corporation", why: B("the state's page for this kind gives only a mailing address", "州政府此类实体的页面仅列出邮寄地址") },
  "NY-pllc": { url: "https://dos.ny.gov/articles-organization-professional-service-domestic-limited-liability-companies", why: B("the state's page for this kind gives only a mailing address", "州政府此类实体的页面仅列出邮寄地址") },
};

/** What a kind's filing has to carry, as the state's page or form names it (each read 2026-12-08).
 *  - North Dakota's corporation page: "when filing articles of incorporation with the Secretary of State, one of the
 *    following must be included: A Certificate of Professional License (SFN 13610) completed by the licensing board for
 *    the profession OR Certification from the respective North Dakota licensing board evidencing the licensure of all
 *    directors and shareholders of voting shares who will practice the profession in the state".
 *  - Nebraska's Certificate of Organization for a professional LLC (Revised 7/02/2024, sos.nebraska.gov
 *    .../Corporations/Forms/CertificateOfOrganizationProfessionalService.pdf): "A certificate from the regulating board
 *    (Law, Accountancy, or Real Estate professions) or application for electronic access of records (for Health-related
 *    professions) must accompany this certificate."
 *  - New York's professional service corporation (DOS-1523-f, Rev. 12/22, note 2): "A Certificate of Good Standing from
 *    the appropriate Appellate Division or a Certificate of Authority (Form PLS709) under seal from the New York State
 *    Department of Education, Division of Professional Licensing Services, Corporations Unit ... must be submitted with
 *    the Certificate of Incorporation"; the PLLC's page says the same of its articles (the mailed sheet's list,
 *    supabase/functions/file/dest/formation.ts).
 *  - Rhode Island's professional service corporation (112, FORM Revised 03/2026): "At the time of filing, the corporation
 *    is required to file a certificate showing the corporation has obtained insurance against any liability imposed by
 *    law upon the corporation or its employees arising out of the performance of professional services", and "If the
 *    entity is engaged in the practice of engineering, at the time of filing, evidence of a current application with the
 *    Rhode Island Department of Business Regulation, Board of Design Professionals ... is required."
 *  The other professional kinds' own forms ask for nothing with the filing: California's ARTS-PC (REV 12/2024), Idaho's
 *  professional articles (Revised 01/2019), Kentucky's KPS and PLC (7/25), Michigan's 501 (Rev. 09/21) and 701
 *  (Rev. 06/22), Oregon's articles (12/18), Texas's 203 and 206 instructions, Virginia's LLC1103 (Rev. 3/22: "Do not
 *  include any attachments") and Georgia's online filing. Rhode Island's professional LLC waits on its Form 412. */
const NY_LICENSE = B("Certificate of Good Standing from the appropriate Appellate Division, or a Certificate of Authority (Form PLS709) under seal from the New York State Education Department",
  "相应上诉分庭出具的良好存续证明，或纽约州教育厅加盖印章的授权证书（PLS709 表）");
const ATTACH: Record<string, Bi[]> = {
  "ND-pc": [B("Certificate of Professional License (SFN 13610) completed by the licensing board for the profession, or the North Dakota licensing board's certification of the licensure of all directors and voting shareholders who will practice the profession in the state",
    "由该行业执照委员会填写的专业执照证明（SFN 13610），或北达科他州该行业执照委员会对所有将在本州执业的董事及有表决权股东的执照证明")],
  "NE-pllc": [B("A certificate from the regulating board (law, accountancy or real estate), or an application for electronic access of records (health-related professions)",
    "监管委员会出具的证明（法律、会计或房地产行业），或电子查阅记录申请（医疗相关行业）")],
  "NY-pc": [NY_LICENSE],
  "NY-pllc": [NY_LICENSE],
  "RI-pc": [B("Certificate showing the corporation has obtained insurance against any liability imposed by law upon the corporation or its employees arising out of the performance of professional services",
    "证明本公司已投保、可承担法律因提供专业服务而加诸本公司或其雇员的任何责任的保险证明"),
    B("If the corporation practices engineering: evidence of a current application with the Rhode Island Department of Business Regulation, Board of Design Professionals",
      "如本公司从事工程业务：已向罗得岛州商业监管厅设计专业委员会提交且仍有效的申请证明")],
};

/** The library's entries for every kind row, with the state's office and portal from its company data. */
export function buildKinds(): OfficialForm[] {
  return KIND_ROWS.map(([st, kind, fee, q, note]) => {
    const s = ENTITY_STATES.find((x) => x.st === st);
    if (!s) throw new Error(`entity kind ${st}-${kind}: the state has no company data`);
    const k = KIND[kind];
    const title: Bi = B(`${k.what[0]} formation in ${s.name[0]} (${k.doc[0]})`, `在${s.name[1]}设立${k.what[1]}（${k.doc[1]}）`);
    const needs: Needs = { newEntity: true, [k.need]: true, ...(k.corp ? { corp: true } : {}) };
    const portal = s.portal ? new URL(s.portal).host.replace(/^www\./, "") : null;
    const paper = PAPER[`${st}-${kind}`];
    return {
      id: `${(s.where ?? st).toLowerCase()}-${kind}-form`, form: k.doc[0], title, agency: B(s.agency[0], s.agency[1]), level: "state", where: s.where ?? st, segments: ALL, needs,
      method: paper ? "pdf_mail" : s.method ?? "online",
      how: paper ? B(`Filed on the paper form by mail or in person: ${(paper.why ?? FEE_SCHEDULE_SAYS).en}.`, `以纸质表格邮寄或现场提交：${(paper.why ?? FEE_SCHEDULE_SAYS).zh}。`)
        : portal ? B(`Filed online at ${portal}, or on the paper form by mail.`, `在 ${portal} 在线提交，或以纸质表格邮寄。`) : B("Filed with the state's business filing office.", "向州商业登记机构提交。"),
      url: paper?.url ?? s.portal ?? s.site, info: q[0], fee, currency: "USD", ...(note ? { feeNote: B(note[0], note[1]) } : {}),
      ...(kind === "pllc" ? { unless: ["corp"] as (keyof Needs)[] } : {}),   // a professional corporation isn't an LLC
      fields: [], checked: "page", order: 12, plain: B(k.plain[0], k.plain[1]), ...(ATTACH[`${st}-${kind}`] ? { attach: ATTACH[`${st}-${kind}`] } : {}),
      proof: { read: q[0], quote: q[1], checked: READ_KINDS },
      entity: { kind: k.corp ? "corp" : "llc", action: "form", type: kind },
    } as OfficialForm;
  });
}

/** Puts the kind rows in the library, and keeps the state's generic LLC or corporation formation out of a plan the
 *  kind row now covers (a nonprofit isn't formed with a business corporation's articles). Returns problems. */
export function applyKinds(forms: OfficialForm[]): string[] {
  const out: string[] = [];
  for (const f of buildKinds()) {
    if (forms.some((g) => g.id === f.id)) { out.push(`${f.id}: already in the library`); continue; }
    forms.push(f);
  }
  // a nonprofit, a partnership or an LLP never takes the LLC's or the business corporation's formation
  for (const f of forms) {
    if (f.entity?.action !== "form" || f.entity.type || f.level !== "state") continue;
    f.unless = [...new Set([...(f.unless ?? []), "nonprofit", "partnership", "llp"] as (keyof Needs)[])];
  }
  // a professional or benefit company takes its own row where the state has one, instead of the generic one
  for (const [st, kind] of KIND_ROWS) {
    if (kind === "np" || kind === "lp" || kind === "llp") continue;
    const where = (ENTITY_STATES.find((x) => x.st === st)?.where ?? st);
    const generic = forms.find((g) => g.where === where && g.entity?.action === "form" && !g.entity.type && g.entity.kind === (kind === "pllc" ? "llc" : "corp"));
    if (generic) generic.unless = [...new Set([...(generic.unless ?? []), (kind === "bc" ? "benefit" : "professional")] as (keyof Needs)[])];
  }
  return out;
}

/** Which kinds each state has a verified row for (the rest are researched as a job before anything is prepared). */
export const ENTITY_KIND_COVERAGE: Record<string, MoreKind[]> = KIND_ROWS.reduce((m, [st, k]) => ((m[st] ??= []).push(k), m), {} as Record<string, MoreKind[]>);
