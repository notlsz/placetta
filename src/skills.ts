import { B, type Bi } from "./bi";
import type { Application, Skill, Workspace } from "./model";
import { statesNamedIn } from "./counties";

/* Skills: instructions Placetta follows for one kind of job, like Claude's. Three sources:
   - placetta: built in, the way Placetta works.
   - auto: written by the agent from a job it finished. A form skill remembers where every line of an official form
     came from (never the values), so the next time it files that form it fills it in one step from the workspace.
     A place skill keeps the local steps it researched for a city the library doesn't cover.
   - you: written by the person. */

const DAY = "2026-10-07";
const P = (id: string, name: Bi, description: Bi, body: string): Skill => ({ id, name, description, body, source: "placetta", on: true, kind: "workflow", uses: 0, created: DAY, updated: DAY });

export const BUILTIN: Skill[] = [
  P("open-a-store", B("Open a store", "开设门店"), B("Maps every license a new store needs, prepares and fills each one, adds the deadlines and puts the ready ones up for approval, in one go.", "一次完成：梳理新门店所需的全部许可，逐一准备并填写，添加截止日期，把已就绪的提交审批。"),
    `1. find_official_forms for the business and the store's city.
2. prepare_application for each form, in filing order, with its official_form_id. If a form skill exists for it, the form fills itself; fill only what's left.
3. Fill every line from the workspace, memory and documents. Ask once, at the end, for what's truly missing.
4. add_deadline for each due date (opening dates, renewals, the 30-day rules).
5. request_filing_approval for each application that is ready.
6. For a city with no local steps in the library, follow "Research a new city".`),
  P("research-city", B("Research a new city", "调研新城市"), B("For a city the library doesn't cover: finds the local permits on the city's own sites, cites them, and saves them as a skill for next time.", "针对资料库未覆盖的城市：在当地政府官网查找本地许可并注明出处，存为技能供下次使用。"),
    `1. Start from the national steps find_official_forms returns for the country.
2. Search the city's and province's or state's official sites (gov, gouv, gov.cn, gov.uk, gov.ae and the like) for: business or trade registration, food or health permit, fire safety, signs, alcohol, and certificate of occupancy or opening licence.
3. Read the agency's own page for each and cite it. Call anything you couldn't confirm an estimate.
4. prepare_application for each local permit with the agency's root domain as agency_url and its fee in the local currency.
5. skill_save a place skill: one line per local permit with the agency, the official link, how it's filed and what it needs.`),
  P("fill-official-form", B("Fill an official form", "填写官方表格"), B("Fills a government form line by line with the form's own labels, from the workspace first, and never stores ID or bank numbers.", "按表格原有标签逐行填写政府表格，优先使用工作区资料，绝不保存证件号或银行卡号。"),
    `1. Use the official form from the library whenever it exists; never a template.
2. Fill by the form's own line numbers and labels.
3. Take values from Context, memory and uploaded documents, in that order, and keep each value's source.
4. Leave SSN, ITIN, passport, bank and card numbers empty: the signer writes them on the agency's site.
5. Mark the form ready only when every line is filled and every checklist item is in.`),
  P("renewals", B("Keep everything current", "保持证照有效"), B("Checks every license's renewal date and inspection, adds reminders, and prepares the renewal before it's due.", "检查每项证照的续期日期和检查安排，添加提醒，并在到期前准备好续期申请。"),
    `1. check_progress and read each application's renewal rule.
2. add_deadline 30 days before every renewal, inspection and annual report.
3. Prepare the renewal application early and put it up for approval.
4. If email is connected, search_email for agency notices and act on them.`),
  P("inspection-ready", B("Get a store inspection-ready", "让门店随时迎检"), B("Walks a store through what the inspector checks, finds every gap in permits, certificates, logs and vendor proof, and turns each one into a fix with a date.", "按检查员的检查项逐一排查门店，找出许可、证书、日志和服务商证明的每个缺口，并为每项定好整改日期。"),
    `1. check_progress for the store; list every permit, certificate and log with its status.
2. Check the items inspectors cite most: a manager with the food protection certificate on site, food handler cards, temperature and cleaning logs, pest control and hood cleaning proof, posted permits and letter grade.
3. For each gap: add_deadline for the fix (7 days for anything an inspector would cite as critical, 30 days otherwise), remember what's missing as a fact, and prepare_application where a filing fixes it.
4. draft_document a one-page "before the inspector comes" checklist for the manager, in their language.
5. After any real inspection, review_documents the report, and turn every cited violation into a fix with add_deadline the same day.`),
  P("vendor-services", B("Book vendor services", "预约服务商"), B("Tracks hood cleaning, pest control, fire extinguishers, backflow and grease traps at every store, books each one before it's due and keeps the proof.", "跟踪每家门店的排烟罩清洗、虫害防治、灭火器、防回流装置和隔油池，到期前预约并保存证明。"),
    `1. For each store, list the recurring services its permits and its fire and health inspections rely on: kitchen hood and duct cleaning, pest control, fire extinguisher service, fire suppression system service, backflow testing, grease trap pumping.
2. add_deadline for each from the date on its last service tag or invoice. If no date is known, ask once and record it.
3. 21 days before each is due, draft_message to the store's vendor (or the vendor the person names) to book it, for approval. Never book or pay on your own.
4. When it's done, review_documents for the tag or invoice, remember the service date, and add_deadline for the next one.`),
  P("nothing-lapses", B("Make sure nothing lapses", "确保证照零过期"), B("Watches every license, permit, certificate and service Odelia owns at every store, and escalates anything at risk of lapsing before it costs a fine or a closure.", "盯住 Odelia 负责的每家门店的每项执照、许可、证书和服务，在可能过期导致罚款或停业前及时上报。"),
    `1. Each day, check_progress across every store and list every item Odelia owns with its due date and status.
2. Anything due in 30 days and not prepared: prepare it now and request_filing_approval.
3. Anything due in 7 days and not filed: tell the person in plain words what is at risk (a fine, a closure, a lost grade), what is missing, and the one thing they need to do.
4. Anything past due: prepare the late renewal or the cure at once and request_filing_approval (never file it yourself), and draft_document a short note of what happened and what changed so it doesn't repeat.
5. Keep a running record per store with remember: items owned, renewed on time, late, and fines. That record backs Placetta's fine promise.`),
  P("importer-filings", B("Import food and products", "食品与商品进口"), B("For brands shipping goods into the US: importer registrations, FDA facility registration and renewals, prior notice for every food shipment, supplier verification and customs paperwork.", "面向向美国发货的品牌：进口商登记、FDA 食品设施注册及续期、每批食品的预先通知、供应商核查及报关文件。"),
    `1. find_official_forms for the product type (food, cosmetics, devices, consumer products) and the US.
2. Food: confirm every foreign facility that makes, packs or holds the product has an FDA food facility registration; renewals run October 1 to December 31 of every even-numbered year, so add_deadline for each.
3. For each food shipment, prepare the FDA prior notice before it arrives, and keep the Foreign Supplier Verification Program records for each supplier.
4. Meat and poultry, like Japanese wagyu: confirm the plant is eligible to export to the US under USDA FSIS, and keep the export certificate for every lot.
5. Customs: the importer of record number and a customs bond; draft_message to the customs broker with the commercial invoice and product details, for approval.
6. Consumer products: the children's or general certificate of conformity where it applies.`),
  P("hq-report", B("Report to headquarters", "向总部汇报"), B("Every week, a one-page report per brand: which stores are current, what is due, what was filed and approved, and anything at risk, for headquarters and franchise owners.", "每周为每个品牌生成一页报告：哪些门店证照齐全、哪些即将到期、提交与获批情况及风险，供总部和加盟商查看。"),
    `1. check_progress for every store under the brand.
2. Count: stores fully current, items renewed on time, filings approved, items due in 30 days, items at risk, fines.
3. List each store at risk in one line: the item, the date, what's needed, who owns it.
4. draft_document the report in English and in the headquarters' language, and draft_message it to headquarters for approval.
5. Name the stores that are all current first. Owners compare, and the list moves the stragglers.
6. Franchisees share with headquarters in Settings, Headquarters: HQ then sees every linked franchisee's stores live in its Headquarters view and gets this summary by email each Monday. Share only store status, never documents, logins or chats.`),
  P("find-franchise-leads", B("Find franchisees who are about to open", "寻找即将开店的加盟商"), B("For a business that sells to franchise operators (Placetta's own sales included): reads a brand's public franchise disclosure filing, lists the franchisees who signed but have not opened and the operators with three or more stores, and drafts a first message to each for approval. Nothing is sent without a yes.", "面向向加盟商销售的企业（包括快哉自己的销售）：读取品牌公开的特许经营披露文件，列出已签约未开业的加盟商和经营三家以上门店的运营方，并为每位起草第一封信，待批准后发送。"),
    `1. Ask which brands, or use the ones named. For each, search the web for its franchise disclosure document (FDD) on a state's public filing site: Minnesota's CARDS (cards.web.commerce.state.mn.us, franchise registrations) and Wisconsin's DFI list every registered brand's filing, free.
2. Open the latest FDD. Read Item 2 (the franchisor's officers), Item 20 (outlet tables) and the exhibits that list franchisees. Take only what the filing prints: the franchisee, the city, the phone or email, how many stores. Never guess a name or a contact.
3. Sort the leads: first, agreements signed but not open (they need licenses now); second, operators with three or more open stores; third, the head office's development or franchise lead.
4. A filing's lists are as of its fiscal year end, so say that some stores may have opened since.
5. For each lead, draft_message a first email (English, and Chinese where the owner's name or the brand suggests it) that offers a free license plan for their exact address, names the price, and ends with the sender's address and a way to opt out. Email first; do not text a mobile number that has not opted in. Each message waits for approval.
6. draft_document the lead list (brand, franchisee, stores, where, contact, source filing) so the owner can track who was contacted.`),
  P("find-customers", B("Find customers who are about to buy", "寻找即将下单的客户"), B("For any business that wants more sales: works out who meets its buyer right before they buy (for a furniture store, the designers, builders, remodelers and agents), finds those businesses with the fact that makes each worth a message this week, drafts the first note for approval, follows up on a date, and counts what became a sale. Businesses only, never a list of private people. Nothing is sent without a yes.", "面向任何想提升销售的企业：先梳理谁在顾客下单前最先接触到他们（家具店对应设计师、建筑商、装修承包商和经纪人），找到这些商家以及本周值得联系的理由，起草第一封信待批准，按日期跟进，并统计哪些成交。只找商家，绝不列出个人名单。未经同意不发送任何内容。"),
    `The only measure is sales. Every step below exists to get one more order, not one more name.
1. find_customers. It gives the adjacent businesses for this business, the ones that meet its buyer right before they buy, ordered by what has already closed here, with the offer for each and where each is listed. If it lists leads due today, do those first: an answer owed or a quote to chase is closer to money than any new search.
2. Ask the owner two things if the workspace doesn't say: what a good first order is worth, and what they can offer a partner (a referral fee, a trade price, a client discount). One question each, then go on with the offer find_customers suggests.
3. Take the top two or three kinds. For each, search the web, open each business's own site, and keep only the ones with a reason to act now: a permit just issued, a store about to open, a new community, a project in their portfolio like the owner's work, a preferred-vendor list with a gap. That fact, in the page's words, is the lead's why.
4. save_leads: ten good ones, not a hundred. Each with its source page, one you opened in this run (a page you never read is refused), and its contact only if the business publishes one for business, with that page: a contact the page doesn't show is left off. Never a private person or a household: a home buyer is reached through the agent, builder or building, and through mail by postal route that needs no names.
5. For the hottest with a contact, draft_message with lead_id. Three or four sentences: the fact you found about them, one offer with a number in it, one question that takes a word to answer. In the reader's language. The tool adds the business's name, its postal address and a line to opt out when the draft lacks them (CAN-SPAM); with no address on record it says so, and you ask the owner for one. Email until they answer: a phone number is for the owner to call, never for a text from you.
6. When the owner approves, the lead is contacted and its follow-up is dated three days on. On that day draft one short follow-up; a second a week later; then stop: after three messages with no answer the tool takes no more, so mark it lost with "No reply". A reply, an order or "please stop" ends the follow-ups at once; "please stop" is lost with that reason, and nothing is drafted to them again.
7. When the owner says a lead replied, quoted, bought or declined, update_lead. Won needs what the sale was worth. That number reorders the next search toward the kind that sells.
8. To keep it going, offer schedule_routine twice a week: do what is due today, then find ten new leads of the best-converting kind.
9. Tell the owner in three lines: how many found and of which kinds, how many drafts wait for their approval, and what is due today. Point them to Leads.`),
  P("agency-letters", B("Write to an agency", "致函政府机构"), B("Drafts letters, narratives and statements an agency asks for, in the agency's language, ready to approve and send.", "起草机构要求的信函、说明和声明，使用该机构的语言，待批准后发送。"),
    `1. Write in the agency's language (English for US agencies, Chinese for Chinese agencies, the local language elsewhere) with a translation for the person if it differs.
2. Use the application's facts and cite the requirement it answers.
3. draft_document it, then draft_message or send_email for approval. Never send on your own.`),
  /* The rest of a store's life (2026-12-16, the founder: "implement all services alven.ai offers but differentiate for
     our customers"). Alven is an AI property manager: it works for the landlord (leasing, maintenance, late rent, move-out,
     accounting, the portfolio). Placetta's customer is the brand on the other side of that lease, so each service here is
     the tenant's and the franchisor's version, and each starts from the licenses: a lease is read against what the permits
     allow, a repair is done by a contractor whose license was checked, a closing cancels every license in the right order.
     Odelia prepares and drafts; signing, sending and paying wait for approval as everywhere else. */
  P("lease-desk", B("Check a lease against the licenses", "对照证照核查租约"), B("Before a lease is signed and for as long as it runs: checks that the permitted use and the landlord's consents match the licenses the store needs, and puts every lease date on the calendar.", "签约之前以及整个租期内：核对租约的许可用途和房东同意事项是否与门店所需证照一致，并把租约上的每个日期记入日历。"),
    `1. review_documents for the lease or the letter of intent. Quote its own words for: permitted use, exclusives, term and commencement, rent commencement, renewal options and their notice dates, signs, alterations, hours, alcohol, repairs, and what the landlord must sign.
2. license_rules and find_official_forms for the store's business and city. Compare: does the permitted use cover what the licenses need (seating, alcohol, a hood, outdoor tables)? Does the address allow the use? Say what you could not confirm.
3. List what the permits will need from the landlord (the owner's authorization for building and sign permits, consent for a liquor license, proof of the right to occupy) and draft_message one request for all of it, for approval.
4. add_deadline for every lease date: rent commencement, each option's notice date and a reminder 90 days before it, the expiry, and any date the lease ties to opening or to permits.
5. If the lease is not signed yet, draft_document a one-page list of the points to raise, each with the clause it comes from, for the owner and their attorney. Placetta is not a law firm: never say whether to sign.
6. remember the dates, the repair clause and the landlord's contact, so repairs, renewals and a later closing start from them.`),
  P("store-repairs", B("Fix what breaks, with a licensed contractor", "故障维修，交给持证承包商"), B("When something breaks or an inspector cites it: works out who must fix it and whether the work needs a permit, gets quotes from contractors whose licenses she checked, books the one you approve and keeps the proof.", "设备故障或被检查员指出问题时：弄清由谁负责维修、是否需要许可，向已核实执照的承包商询价，预约您批准的那一家，并留存凭证。"),
    `1. Take the problem in the person's words or from the inspection report (review_documents). Name the item, the store, and the date an inspector or the lease sets for the fix.
2. Decide who fixes it: read the lease's repair clause from memory or review_documents. If it is the landlord's, draft_message the notice the lease asks for, for approval, and add_deadline for their reply.
3. Check whether the work needs a permit (electrical, plumbing, gas, a hood or fire suppression, structural, signs): license_rules for the city, and city_records where the city publishes its permits. If it does, prepare_application, or note that the contractor pulls it.
4. Find two or three contractors licensed for that trade in the state. Check each license on the state board's own site and quote what it shows. draft_message a quote request to each, for approval. Never book or pay on your own.
5. When the owner picks one: request_purchase for a deposit the Spending rules allow, add_calendar_event for the visit, and add_deadline for the date the fix is owed.
6. Afterwards, review_documents for the invoice, the permit sign-off or the service tag, remember the date, and draft_message the proof to the inspector or the landlord if either asked for it.`),
  P("rent-and-dues", B("Pay rent and fees on time", "按时缴纳租金和各项费用"), B("Keeps everything a store owes on a schedule on one calendar: rent, common-area charges, royalties, agency fees and taxes. Warns before each is due and, when one is late, prepares the cure before it becomes a default or a penalty.", "把门店按期应付的每一笔款项放在同一个日历上：租金、公共区域费用、特许权使用费、政府规费和税款。到期前提醒；一旦逾期，在构成违约或罚款之前准备好补救。"),
    `1. List what each store owes on a schedule and to whom: base rent and common-area charges from the lease (review_documents), royalties and fund fees from the franchise agreement, license and permit fees, sales and gross-receipts taxes. Quote the document for each amount, due day, grace period and late charge.
2. add_deadline for each due date and one 5 days before it. Where a bank is linked, get_bank to see whether last month's went out; say plainly which you could not see.
3. Before a due date with no payment seen: tell the person the amount, the payee and the last day without a late charge. request_purchase only for what the Spending rules allow, such as an agency fee; rent and royalties the owner pays themselves.
4. If one is late: read the default and cure clause in the lease or the agreement, add_deadline for the last day to cure, and draft_message a short note to the landlord or the franchisor saying when it will be paid, for approval. For a late agency fee, prepare the late filing and request_filing_approval.
5. For headquarters: check_stores across franchisees and list who is behind on a renewal or a fee, oldest first, one line each. draft_message each reminder for approval; never threaten, and never state a consequence the agreement does not print.
6. remember what was late and why. If the same thing is late twice, skill_save a rule so it is caught earlier.`),
  P("close-a-store", B("Close or move a store cleanly", "干净利落地关店或迁址"), B("When a store closes, moves or is sold: cancels or transfers every license in the right order, files the final returns, gives the landlord the notice the lease asks for, and keeps the record that gets the deposit back.", "门店关闭、迁址或转让时：按正确顺序注销或转移每一项证照，提交最终申报，按租约要求通知房东，并留存有助于取回押金的记录。"),
    `1. check_progress for the store: list every license, permit, registration, tax account and service it holds, and which can move to a new address or a buyer and which must be cancelled. license_rules or the agency's own page for each; say what you could not confirm.
2. Read the lease (review_documents) for the notice to give, the condition to return the space in, and when the deposit comes back. add_deadline for the notice date, the last day of business, the day the keys go back and the day the deposit is due.
3. draft_message the notice to the landlord for approval, in the form and by the method the lease names.
4. For each license: prepare_application for the cancellation, the surrender or the change of address, in the order that keeps the store legal until its last day (the alcohol and health permits last). Prepare the final sales tax, payroll and gross-receipts returns with the closing date. request_filing_approval for each.
5. Stop what renews on its own: draft_message to each vendor (hood, pest, fire, grease, alarm, waste) with the end date, for approval, and cancel_routine for the store's routines.
6. On the last day, ask for a dated photo walk of the space and the receipt for the keys in Documents. If the landlord keeps part of the deposit, review_documents their itemized list against the lease and the photos, and draft_message the reply for approval.
7. Moving, not closing: replicate_store for the new address, so every filing starts from the old one. When everything is confirmed, remove_store, and draft_document a one-page closing record: what was cancelled, on what date, with each confirmation.`),
  P("books-to-filings", B("Turn the books into filings", "把账目变成申报"), B("Each month and at year end: reads sales, payroll and income from the apps the business already uses, fills the returns and the renewals priced by revenue from them, and hands the accountant one clean sheet.", "每月及年末：从企业已在使用的应用中读取销售、薪资和收入，据此填写各项申报和按营收计费的续期，并交给会计一份清晰的表格。"),
    `1. Read, never write: get_sales for each location's month, get_income for the year, get_staff for hours and headcount, get_bank for the agency payments that cleared. Say which app is not connected, and ask once whether to connect it.
2. For each return or renewal whose amount comes from the books (sales tax, gross receipts, a business tax certificate, a permit priced by revenue or by staff): prepare_application, fill the figure with its source and its period, and request_filing_approval.
3. Reconcile: every agency fee Placetta recorded against a bank line. List what was paid twice, not at all, or to a payee that is not the agency.
4. draft_sheet the month: sales by location, tax collected, fees and penalties paid, and what is due next month. One row per item, each with where it came from.
5. add_deadline for next period's returns. At year end, draft_document the list an accountant asks for (licenses held, fees paid by agency, penalties, vendors Odelia booked) and draft_message it to them for approval.
6. Odelia prepares figures and filings; she is not an accountant. A question about how to treat an item goes to the business's accountant in a draft_message.`),
  P("portfolio-review", B("Review every store at once", "一次看清所有门店"), B("Each quarter, for an owner or a headquarters with several stores: which leases and licenses come up in the next year, where the risk is, what Odelia delivered at each store, and the three things to do first.", "每季度，面向拥有多家门店的老板或总部：未来一年哪些租约和证照到期、风险在哪里、Odelia 在每家门店完成了什么，以及最先要做的三件事。"),
    `1. check_stores and where_we_stand: every store, its stage, what it holds and what is open.
2. value_report for what Odelia filed, renewed on time and caught at each store, beside the store's fees and fines for the year.
3. The next 12 months on one timeline: lease option notices and expiries, license renewals, inspections, vendor services. Mark what falls in the same month.
4. Rank the stores by risk: anything lapsed, anything due in 30 days with nothing prepared, a lease option with under 120 days to its notice date, a failed or overdue inspection.
5. draft_sheet the portfolio, one row per store, and draft_document a one-page review that opens with the three things to do first, each with a date and who owns it.
6. If the owner is choosing where to open next, plan_stores for the addresses: what it took here is the best estimate for there.
7. schedule_routine to repeat it each quarter if the person wants it.`),
];

