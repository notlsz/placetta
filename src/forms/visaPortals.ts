/* Visa applications Odelia files on the government's own online portal (the founder, 2026-12-04: "file autonomously
   visas for any country's citizen worldwide"). One form per portal, for the route in src/visas that it applies for:
   the route says who may use it (and its `only` says which passports), the portal is where the application goes.

   Each portal host here is the one the government's own page names or links (the route's source, or the page in
   `named`), read on 2026-12-04; the destination for each is in supabase/functions/file/dest/visas.ts, and the worker
   opens no other host. The lines are the ones every one of these portals asks, in the order they ask them: the
   applicant's name and birth, the passport, the trip, contacts. A passport number is never typed into Placetta: the
   applicant writes it on the portal's own page when Odelia hands it to them (guard.ts marks it "By hand"), and the
   applicant reads and accepts the portal's declaration themselves before it is sent, because it is their declaration.

   `currency` is the country's own: it is what marks a form as one abroad (scripts/filing-coverage.mjs, the app's
   route data), so a two-letter country code that is also a US state's or city's ("LA", "ID", "SC") is never read as
   one. The fee itself is null: the portal shows it on its payment page.

   No portal here is in a country where only a licensed adviser may help with an application (ADVISER_RULES in
   src/visas/routes.ts: the UK, Canada, Australia, New Zealand): there the packet goes to a licensed partner instead.

   Reference only (needs.reference): never part of a store's opening plan; it is opened by picking the visa. */
import { B, type Bi } from "../bi";
import type { FormField, OfficialForm } from "./registry";

/* The lines an online visa application asks, the same on every portal here. The same lines, in the same order, as
   src/visas/prepare.ts VISA_LINES, which /visas prepares a paid order from: scripts/visa-e2e.ts holds the two equal.
   Kept as data here so this file packs into the agent (scripts/build-agent.mjs MUST_PACK). */
const F = (id: string, en: string, zh: string, options?: string[], hint?: Bi): FormField => ({ id, line: "Online", label: B(en, zh), ...(options ? { options } : {}), ...(hint ? { hint } : {}) });

/** The lines an online visa application asks, the same on every portal here. */
export const PORTAL_FIELDS: FormField[] = [
  F("vp_surname", "Surname, as in the passport", "姓（与护照一致）"),
  F("vp_given", "Given names, as in the passport", "名（与护照一致）"),
  F("vp_sex", "Sex", "性别", ["Male", "Female"]),
  F("vp_dob", "Date of birth (YYYY-MM-DD)", "出生日期（年-月-日）"),
  F("vp_pob", "Place of birth", "出生地"),
  F("vp_nationality", "Nationality (as in the passport)", "国籍（与护照一致）"),
  F("vp_passport", "Passport number", "护照号码", undefined, B("Written by the applicant on the portal's own page, never typed here.", "由申请人在官方网站页面上亲自填写，不在此处输入。")),
  F("vp_issued", "Passport issue date (YYYY-MM-DD)", "护照签发日期（年-月-日）"),
  F("vp_expires", "Passport expiry date (YYYY-MM-DD)", "护照有效期至（年-月-日）"),
  F("vp_purpose", "Purpose of the trip", "出行目的", ["Tourism", "Business", "Visiting family or friends", "Conference or event", "Transit"]),
  F("vp_arrive", "Intended arrival date (YYYY-MM-DD)", "计划抵达日期（年-月-日）"),
  F("vp_leave", "Intended departure date (YYYY-MM-DD)", "计划离开日期（年-月-日）"),
  F("vp_entry", "Port of entry (airport, land or sea crossing)", "入境口岸（机场、陆路或海路口岸）"),
  F("vp_stay", "Address during the stay (hotel or host)", "停留期间地址（酒店或接待方）"),
  F("vp_job", "Occupation and employer", "职业及工作单位"),
  F("vp_home", "Home address", "家庭住址"),
  F("vp_email", "Email address", "电子邮箱"),
  F("vp_phone", "Phone number", "电话号码"),
];
const ATTACH: Bi[] = [B("The applicant's passport biographic page (a clear scan)", "申请人护照资料页（清晰扫描件）"), B("A recent passport-style photo", "近期证件照")];
const BUSINESS: Bi = B("For a business trip: the invitation letter from the company there", "商务出行：当地公司出具的邀请函");

