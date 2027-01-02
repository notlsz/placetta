// The beachhead's state layer and the local steps the held-out accuracy set (scripts/eval/heldout) found missing, read
// from the agencies' own pages on 2026-10-18. State: Maryland's formation, sales tax and unemployment accounts, Georgia's
// unemployment account, the retail alcohol license of every beachhead state that issues one at the state level, New
// Jersey's plan review rule and Maryland's trader's license. County: San Mateo County's food permits, Gwinnett County's,
// Montgomery County's (Maryland) and Los Angeles County Public Works for unincorporated places. City: Fremont,
// Cupertino, Milpitas, Daly City, Arcadia, Alhambra, Torrance, Fort Lee, Sugar Land, Duluth (Georgia), Henderson,
// Bellevue, Quincy and Rockville. Each entry's proof is the sentence on its source page that states the requirement.
import { B } from "../bi";
import type { OfficialForm } from "./registry";

const R = "restaurant" as const, T = "retail" as const, S = "seller" as const, W = "warehouse" as const;
const ALL = [R, T, S, W];
const READ = "2026-10-18";
const P = (quote: string, read: string) => ({ quote, read, checked: READ });

const LAC_HOWTO = "https://admin.publichealth.lacounty.gov/eh/inspection/how-to-obtain-restaurant-food-facility-permit.htm";
const NJ_RULE = "https://www.nj.gov/health/ceohs/documents/phfpp/Chapter%2024%20w%20Cottage%20Food%20Rules%201-18-22.pdf";
const SL = "https://www.sugarlandtx.gov/DocumentCenter/View/26923/Pre-Opening-New-Construction-Remodel-and-Change-of-Ownership-Requirements";
const DUL_NEW = "https://www.duluthga.net/services/city_clerk/new_business_applications/index.php";
const GW = "https://www.gnrhealth.com/?p=97";
const GW_REQ = "https://gnrhealth.com/wp-content/uploads/2024/08/Food-Service-Plan-Review-Requirements-fillable-3-11-16-JER.pdf";
const MOCO_FOOD = "https://www.montgomerycountymd.gov/HHS-Special/LandRLicenseFoodService.html";
const ROCK = "https://www.rockvillemd.gov/?p=61177";
const BEL = "https://bellevuewa.gov/city-government/departments/finance/business-taxes/business-licenses";
const PAL_LICENSES = "https://www.paloalto.gov/Business/New-Business/Licenses-and-Permits";
const PAL_REGISTRY = "https://www.paloalto.gov/Business/Business-Registry-and-Tax";
const PAL_BUILDING = "https://paloalto.gov/Departments/Planning-Development-Services/Development-Services/Apply-for-a-Permit/Apply-for-a-Building-Permit";
const RBS_FAQ = "https://www.abc.ca.gov/education/rbs/frequently-asked-questions";
const PAL_PARKLET = "https://www.paloalto.gov/Departments/Public-Works/Engineering-Services/Ongoing-Parklet-Program";
/** A proof read on 2026-12-06 (the founder's six places: Palo Alto's own steps had been "We'll confirm"). */
const P6 = (quote: string, read: string) => ({ quote, read, checked: "2026-12-06" });
/** A proof read on 2026-12-09 (the autonomy builder: Palo Alto's parklets, docs/AUTONOMY.md item 1). */
const P9 = (quote: string, read: string) => ({ quote, read, checked: "2026-12-09" });

type Proof = { quote: string; read: string; checked: string };
const f = (o: Omit<OfficialForm, "checked" | "fields"> & { proof: Proof }): OfficialForm => ({ ...o, checked: "page", fields: [] });

