/* Where things are in Placetta, so Odelia can take someone there and point at it (the show_in_app tool, src/live.ts;
   the client side is src/showPlace.ts). "I want to change my password" opens Settings, Security, at the Password row,
   and opens the form to change it; the password itself is always typed by the person. Like Claude in Chrome and
   Perplexity's agent driving a page, but only inside Placetta: a web page can't reach the person's own computer.

   Each place says what's there in the words people use, so a vague or wrong word still lands on the right place:
   "my login thing", "where do I pay", "make it dark", "add my brother to the account". Pure: no React, no DOM. */

import type { View } from "./ctx";

export type Place = {
  id: string;
  view: View;
  /** the page's tab, or for Settings the section (its Group id, scrolled to as #set-<sub>) */
  sub?: string;
  /** what to point at once there: an element with data-place set to this */
  spot?: string;
  /** a form there can be opened for them (the first button on the spot): opening it changes nothing */
  opens?: boolean;
  /** only in an account (the sample has no password, team or billing) */
  account?: boolean;
  /** what's there, as the model reads it */
  about: string;
  /** the words people use for it, English and Chinese: the instant match and the tests */
  words: RegExp;
};

export const PLACES: Place[] = [
  // pages
  { id: "home", view: "overview", about: "Home: today's summary and what needs the person", words: /\b(home|dashboard|start page|overview)\b|首页|主页/i },
  { id: "licenses", view: "permits", about: "Every license and permit, and what needs them", words: /\b(licen[cs]es?|permits?|applications?)\b|执照|许可|牌照|申请/i },
  { id: "licenses.filed", view: "permits", sub: "filed", about: "Licenses already filed, waiting on the agency", words: /\b(filed|submitted|pending with)\b|已提交|已申报/i },
  { id: "licenses.review", view: "permits", sub: "review", about: "Filings the team reviews before they go", words: /\breview(ing)?\b|审核|复核/i },
  { id: "documents", view: "permits", sub: "documents", about: "Documents and uploaded files: leases, certificates, IDs, receipts", words: /\b(documents?|files?|uploads?|uploaded|lease|certificates?|receipts?)\b|文件|上传|资料|收据/i },
  { id: "deadlines", view: "permits", sub: "deadlines", about: "Deadlines and renewal dates, on a calendar", words: /\b(deadlines?|due dates?|renewals?|expir\w*|calendar)\b|到期|期限|续期|日历/i },
  { id: "find", view: "find", about: "Find the licenses a business needs in a place", words: /\b(find|look up|what do I need)\b.*\b(licen[cs]es?|permits?)\b|查找许可|需要什么执照/i },
  { id: "stores", view: "stores", about: "Stores and locations, and adding a store", words: /\b(stores?|locations?|shops?|branches|outlets?|add a store|new store)\b|门店|店铺|分店|新店/i },
  { id: "chat", view: "odelia", about: "The conversation with Odelia", words: /\b(chat|conversation|talk to odelia)\b|对话|聊天/i },
  { id: "work", view: "odelia", sub: "work", about: "Odelia's work: jobs running, waiting on the person, up next, done", words: /\b(jobs?|tasks?|work|running|up next|in progress)\b|任务|工作|进行中/i },
  { id: "playbooks", view: "odelia", sub: "playbooks", about: "Playbooks: how Odelia does a job, saved to reuse", words: /\b(playbooks?|skills?|saved steps|how she does)\b|流程|技能|做法/i },
  { id: "updates", view: "odelia", sub: "updates", about: "Updates: rule and fee changes from agencies", words: /\b(updates?|rule changes?|news|what changed)\b|更新|变化|新规/i },
  { id: "finances", view: "finances", about: "Finances (beta): accounts, money in and out, budgets, linked books and banks", words: /\b(financ\w*|money|cash|budgets?|spending|books|accounting|bank accounts?)\b|财务|资金|预算|记账/i },
  { id: "headquarters", view: "hq", account: true, about: "Headquarters: every brand location's status for a franchisor", words: /\b(headquarters|hq|franchis\w*|all brands)\b|总部|加盟/i },
  // Settings, by section
  { id: "settings", view: "settings", about: "Settings", words: /\b(settings?|preferences|options)\b|设置|偏好/i },
  { id: "settings.account", view: "settings", sub: "account", about: "Account: the email signed in, the business, new business, sign out", words: /\b(account|email address|my email|sign out|log ?out|new business|switch business)\b|账户|账号|退出登录|新建企业/i },
  { id: "settings.password", view: "settings", sub: "security", spot: "password", opens: true, account: true, about: "Password: change or reset the password used to sign in", words: /\b(pass ?words?|passcode|log ?in details|sign[- ]?in details|reset (my )?(login|password))\b|密码|登入|登录密码|改密码/i },
  { id: "settings.two-step", view: "settings", sub: "security", spot: "two-step", opens: true, account: true, about: "Two-step sign-in: a code from the phone at every sign-in", words: /\b(two[- ]?(step|factor)|2fa|mfa|authenticator|verification code|one[- ]time code)\b|两步|双重验证|验证器/i },
  { id: "settings.security", view: "settings", sub: "security", account: true, about: "Security: two-step sign-in, password, signing out everywhere", words: /\b(security|secure|sessions?|devices?|sign out everywhere)\b|安全|设备|会话/i },
  { id: "settings.sso", view: "settings", sub: "sso", account: true, about: "Single sign-on for a company (Okta, Microsoft Entra, Google)", words: /\b(sso|single sign[- ]?on|okta|entra|saml)\b|单点登录/i },
  { id: "settings.pin", view: "settings", sub: "pin", account: true, about: "Settings PIN: a code before sensitive changes", words: /\bpin\b|PIN 码/i },
  { id: "settings.team", view: "settings", sub: "team", account: true, about: "Team: invite people, their roles, remove someone", words: /\b(team|teammates?|invite|members?|users?|staff|employees?|colleagues?|partners?|roles?|add (someone|a person|my \w+))\b|团队|成员|邀请|同事|员工|角色/i },
  { id: "settings.billing", view: "settings", sub: "billing", account: true, about: "Plan and billing: the plan, invoices, payment method, Odelia's allowance and packs", words: /\b(billing|bills?|invoices?|plan|subscription|pay(ment)?( method)?|card|charge[sd]?|receipts? from placetta|upgrade|cancel (my )?plan|allowance|credits?|packs?)\b|账单|发票|付款|方案|订阅|信用卡|升级|额度/i },
  { id: "settings.integrations", view: "settings", sub: "integrations", about: "Connections: link apps (QuickBooks, Xero, Square, Toast, Shopify, Clover, Gmail, Outlook, Slack, Google Drive, Gusto) and disconnect them", words: /\b(integrations?|connect\w*|link(ed)? apps?|apps?|quickbooks|xero|square|toast|shopify|clover|gmail|outlook|slack|drive|dropbox|gusto|lark|wechat|line)\b|集成|连接|应用|企业微信|飞书/i },
  { id: "settings.assistants", view: "settings", sub: "assistants", account: true, about: "Assistants: use Placetta from Claude, ChatGPT or Cursor (MCP)", words: /\b(claude|chatgpt|cursor|mcp|assistants?|ai apps?)\b|助手/i },
  { id: "settings.logins", view: "settings", sub: "logins", about: "Agency logins Odelia uses to file on portals, saved in the vault", words: /\b(agency logins?|portal logins?|saved logins?|portal passwords?|credentials)\b|机构登录|门户账号/i },
  { id: "settings.language", view: "settings", sub: "language", about: "Language of the app and of Odelia's replies", words: /\b(language|english|chinese|cantonese|translate)\b|语言|中文|英文|粤语|繁体|简体/i },
  { id: "settings.appearance", view: "settings", sub: "appearance", about: "Appearance: light or dark theme, accent color", words: /\b(appearance|theme|dark( mode)?|light mode|colou?rs?|accent)\b|外观|主题|深色|浅色|夜间|颜色/i },
  { id: "settings.facts", view: "settings", sub: "facts", about: "Business facts: legal name, EIN, address, owners, entity type", words: /\b(business (facts|details|info)|legal name|ein|tax id|address|owners?|entity type|company details)\b|企业资料|公司信息|税号|地址/i },
  { id: "settings.house", view: "settings", sub: "house", about: "House rules: how Odelia writes and works for this business", words: /\b(house rules|instructions|tone|always|never)\b|规则|要求/i },
  { id: "settings.entities", view: "settings", sub: "entities", about: "Legal entities the business files under", words: /\b(entities|llc|corporations?|subsidiar\w*)\b|法人实体|公司主体/i },
  { id: "settings.agent", view: "settings", sub: "agent", about: "Agent and voice: read replies aloud, think longer on hard questions", words: /\b(voice|read aloud|speak|think longer|agent settings)\b|语音|朗读/i },
  { id: "settings.autonomy", view: "settings", sub: "autonomy", about: "How much Odelia does on her own: Ask me first, Usual, Autopilot", words: /\b(autonomy|autopilot|on her own|ask me first|auto[- ]?file|automatic\w*)\b|自主|自动驾驶|自动提交/i },
  { id: "settings.rules", view: "settings", sub: "brules", about: "Business rules: what Odelia always or never does", words: /\b(business rules?|rules?)\b|业务规则/i },
  { id: "settings.phone", view: "settings", sub: "phone", account: true, about: "Odelia's phone number: text or call her", words: /\b(phone|text (her|odelia)|sms|call odelia|whatsapp)\b|电话|短信/i },
  { id: "settings.approvals", view: "settings", sub: "approvals", about: "Approvals: what always waits for the person", words: /\bapprov\w*\b|批准|审批/i },
  { id: "settings.spending", view: "settings", sub: "spending", about: "Spending limits for what Odelia may buy", words: /\b(spending|limits?|budget for odelia|purchases?)\b|支出限额|消费/i },
  { id: "settings.bank", view: "settings", sub: "bank", about: "The bank account government fees are paid from", words: /\b(fee account|pay fees from|bank for fees)\b|缴费账户/i },
  { id: "settings.memory", view: "settings", sub: "memory", about: "Memory: what Odelia remembers about the person, and past chats", words: /\b(memory|remember\w*|forget|past chats?)\b|记忆|记住|忘记/i },
  { id: "settings.business-memory", view: "settings", sub: "agentmemory", about: "What Odelia keeps about the business", words: /\b(business memory|what (she|odelia) knows)\b|企业记忆/i },
  { id: "settings.recording", view: "settings", sub: "recording", account: true, about: "Screen recording consent for Odelia's browser", words: /\b(record(ing)?|screen ?record\w*|consent)\b|录屏|录制|同意/i },
  { id: "settings.data", view: "settings", sub: "data", about: "Data: export everything, delete the workspace", words: /\b(export|download (my|all) data|delete (my )?(account|data|workspace)|data)\b|导出|删除账户|数据/i },
  { id: "settings.activity", view: "settings", sub: "activity", about: "Activity: every change, who made it, the audit log", words: /\b(activity|audit( log)?|history|who changed)\b|活动记录|审计|历史/i },
  { id: "settings.help", view: "settings", sub: "help", about: "Help: contact support", words: /\b(help|support|contact)\b|帮助|客服|联系/i },
  { id: "settings.legal", view: "settings", sub: "legal", about: "Terms, privacy policy", words: /\b(terms|privacy( policy)?|legal)\b|条款|隐私/i },
];