type Row = { route: string; where: string; cur: string; form: string; title: [string, string]; agency: [string, string]; portal: string; info: string; plain: [string, string]; business?: boolean };
const ROWS: Row[] = [
  { route: "vn-evisa", where: "VN", cur: "VND", form: "Vietnam e-Visa (online)", title: ["Vietnam e-Visa application", "越南电子签证申请"], agency: ["Vietnam Immigration Department", "越南出入境管理局"],
    portal: "https://evisa.xuatnhapcanh.gov.vn/en_US/web/guest/trang-chu-ttdt", info: "https://evisa.xuatnhapcanh.gov.vn/en_US/web/guest/trang-chu-ttdt", plain: ["Vietnam's online visa, up to 90 days.", "越南在线签证，最长 90 天。"], business: true },
  { route: "id-visitor-voa", where: "ID", cur: "IDR", form: "e-VOA (Visitor Visa on Arrival, online)", title: ["Indonesia electronic visa on arrival (e-VOA)", "印度尼西亚电子落地签（e-VOA）"], agency: ["Directorate General of Immigration, Indonesia", "印度尼西亚移民总局"],
    portal: "https://evisa.imigrasi.go.id/", info: "https://evisa.imigrasi.go.id/front/info/evoa", plain: ["Indonesia's visa on arrival, bought online before the trip: 30 days.", "印尼落地签，出行前在线办理：30 天。"], business: true },
  { route: "kh-evisa", where: "KH", cur: "KHR", form: "Cambodia e-Visa (T or E)", title: ["Cambodia e-Visa application", "柬埔寨电子签证申请"], agency: ["Ministry of Foreign Affairs and International Cooperation, Cambodia", "柬埔寨外交与国际合作部"],
    portal: "https://www.evisa.gov.kh/", info: "https://recberlin.mfaic.gov.kh/en-us/cambodias-e-visa", plain: ["Cambodia's online visa for tourism (T) or business (E).", "柬埔寨在线签证：旅游（T）或商务（E）。"], business: true },
  { route: "tr-evisa", where: "TR", cur: "TRY", form: "Türkiye e-Visa", title: ["Türkiye e-Visa application", "土耳其电子签证申请"], agency: ["Ministry of Foreign Affairs of the Republic of Türkiye", "土耳其外交部"],
    portal: "https://www.evisa.gov.tr/en/", info: "https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa", plain: ["Türkiye's online visa for tourism or commerce.", "土耳其在线签证，用于旅游或商务。"] },
  { route: "eg-evisa", where: "EG", cur: "EGP", form: "Egypt e-Visa", title: ["Egypt e-Visa application", "埃及电子签证申请"], agency: ["Arab Republic of Egypt, e-Visa Portal", "阿拉伯埃及共和国电子签证门户"],
    portal: "https://www.visa2egypt.gov.eg/eVisa/", info: "https://www.visa2egypt.gov.eg/eVisa/FAQ", plain: ["Egypt's online visa, applied for at least 7 days before the trip.", "埃及在线签证，须在出发前至少 7 天申请。"] },
  { route: "ke-eta", where: "KE", cur: "KES", form: "Kenya Electronic Travel Authorisation (eTA)", title: ["Kenya eTA application", "肯尼亚电子旅行授权（eTA）申请"], agency: ["Directorate of Immigration Services, Kenya", "肯尼亚移民局"],
    portal: "https://www.etakenya.go.ke/en", info: "https://etakenya.go.ke/how-to-apply", plain: ["The travel authorisation every visitor to Kenya needs before the journey.", "所有赴肯尼亚访客出行前须获得的旅行授权。"], business: true },
  { route: "lk-visa-free", where: "LK", cur: "LKR", form: "Sri Lanka ETA", title: ["Sri Lanka Electronic Travel Authorization (ETA)", "斯里兰卡电子旅行许可（ETA）"], agency: ["Department of Immigration and Emigration, Sri Lanka", "斯里兰卡移民局"],
    portal: "https://www.eta.gov.lk/slvisa/", info: "https://www.eta.gov.lk/slvisa/", plain: ["Sri Lanka's travel authorisation, applied for before arriving.", "斯里兰卡旅行许可，抵达前申请。"] },
  { route: "ph-9a", where: "PH", cur: "PHP", form: "Philippines eVisa, 9(a) Temporary Visitor", title: ["Philippines 9(a) Temporary Visitor eVisa", "菲律宾 9(a) 临时访客电子签证"], agency: ["Department of Foreign Affairs, Philippines", "菲律宾外交部"],
    portal: "https://evisa.gov.ph/", info: "https://evisa.gov.ph/page/policy", plain: ["The Philippines' visitor visa, applied for online.", "菲律宾访客签证，在线申请。"], business: true },
  { route: "la-evisa", where: "LA", cur: "LAK", form: "Lao eVisa (tourist)", title: ["Lao tourist eVisa application", "老挝旅游电子签证申请"], agency: ["Ministry of Foreign Affairs, Lao PDR", "老挝外交部"],
    portal: "https://laoevisa.gov.la/", info: "https://cn.laoevisa.gov.la/faq", plain: ["Laos's online tourist visa: 30 days.", "老挝在线旅游签证：30 天。"] },
  { route: "pk-business-voa", where: "PK", cur: "PKR", form: "Pakistan Online Visa (business)", title: ["Pakistan online business visa", "巴基斯坦在线商务签证"], agency: ["Directorate General of Immigration and Passports, Pakistan", "巴基斯坦移民与护照总局"],
    portal: "https://visa.nadra.gov.pk/", info: "https://dgip.gov.pk/visa/categories.php", plain: ["Pakistan's online visa; business people from listed countries get it on arrival.", "巴基斯坦在线签证；名单国家的商务人士可落地办理。"], business: true },
  { route: "tz-visa", where: "TZ", cur: "TZS", form: "Tanzania visa (online)", title: ["Tanzania online visa application", "坦桑尼亚在线签证申请"], agency: ["Tanzania Immigration Services Department", "坦桑尼亚移民局"],
    portal: "https://www.immigration.go.tz/", info: "https://www.immigration.go.tz/documents/Visa-guideline.pdf", plain: ["Tanzania's visa, applied for online before the trip.", "坦桑尼亚签证，出行前在线申请。"], business: true },
  { route: "ug-tourist", where: "UG", cur: "UGX", form: "Uganda tourist visa (online)", title: ["Uganda tourist visa application", "乌干达旅游签证申请"], agency: ["Directorate of Citizenship and Immigration Control, Uganda", "乌干达公民与移民管理局"],
    portal: "https://www.visas.immigration.go.ug/#/apply", info: "https://www.immigration.go.ug/services/tourist-visa", plain: ["Uganda's tourist visa, applied for online: no visa is given on arrival.", "乌干达旅游签证，须在线申请：不办理落地签。"] },
  { route: "sc-visitor-permit", where: "SC", cur: "SCR", form: "Seychelles Travel Authorisation", title: ["Seychelles Travel Authorisation", "塞舌尔旅行授权"], agency: ["Immigration and Civil Status Department, Seychelles", "塞舌尔移民与民事登记局"],
    portal: "https://seychelles.govtas.com/", info: "https://www.ics.gov.sc/", plain: ["The travel authorisation every visitor to Seychelles files before travelling.", "所有赴塞舌尔访客出行前须提交的旅行授权。"] },
  { route: "in-evisa", where: "IN", cur: "INR", form: "India e-Visa", title: ["India e-Visa application", "印度电子签证申请"], agency: ["Bureau of Immigration, Ministry of Home Affairs, India", "印度内政部移民局"],
    portal: "https://indianvisaonline.gov.in/evisa/tvoa.html", info: "https://indianvisaonline.gov.in/evisa/tvoa.html", plain: ["India's online visa for tourism, business, medical or conference trips.", "印度在线签证，用于旅游、商务、就医或会议。"], business: true },  { route: "ru-evisa", where: "RU", cur: "RUB", form: "Unified e-visa (Russian Federation)", title: ["Russia unified e-visa application", "俄罗斯统一电子签证申请"], agency: ["Consular Department, Ministry of Foreign Affairs of the Russian Federation", "俄罗斯联邦外交部领事司"],
    portal: "https://evisa.kdmid.ru/", info: "https://evisa.kdmid.ru/Home/Instruction", plain: ["Russia's online visa for 65 nationalities: one entry, up to 30 days.", "俄罗斯面向 65 国公民的在线签证：单次入境，最长 30 天。"], business: true },
  { route: "mz-evisa", where: "MZ", cur: "MZN", form: "Mozambique eVisa", title: ["Mozambique eVisa application", "莫桑比克电子签证申请"], agency: ["Serviço Nacional de Migração (SENAMI), Mozambique", "莫桑比克国家移民局（SENAMI）"],
    portal: "https://evisa.gov.mz/", info: "https://evisa.gov.mz/", plain: ["Mozambique's online visa for tourism or business, up to 90 days.", "莫桑比克在线签证，用于旅游或商务，最长 90 天。"], business: true },
  { route: "mw-evisa", where: "MW", cur: "MWK", form: "Malawi e-Visa", title: ["Malawi e-Visa application", "马拉维电子签证申请"], agency: ["Department of Immigration and Citizenship Services, Malawi", "马拉维移民与公民服务局"],
    portal: "https://www.evisa.gov.mw/", info: "https://www.evisa.gov.mw/", plain: ["Malawi's online visa, applied for before departure.", "马拉维在线签证，出发前申请。"], business: true },
  { route: "iq-evisa", where: "IQ", cur: "IQD", form: "Iraq e-Visa", title: ["Iraq e-Visa application", "伊拉克电子签证申请"], agency: ["Ministry of Interior, Directorate of Civil Status, Passports and Residence, Iraq", "伊拉克内政部民事、护照与居留局"],
    portal: "https://evisa.iq/", info: "https://evisa.iq/", plain: ["Iraq's online visa, valid 30 days.", "伊拉克在线签证，有效期 30 天。"], business: true },
  { route: "zw-visa", where: "ZW", cur: "ZWG", form: "Zimbabwe e-Visa", title: ["Zimbabwe e-Visa application", "津巴布韦电子签证申请"], agency: ["Department of Immigration, Ministry of Home Affairs, Zimbabwe", "津巴布韦内政部移民局"],
    portal: "https://www.evisa.gov.zw/", info: "https://www.zimimmigration.gov.zw/?p=7186", plain: ["Zimbabwe's online visa, which Category C nationals need before travelling.", "津巴布韦在线签证，C 类国家公民须出行前取得。"], business: true },
  { route: "bd-visa", where: "BD", cur: "BDT", form: "Bangladesh online visa application (MRV)", title: ["Bangladesh online visa application", "孟加拉国在线签证申请"], agency: ["Department of Immigration and Passports, Bangladesh", "孟加拉国移民与护照局"],
    portal: "https://visa.gov.bd/", info: "https://visa.gov.bd/", plain: ["Bangladesh's online visa form, printed and taken to the mission.", "孟加拉国在线签证表，打印后递交使领馆。"], business: true },
  { route: "co-v-tourism", where: "CO", cur: "COP", form: "Colombia visa application (online)", title: ["Colombia visa application", "哥伦比亚签证申请"], agency: ["Ministry of Foreign Affairs of Colombia (Cancillería)", "哥伦比亚外交部"],
    portal: "https://tramitesmre.cancilleria.gov.co/tramites/enlinea/solicitarVisa.xhtml", info: "https://cancilleria.gov.co/node/18628", plain: ["Colombia's online visa application, here for the tourist visitor visa.", "哥伦比亚在线签证申请，此处为旅游访客签证。"] },
  { route: "ss-evisa", where: "SS", cur: "SSP", form: "South Sudan e-Visa", title: ["South Sudan e-Visa application", "南苏丹电子签证申请"], agency: ["Directorate of Civil Registry, Nationality, Passports and Immigration, South Sudan", "南苏丹民事登记、国籍、护照与移民局"],
    portal: "https://evisa.gov.ss/", info: "https://evisa.gov.ss/", plain: ["South Sudan's online visa, issued within 72 hours.", "南苏丹在线签证，72 小时内签发。"], business: true },
  { route: "sb-visitor", where: "SB", cur: "SBD", form: "Solomon Islands eVisa", title: ["Solomon Islands eVisa application", "所罗门群岛电子签证申请"], agency: ["Immigration Division, Solomon Islands", "所罗门群岛移民局"],
    portal: "https://immigration.sig.gov.sb/evisa/account/login", info: "https://immigration.gov.sb/visiting/", plain: ["The Solomon Islands' online visa: a three-month visitor permit.", "所罗门群岛在线签证：三个月访客许可。"] },
  { route: "bi-entry-visa", where: "BI", cur: "BIF", form: "Burundi visa application (online)", title: ["Burundi entry visa application", "布隆迪入境签证申请"], agency: ["Commissariat Général des Migrations, Burundi National Police", "布隆迪国家警察移民总署"],
    portal: "https://migration.gov.bi/Apply/step1/2", info: "https://migration.gov.bi/Services", plain: ["Burundi's online visa: form, payment and a certificate shown at entry.", "布隆迪在线签证：填表、付费，入境时出示证明。"], business: true },
  { route: "tt-evisa", where: "TT", cur: "TTD", form: "Trinidad and Tobago eVisa", title: ["Trinidad and Tobago eVisa application", "特立尼达和多巴哥电子签证申请"], agency: ["Immigration Division, Ministry of National Security, Trinidad and Tobago", "特立尼达和多巴哥国家安全部移民局"],
    portal: "https://homelandsecurity.gov.tt/divisions/immigrationdivision/evisa-online/", info: "https://ttconnect.gov.tt/visa-student-permit", plain: ["Trinidad and Tobago's online multiple-entry visa.", "特立尼达和多巴哥在线多次入境签证。"], business: true },
  { route: "ag-evisa", where: "AG", cur: "XCD", form: "Antigua and Barbuda eVisa", title: ["Antigua and Barbuda eVisa application", "安提瓜和巴布达电子签证申请"], agency: ["Department of Immigration, Antigua and Barbuda", "安提瓜和巴布达移民局"],
    portal: "https://evisa.immigration.gov.ag/agEvisa-app/", info: "https://immigration.gov.ag/visa-services/", plain: ["Antigua and Barbuda's electronic visa.", "安提瓜和巴布达电子签证。"], business: true },
  { route: "sz-evisa", where: "SZ", cur: "SZL", form: "Eswatini eVisa", title: ["Eswatini eVisa application", "斯威士兰电子签证申请"], agency: ["Ministry of Home Affairs, Eswatini", "斯威士兰内政部"],
    portal: "https://evisa.gov.sz/", info: "https://evisa.gov.sz/", plain: ["Eswatini's online visa.", "斯威士兰在线签证。"], business: true },
  { route: "lr-voa", where: "LR", cur: "LRD", form: "Liberia Visa on Arrival (online)", title: ["Liberia Visa on Arrival application", "利比里亚落地签证申请"], agency: ["Liberia Immigration Service", "利比里亚移民局"],
    portal: "https://visaonarrival.lis.gov.lr/", info: "https://visaonarrival.lis.gov.lr/", plain: ["Liberia's online visa on arrival, for travellers from countries with no Liberian embassy.", "利比里亚在线落地签证，适用于没有利比里亚使馆国家的旅客。"], business: true },
  { route: "bj-evisa", where: "BJ", cur: "XOF", form: "Benin e-Visa", title: ["Benin e-Visa application", "贝宁电子签证申请"], agency: ["Benin Directorate of Emigration and Immigration", "贝宁移民局"],
    portal: "https://evisa.bj/", info: "https://evisa.bj/comment-ca-marche", plain: ["Benin's online visa, run and hosted by its Ministry of the Interior.", "贝宁在线签证，由内政部运营和托管。"], business: true },
  { route: "gy-visitor-visa", where: "GY", cur: "GYD", form: "Guyana Visitor Visa (online)", title: ["Guyana visitor visa application", "圭亚那访客签证申请"], agency: ["Immigration Support Services, Ministry of Home Affairs", "圭亚那内政部移民支持服务"],
    portal: "https://eservices.iss.gov.gy/", info: "https://eservices.iss.gov.gy/visitor-visa", plain: ["Guyana's online visitor visa.", "圭亚那在线访客签证。"] },
  { route: "td-evisa", where: "TD", cur: "XAF", form: "Chad e-Visa", title: ["Chad e-Visa application", "乍得电子签证申请"], agency: ["Directorate of Emigration and Immigration, Chad", "乍得移民局"],
    portal: "https://www.evisa.td/", info: "https://www.evisa.td/articles/8/nouvelles-tarifications-des-visas-en-republique-du-tchad", plain: ["Chad's online visa, now the only way to get one.", "乍得在线签证，现为唯一办理途径。"], business: true },
  { route: "md-evisa", where: "MD", cur: "MDL", form: "Moldova e-Visa", title: ["Moldova e-Visa application", "摩尔多瓦电子签证申请"], agency: ["Ministry of Foreign Affairs of the Republic of Moldova", "摩尔多瓦外交部"],
    portal: "https://www.evisa.gov.md/", info: "https://mfa.gov.md/ro/content/regimul-de-vize", plain: ["Moldova's online visa, from its foreign ministry.", "摩尔多瓦外交部在线签证。"], business: true },
  { route: "bf-short-stay", where: "BF", cur: "XOF", form: "Burkina Faso visa (online)", title: ["Burkina Faso visa application", "布基纳法索签证申请"], agency: ["Ministry of Security, National Police", "布基纳法索安全部国家警察总局"],
    portal: "https://applicant.visaburkina.bf/", info: "https://www.visaburkina.bf/les-visas-dentree-au-burkina-faso-le-visa-court-sejour/", plain: ["Burkina Faso's online visa, run by its national police.", "布基纳法索在线签证，由国家警察总局运营。"], business: true },
];

