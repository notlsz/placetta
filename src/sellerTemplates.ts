/* Fill-in-the-blank templates for the nine United States services on the sellers' price list (the founder, 2026-12-11:
   "create templates pre-filled with everything we can already pre-fill and easy just fill in the blank ... to
   significantly drop price 100x, without sacrificing accuracy, competence and quality").

   First principles. A document is three kinds of words:
     fixed    the same for every seller: its title, the sections the agency names, the sentence a rule prescribes,
              the fee, who signs. Written here once, each with the official page it was read from.
     known    already in the business profile (the legal name, the mailing address, the phone, the contact): filled in
              code by the same matcher the filing playbooks use (src/filingPlaybooks/fill.ts).
     blank    only the seller knows it (the product, the model number, the mark), or only the lab's report does (the
              test date, the lab). Asked once, by number.
   None of the three needs a model. fillTemplate() fills, checks and writes the document in code; templateLane()
   answers a request for one, and a filled copy sent back, with no model call at all (through src/instantLane.ts).
   The seller_template tool (src/live.ts) is the same code for a conversation the lane leaves to the model.

   What a template is not: legal work. A trademark filing for an owner outside the United States is prepared, signed
   and filed by a US-licensed attorney, and a patent application by a registered practitioner; for those the template
   is the facts sheet the professional starts from, so nothing is asked twice. Placetta writes no claim, no
   identification of goods and no assignment.

   Checked in code before anything is shown: every blank answered, Latin letters where a US form prints them, real
   dates, no P.O. box where a street address is required, a US address where the rule requires one, and the Section 8
   window from the registration date. Anything the lane can't read line for line goes to the model, as before. */
import { B, type Bi } from "./bi";
import { prefillFromProfile } from "./filingPlaybooks/fill";
import { parseDate } from "./smart";
import { validate, type ValidatorId } from "./validate";

export type TemplateId = "us_agent" | "trademark_application" | "trademark_declaration_of_use" | "trademark_assignment" | "company_registration"
  | "toy_cpc" | "electronics_sdoc" | "design_patent" | "copyright_registration";
/** from: "profile" a business fact may already answer it; "seller" only the seller knows; "report" it is on the lab's test report. */
/** street: a street address, never a P.O. box. us: an address in the United States. */
export type Blank = { key: string; label: Bi; from: "profile" | "seller" | "report"; validator?: ValidatorId; street?: boolean; us?: boolean; optional?: boolean };
/** says: the page's own words, copied; left out when the page was read and its figure is given in ours. */
export type Source = { url: string; says?: string };
export type Template = {
  id: TemplateId; name: Bi; /** the line on the price list it delivers */ line: string;
  /** "document": the finished paper itself. "facts_sheet": what the licensed professional starts from. "playbook": a filing playbook already does it. */
  kind: "document" | "facts_sheet" | "playbook";
  /** how a request names it */ ask: RegExp;
  signer: Bi; sources: Source[];
  /** the words that are the same for every seller, in the order they appear */
  fixed: { label: string; text: string }[];
  blanks: Blank[];
  /** checks across blanks, in code: each returns a sentence when something would get the document sent back */
  check?: (v: Record<string, string>, today: string) => { note: Bi; stop: boolean }[];
  playbook?: "entity_registration";
};

const CPSC_CPC = "https://www.cpsc.gov/Business--Manufacturing/Testing-Certification/Childrens-Product-Certificate-CPC/";
const CPSC_TOY = "https://www.cpsc.gov/Business--Manufacturing/Testing-Certification/Childrens-Product-Certificate/CPC-Example-Toy";
const FCC_2_1077 = "https://www.ecfr.gov/current/title-47/chapter-I/subchapter-A/part-2/subpart-J/subject-group-ECFR64d0de5de218f0c/section-2.1077";
const FCC_15_19 = "https://www.ecfr.gov/current/title-47/chapter-I/subchapter-A/part-15/subpart-A/section-15.19";
const FDA_1_227 = "https://www.ecfr.gov/current/title-21/chapter-I/subchapter-A/part-1/subpart-H/subject-group-ECFRef316bd359c83c7/section-1.227";
const USPTO_ALIVE = "https://www.uspto.gov/trademarks/maintain/keeping-your-registration-alive";
const USPTO_FEES = "https://www.uspto.gov/trademarks/trademark-fee-information";
const USPTO_SCHEDULE = "https://www.uspto.gov/learning-and-resources/fees-and-payment/uspto-fee-schedule";
const USPTO_ATTY = "https://www.uspto.gov/trademarks/basics/do-i-need-attorney";
const USCO_FEES = "https://www.copyright.gov/about/fees.html";
/** Read on 2026-12-11, each from the page named. */
export const TEMPLATES_READ = "2026-12-11";