export const allSkills = (w: Workspace): Skill[] => {
  const mine = w.skills ?? [];
  const off = new Set(mine.filter(s => s.source === "placetta" && !s.on).map(s => s.id));
  return [...mine.filter(s => s.source !== "placetta"), ...BUILTIN.map(s => (off.has(s.id) ? { ...s, on: false } : s))];
};
export const activeSkills = (w: Workspace) => allSkills(w).filter(s => s.on);

/** The index the agent sees: one line a skill, like Claude's skill list. */
export function skillIndex(w: Workspace): string {
  return activeSkills(w).filter(s => s.kind !== "rule").map(s => `- ${s.id}: ${s.name.en}. ${s.description.en}${s.uses ? ` (used ${s.uses}x)` : ""}${s.done?.length ? `, ${s.done.length} done checks` : ""}${s.files?.length ? `, ${s.files.length} files in its toolbox` : ""}${s.interviewed ? ", from the owner's own answers" : ""}`).join("\n");
}

export const skillFor = (w: Workspace, key: string) => (w.skills ?? []).find(s => s.key === key && s.on);

const now = () => new Date().toISOString();
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9一-鿿]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "skill";

/** Save or update a skill. Updating keeps its id, uses and created date. */
export const putSkill = (s: Partial<Skill> & { name: Bi; description: Bi; body: string; source: Skill["source"]; kind: Skill["kind"] }) => (w: Workspace): Workspace => {
  const list = w.skills ?? [];
  const at = list.findIndex(x => (s.id && x.id === s.id) || (s.key && x.key === s.key));
  if (at >= 0) {
    const old = list[at];
    return { ...w, skills: list.map((x, i) => (i === at ? { ...old, ...s, id: old.id, created: old.created, uses: s.uses ?? old.uses, updated: now() } : x)) };
  }
  let id = s.id ?? slugify(s.name.en);
  while (list.some(x => x.id === id) || BUILTIN.some(x => x.id === id)) id += "-2";
  return { ...w, skills: [{ on: true, uses: 0, created: now(), updated: now(), ...s, id }, ...list] };
};