/* Each portal form's proof: one sentence read on the issuing government's own page (2026-12-05, scripts/eval/proof-read.py),
   naming the online application or the visa it issues. A route with no such sentence on a page this reader could open
   is listed in src/forms/verify.ts VERIFY_BLOCKED with what stopped it. */
const PROOF_READ = "2026-12-05";
const PROOF: Record<string, { quote: string; read: string; en?: string }> = {
  "vn-evisa": { quote: "Vietnam E-visa is valid for maximum of 90 days, single or multiple entry.", read: "https://evisa.xuatnhapcanh.gov.vn/en_US/web/guest/trang-chu-ttdt" },
  "id-visitor-voa": { quote: "evisa.imigrasi.go.id is a government portal run by the Directorate General of Immigration Ministry of Law and Human Rights.", read: "https://evisa.imigrasi.go.id/front/info/evoa" },
  "kh-evisa": { quote: "The Cambodia e-Visa, or Electronic Visa, was introduced by the Ministry of Foreign Affairs and International Cooperation in April 2006.", read: "https://recberlin.mfaic.gov.kh/en-us/cambodias-e-visa" },
  "tr-evisa": { quote: "The Electronic Visa (e-Visa) Application System was launched on 17 April 2013 by the Ministry of Foreign Affairs of the Republic of Türkiye.", read: "https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa" },
  "eg-evisa": { quote: "An e-Visa is an official document permitting entry into and travel from Egypt.", read: "https://www.visa2egypt.gov.eg/eVisa/FAQ" },
  "ke-eta": { quote: "must have an approved Electronic Travel Authorisation (eTA) before the start of their journey.", read: "https://etakenya.go.ke/how-to-apply" },
  "lk-visa-free": { quote: "A free Visa regime is implemented for nationals of China, India, Indonesia, Russia, Thailand, Malaysia, and Japan with immediate effect.", read: "https://www.eta.gov.lk/slvisa/" },
  "ph-9a": { quote: "Welcome to the Philippine Visa Online Portal", read: "https://evisa.gov.ph/page/policy" },
  "tz-visa": { quote: "The first option is obtaining Visa by applying online through Tanzania Immigration Services official website (www.immigration.go.tz)", read: "https://www.immigration.go.tz/documents/Visa-guideline.pdf" },
  "ug-tourist": { quote: "This visa is granted to travelers coming to Uganda for tourism, medical treatment, family visit etc.", read: "https://www.immigration.go.ug/services/tourist-visa" },
  "sc-visitor-permit": { quote: "must be completed by all travellers before entering Seychelles and Seychellois before leaving Seychelles via the Seychelles Electronic Border System.", read: "https://www.ics.gov.sc/" },
  "in-evisa": { quote: "For e-Tourist and e-Business visa, Applicants of the eligible countries/territories may apply online minimum 4 days in advance of the date of arrival.", read: "https://indianvisaonline.gov.in/evisa/tvoa.html" },
  "ru-evisa": { quote: "The unified e-visa is valid for the entry into and exit from the Russian Federation only through the following state border crossing points", read: "https://evisa.kdmid.ru/Home/Instruction" },
  "mz-evisa": { quote: "Welcome to the new Mozambique visa platform, launched on 11 February 2026.", read: "https://evisa.gov.mz/" },
  "mw-evisa": { quote: "travelers are strongly encouraged to apply for a visa prior to departure through the official evisa portal (evisa.gov.mw)", read: "https://www.evisa.gov.mw/" },
  "iq-evisa": { quote: "applicants can easily apply for their visas online by visiting the following link: https://eservice.evisa.iq", read: "https://mofa.gov.iq/manila/?p=3181" },
  "zw-visa": { quote: "Visas can be applied online at www.evisa.gov.zw", read: "https://www.zimimmigration.gov.zw/" },
  "bd-visa": { quote: "Step 1: Fill up and submit the Online Visa Application Form", read: "https://visa.gov.bd/" },
  "co-v-tourism": { quote: "Para presentar su solicitud de visa usted deberá:", read: "https://cancilleria.gov.co/node/18628", en: "To submit your visa application you must:" },
  "ss-evisa": { quote: "Apply for Visa to South Sudan online", read: "https://evisa.gov.ss/" },
  "sb-visitor": { quote: "Find the right visa for your visit to Solomon Islands", read: "https://immigration.gov.sb/visiting/" },
  "bi-entry-visa": { quote: "Demande de rendez-vous de visa", read: "https://migration.gov.bi/Services", en: "Visa appointment request" },
  "tt-evisa": { quote: "Apply online for your eVisa or Student Permit to enter or study in T&T.", read: "https://ttconnect.gov.tt/visa-student-permit" },
  "sz-evisa": { quote: "Avoid the hassle of airport queues and apply for an eVISA instead.", read: "https://evisa.gov.sz/" },
  "lr-voa": { quote: "Apply for your Visa on Arrival simply from the comfort of your home.", read: "https://visaonarrival.lis.gov.lr/" },
  "bj-evisa": { quote: "Le suivi éditorial, graphique et technique est assuré par le Ministère chargé de l’intérieur (direction de l’immigration).", read: "https://evisa.bj/legal-notice", en: "The site's editorial, design and technical upkeep is by the Ministry of the Interior (immigration directorate)." },
  "gy-visitor-visa": { quote: "Before filling out this application, gather and be prepared to upload a scanned version of the following documents", read: "https://eservices.iss.gov.gy/visitor-visa" },
  "td-evisa": { quote: "Le suivi éditorial, graphique et technique est assuré par le Ministère des Affaires Etrangères", read: "https://www.evisa.td/legal-notice", en: "The site's editorial, design and technical upkeep is by the Ministry of Foreign Affairs" },
  "md-evisa": { quote: "10 lucruri pe care trebuie sa le cunoşti despre serviciul eVisa", read: "https://www.evisa.gov.md/", en: "10 things to know about the eVisa service" },
};