const US_ADDRESS = /\b(A[LKZR]|C[AOT]|D[EC]|FL|GA|HI|I[DLNA]|K[SY]|LA|M[EDAINSOT]|N[EVHJMYCD]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[TA]|W[AVIY])\s+\d{5}(-\d{4})?\b|\b(USA|U\.S\.A?\.?|United States)\b/;
const PO_BOX = /\bp\.?\s*o\.?\s*box\b|\bpost office box\b|邮政信箱|郵政信箱/i;
const notUS = (what: Bi): Bi => B(`${what.en} must be an address in the United States (a street, a city, the state's two letters and a ZIP code).`, `${what.zh}必须是美国境内地址（街道、城市、州的两位字母缩写和邮编）。`);
const plusYears = (iso: string, y: number, months = 0) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCFullYear(d.getUTCFullYear() + y); d.setUTCMonth(d.getUTCMonth() + months); return d.toISOString().slice(0, 10); };

/* The blanks many templates share. */
const OWNER_NAME: Blank = { key: "owner_name", label: B("Legal name of the owner, as registered", "权利人法定名称（与登记一致）"), from: "profile", validator: "latin" };
const OWNER_ENTITY: Blank = { key: "owner_entity", label: B("Entity type, and the country or state it was organized in", "主体类型及其设立所在国家或州"), from: "profile", validator: "latin" };
const OWNER_ADDRESS: Blank = { key: "owner_address", label: B("Street address of the owner (where it is domiciled, never a P.O. box)", "权利人街道地址（住所地，不可为邮政信箱）"), from: "seller", validator: "latin", street: true };
const OWNER_EMAIL: Blank = { key: "owner_email", label: B("E-mail for the owner", "权利人电子邮箱"), from: "profile" };
const ATTORNEY = B("A US-licensed attorney prepares, signs and files it for an owner domiciled outside the United States. This sheet is what the attorney starts from.", "住所在美国境外的权利人，须由美国执业律师准备、签署并提交。本表是律师开始工作所需的事实清单。");
const ATTORNEY_SRC: Source = { url: USPTO_ATTY, says: "If you are a foreign-domiciled trademark applicant or registrant, you must have a U.S.-licensed attorney represent you." };

