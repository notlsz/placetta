/* What a box on an agency's form means, for a form Placetta has never mapped (Dec 17, the founder: "make Odelia infer
   from other filings she has done, and through logic and searching, how to fill out each form she has never seen").

   Placetta has read 100-odd agency PDFs box by box and checked each map by filling a test copy (./maps). Those maps are
   the teacher: every box in them says what it holds (the business's legal name, its EIN, the city of its mailing
   address) next to what the form calls it (the box's own name, its tooltip, the words printed beside it). Odelia learns
   from them which words mean which answer, and on a new form she reads each box the same way and says what it most
   likely means, how sure she is and why. She writes a box on her own only when she is sure and the business's answer is
   on file; everything else she asks, the way the form prints it. Pure data and pure functions: the app, Odelia's server
   and the tests share them, and scripts/forms-learn.mts builds the model (./learned.json) from the maps. */

export type Bi = { en: string; zh: string };

/** An answer the business gives once and every form asks again in its own words. */
export type Concept =
  | "legal_name" | "dba" | "ein" | "entity_type" | "formation_state" | "formation_date"
  | "address" | "mailing" | "phone" | "email" | "fax" | "website"
  | "contact" | "contact_phone" | "contact_email" | "contact_title"
  | "signer" | "signer_title" | "owner" | "owner_title" | "owner_address" | "owner_phone" | "owner_email"
  | "agent" | "agent_address" | "naics" | "description" | "employees" | "square_feet" | "seats" | "hours"
  | "opening_date" | "county" | "first_payroll";

export const CONCEPTS: Record<Concept, Bi & { kind: "name" | "address" | "phone" | "email" | "date" | "number" | "code" | "text" | "state" | "url" }> = {
  legal_name: { en: "Legal name of the business", zh: "企业法定名称", kind: "name" },
  dba: { en: "Name the business trades under (DBA)", zh: "经营名称（DBA）", kind: "name" },
  ein: { en: "Federal employer identification number (EIN)", zh: "联邦雇主识别号（EIN）", kind: "code" },
  entity_type: { en: "Type of entity", zh: "实体类型", kind: "text" },
  formation_state: { en: "State or country where the business was formed", zh: "企业注册所在州或国家", kind: "state" },
  formation_date: { en: "Date the business was formed", zh: "企业成立日期", kind: "date" },
  address: { en: "Business address", zh: "营业地址", kind: "address" },
  mailing: { en: "Mailing address", zh: "邮寄地址", kind: "address" },
  phone: { en: "Business phone", zh: "企业电话", kind: "phone" },
  email: { en: "Business email", zh: "企业邮箱", kind: "email" },
  fax: { en: "Fax number", zh: "传真号码", kind: "phone" },
  website: { en: "Website", zh: "网站", kind: "url" },
  contact: { en: "Contact person", zh: "联系人", kind: "name" },
  contact_phone: { en: "Contact person's phone", zh: "联系人电话", kind: "phone" },
  contact_email: { en: "Contact person's email", zh: "联系人邮箱", kind: "email" },
  contact_title: { en: "Contact person's title", zh: "联系人职务", kind: "text" },
  signer: { en: "Name of the person signing", zh: "签署人姓名", kind: "name" },
  signer_title: { en: "Title of the person signing", zh: "签署人职务", kind: "text" },
  owner: { en: "Owner's name", zh: "所有人姓名", kind: "name" },
  owner_title: { en: "Owner's title", zh: "所有人职务", kind: "text" },
  owner_address: { en: "Owner's address", zh: "所有人地址", kind: "address" },
  owner_phone: { en: "Owner's phone", zh: "所有人电话", kind: "phone" },
  owner_email: { en: "Owner's email", zh: "所有人邮箱", kind: "email" },
  agent: { en: "Registered agent's name", zh: "注册代理人姓名", kind: "name" },
  agent_address: { en: "Registered agent's address", zh: "注册代理人地址", kind: "address" },
  naics: { en: "NAICS code", zh: "NAICS 行业代码", kind: "code" },
  description: { en: "What the business does", zh: "经营范围", kind: "text" },
  employees: { en: "Number of employees", zh: "员工人数", kind: "number" },
  square_feet: { en: "Square footage", zh: "面积（平方英尺）", kind: "number" },
  seats: { en: "Number of seats", zh: "座位数", kind: "number" },
  hours: { en: "Hours of operation", zh: "营业时间", kind: "text" },
  opening_date: { en: "Opening or start date", zh: "开业日期", kind: "date" },
  county: { en: "County", zh: "所在县", kind: "text" },
  first_payroll: { en: "Date of the first payroll", zh: "首次发薪日期", kind: "date" },
};

/** Which answer a line of a mapped form is, from its id and its English label; null for a line only that form asks
    (it is asked as printed, never answered from another filing). Rules run in order; the first that matches wins. */