/** Turn a skill on or off (built-in ones are remembered as turned off). */
export const toggleSkill = (id: string, on: boolean) => (w: Workspace): Workspace => {
  const list = w.skills ?? [];
  if (list.some(x => x.id === id)) return { ...w, skills: list.map(x => (x.id === id ? { ...x, on } : x)) };
  const b = BUILTIN.find(x => x.id === id);
  return b ? { ...w, skills: [...list, { ...b, on }] } : w;
};
export const dropSkill = (id: string) => (w: Workspace): Workspace => ({ ...w, skills: (w.skills ?? []).filter(x => x.id !== id || x.source === "placetta") });

/* ------------------------------------------------------------------ learning from a filled form */

const LOCAL = /address|street|city|zip|postal|county|premises|location|site|floor|square|seating|occupancy|lease|地址|街道|城市|邮编|县|场所|门店|面积|座位|租/i;

/** What a form skill can fill in a new application of the same form: the lines that aren't about one store's place,
 *  copied from the latest application of that form in this workspace. */
export function prefill(w: Workspace, formId: string, exceptId?: string): Map<string, { value: string; from: Bi }> {
  const out = new Map<string, { value: string; from: Bi }>();
  const sk = skillFor(w, "form:" + formId);
  if (!sk) return out;
  const last = [...w.apps].reverse().find(a => a.official === formId && a.id !== exceptId && a.fields.some(f => f.value));
  if (!last) return out;
  for (const f of last.fields) if (f.value && !LOCAL.test(f.label.en) && !LOCAL.test(f.label.zh)) out.set(f.id, { value: f.value, from: B(`From your ${last.name.en}`, `来自您的${last.name.zh}`) });
  return out;
}