export const SELLER_TEMPLATES: Template[] = [
  {
    id: "toy_cpc", kind: "document", line: "US toy testing and certification", name: B("Children's Product Certificate (toy)", "儿童产品证书（玩具）"),
    ask: /\bcpc\b|children'?s product certificate|儿童产品(合格)?证书|兒童產品(合格)?證書/i,
    signer: B("The importer or the US manufacturer issues it, from a CPSC-accepted laboratory's test report. The lab tests; nobody files it with an agency.", "由进口商或美国制造商依据 CPSC 认可实验室的检测报告出具。实验室负责检测；本证书无需向机构提交。"),
    sources: [
      { url: CPSC_CPC, says: "requires domestic manufacturers and importers of children’s products to certify in a written Children’s Product Certificate" },
      { url: CPSC_CPC, says: "The CPC and supporting test reports must be in English." },
      { url: CPSC_TOY, says: "16 CFR part 1250 – Toy safety standard (ASTM F963)" },
    ],
    fixed: [
      { label: "Title", text: "Children's Product Certificate" },
      { label: "1", text: "Identification of the product covered by this certificate" },
      { label: "2", text: "Citation to each CPSC children's product safety rule to which this product is being certified" },
      { label: "3", text: "Identification of the domestic manufacturer or importer certifying compliance of the product" },
      { label: "4", text: "Contact information for the individual maintaining records of test results" },
      { label: "5", text: "Date and place of manufacture" },
      { label: "6", text: "Date(s) and place(s) of testing" },
      { label: "7", text: "Identification of any third-party, CPSC-accepted laboratory who conducted the testing" },
      { label: "Rules on CPSC's own example for a toy (keep only those on the lab's report)", text: "15 U.S.C. § 1278a (total lead content); 16 CFR part 1250 (toy safety standard, ASTM F963); 16 CFR part 1303 (paints and similar surface coatings); 16 CFR part 1307 (phthalates); 16 CFR part 1501 (small parts)" },
    ],
    blanks: [
      { key: "product", label: B("Product name, model or SKU, and a one-line description", "产品名称、型号或 SKU，及一句话描述"), from: "seller", validator: "latin" },
      { key: "rules", label: B("Every rule the lab's report says the product was tested to, as the report cites them", "检测报告列明的全部检测依据（按报告原文引用）"), from: "report", validator: "latin" },
      { key: "certifier_name", label: B("Legal name of the importer or US manufacturer", "进口商或美国制造商法定名称"), from: "profile", validator: "latin" },
      { key: "certifier_address", label: B("Mailing address of the importer or US manufacturer", "进口商或美国制造商邮寄地址"), from: "profile", validator: "latin" },
      { key: "certifier_phone", label: B("Telephone of the importer or US manufacturer", "进口商或美国制造商电话"), from: "profile" },
      { key: "records_name", label: B("Contact person who keeps the test records", "保存检测记录的联系人"), from: "profile", validator: "latin" },
      { key: "records_email", label: B("E-mail of that contact person", "该联系人的电子邮箱"), from: "profile" },
      { key: "records_address", label: B("Mailing address and telephone of that contact person", "该联系人的邮寄地址和电话"), from: "seller", validator: "latin" },
      { key: "made", label: B("Month and year of manufacture, and the city and country", "生产年月及城市、国家"), from: "seller", validator: "latin" },
      { key: "tested", label: B("Date(s) and place(s) of testing, from the report", "检测日期和地点（见报告）"), from: "report", validator: "latin" },
      { key: "lab", label: B("The laboratory's name, full address and telephone, from the report", "实验室名称、完整地址和电话（见报告）"), from: "report", validator: "latin" },
    ],
  },
  {
    id: "electronics_sdoc", kind: "document", line: "US electronics testing and certification", name: B("FCC Supplier's Declaration of Conformity: compliance information", "FCC 供应商符合性声明：合规信息声明"),
    ask: /\bsdoc\b|supplier'?s declaration of conformity|fcc (declaration|compliance (information|statement))|供应商符合性声明|供應商符合性聲明|fcc\s*(符合性)?声明/i,
    signer: B("The responsible party, which must be in the United States, supplies it with the product. The lab tests; nobody files it with the FCC.", "由位于美国境内的责任方随产品提供。实验室负责检测；本声明无需向 FCC 提交。"),
    sources: [
      { url: FCC_2_1077, says: "a compliance information statement shall be supplied with the product at the time of marketing or importation" },
      { url: FCC_2_1077, says: "The responsible party for Supplier's Declaration of Conformity must be located within the United States." },
      { url: FCC_2_1077, says: "The compliance information statement shall be included in the user's manual or as a separate sheet." },
      { url: FCC_15_19, says: "This device complies with part 15 of the FCC Rules. Operation is subject to the following two conditions:" },
    ],
    fixed: [
      { label: "Title", text: "Supplier's Declaration of Conformity: 47 CFR § 2.1077 Compliance Information" },
      { label: "Compliance statement", text: "This device complies with part 15 of the FCC Rules. Operation is subject to the following two conditions: (1) This device may not cause harmful interference, and (2) this device must accept any interference received, including interference that may cause undesired operation." },
      { label: "Where it goes", text: "In the user's manual or on a separate sheet supplied with the product." },
    ],
    blanks: [
      { key: "authorized", label: B("The lab's report says the product is authorized under Supplier's Declaration of Conformity (yes or no)", "检测报告载明该产品适用供应商符合性声明程序（是或否）"), from: "report" },
      { key: "product", label: B("Product trade name", "产品商品名称"), from: "seller", validator: "latin" },
      { key: "model", label: B("Model number", "型号"), from: "seller", validator: "latin" },
      { key: "party_name", label: B("Responsible party in the United States: name", "美国境内责任方：名称"), from: "seller", validator: "latin" },
      { key: "party_address", label: B("Responsible party in the United States: street address", "美国境内责任方：街道地址"), from: "seller", validator: "latin", street: true, us: true },
      { key: "party_contact", label: B("Responsible party: telephone number or internet contact", "责任方：电话或网络联系方式"), from: "seller" },
    ],
    check: v => (/^\s*(no|否|不)/i.test(v.authorized ?? "") ? [{ stop: true, note: B("This statement is only for a product the lab's report authorizes under Supplier's Declaration of Conformity. Ask the lab which authorization this product takes before anything is printed.", "本声明仅适用于检测报告确认采用供应商符合性声明程序的产品。印制前请先向实验室确认该产品适用的授权程序。") }] : []),
  },
  {
    id: "us_agent", kind: "document", line: "US authorized representative", name: B("U.S. agent designation (FDA food facility registration)", "美国代理人指定书（FDA 食品设施注册）"),
    ask: /\bu\.?s\.? agent\b|\b(us|u\.s\.) authorized representative|\bfda agent\b|美国(授权)?代(理人|表)|美國(授權)?代(理人|表)|美代/i,
    signer: B("The foreign facility signs the designation and the U.S. agent signs its acceptance. The same lines go on the facility's FDA registration.", "由境外设施签署指定，美国代理人签署接受。相同内容填入该设施的 FDA 注册。"),
    sources: [
      { url: FDA_1_227, says: "U.S. agent means a person (as defined in section 201(e) of the Federal Food, Drug, and Cosmetic Act" },
      { url: FDA_1_227, says: "acts as a communications link between FDA and the foreign facility" },
    ],
    fixed: [
      { label: "Title", text: "Designation of U.S. Agent (21 CFR part 1, subpart H)" },
      { label: "Designation", text: "The facility named below designates the U.S. agent named below as its agent for the registration of food facilities. The U.S. agent resides or maintains a place of business in the United States, is physically present at the address below, and acts as a communications link between FDA and the facility." },
      { label: "Acceptance", text: "The U.S. agent named below accepts this designation." },
    ],
    blanks: [
      { key: "facility_name", label: B("Legal name of the foreign facility", "境外设施法定名称"), from: "profile", validator: "latin" },
      { key: "facility_address", label: B("Street address of the facility, with the country", "设施街道地址（含国家）"), from: "seller", validator: "latin" },
      { key: "facility_contact", label: B("The facility's contact person, e-mail and telephone", "设施联系人、电子邮箱和电话"), from: "seller", validator: "latin" },
      { key: "agent_name", label: B("U.S. agent: name", "美国代理人：名称"), from: "seller", validator: "latin" },
      { key: "agent_address", label: B("U.S. agent: street address where the agent is physically present", "美国代理人：其实际所在的街道地址"), from: "seller", validator: "latin", street: true, us: true },
      { key: "agent_contact", label: B("U.S. agent: telephone and e-mail", "美国代理人：电话和电子邮箱"), from: "seller" },
      { key: "signed", label: B("Date signed", "签署日期"), from: "seller", validator: "date" },
    ],
  },
  {
    id: "trademark_application", kind: "facts_sheet", line: "US trademark registration", name: B("US trademark application: facts for the attorney", "美国商标申请：提供给律师的事实清单"),
    ask: /trademark (application|registration|filing)|register (a|my|our|the) trademark|商标(注册|申请)|商標(註冊|申請)/i,
    signer: ATTORNEY,
    sources: [ATTORNEY_SRC, { url: USPTO_SCHEDULE, says: "Base application, per class 350.00" }],
    fixed: [
      { label: "Title", text: "Trademark application: facts for the attorney of record" },
      { label: "Fee the USPTO charges", text: "$350 per class, base application" },
      { label: "Who files", text: "The owner's US-licensed attorney, who identifies the goods and services and the classes." },
    ],
    blanks: [OWNER_NAME, OWNER_ENTITY, OWNER_ADDRESS, OWNER_EMAIL,
      { key: "mark", label: B("The mark, exactly as it will be used (words in plain letters, or the logo file's name)", "商标本身（文字按使用时的写法，或图形文件名）"), from: "seller" },
      { key: "meaning", label: B("What any non-English words in the mark mean, and how they are pronounced", "商标中非英文文字的含义及读音"), from: "seller", optional: true },
      { key: "goods", label: B("The goods or services, in the owner's own words", "商品或服务（用自己的话描述）"), from: "seller", validator: "latin" },
      { key: "use", label: B("Already sold under the mark in the United States? If yes: the date first sold anywhere and the date first sold in the United States", "是否已在美国使用该商标销售？如是：全球首次销售日期及在美国首次销售日期"), from: "seller" },
      { key: "specimen", label: B("File showing the mark on the product or its listing (when already sold)", "显示商标用于商品或商品页面的文件（已销售时）"), from: "seller", optional: true },
      { key: "foreign", label: B("An application or registration for the same mark elsewhere: country, number and date", "同一商标在其他国家的申请或注册：国家、号码和日期"), from: "seller", optional: true },
    ],
  },
  {
    id: "trademark_declaration_of_use", kind: "facts_sheet", line: "US trademark declaration of use", name: B("Section 8 declaration of use: facts for the attorney", "第 8 条使用声明：提供给律师的事实清单"),
    ask: /declaration of use|section 8|商标宣誓|商標宣誓|使用声明|使用聲明/i,
    signer: ATTORNEY,
    sources: [ATTORNEY_SRC,
      { url: USPTO_ALIVE, says: "Between the fifth and sixth years after the registration date" },
      { url: USPTO_ALIVE, says: "There is a six-month grace period after each of the above deadlines." },
      { url: USPTO_ALIVE, says: "You'll also submit one specimen for each class of goods or services." },
      { url: USPTO_FEES }],
    fixed: [
      { label: "Title", text: "Declaration of use under Section 8: facts for the attorney of record" },
      { label: "When", text: "Between the fifth and sixth years after the registration date; a six-month grace period follows, at an additional fee." },
      { label: "Fee the USPTO charges", text: "$325 per class; $100 more per class in the grace period" },
      { label: "With it", text: "A signed declaration and one specimen for each class of goods or services." },
    ],
    blanks: [
      { key: "registration", label: B("US registration number", "美国注册号"), from: "seller" },
      { key: "registered", label: B("Registration date", "注册日期"), from: "seller", validator: "date" },
      OWNER_NAME, OWNER_ADDRESS,
      { key: "classes", label: B("Classes and goods or services still sold under the mark in the United States", "仍在美国使用该商标销售的类别及商品或服务"), from: "seller", validator: "latin" },
      { key: "dropped", label: B("Goods or services no longer sold (they are deleted)", "已不再销售的商品或服务（将予删除）"), from: "seller", optional: true },
      { key: "specimens", label: B("One file per class showing the mark in use today", "每个类别一份显示商标当前使用情况的文件"), from: "seller" },
    ],
    check: (v, today) => {
      const reg = parseDate(v.registered ?? ""); if (!reg) return [];
      const opens = plusYears(reg, 5), due = plusYears(reg, 6), grace = plusYears(reg, 6, 6);
      if (today < opens) return [{ stop: true, note: B(`Too early: the window opens on ${opens} and closes on ${due}.`, `为时过早：受理期自 ${opens} 起，至 ${due} 止。`) }];
      if (today > grace) return [{ stop: true, note: B(`Too late: the grace period ended on ${grace}. Ask the attorney what can still be done.`, `已逾期：宽限期于 ${grace} 结束。请咨询律师还有哪些补救办法。`) }];
      if (today > due) return [{ stop: false, note: B(`In the grace period, which ends on ${grace}: the USPTO charges $100 more per class.`, `处于宽限期（至 ${grace} 止）：USPTO 每类加收 100 美元。`) }];
      return [];
    },
  },
  {
    id: "trademark_assignment", kind: "facts_sheet", line: "US trademark assignment", name: B("US trademark assignment: facts for the attorney", "美国商标转让：提供给律师的事实清单"),
    ask: /trademark (assignment|transfer)|assign (a|my|our|the) trademark|商标转让|商標轉讓/i,
    signer: ATTORNEY, sources: [ATTORNEY_SRC],
    fixed: [
      { label: "Title", text: "Trademark assignment: facts for the attorney of record" },
      { label: "Who writes it", text: "The attorney writes the assignment and records it with the USPTO." },
    ],
    blanks: [
      { key: "marks", label: B("Each mark and its US registration or serial number", "每件商标及其美国注册号或申请号"), from: "seller" },
      { key: "from_name", label: B("Assignor (current owner): legal name, entity type and where organized", "转让人（现权利人）：法定名称、主体类型及设立地"), from: "seller", validator: "latin" },
      { key: "from_address", label: B("Assignor: street address", "转让人：街道地址"), from: "seller", validator: "latin" },
      { key: "to_name", label: B("Assignee (new owner): legal name, entity type and where organized", "受让人（新权利人）：法定名称、主体类型及设立地"), from: "seller", validator: "latin" },
      { key: "to_address", label: B("Assignee: street address", "受让人：街道地址"), from: "seller", validator: "latin" },
      { key: "effective", label: B("Date the transfer takes effect", "转让生效日期"), from: "seller", validator: "date" },
      { key: "signers", label: B("Who signs for each side: name and title", "双方签署人：姓名和职务"), from: "seller", validator: "latin" },
    ],
  },
  {
    id: "company_registration", kind: "playbook", line: "US company registration", name: B("US company registration", "美国公司注册"), playbook: "entity_registration",
    ask: /company (registration|formation)|register (a|my|our|the) (us |u\.s\. )?company|form (an? )?(llc|corporation)|美国公司注册|美國公司註冊|注册美国公司/i,
    signer: B("Filed with the state by its filing playbook (entity_registration), which fills the state's own form.", "由其申报流程（entity_registration）填写该州自己的表格并向州政府提交。"),
    sources: [], fixed: [], blanks: [],
  },
  {
    id: "design_patent", kind: "facts_sheet", line: "US design patent application", name: B("US design patent: facts for the registered practitioner", "美国外观设计专利：提供给注册专利从业者的事实清单"),
    ask: /design patent|外观(设计)?专利|外觀(設計)?專利/i,
    signer: B("A registered patent practitioner prepares and files the application. Placetta writes no part of it: this sheet only gathers the facts and files the practitioner asks for.", "由注册专利从业者准备并提交申请。快哉不撰写申请的任何部分：本表只汇集从业者所需的事实和文件。"),
    sources: [],
    fixed: [
      { label: "Title", text: "Design patent application: facts for the registered practitioner" },
      { label: "Who prepares and files", text: "The registered patent practitioner." },
    ],
    blanks: [
      { key: "applicant", label: B("Applicant: legal name and street address", "申请人：法定名称和街道地址"), from: "seller", validator: "latin" },
      { key: "inventors", label: B("Each designer: full legal name, city and country of residence", "每位设计人：法定全名、居住城市和国家"), from: "seller", validator: "latin" },
      { key: "article", label: B("The article the design is for (one plain phrase, such as a desk lamp)", "该设计所用于的产品（一个简明词组，如台灯）"), from: "seller", validator: "latin" },
      { key: "drawings", label: B("Files showing the article from every side", "显示产品各个视角的文件"), from: "seller" },
      { key: "disclosed", label: B("The first date the design was shown, published or sold anywhere, or none", "该设计在任何地方首次展示、公开或销售的日期（如无请写无）"), from: "seller" },
      { key: "foreign", label: B("An earlier application for the same design elsewhere: country, number and filing date", "同一设计在其他国家的在先申请：国家、申请号和申请日"), from: "seller", optional: true },
    ],
  },
  {
    id: "copyright_registration", kind: "document", line: "US copyright registration", name: B("US copyright registration: answers for the Copyright Office's application", "美国版权登记：版权局申请表的答案"),
    ask: /copyright (registration|application)|register (a|my|our|the) copyright|版权登记|版權登記|著作权登记/i,
    signer: B("The claimant certifies the application; the answers below are the ones its lines ask for.", "由权利主张人对申请作出确认；以下即申请表各栏所需的答案。"),
    sources: [{ url: USCO_FEES, says: "Standard Application $65" }, { url: USCO_FEES, says: "Single author, same claimant, one work, not for hire $45" }],
    fixed: [
      { label: "Title", text: "Copyright registration: answers for the electronic application" },
      { label: "Fee the Copyright Office charges", text: "$65, Standard Application; $45 when a single author is the same claimant, for one work not made for hire. The Office's fees change on January 5, 2027." },
    ],
    blanks: [
      { key: "type", label: B("Type of work (text, visual art, photograph, recording, software)", "作品类型（文字、视觉艺术、摄影、录音、软件）"), from: "seller" },
      { key: "title", label: B("Title of the work", "作品名称"), from: "seller" },
      { key: "completed", label: B("Year the work was completed", "作品完成年份"), from: "seller" },
      { key: "published", label: B("Published? If yes, the date and country it was first published", "是否已发表？如是：首次发表的日期和国家"), from: "seller" },
      { key: "author", label: B("Author: name, and country of citizenship or domicile", "作者：姓名及国籍或住所地国家"), from: "seller", validator: "latin" },
      { key: "hire", label: B("Made by an employee as part of the job, or by one person for themselves (hire or self)", "由雇员因职务创作，还是个人为自己创作（请写 hire 或 self）"), from: "seller" },
      { key: "claimant_name", label: B("Claimant: legal name", "权利主张人：法定名称"), from: "profile", validator: "latin" },
      { key: "claimant_address", label: B("Claimant: mailing address", "权利主张人：邮寄地址"), from: "profile", validator: "latin" },
      { key: "transfer", label: B("When the claimant is not the author: how it got the rights (for example, by written agreement)", "权利主张人并非作者时：取得权利的方式（如书面协议）"), from: "seller", optional: true },
      { key: "contact", label: B("E-mail for questions about rights", "权利事宜联系邮箱"), from: "profile" },
      { key: "copy", label: B("File of the work to deposit", "需交存的作品文件"), from: "seller" },
    ],
    check: v => {
      const single = /\bself\b|个人|自己/i.test(v.hire ?? "") && !(v.transfer ?? "").trim();
      return [{ stop: false, note: B(`The fee is ${single ? "$45, when this is one work by one author who is also the claimant" : "$65, the Standard Application"}.`, `费用为 ${single ? "45 美元（单一作者即权利主张人的一件作品）" : "65 美元（标准申请）"}。`) }];
    },
  },
];

