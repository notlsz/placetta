// The countries, the steps abroad and the first state steps: rows of the forms library moved unchanged out of src/forms/world.ts, which is
// built as code, into a table the server build packs (scripts/build-agent.mjs MUST_PACK; 2026-12-21, to make room in
// agent-run). WORLD_FORMS (src/forms/world.ts) still lists them in the same places, around Europe's and Mexico's.
import { B, type Bi } from "../bi";
import type { Level } from "../model";
import type { FormField, Method, Needs, OfficialForm, Segment } from "./registry";

export type Country = { code: string; en: string; zh: string; currency: string; names: RegExp };
export const COUNTRIES: Country[] = [
  { code: "US", en: "United States", zh: "美国", currency: "USD", names: /united states|\busa\b|\bu\.s\.|美国/i },
  { code: "CN", en: "China", zh: "中国", currency: "CNY", names: /\bchina\b|\bprc\b|中国|大陆|内地/i },
  { code: "GB", en: "United Kingdom", zh: "英国", currency: "GBP", names: /united kingdom|\buk\b|britain|england|scotland|wales|英国|英格兰/i },
  { code: "FR", en: "France", zh: "法国", currency: "EUR", names: /\bfrance\b|法国/i },
  { code: "DE", en: "Germany", zh: "德国", currency: "EUR", names: /germany|deutschland|德国/i },
  { code: "ES", en: "Spain", zh: "西班牙", currency: "EUR", names: /\bspain\b|españa|西班牙/i },
  { code: "IT", en: "Italy", zh: "意大利", currency: "EUR", names: /\bitaly\b|italia|意大利/i },
  { code: "NL", en: "Netherlands", zh: "荷兰", currency: "EUR", names: /netherlands|holland|荷兰/i },
  { code: "IE", en: "Ireland", zh: "爱尔兰", currency: "EUR", names: /ireland|爱尔兰/i },
  { code: "BE", en: "Belgium", zh: "比利时", currency: "EUR", names: /belgium|比利时/i },
  { code: "PT", en: "Portugal", zh: "葡萄牙", currency: "EUR", names: /portugal|葡萄牙/i },
  { code: "CH", en: "Switzerland", zh: "瑞士", currency: "CHF", names: /switzerland|schweiz|suisse|瑞士/i },
  { code: "AT", en: "Austria", zh: "奥地利", currency: "EUR", names: /austria|österreich|奥地利/i },
  { code: "SE", en: "Sweden", zh: "瑞典", currency: "SEK", names: /sweden|sverige|瑞典/i },
  { code: "DK", en: "Denmark", zh: "丹麦", currency: "DKK", names: /denmark|danmark|丹麦/i },
  { code: "NO", en: "Norway", zh: "挪威", currency: "NOK", names: /norway|norge|挪威/i },
  { code: "FI", en: "Finland", zh: "芬兰", currency: "EUR", names: /finland|suomi|芬兰/i },
  { code: "PL", en: "Poland", zh: "波兰", currency: "PLN", names: /poland|polska|波兰/i },
  { code: "CZ", en: "Czechia", zh: "捷克", currency: "CZK", names: /czech|捷克/i },
  { code: "HU", en: "Hungary", zh: "匈牙利", currency: "HUF", names: /hungary|匈牙利/i },
  { code: "GR", en: "Greece", zh: "希腊", currency: "EUR", names: /greece|希腊/i },
  { code: "AE", en: "United Arab Emirates", zh: "阿联酋", currency: "AED", names: /united arab emirates|\buae\b|emirates|阿联酋/i },
  { code: "SA", en: "Saudi Arabia", zh: "沙特阿拉伯", currency: "SAR", names: /saudi|ksa|沙特/i },
  { code: "QA", en: "Qatar", zh: "卡塔尔", currency: "QAR", names: /qatar|卡塔尔/i },
  { code: "KW", en: "Kuwait", zh: "科威特", currency: "KWD", names: /kuwait|科威特/i },
  { code: "BH", en: "Bahrain", zh: "巴林", currency: "BHD", names: /bahrain|巴林/i },
  { code: "OM", en: "Oman", zh: "阿曼", currency: "OMR", names: /\boman\b|阿曼/i },
  { code: "TR", en: "Türkiye", zh: "土耳其", currency: "TRY", names: /turkey|türkiye|turkiye|土耳其/i },
  { code: "EG", en: "Egypt", zh: "埃及", currency: "EGP", names: /egypt|埃及/i },
  { code: "JO", en: "Jordan", zh: "约旦", currency: "JOD", names: /jordan|约旦/i },
  { code: "IL", en: "Israel", zh: "以色列", currency: "ILS", names: /israel|以色列/i },
  // "New Mexico" (新墨西哥州) is a US state, not Mexico
  // Canada is "CA", like California: kept apart by currency (CAD), as Germany and Delaware are (src/forms/intl.ts)
  { code: "CA", en: "Canada", zh: "加拿大", currency: "CAD", names: /\bcanada\b|加拿大/i },
  // added in the coverage audit of 2026-10-22 (src/forms/intl.ts). Colombia's "CO", Morocco's "MA" and Indonesia's "ID"
  // are also US state codes: kept apart by currency, as Canada and California are
  { code: "BR", en: "Brazil", zh: "巴西", currency: "BRL", names: /\bbrazil\b|\bbrasil\b|巴西/i },
  { code: "CL", en: "Chile", zh: "智利", currency: "CLP", names: /\bchile\b|智利/i },
  { code: "CO", en: "Colombia", zh: "哥伦比亚", currency: "COP", names: /\bcolombia\b|哥伦比亚/i },
  { code: "AR", en: "Argentina", zh: "阿根廷", currency: "ARS", names: /\bargentina\b|阿根廷/i },
  { code: "PE", en: "Peru", zh: "秘鲁", currency: "PEN", names: /\bper[uú](?![a-z0-9_])|秘鲁/i },
  { code: "SG", en: "Singapore", zh: "新加坡", currency: "SGD", names: /\bsingapore\b|新加坡/i },
  { code: "MY", en: "Malaysia", zh: "马来西亚", currency: "MYR", names: /\bmalaysia\b|马来西亚/i },
  { code: "TH", en: "Thailand", zh: "泰国", currency: "THB", names: /\bthailand\b|泰国/i },
  { code: "VN", en: "Vietnam", zh: "越南", currency: "VND", names: /\bviet ?nam\b|越南/i },
  { code: "ID", en: "Indonesia", zh: "印度尼西亚", currency: "IDR", names: /\bindonesia\b|印度尼西亚|印尼/i },
  { code: "PH", en: "Philippines", zh: "菲律宾", currency: "PHP", names: /\bphilippines\b|菲律宾/i },
  { code: "NG", en: "Nigeria", zh: "尼日利亚", currency: "NGN", names: /\bnigeria\b|尼日利亚/i },
  { code: "KE", en: "Kenya", zh: "肯尼亚", currency: "KES", names: /\bkenya\b|肯尼亚/i },
  { code: "ZA", en: "South Africa", zh: "南非", currency: "ZAR", names: /south africa|南非/i },
  { code: "MA", en: "Morocco", zh: "摩洛哥", currency: "MAD", names: /\bmorocco\b|\bmaroc\b|摩洛哥/i },
  // added for the expansion cities of 2026-10-23 (src/forms/expansion.ts): neither code is a US state's
  { code: "HK", en: "Hong Kong", zh: "中国香港", currency: "HKD", names: /\bhong kong\b|香港/i },
  // Macau (src/forms/macau.ts, 2026-12-03). Its ISO code is MO, which is Missouri's here, so its code is the three-letter
  // one: a shop in Macau was planned with Missouri's sales tax license until then.
  { code: "MAC", en: "Macau", zh: "中国澳门", currency: "MOP", names: /\bmaca[uo]\b|澳门|澳門/i },
  { code: "AU", en: "Australia", zh: "澳大利亚", currency: "AUD", names: /\baustralia\b|澳大利亚|澳洲/i },
  { code: "NZ", en: "New Zealand", zh: "新西兰", currency: "NZD", names: /new zealand|新西兰|纽西兰/i },
  { code: "JP", en: "Japan", zh: "日本", currency: "JPY", names: /\bjapan\b|日本/i },
  // read from their governments' own pages on 2026-12-29 (src/forms/worldReads.ts). India's "IN" is Indiana's code too
  { code: "IN", en: "India", zh: "印度", currency: "INR", names: /\bindia\b|印度(?!尼)/i },
  { code: "BD", en: "Bangladesh", zh: "孟加拉国", currency: "BDT", names: /\bbangladesh\b|孟加拉国?/i },
  { code: "KR", en: "South Korea", zh: "韩国", currency: "KRW", names: /\b(south korea|korea|republic of korea)\b|韩国|韓國|대한민국|한국/i },
  { code: "TW", en: "Taiwan", zh: "中国台湾", currency: "TWD", names: /\btaiwan\b|台湾|台灣|臺灣/i },
  { code: "MX", en: "Mexico", zh: "墨西哥", currency: "MXN", names: /(?<!new )\bmexico\b|(?<!新)墨西哥|\bcdmx\b|quintana roo|nuevo leon|\bjalisco\b/i },
];

