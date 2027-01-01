/* The instant lane: a question the official forms library answers on its own gets its answer with no model call.
   Production, Nov 2026 (agent_runs): a task took a median 9.4 s to its first words and 20.6 s to finish, at about
   $0.11, most of it the first call writing a 36,000-token prompt to a cold cache. A requirement question ("Do I need a
   seller's permit in California?", "How much is the San José business tax?") needs none of that: src/answer.ts already
   answers it from the agencies' own pages, with the page as its source, and says "not sure, here's who to ask" when
   the library doesn't have it. So:
     - the app shows that answer the moment the person asks (a draft, milliseconds, src/App.tsx), and
     - the server run ends on the same answer without calling a model (src/serverRun.ts), which is what's kept.
   The same goes for "What can you do?" and a bare hello: her own description of the job.
   Fail closed, like the answer itself: only a question (not a request to do something), only when the library is sure
   (a current quote from the agency's page), only on a fresh conversation turn with nothing attached. Anything else
   goes to the model as before. Deterministic: the same question gets the same answer, every time. Pure. */
import type { Bi } from "./bi";
import { groundedAnswer } from "./answer";
import type { Cite } from "./sources";
import type { Workspace } from "./model";
import { asksOwnStatus, ownStatus } from "./ownStatus";
import { asksVisa, visaAnswer } from "./visas";
import { asksMajor, majorAnswer } from "./licenses";
import { MAJOR_PLACE } from "./licenses/major";
import { LANGUAGES } from "./langs";
import { travelLane, type Go } from "./travel/trip";
import { openingPath } from "./smart";
import { ownPermit } from "./ownPermit";

/** kind: "about" her own description, "lookup" the library's answer, "status" the business's own standing. texts: the
 *  answer's paragraphs when it has more than one (text is the same words joined). */
export type Instant = { text: Bi; sources: Cite[]; forms: string[]; kind: "about" | "lookup" | "status" | "travel"; texts?: Bi[]; /** pages to go on with, already filled in */ go?: Go[]; /** the permit it is about, and what waits for their yes on it */ apps?: string[]; approvals?: string[] };

