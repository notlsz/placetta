// New York State, New York City and California: rows of the forms library moved unchanged out of src/forms/registry.ts, which is built
// as code, into a table the server build packs (scripts/build-agent.mjs MUST_PACK; docs/FLOW-RUNS.md, "Move
// registry.ts's remaining rows"; 2026-12-20, to make room in agent-run). FORMS still lists them in the same place,
// after the federal forms and before Los Angeles's.
import { B, type Bi } from "../bi";
import type { FormField, OfficialForm, Segment } from "./registry";

const F = (id: string, line: string, en: string, zh: string, options?: string[], hint?: Bi): FormField => ({ id, line, label: B(en, zh), ...(options ? { options } : {}), ...(hint ? { hint } : {}) });
const ALL: Segment[] = ["restaurant", "retail", "seller", "warehouse"];
const STORES: Segment[] = ["restaurant", "retail"];
/** The Department of Buildings' Place of Assembly page (nyc-paco), read 2026-12-09. */
const NYC_PACO = "https://www.nyc.gov/site/buildings/property-or-business-owner/place-of-assembly-certificate-of-operation.page";

export const NY_CA_FORMS: OfficialForm[] = [
  /* --------------------------- New York State --------------------------- */
  {
    id: "ny-dos-1336", form: "DOS-1336-f", title: B("Articles of Organization (New York LLC)", "组织章程（纽约州 LLC）"),
    agency: B("New York Department of State, Division of Corporations", "纽约州务院公司处"), level: "state", where: "NY", segments: ALL, needs: { newEntity: true }, method: "online", order: 12,
    how: B("Filed online with the Department of State, or mailed.", "向纽约州务院在线提交或邮寄。"),
    url: "https://dos.ny.gov/limited-liability-company-articles-organization", info: "https://dos.ny.gov/limited-liability-company-articles-organization",
    fee: 200, takes: B("A few business days online; expedite is extra.", "在线约数个工作日，加急另收费。"), renews: B("Biennial statement every two years ($9).", "每两年提交一次双年报（9 美元）。"), checked: "page",
    fields: [F("name", "First", "Name of the limited liability company", "有限责任公司名称"), F("county", "Second", "County where the office will be located", "办公室所在县"), F("process", "Third", "Address for the Secretary of State to mail process to", "州务卿转送法律文书的地址"), F("agent", "Optional", "Registered agent name and address", "注册代理人姓名与地址"), F("organizer", "Signature", "Organizer name and signature", "组织人姓名与签名")],
  },
  {
    id: "ny-dos-pub", form: "Certificate of Publication", title: B("LLC publication within 120 days", "LLC 成立公告（120 天内）"),
    agency: B("New York Department of State, Division of Corporations", "纽约州务院公司处"), level: "state", where: "NY", segments: ALL, needs: { newEntity: true }, method: "pdf_mail", order: 13,
    how: B("Publish a notice in two newspapers chosen by the county clerk for six weeks, then file the certificate with the affidavits.", "在县书记官指定的两份报纸上连续刊登六周，然后提交证明及刊登宣誓书。"),
    url: "https://dos.ny.gov/certificate-publication-domestic-limited-liability-company-0", info: "https://dos.ny.gov/certificate-publication-domestic-limited-liability-company-0", takes: B("No standard time published; paid expedited processing within 24 hours ($25).", "未公布标准处理时间；付费加急可在 24 小时内处理（25 美元）。"), takesSource: "https://dos.ny.gov/certificate-publication-domestic-limited-liability-company-0 (2026-10-09)",
    fee: 50, feeNote: B("Plus the newspapers' charges, which vary by county.", "另付报社刊登费，各县不同。"), checked: "page", fields: [],
  },
  {
    id: "ny-dtf-17", form: "DTF-17", title: B("Application for Registration as a Sales Tax Vendor (Certificate of Authority)", "销售税经营者登记申请（授权证书）"),
    agency: B("New York State Department of Taxation and Finance", "纽约州税务与财政局"), level: "state", where: "NY", segments: ALL, unless: ["untaxed", "untaxedNY"], method: "online", order: 20,
    how: B("Apply online through New York Business Express at least 20 days before your first sale. Display the certificate at each location.", "首笔销售前至少 20 天通过 New York Business Express 在线申请，并在每个门店张贴证书。"),
    url: "https://www.businessexpress.ny.gov/", info: "https://www.tax.ny.gov/bus/st/register.htm", pdf: "https://www.tax.ny.gov/pdf/current_forms/st/dtf17att_fill_in.pdf",
    fee: 0, takes: B("Usually about two weeks.", "通常约两周。"), checked: "page",
    fields: [F("legal", "Part 1", "Legal name and DBA", "法定名称与营业名称"), F("ein", "Part 1", "Federal EIN", "联邦 EIN"), F("addr", "Part 2", "Business location address", "营业地址"), F("start", "Part 2", "Date you begin selling", "开始销售日期"), F("naics", "Part 3", "NAICS code and what you sell", "NAICS 代码与销售内容"), F("people", "Part 4", "Responsible persons: owners and officers", "责任人：股东与高管")],
    attach: [B("Schedule of locations (DTF-17-ATT) for more than one store", "多家门店需附门店清单（DTF-17-ATT）")],
  },
  {
    id: "ny-dol-100", form: "NYS-100", title: B("New employer registration for unemployment insurance and withholding", "新雇主失业保险与预扣税登记"),
    agency: B("New York State Department of Labor", "纽约州劳工部"), level: "state", where: "NY", segments: ALL, needs: { employees: true }, method: "online", order: 60,
    how: B("Register online once you pay wages in New York.", "在纽约州支付工资后在线登记。"),
    url: "https://dol.ny.gov/register-unemployment-insurance-0", pdf: "https://dol.ny.gov/system/files/documents/2021/02/nys100-1.pdf", info: "https://dol.ny.gov/register-unemployment-insurance-0", fee: 0, checked: "page", fields: [],
  },
  {
    id: "ny-wcb", form: "Workers' compensation and disability (DBL/PFL) coverage", title: B("Proof of workers' comp and disability/paid family leave insurance", "工伤保险与残疾/带薪家庭假保险证明"),
    agency: B("New York State Workers' Compensation Board", "纽约州工伤赔偿委员会"), level: "state", where: "NY", segments: ALL, needs: { employees: true }, method: "insurer", order: 61,
    how: B("Buy the policies from an insurer; the insurer reports coverage to the Board. Agencies ask for the certificates.", "向保险公司购买保单，由保险公司向委员会报备。各机构会要求出示保险证明。"),
    url: "https://www.wcb.ny.gov/content/main/coverage-requirements.jsp", info: "https://www.wcb.ny.gov/content/main/coverage-requirements.jsp", fee: null, checked: "page", fields: [],
  },

  /* ---------------------------- New York City ---------------------------- */
  {
    id: "nyc-fse", form: "Food Service Establishment Permit", title: B("Food Service Establishment Permit", "餐饮服务场所许可证"),
    agency: B("NYC Department of Health and Mental Hygiene", "纽约市卫生与心理健康局"), level: "city", where: "NYC", segments: ["restaurant"], method: "portal", order: 75,
    how: B("Apply on NYC Business. The Health Department inspects before issuing; letter grades follow.", "在 NYC Business 申请，卫生局检查合格后发证，之后实行字母评级。"),
    url: "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit", info: "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit", renews: B("Every year.", "每年续期一次。"), takes: B("You may open 22 days after applying, even before the pre-permit inspection.", "提交申请 22 天后即可开业，即使尚未进行发证前检查。"), takesSource: "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit (2026-10-09)",
    fee: 280, checked: "page",
    fields: [F("legal", "Business", "Legal name and trade name", "法定名称与营业名称"), F("addr", "Premises", "Premises address", "场所地址"), F("owner", "Owner", "Owner or officers", "所有人或高管"), F("fpc", "Supervisor", "Food Protection Certificate number of a supervisor", "主管的食品保护证书编号"), F("seats", "Operation", "Seats and hours", "座位数与营业时间")],
    attach: [B("Food Protection Certificate", "食品保护证书"), B("Certificate of Occupancy or letter of no objection", "占用证或无异议函"), B("Lease", "租约")],
  },
  {
    id: "nyc-fpc", form: "Food Protection Certificate", title: B("Food Protection Certificate (course and exam)", "食品保护证书（课程与考试）"),
    agency: B("NYC Department of Health and Mental Hygiene", "纽约市卫生与心理健康局"), level: "city", where: "NYC", segments: ["restaurant"], method: "online", order: 70,
    how: B("Free online course, then an in-person exam. A certified supervisor must be on site whenever you are open.", "免费在线课程，之后线下考试。营业时必须有持证主管在场。"),
    url: "https://www.nyc.gov/site/doh/business/health-academy/food-protection-online-free.page", info: "https://www.nyc.gov/site/doh/business/health-academy/food-protection-online-free.page", renews: B("Does not expire.", "永久有效，无需续期。"), takes: B("Certificate arrives 2 to 6 weeks after the exam.", "考试后 2 至 6 周收到证书。"), takesSource: "https://www.nyc.gov/assets/doh/downloads/pdf/hany/food-protection-course-faq.pdf (2026-10-09)",
    fee: 24.6, feeNote: B("The exam fee; the course is free.", "考试费用；课程免费。"), checked: "page", fields: [],
  },
  {
    id: "nyc-sign", form: "Sign permit (DOB NOW: Build)", title: B("Sign permit", "招牌许可证"),
    agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", where: "NYC", segments: STORES, needs: { signage: true }, method: "portal", order: 80,
    how: B("Filed in DOB NOW by a registered design professional or licensed sign hanger.", "由注册设计专业人员或持证招牌安装商在 DOB NOW 提交。"),
    url: "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page", info: "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page", fee: null, checked: "page", fields: [],
  },
  {
    id: "nyc-co", form: "Certificate of Occupancy check", title: B("Certificate of Occupancy for the use", "符合用途的占用证"),
    agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", where: "NYC", segments: ["restaurant", "retail", "warehouse"], method: "portal", order: 15,
    how: B("Check the space's existing CO allows your use; a change of use needs an alteration filing and an amended CO.", "核对场所现有占用证是否允许您的用途；改变用途需提交改建申请并更新占用证。"),
    url: "https://www.nyc.gov/site/buildings/property-or-business-owner/certificate-of-occupancy.page", info: "https://www.nyc.gov/site/buildings/property-or-business-owner/certificate-of-occupancy.page", fee: null, checked: "page", fields: [],
  },
  // a dining room for 75 or more (life-assembly): the Department of Buildings' own page, read through curl and again word
  // for word by proof-read.py on 2026-12-09 (the autonomy builder, docs/AUTONOMY.md item 1). A step only when the words or
  // the records say 75 seats or more (needs.assembly, src/plan/seats.ts); otherwise said as a condition.
  {
    id: "nyc-paco", form: "Place of Assembly Certificate of Operation (PACO, DOB NOW: Build)", title: B("Place of Assembly Certificate of Operation", "公共集会场所运营证（PACO）"),
    agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", where: "NYC", segments: ["restaurant"], needs: { assembly: true }, method: "portal", order: 84,
    how: B("A room where 75 or more members of the public gather indoors to eat or drink needs this certificate, applied for in DOB NOW: Build; the Department inspects before the first one, and within a year the Fire Department's annual Place of Assembly Permit follows.", "室内有 75 人或以上公众聚集用餐或饮酒的场所须取得此证书，在 DOB NOW: Build 申请；建筑局在首次签发前检查，一年内还须取得消防局每年一次的公共集会场所许可。"),
    url: "https://www.nyc.gov/site/buildings/industry/dob-now-build-resources-laa.page", info: NYC_PACO,
    fee: null, feeNote: B("Set by the Department of Buildings' fees for the filing.", "按建筑局的申请收费标准计算。"), checked: "page", fields: [],
    renews: B("Issued for one year; the Fire Department's Place of Assembly Permit then renews every year after its inspection", "有效期一年；此后由消防局每年检查后续发公共集会场所许可"),
    proof: { read: NYC_PACO, quote: "A Place of Assembly Certificate of Operation (PACO) is required for premises where 75 or more members of the public gather indoors", checked: "2026-12-09" },
    plain: B("New York City's certificate that a room where 75 or more people eat or drink is safe to fill.", "纽约市证明可容纳 75 人以上用餐或饮酒的场所安全的证书。"),
  },
  {
    id: "nyc-dob-alt", form: "Alteration permit (DOB NOW: Build)", title: B("Building permit for the build-out (DOB alteration)", "装修建筑许可证（建筑局改建许可）"),
    agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", where: "NYC", segments: ["restaurant", "retail", "warehouse"], needs: { buildout: true }, method: "portal", order: 52,
    how: B("Department of Buildings work permits are required for most construction; a registered design professional (PE or RA) files the alteration in DOB NOW: Build, and a change of use also amends the Certificate of Occupancy.", "大多数施工都须取得建筑局工程许可；由注册专业人员（PE 或 RA）在 DOB NOW: Build 提交改建申请，改变用途时还须修改占用证。"),
    url: "https://www.nyc.gov/site/buildings/industry/dob-now-build-resources-laa.page", info: "https://www.nyc.gov/site/buildings/property-or-business-owner/renovating-kitchens-bathrooms.page",
    fee: null, feeNote: B("Set by the Department of Buildings' fees for the work.", "按建筑局的工程收费标准计算。"), checked: "page", fields: [],
    plain: B("The city's permit to build out the space, filed by your architect or engineer.", "市政府的场所装修许可，由您的建筑师或工程师提交。"),
  },
  {
    id: "nyc-cb-notice", form: "30-day notice to the community board", title: B("Community board notice for the liquor license", "酒类执照社区委员会通知"),
    agency: B("Your community board (required by the State Liquor Authority)", "所在社区委员会（纽约州酒类管理局要求）"), level: "city", where: "NYC", segments: ["restaurant"], needs: { alcohol: true }, method: "pdf_mail", order: 70,
    how: B("An on-premises license applicant tells its community board it intends to apply 30 days before filing with the SLA, and sends proof of that notice with the application.", "申请堂饮酒类执照者须在向酒类管理局提交前 30 天通知所在社区委员会，并随申请附上已通知的证明。"),
    url: "https://sla.ny.gov/community-board-faqs", info: "https://sla.ny.gov/community-board-faqs",
    fee: 0, takes: B("Notify the board 30 days before filing.", "提交前 30 天通知。"), takesDays: 30, takesSource: "https://sla.ny.gov/community-board-faqs (2026-10-18)", checked: "page", fields: [],
    plain: B("New York City makes you tell the local community board 30 days before you apply for a liquor license.", "纽约市要求在申请酒类执照前 30 天通知当地社区委员会。"),
  },
  {
    id: "ny-sla-rw", form: "On-Premises Retail License application (Restaurant Wine, rev-01/22/25)", title: B("Restaurant wine license (beer and wine)", "餐厅葡萄酒执照（啤酒与葡萄酒）"),
    agency: B("New York State Liquor Authority", "纽约州酒类管理局"), level: "state", where: "NYC", segments: ["restaurant"], needs: { alcohol: true }, method: "pdf_mail", order: 71,
    how: B("The SLA's license for a restaurant with a kitchen and a full menu to serve beer and wine, not spirits, on the premises. Serving spirits takes an On-Premises Liquor license instead.", "纽约州酒类管理局为有厨房和完整菜单的餐厅发放的执照，可在店内供应啤酒和葡萄酒，但不含烈酒。供应烈酒须改申请堂饮酒类执照（On-Premises Liquor）。"),
    url: "https://sla.ny.gov/restaurant-license-quick-reference-0", info: "https://ht.nyc-business.nyc.gov/nycbusiness/description/restaurant-wine-license",
    fee: 1060, feeNote: B("$960 for the 2-year license in New York City's counties plus a $100 filing fee (SLA fee chart).", "纽约市各县 2 年期执照费 960 美元，另加 100 美元申请费（酒类管理局收费表）。"),
    renews: B("Every 2 years.", "每 2 年。"), checked: "page", fields: [],
    after: [{ form: "nyc-cb-notice", label: B("Community board notified 30 days before", "已提前 30 天通知社区委员会") }],
    plain: B("The state license to serve beer and wine with meals.", "州政府发放的随餐供应啤酒和葡萄酒的执照。"),
  },
  {
    id: "nyc-crt", form: "Commercial Rent Tax", title: B("Commercial Rent Tax registration and returns", "商业租金税登记与申报"),
    agency: B("NYC Department of Finance", "纽约市财政局"), level: "city", where: "NYC", segments: ALL, needs: { manhattan: true }, method: "online", order: 85,
    how: B("Only for Manhattan spaces south of 96th Street above the rent threshold.", "仅适用于曼哈顿 96 街以南且租金超过门槛的场所。"),
    url: "https://nyc-business.nyc.gov/nycbusiness/description/commercial-rent-tax", info: "https://nyc.gov/site/finance/business/business-commercial-rent-tax-crt.page", fee: 0, checked: "page", fields: [],
  },

  /* ------------------------------ California ------------------------------ */
  {
    id: "ca-llc-1", form: "Form LLC-1", title: B("Articles of Organization (California LLC)", "组织章程（加州 LLC）"),
    agency: B("California Secretary of State", "加州州务卿"), level: "state", where: "CA", segments: ALL, needs: { newEntity: true }, method: "online", order: 12,
    how: B("Filed online in bizfile Online.", "在 bizfile Online 在线提交。"),
    url: "https://bizfileonline.sos.ca.gov/", info: "https://www.sos.ca.gov/business-programs/business-entities/forms", takes: B("Online filings are currently reviewed about 3 days after receipt (mail about 8 days), per the Oct 8, 2026 queue.", "截至 2026 年 10 月 8 日，网上提交约在收到后 3 天内开始审核（邮寄约 8 天）。"), takesSource: "https://www.sos.ca.gov/business-programs/business-entities/processing-times (2026-10-09)", fee: 70,
    renews: B("Statement of Information (LLC-12, $20) within 90 days, then every two years.", "90 天内提交信息声明（LLC-12，20 美元），之后每两年一次。"), checked: "page",
    fields: [F("name", "1", "Limited liability company name", "有限责任公司名称"), F("office", "2a", "Initial street address of designated office in California", "加州指定办公室街道地址"), F("mail", "2b", "Initial mailing address, if different", "邮寄地址（如不同）"), F("agent", "3", "Agent for service of process", "法律文书送达代理人"), F("mgmt", "4", "Management", "管理方式", ["One manager", "More than one manager", "All LLC member(s)"])],
  },
  {
    id: "ca-llc-5", form: "Form LLC-5", title: B("Application to Register a Foreign LLC", "外州/外国 LLC 注册申请"),
    agency: B("California Secretary of State", "加州州务卿"), level: "state", where: "CA", segments: ALL, needs: { foreignEntity: true }, method: "online", order: 12,
    how: B("Filed in bizfile Online with a certificate of good standing from the home state or country.", "在 bizfile Online 提交，并附注册地出具的存续证明。"),
    url: "https://bizfileonline.sos.ca.gov/", info: "https://www.sos.ca.gov/business-programs/business-entities/forms", takes: B("Online filings are currently reviewed about 3 days after receipt (mail about 8 days), per the Oct 8, 2026 queue.", "截至 2026 年 10 月 8 日，网上提交约在收到后 3 天内开始审核（邮寄约 8 天）。"), takesSource: "https://www.sos.ca.gov/business-programs/business-entities/processing-times (2026-10-09)", fee: 70, checked: "page", fields: [],
  },
  {
    id: "ca-ftb-3522", form: "FTB 3522", title: B("LLC annual tax ($800)", "LLC 年度税（800 美元）"),
    agency: B("California Franchise Tax Board", "加州特许经营税务委员会"), level: "state", where: "CA", segments: ALL, method: "online", order: 88,
    how: B("Paid every year by every LLC registered or doing business in California, online or with the voucher for that tax year. An LLC formed on or after December 17 owes its first tax for the next year.", "所有在加州注册或经营的 LLC 每年缴纳，可在线付款，或随该税务年度的缴款单付款。12 月 17 日及以后成立的 LLC，首次缴纳的是下一年的税。"),
    url: "https://www.ftb.ca.gov/pay/", pdf: "https://www.ftb.ca.gov/forms/2026/2026-3522.pdf", year: 2026, info: "https://www.ftb.ca.gov/file/business/types/limited-liability-company/index.html",
    fee: 800, renews: B("Every year, by the 15th day of the 4th month of the tax year.", "每年税务年度第 4 个月 15 日前。"), checked: "page", fields: [],
  },
  {
    id: "ca-cdtfa", form: "CDTFA seller's permit (online registration)", title: B("Seller's permit", "销售许可证"),
    agency: B("California Department of Tax and Fee Administration", "加州税费管理局（CDTFA）"), level: "state", where: "CA", segments: ALL, unless: ["services"], method: "online", order: 20,
    how: B("Register online before your first sale; one permit for each location.", "首笔销售前在线登记，每个门店一张。"),
    url: "https://onlineservices.cdtfa.ca.gov/", info: "https://cdtfa.ca.gov/services/registration.htm", renews: B("Does not expire.", "永久有效，无需续期。"), takes: B("Often issued the same day.", "通常可当天发放。"), takesSource: "https://cdtfa.ca.gov/formspubs/pub107/applying-for-a-sellers-permit.htm (2026-10-09)", fee: 0, feeNote: B("Free. CDTFA may ask for a security deposit.", "免费。CDTFA 可能要求缴纳保证金。"), checked: "page",
    fields: [F("legal", "Business", "Ownership type, legal name and FEIN", "所有权类型、法定名称与 FEIN"), F("addr", "Location", "Business location in California", "加州营业地址"), F("sells", "Activity", "What you sell (NAICS)", "销售内容（NAICS）"), F("people", "Owners", "Officers, members or managers", "高管、成员或经理"), F("start", "Sales", "Start date and expected monthly taxable sales", "开始日期与预计月应税销售额")],
  },
  {
    id: "ca-edd-de1", form: "DE 1", title: B("Registration Form for Commercial Employers", "商业雇主登记表"),
    agency: B("California Employment Development Department", "加州就业发展局（EDD）"), level: "state", where: "CA", segments: ALL, needs: { employees: true }, method: "online", order: 60,
    how: B("Register in e-Services for Business within 15 days of paying over $100 in wages.", "支付工资超过 100 美元后 15 天内在 e-Services for Business 登记。"),
    url: "https://edd.ca.gov/en/payroll_taxes/save_time_and_register_online/", pdf: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/de1.pdf", info: "https://edd.ca.gov/en/payroll_taxes/step-3-register-for-a-payroll-tax-account/", takes: B("Mail-in registration takes about 10 to 14 days; online is faster.", "邮寄登记约需 10 至 14 天；网上登记更快。"), takesSource: "https://edd.ca.gov/en/payroll_taxes/step-3-register-for-a-payroll-tax-account/ (2026-10-09)", fee: 0, checked: "page", fields: [],
  },
  {
    id: "ca-abc", form: "Retail alcoholic beverage license (Type 41 on-sale beer and wine; Type 47 with spirits)", title: B("Alcoholic beverage license", "酒类销售执照"),
    agency: B("California Department of Alcoholic Beverage Control", "加州酒类饮料管理局"), level: "state", where: "CA", segments: ["restaurant", "retail"], needs: { alcohol: true }, method: "in_person", order: 71,
    // re-read on ABC's own FAQ 2026-10-18: a Type 41 is "On-Sale Beer & Wine – Eating Place"; on-sale general (Type 47)
    // licenses are limited by county population, which is why many are bought by transfer; ABC's own figure for the
    // investigation is 55 to 65 days, never under 30 (the 3-to-6-month figure was San Francisco's guide, for the whole
    // process). The notice is posted at the premises for 30 days.
    how: B("A restaurant serving beer and wine applies for a Type 41 (on-sale beer and wine, eating place); spirits take a Type 47, whose number is capped by county population, so many are bought from an existing holder by transfer. The notice of application is posted at the premises for 30 days.", "供应啤酒和葡萄酒的餐厅申请 41 类执照（堂饮啤酒和葡萄酒，餐饮场所）；含烈酒须申请 47 类，其数量按县人口设上限，因此多数须向现有持照人受让。申请公告须在场所张贴 30 天。"),
    url: "https://www.abc.ca.gov", info: "https://www.abc.ca.gov/licensing/frequently-asked-questions",
    fee: null, feeNote: B("Set by ABC for the license type and county.", "按执照类型和所在县由酒类管理局核定。"), // ABC's own pages give two figures (read 2026-11-09, growth PR #33; the founder chose to quote both): the FAQ says
    // 55 to 65 days for the investigation; the License Application Requirements page says most investigations take 45 to
    // 50 days and an original license averages about 90 days. takesDays stays on the FAQ's figure. The second page:
    // https://www.abc.ca.gov/licensing/apply-for-a-new-license/license-application-requirements/
    takes: B("ABC's FAQ puts the investigation at about 55 to 65 days, and the license can't issue in under 30; its application requirements page says most investigations take 45 to 50 days and an original license averages about 90 days. San Francisco's guide plans 3 to 6 months for the whole process.", "酒类管理局常见问题称调查约需 55 至 65 天，且不少于 30 天不得发证；其申请要求页面称多数调查需 45 至 50 天，新执照平均约 90 天。旧金山指南建议整个流程预留 3 至 6 个月。"), takesDays: 65,    takesSource: "https://www.abc.ca.gov/licensing/frequently-asked-questions (2026-10-18)", checked: "page", fields: [],
    proof: { quote: "Most investigations take approximately 55-65 days, and by law the license cannot be issued for a minimum of 30 days.", checked: "2026-10-18", read: "https://www.abc.ca.gov/licensing/frequently-asked-questions" },
    // ABC's license fees page gives the fee as yearly (read 2026-12-13): the first year's fee keeps the license active
    // "for approximately one year from the date of issuance", and the renewal notice comes "prior to the license
    // expiration date"; no page gives a day, so no date is read from this line and Odelia asks for the one printed
    // on the license
    renews: B("Every year, by the date printed on the license.", "每年续期，日期以执照所印为准。"),
    renewsProof: { quote: "Annual fees are charged each year and must be paid to keep a license active for the following year.", read: "https://www.abc.ca.gov/licensing/license-fees/", checked: "2026-12-13" },
    plain: B("The state license to sell or serve alcohol. It takes months, so it's filed early.", "州政府发放的酒类销售或供应执照。办理需要数月，要尽早申请。"),
  },
  {
    id: "ca-sb54", form: "SB 54 producer registration", title: B("Packaging producer registration (EPR)", "包装生产者登记（生产者延伸责任）"),
    agency: B("CalRecycle, through Circular Action Alliance", "加州资源回收局（经 Circular Action Alliance）"), level: "state", where: "CA", segments: ["seller", "retail", "restaurant"], needs: { imports: true }, method: "portal", order: 47,
    how: B("A producer of packaged goods sold in California applies to participate in Circular Action Alliance's plan, submits an independent producer application, or obtains a small producer exemption; CalRecycle's PEPRS portal or the PRO takes the registration and the reports.",
      "在加州销售包装商品的生产者须申请加入 Circular Action Alliance 的计划、提交独立生产者申请，或取得小型生产者豁免；登记和申报通过加州资源回收局的 PEPRS 系统或生产者责任组织提交。"),
    url: "https://calrecycle.ca.gov/packaging/packaging-epr/producerguidance/", info: "https://calrecycle.ca.gov/packaging/packaging-epr/producerguidance/", fee: null, checked: "page", fields: [],
    plain: B("California's packaging law (SB 54): the brand joins the producer organization, applies on its own, or claims the small producer exemption.", "加州包装法（SB 54）：品牌加入生产者组织、单独申请，或申请小型生产者豁免。"),
    // read 2026-10-21 with curl (the furniture set's second pass); the typo "Actional" is CalRecycle's own
    proof: { quote: "Producers must apply to participate in the PRO (Circular Actional Alliance) plan, submit an independent producer application, or obtain a small producer exemption.", checked: "2026-10-21", read: "https://calrecycle.ca.gov/packaging/packaging-epr/producerguidance/" },
  },
  {
    id: "ca-prop65", form: "Proposition 65 warnings (no filing)", title: B("Proposition 65 warning labels", "65 号提案警示标签"),
    agency: B("California Office of Environmental Health Hazard Assessment", "加州环境健康危害评估办公室"), level: "state", where: "CA", segments: ["seller", "retail"], method: "none", order: 93,
    how: B("Nothing is filed. Businesses with 10 or more employees warn before exposing Californians to listed chemicals, including online at checkout.", "无需申报。雇员 10 人以上的企业在让加州消费者接触列名化学物质前须给出警示，网上销售也需在结账处提示。"),
    url: "https://www.p65warnings.ca.gov/business-resources/frequently-asked-questions-businesses", info: "https://www.p65warnings.ca.gov/", fee: 0, checked: "page", fields: [],
  },
];