type T = readonly [string, string];
const b = (t: T): Bi => B(t[0], t[1]);
const ALL: Segment[] = ["restaurant", "retail", "seller", "warehouse"];
const STORES: Segment[] = ["restaurant", "retail"];
const F = (id: string, line: string, en: string, zh: string): FormField => ({ id, line, label: B(en, zh) });

function W(o: {
  id: string; where: string; level: Level; segs?: Segment[]; needs?: Needs; method: Method; order: number; form: string;
  title: T; agency: T; how: T; url: string; info?: string; fee?: number | null; cur: string; feeNote?: T; takes?: T; renews?: T;
  fields?: FormField[]; foreign?: T;
}): OfficialForm {
  return {
    id: o.id, form: o.form, title: b(o.title), agency: b(o.agency), level: o.level, where: o.where, segments: o.segs ?? ALL, ...(o.needs ? { needs: o.needs } : {}),
    method: o.method, how: b(o.how), url: o.url, info: o.info ?? o.url, fee: o.fee === undefined ? null : o.fee, currency: o.cur,
    ...(o.feeNote ? { feeNote: b(o.feeNote) } : {}), ...(o.takes ? { takes: b(o.takes) } : {}), ...(o.renews ? { renews: b(o.renews) } : {}),
    fields: o.fields ?? [], ...(o.foreign ? { foreign: b(o.foreign) } : {}), checked: "known", order: o.order,
  };
}

