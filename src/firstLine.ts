/* The first line (2026-12-10). In production a task's first words came a median 9.4 seconds after the owner sent it
   (13.8 s for a start, src/start.ts), and Claire's review of Claude Duet names exactly this, slow replies with little
   feedback, as why she stopped using it. The instant lane (src/instantLane.ts) already answers lookups at once; work
   still waited for the model. Now every message that is work gets one plain line the moment it is sent, before any
   model call: what Odelia is starting on, in the owner's own terms. The model's words replace it as they stream in.
   The line promises nothing: it never says a filing, payment or message is done or sent, only what she is starting,
   and for anything that reaches the outside world, that nothing goes out without the owner. Pure and deterministic,
   measured in scripts/first-line-test.ts. */
import type { Bi } from "./bi";
import { B } from "./bi";
import type { Workspace } from "./model";
import { saidRule, wordsFor } from "./saidRules";

const has = (re: RegExp, t: string) => re.test(t);
const FILE = /\b(file|submit|send (it|them) (in|to the)|lodge)\b|提交|申报|递交/i;
const RENEW = /\b(renew|renewal)\b|续期|续办|续签|续保/i;
const PREPARE = /\b(prepare|fill|apply for|start|set up|register|get .{0,40} ready|get (me|us) (a|an|the)|need (a|an|the) .{0,30}(permit|license|licence|registration)|open (a|another|our|my))\b|准备|填写|申请|办理|注册|帮我办|开一家|开店/i;
const DRAFT = /\b(draft|write|email|e-mail|reply|respond|message|text|tell|ask (the|my|our)|follow up|chase|nudge)\b|起草|写一?封|回复|发邮件|发消息|发短信|告诉|跟进|催/i;
const PAY = /\b(pay|payment|fee|buy|purchase|order)\b|付款|缴费|支付|购买|下单/i;
const BOOK = /\b(book|schedule|reschedule|calendar|meeting|appointment|inspection date)\b|预约|安排|日历|会议|改期/i;
const CALL = /\b(call|phone|ring)\b|打电话|致电/i;
const STATUS = /\b(status|where are we|what'?s (left|next|due|blocking)|progress|check on|any news|update me)\b|进度|进展|状态|还差|下一步|办到哪/i;
const MAIL = /\b(check|read|look (at|through)|search|go through) (my |our |the )?(e-?mails?|inbox|mail|messages)\b|查(一下|看)?(我的)?(邮件|邮箱|消息)/i;
const ADD = /\b(add|create|set up|put in) (a |an |our |the |my )?(new )?(deadline|reminder|store|location|due date)s?\b|(加|添加|新增)(个|一个)?(截止日期|提醒|门店)|截止日期/i;
const FOR_APPROVAL = /\b(for my approval|up for (my )?approval|for me to approve|ready for (my )?sign-?off)\b|交给我批准|让我批准/i;
const CHANGE = /\b(change|move|update|edit|remove|delete|cancel|push (back|out)|postpone|rename)\b|修改|更改|改到|删除|取消|推迟|搬/i;
const DOCS = /\b(upload(ed)?|attached|review (this|these|the|my|our)|read (this|these|the))\b|上传|附件|看看这|审阅/i;
const PLAN = /\b(compare|plan|map|what (do|does) .{0,40}need|checklist|requirements?)\b|对比|规划|需要办|清单|要求/i;
/** A question rather than a request: it gets a line that says she is looking, never one that says she is acting. */
const QUESTION = /\?\s*$|？\s*$|^(what|how|when|where|which|who|why|is|are|do|does|did|can i|can we|should|will|would it)\b|吗[？?]?$|什么|多少|怎么|哪/i;
const ASKS_HER = /^(please |pls )?(can|could|would|will) (you|u)\b|^(能|可以)(帮|替)/i;
const ROUTINE = /\b(every (day|week|month|monday|tuesday|wednesday|thursday|friday)|each (week|month)|remind me|keep an eye|watch)\b|每(天|周|月)|提醒我|盯着/i;

/** The application the owner named, when one of theirs is named plainly ("the health permit", "seller's permit"). */
function namedApp(t: string, w?: Workspace): Bi | undefined {
  if (!w?.apps?.length) return undefined;
  const lc = t.toLowerCase();
  const STOP = new Set(["permit", "license", "licence", "certificate", "registration", "application", "the", "and", "for", "of", "business", "city", "county", "state", "public", "general"]);
  let best: { n: Bi; score: number } | undefined;
  for (const a of w.apps) {
    const words = a.name.en.toLowerCase().split(/[^a-z']+/).filter(x => x.length > 3 && !STOP.has(x));
    const hits = words.filter(x => lc.includes(x)).length + (a.name.zh && t.includes(a.name.zh) ? 2 : 0);
    // a name counts only when the owner said all its own words, or two of them ("plan check"): "employer" alone could be
    // the EIN or the payroll registration
    const enough = (words.length && hits >= Math.min(2, words.length)) || (a.name.zh && t.includes(a.name.zh));
    if (enough && (!best || hits > best.score)) best = { n: a.name, score: hits };
  }
  return best?.n;
}

/** The line for this message, or null when the message has no words to work from. files: how many came with it. */
export function firstLine(text: string, w?: Workspace, o: { files?: number } = {}): Bi | null {
  const t = (text ?? "").trim();
  if (!t && !o.files) return null;
  if (t.startsWith("/")) return null;   // an owner's command (src/held.ts) says its own first words
  const rule = saidRule(t, w);
  if (rule) return B(`Putting "${wordsFor(rule.action, rule.target).en}" on a card for you to confirm.`, `正在把“${wordsFor(rule.action, rule.target).zh}”放到卡片上，请您确认。`);
  if (o.files) return B(`Reading what you sent now.`, `正在阅读您发来的文件。`);
  if (has(QUESTION, t) && !has(ASKS_HER, t)) return has(STATUS, t) ? B("Checking where things stand now.", "正在查看目前的进度。") : B("Looking that up now.", "正在查找。");
  const app = namedApp(t, w);
  const the = (n?: Bi) => (n ? B(`the ${n.en}`, n.zh) : undefined);
  const named = the(app);
  if (has(DOCS, t) && /\b(upload(ed)?|attached)\b|上传|附件/i.test(t)) return B("Reading what you sent now.", "正在阅读您发来的文件。");
  if (has(ROUTINE, t)) return B("Setting that up now.", "正在设置。");
  if (has(MAIL, t)) return B("Reading your mail now.", "正在查看您的邮件。");
  if (has(RENEW, t)) return named ? B(`Starting the renewal of ${named.en} now, from last time's answers.`, `正在按上次的答案准备${named.zh}的续期。`) : B("Starting the renewal now, from last time's answers.", "正在按上次的答案准备续期。");
  if (has(FILE, t)) return B(`Getting ${named?.en ?? "it"} ready to file. I'll show you everything before anything is submitted.`, `正在准备提交${named?.zh ?? ""}。提交前我会先请您确认全部内容。`);
  if (has(PAY, t)) return B("Getting the payment ready. Nothing is paid until you approve it.", "正在准备付款。未经您批准不会付款。");
  if (has(CALL, t)) return B("Getting the call ready. I'll check with you before I dial.", "正在准备这通电话。拨打前我会先跟您确认。");
  if (has(DRAFT, t)) return B("Drafting it now. Nothing goes out until you approve it.", "正在起草。未经您批准不会发出。");
  if (has(FOR_APPROVAL, t)) return B(`Getting ${named?.en ?? "it"} ready for your approval.`, `正在准备${named?.zh ?? ""}，好了请您批准。`);
  if (has(BOOK, t)) return B("Checking the times now. Nothing is booked until you say yes.", "正在查看可用时间。未经您同意不会预约。");
  if (has(ADD, t)) return B("Adding it now.", "正在添加。");
  if (has(DOCS, t)) return B("Reading it now.", "正在阅读。");
  if (has(CHANGE, t)) return B("Looking at that change now. I'll show it to you before it's made.", "正在查看这项更改，生效前会先给您看。");
  if (has(PREPARE, t)) return named ? B(`Starting on ${named.en} now. I'll fill what I can from your records.`, `正在准备${named.zh}，会先用您的资料填好能填的部分。`) : B("Getting started on it now.", "正在着手办理。");
  if (has(STATUS, t)) return B("Checking where things stand now.", "正在查看目前的进度。");
  if (has(PLAN, t)) return B("Working that out now from the agencies' own pages.", "正在根据各机构官网梳理。");
  return B("Looking into it now.", "正在处理。");
}