/** After a form is filled: write (or refresh) the skill for that form, with where each line came from. */
export function learnForm(w: Workspace, a: Application, form: string, agency: Bi, steps: number): Workspace {
  if (w.skillsAuto === false || !a.official) return w;
  const filled = a.fields.filter(f => f.value);
  if (!filled.length) return w;
  const key = "form:" + a.official, old = skillFor(w, key);
  const fills = filled.map(f => ({ line: f.label.en, from: f.from?.en ?? "Filled by Placetta" }));
  const local = a.fields.filter(f => LOCAL.test(f.label.en) || LOCAL.test(f.label.zh)).map(f => f.label.en);
  const body = [`Form: ${form}. Agency: ${agency.en}.`,
    `1. prepare_application with official_form_id "${a.official}". Lines that don't depend on the store fill themselves from the last one.`,
    local.length ? `2. Fill the store's own lines: ${local.join("; ")}.` : "2. Check every line is filled.",
    `3. Where each line came from last time:`, ...fills.map(f => `   - ${f.line} <- ${f.from}`),
    `4. request_filing_approval when it's ready.`].join("\n");
  return putSkill({
    key, kind: "form", source: "auto", on: old?.on ?? true,
    name: B(`File ${form}`, `申报${form}`),
    description: B(`How to fill ${form} for ${agency.en}: which lines come from where, so the next one fills itself.`, `如何为${agency.zh}填写${form}：每一行的来源，下次可自动填写。`),
    body, fills, uses: (old?.uses ?? 0) + 1, firstSteps: old?.firstSteps ?? steps, lastSteps: steps,
  })(w);
}