const CN_REG_FIELDS = [
  F("name", "名称", "Company name (with the city and industry)", "企业名称（含行政区划与行业）"),
  F("addr", "住所", "Registered address (lease or property certificate)", "住所（租赁合同或产权证明）"),
  F("scope", "经营范围", "Business scope", "经营范围"),
  F("capital", "注册资本", "Registered capital and how it is paid in", "注册资本及出资方式"),
  F("legal_rep", "法定代表人", "Legal representative", "法定代表人"),
  F("holders", "股东", "Shareholders and their contributions", "股东及出资情况"),
  F("officers", "董监高", "Directors, supervisor and manager", "董事、监事、经理"),
  F("contact", "联络员", "Company liaison and finance contact", "联络员与财务负责人"),
];

/** Before Europe's and Mexico's. */
export const WORLD_FIRST: OfficialForm[] = [
  /* ------------------------------- China ------------------------------- */
  W({ id: "cn-business-license", where: "CN", level: "federal", method: "online", order: 10, cur: "CNY", fee: 0,
    form: "企业设立登记（营业执照）", title: ["Company registration and business license", "企业设立登记与营业执照"],
    agency: ["Local Administration for Market Regulation (under SAMR)", "当地市场监督管理局（国家市场监督管理总局主管）"],
    how: ["Filed online on the city's one-stop business portal, which also registers tax, social insurance and the company seal in the same application.", "在所在城市的企业开办一网通办平台在线申请，同一次申请同时完成税务、社保登记和公章刻制。"],
    url: "https://www.samr.gov.cn", takes: ["Usually 1 to 3 business days once the documents are complete.", "材料齐全后通常 1 至 3 个工作日。"],
    fields: CN_REG_FIELDS,
    foreign: ["A foreign-invested company registers with the same bureau. The foreign investment information report is sent through the same registration, and the foreign shareholder's documents need notarization and legalization or an apostille.", "外商投资企业同样在市场监管部门登记，外商投资信息报告随登记一并报送；境外股东的主体文件需公证认证或办理海牙认证。"] }),
  W({ id: "cn-tax", where: "CN", level: "federal", method: "online", order: 25, cur: "CNY", fee: 0,
    form: "新办纳税人涉税事项（电子税务局）", title: ["Tax setup and invoicing (new taxpayer)", "新办纳税人涉税事项与发票申领"],
    agency: ["State Taxation Administration", "国家税务总局"],
    how: ["After the license, confirm the tax details, choose the taxpayer type and apply for digital invoices on the province's electronic tax bureau.", "领取执照后，在所在省份电子税务局确认涉税信息、选择纳税人类型并申领数电发票。"],
    url: "https://www.chinatax.gov.cn", takes: ["Usually the same day online.", "网上办理通常当天完成。"] }),
  W({ id: "cn-social", where: "CN", level: "federal", needs: { employees: true }, method: "online", order: 28, cur: "CNY", fee: 0,
    form: "单位社会保险登记与员工参保", title: ["Employer social insurance and housing fund", "单位社保登记与住房公积金开户"],
    agency: ["Human Resources and Social Security Bureau; Housing Provident Fund Center", "人力资源和社会保障局；住房公积金管理中心"],
    how: ["Employer registration comes with the business license. Enroll each employee within 30 days of hiring and open the housing fund account.", "单位社保登记随营业执照一并办理。员工入职 30 日内办理参保，并开设公积金账户。"],
    url: "https://www.mohrss.gov.cn" }),
  W({ id: "cn-customs", where: "CN", level: "federal", segs: ["seller", "warehouse", "retail"], needs: { imports: true }, method: "online", order: 35, cur: "CNY", fee: 0,
    form: "进出口货物收发货人备案", title: ["Customs registration for importers and exporters", "海关进出口货物收发货人备案"],
    agency: ["General Administration of Customs", "海关总署"],
    how: ["Filed online through the China International Trade Single Window. The separate foreign trade operator filing was abolished in 2022.", "通过中国国际贸易单一窗口在线办理。对外贸易经营者备案已于 2022 年取消。"],
    url: "https://www.singlewindow.cn", info: "https://www.customs.gov.cn" }),
  W({ id: "cn-food-license", where: "CN", level: "city", segs: ["restaurant", "seller", "warehouse", "retail"], needs: { food: true }, method: "online", order: 60, cur: "CNY", fee: 0,
    form: "食品经营许可证", title: ["Food business license", "食品经营许可证"],
    agency: ["Local Administration for Market Regulation", "当地市场监督管理局"],
    how: ["Applied for online after the business license, with the floor plan, equipment list and food safety manager. Selling only prepackaged food needs a filing instead of a license.", "取得营业执照后在线申请，需提交平面布局图、设备设施清单和食品安全管理人员信息。仅销售预包装食品的办理备案即可。"],
    url: "https://www.samr.gov.cn", renews: ["Valid for 5 years.", "有效期 5 年。"],
    fields: [F("premises", "经营场所", "Business premises and floor plan", "经营场所及布局图"), F("items", "经营项目", "What is sold or made", "经营项目"), F("equipment", "设备", "Equipment and facilities", "设备设施"), F("safety_mgr", "管理人员", "Food safety manager", "食品安全管理人员")] }),
  W({ id: "cn-fire", where: "CN", level: "city", segs: STORES, method: "online", order: 70, cur: "CNY", fee: 0,
    form: "公众聚集场所投入使用、营业前消防安全检查", title: ["Fire safety check before opening", "公众聚集场所营业前消防安全检查"],
    agency: ["Fire and Rescue Department", "消防救援机构"],
    // 2026-12-03: this said "shops and restaurants open to the public". The law on the cited page (Fire Protection Law,
    // art. 73) says who: "公众聚集场所，是指宾馆、饭店、商场、集贸市场、客运车站候车室、客运码头候船厅、民用机场航站楼、体育场馆、会堂以及公共娱乐场所等。"
    how: ["Required of public gathering places, which the law lists as hotels, restaurants, shopping malls, markets, stations, stadiums, halls and entertainment venues. They apply before opening by signing a commitment that the place meets the fire rules; the fire department may inspect afterwards. A small shop that is none of these isn't on the list: Odelia confirms with the local fire department.", "法律要求“公众聚集场所”办理，即宾馆、饭店、商场、集贸市场、车站候车室、体育场馆、会堂及公共娱乐场所等。营业前以告知承诺方式申请，承诺场所符合消防要求，消防部门事后抽查。不属于上述场所的小型门店不在此列，Odelia 会向当地消防部门核实。"],
    url: "https://www.119.gov.cn" }),
  ...([
    ["CN-BJ", "Beijing", "北京", "https://ect.scjgj.beijing.gov.cn", "Beijing e-Window (e窗通)", "北京市企业服务 e 窗通"],
    ["CN-SH", "Shanghai", "上海", "https://yct.sh.gov.cn", "Shanghai One-Window business portal (一窗通)", "上海市企业登记在线（一窗通）"],
    ["CN-SZ", "Shenzhen", "深圳", "https://amr.sz.gov.cn", "Shenzhen Administration for Market Regulation", "深圳市市场监督管理局"],
    ["CN-GZ", "Guangzhou", "广州", "https://www.gdzwfw.gov.cn", "Guangdong Government Services (广东政务服务网)", "广东政务服务网"],
    ["CN-HZ", "Hangzhou", "杭州", "https://www.zjzwfw.gov.cn", "Zhejiang Government Services (浙里办)", "浙江政务服务网（浙里办）"],
    ["CN-CD", "Chengdu", "成都", "https://www.sczwfw.gov.cn", "Sichuan Government Services (天府通办)", "四川政务服务网（天府通办）"],
    ["CN-CQ", "Chongqing", "重庆", "https://zwykb.cq.gov.cn", "Chongqing Government Services (渝快办)", "重庆市政务服务（渝快办）"],
    ["CN-WH", "Wuhan", "武汉", "https://zwfw.hubei.gov.cn", "Hubei Government Services", "湖北政务服务网"],
    ["CN-NJ", "Nanjing", "南京", "https://www.jszwfw.gov.cn", "Jiangsu Government Services", "江苏政务服务网"],
    ["CN-SU", "Suzhou", "苏州", "https://www.jszwfw.gov.cn", "Jiangsu Government Services", "江苏政务服务网"],
    ["CN-TJ", "Tianjin", "天津", "https://zwfw.tj.gov.cn", "Tianjin Government Services", "天津网上办事大厅"],
    ["CN-XA", "Xi'an", "西安", "https://zwfw.shaanxi.gov.cn", "Shaanxi Government Services", "陕西政务服务网"],
  ] as const).map(([where, en, zh, url, aen, azh]) => W({ id: "cn-open-" + where.slice(3).toLowerCase(), where, level: "city", method: "portal", order: 12, cur: "CNY", fee: 0,
    form: `${zh}企业开办一网通办`, title: [`Open the business on ${en}'s one-stop portal`, `在${zh}企业开办平台一网通办`], agency: [aen, azh],
    how: [`${en}'s portal takes the company registration, seal, tax, social insurance and invoices in one online application, and is where the food business license is applied for.`, `${zh}的平台一次在线申请即可办理企业登记、刻章、税务、社保和发票，食品经营许可证也在此申请。`], url })),

  /* the UK, the EU's own rules and the European countries a brand enters first: src/forms/europe.ts */
];