export const placeById = (id: string): Place | undefined => PLACES.find(p => p.id === id);

/** A place's short name, for "Here: Billing." */
export const placeName = (p: Place) => p.about.split(/[:,]/)[0].trim();

/** The places as the tool's description lists them: "id: what's there", one a line. */
export const placeList = () => PLACES.map(p => `${p.id}: ${p.about}`).join("\n");

/* Chinese as it's typed in Hong Kong and Taiwan, and as Cantonese is said, read as the Simplified Mandarin the words
   above are written in: 點樣改密碼 is 怎么改密码, 喺邊度睇牌照 is 在哪看牌照, 帳單 is 账单. Only for finding the place; what
   was said is kept as said. T2S holds the Traditional forms (OpenCC cn → tw and cn → hk, the dictionary /hant.js uses)
   of every character these words and patterns use, plus 帳 and the characters Cantonese wording needs. */
const T2S_PAIRS = "並并備备傳传兩两刪删則则動动務务員员啓启啟启單单團团執执報报實实審审對对導导幫帮復复憶忆應应戶户換换據据數数書书會会條条業业構构標标機机歷历沒没淺浅準准為为發发碼码稅税簡简粵粤級级總总繳缴續续聯联號号裏里裡里規规觀观訂订計计記记設设許许話话語语請请證证讀读變变財财費费資资賬账載载連连進进鋪铺錄录門门閉闭開开間间閱阅閲阅關关隊队隱隐雙双電电頁页預预題题額额顏颜飛飞駕驾駛驶驗验體体麼么點点"
  + "帳账帐账檔档訊讯處处邊边樣样該该轉转個个這这嗎吗麼么";