/** Work, not a question: the model's (prepare, file, fill, send, change something, compare, plan, a job to carry on). */
const WORK = /\b(file|prepare|fill|submit|apply for|send|email|draft|write|start|set up|register (us|me|the)|renew (it|them|the|our|my)|update|change|add|remove|upload|pay|book|schedule|call|text|compare|plan|map|open (a|another|our|my)|continue|carry on|go ahead|do it|approve|move|push (back|out|up)|postpone|delay|reschedule|set|cancel|delete|switch|mark|make (it|that|the))\b|\(job [^)]+\)|^\/|帮我|替我|改|调整|推迟|提前|延期|取消|删除|添加|新增|设(为|置|成)|请(准备|提交|填写|办理|申请|发送|更新|修改|添加|安排|预约)|准备好|去办|提交|填写|申报|续期一下|对比|规划|继续/i;
/** About this business's own filings ("my", "our", "status", "where are we"): the workspace's state, which the model reads. */
const MINE = /\b(my|our|we|us|status|progress|so far|still need|what'?s next|where (are|is|do) (we|things|it))\b|我的|我们|进度|还需要|还差|下一步|办到哪/i;

/** Something happened (a denial, a notice, a failed inspection, a change): a situation to work through, not a lookup. */
const EVENT = /\b(denied|denial|rejected|refused|notice|deficien|correction|appeal|protest|hearing|violation|citation|fine[ds]?|penalt|failed|expired|lapsed|late|overdue|received|letter|inspector|changed|moved|sold|closed|closing)\b|被拒|驳回|拒绝|通知|补正|整改|申诉|上诉|听证|违规|罚款|罚单|没通过|未通过|过期|逾期|收到|来信|变更|搬迁|转让|停业/i;
/** One sentence that asks: nothing before it and nothing after it. */
/** Who's asking, said first: "I'm a Chinese citizen. Do I need a visa for Japan?" is still one question. */
const INTRO = /^(?:i'?m|i am|we'?re|we are)\s+(?:an?\s+)?[^.!?。！？\n]{2,40}?\b(?:citizens?|residents?|nationals?|passport holders?)\b[^.!?。！？\n]{0,20}[.。]\s*|^我(?:们)?是[^。！？?\n]{1,15}(?:公民|居民|人|籍)[^。！？?\n]{0,6}。/i;
const oneQuestion = (q: string) => !/[.!?。！？；;]\s*\S/.test(q.replace(INTRO, "").replace(/\b(St|Ave|Blvd|Rd|Dr|Inc|Co|Ltd|No|U\.S|N\.Y|L\.A)\./gi, "$1"));

/** "What can you do?", "help", a bare hello: her own description of the job, which never changes. (In production
 *  "What can u do" cost a 36,000-token model call for five sentences.) */
const ABOUT = /^(hi|hello|hey|yo|help|what (else )?can (you|u) do( for (me|us))?( else)?|what else (do|can) (you|u) (do|help with)|what do (you|u) do|how (do|can) (you|u) help( (me|us))?|who are (you|u)|what are (you|u)|what is (this|odelia)|你好|您好|嗨|在吗|帮助|你还?(能|可以|会)(做|干|帮我做)(什么|些什么|啥)|你还?能做(什么|些什么|啥)|你是谁|怎么用|还?能帮我(做)?什么)[\s?？!！.。]*$/i;
const ABOUT_SAY: Bi = {
  en: "I get your stores' licenses, permits and registrations, and keep them current. I map what each store needs from the agencies' own pages, fill their forms from your documents, file after you approve, follow up with the agency, and track every renewal. Nothing is filed, paid or sent without you.\n\nTry \"What do I still need to open?\" or \"Prepare the next application.\"",
  zh: "我负责办好并维护门店的执照、许可和登记：根据各机构官网梳理每家门店需要办什么，用您的资料填好官方表格，经您批准后提交，跟进机构进度，并跟踪每一次续期。未经您同意，绝不提交、付款或发送。\n\n可以试试“开业还需要办什么？”或“准备下一份申请。”",
};

/** "What else can you do?" (production, 2026-12-09: 5.1 s for the model to say it): the other jobs she does in every
 *  workspace, none that needs a connection set up first. */
const ABOUT_MORE: Bi = {
  en: "Beyond licenses and permits: an EIN or ITIN on the IRS's own forms, a US trademark application you file in your own USPTO account, visa options for you or your staff, letters and answers to an agency, a status link that shows a landlord or an insurer your licenses are in order, a compliance questionnaire answered from your records, and customers found for the business, with the messages drafted for your approval. Nothing is filed, paid or sent without you.",
  zh: "除了执照和许可，我还能：用 IRS 官方表格办 EIN 或 ITIN；填好美国商标申请，由您用自己的 USPTO 账户提交；为您或员工梳理签证选项；起草给机构的信函和答复；准备状态链接，向房东或保险公司证明执照齐全；根据您的记录回答合规问卷；为您找客户，并起草消息供您批准。未经您同意，绝不提交、付款或发送。",
};

/* "How many languages does Odelia offer rn?" (production, 2026-12-09: 6.5 s to the first word, a model round and a
   show_in_app call to say it). The answer is the list she speaks (src/langs.ts), counted from it, so it can't drift
   from what Settings, Language offers. A language not on the list goes to the model, which says what it can. */
const LANGS_Q = /\b(how many|which|what) languages?\b|\blanguages? (do|does|can) (you|u|odelia|she|placetta)\b|\b(do|can|does) (you|u|odelia|she) (speak|write in|talk in|reply in|understand)\b|几种语言|多少种语言|哪些语言|什么语言|支持.{0,6}语言|会说.{0,6}(语|话)|会讲.{0,6}(语|话)/i;
const SPEAKS = /\b(?:speak|write in|talk in|reply in|understand)\s+([a-z][a-z ()-]{2,30}?)\s*[?.!]*$/i;
/* Bug hunt, 2026-12-10: "what language" is also asked about the business's own things ("What language should my menu
   be in?", "Which languages does the health department accept?", "菜单需要用什么语言？"), and "do you understand?" or "can
   you reply in 2 days?" names no language at all; each got her list of 35. Her list answers only a question put to her
   (you, Odelia, the app) or about what is available, that names no thing of the business's or an agency's, and that
   speaks of languages or names one. */
const TO_HER = /\b(you|u|odelia|she|placetta|the app)\b|(available|supported|offered)\b|你|您|odelia|placetta|应用|app|软件|界面|系统/i;
const THEIRS = /\b(menus?|signs?|signage|labels?|packag\w*|applications?|forms?|permits?|licen[cs]es?|filings?|documents?|contracts?|leases?|notices?|postings?|posters?|receipts?|invoices?|website|staff|employees?|workers?|managers?|training|tests?|exams?|courses?|classes|inspect\w*|agenc\w*|departments?|city|county|state|irs|uscis|court|hearing|customers?|clients?|guests?|landlord|interpreter|translat\w*)\b|菜单|招牌|标识|标签|包装|申请|表格|许可|执照|牌照|证书|文件|合同|租约|通知|收据|发票|网站|员工|店员|培训|考试|课程|检查|机构|部门|政府|法院|听证|顾客|客人|客户|房东|翻译/i;
const LANG_WORD = /\blanguages?\b|语言|(语|话|文)(吗|呢|[?？])?$/i;
function languagesAnswer(q: string): Bi | null {
  if (!TO_HER.test(q) || THEIRS.test(q)) return null;
  const own = LANGUAGES.filter(l => /^(en|zh)/.test(l.code)).length, n = LANGUAGES.length;
  const named = SPEAKS.exec(q)?.[1]?.trim().toLowerCase();
  if (!LANG_WORD.test(q) && !(named && (/^(chinese|english|mandarin|cantonese)$/.test(named) || LANGUAGES.some(l => l.en.toLowerCase().startsWith(named) || l.native.toLowerCase().startsWith(named))))) return null;
  if (named && !/^(chinese|english|mandarin|cantonese)$/.test(named)) {
    const hits = LANGUAGES.filter(l => l.en.toLowerCase().startsWith(named) || l.native.toLowerCase().startsWith(named));
    if (!hits.length) return null;   // not on the list: the model says what it can
    return { en: `Yes: ${hits.map(h => h.en).join(" and ")}, ${hits.length === 1 ? "one" : hits.length === 2 ? "two" : hits.length} of the ${n} languages I write and speak. Pick ${hits.length === 1 ? "it" : "one"} in Settings, Language, and the app's screens switch to it too.`,
      zh: `可以：${hits.map(h => h.native).join("、")}是我能读写和交谈的 ${n} 种语言之一。在“设置 → 语言”中选择后，应用界面也会切换。` };
  }
  return {
    en: `${n} languages: ${LANGUAGES.map(l => l.en).join(", ")}. I write and speak all of them. The app's screens are written in English and Chinese and translated on the page into the other ${n - own}. Pick yours in Settings, Language.`,
    zh: `${n} 种语言：${LANGUAGES.map(l => l.native).join("、")}。我都能读写和交谈。应用界面以英文和中文编写，其余 ${n - own} 种在页面上翻译显示。在“设置 → 语言”中选择。`,
  };
}

/* "What do I still need to open?", "When do we open?", "还需要办什么": the most asked question of all, and its answer is
   already in the workspace. Home shows it; src/ownStatus.ts says it from the same functions (the to-do list, the
   opening estimate), so the words can't disagree with the screens, and no model is called. Fail closed:
     - only with the workspace in hand, and only when every store it speaks for has permits mapped (strict);
     - never a question that names one permit ("what's left on the health permit?"): the general list is a worse
       answer to that than the model's, which reads that application;
     - never "why" or "how": those want an explanation, not the standing. */
const WHY = /\b(why|how come|how do|how can|how should|explain|what happened|what went)\b|为什么|为何|怎么(会|办|回事)|如何/i;
const GENERIC = new Set(["permit", "permits", "license", "licence", "licenses", "licences", "application", "applications", "registration", "certificate", "business", "city", "county", "state", "department", "public", "general", "store", "retail", "annual", "form", "with", "from", "your", "that", "this", "need", "still", "open", "opening", "when", "what", "have", "does", "will", "left", "next"]);
const words = (t: string) => t.toLowerCase().split(/[^a-z]+/).filter(x => x.length > 3 && !GENERIC.has(x));
/** Does the question name one of the business's permits? Words a store's own name or address has don't count ("San
 *  Jose" is in the store and in "San Jose business tax certificate" alike). */
const ONE_PERMIT = /\b(permit|licen[cs]e|certificate|registration|application|filing|inspection|plan check|plan review|form|ein|llc|insurance)\b/i;
function namesPermit(w: Workspace, q: string): boolean {
  // one permit in the singular ("the business license", "a seller's permit") is a question about that one; "my
  // permits" and "which licenses" are about all of them
  if (ONE_PERMIT.test(q)) return true;
  const place = new Set((w.stores ?? []).flatMap(s => [...words(s.name.en), ...words(s.address ?? "")]));
  const asked = new Set(words(q));
  const zhStem = (n: string) => n.replace(/[（(].*$/, "").replace(/(申请|登记|许可证|许可|执照|证书|证)$/, "");
  return w.apps.some(a => words(a.name.en).some(x => !place.has(x) && asked.has(x)) || (zhStem(a.name.zh).length >= 2 && q.includes(zhStem(a.name.zh))));
}
/** It asks: a question mark, or a question's opening word. "把开业日期改到 4 月 15 日。" and "Move our opening date to April 15."
 *  name the opening date too, and they are orders (the dry evaluation caught the first one being answered with the
 *  standing, 2026-12-01). */
const ASKS = /[?？]\s*$|^(what|when|where|which|how (many|much|long|far|soon)|do|does|did|is|are|am|can|could|will|would|should|have|has)\b|吗|呢|什么|哪|几时|多少|何时|多久|还(需要|差|要|有)|剩下/i;
/** A visa question the list of routes doesn't answer: it turns on the person's own case. */
const VISA_NUANCE = /\b(if|but|without|although|eligible|eligibility|qualif\w*|denied|refus\w*|expir\w*|chang\w*|switch\w*|transfer\w*|extend\w*|renew\w*|spouse|wife|husband|child(ren)?|family|dependents?|green card|permanent|citizenship|overstay\w*|status)\b|如果|但是|没有|是否符合|被拒|过期|转|延期|续签|配偶|家属|子女|绿卡|永居|入籍/i;
function statusLane(q: string, w: Workspace, today: string): Instant | null {
  if (!asksOwnStatus(q) || !ASKS.test(q) || WHY.test(q) || !w.apps?.length || namesPermit(w, q)) return null;
  let s: ReturnType<typeof ownStatus> = null;
  try { s = ownStatus(w, q, today, { strict: true }); } catch { return null; }
  if (!s || !s.text.length) return null;
  return { kind: "status", text: { en: s.text.map(t => t.en).join("\n\n"), zh: s.text.map(t => t.zh).join("\n\n") }, texts: s.text, sources: [], forms: [] };
}

/** The library's own answer to a requirement question, the workspace's own answer to "what's left", or null when the
 *  model should take it. ws: the business's workspace, for the status answer (without it only lookups are answered). */
export function instantLane(text: string, o: { home?: string; today?: string; files?: number; turns?: number; ws?: Workspace } = {}): Instant | null {
  const q = (text ?? "").trim();
  if (!q || q.length > 220 || /\n/.test(q)) return null;         // one short question
  if ((o.files ?? 0) > 0) return null;                            // something attached is for the model to read
  if (ABOUT.test(q)) return { kind: "about", text: /\belse\b|还/.test(q) ? ABOUT_MORE : ABOUT_SAY, sources: [], forms: [] };
  if (LANGS_Q.test(q) && oneQuestion(q) && !WORK.test(q)) { const said = languagesAnswer(q); if (said) return { kind: "about", text: said, sources: [], forms: [] }; }
  // "Find a hotel near the San Jose store for the inspection", "flights from Shanghai on March 9": the store, its dates and
  // its airport are known here, so the travel page opens with the search in it (src/travel/trip.ts). Nothing is booked by it
  if (o.ws && oneQuestion(q)) { const t = travelLane(q, o.ws, o.today ?? new Date().toISOString().slice(0, 10), s => { try { return openingPath(s, o.ws!, o.today ?? new Date().toISOString().slice(0, 10)).landing ?? s.plannedOpen; } catch { return undefined; } }); if (t) return { kind: "travel", text: t.text, sources: [], forms: [], go: t.go }; }
  // one of their own permits by name ("Where's the health permit?", "Did you file the sign permit?"): its record (src/ownPermit.ts).
  // Before the words that mean work or news are looked for: "did you file it" has one of them and asks for nothing to be done
  if (o.ws?.apps?.length) { let p: ReturnType<typeof ownPermit> = null; try { p = ownPermit(o.ws, q, o.today ?? new Date().toISOString().slice(0, 10)); } catch { /* the model takes it */ } if (p) return { kind: "status", text: { en: p.text.map(t => t.en).join("\n\n"), zh: p.text.map(t => t.zh).join("\n\n") }, texts: p.text, sources: p.sources, forms: [], apps: [p.app], approvals: p.approvals }; }
  // "Do I need a licence to open a milk tea shop in Shenzhen?" names opening a shop, which in a US city is a plan for the
  // model to build; abroad it is a licence question the library answers in a millisecond instead of about 13 seconds.
  // Only "open a" is let through: "prepare", "file" or "apply for" still go to the model, which does the work.
  const abroad = MAJOR_PLACE.some(([, re]) => re.test(q)) && /licen[cs]e|permit|regist|\bneed\b|执照|執照|牌照|许可|許可|登记|登記|需要什么|需要甚麼|要什么|要甚麼/i.test(q);
  if (!oneQuestion(q) || EVENT.test(q) || WORK.test(abroad ? q.replace(/\bopen (a|another)\b/gi, "") : q)) return null;
  // A plain question about a high-cost regulated license (a money transmitter, an FDA registration): its sentence from
  // the regulation, and what the library doesn't cover yet (src/licenses). Not a visa question that happens to name one.
  if (asksMajor(q) && !asksVisa(q) && ASKS.test(q) && !MINE.test(q) && !asksOwnStatus(q) && !/\b(left|why|status)\b|还差|还需要|为什么|进度|怎么了/i.test(q)) {
    let m: ReturnType<typeof majorAnswer> = null;
    try { m = majorAnswer(q, { today: o.today }); } catch { return null; }
    if (m) return { kind: "lookup", text: m.text, texts: m.texts, sources: m.sources, forms: [] };
  }
  // A plain "which visa" question: the verified routes for that country, from the visa library alone (src/visas).
  // Anything with a condition in it (a denial, a family, a change of status), or a country with no verified route, is
  // the model's, which reads visa_options and says what isn't verified.
  if (asksVisa(q)) {
    // "a Hong Kong permanent resident" says who is asking, not a question about permanent residence
    if (!ASKS.test(q) || VISA_NUANCE.test(q.replace(/\b(hong\s*kong|maca[uo]|taiwan)\s+permanent\s+residents?\b/gi, ""))) return null;
    let v: ReturnType<typeof visaAnswer> = null;
    try { v = visaAnswer(q, { home: o.home, today: o.today }); } catch { return null; }
    if (!v || !v.covered || !v.sources.length) return null;
    return { kind: "lookup", text: v.text, texts: v.texts, sources: v.sources, forms: [] };
  }
  if (o.ws) { const own = statusLane(q, o.ws, o.today ?? new Date().toISOString().slice(0, 10)); if (own) return own; }
  // a question about the business's own standing that the status answer left alone (it names one permit, asks why,
  // or there's no workspace in hand) is the model's, never the library's general answer about that form
  if (MINE.test(q) || asksOwnStatus(q)) return null;
  // "Why is the sales tax license taking so long?", "销售税执照为什么还没下来？": theirs, and waiting, though it says neither "my" nor "our"
  if (/\b(why|how come)\b.*\b(still|yet|taking|waiting|long|late|stuck)\b|为(什么|何)[^。]*(还没|没有|没下|这么久|那么久|慢|卡)/i.test(q)) return null;
  let g: ReturnType<typeof groundedAnswer> = null;
  try { g = groundedAnswer(q, { home: o.home, today: o.today }); } catch { return null; }
  if (!g || !g.sure || !g.sources.length) return null;            // sure, and with the agency's page to show for it
  return { kind: "lookup", text: g.text, sources: g.sources, forms: g.forms };
}
