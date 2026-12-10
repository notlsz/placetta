/* A Never rule said in chat (2026-12-10). Duet lets its owner steer in plain words. Before this, "never email my
   landlord" typed to Odelia became a memory, which the model may or may not follow; a rule was made only in Settings.
   Now the sentence becomes a rule card. Nothing changes until an owner taps it (src/App.tsx, op add_rule); after the
   tap the rule engine (src/autonomy.ts) refuses that action on every run, whatever the model writes.
   Fail closed:
     - only a sentence that starts with the Never ("never", "don't", "stop", "不要", "别"), so a quoted letter or a
       question ("should I never ...?") is not one;
     - never a sentence with a condition ("without asking", "unless", "before", "先问", "除非"): that is Ask me first,
       a different control, which the owner sets in Settings;
     - only the kinds of action the rule engine knows, and a target of a few words at most.
   Pure: the same words give the same card. A run may add the card; only an owner's tap adds the rule. */
import type { Bi } from "./bi";
import { B } from "./bi";
import type { Workspace } from "./model";
import type { ActionKind } from "./autonomy";
import { workspaceContacts } from "./initiative";

export type SaidRule = { action: ActionKind; target?: string; said: string; words: Bi };

/** Words that turn a Never into Ask me first, or into something other than a rule. */
const CONDITION = /\b(without (asking|my|checking|telling|approval)|unless|until|before|first|ask me|check with me|if|except|only when)\b|先问|先跟我|除非|之前|未经|没经过|如果|以前先|先确认/i;
/** A question, not a rule. */
const ASKS = /\?|？|^(should|can|could|do(?!\s+not)|does|did|is|are|why|how|what|would|will)\b|吗[？?]?$|是否/i;

/** A verb as said or with -ing ("stop emailing"): "change" gives change|changing. */
const DOUBLE: Record<string, string> = { put: "putting", submit: "submitting", stop: "stopping", shop: "shopping" };
const v = (...xs: string[]) => "(?:" + xs.map(x => `${x}|${DOUBLE[x] ?? (x.endsWith("e") && !x.endsWith("ee") ? x.slice(0, -1) + "ing" : x + "ing")}`).join("|") + ")";
const START = String.raw`^(?:(?:please|pls|also|and|ok(?:ay)?|from now on|going forward|in future|in the future|for now)[,\s]+)*`;
const NEVER = String.raw`(?:never(?: ever)?|don'?t(?: ever)?|do not(?: ever)?|stop|no more)\s+`;
/** Contact: email, text, call, message or reach someone. */
const CONTACT_VERB = "(?:" + v("email", "e-mail", "text", "message", "call", "phone", "ring", "contact", "cc").slice(3, -1) + String.raw`|sms|msg|(?:reach|reaching) out to|(?:write|writing) to|(?:send|sending) (?:anything|messages|emails|texts) to)`;
const CONTACT_EN = new RegExp(START + NEVER + CONTACT_VERB + String.raw`\s+(.{2,80})$`, "i");
const CONTACT_ANYONE = new RegExp(START + NEVER + CONTACT_VERB + String.raw` (?:anyone|anybody|people|outsiders)\b`, "i");
const DEADLINES_EN = new RegExp(START + NEVER + v("change", "move", "touch", "edit", "push", "shift", "add") + String.raw` (?:my |our |the |any )?deadlines?\b`, "i");
const CALENDAR_EN = new RegExp(START + String.raw`(?:` + NEVER + v("put", "add", "touch", "change", "book") + String.raw` (?:anything |things |stuff |events? |dates? )?(?:on |to |in )?(?:my|our|the) calendar|stay off (?:my|our|the) calendar)\b`, "i");
const STORES_EN = new RegExp(START + NEVER + v("add", "change", "remove", "delete", "edit", "touch") + String.raw` (?:my |our |the |any )?(?:stores?|locations?|shops?)\b`, "i");
const SETTINGS_EN = new RegExp(START + NEVER + v("change", "touch", "edit") + String.raw` (?:my |our |the |any )?settings\b`, "i");
const MEMORY_EN = new RegExp(START + String.raw`(?:` + NEVER + v("remember", "save", "store", "keep") + String.raw` (?:anything|things|stuff|notes) about (?:me|us)|stop remembering)\b`, "i");
const BUY_EN = new RegExp(START + NEVER + v("buy", "purchase", "order") + String.raw` (?:anything|things|stuff)\b`, "i");
const FILE_EN = new RegExp(START + NEVER + v("file", "submit") + String.raw` (?:anything )?(?:with|to) (.{2,60})$`, "i");
const APP_EN = new RegExp(START + NEVER + v("use", "touch", "open") + String.raw` (?:my |our |the )?(.{2,40}?)(?: app| account)?$`, "i");

