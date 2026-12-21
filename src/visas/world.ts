/* The world's visas, beyond the first library (2026-12-03, the founder: "all sorts of visas worldwide for all countries
   Chinese companies and Chinese tourists travel to most"). Same rule as src/visas/routes.ts: every route is here only
   with the sentence that states it, read on the government's own page (a ministry, an immigration department, an
   embassy, or the law itself), and `npm run proof:read` re-reads each one. A route stops answering when its sentence
   hasn't been seen within the proof window.

   Two kinds of visit route sit here: the country's own visa for anyone (an e-visa, a visa on arrival), and the
   visa-free entry Chinese ordinary-passport holders get under a mutual agreement or a unilateral policy (`only` CN, so
   a Hong Kong or Macau passport, which has its own terms, is not answered with it). Countries are added in the order
   Chinese travellers and companies go: Southeast and Central Asia, the Gulf, then Europe outside Schengen, Africa and
   the Americas. Russia's visa-free entry for Chinese citizens (Executive Order 872, extended to 31 December 2027) is
   stated on kremlin.ru, but its pages answer only over plain http from here, and a route needs an https source the
   nightly re-read can reach; it waits for one. Russia's unified e-visa, on the foreign ministry's own https portal, is
   here (2026-12-04). A country that isn't here is "not verified yet", and Odelia reads its government's page live. */
import { B, type Bi } from "../bi";
import type { VisaRoute, VisaProof } from "./routes";

const CN_ONLY = { nationals: ["CN"], text: B("Chinese citizens on ordinary passports. Hong Kong and Macau passports have their own terms.", "持普通护照的中国公民。香港、澳门特区护照另有规定。") };
type V = Omit<VisaRoute, "kind" | "proof" | "name" | "who" | "employer" | "agency"> & { name: [string, string]; who: [string, string]; employer: [string, string]; agency: [string, string]; proof: VisaProof; cn?: boolean };
/** A short-visit route. `cn`: only for Chinese ordinary passports. */
const visit = (v: V): VisaRoute => {
  const { cn, name, who, employer, agency, ...rest } = v;
  // each route gets its own copy of CN_ONLY: a value shared between two rows keeps the module from being packed as
  // gzipped JSON on the server (scripts/build-agent.mjs), and agent.js has a 4 MB budget
  return { ...rest, kind: "visit", name: B(...name), who: B(...who), employer: B(...employer), agency: B(...agency), ...(cn ? { only: structuredClone(CN_ONLY) } : {}) };
};
const more = (en: string, zh: string, quote: string, read: string) => ({ text: B(en, zh) as Bi, proof: { quote, read } });

/* ------------------------------------------------------------------ sources */
const ZW_HOME = "https://www.zimimmigration.gov.zw/", ZW_B = "https://www.zimimmigration.gov.zw/?p=7186";
const GH_VISAS = "https://www.gis.gov.gh/visas/";
const BD_MRV = "https://visa.gov.bd/";
const PE_TOURIST = "https://www.gob.pe/36240-solicitar-visa-de-turista-para-ingresar-al-peru?child=112920";
const TW_FREE = "https://www.boca.gov.tw/cp-220-4486-7785a-2.html";
/* Taiwan's visa-exemption program, from the Bureau of Consular Affairs' list (read 2026-12-04): 90 days for these, plus
   Honduras; 30 days for Belize, Malaysia, Saint Kitts and Nevis, Saint Lucia, Saint Vincent and the Grenadines,
   Singapore and the Dominican Republic; 14 days for Oman, Thailand, Brunei and the Philippines. */
const TW_90 = ["AL", "AD", "AU", "AT", "BE", "BG", "CA", "CL", "HR", "CY", "CZ", "DK", "EE", "SZ", "FI", "FR", "DE", "GR", "GT", "VA", "HU", "IS", "IE", "IL", "IT", "JP", "XK", "KR", "LV", "LI", "LT", "LU", "MT", "MH", "MC", "NL", "NZ", "MK", "NO", "PW", "PY", "PL", "PT", "RO", "SM", "SK", "SI", "ES", "SE", "CH", "TV", "GB", "US", "HN"];
const TW_30 = ["BZ", "MY", "KN", "LC", "VC", "SG", "DO"], TW_14 = ["OM", "TH", "BN", "PH"];
const LB_LIST_URL = "https://www.general-security.gov.lb/en/posts/38";
/* Lebanon's free one-month tourist visa at the border, for the countries in Section one of General Security's list
   (read 2026-12-04; Macau is on it, so both codes the app uses for it are here). */
const LB_FREE = ["AD", "AG", "AR", "AM", "AU", "AT", "AZ", "BS", "BB", "BY", "BE", "BZ", "BT", "BR", "BG", "CA", "CL", "CN", "CR", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "GE", "DE", "GB", "GR", "NL", "HK", "HU", "IS", "IQ", "IE", "IT", "JP", "KG", "LV", "LI", "LT", "LU", "MO", "MAC", "MK", "MY", "MT", "MX", "MD", "MC", "ME", "NZ", "NO", "PA", "PY", "PE", "PL", "PT", "RO", "RU", "WS", "SM", "RS", "SG", "SK", "SI", "KR", "ES", "KN", "SE", "CH", "TJ", "TM", "UA", "UY", "US", "UZ", "VE"];
const MM_VOA = "https://www.mofa.gov.mm/consular-information/on-arrival-visa-information/";
const BS_FREE_URL = "https://www.immigration.gov.bs/entry-requirements/before-your-arrival/";
/* The Bahamas' visa-exempt lists (Department of Immigration, read 2026-12-04): up to eight months for the first, up to
   three months for the second (China on it), and Hong Kong's ordinary passports for three months. */
const BS_8 = ["AG", "BE", "CA", "DK", "GR", "IS", "IT", "LI", "LU", "NO", "SM", "CH", "TR", "GB", "US"];
const BS_3 = ["AR", "AM", "AU", "AT", "AZ", "BH", "BD", "BB", "BZ", "BJ", "BO", "BW", "BR", "BN", "BG", "CV", "CL", "CN", "CO", "CR", "HR", "CY", "CZ", "DM", "EC", "SV", "EE", "SZ", "FJ", "FI", "FR", "GM", "GE", "DE", "GH", "GD", "GT", "GY", "VA", "HN", "HU", "IE", "IL", "JM", "JP", "KE", "KI", "KR", "XK", "KW", "LV", "LS", "LT", "MW", "MY", "MV", "ML", "MT", "MH", "MU", "MX", "FM", "MD", "MC", "NA", "NR", "NL", "NZ", "NI", "MK", "OM", "PA", "PG", "PY", "PE", "PL", "PT", "QA", "RO", "RU", "RW", "KN", "LC", "VC", "WS", "ST", "SC", "SL", "SG", "SK", "SI", "SB", "ZA", "ES", "LK", "SR", "SE", "TZ", "TO", "TT", "TV", "UG", "AE", "UY", "VU", "VE", "ZM", "ZW", "HK"];
const VU_TOURIST = "https://www.immigration.gov.vu/tourist-visa/", VU_VISITOR = "https://www.immigration.gov.vu/visitor-visa/";
const ET_BIZ = "https://ics.gov.et/services/business-visa-application/";
const UY_MI = "https://www.gub.uy/ministerio-interior/comunicacion/publicaciones/regimen-visas-admision";
const UY_GZ = "https://www.gub.uy/ministerio-relaciones-exteriores/consulado-general-guangzhou/tramites-servicios/visas";
const CO_V_TUR = "https://cancilleria.gov.co/node/26938", CO_APPLY = "https://cancilleria.gov.co/node/18628";
const PA_TOURIST = "https://www.migracion.gob.pa/turistas/";
const DO_VISAS = "https://servicios360.mirex.gob.do/visas/";
const TL_TOURIST = "https://migracao.gov.tl/wp/tourist-visa/";
const SS_EVISA = "https://evisa.gov.ss/";
const BZ_WHO = "https://immigration.gov.bz/visa/visa-who-qualify/", BZ_FEES = "https://immigration.gov.bz/visa/visa-fees/";
const CV_EASE = "https://www.ease.gov.cv/";
const SB_VISIT = "https://immigration.gov.sb/visiting/";
const BI_VISA = "https://migration.gov.bi/Services";
const JM_VISAS = "https://mfaft.gov.jm/visas", JM_POLICY = "https://mfaft.gov.jm/pdf/National-Visa-Policy.pdf";
const WS_BORDER = "https://mpmc.gov.ws/divisions/immigration/attheborder/", WS_PERMITS = "https://mpmc.gov.ws/divisions/immigration/permits-2/";
const TT_EVISA = "https://ttconnect.gov.tt/visa-student-permit";
const AG_EXEMPT = "https://immigration.gov.ag/visa-services/countries-exempt-from-visa/", AG_SERVICES = "https://immigration.gov.ag/visa-services/";
const SZ_EVISA = "https://evisa.gov.sz/";
const LS_VISA = "https://www.homeaffairs.gov.ls/do-i-need-a-visa/";
const SR_FEE = "https://gov.sr/wp-content/uploads/2024/12/2024.03.27-Announcement-Entry-Fee-Adjustment.pdf", SR_APP = "https://gov.sr/wp-content/uploads/2025/04/Bekendmaking-2025.04.30.pdf";
const LR_VOA = "https://visaonarrival.lis.gov.lr/";
const BJ_EVISA = "https://evisa.bj/";
const BJ_FEES = "https://evisa.bj/articles/les-couts-des-visas-dentree-au-benin/8c948600-ca08-443e-bac9-33aae6583b54";
const BJ_FAQ = "https://evisa.bj/foire-aux-questions";
const DM_VISA = "https://dominica.gov.dm/services/passports-and-travel-documents-non-nationals/do-i-need-a-visa-to-enter-into-dominica";
const DM_6 = ["AT", "BG", "CY", "CZ", "EE", "FI", "HU", "LV", "LT", "PL", "RO", "SK", "SI", "US"];
const DM_3 = ["AR", "BE", "CR", "DK", "FR", "DE", "GR", "IE", "IL", "IT", "JP", "LU", "MT", "MX", "NL", "NO", "CN", "PT", "KR", "ES", "SR", "SE", "GB", "VE"];
const GY_VISITOR = "https://eservices.iss.gov.gy/visitor-visa";
const GY_ISS = "https://eservices.iss.gov.gy/";
const TD_EVISA = "https://www.evisa.td/";
const TD_RATES = "https://www.evisa.td/articles/8/nouvelles-tarifications-des-visas-en-republique-du-tchad";
const TD_LEGAL = "https://www.evisa.td/legal-notice";
const TD_FREE = ["BB", "BJ", "BM", "BF", "CM", "CG", "CI", "DM", "GA", "GQ", "CK", "ML", "MR", "FM", "NE", "NG", "CF", "RW", "VC", "SN", "SR", "TG"];
const MD_VISA = "https://mfa.gov.md/ro/content/regimul-de-vize";
const MD_EVISA = "https://www.evisa.gov.md/";
/** "Lista străinilor care au obligația deținerii unei vize": the nationalities Moldova's own list says need a visa (read 2026-12-04). */
const MD_VISA_LIST = ["AF", "DZ", "AO", "BH", "BD", "BZ", "BJ", "BT", "BO", "BW", "BF", "MM", "BI", "KH", "CM", "CV", "CF", "TD", "CN", "CG", "CU", "CI", "CD", "DJ", "DO", "EC", "EG", "GQ", "ER", "ET", "FJ", "GA", "GM", "GH", "GN", "GW", "GY", "HT", "IN", "ID", "IR", "IQ", "JM", "JO", "KE", "KW", "LA", "LB", "LS", "LR", "LY", "MG", "MW", "MV", "ML", "MR", "MN", "MA", "MZ", "NA", "NR", "NP", "NE", "NG", "KP", "OM", "PK", "PG", "PH", "RW", "ST", "SA", "SN", "SL", "SO", "ZA", "LK", "SD", "SS", "SR", "SZ", "SY", "TZ", "TH", "KM", "TG", "TN", "TM", "UG", "VN", "YE", "ZM", "ZW", "PS"];
const BF_SHORT = "https://www.visaburkina.bf/les-visas-dentree-au-burkina-faso-le-visa-court-sejour/";
const BF_CONTACT = "https://www.visaburkina.bf/contacts/";
const BT_VISA = "https://www.bhutan.travel/visa";
const BT_PRIVACY = "https://www.bhutan.travel/privacy";
const TM_CONSULAR = "https://mfa.gov.tm/en/articles/57";
const SO_ETAS = "https://www.immigration.gov.so/news/somalia-launches-e-visa-etas-system";
const SO_SERVICES = "https://www.immigration.gov.so/services";
const NR_VISA = "https://www.nauru.gov.nr/about-naoero/visiting-naoero/visa-requirements.aspx";
const TO_MFA = "https://www.gov.to/ministry-of-foreign-affairs/";
const CG_VISA = "https://www.diplomatie.gouv.cg/etrangers-voyageant-en-republique-du-congo";
const GD_LIST = "https://gndembassyprc.mofa.gov.gd/wp-content/uploads/2023/08/Visa-Requirements-for-Grenada-final-UPDATED-February-2021-Approved1.pdf";
const GD_CONSULAR = "https://gndembassyprc.mofa.gov.gd/consular-services/";
const GD_WHO = "https://gndembassyprc.mofa.gov.gd/who-needs-a-visa/";
const RU_EVISA = "https://evisa.kdmid.ru/Home/Instruction";
const AO_EVISA = "https://www.smevisa.gov.ao/";
const MZ_EVISA = "https://evisa.gov.mz/";
const MW_EVISA = "https://www.evisa.gov.mw/";
const IQ_EVISA = "https://evisa.iq/";
/* Russia's unified e-visa is open only to the nationalities its portal lists: the list the Government approves, read from
   the application form's own nationality list on evisa.kdmid.ru on 2026-12-04 (65 countries). */
const RU_LIST = ["AT", "BH", "BB", "BE", "BT", "BG", "KH", "CN", "HR", "CY", "CZ", "DK", "EE", "SZ", "FI", "FR", "DE", "GR", "HU", "IS", "IN", "ID", "IR", "IE", "IT", "JP", "JO", "KE", "KP", "KW", "LV", "LI", "LT", "LU", "MY", "MT", "MX", "MC", "MM", "NL", "MK", "NO", "OM", "PG", "PH", "PL", "PT", "RO", "LC", "SM", "SA", "SG", "SK", "SI", "ES", "SE", "CH", "TW", "TO", "TT", "TR", "TM", "VA", "VN", "ZW"];
const TH_CN = "https://hochiminh.thaiembassy.org/th/content/agreement-between-the-government-of-the-kingdom-of";
const UZ_CN = "https://lex.uz/en/docs/7526294";
const LK_ETA = "https://www.eta.gov.lk/slvisa/";
const RS_CN = "https://mfa.gov.rs/en/citizens/travel-serbia/visa-regime/kina", RS_AGR = "https://www.srbija.gov.rs/vest/en/120331/agreement-on-abolition-of-visas-between-serbia-china-in-force.php";
const ID_EVOA = "https://evisa.imigrasi.go.id/front/info/evoa";
const MY_CN = "https://www.imi.gov.my/wp-content/uploads/2022/01/21OKT_FAQs-MYS-CHINA_LULUS.pdf";
const VN_EVISA = "https://evisa.xuatnhapcanh.gov.vn/en_US/web/guest/trang-chu-ttdt";
const GE_CN = "https://mfa.gov.ge/en/news/425297-28-misidan-saqartvelosa-da-chinetis-sakhalkho-respublikas-shoris-uvizo-mimosvlis-shesakheb-shetankhm";
const BY_FREE = "https://mfa.gov.by/en/visa/freemove/general/", BY_CN = "https://mfa.gov.by/en/press/news_mfa/e662c863fe6990d4.html";
const QA_CN = "https://mofa.gov.qa/en/qatar/latest-articles/latest-news/details/2018/12/26/visa-exemption-agreement-between-qatar-and-china-enters-into-force";
const TR_VISA = "https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa";
const KH_EVISA = "https://recberlin.mfaic.gov.kh/en-us/cambodias-e-visa";
const EG_EVISA = "https://www.visa2egypt.gov.eg/eVisa/FAQ";
const TH_B = "https://mfa.go.th/en/publicservice/non-immigrant-visa-b-for-business-and-work", TH_OSOS = "https://osos.boi.go.th/en/how-to/218/Getting-Visa--Work-Permit/";
const KZ_INVEST = "https://invest.gov.kz/invest-guide/doing-business/labor-laws-and-labor-force/", KZ_FAQ = "https://invest.gov.kz//about-us/faq/", KZ_MIG = "https://www.gov.kz/article/213147?lang=en";
const VN_QA = "https://chinhsachonline.chinhphu.vn/lao-dong-nuoc-ngoai-thu-viec-van-phai-co-giay-phep-lao-dong-90849.htm", VN_UBND = "https://chinhsachonline.chinhphu.vn/bo-chi-dao-go-vuong-gia-han-giay-phep-lao-dong-81124.htm";
const VN_DECREE = "https://congbaocdn.chinhphu.vn/CongBaoCP/VanBan/2025/8/45798/58141-1-20251073-1074219-2025-nd-cp.pdf";
const TR_LAW = "https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6735.pdf";
const KE_ETA = "https://etakenya.go.ke/how-to-apply";
const MA_FREE = "https://www.consulat.ma/en/list-countries-whose-citizens-are-exempted-entry-visa-morocco";
const RS_WORK = "https://welcometoserbia.gov.rs/residence-and-work-permit", RS_SINGLE = "https://welcometoserbia.gov.rs/information-about-the-single-permit";
const NP_CN = "https://cn.nepalembassy.gov.np/pages/visa/", NP_150 = "https://th.nepalembassy.gov.np/pages/visa-related-5/";
const PH_9A = "https://evisa.gov.ph/page/policy";
const TZ_VISA = "https://www.immigration.go.tz/documents/Visa-guideline.pdf";
const OM_FREE = "https://www.rop.gov.om/english/VisaExempt.aspx", OM_WORK = "https://www.rop.gov.om/english/Visas.aspx";
const AM_FREE = "https://www.mfa.am/en/whoneedvisa";
const SA_QIWA = "https://www.hrsd.gov.sa/en/ministry-services/services/%D8%B7%D9%84%D8%A8-%D8%A5%D8%B5%D8%AF%D8%A7%D8%B1-%D8%A7%D9%84%D8%AA%D8%A3%D8%B4%D9%8A%D8%B1%D8%A7%D8%AA";
const PK_CAT = "https://dgip.gov.pk/visa/categories.php", PK_BVL = "https://visa.nadra.gov.pk/business-visa-list-bvl/";
const LA_FAQ = "https://cn.laoevisa.gov.la/faq";
const MN_EVISA = "https://immigration.gov.mn/en/articles/264/";
const ZM_FREE = "https://www.zambiaimmigration.gov.zm/nationals-who-dont-require-visa/";
const UZ_VISA = "https://gov.uz/en/mfa/pages/o-zbekiston-respublikasi-vizasi", UZ_AGENCY = "https://gov.uz/en/migration/pages/about";
const FJ_FREE = "https://www.foreignaffairs.gov.fj/fiji-high-commission-new-zealand/visa-permits-waivers/", FJ_VISIT = "https://www.immigration.gov.fj/visit-transit-in-fiji";
const JO_VOA = "https://mfa.gov.jo/embassy/en/pdf/visa-for-non-restricted1-english.pdf";
const AZ_CN = "https://migration.gov.az/en/news_detail/16613";
const MU_LIST = "https://passport.govmu.org/passport/wp-content/uploads/2021/03/Visa-Requirement-Country-22062022.pdf";
const BN_CN = "https://www.mfa.gov.bn/china-beijing/SitePages/consularservices.aspx";
const KH_LABOUR = "https://cdc.gov.kh/laws-and-regulations/employment-and-labor/";
const SC_VISIT = "https://www.ics.gov.sc/visa-and-travel/visiting-seychelles";
const NG_TOURIST = "https://immigration.gov.ng/info-center/tourism-visa-f5a/", NG_VISAS = "https://immigration.gov.ng/nigerian-visa/";
const RW_VOA = "https://www.rwandainturkey.gov.rw/services/service-details/visa-upon-arrival-1";
const UG_TOURIST = "https://www.immigration.go.ug/services/tourist-visa";
const BB_LIST = "https://www.foreign.gov.bb/wp-content/uploads/2025/11/Updated-visa-list-May-09-2025-002.pdf";
const MV_TOURIST = "https://immigration.gov.mv/visa/tourist-visa/";