export const templateById = (id: string): Template | undefined => SELLER_TEMPLATES.find(t => t.id === id);
/** The one template a line of text names, or none when it names no template or more than one. */
export function templateNamed(text: string): Template | undefined {
  const hit = SELLER_TEMPLATES.filter(t => t.ask.test(text));
  return hit.length === 1 ? hit[0] : undefined;
}

type Fact = { label: { en: string }; value: { en: string } };
export type Answer = { label: string; value: string };
export type Filled = {
  template: TemplateId; kind: Template["kind"];
  /** every blank, numbered as the seller sees them, with its value and where it came from */
  lines: { n: number; key: string; label: Bi; value: string; from: "profile" | "answer" | "blank"; source: Blank["from"]; optional: boolean }[];
  missing: { n: number; label: Bi; source: Blank["from"] }[];
  /** what would get it sent back; the document is written only when there are none of level "stop" */
  problems: { n?: number; note: Bi; stop: boolean }[];
  /** the finished paper, in English as the agencies require; null until every required blank is in and nothing stops it */
  document: string | null;
};

const same = (a: string, b: string) => a.trim().toLowerCase().replace(/\s+/g, " ") === b.trim().toLowerCase().replace(/\s+/g, " ");
/** Fill a template: the profile's facts first, then the seller's answers (by number, by key or by the blank's own
 *  label), each checked in code. Pure, and no model. */
