/* Visa documents: the agency's own form for a work visa route (src/visas/routes.ts), line by line, so "Get a visa"
   pulls up the exact document and Odelia fills what the business already knows (src/start.ts).

   Form I-129 is the petition a US employer files with USCIS for H-1B, L-1 and O-1 (and others): 8 CFR 214.2 says the
   employer "must file a petition on the form prescribed by USCIS" (the route's own quote). Its lines below are Parts 1
   to 5 of the basic petition (item 11.b, the J-1 dates, is asked only after a yes to 11.a and is left to the person),
   each label as printed, read on 2026-12-04 from USCIS's own copy of the form
   (uscis.gov/sites/default/files/document/forms/i-129preview.pdf, edition 01/17/25, OMB 1615-0009). USCIS's page for
   the form says the 01/20/25 edition is the only one accepted since July 30, 2025, and USCIS's site refuses automated
   readers, so the lines are held as read from the form ("form") with the edition named, and the classification's own
   supplement (H, L or O and P) is a document on the checklist, not lines here: the filing team works from the current
   edition before anything is sent.

   Reference only (needs.reference): it never enters a store's opening plan; it is opened by picking a visa.
   A Social Security number, an A-Number, an IRS tax number, a passport or I-94 number is never typed here: the person
   writes it on the signed copy (src/start.ts marks those lines "By hand", as the SS-4's line 7b is). */
import { B, type Bi } from "../bi";
import type { FormField, OfficialForm } from "./registry";

const F = (id: string, line: string, en: string, zh: string, options?: string[], hint?: Bi): FormField => ({ id, line, label: B(en, zh), ...(options ? { options } : {}), ...(hint ? { hint } : {}) });
const YN = ["Yes", "No"];

export const I129_ID = "uscis-i129";
/** The lines a person writes by hand on the signed copy: identity numbers Placetta never keeps. */
export const I129_BY_HAND = ["p1_7", "p1_8", "p3_5c", "p3_5d", "p3_6b", "p3_6c", "p3_6j", "p3_6k"];