/* 2026-12-20 (the founder: "make it work for as many countries as possible"): each sentence read on the government's
   own page; Cyprus's refuses this reader and was read word for word with WebFetch (scripts/eval/proof-read.py WEBFETCH_SEEN) */
const CY_TYPES = "https://mfa.gov.cy/types-of-visa";
const IE_VISAS = "https://api.ireland.ie/en/dfa/visas-for-ireland/";
const CR_ENTRY = "https://www.visitcostarica.com/en/costa-rica/planning-your-trip/entry-requirements";
const KR_KETA = "https://mofa.go.kr/il-en/wpge/m_11422/contents.do";

export const WORLD_VISAS: VisaRoute[] = [
  /* ---------------------------------------------------------------- Southeast Asia */
  visit({ id: "th-cn-visa-free", country: "TH", cn: true, short: "Visa-free (China–Thailand agreement)", name: ["Visa-free entry under the China–Thailand agreement", "中泰互免签证协定免签入境"],
    who: ["Chinese citizens on ordinary or public-affairs passports, for each stay of up to 30 days.", "持普通护照或公务普通护照的中国公民，每次停留不超过 30 天。"],
    employer: ["Up to 30 days a stay and 90 days in any 180. Work, study or a longer stay needs a visa first.", "每次不超过 30 天，任意 180 天内累计不超过 90 天。工作、学习或更长停留须事先办理签证。"],
    agency: ["Royal Thai Government (Ministry of Foreign Affairs and its embassies)", "泰国政府（外交部及驻外使领馆）"], url: TH_CN,
    proof: { quote: "From 1 March 2024, holders of passports for public affairs or ordinary passports of the People's Republic of China will be exempted from visa requirement for entry into, exit from, or transit through the Kingdom of Thailand for each single stay not exceeding thirty (30) days", read: TH_CN } }),
  visit({ id: "my-cn-visa-free", country: "MY", cn: true, short: "Visa-free (China–Malaysia agreement)", name: ["Visa-free entry under the Malaysia–China agreement", "中马互免签证协定免签入境"],
    who: ["Chinese citizens on ordinary or public-affairs passports, for tourism, family visits or business, up to 30 days an entry.", "持普通护照或公务普通护照的中国公民，因旅游、探亲访友或商务入境，每次不超过 30 天。"],
    employer: ["Not extendable; 90 days in any 180. Residence, work or study needs a visa first.", "不可延期；任意 180 天内累计不超过 90 天。居留、工作或学习须事先办理签证。"],
    agency: ["Immigration Department of Malaysia", "马来西亚移民局"], url: MY_CN,
    proof: { quote: "Effective from 17 July 2025, eligible Chinese citizens no longer need a visa to enter Malaysia for certain purposes.", read: MY_CN },
    more: [
      more("Ordinary and public-affairs passports, valid at least 6 months.", "普通护照及公务普通护照，有效期至少 6 个月。", "Holders of ordinary and public affairs passports of China, valid for at least 6 months.", MY_CN),
      more("Up to 30 days an entry, not extendable.", "每次最长 30 天，不可延期。", "Maximum 30 days per entry. The duration of stay starts from the day of arrival and is not extendable.", MY_CN),
      more("No more than 90 days in any 180.", "任意 180 天内累计不超过 90 天。", "The cumulative period of stay shall not exceed 90 days within any 180 days period.", MY_CN),
    ] }),
  visit({ id: "id-visitor-voa", country: "ID", short: "Visa on arrival / e-VOA", name: ["Visitor visa on arrival (e-VOA)", "落地签证（电子落地签）"],
    who: ["Holders of passports on Indonesia's list (China is on it), for tourism, a government visit, business meetings, buying goods or transit.", "持印尼名单所列国家护照者（含中国），用于旅游、公务访问、商务会议、采购或过境。"],
    employer: ["Single entry, a 30-day stay.", "单次入境，停留 30 天。"],
    agency: ["Directorate General of Immigration, Indonesia", "印度尼西亚移民总局"], url: ID_EVOA,
    proof: { quote: "Visitor Visa is a single-entry visa which is valid for 30 days stay in Indonesia with the purpose of Tourism, Government Visit, Business Meeting, Goods Purchasing, or Transit only.", read: ID_EVOA },
    more: [more("China is on the list of passports that can apply.", "中国在可申请护照名单之内。", "Holders of passports of these following countries are eligible to apply for Visitor Visa: Albania Andorra Argentina Australia Austria Bahrain Belarus Belgium Bosnia Herzegovina Brazil Brunei Darussalam Bulgaria Cambodia Canada Chile China", ID_EVOA)] }),
  visit({ id: "vn-evisa", country: "VN", short: "e-Visa", name: ["Vietnam e-Visa", "越南电子签证"],
    who: ["A visitor of any nationality applying online before the trip.", "任何国籍的访客，出行前在线申请。"],
    employer: ["Up to 90 days, single or multiple entry.", "最长 90 天，单次或多次入境。"],
    agency: ["Vietnam Immigration Department", "越南出入境管理局"], url: VN_EVISA,
    proof: { quote: "Vietnam E-visa is valid for maximum of 90 days, single or multiple entry.", read: VN_EVISA } }),
  /* ---------------------------------------------------------------- South and Central Asia */
  visit({ id: "lk-visa-free", country: "LK", short: "Visa-free with an ETA", name: ["Visa-free entry with an Electronic Travel Authorization", "凭电子旅行许可（ETA）免签入境"],
    who: ["Nationals of China, India, Indonesia, Russia, Thailand, Malaysia and Japan.", "中国、印度、印度尼西亚、俄罗斯、泰国、马来西亚和日本公民。"],
    employer: ["An ETA is still applied for before arriving.", "抵达前仍须申请电子旅行许可（ETA）。"],
    agency: ["Department of Immigration and Emigration, Sri Lanka", "斯里兰卡移民局"], url: LK_ETA,
    proof: { quote: "A free Visa regime is implemented for nationals of China, India, Indonesia, Russia, Thailand, Malaysia, and Japan", read: LK_ETA },
    more: [more("Apply for the ETA before arriving.", "抵达前须申请 ETA。", "Above nominated nationals should apply for Electronic Travel Authorization (ETA) before arriving in Sri Lanka", LK_ETA)],
    only: { nationals: ["CN", "IN", "ID", "RU", "TH", "MY", "JP"], text: B("Nationals of China, India, Indonesia, Russia, Thailand, Malaysia and Japan.", "中国、印度、印度尼西亚、俄罗斯、泰国、马来西亚和日本公民。") } }),
  visit({ id: "uz-cn-visa-free", country: "UZ", cn: true, short: "Visa-free (China–Uzbekistan agreement)", name: ["Visa-free entry under the China–Uzbekistan agreement", "中乌互免签证协定免签入境"],
    who: ["Chinese citizens on ordinary, service or public-affairs passports, for each stay of up to 30 days.", "持普通护照、公务护照或公务普通护照的中国公民，每次停留不超过 30 天。"],
    employer: ["90 days in any 180. Work, study or media work needs a visa first.", "任意 180 天内累计不超过 90 天。工作、学习或新闻采访须事先办理签证。"],
    agency: ["Government of Uzbekistan (the agreement of 1 December 2024)", "乌兹别克斯坦政府（2024 年 12 月 1 日协定）"], url: UZ_CN,
    proof: { quote: "shall be exempted from visa requirement for entry into, exit from or transit through the territory of the other Contracting Party for each single stay not exceeding thirty (30) days and for a cumulative period of stay not exceeding ninety (90) days in any one hundred and eighty (180)-day-period.", read: UZ_CN } }),
  /* ---------------------------------------------------------------- Europe outside Schengen */
  visit({ id: "rs-cn-visa-free", country: "RS", cn: true, short: "Visa-free (China–Serbia agreement)", name: ["Visa-free entry for Chinese ordinary passports", "持中国普通护照免签入境"],
    who: ["Chinese citizens on ordinary passports, for visits of up to 30 days.", "持普通护照的中国公民，访问不超过 30 天。"],
    employer: ["Up to 30 days from the first entry.", "自首次入境起不超过 30 天。"],
    agency: ["Ministry of Foreign Affairs, Serbia", "塞尔维亚外交部"], url: RS_CN,
    proof: { quote: "For holders of ordinary passports: No visas required for visits of up to 30 days", read: RS_CN },
    more: [more("The 30 days run from the first entry.", "30 天自首次入境之日起计算。", "citizens of Serbia and the People's Republic of China will be able to stay or transit the territory of the two countries up to 30 days from the date of first entry into the country", RS_AGR)] }),
  visit({ id: "ge-cn-visa-free", country: "GE", cn: true, short: "Visa-free (China–Georgia agreement)", name: ["Visa-free entry under the Georgia–China agreement", "中格互免签证协定免签入境"],
    who: ["Chinese citizens on ordinary passports, for a short visit.", "持普通护照的中国公民，短期访问。"],
    employer: ["A mutual agreement in force since 28 May 2024. Work or study needs a visa or a residence permit.", "互免协定自 2024 年 5 月 28 日起生效。工作或学习须办理签证或居留许可。"],
    agency: ["Ministry of Foreign Affairs of Georgia", "格鲁吉亚外交部"], url: GE_CN,
    proof: { quote: "Bilateral Visa Exemption Agreement for holders of ordinary passports between the Government of Georgia and the Government of the People's Republic of China will come into effect starting from 28 May 2024.", read: GE_CN } }),
  visit({ id: "by-cn-visa-free", country: "BY", cn: true, short: "Visa-free (China–Belarus agreement)", name: ["Visa-free entry under the Belarus–China agreement", "中白互免签证协定免签入境"],
    who: ["Chinese citizens on ordinary passports, for stays of up to 30 days.", "持普通护照的中国公民，每次停留不超过 30 天。"],
    employer: ["Up to 30 days at a time and 90 days in a calendar year.", "每次不超过 30 天，每个日历年累计不超过 90 天。"],
    agency: ["Ministry of Foreign Affairs of Belarus", "白俄罗斯外交部"], url: BY_FREE,
    proof: { quote: "People's Republic of China (30 days but no longer than 90 days within one calendar year)", read: BY_FREE },
    more: [more("The agreement covers entry, exit and transit.", "协定涵盖入境、出境和过境。", "holders of common passports shall be exempted from visa requirements to enter into, exit from and transit through the territory of the state of the other party, provided that their uninterrupted stay on the territory of this state is not exceeding 30 days", BY_CN)] }),
  /* ---------------------------------------------------------------- the Gulf, Türkiye, Cambodia and the Maldives */
  visit({ id: "qa-cn-visa-free", country: "QA", cn: true, short: "Visa-free (China–Qatar agreement)", name: ["Visa exemption under the Qatar–China agreement", "中卡互免签证协定"],
    who: ["Chinese citizens, under the mutual visa exemption agreement.", "中国公民，依据中卡互免签证协定。"],
    employer: ["In force since 21 December 2018.", "自 2018 年 12 月 21 日起生效。"],
    agency: ["Ministry of Foreign Affairs, State of Qatar", "卡塔尔外交部"], url: QA_CN,
    proof: { quote: "the visa exemption agreement for the citizens of the State of Qatar and the People's Republic of China, entered into force on December 21, 2018", read: QA_CN } }),
  visit({ id: "tr-cn-visa-free", country: "TR", cn: true, short: "Visa-free for Chinese ordinary passports", name: ["Visa exemption for Chinese ordinary passports", "持中国普通护照免签入境"],
    who: ["Chinese citizens on ordinary passports, up to 90 days in any 180.", "持普通护照的中国公民，任意 180 天内不超过 90 天。"],
    employer: ["In force since 2 January 2026. Work or study needs a visa from a Turkish embassy or consulate.", "自 2026 年 1 月 2 日起实施。工作或学习须向土耳其使领馆申请签证。"],
    agency: ["Ministry of Foreign Affairs of the Republic of Türkiye", "土耳其外交部"], url: TR_VISA,
    proof: { quote: "Ordinary passport holder People’s Republic of China nationals are exempt from visa up to 90 days in any 180 day period as of 2 January 2026.", read: TR_VISA } }),
  visit({ id: "tr-evisa", country: "TR", short: "e-Visa", name: ["Türkiye e-Visa", "土耳其电子签证"],
    who: ["A visitor whose passport needs a visa, travelling for tourism or commerce.", "所持护照需要签证、以旅游或商务为目的的访客。"],
    employer: ["Only for tourism or commerce; work and study visas come from Turkish embassies and consulates.", "仅限旅游或商务；工作和学习签证须向土耳其使领馆申请。"],
    notFor: ["CN"],   // Chinese ordinary passports are visa-free since 2 January 2026 (tr-cn-visa-free)
    agency: ["Ministry of Foreign Affairs of the Republic of Türkiye", "土耳其外交部"], url: TR_VISA,
    proof: { quote: "Please note that e-visa is only valid when the purpose of travel is tourism or commerce.", read: TR_VISA } }),
  visit({ id: "kh-evisa", country: "KH", short: "e-Visa (T or E)", name: ["Cambodia e-Visa, tourist (T) or ordinary/business (E)", "柬埔寨电子签证（旅游 T 类或普通/商务 E 类）"],
    who: ["A traveller applying online: tourist (T) or ordinary/business (E).", "在线申请的旅客：旅游签证（T 类）或普通/商务签证（E 类）。"],
    employer: ["Issued by the e-Visa office of the Ministry of Foreign Affairs, at evisa.gov.kh.", "由柬埔寨外交部电子签证办公室签发，网址 evisa.gov.kh。"],
    agency: ["Ministry of Foreign Affairs and International Cooperation, Cambodia", "柬埔寨外交与国际合作部"], url: KH_EVISA,
    proof: { quote: "The Cambodia e-Visa, or Electronic Visa, was introduced by the Ministry of Foreign Affairs and International Cooperation in April 2006.", read: KH_EVISA },
    more: [more("Tourist (T) and ordinary/business (E) visas are among those available online.", "可在线申请的签证包括旅游签证（T 类）和普通/商务签证（E 类）。", "Tourist (T) and Ordinary/Business (E) visas", KH_EVISA)] }),
  visit({ id: "mv-tourist-voa", country: "MV", short: "Tourist visa on arrival", name: ["Tourist visa on arrival", "落地旅游签证"],
    who: ["Any foreigner travelling to the Maldives as a tourist.", "以游客身份前往马尔代夫的任何外国人。"],
    employer: ["No pre-approval; the basic entry requirements are checked on arrival, and a Traveller Declaration is filed before.", "无需事先审批；入境时核查基本入境条件，并须在抵达前提交旅客申报表。"],
    agency: ["Maldives Immigration", "马尔代夫移民局"], url: MV_TOURIST,
    proof: { quote: "Tourist visa is granted on arrival to the Maldives. Foreigners traveling to Maldives as tourists do not require pre-approval for the visa.", read: MV_TOURIST } }),
  visit({ id: "eg-evisa", country: "EG", short: "e-Visa", name: ["Egypt e-Visa", "埃及电子签证"],
    who: ["A visitor of a listed nationality (China is on the list), applying on the Egypt e-Visa Portal.", "名单所列国籍的访客（含中国），在埃及电子签证门户申请。"],
    employer: ["Most foreign visitors must get it before travelling.", "多数外国访客须在出行前办理。"],
    agency: ["Arab Republic of Egypt, e-Visa Portal", "阿拉伯埃及共和国电子签证门户"], url: EG_EVISA,
    proof: { quote: "A citizen of a foreign country, wishing to enter The Arab Republic of Egypt, generally must first obtain an e-Visa via the Egypt e-Visa Portal.", read: EG_EVISA },
    more: [more("China is on the list of nationalities that can apply.", "中国在可申请国籍名单之内。", "Chile China China/Taiwan", EG_EVISA)] }),
  visit({ id: "ke-eta", country: "KE", short: "Electronic Travel Authorisation (eTA)", name: ["Electronic Travel Authorisation (eTA)", "电子旅行授权（eTA）"],
    who: ["Every visitor to Kenya, infants and children included, unless exempt.", "所有赴肯尼亚的访客（含婴幼儿和儿童），豁免者除外。"],
    employer: ["Approved before the journey starts; the length of stay is set at the border.", "须在出行前获批；停留期限由入境口岸确定。"],
    agency: ["Directorate of Immigration Services, Kenya", "肯尼亚移民局"], url: KE_ETA,
    proof: { quote: "All visitors including infants and children who intend to travel to the Republic of Kenya must have an approved Electronic Travel Authorisation (eTA) before the start of their journey.", read: KE_ETA } }),
  visit({ id: "ma-cn-visa-free", country: "MA", cn: true, short: "Visa-free (Morocco's exempt list)", name: ["Visa-free entry: China is on Morocco's exempt list", "免签入境：中国在摩洛哥免签国家名单内"],
    who: ["Citizens of the countries on Morocco's visa-exempt list, China among them.", "摩洛哥免签名单所列国家的公民，其中包括中国。"],
    employer: ["For a short visit; work or a long stay needs the matching visa and residence permit.", "适用于短期访问；工作或长期停留须办理相应签证和居留许可。"],
    agency: ["Ministry of Foreign Affairs, African Cooperation and Moroccan Expatriates, Morocco", "摩洛哥外交、非洲合作和海外侨民部"], url: MA_FREE,
    proof: { quote: "List of countries whose citizens are exempted from entry visa into Morocco", read: MA_FREE },
    more: [more("China is on the list.", "中国在名单之内。", "Canada Peru Chile Poland China", MA_FREE)] }),
  visit({ id: "np-cn-tourist-voa", country: "NP", cn: true, short: "Free tourist visa on arrival", name: ["Tourist visa on arrival, free for Chinese nationals", "落地旅游签证（中国公民免签证费）"],
    who: ["Chinese nationals, at authorised entry points including Tribhuvan International Airport.", "中国公民，可在包括特里布万国际机场在内的指定口岸办理。"],
    employer: ["No visa fee; up to 150 days of tourist visa in a visa year. Other purposes change category at the Department of Immigration.", "免签证费；每个签证年度最长 150 天旅游签证。其他目的须在移民局变更签证类别。"],
    agency: ["Department of Immigration, Nepal (and Nepal's embassy in Beijing)", "尼泊尔移民局（及尼泊尔驻华使馆）"], url: NP_CN,
    proof: { quote: "Chinese nationals are eligible to obtain on-arrival visa at authorized entry points including the Tribhuvan International Airport in Kathmandu.", read: NP_CN },
    more: [more("No visa fee for Chinese nationals' tourist visas.", "中国公民旅游签证免收签证费。", "No Visa Fee is charged from Chinese Nationals for Tourist visa", NP_CN),
      more("Up to 150 days in a visa year.", "每个签证年度最长 150 天。", "Chinese Nationals are eligible for 150 days tourist Gratis VISA in a given VISA year.", NP_150)] }),
  visit({ id: "ph-9a", country: "PH", short: "9(a) Temporary Visitor visa", name: ["9(a) Temporary Visitor visa", "9(a) 临时访客签证"],
    who: ["A visitor coming for business, pleasure, medical treatment, training, conferences, meetings or seminars, on a passport that needs a visa (Chinese passports apply online at evisa.gov.ph).", "因商务、旅游、就医、培训、参加会议或研讨会来访，且所持护照需要签证的访客（中国护照可在 evisa.gov.ph 在线申请）。"],
    employer: ["No employer–employee relationship in the Philippines on this visa.", "持该签证不得在菲律宾建立雇佣关系。"],
    agency: ["Department of Foreign Affairs, Philippines (eVisa)", "菲律宾外交部（电子签证）"], url: PH_9A,
    proof: { quote: "9(a) Temporary Visitors Visa for visitors coming for business, pleasure, medical treatment, training, attendance in conferences, meetings and workshops/seminars.", read: PH_9A } }),
  visit({ id: "tz-visa", country: "TZ", short: "Visa (online or on arrival)", name: ["Tanzania visa, online or on arrival", "坦桑尼亚签证（在线或落地）"],
    who: ["A foreigner travelling to Tanzania, Mainland or Zanzibar.", "前往坦桑尼亚（大陆或桑给巴尔）的外国人。"],
    employer: ["Apply online at immigration.go.tz (recommended) or on arrival at an official entry point.", "建议在 immigration.go.tz 在线申请，也可在官方口岸办理落地签证。"],
    agency: ["Tanzania Immigration Services Department", "坦桑尼亚移民局"], url: TZ_VISA,
    proof: { quote: "A Visa is an authorization given to a foreigner to enable him to travel and present himself for entry clearance into Tanzania.", read: TZ_VISA } }),
  visit({ id: "om-cn-no-tourist-visa", country: "OM", cn: true, short: "No tourist visa needed (List 1)", name: ["Entry without a tourist visa: China is on Oman's List 1", "免旅游签证入境：中国在阿曼第 1 类名单内"],
    who: ["Citizens of the countries on the Royal Oman Police's List 1, China among them, travelling as tourists.", "阿曼皇家警察第 1 类名单所列国家（含中国）的游客。"],
    employer: ["For tourism; work needs a work visa requested by the employer.", "仅限旅游；工作须由雇主申请工作签证。"],
    agency: ["Royal Oman Police, Directorate General of Passports and Residence", "阿曼皇家警察护照与居留总局"], url: OM_FREE,
    proof: { quote: "List No. (1): Countries that can be entered without a tourist visa", read: OM_FREE },
    more: [more("China is on List 1.", "中国在第 1 类名单内。", "Macau Island China French Guiana", OM_FREE)] }),
  visit({ id: "am-cn-visa-free", country: "AM", cn: true, short: "Visa-free (China–Armenia agreement)", name: ["Visa-free entry under the Armenia–China agreement", "中亚互免签证协定免签入境"],
    who: ["Chinese citizens on any type of passport.", "持各类护照的中国公民。"],
    employer: ["Under the bilateral agreement on ordinary passports signed 26 May 2019.", "依据 2019 年 5 月 26 日签署的普通护照互免签证协定。"],
    agency: ["Ministry of Foreign Affairs of Armenia", "亚美尼亚外交部"], url: AM_FREE,
    proof: { quote: "List of countries, with which Armenia has a visa-free regime according to bilateral and multilateral agreements", read: AM_FREE },
    more: [more("China: all types of passports.", "中国：各类护照。", "9. China All types of passports", AM_FREE)] }),
  visit({ id: "pk-business-voa", country: "PK", short: "Business visa on arrival (BVL countries)", name: ["Business visa on arrival for Business Visa List countries", "商务友好国家名单（BVL）商务落地签证"],
    who: ["Business people from the 96 countries on Pakistan's Business Visa List, China among them, with an invitation or a chamber's letter.", "巴基斯坦商务签证名单（BVL）所列 96 国的商务人士（含中国），持邀请函或商会推荐信。"],
    employer: ["30 days on arrival; a 5-year multiple-entry business visa from a mission within 24 hours. A business visa is not for work.", "落地签证停留 30 天；也可在驻外使领馆 24 小时内获发 5 年多次商务签证。商务签证不能用于工作。"],
    agency: ["Directorate General of Immigration and Passports, Pakistan", "巴基斯坦移民与护照总局"], url: PK_CAT,
    proof: { quote: "Visa-on-Arrival (VOA) for 30 days to be granted to businessmen of 96 BVL countries on production of any of the above mentioned documents.", read: PK_CAT },
    more: [more("China is on the Business Visa List.", "中国在商务签证名单（BVL）之内。", "19 China", PK_BVL)] }),
  visit({ id: "la-evisa", country: "LA", short: "Tourist eVisa", name: ["Lao tourist eVisa", "老挝旅游电子签证"],
    who: ["A tourist from a country on the Lao eVisa list.", "老挝电子签证名单所列国家的游客。"],
    employer: ["Tourism only; a 30-day stay.", "仅限旅游；停留 30 天。"],
    agency: ["Ministry of Foreign Affairs, Lao PDR (Lao eVisa)", "老挝外交部（老挝电子签证）"], url: LA_FAQ,
    proof: { quote: "The Stay Permit of eVisa is 30 days.", read: LA_FAQ },
    more: [more("Only the tourist visa can be applied for online.", "目前只能在线申请旅游签证。", "Currently, you can only apply for Tourist Visa with eVisa.", LA_FAQ)] }),
  visit({ id: "mn-evisa", country: "MN", short: "e-Visa (K2 tourism, K4, K6 transit)", name: ["Mongolia e-Visa", "蒙古国电子签证"],
    who: ["Citizens of the 99 countries on Mongolia's e-visa list, for tourism, sports and cultural activities, or transit.", "蒙古国电子签证名单所列 99 国公民，用于旅游、体育文化活动或过境。"],
    employer: ["Up to 30 days; transit 10 days. Working on it is a violation.", "最长 30 天；过境 10 天。持该签证工作属违法。"],
    agency: ["Immigration Agency of Mongolia", "蒙古国移民局"], url: MN_EVISA,
    proof: { quote: "citizens of the countries included in the list can apply online for \"K2\" tourism", read: MN_EVISA },
    more: [more("99 countries can apply.", "99 个国家的公民可申请。", "now e-visas can be issued to citizens of 99 countries.", MN_EVISA)] }),
  visit({ id: "zm-cn-visa-free", country: "ZM", cn: true, short: "Visa-free (China on Zambia's list)", name: ["Visa-free entry: China is on Zambia's list", "免签入境：中国在赞比亚免签名单内"],
    who: ["Nationals of the countries on Zambia's no-visa list, China among them.", "赞比亚免签名单所列国家的公民，其中包括中国。"],
    employer: ["For a visit; work needs an employment permit.", "适用于访问；工作须办理就业许可。"],
    agency: ["Zambia Department of Immigration", "赞比亚移民局"], url: ZM_FREE,
    proof: { quote: "Nationals Who Do Not Require Visa", read: ZM_FREE },
    more: [more("China is on the list.", "中国在名单之内。", "34 China", ZM_FREE)] }),
  visit({ id: "fj-cn-visa-exempt", country: "FJ", cn: true, short: "Visa-exempt, visitor permit on arrival", name: ["Visa-exempt: China is on Fiji's list", "免签：中国在斐济免签名单内"],
    who: ["Nationals of Fiji's visa-exempt countries, China among them.", "斐济免签名单所列国家的公民，其中包括中国。"],
    employer: ["A visitor permit on arrival, up to 4 months. Work needs a work permit.", "入境时获发访客许可，最长 4 个月。工作须办理工作许可。"],
    agency: ["Ministry of Foreign Affairs and Ministry of Immigration, Fiji", "斐济外交部及移民部"], url: FJ_FREE,
    proof: { quote: "Nationals of the above visa-exempt countries are granted a visitor permit valid for up to (4) months on arrival.", read: FJ_FREE },
    more: [more("China is on the list.", "中国在名单之内。", "Canada, Chile, China, Colombia", FJ_FREE), more("Up to 4 months a stay.", "每次最长停留 4 个月。", "This visitor permit will allow a visitor up to 4 months of stay.", FJ_VISIT)] }),
  visit({ id: "jo-voa", country: "JO", short: "Visa on arrival (non-restricted nationalities)", name: ["Visa on arrival for non-restricted nationalities", "非限制国籍落地签证"],
    who: ["Nationals of countries Jordan does not restrict; others apply online with the Ministry of Interior first.", "约旦未列为限制国家的公民；其他国籍须先向内政部在线申请。"],
    employer: ["Given at the border or airport.", "在口岸或机场办理。"],
    agency: ["Ministry of Interior and Ministry of Foreign Affairs, Jordan", "约旦内政部及外交部"], url: JO_VOA,
    proof: { quote: "Nationals of non-restricted countries can obtain a visa upon arrival.", read: JO_VOA } }),
  visit({ id: "az-cn-visa-free", country: "AZ", cn: true, short: "Visa-free (China–Azerbaijan agreement)", name: ["Visa-free entry under the Azerbaijan–China agreement", "中阿（塞）互免签证协定免签入境"],
    who: ["Chinese citizens on valid ordinary passports, up to 30 days a stay.", "持有效普通护照的中国公民，每次停留不超过 30 天。"],
    employer: ["90 days in any 180; in force since 16 July 2025. A stay over 15 days must be registered.", "任意 180 天内累计不超过 90 天；协定自 2025 年 7 月 16 日起生效。停留超过 15 天须办理居住登记。"],
    agency: ["State Migration Service of Azerbaijan", "阿塞拜疆国家移民局"], url: AZ_CN,
    proof: { quote: "citizens of the People's Republic of China with valid ordinary passports may enter, exit, and transit through the territory of the Republic of Azerbaijan", read: AZ_CN },
    more: [more("Up to 30 days a stay, 90 in any 180.", "每次不超过 30 天，任意 180 天内累计不超过 90 天。", "for a single stay not exceeding 30 days and for a cumulative period of stay not exceeding 90 days in any 180-day period", AZ_CN),
      more("In force since 16 July 2025.", "自 2025 年 7 月 16 日起生效。", "entered into force on July 16, 2025", AZ_CN)] }),
  visit({ id: "mu-cn-no-visa", country: "MU", cn: true, short: "No visa required (China)", name: ["No visa required for Chinese passports", "中国护照免签"],
    who: ["Chinese citizens, as Mauritius's Passport and Immigration Office lists them.", "中国公民（依毛里求斯护照与移民局名单）。"],
    employer: ["For a visit; work needs an occupation or work permit.", "适用于访问；工作须办理职业许可或工作许可。"],
    agency: ["Passport and Immigration Office, Mauritius", "毛里求斯护照与移民局"], url: MU_LIST,
    proof: { quote: "35 China No visa required.", read: MU_LIST } }),
  visit({ id: "bn-cn-visa-free", country: "BN", cn: true, short: "Visa-free up to 14 days", name: ["Visa-free entry for Chinese ordinary passports, up to 14 days", "持中国普通护照免签入境（14 天以内）"],
    who: ["Chinese citizens on ordinary (since 8 March 2025) or public-affairs passports (since 16 February 2026), valid at least six months.", "持有效期至少六个月的普通护照（自 2025 年 3 月 8 日起）或公务普通护照（自 2026 年 2 月 16 日起）的中国公民。"],
    employer: ["Up to 14 days, through a designated border point.", "经指定口岸入境，停留不超过 14 天。"],
    agency: ["Ministry of Foreign Affairs of Brunei Darussalam (its embassy in Beijing)", "文莱外交部（驻华使馆）"], url: BN_CN,
    proof: { quote: "may enter through any designated border points and stay in Brunei Darussalam without requiring a visa for a period not exceeding fourteen (14) days.", read: BN_CN } }),
  visit({ id: "sc-visitor-permit", country: "SC", short: "No visa; visitor's permit on arrival", name: ["No visa needed: a visitor's permit on arrival", "无需签证：入境时获发访客许可"],
    who: ["Any traveller coming for a holiday, business, or to visit friends or family, with a valid passport and a return ticket.", "以度假、商务或探亲访友为目的、持有效护照和回程机票的旅客。"],
    employer: ["Issued on arrival; a Travel Authorisation is filed online before travelling.", "入境时签发；出行前须在线提交旅行授权（TA）。"],
    agency: ["Immigration and Civil Status Department, Seychelles", "塞舌尔移民与民事登记局"], url: SC_VISIT,
    proof: { quote: "A visitor’s permit is issued on arrival in Seychelles to travelers visiting for the purposes of holiday, business, visiting friends or family", read: SC_VISIT },
    more: [more("No visa is required.", "无需签证。", "Although a visa is not required to enter Seychelles by other passport holders", SC_VISIT)] }),
  visit({ id: "ng-tourism-f5a", country: "NG", short: "Tourism visa F5A (e-Visa)", name: ["Tourism visa (F5A), online", "旅游签证（F5A），在线申请"],
    who: ["A tourist applying online, by e-Visa or through an embassy.", "通过电子签证或使馆在线申请的游客。"],
    employer: ["30 days, single entry; no employment. Business trips use the business visa (F4A/F4B, up to 30 days a stay).", "停留 30 天，单次入境；不得工作。商务出行使用商务签证（F4A/F4B，每次最长 30 天）。"],
    agency: ["Nigeria Immigration Service", "尼日利亚移民局"], url: NG_TOURIST,
    proof: { quote: "Stay duration: 30 days, single entry within visa validity.", read: NG_TOURIST },
    more: [more("Tourism only, no employment.", "仅限旅游，不得工作。", "Restrictions: No employment. Permitted for tourism only.", NG_TOURIST),
      more("Business visits: up to 30 days a stay, no employment.", "商务访问：每次最长 30 天，不得工作。", "While multiple entries are allowed, each individual stay is limited to 30 days; no employment is permitted.", NG_VISAS)] }),
  visit({ id: "rw-voa", country: "RW", short: "30-day visa on arrival, every nationality", name: ["Visa on arrival for every nationality", "所有国籍均可办理落地签证"],
    who: ["Citizens of every country, at Kigali International Airport and all land borders.", "所有国家的公民，在基加利国际机场及所有陆路口岸办理。"],
    employer: ["30 days, single entry, no prior application; or apply online through Irembo.", "停留 30 天，单次入境，无需事先申请；也可通过 Irembo 在线申请。"],
    agency: ["Directorate General of Immigration and Emigration, Rwanda (its embassy in Türkiye)", "卢旺达移民总局（驻土耳其使馆）"], url: RW_VOA,
    proof: { quote: "As of 1st January 2018, citizens of all countries will be granted a 30-Days single entry visa on arrival at Kigali International Airport and all land borders without prior application.", read: RW_VOA } }),
  visit({ id: "ug-tourist", country: "UG", short: "Tourist visa (online)", name: ["Tourist visa, single entry, applied online", "旅游签证（单次入境，在线申请）"],
    who: ["A traveller coming for tourism, medical treatment or a family visit, from a country that needs a visa.", "因旅游、就医或探亲来访且所持护照需要签证的旅客。"],
    employer: ["Up to 3 months, applied for on the Immigration portal before travelling; no visa is issued on arrival.", "最长 3 个月，须在出行前通过移民局门户申请；不办理落地签证。"],
    agency: ["Directorate of Citizenship and Immigration Control, Uganda", "乌干达公民与移民管理局"], url: UG_TOURIST,
    proof: { quote: "This visa is granted to travelers coming to Uganda for tourism, medical treatment, family visit etc. this is a single entry visa and can be granted up to 3 months.", read: UG_TOURIST },
    more: [more("Apply online through the Immigration portal.", "通过移民局门户在线申请。", "the visas are available online through the Immigration portal.", UG_TOURIST)] }),
  visit({ id: "bb-cn-visa-free", country: "BB", cn: true, short: "No visa (Barbados–China agreement)", name: ["No visa needed under the Barbados–China visa abolition agreement", "依中巴（巴巴多斯）互免签证协定无需签证"],
    who: ["Chinese citizens on ordinary passports.", "持普通护照的中国公民。"],
    employer: ["Under the visa abolition agreement established on 27 May 2014.", "依据 2014 年 5 月 27 日签署的互免签证协定。"],
    agency: ["Ministry of Foreign Affairs and Foreign Trade, Barbados", "巴巴多斯外交和外贸部"], url: BB_LIST,
    proof: { quote: "CHINA (People’s ❖ No Visa required ❖ No Visa required Visa abolition agreement", read: BB_LIST } }),  visit({ id: "ru-evisa", country: "RU", short: "Unified e-visa (30 days)", name: ["Russia's unified e-visa", "俄罗斯统一电子签证"],
    who: ["Citizens of the 65 countries on the Russian Government's list, China among them, for a private or business visit, tourism or an event.", "俄罗斯政府批准名单所列 65 国的公民（含中国），用于私人或商务访问、旅游或参加活动。"],
    employer: ["Single entry, up to 30 days, valid 120 days from issue; no invitation or hotel booking needed. Applied for on the foreign ministry's e-visa site.", "单次入境，停留最长 30 天，自签发起 120 天内有效；无需邀请函或酒店预订。在俄罗斯外交部电子签证网站申请。"],
    agency: ["Consular Department, Ministry of Foreign Affairs of the Russian Federation", "俄罗斯联邦外交部领事司"], url: RU_EVISA,
    only: { nationals: RU_LIST, text: B("Citizens of the 65 countries on the Russian Government's e-visa list (shown on the portal).", "俄罗斯政府电子签证名单所列 65 国的公民（名单见官网）。") },
    proof: { quote: "The permitted period of stay in the Russian Federation on the basis of a unified e-visa within its validity period shall not exceed 30 days from the date of entry.", read: RU_EVISA },
    more: [more("Single entry.", "单次入境。", "The unified e-visa is a single entry visa.", RU_EVISA),
      more("No invitation or hotel booking is needed.", "无需邀请函或酒店预订。", "E-visa applicants are not required to submit an invitation letter, hotel booking confirmation or any other document confirming the purpose of their travel to the Russian Federation.", RU_EVISA),
      more("A fee is paid on the ministry's site.", "费用在外交部网站支付。", "A fee is charged for processing an application for a unified e-visa.", RU_EVISA)] }),
  visit({ id: "ao-cn-visa-free", country: "AO", cn: true, short: "Visa-free for tourism (30 days)", name: ["Visa-free tourism: China is on Angola's exempt list", "旅游免签：中国在安哥拉免签名单内"],
    who: ["Citizens of the countries on Angola's visa-waiver list, China among them, travelling for tourism.", "安哥拉免签名单所列国家的公民（含中国），以旅游为目的。"],
    employer: ["Up to 30 days per entry and 90 days a year. Business or work needs the matching visa.", "每次入境最长 30 天，每年累计 90 天。商务或工作须办理相应签证。"],
    agency: ["Serviço de Migração e Estrangeiros (SME), Angola", "安哥拉移民与外国人事务局（SME）"], url: AO_EVISA,
    proof: { quote: "Cidadãos de diversos países estão isentos de visto para estadias de turismo em Angola até 30 dias por entrada e 90 dias anuais.", read: AO_EVISA },
    more: [more("China is on the list.", "中国在名单内。", "check_circle China check_circle Japão", AO_EVISA)] }),
  visit({ id: "mz-cn-visa-free", country: "MZ", cn: true, short: "Visa-exempt (30 days)", name: ["Visa-exempt entry: China on Mozambique's exempt table", "免签入境：中国在莫桑比克免签名单内"],
    who: ["Chinese citizens on any type of passport, for tourism or business.", "持各类护照的中国公民，以旅游或商务为目的。"],
    employer: ["Up to 30 days. Longer stays or other purposes take a full eVisa.", "最长 30 天。超过期限或其他目的须申请正式电子签证。"],
    agency: ["Serviço Nacional de Migração (SENAMI), Mozambique", "莫桑比克国家移民局（SENAMI）"], url: MZ_EVISA,
    proof: { quote: "For Visa Exempt countries, applicants meeting the specified criteria mentioned in this table", read: MZ_EVISA },
    more: [more("China: all types of passport, 30 days.", "中国：各类护照，30 天。", "China All types of passport 30 Days", MZ_EVISA)] }),
  visit({ id: "mz-evisa", country: "MZ", short: "eVisa (tourist or business, 90 days)", name: ["Mozambique eVisa", "莫桑比克电子签证"],
    who: ["A traveller who isn't visa-exempt, coming for tourism or business.", "不在免签范围内、以旅游或商务为目的的旅客。"],
    employer: ["Up to 90 days, applied for and paid on the national immigration portal; print the approval for boarding and arrival.", "最长 90 天，在国家移民局门户申请并付费；登机和入境时须出示打印的批准函。"],
    agency: ["Serviço Nacional de Migração (SENAMI), Mozambique", "莫桑比克国家移民局（SENAMI）"], url: MZ_EVISA,
    proof: { quote: "You may apply for this eVisa if your purpose of travel is to do business, research, attending a meeting or to participate to one of our insightful conferences for a duration of 90 days or less.", read: MZ_EVISA },
    more: [more("Tourism: the same eVisa, 90 days or less.", "旅游：同一电子签证，90 天以内。", "You may apply for this eVisa if your purpose of travel is tourism, holiday or vacation", MZ_EVISA)] }),
  visit({ id: "mw-evisa", country: "MW", short: "e-Visa (or visa on arrival for Category Two)", name: ["Malawi e-Visa", "马拉维电子签证"],
    who: ["A traveller who needs a visa for Malawi. Category One nationals must have it before they leave; Category Two nationals may get one on arrival.", "需要马拉维签证的旅客。第一类国家公民须出发前取得签证；第二类国家公民可办理落地签。"],
    employer: ["Applied for and paid online before departure, which the government recommends to everyone.", "出发前在线申请并付费，政府建议所有旅客如此办理。"],
    agency: ["Department of Immigration and Citizenship Services, Malawi", "马拉维移民与公民服务局"], url: MW_EVISA,
    proof: { quote: "travelers are strongly encouraged to apply for a visa prior to departure through the official evisa portal (evisa.gov.mw)", read: MW_EVISA },
    more: [more("Category One nationals need the visa before departure.", "第一类国家公民须在出发前取得签证。", "However, nationals of Category One Countries must obtain a visa or prior authorization before departure.", MW_EVISA),
      more("Category Two nationals may get a visa on arrival.", "第二类国家公民可办理落地签证。", "nationals of Category Two Countries are now eligible to obtain a Visa on Arrival at all designated ports of entry into the Republic of Malawi.", MW_EVISA)] }),
  visit({ id: "iq-evisa", country: "IQ", short: "e-Visa (30 days)", name: ["Iraq electronic visa", "伊拉克电子签证"],
    who: ["A traveller to Iraq who applies online instead of at an embassy.", "通过网上申请（无需前往使领馆）赴伊拉克的旅客。"],
    employer: ["Valid 30 days, single or multiple entry.", "有效期 30 天，单次或多次入境。"],
    agency: ["Ministry of Interior, Directorate of Civil Status, Passports and Residence, Iraq", "伊拉克内政部民事、护照与居留局"], url: IQ_EVISA,
    proof: { quote: "التأشيرة الإلكترونية تتيح لك دخول العراق دون الحاجة إلى زيارة سفارة أو قنصلية صالحة لمدة 30 يوماً", read: IQ_EVISA } }),
  visit({ id: "zw-visa", country: "ZW", short: "Visa (on arrival for Category B, or e-Visa)", name: ["Zimbabwe visa, on arrival or online", "津巴布韦签证（落地签或电子签证）"],
    who: ["Category B nationals, China among them, may get the visa at the port of entry; Category C nationals apply online before travelling.", "B 类国家公民（含中国）可在入境口岸办理签证；C 类国家公民须出行前在线申请。"],
    employer: ["The fee is paid at the border or online; the government encourages applying on its e-Visa portal first.", "费用在口岸或网上支付；政府建议先通过电子签证门户申请。"],
    agency: ["Department of Immigration, Ministry of Home Affairs, Zimbabwe", "津巴布韦内政部移民局"], url: ZW_B,
    proof: { quote: "The countries listed below require a visa to enter Zimbabwe. However the visa from these country’s nationals may also be obtained at the port of entry after payment of the corresponding visa fee.", read: ZW_B },
    more: [more("China is in Category B.", "中国属于 B 类。", "Belarus Burundi China Denmark", ZW_B),
      more("Apply online at www.evisa.gov.zw.", "在 www.evisa.gov.zw 在线申请。", "(visa application available online: www.evisa.gov.zw )", ZW_B),
      more("Category C nationals must have the visa before travelling.", "C 类国家公民须在出行前取得签证。", "These countries nationals are required to apply for visa online and obtain a visa prior to travelling.", ZW_HOME)] }),
  visit({ id: "gh-visa", country: "GH", short: "Visa from a mission (6 months to 5 years)", name: ["Ghana visa from a diplomatic mission", "加纳驻外使领馆签证"],
    who: ["A traveller whose passport needs a visa for Ghana (ECOWAS citizens and some others don't).", "所持护照需要加纳签证的旅客（西共体国家公民等除外）。"],
    employer: ["Single or multiple journeys, valid six months to five years. An officer may grant a visa on arrival or an emergency entry visa, on conditions.", "单次或多次入境，有效期六个月至五年。移民官可视情况签发落地签或紧急入境签证。"],
    agency: ["Ghana Immigration Service", "加纳移民局"], url: GH_VISAS,
    proof: { quote: "Visas issued in any of Ghana’s 56 Diplomatic Missions abroad cover single or multiple journeys for periods between six months to five years.", read: GH_VISAS },
    more: [more("A visa on arrival or an emergency entry visa may be granted.", "可签发落地签证或紧急入境签证。", "Where a person appears before an Immigration officer and does not have a visa, an Emergency Entry Visa (EEV) or Visa on Arrival may be granted, subject to conditions as prescribed in the Regulations", GH_VISAS)] }),
  visit({ id: "bd-visa", country: "BD", short: "Visa (online MRV application)", name: ["Bangladesh visa, applied for on the online MRV portal", "孟加拉国签证（在线 MRV 申请）"],
    who: ["A traveller who needs a visa for Bangladesh, a visa on arrival, or a No Visa Required endorsement.", "需要孟加拉国签证、落地签或免签（NVR）签注的旅客。"],
    employer: ["Filled in and submitted online, then printed and taken to the mission with the passport.", "在线填写提交后打印，连同护照递交驻外使领馆。"],
    agency: ["Department of Immigration and Passports, Bangladesh", "孟加拉国移民与护照局"], url: BD_MRV,
    proof: { quote: "Currently the service allows submission of applications for NEW VISA, EXTENSION OF VISA, NO VISA REQUIRED(NVR) and ON ARRIVAL VISA(OAV).", read: BD_MRV },
    more: [more("Step 1 is the online form.", "第一步是在线表格。", "Step 1: Fill up and submit the Online Visa Application Form", BD_MRV)] }),
  visit({ id: "pe-tourist", country: "PE", short: "Tourist visa (up to 183 days)", name: ["Peru tourist visa", "秘鲁旅游签证"],
    who: ["A traveller whose passport needs a visa for Peru, applying at a Peruvian consulate.", "所持护照需要秘鲁签证、在秘鲁领事馆申请的旅客。"],
    employer: ["Up to 183 days, one visit or several within 12 months of issue, not extendable. Tourism only; work needs a work visa.", "最长 183 天，可在签发后 12 个月内一次或多次停留，不可延期。仅限旅游；工作须办理工作签证。"],
    agency: ["Ministry of Foreign Affairs of Peru (its consulates)", "秘鲁外交部（驻外领事馆）"], url: PE_TOURIST,
    proof: { quote: "El plazo máximo de permanencia con este visado es de hasta 183 días calendario sin posibilidad de prórroga", read: PE_TOURIST } }),
  visit({ id: "tw-visa-exempt", country: "TW", short: "Visa-exempt entry (14 to 90 days)", name: ["Visa-exempt entry to Taiwan", "免签入境台湾"],
    who: ["Nationals of the countries on the Bureau of Consular Affairs' visa-exemption list: 90 days for most of Europe, the US, the UK, Canada, Japan, Korea, Australia and New Zealand; 30 days for Malaysia, Singapore and a few others; 14 days for Thailand, the Philippines, Brunei and Oman.", "台湾外交部领事事务局免签名单所列国家的国民：欧洲大部分国家、美国、英国、加拿大、日本、韩国、澳大利亚和新西兰 90 天；马来西亚、新加坡等 30 天；泰国、菲律宾、文莱和阿曼 14 天。"],
    employer: ["For a visit; work needs a visa and a work permit. Not for PRC, Hong Kong or Macau passports, which have their own entry permits.", "仅限访问；工作须办理签证和工作许可。不适用于中华人民共和国、香港或澳门护照，其另有入境许可规定。"],
    agency: ["Bureau of Consular Affairs, Ministry of Foreign Affairs (Taiwan)", "台湾外交部领事事务局"], url: TW_FREE,
    only: { nationals: [...TW_90, ...TW_30, ...TW_14], text: B("Nationals of the countries on Taiwan's visa-exemption list (not PRC, Hong Kong or Macau passports).", "台湾免签名单所列国家的国民（不含中华人民共和国、香港或澳门护照）。") },
    proof: { quote: "Nationals of the following countries are eligible for the visa-exemption program, with a duration of stay of up to 90 days:", read: TW_FREE },
    more: [more("The United Kingdom and the United States are on the 90-day list.", "英国和美国在 90 天名单内。", "United Kingdom*, and United States of America*", TW_FREE),
      more("Korea is on the 90-day list.", "韩国在 90 天名单内。", "Republic of Korea, Latvia", TW_FREE),
      more("30 days: Belize, Malaysia, Saint Kitts and Nevis, Saint Lucia, Saint Vincent and the Grenadines, Singapore.", "30 天：伯利兹、马来西亚、圣基茨和尼维斯、圣卢西亚、圣文森特和格林纳丁斯、新加坡。", "Nationals of the following countries are eligible for the visa-exemption program, with a duration of stay of up to 30 days: Belize*, Malaysia, Saint Kitts and Nevis*, Saint Lucia*, Saint Vincent and the Grenadines, and Singapore.", TW_FREE),
      more("14 days for Thailand, until 31 July 2027.", "泰国 14 天，至 2027 年 7 月 31 日。", "Nationals of the Kingdom of Thailand (effective until July 31, 2027), except those holding diplomatic or official/service passports, are eligible for the visa-exemption program, with a duration of stay of up to 14 days.", TW_FREE),
      more("14 days for Oman.", "阿曼 14 天。", "Nationals of Oman are eligible for the visa-exemption program, with a duration of stay of up to 14 days.", TW_FREE)] }),
  visit({ id: "lb-tourist-free", country: "LB", short: "Free tourist visa at the border (one month)", name: ["Lebanon's free tourist visa at the border", "黎巴嫩口岸免费旅游签证"],
    who: ["Citizens of the countries in Section one of General Security's list, China, Hong Kong, Macau, the US, the UK and most of Europe among them, coming as tourists.", "黎巴嫩国家安全总局名单第一部分所列国家的公民（含中国、香港、澳门、美国、英国及欧洲大部分国家），以旅游为目的。"],
    employer: ["Free, one month, extendable to three; the traveller tells General Security their address in Lebanon.", "免费，一个月，可延至三个月；须向国家安全总局登记在黎住址。"],
    agency: ["General Directorate of General Security, Lebanon", "黎巴嫩国家安全总局"], url: LB_LIST_URL,
    only: { nationals: LB_FREE, text: B("Citizens of the countries on General Security's list.", "黎巴嫩国家安全总局名单所列国家的公民。") },
    proof: { quote: "A cost-free visa of one month extendable to 3 months is granted for Citizens from the above countries.", read: LB_LIST_URL },
    more: [more("China is on the list.", "中国在名单内。", "Canada-Chile-China Peoples republic)", LB_LIST_URL),
      more("Korea is on it.", "韩国在名单内。", "S.Korea - Spain- St.Kitts & Nevis", LB_LIST_URL)] }),
  visit({ id: "mm-voa", country: "MM", short: "Visa on arrival (tourist 30 days; business 70 days)", name: ["Myanmar visa on arrival", "缅甸落地签证"],
    who: ["Tourist visa on arrival: passports of China, Italy, Australia, Germany, India, Spain, Switzerland, Russia, Austria, Hungary, New Zealand, the Czech Republic and Luxembourg. A business visa on arrival is open to a longer list, China and Chinese Taiwan on it.", "旅游落地签证：中国、意大利、澳大利亚、德国、印度、西班牙、瑞士、俄罗斯、奥地利、匈牙利、新西兰、捷克和卢森堡护照。商务落地签证适用名单更长，含中国和中国台湾。"],
    employer: ["At Yangon, Mandalay or Nay Pyi Taw international airport. Tourist 30 days; business 70 days, with the sponsoring company's invitation on a first business trip. Neither allows work outside what the application states.", "在仰光、曼德勒或内比都国际机场办理。旅游 30 天；商务 70 天，首次商务出行须持担保公司邀请函。均不得从事申请所述以外的工作。"],
    agency: ["Ministry of Foreign Affairs, Myanmar", "缅甸外交部"], url: MM_VOA,
    only: { nationals: ["CN", "IT", "AU", "DE", "IN", "ES", "CH", "RU", "AT", "HU", "NZ", "CZ", "LU"], text: B("The tourist visa on arrival is for the 13 nationalities on the ministry's list, China among them.", "旅游落地签证适用于外交部名单所列 13 国（含中国）。") },
    proof: { quote: "Passport holder from the following countries are eligible to apply Visa On Arrival for Tourist Visa: China Italy Australia Germany India Spain Switzerland Russia", read: MM_VOA },
    fee: { amount: 50, currency: "USD", note: B("Tourist visa, 30 days. The business visa on arrival is also USD 50, for 70 days.", "旅游签证，30 天。商务落地签证同为 50 美元，停留 70 天。"), proof: { quote: "Tourist Visa 30 Days 50 USD", read: MM_VOA } },
    more: [more("Business visa on arrival: 70 days.", "商务落地签证：70 天。", "Business Visa 70 Days 50 USD", MM_VOA),
      more("China is on the business list too.", "中国也在商务签证名单内。", "Thailand China Germany Latvia", MM_VOA),
      more("Entry through Yangon, Mandalay or Nay Pyi Taw airport.", "须经仰光、曼德勒或内比都机场入境。", "Yangon International Airport Mandalay International Airport Nay Pyi Taw International Airport", MM_VOA)] }),
  visit({ id: "bs-visa-free", country: "BS", short: "Visa-free (3 or 8 months)", name: ["Visa-free entry to The Bahamas", "免签入境巴哈马"],
    who: ["Passport holders of the countries on the Department of Immigration's exempt lists: up to eight months for the US, Canada, the UK and a few others; up to three months for China, Hong Kong and about a hundred more.", "巴哈马移民局免签名单所列国家的护照持有人：美国、加拿大、英国等最长 8 个月；中国、香港等约一百个国家和地区最长 3 个月。"],
    employer: ["A return or onward ticket is needed at the border; longer stays or work need the matching visa or permit. Macau and Taiwan passports need a visa.", "入境时须持返程或续程机票；更长停留或工作须办理相应签证或许可。澳门和台湾护照须办理签证。"],
    agency: ["Department of Immigration, The Bahamas", "巴哈马移民局"], url: BS_FREE_URL,
    only: { nationals: [...BS_8, ...BS_3], text: B("Passport holders of the countries on the Bahamas' visa-exempt lists.", "巴哈马免签名单所列国家和地区的护照持有人。") },
    proof: { quote: "Holders of diplomatic, official, and ordinary passports from the following countries do not need a visa to enter The Bahamas for a stay up to three (3) months.", read: BS_FREE_URL },
    more: [more("China is on the three-month list.", "中国在 3 个月名单内。", "Brunei Darussalam Bulgaria Cabo Verde Chile China Colombia", BS_FREE_URL),
      more("Hong Kong passports: three months.", "香港护照：3 个月。", "Hong Kong (China): Ordinary passport holders are exempt from a visa for up to 3 months.", BS_FREE_URL),
      more("Eight months for the US, Canada, the UK and others.", "美国、加拿大、英国等最长 8 个月。", "Holders of diplomatic, official, and ordinary passports from the following countries do not need a visa to enter The Bahamas for a stay up to eight (8) months.", BS_FREE_URL)] }),
  visit({ id: "vu-tourist", country: "VU", short: "Tourist visa (up to 120 days)", name: ["Vanuatu tourist visa", "瓦努阿图旅游签证"],
    who: ["Anyone visiting for tourism, leisure or social visits. Exempted countries get it on arrival; others apply and are approved before travel.", "以旅游、休闲或探亲访友为目的的访客。免签国家公民可落地办理；其他国家须出行前申请并获批。"],
    employer: ["Up to 120 days, no extension; no commercial, employment or business activity. A shorter visitor visa (30 days) also suits meetings and conferences.", "最长 120 天，不可延期；不得从事商业、就业或经营活动。较短的访客签证（30 天）也适用于会议。"],
    agency: ["Department of Immigration and Passport Services, Vanuatu", "瓦努阿图移民与护照局"], url: VU_TOURIST,
    proof: { quote: "The holder may not take part in commercial, employment or business activities, and must leave before the 120 days are up.", read: VU_TOURIST },
    fee: { amount: 5150, currency: "VUV", note: B("For non-exempted countries.", "适用于非免签国家。"), proof: { quote: "VUV 5,150 Application fee for non-exempted countries", read: VU_TOURIST } },
    more: [more("Exempted countries: on arrival.", "免签国家：落地办理。", "If you are from an exempted country, you can get a tourist visa on arrival if you meet the grant criteria.", VU_TOURIST),
      more("Other countries: approved before travel.", "其他国家：出行前获批。", "If you are from a non-exempted country, you must apply in advance and be approved before you travel.", VU_TOURIST),
      more("A visitor visa covers up to 30 days, meetings included.", "访客签证最长 30 天，可用于会议。", "A visitor visa is for people outside Vanuatu who are not exempt from visa requirements and intend to visit for up to 30 days.", VU_VISITOR)] }),
  visit({ id: "et-business", country: "ET", short: "Business visa", name: ["Ethiopia business visa", "埃塞俄比亚商务签证"],
    who: ["Someone travelling to Ethiopia for meetings, conferences or contract negotiations, with an invitation from a business partner or organisation there.", "因会议、展会或合同谈判赴埃塞俄比亚、持当地商业伙伴或机构邀请函的人员。"],
    employer: ["For a limited period of business activity, not employment; applied for online on the Immigration and Citizenship Service's site or at an immigration office.", "用于有限期限的商务活动，不得就业；可在移民与国籍服务局官网在线申请或到移民办公室办理。"],
    agency: ["Immigration and Citizenship Service, Ethiopia", "埃塞俄比亚移民与国籍服务局"], url: ET_BIZ,
    proof: { quote: "The Business Visa is for individuals traveling to Ethiopia for business purposes, such as meetings, conferences, or contract negotiations.", read: ET_BIZ },
    more: [more("An invitation letter from a partner in Ethiopia is required.", "须持埃塞俄比亚合作方的邀请函。", "An invitation letter from a business partner or organization in Ethiopia", ET_BIZ),
      more("Apply online or at an immigration office.", "在线或到移民办公室申请。", "Applications can be submitted either online through our official website or in person at the nearest immigration office.", ET_BIZ)] }),
  visit({ id: "uy-tourist", country: "UY", short: "Tourist visa (90 days, extendable)", name: ["Uruguay tourist visa", "乌拉圭旅游签证"],
    who: ["A foreigner whose nationality needs a visa for Uruguay (the Ministry of the Interior's list decides), coming for leisure.", "所持国籍须办理乌拉圭签证的外国人（以内政部名单为准），以休闲旅游为目的。"],
    employer: ["90 days, extendable once by 90 more in Uruguay; multiple entry. Apply at a consulate at least 50 days before the trip.", "停留 90 天，可在乌拉圭境内延期一次 90 天；多次入境。建议至少提前 50 天向领事馆申请。"],
    agency: ["Ministry of Foreign Affairs of Uruguay (its consulate general in Guangzhou)", "乌拉圭外交部（驻广州总领事馆）"], url: UY_GZ,
    proof: { quote: "Podrán solicitar visa de turismo aquellas personas que deseen ingresar al país de manera temporaria con motivo de placer, recreación o esparcimiento.", read: UY_GZ },
    more: [more("90 days, extendable once by 90 days.", "90 天，可延期一次 90 天。", "En caso de que sea otorgada la visa, el tiempo de permanencia en Uruguay será de 90 días, prorrogables una vez en Uruguay ante la Dirección Nacional de Migración por 90 días más.", UY_GZ),
      more("Start at least 50 days before travel.", "至少提前 50 天申请。", "Se recomienda que la solicitud de visa se inicie con una antelación mínima de 50 días respecto de la fecha prevista de viaje.", UY_GZ),
      more("Chinese ordinary passports need the visa.", "中国普通护照须办理签证。", "China República Popular (*) Necesita Visa (5) (10)", UY_MI),
      more("Unless they hold a valid US, Canadian, UK or EU visa and first enter through Carrasco, Montevideo, Colonia or Laguna del Sauce.", "持有效美国、加拿大、英国或欧盟签证、且首次经卡拉斯科、蒙得维的亚、科洛尼亚或拉古纳德尔绍塞入境者除外。", "Portadores de pasaporte común de República Popular China con visa vigente de EE.UU., Canadá, Reino Unido o UE pueden ingresar sin visa consular uruguaya siempre que el primer ingreso sea por Carrasco, Montevideo, Colonia o Laguna del Sauce.", UY_MI)] }),
  visit({ id: "co-v-tourism", country: "CO", short: "Visitor visa V (tourism)", name: ["Colombia visitor visa (V, tourism)", "哥伦比亚访客签证（V 类，旅游）"],
    who: ["A traveller whose passport needs a visa for Colombia, coming only for leisure, tourism or cultural interest.", "所持护照须办理哥伦比亚签证、仅以休闲、旅游或文化交流为目的的旅客。"],
    employer: ["Valid up to a year; stays of 90 days, extendable by 90 more, and no more than 180 days in any 365. Applied for online on the foreign ministry's form. It doesn't allow work.", "有效期最长一年；每次停留 90 天，可再延 90 天，每 365 天内累计不超过 180 天。在外交部网站在线申请。不得工作。"],
    agency: ["Ministry of Foreign Affairs of Colombia (Cancillería)", "哥伦比亚外交部"], url: CO_V_TUR,
    proof: { quote: "Exclusivamente para actividades de ocio, turismo o interés cultural", read: CO_V_TUR },
    more: [more("90 days, extendable by 90.", "90 天，可延 90 天。", "La permanencia autorizada en el territorio nacional será de 90 días, prorrogable por otros 90 días calendario, continuos o discontinuos.", CO_V_TUR),
      more("Valid up to a year.", "有效期最长一年。", "Vigencia : Hasta un (1) año.", CO_V_TUR),
      more("Applied for on the ministry's online form.", "通过外交部在线表格申请。", "Tramitar el formulario de solicitud de visa en línea dispuesto en el sitio web oficial del Ministerio de Relaciones Exteriores, en: https://tramitesmre.cancilleria.gov.co/tramites/enlinea/solicitarVisa.xhtml", CO_APPLY)] }),
  visit({ id: "pa-tourist", country: "PA", short: "Tourist entry (a stamped visa where the nationality needs one)", name: ["Entering Panama as a tourist", "以游客身份入境巴拿马"],
    who: ["A foreign tourist. Nationalities that need a visa get it stamped at a Panamanian consulate, by appointment through the National Migration Service.", "外国游客。需要签证的国籍须预约后在巴拿马领事馆办理贴签签证（经国家移民局预约）。"],
    employer: ["At the border: a valid passport, the visa if one is needed, a return ticket and the means to pay for the stay. Tourism only.", "入境时须持有效护照、所需签证、返程机票及支付停留费用的经济能力。仅限旅游。"],
    agency: ["Servicio Nacional de Migración, Panama", "巴拿马国家移民局"], url: PA_TOURIST,
    proof: { quote: "Presentar a requerimiento de la autoridad migratoria, su pasaporte o documento de viaje vigente y, en caso de que se requiera, la visa de ingreso vigente.", read: PA_TOURIST },
    more: [more("A return ticket.", "返程机票。", "Contar con pasaje de retorno a su país de origen o residencia, cuando la categoría migratoria lo requiera.", PA_TOURIST),
      more("Means to pay for the stay.", "支付停留费用的经济能力。", "Contar con solvencia económica para sufragar sus gastos mientras permanezca en territorio panameño.", PA_TOURIST),
      more("A stamped visa is booked through the service's consular appointments.", "贴签签证通过移民局的领事预约办理。", "Cita para Visa Estampada en Consulado", PA_TOURIST)] }),
  visit({ id: "do-tourist", country: "DO", short: "Tourist visa (60 days)", name: ["Dominican Republic tourist visa", "多米尼加共和国旅游签证"],
    who: ["A traveller whose nationality needs a visa, applying at the nearest Dominican embassy or consulate. Holders of US, Schengen, Canadian or British permanent residence or a valid multiple-entry visa need only their passport and a tourist card.", "所持国籍需要签证、向最近的多米尼加使领馆申请的旅客。持美国、申根、加拿大或英国永久居留或有效多次入境签证者，仅凭护照和旅游卡即可入境。"],
    employer: ["Single entry for 60 days, or two entries within 60 days; a business visa is 60 days single or a year multiple. The answer takes 10 to 20 working days.", "单次入境 60 天，或 60 天内两次入境；商务签证为单次 60 天或一年多次。审批需 10 至 20 个工作日。"],
    agency: ["Ministry of Foreign Affairs of the Dominican Republic (MIREX)", "多米尼加共和国外交部（MIREX）"], url: DO_VISAS,
    proof: { quote: "VISA DE TURISMO SIMPLE (TS) POR 60 DÍAS UNA ENTRADA O TURISMO MÚLTIPLE (TM) POR 60 DÍAS CON DOS ENTRADAS", read: DO_VISAS },
    more: [more("With US, Schengen, Canadian or British residence or a multiple-entry visa: passport and tourist card only.", "持美国、申根、加拿大或英国居留或多次签证：仅需护照和旅游卡。", "Pueden ingresar solo con pasaporte válido y una Tarjeta de Turismo para fines turísticos.", DO_VISAS),
      more("10 to 20 working days.", "10 至 20 个工作日。", "TIEMPO DE RESPUESTA 10 a 20 días laborables.", DO_VISAS),
      more("Business visa: 60 days single or a year multiple.", "商务签证：单次 60 天或一年多次。", "VISA DE NEGOCIOS SIMPLE (NS) 60 DÍAS UNA ENTRADA O NEGOCIOS MÚLTIPLE (NM) POR UN AÑO VARIAS ENTRADAS", DO_VISAS)] }),
  visit({ id: "tl-tourist-voa", country: "TL", short: "Tourist visa on arrival (30 days)", name: ["Timor-Leste tourist visa, on arrival", "东帝汶旅游落地签证"],
    who: ["A foreign tourist who meets the criteria, at any official border post the Migration Service staffs (or in advance at an embassy).", "符合条件的外国游客，可在移民局驻守的任一官方口岸办理（也可提前在使领馆申请）。"],
    employer: ["30 days, single entry, extendable once by 30 days in Dili; no work, paid or unpaid. Fee US$30 in cash.", "停留 30 天，单次入境，可在帝力延期一次 30 天；不得从事任何有偿或无偿工作。费用 30 美元现金。"],
    agency: ["Migration Service of Timor-Leste", "东帝汶移民局"], url: TL_TOURIST,
    proof: { quote: "The visa may be applied for and obtained on arrival where the criteria for the visa are satisfied.", read: TL_TOURIST },
    fee: { amount: 30, currency: "USD", note: B("Paid in US dollars, cash.", "以美元现金支付。"), proof: { quote: "The fee is US$30, paid in US$ cash", read: TL_TOURIST } },
    more: [more("30 days.", "30 天。", "Stay period 30 days", TL_TOURIST),
      more("No work, paid or unpaid.", "不得从事有偿或无偿工作。", "Holder may not undertake professional activity or employment, paid or unpaid", TL_TOURIST),
      more("Extendable once by 30 days.", "可延期一次 30 天。", "the Tourist Visa may be extended once only, for a further stay period of 30 days.", TL_TOURIST)] }),
  visit({ id: "ss-evisa", country: "SS", short: "e-Visa", name: ["South Sudan e-Visa", "南苏丹电子签证"],
    who: ["A traveller to South Sudan who applies online with an account on the Ministry of Interior's e-visa portal.", "在南苏丹内政部电子签证门户注册账户、在线申请的旅客。"],
    employer: ["The fee is paid by card online; the e-visa PDF is downloaded within 72 hours.", "费用以银行卡在线支付；电子签证 PDF 在 72 小时内可下载。"],
    agency: ["Directorate of Civil Registry, Nationality, Passports and Immigration, South Sudan", "南苏丹民事登记、国籍、护照与移民局"], url: SS_EVISA,
    proof: { quote: "Create an account then fill the visa application form.", read: SS_EVISA },
    more: [more("Pay by card online.", "在线以银行卡付费。", "Pay for your visa application fees using a credit/debit card.", SS_EVISA),
      more("The e-visa comes within 72 hours.", "电子签证 72 小时内签发。", "Download your e-visa PDF from anywhere within 72 hours", SS_EVISA)] }),
  visit({ id: "bz-entry-visa", country: "BZ", short: "Entry visa (single entry, 6 months)", name: ["Belize entry visa", "伯利兹入境签证"],
    who: ["Nationals on the Immigration Department's visa list, China among them. Holders of a valid multiple-entry US, Schengen or Canadian visa, or US or Canadian permanent residence, are exempt for visits up to 30 days.", "伯利兹移民局签证名单所列国家的公民（含中国）。持有效美国、申根或加拿大多次入境签证，或美国、加拿大永久居留者，30 天以内的访问可免签。"],
    employer: ["Single entry, valid six months; a stay past 30 days needs a Visitor's Permit extension. Fees are in Belize dollars: BZ$3,000 single entry for Chinese nationals, BZ$200 for most others.", "单次入境，有效期六个月；停留超过 30 天须办理访客许可延期。费用以伯利兹元计：中国公民单次 3,000 伯利兹元，其他大多数国家 200 伯利兹元。"],
    agency: ["Immigration and Nationality Department, Belize", "伯利兹移民与国籍局"], url: BZ_WHO,
    proof: { quote: "Chile NO 90 days China YES Colombia NO 30 days", read: BZ_WHO },
    fee: { amount: 3000, currency: "BZD", note: B("For Chinese nationals, single entry; BZ$200 for most other nationals.", "中国公民单次入境；其他大多数国家为 200 伯利兹元。"), proof: { quote: "Nationals from the People’s Republic of China Single Entry $3,000.00", read: BZ_FEES } },
    more: [more("Exempt for visits up to 30 days with a US, Schengen or Canadian multiple-entry visa or residence.", "持美国、申根或加拿大多次签证或居留者，30 天以内免签。", "Exemption for Belize Entry Visa for visits not exceeding 30 days.", BZ_WHO),
      more("A valid multiple-entry Schengen visa counts.", "有效申根多次签证适用。", "If you hold a valid multiple entry Schengen visa", BZ_WHO),
      more("Single entry, valid six months.", "单次入境，有效期六个月。", "Single entry visas are valid for 6 months.", BZ_FEES),
      more("BZ$200 for most nationals.", "其他大多数国家 200 伯利兹元。", "All other Nationals Single Entry $200.00", BZ_FEES)] }),
  visit({ id: "cv-ease", country: "CV", short: "EASE pre-registration, or an entry visa for listed countries", name: ["Cabo Verde entry: EASE pre-registration", "佛得角入境：EASE 预登记"],
    who: ["Travellers pre-register online on EASE. Since 1 January 2026, nationals of the countries on the government's list need an entry visa from a Cabo Verde embassy before arrival, transit included.", "旅客须在 EASE 在线预登记。自 2026 年 1 月 1 日起，政府名单所列国家的公民须在抵达前（含过境）向佛得角使馆申请入境签证。"],
    employer: ["For a short visit; arriving without the visa a listed nationality needs means refusal of entry, transit or stopover.", "适用于短期访问；名单所列国籍未持签证抵达将被拒绝入境、过境或中转。"],
    agency: ["Government of Cabo Verde (EASE, the travellers' pre-registration)", "佛得角政府（EASE 旅客预登记）"], url: CV_EASE,
    proof: { quote: "As of January 1, 2026, nationals of the following countries ( see list ) will be required to obtain an entry visa for the national territory and for transit or airport stopovers prior to their arrival in Cabo Verde", read: CV_EASE },
    more: [more("Pre-registration is online.", "在线预登记。", "Travellers Pre-registration", CV_EASE)] }),
  visit({ id: "sb-visitor", country: "SB", short: "Visitor (tourist) entry permit, 3 months", name: ["Solomon Islands visitor entry permit", "所罗门群岛访客入境许可"],
    who: ["A visitor or tourist, applying online on the Immigration Division's eVisa system where their nationality needs it.", "访客或游客；所持国籍需要签证者通过移民局电子签证系统在线申请。"],
    employer: ["Single entry, a stay of up to three months; the visa is valid three months.", "单次入境，最长停留三个月；签证有效期三个月。"],
    agency: ["Immigration Division, Solomon Islands", "所罗门群岛移民局"], url: SB_VISIT,
    proof: { quote: "Visitor Tourist Entry permit for 3 months stay, visa valid for 3 months.", read: SB_VISIT },
    more: [more("Single entry.", "单次入境。", "3 months (single entry) – visa valid for 3 months.", SB_VISIT)] }),
  visit({ id: "bi-entry-visa", country: "BI", short: "Entry visa (online, 1 to 3 months)", name: ["Burundi entry visa, applied for online", "布隆迪入境签证（在线申请）"],
    who: ["A traveller to Burundi. EAC and CEPGL citizens get theirs free; others apply online.", "前往布隆迪的旅客。东非共同体（EAC）和大湖国家经济共同体（CEPGL）公民免费；其他人在线申请。"],
    employer: ["Fill in the form, pay online, then show the emailed application certificate at the point of entry. Multiple entry, US$90 a month for one to three months.", "在线填表并付费，入境时出示电邮收到的签证申请证明。多次入境，每月 90 美元，一至三个月。"],
    agency: ["Commissariat Général des Migrations, Burundi National Police", "布隆迪国家警察移民总署"], url: BI_VISA,
    proof: { quote: "À votre arrivée au CGM, vous présenterez votre certificat de demande de visa au point d'entrée.", read: BI_VISA },
    fee: { amount: 90, currency: "USD", note: B("A month; US$180 for two, US$270 for three.", "每月；两个月 180 美元，三个月 270 美元。"), proof: { quote: "Tarif: 90 USD pour 1 mois Tarif: 180 USD pour 2 mois Tarif: 270 USD pour 3 mois", read: BI_VISA } },
    more: [more("The form is online.", "在线填表。", "Remplir le formulaire de demande de visa de séjour en fournissant toutes les informations requises.", BI_VISA),
      more("The fee is paid online.", "在线付费。", "Effectuez le paiement en ligne des frais de visa.", BI_VISA)] }),
  visit({ id: "jm-cn-waiver", country: "JM", cn: true, short: "Visa waived for tourism (30 days)", name: ["Jamaica's automatic visa waiver for Chinese tourists", "牙买加对中国游客自动免签"],
    who: ["Chinese citizens travelling to Jamaica for tourism.", "以旅游为目的前往牙买加的中国公民。"],
    employer: ["Thirty days, tourism only. Other purposes need a visa from a Jamaican consular post; the immigration officer at the port of entry decides entry.", "30 天，仅限旅游。其他目的须向牙买加领事机构申请签证；入境由口岸移民官最终决定。"],
    agency: ["Ministry of Foreign Affairs and Foreign Trade, Jamaica", "牙买加外交和外贸部"], url: JM_POLICY,
    proof: { quote: "China for example, is a non-OECD country and a major trading partner for Jamaica, receives an automatic waiver of the visa requirement for a period of thirty (30) days for tourism purposes.", read: JM_POLICY },
    more: [more("Otherwise apply at the Jamaican consular post where you live.", "否则须向居住地的牙买加领事机构申请。", "Where a person holds a passport of a country whose nationals require a visa to enter Jamaica, the person must apply for a visa at the Jamaican consular post in the country where he lives or the nearest consular post", JM_VISAS),
      more("Some nationalities get the visa at the port of entry.", "部分国籍可在入境口岸办理签证。", "Nationals of certain countries are able to obtain their visas at the port of entry.", JM_VISAS)] }),
  visit({ id: "ws-visitor-permit", country: "WS", short: "Free visitor permit on arrival (90 days)", name: ["Samoa visitor permit on arrival", "萨摩亚落地访客许可"],
    who: ["Any foreign national without a Samoan temporary residence permit or citizenship, on the arrival card.", "未持萨摩亚临时居留许可或国籍的任何外国人，凭入境卡办理。"],
    employer: ["Free, 90 days, with a return or onward ticket, a passport valid six months, funds and a contact address in Samoa. No work; extend in Apia.", "免费，90 天；须持返程或续程机票、有效期六个月以上的护照、足够资金及在萨联系地址。不得工作；可在阿皮亚延期。"],
    agency: ["Samoa Immigration, Ministry of the Prime Minister and Cabinet", "萨摩亚总理和内阁部移民局"], url: WS_BORDER,
    proof: { quote: "Foreign nationals who do not hold a valid Temporary Resident Permit or Samoan Citizenship will be issued with a free 90 days Visitors Permit upon arrival.", read: WS_BORDER },
    more: [more("Applied for on the arrival card.", "凭入境卡申请。", "Visitors to Samoa can apply for a 90-day Visitor Permit on arrival using the arrival card.", WS_PERMITS),
      more("No work on a visitor permit.", "访客许可不得工作。", "Work is not permitted on a Visitor Permit.", WS_PERMITS)] }),
  visit({ id: "tt-evisa", country: "TT", short: "Multiple-entry eVisa", name: ["Trinidad and Tobago eVisa", "特立尼达和多巴哥电子签证"],
    who: ["A national of a visa-required country visiting for a short stay.", "需要签证的国家公民，短期访问。"],
    employer: ["Multiple entry for the approved stay, applied for and paid fully online (Visa or Mastercard); the eVisa arrives by email.", "在获准停留期内多次入境，全程在线申请并付费（Visa 或万事达卡）；电子签证以电邮发送。"],
    agency: ["Immigration Division, Ministry of National Security, Trinidad and Tobago", "特立尼达和多巴哥国家安全部移民局"], url: TT_EVISA,
    proof: { quote: "For short-term visits to Trinidad and Tobago, eligible foreign nationals from visa-required countries can apply for a Multiple Entry eVisa valid for the duration of their approved stay.", read: TT_EVISA },
    more: [more("Fully online.", "全程在线。", "Applications are fully online, with simple checklists and helpful tools to guide you through every step.", TT_EVISA),
      more("The eVisa comes by email.", "电子签证以电邮发送。", "You’ll receive an email with your eVisa or Student Permit once approved.", TT_EVISA)] }),
  visit({ id: "ag-cn-visa-free", country: "AG", cn: true, short: "Visa-free up to 30 days", name: ["Visa-free entry to Antigua and Barbuda for Chinese citizens", "中国公民免签入境安提瓜和巴布达"],
    who: ["Citizens of China (and Cuba), for travel of up to thirty days.", "中国（及古巴）公民，停留不超过 30 天。"],
    employer: ["A longer stay needs a visa or an extension from the Immigration Department.", "更长停留须办理签证或向移民局申请延期。"],
    agency: ["Department of Immigration, Antigua and Barbuda", "安提瓜和巴布达移民局"], url: AG_EXEMPT,
    proof: { quote: "*Citizens of China and Cuba are exempt from the visa requirements if their travel do not exceed thirty (30) days.", read: AG_EXEMPT } }),
  visit({ id: "ag-evisa", country: "AG", short: "Visa (electronic)", name: ["Antigua and Barbuda visa, applied for electronically", "安提瓜和巴布达签证（电子申请）"],
    who: ["A citizen of a country on none of the Immigration Department's exempt lists.", "不在移民局任何免签名单上的国家公民。"],
    employer: ["Applied for through the Department's electronic visa process.", "通过移民局的电子签证程序申请。"],
    agency: ["Department of Immigration, Antigua and Barbuda", "安提瓜和巴布达移民局"], url: AG_SERVICES,
    proof: { quote: "Citizens of countries which do not appear on any of the above list, require a visa.", read: AG_EXEMPT },
    more: [more("The visa is applied for electronically.", "签证以电子方式申请。", "Electronic Visa Process", AG_SERVICES)] }),
  visit({ id: "sz-evisa", country: "SZ", short: "eVisa", name: ["Eswatini eVisa", "斯威士兰电子签证"],
    who: ["A visitor whose nationality needs a visa for Eswatini, applying online instead of at a mission or on arrival.", "所持国籍需要斯威士兰签证、在线申请（无需前往使馆或落地办理）的访客。"],
    employer: ["The electronic visa is issued online and shown to enter.", "电子签证在线签发，入境时出示。"],
    agency: ["Ministry of Home Affairs, Eswatini", "斯威士兰内政部"], url: SZ_EVISA,
    proof: { quote: "With the eVisa system, visitors can apply for their visa online and receive an electronic visa that they can use to enter the country.", read: SZ_EVISA } }),
  visit({ id: "ls-evisa", country: "LS", short: "Visa through the e-visa system", name: ["Lesotho visa, through the e-visa system", "莱索托签证（电子签证系统）"],
    who: ["Every foreign visitor, except citizens of countries with a visa abolition agreement with Lesotho and of some Commonwealth countries.", "所有外国访客；与莱索托签有免签协定的国家及部分英联邦国家公民除外。"],
    employer: ["Obtained before the visit through the Ministry of Home Affairs' e-visa system, whatever the visa category.", "无论何种签证类别，均须在访问前通过内政部电子签证系统取得。"],
    agency: ["Ministry of Home Affairs, Lesotho", "莱索托内政部"], url: LS_VISA,
    proof: { quote: "Every citizen of a foreign country who wishes to visit the Kingdom of Lesotho on any visa category must first obtain a visa through the Lesotho e-visa system.", read: LS_VISA },
    more: [more("Visa-abolition and some Commonwealth countries are exempt.", "免签协定国家及部分英联邦国家豁免。", "Citizens of countries that have visa abolition agreements with Lesotho and citizens of some Commonwealth countries are exempt from this rule.", LS_VISA)] }),
  visit({ id: "sr-visa-or-card", country: "SR", short: "Visa or tourist card, and the Entry Fee", name: ["Suriname visa or tourist card, with the Entry Fee", "苏里南签证或旅游卡及入境费"],
    who: ["A traveller who needs a visa or a tourist card for Suriname, applied for through the government's e-visa app (VFS Global's system); travellers liable for the Entry Fee pay it there or on arrival.", "需要苏里南签证或旅游卡的旅客，通过政府电子签证应用（VFS Global 系统）申请；须缴入境费者可在应用中或抵达时缴纳。"],
    employer: ["The Entry Fee is USD 50 or EUR 50 since 15 May 2024.", "自 2024 年 5 月 15 日起，入境费为 50 美元或 50 欧元。"],
    agency: ["Ministry of Foreign Affairs, International Business and International Cooperation, Suriname", "苏里南外交、国际商务和国际合作部"], url: SR_APP,
    proof: { quote: "De E-visa applicatie is speciaal ontwikkeld voor reizigers die een visum of toeristenkaart willen aanvragen om naar Suriname af te reizen.", read: SR_APP },
    fee: { amount: 50, currency: "USD", note: B("The Entry Fee (or EUR 50), for travellers required to pay it.", "入境费（或 50 欧元），适用于须缴纳的旅客。"), proof: { quote: "the Government of Suriname has decided to increase the rate of the Entry Fee to USD 50/ Euro 50, effective May 15, 2024.", read: SR_FEE } },
    more: [more("The Entry Fee can be paid in the same app.", "入境费也可在该应用中缴纳。", "Via de applicatie kan ook de vereiste Entry Fee worden betaald.", SR_APP)] }),
  visit({ id: "lr-voa", country: "LR", short: "Visa on arrival, applied for online (USD 102.5)", name: ["Liberia visa on arrival, applied for online", "利比里亚落地签证（在线申请）"],
    who: ["A traveller flying to Liberia from a country with no Liberian embassy; where there is one, the visa is applied for at the embassy instead.", "从没有利比里亚使馆的国家乘飞机前往利比里亚的旅客；有使馆的国家须向使馆申请签证。"],
    employer: ["Applied for and paid online (Visa or Mastercard); the approval, a PDF with a QR code, is valid for entry within three months, and the visa sticker is collected at Roberts International Airport.", "在线申请并付费（Visa 或万事达卡）；批准函（含二维码的 PDF）三个月内入境有效，签证贴纸在罗伯茨国际机场领取。"],
    agency: ["Liberia Immigration Service", "利比里亚移民局"], url: LR_VOA,
    proof: { quote: "Planning a trip to Liberia by plane? Apply for your Visa on Arrival simply from the comfort of your home.", read: LR_VOA },
    fee: { amount: 102.5, currency: "USD", note: B("Non-refundable.", "不予退还。"), proof: { quote: "The Visa on Arrival fee costs USD 102.5 and is non-refundable.", read: LR_VOA } },
    more: [more("Where there is a Liberian embassy, apply there instead.", "有利比里亚使馆的国家须向使馆申请。", "If there is a Liberian embassy in your country, you are required to apply for your visa directly at the embassy and not through this portal.", LR_VOA),
      more("Only at Roberts International Airport.", "仅限罗伯茨国际机场。", "Visa on Arrival is currently available only upon arrival at the Roberts International Airport (ROB) in Monrovia, Liberia.", LR_VOA)] }),
  visit({ id: "bj-evisa", country: "BJ", short: "e-Visa, 30 days single entry (EUR 50)", name: ["Benin e-Visa", "贝宁电子签证"],
    who: ["A visitor to Benin from a country without a visa-exemption agreement with Benin.", "来自与贝宁无互免签证协定国家的访客。"],
    employer: ["Applied for and paid online (3-D Secure card or mobile money); 30 days single or multiple entry, or 90 days multiple entry. Applying at an embassy costs more.", "在线申请并付费（3-D Secure 银行卡或移动支付）；30 天单次或多次入境，或 90 天多次入境。通过使馆申请费用更高。"],
    agency: ["Benin Ministry of the Interior (Directorate of Emigration and Immigration)", "贝宁内政部（移民局）"], url: BJ_EVISA,
    proof: { quote: "Plateforme officielle de demande de visa pour le Bénin", read: BJ_EVISA },
    fee: { amount: 50, currency: "EUR", note: B("30 days, single entry, applied for yourself; 75 EUR for 30 days multiple entry, 100 EUR for 90 days multiple entry (as the portal's fee notice lists them).", "30 天单次入境（自行申请）；30 天多次入境 75 欧元，90 天多次入境 100 欧元（以门户网站收费公告为准）。"), proof: { quote: "e-Visa-30 jours - Entrée Simple : 50 EURO", read: BJ_FEES } },
    more: [more("Processing takes from one hour to 96 hours.", "办理时间为 1 至 96 小时。", "Le traitement peut durer une heure à 96heures", BJ_FAQ)] }),
  visit({ id: "dm-visa-free", country: "DM", short: "Visa-free (3 or 6 months)", name: ["Visa-free entry to Dominica", "免签入境多米尼克"],
    who: ["Nationals of the countries Dominica's government lists: up to six months for the US, several EU states, Commonwealth and CARICOM members; up to three months for China, Japan, South Korea and others.", "多米尼克政府名单所列国家的公民：美国、多个欧盟国家、英联邦和加共体成员国最长 6 个月；中国、日本、韩国等最长 3 个月。"],
    employer: ["Work needs a permit. Commonwealth and CARICOM members are on the six-month list too, though not named one by one here.", "工作须办理许可。英联邦和加共体成员国也在 6 个月名单内，此处未逐一列出。"],
    agency: ["Government of the Commonwealth of Dominica", "多米尼克政府"], url: DM_VISA,
    only: { nationals: [...DM_6, ...DM_3], text: B("Nationals of the countries named on Dominica's visa-exempt lists.", "多米尼克免签名单所列国家的公民。") },
    proof: { quote: "Persons from the following countries wishing to enter into the Commonwealth of Dominica for a period not exceeding three months", read: DM_VISA },
    more: [more("China is on the three-month list.", "中国在 3 个月名单内。", "Norway People's Republic of China Portugal South Korea", DM_VISA),
      more("Commonwealth and CARICOM members: six months.", "英联邦和加共体成员国：6 个月。", "Countries in the Commonwealth of Nations ( Member States of the Commonwealth ) CARICOM member states", DM_VISA),
      more("Any bona fide tourist with a return ticket may be admitted for up to 21 days.", "持返程机票的真实游客可获准停留最长 21 天。", "Any in-transit passenger or bona fide tourist who is in possession of a return ticket and satisfies the Immigration Officer that he/she does not intend to remain in the State for a period exceeding twenty-one days.", DM_VISA)] }),
  visit({ id: "gy-visitor-visa", country: "GY", short: "Visitor visa, applied for online", name: ["Guyana visitor visa (online)", "圭亚那访客签证（在线申请）"],
    who: ["A visitor whose nationality needs a visa for Guyana.", "国籍需要签证才能入境圭亚那的访客。"],
    employer: ["Applied for online with Immigration Support Services (Ministry of Home Affairs), with scans of the passport, a photo, a birth certificate and a letter requesting a visa on arrival.", "通过内政部移民支持服务在线申请，需上传护照、照片、出生证明扫描件及落地签证申请函。"],
    agency: ["Immigration Support Services, Ministry of Home Affairs, Guyana", "圭亚那内政部移民支持服务"], url: GY_VISITOR,
    proof: { quote: "Before filling out this application, gather and be prepared to upload a scanned version of the following documents to facilitate the smooth processing of your Visa Application", read: GY_VISITOR },
    more: [more("A letter requesting a visa on arrival is mandatory.", "须提交落地签证申请函。", "Letter requesting visa on arrival (mandatory)", GY_VISITOR),
      more("Run by the Ministry of Home Affairs.", "由内政部运营。", "© Immigration Support Services | Ministry of Home Affairs", GY_ISS)] }),
  visit({ id: "td-evisa", country: "TD", short: "e-Visa (the only way to get a Chad visa)", name: ["Chad e-Visa", "乍得电子签证"],
    who: ["Every foreigner not exempt from Chad's visa; since May 2026 every visa is applied for on this platform.", "所有不免签的外国人；自 2026 年 5 月起，所有签证均须通过该平台申请。"],
    employer: ["Applied for online at least seven days before entry (no more than 90); the fee is not refundable, and a yellow fever certificate is checked on arrival. Visas issued outside the platform after 21 May 2026 are invalid.", "须在入境前至少 7 天（不超过 90 天）在线申请；费用不予退还，入境时查验黄热病疫苗证明。2026 年 5 月 21 日后在平台外签发的签证无效。"],
    notFor: [...TD_FREE],   // the 22 nationalities on Chad's own exempt list (td-visa-free) need none
    agency: ["Directorate of Emigration and Immigration, Chad", "乍得移民局"], url: TD_EVISA,
    proof: { quote: "Ce site permet à tout étranger non exempté de visa et désireux de visiter la République du Tchad de soumettre sa demande d’e-Visa en ligne.", read: TD_EVISA },
    more: [more("Every visa application is now online only.", "所有签证申请现仅限在线办理。", "toutes les demandes de visa se font désormais exclusivement en ligne via plateforme officielle evisa.td", TD_RATES),
      more("Visas issued outside the platform are invalid.", "平台外签发的签证无效。", "tout visa délivré en dehors de cette plateforme sera considéré comme invalide et ne permettra pas l'entrée sur le territoire national", TD_RATES),
      more("Not refundable.", "不予退还。", "Non, il n’est pas possible de se faire rembourser.", TD_EVISA),
      more("Run by the Director of Immigration.", "由移民局局长主管。", "Directeur de publication : Directeur de l’immigration.", TD_LEGAL)] }),
  visit({ id: "td-visa-free", country: "TD", short: "Visa-free (listed countries)", name: ["Visa-free entry to Chad", "免签入境乍得"],
    who: ["Nationals of the countries on Chad's exempt list, mostly neighbours and West and Central African states, plus Barbados, Dominica, Suriname and a few Pacific states.", "乍得免签名单所列国家的公民，主要为邻国及西非、中非国家，另有巴巴多斯、多米尼克、苏里南及几个太平洋国家。"],
    employer: ["Work or residence needs the matching visa or permit.", "工作或居留须办理相应签证或许可。"],
    agency: ["Directorate of Emigration and Immigration, Chad", "乍得移民局"], url: TD_EVISA,
    only: { nationals: [...TD_FREE], text: B("Nationals of the countries on Chad's visa-exempt list.", "乍得免签名单所列国家的公民。") },
    proof: { quote: "Si vous êtes un ressortissant d'un des pays figurant dans la liste ci-contre, vous êtes exempté de visa pour entrer en République du Tchad.", read: TD_EVISA },
    more: [more("The list includes Cameroon, Nigeria and Niger.", "名单包括喀麦隆、尼日利亚和尼日尔。", "Micronésie Niger Nigéria République centrafricaine", TD_EVISA)] }),
  visit({ id: "md-evisa", country: "MD", short: "e-Visa from the foreign ministry", name: ["Moldova e-Visa", "摩尔多瓦电子签证"],
    who: ["Nationals of the countries on Moldova's visa list, China among them, who don't hold one of the visas or residence permits that exempt them.", "摩尔多瓦签证名单所列国家（含中国）的公民，且未持有可免签的签证或居留许可。"],
    employer: ["Applied for online with the Ministry of Foreign Affairs; some nationalities also need an invitation from the General Inspectorate for Migration.", "通过外交部在线申请；部分国家的公民还需移民总局签发的邀请函。"],
    agency: ["Ministry of Foreign Affairs of the Republic of Moldova", "摩尔多瓦外交部"], url: MD_EVISA,
    // only the passports on Moldova's own visa list: an American, a Briton or a German is on its visa-free list instead
    only: { nationals: [...MD_VISA_LIST], text: B("Only the nationalities on Moldova's visa list; Americans, Europeans and others on its visa-free list don't need one.", "仅限摩尔多瓦签证名单所列国籍；美国、欧洲等免签名单所列国籍无需签证。") },
    proof: { quote: "Republica Populară Chineză2", read: MD_VISA },
    more: [more("Moldova's own list of the nationalities that need a visa.", "摩尔多瓦官方的需签证国籍名单。", "Lista străinilor care au obligația deținerii unei vize la intrarea, ieșirea și tranzitarea teritoriului Republicii Moldova", MD_VISA),
      more("The e-Visa portal is the foreign ministry's own.", "电子签证门户由外交部运营。", "MINISTERUL AFACERILOR EXTERNE AL REPUBLICII MOLDOVA", MD_EVISA)] }),
  visit({ id: "md-cn-with-schengen", cn: true, country: "MD", short: "Visa-free with a Schengen, UK, US or Canada visa", name: ["Moldova visa-free with an EU, Schengen, UK, US or Canada visa", "持欧盟、申根、英国、美国或加拿大签证免签入境摩尔多瓦"],
    who: ["Chinese citizens holding a valid visa (not a transit visa) or residence permit from an EU or Schengen state, the UK, the US or Canada.", "持有欧盟或申根国家、英国、美国或加拿大有效签证（过境签证除外）或居留许可的中国公民。"],
    employer: ["Visa-free while that visa or permit stays valid; otherwise the e-Visa.", "在该签证或许可有效期内免签；否则须办理电子签证。"],
    agency: ["Ministry of Foreign Affairs of the Republic of Moldova", "摩尔多瓦外交部"], url: MD_VISA,
    proof: { quote: "2 Cu excepția titularilor de permis de ședere sau de viză valabilă (exceptând viza de tranzit), eliberate de unul dintre statele membre ale Uniunii Europene sau de unul dintre statele părți ale Acordului Schengen, de Regatul Unit al Marii Britanii și Irlandei de Nord, Statele Unite ale Americii, Canada, care pot călători în Republica Moldova pe perioada valabilității acestora.", read: MD_VISA },
    more: [more("China carries that footnote on Moldova's visa list.", "中国在摩尔多瓦签证名单上带有该注释。", "Republica Populară Chineză2", MD_VISA)] }),
  visit({ id: "md-hk-mo-visa-free", country: "MD", short: "Visa-free (Hong Kong and Macao passports)", name: ["Visa-free entry to Moldova for Hong Kong and Macao passports", "香港、澳门特区护照免签入境摩尔多瓦"],
    who: ["Holders of a Hong Kong SAR or Macao SAR passport.", "香港特区或澳门特区护照持有人。"],
    employer: ["Other Hong Kong or Macao travel documents don't qualify.", "其他香港或澳门旅行证件不适用。"],
    agency: ["Ministry of Foreign Affairs of the Republic of Moldova", "摩尔多瓦外交部"], url: MD_VISA,
    only: { nationals: ["HK", "MO"], text: B("Hong Kong SAR and Macao SAR passport holders.", "香港特区和澳门特区护照持有人。") },
    proof: { quote: "Scutirea de obligativitatea deținerii unei vize se aplică numai titularilor unui paşaport al Regiunii administrative speciale Hong Kong", read: MD_VISA },
    more: [more("Macao too.", "澳门同样适用。", "Scutirea de obligativitatea deținerii unei vize se aplică numai titularilor unui paşaport al Regiunii administrative speciale Macao", MD_VISA)] }),
  visit({ id: "bf-short-stay", country: "BF", short: "Short-stay visa, up to 90 days (66,000 F CFA tourist)", name: ["Burkina Faso short-stay visa", "布基纳法索短期签证"],
    who: ["Any foreigner coming to Burkina Faso for tourism, business or a family visit who isn't exempt.", "前往布基纳法索旅游、商务或探亲且不免签的外国人。"],
    employer: ["Valid up to 90 days, one or several entries; applied for online or at an embassy, with a medical certificate, health insurance and, for tourism, a hotel booking of at least three nights. Work needs the labour minister's authorisation.", "有效期最长 90 天，单次或多次入境；在线或向使馆申请，须提交体检证明、医疗保险，旅游签证还须至少三晚的酒店预订。工作须经劳动部长事先批准。"],
    agency: ["Ministry of Security, National Police (Burkina Faso)", "布基纳法索安全部国家警察总局"], url: BF_SHORT,
    proof: { quote: "Il est accordé à tout étranger qui vient au Burkina Faso pour des raisons de tourisme, d’affaires ou de visite de famille.", read: BF_SHORT },
    fee: { amount: 66000, currency: "XOF", note: B("Tourist visa, single or multiple entry; a business visa is 99,000 single entry or 132,500 multiple.", "旅游签证，单次或多次入境；商务签证单次 99,000、多次 132,500。"), proof: { quote: "Visa Tourisme 66 000 66 000", read: BF_SHORT } },
    more: [more("Business visa fees.", "商务签证费用。", "Visa Affaires 99 000 132 500", BF_SHORT),
      more("Tourists need a hotel booking of at least three nights.", "游客须有至少三晚的酒店预订。", "attestation de réservation d’hébergement d’un hôtel burkinabè d’au moins trois (03) nuitées", BF_SHORT),
      more("The site is the national police's.", "该网站由国家警察总局运营。", "Ministère de la Sécurité / Direction Générale de la Police Nationale", BF_CONTACT)] }),
  visit({ id: "bt-visa", country: "BT", short: "Visa online (US$40) plus the SDF of US$100 a day", name: ["Bhutan tourist visa", "不丹旅游签证"],
    who: ["Every visitor except those from India, Bangladesh and the Maldives, who follow a permit process instead.", "除印度、孟加拉国和马尔代夫以外的所有访客（这三国适用许可程序）。"],
    employer: ["Applied for online (or through a tour operator or hotel) with a passport scan and photo; the Sustainable Development Fee for every night is paid with the application, and it is reviewed within five working days.", "在线申请（或由旅行社、酒店代办），提交护照扫描件和照片；申请时须缴纳每晚的可持续发展费，五个工作日内审核。"],
    agency: ["Department of Tourism, Bhutan", "不丹旅游局"], url: BT_VISA,
    proof: { quote: "All visitors require a visa before travelling to Bhutan (except those from India, Bangladesh and the Maldives, for whom the relevant processes and fees are outlined separately below).", read: BT_VISA },
    fee: { amount: 40, currency: "USD", note: B("Non-refundable application fee; the Sustainable Development Fee of US$100 per adult per day is paid on top.", "不予退还的申请费；另须缴纳每位成人每天 100 美元的可持续发展费。"), proof: { quote: "A non-refundable, one-off visa application fee of US$40 is also payable.", read: BT_VISA } },
    more: [more("Sustainable Development Fee: US$100 a day per adult.", "可持续发展费：每位成人每天 100 美元。", "you will be required to pay the Sustainable Development Fee (SDF) of US$100 per day (per adult; concessionary rates apply for children)", BT_VISA),
      more("Reviewed within five working days.", "五个工作日内审核。", "Once submitted, it will be reviewed within five working days.", BT_VISA),
      more("The site is the Department of Tourism's.", "该网站由不丹旅游局运营。", "The Department of Tourism takes personal information security seriously", BT_PRIVACY)] }),
  visit({ id: "tm-visa", country: "TM", short: "Visa from a mission or at Ashgabat airport (US$40 a month)", name: ["Turkmenistan visa", "土库曼斯坦签证"],
    who: ["A foreign visitor to Turkmenistan; citizens of states with bilateral agreements may follow a different procedure.", "前往土库曼斯坦的外国访客；与土库曼斯坦有双边协定国家的公民可适用不同程序。"],
    employer: ["Issued by a Turkmen mission or at Ashgabat international airport (US$50 more there), usually within 10 calendar days; a cost-recovery charge is added, and urgent issue costs double.", "由土库曼斯坦驻外使领馆或在阿什哈巴德国际机场签发（机场另收 50 美元），通常 10 个日历日内办结；另收成本补偿费，加急费用翻倍。"],
    agency: ["Ministry of Foreign Affairs of Turkmenistan (consular service)", "土库曼斯坦外交部领事司"], url: TM_CONSULAR,
    proof: { quote: "For registration and issuance of visas, the legislation of Turkmenistan provides for the following consular fees", read: TM_CONSULAR },
    fee: { amount: 40, currency: "USD", note: B("Single entry up to one month (20 up to 10 days, 30 up to 20 days, then 30 a month); a cost-recovery charge is added.", "单次入境一个月以内（10 天内 20、20 天内 30，此后每月 30）；另收成本补偿费。"), proof: { quote: "up to 1 month - 40 USD", read: TM_CONSULAR } },
    more: [more("US$50 more at Ashgabat airport.", "在阿什哈巴德机场签发另收 50 美元。", "For the issuance of visas at the international airport of Ashgabat, an additional charge is 50 US dollars.", TM_CONSULAR),
      more("Within 10 calendar days.", "10 个日历日内办结。", "Consular actions are carried out within 10 calendar days from the moment the documents are received by the institution that performs them.", TM_CONSULAR)] }),
  visit({ id: "so-etas", country: "SO", short: "E-Visa / ETAS, applied for online before travel", name: ["Somalia e-Visa (ETAS)", "索马里电子签证（ETAS）"],
    who: ["Every foreign national travelling to Somalia, since 1 September 2025.", "自 2025 年 9 月 1 日起，所有前往索马里的外国人。"],
    employer: ["Applied for on the official portal etas.gov.so with the required documents; the approval comes electronically and is shown on arrival. The passport needs at least six months' validity.", "在官方门户 etas.gov.so 提交申请及所需文件；批准以电子方式发放，入境时出示。护照有效期须至少 6 个月。"],
    agency: ["Immigration and Citizenship Agency, Federal Government of Somalia", "索马里联邦政府移民和公民身份局"], url: SO_ETAS,
    proof: { quote: "Effective 1 September 2025, all foreign nationals wishing to travel to Somalia are required to apply for their entry authorisation online, in advance of their journey.", read: SO_ETAS },
    more: [more("Apply only at etas.gov.so.", "仅在 etas.gov.so 申请。", "Applications are submitted through the official portal at etas.gov.so, where applicants can complete their details, upload the required documents, and receive their authorisation electronically.", SO_ETAS),
      more("Keep the approval to show on arrival.", "保留批准文件以便入境时出示。", "to keep a copy of their approved authorisation for presentation on arrival", SO_ETAS),
      more("Passport valid six months.", "护照有效期至少 6 个月。", "Valid passport (minimum 6 months validity)", SO_SERVICES)] }),
  visit({ id: "nr-visa", country: "NR", short: "Visa requested by email to Nauru Immigration", name: ["Nauru visa", "瑙鲁签证"],
    who: ["A visitor to Nauru; every visa starts with an email request to Nauru Immigration.", "前往瑙鲁的访客；所有签证均须先通过电子邮件向瑙鲁移民局申请。"],
    employer: ["Send the visa application form, a scan of the passport's details page and a letter from the employer stating the reason for the trip; at the airport, immigration keeps the passport for processing and returns it later that day or the next morning. Media visas cost AUD 8,000, non-refundable.", "须提交签证申请表、护照资料页扫描件及雇主出具的出行事由信；抵达机场时移民官员会暂扣护照办理，当天晚些时候或次日上午归还。媒体签证费 8,000 澳元，不予退还。"],
    agency: ["Nauru Immigration, Government of the Republic of Nauru", "瑙鲁共和国政府移民局"], url: NR_VISA,
    proof: { quote: "For all visa applications including for visiting media personnel, an email request to enter Naoero should be sent to Naoero Immigration.", read: NR_VISA },
    more: [more("Documents to send.", "需提交的文件。", "Required documents for visa application: A completed visa application form, scanned copy of passport/details page, letter from employer stating reason for trip", NR_VISA),
      more("Media visas cost AUD 8,000.", "媒体签证费 8,000 澳元。", "for media visa applications the payment of the AUD$8000 media visa application fee", NR_VISA),
      more("The passport is held for processing on arrival.", "抵达时护照会被暂扣办理。", "immigration officials at the airport will take your passport upon arrival for processing at the office and will be returned later in the day or the following morning", NR_VISA)] }),
  visit({ id: "to-visa", country: "TO", short: "Visa from an embassy, or on arrival by nationality", name: ["Tonga visitor visa", "汤加访客签证"],
    who: ["A visitor to Tonga who isn't visa-exempt (Australia, New Zealand, the UK and most Pacific Island nations are); some nationalities can get the visa on arrival.", "不免签的汤加访客（澳大利亚、新西兰、英国及大多数太平洋岛国免签）；部分国籍可办理落地签。"],
    employer: ["Applied for at the nearest Tongan embassy or consulate with the passport, the application form and documents for the purpose of the trip; it usually takes several days.", "向最近的汤加使领馆提交护照、申请表及与出行目的相关的材料；通常需数日。"],
    agency: ["Ministry of Foreign Affairs, Government of Tonga", "汤加外交部"], url: TO_MFA,
    proof: { quote: "Visitors can apply for a visa by submitting their application through the nearest Tongan embassy or consulate.", read: TO_MFA },
    more: [more("Visa on arrival for some nationalities.", "部分国籍可办理落地签。", "Some visitors can obtain a visa on arrival at Tonga’s main ports of entry. However, eligibility for this service depends on the visitor’s nationality and the duration of their stay.", TO_MFA),
      more("Exempt: Australia, New Zealand, the UK and most Pacific Island nations.", "免签：澳大利亚、新西兰、英国及大多数太平洋岛国。", "These include countries such as Australia, New Zealand, United Kingdom, and most Pacific Island nations.", TO_MFA),
      more("Allow several days.", "需预留数日。", "The visa process usually takes several days, so early application is advised.", TO_MFA)] }),
  visit({ id: "cg-visa", country: "CG", short: "Tourist or business visa from an embassy", name: ["Republic of the Congo visa", "刚果（布）签证"],
    who: ["Most travellers to the Republic of the Congo (Brazzaville).", "前往刚果共和国（布拉柴维尔）的大多数旅客。"],
    employer: ["Applied for at the nearest Congolese embassy or consulate, usually with a valid passport, a photo, an invitation letter and a hotel or lodging booking; a yellow fever vaccination is recommended.", "向最近的刚果使领馆申请，通常需有效护照、照片、邀请函及酒店或住宿预订；建议接种黄热病疫苗。"],
    agency: ["Ministry of Foreign Affairs, Republic of the Congo", "刚果共和国外交部"], url: CG_VISA,
    proof: { quote: "La plupart des voyageurs ont besoin d'un visa pour entrer en République du Congo.", read: CG_VISA },
    more: [more("Apply at the nearest embassy or consulate.", "向最近的使领馆申请。", "Vous pouvez demander un visa touristique ou un visa d'affaires auprès de l'ambassade ou du consulat congolais le plus proche.", CG_VISA),
      more("Documents.", "所需文件。", "Les documents nécessaires pour la demande de visa incluent généralement un passeport valide, une photo d'identité, une lettre d'invitation et une preuve de réservation d'hôtel ou de logement.", CG_VISA),
      more("Yellow fever vaccination recommended.", "建议接种黄热病疫苗。", "Il est recommandé de se faire vacciner contre la fièvre jaune et de se munir d'un carnet de vaccination avant de voyager en République du Congo.", CG_VISA)] }),
  visit({ id: "gd-cn-visa-free", cn: true, country: "GD", short: "Visa-free for 30 days", name: ["Visa-free entry to Grenada for Chinese citizens", "中国公民免签入境格林纳达"],
    who: ["Chinese citizens visiting Grenada for up to 30 days.", "赴格林纳达停留不超过 30 天的中国公民。"],
    employer: ["Longer stays, work or study need the matching visa; cruise passengers of any nationality staying under 24 hours need no visa. From the Grenada embassy in Beijing.", "更长停留、工作或学习须办理相应签证；任何国籍的邮轮乘客停留不足 24 小时无需签证。来源为格林纳达驻华大使馆。"],
    agency: ["Ministry of Foreign Affairs of Grenada (Embassy in Beijing)", "格林纳达外交部（驻华大使馆）"], url: GD_WHO,
    proof: { quote: "Citizens of the People’s Republic of China holding a valid Chinese passport do not need a visa for visits to Grenada not exceeding 30 days.", read: GD_CONSULAR },
    more: [more("The embassy's full visa list says the same (updated February 2021).", "大使馆完整签证名单内容相同（2021 年 2 月更新）。", "China No Visa required (30 days)", GD_LIST),
      more("It goes by citizenship, not residence: permanent residents of China who aren't Chinese citizens follow their own nationality's rule.", "以国籍而非居住地为准：非中国公民的中国永久居民按其本国国籍规定办理。", "Visa requirements for travel to Grenada are determined by your country of citizenship, not by your country of residence.", GD_CONSULAR),
      more("Cruise passengers under 24 hours need no visa.", "邮轮乘客停留不足 24 小时无需签证。", "Cruise ship passengers of any nationality who intend to remain on the island of Grenada for less than twenty–four (24) hours do not require a visa to enter Grenada.", GD_WHO)] }),
  // 2026-12-20: Cyprus, Ireland and Costa Rica, the three the "read when you order" list had that their own governments state plainly
  visit({ id: "cy-short-stay", country: "CY", short: "Short-stay visa (Category C), 90 days in 6 months", name: ["Cyprus short-stay visa (Category C)", "塞浦路斯短期签证（C 类）"],
    who: ["A foreign national who needs a visa for Cyprus, travelling for tourism, business or a visit, not to settle.", "需要签证前往塞浦路斯、以旅游、商务或探访为目的而非移民的外国人。"],
    employer: ["At most 90 days within six months. Cyprus isn't in Schengen yet, so it issues its own visa: a Schengen visa doesn't stand in for it unless the ministry's list says so.", "六个月内最多 90 天。塞浦路斯尚未加入申根，自行签发签证：除非外交部名单另有说明，申根签证不能替代。"],
    agency: ["Ministry of Foreign Affairs of the Republic of Cyprus (its embassies and consulates)", "塞浦路斯共和国外交部（驻外使领馆）"], url: CY_TYPES,
    proof: { quote: "This visa entitles foreign nationals to enter the territory of the Republic of Cyprus, for reasons other than immigration, for a max period of 90 days within 6 months.", read: CY_TYPES },
    more: [more("Frequent visitors can be given a multiple-entry visa for up to five years.", "经常往来者可获最长五年的多次入境签证。", "Multiple entry Visas (up to 5 years) are granted to third country nationals who provide proof of frequent visits", CY_TYPES)] }),
  visit({ id: "ie-short-stay-c", country: "IE", short: "Short Stay 'C' visa, 90 days or less", name: ["Ireland Short Stay 'C' visa (tourist or business)", "爱尔兰短期 C 类签证（旅游或商务）"],
    who: ["A visa-required national visiting Ireland for 90 days or less, for a holiday, a visit or business.", "需签证国家的公民，赴爱尔兰旅游、探访或商务，停留 90 天或以内。"],
    employer: ["Applied for online, then the documents go to the embassy or visa office. Ireland keeps its own visa: a UK or Schengen visa doesn't cover it.", "在线申请，再将材料递交使馆或签证中心。爱尔兰实行本国签证：英国或申根签证不适用。"],
    agency: ["Department of Foreign Affairs and the Irish Immigration Service", "爱尔兰外交部及爱尔兰移民局"], url: IE_VISAS,
    proof: { quote: "If you are a Visa-required national and you would like to visit Ireland for 90 days or less, you will need to apply for a Short Stay ‘C’ Tourist Visa.", read: IE_VISAS },
    more: [more("A business trip of 14 days or less, for meetings or contracts, takes the Short Stay 'C' Business visa.", "14 天或以内的商务出行（会议、签约）办理短期 C 类商务签证。", "If you are a visa-required national and coming to Ireland to attend meetings, negotiate or sign agreements or contracts", IE_VISAS),
      more("Applied for online, on AVATS.", "通过 AVATS 在线申请。", "Use the Automated Visa Application and Tracking System (AVATS) to apply for your visa online.", IE_VISAS)] }),
  visit({ id: "cr-tourist-entry", country: "CR", short: "Tourist entry by group: up to 180 days for the first", name: ["Costa Rica tourist entry, by nationality group", "哥斯达黎加旅游入境（按国籍分组）"],
    who: ["Every tourist, under the General Immigration and Aliens Act: how long you may stay depends on your nationality's group.", "所有游客，依据《移民与外国人法》：可停留时长取决于国籍所在分组。"],
    employer: ["First group up to 180 days, not extendable; second group up to 30 days; third and fourth groups up to 30 days, extendable. Which group a passport is in is on the immigration directorate's list.", "第一组最长 180 天，不可延期；第二组最长 30 天；第三、四组最长 30 天，可延期。护照所属分组见移民局名单。"],
    agency: ["Dirección General de Migración y Extranjería (as published by the Costa Rica Tourism Board)", "哥斯达黎加移民与外国人管理总局（哥斯达黎加旅游局公布）"], url: CR_ENTRY,
    proof: { quote: "Countries in the first group: up to 180 calendar days, non-extendable", read: CR_ENTRY },
    more: [more("Second group: up to 30 days.", "第二组：最长 30 天。", "Countries in the second group: up to 30 calendar days", CR_ENTRY),
      more("Third group: up to 30 days, extendable.", "第三组：最长 30 天，可延期。", "Countries in the third group: up to 30 calendar days, extendable", CR_ENTRY),
      more("Every tourist goes through the immigration process of the General Immigration and Aliens Act.", "所有游客均须按《移民与外国人法》办理入境手续。", "All tourists must comply with the immigration processes established in the General Immigration and Aliens Act", CR_ENTRY)] }),
  visit({ id: "kr-k-eta", country: "KR", short: "K-ETA travel authorization, before flying", name: ["Korea Electronic Travel Authorization (K-ETA)", "韩国电子旅行许可（K-ETA）"],
    who: ["A national of a visa waiver or designated visa-free country, visiting South Korea for tourism or a temporary visit of up to 90 days.", "免签协定国家或指定免签国家的公民，赴韩旅游或临时访问不超过 90 天。"],
    employer: ["Obtained online before boarding (k-eta.go.kr is the government's only site). Some visa-free nationalities are temporarily exempt: the K-ETA site lists them. Everyone else applies for a visa at a Korean mission.", "登机前在线取得（k-eta.go.kr 为政府唯一官网）。部分免签国家暂时豁免，名单见 K-ETA 官网。其他人须向韩国使领馆申请签证。"],
    agency: ["Ministry of Justice, Korea Immigration Service (as stated by the Ministry of Foreign Affairs)", "韩国法务部出入境管理局（据外交部）"], url: KR_KETA,
    proof: { quote: "Nationals of visa waiver countries and designated visa-free countries must obtain K-ETA (Electronic Travel Authorization) before entering The Republic of Korea as long as the purpose of their visit is tourism or temporary visit up to 90 days", read: KR_KETA },
    more: [more("Some of those countries are temporarily exempt.", "其中部分国家暂时豁免。", "There are [temporary] K-ETA exempt countries among the visa waiver countries and visa-free countries mentioned above.", KR_KETA)] }),
];