export function fillTemplate(t: Template, facts: Fact[], answers: Answer[] = [], today = new Date().toISOString().slice(0, 10)): Filled {
  const known = prefillFromProfile(t.blanks.filter(b => b.from === "profile").map(b => b.label.en), facts, "");
  const lines: Filled["lines"] = t.blanks.map((b, i) => {
    const n = i + 1;
    const a = answers.find(x => x.value.trim() && (x.label.trim() === String(n) || same(x.label, b.key) || same(x.label, b.label.en) || same(x.label, b.label.zh)));
    const k = known.find(x => x.label === b.label.en);
    return { n, key: b.key, label: b.label, value: (a?.value ?? k?.value ?? "").trim(), from: a ? "answer" as const : k ? "profile" as const : "blank" as const, source: b.from, optional: !!b.optional };
  });
  const problems: Filled["problems"] = [];
  for (const l of lines) {
    const b = t.blanks[l.n - 1];
    if (!l.value) continue;
    const p = b.validator ? validate(b.validator, l.value) : null;
    if (p) problems.push({ n: l.n, note: p.note, stop: true });
    if (b.street && PO_BOX.test(l.value)) problems.push({ n: l.n, note: B("A P.O. box can't be used here: write the street address.", "此处不能填写邮政信箱：请填写街道地址。"), stop: true });
    if (b.us && !US_ADDRESS.test(l.value)) problems.push({ n: l.n, note: notUS(b.label), stop: true });
  }
  const v = Object.fromEntries(lines.map(l => [l.key, l.value]));
  const missing = lines.filter(l => !l.value && !l.optional).map(l => ({ n: l.n, label: l.label, source: l.source }));
  if (!missing.length) for (const c of t.check?.(v, today) ?? []) problems.push(c);
  const ready = t.kind !== "playbook" && !missing.length && !problems.some(p => p.stop);
  return { template: t.id, kind: t.kind, lines, missing, problems, document: ready ? write(t, lines, today) : null };
}

