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
   nightly re-read can reach; it waits for one. A country that isn't here is "not verified yet", and Odelia reads its government's page live. */
import { B, type Bi } from "../bi";
import type { VisaRoute, VisaProof } from "./routes";

const CN_ONLY = { nationals: ["CN"], text: B("Chinese citizens on ordinary passports. Hong Kong and Macau passports have their own terms.", "持普通护照的中国公民。香港、澳门特区护照另有规定。") };
type V = Omit<VisaRoute, "kind" | "proof" | "name" | "who" | "employer" | "agency"> & { name: [string, string]; who: [string, string]; employer: [string, string]; agency: [string, string]; proof: VisaProof; cn?: boolean };
/** A short-visit route. `cn`: only for Chinese ordinary passports. */
const visit = (v: V): VisaRoute => {
  const { cn, name, who, employer, agency, ...rest } = v;
  return { ...rest, kind: "visit", name: B(...name), who: B(...who), employer: B(...employer), agency: B(...agency), ...(cn ? { only: CN_ONLY } : {}) };
};
const more = (en: string, zh: string, quote: string, read: string) => ({ text: B(en, zh) as Bi, proof: { quote, read } });

/* ------------------------------------------------------------------ sources */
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
const MV_TOURIST = "https://immigration.gov.mv/visa/tourist-visa/";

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
];
