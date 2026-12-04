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
];