/** The finished paper: the fixed words, then each blank's label and value, in order. */
function write(t: Template, lines: Filled["lines"], today: string): string {
  const val = (k: string) => lines.find(l => l.key === k)?.value ?? "";
  const fx = (label: string) => t.fixed.find(f => f.label === label)?.text ?? "";
  if (t.id === "toy_cpc") return [fx("Title"), "",
    `1. ${fx("1")}`, val("product"), "", `2. ${fx("2")}`, val("rules"), "",
    `3. ${fx("3")}`, val("certifier_name"), val("certifier_address"), val("certifier_phone"), "",
    `4. ${fx("4")}`, val("records_name"), val("records_email"), val("records_address"), "",
    `5. ${fx("5")}`, val("made"), "", `6. ${fx("6")}`, val("tested"), "", `7. ${fx("7")}`, val("lab")].join("\n");
  if (t.id === "electronics_sdoc") return [fx("Title"), "", `Product: ${val("product")}`, `Model: ${val("model")}`, "", fx("Compliance statement"), "",
    "Responsible party", val("party_name"), val("party_address"), val("party_contact")].join("\n");
  if (t.id === "us_agent") return [fx("Title"), "", fx("Designation"), "",
    "Facility", val("facility_name"), val("facility_address"), val("facility_contact"), "",
    "U.S. agent", val("agent_name"), val("agent_address"), val("agent_contact"), "",
    fx("Acceptance"), "", `Date: ${parseDate(val("signed")) ?? val("signed")}`, "", "For the facility: ______________________    For the U.S. agent: ______________________"].join("\n");
  return [fx("Title"), `Prepared ${today}`, "", ...t.fixed.filter(f => f.label !== "Title").map(f => `${f.label}: ${f.text}`), "",
    ...lines.filter(l => l.value).map(l => `${l.label.en}: ${l.value}`)].join("\n");
}

