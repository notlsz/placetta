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
  /** an account place the sample shows too (its Headquarters page, its sample plan): taken there on the sample as well */
  sample?: boolean;
  /** an account place's name, for saying at once on the sample that it's only in an account (sampleAnswer) */
  name?: { en: string; zh: string };
  /** what's there, as the model reads it */
  about: string;
  /** the words people use for it, English and Simplified Chinese: the instant match and the tests. Traditional
   *  characters and Cantonese wording reach them through plainZh. */
  words: RegExp;
  /** how someone asks for it: in English, in Mandarin (Simplified) and in Cantonese (as written in Hong Kong). Each must
   *  land here (findPlace), and so must the Mandarin in Traditional characters as Taiwan and Hong Kong write it (the
   *  dictionary /hant.js uses): held for every place by test:agent, and a screen with no place fails there too. */
  say: { en: string; zh: string; yue: string };
};

export const PLACES: Place[] = [
  // pages
  { id: "home", view: "overview", about: "Home: today's summary and what needs the person", words: /\b(home|dashboard|start page|overview)\b|首页|主页/i, say: { en: "take me to the dashboard", zh: "打开首页", yue: "返去主頁" } },
  { id: "licenses", view: "permits", about: "Every license and permit, and what needs them", words: /\b(licen[cs]es?|permits?|applications?)\b|执照|许可|牌照|申请/i, say: { en: "where are my permits", zh: "我的执照在哪", yue: "我嘅牌照喺邊度" } },
  { id: "licenses.filed", view: "permits", sub: "filed", about: "Licenses already filed, waiting on the agency", words: /\b(filed|submitted|pending with)\b|已提交|已申报/i, say: { en: "what have I already submitted", zh: "已提交的申请在哪", yue: "睇吓已提交嘅" } },
  { id: "licenses.review", view: "permits", sub: "review", about: "Filings the team reviews before they go", words: /\breview(ing)?\b|审核|复核/i, say: { en: "which filings are under review", zh: "审核中的申请", yue: "邊啲喺審核緊" } },
  { id: "documents", view: "permits", sub: "documents", about: "Documents and uploaded files: leases, certificates, IDs, receipts", words: /\b(documents?|files?|uploads?|uploaded|lease|certificates?|receipts?)\b|文件|上传|资料|收据/i, say: { en: "where's the lease I uploaded", zh: "我上传的文件在哪", yue: "我上載嘅文件喺邊" } },
  { id: "deadlines", view: "permits", sub: "deadlines", about: "Deadlines and renewal dates, on a calendar", words: /\b(deadlines?|due dates?|renewals?|expir\w*|calendar)\b|到期|期限|续期|日历/i, say: { en: "when are my renewals due", zh: "到期日期在哪看", yue: "幾時到期，喺邊度睇" } },
  { id: "find", view: "find", about: "Find the licenses a business needs in a place", words: /\b(find|look up|what do I need)\b.*\b(licen[cs]es?|permits?)\b|查找许可|需要什么执照/i, say: { en: "look up what permits I need", zh: "我需要什么执照", yue: "我需要咩執照" } },
  { id: "stores", view: "stores", about: "Stores and locations, and adding a store", words: /\b(stores?|locations?|shops?|branches|outlets?|add a store|new store)\b|门店|店铺|分店|新店/i, say: { en: "add a new store", zh: "我想开新店", yue: "點樣開分店" } },
  { id: "door", view: "door", about: "Inspections: the sign by the register that staff scan when an inspector or anyone official walks in, where each paper is, who it calls, printing it, and who came", words: /\b(at the door|(the |our |my )?signs? (by|for|at) the (register|door|counter)|inspector signs?|door signs?|inspections?)\b|迎检|标牌/i, say: { en: "print the sign by the register", zh: "打开迎检", yue: "迎檢標牌喺邊" } },
  { id: "run", view: "run", about: "Run: how many people will come into each store tomorrow and the days after, what that rests on, and how many hands each hour needs; the line-up read to the crew before the doors open, to copy, print or text; where its sales are added, by a file or from Square or Toast", words: /\b(run page|the forecast|(the |tomorrow'?s |crew'?s )?line-?up|(pre-?shift|morning) (huddle|talk|meeting)|sales forecast|tomorrow'?s (number|page)|add (my |our )?(daily )?sales)\b|运营|客流预测|班前会/i, say: { en: "open the forecast", zh: "打开运营", yue: "打開運營" } },
  { id: "run.oven", view: "run", sub: "oven", about: "What to bake or prep next, when, and how many trays, for the kitchen's tablet", words: /\b(oven (page|tablet|screen)|what to bake|bake list|prep list)\b|烤炉|备货表/i, say: { en: "show me what to bake", zh: "烤炉在哪", yue: "烤爐喺邊" } },
  { id: "run.practice", view: "run", sub: "practice", about: "Practice: staff training as short games before a shift, in English, Chinese and Spanish", words: /\b(practice (page|games?)|staff training|training games?|train (my|our|the|new) (staff|team|crew|hires?))\b|员工培训|练习/i, say: { en: "where is the staff training", zh: "员工培训在哪", yue: "員工培訓喺邊" } },
  { id: "run.stores", view: "run", sub: "stores", about: "Every store beside the others: each one's tomorrow, and how its last four weeks went", words: /\b(compare (my|our|the) (stores|locations)|stores side by side|store by store|which store is (doing )?(best|better|worst))\b|门店对比|各店对比/i, say: { en: "compare my stores", zh: "门店对比在哪", yue: "門店對比喺邊" } },
  { id: "run.door", view: "run", sub: "door", about: "The door counter: a phone over the door that counts who walks in, with no picture kept", words: /\b(door counter|people counter|count (who|people|everybody) (walks?|comes?|coming) in|foot ?traffic counter)\b|数客流|客流计数/i, say: { en: "open the door counter", zh: "客流计数在哪", yue: "客流計數喺邊" } },
  { id: "run.guests", view: "run", sub: "guests", about: "Guests: the card a store's guests have, a scarf that gets a line longer at every visit; hand them out, print the code for the register and the crew's month, and see how many came back", words: /\b(loyalty|rewards? (program|cards?|page)|regulars'? cards?|guests?'? cards?|punch cards?|stamp cards?|scarf)\b|熟客卡|会员卡|客人的卡|围巾/i, say: { en: "show me the loyalty card", zh: "熟客卡在哪", yue: "熟客卡喺邊" } },
  { id: "chat", view: "odelia", about: "The conversation with Odelia", words: /\b(chat|conversation|talk to odelia)\b|对话|聊天/i, say: { en: "talk to odelia", zh: "打开对话", yue: "返去對話" } },
  { id: "work", view: "odelia", sub: "work", about: "Odelia's tasks: what needs the person, what is moving without them, what she suggests, what runs on a schedule, and what is done, with past conversations", words: /\b(jobs?|tasks?|work|running|up next|in progress)\b|任务|工作|进行中/i, say: { en: "what jobs are running", zh: "进行中的任务", yue: "而家做緊咩任務" } },
  { id: "playbooks", view: "odelia", sub: "playbooks", about: "Playbooks: how Odelia does a job, saved to reuse", words: /\b(playbooks?|skills?|saved steps|how she does)\b|流程|技能|做法/i, say: { en: "where are Odelia's playbooks", zh: "流程在哪", yue: "睇吓佢嘅流程" } },
  { id: "leads", view: "odelia", sub: "leads", about: "Leads: the customers Odelia found for the business, and what each turned into", words: /\b(leads|prospects?|sales pipeline)\b|潜在客户|客户线索|线索|商机/i, say: { en: "show me my leads", zh: "潜在客户在哪", yue: "睇吓我嘅潛在客戶" } },
  { id: "ideas", view: "odelia", sub: "ideas", about: "Ideas: what Odelia can take on next, each with its reason from the business's records", words: /\b(ideas?|suggestions?|what (else )?can (you|she|odelia) do( for (me|us))?)\b|建议|点子/i, say: { en: "what else can odelia do for me", zh: "有什么建议", yue: "Odelia有咩建議" } },
  { id: "updates", view: "odelia", sub: "updates", about: "Updates: rule and fee changes from agencies", words: /\b(updates?|rule changes?|news|what changed)\b|更新|变化|新规/i, say: { en: "any rule changes from agencies", zh: "有什么新规", yue: "有咩新規" } },
  { id: "finances", view: "finances", about: "Finances (beta): accounts, money in and out, budgets, linked books and banks", words: /\b(financ\w*|money|cash|budgets?|spending|books|accounting|bank accounts?)\b|财务|资金|预算|记账/i, say: { en: "money in and out", zh: "打开财务", yue: "睇財務" } },
  { id: "headquarters", view: "hq", account: true, sample: true, name: { en: "Headquarters", zh: "总部" }, about: "Headquarters: every brand location's status for a franchisor", words: /\b(headquarters|hq|franchis\w*|all brands)\b|总部|加盟/i, say: { en: "all brands at a glance for the franchise", zh: "打开总部", yue: "去總部" } },
  { id: "partner", view: "partner", account: true, name: { en: "The partner program", zh: "合作伙伴计划" }, about: "Partners: brokers, landlords, accountants and franchisors who refer businesses; their link, code and commission", words: /\b(partner (program|portal|page|dashboard|sign ?up)|referral (link|code)s?|my referrals|my commissions?|commissions? (earned|paid|owed))\b|合作伙伴计划|推荐链接|推荐码|佣金/i, say: { en: "the partner program, my referral link", zh: "合作伙伴计划在哪", yue: "合作夥伴計劃喺邊" } },
  // Settings, by section
  { id: "settings", view: "settings", about: "Settings", words: /\b(settings?|preferences|options)\b|设置|偏好/i, say: { en: "open settings", zh: "设置在哪", yue: "設定喺邊" } },
  { id: "settings.account", view: "settings", sub: "account", about: "Account: the email signed in, the business, new business, sign out", words: /\b(account|email address|my email|sign out|log ?out|new business|switch business)\b|账户|账号|退出登录|登出|新建企业/i, say: { en: "how do I sign out", zh: "怎么退出登录", yue: "點樣登出" } },
  { id: "settings.password", view: "settings", sub: "security", spot: "password", opens: true, account: true, name: { en: "Changing your password", zh: "修改登录密码" }, about: "Password: change or reset the password used to sign in", words: /\b(pass ?words?|passcode|log ?in details|sign[- ]?in details|reset (my )?(login|password))\b|密码|登入|登录密码|改密码/i, say: { en: "change my login password", zh: "我想改密码", yue: "點樣改密碼" } },
  { id: "settings.two-step", view: "settings", sub: "security", spot: "two-step", opens: true, account: true, name: { en: "Two-step sign-in", zh: "两步验证" }, about: "Two-step sign-in: a code from the phone at every sign-in", words: /\b(two[- ]?(step|factor)|2fa|mfa|authenticator|verification code|one[- ]time code)\b|两步|双重验证|验证器/i, say: { en: "turn on two-factor", zh: "开启两步验证", yue: "點樣開兩步驗證" } },
  { id: "settings.security", view: "settings", sub: "security", account: true, name: { en: "Security", zh: "安全设置" }, about: "Security: two-step sign-in, password, signing out everywhere", words: /\b(security|secure|sessions?|devices?|sign out everywhere)\b|安全|设备|会话/i, say: { en: "sign out everywhere", zh: "安全设置", yue: "睇安全設定" } },
  { id: "settings.sso", view: "settings", sub: "sso", account: true, name: { en: "Single sign-on", zh: "单点登录" }, about: "Single sign-on for a company (Okta, Microsoft Entra, Google)", words: /\b(sso|single sign[- ]?on|okta|entra|saml)\b|单点登录/i, say: { en: "set up single sign-on with okta", zh: "单点登录", yue: "設定單點登錄" } },
  { id: "settings.pin", view: "settings", sub: "pin", account: true, name: { en: "The settings PIN", zh: "设置 PIN" }, about: "Settings PIN: a code before sensitive changes", words: /\bpin\b|PIN 码/i, say: { en: "change my settings PIN", zh: "修改PIN码", yue: "改PIN碼" } },
  { id: "settings.team", view: "settings", sub: "team", account: true, name: { en: "Your team", zh: "团队" }, about: "Team: invite people, their roles, remove someone", words: /\b(team|teammates?|invite|members?|users?|staff|employees?|colleagues?|partners?(?! (?:program|portal|page|dashboard|sign ?up|who))|roles?|add (someone|a person|my \w+))\b|团队|成员|邀请|同事|员工|角色/i, say: { en: "add my brother to the account", zh: "怎么邀请同事", yue: "唔該，點樣加同事" } },
  { id: "settings.billing", view: "settings", sub: "billing", account: true, sample: true, name: { en: "Plan and billing", zh: "方案与账单" }, about: "Plan and billing: the plan, invoices, payment method, Odelia's allowance and packs", words: /\b(billing|bills?|invoices?|plan|subscription|pay(ment)?( method)?|card|charge[sd]?|receipts? from placetta|upgrade|cancel (my )?plan|allowance|credits?|packs?)\b|账单|发票|付款|方案|订阅|信用卡|升级|额度/i, say: { en: "where do I see my invoices", zh: "我的账单", yue: "帳單喺邊" } },
  { id: "settings.integrations", view: "settings", sub: "integrations", about: "Connections: link apps (QuickBooks, Xero, Square, Toast, Shopify, Clover, Gmail, Outlook, Slack, Google Drive, Gusto) and disconnect them", words: /\b(integrations?|connect\w*|link(ed)? apps?|apps?|quickbooks|xero|square|toast|shopify|clover|gmail|outlook|slack|drive|dropbox|gusto|lark|wechat|line)\b|集成|连接|应用|企业微信|飞书/i, say: { en: "connect quickbooks", zh: "连接应用", yue: "點樣連接QuickBooks" } },
  { id: "settings.assistants", view: "settings", sub: "assistants", account: true, name: { en: "Using Placetta from Claude, ChatGPT or Cursor", zh: "AI 助手接入" }, about: "Assistants: use Placetta from Claude, ChatGPT or Cursor (MCP)", words: /\b(claude|chatgpt|cursor|mcp|assistants?|ai apps?)\b|助手/i, say: { en: "use Placetta from ChatGPT", zh: "AI助手设置", yue: "設定AI助手" } },
  { id: "settings.logins", view: "settings", sub: "logins", about: "Agency logins Odelia uses to file on portals, saved in the vault", words: /\b(agency logins?|portal logins?|saved logins?|portal passwords?|credentials)\b|机构登录|门户账号/i, say: { en: "my saved portal logins", zh: "机构登录在哪", yue: "機構登錄喺邊" } },
  { id: "settings.language", view: "settings", sub: "language", about: "Language of the app and of Odelia's replies", words: /\b(language|english|chinese|cantonese|translate)\b|语言|中文|英文|粤语|繁体|简体/i, say: { en: "switch the app to chinese", zh: "换成粤语", yue: "轉做粵語" } },
  { id: "settings.appearance", view: "settings", sub: "appearance", about: "Appearance: light or dark theme, accent color", words: /\b(appearance|theme|dark( mode)?|light mode|colou?rs?|accent)\b|外观|主题|深色|浅色|夜间|颜色/i, say: { en: "make it dark", zh: "换成深色模式", yue: "點樣轉做深色模式" } },
  { id: "settings.facts", view: "settings", sub: "facts", about: "Business facts: legal name, EIN, address, owners, entity type", words: /\b(business (facts|details|info)|legal name|ein|tax id|address|owners?|entity type|company details)\b|企业资料|公司信息|税号|地址/i, say: { en: "our legal name and EIN", zh: "企业资料", yue: "改公司地址" } },
  { id: "settings.house", view: "settings", sub: "house", about: "House rules: how Odelia writes and works for this business", words: /\b(house rules|instructions|tone|always|never)\b|规则|要求/i, say: { en: "house rules for how she writes", zh: "规则", yue: "睇吓規則" } },
  { id: "settings.entities", view: "settings", sub: "entities", about: "Legal entities the business files under", words: /\b(entities|llcs?|corporations?|subsidiar\w*)\b|法人实体|公司主体/i, say: { en: "the LLCs we file under", zh: "法人实体", yue: "公司主體喺邊" } },
  { id: "settings.agent", view: "settings", sub: "agent", about: "Agent and voice: read replies aloud, think longer on hard questions", words: /\b(voice|read (\w+ )?aloud|aloud|speak|think longer|agent settings)\b|语音|朗读/i, say: { en: "read replies aloud", zh: "语音设置", yue: "點樣開朗讀" } },
  { id: "settings.autonomy", view: "settings", sub: "autonomy", about: "How much Odelia does on her own: Ask me first, Usual, Autopilot", words: /\b(autonomy|autopilot|on her own|ask me first|auto[- ]?file|automatic\w*)\b|自主|自动驾驶|自动提交/i, say: { en: "turn on autopilot", zh: "自动驾驶", yue: "點樣開自動駕駛" } },
  { id: "settings.rules", view: "settings", sub: "brules", about: "Business rules: what Odelia always or never does", words: /\b(business rules?|rules?(?! changes?))\b|业务规则/i, say: { en: "business rules", zh: "业务规则", yue: "業務規則喺邊" } },
  { id: "settings.phone", view: "settings", sub: "phone", account: true, name: { en: "Texting and calling Odelia", zh: "发短信或致电 Odelia" }, about: "Odelia's phone number: text or call her", words: /\b(phone|text (her|odelia)|sms|call odelia|whatsapp)\b|电话|短信/i, say: { en: "text odelia from my phone", zh: "短信", yue: "用簡訊搵Odelia" } },
  { id: "settings.approvals", view: "settings", sub: "approvals", about: "Approvals: what always waits for the person", words: /\bapprov\w*\b|批准|审批/i, say: { en: "what waits for my approval", zh: "审批设置", yue: "批准喺邊度設定" } },
  { id: "settings.spending", view: "settings", sub: "spending", about: "Spending limits for what Odelia may buy", words: /\b(spending|limits?|budget for odelia|purchases?)\b|支出限额|消费/i, say: { en: "spending limits", zh: "支出限额", yue: "消費上限喺邊" } },
  { id: "settings.wallet", view: "settings", sub: "wallet", about: "Wallet: Link and Shop Pay, to pay for purchases the owner approved", words: /\b(wallet|shop ?pay|stripe link)\b|钱包/i, say: { en: "my wallet", zh: "钱包", yue: "錢包喺邊" } },
  { id: "settings.bank", view: "settings", sub: "bank", about: "The bank account government fees are paid from", words: /\b(fee account|pay fees from|bank for fees)\b|缴费账户/i, say: { en: "which account do we pay fees from", zh: "缴费账户", yue: "繳費賬戶喺邊" } },
  { id: "settings.memory", view: "settings", sub: "memory", about: "Memory: what Odelia remembers about the person, and past chats", words: /\b(memory|remember\w*|forget|past chats?)\b|记忆|记住|忘记/i, say: { en: "what do you remember about me", zh: "记忆", yue: "你記住咗咩" } },
  { id: "settings.business-memory", view: "settings", sub: "agentmemory", about: "What Odelia keeps about the business", words: /\b(business memory|what (she|odelia) knows)\b|企业记忆/i, say: { en: "what odelia knows about the business", zh: "企业记忆", yue: "企業記憶" } },
  { id: "settings.recording", view: "settings", sub: "recording", account: true, name: { en: "Screen recording consent", zh: "录屏同意" }, about: "Screen recording consent for Odelia's browser", words: /\b(record(ing)?|screen ?record\w*|consent)\b|录屏|录制|同意/i, say: { en: "screen recording consent", zh: "录屏", yue: "錄屏設定" } },
  { id: "settings.data", view: "settings", sub: "data", about: "Data: export everything, delete the workspace", words: /\b(export|download (my|all) data|delete (my )?(account|data|workspace)|data)\b|导出|删除账户|数据/i, say: { en: "export all my data", zh: "导出数据", yue: "點樣導出數據" } },
  { id: "settings.activity", view: "settings", sub: "activity", about: "Activity: every change, who made it, the audit log", words: /\b(activity|audit( log)?|history|who changed)\b|活动记录|审计|历史/i, say: { en: "who changed this", zh: "活动记录", yue: "活動記錄喺邊" } },
  { id: "settings.improve", view: "settings", sub: "improve", about: "Improve Odelia: tell her what she got wrong, asked twice or should do, in one sentence with blanks; see what shipped", words: /\b(feedback|improve odelia|tell odelia what to (fix|improve))\b|改善 ?odelia/i, say: { en: "give feedback", zh: "改善 Odelia", yue: "改善 Odelia 喺邊" } },
  { id: "settings.help", view: "settings", sub: "help", about: "Help: contact support", words: /\b(help|support|contact)\b|帮助|客服|联系/i, say: { en: "contact support", zh: "客服", yue: "搵客服" } },
  { id: "settings.contract", view: "settings", sub: "contract", account: true, name: { en: "Your contract and renewal", zh: "合同与续费" }, about: "Contract and renewal: the plan's term, auto-renew on or off", words: /\b((placetta|plan|yearly|annual) contract|contract (with placetta|and renewal)|auto[- ]?renew\w*|renewal of (my|our|the) plan)\b|方案合同|自动续费/i, say: { en: "turn off auto-renew", zh: "自动续费", yue: "點樣取消自動續費" } },
  { id: "settings.modules", view: "settings", sub: "modules", about: "Modules: add-ons the business grows into, on the same contract", words: /\b(modules?|add[- ]?ons?|extra features)\b|模块|附加功能/i, say: { en: "add-ons for my plan", zh: "模块", yue: "加模塊" } },
  { id: "settings.filingcap", view: "settings", sub: "filingcap", account: true, name: { en: "Filings past your plan", zh: "方案之外的申报" }, about: "Filings past the plan: how many are included each month and what each one past it costs", words: /\b(filings? (past|beyond|outside|over) (my|our|the) plan|extra filings?|filing (cap|limit|overage)s?|overages?)\b|方案之外|超出方案|额外申报/i, say: { en: "filings past my plan", zh: "方案之外的申报", yue: "超出方案嘅申報" } },
  { id: "settings.scim", view: "settings", sub: "scim", account: true, name: { en: "SCIM provisioning", zh: "自动开通（SCIM）" }, about: "Provisioning (SCIM): people added and removed by the company's identity provider", words: /\b(scim|provisioning|deprovision\w*)\b|自动开通/i, say: { en: "set up SCIM provisioning", zh: "自动开通", yue: "設定自動開通" } },
  { id: "settings.network", view: "settings", sub: "network", name: { en: "Odelia Network", zh: "Odelia 网络" }, about: "Odelia Network: connect with a business you trust (a franchisor, landlord or partner) so the two Odelias work together; share a link to connect, what's shared, asks from them, disconnecting", words: /\b(odelia network|connect (my |our )?odelias?|odelias? (work|working) together|connect with (my |our |the )?(franchisor|landlord|partner|brand)|share a link to connect|(other|their|another) (business'?s? )?odelia)\b|odelia\s*网络|连接.*odelia|odelia.*连接|与(房东|总部|合作伙伴|品牌)连接/i, say: { en: "connect with my landlord's Odelia", zh: "连接房东的 Odelia", yue: "連接業主嘅 Odelia" } },
  { id: "settings.hq", view: "settings", sub: "hq", account: true, name: { en: "Sharing with headquarters", zh: "与总部共享" }, about: "Sharing with headquarters: which franchisor sees the stores, and stopping it", words: /\b(what (does )?(hq|headquarters|(the |my |our )?franchisor) (sees?|can see)|shar(e|ing) with (hq|headquarters|(the |my |our )?franchisor)|(hq|headquarters) (access|sharing))\b|总部能看到|总部看到|与总部共享|共享给总部/i, say: { en: "what does headquarters see", zh: "总部能看到什么", yue: "總部睇到咩" } },
  { id: "settings.partner", view: "settings", sub: "partner", account: true, name: { en: "Sharing with the partner who referred you", zh: "与推荐您的合作伙伴共享" }, about: "Sharing with the partner who referred the business: what they see, and stopping it", words: /\b(partner who referred (me|us)|who referred (me|us)|referring partner|shar(e|ing) with (the|my|our) partner|what (the|my|our) partner (sees|can see))\b|推荐人|共享给合作伙伴/i, say: { en: "stop sharing with the partner who referred us", zh: "停止共享给推荐人", yue: "唔再共享畀推薦人" } },
  { id: "settings.skills", view: "settings", sub: "skills", about: "Skills: write your own, see the ones Placetta learned", words: /\b((write|make|add) (a |my own |our own )?skills?|my skills|custom skills?|skills? settings)\b|自定义技能|编写技能/i, say: { en: "write my own skill", zh: "自定义技能", yue: "自訂技能" } },
  { id: "settings.legal", view: "settings", sub: "legal", about: "Terms, privacy policy", words: /\b(terms|privacy( policy)?|legal)\b|条款|隐私/i, say: { en: "privacy policy", zh: "隐私条款", yue: "睇條款" } },
];

export const placeById = (id: string): Place | undefined => PLACES.find(p => p.id === id);

/** A place's short name, for "Here: Billing." */
export const placeName = (p: Place) => p.about.split(/[:,]/)[0].trim();

/** "Open the partner program" on the sample, where there's no account: said at once in the language asked, what the
 *  place is and that it opens in an account, with no model call (it could only say the place isn't there). null for a
 *  place the sample has. */
export function sampleAnswer(p: Place, zh: boolean): string | null {
  if (!p.account || p.sample) return null;
  const name = p.name ?? { en: placeName(p), zh: "这项功能" };
  if (zh) return `${name.zh}只在账户中提供，示例里没有。创建账户即可使用，免费，无需绑卡。`;
  return `${name.en} ${/^filings\b/i.test(name.en) ? "are" : "is"} only in an account, not in this sample. Create one to use it, free with no card.`;
}

/** The places as the tool's description lists them: "id: what's there", one a line. */
export const placeList = () => PLACES.map(p => `${p.id}: ${p.about}`).join("\n");

/* Chinese as it's typed in Hong Kong and Taiwan, and as Cantonese is said, read as the Simplified Mandarin the words
   above are written in: 點樣改密碼 is 怎么改密码, 喺邊度睇牌照 is 在哪看牌照, 帳單 is 账单. Only for finding the place; what
   was said is kept as said. T2S holds the Traditional forms (OpenCC cn → tw and cn → hk, the dictionary /hant.js uses)
   of every character these words and patterns use, plus 帳 and the characters Cantonese wording needs. */
const T2S_PAIRS = "並并備备傳传兩两刪删則则動动務务員员啓启啟启單单團团執执報报實实審审對对導导幫帮復复憶忆應应戶户換换據据數数書书會会條条業业構构標标機机歷历沒没淺浅準准為为發发碼码稅税簡简粵粤級级總总繳缴續续聯联號号裏里裡里規规觀观訂订計计記记設设許许話话語语請请證证讀读變变財财費费資资賬账載载連连進进鋪铺錄录錢钱門门閉闭開开間间閱阅閲阅關关隊队隱隐雙双電电頁页預预題题額额顏颜飛飞駕驾駛驶驗验體体麼么點点"
  + "帳账帐账檔档訊讯處处邊边樣样該该轉转個个這这嗎吗麼么"
  + "潛潜線线議议夥伙劃划薦荐鏈链傭佣塊块與与給给義义編编寫写"
  + "網网絡络東东連连檢检"
  + "運运營营測测爐炉貨货訓训練练習习圍围";
const T2S = new Map<string, string>();
for (let i = 0; i + 1 < T2S_PAIRS.length; i += 2) T2S.set(T2S_PAIRS[i], T2S_PAIRS[i + 1]);
const SAID: [RegExp, string][] = [
  [/唔该|麻烦你|请问/g, ""], [/点样|点么样/g, "怎么"], [/喺边度|喺边处|喺边|边度|边处/g, "在哪"], [/喺/g, "在"], [/睇/g, "看"],
  [/搵/g, "找"], [/(?:转|变)(?:做|成)/g, "换成"], [/入去/g, "去"], [/(?:点|撳|按)开/g, "打开"], [/嘅/g, "的"], [/咩/g, "什么"],
  [/设定/g, "设置"], [/档案/g, "文件"], [/简讯/g, "短信"], [/暗色|黑色模式/g, "深色"], [/重设/g, "重置"],
  [/自订/g, "自定义"], [/唔再/g, "停止"], [/畀/g, "给"],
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
  const rank = (p: Place) => ((p.spot ? 3 : 0) + (p.sub ? 2 : 0) + ((p.view === "settings" || p.view === "run") && p.sub ? 1 : 0)) * 1000 + Math.max(...[...t.matchAll(new RegExp(p.words.source, p.words.flags.includes("g") ? p.words.flags : p.words.flags + "g"))].map(m => m[0].length));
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