const ZH_NEVER = String.raw`^(?:以后|今后|从现在起|请|也)?[，,\s]*(?:永远不要|绝对不要|千万别|千万不要|不要再|别再|不许|不要|别)`;
const CONTACT_ZH = new RegExp(ZH_NEVER + String.raw`(?:给|跟|和|联系|再联系)?(.{1,30}?)(?:发邮件|发短信|发消息|打电话|联系)$`);
const CONTACT_ZH2 = new RegExp(ZH_NEVER + String.raw`(?:联系|发邮件给|发短信给|发消息给|打电话给|给)(.{1,30}?)$`);
const DEADLINES_ZH = new RegExp(ZH_NEVER + String.raw`(?:改|动|修改|调整|推迟)(?:我的|我们的)?截止日期`);
const CALENDAR_ZH = new RegExp(ZH_NEVER + String.raw`(?:往|在)?(?:我的|我们的)?日历(?:上|里)?(?:加|添加|放|安排)`);
const STORES_ZH = new RegExp(ZH_NEVER + String.raw`(?:添加|修改|删除|改)(?:我的|我们的)?门店`);
const SETTINGS_ZH = new RegExp(ZH_NEVER + String.raw`(?:改|修改|动)(?:我的|我们的)?设置`);
const MEMORY_ZH = new RegExp(ZH_NEVER + String.raw`(?:记住|保存)(?:任何)?(?:关于我|我的)`);
const BUY_ZH = new RegExp(ZH_NEVER + String.raw`(?:买|购买|下单)(?:任何)?东西`);
const APP_ZH = new RegExp(ZH_NEVER + String.raw`(?:用|使用|打开)(.{1,20}?)$`);

/** The connected apps a Never rule can name by its name (src/mcp.ts and the built-in connectors). */
const APPS = ["square", "toast", "clover", "shopify", "quickbooks", "xero", "gmail", "outlook", "slack", "lark", "wechat", "teams", "telegram", "dropbox", "google drive", "drive", "google calendar", "plaid", "docusign", "dropbox sign", "notion", "airtable", "hubspot", "stripe"];

/** The leading words that only say whose it is: "my landlord" is the landlord. */
const clean = (t: string) => t.replace(/[.!。！]+$/u, "").replace(/\s+(again|anymore|any more|ever|at all|about (?:this|that|it)|for me|on my behalf)\b.*$/i, "")
  .replace(/^(?:to |with )?(?:my|our|the|that|this)\s+/i, "").replace(/^(?:我的|我们的|那个|这个)/, "").replace(/(?:再|了)$/, "").trim();

/** "my landlord", "Kevin", "kevin@chen.com": the saved contact's email when there is one (a Never on the address holds
 *  however the message names them), else the words themselves. Nothing that reads like an instruction. */
function contactTarget(raw: string, w?: Workspace): string | undefined {
  const t = clean(raw);
  if (!t || t.length > 60 || /\b(and then|then|so that|because)\b|[;:]/i.test(t)) return undefined;
  const email = /[^\s<>"]+@[^\s<>"]+\.[a-z]{2,}/i.exec(t)?.[0];
  if (email) return email.toLowerCase();
  if (/^(anyone|anybody|people|outsiders|任何人)$/i.test(t)) return "";
  const lc = t.toLowerCase();
  const c = w ? workspaceContacts(w).find(x => x.name.toLowerCase() === lc || (x.role ?? "").toLowerCase() === lc || (x.role ?? "").toLowerCase().includes(lc) && lc.length > 3) : undefined;
  return c?.email?.toLowerCase() ?? t;
}

/** The rule the owner's sentence asks for, or null when it isn't a plain Never. One sentence at a time: the first
 *  sentence of the message that is one. */
export function saidRule(text: string, w?: Workspace): SaidRule | null {
  if (!text || text.length > 600) return null;
  for (const s0 of text.split(/(?<=[.!?])\s+|(?<=[。！？])\s*|\n+/u)) {
    const s = s0.trim();
    if (s.length < 5 || s.length > 160 || CONDITION.test(s) || ASKS.test(s)) continue;
    const r = one(s, w);
    if (r) return r;
  }
  return null;
}