const T2S = new Map<string, string>();
for (let i = 0; i + 1 < T2S_PAIRS.length; i += 2) T2S.set(T2S_PAIRS[i], T2S_PAIRS[i + 1]);
const SAID: [RegExp, string][] = [
  [/唔该|麻烦你|请问/g, ""], [/点样|点么样/g, "怎么"], [/喺边度|喺边处|喺边|边度|边处/g, "在哪"], [/喺/g, "在"], [/睇/g, "看"],
  [/搵/g, "找"], [/(?:转|变)(?:做|成)/g, "换成"], [/入去/g, "去"], [/(?:点|撳|按)开/g, "打开"], [/嘅/g, "的"], [/咩/g, "什么"],
  [/设定/g, "设置"], [/档案/g, "文件"], [/简讯/g, "短信"], [/暗色|黑色模式/g, "深色"], [/重设/g, "重置"],
];
/** A request in any Chinese script or in Cantonese, as the Simplified Mandarin the places are matched in. */
export function plainZh(text: string): string {
  if (!/[㐀-鿿]/.test(text)) return text;
  let t = [...text].map(c => T2S.get(c) ?? c).join("");
  for (const [re, to] of SAID) t = t.replace(re, to);
  return t;
}

/** The place a request most plainly names, for an instant answer and the tests: the most specific place whose words
 *  are in it (a spot before a section, a section before a page). null when nothing does, or when the request asks for
 *  more than a place ("change my password to hunter2" is still a place: the password is never typed for them). */