/** Work routes where Chinese companies send staff (2026-12-04), each from the government's own page or law. */
export const WORLD_WORK: VisaRoute[] = [
  { id: "th-non-b-work-permit", country: "TH", short: "Non-Immigrant B visa + work permit", name: B("Non-Immigrant Visa B and a work permit", "非移民 B 类签证及工作许可"), kind: "skilled",
    who: B("A foreigner coming to Thailand to work or do business.", "赴泰国工作或经商的外国人。"),
    employer: B("The employer in Thailand files Form WP3 for the work permit; the employee gets the Non-Immigrant B visa at a Thai embassy, and may not start work until the permit is granted.", "泰国雇主为其提交 WP3 表申请工作许可；员工在泰国使领馆办理非移民 B 类签证，获批工作许可前不得开始工作。"),
    agency: B("Ministry of Foreign Affairs (the visa) and the Department of Employment or the BOI (the work permit), Thailand", "泰国外交部（签证）及就业厅或投资促进委员会（工作许可）"), url: TH_B,
    proof: { quote: "Holder of this type of visa wishing to work in Thailand must be granted a work permit before starting work.", read: TH_B },
    more: [{ text: B("Every foreigner working in Thailand needs a work permit before starting.", "在泰国工作的外国人开始工作前均须取得工作许可。"), proof: { quote: "The Act requires that any foreigner working in Thailand must obtain a work permit before beginning work.", read: TH_OSOS } }],
    fee: { amount: 2000, currency: "THB", note: B("Single entry, three months; 5,000 baht for multiple entries over a year. The work permit has its own fee.", "单次入境，有效期三个月；一年多次入境为 5,000 泰铢。工作许可另行收费。"),
      proof: { quote: "The visa fee is 2,000 Baht for single-entry with three-month validity and 5,000 Baht for multiple entries with one-year validity.", read: TH_B } } },
  { id: "vn-work-permit", country: "VN", short: "Work permit (Decree 219/2025)", name: B("Work permit for a foreign worker (Decree 219/2025/ND-CP)", "外国劳动者工作许可（第 219/2025/ND-CP 号议定）"), kind: "skilled",
    who: B("A foreigner working in Vietnam under a labour contract, among the forms the decree lists.", "依劳动合同等议定所列形式在越南工作的外国人。"),
    employer: B("The employer applies for the work permit (Decree 219, Article 18) to the provincial People's Committee, then signs a written labour contract before the start date.", "由雇主依第 219 号议定第 18 条向省级人民委员会申请工作许可，并在预定开工日前签订书面劳动合同。"),
    agency: B("Provincial People's Committee, under the Ministry of Home Affairs, Vietnam", "越南省级人民委员会（内务部主管）"), url: VN_DECREE,
    proof: { quote: "người sử dụng lao động nước ngoài thực hiện thủ tục đề nghị cấp giấy phép lao động được quy định tại Điều 18 Nghị định số 219/2025/NĐ-CP", read: VN_QA },
    more: [
      { text: B("The provincial People's Committee issues, extends and revokes work permits.", "工作许可由省级人民委员会签发、延期和吊销。"), proof: { quote: "Nghị định đã phân cấp, phân quyền cho UBND cấp có thẩm quyền cấp, cấp lại, gia hạn, thu hồi giấy phép lao động", read: VN_UBND } },
      { text: B("The decree governs foreign workers in Vietnam.", "该议定规范在越南工作的外国劳动者。"), proof: { quote: "Quy định về người lao động nước ngoài làm việc tại Việt Nam", read: VN_DECREE } },
    ] },
  { id: "kz-foreign-labour-permit", country: "KZ", short: "Permit to hire foreign labour + C3 visa", name: B("Employer's permit to hire foreign labour, and the C3 work visa", "雇主外籍劳务许可及 C3 工作签证"), kind: "skilled",
    who: B("A foreign employee hired by a company in Kazakhstan, within the quota.", "在配额内受雇于哈萨克斯坦企业的外籍员工。"),
    employer: B("The employer applies to the local executive body where the work is, through egov.kz; the permit then backs the employee's C3 visa. Quota requests are due by 1 October for the next year.", "雇主通过 egov.kz 向工作地地方执行机构申请许可，凭此办理员工的 C3 签证。次年配额须在 10 月 1 日前申请。"),
    agency: B("Local executive bodies (akimats), under the Law on Population Migration", "地方执行机构（州市政府），依据《人口迁移法》"), url: KZ_INVEST,
    proof: { quote: "Foreign labor is attracted by employers to carry out labor activities in the Republic of Kazakhstan on the basis of permissions for the recruitment of foreign labor, issued by local executive bodies of the relevant administrative-territorial units.", read: KZ_INVEST },
    more: [
      { text: B("The C3 work visa needs the local executive body's permit.", "C3 工作签证须凭地方执行机构的许可办理。"), proof: { quote: "In order to obtain a labor visa of category C3, it is necessary to submit a permit to attract foreign labor from the local executive body at the place of work of the IRS.", read: KZ_FAQ } },
      { text: B("The employer applies where the employees will work.", "雇主须向员工工作地的机构申请。"), proof: { quote: "the employer shall submit an application to the local executive body at the place of employment of foreign workers", read: KZ_MIG } },
    ] },
  { id: "tr-work-permit", country: "TR", short: "Work permit (Law 6735)", name: B("Work permit under the International Labour Force Law (No. 6735)", "工作许可（第 6735 号《国际劳动力法》）"), kind: "skilled",
    who: B("A foreigner who will work in Türkiye.", "将在土耳其工作的外国人。"),
    employer: B("The application goes to the Ministry from inside Türkiye, or through a Turkish embassy or consulate abroad; an authorised intermediary may file it.", "在土耳其境内直接向劳动和社会保障部申请，或在境外通过土耳其使领馆申请；也可由授权中介机构提交。"),
    agency: B("Ministry of Labour and Social Security, Türkiye", "土耳其劳动和社会保障部"), url: TR_LAW,
    proof: { quote: "Bu Kanun kapsamında yer alan yabancıların çalışma izni olmaksızın Türkiye’de çalışmaları veya çalıştırılmaları yasaktır.", read: TR_LAW },
    more: [{ text: B("Applications go to the Ministry in Türkiye, or to a Turkish embassy or consulate abroad.", "在境内向劳动部申请，在境外向土耳其使领馆申请。"), proof: { quote: "Çalışma izni başvuruları yurt içinde doğrudan Bakanlığa, yurt dışında yabancının vatandaşı olduğu veya yasal olarak bulunduğu ülkedeki Türkiye Cumhuriyeti büyükelçilikleri veya başkonsolosluklarına yapılır.", read: TR_LAW } }] },
  { id: "rs-single-permit", country: "RS", short: "Visa D for employment / single permit", name: B("Visa D for employment, or the single residence and work permit", "就业 D 类签证或居留工作单一许可"), kind: "skilled",
    who: B("A foreigner coming to work in Serbia.", "赴塞尔维亚工作的外国人。"),
    employer: B("The employer can apply on the worker's behalf, online on welcometoserbia.gov.rs.", "雇主可代员工在 welcometoserbia.gov.rs 在线申请。"),
    agency: B("Government of Serbia (Ministry of Interior and the National Employment Service), through welcometoserbia.gov.rs", "塞尔维亚政府（内务部及国家就业服务局），通过 welcometoserbia.gov.rs"), url: RS_WORK,
    proof: { quote: "In order to work in Serbia, you must have an appropriate visa D issued on the basis of employment or a temporary residence and and work permit.", read: RS_WORK },
    more: [{ text: B("The employer may file the single permit for the worker.", "雇主可为员工申请单一许可。"), proof: { quote: "the request for the issuance of a single residence and work permit can be submitted by the foreign citizen as well as by the employer on behalf of the foreign citizen", read: RS_SINGLE } }] },
  { id: "sa-work-visa", country: "SA", short: "Work visa (Qiwa)", name: B("Work visa issued through Qiwa", "通过 Qiwa 平台签发的工作签证"), kind: "skilled",
    who: B("A foreign worker hired by a company in Saudi Arabia, on a permanent or temporary work visa.", "受雇于沙特企业的外籍员工，持长期或临时工作签证。"),
    employer: B("The employer issues the visa from its Qiwa business account (Services, then Instant Work Visas under Employee Recruitment); the employer must meet the Ministry's conditions.", "雇主在其 Qiwa 企业账户中（服务 > 员工招聘 > 即时工作签证）申请签证；雇主须符合人力资源部的条件。"),
    agency: B("Ministry of Human Resources and Social Development, Saudi Arabia (Qiwa)", "沙特人力资源和社会发展部（Qiwa 平台）"), url: SA_QIWA,
    proof: { quote: "Through the Qiwa platform, you can Electronically and efficiently issue permanent visas, temporary visas, and temporary work visas for Hajj and Umrah services.", read: SA_QIWA },
    more: [{ text: B("In Qiwa: Instant Work Visas, under Employee Recruitment.", "在 Qiwa 中：员工招聘 > 即时工作签证。"), proof: { quote: "Select Instant Work Visas under the \"Employee Recruitment\" section.", read: SA_QIWA } }] },
  { id: "om-work-visa", country: "OM", short: "Work visa", name: B("Work visa", "工作签证"), kind: "skilled",
    who: B("A foreigner coming to Oman for employment.", "赴阿曼就业的外国人。"),
    employer: B("The employer requests it and is responsible for the worker; it needs a labour permit from the Ministry of Labour (Manpower) unless a government body invites the worker. Valid for two years, multiple entry.", "由雇主申请并负责；除政府机构邀请外，须持劳动部签发的劳工许可。有效期两年，多次入境。"),
    agency: B("Royal Oman Police (the visa) and the Ministry of Labour (the labour permit)", "阿曼皇家警察（签证）及劳动部（劳工许可）"), url: OM_WORK,
    proof: { quote: "It is granted at the request and on the responsibility of an employer to a foreigner who is coming to Oman for employment.", read: OM_WORK },
    more: [{ text: B("A labour permit is needed unless a government body invites the worker.", "除政府机构邀请外，须持劳工许可。"), proof: { quote: "Unless the foreigner is invited by a government organization a labour permit from the Ministry of Manpower is needed.", read: OM_WORK } }] },
  { id: "uz-work-permit", country: "UZ", short: "Work visa with a labour permit", name: B("Work visa backed by the right to work", "凭工作许可办理的工作签证"), kind: "skilled",
    who: B("A foreigner invited to work for an organisation in Uzbekistan.", "受乌兹别克斯坦机构邀请工作的外国人。"),
    employer: B("The inviting organisation gets the confirmation of the right to work from the Migration Agency, then files the visa with it (evisa.mfa.uz form, company documents).", "邀请单位先向移民局取得工作许可确认，再连同 evisa.mfa.uz 申请表和公司文件申请签证。"),
    agency: B("Migration Agency under the Cabinet of Ministers, and the Ministry of Foreign Affairs, Uzbekistan", "乌兹别克斯坦内阁移民局及外交部"), url: UZ_VISA,
    proof: { quote: "a confirmation granting the invitee the right to engage in labour activity, issued by the External Labour Migration Agency under the Ministry of Employment and Labour Relations of the Republic of Uzbekistan", read: UZ_VISA },
    more: [{ text: B("The Migration Agency issues, extends and ends the permits.", "工作许可由移民局签发、延期和终止。"), proof: { quote: "issues, extends, and terminates permits for foreign citizens to work temporarily in Uzbekistan", read: UZ_AGENCY } }] },
  { id: "kh-work-permit", country: "KH", short: "Work permit and employment card", name: B("Work permit and employment card", "工作许可证及就业卡"), kind: "skilled",
    who: B("A foreigner who has entered Cambodia legally, with a valid passport and residency permit, fit for the job.", "合法入境柬埔寨、持有效护照和居留许可且身体条件符合岗位要求的外国人。"),
    employer: B("The employer registers and requests its foreign-worker quota on the Ministry of Labour's FWCMS system; the permit is valid one year and renewed each year.", "雇主须在劳工部 FWCMS 系统登记并申请外籍员工配额；许可有效期一年，每年续期。"),
    agency: B("Ministry of Labour and Vocational Training, Cambodia (FWCMS)", "柬埔寨劳工与职业培训部（FWCMS 系统）"), url: KH_LABOUR,
    proof: { quote: "No foreigner can work unless he possesses a work permit and an employment card issued by the Ministry in charge of Labor.", read: KH_LABOUR },
    more: [{ text: B("Valid for one year.", "有效期一年。"), proof: { quote: "The work permit is valid for one year", read: KH_LABOUR } }] },
];