function one(s0: string, w?: Workspace): SaidRule | null {
  const s = s0.replace(/[了啦。！!.]+$/u, "");
  const mk = (action: ActionKind, target?: string): SaidRule => ({ action, ...(target ? { target } : {}), said: s0, words: wordsFor(action, target) });
  if (CONTACT_ANYONE.test(s)) return mk("contact");
  let m = CONTACT_EN.exec(s);
  if (m) { const t = contactTarget(m[1], w); return t === undefined ? null : mk("contact", t || undefined); }
  m = CONTACT_ZH.exec(s) ?? CONTACT_ZH2.exec(s);
  if (m) { const t = contactTarget(m[1], w); return t === undefined ? null : mk("contact", t || undefined); }
  if (DEADLINES_EN.test(s) || DEADLINES_ZH.test(s)) return mk("deadlines");
  if (CALENDAR_EN.test(s) || CALENDAR_ZH.test(s)) return mk("calendar");
  if (STORES_EN.test(s) || STORES_ZH.test(s)) return mk("stores");
  if (SETTINGS_EN.test(s) || SETTINGS_ZH.test(s)) return mk("settings");
  if (MEMORY_EN.test(s) || MEMORY_ZH.test(s)) return mk("memory");
  if (BUY_EN.test(s) || BUY_ZH.test(s)) return mk("purchases");
  m = FILE_EN.exec(s);
  if (m) { const t = clean(m[1]); return t && t.length <= 60 ? mk("filing", t) : null; }
  m = APP_EN.exec(s) ?? APP_ZH.exec(s);
  if (m) { const t = clean(m[1]).toLowerCase(); return APPS.includes(t) ? mk("apps", t) : null; }
  return null;
}

/** The rule in the owner's words, for the card. */
export function wordsFor(action: ActionKind, target?: string): Bi {
  const t = target ?? "";
  switch (action) {
    case "contact": return t ? B(`Never contact ${t}`, `绝不联系${t}`) : B("Never contact anyone", "绝不联系任何人");
    case "deadlines": return B("Never add or change deadlines", "绝不添加或修改截止日期");
    case "calendar": return B("Never put dates on your calendar", "绝不把日期加入您的日历");
    case "stores": return B("Never add or change stores", "绝不添加或修改门店");
    case "settings": return B("Never change your settings", "绝不修改您的设置");
    case "memory": return B("Never remember things about you", "绝不记住关于您的信息");
    case "purchases": return B("Never ask to buy anything", "绝不申请购买任何东西");
    case "filing": return B(`Never ask to file with ${t}`, `绝不申请向${t}提交`);
    case "apps": return B(`Never use ${t}`, `绝不使用${t}`);
    default: return B("Never do this", "绝不这样做");
  }
}

/** The card an owner taps to make the rule. Nothing is changed until they do. */
export function ruleCard(r: SaidRule, id: string) {
  return {
    id, kind: "change" as const,
    title: B(`Add a rule: ${r.words.en}`, `添加规则：${r.words.zh}`),
    does: [B("Odelia refuses this on every task from now on, whatever she is asked", "从现在起，无论收到什么指示，Odelia 在每个任务中都会拒绝这样做"), B("You can remove it any time in Settings, Rules", "您可以随时在“设置 > 规则”中删除")],
    action: B("Add the rule", "添加规则"),
    change: { op: "add_rule" as const, kind: "deny" as const, action: r.action, ...(r.target ? { target: r.target } : {}), said: r.said.slice(0, 200) },
  };
}

/** What Odelia says when the whole message was the rule: the card is waiting, nothing is in force yet. */
export function ruleReply(r: SaidRule): Bi {
  return B(`I've put "${r.words.en}" on a card for you. Tap Add the rule and I'll hold to it on every task. Until then it isn't in force.`,
    `我已把“${r.words.zh}”放在一张卡片上。点“添加规则”后，我会在每个任务中遵守；在此之前，它还没有生效。`);
}

/** The message is nothing but the rule ("Never email my landlord."): no other work for the model to do. */
export function onlyRule(text: string, r: SaidRule): boolean {
  const norm = (x: string) => x.trim().replace(/[.!。！\s]+$/u, "").toLowerCase();
  return norm(text) === norm(r.said);
}
