/* The high-cost regulated licenses: the ones that take months and a specialist (a money transmitter, an FDA
   registration, a firearms or alcohol permit). Same rule as the forms and visa libraries: a license is here only with
   the sentence that states it and the address it was read at, and the nightly re-read checks every one
   (scripts/eval/proof-dump.ts). What is not here is not known, and the answer says so.

   First read 2026-12-02: the United States' federal layer, quoted from the Code of Federal Regulations on ecfr.gov.
   The state layer (a money transmitter license in each state, a liquor license) is not in yet; each entry says what
   it leaves out in `notYet`. */
import { B, type Bi } from "../bi";

export type MajorProof = { quote: string; read: string };
export type MajorLicense = {
  id: string; country: string; short: string; name: Bi;
  /** Who needs it, in the source's terms. */
  who: Bi; agency: Bi; url: string; proof: MajorProof;
  more?: { text: Bi; proof: MajorProof }[];
  /** A US state's own license (two-letter code). It answers only when the question names that state, beside the federal entry. */
  state?: string;
  /** What this entry does not cover yet, said to the person every time. */
  notYet?: Bi;
  /** How the source is cited, when it isn't the federal regulation. */
  cite?: string;
  /** The words a question uses for it. */
  asks: RegExp;
};

const R = "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current";
const cfr = (title: number, part: number, section: string) => ({ read: `${R}/title-${title}?part=${part}&section=${section}`, url: `https://www.ecfr.gov/current/title-${title}/section-${section}` });
const FDA = B("U.S. Food and Drug Administration (FDA)", "美国食品药品监督管理局（FDA）");
const TTB = B("Alcohol and Tobacco Tax and Trade Bureau (TTB)", "美国酒精和烟草税务贸易局（TTB）");

const msb = cfr(31, 1022, "1022.380"), drug = cfr(21, 207, "207.17"), device = cfr(21, 807, "807.20"), food = cfr(21, 1, "1.225"), dea = cfr(21, 1301, "1301.11"),
  ffl = cfr(27, 478, "478.41"), imp = cfr(27, 1, "1.20"), dsp = cfr(27, 19, "19.71"), brew = cfr(27, 25, "25.61"), tob = cfr(27, 40, "40.61"), ddtc = cfr(22, 122, "122.1");

