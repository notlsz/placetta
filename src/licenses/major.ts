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
];

/** A US state a question names, for the states the library holds. */
export const MAJOR_STATE: [string, RegExp][] = [["FL", /florida|佛罗里达/i], ["TX", /texas|得克萨斯|德克萨斯|德州/i], ["WA", /washington state|state of washington|\bseattle\b|华盛顿州|西雅图/i],
  ["CN-SH", /shanghai|上海/i], ["CN-BJ", /beijing|北京/i], ["CN-SZ", /shenzhen|深圳/i], ["CN-GD", /guangzhou|guangdong|广州|廣州|广东|廣東/i], ["CN-WH", /wuhan|hubei|武汉|武漢|湖北/i], ["CA", /california|加利福尼亚|加州/i], ["NY", /new york|纽约/i], ["MN", /minnesota|明尼苏达/i], ["NV", /nevada|内华达/i], ["OH", /\bohio\b|俄亥俄/i]];

/** A country a question names. A question that names none is read as the business's home, the United States by default. */
export const MAJOR_PLACE: [string, RegExp][] = [["HK", /hong kong|\bHK\b|香港/i], ["MO", /maca[uo]|澳门|澳門/i],
  ["CN", /mainland|\bchina\b|\bPRC\b|中国大陆|内地|shanghai|beijing|guangzhou|shenzhen|guangdong|zhejiang|hangzhou|ningbo|wuhan|hubei|上海|北京|广州|廣州|深圳|广东|廣東|浙江|杭州|宁波|武汉|武漢|湖北/i]];

/** Every sentence the library rests on, for the nightly re-read. */
export const MAJOR_SOURCES: { id: string; read: string; quote: string }[] = MAJOR.flatMap(m => [{ id: `major:${m.id}`, ...m.proof }, ...(m.more ?? []).map((x, i) => ({ id: `major:${m.id}:more${i + 1}`, ...x.proof }))]);