export function findPlace(text: string): Place | null {
  const t = plainZh(String(text ?? "").slice(0, 300));
  if (!t.trim()) return null;
  const hits = PLACES.filter(p => p.words.test(t));
  if (!hits.length) return null;
  // the most specific place first; between equals, the one whose words take more of what was said ("add my brother to
  // the account" is the team, not the account)
  const rank = (p: Place) => ((p.spot ? 3 : 0) + (p.sub ? 2 : 0) + (p.view === "settings" && p.sub ? 1 : 0)) * 1000 + Math.max(...[...t.matchAll(new RegExp(p.words.source, p.words.flags.includes("g") ? p.words.flags : p.words.flags + "g"))].map(m => m[0].length));
  return hits.sort((a, b) => rank(b) - rank(a))[0];
}

/** A request that only asks to be taken somewhere ("where do I change my password", "open billing", "怎么改密码"),
 *  answered at once with no model call (App.ask), the way "Connect my Gmail" opens Connections. Anything that asks her
 *  to do the change ("change my address to 12 Main St"), or names something outside Settings without "open" or "go
 *  to" ("how do I get a liquor license"), stays hers. */
const NAV = /^\s*(?:hey odelia[,\s]+)?(?:please\s+)?(?:(?:can you\s+)?(?:open|go to|take me to|bring me to|show me|where(?:'s| is| are| do i| can i| would i)|how (?:do|can) i (?:change|reset|update|turn (?:on|off)|switch|find|see|get to|add|invite|remove|download|export|connect|disconnect|cancel|manage)|i (?:want|need|'d like) to (?:change|reset|update|see|find|manage|turn (?:on|off)|switch|invite|add|cancel|export|download))\b|.{0,10}?(?:我想|我要|想|要|怎么|如何|在哪|哪里|打开|去|帮我打开).{0,12}(?:改|修改|更改|重置|设置|打开|开|查看|看|找|邀请|添加|加|导出|下载|连接|取消|关闭|开启|换|切换|在哪|哪里)|.{0,10}?(?:打开|进入|去)[^，,。.?？!！]{1,12}[?？。!！]?$|.{0,30}?(?:在哪|哪里)里?[?？]?$)/i;
/** Chinese that asks her to do a job, not to be shown where ("帮我申请执照", "你帮我续期", "去申请酒牌"): hers, even
 *  with 在哪 or 去 in it. */
