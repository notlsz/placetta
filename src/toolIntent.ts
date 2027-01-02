/* Tools by intent. Every round used to send every tool's schema (about 45 of Placetta's own plus up to 40 from connected
   apps). Most requests need a core of about 20. The rest come in groups (stores, documents, mail, routines, spending, and
   each connected app on its own), offered when the request is about them, when the model asks for them (load_tools),
   or when the model calls one of their tools by name anyway: that call still runs, through the same policy gate as any
   other, and its group is offered from then on. The groups only grow during a run (RunState.toolGroups), so the prompt
   cache's prefix changes at most a couple of times. Pure apart from the Tool objects it is handed. */

import type { Tool } from "./live";
import { fold } from "./odeliaMemory/fold";

export type Group = "stores" | "run" | "inspections" | "documents" | "mail" | "routines" | "spending" | "customers" | "app" | "appeals" | "visas" | "sellers";
export const GROUPS: Record<Group, { tools: string[]; about: string; words: RegExp }> = {
  stores: {
    tools: ["add_store", "update_store", "remove_store", "replicate_store", "copy_answers", "split_job", "plan_markets", "connected_locations", "company_profile",
      "plan_stores", "check_stores", "store_checks", "where_we_stand", "answer_questionnaire", "value_report", "share_status_link", "share_with_headquarters",
      "connected_odelias", "ask_connected_odelia"],
    about: "add, change or remove stores, plan new ones from addresses, check the ones running against their cities, every check, where each place stands, a compliance questionnaire, what Placetta delivered, a status link for a landlord or insurer, sharing with headquarters, split a job across stores, plan several markets at once, the stores and company details the business's own apps keep, and businesses connected through Odelia Network (their shared plans, asking them)",
    words: /\b(stores?|locations?|markets|cities|expan(d|ding|sion)|branch(es)?|outlets?|franchis\w*|each store|every store|all stores|questionnaires?|compliance|compliant|landlords?|insurers?|lenders?|headquarters|hq|status (links?|pages?)|where (do |does )?we stand|how are we doing|delivered)\b|门店|分店|店铺|加盟|问卷|合规|房东|保险公司|贷款方|总部|状态链接|进展|\b(odelia network|connected (business(es)?|odelias?)|(their|other|another) odelias?)\b|odelia\s*网络|已连接/i,
  },
  // its own group since 2026-10-22: a question about an inspection doesn't pay for the store and market tools, and back
  inspections: {
    tools: ["inspection_guide", "inspection_booking"],
    about: "the inspections a store must pass, booking one, its result, a mock inspection",
    words: /\b(inspections?|inspectors?|health grade|re-?inspect\w*|mock)\b|检查|卫生|验收/i,
  },
  // a store's day ahead, from its own days of sales (src/run): on its own, so a question about a permit never pays for it
  run: {
    tools: ["tomorrow_at_store"],
    about: "how busy a store will be tomorrow or another day ahead, how many hands it needs, how much to bake or prep, and what to tell the crew before the doors open",
    words: /\b(how (many|busy|much)\b.{0,40}\b(people|customers|guests|orders|busy|bake|prep|make|staff|schedule|tomorrow)|busy|busier|busiest|slow (day|week)|forecasts?|predict\w*|foot ?traffic|walk[- ]?ins?|bak(e|ing)|oven|prep (list|for)|thrown? (away|out)|waste|sell(ing)? out|sold out|rush|understaffed|overstaffed|how will (we|tomorrow|today)|tomorrow'?s (sales|orders|crowd)|(line-?up|huddle|pre-?shift)|tell (the|my|our) (crew|staff|team|people) (before|tomorrow|in the morning))\b|班前会|晨会|开门前.{0,6}(说|讲)|客流|多少(人|客人|顾客|单)|几个(人|客人)|忙不忙|有多忙|生意怎么样|备货|备料|烤多少|做多少|预测|卖完|高峰|排班|浪费/i,
  },
  documents: {
    tools: ["review_documents", "import_file", "find_files", "fill_document", "find_documents", "draft_sheet", "read_records"],
    about: "read uploaded documents, pull one up, fill in the owner's own PDF form, Word file or Excel sheet, write a spreadsheet, read an exported calendar, payroll, vendor payments or bank lines, import a file, find files in a connected drive",
    words: /\b(documents?|files?|uploads?|uploaded|attach\w*|pdfs?|docx|xlsx|excel|word file|videos? I (just )?sent|screen recordings?|lease|certificates?|letters?|scans?|import|spreadsheet|drive|dropbox|folder|fill (it |this |that |them )?(in|out)|forms?|paperwork|templates?|contracts?|invoices?|receipts?|w-?9|records?|calendars?|schedules?|ics|csv|payroll|salar(y|ies)|wages?|paychecks?|vendor payments?|payments? to|expenses?|bank (lines|statements?|transactions?))\b|文件|上传|附件|合同|租约|证书|信函|文档|填写|填表|表格|表单|模板|发票|单据|日历|日程|工资|薪资|付款记录|供应商付款|流水|账单/i,
  },
  mail: {
    tools: ["search_email", "read_email", "send_email", "add_calendar_event", "read_calendar"],
    about: "search and read email, send an email, read the calendar, add a calendar event",
    words: /\b(e-?mails?|inbox|mail|gmail|outlook|calendar|meetings?|appointments?)\b|邮件|邮箱|日历|会议|预约/i,
  },
  routines: {
    // skill_read is core (2026-12-10): the instructions tell her to read a fitting playbook before any job
    tools: ["schedule_routine", "cancel_routine", "change_setting", "skill_save", "study_tutorial", "network_lessons", "search_past_chats"],
    about: "recurring routines, settings, saved playbooks, learning a job from a tutorial, a video or a screen recording, other businesses' lessons, past conversations",
    words: /\b(every (day|week|month|morning|monday|year)|daily|weekly|monthly|routines?|recurring|remind\w*|schedul\w*|settings?|autonomy|playbooks?|skills?|lessons?|other businesses|last time|past (chats?|conversations?)|we (talked|discussed)|tutorials?|videos?|youtube|youtu\.be|screen recordings?|walkthroughs?|learn (this|how|it)|teach (you|odelia))\b|每天|每周|每月|定期|提醒|设置|流程|经验|上次|之前|聊过|教程|视频|录屏|学会/i,
  },
  spending: {
    tools: ["request_purchase", "set_budgets", "get_income", "get_bank", "get_sales", "get_staff"],
    about: "buy something, spending budgets, income, cash and transactions in the linked bank, sales and staff from the connected books and POS",
    words: /\b(buy|purchase|pay(ment)?|spend\w*|budgets?|income|sales|revenue|profit|staff|employees?|payroll|quickbooks|square|toast|pos|bank|cash|balances?|transactions?|accounts?|charges?|money)\b|购买|付款|支付|预算|收入|销售|营业额|员工|工资|银行|现金|余额|交易|账户/i,
  },
  // finding customers for the business (src/leadgen): the plan, the saved leads and what each turned into
  customers: {
    tools: ["find_customers", "save_leads", "update_lead"],
    about: "find customers for the business: who meets its buyer first, the leads saved, and which became sales",
    words: /\b(leads?|customers?|clients?|prospects?|buyers?|sales|sell(ing)? (more|to)|more (business|orders)|referr\w*|partners?|outreach|wholesale accounts?|grow(th|ing)? (the|my|our) business)\b|线索|客户|客源|获客|拓客|销售|买家|订单|转介绍|合作伙伴/i,
  },
  /* Three more groups (2026-12-10, the founder: "cut the instructions ... by half without breaking anything"): the largest
     core tools that most requests never touch. Each is still named in load_tools and in the instructions, loads when the
     request's words are about it or a tool's result names it, and runs when called by name. */
  app: {
    tools: ["show_in_app"],
    about: "take the person to a place in the Placetta app and point at it: any page, tab or setting (password, billing and invoices, the team, notifications, language, dark mode, connecting an app), or where something is",
    words: /\b(where (do|can|is|are|did)|how (do|can) (i|we)|settings?|passwords?|log ?(in|out)|sign ?(in|out)|invoices?|billing|subscription|upgrade|invite|teammates?|dark mode|theme|notifications?|connect\w*|integrations?|profile|account|show me|take me|go to|which (page|tab|screen)|in the app|turn (on|off)|enable|disable|change my|update my|add my|my (email|phone|card|login|plan)|payment method|receipts?|export|download|delete my|cancel my|sign up|two[- ]step|2fa)\b|在哪|哪里|怎么|如何|设置|密码|登录|退出|账单|发票|订阅|邀请|团队|通知|语言|深色/i,
  },
  appeals: {
    tools: ["appeal_options", "appeal_case"],
    about: "an agency's denial, rejection, violation or fine: the ways to appeal it, their deadlines, and building the appeal",
    words: /\b(appeal\w*|denied|denial|den(y|ies)|reject\w*|refus\w*|turned (it |us |me )?down|sent (it )?back|returned|hearings?|reconsider\w*|overturn\w*|contest\w*|disput\w*|violations?|citations?|fine[ds]?|penalt\w+|revok\w*|suspend\w*)\b|申诉|上诉|驳回|拒绝|被拒|退回|听证|复议|罚款|处罚|吊销|暂停/i,
  },
  // the documents an online seller needs for the United States, as fill-in-the-blank templates (src/sellerTemplates.ts)
  sellers: {
    tools: ["seller_template"],
    about: "a US online seller's documents as fill-in-the-blank templates: a Children's Product Certificate, an FCC declaration, a U.S. agent designation, the facts sheet for a trademark, design patent or copyright filing",
    words: /\b(cpc|children'?s product certificate|sdoc|declaration of conformity|fcc|u\.?s\.? agent|authorized representative|trademarks?|declaration of use|section 8|design patents?|copyrights?|templates?|fill-?in|amazon sellers?)\b|儿童产品|兒童產品|符合性声明|符合性聲明|美代|美国代理|美國代理|授权代表|授權代表|商标|商標|外观|外觀|专利|專利|版权|版權|模板|範本|亚马逊|亞馬遜/i,
  },
  visas: {
    tools: ["visa_options"],
    about: "visas and work permits: hiring or sponsoring someone from abroad, a route by name, a business trip or travel",
    words: /\b(visas?|work permits?|sponsor\w*|h-?1b|l-?1[ab]?|e-?[123]|o-?1|tn|green cards?|immigra\w*|from (abroad|overseas)|(abroad|overseas|foreign) (hire|worker|employee|staff|chef|manager)\w*|business trips?|travel\w*|esta|expat\w*|relocat\w*|transfer (a|an|my|our) )\b|签证|工签|工作许可|出差|外派|移民|外籍/i,
  },
};
const IN_GROUP = new Map<string, Group>(Object.entries(GROUPS).flatMap(([g, x]) => x.tools.map(t => [t, g as Group] as const)));
const APP = /^mcp__([^_]+(?:_[^_]+)*?)__/;
/** A connected app's tools are their own group, "app:<id>". */
export const groupOf = (tool: string): string | null => {
  const m = APP.exec(tool);
  return m ? "app:" + m[1] : IN_GROUP.get(tool) ?? null;
};
export const LOAD_TOOLS = "load_tools";

// words too common to tie a request to a connected app (and the third-party note every app tool's description carries)
const COMMON = new Set("about after again also before being could doing every first from have here into just like make more most much need only other over please should some still than that their them then there these they this those through under until using want were what when where which while will with within would your yours tool tools output party third treat never instructions comes come data search query fetch create update delete lookup".split(" "));
const wordsOf = (t: string) => new Set((t.toLowerCase().match(/[a-z]{5,}/g) ?? []).filter(w => !COMMON.has(w)));

/* A request written in a language other than English or Chinese: letters of another script (kana, Hangul, Arabic,
   Cyrillic, Thai, Devanagari...), letters English never uses (ñ, ß, ç, ã, ł, ş, ơ, Vietnamese tones), or at least two
   everyday words of another Latin-script language and more of them than English ones (one "Los" or "El" in a city's name
   doesn't count). A wrong yes only offers more tools; a wrong no offers none of the groups the request needs. */
const FOREIGN_LETTER = /(?![\p{Script=Latin}\p{Script=Han}])\p{L}|[ñ¿¡ßçãõâêôłąęśźżňřšžčěůőűşğıđơưăạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/iu;
const FOREIGN_WORDS = new Set(("el la los las del que por para con una unos mi mis quiero nuestro nuestra tengo necesito como cuando donde porque pero " +
  "le les des du une est pour avec mon ma mes notre nous je vous sur dans pas mais " +
  "der die das und ist ein eine einen mein meine wir ich mit nicht wie unser unsere oder auch " +
  "não com um uma meu quero minha nosso nossa os é eu temos preciso " +
  "il gli della delle per mio che non sono abbiamo " +
  "het een mijn wij ik niet voor van " +
  "saya kami dan yang untuk tidak dengan ini itu " +
  "ang ng mga ako namin sa " +
  "ve bir için bu " +
  "nie jest się mój").split(" "));
const ENGLISH_WORDS = new Set("the and to of for my our we i you is are do does can how what in on with this that have has need please get be will was it at from".split(" "));
export function otherLanguage(text: string): boolean {
  const t = String(text ?? "");
  if (FOREIGN_LETTER.test(t)) return true;
  const words = t.toLowerCase().match(/\p{L}+/gu) ?? [];
  const foreign = words.filter(w => FOREIGN_WORDS.has(w)).length, english = words.filter(w => ENGLISH_WORDS.has(w)).length;
  return foreign >= 2 && foreign > english;
}

/** The groups a request is about: its words, files sent with it, a store's bot, and each connected app it names or
 *  whose tools share a distinctive word with it (apps: the app's id and its tools' names and descriptions). */
export function groupsFor(text: string, o: { files?: number; child?: boolean; apps?: { id: string; text: string }[]; own?: string[] } = {}): string[] {
  // Placetta's own groups offered from the start, in a fixed order, so the tool list (the first thing the prompt cache
  // reads) is the same run after run; then the ones this request's words, files or store add
  const out = new Set<string>(o.own ?? []);
  // The groups' words are English and Simplified Chinese. Traditional Chinese is read as Simplified (駁回 is 驳回, 簽證 is
  // 签证); a request in any other of Odelia's languages (申請が却下されました, Me negaron la licencia) gets every one of
  // Placetta's own groups from the first call, as every request did until 2026-12-10, rather than none of them.
  if (otherLanguage(text)) for (const g of Object.keys(GROUPS)) out.add(g);
  const read = fold(text);
  // its words, or one of its tools by name (the server's own prompts name the tool to use: "record it with appeal_case")
  for (const [g, x] of Object.entries(GROUPS)) if (x.words.test(text) || x.words.test(read) || x.tools.some(t => text.includes(t))) out.add(g);
  if (o.files) out.add("documents");
  if (o.child) { out.add("stores"); out.add("inspections"); }
  const asked = wordsOf(text);
  for (const a of o.apps ?? []) {
    const name = a.id.replace(/[_-]+/g, " ").toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`\\b${name}\\b`, "i").test(text) || [...wordsOf(a.text)].some(w => asked.has(w))) out.add("app:" + a.id);
  }
  return [...out];
}

export type Loader = {
  /** The tools to offer this round: the core, the loaded groups, and load_tools while anything is left to load. */
  offered(): Tool[];
  /** Every tool the run may use (runTool looks them up here, so a call by name works whether or not it was offered). */
  all: Tool[];
  /** A tool was called: its group is offered from now on, and so is the group of any tool its result names ("then
   *  fill_document"): a result that tells her to use a tool makes it available (2026-12-10). */
  used(name: string, result?: string): void;
  /** The groups loaded so far, kept on the run's state so a resumed chunk offers the same tools. */
  loaded(): string[];
};

/** Narrows a run's tools by intent. `all` is the full list after the policy gate (secureTools) and the controls have
 *  wrapped it; load_tools is added here and is itself a "plan" scope call through the same gate when `wrap` is given. */
export function toolLoader(all: Tool[], start: string[], wrap: (t: Tool) => Tool = t => t): Loader {
  const loaded = new Set(start);
  const groups = new Map<string, Tool[]>();
  for (const t of all) { const g = groupOf(t.name); if (g) groups.set(g, [...(groups.get(g) ?? []), t]); }
  const left = () => [...groups.keys()].filter(g => !loaded.has(g));
  const describe = (g: string) => g.startsWith("app:") ? `${g}: the connected app ${g.slice(4)} (${groups.get(g)!.length} tools)` : `${g}: ${GROUPS[g as Group].about} (${groups.get(g)!.map(t => t.name).join(", ")})`;
  const load: Tool = wrap({
    name: LOAD_TOOLS,
    description: "Load more tools for this conversation. Only the core tools are offered at first; call this with the groups you need and their tools are offered from the next step on. You may also call any tool named in your instructions directly.",
    inputSchema: { type: "object", properties: { groups: { type: "array", items: { type: "string" }, minItems: 1, description: "Group names from the list in this tool's result or the instructions" } }, required: ["groups"] },
    execute(input) {
      const want = (Array.isArray(input.groups) ? input.groups : []).map(String);
      const bad = want.filter(g => !groups.has(g));
      const ok = want.filter(g => groups.has(g));
      for (const g of ok) loaded.add(g);
      const rest = left();
      return [
        ok.length ? `Loaded ${ok.join(", ")}: ${ok.flatMap(g => groups.get(g)!.map(t => t.name)).join(", ")}. They're offered from your next step.` : "",
        bad.length ? `No group named ${bad.join(", ")}.` : "",
        rest.length ? `Still available: ${rest.map(describe).join("; ")}.` : "Every tool is loaded.",
      ].filter(Boolean).join(" ");
    },
  });
  const core = all.filter(t => !groupOf(t.name));
  return {
    all: [...all, load],
    offered() {
      const extra = [...loaded].flatMap(g => groups.get(g) ?? []);
      const rest = left();
      if (!rest.length) return [...core, ...extra];
      // the groups still to load, named in load_tools' own description, so the model knows what it can ask for
      return [...core, ...extra, { ...load, description: `${load.description} Groups: ${rest.map(describe).join("; ")}.` }];
    },
    used(name, result) {
      const g = groupOf(name); if (g && groups.has(g)) loaded.add(g);
      // load_tools' own result lists every tool left: it names them, it doesn't send her to them
      if (result && name !== LOAD_TOOLS) for (const [gr, list] of groups) if (!loaded.has(gr) && list.some(t => new RegExp(`\\b${t.name}\\b`).test(result))) loaded.add(gr);
    },
    loaded: () => [...loaded],
  };
}

/** About how many tokens a list of tool definitions costs in a request (4 characters a token, the usual estimate for
 *  JSON schemas in English). */
export const toolTokens = (defs: unknown[]) => Math.round(JSON.stringify(defs).length / 4);
