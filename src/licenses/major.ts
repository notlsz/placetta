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
  /** What Odelia does, when it isn't "I prepare the application": a patent's application is the inventor's to write
   *  and file (35 U.S.C. 33), so its answer and its job say what she does instead. */
  tail?: Bi;
  job?: { steps: string[]; done: string[]; handled_by: string };
  /** The library form Odelia fills for it, when its job has one (a provisional's cover sheet). An entry with a job and
   *  no form has nothing for her to prepare: she tracks its dates and fees. */
  form?: string;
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
    // 21 CFR 1.230(b), read 2026-12-03: when it renews (the accuracy harness asks, and the answer had stopped saying)
    more: [{ text: B("It renews every other year, between October 1 and December 31 of each even-numbered year.", "每两年续期一次，在偶数年的 10 月 1 日至 12 月 31 日期间办理。"),
      proof: { quote: "during the period beginning on October 1 and ending on December 31 of each even-numbered year", read: "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-21?part=1&section=1.230" } }],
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

  // Hong Kong's food and drink licences, from FEHD's guide to which licence a food business needs, and the dutiable
  // commodities licence; first read 2026-12-02
  { id: "hk-food-factory", country: "HK", short: "Food factory licence", name: B("Food factory licence", "食物製造廠牌照"),
    who: B("A food business that prepares food for sale to be eaten off the premises (a central kitchen, a packaged food maker).", "製作食物供在處所以外食用並出售的食物業（如中央廚房、包裝食品生產）。"),
    agency: B("Food and Environmental Hygiene Department (FEHD)", "食物環境衞生署（食環署）"), url: "https://www.fehd.gov.hk/english/licensing/Guide_on_Types_of_Licences_Required.html",
    proof: { quote: "A food factory licence must be obtained from DFEH for the food business which involves the preparation of food for sale for human consumption off the premises", read: "https://www.fehd.gov.hk/english/licensing/Guide_on_Types_of_Licences_Required.html" },
    asks: /food factor|central kitchen|takeaway kitchen|packaged food|食物製造|食物制造|中央廚房|中央厨房/i },
  { id: "hk-bakery", country: "HK", short: "Bakery licence", name: B("Bakery licence", "烘製麵包餅食店牌照"),
    who: B("A business that bakes bread or other bakery products for sale, before it starts.", "烘製麵包或其他烘焙食品出售的業務，須在開業前取得。"),
    agency: B("Food and Environmental Hygiene Department (FEHD)", "食物環境衞生署（食環署）"), url: "https://www.fehd.gov.hk/english/licensing/Guide_on_Types_of_Licences_Required.html",
    proof: { quote: "A bakery licence must be obtained from DFEH for the food business which involves the baking of bread and other bakery products for sale at any premises in the territory before commencement of such business.", read: "https://www.fehd.gov.hk/english/licensing/Guide_on_Types_of_Licences_Required.html" },
    asks: /baker|bakes? bread|烘焙|麵包|面包|餅店|饼店/i },
  { id: "hk-liquor", country: "HK", short: "Liquor licence", name: B("Liquor licence", "酒牌"),
    who: B("Any premises that sells liquor, a restaurant or a bar, on top of its restaurant licence.", "售賣酒類的處所（餐廳或酒吧），須在食肆牌照以外另行取得。"),
    agency: B("Liquor Licensing Board (supported by FEHD)", "酒牌局（由食環署提供支援）"), url: "https://www.fehd.gov.hk/english/licensing/Guide_on_Types_of_Licences_Required.html",
    proof: { quote: "To sell liquor, a licence is required from the Liquor Licensing Board.", read: "https://www.fehd.gov.hk/english/licensing/Guide_on_Types_of_Licences_Required.html" },
    asks: /liquor|sell (alcohol|wine|beer|spirits)|\bbar\b|酒牌|售酒|賣酒|卖酒/i },
  { id: "hk-dutiable", country: "HK", short: "Dutiable commodities licence", name: B("Dutiable commodities licence (liquor, tobacco, fuel)", "應課稅品牌照（酒類、煙草、燃油）"),
    who: B("Anyone who imports, exports, stores or makes dutiable commodities in Hong Kong.", "在香港進出口、貯存或製造應課稅品的任何人。"),
    agency: B("Customs and Excise Department", "香港海關"), url: "https://www.info.gov.hk/info/howto/dutiable-e.htm",
    proof: { quote: "Any person who imports, exports, stores or manufactures dutiable commodities is required to possess a relevant licence; otherwise he will be prosecuted, and the maximum penalty is a fine of $1,000,000 and imprisonment for two years.", read: "https://www.info.gov.hk/info/howto/dutiable-e.htm" },
    asks: /dutiable|import.{0,30}(liquor|wine|spirits|baijiu|tobacco|cigar)|(liquor|wine|spirits|baijiu|tobacco).{0,30}import|應課稅|应课税|進口.{0,6}(酒|煙)|进口.{0,6}(酒|烟)/i },
  // Macau, first read 2026-12-02 on the government portal and IPIM's investor questions
  { id: "mo-company", country: "MO", short: "Company registration", name: B("Company registration (Commerce and Movable Property Registry)", "公司登記（商業及動產登記局）"),
    who: B("A company opened in Macau, through IPIM's one-stop service, a notary or a lawyer; IPIM sends it to the registry and declares the opening to the tax office.", "在澳門開設的公司，可經貿促局一站式服務、公證員或律師辦理；貿促局將文件轉交登記局登記，並向財政局申報開業。"),
    agency: B("Commerce and Movable Property Registry; Macao Trade and Investment Promotion Institute (IPIM)", "商業及動產登記局；澳門貿易投資促進局"), url: "https://www.ipim.gov.mo/en/investment-promotion/business-information/q-a/",
    proof: { quote: "IPIM will immediately forward the documents to the Commerce and Movable Property Registry to register the company, and to the Financial Services Bureau to declare the opening of the business.", read: "https://www.ipim.gov.mo/en/investment-promotion/business-information/q-a/" },
    more: [{ text: B("Restaurants, factories, financial companies and clinics also need their licence before they open.", "餐廳、工廠、金融公司和診所等還須先取得相應牌照才可開業。"), proof: { quote: "for some specific commercial activities (such as factories, financial companies, restaurants, clinics), the company must first obtain the corresponding authorisation/permits/licences by the competent authority before they can officially be put into operation.", read: "https://www.ipim.gov.mo/en/investment-promotion/business-information/q-a/" } }],
    asks: /regist(?:er|ration)|incorporat|set up|open|start|company|公司|開設|开设|註冊|注册|登記|登记/i },
  { id: "mo-business-tax", country: "MO", short: "Business tax registration (Form M/1)", name: B("Business tax registration (Form M/1)", "營業稅開業申報（M/1 表格）"),
    who: B("Every company starting business in Macau declares it to the Financial Services Bureau on Form M/1, 30 days before it starts.", "在澳門開業的每間公司，須於預計開業日前 30 日以 M/1 表格向財政局申報。"),
    agency: B("Financial Services Bureau (DSF)", "財政局"), url: "https://www.gov.mo/en/services/ps-1351/ps-1351b/",
    proof: { quote: "30 days before the expected date of business commencement.", read: "https://www.gov.mo/en/services/ps-1351/ps-1351b/" },
    more: [{ text: B("What to submit includes a copy of the company contract, the articles of association or the business registration.", "提交材料包括公司合同、章程或商業登記的副本。"), proof: { quote: "Either a copy of company contract, article of association or the business registration;", read: "https://www.gov.mo/en/services/ps-1351/ps-1351b/" } },
      { text: B("Starting business without declaring it first is fined MOP 200 to MOP 100,000.", "開業前未作申報，罰款澳門元 200 至 100,000。"), proof: { quote: "In case of failure to declare prior to the commencement of the business, a fine of MOP200 to MOP100,000 will be incurred;", read: "https://www.gov.mo/en/services/ps-1351/ps-1351b/" } },
      { text: B("Registering for business tax does not replace the licence the business's own regulator issues.", "營業稅登記不能代替相關政府部門發出的行政准照。"), proof: { quote: "The registration and payment of the Business Tax will not exempt the requirement of administrative license issued from relevant government body;", read: "https://www.gov.mo/en/services/ps-1351/ps-1351b/" } }],
    asks: /tax|M\/1|register|open|start|營業稅|营业税|開業|开业|稅|税/i },
  { id: "mo-food-beverage", country: "MO", short: "Food and beverage establishment licence", name: B("Food and beverage establishment licence", "飲食場所牌照"),
    who: B("A restaurant, café or bar in Macau, applied for with the Municipal Affairs Bureau (IAM) on its designated form.", "澳門的餐廳、咖啡室或酒吧，以民政總署指定表格向市政署申請。"),
    agency: B("Municipal Affairs Bureau (IAM)", "市政署"), url: "https://www.gov.mo/en/services/ps-1142/ps-1142a/",
    proof: { quote: "License and Registration Certificate of Food and Beverage Establishments First-time Application (Applicable to license system)", read: "https://www.gov.mo/en/services/ps-1142/ps-1142a/" },
    more: [{ text: B("Fee: MOP 6,000 for the first inspection and issue of the licence.", "費用：首次檢查及發出牌照費澳門元 6,000。"), proof: { quote: "Fee for first inspection and issue of license (license system): MOP 6,000", read: "https://www.gov.mo/en/services/ps-1142/ps-1142a/" } },
      { text: B("How long: 35 working days from a complete application, not counting construction.", "辦理時間：遞交齊全文件後 35 個工作日，不計工程期。"), proof: { quote: "the statutory time for approval is 35 working days excluding the construction period.", read: "https://www.gov.mo/en/services/ps-1142/ps-1142a/" } },
      { text: B("The place may open to the public only after the licence or registration certificate is issued.", "飲食場所須於發出牌照或登記證明後方可對外開放。"), proof: { quote: "food and beverage establishments can only be open to the public after issue of the license or registration certificate.", read: "https://www.gov.mo/en/services/ps-1142/ps-1142a/" } }],
    notYet: B("Which premises need the licence and which the simpler registration certificate is not verified here yet.", "哪些處所須領牌照、哪些只須登記證明，這裡尚未核實。"),
    asks: /restaurant|caf[eé]|\bbar\b|food|beverage|drink|餐廳|餐厅|飲食|饮食|咖啡|酒吧/i },
  // Mainland China, first read 2026-12-02 on gov.cn (the State Council's Market Entity Registration Regulations, the
  // Food Safety Law) and Shanghai's own portal
  { id: "cn-registration", country: "CN", short: "Business license (market entity registration)", name: B("Business license (market entity registration)", "营业执照（市场主体登记）"),
    who: B("Every business in mainland China registers before it trades; a company without registration may not do business in its name.", "在中国大陆经营的每个市场主体须先办理登记；未经登记，不得以市场主体名义从事经营活动。"),
    agency: B("Local Administration for Market Regulation", "当地市场监督管理局"), url: "https://www.gov.cn/zhengce/content/2021-08/24/content_5632964.htm",
    proof: { quote: "市场主体应当依照本条例办理登记。未经登记，不得以市场主体名义从事经营活动。", read: "https://www.gov.cn/zhengce/content/2021-08/24/content_5632964.htm" },
    more: [{ text: B("Trading without it is ordered corrected and the income confiscated.", "未经设立登记从事经营活动的，由登记机关责令改正，没收违法所得。"), proof: { quote: "未经设立登记从事经营活动的，由登记机关责令改正，没收违法所得", read: "https://www.gov.cn/zhengce/content/2021-08/24/content_5632964.htm" } },
      { text: B("What to submit includes the application, the applicants' qualification and identity documents, and documents for the address or main place of business.", "提交材料包括：申请书；申请人资格文件、自然人身份证明；住所或者主要经营场所相关文件。"), proof: { quote: "申请办理市场主体登记，应当提交下列材料： （一）申请书； （二）申请人资格文件、自然人身份证明； （三）住所或者主要经营场所相关文件；", read: "https://www.gov.cn/zhengce/content/2021-08/24/content_5632964.htm" } },
      { text: B("How long: a complete application is registered on the spot; otherwise within 3 working days.", "办理时限：材料齐全、符合法定形式的当场登记；不能当场登记的，3个工作日内予以登记。"), proof: { quote: "对申请材料齐全、符合法定形式的予以确认并当场登记。不能当场登记的，应当在3个工作日内予以登记", read: "https://www.gov.cn/zhengce/content/2021-08/24/content_5632964.htm" } }],
    asks: /regist(?:er|ration)|incorporat|set up|open|start|company|business licen|WFOE|营业执照|營業執照|执照|執照|注册|註冊|开办|開辦|开.{0,4}店|開.{0,4}店|成立公司|开.{0,3}公司|開.{0,3}公司|设立|設立/i },
  { id: "cn-food-licence", country: "CN", short: "Food business licence", name: B("Food business licence", "食品经营许可证"),
    who: B("Anyone who makes or sells food or runs a restaurant in mainland China.", "在中国大陆从事食品生产、食品销售或餐饮服务的任何人。"),
    agency: B("Local Administration for Market Regulation", "当地市场监督管理局"), url: "https://www.gov.cn/zhengce/2015-04/25/content_2853643.htm",
    proof: { quote: "从事食品生产、食品销售、餐饮服务，应当依法取得许可。", read: "https://www.gov.cn/zhengce/2015-04/25/content_2853643.htm" },
    // the 2023 Food Business Licensing and Filing Measures (SAMR Order 78), as published in the State Council Gazette
    more: [{ text: B("What to submit includes the application form and a copy of the business license.", "提交材料包括：食品经营许可申请书；营业执照或者其他主体资格证明文件复印件。"), proof: { quote: "申请食品经营许可，应当提交下列材料： （一）食品经营许可申请书； （二）营业执照或者其他主体资格证明文件复印件；", read: "https://www.gov.cn/gongbao/2023/issue_10606/202307/content_6894763.html" } },
      { text: B("How long: a decision within 10 working days of acceptance.", "办理时限：自受理申请之日起十个工作日内作出是否准予许可的决定。"), proof: { quote: "县级以上地方市场监督管理部门应当自受理申请之日起十个工作日内作出是否准予行政许可的决定。", read: "https://www.gov.cn/gongbao/2023/issue_10606/202307/content_6894763.html" } },
      { text: B("The licence is valid for five years from the decision.", "食品经营许可证有效期为五年。"), proof: { quote: "食品经营许可证发证日期为许可决定作出的日期，有效期为五年。", read: "https://www.gov.cn/gongbao/2023/issue_10606/202307/content_6894763.html" } }],
    asks: /restaurant|food|caf[eé]|tea|bakery|milk tea|餐饮|餐飲|餐厅|餐廳|食品|奶茶|茶饮|咖啡|烘焙/i },
  // Beijing and Shenzhen are read by the nightly sweep (Beijing through its bureau's home page). Guangdong (which covers
  // Guangzhou) was read in a browser on 2026-12-02: the sweep flags it three weeks before it lapses at 90 days.
  // Zhejiang's portals did not load from here, WebFetch or a browser.
  { id: "cn-bj-portal", country: "CN", state: "CN-BJ", short: "Beijing's e-Window opening portal (e窗通)", name: B("Beijing e-Window platform (e窗通)", "北京市企业服务e窗通平台"),
    who: B("In Beijing a company is opened on the e-Window platform (e窗通), the business service platform the Administration for Market Regulation's own site points to.", "在北京，企业开办通过北京市市场监督管理局官网指向的北京市企业服务e窗通平台办理。"),
    agency: B("Beijing Administration for Market Regulation", "北京市市场监督管理局"), url: "https://ect.scjgj.beijing.gov.cn/Index",
    // 2026-12-02: the platform draws itself by script, so the proof is the bureau's own home page, which links it by name
    proof: { quote: "北京市企业服务e窗通平台", read: "https://scjgj.beijing.gov.cn/" },
    asks: /regist(?:er|ration)|incorporat|set up|open|start|company|business licen|restaurant|food|营业执照|执照|注册|开办|开.{0,4}店|成立|设立|餐饮|食品/i },
  { id: "cn-sz-portal", country: "CN", state: "CN-SZ", short: "Shenzhen's business entity registration service", name: B("Shenzhen Business Entity Registration Services", "深圳市经营主体登记注册服务"),
    who: B("In Shenzhen a company is opened, changed and closed through the Administration for Market Regulation's registration service, online or at a district service centre.", "在深圳，企业开办、变更、注销通过市场监督管理局的经营主体登记注册服务办理，可网上或到各区政务服务中心办理。"),
    agency: B("Shenzhen Administration for Market Regulation", "深圳市市场监督管理局"), url: "https://amr.sz.gov.cn/xxgk/qt/ztlm/jyztdjzc/",
    proof: { quote: "经营主体登记注册(Shenzhen Business Entity Registration Services)", read: "https://amr.sz.gov.cn/xxgk/qt/ztlm/jyztdjzc/" },
    asks: /regist(?:er|ration)|incorporat|set up|open|start|company|business licen|restaurant|food|营业执照|执照|注册|开办|开.{0,4}店|成立|设立|餐饮|食品/i },
  { id: "cn-gd-portal", country: "CN", state: "CN-GD", short: "Guangdong's one-form opening service", name: B("Guangdong business opening zone (企业开办专区)", "广东政务服务网企业开办专区"),
    who: B("In Guangdong, Guangzhou included, a company is opened with one form, and everything comes back through one window.", "在广东（含广州），企业开办一表填报、一窗通取。"),
    agency: B("Guangdong Administration for Market Regulation", "广东省市场监督管理局"), url: "https://www.gdzwfw.gov.cn/",
    proof: { quote: "实现企业开办一表填报、一窗通取。", read: "https://www.gdzwfw.gov.cn/" },
    asks: /regist(?:er|ration)|incorporat|set up|open|start|company|business licen|restaurant|food|营业执照|执照|注册|开办|开.{0,4}店|成立|设立|餐饮|食品/i },
  // Wuhan, read 2026-12-02 on the Wuhan Administration for Market Regulation's own service page (Hubei's portal, where its
  // links lead, did not load from here)
  { id: "cn-wh-amr", country: "CN", state: "CN-WH", short: "Wuhan's registration and food licence services", name: B("Wuhan Administration for Market Regulation services", "武汉市市场监督管理局办事服务"),
    who: B("In Wuhan the Administration for Market Regulation handles registration, new food business licences, and the small catering licence Hubei issues to small eateries; its links lead to Hubei's government service network.", "在武汉，市场监督管理局办理登记注册、食品经营许可（新办）和小餐饮经营许可（核发），办理入口链接至湖北政务服务网。"),
    agency: B("Wuhan Administration for Market Regulation", "武汉市市场监督管理局"), url: "https://scjgj.wuhan.gov.cn/bsfw/",
    proof: { quote: "小餐饮经营许可（核发）", read: "https://scjgj.wuhan.gov.cn/bsfw/" },
    more: [{ text: B("New food business licences are applied for through the same service list.", "食品经营许可（新办）也在同一办事服务目录中办理。"), proof: { quote: "食品经营许可（新办）", read: "https://scjgj.wuhan.gov.cn/bsfw/" } }],
    asks: /regist(?:er|ration)|incorporat|set up|open|start|company|business licen|restaurant|food|caf[eé]|tea|营业执照|执照|注册|开办|开.{0,4}店|成立|设立|餐饮|食品|奶茶/i },
  { id: "cn-sh-portal", country: "CN", state: "CN-SH", short: "Shanghai's one-stop opening portal", name: B("Shanghai Online Business Registration (一网通办)", "上海企业登记在线（一网通办）"),
    who: B("In Shanghai the business license, company seal, invoices and social insurance are applied for in one step, in a day, at no fee.", "在上海，营业执照、印章、发票、基本社会保险可一站式申办，一个环节、一天办结、零费用。"),
    agency: B("Shanghai Administration for Market Regulation", "上海市市场监督管理局"), url: "https://yct.sh.gov.cn/portal_yct/",
    proof: { quote: "您可以“一站式”申办营业执照、印章、发票、基本社会保险等开办企业业务，开办企业一个环节、一天办结、零费用。", read: "https://yct.sh.gov.cn/portal_yct/" },
    asks: /regist(?:er|ration)|incorporat|set up|open|start|company|business licen|restaurant|food|营业执照|注册|开办|成立|设立|餐饮|食品/i },
  // Trademarks and company formation, first read 2026-12-03 on each office's own page (docs/LICENSES-MAJOR.md, "Trademarks
  // and incorporation"). Who may file is the first fact in each: several offices make a business abroad use a local agent.
  { id: "us-trademark", country: "US", short: "US trademark registration", name: B("Trademark registration (USPTO)", "美国商标注册（美国专利商标局）"),
    who: B("Anyone registering a mark in the United States. A business whose home is outside the United States must apply through an attorney licensed in the US.", "在美国注册商标的任何人。总部不在美国的企业，必须通过在美国执业的律师申请。"),
    agency: B("United States Patent and Trademark Office (USPTO)", "美国专利商标局（USPTO）"), url: "https://www.ecfr.gov/current/title-37/section-2.11",
    proof: { quote: "An applicant, registrant, or party to a proceeding whose domicile is not located within the United States or its territories must be represented by an attorney", read: `${R}/title-37?part=2&section=2.11` },
    more: [{ text: B("The fee to apply online is $350 for each class of goods or services.", "网上申请费为每个商品或服务类别 350 美元。"), proof: { quote: "For filing an application electronically, per class $350.00", read: `${R}/title-37?part=2&section=2.6` } }],
    notYet: B("Not verified here yet: how long examination takes, the surcharges for a free-text description or missing details, and Amazon Brand Registry's own rules.", "这里尚未核实：审查所需时间、自拟商品描述或资料不全的附加费，以及亚马逊品牌备案自身的规定。"),
    cite: "37 CFR 2.11", asks: /trade ?marks?|brand regist|商标|商標|品牌备案|品牌備案/i },
  // Patents, read 2026-12-09 on the USPTO's own pages (the founder: "licenses, permits, trademarks, patents, ein, itin
  // we can all do"). Who may file comes first: an inventor may file their own, a company must use a practitioner.
  // Placetta never writes a patent application (35 U.S.C. 33): src/forms/registry.ts, uspto-provisional.
  { id: "us-patent", country: "US", short: "US patent application", name: B("Patent application (USPTO)", "美国专利申请（美国专利商标局）"),
    who: B("A company applying in its own name must be represented by a registered patent attorney or agent.", "以公司名义申请的，必须由在 USPTO 注册的专利律师或专利代理人代理。"),
    agency: B("United States Patent and Trademark Office (USPTO)", "美国专利商标局（USPTO）"), url: "https://www.uspto.gov/patents/basics/apply/provisional-application",
    proof: { quote: "An applicant who is a juristic entity must be represented by a patent practitioner.", read: "https://www.uspto.gov/web/offices/pac/mpep/s401.html" },
    more: [
      { text: B("An inventor may file and prosecute their own application.", "发明人可以自行提交并办理自己的申请。"), proof: { quote: "An applicant for patent may file and prosecute the applicant's own case", read: "https://www.uspto.gov/web/offices/pac/mpep/s401.html" } },
      { text: B("The usual first filing is a provisional application: it needs no formal claims, isn't examined, and holds its filing date for 12 months, which can't be extended.", "通常的第一步是临时申请：无需正式的权利要求，不进行审查，申请日保留 12 个月，且不可延长。"), proof: { quote: "The 12-month pendency period cannot be extended.", read: "https://www.uspto.gov/patents/basics/apply/provisional-application" } },
      { text: B("Its filing fee is $325, or $130 for a small entity and $65 for a micro entity.", "其申请费为 325 美元；小实体 130 美元，微实体 65 美元。"), proof: { quote: "Provisional application filing fee 325.00 130.00 65.00", read: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" } },
    ],
    notYet: B("Not verified here yet: plant patents, the fees that keep a granted patent in force, and filing abroad.", "这里尚未核实：植物专利、专利授权后维持有效的费用，以及在境外申请。"),
    tail: B("I can fill the provisional's cover sheet from what you tell me and track its 12 months. I don't write or file patent applications: the inventor files in their own name, and a company needs a registered patent attorney or agent. I am not a lawyer.",
      "我可以根据您告诉我的内容填写临时申请的封面页，并跟踪它的 12 个月期限。我不撰写、也不提交专利申请：由发明人以本人名义提交；以公司名义申请的，须由注册专利律师或专利代理人代理。我不是律师。"),
    job: {
      steps: ["Confirm who files: the inventor, in their own name; a company applying in its own name needs a registered patent attorney or agent (37 CFR 1.31)",
        "Fill the provisional's cover sheet (Form PTO/SB/16) from what the inventor says; never write or edit the description, the claims or the drawings (35 U.S.C. 33)",
        "Put the cover sheet up for the inventor's approval", "The inventor files it on the USPTO's Patent Center with the description and any drawings",
        "Record the filing date, and put the nonprovisional's last day, 12 months later, on the business's dates"],
      done: ["Who files is confirmed against 37 CFR 1.31", "The cover sheet holds only what the inventor gave", "The inventor approved the cover sheet", "The filing date and the 12-month deadline are recorded"],
      handled_by: "Odelia fills the cover sheet and tracks the 12 months; the inventor files",
    },
    form: "uspto-provisional", cite: "37 CFR 1.31", asks: /(?<!design\s)\bpatent(?:s|ed|ing)?\b(?!\s+(?:and|&)\s+trademark)|(?<!外观设计|外觀設計|外观|外觀)专利(?!商标)|(?<!外观设计|外觀設計|外观|外觀)專利(?!商標)/i },
  // The application the USPTO examines, read 2026-12-09 on its own pages and fee schedule: the inventor's or a registered
  // practitioner's to write and file; Odelia lays out its deadline and fees and tracks them.
  { id: "us-patent-nonprovisional", country: "US", short: "Nonprovisional patent application", name: B("Nonprovisional (utility) patent application (USPTO)", "正式（非临时）发明专利申请（美国专利商标局）"),
    who: B("The application the USPTO examines. To keep a provisional's filing date, it must be filed within the provisional's 12 months.", "这是 USPTO 进行审查的申请。要保留临时申请的申请日，须在临时申请的 12 个月内提交。"),
    agency: B("United States Patent and Trademark Office (USPTO)", "美国专利商标局（USPTO）"), url: "https://www.uspto.gov/patents/basics/apply/utility-patent",
    proof: { quote: "must file a corresponding nonprovisional application for patent (nonprovisional application) during the 12-month pendency period of the provisional application", read: "https://www.uspto.gov/patents/basics/apply/provisional-application" },
    more: [
      { text: B("It needs a specification with a description and at least one claim, drawings where they're needed, and an oath or declaration.", "它须包括说明书（含说明和至少一项权利要求）、必要时的附图，以及誓言或声明。"), proof: { quote: "must include a specification, including a description and a claim or claims; drawings, when necessary; an oath or declaration", read: "https://www.uspto.gov/patents/basics/apply/utility-patent" } },
      { text: B("Its basic filing fee is $350, or $140 for a small entity and $70 for a micro entity.", "其基本申请费为 350 美元；小实体 140 美元，微实体 70 美元。"), proof: { quote: "Basic filing fee - Utility (paper filing also requires non-electronic filing fee under 1.16(t)) 350.00 140.00 70.00", read: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" } },
      { text: B("A small entity filing online pays $70 instead.", "小实体在线提交的，改为 70 美元。"), proof: { quote: "Basic filing fee - Utility (electronic filing for small entities) n/a 70.00 n/a", read: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" } },
      { text: B("The search fee is $770, or $308 for a small entity and $154 for a micro entity.", "检索费为 770 美元；小实体 308 美元，微实体 154 美元。"), proof: { quote: "Utility search fee 770.00 308.00 154.00", read: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" } },
      { text: B("The examination fee is $880, or $352 for a small entity and $176 for a micro entity.", "审查费为 880 美元；小实体 352 美元，微实体 176 美元。"), proof: { quote: "Utility examination fee 880.00 352.00 176.00", read: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" } },
      { text: B("A specification not filed as a DOCX file adds $430, or $172 for a small entity and $86 for a micro entity.", "说明书不以 DOCX 格式提交的，另加 430 美元；小实体 172 美元，微实体 86 美元。"), proof: { quote: "The current non-DOCX surcharge is $430, which is reduced to $172 for small entity applicants and $86 for micro entity applicants.", read: "https://www.uspto.gov/patents/basics/apply/utility-patent" } },
    ],
    tail: B("I track its deadline and its fees. I don't write or file patent applications: the description and the claims are the inventor's, or a registered patent attorney's or agent's, to write, and they file it. I am not a lawyer.",
      "我负责跟踪它的期限和费用。我不撰写、也不提交专利申请：说明书和权利要求由发明人或注册专利律师、专利代理人撰写，并由他们提交。我不是律师。"),
    job: {
      steps: ["Confirm who files: the inventor in their own name, or a registered patent attorney or agent; a company applying in its own name needs one (37 CFR 1.31)",
        "Put the last day to file, 12 months after the provisional, on the business's dates, with reminders before it",
        "Lay out the filing, search and examination fees for the entity's size, from the USPTO's fee schedule",
        "Never write or edit the description, the claims or the drawings (35 U.S.C. 33)",
        "Record the filing date and the application number the inventor or their practitioner gives"],
      done: ["Who files is confirmed against 37 CFR 1.31", "The deadline is on the business's dates", "The fees are the schedule's for the entity's size", "The filing is recorded"],
      handled_by: "The inventor or a registered practitioner writes and files it; Odelia tracks the deadline and the fees",
    },
    cite: "37 CFR 1.16", asks: /(?<!design\s)\bpatent(?:s|ed|ing)?\b(?!\s+(?:and|&)\s+trademark)|(?<!外观设计|外觀設計|外观|外觀)专利(?!商标)|(?<!外观设计|外觀設計|外观|外觀)專利(?!商標)|non-?provisional|正式专利申请|正式專利申請/i },
  // A design patent: how an article looks. No provisional, one claim, its own fees (read 2026-12-09).
  { id: "us-design-patent", country: "US", short: "US design patent application", name: B("Design patent application (USPTO)", "外观设计专利申请（美国专利商标局）"),
    who: B("Whoever invents a new, original and ornamental design for an article of manufacture.", "为制品发明新颖、原创且具装饰性外观设计的人。"),
    agency: B("United States Patent and Trademark Office (USPTO)", "美国专利商标局（USPTO）"), url: "https://www.uspto.gov/patents/basics/apply/design-patent",
    proof: { quote: "The patent law provides for the granting of design patents to whomever invents any new, original and ornamental design for an article of manufacture.", read: "https://www.uspto.gov/patents/basics/apply/design-patent" },
    more: [
      { text: B("Its application has a single claim.", "其申请只能有一项权利要求。"), proof: { quote: "A design patent application must only include a single claim", read: "https://www.uspto.gov/patents/basics/apply/design-patent" } },
      { text: B("There is no provisional application for a design.", "外观设计不能提交临时申请。"), proof: { quote: "Provisional applications for patent may not be filed for design inventions.", read: "https://www.uspto.gov/patents/basics/apply/provisional-application" } },
      { text: B("Its filing fee is $300, or $120 for a small entity and $60 for a micro entity.", "其申请费为 300 美元；小实体 120 美元，微实体 60 美元。"), proof: { quote: "Basic filing fee - Design 300.00 120.00 60.00", read: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" } },
      { text: B("The search fee is $300, or $120 for a small entity and $60 for a micro entity.", "检索费为 300 美元；小实体 120 美元，微实体 60 美元。"), proof: { quote: "Design search fee or Design CPA search fee 300.00 120.00 60.00", read: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" } },
      { text: B("The examination fee is $700, or $280 for a small entity and $140 for a micro entity.", "审查费为 700 美元；小实体 280 美元，微实体 140 美元。"), proof: { quote: "Design examination fee or Design CPA examination fee 700.00 280.00 140.00", read: "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule" } },
    ],
    notYet: B("Not verified here yet: filing a design abroad.", "这里尚未核实：在境外申请外观设计。"),
    tail: B("I track its dates and fees. I don't draw, write or file patent applications: the inventor files the design application in their own name, and a company needs a registered patent attorney or agent. I am not a lawyer.",
      "我负责跟踪它的日期和费用。我不绘制、不撰写、也不提交专利申请：外观设计申请由发明人以本人名义提交；以公司名义申请的，须由注册专利律师或专利代理人代理。我不是律师。"),
    job: {
      steps: ["Confirm who files: the inventor, in their own name; a company applying in its own name needs a registered patent attorney or agent (37 CFR 1.31)",
        "Lay out the filing, search and examination fees for the entity's size, from the USPTO's fee schedule",
        "Never draw, write or edit the drawings, the description or the claim (35 U.S.C. 33)",
        "Record the filing date and the application number the inventor or their practitioner gives, and track the USPTO's replies"],
      done: ["Who files is confirmed against 37 CFR 1.31", "The fees are the schedule's for the entity's size", "The filing is recorded"],
      handled_by: "The inventor or a registered practitioner files it; Odelia tracks the dates and the fees",
    },
    cite: "USPTO design patent guide", asks: /design patents?|外观设计专利|外觀設計專利|外观专利|外觀專利/i },
  { id: "us-incorporation", country: "US", short: "US incorporation (forming a company)", name: B("Forming a company in the United States (state registration)", "在美国成立公司（州级登记）"),
    who: B("An LLC, corporation, partnership or nonprofit. A company is formed with a state, not with the federal government, and registers in each state where it does business.", "有限责任公司、股份公司、合伙企业或非营利机构。在美国，公司是向州政府而不是联邦政府登记成立的，并须在每个开展业务的州办理登记。"),
    agency: B("Secretary of State (or its equivalent) of the state chosen", "所选州的州务卿办公室（或同类机构）"), url: "https://www.sba.gov/business-guide/launch-your-business/register-your-business",
    proof: { quote: "you’ll probably need to register with any state where you conduct business activities", read: "https://www.sba.gov/business-guide/launch-your-business/register-your-business" },
    more: [{ text: B("It needs a registered agent in the state before it files.", "提交前须在该州指定一名注册代理人。"), proof: { quote: "you’ll need a registered agent in your state before you file", read: "https://www.sba.gov/business-guide/launch-your-business/register-your-business" } }],
    notYet: B("Each state sets its own form, fee and time. Delaware is in the library; name the state and I'll say what is verified for it.", "各州自行规定表格、费用和时间。特拉华州已收录；请告诉我是哪个州，我会说明该州已核实的内容。"),
    cite: "U.S. Small Business Administration", asks: /incorporat|certificate of incorporation|articles of (incorporation|organization)|form (a|an|the) (company|corporation|llc)|set up (a|an|the) (company|corporation|llc)|\bLLC\b|注册公司|成立公司|公司注册/i },
  { id: "us-de-incorporation", country: "US", state: "DE", short: "Delaware incorporation", name: B("Incorporation in Delaware (Certificate of Incorporation)", "在特拉华州注册公司（公司注册证书）"),
    who: B("A business forming a Delaware corporation: it names a registered agent in Delaware, then files a Certificate of Incorporation.", "在特拉华州成立公司的企业：先指定一名特拉华州注册代理人，再提交公司注册证书。"),
    agency: B("Delaware Division of Corporations", "特拉华州公司注册处"), url: "https://corplaw.delaware.gov/forming-delaware-corporation/",
    proof: { quote: "Delaware law requires every legal entity to maintain a registered agent", read: "https://corplaw.delaware.gov/forming-delaware-corporation/" },
    more: [{ text: B("The last step is filing the Certificate of Incorporation.", "最后一步是提交公司注册证书。"), proof: { quote: "Finally, file a Certificate of Incorporation.", read: "https://corplaw.delaware.gov/forming-delaware-corporation/" } }],
    notYet: B("Not verified here yet: Delaware's filing fee and franchise tax, the EIN, and registering to do business in the state where the store is.", "这里尚未核实：特拉华州的申请费和特许经营税、EIN，以及在门店所在州办理的外州公司登记。"),
    cite: "Delaware Division of Corporations", asks: /incorporat|certificate of incorporation|form (a|an|the) (company|corporation)|set up (a|an|the) (company|corporation)|注册公司|成立公司|公司注册/i },
  { id: "hk-company", country: "HK", short: "Company incorporation", name: B("Incorporation of a local limited company (Companies Registry)", "成立本地有限公司（公司註冊處）"),
    who: B("A business incorporating a local company in Hong Kong: the application goes to the Companies Registry online or in hard copy, with the fee.", "在香港成立本地公司的企業：申請連同費用，可經網上或以印本形式交公司註冊處。"),
    agency: B("Companies Registry", "公司註冊處"), url: "https://www.cr.gov.hk/en/faq/local-company/incorporation.htm",
    proof: { quote: "The application fee for incorporation of a local company having a share capital is HK$1,545.", read: "https://www.cr.gov.hk/en/faq/local-company/incorporation.htm" },
    notYet: B("That fee is for an application delivered online and leaves out the business registration fee and levy. Not verified here yet: how long the certificate takes and the company secretary's requirements.", "上述費用適用於網上交付的申請，不包括商業登記費及徵費。這裡尚未核實：發出證書所需時間，以及公司秘書的規定。"),
    cite: "Companies Registry", asks: /regist(?:er|ration)|incorporat|set up|open|start|company|公司|開設|开设|註冊|注册|登記|登记/i },
  { id: "hk-trademark", country: "HK", short: "Trade mark registration", name: B("Trade mark registration (Intellectual Property Department)", "商標註冊（知識產權署）"),
    who: B("A business registering a trade mark in Hong Kong. A mark registered in mainland China or elsewhere is not protected in Hong Kong until it is registered there.", "在香港註冊商標的企業。在內地或其他地方註冊的商標，須在香港註冊後才在香港受保護。"),
    agency: B("Intellectual Property Department, Trade Marks Registry", "知識產權署商標註冊處"), url: "https://www.ipd.gov.hk/en/trade-marks/apply-for-a-trade-mark/how-to-apply-to-register-a-trade-mark/index.html",
    proof: { quote: "HK$2,000 to apply to register a trade mark in one class of goods or services; and HK$1,000 for each additional class of goods or services.", read: "https://www.ipd.gov.hk/en/trade-marks/apply-for-a-trade-mark/how-to-apply-to-register-a-trade-mark/index.html" },
    more: [{ text: B("With nothing missing and no objection, registration can take as little as 6 months.", "如申請沒有不足之處，亦無人反對，最快約 6 個月可完成註冊。"), proof: { quote: "the whole application process can take as little as 6 months from receipt of application to registration.", read: "https://www.ipd.gov.hk/en/trade-marks/apply-for-a-trade-mark/application-process/index.html" } }],
    cite: "Intellectual Property Department", asks: /trade ?marks?|brand regist|商标|商標|品牌备案|品牌備案/i },
  { id: "mo-trademark", country: "MO", short: "Trademark registration", name: B("Trademark registration (Economic and Technological Development Bureau)", "商標註冊（經濟及科技發展局）"),
    who: B("A business registering a trademark in Macau. An applicant who is not a Macau resident or establishment applies through an appointed agent.", "在澳門註冊商標的企業。申請人如非澳門居民或在澳門沒有營業場所，須由委託的代理人辦理。"),
    agency: B("Economic and Technological Development Bureau (DSEDT)", "經濟及科技發展局"), url: "https://www.gov.mo/en/services/ps-1314/ps-1314a/",
    proof: { quote: "if the applicant (individual or body corporate) is not a Macao SAR resident or establishment, the form should be signed by an appointed agent", read: "https://www.gov.mo/en/services/ps-1314/ps-1314a/" },
    more: [{ text: B("The fee to apply is 1,000 patacas.", "申請費為澳門元 1,000 元。"), proof: { quote: "Application for registration: 1 000 patacas", read: "https://www.gov.mo/en/services/ps-1314/ps-1314a/" } },
      { text: B("The fee is paid within 8 working days of applying.", "費用須於申請後 8 個工作日內繳付。"), proof: { quote: "within 8 working days upon the application", read: "https://www.gov.mo/en/services/ps-1314/ps-1314a/" } }],
    notYet: B("Not verified here yet: how long registration takes.", "這裡尚未核實：註冊所需時間。"),
    cite: "Economic and Technological Development Bureau", asks: /trade ?marks?|brand regist|商标|商標|品牌备案|品牌備案/i },
  { id: "cn-trademark", country: "CN", short: "Trademark registration", name: B("Trademark registration (China National Intellectual Property Administration)", "商标注册（国家知识产权局）"),
    who: B("A business registering a trademark in mainland China. A foreign person or company must apply through a trademark agency set up under Chinese law.", "在中国大陆注册商标的企业。外国人或者外国企业必须委托依法设立的商标代理机构办理。"),
    agency: B("China National Intellectual Property Administration (CNIPA), Trademark Office", "国家知识产权局商标局"), url: "https://www.gov.cn/zhuanti/2013-08/30/content_2624426.htm",
    proof: { quote: "外国人或者外国企业在中国申请商标注册和办理其他商标事宜的，应当委托依法设立的商标代理机构办理。", read: "https://www.gov.cn/zhuanti/2013-08/30/content_2624426.htm" },
    more: [{ text: B("A revised Trademark Law takes effect on January 1, 2027.", "修订后的《商标法》自 2027 年 1 月 1 日起施行。"), proof: { quote: "本法自2027年1月1日起施行", read: "https://www.cnipa.gov.cn/art/2026/6/26/art_3685_206939.html" } },
      { text: B("Under the revised law the agency rule applies to a foreign person, company or organization with no residence or place of business in China.", "按新法，在中国没有经常居所或者营业所的外国人、外国企业或者外国其他组织，须委托商标代理机构办理。"), proof: { quote: "在中国没有经常居所或者营业所的外国人、外国企业或者外国其他组织在中国申请商标注册和办理其他商标事宜的，应当委托依法设立的商标代理机构办理", read: "https://www.cnipa.gov.cn/art/2026/6/26/art_3685_206939.html" } }],
    notYet: B("Not verified here yet: the official fee and how long examination takes.", "这里尚未核实：官方收费和审查所需时间。"),
    cite: "Trademark Law of the People's Republic of China, Article 18", asks: /trade ?marks?|brand regist|商标|商標|品牌备案|品牌備案/i },
  { id: "gb-trademark", country: "GB", short: "UK trade mark registration", name: B("Trade mark registration (Intellectual Property Office)", "英国商标注册（英国知识产权局）"),
    who: B("A business registering a trade mark in the United Kingdom, online or by post.", "在英国注册商标的企业，可网上或邮寄申请。"),
    agency: B("Intellectual Property Office (IPO)", "英国知识产权局（IPO）"), url: "https://www.gov.uk/how-to-register-a-trade-mark/apply",
    proof: { quote: "Registering a trade mark costs at least £205.", read: "https://www.gov.uk/how-to-register-a-trade-mark/apply" },
    notYet: B("Not verified here yet: the fee for each extra class, how long it takes, and the address-for-service rule for a business outside the UK.", "这里尚未核实：每增加一个类别的费用、所需时间，以及英国境外企业的送达地址要求。"),
    cite: "GOV.UK", asks: /trade ?marks?|brand regist|商标|商標|品牌备案|品牌備案/i },
  { id: "gb-company", country: "GB", short: "UK company registration", name: B("Registering a limited company (Companies House)", "注册英国有限公司（英国公司注册处）"),
    who: B("A business registering a private limited company in the United Kingdom.", "在英国注册私人有限公司的企业。"),
    agency: B("UK registrar of companies (Companies House)", "英国公司注册处（Companies House）"), url: "https://www.gov.uk/limited-company-formation/register-your-company",
    proof: { quote: "It costs £100 and can be paid by debit or credit card.", read: "https://www.gov.uk/limited-company-formation/register-your-company" },
    more: [{ text: B("Registered online, a company is usually registered within 24 hours.", "网上注册通常 24 小时内完成。"), proof: { quote: "Your company is usually registered within 24 hours.", read: "https://www.gov.uk/limited-company-formation/register-your-company" } }],
    notYet: B("Not verified here yet: identity verification for directors and the registered office rules.", "这里尚未核实：董事身份验证和注册办公地址的规定。"),
    cite: "GOV.UK", asks: /regist(?:er|ration)|incorporat|set up|open|start|company|公司|開設|开设|註冊|注册|登記|登记/i },
  { id: "ca-trademark", country: "CA", short: "Canadian trademark registration", name: B("Trademark registration (Canadian Intellectual Property Office)", "加拿大商标注册（加拿大知识产权局）"),
    who: B("A business registering a trademark in Canada.", "在加拿大注册商标的企业。"),
    agency: B("Canadian Intellectual Property Office (CIPO)", "加拿大知识产权局（CIPO）"), url: "https://ised-isde.canada.ca/site/canadian-intellectual-property-office/en/trademarks/fees-trademarks",
    proof: { quote: "For the first class of goods or services to which the application relates 2026 fee: $491.06", read: "https://ised-isde.canada.ca/site/canadian-intellectual-property-office/en/trademarks/fees-trademarks" },
    notYet: B("That is the 2026 online fee in Canadian dollars; the page lists $499.41 for 2027 and a fee for each extra class. Not verified here yet: how long examination takes.", "这是 2026 年网上申请的费用（加元）；该页列明 2027 年为 499.41 加元，每增加一个类别另收费。这里尚未核实：审查所需时间。"),
    cite: "Canadian Intellectual Property Office", asks: /trade ?marks?|brand regist|商标|商標|品牌备案|品牌備案/i },
  // France's trade mark office, from its own page (read 2026-12-04, through WebFetch: the shell can't reach inpi.fr).
  // inpi.fr joins the agency registry from an official page: the French administration's own entry for the online
  // service (entreprendre.service-public.gouv.fr/vosdroits/R60529) names INPI as its issuer and links to inpi.fr.
  // In production on 2026-12-03 a French trademark was refused, "inpi.fr isn't an official agency site".
  { id: "fr-trademark", country: "FR", short: "French trademark registration", name: B("Trademark registration (INPI)", "法国商标注册（法国国家工业产权局）"),
    who: B("Any person or company may register a trademark in France.", "任何自然人或法人都可以在法国注册商标。"),
    agency: B("Institut national de la propriété industrielle (INPI)", "法国国家工业产权局（INPI）"), url: "https://www.inpi.fr/realiser-demarches/propriete-intellectuelle/deposant-et-cout-dune-marque",
    proof: { quote: "Toute personne physique ou morale peut déposer une marque.", read: "https://www.inpi.fr/realiser-demarches/propriete-intellectuelle/deposant-et-cout-dune-marque" },
    more: [
      { text: B("Filed online, it costs €190 for one class of goods or services.", "网上申请，一个商品或服务类别的费用为 190 欧元。"), proof: { quote: "Dépôt électronique : 190 € pour une classe de produits et/ou services", read: "https://www.inpi.fr/realiser-demarches/propriete-intellectuelle/deposant-et-cout-dune-marque" } },
      { text: B("Each additional class costs €40.", "每增加一个类别加收 40 欧元。"), proof: { quote: "Classe supplémentaire : 40 € par classe additionnelle.", read: "https://www.inpi.fr/realiser-demarches/propriete-intellectuelle/deposant-et-cout-dune-marque" } },
      { text: B("An applicant neither domiciled nor established in France, the EU or the EEA must file through a representative.", "在法国、欧盟或欧洲经济区既无住所也无营业场所的申请人，必须委托代理人办理。"), proof: { quote: "le déposant n'est ni domicilié ni établi en France ou dans un pays de l'UE ou de l'EEE", read: "https://www.inpi.fr/realiser-demarches/propriete-intellectuelle/deposant-et-cout-dune-marque" } },
    ],
    notYet: B("Not verified here yet: how long examination and registration take.", "这里尚未核实：审查和注册所需时间。"),
    cite: "INPI", asks: /trade ?marks?|brand regist|\bmarques?\b|商标|商標|品牌备案|品牌備案/i },
  { id: "ca-incorporation", country: "CA", short: "Federal incorporation", name: B("Federal incorporation (Corporations Canada)", "加拿大联邦公司注册（Corporations Canada）"),
    who: B("A business incorporating federally in Canada, online with Corporations Canada.", "在加拿大办理联邦公司注册的企业，可在 Corporations Canada 网上办理。"),
    agency: B("federal corporate registry (Corporations Canada)", "加拿大公司注册局（Corporations Canada）"), url: "https://ised-isde.canada.ca/site/corporations-canada/en/services-fees-and-processing-times",
    proof: { quote: "It will cost $200 and will take 1 day.", read: "https://ised-isde.canada.ca/site/corporations-canada/en/services-fees-and-processing-times" },
    notYet: B("That is the online fee in Canadian dollars. Not verified here yet: registering in each province where the business operates, and the director residency rule.", "这是网上办理的费用（加元）。这里尚未核实：在经营所在各省办理的省级登记，以及董事居民身份的规定。"),
    cite: "Corporations Canada", asks: /incorporat|set up (a|an|the) (company|corporation)|form (a|an|the) (company|corporation)|注册公司|成立公司|公司注册/i },
];

/** A US state a question names, for the states the library holds. */
export const MAJOR_STATE: [string, RegExp][] = [["DE", /delaware|特拉华|德拉瓦/i], ["FL", /florida|佛罗里达/i], ["TX", /texas|得克萨斯|德克萨斯|德州/i], ["WA", /washington state|state of washington|\bseattle\b|华盛顿州|西雅图/i],
  ["CN-SH", /shanghai|上海/i], ["CN-BJ", /beijing|北京/i], ["CN-SZ", /shenzhen|深圳/i], ["CN-GD", /guangzhou|guangdong|广州|廣州|广东|廣東/i], ["CN-WH", /wuhan|hubei|武汉|武漢|湖北/i], ["CA", /california|加利福尼亚|加州/i], ["NY", /new york|纽约/i], ["MN", /minnesota|明尼苏达/i], ["NV", /nevada|内华达/i], ["OH", /\bohio\b|俄亥俄/i]];

/** A country a question names. A question that names none is read as the business's home, the United States by default. */
export const MAJOR_PLACE: [string, RegExp][] = [["HK", /hong kong|\bHK\b|香港/i], ["MO", /maca[uo]|澳门|澳門/i],
  ["CN", /mainland|\bchina\b|\bPRC\b|中国大陆|内地|shanghai|beijing|guangzhou|shenzhen|guangdong|zhejiang|hangzhou|ningbo|wuhan|hubei|上海|北京|广州|廣州|深圳|广东|廣東|浙江|杭州|宁波|武汉|武漢|湖北/i],
  ["GB", /united kingdom|\bUK\b|britain|england|scotland|wales|英国|英國/i], ["CA", /canada|加拿大/i],
  // named and not held yet: a question about one of these gets no answer here, never the United States' law by default
  ["EU", /\bEU\b|european union|\beurope\b|欧盟|歐盟|欧洲|歐洲/i], ["FR", /france|法国|法國/i], ["ES", /\bspain\b|西班牙/i], ["DEU", /germany|德国|德國/i], ["IT", /\bitaly\b|意大利|義大利/i], ["NL", /netherlands|荷兰|荷蘭/i],
  ["SG", /singapore|新加坡/i], ["AU", /australia|澳大利亚|澳洲/i], ["MX", /(?<!new )\bmexico\b|墨西哥/i], ["BR", /brazil|巴西/i], ["MY", /malaysia|马来西亚|馬來西亞/i], ["AE", /\bUAE\b|emirates|dubai|abu dhabi|阿联酋|迪拜/i],
  ["SA", /saudi|沙特/i], ["JP", /japan|日本/i], ["KR", /korea|韩国|韓國/i], ["TW", /taiwan|台湾|台灣|臺灣/i], ["IN", /\bindia\b|印度(?!尼)/i], ["ID", /indonesia|印尼|印度尼西亚/i], ["TH", /thailand|泰国|泰國/i], ["VN", /vietnam|越南/i], ["PH", /philippines|菲律宾|菲律賓/i]];

/** Every sentence the library rests on, for the nightly re-read. */
export const MAJOR_SOURCES: { id: string; read: string; quote: string }[] = MAJOR.flatMap(m => [{ id: `major:${m.id}`, ...m.proof }, ...(m.more ?? []).map((x, i) => ({ id: `major:${m.id}:more${i + 1}`, ...x.proof }))]);