/** After them. */
export const WORLD_REST: OfficialForm[] = [

  /* ------------------------------- the rest of Europe: the core national steps ------------------------------- */
  ...([
    ["se-verksamt", "SE", "Company registration (Verksamt)", "公司注册（Verksamt）", "Bolagsverket and Skatteverket", "瑞典公司注册局与税务局", "https://www.verksamt.se", "Register the company and for tax, VAT and as an employer in one place.", "在同一平台注册公司并登记税务、增值税和雇主身份。"],
    ["dk-virk", "DK", "Company registration (Virk)", "公司注册（Virk）", "Danish Business Authority", "丹麦商业管理局", "https://virk.dk", "Register the company and its CVR number, VAT and employer status online.", "在线注册公司、CVR 编号、增值税和雇主身份。"],
    ["no-brreg", "NO", "Business registration (Altinn)", "企业登记（Altinn）", "Brønnøysund Register Centre", "挪威布朗尼松登记中心", "https://www.brreg.no", "Register the business and VAT through the coordinated register notice.", "通过协调登记表在线登记企业和增值税。"],
    ["fi-ytj", "FI", "Business registration (YTJ)", "企业登记（YTJ）", "Finnish Patent and Registration Office and Tax Administration", "芬兰专利注册局与税务局", "https://www.ytj.fi", "One start-up notification registers the company, VAT and employer status.", "一份开业通知即可登记公司、增值税和雇主身份。"],
    ["pl-biznes", "PL", "Business registration (biznes.gov.pl)", "企业登记（biznes.gov.pl）", "Ministry of Development", "波兰发展部", "https://www.biznes.gov.pl", "Register the company in the court register and for tax and social insurance online.", "在线办理法院登记、税务和社保登记。"],
  ] as const).map(([id, where, ten, tzh, aen, azh, url, hen, hzh]) => W({ id, where, level: "federal", method: "online", order: 10, cur: COUNTRIES.find(x => x.code === where)!.currency,
    form: ten, title: [ten, tzh], agency: [aen, azh], how: [hen, hzh], url })),

  /* ------------------------------- Middle East ------------------------------- */
  W({ id: "ae-dxb-licence", where: "AE-DXB", level: "city", method: "online", order: 10, cur: "AED",
    form: "Mainland trade licence", title: ["Dubai trade licence", "迪拜营业执照"], agency: ["Dubai Department of Economy and Tourism", "迪拜经济与旅游局"],
    how: ["Reserve the trade name, get initial approval, then issue the licence online through Invest in Dubai. Free zones license through their own authority instead.", "通过 Invest in Dubai 在线预留商号、取得初步批准后签发执照。自贸区企业改由各自贸区管理局发照。"],
    url: "https://invest.dubai.ae", info: "https://www.dubaidet.gov.ae", feeNote: ["Depends on the activity and the premises.", "视经营范围和场所而定。"], renews: ["Every year.", "每年续期。"],
    fields: [F("trade_name", "Trade name", "Trade name", "商号"), F("activity", "Activity", "Business activities", "经营范围"), F("legal_form", "Legal form", "Legal form", "法律形式"), F("partners", "Partners", "Owners and shares", "股东及股份"), F("manager", "Manager", "Manager", "经理"), F("premises", "Premises", "Premises (Ejari tenancy contract)", "经营场所（Ejari 租约）")] }),
  W({ id: "ae-auh-licence", where: "AE-AUH", level: "city", method: "online", order: 10, cur: "AED",
    form: "Economic licence (TAMM)", title: ["Abu Dhabi economic licence", "阿布扎比经营执照"], agency: ["Abu Dhabi Department of Economic Development", "阿布扎比经济发展局"],
    how: ["Applied for online on TAMM, the Abu Dhabi government services platform.", "在阿布扎比政府服务平台 TAMM 在线申请。"], url: "https://www.tamm.abudhabi", info: "https://www.added.gov.ae", renews: ["Every year.", "每年续期。"] }),
  W({ id: "ae-shj-licence", where: "AE-SHJ", level: "city", method: "online", order: 10, cur: "AED",
    form: "Trade licence", title: ["Sharjah trade licence", "沙迦营业执照"], agency: ["Sharjah Economic Development Department", "沙迦经济发展局"],
    how: ["Applied for online with the Sharjah economic department.", "向沙迦经济发展局在线申请。"], url: "https://www.sedd.ae", renews: ["Every year.", "每年续期。"] }),
  W({ id: "ae-tax", where: "AE", level: "federal", method: "online", order: 25, cur: "AED", fee: 0,
    form: "Corporate tax and VAT registration (EmaraTax)", title: ["Corporate tax and VAT registration", "企业所得税与增值税登记"], agency: ["Federal Tax Authority", "阿联酋联邦税务局"],
    how: ["Every company registers for corporate tax on EmaraTax. VAT registration is required once taxable supplies pass AED 375,000 a year.", "所有公司须在 EmaraTax 登记企业所得税。年应税供应额超过 37.5 万迪拉姆时必须登记增值税。"],
    url: "https://eservices.tax.gov.ae", info: "https://tax.gov.ae" }),
  W({ id: "ae-dxb-food", where: "AE-DXB", level: "city", segs: ["restaurant", "retail", "warehouse"], needs: { food: true }, method: "online", order: 60, cur: "AED",
    form: "Food establishment approval", title: ["Food establishment approval", "食品场所审批"], agency: ["Dubai Municipality, Food Safety", "迪拜市政局食品安全部"],
    how: ["Food businesses get the municipality's layout approval and inspection before the licence is activated.", "食品企业须先取得市政局布局审批并通过检查，执照才能生效。"], url: "https://www.dm.gov.ae" }),
  W({ id: "ae-dxb-customs", where: "AE-DXB", level: "city", segs: ["seller", "warehouse", "retail"], needs: { imports: true }, method: "online", order: 35, cur: "AED",
    form: "Client registration (customs code)", title: ["Customs client registration", "海关客户登记"], agency: ["Dubai Customs", "迪拜海关"],
    how: ["Importers register with Dubai Customs to get a customs code before clearing goods.", "进口商清关前须在迪拜海关登记取得海关编码。"], url: "https://www.dubaicustoms.gov.ae" }),
  W({ id: "ae-mohre", where: "AE", level: "federal", needs: { employees: true }, method: "online", order: 28, cur: "AED",
    form: "Establishment registration", title: ["Employer registration and work permits", "雇主登记与工作许可"], agency: ["Ministry of Human Resources and Emiratisation", "阿联酋人力资源与本土化部"],
    how: ["Register the establishment, then apply for each employee's work permit.", "先登记企业，再为每位员工申请工作许可。"], url: "https://www.mohre.gov.ae" }),
  W({ id: "sa-misa", where: "SA", level: "federal", needs: { foreignEntity: true }, method: "online", order: 8, cur: "SAR",
    form: "Investment license", title: ["Foreign investment license", "外商投资许可证"], agency: ["Ministry of Investment (MISA)", "沙特投资部（MISA）"],
    how: ["A foreign-owned business gets the investment license before the commercial registration.", "外资企业须在商业登记前取得投资许可证。"], url: "https://misa.gov.sa", renews: ["Renewed with the commercial registration.", "随商业登记一并续期。"] }),
  W({ id: "sa-cr", where: "SA", level: "federal", method: "online", order: 10, cur: "SAR",
    form: "Commercial Registration", title: ["Commercial registration", "商业登记"], agency: ["Ministry of Commerce, Saudi Business Center", "沙特商务部，沙特商业中心"],
    how: ["Registered online through the Saudi Business Center.", "通过沙特商业中心在线办理。"], url: "https://business.sa", info: "https://mc.gov.sa" }),
  W({ id: "sa-balady", where: "SA", level: "city", segs: ["restaurant", "retail", "warehouse"], method: "online", order: 55, cur: "SAR",
    form: "Commercial activity license (Balady)", title: ["Municipal license", "市政营业许可"], agency: ["Ministry of Municipal and Rural Affairs and Housing (Balady)", "沙特市政与住房部（Balady）"],
    how: ["Every shop, restaurant and warehouse gets the municipal license for its premises online.", "所有门店、餐厅和仓库须为经营场所在线申请市政许可。"], url: "https://balady.gov.sa", renews: ["Every year.", "每年续期。"] }),
  W({ id: "sa-zatca", where: "SA", level: "federal", method: "online", order: 25, cur: "SAR", fee: 0,
    form: "Tax, VAT and Zakat registration", title: ["Tax, VAT and zakat registration", "税务、增值税与天课登记"], agency: ["Zakat, Tax and Customs Authority (ZATCA)", "沙特天课税务海关总局（ZATCA）"],
    how: ["Register for zakat or income tax, and for VAT once taxable supplies pass SAR 375,000 a year. E-invoicing applies.", "登记天课或所得税；年应税供应额超过 37.5 万里亚尔须登记增值税，并适用电子发票。"], url: "https://zatca.gov.sa" }),
  W({ id: "sa-gosi", where: "SA", level: "federal", needs: { employees: true }, method: "online", order: 28, cur: "SAR", fee: 0,
    form: "Employer registration", title: ["Social insurance employer registration", "社会保险雇主登记"], agency: ["General Organization for Social Insurance", "沙特社会保险总局"],
    how: ["Register as an employer and enroll each employee.", "登记为雇主并为每位员工参保。"], url: "https://www.gosi.gov.sa" }),
  W({ id: "sa-civil-defense", where: "SA", level: "city", segs: ["restaurant", "retail", "warehouse"], method: "online", order: 65, cur: "SAR",
    form: "Safety license (Salamah)", title: ["Civil Defense safety license", "民防安全许可"], agency: ["General Directorate of Civil Defense", "沙特民防总局"],
    how: ["Premises open to the public and warehouses get the safety license online.", "对公众开放的场所和仓库须在线申请安全许可。"], url: "https://998.gov.sa" }),
  W({ id: "sa-sfda", where: "SA", level: "federal", segs: ["seller", "warehouse"], needs: { food: true }, method: "online", order: 45, cur: "SAR",
    form: "Establishment and product registration", title: ["Food importer registration", "食品进口商登记"], agency: ["Saudi Food and Drug Authority", "沙特食品药品管理局"],
    how: ["Food importers and warehouses register the establishment and products with SFDA.", "食品进口商和仓库须向 SFDA 登记场所和产品。"], url: "https://www.sfda.gov.sa" }),
  ...([
    ["qa-moci", "QA", 10, "Commercial registration", "商业登记", "Ministry of Commerce and Industry", "卡塔尔工商部", "https://www.moci.gov.qa", "Register the company and get the commercial registration.", "注册公司并取得商业登记。"],
    ["qa-tax", "QA", 25, "Tax registration (Dhareeba)", "税务登记（Dhareeba）", "General Tax Authority", "卡塔尔税务总局", "https://dhareeba.gov.qa", "Register for tax on the Dhareeba portal.", "在 Dhareeba 平台登记税务。"],
    ["qa-trade-licence", "QA", 55, "Municipal trade licence", "市政营业执照", "Ministry of Municipality", "卡塔尔市政部", "https://www.mm.gov.qa", "The premises get a municipal trade licence.", "经营场所须取得市政营业执照。"],
    ["kw-moci", "KW", 10, "Commercial license", "商业执照", "Ministry of Commerce and Industry", "科威特工商部", "https://www.moci.gov.kw", "Register the company and get the commercial license.", "注册公司并取得商业执照。"],
    ["kw-kdipa", "KW", 8, "Foreign investment license", "外商投资许可", "Kuwait Direct Investment Promotion Authority", "科威特直接投资促进局", "https://kdipa.gov.kw", "A fully foreign-owned company applies for the investment license first.", "外商独资公司须先申请投资许可。"],
    ["bh-sijilat", "BH", 10, "Commercial registration (Sijilat)", "商业登记（Sijilat）", "Ministry of Industry and Commerce", "巴林工商部", "https://www.sijilat.bh", "Register the company and its activities online.", "在线注册公司及经营范围。"],
    ["om-business", "OM", 10, "Commercial registration (Oman Business Platform)", "商业登记（阿曼商业平台）", "Ministry of Commerce, Industry and Investment Promotion", "阿曼商工投资促进部", "https://www.business.gov.om", "Register the company and get municipal and other approvals online.", "在线注册公司并办理市政等审批。"],
    ["tr-mersis", "TR", 10, "Company registration (MERSIS)", "公司注册（MERSIS）", "Ministry of Trade, Central Registry", "土耳其贸易部中央登记系统", "https://mersis.gtb.gov.tr", "Prepare the articles in MERSIS, then register with the trade registry.", "在 MERSIS 拟定章程后向商业登记处注册。"],
    ["tr-gib", "TR", 25, "Tax registration", "税务登记", "Revenue Administration (GİB)", "土耳其税务局（GİB）", "https://www.gib.gov.tr", "The tax office records the company and issues the tax number.", "税务局登记公司并发放税号。"],
    ["eg-gafi", "EG", 10, "Company establishment", "公司设立", "General Authority for Investment and Free Zones (GAFI)", "埃及投资与自由区总局（GAFI）", "https://www.gafi.gov.eg", "Companies are established through GAFI's investor service centers.", "通过 GAFI 投资者服务中心设立公司。"],
    ["jo-ccd", "JO", 10, "Company registration", "公司注册", "Companies Control Department", "约旦公司管理局", "https://www.ccd.gov.jo", "Register the company with the Companies Control Department.", "向约旦公司管理局注册公司。"],
    ["tr-ist-ruhsat", "TR-IST", 55, "Business opening and operating license", "营业许可证", "Istanbul district municipality", "伊斯坦布尔区市政府", "https://www.turkiye.gov.tr", "Shops and restaurants get the opening license from their district municipality, many through e-Devlet.", "门店和餐厅须向所在区市政府申请营业许可，多数可通过 e-Devlet 办理。"],
  ] as const).map(([id, where, order, ten, tzh, aen, azh, url, hen, hzh]) => W({ id, where, level: where.includes("-") || id.endsWith("licence") ? "city" : "federal", method: "online", order,
    cur: COUNTRIES.find(x => x.code === where.slice(0, 2))!.currency, ...(id === "kw-kdipa" ? { needs: { foreignEntity: true } } : {}),
    ...(id.endsWith("licence") || id.endsWith("ruhsat") ? { segs: STORES } : {}), form: ten, title: [ten, tzh], agency: [aen, azh], how: [hen, hzh], url })),

  /* ------------------------------- US tier 1 states and cities ------------------------------- */
  // Boston's and Atlanta's city and county steps (and the Massachusetts and Georgia food manager rules) are full,
  // sourced entries in local-us.ts, as are (since 2026-10-17) the state tax and the city and county food steps for
  // Illinois and Chicago, Washington and Seattle, Florida and Miami, DC, Pennsylvania and Philadelphia, and Nevada and
  // Las Vegas. The company formations below stay here.
  ...([
    ["il-sos", "IL", "state", 20, 150, "Articles of Organization (Form LLC-5.5)", "LLC formation", "LLC 设立", "Illinois Secretary of State", "伊利诺伊州州务卿", "https://www.ilsos.gov", "Form the LLC online, or register a company formed in another state to do business in Illinois.", "在线设立 LLC，或为外州公司办理在伊利诺伊州经营的登记。", true],
    ["wa-sos", "WA", "state", 20, null, "Certificate of Formation", "LLC formation", "LLC 设立", "Washington Secretary of State, Corporations", "华盛顿州州务卿公司处", "https://ccfs.sos.wa.gov", "Form the company or register a foreign company online.", "在线设立公司或办理外州公司登记。", true],
    ["ma-sos", "MA", "state", 20, 500, "Certificate of Organization", "LLC formation", "LLC 设立", "Secretary of the Commonwealth, Corporations Division", "马萨诸塞州州务卿公司处", "https://www.sec.state.ma.us", "Form the LLC or register a foreign company online.", "在线设立 LLC 或办理外州公司登记。", true],
    ["ma-tax", "MA", "state", 30, 0, "MassTaxConnect registration", "Sales tax registration", "销售税登记", "Massachusetts Department of Revenue", "马萨诸塞州税务局", "https://mtc.dor.state.ma.us", "Register for sales tax and withholding before trading.", "开业前登记销售税和预扣税。", false],
    ["fl-sunbiz", "FL", "state", 20, 125, "Articles of Organization", "LLC formation", "LLC 设立", "Florida Division of Corporations (Sunbiz)", "佛罗里达州公司处（Sunbiz）", "https://dos.fl.gov/sunbiz/", "Form the LLC or register a foreign company online.", "在线设立 LLC 或办理外州公司登记。", true],
    ["dc-dlcp", "DC", "city", 20, null, "Basic Business License", "Corporate registration and basic business license", "公司登记与基本营业执照", "DC Department of Licensing and Consumer Protection", "华盛顿特区许可与消费者保护局", "https://dlcp.dc.gov", "Register the company, then get the basic business license for the activity.", "先登记公司，再按经营范围申请基本营业执照。", false],
    ["ga-sos", "GA", "state", 20, null, "Articles of Organization (eCorp)", "LLC formation", "LLC 设立", "Georgia Secretary of State, Corporations", "佐治亚州州务卿公司处", "https://ecorp.sos.ga.gov", "Form the LLC or register a foreign company online.", "在线设立 LLC 或办理外州公司登记。", true],
    ["ga-tax", "GA", "state", 30, 0, "Georgia Tax Center registration", "Sales tax registration", "销售税登记", "Georgia Department of Revenue", "佐治亚州税务局", "https://gtc.dor.ga.gov", "Register for sales and withholding tax online.", "在线登记销售税和预扣税。", false],
    ["pa-dos", "PA", "state", 20, 125, "Certificate of Organization", "LLC formation", "LLC 设立", "Pennsylvania Department of State", "宾夕法尼亚州州务厅", "https://file.dos.pa.gov", "Form the LLC or register a foreign company online.", "在线设立 LLC 或办理外州公司登记。", true],
    ["nv-silverflume", "NV", "state", 20, null, "Articles of Organization and State Business License", "LLC formation and state business license", "LLC 设立与州营业执照", "Nevada Secretary of State (SilverFlume)", "内华达州州务卿（SilverFlume）", "https://www.nvsilverflume.gov", "Form the company and get the state business license together online.", "在线同时设立公司并取得州营业执照。", true],
    ["co-sos", "CO", "state", 20, null, "Articles of Organization", "LLC formation", "LLC 设立", "Colorado Secretary of State", "科罗拉多州州务卿", "https://www.coloradosos.gov", "Form the LLC online with the Secretary of State, or register a company formed elsewhere.", "通过州务卿网站在线设立 LLC，或为外地公司办理登记。", true],
    ["nj-formation", "NJ", "state", 20, null, "Public Records Filing for New Business Entity", "Business formation and tax registration", "企业设立与税务登记", "NJ Division of Revenue and Enterprise Services", "新泽西州税收与企业服务处", "https://www.nj.gov/treasury/revenue/", "Form or register the company, then register for state taxes.", "设立或登记公司后登记州税务。", true],
  ] as const).map(([id, where, level, order, fee, form, ten, tzh, aen, azh, url, hen, hzh, formation]) => W({ id, where, level: level as Level, method: "online", order, fee, cur: "USD",
    ...(formation ? { needs: { newEntity: true } } : {}), ...(/food|dbpr/.test(id) ? { segs: ["restaurant"] as Segment[], needs: { food: true } } : {}),
    // a DC restaurant's basic business license is the Food Services license (dc-food in local-us.ts)
    ...(id === "dc-dlcp" ? { segs: ["retail", "seller", "warehouse"] as Segment[] } : {}),
    form, title: [ten, tzh], agency: [aen, azh], how: [hen, hzh], url,
    ...(formation ? { foreign: ["A company formed in another state or abroad registers as a foreign entity instead.", "在外州或境外成立的公司改为办理外地公司登记。"] as T } : {}) })),
];