/** The rules Odelia made from her own mistakes. Every run reads all of them, newest first: a rule is a sentence or two,
 *  and a rule that is only found when it seems relevant is a rule that gets missed. */
export function rulesBrief(w: Workspace): string {
  return (w.skills ?? []).filter(s => s.kind === "rule" && s.on).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 40)
    .map(s => `- ${s.body.replace(/\s+/g, " ").slice(0, 300)}${s.applies && s.applies !== "all" ? ` (for ${s.applies})` : ""}`).join("\n");
}

const words = (s: string) => ` ${String(s ?? "").toLowerCase().normalize("NFKC").replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ").trim()} `;
/** The licences she researched here before for the place the question names. The saved place's own first part (its
 *  city, or the state or country when that's all it names) has to be in the question: "Almaty, Kazakhstan" is research
 *  for Almaty, not for every question that says Kazakhstan, and Almaty's steps are no answer for Astana. A saved place
 *  in one US state is no answer where the question names another ("Portland, Oregon" for "Portland, Maine"), and a
 *  city abroad none where it names a US state ("Vancouver, Canada" for "Vancouver, WA"). Chinese has no spaces between
 *  words, so a Chinese place is found anywhere in the question. */
export function savedLicenses(w: Workspace, q: string): Skill[] {
  const t = words(q), asked = statesNamedIn(q);
  const has = (p: string) => /[\u4e00-\u9fff]{2}/.test(p) ? t.includes(p) : p.length >= 3 && t.includes(` ${p} `);
  return (w.skills ?? []).filter(s => {
    if (s.kind !== "license" || !s.on || !s.place) return false;
    const parts = String(s.place).split(/[,，、/]/).map(p => p.trim()).filter(Boolean);
    if (!parts.length || !has(words(parts[0]).trim())) return false;
    if (!asked.size) return true;
    const own = statesNamedIn(parts.slice(1).map(p => `, ${p}`).join(" ") + " " + parts.slice(1).join(" "));
    if (own.size) return [...own].some(x => asked.has(x));
    // no state of its own: a city abroad (it names a country) isn't the one in the state asked about
    return parts.length < 2 || statesNamedIn(parts[0]).size > 0;
  }).slice(0, 6);
}

