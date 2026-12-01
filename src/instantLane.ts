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

export type Instant = { text: Bi; sources: Cite[]; forms: string[] };

/** Work, not a question: the model's (prepare, file, fill, send, change something, compare, plan, a job to carry on). */
const WORK = /\b(file|prepare|fill|submit|apply for|send|email|draft|write|start|set up|register (us|me|the)|renew (it|them|the|our|my)|update|change|add|remove|upload|pay|book|schedule|call|text|compare|plan|map|open (a|another|our|my)|continue|carry on|go ahead|do it|approve)\b|\(job [^)]+\)|^\/|帮我|替我|请(准备|提交|填写|办理|申请|发送|更新|修改|添加|安排|预约)|准备好|去办|提交|填写|申报|续期一下|对比|规划|继续/i;
/** About this business's own filings ("my", "our", "status", "where are we"): the workspace's state, which the model reads. */
const MINE = /\b(my|our|we|us|status|progress|so far|still need|what'?s next|where (are|is|do) (we|things|it))\b|我的|我们|进度|还需要|还差|下一步|办到哪/i;

/** Something happened (a denial, a notice, a failed inspection, a change): a situation to work through, not a lookup. */
const EVENT = /\b(denied|denial|rejected|refused|notice|deficien|correction|appeal|protest|hearing|violation|citation|fine[ds]?|penalt|failed|expired|lapsed|late|overdue|received|letter|inspector|changed|moved|sold|closed|closing)\b|被拒|驳回|拒绝|通知|补正|整改|申诉|上诉|听证|违规|罚款|罚单|没通过|未通过|过期|逾期|收到|来信|变更|搬迁|转让|停业/i;
/** One sentence that asks: nothing before it and nothing after it. */
const oneQuestion = (q: string) => !/[.!?。！？；;]\s*\S/.test(q.replace(/\b(St|Ave|Blvd|Rd|Dr|Inc|Co|Ltd|No|U\.S|N\.Y|L\.A)\./gi, "$1"));

/** "What can you do?", "help", a bare hello: her own description of the job, which never changes. (In production
 *  "What can u do" cost a 36,000-token model call for five sentences.) */
const ABOUT = /^(hi|hello|hey|yo|help|what can (you|u) do( for (me|us))?|what do (you|u) do|how (do|can) (you|u) help( (me|us))?|who are (you|u)|what are (you|u)|what is (this|odelia)|你好|您好|嗨|在吗|帮助|你(能|可以|会)(做|干|帮我做)(什么|些什么|啥)|你是谁|怎么用|能帮我什么)[\s?？!！.。]*$/i;
const ABOUT_SAY: Bi = {
  en: "I get your stores' licenses, permits and registrations, and keep them current. I map what each store needs from the agencies' own pages, fill their forms from your documents, file after you approve, follow up with the agency, and track every renewal. Nothing is filed, paid or sent without you.\n\nTry \"What do I still need to open?\" or \"Prepare the next application.\"",
  zh: "我负责办好并维护门店的执照、许可和登记：根据各机构官网梳理每家门店需要办什么，用您的资料填好官方表格，经您批准后提交，跟进机构进度，并跟踪每一次续期。未经您同意，绝不提交、付款或发送。\n\n可以试试“开业还需要办什么？”或“准备下一份申请。”",
};

/** The library's own answer to a requirement question, or null when the model should take it. */
export function instantLane(text: string, o: { home?: string; today?: string; files?: number; turns?: number } = {}): Instant | null {
  const q = (text ?? "").trim();
  if (!q || q.length > 220 || /\n/.test(q)) return null;         // one short question
  if ((o.files ?? 0) > 0) return null;                            // something attached is for the model to read
  if (ABOUT.test(q)) return { text: ABOUT_SAY, sources: [], forms: [] };
  if (!oneQuestion(q) || WORK.test(q) || MINE.test(q) || EVENT.test(q)) return null;
  let g: ReturnType<typeof groundedAnswer> = null;
  try { g = groundedAnswer(q, { home: o.home, today: o.today }); } catch { return null; }
  if (!g || !g.sure || !g.sources.length) return null;            // sure, and with the agency's page to show for it
  return { text: g.text, sources: g.sources, forms: g.forms };
}