const RULES: [Concept, RegExp, RegExp?][] = [
  // [concept, id pattern, label pattern (any line whose label matches, whatever its id)]
  ["first_payroll", /^first_payroll|payroll_(start|date)/, /^date of (your )?first .*payroll/i],
  ["formation_date", /^(incorporated|formed|formation_date|date_(incorporated|formed|organized)|inc_date)$/, /^date (of [a-z ]*)?(incorporat|organiz|formation)/i],
  ["formation_state", /^(inc_state|state_of_(incorporation|formation|organization)|formation_state|jurisdiction|home_state|formed_state)$/, /^(state|jurisdiction) of (incorporation|formation|organization)/i],
  ["opening_date", /^(opening_date|start_date|business_start|date_started|location_opened|open_date|begin_date|date_began)$/, /^(expected |estimated |business )?(opening|start(ing)?) date|^date (business )?(started|opened|began)/i],
  ["ein", /^(f?ein|fein_number|federal_id|fid|ein_number|federal_ein|tax_id)$/, /\b(f?ein|employer identification number)\b/i],
  ["naics", /^naics/, /\bnaics\b/i],
  ["entity_type", /^(entity|entity_type|org_type|ownership|ownership_type|organization_type|business_structure|entity_kind)$/, /^(type of (business )?(entity|organization|ownership)|(entity|ownership|organization) type)/i],
  ["agent_address", /^(agent|ra|registered_agent|statutory_agent)_(address|street|location)$/],
  ["agent", /^(agent|registered_agent|statutory_agent|ra_name|agent_name|agent_for_service|commercial_agent)$/],
  ["owner_address", /^(owner|owner1|proprietor)_(address|home_address|street)$/],
  ["owner_phone", /^(owner|owner1|proprietor)_(phone|cell|telephone|home_phone)$/],
  ["owner_email", /^(owner|owner1|proprietor)_email$/],
  ["owner_title", /^(owner|owner1)_title$/],
  ["owner", /^(owner|owner_name|owner1|proprietor|owner1_name|owner_individuals)$/],
  ["contact_phone", /^contact_(phone|telephone|tel|cell)$/],
  ["contact_email", /^contact_email$/],
  ["contact_title", /^contact_title$/],
  ["contact", /^(contact|contact_name|contact_person|payroll_contact)$/],
  ["signer_title", /^(signer_title|signature_title|title_of_signer|applicant_title)$/],
  ["signer", /^(signer|printed_name|print_name|signer_name|signatory|applicant|applicant_name|sole_owner|owner_manager_printed_name|delegate)$/, /^(applicant[:,]? )?print(ed)? name|name.*\(print|printed name of/i],
  ["mailing", /^(mailing|mailing_address|mail_address|business_mailing|initial_mailing_address|licensee_mailing|office_mailing)$/],
  ["address", /^(principal|physical|office|primary_address|corp_address|taxpayer_address|withholding_location|luq_physical_address|address|location|business_address|premises|facility_address|physical_address|principal_office|main_address|location_address|street_address|establishment_address|site_address)$/],
  ["fax", /^(fax|fax_number|business_fax|facility_fax)$/],
  ["website", /^(website|web_site|url|web_address)$/],
  ["email", /^(email|business_email|e_mail|email_address|facility_email|establishment_email|office_email)$/],
  ["phone", /^(phone|business_phone|location_phone|facility_phone|telephone|phone_number|establishment_phone|main_phone|premises_phone|entity_phone|office_phone|establishment_cell)$/],
  ["employees", /^(employees|employee_count|number_of_employees|num_employees|total_employees)$/],
  ["square_feet", /^(square_feet|sq_ft|total_sq_ft|square_footage|total_square_feet)$/],
  ["seats", /^(seats|seating|seat_count|number_of_seats)$/],
  ["hours", /^(hours|hours_of_operation|business_hours|operating_hours|open_time)$/],
  ["county", /^(county|location_county|business_county)$/],
  ["description", /^(luq_operations_description|description|activity|business_activity|nature_of_business|products|business_description|principal_activity)$/],
  ["legal_name", /^(licensee|taxpayer_name|owner_entity|employer_name|legal_name|entity_name|legal_business_name|corporation_name|company_name|llc_name|business_legal_name)$/, /^(legal (business )?name|(name of )?(the )?(entity|corporation|llc|limited liability company)( name)?$)/i],
  ["dba", /^(fictitious_name|assumed_name|advertising_business_name|business_name_on_certificate|dba|trade_name|business_name|establishment|establishment_name|facility_name|store_name|doing_business_as)$/, /^(doing business as|d\/?b\/?a\b|trade name)/i],
];

/** The answer a mapped line holds, or null. `name` alone is the entity's name on a formation filing and the place's name
    on a health permit: the label decides, and a label that says neither stays null rather than guess. */
export function conceptOf(id: string, label = ""): Concept | null {
  const k = id.toLowerCase();
  for (const [c, idRe, labelRe] of RULES) if (idRe.test(k) || (labelRe && labelRe.test(label))) return c;
  if (k === "name") return /\b(entity|llc|corporation|company|legal|organization)\b/i.test(label) ? "legal_name" : /\b(establishment|business|facility|store|trade|dba)\b/i.test(label) ? "dba" : null;
  return null;
}

/* ------------------------------------------------------------------ reading a box */

/** One box of a form, as a reader of the PDF finds it. printed: the words printed just left of and above it, when a
    reader can see the page (Odelia's server lists boxes by name and tooltip; the words a box's own name hides are read
    off the page by the model, and land here). */
export type BoxSeen = { name: string; tip?: string; printed?: string; kind: "box" | "check" | "choice" | "radio"; max?: number; options?: string[]; page?: number;
  /** where it sits: [left, bottom, right, top] in PDF points */
  at?: [number, number, number, number]; value?: string;
  /** the heading of the section the box sits in, as printed on the page ("OWNER INFORMATION"): ./pageWords.ts */
  heading?: string };

const SAME: Record<string, string> = {
  tel: "phone", telephone: "phone", phn: "phone", ph: "phone", cell: "phone", mobile: "phone", tele: "phone",
  zipcode: "zip", postal: "zip", postcode: "zip", zip5: "zip",
  addr: "address", adr: "address", add: "address", streetaddress: "street", st: "street", str: "street",
  emailaddress: "email", mail: "mail", e: "e", fed: "federal", fein: "ein", fid: "ein", feid: "ein", tin: "ein",
  corp: "corporation", inc: "incorporation", incorporated: "incorporation", co: "company", biz: "business", bus: "business",
  bldg: "building", ste: "suite", apt: "suite", unit: "suite", rm: "suite", sig: "signature", sign: "signature", signed: "signature",
  nbr: "number", num: "number", no: "number", qty: "number", sqft: "square", sq: "square", ft: "feet", footage: "feet",
  dob: "birth", yyyy: "date", mmddyyyy: "date", dt: "date", estab: "establishment", org: "organization", mgr: "manager",
  mgmt: "management", prop: "property", prin: "principal", phys: "physical", loc: "location", res: "residence", ofc: "office",
  doing: "dba", dba: "dba", trade: "dba", tradename: "dba", firstname: "first", lastname: "last", fname: "first", lname: "last",
};
const STOP = new Set(["the", "of", "a", "an", "and", "or", "to", "for", "in", "on", "if", "is", "be", "as", "at", "by", "this", "that", "your", "you", "any",
  "page", "form", "field", "text", "box", "topmostsubform", "formroot", "subform", "fill", "line", "part", "section", "please", "print", "type", "enter",
  "check", "if", "applicable", "are", "will", "with", "from", "all", "each", "which", "than", "other", "have", "has", "do", "does", "not"]);

/** Words of a name, a tooltip or a printed label: camelCase and codes split, numbers dropped, one spelling per word. */
export function words(s: string | undefined): string[] {
  if (!s) return [];
  const out: string[] = [];
  for (const raw of s.replace(/\[\d+\]/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/)) {
    if (raw.length < 2 && raw !== "e") continue;
    const w = SAME[raw] ?? raw.replace(/(ies)$/, "y").replace(/([^s])s$/, "$1");
    if (!STOP.has(w)) out.push(w);
  }
  return out;
}

/** The evidence a box gives, as weighted features: the last part of its own name, the parts before it (the form's
    section, "StatutoryAgent.MailingAddress"), its tooltip, the printed words, its kind and its room. */
export function features(b: BoxSeen): string[] {
  const parts = b.name.split(".").map(p => p.replace(/\[\d+\]$/, ""));
  const leaf = parts.pop() ?? "";
  const f: string[] = [];
  for (const w of words(leaf)) f.push("n:" + w);
  for (const w of new Set(parts.slice(-3).flatMap(words))) f.push("s:" + w);
  for (const w of new Set(words(b.tip))) f.push("t:" + w);
  for (const w of new Set(words(b.printed))) f.push("p:" + w);
  // the strongest word wherever it shows: a name, a tooltip or a printed label saying "zip" all say zip
  for (const w of new Set([...words(leaf), ...words(b.tip), ...words(b.printed)])) f.push("w:" + w);
  f.push("k:" + b.kind);
  if (b.max) f.push(b.max <= 2 ? "m:2" : b.max <= 5 ? "m:5" : b.max <= 10 ? "m:10" : "m:long");
  return f;
}

/* ------------------------------------------------------------------ the model */

/** A class: an answer and which part of it the box takes ("address|city"), or "none": a line only this form asks, a box
    for the office, a signature. */
export type Model = { classes: Record<string, { n: number; f: Record<string, number>; total: number }>; vocab: number; forms: number; boxes: number; built: string };
export type Example = { form: string; box: BoxSeen; cls: string };

export const NONE = "none";
const PICKS = new Set(["street", "city", "state", "zip", "zip5", "zip4", "statezip", "citystatezip", "country", "first", "last", "middle", "mi", "phone1", "phone2", "phone3", "ein1", "ein2", "mm", "dd", "yyyy", "yy", "date"]);
/** The part of an answer a map's pick takes, in the classes the model learns (a chain like "line2|city" is form-specific). */
export const pickOf = (pick?: string): string | null => !pick ? "" : PICKS.has(pick) ? pick : null;

export function train(ex: Example[], built = ""): Model {
  const classes: Model["classes"] = {};
  const vocab = new Set<string>();
  for (const e of ex) {
    const c = (classes[e.cls] ??= { n: 0, f: {}, total: 0 });
    c.n++;
    for (const x of features(e.box)) { c.f[x] = (c.f[x] ?? 0) + 1; c.total++; vocab.add(x); }
  }
  // a feature seen once in all the forms is noise (a code only one form uses): dropped, so the model stays small
  for (const c of Object.values(classes)) for (const [k, v] of Object.entries(c.f)) if (v < (c.n > 200 ? 4 : 2) && c.n > 3) { delete c.f[k]; c.total -= v; }
  return { classes, vocab: vocab.size, forms: new Set(ex.map(e => e.form)).size, boxes: ex.length, built };
}

/** What a box most likely means: the class, how sure (0 to 1, the share of the evidence it wins), the runner-up and the
    words that decided it. */
export type Guess = { cls: string; concept: Concept | null; pick: string; sure: number; next?: string; because: string[] };

export function guess(m: Model, b: BoxSeen, soft = 2.5): Guess {
  const fs = features(b);
  const N = Object.values(m.classes).reduce((s, c) => s + c.n, 0);
  const scores: [string, number, string[]][] = [];
  for (const [cls, c] of Object.entries(m.classes)) {
    let s = Math.log(c.n / N);
    const hits: [string, number][] = [];
    for (const x of fs) {
      const v = c.f[x] ?? 0;
      const lp = Math.log((v + 0.1) / (c.total + 0.1 * m.vocab));
      s += lp;
      if (v) hits.push([x, v / c.n]);
    }
    scores.push([cls, s, hits.sort((a, b) => b[1] - a[1]).map(h => h[0])]);
  }
  scores.sort((a, b) => b[1] - a[1]);
  // how sure: the winner's share of the posterior, softened (naive Bayes counts every word of a box as fresh evidence,
  // so its raw odds run far too sure; the temperature is set by scripts/forms-learn.mts so that "sure" holds on forms
  // the model never saw)
  const T = fs.length / soft;
  const top = scores[0][1];
  const z = scores.reduce((s, x) => s + Math.exp((x[1] - top) / T), 0);
  const [cls, , hits] = scores[0];
  const [concept, pick] = cls === NONE ? [null, ""] : cls.split("|") as [Concept, string];
  return { cls, concept, pick: pick ?? "", sure: 1 / z, next: scores[1]?.[0], because: hits.slice(0, 4).map(h => h.slice(2)) };
}

/* ------------------------------------------------------------------ reading a box the way a person does */

/** Whose answer a box asks for. "other": someone the business's profile doesn't hold (an officer, the landlord, the
    architect, a preparer), or the office's own boxes: never answered from another filing. */
type Role = "business" | "mailing" | "agent" | "owner" | "contact" | "signer" | "legal" | "dba" | "other";
/** What part of an answer it asks for. */
type Attr = "name" | "title" | "first" | "last" | "mi" | "phone1" | "phone2" | "phone3" | "street" | "streetno" | "city" | "state" | "zip" | "statezip" | "citystatezip" | "address" | "country"
  | "phone" | "email" | "fax" | "website" | "ein" | "naics" | "county" | "hours" | "employees" | "seats" | "square_feet"
  | "opening_date" | "formation_date" | "first_payroll" | "formation_state" | "entity_type" | "description" | "legal_name" | "dba" | "bizname" | "entity_check";

const lower = (s?: string) => (s ?? "").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\-.]+/g, " ").replace(/[[\]]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
const leafOf = (name: string) => lower(name.split(".").pop()?.replace(/\[\d+\]$/, ""));
/** A box's own name that says nothing: a form builder's code (f1_1, Text3, Check Box12). */
const BLINDNAME = /^(?:[a-z]{1,3}\d+[ _-]*[a-z]?\d*|p\d+ ?[a-z]\d+|\d+|[a-z]|undefined ?\d*|(?:text|text ?field|text ?box|field|fill|fill ?in|check ?box|checkbox|radio ?button|radio|group|button|dropdown|combo ?box|list ?box|untitled|row|line|cell|topmostsubform)[ _-]?\d*[a-z]?)$/i;

/** Boxes that are never Odelia's to write: the office's own, money, signatures and the date beside them, an ID number. */
const NEVER = /\b(office use|official use|staff use|for office|dept use|received by|reviewed by|approved by|inspector|processed by|date received|receipt|amount|total due|\$|fee|check (number|no)|payment|signature|initials|ssn|social security|itin|driver.?s? licen|passport|date of birth|birth ?date|\bdob\b|account (number|no)|routing|permit (number|no|#)|licen[sc]e (number|no|#)|expir|case (number|no)|file (number|no)|reference)/;
const OTHER = /\b(officer|member|manager|partner|director|president|secretary|treasurer|attorney|lawyer|preparer|landlord|property owner|lessor|architect|engineer|contractor|designer|emergency|bank|accountant|cpa|previous|former|prior|seller|buyer|transferor|transferee|spouse|employee name|manager name|food (safety )?manager|certified|instructor|witness|notary|tenant|occupant|billing|insurance|parent company|subsidiary|guarantor|incorporator|organizer|beneficial|responsible party|representative|power of attorney|third party|designee|vendor|supplier|plumber|electrician|planner|affiant|surety|sign co|rep|headquarters of the parent|construction|project|plan reviewer|event|patio|temporary|unitary|applicant|preparer|agency|department|inspection|parent|acquired business|marketplace|vending|age|bid|return|affidavit|aff|insurer|insurance|carrier|surety|records|books)\b/;

function attrOf(p0: string): Attr | null {
  // the form's own item number ("4a", "12.", "(3)") says nothing about the answer
  const p = p0.replace(/^\(?\d{1,2}[a-z]?\)?[.:]?\s+/, "");
  if (!p) return null;
  // a line that starts by naming a name is that name, whatever it says after ("Legal name of entity for whom the EIN is
  // being requested" is the legal name, not the EIN)
  if (/^(legal |trade |business |entity |company |corporate )?name\b/.test(p) && !/^name (and|&) (title|address)/.test(p)) {
    const head = p.split(/\b(for whom|for which|whose|that|who)\b/)[0];
    if (head !== p) return attrOf(head);
  }
  // one part of a date in its own box (mm, dd, yyyy): asked, so no digit lands in the wrong box
  if (/\bdate\b|payroll|incorporat|formation|opening|start/.test(p) && /\((mm|dd|yyyy|yy)\)|\b(month|day|year)\b$/.test(p)) return null;
  if (/name,? and (physical |mailing |street )?address|name, address/.test(p)) return null;
  if (/\b(changed?|changing|change of|new type)\b/.test(p)) return null;
  if (/county/.test(p) && /mail|county,? and state|state and county/.test(p)) return null;
  if (/directions|difficult to (find|locate)|for each location|separate sheet/.test(p)) return null;
  // a line that applies only in some case ("if Item 4a is not in California", "do not complete Item 5a"): which case is
  // this business's is the form's logic, not the box's, so it is asked
  if (/\bif item\b|\bdo not complete\b|\bif (the )?\w+ is not\b|\bonly if\b|\bif yes\b|\bif no\b|\bif your\b|\bif (the )?(agent|applicant|business|owner) is\b/.test(p)) return null;
  if (/\bif any\b/.test(p) && /address|street/.test(p)) return null;
  if (/date and state|state and date/.test(p)) return null;
  if (/seat/.test(p) && /square|sq ft|sq\.? ?f/.test(p)) return null;
  if (/state of (incorporation|formation|organization)|(state|jurisdiction|country) (where|in which|of) .*(formed|incorporated|organized|formation)|jurisdiction of (formation|organization)/.test(p)) return "formation_state";
  if (/date (of )?(incorporation|formation|organization)|(incorporation|formation|organization) date|date (incorporated|formed|organized)/.test(p)) return "formation_date";
  if (/first (georgia |illinois |state )?payroll|payroll .*(began|start)|date .*first .*(wages|payroll)/.test(p)) return "first_payroll";
  if (/(open(ing)?|start(ing)?|commence(ment)?|begin|began) date|date (business |operations? )?(will )?(open|start|commence|began|begin)|date started|date opened/.test(p)) return "opening_date";
  if (/\bnaics\b/.test(p)) return "naics";
  if (/\b(f?ein|employer identification|federal (employer |tax )?(id|identification)|fed(eral)? id|fid|feid)\b/.test(p)) return "ein";
  if (/\be ?-? ?mail\b|\bemail/.test(p)) return "email";
  if (/\bweb ?site|web address|\burl\b/.test(p)) return "website";
  if (/\bfax\b|facsimile/.test(p)) return /digits|part [1-3]/.test(p) ? null : "fax";
  if (/\b(tele)?phone|\btel\b|\bph\b|\bcell\b|mobile/.test(p)) return /part 1|first (3|three) digits|area code$/.test(p) ? "phone1" : /part 2|middle (3|three)/.test(p) ? "phone2" : /part 3|last (4|four)/.test(p) ? "phone3" : "phone";
  if (/(type of|kind of) (business )?(entity|ownership|organization)|(entity|ownership|organization(al)?) (type|structure|form)|business structure|form of (business|ownership|organization)/.test(p)) return "entity_type";
  if (/describe (your |the )?(business|activit)|description of (the )?(business|activit)|nature of (the )?business|(principal |primary )?business activit|principal (activity|products)/.test(p)) return "description";
  if (/describe|description/.test(p)) return null;
  if (/hours of operation|business hours|operating hours|hours open|days and hours/.test(p)) return "hours";
  if (/(number of|#|total|no of) ?(full.time )?employees|^employees$/.test(p)) return "employees";
  if (/square (feet|footage)|\bsq\.? ?f(ee)?t|\bsf\b/.test(p)) return "square_feet";
  if (/number of seats|seating capacity|^seats?$|total seat/.test(p)) return "seats";
  if (/^county\b|\bcounty$|county of/.test(p)) return "county";
  const zip = /\b(zip|postal code|zip ?code|postcode)\b/.test(p), city = /\b(city|town)\b/.test(p), st = /\bstate\b/.test(p) && !/statement|estate|united states|state (tax|id|registration|licen|number|of)/.test(p);
  const whole = /\b(street|address)\b/.test(p), parts = [/\b(street|number and name)\b/.test(p), city, st, zip].filter(Boolean).length;
  if (/cross street/.test(p)) return null;
  // "Enter the zip code of the agent's street address" is a ZIP code
  const one = p.match(/\b(?:the|enter) (zip|city|state)\b|\b(zip|city|state)(?: code)? of\b/);
  if (one) return (one[1] ?? one[2]) as Attr;
  if (whole && /\b(address|line) ?1$|\bis 1$/.test(p)) return "street";
  // "Street address, city, zip code" is the whole address in one box; "Mailing Address - Zip" is its ZIP
  if (whole && parts >= 2 && !/^(enter (the )?)?(city|zip|state)\b/.test(p)) return "address";
  if (zip && city && st) return "citystatezip";
  if (zip && st) return "statezip";
  if (zip) return "zip";
  if (city && !/city (of|business|licen|permit|council|approval)/.test(p.replace(/^city of \w+ (mailing|business|initial)/, ""))) return city && p.split(" ").length <= 7 ? "city" : null;
  if (st && p.split(" ").length <= 5) return "state";
  if (/\bcountry\b/.test(p) && p.split(" ").length <= 4) return "country";
  if (/street (number|#|no)\b(?! and name)|house number/.test(p)) return "streetno";
  if (/\b(street|address line ?1|addr(ess)? ?1|number and street|street address|address 1)\b/.test(p)) return "street";
  if (/\baddress\b/.test(p)) return "address";
  const legal = /licensee.?s? name|employer.?s? name|taxpayer.?s? name|legal (business |entity )?name|name of (the )?(entity|corporation|llc|limited liability company|organization|company|partnership)|(entity|corporation|llc|limited liability company|company|organization|partnership|business entity) name|corporate name/.test(p);
  const dba = /\bdba\b|\bd b a\b|doing business|trade ?name|trading as|assumed name|fictitious name|name of (the )?(establishment|facility|store|restaurant|food (establishment|facility))|(establishment|facility|store|restaurant) name/.test(p);
  // "Business name": the legal name on a formation filing, the trade name on a permit; the same answer for a business
  // with no DBA, and asked when the two differ
  if (!legal && !dba && /business name|name of (the )?business/.test(p)) return "bizname";
  if (legal && !dba) return "legal_name";
  if (dba && !legal) return "dba";
  if (legal && dba) return null;
  const named = /\bname|name\b/.test(p), titled = /\btitle\b|title$/.test(p);
  if (named && titled) return null;
  if (titled) return "title";
  const first = /\bfirst name\b|^first$/.test(p), last = /\blast name\b|^last$|surname/.test(p), mid = /\bmiddle (initial|name)\b|^(mi|middle)$|\bm i$/.test(p);
  if ((first || last) && /legal|corporation|entity|company|employer/.test(p)) return null;
  if (first && last) return "name";
  if (mid) return "mi";
  if (first) return "first";
  if (last) return "last";
  if (/\bname\b/.test(p)) return "name";
  return null;
}

/** An entity kind named on a tick box ("Limited Liability Company", "Sole Proprietor"), as the business's own answer
    would say it. */
export const ENTITY_KINDS: [RegExp, string][] = [
  [/^(limited liability company|llc|l l c)$/, "LLC"],
  [/^s ?corp(oration)?$|^s corporation/, "S corporation"],
  [/^(c ?corp(oration)?|corporation|corp|inc|incorporated|for profit corporation|domestic corporation|business corporation)$/, "Corporation"],
  [/^(sole (proprietor(ship)?|owner)|individual|individual sole proprietor(ship)?|sole proprietor individual)$/, "Sole proprietorship"],
  [/^(general )?partnership$/, "Partnership"],
  [/^(limited partnership|lp)$/, "Limited partnership"],
  [/^(limited liability partnership|llp)$/, "Limited liability partnership"],
  [/^(non ?profit|nonprofit corporation|not for profit)( organization| corporation)?$/, "Nonprofit"],
];
export const entityKind = (s: string): string | null => { const p = lower(s).replace(/\([^)]*\)/g, " ").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim(); return ENTITY_KINDS.find(([re]) => re.test(p))?.[1] ?? null; };

/** Every person or place a phrase names. */
function roles(p: string): Role[] {
  if (!p) return [];
  const out: Role[] = [];
  if (/registered agent|statutory agent|agent for service|resident agent|\bagent\b/.test(p)) out.push("agent");
  if (/print(ed)? name|name (of|of the) (person )?(signing|signer)|signer|signatory|name\W*\(?(print|type or print|print or type)|printed/.test(p)) out.push("signer");
  // "Business contact": the business's own email on one form, a person's on another: asked
  if (/business contact/.test(p)) out.push("other");
  else if (/contact/.test(p)) out.push("contact");
  if (/\bmail(ing)?\b/.test(p)) out.push("mailing");
  if (OTHER.test(p)) out.push("other");
  if (/\bowner|proprietor/.test(p)) out.push(/corporation|entity|company|\bllc\b|organization/.test(p) ? "other" : "owner");
  if (/if different/.test(p)) return out;
  if (/business|location|premises|physical|establishment|facility|principal (office|place)|\bsite\b|\bstore\b|restaurant|company|licensee|taxpayer|registrant|employer/.test(p)) out.push("business");
  return out;
}
/** A second of something: address line 2, owner 2, an additional location, the attention line. */
const AGAIN = /^\d+[a-z][2-9]\b|\b(business|individual|owner|partner|officer|location|person|member) [a-f]\b|\b[2-9]$|\b(line|address|addr|owner|member|officer|partner|location|contact|person|individual|agent|signer|phone|email|name) ?(#|no )?[2-9]\b|\b(second|third|2nd|3rd|additional|other|alternate|secondary|co ?owner|attention|attn|c o|in care of)\b|^\w+ [2-9]$|\b(address|street) ?(line )?2\b/;

const CONCEPT_OF: Partial<Record<Role, Partial<Record<string, Concept>>>> = {
  business: { name: "dba", address: "address", phone: "phone", email: "email" },
  mailing: { address: "mailing" },
  agent: { name: "agent", address: "agent_address" },
  owner: { name: "owner", title: "owner_title", address: "owner_address", phone: "owner_phone", email: "owner_email" },
  contact: { name: "contact", title: "contact_title", phone: "contact_phone", email: "contact_email" },
  signer: { name: "signer", title: "signer_title" },
};
const ADDRESS_PARTS = new Set(["street", "streetno", "city", "state", "zip", "statezip", "citystatezip", "address", "country"]);
const NAME_PARTS = new Set(["name", "first", "last", "mi"]);
const PHONE_PARTS = new Set(["phone", "phone1", "phone2", "phone3"]);
const ON_ITS_OWN: Partial<Record<Attr, Concept>> = { fax: "fax", website: "website", ein: "ein", naics: "naics", county: "county", hours: "hours", employees: "employees", seats: "seats", square_feet: "square_feet", opening_date: "opening_date", formation_date: "formation_date", first_payroll: "first_payroll", formation_state: "formation_state", entity_type: "entity_type", description: "description", legal_name: "legal_name", dba: "dba", bizname: "dba" };

/** The words a box goes by, best first: its tooltip when it says something, its own name when it isn't a code, then the
    words printed beside it. */
export function phraseOf(b: BoxSeen): { text: string; from: "tip" | "name" | "printed" | "" } {
  const tip = lower(b.tip), leaf = leafOf(b.name);
  if (tip && /[a-z]{3}/.test(tip) && !BLINDNAME.test(tip)) return { text: tip, from: "tip" };
  // a builder numbers a box's copies (City_2, Phone Number_3): the number is the builder's, not the form's
  if (leaf && !BLINDNAME.test(leaf) && /[a-z]{3}/.test(leaf)) return { text: leaf.replace(/\s\d$/, ""), from: "name" };
  const p = lower(b.printed?.split("|").map(x => x.trim()).filter(Boolean).pop());
  return { text: p, from: p ? "printed" : "" };
}

/** What each box of one form means, read the way a person reads a form: the box's own words first (attribute and whose
    it is), then its section (the parts of its name before the last, and the words printed above it), then the boxes
    beside it on the same line (City, State and ZIP after "Mailing address" are the mailing address's). A box whose words
    point two ways, or at someone the business's profile doesn't hold, is asked, never written. */
export type Reading = { concept: Concept | null; pick: string; option?: string; optionText?: string; sure: boolean; why: string; ifDifferent?: boolean;
  /** "Business name": the trade name, or the legal name where the form means that; the same answer when they're the same */
  either?: Concept };
export function readForm(boxes: BoxSeen[]): Reading[] {
  type R = { attr: Attr | null; role: Role | null; never: boolean; option?: string; optionText?: string; how: string };
  const rs: R[] = boxes.map(b => {
    const ph = phraseOf(b), p = ph.text, section = lower(b.name.split(".").slice(0, -1).join(" ")), printed = lower(b.printed);
    // a list or a radio group whose choices are kinds of entity ("LLC", "Corporation", "Sole proprietor")
    if (b.kind === "choice" && (b.options ?? []).filter(o => entityKind(o)).length >= 2)
      return { attr: "entity_check", role: null, never: false, option: "choice", how: "a choice of the kinds of entity" };
    if (b.kind === "check" || b.kind === "radio") {
      const text = b.kind === "radio" && b.value && !/^\d+$/.test(b.value) && entityKind(b.value) ? b.value : entityKind(p) ? p : printed.split("|").pop()?.trim() ?? "";
      const opt = entityKind(text);
      return { attr: opt ? "entity_check" : null, role: null, never: false, option: opt ?? undefined, optionText: opt ? lower(text) : undefined, how: opt ? `a tick box for "${opt}"` : "" };
    }
    if (NEVER.test(p) || (!p && NEVER.test(printed))) return { attr: null, role: "other", never: true, how: "the office's box, a fee or a signature" };
    // a second line, a second owner, an attention line: never the business's one answer
    if (AGAIN.test(p) || (ph.from !== "name" && AGAIN.test(leafOf(b.name).replace(/\s\d$/, "")))) return { attr: null, role: "other", never: true, how: "a second line or a second person" };
    // the tooltip and the box's own name both say something, and not the same thing: one of them is wrong (Boston's
    // food permit names a box "Business Name" and tips it "Business Address"); asked
    const leaf = leafOf(b.name), other = ph.from === "tip" && leaf && !BLINDNAME.test(leaf) && /[a-z]{3}/.test(leaf) ? attrOf(leaf) : null;
    const attr0 = attrOf(p.replace(/\(?\bif (different|other) (than|from)[^)]*\)?/g, " ").trim());
    // a box whose own name and tooltip share no word at all (California ABC names a box "License Type(s)" and tips it
    // "Premises Address"): one of them is wrong, so it is asked
    if (ph.from === "tip" && leaf && !BLINDNAME.test(leaf) && /[a-z]{3}/.test(leaf)) {
      const lw = new Set(leaf.split(" ").filter(w => w.length >= 3).map(w => SAME[w] ?? w.replace(/([^s])s$/, "$1"))), tw = p.split(/[^a-z]+/).map(w => SAME[w] ?? w.replace(/([^s])s$/, "$1"));
      if (lw.size >= 2 && !tw.some(w => lw.has(w))) return { attr: null, role: null, never: false, how: "its name and its tooltip disagree" };
    }
    if (attr0 && other && other !== attr0 && !(ADDRESS_PARTS.has(attr0) && ADDRESS_PARTS.has(other)) && !(NAME_PARTS.has(attr0) && NAME_PARTS.has(other)))
      return { attr: null, role: null, never: false, how: "its name and its tooltip disagree" };
    // a tooltip that is all instructions ("Elements designated with an asterisk are required") says nothing: the box's
    // own name does ("City")
    const attr = attr0 ?? (/\b(name|address|street|city|state|zip|phone|telephone|e ?mail|fax|date|number|code|county|title)\b/.test(p.slice(0, 50)) || /\bif (any|different|your|yes|no|item|the)\b|only if|do not complete/.test(p) ? null : other);
    // "(if different than mailing address)" names the other address, not this one's
    const own = roles(p.replace(/\(?\bif (different|other) (than|from)[^)]*\)?/g, " ")), sec = roles(section);
    // whose it is: its own words, else its section; two people named (an agent's mailing address, a business contact) is
    // asked, not guessed
    if ((attr === "legal_name" || attr === "dba") && [...own, ...sec].some(r => r !== "business" && r !== "legal" && r !== "dba")) return { attr: null, role: "other", never: false, how: "a name that could be the owner's or the entity's" };
    const ownR = own.includes("signer") ? ["signer" as Role] : own;
    const all = [...new Set([...ownR, ...(ownR.length ? sec.filter(r => r !== "other") : sec)])].filter(r => !(r === "business" && ownR.length + sec.length > 1));
    const role = all.length === 1 ? all[0] : all.length > 1 ? "other" : null;
    return { attr, role, never: false, how: (own.length ? "its own words" : sec.length ? "its section" : "") + (ph.from === "printed" ? " (read off the page)" : "") };
  });
  // the line it shares: a box with no one named takes the person or place of the box just before it on the same line,
  // or of the address line just above (Street / City / State / ZIP)
  const near = (i: number, j: number) => {
    const a = boxes[i].at, b = boxes[j].at;
    if (!a || !b || boxes[i].page !== boxes[j].page) return false;
    const sameRow = Math.abs((a[1] + a[3]) / 2 - (b[1] + b[3]) / 2) < 6 && b[2] <= a[0] + 4;
    const rowAbove = b[1] >= a[3] - 2 && b[1] - a[3] < 30 && b[0] < a[2];
    return sameRow || rowAbove;
  };
  const sameRow = (i: number, j: number) => { const a = boxes[i].at, b = boxes[j].at; return !!a && !!b && boxes[i].page === boxes[j].page && Math.abs((a[1] + a[3]) / 2 - (b[1] + b[3]) / 2) < 6; };
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i];
    if (r.role || !r.attr || r.never) continue;
    for (let j = i - 1; j >= Math.max(0, i - 5); j--) {
      const q = rs[j];
      if (!q.role || q.never || !near(i, j)) continue;
      // City, State and ZIP take the address they follow; a new Street or Address line starts an address of its own
      if (ADDRESS_PARTS.has(r.attr) && r.attr !== "street" && r.attr !== "address" && r.attr !== "streetno" && q.attr && ADDRESS_PARTS.has(q.attr)) { r.role = q.role; r.how = "the address beside it"; break; }
      // a title takes the person named just before it on the same line ("Print name ____ Title ____")
      if (r.attr === "title" && q.attr && NAME_PARTS.has(q.attr) && q.role !== "business" && sameRow(i, j)) { r.role = q.role; r.how = "the name beside it"; break; }
      if (NAME_PARTS.has(r.attr) && r.attr !== "name" && q.attr && NAME_PARTS.has(q.attr) && sameRow(i, j)) { r.role = q.role; r.how = "the name beside it"; break; }
    }
  }
  // still no one named: the heading printed over the box's section says whose it is ("OWNER INFORMATION", "Contact
  // person"). A form's title ("Food Establishment Plan Review") names no one, so a heading counts for the business only
  // when it is about the business's own details; and the boxes beside it come first, they were read closer
  rs.forEach((r, i) => {
    if (r.role || !r.attr || r.never) return;
    const h = lower(boxes[i].heading);
    // a form's title, or a question set large ("b. Select an ownership structure (choose one):"), is no section's heading
    if (!h || /\b(application|permit|license|registration|certificate|review|form|change|select|choose|check|enter|structure)\b|\?|^[a-z]\s/.test(h)) return;
    const hr = roles(h).filter(x => x !== "signer");
    const role = hr.length === 1 ? hr[0] : null;
    if (!role || (role === "business" && !/(business|location|premises|facility|establishment|restaurant|store)\s+(information|info|details|address|location)|^(business|location) ?:?$/.test(h))) return;
    r.role = role; r.how = `the heading "${boxes[i].heading}"`;
  });
  // an "Address" box with City or ZIP boxes right after it takes only the street
  rs.forEach((r, i) => {
    if (r.attr !== "address") return;
    for (let j = i + 1; j <= Math.min(rs.length - 1, i + 10); j++) if (rs[j].attr && ["city", "zip", "statezip", "citystatezip", "state"].includes(rs[j].attr!) && (near(j, i) || sameRow(j, i) || !rs[j].role || rs[j].role === r.role)) { r.attr = "street"; break; }
  });
  // a number split across boxes (a phone as 3, 3 and 4 digits, an EIN as 2 and 7): the boxes share a name but for a
  // number at its end, or are too short for the whole; asked, so no digit lands in the wrong box
  const base = (i: number) => leafOf(boxes[i].name).replace(/[\s\d]+$/, "");
  const bases = new Map<string, number>();
  boxes.forEach((_, i) => bases.set(base(i), (bases.get(base(i)) ?? 0) + 1));
  rs.forEach((r, i) => {
    if (!r.attr || !(PHONE_PARTS.has(r.attr) || r.attr === "fax" || r.attr === "ein")) return;
    const max = boxes[i].max ?? 0;
    if (r.attr === "ein" && max) { if (max <= 2) r.attr = null; else if (max < 9) r.attr = null; return; }
    const split = boxes.some((_, j) => j !== i && Math.abs(j - i) <= 2 && base(j) === base(i) && /\d$/.test(leafOf(boxes[i].name) + leafOf(boxes[j].name)));
    if ((max && max < 10) || split)
      if (r.attr === "phone" || r.attr === "fax" || r.attr === "ein") { r.attr = null; r.how = "a number split across boxes"; }
  });
  // a phone or an email with no one named is the business's own when it is the form's only such box and no person's
  // name sits just before it; otherwise asked
  const loose = (k: "phone" | "email") => rs.filter(r => !r.role && !r.never && r.attr && (k === "phone" ? PHONE_PARTS.has(r.attr) : r.attr === "email")).length;
  const lonely = { phone: loose("phone") === 1, email: loose("email") === 1 };
  rs.forEach((r, i) => {
    if (r.role || !r.attr || !(PHONE_PARTS.has(r.attr) || r.attr === "email")) return;
    const before = [i - 1, i - 2].filter(j => j >= 0 && near(i, j)).map(j => rs[j]);
    const person = before.some(q => q.attr && (NAME_PARTS.has(q.attr) || q.attr === "title"));
    // whose phone a bare "Telephone" is depends on the heading above it (the business's, the contact person's, the
    // owner's), and the maps split on it: asked unless it's the form's only one and sits right after the business's own
    // name or address
    const afterBusiness = [i - 1, i - 2, i - 3].some(j => j >= 0 && rs[j].role === "business" && !!rs[j].attr && near(i, j));
    r.role = !person && afterBusiness && lonely[r.attr === "email" ? "email" : "phone"] ? "business" : "other";
    if (r.role === "other") r.how = "a phone or email with no one named: whose it is depends on the heading";
  });
  const seen = new Set<string>();
  const out: Reading[] = rs.map(r => {
    if (r.never) return { concept: null, pick: "", sure: false, why: r.how };
    if (r.attr === "entity_check" && r.option === "choice") return { concept: "entity_type", pick: "choice", sure: true, why: r.how };
    if (r.attr === "entity_check") {
      // two boxes for the same kind (Oregon's four LLC boxes, one per tax treatment; DC's for-profit and nonprofit
      // corporation): which one depends on more than the kind, so asked
      const twins = rs.filter(q => q.attr === "entity_check" && q.option === r.option).length;
      return { concept: "entity_type", pick: "check", option: r.option, optionText: r.optionText, sure: twins === 1, why: twins === 1 ? r.how : `${r.how}, and another box for the same kind: which one depends on more` };
    }
    if (!r.attr) return { concept: null, pick: "", sure: false, why: "its words don't say which answer" };
    if (r.role === "other") return { concept: null, pick: "", sure: false, why: r.how && !/words|section/.test(r.how) ? r.how : "it asks about someone else" };
    const alone = ON_ITS_OWN[r.attr];
    if (alone) return { concept: alone, pick: /date$|payroll/.test(alone) ? "date" : "", sure: true, why: r.how || "its own words", ...(r.attr === "bizname" ? { either: "legal_name" as Concept } : {}) };
    const part = ADDRESS_PARTS.has(r.attr) ? "address" : NAME_PARTS.has(r.attr) ? "name" : PHONE_PARTS.has(r.attr) ? "phone" : r.attr;
    const role = r.role;
    const c = role ? CONCEPT_OF[role]?.[part] : undefined;
    if (!c) return { concept: null, pick: "", sure: false, why: role ? "it asks for something the business's profile doesn't hold" : "its words don't say whose answer it is" };
    const pick = part === "address" ? (r.attr === "address" ? "" : r.attr) : (part === "name" || part === "phone") && r.attr !== part ? r.attr : "";
    if (r.attr === "country") return { concept: c, pick, sure: false, why: "a country line: written only for an address abroad" };
    return { concept: c, pick, sure: true, why: r.how || "its own words" };
  });
  // the same answer asked twice on one form is most often a second person's or a second place's (a list of owners, a
  // second signer): the first is written, the rest asked
  out.forEach((o, i) => {
    o.ifDifferent = /if (different|other than|not the same)|if not same/.test(phraseOf(boxes[i]).text) || undefined;
    if (!o.concept || !o.sure || o.pick === "check") return;
    const k = `${o.concept}|${o.pick}`;
    if (seen.has(k)) { o.sure = false; o.why = "the same answer asked again: likely for another person or place"; }
    seen.add(k);
  });
  return out;
}
