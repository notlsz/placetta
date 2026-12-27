/* What an agency asks for a filing whose form isn't in the library line by line (Dec 26: 1,236 of 1,482 weren't, and for
   them a business was asked only the ten lines every agency wants, so whoever filed it had to come back for the rest).
   Each kind of filing, with the lines the forms Placetta does hold line by line ask of that kind, over and over: an LLC's
   registered agent, a kitchen's foods and seats, an employer's first payroll. Asked once, kept with the business, and
   carried to every other filing that wants the same thing (their ids are the answers' own names, ./meaning.ts).

   Grounded, not guessed: `npm run test:kind-asks` counts, for every line here, the forms of its kind that really ask it.
   Nothing here says an agency requires an answer: a line that doesn't apply takes "None". */
import type { Bi } from "../bi";
import type { OfficialForm } from "./registry";

export type KindLine = { id: string; label: Bi; options?: string[] };
const L = (id: string, en: string, zh: string, options?: string[]): KindLine => ({ id, label: { en, zh }, ...(options ? { options } : {}) });
const MAIL = L("mailing", "Mailing address (or Same)", "邮寄地址（或填“同上”）"), SIGNER = L("signer", "Who signs it (name and title)", "签字人（姓名及职务）"), SQFT = L("square_feet", "Square feet of the space", "场地面积（平方英尺）"),
  NAICS = L("naics", "NAICS code (6 digits), or Not sure", "NAICS 行业代码（6 位），或填“不确定”"), STAFF = L("employees", "Number of employees", "员工人数"), OWNERS = L("owners", "Owners, partners or officers (name, title and share, one per line)", "所有者、合伙人或高管（姓名、职务及持股比例，每行一位）"),
  HOURS = L("hours", "Opening hours", "营业时间"), LANDLORD = L("property_owner", "Property owner (name and phone)", "房产业主（姓名及电话）"), AGENT = L("agent", "Registered agent's name", "注册代理人姓名"),
  AGENT_AT = L("agent_address", "Registered agent's street address in that state", "注册代理人在该州的街道地址"), BUILDER = L("contractor", "Contractor (name and license number), or Not chosen yet", "承包商（名称及执照号），或填“尚未选定”"), CONTACT = L("contact", "Who the agency should call about it (name, phone and email)", "机构联系人（姓名、电话及邮箱）");