export const BEACHHEAD: OfficialForm[] = [
  /* ------------------------------------------------ Maryland ------------------------------------------------ */
  // A firm that sells only a service is no trader: "'Trader' means a person who operates a room or other place of business
  // for selling goods" and goods are "tangible personal property" (Md. Code, Bus. Reg. § 17-101(c), (h), read Dec 10).
  f({ id: "md-trader", form: "Trader's License", title: B("Trader's license", "商贩执照（Trader's License）"),
    agency: B("Clerk of the Circuit Court (your county)", "所在县巡回法院书记官"), level: "county", where: "MD", segments: [T, S], unless: ["services"], method: "in_person", order: 56,
    how: B("Anyone who sells goods in Maryland, other than a grower or manufacturer, gets this from the county's Circuit Court clerk before selling, after opening a sales tax account and registering the entity with SDAT.", "除种植者或制造商外，在马里兰州销售商品者须在销售前向所在县巡回法院书记官申领，申领前须已开立销售税账户并在 SDAT 登记实体。"),
    url: "https://www.marylandcomptroller.gov/businesses/new-business/business-licenses.html", info: "https://www.marylandcomptroller.gov/businesses/new-business/business-licenses.html",
    fee: null, feeNote: B("Set by the inventory value; the clerk bills it.", "按存货价值核定，由书记官开具账单。"), renews: B("Every year, by May 1.", "每年 5 月 1 日前。"),
    proof: P("may not offer for sale, sell or otherwise dispose of any goods within Maryland, without first obtaining a trader's license", "https://www.marylandcomptroller.gov/businesses/new-business/business-licenses.html"),
    plain: B("Maryland's license to sell goods, from the county court clerk.", "马里兰州的商品销售执照，由县法院书记官发放。") }),
  // Montgomery County (Maryland): food licensing for the whole county, Rockville and Gaithersburg included
  f({ id: "moco-cfsm", form: "Certified Food Service Manager (Montgomery County Code 15-8)", title: B("Certified food service manager", "注册餐饮服务经理"),
    agency: B("Montgomery County Department of Health and Human Services", "蒙哥马利县卫生与公众服务局"), level: "county", where: "MOCO", segments: [R, T], needs: { food: true }, method: "in_person", order: 40,
    how: B("The facility must be under the immediate control of a Certified Food Service Manager, licensed by the county; the manager brings the application and certificate in person.", "场所须由经县政府认证的注册餐饮服务经理直接管理；经理须本人携带申请表和证书到场办理。"),
    url: MOCO_FOOD, info: MOCO_FOOD, fee: null,
    attach: [B("Certified Food Manager certification print-out", "食品经理证书打印件")],
    proof: P("a licensee must not operate a food service facility unless the facility is under the immediate control of a Certified Food Service Manager.", MOCO_FOOD) }),
  // Rockville issues its own building and occupancy permits
  f({ id: "rock-building", form: "Building and trade permits (MGO Connect)", title: B("Building permit for the build-out", "装修建筑许可证"),
    agency: B("City of Rockville Inspection Services", "罗克维尔市检查服务处"), level: "city", where: "ROC", segments: [R, T, W], needs: { buildout: true }, method: "portal", order: 65,
    how: B("Apply through MGO Connect before construction; most permits need inspections before the work is final.", "施工前通过 MGO Connect 申请；多数许可在完工前须经检查。"),
    url: "https://www.rockvillemd.gov/mgoconnect", info: ROCK, fee: null,
    attach: [B("Building Design Checklist", "建筑设计核对表（Building Design Checklist）"), B("Architectural and Structural Drawings", "建筑和结构图纸"), B("Approved Site Plan", "已批准的场地平面图")],
    proof: P("Commercial and residential properties in the City of Rockville are required to obtain permits before starting construction projects", ROCK) }),
  f({ id: "rock-occupancy", form: "Commercial Occupancy Permit Application", title: B("Commercial occupancy permit", "商业使用许可"),
    agency: B("City of Rockville Inspection Services", "罗克维尔市检查服务处"), level: "city", where: "ROC", segments: [R, T, W], method: "portal", order: 62,
    how: B("A commercial tenant applies through MGO Connect; the city inspects before the permit issues.", "商业租户通过 MGO Connect 申请，市政府检查后签发。"),
    url: "https://www.rockvillemd.gov/mgoconnect", info: ROCK, fee: null, proof: P("Commercial Occupancy Permit Application", ROCK) }),

  /* ------------------------------------------------ Georgia ------------------------------------------------ */
  f({ id: "ga-dol", form: "Application for GDOL Tax Account or Status Change (DOL-1N, formerly DOL-1A)", title: B("Unemployment insurance tax account (DOL-1N)", "失业保险税账户（DOL-1N）"),
    agency: B("Georgia Department of Labor", "佐治亚州劳工部"), level: "state", where: "GA", segments: ALL, needs: { employees: true }, method: "pdf_mail", order: 60,
    how: B("Employers with a quarterly payroll of $1,500, or a worker in 20 weeks of a year, mail the signed Employer Status Report (DOL-1N, the form the FAQ calls DOL-1A) to the Department of Labor, then file quarterly tax and wage reports.", "季度工资达 1,500 美元或一年内有 20 周雇有员工的雇主，须将签字的雇主状况报告（DOL-1N，即常见问题中所称的 DOL-1A）寄给劳工部，之后按季申报税款和工资。"),
    url: "https://dol.georgia.gov/node/2291", info: "https://dol.georgia.gov/node/2291", pdf: "https://dol.georgia.gov/document/unemployment-tax/application-gdol-tax-account-or-status-change-dol-1n/download", fee: 0,
    proof: P("You must complete an Application for GDOL Tax Account or Status Change (DOL-1A) form and return it to the Georgia Department of Labor", "https://dol.georgia.gov/node/2291") }),
  f({ id: "ga-alcohol", form: "Georgia retail alcohol license (Georgia Tax Center)", title: B("Georgia state alcohol license, with the local license", "佐治亚州酒类执照（及地方执照）"),
    agency: B("Georgia Department of Revenue, Alcohol and Tobacco Division", "佐治亚州税务局酒类与烟草处"), level: "state", where: "GA", segments: [R, T], needs: { alcohol: true }, method: "online", order: 71,
    how: B("Filed online in the Georgia Tax Center; the city or county licenses the place first and sets its own requirements.", "通过佐治亚税务中心在线申请；须先取得所在市或县的执照，并满足其要求。"),
    url: "https://gtc.dor.ga.gov", info: "https://dor.georgia.gov/alcohol/apply-license-sell-alcohol", fee: null,
    // the Department's "Renew an Alcohol License" page (read 2026-12-27 with curl): one season for every license, from
    // the first business day of September through December 31, whenever the license was issued. The page adds "Renew
    // before November 1 to ensure you receive your license before January 1st of the following year", and its retail
    // steps and renewal delays pages state no other day
    renews: B("Every year by December 31.", "每年 12 月 31 日前。"),
    renewsProof: { quote: "The alcohol renewal season begins the first business day of September thru December 31st of each year.", read: "https://dor.georgia.gov/alcohol/renew-alcohol-license", checked: "2026-12-27" },
    proof: P("Applicants must file and complete the appropriate license online using the Georgia Tax Center (GTC).", "https://dor.georgia.gov/alcohol/apply-license-sell-alcohol") }),
  f({ id: "gw-plan-review", form: "Food Service Plan Review", title: B("Food service plan review", "餐饮服务图纸审查"),
    agency: B("Gwinnett County Environmental Health (GNR Public Health)", "格威内特县环境卫生处（GNR 公共卫生）"), level: "county", where: "GWIN", segments: [R, T], needs: { food: true, buildout: true }, method: "in_person", order: 60,
    how: B("Submit scaled drawings for new construction and remodels, the menu, equipment and water heater sheets and the notarized public benefits affidavit, with the plan review fee paid at application.", "新建和改建须提交按比例图纸、菜单、设备与热水器规格表及经公证的公共福利宣誓书，申请时缴纳审图费。"),
    url: GW_REQ, info: GW, fee: null, proof: P("review of plans prior to construction, permitting establishments, and conducting inspections to insure code compliance.", GW) }),
  f({ id: "gw-food-permit", form: "Food Service Permit", title: B("Food service permit", "餐饮服务许可证"),
    agency: B("Gwinnett County Environmental Health (GNR Public Health)", "格威内特县环境卫生处（GNR 公共卫生）"), level: "county", where: "GWIN", segments: [R, T], needs: { food: true }, method: "in_person", order: 76,
    how: B("The permit application goes in with the plan review packet; the annual fee may be paid before the opening inspection for new construction.", "许可申请随图纸审查材料一并提交；新建场所的年费可在开业检查前缴纳。"),
    url: GW_REQ, info: GW_REQ, fee: null, proof: P("Food Service Permit Application Front Page (page 1)", GW_REQ) }),
  f({ id: "dul-zoning", form: "Business Zoning and Use Certificate", title: B("Business zoning and use certificate", "营业分区与用途证明"),
    agency: B("City of Duluth Planning and Development", "德卢斯市规划与发展局"), level: "city", where: "DUL", segments: ALL, method: "online", order: 48,
    how: B("Step one of Duluth's business license: confirm the zoning allows the use, before signing a lease.", "德卢斯营业执照的第一步：在签租约前确认分区允许该用途。"),
    url: DUL_NEW, info: DUL_NEW, fee: null, proof: P("Step 1 - Obtain ZONING USE VERIFICATION", DUL_NEW) }),
  f({ id: "dul-otc", form: "Occupational Tax Certificate (OTC)", title: B("Duluth occupational tax certificate (business license)", "德卢斯营业税证书（营业执照）"),
    agency: B("City of Duluth, City Clerk", "德卢斯市书记官办公室"), level: "city", where: "DUL", segments: ALL, method: "online", order: 55,
    how: B("Apply online after Planning approves the zoning; inside Duluth city limits no Gwinnett County certificate is needed. Processing is generally 10 to 14 business days.", "分区获规划部门批准后在线申请；位于德卢斯市界内的无需格威内特县证书。办理一般需 10 至 14 个工作日。"),
    url: DUL_NEW, info: "https://www.duluthga.net/services/city_clerk/occupational_tax/index.php", fee: null, takes: B("Generally 10 to 14 business days.", "一般 10 至 14 个工作日。"), takesDays: 14, takesSource: `${DUL_NEW} (${READ})`,
    renews: B("Every year.", "每年。"), after: [{ form: "dul-zoning", label: B("Zoning use verified", "分区用途已核实") }],
    proof: P("Every business in the City is required to apply for an Occupational Tax Certificate (OTC) and renew it annually", "https://www.duluthga.net/services/city_clerk/occupational_tax/index.php") }),

  /* ------------------------------------------------ Texas ------------------------------------------------ */
  f({ id: "tx-tabc", form: "Wine and Malt Beverage Retailer's Permit (BG), or Mixed Beverage (MB) with spirits", title: B("Texas alcohol permit (beer and wine: BG)", "德州酒类许可证（啤酒和葡萄酒：BG）"),
    agency: B("Texas Alcoholic Beverage Commission", "德州酒类饮料委员会"), level: "state", where: "TX", segments: [R], needs: { alcohol: true }, method: "online", order: 71,
    how: B("A restaurant serving beer and wine applies for the BG permit; spirits take a Mixed Beverage permit. The application goes with the Required Certifications form signed by the city and county officials.", "供应啤酒和葡萄酒的餐厅申请 BG 许可证；供应烈酒须申请混合饮料许可证。申请须附市、县官员签署的必要认证表。"),
    url: "https://www.tabc.texas.gov/static/sites/default/files/2021-08/required-certifications-form-l-cert.pdf", info: "https://www.tabc.texas.gov/static/sites/default/files/2021-08/wine-and-malt-beverage-retailers-permit-bg-on-premise-lc.pdf",
    fee: null, proof: P("You are authorized to sell wine and malt beverages at your bar or restaurant.", "https://www.tabc.texas.gov/static/sites/default/files/2021-08/wine-and-malt-beverage-retailers-permit-bg-on-premise-lc.pdf"),
    // TABC's own sheet for the BG permit, under "License Renewal" (read 2026-12-30 with curl; the page's "its" is the page's):
    // two years from the day of issue, renewal open from 30 days before it expires, and TABC sends a notice
    renews: B("Every two years.", "每两年一次。"),
    renewsProof: { quote: "Your license is valid for two years from the date its issued.", read: "https://www.tabc.texas.gov/static/sites/default/files/2021-08/wine-and-malt-beverage-retailers-permit-bg-on-premise-lc.pdf", checked: "2026-12-30" },
    plain: B("The state permit to serve beer and wine in Texas.", "在德州供应啤酒和葡萄酒的州许可证。") }),
  f({ id: "sl-plan-review", form: "Food establishment plan review (Citizen Self-Service portal)", title: B("Food establishment plan review", "食品经营场所图纸审查"),
    agency: B("City of Sugar Land Permits Office", "糖城许可办公室"), level: "city", where: "SUG", segments: [R, T], needs: { food: true, buildout: true }, method: "portal", order: 60,
    how: B("Plans for new construction, remodels and changes of ownership go in online through the Citizen Self-Service portal.", "新建、改建和更换业主的图纸通过市民自助服务门户在线提交。"),
    url: SL, info: SL, fee: null, proof: P("Plan reviews are only accepted online through Citizen Self-Service (CSS) Portal.", SL) }),
  f({ id: "sl-food-permit", form: "Food permit application", title: B("Food permit", "食品许可证"),
    agency: B("City of Sugar Land Food Inspection Program", "糖城食品检查项目"), level: "city", where: "SUG", segments: [R, T], needs: { food: true }, method: "online", order: 76,
    how: B("Complete the food permit application before asking for the final food inspection; one employee with a food manager certification must be on duty whenever open.", "申请最终食品检查前须完成食品许可申请；营业期间须有一名持食品经理证书的员工在岗。"),
    url: SL, info: SL, fee: null, proof: P("Food permit application must be completed prior to requesting a final food inspection.", SL) }),
  f({ id: "sl-co", form: "Certificate of Occupancy", title: B("Certificate of Occupancy", "占用证"),
    agency: B("City of Sugar Land Permits Office", "糖城许可办公室"), level: "city", where: "SUG", segments: [R, T, W], method: "online", order: 62,
    how: B("Apply on the city's Citizen Self-Service portal (Tenant Change of Occupancy Application); the Permits Office emails the certificate once Fire and Building approve.", "在市政府自助服务门户提交（Tenant Change of Occupancy Application）；消防和建筑检查通过后，许可办公室通过电子邮件签发。"),
    url: SL, info: SL, fee: null, proof: P("the permits office will issue you a new Certificate of Occupancy via email.", SL) }),

  /* ------------------------------------------------ Virginia, Washington, New Jersey, Massachusetts, Pennsylvania, Florida ------------------------------------------------ */
  f({ id: "va-abc", form: "Retail license (on-premises wine and beer, or mixed beverage)", title: B("Virginia ABC retail license (on-premises wine and beer)", "弗吉尼亚州酒类管理局零售执照（堂饮葡萄酒与啤酒）"),
    agency: B("Virginia Alcoholic Beverage Control Authority", "弗吉尼亚州酒类饮料管理局"), level: "state", where: "VA", segments: [R], needs: { alcohol: true }, method: "online", order: 71,
    how: B("A restaurant applies to Virginia ABC for the retail license that fits what it serves; selling alcohol without one is a misdemeanor. The locality's fee is paid too.", "餐厅按所供应的酒类向弗吉尼亚州酒类管理局申请相应零售执照；无照售酒属轻罪。另须缴纳地方费用。"),
    url: "https://www.abc.virginia.gov/licenses", info: "https://law.lis.virginia.gov/vacode/title4.1/chapter3/section4.1-302/", fee: null,
    // Code of Virginia § 4.1-203(D), on the General Assembly's own site (read 2027-01-01 with curl): a license runs to the
    // last day of the twelfth month after it is granted or of the month and year named on it, and the Board "may grant
    // licenses for one year or for multiple years, not to exceed three years". The term is the Board's to set, so no date
    // is read from this line and Odelia asks for the one printed on the license (as Washington's, below)
    renews: B("Every one to three years, by the date printed on the license.", "每一至三年续期，日期以执照所印为准。"),
    renewsProof: { quote: "shall continue until the last day of the twelfth month next ensuing or the last day of the designated month and year of expiration", read: "https://law.lis.virginia.gov/vacode/title4.1/chapter2/section4.1-203/", checked: "2027-01-01" },
    proof: P("who is not licensed sells any alcoholic beverages except as permitted by this subtitle, he shall be guilty of a Class 1 misdemeanor.", "https://law.lis.virginia.gov/vacode/title4.1/chapter3/section4.1-302/") }),
  f({ id: "wa-lcb", form: "Beer and/or wine restaurant license (RCW 66.24.320)", title: B("Beer and/or wine restaurant license", "餐厅啤酒和/或葡萄酒执照"),
    agency: B("Washington State Liquor and Cannabis Board", "华盛顿州酒类与大麻管理局"), level: "state", where: "WA", segments: [R], needs: { alcohol: true }, method: "online", order: 71,
    how: B("Added to the Washington business license as a liquor license application; $600 a year for beer and wine together.", "作为酒类执照申请附加在华盛顿州营业执照上；啤酒和葡萄酒合并年费 600 美元。"),
    url: "https://secure.dor.wa.gov/home", info: "https://app.leg.wa.gov/RCW/default.aspx?cite=66.24.320", fee: 600, feeNote: B("$600 a year for a combined beer and wine license ($300 for one).", "啤酒和葡萄酒合并执照每年 600 美元（单项 300 美元）。"), 
    // the Liquor and Cannabis Board's own "Renew Your License" page (read 2026-12-30 with curl): the yearly fee is due on
    // the license's expiration date, the Department of Revenue sends the notice about 45 days before it, and the page
    // gives no day of the year and does not count the first term from the approval, so no date is read from this line
    // and Odelia asks for the one printed on the license (as Florida's, above)
    renews: B("Every year, by the date printed on the license.", "每年续期，日期以执照所印为准。"),
    renewsProof: { quote: "You must pay your annual license fee before or on your expiration date to avoid late renewal penalties", read: "https://lcb.wa.gov/licensing/renew-your-license", checked: "2026-12-30" },
    proof: P("a beer and/or wine restaurant license to sell beer, including strong beer, or wine, or both, at retail, for consumption on the premises.", "https://app.leg.wa.gov/RCW/default.aspx?cite=66.24.320") }),
  f({ id: "nj-abc", form: "Plenary retail consumption license (municipal)", title: B("Retail alcohol license from the municipality", "市镇签发的酒类零售执照"),
    agency: B("Your municipality's issuing authority, with the NJ Division of Alcoholic Beverage Control", "所在市镇签发机关（会同新泽西州酒类管理处）"), level: "city", where: "NJ", segments: [R, T], needs: { alcohol: true }, method: "in_person", order: 71,
    how: B("New Jersey retail licenses are issued by the municipality, mostly by transfer of an existing license under the town's population limit; ABC reviews the transfer.", "新泽西州零售执照由市镇签发，多数须在人口配额内受让现有执照；由州酒类管理处审核转让。"),
    url: "https://www.njoag.gov/about/divisions-and-offices/division-of-alcoholic-beverage-control-home/licensing-bureau-applications-and-information/", info: "https://www.njoag.gov/about/divisions-and-offices/division-of-alcoholic-beverage-control-home/licensing-bureau-applications-and-information/", fee: null,
    proof: P("The Licensing Bureau is responsible for processing and reviewing all retail license transfer and renewal applications submitted by municipalities", "https://www.njoag.gov/about/divisions-and-offices/division-of-alcoholic-beverage-control-home/licensing-bureau-applications-and-information/") }),
  f({ id: "nj-plan-review", form: "Plan submission and approval (N.J.A.C. 8:24-9.1)", title: B("Food establishment plan review", "食品经营场所图纸审查"),
    agency: B("Your municipal health department (N.J.A.C. 8:24-9.1)", "所在市镇卫生部门（N.J.A.C. 8:24-9.1）"), level: "city", where: "NJ", segments: [R, T], needs: { food: true, buildout: true }, method: "in_person", order: 60,
    how: B("New Jersey's food code: plans go to the local health authority for approval before building, converting or remodeling a food establishment.", "新泽西州食品法规：新建、改造或改建食品经营场所前，须将图纸提交当地卫生部门批准。"),
    url: NJ_RULE, info: NJ_RULE, fee: null, except: ["EDI", "FTL"],
    proof: P("A permit applicant or operator shall submit to the health authority properly prepared plans and specifications for review and approval before:", NJ_RULE) }),
  f({ id: "ma-alcohol", form: "Section 12 on-premises license (M.G.L. c.138)", title: B("Alcohol license from the local licensing authority (section 12)", "地方许可机关签发的酒类执照（第 12 条）"),
    agency: B("Your city or town's licensing board, with the Alcoholic Beverages Control Commission", "所在市镇许可委员会（会同酒类饮料管理委员会）"), level: "city", where: "MA", segments: [R], needs: { alcohol: true }, method: "in_person", order: 71,
    how: B("A licensed common victualler applies to the local licensing authority for a wines-and-malt or all-alcohol license; the ABCC approves it.", "持普通餐饮执照者向地方许可机关申请葡萄酒与麦芽饮料或全酒类执照，由酒类饮料管理委员会批准。"),
    url: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter138/Section2", info: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter138/Section2", fee: null,
    // M.G.L. c.138 § 23, on the General Court's own site (read 2027-01-02 with curl): every license under the chapter ends
    // December 31 of the year it is issued, "unless otherwise provided in such provisions"; a section 12 license held
    // for the whole year is an annual one, so one issued in November still ends that December 31 (as Georgia's, above).
    // A seasonal license has its own dates and is not this row's
    renews: B("Every year by December 31.", "每年 12 月 31 日前。"),
    renewsProof: { quote: "shall expire on December thirty-first of the year of issue", read: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter138/Section23", checked: "2027-01-02" },
    proof: P("sell or expose or keep for sale, store, transport, import or export alcoholic beverages or alcohol, except as authorized by this chapter", "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXX/Chapter138/Section2") }),
  f({ id: "pa-plcb", form: "Restaurant liquor license (new, or by transfer)", title: B("Pennsylvania restaurant liquor license", "宾夕法尼亚州餐厅酒类执照"),
    agency: B("Pennsylvania Liquor Control Board", "宾夕法尼亚州酒类管理委员会"), level: "state", where: "PA", segments: [R], needs: { alcohol: true }, method: "online", order: 71,
    how: B("Restaurant licenses are limited by county quota, so most are bought from an existing holder and transferred with the PLCB's approval.", "餐厅执照受县配额限制，多数须向现有持照人购买并经委员会批准转让。"),
    url: "https://www.lcb.pa.gov/Licensing/Pages/default.aspx", info: "https://www.lcb.pa.gov/Licensing/Pages/default.aspx", fee: null,
    proof: P("The PLCB issues, renews and validates retail and wholesale alcohol licenses.", "https://www.lcb.pa.gov/Licensing/Pages/default.aspx") }),
  f({ id: "fl-abt", form: "Alcoholic beverage license (2COP beer and wine on premises, or quota/SRX)", title: B("Florida alcoholic beverage license", "佛罗里达州酒类执照"),
    agency: B("Florida Department of Business and Professional Regulation, Division of Alcoholic Beverages and Tobacco", "佛罗里达州商业与职业监管局酒类与烟草处"), level: "state", where: "FL", segments: [R, T], needs: { alcohol: true }, method: "online", order: 71,
    how: B("Apply to the Division for the license that fits what you sell: beer and wine on premises, or a quota or special restaurant license for spirits.", "按销售内容向该处申请相应执照：堂饮啤酒和葡萄酒，或供应烈酒所需的配额执照或特别餐厅执照。"),
    url: "https://www2.myfloridalicense.com/alcoholic-beverages-and-tobacco/", info: "https://www2.myfloridalicense.com/alcoholic-beverages-and-tobacco/", fee: null,
    // Florida Statutes § 561.26(1), on the Legislature's own site (read 2026-12-29 with curl): only annual licenses, renewed
    // on a schedule the Division sets, "which may provide for a semiannual schedule based on a division of the state into two
    // geographic regions". The Division's two renewal notices (ABT-Group1-Renewal.pdf, ABT-Group-2-Renewal.pdf on its site)
    // give September 30 for one group of licenses and March 31 for the other, and no page read says which county is in
    // which, so no date is read from this line and Odelia asks for the one printed on the license. § 561.27(2): late pays
    // $5 a month or 5% of the fee, whichever is more, and a license not renewed within 60 days is canceled
    renews: B("Every year, by the date printed on the license.", "每年续期，日期以执照所印为准。"),
    renewsProof: { quote: "Licenses shall be renewed annually, and the division shall adopt an appropriate rule establishing the schedule for license renewals", read: "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0500-0599/0561/Sections/0561.26.html", checked: "2026-12-29" },
    proof: P("issues licenses or permits that are required for any business or person to manufacture, import, export, store, distribute or sell alcoholic beverages", "https://www2.myfloridalicense.com/alcoholic-beverages-and-tobacco/") }),

  /* ------------------------------------------------ Virginia, Hawaii, Utah ------------------------------------------------ */
  f({ id: "hi-food-plan", form: "Plan review (Food Safety Branch)", title: B("Food establishment plan review", "食品经营场所图纸审查"),
    agency: B("Hawaii Department of Health, Food Safety Branch", "夏威夷州卫生局食品安全处"), level: "state", where: "HI", segments: [R, T], needs: { food: true, buildout: true }, method: "in_person", order: 60,
    how: B("Hawaii's Department of Health, not the county, reviews the building plans of a new or renovated food establishment.", "在夏威夷，新建或改建食品经营场所的建筑图纸由州卫生局（而非县政府）审查。"),
    url: "https://health.hawaii.gov/san/?p=740", info: "https://health.hawaii.gov/san/?p=740", fee: null,
    proof: P("Review and approval of building plans in accordance with departmental administrative rules are conducted of newly constructed or renovated food establishments", "https://health.hawaii.gov/san/?p=740") }),
  f({ id: "hi-food-permit", form: "Food establishment permit (Food Safety Branch)", title: B("Food establishment permit", "食品经营场所许可证"),
    agency: B("Hawaii Department of Health, Food Safety Branch", "夏威夷州卫生局食品安全处"), level: "state", where: "HI", segments: [R, T], needs: { food: true }, method: "online", order: 76,
    how: B("The Department of Health inspects and permits every food establishment statewide; renewals are invoiced and paid online.", "州卫生局对全州食品经营场所进行检查并发放许可；续期账单可在线缴纳。"),
    url: "https://health.hawaii.gov/san/?p=740", info: "https://health.hawaii.gov/san/?p=740", fee: null, renews: B("Every year.", "每年。"),
    proof: P("The branch conducts inspections of and issues permits or licenses to food establishments", "https://health.hawaii.gov/san/?p=740") }),
  f({ id: "ut-alcohol", form: "Restaurant alcohol license (DABS)", title: B("Utah restaurant alcohol license", "犹他州餐厅酒类执照"),
    agency: B("Utah Department of Alcoholic Beverage Services", "犹他州酒类饮料服务局"), level: "state", where: "UT", segments: [R], needs: { alcohol: true }, method: "online", order: 71,
    how: B("Apply through DABS's online licensing system; the city or county gives local consent, and some give it only after the state license.", "通过 DABS 在线许可系统申请；须取得市或县的地方同意，部分地方在州执照之后才给予同意。"),
    url: "https://abs.utah.gov/licensing/", info: "https://abs.utah.gov/licensing/", fee: null,
    proof: P("Some cities or municipalities in Utah will not award local consent until a new business or event organizer obtains an alcohol license.", "https://abs.utah.gov/licensing/") }),
  f({ id: "slco-food-permit", form: "Food service permit (Salt Lake County Health Department)", title: B("Food service permit", "餐饮服务许可证"),
    agency: B("Salt Lake County Health Department, Food Protection Bureau", "盐湖县卫生局食品保护处"), level: "county", where: "SLCO", segments: [R, T], needs: { food: true }, method: "online", order: 76,
    how: B("Required to operate a food service establishment in Salt Lake County; inspectors visit unannounced.", "在盐湖县经营餐饮服务场所须持有；检查员会不定期检查。"),
    url: "https://www.saltlakecounty.gov/health/food-protection/", info: "https://www.saltlakecounty.gov/health/food-protection/", fee: null, renews: B("Every year.", "每年。"),
    proof: P("Under Utah law, operating a food service establishment in Salt Lake County requires a food service permit from the health department.", "https://www.saltlakecounty.gov/health/food-protection/") }),

  /* ------------------------------------------------ Bay Area ------------------------------------------------ */
  f({ id: "fre-business-tax", form: "Business Tax Application", title: B("City of Fremont business tax registration", "弗里蒙特市营业税登记"),
    agency: B("City of Fremont Finance Department, Revenue Division", "弗里蒙特市财政局税收处"), level: "city", where: "FRE", segments: ALL, method: "online", order: 50,
    how: B("Every business not exempt completes the Business Tax Application; the registration tax is due when the business starts and renews every year.", "非豁免企业均须填写营业税申请；登记税在开业时缴纳，每年续期。"),
    url: "https://fremont.gov/government/departments/finance/revenue/business-tax/apply-for-a-business-tax-account", info: "https://fremont.gov/government/departments/finance/revenue/business-tax/apply-for-a-business-tax-account",
    fee: 34, feeNote: B("$30 registration tax for a commercial business plus the $4 state fee.", "商业企业登记税 30 美元，另加 4 美元州费用。"), renews: B("Every year.", "每年。"),
    proof: P("If you do not qualify for an exemption, you will be required to complete a Business Tax Application", "https://fremont.gov/government/departments/finance/revenue/business-tax/apply-for-a-business-tax-account") }),
  f({ id: "cup-building", form: "Building permit (tenant improvement)", title: B("Building permit for the tenant improvement", "租户装修建筑许可证"),
    agency: B("City of Cupertino Building Division", "库比蒂诺市建筑处"), level: "city", where: "CUP", segments: [R, T, W], needs: { buildout: true }, method: "pdf_mail", order: 65,
    how: B("Apply through the city's online permit portal; food facilities bring the county-approved plans.", "通过市政府在线许可门户申请；食品场所须附县政府批准的图纸。"),
    url: "https://www.cupertino.gov/Your-City/Departments/Community-Development/Building/Permits", info: "https://www.cupertino.gov/Your-City/Departments/Community-Development/Building/Building-Division-FAQ", fee: null,
    proof: P("Building permits are required for new Construction, Remodeling and Tenant Improvements", "https://www.cupertino.gov/Your-City/Departments/Community-Development/Building/Building-Division-FAQ") }),
  f({ id: "mil-license", form: "Business License application (commercial)", title: B("City of Milpitas business license", "米尔皮塔斯市营业执照"),
    agency: B("City of Milpitas Finance Department", "米尔皮塔斯市财政局"), level: "city", where: "MIL", segments: ALL, method: "online", order: 50,
    how: B("A commercial application is reviewed and approved by Building and Planning before the license issues.", "商业申请须经建筑和规划部门审查批准后才签发执照。"),
    url: "https://milpitas.gov/243/Apply", info: "https://milpitas.gov/243/Apply", fee: null,
    proof: P("The Building and Planning departments will review and approve application.", "https://milpitas.gov/243/Apply") }),
  f({ id: "mil-building", form: "Tenant Improvement permit", title: B("Building permit for the tenant improvement", "租户装修建筑许可证"),
    agency: B("City of Milpitas Building Safety and Housing", "米尔皮塔斯市建筑安全与住房局"), level: "city", where: "MIL", segments: [R, T, W], needs: { buildout: true }, method: "portal", order: 65,
    how: B("Submit the items on the city's tenant improvement list; a food facility brings drawings approved by Santa Clara County first.", "按市政府租户装修清单提交材料；食品场所须先取得圣克拉拉县批准的图纸。"),
    url: "https://www.milpitas.gov/DocumentCenter/View/165/Tenant-Improvement-PDF", info: "https://www.milpitas.gov/DocumentCenter/View/165/Tenant-Improvement-PDF", fee: null,
    after: [{ form: "scc-plan-check", label: B("County-approved drawings", "县政府批准的图纸") }],
    proof: P("Approved drawings by the Santa Clara Environmental Health Department as required prior to permit issuance", "https://www.milpitas.gov/DocumentCenter/View/165/Tenant-Improvement-PDF") }),
  f({ id: "dly-license", form: "Business License Tax Certificate", title: B("Daly City business license tax certificate", "戴利城营业执照税证书"),
    agency: B("City of Daly City Finance Department", "戴利城财政局"), level: "city", where: "DLY", segments: ALL, method: "pdf_mail", order: 50,
    how: B("Return the completed application with the fee before starting business; the license year runs October 1 to September 30.", "开业前将填好的申请连同费用寄回；执照年度为 10 月 1 日至次年 9 月 30 日。"),
    url: "https://www.dalycity.org/DocumentCenter/View/1175/Business-License-Application-Located-in-Daly-City-PDF", info: "https://dalycity.org/438", fee: null,
    renews: B("Every year; the license year starts October 1.", "每年续期，执照年度自 10 月 1 日起。"),
    proof: P("A Business License Tax Certificate must be obtained prior to conducting business in the City", "https://dalycity.org/438") }),
  f({ id: "dly-building", form: "Commercial tenant improvement permit", title: B("Building permit for the tenant improvement", "租户装修建筑许可证"),
    agency: B("City of Daly City Building Division", "戴利城建筑处"), level: "city", where: "DLY", segments: [R, T, W], needs: { buildout: true }, method: "in_person", order: 65,
    how: B("Email the Building Division the permit application and plans; a restaurant includes plans approved by San Mateo County Health. Permits must be obtained within 180 days of applying.", "将许可申请表和图纸通过电子邮件发给建筑处；餐厅须附圣马特奥县卫生部门批准的图纸。须在申请后 180 天内领取许可。"),
    url: "https://dalycity.org/206/Guide-to-Commercial-Tenant-Improvement", info: "https://dalycity.org/206/Guide-to-Commercial-Tenant-Improvement", fee: null,
    after: [{ form: "smc-plan-check", label: B("County-approved plans", "县政府批准的图纸") }],
    proof: P("Restaurant applications require a set of plans reviewed and approved by the San Mateo County Health Department", "https://dalycity.org/206/Guide-to-Commercial-Tenant-Improvement") }),
  /* ------------------------------------------------ California: who serves alcohol (read 2026-12-06) ------------------------------------------------ */
  // the founder's list of what employees need (Dec 6): beside the food handler card, every alcohol server and manager
  f({ id: "ca-abc-rbs", form: "RBS Portal registration, approved training and the RBS exam", title: B("Alcohol server training (RBS certification)", "酒类服务培训（RBS 认证）"),
    agency: B("California Department of Alcoholic Beverage Control", "加州酒类饮料管理局"), level: "state", where: "CA", segments: [R], needs: { alcohol: true, employees: true }, method: "online", order: 76,
    how: B("Each person who serves alcohol, and their managers, completes RBS certification within 60 days of starting: registering in ABC's RBS Portal, training with an approved provider, and passing ABC's exam within 30 days of the confirmed training.", "每位提供酒类服务的员工及其经理须在入职 60 天内完成 RBS 认证：在 ABC 的 RBS 门户注册、参加经批准机构的培训，并在培训确认后 30 天内通过 ABC 考试。"),
    url: "https://www.abc.ca.gov/education/rbs/", info: RBS_FAQ, fee: null, feeNote: B("Set by the training provider.", "由培训机构定价。"),
    renews: B("Every three years.", "每三年。"), renewsProof: P6("certifications are valid for three years", RBS_FAQ),
    proof: P6("Alcohol servers and managers have 60 days from their date of employment to complete their RBS certification.", RBS_FAQ),
    plain: B("Each alcohol server and their manager is certified within 60 days of starting: training and ABC's exam.", "每位酒类服务员及其经理在入职 60 天内完成认证：培训并通过 ABC 考试。") }),
  /* ------------------------------------------------ Palo Alto (read 2026-12-06) ------------------------------------------------ */
  f({ id: "pal-registry", form: "Business Registry certificate (Business Registry Portal)", title: B("City of Palo Alto Business Registry certificate", "帕洛阿尔托市企业登记证"),
    agency: B("City of Palo Alto, Administrative Services (Business Registry)", "帕洛阿尔托市行政服务部（企业登记）"), level: "city", where: "PAL", segments: ALL, method: "online", order: 50,
    how: B("Every business at a fixed place in the city registers online in the Business Registry Portal, and renews every year; certificates expire on March 31.", "在市内有固定经营场所的企业须通过企业登记门户在线登记，并每年续期；证书于每年 3 月 31 日到期。"),
    url: PAL_REGISTRY, info: PAL_LICENSES, fee: null, feeNote: B("Set by the city each year; a payment after April 30 adds a $25 late fee.", "费用由市政府每年核定；4 月 30 日后付款加收 25 美元滞纳金。"),
    renews: B("Every year: certificates expire March 31, and late payment penalties begin May 1.", "每年续期：证书于 3 月 31 日到期，5 月 1 日起加收滞纳金。"),
    proof: P6("all businesses located in fixed places of business within the City are required to file an annual business registration", PAL_LICENSES),
    plain: B("Palo Alto's yearly registration for every business at a fixed address.", "帕洛阿尔托市对所有固定地址企业的年度登记。") }),
  f({ id: "pal-building", form: "Building permit (tenant improvement), Accela Citizen Access", title: B("Building permit for the tenant improvement", "租户装修建筑许可证"),
    agency: B("City of Palo Alto Development Services, Building", "帕洛阿尔托市开发服务部建筑处"), level: "city", where: "PAL", segments: [R, T, W], needs: { buildout: true }, method: "portal", order: 65,
    how: B("Apply in the city's Accela Citizen Access portal with the plans and its Tenant Improvement checklist; plan check starts once the permit fees are paid.", "在市政府 Accela Citizen Access 门户提交图纸和租户装修清单；缴纳许可费后开始图纸审查。"),
    url: "https://aca-prod.accela.com/PALOALTO/Default.aspx", info: PAL_BUILDING, fee: null,
    proof: P6("All required documents must be uploaded through the ACA Portal.", PAL_BUILDING),
    plain: B("Palo Alto's permit for the build-out, applied for online.", "帕洛阿尔托市的装修许可，在线申请。") }),
  f({ id: "pal-occupancy", form: "Certificate of Use and Occupancy application", title: B("Certificate of use and occupancy", "使用与占用证书"),
    agency: B("City of Palo Alto Development Services", "帕洛阿尔托市开发服务部"), level: "city", where: "PAL", segments: [R, T, W], method: "pdf_mail", order: 80,
    how: B("The city says a new business moving into a commercial property likely needs a one-time certificate of use and occupancy as well; it is applied for with the city's U&O application before opening.", "市政府表示，进驻商业物业的新企业很可能还需要一次性的使用与占用证书；开业前用市政府的 U&O 申请表申请。"),
    url: PAL_LICENSES, info: PAL_LICENSES, fee: null,
    proof: P6("For new businesses occupying a commercial property, a one-time certificate of use and occupancy is likely also required.", PAL_LICENSES),
    plain: B("Palo Alto's one-time sign-off that a business may use its space.", "帕洛阿尔托市对企业使用其场所的一次性批准。") }),
  // tables outside (life-outdoor): the city's page names one permit, for a parklet in the parking lane, and no
  // sidewalk dining permit (read through WebFetch and again word for word by proof-read.py on 2026-12-09)
  f({ id: "pal-parklet", form: "Parklet Encroachment Permit (Public Works, Accela Citizen Access)", title: B("Parklet permit (Parklet Encroachment Permit)", "停车道座位许可（Parklet Encroachment Permit）"),
    agency: B("City of Palo Alto Public Works, Engineering Services", "帕洛阿尔托市公共工程局工程服务处"), level: "city", where: "PAL", segments: [R], needs: { terrace: true }, method: "portal", order: 73,
    how: B("Seating in a parklet in the parking lane takes Public Works' Parklet Encroachment Permit, applied for in the city's Accela Citizen Access portal as a Public Works pre-application; heaters or special lighting take their own hazmat and electrical permits.", "在停车道上的小型座位区（parklet）设座，须申请公共工程局的 Parklet Encroachment Permit，在市政府 Accela Citizen Access 门户以公共工程预申请提交；使用取暖器或特殊照明还须另办危险品和电气许可。"),
    url: "https://aca-prod.accela.com/PALOALTO/Default.aspx", info: PAL_PARKLET, fee: null,
    feeNote: B("Set by the city's fee schedule and paid online in Accela when the city says they are due.", "按市政府收费表核定，市政府通知后在 Accela 在线缴纳。"),
    proof: P9("restaurants to increase their economic vitality through expanded seating capacity with a Parklet Encroachment Permit issued by the Public Works Department", PAL_PARKLET),
    plain: B("Palo Alto's permit for restaurant seating in a parklet.", "帕洛阿尔托市餐厅在停车道座位区设座的许可。") }),
  /* ------------------------------------------------ Los Angeles County cities ------------------------------------------------ */
  f({ id: "arc-license", form: "Business License Application", title: B("City of Arcadia business license", "阿凯迪亚市营业执照"),
    agency: B("City of Arcadia Development Services, Business License Division", "阿凯迪亚市发展服务局营业执照处"), level: "city", where: "ARC", segments: ALL, method: "online", order: 50,
    how: B("Every business in Arcadia gets one; check the zoning with Planning before signing a lease. Applying after opening adds a late charge.", "在阿凯迪亚经营的企业均须办理；签租约前须向规划部门核实分区。开业后才申请将加收滞纳费。"),
    url: "https://arcadia.hdlgov.com/Apply/GettingStarted/BusinessLicense", info: "https://www.arcadiaca.gov/government/development_services/business_license/index.php",
    fee: null, feeNote: B("A flat rate by business type, on the city's fee schedule.", "按业务类型收取固定费用，见市收费表。"), renews: B("Every 12 months.", "每 12 个月。"),
    proof: P("Every business that operates within the City must obtain a business license and comply with all provisions of the Arcadia Municipal Code.", "https://www.arcadiaca.gov/government/development_services/business_license/index.php") }),
  f({ id: "arc-building", form: "Building permit", title: B("Building permit for the build-out", "装修建筑许可证"),
    agency: B("City of Arcadia Building Services", "阿凯迪亚市建筑服务处"), level: "city", where: "ARC", segments: [R, T, W], needs: { buildout: true }, method: "portal", order: 65,
    how: B("After the county health plan check approves a food facility's plans, the city's building and safety office approves them before construction.", "食品场所的图纸经县卫生部门审批后，还须经市建筑与安全部门批准方可施工。"),
    url: "https://www.arcadiaca.gov/government/development_services/building_services/applications_and_forms.php", info: LAC_HOWTO, fee: null, after: [{ form: "lac-plan-check", label: B("County health plan approval", "县卫生部门图纸批准") }],
    proof: P("then submit the plans to your local building and safety office for approval.", LAC_HOWTO) }),
  f({ id: "alh-license", form: "Business License Application (in city)", title: B("City of Alhambra business license", "阿罕布拉市营业执照"),
    agency: B("City of Alhambra Business License Section", "阿罕布拉市营业执照科"), level: "city", where: "ALH", segments: ALL, method: "online", order: 50,
    how: B("Apply online for an in-city license with your Alhambra start date; an occupancy permit application goes with it.", "在线申请市内营业执照并填写在阿罕布拉的开业日期，同时须申请占用许可。"),
    url: "https://secure.alhambraca.gov/BusinessLicenseApplication/", info: "https://secure.alhambraca.gov/BusinessLicenseApplication/", fee: null,
    proof: P("You must also apply for an Occupancy Permit; click here to get the form.", "https://secure.alhambraca.gov/BusinessLicenseApplication/") }),
  f({ id: "alh-co", form: "Application for Certificate of Occupancy", title: B("Certificate of Occupancy (occupancy permit)", "占用证（占用许可）"),
    agency: B("City of Alhambra Development Services Department", "阿罕布拉市发展服务局"), level: "city", where: "ALH", segments: [R, T, W], method: "pdf_mail", order: 62,
    how: B("Mail or bring the form to City Hall, Development Services, 111 South First Street.", "将表格邮寄或送至市政厅发展服务局（111 South First Street）。"),
    url: "https://secure.alhambraca.gov/BusinessLicenseApplication/", info: "https://secure.alhambraca.gov/BusinessLicenseApplication/", fee: null,
    proof: P("You must also apply for an Occupancy Permit; click here to get the form.", "https://secure.alhambraca.gov/BusinessLicenseApplication/") }),
  f({ id: "alh-building", form: "Building permit", title: B("Building permit for the build-out", "装修建筑许可证"),
    agency: B("City of Alhambra Building Division", "阿罕布拉市建筑处"), level: "city", where: "ALH", segments: [R, T, W], needs: { buildout: true }, method: "portal", order: 65,
    how: B("After the county health plan check approves a food facility's plans, the city's building and safety office approves them before construction.", "食品场所的图纸经县卫生部门审批后，还须经市建筑与安全部门批准方可施工。"),
    url: "https://www.alhambraca.gov/192/Building-Division", info: LAC_HOWTO, fee: null, after: [{ form: "lac-plan-check", label: B("County health plan approval", "县卫生部门图纸批准") }],
    proof: P("then submit the plans to your local building and safety office for approval.", LAC_HOWTO) }),
  f({ id: "tor-license", form: "Business License", title: B("City of Torrance business license", "托伦斯市营业执照"),
    agency: B("City of Torrance Finance Department, Business License", "托伦斯市财政局营业执照处"), level: "city", where: "TOR", segments: ALL, method: "online", order: 50,
    how: B("Any company located in Torrance holds one; check the zoning with Community Development before signing a lease.", "位于托伦斯的公司均须持有；签租约前须向社区发展局核实分区。"),
    url: "https://www.torranceca.gov/Business/Business-License", info: "https://www.torranceca.gov/Business/Business-License", fee: null,
    renews: B("Every year; payments after January 31 carry a penalty.", "每年续期；1 月 31 日后付款须缴罚款。"),
    proof: P("You need a business license if you: Have a company located in Torrance", "https://www.torranceca.gov/Business/Business-License") }),
  f({ id: "lacpw-building", form: "Building permit (EPIC-LA)", title: B("Building permit for the build-out (unincorporated Los Angeles County)", "装修建筑许可证（洛杉矶县非建制区）"),
    agency: B("Los Angeles County Public Works, Building and Safety", "洛杉矶县公共工程局建筑与安全处"), level: "county", where: "LACU", segments: [R, T, W], needs: { buildout: true }, method: "portal", order: 65,
    how: B("In unincorporated Los Angeles County the county, not a city, issues building permits; apply through EPIC-LA.", "在洛杉矶县非建制区，建筑许可由县政府而非市政府签发；通过 EPIC-LA 申请。"),
    url: "https://epicla.lacounty.gov", info: "https://permits.lacounty.gov/?p=315", fee: null,
    after: [{ form: "lac-plan-check", label: B("County health plan approval", "县卫生部门图纸批准") }],
    proof: P("If your property is in unincorporated LA County, LA County Public Works will issue your permit.", "https://permits.lacounty.gov/?p=315") }),

  /* ------------------------------------------------ Fort Lee, Henderson, Bellevue, Quincy ------------------------------------------------ */
  f({ id: "ftl-food-license", form: "Retail Food Establishment License application", title: B("Fort Lee retail food establishment license", "李堡零售食品经营场所执照"),
    agency: B("Borough of Fort Lee Health Department", "李堡卫生局"), level: "city", where: "FTL", segments: [R, T], needs: { food: true }, method: "in_person", order: 76,
    how: B("The Health Department's license for a restaurant or food store, applied for on its form with the fee.", "卫生局对餐厅或食品店发放的执照，用其表格申请并缴费。"),
    url: "https://www.fortleenj.org/192/Applications-Permits-Informational-Mater", info: "https://www.fortleenj.org/192/Applications-Permits-Informational-Mater", fee: null,
    proof: P("Retail Food Establishment License Fees and Application", "https://www.fortleenj.org/192/Applications-Permits-Informational-Mater") }),
  f({ id: "ftl-plan-review", form: "Plan submission and approval (N.J.A.C. 8:24-9.1)", title: B("Food establishment plan review", "食品经营场所图纸审查"),
    agency: B("Borough of Fort Lee Health Department", "李堡卫生局"), level: "city", where: "FTL", segments: [R, T], needs: { food: true, buildout: true }, method: "in_person", order: 60,
    how: B("Under New Jersey's food code, plans go to the local health authority for approval before building or converting a food establishment.", "根据新泽西州食品法规，新建或改造食品经营场所前须将图纸提交当地卫生部门批准。"),
    url: NJ_RULE, info: NJ_RULE, fee: null,
    proof: P("A permit applicant or operator shall submit to the health authority properly prepared plans and specifications for review and approval before:", NJ_RULE) }),
  f({ id: "ftl-construction", form: "Construction permit (New Jersey Uniform Construction Code)", title: B("Construction permit for the build-out", "装修施工许可证"),
    agency: B("Borough of Fort Lee Building Department", "李堡建筑局"), level: "city", where: "FTL", segments: [R, T, W], needs: { buildout: true }, method: "in_person", order: 65,
    how: B("The Building Department's state-licensed inspectors permit and inspect construction under the Uniform Construction Code.", "建筑局持州执照的检查员依《统一建筑法规》签发施工许可并检查。"),
    url: "https://www.fortleenj.org/101/Departments", info: "https://www.fortleenj.org/101/Departments", fee: null,
    proof: P("make sure your construction is performed to the New Jersey Uniform Construction Code", "https://www.fortleenj.org/101/Departments") }),
  f({ id: "hen-license", form: "Business license application", title: B("City of Henderson business license", "亨德森市营业执照"),
    agency: B("City of Henderson Business Licensing", "亨德森市营业执照处"), level: "city", where: "HEN", segments: ALL, method: "online", order: 58,
    how: B("Register with the State of Nevada first, then apply online; conditional licenses need their inspections approved within 60 days.", "先在内华达州登记，再在线申请；有条件执照须在 60 天内通过检查。"),
    url: "https://www.cityofhenderson.com/government/departments/finance/business-licensing/apply-for-a-business-license", info: "https://www.cityofhenderson.com/government/departments/finance/business-licensing/apply-for-a-business-license", fee: null,
    after: [{ form: "nv-silverflume", label: B("State business license", "州营业执照") }],
    // Business Licensing's FAQs, "Business License: How long is a license good for?" (read 2026-12-25 with WebFetch, which
    // gave its stored copy; the city's site answers curl 403): six months, renewed semiannually; gaming licences three
    // months. A payment not in the office by the due date pays 10%, with no grace period. No page says which day the six
    // months end, so no date is read from this line and Odelia asks for the one printed on the license
    renews: B("Every six months, by the date printed on the license.", "每六个月续期，日期以执照所印为准。"),
    renewsProof: { quote: "All licenses issued by City of Henderson, except for gaming business licenses, are valid for six months", read: "https://www.cityofhenderson.com/government/departments/business-licensing/faqs", checked: "2026-12-25" },
    // the Apply page's sentence as it stands on 2026-12-26 ("If you have not registered your business with the State
    // of Nevada prior to applying for a Henderson business license, ..."); the row quoted "register ... license." before
    proof: P("registered your business with the State of Nevada prior to applying for a Henderson business license", "https://www.cityofhenderson.com/government/departments/finance/business-licensing/apply-for-a-business-license") }),
  f({ id: "bel-license", form: "Bellevue business license (FileLocal)", title: B("City of Bellevue business license", "贝尔维尤市营业执照"),
    agency: B("City of Bellevue Finance, Tax Division", "贝尔维尤市财政局税务处"), level: "city", where: "BEL", segments: ALL, method: "online", order: 55,
    how: B("Needed once Bellevue gross receipts reach $4,000 a year (or for a regulated activity), after the Washington business license; apply through FileLocal. It doesn't expire, but tax returns are due on the assigned schedule.", "在贝尔维尤年营业额达 4,000 美元（或从事受监管活动）时须办理，须先取得华盛顿州营业执照；通过 FileLocal 申请。执照不过期，但须按指定频率申报税款。"),
    url: "https://www.filelocal-wa.gov/Default_FileLocal.aspx", info: BEL, fee: 119, feeNote: B("$119 registration fee for licenses obtained in 2026.", "2026 年办理的执照登记费 119 美元。"),
    // the city's own sentence (read 2026-12-11): no renewal date is ever put on this licence
    renews: B("Does not expire.", "永久有效，无需续期。"), renewsProof: { quote: "Bellevue business licenses do not expire and do not need to be renewed annually.", read: BEL, checked: "2026-12-11" },
    after: [{ form: "wa-bls", label: B("Washington business license for all locations", "所有门店的华盛顿州营业执照") }],
    proof: P("A business must have a Washington State Business License for all locations before applying for a Bellevue business license.", BEL) }),
  f({ id: "bel-building", form: "Building permit (Development Services)", title: B("Building permit for the tenant improvement", "租户装修建筑许可证"),
    agency: B("City of Bellevue Development Services", "贝尔维尤市发展服务局"), level: "city", where: "BEL", segments: [R, T, W], needs: { buildout: true }, method: "portal", order: 65,
    how: B("Tenant improvements need building and land-use permits from Development Services.", "租户装修须向发展服务局申请建筑和土地使用许可。"),
    url: "https://bellevuewa.gov/city-government/departments/development/permits/commercial-building-permits/tenant-improvement-permit", info: BEL, fee: null,
    attach: [B("Architectural Plan", "建筑平面图（Architectural Plan）"), B("Site Plan A", "场地平面图（Site Plan A）"), B("Value of Improvements Form", "装修造价表（Value of Improvements Form）")],
    proof: P("Construction, tenant improvements, and certain land use activities require building and land-use permits from the Development Services Department .", BEL) }),
  f({ id: "qcy-food-permit", form: "Food Establishment Application", title: B("Quincy food establishment permit", "昆西食品经营场所许可证"),
    agency: B("City of Quincy Health Department", "昆西市卫生局"), level: "city", where: "QCY", segments: [R, T], needs: { food: true }, method: "in_person", order: 76,
    how: B("Apply to the Health Department on its food establishment application; the Food division inspects.", "用卫生局的食品经营场所申请表申请，由食品科检查。"),
    url: "https://www.quincyma.gov/departments/health/health_department_forms___fees/index.php", info: "https://www.quincyma.gov/departments/health/health_department_forms___fees/index.php", fee: null,
    proof: P("Food Establishment Applications", "https://www.quincyma.gov/departments/health/health_department_forms___fees/index.php") }),
  f({ id: "qcy-license", form: "Business license (City Clerk, Board of License Commissioners)", title: B("Quincy business license", "昆西营业执照"),
    agency: B("City of Quincy, City Clerk (Board of License Commissioners)", "昆西市书记官办公室（执照委员会）"), level: "city", where: "QCY", segments: [R, T, S, W], method: "online", order: 55,
    how: B("Apply online through the City Clerk, who chairs the Board of License Commissioners.", "通过市书记官办公室在线申请，书记官兼任执照委员会主席。"),
    url: "https://quincyma.viewpointcloud.com/categories/1088/record-types/6549", info: "https://www.quincyma.gov/departments/city_clerk/index.php", fee: null,
    proof: P("Renew or Apply for a Business License", "https://www.quincyma.gov/departments/city_clerk/index.php") }),
];