export const MAJOR: MajorLicense[] = [
  { id: "us-msb", country: "US", short: "FinCEN MSB registration", name: B("Money services business registration (money transmitter, federal)", "货币服务企业注册（汇款业务，联邦层面）"),
    who: B("A money services business, which includes a money transmitter, registers with FinCEN.", "货币服务企业（包括汇款机构）须向 FinCEN 注册。"),
    agency: B("Financial Crimes Enforcement Network (FinCEN)", "美国金融犯罪执法网络（FinCEN）"), url: msb.url,
    proof: { quote: "A money services business must be registered by filing such form as FinCEN may specify with FinCEN", read: msb.read },
    more: [
      { text: B("It is renewed for each registration period.", "每个注册期都须续期。"), proof: { quote: "A money services business must be registered for the initial registration period and each renewal period.", read: msb.read } },
      { text: B("A change in ownership or more agents means registering again within 180 days.", "所有权变更或代理人增加后，须在 180 天内重新注册。"), proof: { quote: "The registration form must be filed not later than 180 days after such change in ownership, transfer of voting power or equity interests, or increase in agents.", read: msb.read } },
    ],
    notYet: B("Each state also licenses money transmitters under its own law. Those state licenses, their bonds and their fees are not verified here yet.", "各州还依本州法律对汇款业务发放牌照。各州牌照及其保证金和费用，这里尚未核实。"),
    asks: /money transmi|money services business|\bMSB\b|remittance|fincen|汇款|货币服务|资金转移/i },
  { id: "us-fda-drug", country: "US", short: "FDA drug establishment registration", name: B("Drug establishment registration", "药品生产场所注册"),
    who: B("Manufacturers, repackers, relabelers and salvagers register each establishment, in the US or abroad, whose drugs are sold in or imported into the US.", "生产、分装、重新贴标和回收药品的企业，须为每个场所注册；产品销往或进口至美国的境外场所同样适用。"),
    agency: FDA, url: drug.url,
    proof: { quote: "all manufacturers, repackers, relabelers, and salvagers must register each domestic establishment that manufactures, repacks, relabels, or salvages a drug", read: drug.read },
    notYet: B("Approval of the drug itself (an NDA, an ANDA, an OTC monograph) is a separate matter and is not covered here.", "药品本身的审批（NDA、ANDA、OTC 专论）另行办理，这里不涉及。"),
    asks: /\bdrug (establishment|registration|manufactur)|pharmaceutical|fda.{0,20}drug|药品.{0,6}(注册|生产)|制药/i },
  { id: "us-fda-device", country: "US", short: "FDA device registration and listing", name: B("Medical device establishment registration and listing", "医疗器械企业注册与产品列名"),
    who: B("The owner or operator of an establishment that makes or processes a device for human use registers and lists its devices.", "生产或加工人用医疗器械的场所，其所有人或经营者须注册并列名产品。"),
    agency: FDA, url: device.url,
    proof: { quote: "who is engaged in the manufacture, preparation, propagation, compounding, assembly, or processing of a device intended for human use shall register and submit listing information for those devices in commercial distribution", read: device.read },
    notYet: B("Clearance or approval of the device (a 510(k), a PMA) is separate and is not covered here.", "器械本身的上市许可（510(k)、PMA）另行办理，这里不涉及。"),
    asks: /medical device|device (registration|listing|establishment)|510\(k\)|医疗器械/i },
  { id: "us-fda-food", country: "US", short: "FDA food facility registration", name: B("Food facility registration", "食品设施注册"),
    who: B("The owner, operator or agent in charge of a facility that makes, packs or holds food registers it.", "生产、包装或存放食品的设施，其所有人、经营者或负责人须注册。"),
    agency: FDA, url: food.url,
    proof: { quote: "If you are an owner, operator, or agent in charge of a domestic facility, you must register your facility whether or not the food from the facility enters interstate commerce.", read: food.read },
    asks: /food facility registration|fda.{0,20}(food|registration)|\bfda\b|食品设施注册|FDA/i },
  { id: "us-dea", country: "US", short: "DEA registration", name: B("Controlled substances registration", "管制药品注册"),
    who: B("Anyone who manufactures, distributes, dispenses, imports or exports a controlled substance.", "生产、分销、调配、进口或出口管制药品的任何人。"),
    agency: B("Drug Enforcement Administration (DEA)", "美国缉毒局（DEA）"), url: dea.url,
    proof: { quote: "Every person who manufactures, distributes, dispenses, imports, or exports any controlled substance or who proposes to engage in the manufacture, distribution, dispensing, importation or exportation of any controlled substance shall obtain a registration", read: dea.read },
    asks: /controlled substance|\bDEA\b|管制药品|管制物质/i },
  { id: "us-ffl", country: "US", short: "Federal firearms license", name: B("Federal firearms license", "联邦枪支许可证"),
    who: B("An importer or manufacturer of firearms or ammunition, or a dealer in firearms, before starting the business.", "枪支弹药的进口商、制造商或枪支经销商，须在开业前取得。"),
    agency: B("Bureau of Alcohol, Tobacco, Firearms and Explosives (ATF)", "美国烟酒枪炮及爆炸物管理局（ATF）"), url: ffl.url,
    proof: { quote: "Each person intending to engage in business as an importer or manufacturer of firearms or ammunition, or a dealer in firearms shall, before commencing such business, obtain the license required by this subpart", read: ffl.read },
    asks: /firearm|\bFFL\b|ammunition|gun (shop|store|dealer)|枪支|弹药/i },
  { id: "us-ttb-importer", country: "US", short: "TTB importer's basic permit", name: B("Basic permit to import alcohol", "酒类进口基本许可证"),
    who: B("Anyone in the business of importing distilled spirits, wine or malt beverages into the US.", "从事向美国进口蒸馏酒、葡萄酒或麦芽饮料业务的任何人。"),
    agency: TTB, url: imp.url,
    proof: { quote: "No person, except pursuant to a basic permit issued under the Act, shall: ( a ) Engage in the business of importing into the United States distilled spirits, wine, or malt beverages", read: imp.read },
    notYet: B("A state liquor license is separate and is not verified here yet.", "各州的酒类牌照另行办理，这里尚未核实。"),
    asks: /import.{0,30}(alcohol|wine|spirits|beer|liquor|baijiu|sake)|(alcohol|wine|spirits|liquor).{0,30}import|basic permit|进口.{0,8}(酒|白酒|葡萄酒)|酒类进口/i },
  { id: "us-ttb-dsp", country: "US", short: "Distilled spirits plant", name: B("Distilled spirits plant registration and permit", "蒸馏酒厂注册与许可"),
    who: B("Anyone setting up a distilled spirits plant.", "设立蒸馏酒厂的任何人。"), agency: TTB, url: dsp.url,
    proof: { quote: "In order to establish a distilled spirits plant, a person must register the plant with TTB and obtain an operating permit and/or a basic permit.", read: dsp.read },
    asks: /distiller|distilled spirits plant|蒸馏酒厂|酿酒厂/i },
  { id: "us-ttb-brewer", country: "US", short: "Brewer's Notice", name: B("Brewer's Notice (Form 5130.10)", "啤酒厂通知（5130.10 表）"),
    who: B("Anyone starting business as a brewer, before the first brew.", "开办啤酒厂的任何人，须在开工前办理。"), agency: TTB, url: brew.url,
    proof: { quote: "Each person must, before commencing business as a brewer, give notice on Form 5130.10.", read: brew.read },
    asks: /brewer|brewery|啤酒厂|精酿/i },
  { id: "us-ttb-tobacco", country: "US", short: "Tobacco manufacturer's permit", name: B("Permit to manufacture tobacco products", "烟草制品生产许可证"),
    who: B("Every person who manufactures tobacco products.", "生产烟草制品的任何人。"), agency: TTB, url: tob.url,
    proof: { quote: "every person who manufactures tobacco products must qualify for, and obtain, a permit as a manufacturer of tobacco products in accordance with the provisions of this part", read: tob.read },
    asks: /tobacco|cigar|cigarette|烟草|卷烟|雪茄/i },
  { id: "us-ddtc", country: "US", short: "DDTC registration", name: B("Defense trade registration (ITAR)", "国防贸易注册（ITAR）"),
    who: B("Anyone in the US in the business of manufacturing, exporting or temporarily importing defense articles, or furnishing defense services.", "在美国从事国防物品制造、出口或临时进口，或提供国防服务的任何人。"),
    agency: B("Directorate of Defense Trade Controls, U.S. Department of State", "美国国务院国防贸易管制局"), url: ddtc.url,
    proof: { quote: "Any person who engages in the United States in the business of manufacturing or exporting or temporarily importing defense articles, or furnishing defense services, is required to register with the Directorate of Defense Trade Controls", read: ddtc.read },
    asks: /\bITAR\b|defense (article|trade|service)|\bDDTC\b|国防物品|军品出口/i },
  // The state layer for money transmitters, first read 2026-12-02: six states whose statute or regulator page could be
  // read and quoted. A state not here is not verified, and the answer says so.
  { id: "us-fl-mt", country: "US", state: "FL", short: "Florida money transmitter license", name: B("Florida money transmitter license", "佛罗里达州汇款业务牌照"),
    who: B("Anyone in the business of transmitting money in Florida, on top of the federal registration.", "在佛罗里达州从事汇款业务的任何人，须在联邦注册之外另行取得。"),
    agency: B("Florida Office of Financial Regulation", "佛罗里达州金融监管办公室"), url: "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0500-0599/0560/Sections/0560.125.html",
    proof: { quote: "A person may not engage in the business of a money services business or deferred presentment provider in this state unless the person is licensed or registered, or exempted from licensure or registration under this chapter.", read: "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0500-0599/0560/Sections/0560.125.html" }, cite: "Florida Statutes 560.125",
    asks: /money transmi|money services business|\bMSB\b|remittance|汇款|货币服务|资金转移/i },
  { id: "us-tx-mt", country: "US", state: "TX", short: "Texas money transmitter license", name: B("Texas money transmitter license", "得克萨斯州汇款业务牌照"),
    who: B("Anyone in the business of transmitting money in Texas, on top of the federal registration.", "在得克萨斯州从事汇款业务的任何人，须在联邦注册之外另行取得。"),
    agency: B("Texas Department of Banking", "得克萨斯州银行厅"), url: "https://www.dob.texas.gov/money-services-businesses",
    proof: { quote: "A money services business that conducts currency exchange or money transmission activities as defined by Chapter 152 of the Texas Finance Code must be licensed by the Department.", read: "https://www.dob.texas.gov/money-services-businesses" }, cite: "Texas Department of Banking",
    asks: /money transmi|money services business|\bMSB\b|remittance|汇款|货币服务|资金转移/i },
  { id: "us-wa-mt", country: "US", state: "WA", short: "Washington money transmitter license", name: B("Washington money transmitter license", "华盛顿州汇款业务牌照"),
    who: B("Anyone in the business of transmitting money in Washington, on top of the federal registration.", "在华盛顿州从事汇款业务的任何人，须在联邦注册之外另行取得。"),
    agency: B("Washington State Department of Financial Institutions", "华盛顿州金融机构部"), url: "https://lawfilesext.leg.wa.gov/law/RCW/RCW%20%2019%20%20TITLE/RCW%20%2019%20.230%20%20CHAPTER/RCW%20%2019%20.230%20.030.htm",
    proof: { quote: "A person may not engage in the business of money transmission, or advertise, solicit, or hold itself out as providing money transmission, unless the person is:", read: "https://lawfilesext.leg.wa.gov/law/RCW/RCW%20%2019%20%20TITLE/RCW%20%2019%20.230%20%20CHAPTER/RCW%20%2019%20.230%20.030.htm" }, cite: "RCW 19.230.030",
    asks: /money transmi|money services business|\bMSB\b|remittance|汇款|货币服务|资金转移/i },
  { id: "us-mn-mt", country: "US", state: "MN", short: "Minnesota money transmitter license", name: B("Minnesota money transmitter license", "明尼苏达州汇款业务牌照"),
    who: B("Anyone in the business of transmitting money in Minnesota, on top of the federal registration.", "在明尼苏达州从事汇款业务的任何人，须在联邦注册之外另行取得。"),
    agency: B("Minnesota Department of Commerce", "明尼苏达州商务部"), url: "https://www.revisor.mn.gov/statutes/cite/53B.36",
    proof: { quote: "A person is prohibited from engaging in the business of money transmission, or advertising, soliciting, or representing that the person provides money transmission, unless the person is licensed under this chapter.", read: "https://www.revisor.mn.gov/statutes/cite/53B.36" }, cite: "Minnesota Statutes 53B.36",
    asks: /money transmi|money services business|\bMSB\b|remittance|汇款|货币服务|资金转移/i },
  { id: "us-nv-mt", country: "US", state: "NV", short: "Nevada money transmitter license", name: B("Nevada money transmitter license", "内华达州汇款业务牌照"),
    who: B("Anyone in the business of transmitting money in Nevada, on top of the federal registration.", "在内华达州从事汇款业务的任何人，须在联邦注册之外另行取得。"),
    agency: B("Nevada Financial Institutions Division", "内华达州金融机构处"), url: "https://www.leg.state.nv.us/NRS/NRS-671.html",
    proof: { quote: "A person shall not engage in the business of money transmission or advertise, solicit or hold himself, herself or itself out as providing money transmission unless the person:", read: "https://www.leg.state.nv.us/NRS/NRS-671.html" }, cite: "NRS 671.040",
    asks: /money transmi|money services business|\bMSB\b|remittance|汇款|货币服务|资金转移/i },
  { id: "us-oh-mt", country: "US", state: "OH", short: "Ohio money transmitter license", name: B("Ohio money transmitter license", "俄亥俄州汇款业务牌照"),
    who: B("Anyone in the business of transmitting money in Ohio, on top of the federal registration.", "在俄亥俄州从事汇款业务的任何人，须在联邦注册之外另行取得。"),
    agency: B("Ohio Division of Financial Institutions", "俄亥俄州金融机构处"), url: "https://codes.ohio.gov/ohio-revised-code/section-1315.02",
    proof: { quote: "shall receive, directly or indirectly and by any means, money or its equivalent for transmission from a person located in this state, unless that person receiving the money or its equivalent for transmission is a licensee", read: "https://codes.ohio.gov/ohio-revised-code/section-1315.02" }, cite: "Ohio Revised Code 1315.02",
    asks: /money transmi|money services business|\bMSB\b|remittance|汇款|货币服务|资金转移/i },
  // California was read in a browser (leginfo refuses automated readers), so the nightly re-read cannot see it and it
  // stops being stated 90 days after the last browser read. New York's page answers the nightly reader.
  { id: "us-ca-mt", country: "US", state: "CA", short: "California money transmitter license", name: B("California money transmitter license", "加利福尼亚州汇款业务牌照"),
    who: B("Anyone in the business of transmitting money in California, on top of the federal registration.", "在加利福尼亚州从事汇款业务的任何人，须在联邦注册之外另行取得。"),
    agency: B("California Department of Financial Protection and Innovation", "加利福尼亚州金融保护与创新部"), url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=FIN&sectionNum=2030",
    proof: { quote: "A person shall not engage in the business of money transmission in this state, or advertise, solicit, or hold itself out as providing money transmission in this state, unless the person is licensed or exempt from licensure under this division or is an agent of a person licensed or exempt from licensure under this division.", read: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=FIN&sectionNum=2030" }, cite: "California Financial Code 2030",
    asks: /money transmi|money services business|\bMSB\b|remittance|汇款|货币服务|资金转移/i },
  { id: "us-ny-mt", country: "US", state: "NY", short: "New York money transmitter license", name: B("New York money transmitter license", "纽约州汇款业务牌照"),
    who: B("Anyone in the business of receiving money for transmission or transmitting it in New York, on top of the federal registration.", "在纽约州从事收款代汇或汇款业务的任何人，须在联邦注册之外另行取得。"),
    agency: B("New York State Department of Financial Services", "纽约州金融服务部"), url: "https://www.nysenate.gov/legislation/laws/BNK/641",
    proof: { quote: "No person shall engage in the business of selling or issuing checks, or engage in the business of receiving money for transmission or transmitting the same, without a license therefor obtained from the superintendent as provided in this article", read: "https://www.nysenate.gov/legislation/laws/BNK/641" }, cite: "New York Banking Law 641",
    asks: /money transmi|money services business|\bMSB\b|remittance|汇款|货币服务|资金转移/i },
  // Hong Kong, first read 2026-12-02 on the regulators' own pages
  { id: "hk-mso", country: "HK", short: "Money service operator licence", name: B("Money service operator licence (remittance and money changing)", "金钱服务经营者牌照（汇款及货币兑换）"),
    who: B("Anyone who wishes to operate a remittance or money changing service in Hong Kong.", "任何拟在香港经营汇款或货币兑换服务的人。"),
    agency: B("Customs and Excise Department, Hong Kong", "香港海关"), url: "https://eservices.customs.gov.hk/MSOS/index?request_locale=en",
    proof: { quote: "a person who wishes to operate a remittance and / or money changing service (i.e. money service as defined under the AMLO) is required to apply for a licence from the Commissioner of Customs & Excise (CCE).", read: "https://eservices.customs.gov.hk/MSOS/index?request_locale=en" },
    more: [{ text: B("Operating without the licence is an offence: a fine of HK$100,000 and six months' imprisonment.", "无牌经营属犯罪：可处罚款港币 10 万元及监禁 6 个月。"), proof: { quote: "Operating a money service without obtaining a money service operator licence from the CCE is an offence and liable to conviction of a fine of $100,000 and imprisonment for six months.", read: "https://eservices.customs.gov.hk/MSOS/index?request_locale=en" } }],
    asks: /money (service|chang)|remittance|money transmi|\bMSO\b|汇款|找换|货币兑换|金钱服务/i },
  { id: "hk-vatp", country: "HK", short: "Virtual asset trading platform licence", name: B("Virtual asset trading platform licence", "虚拟资产交易平台牌照"),
    who: B("A centralised virtual asset trading platform that does business in Hong Kong or actively markets to Hong Kong investors.", "在香港经营业务或向香港投资者积极推广服务的中心化虚拟资产交易平台。"),
    agency: B("Securities and Futures Commission (SFC)", "香港证券及期货事务监察委员会（证监会）"), url: "https://www.sfc.hk/en/Welcome-to-the-Fintech-Contact-Point/Virtual-assets/Virtual-asset-trading-platforms-operators",
    proof: { quote: "centralised virtual asset trading platforms carrying on their businesses in Hong Kong, or actively marketing their services to Hong Kong investors, are required to be licensed and regulated by the SFC.", read: "https://www.sfc.hk/en/Welcome-to-the-Fintech-Contact-Point/Virtual-assets/Virtual-asset-trading-platforms-operators" },
    asks: /virtual asset|crypto|digital asset|exchange platform|虚拟资产|加密货币|数字资产/i },
  { id: "hk-sfc", country: "HK", short: "SFC licence for a regulated activity", name: B("SFC licence (securities, futures, advising, asset management)", "证监会牌照（证券、期货、提供意见、资产管理）"),
    who: B("A corporation that is not an authorized financial institution and carries on a business in a regulated activity in Hong Kong.", "并非认可财务机构、在香港经营受规管活动业务的法团。"),
    agency: B("Securities and Futures Commission (SFC)", "香港证券及期货事务监察委员会（证监会）"), url: "https://www.sfc.hk/en/Regulatory-functions/Intermediaries/Licensing/Do-you-need-a-licence-or-registration",
    proof: { quote: "you need a licence if you are not an authorized financial institution and: you are a corporation carrying on a business in a regulated activity in Hong Kong", read: "https://www.sfc.hk/en/Regulatory-functions/Intermediaries/Licensing/Do-you-need-a-licence-or-registration" },
    notYet: B("Which of the regulated activity types a business falls under, and the capital each one needs, are not verified here yet.", "某项业务属于哪一类受规管活动，以及各类所需的资本，这里尚未核实。"),
    asks: /\bSFC\b|securities|asset management|fund manage|broker|futures|证监会|证券|资产管理|基金管理|期货/i },
];

/** A US state a question names, for the states the library holds. */
export const MAJOR_STATE: [string, RegExp][] = [["FL", /florida|佛罗里达/i], ["TX", /texas|得克萨斯|德克萨斯|德州/i], ["WA", /washington state|state of washington|\bseattle\b|华盛顿州|西雅图/i],
  ["CA", /california|加利福尼亚|加州/i], ["NY", /new york|纽约/i], ["MN", /minnesota|明尼苏达/i], ["NV", /nevada|内华达/i], ["OH", /\bohio\b|俄亥俄/i]];

/** A country a question names. A question that names none is read as the business's home, the United States by default. */
export const MAJOR_PLACE: [string, RegExp][] = [["HK", /hong kong|\bHK\b|香港/i]];

/** Every sentence the library rests on, for the nightly re-read. */
export const MAJOR_SOURCES: { id: string; read: string; quote: string }[] = MAJOR.flatMap(m => [{ id: `major:${m.id}`, ...m.proof }, ...(m.more ?? []).map((x, i) => ({ id: `major:${m.id}:more${i + 1}`, ...x.proof }))]);