/** Each portal's own address and whether it takes business trips, by route id: what /visas prepares a paid order on
 *  (scripts/visa-site.mjs writes it into site/data/visas.json). */
export const VISA_PORTAL_URL: Record<string, { portal: string; business: boolean }> = Object.fromEntries(ROWS.map(r => [r.route, { portal: r.portal, business: !!r.business }]));

/** The route a portal form applies for, by route id. */
export const VISA_PORTAL_OF: Record<string, string> = Object.fromEntries(ROWS.map(r => [r.route, `visa-${r.route}`]));

export const VISA_PORTAL_FORMS: OfficialForm[] = ROWS.map((r, k) => ({
  id: `visa-${r.route}`, form: r.form, title: B(...r.title), agency: B(...r.agency), level: "federal" as const, where: r.where, currency: r.cur,
  segments: ["restaurant", "retail", "seller", "warehouse"], needs: { reference: true }, method: "online" as const, order: 97 + k / 100,
  how: B("Odelia fills it on the government's own portal; the applicant writes the passport number, reads the declaration and accepts it on that page, and pays the fee there.",
    "Odelia 在政府官方网站上填写；申请人在该页面亲自填写护照号码、阅读并确认声明，并在该页面支付费用。"),
  // the source shown is the page the proof's sentence was read on (scripts/invariants.ts)
  url: r.portal, info: PROOF[r.route]?.read ?? r.info, fee: null,
  feeNote: B("The portal shows its fee on the payment page; the applicant pays it there.", "官方网站在付款页面显示费用，由申请人在该页面支付。"),
  plain: B(...r.plain), attach: structuredClone(r.business ? [...ATTACH, BUSINESS] : ATTACH), checked: "page" as const, fields: structuredClone(PORTAL_FIELDS),
  ...(PROOF[r.route] ? { proof: { quote: PROOF[r.route].quote, checked: PROOF_READ, read: PROOF[r.route].read,
    ...(PROOF[r.route].en ? { en: PROOF[r.route].en } : {}) } } : {}),
}));
