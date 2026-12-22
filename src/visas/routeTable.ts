/* The work-visa routes Placetta states, as data (src/visas/routes.ts says what each field means and the proof rule).
   Kept apart from the code that reads them, so Odelia's server carries them packed (scripts/build-agent.mjs MUST_PACK). */
import { B } from "../bi";
import type { AdviserRule, VisaRoute } from "./routes";

const CFR_H = "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-8?part=214&section=214.2";
const CFR_TN = "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-8?part=214&section=214.6";
const CFR_FEES = "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-8?part=106&section=106.2";
const CFR_H_PAGE = "https://www.ecfr.gov/current/title-8/section-214.2", CFR_TN_PAGE = "https://www.ecfr.gov/current/title-8/section-214.6";
const USCIS = B("U.S. Citizenship and Immigration Services (USCIS)", "美国公民及移民服务局（USCIS）");
const I129 = B("The US employer files the petition (Form I-129) with USCIS.", "由美国雇主向 USCIS 提交申请（I-129 表）。");

const GB_SW = "https://www.gov.uk/skilled-worker-visa", GB_SW_COST = "https://www.gov.uk/skilled-worker-visa/how-much-it-costs";
const GB_SPONSOR = "https://www.gov.uk/uk-visa-sponsorship-employers", GB_SSW = "https://www.gov.uk/senior-specialist-worker-visa";
const HOME_OFFICE = B("UK Visas and Immigration (Home Office)", "英国签证与移民局（内政部）");
const IE_CSEP = "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/permit-types/critical-skills-employment-permit/";
const IE_FEES = "https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/fees/";
const CA_IRPR = "https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-200.html";
const SG_EP = "https://www.mom.gov.sg/passes-and-permits/employment-pass", SG_APPLY = "https://www.mom.gov.sg/passes-and-permits/employment-pass/apply-for-a-pass";
const HK_GEP = "https://www.immd.gov.hk/eng/services/visas/GEP.html";
const DK_PAY = "https://www.nyidanmark.dk/en-GB/You-want-to-apply/Work/Pay-limit-scheme";
const NO_SKILLED = "https://www.udi.no/en/want-to-apply/work-immigration/skilled-workers/";
const EU_DIR = "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32021L1883";
const DE_BAMF = "https://www.bamf.de/EN/Themen/MigrationAufenthalt/ZuwandererDrittstaaten/Migrathek/BlaueKarteEU/blauekarteeu-node.html";
const FR_TALENT = "https://www.service-public.fr/particuliers/vosdroits/F16922";
const AT_RWR = "https://www.migration.gv.at/en/types-of-immigration/permanent-immigration/skilled-workers-in-shortage-occupations/";
const EE_WORK = "https://www.politsei.ee/en/instructions/residence-permit-for-employment";
const ES_WORK = "https://www.exteriores.gob.es/Consulados/londres/en/ServiciosConsulares/Paginas/Consular/Visado-de-trabajo-por-cuenta-ajena.aspx";

const MX_LAW = "https://www.diputados.gob.mx/LeyesBiblio/pdf/LMigra.pdf", BR_LAW = "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13445.htm";
const AR_LAW = "https://servicios.infoleg.gob.ar/infolegInternet/anexos/90000-94999/92016/texact.htm", CL_TEMP = "https://serviciomigraciones.cl/residencia-temporal/";
const ZA_VISAS = "https://www.dha.gov.za/index.php/immigration-services/types-of-visas", KE_D = "https://fns.immigration.go.ke/infopack/permits/classD/";
// Japan's statuses of residence: the Immigration Services Agency's own page for each, which opens directly. Japan's law
// translation site answers every link into it with "please start from the Home page" (from 2026-12-06), so a person who
// followed the old link met that notice, and the nightly re-read could no longer see the sentence.
const JP_ENGINEER = "https://www.moj.go.jp/isa/applications/status/gijinkoku.html", JP_VISITOR = "https://www.moj.go.jp/isa/applications/status/temporaryvisitor.html";
const IN_EV = "https://www.cgisf.gov.in/page/employment-visa/";
const MY_MIDA = "https://www.mida.gov.my/wp-content/uploads/2026/06/Guidelines-EP_1-June-2026.pdf", AU_REGS = "https://www.legislation.gov.au/F1996B03551/latest/text";
const AU_ACT = "https://www.legislation.gov.au/C1958A00062/latest/text";
const HK_ASMTP = "https://www.immd.gov.hk/eng/services/visas/ASMTP.html", CN_HMT = "https://www.gov.cn/zhengce/2018-08/30/content_5317707.htm";
const CN_REGS = "https://www.gov.cn/zwgk/2013-07/22/content_2452453.htm";
const TW_ESA = "https://law.moj.gov.tw/ENG/LawClass/LawAll.aspx?pcode=N0090001";
const MAC_SPEC = "https://www.gov.mo/en/services/ps-1399/", MAC_NONSPEC = "https://www.gov.mo/en/services/ps-1400/", MAC_ENTRY = "https://www.gov.mo/en/services/ps-1474/ps-1474b/";
const PE_WORK = "https://www.gob.pe/12877-solicitar-calidad-migratoria-para-trabajador-residente", CH_SEM = "https://www.sem.admin.ch/en/non-eu-efta-nationals";
const AE_WP = "https://u.ae/en/information-and-services/jobs/sector-of-employment/employment-in-the-private-sector/work-permits", CN_BJ = "https://english.beijing.gov.cn/mostrequested/workpermit/";
const NZ_AEWV = "https://www.immigration.govt.nz/visas/accredited-employer-work-visa/", NZ_VISITOR = "https://www.immigration.govt.nz/visas/visitor-visa/";
const EU_VISA_CODE = "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02009R0810-20240628", EU_SCHENGEN = "https://eur-lex.europa.eu/EN/legal-content/glossary/schengen-agreement-and-convention.html";
const CA_179 = "https://laws-lois.justice.gc.ca/eng/regulations/SOR-2002-227/section-179.html", IN_EVISA = "https://indianvisaonline.gov.in/evisa/tvoa.html";
const AU_600 = "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600", NZ_IAA = "https://www.iaa.govt.nz/for-migrants/who-can-give-advice/";
const GB_VISIT = "https://www.gov.uk/standard-visitor", DE_VISIT = "https://www.auswaertiges-amt.de/en/visa-service/buergerservice/faq/-/606848", NL_VISIT = "https://www.netherlandsworldwide.nl/visa-the-netherlands/schengen-visa";
const NO_VISIT = "https://www.udi.no/en/want-to-apply/visit-and-holiday/", SG_VISIT = "https://www.ica.gov.sg/enter-transit-depart/entering-singapore/visa_requirements";
const HK_VISIT = "https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html", CL_TRANS = "https://serviciomigraciones.cl/permanencia-transitoria/";