export const VISA_FORMS: OfficialForm[] = [
  {
    id: I129_ID, form: "Form I-129 (edition 01/20/25)", title: B("Petition for a Nonimmigrant Worker (Form I-129)", "非移民工作者申请（I-129 表）"),
    agency: B("U.S. Citizenship and Immigration Services (USCIS)", "美国公民及移民服务局（USCIS）"), level: "federal", where: "US", segments: ["restaurant", "retail", "seller", "warehouse"],
    needs: { reference: true }, method: "pdf_mail", order: 96,
    how: B("The US employer files it with USCIS, with the supplement for the classification asked for (H, L, or O and P).", "由美国雇主向 USCIS 提交，并附上所申请类别的附表（H、L，或 O 和 P）。"),
    url: "https://www.uscis.gov/i-129", pdf: "https://www.uscis.gov/sites/default/files/document/forms/i-129.pdf", info: "https://www.uscis.gov/i-129",
    fee: null, feeNote: B("USCIS's fee depends on the classification and the employer's size. The filing team confirms it before you pay.", "USCIS 的费用取决于签证类别和雇主规模，团队会在您付款前确认。"),
    plain: B("The petition a US employer files to bring someone to work on an H-1B, L-1 or O-1.", "美国雇主为 H-1B、L-1 或 O-1 员工提交的申请。"),
    attach: [
      B("The supplement for the classification (H, L, or O and P Classifications Supplement to Form I-129)", "所申请类别的附表（I-129 表的 H、L 或 O 和 P 类别附表）"),
      B("The employee's passport biographic page", "员工护照资料页"),
      B("The employee's degree and transcripts, with an evaluation if earned outside the US", "员工的学位证书和成绩单（境外学历需附学历评估）"),
      B("The job offer or employment agreement", "录用通知或雇佣协议"),
    ],
    checked: "form",
    fields: [
      // Part 1. Petitioner Information
      F("p1_1", "Part 1, 1", "Legal Name of Individual Petitioner", "个人申请人的法定姓名", undefined, B("Only when a person, not a company, is the employer.", "仅当雇主是个人而非公司时填写。")),
      F("p1_2", "Part 1, 2", "Company or Organization Name", "公司或机构名称"),
      F("p1_3", "Part 1, 3", "Mailing Address of Individual, Company or Organization", "个人、公司或机构的邮寄地址"),
      F("p1_4a", "Part 1, 4", "Contact Information: Daytime Telephone Number", "联系方式：日间电话"),
      F("p1_4b", "Part 1, 4", "Contact Information: Email Address (if any)", "联系方式：电子邮箱（如有）"),
      F("p1_5", "Part 1, 5", "Federal Employer Identification Number (FEIN)", "联邦雇主识别号（FEIN）"),
      F("p1_6", "Part 1, 6", "Are you a nonprofit organized as tax exempt or a governmental research organization?", "您是否为免税非营利组织或政府研究机构？", YN),
      F("p1_7", "Part 1, 7", "Individual IRS Tax Number", "个人 IRS 税号"),
      F("p1_8", "Part 1, 8", "U.S. Social Security Number (if any)", "美国社会安全号（如有）"),
      // Part 2. Information About This Petition
      F("p2_1", "Part 2, 1", "Requested Nonimmigrant Classification (Write classification symbol)", "申请的非移民类别（填写类别代号）"),
      F("p2_2", "Part 2, 2", "Basis for Classification (select only one box)", "申请依据（只选一项）",
        ["New employment.", "New concurrent employment.", "Change of employer.", "Amended petition.", "Change in previously approved employment.", "Continuation of previously approved employment without change with the same employer."]),
      F("p2_3", "Part 2, 3", "Provide the most recent petition/application receipt number for the beneficiary. If none exists, indicate \"None.\"", "受益人最近一次申请的收据号；如无，请填“None”"),
      F("p2_4", "Part 2, 4", "Requested Action (select only one box)", "请求事项（只选一项）",
        ["Notify the office in Part 4 so each beneficiary can obtain a visa or be admitted.", "Change the status and extend the stay of each beneficiary because the beneficiary(ies) is/are now in the United States in another status.",
          "Extend the stay of each beneficiary because the beneficiary(ies) now hold(s) this status.", "Amend the stay of each beneficiary because the beneficiary(ies) now hold(s) this status.",
          "Extend the status of a nonimmigrant classification based on a free trade agreement.", "Change status to a nonimmigrant classification based on a free trade agreement."]),
      F("p2_5", "Part 2, 5", "Total number of workers included in this petition", "本申请包含的工作者总数"),
      // Part 3. Beneficiary Information
      F("p3_1", "Part 3, 1", "Type of Beneficiaries Requested (select only one box)", "受益人类型（只选一项）", ["Named", "Unnamed (for H-2A or H-2B petitions only)"]),
      F("p3_2", "Part 3, 2", "If an Entertainment Group, Provide the Group Name", "如为演出团体，请填写团体名称"),
      F("p3_3", "Part 3, 3", "Provide Name of Beneficiary", "受益人姓名", undefined, B("Family name, given name, middle name, as in the passport.", "姓、名、中间名，与护照一致。")),
      F("p3_4", "Part 3, 4", "Provide all other names the beneficiary has used. Include nicknames, aliases, maiden name, and names from all previous marriages.", "受益人曾用的其他姓名（含昵称、别名、婚前姓及历次婚姻中的姓名）"),
      F("p3_5a", "Part 3, 5", "Date of birth (mm/dd/yyyy)", "出生日期（月/日/年）"),
      F("p3_5b", "Part 3, 5", "Gender", "性别", ["Male", "Female"]),
      F("p3_5c", "Part 3, 5", "U.S. Social Security Number (if any)", "美国社会安全号（如有）"),
      F("p3_5d", "Part 3, 5", "Alien Registration Number (A-Number)", "外国人登记号（A-Number）"),
      F("p3_5e", "Part 3, 5", "Country of Birth", "出生国家"),
      F("p3_5f", "Part 3, 5", "Province of Birth", "出生省份"),
      F("p3_5g", "Part 3, 5", "Country of Citizenship or Nationality", "国籍"),
      F("p3_6a", "Part 3, 6", "Date of Last Arrival (mm/dd/yyyy)", "最近一次入境日期（月/日/年）", undefined, B("Only if the person is in the United States now.", "仅当此人目前在美国境内时填写。")),
      F("p3_6b", "Part 3, 6", "I-94 Arrival-Departure Record Number", "I-94 出入境记录号"),
      F("p3_6c", "Part 3, 6", "Passport or Travel Document Number", "护照或旅行证件号码"),
      F("p3_6d", "Part 3, 6", "Date Passport or Travel Document Issued (mm/dd/yyyy)", "护照或旅行证件签发日期（月/日/年）"),
      F("p3_6e", "Part 3, 6", "Date Passport or Travel Document Expires (mm/dd/yyyy)", "护照或旅行证件到期日期（月/日/年）"),
      F("p3_6f", "Part 3, 6", "Passport or Travel Document Country of Issuance", "护照或旅行证件签发国"),
      F("p3_6g", "Part 3, 6", "Current Nonimmigrant Status", "目前的非移民身份"),
      F("p3_6h", "Part 3, 6", "Date Status Expires (mm/dd/yyyy) or D/S", "身份到期日期（月/日/年）或 D/S"),
      F("p3_6j", "Part 3, 6", "Student and Exchange Visitor Information System (SEVIS) Number (if any)", "学生和交流访问者信息系统（SEVIS）号码（如有）"),
      F("p3_6k", "Part 3, 6", "Employment Authorization Document (EAD) Number (if any)", "工作许可证（EAD）号码（如有）"),
      F("p3_6i", "Part 3, 6", "Current Residential U.S. Address (if applicable) (do not list a P.O. Box)", "目前在美居住地址（如适用，不可填邮政信箱）"),
      // Part 4. Processing Information
      F("p4_1a", "Part 4, 1.a", "Type of Office (select only one box)", "办理机构类型（只选一项）", ["Consulate", "Pre-flight inspection", "Port of Entry"]),
      F("p4_1b", "Part 4, 1.b", "Office Address (City)", "办理机构所在城市"),
      F("p4_1c", "Part 4, 1.c", "U.S. State or Foreign Country", "美国州或外国国家"),
      F("p4_1d", "Part 4, 1.d", "Beneficiary's Foreign Address", "受益人的境外地址"),
      F("p4_2", "Part 4, 2", "Does each person in this petition have a valid passport?", "本申请中的每个人是否都持有有效护照？", YN),
      F("p4_3", "Part 4, 3", "Are you filing any other petitions with this one?", "是否同时提交其他申请？", YN),
      F("p4_4", "Part 4, 4", "Are you filing any applications for replacement/initial I-94, Arrival-Departure Records with this petition?", "是否同时申请补发或首次签发 I-94 出入境记录？", YN),
      F("p4_5", "Part 4, 5", "Are you filing any applications for dependents with this petition?", "是否同时为家属提交申请？", YN),
      F("p4_6", "Part 4, 6", "Is any beneficiary in this petition in removal proceedings?", "本申请中是否有受益人正处于遣返程序？", YN),
      F("p4_7", "Part 4, 7", "Have you ever filed an immigrant petition for any beneficiary in this petition?", "您是否曾为本申请中的任何受益人提交过移民申请？", YN),
      F("p4_8", "Part 4, 8", "Did you indicate you were filing a new petition in Part 2.?", "您是否在第 2 部分表明这是一份新申请？", YN),
      F("p4_8a", "Part 4, 8.a", "Has any beneficiary in this petition ever been given the classification you are now requesting within the last seven years?", "过去七年内，本申请中是否有受益人曾获得您现在申请的类别？", YN),
      F("p4_8b", "Part 4, 8.b", "Has any beneficiary in this petition ever been denied the classification you are now requesting within the last seven years?", "过去七年内，本申请中是否有受益人申请该类别被拒？", YN),
      F("p4_9", "Part 4, 9", "Have you ever previously filed a nonimmigrant petition for this beneficiary?", "您此前是否为该受益人提交过非移民申请？", YN),
      F("p4_10", "Part 4, 10", "If you are filing for an entertainment group, has any beneficiary in this petition not been with the group for at least one year?", "如为演出团体申请，是否有受益人加入该团体未满一年？", YN),
      F("p4_11a", "Part 4, 11.a", "Has any beneficiary in this petition ever been a J-1 exchange visitor or J-2 dependent of a J-1 exchange visitor?", "本申请中是否有受益人曾为 J-1 交流访问者或其 J-2 家属？", YN),
      // Part 5. Basic Information About the Proposed Employment and Employer
      F("p5_1", "Part 5, 1", "Job Title", "职位名称"),
      F("p5_2", "Part 5, 2", "LCA or ETA Case Number", "LCA 或 ETA 案件号", undefined, B("H-1B needs a certified Labor Condition Application first; L-1 and O-1 leave this empty.", "H-1B 须先取得已认证的劳工条件申请（LCA）；L-1 和 O-1 留空。")),
      F("p5_3", "Part 5, 3", "Address(es) where the beneficiary(ies) will work if different from address in Part 1.", "受益人工作地址（与第 1 部分地址不同时填写）"),
      F("p5_4", "Part 5, 4", "Did you include an itinerary with the petition?", "申请是否附有行程安排？", YN),
      F("p5_5", "Part 5, 5", "Will the beneficiary(ies) work for you off-site at another company or organization's location?", "受益人是否会在其他公司或机构的场所为您工作？", YN),
      F("p5_6", "Part 5, 6", "Will the beneficiary(ies) work exclusively in the Commonwealth of the Northern Mariana Islands (CNMI)?", "受益人是否仅在北马里亚纳群岛联邦（CNMI）工作？", YN),
      F("p5_7", "Part 5, 7", "Is this a full-time position?", "是否为全职岗位？", YN),
      F("p5_8", "Part 5, 8", "If the answer to Item Number 7. is no, how many hours per week for the position?", "如第 7 项为否，每周工作多少小时？"),
      F("p5_9", "Part 5, 9", "Wages (Specify hour, week, month, or year)", "工资（注明按小时、周、月或年）"),
      F("p5_10", "Part 5, 10", "Other Compensation (Explain)", "其他报酬（请说明）"),
      F("p5_11a", "Part 5, 11", "Dates of intended employment: From (mm/dd/yyyy)", "拟聘用日期：起（月/日/年）"),
      F("p5_11b", "Part 5, 11", "Dates of intended employment: To (mm/dd/yyyy)", "拟聘用日期：止（月/日/年）"),
      F("p5_12", "Part 5, 12", "Type of Business", "业务类型"),
      F("p5_13", "Part 5, 13", "Year Established", "成立年份"),
      F("p5_14", "Part 5, 14", "Current Number of Employees in the United States", "目前在美员工人数"),
      F("p5_15", "Part 5, 15", "Do you currently employ a total of 25 or fewer full-time equivalent employees in the United States, including all affiliates or subsidiaries of this company/organization?", "包括所有关联公司和子公司在内，您目前在美全职当量员工是否不超过 25 人？", YN),
      F("p5_16", "Part 5, 16", "Gross Annual Income", "年总收入"),
      F("p5_17", "Part 5, 17", "Net Annual Income", "年净收入"),
    ],
  },
];
