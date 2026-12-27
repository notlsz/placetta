// Los Angeles, Texas and Houston: rows of the forms library moved unchanged out of src/forms/registry.ts, which is
// built as code, into a table the server build packs (scripts/build-agent.mjs MUST_PACK; docs/FLOW-RUNS.md, "Move
// registry.ts's remaining rows"). FORMS still lists them in the same place, after Los Angeles's neighbours.
import { B } from "../bi";
import type { FormField, OfficialForm, Segment } from "./registry";

const F = (id: string, line: string, en: string, zh: string, options?: string[], hint?: ReturnType<typeof B>): FormField => ({ id, line, label: B(en, zh), ...(options ? { options } : {}), ...(hint ? { hint } : {}) });
const ALL: Segment[] = ["restaurant", "retail", "seller", "warehouse"];
const STORES: Segment[] = ["restaurant", "retail"];

export const LA_TX_FORMS: OfficialForm[] = [
  /* ------------------------ Los Angeles city/county ------------------------ */
  {
    id: "la-btrc", form: "Business Tax Registration Certificate (BTRC)", title: B("City of Los Angeles business tax registration", "洛杉矶市营业税登记证"),
    agency: B("City of Los Angeles Office of Finance", "洛杉矶市财政办公室"), level: "city", where: "LA", segments: ALL, method: "online", order: 22,
    how: B("Register online within 30 days of starting business in the city.", "在市内开业后 30 天内在线登记。"),
    url: "https://finance.lacity.gov/register-new-business", info: "https://finance.lacity.gov/tax-education/new-business-registration/how-register-btrc", takes: B("Temporary certificate issued immediately; permanent one mailed in 4 to 6 weeks.", "临时证书即时发放；正式证书 4 至 6 周内寄出。"), takesSource: "https://finance.lacity.gov/tax-education/new-business-registration/how-register-btrc (2026-10-09)", fee: null, feeNote: B("Tax depends on the business class and gross receipts.", "税额取决于业务类别和营业总额。"), renews: B("Renew every year.", "每年续期。"), checked: "page", fields: [],
  },
  {
    id: "lac-plan-check", form: "Retail Food Facility Plan Review Service Request (Rev 11/2025)", title: B("Food facility plan check", "食品设施图纸审查"),
    agency: B("Los Angeles County Department of Public Health, Environmental Health", "洛杉矶县公共卫生局环境卫生处"), level: "county", where: "LAC", segments: ["restaurant", "retail"], needs: { buildout: true }, needsBy: { retail: { food: true } }, method: "portal", order: 50,
    how: B("Submit plans before building out; approval comes before the public health permit.", "装修施工前提交图纸，获批后才能申请公共卫生许可证。"),
    url: "https://admin.publichealth.lacounty.gov/eh/i-want-to/submit-electronic-plan.htm", pdf: "https://admin.publichealth.lacounty.gov/eh/docs/inspection/retail-food-facility-plan-review-service-request.pdf", info: "https://admin.publichealth.lacounty.gov/eh/inspection/retail-plan-check.htm", takes: B("Plan review within 20 working days.", "图纸审核在 20 个工作日内完成。"), takesSource: "https://admin.publichealth.lacounty.gov/eh/docs/retailplanchecknew.pdf (2026-10-09)", fee: null, checked: "page",
    fields: [
      F("request_date", "Date of Request", "Date of request", "申请日期"),
      F("contact", "Person Submitting: Name", "Person submitting the plans (receives the returned plans)", "提交图纸的人（接收退回的图纸）"),
      F("contact_title", "Person Submitting: Title", "Title of the person submitting", "提交人职务"),
      F("contact_phone", "Person Submitting: Phone #", "Phone of the person submitting", "提交人电话"),
      F("contact_email", "Person Submitting: Email", "Email of the person submitting", "提交人电子邮箱"),
      F("site", "Food Facility Information: Business Name/DBA, Address", "Food facility name (DBA) and address", "食品设施名称（DBA）及地址"),
      F("facility_phone", "Food Facility Information: Phone #", "Food facility phone", "食品设施电话"),
      F("facility_email", "Food Facility Information: Email", "Food facility email", "食品设施电子邮箱"),
      F("owner", "Business Owner/Corporation Name", "Business owner or corporation name", "业主或公司名称"),
      F("owner_phone", "Business Owner: Phone #", "Owner's phone", "业主电话"),
      F("owner_address", "Business Owner: Address", "Owner's address", "业主地址"),
      F("owner_email", "Business Owner: Email", "Owner's email", "业主电子邮箱"),
      F("scope", "Section 1", "Type of plan review", "图纸审查类型", ["Review of NEW construction plans for a food facility", "Review of REMODELING plans for an existing food facility", "Existing food facility, new owner", "Review of Fire Rebuild Plans for a food facility"]),
      F("built_before_2004", "Section 2", "Was the food facility constructed before 1/1/2004?", "该食品设施是否建于 2004 年 1 月 1 日之前？", ["Yes", "No"]),
      F("prepackaged_only", "Section 2", "Prepackaged foods only?", "是否仅销售预包装食品？", ["Yes", "No"]),
      F("reusable_tableware", "Section 2", "Does the facility have re-usable tableware?", "设施是否使用可重复使用的餐具？", ["Yes", "No"]),
      F("common_restroom", "Section 2", "Does the facility have a common-use restroom?", "设施是否有共用洗手间？", ["Yes", "No"]),
      F("common_janitorial", "Section 2", "Does the facility have a common-use janitorial facility?", "设施是否有共用清洁间？", ["Yes", "No"]),
      F("php_number", "For Remodeling Only", "Current Public Health Permit/License number (remodels only)", "现有公共卫生许可证编号（仅限改建）"),
      F("remodel_operation", "For Remodeling Only", "Open or closed during the remodel (remodels only)", "改建期间是否继续营业（仅限改建）", ["The Facility will remain open during remodeling", "The Facility will remain closed during remodeling"]),
      F("remodel_scope", "For Remodeling Only", "Scope of the remodel (remodels only)", "改建范围说明（仅限改建）"),
      F("square_footage", "Section 3", "Facility type and size (fee line)", "设施类型与面积（收费档）", ["Restaurant/Caterer - NEW: 500 Sq. Ft. or less - $1,044.00", "Restaurant/Caterer - NEW: 501 - 1,999 Sq. Ft. - $1,530.00", "Restaurant/Caterer - Remodel: 501 - 1,999 Sq. Ft. - $1,530.00", "Restaurant/Caterer - NEW: 2,000 - 3,999 Sq. Ft. - $1,865.00", "Restaurant/Caterer - Remodel: 2,000 - 3,999 Sq. Ft. - $1,865.00", "Restaurant/Caterer - NEW: 4,000 - 9,999 Sq. Ft. - $2,276.00", "Restaurant/Caterer - Remodel: 4,000 - 9,999 Sq. Ft. - $2,276.00", "Restaurant/Caterer - NEW: 10,000 Sq. Ft. or more - $2,723.00", "Restaurant/Caterer - Remodel: 10,000 Sq. Ft. or more - $2,723.00", "Restaurant/Caterer - Remodel: 300 Sq. Ft. or less - $315.00", "Restaurant/Caterer - Remodel: 301 - 500 Sq. Ft. - $1,044.00", "Food Market - NEW: 25 - 50 Sq. Ft. - $858.00", "Food Market - NEW: 51 - 1,999 Sq. Ft. - $1,119.00", "Food Market - NEW: 2,000 - 5,999 Sq. Ft. - $1,232.00", "Food Market - Remodel: 2,000 - 5,999 Sq. Ft. - $1,232.00", "Food Market - Remodel: 300 Sq. Ft. or less - $315.00", "Food Market - Remodel: 301 - 1,999 Sq. Ft. - $1,119.00"]),
    ], attach: [B("Scaled floor plan, equipment and finish schedules", "按比例绘制的平面图、设备与装修清单"), B("Menu", "菜单")],
  },
  {
    id: "lac-health-permit", form: "Public Health Permit/License Application", title: B("Public health permit (food facility)", "公共卫生许可证（食品设施）"),
    agency: B("Los Angeles County Department of Public Health, Environmental Health", "洛杉矶县公共卫生局环境卫生处"), level: "county", where: "LAC", segments: ["restaurant", "retail"], needsBy: { retail: { food: true } }, method: "pdf_mail", order: 76,
    how: B("Apply after plan approval and before opening; an inspector visits first.", "图纸获批后、开业前申请，需先通过现场检查。"),
    url: "https://admin.publichealth.lacounty.gov/eh/docs/permit/Public-Health-Permit-License-Application.pdf", pdf: "https://admin.publichealth.lacounty.gov/eh/docs/permit/Public-Health-Permit-License-Application.pdf", info: "https://admin.publichealth.lacounty.gov/eh/inspection/how-to-obtain-restaurant-food-facility-permit.htm", fee: null, renews: B("Every year by June 30.", "每年 6 月 30 日前。"),
    // the county's own notice (2021, on deferring that year's invoices) states the standing rule; its payments page bills each fiscal year the same way
    renewsProof: { quote: "Each year, businesses are required to renew their annual health permit by June 30.", read: "https://publichealth.lacounty.gov/eh/posts/2021/07/29/annual-invoicing-deferred-sept-30-2021.htm", checked: "2026-12-05" }, checked: "page",
    fields: [
      F("application_date", "Date of Application", "Date of application", "申请日期"),
      F("first_operation_date", "First Date of Operation", "First date of operation", "首次营业日期"),
      F("application_type", "Select One", "New business or change of ownership", "新开业或所有权变更", ["New Business", "Change of Ownership"]),
      F("business_type", "Business Type", "Business type (one application per type)", "业务类型（每种类型须单独申请）", ["Food Facility", "Mobile Food Facility", "Shared Kitchen Complex", "Vending Machine", "Certified Farmers Market", "Other"]),
      F("business_name", "Legal Name of Business (DBA)", "Business name (DBA)", "营业名称（DBA）"),
      F("business_address", "Business Street Address, Unit, City, Zip", "Business address", "营业地址"),
      F("business_phone", "Phone", "Business phone", "营业电话"),
      F("business_email", "Email Address (for Reports & Communications)", "Business email (inspection reports are sent here)", "营业电子邮箱（检查报告发送至此）"),
      F("website", "Website address", "Website (N/A if none)", "网站（如无请填 N/A）"),
      F("open_time", "Hours of Operation: Open", "Opening time", "开门时间", undefined, B("One time for every day, or seven times Mon to Sun separated by semicolons (Closed for a day off); 24 hours if always open.", "每天相同则填一个时间，否则按周一至周日填七个时间并以分号分隔（休息日填 Closed）；全天营业填 24 hours。")),
      F("close_time", "Hours of Operation: Closed", "Closing time", "打烊时间", undefined, B("One time for every day, or seven times Mon to Sun separated by semicolons.", "每天相同则填一个时间，否则按周一至周日填七个时间并以分号分隔。")),
      F("ownership_type", "Ownership Information: Type", "Type of ownership", "所有权类型", ["Individual/Sole Proprietorship", "Partnership", "LP", "LLP", "Corporation", "LLC"]),
      F("owner1", "Owner 1: Name", "Owner 1 (the person, or the company for an LLC or corporation)", "所有人 1（个人，或 LLC/公司名称）"),
      F("owner1_phone", "Owner 1: Phone", "Owner 1 phone", "所有人 1 电话"),
      F("owner1_email", "Owner 1: Email", "Owner 1 email", "所有人 1 电子邮箱"),
      F("owner2", "Owner 2", "Owner 2, if any (name, phone, email)", "所有人 2（如有；姓名、电话、电子邮箱）"),
      F("emergency_contact", "Emergency Contact: Name", "Emergency contact name", "紧急联系人姓名"),
      F("emergency_phone", "Emergency Contact: Phone", "Emergency contact phone", "紧急联系人电话"),
      F("emergency_email", "Emergency Contact: Email", "Emergency contact email", "紧急联系人电子邮箱"),
      F("billing_address", "Billing Information", "Billing address (or same as the business address)", "账单地址（或与营业地址相同）"),
      F("print_name", "Print Name", "Name of the person signing", "签署人姓名"),
      F("signer_title", "Title", "Title of the person signing", "签署人职务"),
    ],
  },
  {
    id: "la-ladbs", form: "Application for Building Permit and Certificate of Occupancy", title: B("Building permit and Certificate of Occupancy", "建筑许可证与占用证"),
    agency: B("Los Angeles Department of Building and Safety", "洛杉矶建筑与安全局（LADBS）"), level: "city", where: "LA", segments: ["restaurant", "retail", "warehouse"], needs: { buildout: true }, method: "portal", order: 52,
    how: B("Tenant improvements and changes of use go through plan check; a new use gets a new Certificate of Occupancy.", "租户装修和用途变更需图纸审查；新用途需取得新的占用证。"),
    url: "https://dbs.lacity.gov/services/plan-review-permitting/building-permits", info: "https://dbs.lacity.gov/services/plan-review-permitting/building-permits", takes: B("Plans are returned within weeks, depending on workload.", "图纸视工作量在数周内返还。"), takesSource: "https://dbs.lacity.gov/services/plan-review-permitting/plan-check-permit/regular-plan-check (2026-10-09)", fee: null, checked: "page", fields: [],
  },
  {
    id: "la-alcohol-cup", form: "Conditional Use Permit for alcohol sales", title: B("Conditional use permit to sell alcohol", "酒类销售有条件使用许可"),
    agency: B("Los Angeles Department of City Planning", "洛杉矶市规划局"), level: "city", where: "LA", segments: ["restaurant", "retail"], needs: { alcohol: true }, method: "in_person", order: 70,
    how: B("The city's restaurant checklist requires a Conditional Use Permit from City Planning to serve alcohol, alongside the state ABC license; it usually takes at least 4 to 5 months.", "洛杉矶市餐厅清单要求供应酒类须向市规划局申请有条件使用许可，并另取得州酒类执照；通常至少需要 4 至 5 个月。"),
    url: "https://planning.lacity.gov", info: "https://business.lacity.gov/sites/g/files/wph1606/files/2021-02/Restaurant_Bar%20Checklist_0.pdf",
    fee: null, takes: B("Typically at least 4 to 5 months.", "通常至少 4 至 5 个月。"), takesDays: 150, takesSource: "https://business.lacity.gov/sites/g/files/wph1606/files/2021-02/Restaurant_Bar%20Checklist_0.pdf (2026-10-18)", checked: "page", fields: [],
    plain: B("Los Angeles's own zoning approval to sell alcohol at the address, on top of the state license.", "洛杉矶市对该地址销售酒类的分区批准，州执照之外另需办理。"),
  },
  {
    id: "la-lafd-ops", form: "LAFD operational fire permits", title: B("Fire permits for high-piled storage and hazardous materials", "高堆货物与危险品消防许可证"),
    agency: B("Los Angeles Fire Department, Fire Prevention Bureau", "洛杉矶消防局防火处"), level: "city", where: "LA", segments: ["warehouse", "retail"], needs: { hazmat: true }, method: "portal", order: 78,
    how: B("Needed when storage or batteries cross fire code thresholds; inspected before issue.", "储存或电池数量超过消防规范门槛时需要，发证前检查。"),
    url: "https://lafd.org/operational-fire-permits", info: "https://lafd.org/operational-fire-permits", renews: B("Every year.", "每年续期一次。"), fee: null, checked: "page", fields: [],
  },
  {
    id: "la-cupa-hmbp", form: "Hazardous Materials Business Plan (CERS)", title: B("Hazardous materials business plan", "危险品业务计划"),
    agency: B("Los Angeles Fire Department CUPA", "洛杉矶消防局 CUPA"), level: "city", where: "LA", segments: ["warehouse"], needs: { hazmat: true }, method: "portal", order: 79,
    how: B("Filed in the California Environmental Reporting System when stored materials reach reporting amounts.", "储存量达到申报标准时在加州环境报告系统（CERS）提交。"),
    url: "https://lafd.org/fire-prevention/cupa/hazardous-materials", info: "https://lafd.org/hmbp-threshold-reporting-guidance", fee: null, renews: B("Certify every year.", "每年认证。"), checked: "page", fields: [],
  },

  /* -------------------------------- Texas -------------------------------- */
  {
    id: "tx-205", form: "Form 205", title: B("Certificate of Formation (Texas LLC)", "成立证书（德州 LLC）"),
    agency: B("Texas Secretary of State", "德州州务卿"), level: "state", where: "TX", segments: ALL, needs: { newEntity: true }, method: "online", order: 12,
    how: B("Filed online in SOSDirect, or by mail or fax.", "通过 SOSDirect 在线提交，也可邮寄或传真。"),
    url: "https://www.sos.texas.gov/sites/default/files/form-library/documents/205_boc_1.pdf", pdf: "https://www.sos.texas.gov/sites/default/files/form-library/documents/205_boc_1.pdf", info: "https://www.sos.texas.gov/business/form-205-instructions", takes: B("No standard time published; paid expedited service typically takes 2 to 3 business days.", "未公布标准处理时间；付费加急服务通常需 2 至 3 个工作日。"), takesSource: "https://www.sos.texas.gov/business/fee-schedule/texas-express (2026-12-03)", fee: 300, checked: "page",
    fields: [F("name", "Article 1", "Entity name", "实体名称"), F("agent", "Article 2", "Registered agent and Texas registered office", "注册代理人与德州注册办公室"), F("gov", "Article 3", "Governing authority: managers or members, with names and addresses", "管理方式：经理或成员，及其姓名地址"), F("purpose", "Article 4", "Purpose", "经营目的"), F("organizer", "Organizer", "Organizer name and address", "组织人姓名与地址")],
  },
  {
    id: "tx-304", form: "Form 304", title: B("Application for Registration of a Foreign LLC", "外州/外国 LLC 注册申请"),
    agency: B("Texas Secretary of State", "德州州务卿"), level: "state", where: "TX", segments: ALL, needs: { foreignEntity: true }, method: "online", order: 12,
    how: B("Filed in SOSDirect; the application itself states that the company exists as a valid foreign filing entity, and the instructions ask for no certificate with it.", "通过 SOSDirect 提交；申请表本身即声明公司为有效的外州申报实体，填表说明未要求另附存续证明。"),
    url: "https://www.sos.texas.gov/sites/default/files/form-library/documents/304_boc_1.pdf", pdf: "https://www.sos.texas.gov/sites/default/files/form-library/documents/304_boc_1.pdf", info: "https://www.sos.texas.gov/business/form-304-instructions", takes: B("No standard time published; paid expedited service typically takes 2 to 3 business days.", "未公布标准处理时间；付费加急服务通常需 2 至 3 个工作日。"), takesSource: "https://www.sos.texas.gov/business/fee-schedule/texas-express (2026-12-03)", fee: 750, checked: "page", fields: [],
  },
  {
    id: "tx-503", form: "Form 503", title: B("Assumed Name Certificate (DBA)", "假定名称证书（DBA）"),
    agency: B("Texas Secretary of State", "德州州务卿"), level: "state", where: "TX", segments: ALL, method: "online", order: 14,
    how: B("Filed when the store trades under a name other than the legal name.", "门店使用与法定名称不同的名称经营时提交。"),
    url: "https://www.sos.texas.gov/sites/default/files/form-library/documents/503_boc_1.pdf", pdf: "https://www.sos.texas.gov/sites/default/files/form-library/documents/503_boc_1.pdf", info: "https://www.sos.texas.gov/business/form-503-instructions", takes: B("No standard time published; paid expedited service typically takes 2 to 3 business days.", "未公布标准处理时间；付费加急服务通常需 2 至 3 个工作日。"), takesSource: "https://www.sos.texas.gov/business/fee-schedule/texas-express (2026-12-03)", fee: 25, renews: B("Valid up to 10 years.", "最长有效 10 年。"), checked: "page", fields: [],
  },
  {
    id: "tx-ap201", form: "AP-201", title: B("Texas Sales and Use Tax Permit Application", "德州销售与使用税许可证申请"),
    agency: B("Texas Comptroller of Public Accounts", "德州审计长办公室"), level: "state", where: "TX", segments: ALL, unless: ["untaxed"], method: "online", order: 20,
    how: B("Apply online in eSystems before your first sale; one permit for each location.", "首笔销售前通过 eSystems 在线申请，每个门店一张。"),
    url: "https://comptroller.texas.gov/taxes/permit/", info: "https://comptroller.texas.gov/taxes/permit/", renews: B("Does not expire.", "永久有效，无需续期。"), takes: B("Permit arrives in about 2 to 3 weeks.", "约 2 至 3 周收到许可证。"), takesSource: "https://comptroller.texas.gov/taxes/permit/ (2026-10-09)", fee: 0, feeNote: B("Free. A security may be required.", "免费，可能需要缴纳担保金。"), checked: "page", fields: [],
  },
  {
    id: "tx-franchise", form: "Franchise Tax Report and Public Information Report (05-102)", title: B("Franchise tax annual report", "特许经营税年度报告"),
    agency: B("Texas Comptroller of Public Accounts", "德州审计长办公室"), level: "state", where: "TX", segments: ALL, method: "online", order: 89,
    how: B("Filed every year by May 15, even when no tax is due.", "每年 5 月 15 日前申报，即使无需缴税。"),
    url: "https://comptroller.texas.gov/taxes/franchise/", info: "https://comptroller.texas.gov/taxes/franchise/", fee: 0, renews: B("Every year by May 15.", "每年 5 月 15 日前。"), checked: "page", fields: [],
  },
  {
    id: "tx-twc", form: "Employer registration (unemployment tax)", title: B("Unemployment tax account", "失业保险税账户"),
    agency: B("Texas Workforce Commission", "德州劳动力委员会"), level: "state", where: "TX", segments: ALL, needs: { employees: true }, method: "online", order: 60,
    how: B("Register online once you pay wages in Texas.", "在德州支付工资后在线登记。"),
    url: "https://www.twc.texas.gov/services/register-tax", info: "https://www.twc.texas.gov/services/register-tax", takes: B("Account number issued instantly online.", "网上登记后即时获得账号。"), takesSource: "https://www.twc.texas.gov/services/register-tax (2026-10-09)", fee: 0, checked: "page", fields: [],
  },

  {
    id: "tx-food-manager", form: "Certified Food Manager certificate (DSHS-licensed exam)", title: B("Certified food manager", "注册食品经理"),
    agency: B("Texas Department of State Health Services", "德州卫生服务部"), level: "state", where: "TX", segments: ["restaurant"], needs: { food: true }, method: "online", order: 40,
    how: B("At least one manager passes an exam from a DSHS-licensed certified food manager program. Local health departments require a certified food manager on site whenever the place is open.", "至少一名经理通过德州卫生服务部认可的注册食品经理考试。当地卫生部门要求营业期间始终有一名注册食品经理在场。"),
    url: "https://www.dshs.texas.gov/food-managers", info: "https://www.dshs.texas.gov/food-managers",
    fee: null, feeNote: B("Set by the exam provider.", "由考试机构定价。"), renews: B("Every 5 years.", "每 5 年。"), checked: "page", fields: [],
  },
  {
    id: "tx-food-handler", form: "Accredited food handler course (each food employee)", title: B("Food handler certificates for staff", "员工食品从业人员证书"),
    agency: B("Texas Department of State Health Services", "德州卫生服务部"), level: "state", where: "TX", segments: ["restaurant"], needs: { food: true, employees: true }, method: "online", order: 42,
    how: B("Every employee who works with unpackaged food, equipment or food-contact surfaces finishes an accredited food handler course within 30 days of hire. Certified food managers are exempt.", "凡接触未包装食品、设备或食品接触面的员工，须在入职 30 天内完成经认可的食品从业人员课程。注册食品经理可免。"),
    url: "https://www.dshs.texas.gov/food-handlers", info: "https://www.dshs.texas.gov/food-handlers/faq.aspx",
    fee: null, feeNote: B("Set by each accredited course.", "由各认可课程定价。"), renews: B("Valid to the date on the card, or 2 years if none.", "有效期以证书所载为准；未载明的为 2 年。"), checked: "page", fields: [],
  },

  /* -------------------------------- Houston -------------------------------- */
  {
    id: "hou-co", form: "Certificate of Occupancy (HPW Code 1106)", title: B("Certificate of Occupancy", "占用证"),
    agency: B("City of Houston, Houston Permitting Center", "休斯顿市许可中心"), level: "city", where: "HOU", segments: ["restaurant", "retail", "warehouse"], method: "pdf_mail", order: 54,
    how: B("Form CE-1045-A, emailed to Occupancy Inspections (Occupancy.Inspections@houstontx.gov); iPermits is only for paying afterwards. Needed for a new tenant use or change of use inside city limits.", "填写 CE-1045-A 表，电邮至占用检查科（Occupancy.Inspections@houstontx.gov）；iPermits 仅用于事后缴费。市内新租户用途或用途变更时需要。"),
    url: "https://www.houstonpermittingcenter.org/hpwcode1106", pdf: "https://www.houstonpermittingcenter.org/media/941/download", info: "https://www.houstonpermittingcenter.org/hpwcode1106", fee: null, checked: "page", fields: [],
  },
  {
    id: "hou-sign", form: "On-premises sign permit (HPW Code 1112)", title: B("Sign permit", "招牌许可证"),
    agency: B("City of Houston, Sign Administration", "休斯顿市招牌管理处"), level: "city", where: "HOU", segments: STORES, needs: { signage: true }, method: "portal", order: 80,
    how: B("Filed with the Houston Permitting Center before the sign goes up.", "安装招牌前向休斯顿许可中心提交。"),
    url: "https://www.houstonpermittingcenter.org/hpwcode1112", pdf: "https://www.houstonpermittingcenter.org/media/6006/download", info: "https://houstonpermittingcenter.org/building-code-enforcement/sign-administration", renews: B("Every year.", "每年续期一次。"), takes: B("About 4 to 11 business days.", "约 4 至 11 个工作日。"), takesSource: "https://www.houstonpermittingcenter.org/hpwcode1112 (2026-10-09)", fee: null, checked: "page", fields: [],
  },
  {
    id: "hou-buildout", form: "Buildout Permit (HPW Code 1148)", title: B("Buildout permit (building permit for the space)", "装修许可证（场所建筑许可）"),
    agency: B("City of Houston, Houston Permitting Center", "休斯顿市许可中心"), level: "city", where: "HOU", segments: ["restaurant", "retail", "warehouse"], needs: { buildout: true }, method: "portal", order: 52,
    how: B("For building out empty space in a commercial building: plan review and inspections, with the Fire Marshal and the Health Department reviewing where the work calls for it. The permit stays on site until final approval.", "适用于商业建筑内空置场所的装修：须经图纸审查和检查，视工程需要由消防署和卫生局审查。许可证须留在现场直至最终验收。"),
    url: "https://www.houstonpermittingcenter.org/hpwcode1148", info: "https://www.houstonpermittingcenter.org/hpwcode1148",
    fee: null, feeNote: B("A $33.56 admin fee plus the city fee schedule's permit and plan review fees.", "33.56 美元行政费，另按市收费表缴纳许可费和图纸审查费。"), checked: "page", fields: [],
    plain: B("The city's permit to build out the space, reviewed and inspected before you open.", "市政府的场所装修许可，开业前须经审查和检查。"),
  },
  {
    id: "hou-plan-review", form: "Food establishment plan review", title: B("Food establishment plan review", "食品场所图纸审查"),
    agency: B("Houston Health Department", "休斯顿卫生局"), level: "city", where: "HOU", segments: ["restaurant", "retail"], needs: { buildout: true }, needsBy: { retail: { food: true } }, method: "portal", order: 50,
    how: B("Submit plans before building or remodeling a food establishment.", "新建或改建食品场所前提交图纸。"),
    url: "https://www.houstonhealth.org/food-permits/opening-food-establishment", info: "https://www.houstonhealth.org/food-permits/opening-food-establishment", takes: B("No standard time published; expedited review in 1 to 2 business days.", "未公布标准处理时间；加急审核需 1 至 2 个工作日。"), takesSource: "https://www.houstonhealth.org/media/4206/download (2026-10-09)", fee: null, checked: "page", fields: [],
  },
  {
    id: "hou-food-dealer", form: "Food Dealer permit (HHD1003)", title: B("Food dealer permit", "食品经营许可证"),
    agency: B("Houston Health Department", "休斯顿卫生局"), level: "city", where: "HOU", segments: ["restaurant", "retail"], needsBy: { retail: { food: true } }, method: "pdf_mail", order: 76,
    how: B("The operating permit, issued after plan review and inspection. The application is emailed to Food-COO@houstontx.gov.", "经营许可证，图纸审查和检查合格后发放。申请表电邮至 Food-COO@houstontx.gov。"),
    url: "https://www.houstonpermittingcenter.org/hhd1003", pdf: "https://www.houstonhealth.org/media/14901/download", info: "https://www.houstonpermittingcenter.org/hhd1003", takes: B("Up to 15 business days.", "最多 15 个工作日。"), takesSource: "https://www.houstonpermittingcenter.org/hhd1003 (2026-10-09)", fee: null, renews: B("Every year.", "每年。"), checked: "page", fields: [],
  },
  {
    id: "hou-fire", form: "Fire prevention permits", title: B("Fire permits for hazardous materials and high-piled storage", "危险品与高堆货物消防许可证"),
    agency: B("Houston Fire Department, Fire Marshal's Office", "休斯顿消防局消防署"), level: "city", where: "HOU", segments: ["warehouse", "retail"], needs: { hazmat: true }, method: "in_person", order: 78,
    how: B("Needed when storage or batteries cross fire code thresholds.", "储存或电池数量超过消防规范门槛时需要。"),
    url: "https://www.houstontx.gov/fire/formsandpermits", info: "https://www.houstonpermittingcenter.org/fire-marshal-office", renews: B("Every year.", "每年续期一次。"), fee: null, checked: "page", fields: [],
  },
];