/** The kinds, the narrower first: the first whose words are in the form's id, number or title is its kind. */
export const ASKS: { kind: string; words: RegExp; lines: KindLine[] }[] = [
  { kind: "annual report", words: /annual (report|registration|statement|filing|franchise)|biennial|statement of information|periodic report|decennial/i, lines: [L("officers", "Officers, managers or members today (name, title and address, one per line)", "现任高管、经理或成员（姓名、职务及地址，每行一位）"), AGENT, MAIL, SIGNER] },
  { kind: "trade name", words: /assumed name|doing business as|\bdba\b|fictitious|trade ?name (registration|certificate|statement)|register(ing)? (a|the|your) trade ?name/i, lines: [OWNERS, L("county", "County or counties where the name is used", "使用该名称的县"), MAIL, SIGNER] },
  { kind: "foreign company", words: /foreign (registration|qualification|llc|corporation|limited|entity|company)|certificate of authority to transact|qualif(y|ication)|-foreign\b/i, lines: [L("formation_date", "Date the company was formed", "公司成立日期"), AGENT, AGENT_AT, L("managers", "Managers, members or directors (name and address, one per line)", "经理、成员或董事（姓名及地址，每行一位）"), MAIL, SIGNER] },
  { kind: "new company", words: /articles of (organi[sz]ation|incorporation)|certificate of (formation|organi[sz]ation|incorporation|limited partnership)|\b(llc|corporation|nonprofit|partnership|llp|lp)\b.*(formation|articles|certificate|registration)|company (registration|incorporation|creation|establishment|opening|formation|register)|incorporat|commercial regist|one-stop portal|start[- ]of[- ]activit|start of activities|business (register|identification)|\bABN\b/i,
    lines: [AGENT, AGENT_AT, L("management", "Who runs it", "由谁管理", ["The members", "Managers", "Directors and officers"]), L("managers", "Managers, members or directors (name and address, one per line)", "经理、成员或董事（姓名及地址，每行一位）"), MAIL, SIGNER] },
  { kind: "tobacco", words: /tobacco|vapou?r|cigar/i, lines: [L("products", "What you will sell (cigarettes, cigars, vapes, other)", "将销售的产品（香烟、雪茄、电子烟或其他）"), OWNERS, MAIL, SIGNER] },
  { kind: "alcohol", words: /liquor|alcohol|\bbeer\b|\bwine\b|\babc\b|spirits|on-premises|酒/i, lines: [L("serves", "What you will serve", "供应的酒类", ["Beer", "Beer and wine", "Beer, wine and spirits"]), OWNERS, L("manager", "Manager of the place (name and phone)", "门店经理（姓名及电话）"), HOURS, SQFT, SIGNER] },
  { kind: "sales tax", words: /sales (and use )?tax|seller'?s permit|sales tax|\bvat\b|\bgst\b|use tax|transaction privilege|gross receipts tax/i, lines: [MAIL, NAICS, OWNERS, L("sales", "Taxable sales you expect in a month (about)", "预计每月应税销售额（约）"), SIGNER] },
  { kind: "employer", words: /employer|employee|payroll|withholding|unemployment|social (insurance|security)|state income tax/i, lines: [STAFF, L("first_payroll", "Date of your first payroll", "首次发薪日期"), NAICS, OWNERS, MAIL, SIGNER] },
  { kind: "food plan review", words: /plan (check|review)|plan-check|plan-review|preopening|pre-opening/i, lines: [L("foods", "Foods you will make and sell", "将制作和销售的食品"), SQFT, L("seats", "Number of seats", "座位数"), CONTACT, BUILDER] },
  { kind: "food maker or importer", words: /food.*(facility|manufactur|process|wholesale|distribut|warehouse|import|prior notice)|(manufactur|process|wholesale|distribut|warehouse|import|prior notice).*food|prior notice/i, lines: [L("foods", "Foods you make, store or bring in", "生产、储存或进口的食品"), L("maker", "Who makes them, and where", "生产商及产地"), CONTACT, MAIL, SIGNER] },
  { kind: "food permit", words: /food|health permit|restaurant|kitchen|bakery|\bcaf[eé]\b|食品|飲食/i, lines: [L("foods", "Foods you will make and sell", "将制作和销售的食品"), L("seats", "Number of seats", "座位数"), SQFT, HOURS, MAIL, SIGNER] },
  { kind: "outdoor seating", words: /sidewalk|terrace|out(door|side) (dining|seating|cafe|area)|pavement licen|parklet|terrasse/i, lines: [L("area", "The area outside (length and width)", "户外区域（长和宽）"), L("seats", "Number of seats", "座位数"), HOURS, LANDLORD] },
  { kind: "sign", words: /\bsign(age)? (permit|plan|erection)|\bsigns?\b(?!.*(in|up)\b)|awning/i, lines: [L("sign", "The sign (size, height from the ground, lit or not)", "招牌（尺寸、离地高度、是否发光）"), LANDLORD, BUILDER, L("cost", "About what it costs", "大致费用")] },
  { kind: "fire", words: /\bfire\b|assembly|hood|suppression|消防/i, lines: [SQFT, L("people", "Most people inside at once", "同时在内的最多人数"), L("cooking", "Cooking equipment and fuel, or None", "烹饪设备及燃料，或填“无”"), CONTACT] },
  { kind: "space", words: /certificate of (use|occupancy)|occupancy|zoning|land use|use permit|planning permission|change of use|home occupation|building|construction|tenant improvement|renovation|electrical|plumbing|mechanical/i, lines: [L("proposed_use", "How the space will be used, and what it was before", "场地将作何用途，此前是什么"), SQFT, L("work", "The building work to be done, or None", "将进行的施工，或填“无”"), L("cost", "About what the work costs, or None", "施工大致费用，或填“无”"), LANDLORD, BUILDER] },
  { kind: "import or export", words: /import|export|customs|\beori\b|broker bond|prior notice/i, lines: [L("products", "What you bring in or send out, and from or to where", "进出口的货物，以及来源或目的地"), L("shipments", "Shipments in a year (about)", "每年批次（约）"), MAIL, SIGNER] },
  { kind: "product", words: /product|label|packag|cosmetic|pesticide|bedding|upholster|supplement|device/i, lines: [L("products", "Each product's name and what it is, one per line", "每件产品的名称及类别，每行一件"), L("maker", "Who makes it, and where", "生产商及产地"), CONTACT, MAIL, SIGNER] },
  { kind: "environment", words: /air (permit|quality)|waste|storm ?water|sewer|discharge|environment|hazardous|emission|grease/i, lines: [L("equipment", "The equipment, waste or discharge it covers", "涉及的设备、废物或排放"), NAICS, CONTACT, MAIL, SIGNER] },
  { kind: "business license", words: /business (licen[cs]e|tax|registration)|licen[cs]e|permit|tax (certificate|registration|receipt)|registration|登记|執照|执照/i, lines: [MAIL, NAICS, STAFF, OWNERS, SIGNER] },
];
/** The person's own lines, or an exam: nothing about the business to ask. */
const NOT_ASKED = /\bexam|food (handler|manager|worker)|certified food|certified .*manager|training|workers'? comp|compensation insurance|liability insurance|music licen|poster|visa|passport/i;

/** The lines to ask for a form the library holds without its own; none for one that has them. */
export function kindLines(off: Pick<OfficialForm, "id" | "form" | "title" | "fields" | "method"> | undefined): { kind: string; lines: KindLine[] } | null {
  if (!off || off.fields.length || off.method === "insurer" || off.method === "none") return null;
  const says = `${off.id.replace(/-/g, " ")} ${off.id} ${off.form} ${off.title.en}`; if (NOT_ASKED.test(off.title.en)) return null;
  const k = ASKS.find(a => a.words.test(says)); return k ? { kind: k.kind, lines: k.lines } : null;
}