/* ---------------- the lane: a request for a template, and a filled copy sent back, with no model call ---------------- */

/** A request to make one ("I need a CPC", "做一份 CPC", "trademark application template"), in one short line. */
const MAKE = /\b(need|want|make|prepare|draft|write|create|issue|template|blank)\b|需要|想要|做一|办一|辦一|出具|开具|開具|准备|準備|模板|模版|範本|范本|^\s*\S+\s*$/i;
const ASKING = /[?？]\s*$|^(what|when|where|which|why|how|do|does|did|is|are|can|could|will|would|should)\b|吗|嗎|什么|甚麼|多少|怎么|怎麼|为什么|為什麼/i;
/** The papers a seller issues itself: nothing is filed with an agency. */
const ISSUED = new Set<TemplateId>(["toy_cpc", "electronics_sdoc", "us_agent"]);
const NUMBERED = /^\s*(\d{1,2})\s*[.):：、]\s*(.*)$/;
export type TemplateReply = { text: Bi; texts: Bi[]; sources: { title: string; url: string; quote?: string }[] };

/** The reply to a request for a template or to a filled copy, or null when the model should take it. Stateless: a
 *  filled copy carries the template's name on its first line and its answers by number, so nothing is remembered
 *  between the two messages. Fail closed: a line that isn't an answer by number sends the whole message to the model. */