/** The member states that apply the EU Blue Card directive: every member but Denmark and Ireland (the directive's own recitals). */
export const BLUE_CARD_STATES = ["AT", "BE", "BG", "HR", "CY", "CZ", "EE", "FI", "FR", "DE", "GR", "HU", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"];

const EU_VISA_LIST = "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02018R1806-20251230";
const EU_FREE_MOVE = "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02004L0038-20110616";
const EU_TRAVEL_EU = "https://europa.eu/youreurope/citizens/travel/entry-exit/eu-citizen/index_en.htm";
const EU_CH_AFMP = "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:22002A0430(01)";
/** The 27 EU member states. */
export const EU_STATES = [...BLUE_CARD_STATES, "DK", "IE"];
/** Annex II of Regulation (EU) 2018/1806 (consolidated 30.12.2025, read 2026-12-21): no visa for 90 days in any 180.
 *  Left out until their EU visa-waiver agreement is read in force (the Annex's footnotes 7 and 11): AE, DM, FM, GD, KI,
 *  LC, MH, NR, PE, PW, TL, TO, TV, VC. Macao is MAC here, as everywhere in the library. */
export const SCHENGEN_FREE = ["MK", "AD", "AG", "AL", "AR", "AU", "BA", "BB", "BN", "BR", "BS", "CA", "CL", "CO", "CR", "GE", "GT", "HN", "IL", "JP",
  "KN", "KR", "MC", "MD", "ME", "MU", "MX", "MY", "NI", "NZ", "PA", "PY", "RS", "SB", "SC", "SG", "SM", "SV", "TT", "UA", "GB", "US", "UY", "VA",
  "VE", "WS", "HK", "MAC", "TW", "XK"];

/** Where the short-stay Schengen visa applies, among the countries here: the EU states but Ireland and Cyprus (the EU's
 *  own glossary: Ireland keeps its own visa policy, and border controls with Cyprus are not yet abolished), and
 *  Denmark, Norway and Switzerland. */
// the four EFTA states in Schengen are on the EU glossary's own list (the eu-schengen-visa route's first `more` line): Iceland and Liechtenstein were left off until 2026-12-20
export const SCHENGEN_STATES = [...BLUE_CARD_STATES.filter(c => c !== "CY"), "DK", "NO", "CH", "IS", "LI"];


export const OWN_VISAS: VisaRoute[] = [
  /* ---------------------------------------------------------------- United States */
  { id: "us-h1b", country: "US", short: "H-1B", name: B("H-1B, specialty occupation", "H-1B 专业职业签证"), kind: "skilled",
    who: B("A job that needs at least a bachelor's degree in a directly related specialty.", "岗位要求至少持有与其直接相关专业的学士学位。"),
    employer: B("The US employer files the petition (Form I-129) with USCIS. For a job that counts against the yearly cap, the employer registers first.", "由美国雇主向 USCIS 提交申请（I-129 表）。占用年度名额的岗位，雇主须先完成注册。"),
    agency: USCIS, url: CFR_H_PAGE,
    proof: { quote: "A United States employer seeking to classify an alien as an H-1B, H-2A, H-2B, or H-3 temporary employee must file a petition on the form prescribed by USCIS in accordance with the form instructions.", read: CFR_H },
    more: [
      { text: B("The job must be a specialty occupation.", "岗位须属于“专业职业”。"), proof: { quote: "Specialty occupation means an occupation which requires theoretical and practical application of a body of highly specialized knowledge", read: CFR_H } },
      { text: B("Cap-subject petitions need a registration before filing.", "占用名额的申请须在提交前注册。"), proof: { quote: "the petitioner must register to file a petition on behalf of a beneficiary", read: CFR_H } },
    ],
    fee: { amount: 780, currency: "USD", note: B("$460 for small employers and nonprofits. Other fees can apply.", "小型雇主和非营利机构为 460 美元。可能另有其他费用。"),
      proof: { quote: "Petition for H-1B Nonimmigrant Worker or H-1B1 Free Trade Nonimmigrant Worker: $780. For small employers and nonprofits: $460.", read: CFR_FEES } } },
  { id: "us-l1", country: "US", short: "L-1", name: B("L-1, transfer within the company", "L-1 跨国公司内部调动签证"), kind: "transfer",
    who: B("Someone who worked for your company abroad for one continuous year in the last three, coming to its US parent, branch, affiliate or subsidiary as a manager, an executive or a specialized-knowledge employee.",
      "过去三年内在贵公司境外机构连续工作满一年，赴其美国母公司、分公司、关联公司或子公司担任经理、高管或专业知识岗位的员工。"),
    employer: I129, agency: USCIS, url: CFR_H_PAGE,
    proof: { quote: "an alien who within the preceding three years has been employed abroad for one continuous year by a qualifying organization may be admitted temporarily to the United States to be employed by a parent, branch, affiliate, or subsidiary of that employer in a managerial or executive capacity, or in a position requiring specialized knowledge.", read: CFR_H },
    fee: { amount: 1385, currency: "USD", note: B("Other fees can apply.", "可能另有其他费用。"), proof: { quote: "Petition for L Nonimmigrant Worker: $1,385.", read: CFR_FEES } } },
  { id: "us-o1", country: "US", short: "O-1", name: B("O-1, extraordinary ability", "O-1 杰出人才签证"), kind: "talent",
    who: B("A person with extraordinary ability in the sciences, arts, education, business or athletics, shown by sustained national or international acclaim.", "在科学、艺术、教育、商业或体育领域具有杰出才能，并享有持续的全国或国际声誉的人士。"),
    employer: I129, agency: USCIS, url: CFR_H_PAGE,
    proof: { quote: "An individual alien who has extraordinary ability in the sciences, arts, education, business, or athletics which has been demonstrated by sustained national or international acclaim and who is coming temporarily to the United States to continue work in the area of extraordinary ability", read: CFR_H },
    fee: { amount: 1055, currency: "USD", note: B("Other fees can apply.", "可能另有其他费用。"), proof: { quote: "Petition for O Nonimmigrant Worker with 1 to 25 named beneficiaries: $1,055.", read: CFR_FEES } } },
  { id: "us-e2-employee", country: "US", short: "E-2", name: B("E-2, employee of a treaty investor", "E-2 条约投资者雇员签证"), kind: "treaty",
    who: B("An employee of a treaty investor's company, in an executive or supervisory role or with special qualifications.", "条约投资者企业的雇员，担任高管或主管职务，或具备特殊资质。"),
    employer: B("Only when the employer is a national of a country that has the treaty with the United States, or a company at least half owned by such nationals.", "仅适用于雇主为与美国订有该条约的国家的国民，或由该国国民持股至少一半的企业。"),
    agency: USCIS, url: CFR_H_PAGE,
    proof: { quote: "an alien employee of a treaty investor, if otherwise admissible, may be classified as E-2 if the employee is in or is coming to the United States to engage in duties of an executive or supervisory character", read: CFR_H },
    more: [{ text: B("The employing company must be at least 50 percent owned by nationals of the treaty country.", "雇主企业须由条约国国民持股至少 50%。"), proof: { quote: "An enterprise or organization at least 50 percent owned by persons in the United States having the nationality of the treaty country", read: CFR_H } }],
    fee: { amount: 1015, currency: "USD", note: B("When filed with USCIS on Form I-129. Other fees can apply.", "以 I-129 表向 USCIS 提交时的费用。可能另有其他费用。"),
      proof: { quote: "Petition or Application for E, H-3, P, Q, R, or TN Nonimmigrant Worker with 1 to 25 named beneficiaries: $1,015.", read: CFR_FEES } } },
  { id: "us-tn", country: "US", short: "TN", name: B("TN, USMCA professional", "TN 美墨加协定专业人士签证"), kind: "treaty",
    who: B("A citizen of Canada or Mexico in a profession on the USMCA list.", "从事美墨加协定清单所列职业的加拿大或墨西哥公民。"),
    employer: B("The applicant shows the officer the professional work they will do for the US employer.", "申请人须向官员说明将为美国雇主从事的专业工作。"),
    agency: USCIS, url: CFR_TN_PAGE,
    proof: { quote: "a citizen of Canada or Mexico who seeks temporary entry as a business person to engage in business activities at a professional level may be admitted to the United States", read: CFR_TN },
    more: [{ text: B("The application describes the work for the US employer.", "申请须说明为美国雇主从事的工作。"), proof: { quote: "A description of the professional activities, including a brief summary of daily job duties, if appropriate, in which the applicant will engage in for the United States employer/entity", read: CFR_TN } }],
    only: { nationals: ["CA", "MX"], text: B("Citizens of Canada and Mexico only.", "仅限加拿大和墨西哥公民。") } },

  /* ---------------------------------------------------------------- United Kingdom */
  { id: "gb-skilled-worker", country: "GB", short: "Skilled Worker", name: B("Skilled Worker visa", "技术工人签证"), kind: "skilled",
    who: B("An eligible job with a UK employer the Home Office has approved.", "在内政部批准的英国雇主处从事符合条件的工作。"),
    employer: B("The employer needs a sponsor licence, and gives the worker a certificate of sponsorship.", "雇主须持有担保许可，并向员工签发担保证明。"),
    agency: HOME_OFFICE, url: GB_SW,
    proof: { quote: "A Skilled Worker visa allows you to come to or stay in the UK to do an eligible job with an approved employer.", read: GB_SW },
    more: [
      { text: B("The employer usually needs a sponsor licence.", "雇主通常需要担保许可。"), proof: { quote: "You’ll usually need a sponsor licence to employ someone to work for you from outside the UK.", read: GB_SPONSOR } },
      { text: B("The healthcare surcharge is usually £1,035 a year.", "医疗附加费通常为每年 1,035 英镑。"), proof: { quote: "pay the healthcare surcharge - this is usually £1,035 per year", read: GB_SW_COST } },
    ],
    fee: { amount: 819, currency: "GBP", note: B("From £819 to £1,865 depending on the circumstances.", "视情况为 819 至 1,865 英镑。"), proof: { quote: "the standard fee ranges from £819 to £1,865 depending on your circumstances", read: GB_SW_COST } } },
  { id: "gb-senior-specialist", country: "GB", short: "Senior or Specialist Worker", name: B("Senior or Specialist Worker visa (Global Business Mobility)", "高级或专业员工签证（全球商务流动）"), kind: "transfer",
    who: B("An employee of your company abroad, coming to do an eligible job at its UK branch.", "贵公司境外机构的员工，赴其英国分支机构从事符合条件的工作。"),
    employer: B("The UK branch sponsors the worker.", "由英国分支机构担保。"),
    agency: HOME_OFFICE, url: GB_SSW,
    proof: { quote: "A Senior or Specialist Worker visa allows you to come to or stay in the UK to do an eligible job at your employer’s UK branch.", read: GB_SSW },
    more: [{ text: B("The salary must be at least £52,500 a year.", "年薪至少 52,500 英镑。"), proof: { quote: "be paid at least £52,500 per year", read: GB_SSW } }] },

  /* ---------------------------------------------------------------- Ireland, Canada */
  { id: "ie-critical-skills", country: "IE", short: "Critical Skills Employment Permit", name: B("Critical Skills Employment Permit", "关键技能就业许可"), kind: "skilled",
    who: B("Highly skilled roles: an occupation on the Critical Skills list paying at least €40,904 with a relevant degree, or most occupations paying over €68,911.", "高技能岗位：关键技能职业清单内、年薪至少 40,904 欧元并持有相关学位的职业，或年薪超过 68,911 欧元的多数职业。"),
    employer: B("The employer or the prospective employee can apply.", "雇主或拟聘员工均可申请。"),
    agency: B("Department of Enterprise, Tourism and Employment", "爱尔兰企业、旅游和就业部"), url: IE_CSEP,
    proof: { quote: "The Critical Skills Employment Permit is designed to attract highly skilled people into the labour market", read: IE_CSEP },
    more: [
      { text: B("Either the employee or the employer can apply.", "员工或雇主均可申请。"), proof: { quote: "The prospective employee or the employer can apply for a Critical Skills Employment Permit.", read: IE_CSEP } },
      { text: B("Listed occupations: at least €40,904 a year.", "清单内职业：年薪至少 40,904 欧元。"), proof: { quote: "Occupations with a minimum annual remuneration of €40,904 for a restricted number of strategically important occupations contained in the Critical Skills Occupations List", read: IE_CSEP } },
      { text: B("Other occupations: over €68,911 a year.", "其他职业：年薪超过 68,911 欧元。"), proof: { quote: "All occupations with a minimum annual remuneration of over €68,911", read: IE_CSEP } },
    ],
    fee: { amount: 1000, currency: "EUR", note: B("For a permit of up to 24 months.", "许可期限不超过 24 个月。"), proof: { quote: "€1,000 up to 24 month", read: IE_FEES } } },
  { id: "ca-work-permit", country: "CA", short: "Work permit", name: B("Employer-specific work permit", "雇主指定工作许可"), kind: "skilled",
    who: B("A foreign worker with a job offer in Canada.", "已获加拿大工作邀约的外籍员工。"),
    employer: B("For most offers, an officer must first make a positive determination on the job offer (section 203 of the regulations).", "多数情况下，须先由官员对该工作邀约作出肯定认定（条例第 203 条）。"),
    agency: B("Immigration, Refugees and Citizenship Canada (IRCC)", "加拿大移民、难民及公民部（IRCC）"), url: CA_IRPR,
    proof: { quote: "an officer shall issue a work permit to a foreign national if, following an examination, it is established that", read: CA_IRPR },
    more: [{ text: B("A job offer needs a positive determination under section 203.", "工作邀约须依第 203 条获得肯定认定。"), proof: { quote: "has been offered employment, and an officer has made a positive determination under paragraphs 203(1)(a) to (g)", read: CA_IRPR } }] },

  /* ---------------------------------------------------------------- Asia */
  { id: "sg-employment-pass", country: "SG", short: "Employment Pass", name: B("Employment Pass", "就业准证（EP）"), kind: "skilled",
    who: B("Foreign professionals, managers, executives and technicians earning at least S$5,600 a month.", "月薪至少 5,600 新元的外籍专业人士、经理、高管和技术人员。"),
    employer: B("The employer, or an employment agent it appoints, applies online.", "由雇主或其委托的职业中介在线申请。"),
    agency: B("Ministry of Manpower (MOM)", "新加坡人力部（MOM）"), url: SG_EP,
    proof: { quote: "The Employment Pass allows foreign professionals, managers, executives and technicians to work in Singapore. Candidates need to earn at least $5,600 a month.", read: SG_EP },
    more: [{ text: B("The employer or its agent applies.", "由雇主或其中介申请。"), proof: { quote: "You can apply for an Employment Pass online as an employer or appointed employment agent.", read: SG_APPLY } }],
    fee: { amount: 105, currency: "SGD", note: B("For the application. Issuing each pass costs S$225.", "申请费。每张准证签发费为 225 新元。"), proof: { quote: "Pay the $105 fee by GIRO, Visa, Mastercard or Amex.", read: SG_APPLY } },
    takes: { text: B("An online application is processed or updated within 10 business days.", "在线申请在 10 个工作日内处理或更新进度。"), proof: { quote: "If you apply online: Processed or given an update within 10 business days.", read: SG_APPLY } } },
  { id: "hk-gep", country: "HK", short: "General Employment Policy", name: B("General Employment Policy (GEP)", "一般就业政策（GEP）"), kind: "skilled",
    who: B("Professionals entering Hong Kong for employment, where there is a genuine job vacancy.", "来港就业的专业人士，且确有职位空缺。"),
    employer: B("The employing company uploads its own documents with the application, including the employment contract.", "聘用公司须随申请上传其文件，包括雇佣合约。"),
    agency: B("Immigration Department, Hong Kong SAR", "香港特别行政区入境事务处"), url: HK_GEP,
    proof: { quote: "for employment as professionals under the General Employment Policy", read: HK_GEP },
    more: [{ text: B("There must be a genuine job vacancy.", "须确有职位空缺。"), proof: { quote: "there is a genuine job vacancy;", read: HK_GEP } },
      { text: B("The employing company uploads documents of its own.", "聘用公司须上传其文件。"), proof: { quote: "Documents to be uploaded by the employing company", read: HK_GEP } },
      { text: B("Not open to Chinese residents of the Mainland, or to nationals of Afghanistan, Cuba and North Korea.", "不适用于中国内地居民，亦不适用于阿富汗、古巴及朝鲜国民。"), proof: { quote: "This entry arrangement does not apply to:", read: HK_GEP } }],
    takes: { text: B("Normally four weeks once every document and the fee are in.", "材料和费用齐备后，通常需要四周。"), proof: { quote: "it normally takes four weeks upon receipt of all the required documents and the relevant application fee", read: HK_GEP } },
    // the page's own exclusions: Mainland residents come under the ASMTP below, not this route
    notFor: ["CN", "AF", "CU", "KP"] },

  /* ---------------------------------------------------------------- Europe */
  { id: "eu-blue-card", country: "EU", countries: BLUE_CARD_STATES, short: "EU Blue Card", name: B("EU Blue Card (highly qualified employment)", "欧盟蓝卡（高素质人才就业）"), kind: "skilled",
    who: B("A highly qualified worker from outside the EU with a work contract or binding job offer of at least 6 months in the member state.", "来自欧盟以外的高素质人才，持有在该成员国至少 6 个月的劳动合同或有约束力的工作邀约。"),
    employer: B("The employer provides the contract or binding offer; each member state sets its own salary threshold and runs its own application.", "雇主提供劳动合同或有约束力的工作邀约；薪资门槛和申请流程由各成员国自行规定。"),
    agency: B("The member state's immigration authority, under Directive (EU) 2021/1883", "各成员国移民主管部门，依据欧盟第 2021/1883 号指令"), url: EU_DIR,
    proof: { quote: "present a valid work contract or, as provided for in national law, a binding job offer for highly qualified employment for a period of at least 6 months in the Member State concerned", read: EU_DIR },
    more: [
      { text: B("Denmark does not apply it.", "丹麦不适用。"), proof: { quote: "Denmark is not taking part in the adoption of this Directive and is not bound by it or subject to its application.", read: EU_DIR } },
      { text: B("Ireland does not apply it.", "爱尔兰不适用。"), proof: { quote: "Ireland is not taking part in the adoption of this Directive and is not bound by it or subject to its application.", read: EU_DIR } },
    ] },
  { id: "de-blue-card", country: "DE", short: "EU Blue Card (Germany)", name: B("EU Blue Card in Germany", "德国欧盟蓝卡"), kind: "skilled",
    who: B("University graduates, and workers with specific professional experience, from outside the EU.", "来自欧盟以外的大学毕业生，以及具备特定职业经验的人员。"),
    employer: B("The employer provides a contract or binding offer of at least six months.", "雇主提供至少六个月的劳动合同或有约束力的工作邀约。"),
    agency: B("Federal Office for Migration and Refugees (BAMF) and the local foreigners authority", "德国联邦移民和难民局（BAMF）及当地外国人管理局"), url: DE_BAMF,
    proof: { quote: "The EU Blue Card is a temporary residence permit that is issued for a period of four years as a matter of principle.", read: DE_BAMF },
    more: [{ text: B("A contract or binding offer of at least six months is required.", "须有至少六个月的劳动合同或有约束力的工作邀约。"), proof: { quote: "an employment contract or binding offer of employment for a period of at least six months is required in all cases", read: DE_BAMF } }] },
  { id: "fr-talent", country: "FR", short: "Talent", name: B("Talent residence card (qualified employee)", "“人才”居留证（合格雇员）"), kind: "skilled",
    who: B("A non-European employee coming to work in France for more than three months.", "赴法国工作超过三个月的非欧洲籍雇员。"),
    employer: B("The employer does not apply for a separate work permit.", "雇主无须另行申请工作许可。"),
    agency: B("The préfecture, or the French consulate abroad", "省政府，或境外的法国领事馆"), url: FR_TALENT,
    proof: { quote: "La carte de séjour « talent-salarié qualifié » vous autorise à séjourner en France et vous autorise à exercer une activité professionnelle salariée.", read: FR_TALENT },
    more: [{ text: B("No separate work permit from the employer.", "雇主无须另办工作许可。"), proof: { quote: "Votre employeur n'a pas à demander d'autorisation de travail", read: FR_TALENT } }] },
  { id: "at-rwr-shortage", country: "AT", short: "Red-White-Red Card", name: B("Red-White-Red Card for skilled workers in shortage occupations", "红白红卡（紧缺职业技术工人）"), kind: "skilled",
    who: B("A worker from outside the EU trained in a shortage occupation who reaches at least 55 points.", "来自欧盟以外、接受过紧缺职业培训并达到至少 55 分的员工。"),
    employer: B("A binding job offer in Austria is required. The worker files at the Austrian embassy or consulate, or the employer files with the residence authority in Austria.", "须持有奥地利有约束力的工作邀约。员工可向奥地利使领馆递交，或由雇主向奥地利居留主管部门递交。"),
    agency: B("Austrian residence authority, with the Public Employment Service (AMS)", "奥地利居留主管部门及公共就业服务局（AMS）"), url: AT_RWR,
    proof: { quote: "you reach a minimum of 55 points according to the following list of criteria", read: AT_RWR },
    more: [{ text: B("Training in a shortage occupation is required.", "须受过紧缺职业的培训。"), proof: { quote: "you are able to provide proof of completed training in a shortage occupation", read: AT_RWR } },
      { text: B("A binding job offer in Austria is required.", "须持有奥地利有约束力的工作邀约。"), proof: { quote: "you have received a binding job offer in Austria", read: AT_RWR } },
      { text: B("The employer can file in Austria.", "雇主可在奥地利递交。"), proof: { quote: "your potential employer can do so with the competent residence authority in Austria", read: AT_RWR } }] },
  { id: "ee-residence-employment", country: "EE", short: "Residence permit for employment", name: B("Residence permit for employment", "就业居留许可"), kind: "skilled",
    who: B("A foreign worker taking up a job in Estonia.", "赴爱沙尼亚就业的外籍员工。"),
    employer: B("The employer must be registered in Estonia and, as a general rule, pay at least the average gross salary.", "雇主须在爱沙尼亚注册，且一般须支付不低于平均税前工资的薪酬。"),
    agency: B("Police and Border Guard Board", "爱沙尼亚警察与边防局"), url: EE_WORK,
    proof: { quote: "A residence permit for employment is a temporary residence permit issued by the Police and Border Guard Board for working in Estonia.", read: EE_WORK },
    more: [{ text: B("The employer is registered in Estonia.", "雇主须在爱沙尼亚注册。"), proof: { quote: "The employer is registered in Estonia.", read: EE_WORK } },
      { text: B("The salary is at least the average gross salary, as a general rule.", "薪酬一般不低于平均税前工资。"), proof: { quote: "The employer pays you a salary that is at least equal to the average gross salary in Estonia", read: EE_WORK } }] },
  { id: "es-work-visa", country: "ES", short: "Residence and work visa", name: B("Residence and employment work visa", "居留与受雇工作签证"), kind: "skilled",
    who: B("A worker whose employer in Spain has been granted the residence and work authorisation.", "其西班牙雇主已获批居留与工作许可的员工。"),
    employer: B("The employer in Spain obtains the authorisation first; the worker then has one month to apply for the visa.", "西班牙雇主须先取得许可；员工随后须在一个月内申请签证。"),
    agency: B("Spain's consulates (Ministry of Foreign Affairs)", "西班牙各领事馆（外交部）"), url: ES_WORK,
    proof: { quote: "The visa application must be submitted within ONE MONTH from the notification to the employer of the authorisation grant.", read: ES_WORK } },
  { id: "dk-pay-limit", country: "DK", short: "Pay Limit Scheme", name: B("Pay Limit Scheme", "薪资额度计划"), kind: "skilled",
    who: B("Someone offered a job in Denmark with a salary of DKK 552,000 or higher.", "获得丹麦工作邀约且年薪不低于 552,000 丹麦克朗的人员。"),
    employer: B("The job offer must carry that salary.", "工作邀约须达到该薪资水平。"),
    agency: B("Danish Agency for International Recruitment and Integration (SIRI)", "丹麦国际招聘与融合署（SIRI）"), url: DK_PAY,
    proof: { quote: "If you have been offered a job in Denmark with a high salary, you can apply for a residence and work permit via the Pay Limit Scheme.", read: DK_PAY },
    more: [{ text: B("The salary must be DKK 552,000 or higher.", "年薪须不低于 552,000 丹麦克朗。"), proof: { quote: "You have been offered a job in Denmark with a salary of DKK 552,000 or higher.", read: DK_PAY } }] },
  { id: "no-skilled-worker", country: "NO", short: "Skilled worker", name: B("Residence permit for skilled workers", "技术工人居留许可"), kind: "skilled",
    who: B("Someone with completed higher education or vocational training, normally with a job offer.", "已完成高等教育或职业培训的人员，通常须已有工作邀约。"),
    employer: B("A job offer is normally needed before applying.", "申请前通常须已有工作邀约。"),
    agency: B("Norwegian Directorate of Immigration (UDI)", "挪威移民局（UDI）"), url: NO_SKILLED,
    proof: { quote: "If you have completed higher education or have completed vocational training, you can apply for a residence permit as a skilled worker.", read: NO_SKILLED },
    more: [{ text: B("A job offer is normally required.", "通常须已有工作邀约。"), proof: { quote: "You must normally already have received a job offer, or have your own business.", read: NO_SKILLED } }] },
  /* ---------------------------------------------------------------- the Americas (added 2026-12-02, from each country's law) */
  { id: "mx-temporary-resident", country: "MX", short: "Temporary resident with a job offer", name: B("Temporary resident with permission to work", "可工作的临时居民"), kind: "skilled",
    who: B("A foreigner with a job offer in Mexico: a stay of up to four years with permission to work for pay.", "已获墨西哥工作邀约的外国人：可居留最长四年，并可获准有偿工作。"),
    employer: B("The permission to work rests on the employer's job offer.", "工作许可以雇主的工作邀约为依据。"),
    agency: B("National Migration Institute (INM), under the Migration Law, article 52", "墨西哥国家移民局（INM），依据《移民法》第 52 条"), url: MX_LAW,
    proof: { quote: "Autoriza al extranjero para permanecer en el país por un tiempo no mayor a cuatro años, con la posibilidad de obtener un permiso para trabajar a cambio de una remuneración en el país, sujeto a una oferta de empleo", read: MX_LAW } },
  { id: "br-work-visa", country: "BR", short: "Temporary work visa", name: B("Temporary visa for work", "临时工作签证"), kind: "skilled",
    who: B("An immigrant coming to work in Brazil, with or without an employment relationship there.", "赴巴西工作的移民，无论是否在当地建立雇佣关系。"),
    employer: B("A company operating in Brazil makes a formal job offer. The offer is not required when the worker holds a university degree or equivalent.", "须由在巴西经营的企业出具正式工作邀约；持有高等教育学位或同等学历者可免此要求。"),
    agency: B("Brazil's federal immigration authorities, under the Migration Law (Law 13.445 of 2017), article 14", "巴西联邦移民主管部门，依据《移民法》（2017 年第 13.445 号法律）第 14 条"), url: BR_LAW,
    proof: { quote: "o visto temporário para trabalho poderá ser concedido ao imigrante que venha exercer atividade laboral, com ou sem vínculo empregatício no Brasil, desde que comprove oferta de trabalho formalizada por pessoa jurídica em atividade no País", read: BR_LAW },
    more: [{ text: B("No job offer is needed with a university degree or equivalent.", "持有高等教育学位或同等学历者无须工作邀约。"), proof: { quote: "dispensada esta exigência se o imigrante comprovar titulação em curso de ensino superior ou equivalente", read: BR_LAW } }] },
  { id: "ar-migrant-worker", country: "AR", short: "Migrant worker residence", name: B("Temporary residence as a migrant worker", "移民劳工临时居留"), kind: "skilled",
    who: B("Someone entering Argentina to do lawful paid work: up to three years, renewable.", "入境阿根廷从事合法有偿工作的人员：最长三年，可延期。"),
    employer: B("The permit is to work as an employee.", "该许可用于以受雇身份工作。"),
    agency: B("National Directorate of Migration, under Law 25.871, article 23", "阿根廷国家移民局，依据第 25.871 号法律第 23 条"), url: AR_LAW,
    proof: { quote: "dedicarse al ejercicio de alguna actividad lícita, remunerada, con autorización para permanecer en el país por un máximo de tres (3) años", read: AR_LAW },
    more: [{ text: B("It allows work as an employee.", "可以受雇身份工作。"), proof: { quote: "trabajar bajo relación de dependencia", read: AR_LAW } }] },
  { id: "cl-temporary-residence", country: "CL", short: "Temporary residence", name: B("Temporary residence for lawful paid work", "从事合法有偿活动的临时居留"), kind: "skilled",
    who: B("A foreigner settling in Chile for a limited time to do lawful paid work: up to two years.", "为从事合法有偿活动而在智利限期居留的外国人：最长两年。"),
    employer: B("The work in Chile is the basis of the permit.", "该许可以在智利的工作为依据。"),
    agency: B("National Migration Service (SERMIG)", "智利国家移民局（SERMIG）"), url: CL_TEMP,
    proof: { quote: "La Residencia Temporal es el permiso otorgado por el Servicio Nacional de Migraciones (SERMIG) a las personas extranjeras que tengan el propósito de establecerse en Chile por un tiempo limitado", read: CL_TEMP },
    more: [{ text: B("One of its categories is people doing lawful paid work.", "其类别之一为从事合法有偿活动的人员。"), proof: { quote: "Personas que realizan actividades lícitas remuneradas", read: CL_TEMP } }] },

  /* ---------------------------------------------------------------- Africa */
  { id: "za-general-work", country: "ZA", short: "General Work Visa", name: B("General Work Visa", "普通工作签证"), kind: "skilled",
    who: B("A worker with a contract of employment in South Africa.", "持有南非雇佣合同的员工。"),
    employer: B("The visa runs for the length of the employment contract, up to 5 years.", "签证有效期与雇佣合同期限一致，最长 5 年。"),
    agency: B("Department of Home Affairs", "南非内政部"), url: ZA_VISAS,
    proof: { quote: "General work visas are valid for the duration of the contract of employment or a period not exceeding 5 years.", read: ZA_VISAS } },
  { id: "za-critical-skills", country: "ZA", short: "Critical Skills Work Visa", name: B("Critical Skills Work Visa", "关键技能工作签证"), kind: "skilled",
    who: B("A worker with a skill South Africa lists as critical.", "具备南非认定的关键技能的员工。"),
    employer: B("Issued for up to five years.", "签发期限最长五年。"),
    agency: B("Department of Home Affairs", "南非内政部"), url: ZA_VISAS,
    proof: { quote: "Critical skills work visas are issued for a period not exceeding five years", read: ZA_VISAS } },
  { id: "za-intra-company", country: "ZA", short: "Intra-company Transfer Work Visa", name: B("Intra-company Transfer Work Visa", "公司内部调动工作签证"), kind: "transfer",
    who: B("An existing employee of a multinational, transferred from a foreign branch to its South African branch.", "跨国公司从境外分支机构调往南非分支机构的现有员工。"),
    employer: B("The company transfers the employee between its own branches.", "由公司在其自身分支机构之间调动员工。"),
    agency: B("Department of Home Affairs", "南非内政部"), url: ZA_VISAS,
    proof: { quote: "These employees must apply for an intra-company transfer work visa.", read: ZA_VISAS },
    more: [{ text: B("It is for a transfer from a foreign branch to a South African one.", "适用于从境外分支机构调往南非分支机构。"), proof: { quote: "multinational companies may decide to transfer an existing employee from a foreign branch to a branch in South Africa", read: ZA_VISAS } }] },
  { id: "ke-class-d", country: "KE", short: "Class D permit", name: B("Work permit Class D (employment)", "D 类工作许可（受雇）"), kind: "skilled",
    who: B("A person offered a specific job by a specific employer, with skills or qualifications not available in Kenya.", "获特定雇主提供特定职位、且具备肯尼亚当地所缺技能或资质的人员。"),
    employer: B("The permit names the specific employer and the specific job.", "许可写明特定雇主和特定职位。"),
    agency: B("Directorate of Immigration Services, Kenya", "肯尼亚移民服务局"), url: KE_D,
    proof: { quote: "This permit is issued to a person who is offered specific employment by a specific employer", read: KE_D },
    more: [{ text: B("The skills must not be available in Kenya.", "所需技能须为肯尼亚当地所缺。"), proof: { quote: "who is in possession of skills or qualifications that are not available in Kenya and whose engagement in that employment will be of benefit to Kenya", read: KE_D } }] },

  /* ---------------------------------------------------------------- Asia Pacific */
  { id: "jp-engineer-humanities", country: "JP", short: "Engineer / Specialist in Humanities / International Services", name: B("Engineer / Specialist in Humanities / International Services status", "“技术·人文知识·国际业务”在留资格"), kind: "skilled",
    who: B("Work that needs skills or knowledge in the natural sciences or the humanities, or a way of thinking founded on a foreign culture.", "需要自然科学或人文科学领域的技术或知识，或需要以外国文化为基础的思维方式的工作。"),
    employer: B("The work rests on a contract with a public or private organization in Japan.", "该工作须以与日本公私机构订立的合同为依据。"),
    agency: B("Immigration Services Agency of Japan, under the Immigration Control and Refugee Recognition Act", "日本出入国在留管理厅，依据《出入国管理及难民认定法》"), url: JP_ENGINEER,
    proof: { quote: "理学、工学その他の自然科学の分野若しくは法律学、経済学、社会学その他の人文科学の分野に属する技術若しくは知識を要する業務又は外国の文化に基盤を有する思考若しくは感受性を必要とする業務に従事する活動", read: JP_ENGINEER },
    more: [{ text: B("It rests on a contract with an organization in Japan.", "须以与日本机构订立的合同为依据。"), proof: { quote: "本邦の公私の機関との契約に基づいて行う", read: JP_ENGINEER } }] },
  { id: "in-employment-visa", country: "IN", short: "Employment visa", name: B("Employment visa", "就业签证"), kind: "skilled",
    who: B("A highly skilled or qualified professional engaged by a company in India, drawing a gross salary above Rs 16.25 lakh a year.", "受印度企业聘用的高技能或高资质专业人士，税前年薪须超过 162.5 万卢比。"),
    employer: B("A company or organization in India engages the professional on contract or employment.", "由印度的公司或机构以合同或雇佣方式聘用。"),
    agency: B("Government of India (as published by the Consulate General of India, San Francisco)", "印度政府（印度驻旧金山总领事馆公布）"), url: IN_EV,
    proof: { quote: "The applicant should be highly skilled and/or qualified professional, who is being engaged or appointed by a company/ organization/ industry/ undertaking in India on contract or employment basis.", read: IN_EV },
    more: [{ text: B("The gross salary must be above Rs 16.25 lakh a year.", "税前年薪须超过 162.5 万卢比。"), proof: { quote: "Applicant should draw a gross salary in excess of Rs. 16.25 lakhs per annum.", read: IN_EV } }] },
  { id: "my-employment-pass-mida", country: "MY", short: "Employment Pass", name: B("Employment Pass for manufacturing and selected services", "就业准证（制造业及指定服务业）"), kind: "skilled",
    who: B("An expatriate post in manufacturing or a manufacturing-related service in Malaysia.", "马来西亚制造业或与制造业相关服务业的外籍职位。"),
    employer: B("The company applies to MIDA for the expatriate post.", "由企业向马来西亚投资发展局（MIDA）申请外籍职位。"),
    agency: B("Malaysian Investment Development Authority (MIDA), with the Immigration Department of Malaysia", "马来西亚投资发展局（MIDA）及马来西亚移民局"), url: MY_MIDA,
    proof: { quote: "applications for expatriate posts in the manufacturing and manufacturing related", read: MY_MIDA } },
  { id: "au-skills-in-demand", country: "AU", short: "Skills in Demand visa (subclass 482)", name: B("Skills in Demand visa (subclass 482)", "紧缺技能签证（482 类别）"), kind: "skilled",
    who: B("A worker an employer nominates for the Skills in Demand visa.", "由雇主提名申请紧缺技能签证的员工。"),
    employer: B("The employer's nomination has to be approved (Migration Regulations 1994, regulation 2.72); sponsors are approved as standard business sponsors (regulation 2.59).", "雇主的提名须获批准（《1994 年移民条例》第 2.72 条）；担保方须获批为标准商业担保人（第 2.59 条）。"),
    agency: B("Department of Home Affairs, under the Migration Regulations 1994", "澳大利亚内政部，依据《1994 年移民条例》"), url: AU_REGS,
    proof: { quote: "Criteria for approval of nomination—Subclass 457 (Temporary Work (Skilled)) visa and Subclass 482 (Skills in Demand) visa", read: AU_REGS },
    more: [{ text: B("Sponsors are approved as standard business sponsors.", "担保方须获批为标准商业担保人。"), proof: { quote: "Criteria for approval as a standard business sponsor", read: AU_REGS } }] },
  { id: "pe-worker-resident", country: "PE", short: "Worker resident", name: B("Resident visa for workers (calidad migratoria trabajador residente)", "劳工居留签证（居民劳工身份）"), kind: "skilled",
    who: B("A foreigner who will do paid work in Peru, as an employee or independently, in the public or private sector.", "将在秘鲁公共或私营部门以受雇或独立方式从事有偿活动的外国人。"),
    employer: B("It is granted on a work contract, an administrative relationship or a service contract in the country.", "须持有在该国的劳动合同、行政关系或服务合同方可获批。"),
    agency: B("National Superintendence of Migration (Migraciones)", "秘鲁国家移民局"), url: PE_WORK,
    proof: { quote: "puedes solicitar una visa de residencia para trabajador que otorga la Superintendencia Nacional de Migraciones", read: PE_WORK },
    more: [{ text: B("A contract in the country is required.", "须持有在该国的合同。"), proof: { quote: "Esta visa se le otorga a aquellos extranjeros que tengan un contrato de trabajo, relación administrativa o contrato de prestación de servicios en el país.", read: PE_WORK } }] },
  { id: "ch-third-country", country: "CH", short: "Work permit for non-EU/EFTA nationals", name: B("Work admission for non-EU/EFTA nationals", "非欧盟/欧自联国民的工作准入"), kind: "skilled",
    who: B("A highly qualified worker from outside the EU and EFTA: a manager, a specialist or another skilled professional.", "来自欧盟和欧自联以外的高素质人才：经理、专家或其他专业技术人员。"),
    employer: B("As a rule that means a university-level degree and several years of professional experience.", "通常须具备大学或高等院校学位及数年专业工作经验。"),
    agency: B("State Secretariat for Migration (SEM)", "瑞士国家移民事务秘书处（SEM）"), url: CH_SEM,
    proof: { quote: "If you come from a non EU/EFTA state and would like to work in Switzerland, you may only do so if you are highly qualified, i.e. if you are a manager, specialist or other skilled professional.", read: CH_SEM } },
  { id: "ae-work-permit", country: "AE", short: "Work permit (MoHRE)", name: B("Work permit from the Ministry of Human Resources and Emiratisation", "人力资源与本土化部工作许可"), kind: "skilled",
    who: B("A worker hired by an establishment registered with the ministry; the type of permit depends on the job.", "受雇于在该部登记的企业的员工；许可类型视工作性质而定。"),
    employer: B("The ministry issues the permit to the establishment, so the employer applies.", "许可由该部签发给企业，因此须由雇主申请。"),
    agency: B("Ministry of Human Resources and Emiratisation (MoHRE)", "阿联酋人力资源与本土化部（MoHRE）"), url: AE_WP,
    proof: { quote: "MoHRE has 13 types of work permits. It issues the permits to establishments registered with them, depending on the nature of the job.", read: AE_WP } },
  { id: "cn-work-permit", country: "CN", short: "Foreigner's work permit and residence permit", name: B("Work permit and residence permit for foreigners", "外国人工作许可与居留许可"), kind: "skilled",
    who: B("A foreign citizen who will work in China.", "将在中国工作的外国公民。"),
    employer: B("Work may start only after the work permit and the residence permit for foreigners are both obtained.", "须取得工作许可和外国人居留许可后方可工作。"),
    agency: B("China's work permit authorities (as published by the Beijing Municipal Government)", "中国外国人工作许可主管部门（北京市人民政府公布）"), url: CN_BJ,
    proof: { quote: "Foreign citizens who enter China may work within Chinese territory only after obtaining the work permit, as well as the residence permit for foreigners.", read: CN_BJ }, notFor: ["HK", "MAC", "TW"] },

  { id: "nz-aewv", country: "NZ", short: "Accredited Employer Work Visa", name: B("Accredited Employer Work Visa (AEWV)", "认证雇主工作签证（AEWV）"), kind: "skilled",
    who: B("A worker with a job offer from an employer accredited for this visa.", "已获该签证认证雇主工作邀约的员工。"),
    employer: B("The employer must be accredited, and sends the worker the link to the online application.", "雇主须已获认证，并向员工发送在线申请链接。"),
    agency: B("Immigration New Zealand", "新西兰移民局"), url: NZ_AEWV,
    proof: { quote: "Apply for this visa if you have a job offer from an Accredited Employer Work Visa (AEWV) accredited employer. The employer must send you a link to the online application form.", read: NZ_AEWV } },

  /* ---------------------------------------------------------------- short visits: business trips and travel (2026-12-02) */
  { id: "us-b1-b2", country: "US", short: "B-1 / B-2 visitor", name: B("B-1 business visitor and B-2 visitor for pleasure", "B-1 商务访客与 B-2 旅游访客"), kind: "visit",
    who: B("A visitor coming for business (B-1) or pleasure (B-2).", "因商务（B-1）或旅游（B-2）来访的人员。"),
    employer: B("Admission is for not more than one year, with extensions of up to six months each.", "每次入境停留不超过一年，每次延期不超过六个月。"),
    agency: USCIS, url: CFR_H_PAGE,
    proof: { quote: "Any B-1 visitor for business or B-2 visitor for pleasure may be admitted for not more than one year and may be granted extensions of temporary stay in increments of not more than six months each", read: CFR_H } },
  { id: "gb-standard-visitor", country: "GB", short: "Standard Visitor", name: B("Standard Visitor", "标准访客签证"), kind: "visit",
    who: B("A visit for tourism, business, short study and other permitted activities.", "因旅游、商务、短期学习及其他获准活动来访。"),
    employer: B("The stay is usually up to 6 months.", "通常可停留最长 6 个月。"),
    agency: HOME_OFFICE, url: GB_VISIT,
    proof: { quote: "You can visit the UK as a Standard Visitor for tourism, business, study (courses up to 6 months) and other permitted activities.", read: GB_VISIT },
    more: [{ text: B("Usually up to 6 months.", "通常最长 6 个月。"), proof: { quote: "You can usually stay in the UK for up to 6 months.", read: GB_VISIT } }] },
  { id: "de-schengen-visit", country: "DE", short: "Schengen visa (Germany)", name: B("Short-stay Schengen visa for Germany", "德国短期申根签证"), kind: "visit",
    who: B("A visit to Germany and the Schengen states of up to 90 days.", "赴德国及申根国家不超过 90 天的访问。"),
    employer: B("The Federal Foreign Office's page says who needs the visa, by nationality.", "是否需要签证因国籍而异，以德国联邦外交部页面为准。"),
    agency: B("Federal Foreign Office, Germany", "德国联邦外交部"), url: DE_VISIT,
    proof: { quote: "On the Federal Foreign Office webpage you can find out whether you need a visa for visits to Germany and the Schengen states of up to 90 days.", read: DE_VISIT },
    notFor: [...SCHENGEN_FREE, ...EU_STATES, "CH"] },   // no Schengen visa for them (eu-schengen-visa-free and the free-movement routes)
  { id: "nl-schengen-visit", country: "NL", short: "Schengen visa (Netherlands)", name: B("Short-stay Schengen visa for the Netherlands", "荷兰短期申根签证"), kind: "visit",
    who: B("A visit to the Netherlands of up to 90 days.", "赴荷兰不超过 90 天的访问。"),
    employer: B("The application is made in the country where the traveller lives.", "须在申请人居住国提出申请。"),
    agency: B("Government of the Netherlands (Netherlands Worldwide)", "荷兰政府（Netherlands Worldwide）"), url: NL_VISIT,
    proof: { quote: "If you will be visiting the Netherlands for a maximum of 90 days, find out how to apply for a short-stay Schengen visa in your country of residence.", read: NL_VISIT },
    notFor: [...SCHENGEN_FREE, ...EU_STATES, "CH"] },   // no Schengen visa for them (eu-schengen-visa-free and the free-movement routes)
  { id: "no-visitor", country: "NO", short: "Visitor visa", name: B("Visitor visa", "访客签证"), kind: "visit",
    who: B("A visitor from outside the EU/EEA: most must apply for a visitor visa.", "来自欧盟/欧洲经济区以外的访客：多数须申请访客签证。"),
    employer: B("Some nationalities can visit without one.", "部分国籍可免签来访。"),
    agency: B("Norwegian Directorate of Immigration (UDI)", "挪威移民局（UDI）"), url: NO_VISIT,
    proof: { quote: "Some people can visit Norway without a visa, but most people from countries outside the EU/EEA must apply for a visitor visa.", read: NO_VISIT },
    notFor: [...SCHENGEN_FREE, ...EU_STATES, "CH"] },   // no Schengen visa for them (eu-schengen-visa-free and the free-movement routes)
  { id: "sg-entry-visa", country: "SG", short: "Entry visa", name: B("Singapore entry visa", "新加坡入境签证"), kind: "visit",
    who: B("A traveller whose travel document needs an entry visa for Singapore.", "所持旅行证件须办理新加坡入境签证的旅客。"),
    employer: B("It is permission to travel to Singapore and seek entry, not an immigration pass.", "该签证为赴新加坡并申请入境的事先许可，并非居留准证。"),
    agency: B("Immigration & Checkpoints Authority (ICA)", "新加坡移民与关卡局（ICA）"), url: SG_VISIT,
    proof: { quote: "A Singapore entry visa is a pre-entry permission. It is not an immigration pass.", read: SG_VISIT },
    more: [{ text: B("Whether one is needed depends on the travel document.", "是否需要签证取决于所持旅行证件。"), proof: { quote: "Check if you need an entry visa based on the travel document you hold", read: SG_VISIT } }] },
  { id: "hk-visit", country: "HK", short: "Visit visa / entry permit", name: B("Visit visa or entry permit", "访问签证或进入许可"), kind: "visit",
    who: B("A visitor to Hong Kong: whether a visa is needed depends on nationality and travel document.", "赴港访客：是否需要签证取决于国籍和所持旅行证件。"),
    employer: B("Working, studying or joining a business there needs a different visa.", "在港工作、就读或经营业务须另办签证。"),
    agency: B("Immigration Department, Hong Kong SAR", "香港特别行政区入境事务处"), url: HK_VISIT,
    proof: { quote: "you may not need a visa or entry permit for visit, depending on your nationality / type of travel document you hold", read: HK_VISIT } },
  { id: "jp-temporary-visitor", country: "JP", short: "Temporary Visitor", name: B("Temporary Visitor status", "“短期滞在”在留资格"), kind: "visit",
    who: B("A short stay for sightseeing, visiting relatives, lectures or meetings, business liaison and similar activities.", "为观光、探亲、参加讲座或会议、商务联络等活动的短期停留。"),
    employer: B("It covers the short stay only.", "仅适用于短期停留。"),
    agency: B("Immigration Services Agency of Japan, under the Immigration Control and Refugee Recognition Act", "日本出入国在留管理厅，依据《出入国管理及难民认定法》"), url: JP_VISITOR,
    proof: { quote: "本邦に短期間滞在して行う観光、保養、スポーツ、親族の訪問、見学、講習又は会合への参加、業務連絡その他これらに類似する活動", read: JP_VISITOR } },
  { id: "mx-visitor", country: "MX", short: "Visitor without permission to work", name: B("Visitor without permission to do paid work", "不得从事有偿活动的访客"), kind: "visit",
    who: B("A foreigner passing through or staying in Mexico for up to 180 days.", "在墨西哥过境或停留不超过 180 天的外国人。"),
    employer: B("It carries no permission to do paid work in the country.", "不得在该国从事有偿活动。"),
    agency: B("National Migration Institute (INM), under the Migration Law, article 52", "墨西哥国家移民局（INM），依据《移民法》第 52 条"), url: MX_LAW,
    proof: { quote: "Autoriza al extranjero para transitar o permanecer en territorio nacional por un tiempo ininterrumpido no mayor a ciento ochenta días", read: MX_LAW } },
  { id: "br-visit-visa", country: "BR", short: "Visit visa", name: B("Visit visa", "访问签证"), kind: "visit",
    who: B("A visitor coming to Brazil for a short stay, with no intention of settling.", "赴巴西短期停留、无意定居的访客。"),
    employer: B("It is for the short stay only.", "仅适用于短期停留。"),
    agency: B("Brazil's federal immigration authorities, under the Migration Law (Law 13.445 of 2017), article 13", "巴西联邦移民主管部门，依据《移民法》（2017 年第 13.445 号法律）第 13 条"), url: BR_LAW,
    proof: { quote: "O visto de visita poderá ser concedido ao visitante que venha ao Brasil para estada de curta duração, sem intenção de estabelecer residência", read: BR_LAW } },
  { id: "ar-transitory", country: "AR", short: "Transitory resident", name: B("Transitory resident (tourist and other short stays)", "过境居民（旅游及其他短期停留）"), kind: "visit",
    who: B("A foreigner entering Argentina as a transitory resident; tourist is one of its categories.", "以“过境居民”身份入境阿根廷的外国人，旅游为其类别之一。"),
    employer: B("The law lists the categories a transitory resident is admitted under.", "法律列明过境居民可获准入境的类别。"),
    agency: B("National Directorate of Migration, under Law 25.871, article 24", "阿根廷国家移民局，依据第 25.871 号法律第 24 条"), url: AR_LAW,
    proof: { quote: "podrán ser admitidos en algunas de las siguientes subcategorías", read: AR_LAW } },
  { id: "cl-transitory-stay", country: "CL", short: "Transitory stay", name: B("Transitory stay (Permanencia Transitoria)", "短期停留许可"), kind: "visit",
    who: B("A stay in Chile of up to 90 days.", "在智利停留不超过 90 天。"),
    employer: B("It can be extended once, for up to 90 days more.", "可延期一次，最长再延 90 天。"),
    agency: B("National Migration Service (SERMIG)", "智利国家移民局（SERMIG）"), url: CL_TRANS,
    proof: { quote: "Esta autoriza a permanecer por hasta 90 días en el país, plazo que se puede prorrogar hasta por 90 días más una única vez.", read: CL_TRANS } },
  { id: "za-visitor", country: "ZA", short: "Visitor's visa", name: B("Visitor's visa", "访客签证"), kind: "visit",
    who: B("An international traveller visiting South Africa for tourism or business, for 90 days or less.", "因旅游或商务访问南非、停留不超过 90 天的国际旅客。"),
    employer: B("It is for a temporary visit.", "仅适用于临时访问。"),
    agency: B("Department of Home Affairs", "南非内政部"), url: ZA_VISAS,
    proof: { quote: "who wish to visit the country on a temporary basis for tourism or business purposes for a period of 90 days or less", read: ZA_VISAS } },
  { id: "eu-schengen-visa", country: "EU", countries: SCHENGEN_STATES, short: "Schengen visa", name: B("Short-stay Schengen visa", "短期申根签证"), kind: "visit",
    who: B("A stay in the Schengen countries of no more than 90 days in any 180-day period.", "在申根国家停留，任何 180 天内不超过 90 天。"),
    employer: B("Ireland keeps its own visa policy, and Cyprus is not yet fully in.", "爱尔兰实行本国签证政策，塞浦路斯尚未完全加入。"),
    agency: B("The consulate of the country that is the main destination, under the EU Visa Code (Regulation (EC) No 810/2009)", "主要目的地国的领事机构，依据《欧盟签证法典》（第 810/2009 号条例）"), url: EU_VISA_CODE,
    proof: { quote: "This Regulation establishes the procedures and conditions for issuing visas for intended stays on the territory of the Member States not exceeding 90 days in any 180-day period.", read: EU_VISA_CODE },
    more: [
      { text: B("Thirty European countries are part of Schengen: 26 of the 27 EU states, and Iceland, Liechtenstein, Norway and Switzerland.", "申根区共 30 个欧洲国家：27 个欧盟成员国中的 26 个，以及冰岛、列支敦士登、挪威和瑞士。"), proof: { quote: "Today 30 European countries, including 26 of the 27 Member States and the four European Free Trade", read: EU_SCHENGEN } },
      { text: B("Ireland keeps its own visa and border policies.", "爱尔兰实行本国的签证和边境政策。"), proof: { quote: "It therefore maintains its own visa and border policies.", read: EU_SCHENGEN } },
      { text: B("Border controls with Cyprus have not yet been abolished.", "与塞浦路斯之间的边境管制尚未取消。"), proof: { quote: "has not yet abolished border controls with Cyprus", read: EU_SCHENGEN } },
      { text: B("The visa is required of the nationals of the countries on Annex I of the EU's visa list.", "欧盟签证清单附件一所列国家的国民须办理签证。"), proof: { quote: "Nationals of third countries listed in Annex I shall be required to be in possession of a visa when crossing the external borders of the Member States.", read: EU_VISA_LIST } },
    ],
    // Annex II nationals, EU and Swiss citizens need none (eu-schengen-visa-free, eu-citizens-free-movement, eu-swiss-free-movement)
    notFor: [...SCHENGEN_FREE, ...EU_STATES, "CH"],
    fee: { amount: 90, currency: "EUR", note: B("Children from 6 to under 12 pay EUR 45.", "6 岁至未满 12 岁儿童为 45 欧元。"), proof: { quote: "Applicants shall pay a visa fee of EUR 90.", read: EU_VISA_CODE } } },
  /* Who needs no Schengen visa (2026-12-21): Annex II of Regulation (EU) 2018/1806, consolidated 30.12.2025, read on
     EUR-Lex. Fourteen Annex II states (footnotes 7 and 11: the UAE, Dominica, Micronesia, Grenada, Kiribati, Saint
     Lucia, the Marshall Islands, Nauru, Peru, Palau, Timor-Leste, Tonga, Tuvalu, Saint Vincent) are exempt only from
     the day their visa-waiver agreement with the EU is in force; none of those agreements was read here, so they are
     left out of both lists until one is. EU citizens (Directive 2004/38 and Your Europe) and Swiss citizens (the
     free-movement agreement) have their own route. Norway, Iceland and Liechtenstein citizens are not answered yet. */
  { id: "eu-schengen-visa-free", country: "EU", countries: SCHENGEN_STATES, short: "No visa (90 days in any 180)", name: B("Visa-free short stay in the Schengen area", "免签短期停留申根区"), kind: "visit",
    who: B("Nationals of the countries on Annex II of the EU's visa list, for stays of no more than 90 days in any 180-day period.", "欧盟签证清单附件二所列国家的国民，任何 180 天内停留不超过 90 天。"),
    employer: B("No visa for stays of no more than 90 days in any 180-day period. Longer stays are not covered by this exemption.", "任何 180 天内停留不超过 90 天无需签证。更长停留不在此豁免范围内。"),
    agency: B("The EU's visa list, Regulation (EU) 2018/1806 (Annex II)", "欧盟签证清单，第 2018/1806 号条例（附件二）"), url: EU_VISA_LIST,
    only: { nationals: [...SCHENGEN_FREE], text: B("Passports of the countries and places on Annex II of Regulation (EU) 2018/1806. North Macedonia, Albania, Bosnia and Herzegovina, Georgia, Moldova, Montenegro, Serbia, Ukraine and Kosovo: biometric passports only. Taiwan: passports that include an identity card number. Hong Kong and Macao: the SAR passport.", "欧盟第 2018/1806 号条例附件二所列国家和地区的护照。北马其顿、阿尔巴尼亚、波黑、格鲁吉亚、摩尔多瓦、黑山、塞尔维亚、乌克兰和科索沃：仅限生物识别护照。台湾：载有身份证号码的护照。香港和澳门：特区护照。") },
    proof: { quote: "Nationals of third countries listed in Annex II shall be exempt from the requirement set out in Article 3(1) for stays of no more than 90 days in any 180-day period.", read: EU_VISA_LIST },
    more: [
      { text: B("Annex II is the list of countries whose nationals need no visa.", "附件二为国民免签的国家清单。"), proof: { quote: "LIST OF THIRD COUNTRIES WHOSE NATIONALS ARE EXEMPT FROM THE REQUIREMENT TO BE IN POSSESSION OF A VISA", read: EU_VISA_LIST } },
      { text: B("Canada, Chile, Colombia and Costa Rica are on it.", "加拿大、智利、哥伦比亚和哥斯达黎加在名单内。"), proof: { quote: "Canada Chile Colombia Costa Rica", read: EU_VISA_LIST } },
      { text: B("Israel and Japan are on it.", "以色列和日本在名单内。"), proof: { quote: "Israel Japan", read: EU_VISA_LIST } },
      { text: B("Saint Kitts and Nevis and South Korea are on it.", "圣基茨和尼维斯、韩国在名单内。"), proof: { quote: "Saint Kitts and Nevis South Korea", read: EU_VISA_LIST } },
      { text: B("Mauritius, Mexico, Malaysia and Nicaragua are on it.", "毛里求斯、墨西哥、马来西亚和尼加拉瓜在名单内。"), proof: { quote: "Mauritius Mexico Malaysia Nicaragua", read: EU_VISA_LIST } },
      { text: B("British citizens are on it.", "英国公民在名单内。"), proof: { quote: "United Kingdom (excluding British nationals as referred to in Part 3)", read: EU_VISA_LIST } },
      { text: B("The United States, Uruguay and the Holy See are on it.", "美国、乌拉圭和梵蒂冈在名单内。"), proof: { quote: "United States Uruguay Holy See", read: EU_VISA_LIST } },
      { text: B("For North Macedonia, Albania, Bosnia and Herzegovina and Montenegro, only biometric passports.", "北马其顿、阿尔巴尼亚、波黑和黑山仅限生物识别护照。"), proof: { quote: "The exemption from the visa requirement shall only apply to holders of biometric passports.", read: EU_VISA_LIST } },
      { text: B("Hong Kong: the SAR passport.", "香港：特区护照。"), proof: { quote: "The exemption from the visa requirement shall only apply to holders of a 'Hong Kong Special Administrative Region' passport.", read: EU_VISA_LIST } },
      { text: B("Taiwan: passports that include an identity card number.", "台湾：载有身份证号码的护照。"), proof: { quote: "The exemption from the visa requirement shall only apply to holders of passports issued by Taiwan which include an identity card number.", read: EU_VISA_LIST } },
      { text: B("Kosovo: in force since 1 January 2024 at the latest.", "科索沃：最迟自 2024 年 1 月 1 日起生效。"), proof: { quote: "starts operations or from 1 January 2024, whichever date comes first.", read: EU_VISA_LIST } },
    ] },
  { id: "eu-citizens-free-movement", country: "EU", countries: SCHENGEN_STATES, short: "No visa (EU citizens)", name: B("Free movement for EU citizens", "欧盟公民自由流动"), kind: "visit",
    who: B("Citizens of the 27 EU member states, with a valid passport or national identity card.", "27 个欧盟成员国的公民，持有效护照或国民身份证。"),
    employer: B("No entry visa or equivalent formality; a valid passport or national identity card is enough.", "无需入境签证或同等手续；持有效护照或国民身份证即可。"),
    agency: B("The European Union (Directive 2004/38/EC; Your Europe)", "欧盟（第 2004/38/EC 号指令；Your Europe）"), url: EU_TRAVEL_EU,
    only: { nationals: [...EU_STATES], text: B("Citizens of an EU member state.", "欧盟成员国公民。") },
    proof: { quote: "As an EU national, you have the right to travel freely in the 27 EU member countries as well as in Iceland, Liechtenstein, Norway and Switzerland", read: EU_TRAVEL_EU },
    more: [{ text: B("No entry visa may be imposed on EU citizens.", "不得要求欧盟公民办理入境签证。"), proof: { quote: "No entry visa or equivalent formality may be imposed on Union citizens.", read: EU_FREE_MOVE } }] },
  { id: "eu-swiss-free-movement", country: "EU", countries: SCHENGEN_STATES.filter(c => !["CH", "NO", "IS", "LI"].includes(c)), short: "No visa (Swiss citizens)", name: B("Free movement for Swiss citizens in the EU", "瑞士公民在欧盟的自由流动"), kind: "visit",
    who: B("Swiss citizens entering an EU member state, with a valid passport or identity card.", "进入欧盟成员国的瑞士公民，持有效护照或身份证。"),
    employer: B("No entry visa or equivalent requirement; a valid identity card or passport is enough.", "无需入境签证或同等要求；持有效身份证或护照即可。"),
    agency: B("The EU-Switzerland Agreement on the Free Movement of Persons (Annex I, Article 1)", "欧盟与瑞士《人员自由流动协议》（附件一第 1 条）"), url: EU_CH_AFMP,
    only: { nationals: ["CH"], text: B("Swiss citizens.", "瑞士公民。") },
    proof: { quote: "to enter their territory simply upon production of a valid identity card or passport. No entry visa or equivalent requirement may be demanded save in respect of members of the family", read: EU_CH_AFMP } },
  { id: "ca-visitor", country: "CA", short: "Temporary resident visa", name: B("Temporary resident visa (visitor visa)", "临时居民签证（访客签证）"), kind: "visit",
    who: B("A foreign national visiting Canada temporarily.", "临时访问加拿大的外国人。"),
    employer: B("An officer issues it after an examination, when the regulation's conditions are met.", "经审查符合条例规定的条件后，由官员签发。"),
    agency: B("Immigration, Refugees and Citizenship Canada (IRCC)", "加拿大移民、难民及公民部（IRCC）"), url: CA_179,
    proof: { quote: "An officer shall issue a temporary resident visa to a foreign national if, following an examination, it is established that the foreign national", read: CA_179 } },
  { id: "in-evisa", country: "IN", short: "e-Visa", name: B("e-Visa (e-Tourist and e-Business)", "电子签证（旅游与商务）"), kind: "visit",
    who: B("A traveller whose sole objective is recreation, sightseeing, a casual visit or a similar short stay; business trips use the e-Business category.", "以休闲、观光、探访等短期停留为唯一目的的旅客；商务出行适用电子商务签证类别。"),
    employer: B("It has 9 categories, e-Tourist and e-Business among them.", "共分 9 个类别，包括电子旅游签证和电子商务签证。"),
    agency: B("Government of India, e-Visa", "印度政府电子签证"), url: IN_EVISA,
    proof: { quote: "e-Visa has 9 sub-categories viz. e-Tourist Visa", read: IN_EVISA },
    more: [{ text: B("The tourist category is for recreation, sightseeing and casual visits.", "旅游类别适用于休闲、观光和探访。"), proof: { quote: "International travellers whose sole objective for visiting India is recreation, sight seeing", read: IN_EVISA } }] },
  { id: "au-visitor-600", country: "AU", short: "Visitor visa (subclass 600)", name: B("Visitor visa (subclass 600)", "访客签证（600 类别）"), kind: "visit",
    who: B("Tourists, business visitors and people visiting family.", "游客、商务访客及探亲人员。"),
    employer: B("It is granted for 3, 6 or 12 months.", "有效期为 3、6 或 12 个月。"),
    agency: B("Department of Home Affairs, Australia", "澳大利亚内政部"), url: AU_600,
    proof: { quote: "For tourists, business visitors or to visit family for 3, 6 or 12 months", read: AU_600 } },
  { id: "nz-visitor", country: "NZ", short: "Visitor Visa", name: B("Visitor Visa", "访客签证"), kind: "visit",
    who: B("A traveller on a passport from a country whose citizens must apply for a Visitor Visa.", "所持护照的签发国公民须申请访客签证的旅客。"),
    employer: B("The stay is up to 6 or 9 months. Working is not allowed.", "可停留最长 6 个月或 9 个月，不得工作。"),
    agency: B("Immigration New Zealand", "新西兰移民局"), url: NZ_VISITOR,
    proof: { quote: "People travelling on a passport from some countries must apply for a Visitor Visa to visit New Zealand. You can stay for up to either 6 months or 9 months. You cannot work, but you can study for up to 3 months.", read: NZ_VISITOR } },
  /* ---- Hong Kong, Macau and the mainland (2026-12-03): the routes between them, and Macau's own. Each sentence read
     with curl on the government's page and matched by scripts/eval/proof-read.py. ---- */
  { id: "hk-asmtp", country: "HK", short: "ASMTP", name: B("Admission Scheme for Mainland Talents and Professionals (ASMTP)", "输入内地人才计划（ASMTP）"), kind: "talent",
    who: B("A Chinese resident of the Mainland with special skills, knowledge or experience of value to Hong Kong and not readily available there.", "具备香港所需而又缺乏的特别技能、知识或经验的中国内地居民。"),
    employer: B("The scheme has no quota and is open to every sector.", "该计划不设配额，亦不限行业。"),
    agency: B("Immigration Department, Hong Kong SAR", "香港特别行政区入境事务处"), url: HK_ASMTP,
    proof: { quote: "may apply to come to work under the ASMTP", read: HK_ASMTP },
    more: [{ text: B("No quota, and not limited to a sector.", "不设配额，不限行业。"), proof: { quote: "The ASMTP is quota-free and non-sector specific.", read: HK_ASMTP } }],
    only: { nationals: ["CN"], text: B("Only for Chinese residents of the Mainland.", "仅适用于中国内地居民。") } },
  { id: "cn-hk-mo-tw", country: "CN", short: "No employment permit for Hong Kong, Macau and Taiwan residents", name: B("Hong Kong, Macau and Taiwan residents: no employment permit", "港澳台居民：无需就业证"), kind: "treaty",
    who: B("A Hong Kong, Macau or Taiwan resident who will work in the Mainland.", "将在内地（大陆）工作的香港、澳门、台湾居民。"),
    employer: B("The employment permit for Hong Kong, Macau and Taiwan residents was abolished in 2018: the employer hires them on a labour contract, with their residence permit or home-visit permit as identity.", "《台港澳人员就业证》已于 2018 年取消：用人单位凭劳动合同聘用，以港澳台居民居住证或来往内地（大陆）通行证作为身份证件。"),
    agency: B("Ministry of Human Resources and Social Security, China", "中华人民共和国人力资源和社会保障部"), url: CN_HMT,
    proof: { quote: "港澳台人员在内地（大陆）就业不再需要办理《台港澳人员就业证》", read: CN_HMT },
    only: { nationals: ["HK", "MAC", "TW"], text: B("Only for residents of Hong Kong, Macau and Taiwan.", "仅适用于香港、澳门、台湾居民。") } },
  { id: "mac-specialized", country: "MAC", short: "Specialized non-resident worker", name: B("Employment permit for specialized non-resident workers", "专业外地雇员聘用许可"), kind: "skilled",
    who: B("A person with tertiary education, or highly skilled, or with professional experience, for work that needs a high degree of expertise.", "具高等教育学历、或具高度技能、或具专业工作经验，从事要求高度专业知识工作的人士。"),
    employer: B("The employer applies to the Labour Affairs Bureau for the employment permit, and may do so only when it could not hire suitable or enough local employees.", "由雇主向劳工事务局申请聘用许可；须为未能聘得合适或足够本地雇员的雇主。"),
    agency: B("Labour Affairs Bureau (DSAL), Macao SAR", "澳门特别行政区劳工事务局"), url: MAC_SPEC,
    proof: { quote: "Employment permit application for importation, renewal or transfer of specialized non-resident workers", read: MAC_SPEC },
    more: [{ text: B("Open to employers that could not hire suitable or enough local employees.", "适用于未能聘得合适或足够本地雇员的雇主。"), proof: { quote: "Employers unsuccessful in hiring suitable or sufficient local employees.", read: MAC_SPEC } }] },
  { id: "mac-non-specialized", country: "MAC", short: "Non-specialized non-resident worker", name: B("Employment permit for non-specialized non-resident workers", "非专业外地雇员聘用许可"), kind: "skilled",
    who: B("A worker who doesn't meet the requirements for a specialized non-resident worker and isn't a domestic worker (a cook, a server, a shop assistant).", "不符合专业外地雇员要求、亦非家务工作雇员的工人（如厨师、服务员、店员）。"),
    employer: B("The employer applies to the Labour Affairs Bureau for the employment permit, and may do so only when it could not hire suitable or enough local employees.", "由雇主向劳工事务局申请聘用许可；须为未能聘得合适或足够本地雇员的雇主。"),
    agency: B("Labour Affairs Bureau (DSAL), Macao SAR", "澳门特别行政区劳工事务局"), url: MAC_NONSPEC,
    proof: { quote: "Employment permit application for importation or renewal of non-specialized non-resident workers", read: MAC_NONSPEC },
    more: [{ text: B("Open to employers that could not hire suitable or enough local employees.", "适用于未能聘得合适或足够本地雇员的雇主。"), proof: { quote: "Employers unsuccessful in hiring suitable or sufficient local employees.", read: MAC_NONSPEC } }] },
  { id: "mac-visit", country: "MAC", short: "Visa or entry permit", name: B("Visa or entry permit (visa on arrival)", "签证或入境许可（落地签证）"), kind: "visit",
    who: B("A visitor to Macao: whether a visa or entry permit is needed depends on nationality and travel document.", "赴澳门访客：是否需要签证或入境许可取决于国籍和所持旅行证件。"),
    employer: B("A visitor who isn't exempt applies for an entry permit at a border checkpoint on arrival, or for authorization in advance. Working there needs an employment permit.", "未获豁免的访客可在抵达时于边境站申请入境许可，或预先申请许可。在澳门工作须另办聘用许可。"),
    agency: B("Public Security Police Force, Macao SAR", "澳门特别行政区治安警察局"), url: MAC_ENTRY,
    proof: { quote: "Visitors who are not exempted from a visa and entry permit are required to:", read: MAC_ENTRY } },
  { id: "cn-visit", country: "CN", short: "M visa (business) and L visa (tourism)", name: B("M visa for business and trade; L visa for tourism", "M 字签证（商贸）与 L 字签证（旅游）"), kind: "visit",
    who: B("A person entering China for commercial and trade activities (M), or for tourism (L).", "入境进行商业贸易活动的人员（M 字），或入境旅游的人员（L 字）。"),
    employer: B("Neither visa allows working in China: that needs a work permit and a residence permit.", "两种签证均不允许在中国工作；工作须取得工作许可和居留许可。"),
    agency: B("State Council of China (Regulations on the Administration of the Entry and Exit of Foreigners)", "中华人民共和国国务院（《外国人入境出境管理条例》）"), url: CN_REGS,
    proof: { quote: "M字签证，发给入境进行商业贸易活动的人员。", read: CN_REGS },
    more: [{ text: B("The L visa is issued to people entering for tourism.", "L 字签证发给入境旅游的人员。"), proof: { quote: "L字签证，发给入境旅游的人员", read: CN_REGS } }], notFor: ["HK", "MAC", "TW"] },
  { id: "tw-employment-permit", country: "TW", short: "Employment permit (Employment Service Act)", name: B("Employment permit for a foreign worker", "聘雇外国人工作许可"), kind: "skilled",
    who: B("A foreign worker an employer in Taiwan will hire.", "台湾雇主拟聘雇的外国人。"),
    employer: B("The employer applies for the employment permit before the person starts work; hiring without one is not allowed unless the Act exempts the case.", "雇主须在该人士开始工作前申请许可；除法律另有规定外，未经许可不得聘雇。"),
    agency: B("Ministry of Labor, Taiwan (Employment Service Act, Article 43)", "台湾劳动部（《就业服务法》第 43 条）"), url: TW_ESA,
    proof: { quote: "is contingent upon obtaining an employment permit through the required application process", read: TW_ESA } },
];

export const ADVISER_RULES: AdviserRule[] = [
  { country: "GB", text: B("In the UK, an immigration adviser must be registered with the Immigration Advice Authority or belong to an approved professional body.", "在英国，移民顾问须在移民咨询管理局（IAA）注册，或隶属于获认可的专业机构。"),
    url: "https://www.gov.uk/find-an-immigration-adviser", proof: { quote: "All immigration advisers must be registered with IAA or be a member of an approved professional body", read: "https://www.gov.uk/find-an-immigration-adviser" } },
  { country: "CA", text: B("In Canada, the law bars advising or representing someone for pay on an immigration application, except for the people the Act names (section 91).", "在加拿大，法律禁止就移民申请有偿提供咨询或代理，法案列明的人员除外（第 91 条）。"),
    url: "https://laws-lois.justice.gc.ca/eng/acts/I-2.5/section-91.html", proof: { quote: "no person shall knowingly, directly or indirectly, represent or advise a person for consideration", read: "https://laws-lois.justice.gc.ca/eng/acts/I-2.5/section-91.html" } },
  { country: "AU", text: B("In Australia, the Migration Act restricts who may give immigration assistance (section 280).", "在澳大利亚，《移民法》限制可提供移民协助的人员（第 280 条）。"),
    url: AU_ACT, proof: { quote: "Restrictions on giving of immigration assistance", read: AU_ACT } },
  { country: "NZ", text: B("In New Zealand, anyone who gives immigration advice must by law be licensed by the Immigration Advisers Authority, unless exempt.", "在新西兰，依法提供移民咨询者须持有移民顾问管理局颁发的执照，获豁免者除外。"),
    url: NZ_IAA, proof: { quote: "By law, any person that gives you immigration advice about New Zealand must be licensed by the Immigration Advisers Authority, unless they are exempt.", read: NZ_IAA } },
];