const ZH_JOB = /(?:帮|替|给)我.{0,6}(?:申请|办|提交|续|填|报|交)|你(?:帮|替)我|去(?:申请|办|提交|续|填|报|交)/;
/** A bare imperative about a setting, the whole message (production, 2026-12-09: "change password" went to the model
 *  and took 9.3 s, twice): the verb and what it's about, nothing else. No "to" or "as" (a value to set is hers: "change
 *  the language to Chinese"), at most six words, and the words after the verb must name a place in Settings on their
 *  own, so "cancel that" or "remove it" never lands anywhere. */
const BARE = /^\s*(?:hey odelia[,\s]+)?(?:please\s+)?(?:change|reset|update|edit|manage|turn (?:on|off)|enable|disable|set up|cancel|connect|disconnect|invite|export|download|delete)\s+(?:(?:my|our|the|a|an)\s+)?(.{2,48}?)\s*(?:,?\s*please)?[.!?]?\s*$/i;
const BARE_ZH = /^(?:请)?(?:改|修改|更改|重置|重设|开启|打开|关闭|取消|连接|邀请|导出|下载|删除)(?:一下)?(?:我的|我们的)?([^，,。.?？!！\s]{1,8})[。.!！]?$/;
function bareAsk(t: string): Place | null {
  if (/\s(to|as|into|for)\s|改成|换成|设为|设成|改为/i.test(t) || t.split(/\s+/).length > 6) return null;
  const m = BARE.exec(t) ?? BARE_ZH.exec(t);
  // a filing, a store or a license named is a job ("update the EIN application", "update my store address"): hers
  if (!m || /\b(applications?|permits?|licen[cs]es?|filings?|stores?|locations?|shops?|renewals?|forms?|registrations?|certificates?|inspections?|deadlines?)\b|申请|许可|执照|牌照|门店|申报|表格|证书|续期/i.test(m[1])) return null;
  const p = findPlace(m[1]);
  return p && p.view === "settings" ? findPlace(t) ?? p : null;
}
export function navAsk(text: string): Place | null {
  const t = plainZh(String(text ?? "").trim());
  // a number or a quoted value is something to set, which is hers to do ("Odelia's" is a name, not a quote)
  if (!t || t.length > 90 || /\d|["“”]\w|(^|\s)'\w/.test(t.replace(/\b2fa\b/gi, ""))) return null;
  if (!ZH_JOB.test(t)) { const bare = bareAsk(t); if (bare && bare.view === "settings") return bare; }
  if (!NAV.test(t) || ZH_JOB.test(t)) return null;
  const p = findPlace(t);
  if (!p) return null;
  // outside Settings only when they ask where it is or to be taken there ("how do I get a liquor license" is a job for her)
  if (p.view !== "settings" && !/\b(open|go to|take me to|bring me to|show me|where(?:'s| is| are| can i| do i))\b|打开|去|在哪|哪里/i.test(t)) return null;
  return p;
}