export function templateLane(text: string, facts: Fact[] = [], today = new Date().toISOString().slice(0, 10)): TemplateReply | null {
  const rows = (text ?? "").split(/\r?\n/).map(r => r.trim()).filter(Boolean);
  if (!rows.length || rows.length > 30 || text.length > 4000) return null;
  const t = templateNamed(rows[0]);
  if (!t || t.kind === "playbook") return null;
  let answers: Answer[] = [];
  if (rows.length === 1) {
    // a paper the seller issues itself (a certificate, a declaration, a designation) is asked for by name. A filing
    // (a trademark, a patent, a copyright) is something the start lane or the model may be opening an application
    // for: only the word "template" (or its like) asks for its sheet.
    const wantsSheet = /\b(template|fill-?in|blanks?|sheet)\b|模板|模版|範本|范本|填空/i.test(rows[0]);
    if (rows[0].length > 160 || ASKING.test(rows[0]) || !MAKE.test(rows[0]) || (!ISSUED.has(t.id) && !wantsSheet)) return null;
  } else {
    const parsed = rows.slice(1).map(r => NUMBERED.exec(r));
    if (parsed.some(m => !m || +m[1] < 1 || +m[1] > t.blanks.length)) return null;
    const bare = (n: number, v: string) => { const b = t.blanks[n - 1]; for (const l of [b.label.en, b.label.zh]) if (v.startsWith(l)) return v.slice(l.length).replace(/^\s*(\([^()]*\)|（[^（）]*）)?\s*[:：]?\s*/, ""); return v; };
    answers = parsed.map(m => ({ label: m![1], value: bare(+m![1], m![2].trim()) }));
    if (new Set(answers.map(a => a.label)).size !== answers.length) return null;
  }
  const f = fillTemplate(t, facts, answers, today);
  const sources = t.sources.map(s => ({ title: new URL(s.url).hostname.replace(/^www\./, ""), url: s.url, quote: s.says }));
  const say = (en: string, zh: string) => B(en, zh);
  const out: Bi[] = [];
  if (f.document) {
    out.push(say(`${t.name.en}, ready. ${t.signer.en}`, `${t.name.zh}已备好。${t.signer.zh}`));
    out.push(say(f.document, f.document));
    for (const p of f.problems) out.push(p.note);
  } else {
    const stops = f.problems.filter(p => p.stop);
    out.push(say(`${t.name.en}. ${t.signer.en}`, `${t.name.zh}。${t.signer.zh}`));
    const known = f.lines.filter(l => l.from === "profile");
    if (known.length) out.push(say(`Filled in from your business profile:\n${known.map(l => `${l.n}. ${l.label.en}: ${l.value}`).join("\n")}`, `已根据企业资料填好：\n${known.map(l => `${l.n}. ${l.label.zh}：${l.value}`).join("\n")}`));
    if (stops.length) out.push(say(`To fix:\n${stops.map(p => `${p.n ? `${p.n}. ` : ""}${p.note.en}`).join("\n")}`, `需更正：\n${stops.map(p => `${p.n ? `${p.n}. ` : ""}${p.note.zh}`).join("\n")}`));
    // the copy to send back: every line the profile didn't answer, with what was already given (nothing is kept
    // between the two messages, so the copy carries it)
    const copy = f.lines.filter(l => l.from !== "profile");
    out.push(say(
      `Send this back with every line filled in, the name on the first line and one answer per line:\n${t.name.en}\n${copy.map(l => `${l.n}. ${l.label.en}${l.optional ? " (if any)" : ""}: ${l.value}`.trimEnd()).join("\n")}`,
      `请把每一行填好后原样发回，第一行写名称，每行一个答案：\n${t.name.zh}\n${copy.map(l => `${l.n}. ${l.label.zh}${l.optional ? "（如有）" : ""}：${l.value}`.trimEnd()).join("\n")}`));
  }
  return { text: B(out.map(o => o.en).join("\n\n"), out.map(o => o.zh).join("\n\n")), texts: out, sources };
}

/* ---------------- what it costs (docs/UNIT-ECONOMICS.md, "Templates") ---------------- */

/** The model's share of one document, in dollars, three ways. Prices: Anthropic's page, read 2026-12-11 (Sonnet 5.5
 *  $2 a million tokens in, $10 out, cache write $2.50, cache read $0.10; Haiku 5.5 $0.10, $0.50, $0.125, $0.01). The
 *  run's tokens: production, 30 days to 2026-12-09 (52K written to the cache cold, 133K read from it, 1,771 out). */
export function templateCost() {
  const run = (p: { write: number; read: number; out: number }) => (52_000 * p.write + 133_000 * p.read + 1_771 * p.out) / 1e6;
  const sonnet = run({ write: 2.5, read: 0.1, out: 10 }), haiku = run({ write: 0.125, read: 0.01, out: 0.5 });
  return {
    before: 2 * sonnet,          // two Sonnet runs: one to prepare and ask, one to fill and finish
    toolOnSonnet: sonnet,        // one run: the tool fills, checks and writes; the model only relays
    toolOnHaiku: haiku,          // the same run on Haiku 5.5
    lane: 0,                     // the lane: no model call
  };
}
