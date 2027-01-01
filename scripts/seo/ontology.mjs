/* /permission-ontology (Dec 27, 2026): Placetta's method under one name, on one page. An ontology is a model of what exists;
   this one models what is allowed: who may say yes, what they require, where it's written, and how it's carried out.
   It is for the buyer of many openings (a brand's headquarters, a group, an agent's builder), and it asks for a conversation.
   The pages that sell one filing keep their plain words and their prices.

   Rules of this page:
   - a term is said only with the part of the product it names, in plain words beside it. No term without a part;
   - every number is read from its file when the page is built, never typed: a claim that can't be read from a file isn't made
     (no "leading", no multiples, nothing about another company);
   - what isn't switched on isn't said to be. A person authorizes; the page says so in its own section;
   - a name stands on this page only in the words the rest of the site already says it in: PROOF below is the customers page's
     row and stories and the home page's partners, each with its own page or person. No name is here that isn't there first;
   - the first screen works: pick a business and a city, and the model answers (site/ontology.js, whose KIT draws both). Its
     outlines are the Census's (site/data/jurisdictions, scripts/onto-geo.mjs), so the shapes are the places';
   - one accent, the house blue, on white: the picture is the color. A large buyer's first question is whether this is real.
   One page a language, built by build.mjs. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { cutDecl } from "./extract.mjs";
import { wallCount } from "./wall.mjs";

export const ONTO_PATHS = { en: "/permission-ontology", zh: "/zh/permission-ontology", hant: "/zh-hant/permission-ontology" };
export const ONTO_META = {
  title: { en: "The Permission Ontology: a live model of what governments require | Placetta", zh: "准入本体：政府准入要求的实时模型｜快哉" },
  desc: { en: "Placetta's Permission Ontology models the authority, obligation, evidence and action behind every permission a business needs, and resolves them in order for one location.",
    zh: "快哉的准入本体，把每一项许可背后的主管机构、义务、依据和行动编入同一个模型，并为一个地点推演出完整的办理顺序。" },
};
const JS = readFileSync("site/ontology.js", "utf8"), run = name => new Function("return (" + cutDecl(JS, name).code + ")")(), WORDS = run("WORDS");
export const KIT = (() => { const a = JS.indexOf("/* kit */"), b = JS.indexOf("/* /kit */"); if (a < 0 || b < a) throw new Error("ontology: site/ontology.js lost its kit marks"); return new Function(JS.slice(a, b) + "; return KIT")(); })();
/** The example the page opens on, and the point that's pressed. */
export const FIRST = { city: "los-angeles", kind: "restaurant" };
/** Who is named, and where the site already says so: customers (site/customers.html, MQ and its hero), partners (index.html #partners).
 *  [file, height, name in each language]. A dealer of a brand is not the brand, so Ferrari's dealer isn't in this row. */
export const PROOF = {
  teams: [["brands/bosch.png", 26, "Bosch", "博世"], ["ink/starbucks.png", 40, "Starbucks", "星巴克"], ["ink/stanford.svg", 22, "Stanford", "斯坦福大学"], ["ink/yale.svg", 23, "Yale", "耶鲁大学"]],
  partners: [["brands/anthropic-word.png", 15, "Anthropic", "Anthropic"], ["brands/nvidia-word.png", 22, "NVIDIA", "NVIDIA"], ["brands/google-word.svg", 26, "Google", "Google"], ["brands/aws.svg", 26, "AWS", "AWS"]],
};
const GEO = f => JSON.parse(readFileSync(`site/data/jurisdictions/${f}.json`, "utf8"));
const PLAN = f => JSON.parse(readFileSync(`site/guides/plan/${f}.json`, "utf8"));
const esc = KIT.esc, put = KIT.put, num = n => n.toLocaleString("en-US");

/** Every number on the page, from its file. */
export function ontoCounts() {
  const w = wallCount(), held = only => readdirSync("site/data/licenses").filter(f => f.endsWith(".json") && only.test(f)).reduce((n, f) => n + JSON.parse(readFileSync(`site/data/licenses/${f}`, "utf8")).rows.length, 0), named = held(/./);
  const m = JSON.parse(readFileSync("docs/eval-molds.json", "utf8")), t = m.same_form.third_business, fill = JSON.parse(readFileSync("scripts/seo/forms-count.json", "utf8"));
  if (!w.forms || !existsSync("site/guides/plan/evidence.json")) throw new Error("ontology: the built guides hold no evidence.json: npm run guides:build");
  return { authorities: w.agencies, sites: w.sites, countries: w.countries, evidence: w.n, forms: w.forms, permissions: named + w.forms, american: held(/^US/) + w.bands[0] + w.bands[1] + w.bands[2], after: t.with_molds.on_file_done_pct, right: t.with_molds.written_right_pct, before: t.today.on_file_done_pct, tested: m.forms, answers: fill.answers };
}
/** What Placetta's own server answers an agent that asks for this plan: written by scripts/ontology-test.mts --write, and checked by it. */
const CALL = JSON.parse(readFileSync("scripts/seo/ontology-call.json", "utf8"));

/** The states a plan's cities are in, as each language says them. */
const STATE = { AZ: ["Arizona", "亚利桑那州"], CA: ["California", "加利福尼亚州"], CO: ["Colorado", "科罗拉多州"], DC: ["District of Columbia", "哥伦比亚特区"], FL: ["Florida", "佛罗里达州"], GA: ["Georgia", "佐治亚州"], IL: ["Illinois", "伊利诺伊州"], MA: ["Massachusetts", "马萨诸塞州"], MD: ["Maryland", "马里兰州"], MI: ["Michigan", "密歇根州"], MN: ["Minnesota", "明尼苏达州"], NC: ["North Carolina", "北卡罗来纳州"], NJ: ["New Jersey", "新泽西州"], NV: ["Nevada", "内华达州"], NY: ["New York", "纽约州"], OH: ["Ohio", "俄亥俄州"], OR: ["Oregon", "俄勒冈州"], PA: ["Pennsylvania", "宾夕法尼亚州"], TN: ["Tennessee", "田纳西州"], TX: ["Texas", "得克萨斯州"], UT: ["Utah", "犹他州"], VA: ["Virginia", "弗吉尼亚州"], WA: ["Washington", "华盛顿州"] };

/** The counties those cities stand in, by their Chinese names as the plans write them; Orange is two places. */
const COUNTY = { "New York": "纽约", "Los Angeles": "洛杉矶", Harris: "哈里斯", "San Francisco": "旧金山", "Santa Clara": "圣克拉拉", Cook: "库克", King: "金", Suffolk: "萨福克", "Miami-Dade": "迈阿密戴德", Dallas: "达拉斯", Travis: "特拉维斯", "District of Columbia": "哥伦比亚特区", Fulton: "富尔顿", Philadelphia: "费城", Clark: "克拉克", Bexar: "贝克萨尔", Hillsborough: "希尔斯伯勒", "San Diego": "圣地亚哥", "Orange CA": "橙", "Orange FL": "奥兰治", Tarrant: "塔兰特", Maricopa: "马里科帕", Alameda: "阿拉米达", Sacramento: "萨克拉门托", Multnomah: "摩特诺玛", Collin: "科林", Arlington: "阿灵顿", Fairfax: "费尔法克斯", Middlesex: "米德尔塞克斯", Hudson: "哈德逊", Denver: "丹佛", Hennepin: "亨内平", Franklin: "富兰克林", "San Mateo": "圣马特奥", Bergen: "卑尔根", "Fort Bend": "本德堡", Gwinnett: "格威内特", Norfolk: "诺福克", Montgomery: "蒙哥马利", Wayne: "韦恩", Mecklenburg: "梅克伦堡", Davidson: "戴维森", "Salt Lake": "盐湖" };

const T = {
  en: {
    eye: "The Placetta platform", h1: "The Permission Ontology",
    lead: "The decision system for regulated expansion. It resolves which governments hold authority over a location, what each one requires, and the order in which to act.",
    talk: "Request a briefing", see: "How it works", biz: "Activity", city: "Location", next: "Next permission", prev: "Previous permission", plan: "See the full plan", play: "Walk the sequence", copy: "Copy link", close: "Back to the whole figure", again: "Walk it again",
    teams: "Trusted by teams at", partners: "Partnered with",
    finP: "That was one location. Bring us the next one, or the next hundred, and we'll resolve them with you, live.",
    proofK: "Case studies", proofH: `One opening,<span class="m">or a national program.</span>`,
    proof: [["27", "warehouses in six states, resolved into one sequence", "Yeesy Capital", "8 requirements in 3 stages, for a $240 million program", "/customers/yeesy-capital/", "Read the case study"], ["9", "permits and filings approved in 4 months", "Stanford", "“Placetta mapped the order, filed every one…” Stefan, Stanford University", "/customers#stories", "Read customer stories"], ["$38M", "first US factory, mapped from site to first shipment", "Qiaomu Foods", "8 requirements in 3 stages, in Ontario, California", "/customers/qiaomu-foods/", "Read the case study"]],
    fig: "The nation, the state, the county and the city over this address, with the permissions each one gives", seq: "The permissions, in filing order", away: "{n} more cities outside the United States",
    allK: "Ontology at scale", allH: `<b data-all-k>{k}</b> agencies.<span class="m">One answer.</span>`, allP: "Who a chain of this kind answers to in {c} American cities. Each column is a city, each step of it a permission. Change the business, and every city resolves at once.",
    allN: ["permissions, one list a city", "different filings", "cities", "states, counting DC"], allB: "Business", allT: "{city}: {n} permissions", allL: ["City", "County", "State", "Federal"], allA: "Bring your footprint to a briefing", allF: "The United States, with a column on each city as tall as the list of permissions a business of this kind needs there",
    saysH: `An ontology models what exists.<span class="m">This one models what is allowed.</span>`,
    says: "It encodes authority, obligation, evidence and action as one computable model, so executives, operators and AI agents act on the same facts.",
    dotK: "Ontology Engine", dotH: `{permissions} permissions.<span class="m">One executable sequence.</span>`,
    dotP: "Every dot is a permission on file. Set a location and an activity, and the engine lifts out what is within reach, keeps what applies and puts it in order.",
    dots: ["on file, across {countries} countries", "required, in order"],
    langK: "Ontology Language", langH: `Four primitives.<span class="m">Every permission, computable.</span>`,
    lang: [["Authority", "{authorities}", "authorities", "Who can say yes: each agency, its level of government and where its word holds."],
      ["Obligation", "{permissions}", "permissions, by name", "What must be true before you operate, under the name its government gives it, tied to its official page."],
      ["Evidence", "{evidence}", "sentences on record", "The authority's own words, the page they're on and the day they were last read."],
      ["Action", "{forms}", "filings, line by line", "The official instrument, taken apart field by field, and the route its authority accepts."]],
    check: "Check any of the {evidence} sentences at its source",
    engK: "Ontology Reasoning", engH: `Frontier models.<span class="m">Deterministic facts.</span>`,
    eng: [["Jurisdictional resolution", "Location, activity and ownership go in. The engine resolves which obligations apply, which don't, and the order they have to be met in."],
      ["Grounded inference", "Frontier AI models reason over the ontology. They don't supply its facts: a fee, a rule or a deadline is quoted from its authority, never generated."],
      ["Continuous verification", "Evidence is read again at its source every night. A sentence that can't be confirmed for 90 days leaves the model."]],
    memK: "Ontology Memory", memH: `Procedural memory.<span class="m">Compounding with every approval.</span>`, memP: "Each filing an owner approves teaches the ontology what the fields of that instrument are for. It keeps the structure and none of the business's data, so the third organization to file finds most of its known answers already in place.",
    mem: ["Without memory", "With memory"], memU: "of known answers in place before anyone types", memN: "Measured on {tested} official forms with sample businesses. Of the answers written this way, {right}% were right. Drawn here: page 1 of Los Angeles County's public health permit application, with {f0} of {fn} known answers in place, then {f1}.",
    govK: "Ontology Governance", govH: `Autonomy,<span class="m">under authority.</span>`,
    gov: "Agents prepare. People authorize. Nothing is filed, paid or sent until the owner says yes. The business stays the applicant of record, and Placetta acts on its written authorization.",
    log: [["Odelia", "Prepared the seller's permit"], ["Counsel", "Reviewed every line"], ["Owner", "Authorized the filing"], ["Odelia", "Submitted it to the agency"], ["Agency", "Confirmation recorded"]], logN: "An example of an audit trail",
    ctl: [["Role-based access", "Owner, admin, member and viewer. Only an owner approves a filing or a payment."], ["Exportable audit trail", "Sign-ins, roles, filings, approvals and payments, as a file your team can take."], ["Directory provisioning", "SCIM 2.0 brings people in and takes them out with your identity provider."],
      ["Retention control", "Conversations are kept 30, 90, 180 or 365 days. Your owner decides."], ["Tenant isolation", "Each workspace is separated by the database's own row-level rules."], ["Encryption", "In transit and at rest."]], govA: [["/trust", "Trust and security"], ["/authorization", "Filing authorization"]],
    toolK: "Ontology Toolchain", toolH: `Your own agents<span class="m">can query it today.</span>`,
    tool: "The ontology is open to outside agents over the Model Context Protocol. Claude, ChatGPT or an agent you built can ask what an opening requires and get structured answers, with the source on each one.", toolA: ["/assistants", "Connect an agent"], ask: "Request", got: "Response", more: "and the rest of the plan.",
    cost: "The price is public", endK: "Executive briefing", endH: `Bring one location.<span class="m">Leave with the sequence.</span>`,
    end: "Say where you're going next. The briefing writes itself: the authorities over it, their obligations and fees, and the order to act in. Programs are scoped to your footprint.",
    form: { email: "Work email", next: "Your next location", nextPh: "A warehouse in Dallas", ex: "Restaurant in Los Angeles", send: "Get the briefing", note: "The PDF downloads now. We'll only use your email to reply. We never sell it.", done: "Your briefing is in your downloads. We'll write to <b></b> to walk through it with you.", when: "When suits you?", many: "How many locations this year?", scales: ["1", "2 to 5", "6 to 25", "26 to 100", "More"] },
    bf: { one: ["{n} authority.", "{n} permission."], many: ["{n} authorities.", "{n} permissions."], fees: "in published fees", ready: "{f} in published fees.", forYou: "Prepared for you", forC: "Prepared for {c}", more: "And {n} more in the briefing.", confirm: "{by}, to confirm", none: "Add a city or a country, and what you're opening there.", open: "Open a restaurant in {p}", days: [], parts: ["morning", "afternoon"], free: "Free", src: "Each line comes from the agency's own page.",
      pdf: { kind: "Executive briefing", you: "Prepared for you", for: "Prepared for {c}", a: "authorities", a1: "authority", p: "permissions", p1: "permission", fees: "in published fees", seq: "The sequence", seqP: "In the order to act in. Fees are the ones each agency publishes; what an agency hasn't confirmed says so.", confirm: "to confirm", takes: "Takes", nextH: "What happens next", next: "We walk through this with you, line by line, and answer for your exact address. If you go ahead, Placetta prepares each filing for you to approve. Nothing is filed, paid or sent before you say yes.", law: "This briefing is information read from public sources, not legal advice. Agencies change their rules; check the linked page before you rely on a fee or a deadline.", vendor: "Placetta Inc., support@placetta.com" } },
  },
  zh: {
    eye: "快哉平台", h1: "准入本体",
    lead: "面向受监管扩张的决策系统。它推演出哪些政府对一个地点拥有管辖权、各自有什么要求，以及应当按什么顺序行动。",
    talk: "预约简报", see: "运作原理", biz: "业态", city: "地点", next: "下一项许可", prev: "上一项许可", plan: "查看完整清单", play: "逐项走一遍", copy: "复制链接", close: "回到全图", again: "再走一遍",
    teams: "这些团队信赖快哉", partners: "合作伙伴",
    finP: "这只是一个地点。带来下一个，或者下一百个，我们与您现场推演。",
    proofK: "客户案例", proofH: `一次开业，<span class="m">或全国布局。</span>`,
    proof: [["27", "座仓库，横跨六个州，理成一套顺序", "Yeesy Capital", "8 项要求，分 3 个阶段，总投资 2.4 亿美元", "/customers/yeesy-capital/", "阅读案例"], ["9", "项许可和申报，4 个月内全部获批", "斯坦福大学", "“快哉理清了先后顺序，逐项提交。”Stefan，斯坦福大学", "/customers#stories", "阅读客户故事"], ["3,800 万", "美元的首座美国工厂，从选址到第一批发货", "Qiaomu Foods", "8 项要求，分 3 个阶段，位于加州安大略市", "/customers/qiaomu-foods/", "阅读案例"]],
    fig: "这个地址之上的联邦、州、县、市，以及各自发放的许可", seq: "各项许可，按办理顺序", away: "美国以外，另有 {n} 个城市",
    allK: "规模化推演", allH: `<b data-all-k>{k}</b> 个主管机构，<span class="m">一个答案。</span>`, allP: "这类连锁进入 {c} 座美国城市，要面对这么多主管机构。一根柱子是一座城市，每一级是一项许可。换一种业态，所有城市同时重新推演。",
    allN: ["项许可，每座城市一张清单", "种不同的申请", "座城市", "个州（含哥伦比亚特区）"], allB: "业态", allT: "{city}：{n} 项许可", allL: ["市", "县", "州", "联邦"], allA: "带着您的版图来做简报", allF: "美国地图：每座城市立着一根柱子，高度是这类企业在当地需要的许可数量",
    saysH: `本体，描述存在什么。<span class="m">准入本体，描述允许什么。</span>`,
    says: "主管机构、义务、依据和行动，编入同一个可计算的模型。管理层、执行团队和 AI 智能体，凭同一份事实行动。",
    dotK: "本体引擎", dotH: `{permissions} 项许可，<span class="m">收敛为一套可执行的顺序。</span>`,
    dotP: "每一个点，都是一项在册许可。设定地点和业态，引擎便把可能涉及的逐一托起，留下真正适用的，排好先后。",
    dots: ["项在册，覆盖 {countries} 个国家和地区", "必须办理，顺序已定"],
    langK: "本体语言", langH: `四个基元，<span class="m">让每一项许可都可计算。</span>`,
    lang: [["主管机构", "{authorities}", "个主管机构", "谁有权批准：每个机构属于哪一级政府，管辖到哪里。"],
      ["义务", "{permissions}", "项许可，逐一具名", "经营之前必须满足什么：以政府自己的名称记录，并连到官方页面。"],
      ["依据", "{evidence}", "句官方原文", "主管机构自己的原话，出自哪一页，最近哪一天读过。"],
      ["行动", "{forms}", "项申请，逐行拆解", "官方文书逐栏拆开，并注明该机构接受的递交途径。"]],
    check: "从 {evidence} 句原文中任选一句，到官方页面核对",
    engK: "本体推理", engH: `前沿模型，<span class="m">确定的事实。</span>`,
    eng: [["管辖推演", "输入地点、业务和股权结构，引擎推演出哪些义务适用、哪些不适用，以及必须遵循的先后次序。"],
      ["有据推理", "前沿 AI 模型在本体之上推理，但不提供事实：每一笔规费、每一条规定、每一个期限，都引自主管机构，绝不生成。"],
      ["持续验证", "每晚回到官网，把依据重新读一遍。90 天内无法确认的原文，自动移出模型。"]],
    memK: "本体记忆", memH: `程序记忆，<span class="m">随每一次批准不断累积。</span>`, memP: "企业每批准一份申请，本体就学会这份文书各栏的用途。它只记结构，不留企业的任何数据，所以第三家企业来办时，大部分已知答案已经各就各位。",
    mem: ["没有记忆", "有了记忆"], memU: "的已知答案，在动笔之前已经就位", memN: "以 {tested} 份官方表格和样例企业实测。这样写下的答案，{right}% 正确。图中为洛杉矶县公共卫生许可证申请表第 1 页：{fn} 项已知答案，先就位 {f0} 项，后就位 {f1} 项。",
    govK: "本体治理", govH: `自主执行，<span class="m">授权在您。</span>`,
    gov: "智能体负责准备，由人来授权。负责人点头之前，不提交、不付款、不发送。企业始终是登记在册的申请人，快哉凭书面授权代为办理。",
    log: [["Odelia", "备妥销售许可证申请"], ["法务", "逐行审阅"], ["负责人", "授权提交"], ["Odelia", "向主管机构提交"], ["主管机构", "回执已存档"]], logN: "审计记录示例",
    ctl: [["分级权限", "所有者、管理员、成员、访客四级。只有所有者能批准申请和付款。"], ["审计记录可导出", "登录、权限、申请、审批和付款，全部可以导出成文件。"], ["目录同步", "通过 SCIM 2.0，人员随贵司的身份系统加入和移除。"],
      ["保留期限可控", "对话保留 30、90、180 或 365 天，由所有者决定。"], ["租户隔离", "每个工作区由数据库自身的行级规则隔开。"], ["加密", "传输与存储全程加密。"]], govA: [["/trust", "信任与安全"], ["/authorization", "申请授权书"]],
    toolK: "本体工具链", toolH: `您自己的智能体，<span class="m">今天就能查询。</span>`,
    tool: "本体通过模型上下文协议（MCP）向外部智能体开放。Claude、ChatGPT 或您自建的智能体，都能查询一次开业需要什么，得到结构化的答案，每一条都附出处。", toolA: ["/assistants", "接入智能体"], ask: "请求", got: "响应", more: "以及清单上的其余各项。",
    cost: "价格是公开的", endK: "管理层简报", endH: `带来一个地点，<span class="m">带走整套顺序。</span>`,
    end: "说出您的下一站，简报会自己写好：哪些机构有管辖权、各自的义务和规费，以及行动的先后。多地点项目，按您的布局量身定制。",
    form: { email: "工作邮箱", next: "下一个地点", nextPh: "在达拉斯开仓库", ex: "在洛杉矶开餐厅", send: "领取简报", note: "点按后即可存为 PDF。邮箱只用来回复您，绝不出售。", done: "简报已经打开，可以存为 PDF。我们会写信到 <b></b>，陪您逐项过一遍。", when: "什么时间方便？", many: "今年打算开几家？", scales: ["1", "2 至 5", "6 至 25", "26 至 100", "更多"] },
    bf: { one: ["{n} 个机构。", "{n} 项许可。"], many: ["{n} 个机构。", "{n} 项许可。"], fees: "官网公布的规费", ready: "官网公布的规费共 {f}。", forYou: "为您准备", forC: "为 {c} 准备", more: "简报里还有 {n} 项。", confirm: "{by}，待确认", none: "请写上城市或国家，以及要开什么。", open: "在{p}开餐厅", days: [], parts: ["上午", "下午"], free: "免费", src: "每一项都来自主管机构的官网。", pdf: {} },
  },
};

/** Four small drawings in the figure's own perspective, one a primitive: whose word it is, what is owed, what proves it, how it is done. */
const glyphs = (() => {
  const eye = KIT.see(KIT.YAW), at = (x, y, z = 0) => { const p = eye([x, y], z); return [p[0] - 450, p[1] - 576]; }, d = p => KIT.line(p) + "Z", box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const plate = (p, z, c, t = 5) => { const a = p.map(q => at(q[0], q[1], z)); return `<path class="gs" d="${d(a.map(([x, y]) => [x, y + t]))}"/><path class="${c}" d="${d(a)}"/>`; }, bar = (y, w) => `<path class="gl" d="${KIT.line([at(-44, y, 0), at(-44 + w, y, 0)])}"/>`, page = plate(box(-56, -70, 112, 140), 0, "gt", 6);
  const lift = (p, z) => { const a = p.map(q => at(q[0], q[1], 0)), b = p.map(q => at(q[0], q[1], z)); return `<path class="gc" d="${d([a[0], a[3], a[2], b[2], b[3], b[0]])}"/>`; }, quote = box(-44, -18, 88, 22);
  return [
    plate(KIT.round(56, 86), 0, "gt", 6) + plate(KIT.round(56, 60), 32, "gm", 6) + plate(KIT.round(48, 33), 64, "ga", 6),
    [[0, "gt"], [30, "gm"], [60, "ga"]].map(([z, c]) => plate(box(-50, -62, 100, 124), z - 6, c)).join(""),
    page + [-50, -34, 26, 42].map((y, i) => bar(y, [74, 56, 80, 48][i])).join("") + lift(quote, 34) + plate(quote, 34, "ga"),
    page + [0, 1, 2, 3, 4].map(i => plate(box(-44, -58 + i * 24, i % 2 ? 60 : 88, 14), i < 4 ? 11 : 0, i < 4 ? "ga" : "gm", i < 4 ? 9 : 0)).join(""),
  ].map(s => `<svg class="on-gl" viewBox="-96 -104 192 180" aria-hidden="true">${s}</svg>`);
})();

/** Page 1 of a real form, laid down in the figure's perspective: its words as bars, its boxes where they stand, and the ones whose
 *  answer is in place raised off it. npm run test:molds -- --draw lac-health-permit measured which (scripts/seo/ontology-form.json). */
const FORM = JSON.parse(readFileSync("scripts/seo/ontology-form.json", "utf8"));
const sheets = (() => {
  const eye = KIT.see(KIT.YAW), [w, h] = FORM.page, k = 0.7, q = (x, y, z = 0) => { const p = eye([(x - w / 2) * k, (y - h / 2) * k], z); return [p[0] - 450, p[1] - 576]; }, d = p => KIT.line(p) + "Z", box = (x, y, a, b, z) => [q(x, y, z), q(x + a, y, z), q(x + a, y + b, z), q(x, y + b, z)];
  const side = (p, t) => d([p[0], p[3], p[2], [p[2][0], p[2][1] + t], [p[3][0], p[3][1] + t], [p[0][0], p[0][1] + t]]), paper = box(0, 0, w, h), Z = 8, T = Math.round(Z * KIT.COS * 10) / 10, [a, b, c, e] = KIT.box([paper.flat()]), view = [a - 4, b - 14, c - a + 16, e - b + 40].map(Math.round).join(" ");
  const base = `<path class="fp-sh" d="${d(paper.map(([x, y]) => [x + 6, y + 18]))}"/><path class="fp-si" d="${side(paper, 7)}"/><path class="fp" d="${d(paper)}"/><path class="fw" d="${FORM.words.map(([x, y, l, t]) => d(box(x, y - t * 0.7, l, t * 0.5))).join("")}"/>`;
  return [1, 2].map(n => { const on = FORM.boxes.filter(x => x[4] && x[4] <= n), off = FORM.boxes.filter(x => !on.includes(x)); return `<svg viewBox="${view}" aria-hidden="true">${n === 1 ? `<defs><g id="on-form">${base}</g></defs>` : ""}<use href="#on-form"/>${[0, 1].map(m => `<path class="${m ? "fk" : "fb"}" d="${off.filter(x => !!x[4] === !!m).map(x => d(box(...x))).join("")}"/>`).join("")}${on.map(x => `<g class="fi${x[4] === 2 ? " new" : ""}"><path class="fs" d="${side(box(x[0], x[1], x[2], x[3], Z), T)}"/><path class="ft" d="${d(box(x[0], x[1], x[2], x[3], Z))}"/></g>`).join("")}</svg>`; });
})();

/** The whole country at once (2026-12-30): what a business of each kind is asked for in every American city on file. A city's four counts are its city's, its county's, its
 *  state's and the nation's, one character each; a filing two cities share is one filing, and an agency is counted once however many cities it answers for. */
const nation = (() => { let made = null; return () => {
  if (made) return made; const ix = PLAN("index"), said = PLAN("evidence"), geo = GEO("us"), us = ix.cities.filter(x => x[5] === "United States").sort((a, b) => a[1].localeCompare(b[1])), files = us.map(x => PLAN(x[0]));
  const kinds = Object.fromEntries(ix.kinds.map(([k]) => { let lines = 0, cities = 0, at = ""; const forms = new Set(), who = new Set(), states = new Set(); files.forEach((f, i) => { const g = f.g[k]; if (!g) { at += "...."; return; } const n = [0, 0, 0, 0]; cities++; states.add(us[i][7]); for (const j of g.f) { const r = f.f[j]; lines++; forms.add(r[6].i); who.add(r[2]); n[Math.max(0, Math.min(3, (said[r[6].i] || [0])[0] | 0))]++; } at += n.map(v => Math.min(35, v).toString(36)).join(""); }); return [k, [lines, forms.size, cities, states.size, who.size, at]]; }));
  // the map, in the figure's own perspective, as wide as the page
  const S = 1130, [a, b, c, d] = KIT.box(geo.nation), z = S / (c - a), to = (u, v) => [(u - (a + c) / 2) * z, (v - (b + d) / 2) * z], sy = Math.sin(KIT.YAW), cy = Math.cos(KIT.YAW), eye = ([p, q], h = 0) => [612 + p * cy - q * sy, 520 + (p * sy + q * cy) * KIT.SIN - h * KIT.COS], ring = r => { const o = []; for (let i = 0; i + 1 < r.length; i += 2) o.push(to(r[i], r[i + 1])); return o; }, path = (r, h) => KIT.line(ring(r).map(p => eye(p, h)));
  const side = r => { const p = ring(r).map(q => eye(q)), T = 13; let s = ""; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][0] < p[j][0]) s += `${KIT.line([p[j], p[i]])}v${T}L${Math.round(p[j][0] * 10) / 10} ${Math.round((p[j][1] + T) * 10) / 10}Z`; return s; };
  const svg = `<path class="as" d="${geo.nation.map(side).join("")}"/><path class="at" d="${geo.nation.map(r => path(r) + "Z").join("")}"/><path class="al" d="${geo.lines.map(r => path(r)).join("")}"/>`;
  made = { svg, kinds, us, at: us.map(x => { const p = geo.cities[x[0]]; return eye(to(p[3], p[4])).map(v => Math.round(v * 10) / 10); }) }; return made; }; })();

/** The executive briefing (2026-12-31): a line, the paper it writes, and that city behind it. What is here is the page's own example, whole without
 *  JavaScript; src/site/briefing.ts writes the next ones. The first paper's rows go with the page, so nothing is fetched before somebody types. */
function briefing(l, t, rows, chev) {
  const f = t.form, w = t.bf, put = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m)), L = rows.map(r => ({ name: r.name, by: r.agency, fee: r.fee, takes: r.time, sure: true, url: r.url, read: r.read })), by = new Set(L.map(r => r.by)).size, fee = L.reduce((a, r) => a + (Number((/\$(\d[\d,]*)/.exec(r.fee) ?? [])[1]?.replace(/,/g, "")) || 0), 0), sum = fee ? `$${fee.toLocaleString("en-US")}` : "", bare = s => s.replace(/^\{n\}\s*/, "").replace(/[.。]$/, ""), today = new Date(`${new Date().toISOString().slice(0, 10)}T12:00:00Z`);
  const nums = [[by, bare(w.many[0])], [L.length, bare(w.many[1])], ...(sum ? [[sum, w.fees]] : [])], chips = (q, h, list) => `<fieldset data-bf-q="${q}"><legend>${h}</legend><div>${list.map(x => `<button type="button" class="bf-chip" data-bf-pick="${esc(x)}" aria-pressed="false">${x}</button>`).join("")}</div></fieldset>`;
  void today; return `<section class="on-sec on-bf" id="briefing" data-bf data-bfw="${esc(JSON.stringify(w))}" data-bfr="${esc(JSON.stringify(L))}" data-bfp="${esc(JSON.stringify({ en: "Los Angeles", zh: "洛杉矶", big: 4000 }))}"><canvas class="bf-sky" data-bf-sky aria-hidden="true"></canvas>
<div class="gv-w"><form class="bf" data-brief novalidate><div class="bf-say"><p class="gv-eye">${t.endK}</p><h2>${t.endH}</h2><p class="on-big">${t.end}</p></div>
<div class="bf-ask"><label class="bf-line"><span>${f.next}</span><input name="next" value="${esc(f.ex)}" placeholder="${esc(f.nextPh)}" maxlength="200" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="go"></label><p class="bf-sum" data-bf-sum role="status">${put(w.many[0], { n: by })} ${put(w.many[1], { n: L.length })}${sum ? ` ${put(w.ready, { f: sum })}` : ""}</p></div>
<div class="bf-gap" data-bf-gap aria-hidden="true"></div>
<figure class="bf-paper" data-bf-paper><p class="bf-hd"><span>${t.endK}</span><span data-bf-for>${w.forYou}</span></p><h3 data-bf-t>${f.ex}</h3><dl data-bf-n>${nums.map(([n, x]) => `<div><dd>${n}</dd><dt>${x}</dt></div>`).join("")}</dl><ol data-bf-rows>${L.slice(0, 6).map((r, i) => `<li style="--i:${i}"><div><b>${esc(r.name)}</b><span>${esc(r.by)}</span></div><i>${esc(r.fee)}</i></li>`).join("")}</ol><p class="bf-more" data-bf-more>${L.length > 6 ? put(w.more, { n: L.length - 6 }) : ""}</p><figcaption>${w.src}</figcaption></figure>
<div class="bf-get"><div class="bf-mail"><label><span>${f.email}</span><input name="email" type="email" autocomplete="email" required maxlength="320" placeholder="you@company.com"></label><button type="submit" class="gv-btn">${f.send}</button></div><p class="on-note"><span data-say role="status"></span>${f.note}</p>
<div class="bf-done" data-done hidden tabindex="-1"><p>${f.done}</p>${chips("when", f.when, [])}${chips("many", f.many, f.scales)}</div><p class="on-links"><a class="gv-link" href="${l === "zh" ? "/zh" : ""}/pricing">${t.cost}${chev}</a></p></div></form></div></section>`;
}

export function ontoBody(l) {
  const t = T[l], L = l === "zh" ? 1 : 0, w = WORDS[l], c = ontoCounts(), n = { ...Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === "number" ? num(v) : v])), f0: FORM.before, f1: FORM.after, fn: FORM.known }, say = s => put(s, n);
  const city = PLAN(FIRST.city), g = city.g[FIRST.kind], rows = KIT.rows(city, FIRST.kind, PLAN("evidence"), L), on = 0;
  const near = JSON.parse(readFileSync("src/licenses/cityCounts.json", "utf8")), ix = PLAN("index"), us = ix.cities.filter(x => x[5] === "United States").sort((a, b) => a[1].localeCompare(b[1])), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const town = us.find(x => x[0] === FIRST.city), open = l === "zh" ? "/zh/plan" : "/plan", geo = GEO("us"), st = geo.in[geo.cities[FIRST.city][0]], S = KIT.scene(KIT.plates(geo, st, FIRST.city), rows.map(r => r.level), { yaw: KIT.YAW, open: 1, on: -1, gap: 104 });
  const zhc = slug => { const c = geo.cities[slug]; return c && L ? COUNTY[c[2]] ?? COUNTY[`${c[2]} ${c[0]}`] : ""; }, gone = us.filter(x => !geo.cities[x[0]] || !STATE[x[7]] || (L && !zhc(x[0]))); if (gone.length) throw new Error(`ontology: no outline for ${gone.map(x => x[0]).join(", ")}: add it to scripts/onto-geo.mjs, and its county and state here`);
  const pct = (v, of) => `${Math.round((v / of) * 1e4) / 100}%`, tags = KIT.names(geo, FIRST.city, STATE[town[7]][L], town[1 + L], rows, w, zhc(FIRST.city)), reach = near[FIRST.city] + rows.length;
  const N = nation(), all = N.kinds[FIRST.kind];
  const chev = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const line = (k, v, last, pad = "  ") => `${pad}<i>${k}</i>: ${typeof v === "object" ? `{\n${lines(v, pad + "  ")}${pad}}` : esc(JSON.stringify(v))}${last ? "" : ","}\n`;
  const lines = (o, pad) => Object.entries(o).map(([k, v], i, a) => line(k, v, i === a.length - 1, pad)).join("");
  const f = t.form, box = (name, label, attrs) => `<label><span>${label}</span><input name="${name}" ${attrs}></label>`;
  return `<section class="on-top" data-onto${l === "zh" ? ` data-words="${esc(JSON.stringify(w))}"` : ""} data-biz="${FIRST.kind}" data-city="${FIRST.city}" data-on="${on}"><div class="gv-w">
<div class="on-say"><p class="gv-eye">${t.eye}</p><h1>${t.h1}</h1><p class="gv-lead">${t.lead}</p><p class="gv-ctas"><a class="gv-btn" href="#briefing">${t.talk}</a><a class="gv-btn gv-ghost" href="#engine">${t.see}</a></p>
<div class="on-who">${[["teams", PROOF.teams], ["partners", PROOF.partners]].map(([k, list]) => `<div><p>${t[k]}</p><ul>${list.map(([src, h, ...a]) => `<li><img src="/logos/${src}" alt="${a[L]}" style="--h:${h}px" decoding="async"></li>`).join("")}</ul></div>`).join("")}</div></div>
<div class="on-stage"><div class="on-pick"><label><span>${t.biz}</span><select data-biz>${ix.kinds.map((k, i) => `<option value="${k[0]}" data-n="${i}"${k[0] === FIRST.kind ? " selected" : ""}>${esc(cap(k[1 + L]))}</option>`).join("")}</select></label>
<label><span>${t.city}</span><select data-city>${us.map(x => `<option value="${x[0]}" data-k="${x[4].join(" ")}" data-near="${near[x[0]]}" data-state="${esc(STATE[x[7]][L])}"${L ? ` data-county="${zhc(x[0])}"` : ""}${x[0] === FIRST.city ? " selected" : ""}>${esc(x[1 + L])}</option>`).join("")}</select></label>
<button type="button" class="gv-btn on-play" data-play aria-pressed="false"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path class="go" d="M4 2.6v10.8L13.2 8z"/><path class="st" d="M4 3h3v10H4zM9 3h3v10H9z"/></svg><span>${t.play}</span></button></div>
<div class="on-fig go up" data-fig><div class="on-map" data-map data-bleed><svg viewBox="0 0 ${KIT.W} ${KIT.H}" role="img" aria-label="${esc(t.fig)}">${S.svg}</svg>
${tags.map((h, i) => `<p class="on-tag" data-tag="${i}"${i < 3 ? ` style="right:${pct(KIT.W - S.tags[i][0] + 30, KIT.W)};top:${pct(S.tags[i][1], KIT.H)}"` : ""}>${h}</p>`).join("")}<p class="on-tip" data-tip hidden></p></div>
<div class="on-card" data-card><i class="on-bar" data-bar style="--p:${1 / rows.length}"></i><div class="on-go"><p class="on-at" data-at>${KIT.at(rows[on], on, w, rows.length)}</p><button type="button" class="on-ar" data-prev disabled aria-label="${esc(t.prev)}">${chev}</button><button type="button" class="on-ar" data-next aria-label="${esc(t.next)}">${chev}</button><button type="button" class="on-x" data-close aria-label="${esc(t.close)}"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></div>
<div data-body aria-live="polite">${KIT.card(rows[on], w, L)}</div><button type="button" class="on-txt" data-copy data-say="${esc(t.copy)}">${t.copy}</button>
<div data-fin hidden><h2></h2><p>${t.finP}</p><form novalidate><label><span>${t.form.email}</span><input name="email" type="email" autocomplete="email" required maxlength="320"></label><button type="submit" class="gv-btn">${t.talk}</button><p class="on-note"><span data-say role="status"></span>${t.form.note}</p><p class="on-done" data-done hidden tabindex="-1">${t.form.done}</p></form><button type="button" class="on-txt" data-again>${t.again}</button></div></div></div></div>
<div class="on-one"><p class="on-sum"><span data-sum aria-live="polite">${put(w.sum, { n: rows.length, k: g.k })}</span><a class="gv-link" data-plan-link data-to="${open}" href="${open}?kind=${FIRST.kind}&amp;city=${FIRST.city}">${t.plan}${chev}</a><a class="gv-link on-away" href="${open}?kind=${FIRST.kind}&amp;city=london">${put(t.away, { n: ix.cities.length - us.length })}${chev}</a></p>
<ol class="on-seq" data-seq aria-label="${esc(t.seq)}">${KIT.steps(rows, -1, w)}</ol></div>
</div></section>
<section class="on-sec on-proof"><div class="gv-w"><p class="gv-eye">${t.proofK}</p><h2>${t.proofH}</h2>
<ul class="on-3">${t.proof.map(([v, u, who, p, href, go]) => `<li><p class="on-n"><b>${v}</b><span>${u}</span></p><h3>${who}</h3><p>${p}</p><a class="gv-link" href="${href}">${go}${chev}</a></li>`).join("")}</ul></div></section>
<section class="on-sec on-dark on-land" id="scale"><div class="gv-w" data-all>
<div class="on-ah"><p class="gv-eye">${t.allK}</p><h2>${put(t.allH, { k: all[4] })}</h2><p class="on-big">${put(t.allP, { c: N.us.length })}</p></div>
<label class="on-ab"><span>${t.allB}</span><select data-all-biz>${ix.kinds.map(k => `<option value="${k[0]}"${k[0] === FIRST.kind ? " selected" : ""}>${esc(cap(k[1 + L]))}</option>`).join("")}</select></label>
<div class="on-us"><svg viewBox="0 0 1200 820" role="img" aria-label="${esc(t.allF)}">${N.svg}</svg><canvas aria-hidden="true"></canvas><p class="on-ut" data-all-tip hidden></p></div>
<ul class="on-al">${t.allL.map((x, i) => `<li><i data-lv="${i}"></i>${x}</li>`).join("")}</ul>
<div class="on-af"><ol class="on-an" aria-live="polite">${t.allN.map((x, i) => `<li><b data-all-n="${i}">${num(all[i])}</b><span>${x}</span></li>`).join("")}</ol>
<p class="gv-ctas on-ag"><a class="gv-btn" href="#briefing" data-all-go>${t.allA}</a></p></div>
<script type="application/json" data-all-data>${JSON.stringify({ at: N.at, names: N.us.map(x => x[1 + L]), slugs: N.us.map(x => x[0]), kinds: N.kinds, tip: t.allT, plan: open }).replace(/</g, "\\u003c")}</script>
</div></section>
<section class="on-sec on-line"><div class="gv-w"><h2>${t.saysH}</h2><p class="on-big">${t.says}</p></div></section>
<section class="on-sec on-dark" id="engine"><div class="gv-w on-field" data-dots data-n="${c.permissions}" data-near="${reach}" data-need="${rows.length}"><div class="on-fh"><p class="gv-eye">${t.dotK}</p><h2>${say(t.dotH)}</h2><p class="on-big">${t.dotP}</p></div>
<canvas aria-hidden="true"></canvas>
<ol><li data-c><b>${n.permissions}</b><span>${say(t.dots[0])}</span></li><li data-c><b>${num(reach)}</b><span>${put(w.near, { c: esc(town[1 + L]) })}</span></li><li data-c><b>${rows.length}</b><span>${t.dots[1]}</span></li></ol></div></section>
<section class="on-sec"><div class="gv-w"><p class="gv-eye">${t.langK}</p><h2>${t.langH}</h2>
<ul class="on-4">${t.lang.map(([h, v, u, p], i) => `<li>${glyphs[i]}<h3>${h}</h3><p class="on-n"><b>${say(v)}</b><span>${u}</span></p><p>${p}</p></li>`).join("")}</ul><p class="on-links on-check"><a class="gv-link" href="${l === "zh" ? "/zh" : "/"}#wall">${say(t.check)}${chev}</a></p></div></section>
<section class="on-sec on-next"><div class="gv-w"><p class="gv-eye">${t.engK}</p><h2>${t.engH}</h2>
<ul class="on-3">${t.eng.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ul></div></section>
<section class="on-sec on-tint"><div class="gv-w"><div class="on-hd"><div><p class="gv-eye">${t.memK}</p><h2>${t.memH}</h2></div><p class="on-big">${t.memP}</p></div>
<figure class="on-mem">${[c.before, c.after].map((v, i) => `<div>${sheets[i]}<p><span>${t.mem[i]}</span><b>${v}%</b><span>${t.memU}</span></p></div>`).join("")}<figcaption>${say(t.memN)}</figcaption></figure></div></section>
<section class="on-sec"><div class="gv-w"><div class="on-two"><div><p class="gv-eye">${t.govK}</p><h2>${t.govH}</h2><p class="on-big">${t.gov}</p><p class="on-links">${t.govA.map(([u, x]) => `<a class="gv-link" href="${u}">${x}${chev}</a>`).join("")}</p></div>
<figure class="on-log"><ol>${t.log.map(([who, what], i) => `<li${i === 2 ? ' class="yes"' : ""}><b>${who}</b><span>${what}</span></li>`).join("")}</ol><figcaption>${t.logN}</figcaption></figure></div>
<ul class="on-ctl">${t.ctl.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join("")}</ul></div></section>
<section class="on-sec on-tint"><div class="gv-w on-two"><div><p class="gv-eye">${t.toolK}</p><h2>${t.toolH}</h2><p class="on-big">${t.tool}</p><p class="on-links"><a class="gv-link" href="${t.toolA[0]}">${t.toolA[1]}${chev}</a></p></div>
<div class="on-code" translate="no"><p>${t.ask}</p><pre>plan_preview({
${lines(CALL.args, "  ")}})</pre><p>${t.got}</p><pre>{
${lines(CALL.permit, "  ")}}</pre><p class="on-more">${t.more}</p></div></div></section>
${briefing(l, t, rows, chev)}`;
}

export const ONTO_CSS = `/* /permission-ontology, built by scripts/seo/ontology.mjs: don't edit here. On the government page's type and buttons
   (government.css). White, ink and one blue, one dark band; the figures are the pictures. No rules between things, no boxes round words. */
html body{background:#FFFFFF}
html .snw{background:rgba(238,242,247,.94)}
.gvm{overflow-x:clip}
.gv{--fg:#0E131A;--fg2:#4D5866;--fg3:#66717F;--fgh:#8592A3;--ac:#1F4E86;--cool:#EEF2F7;--night:#0C1B2E}
.gv .gv-eye{color:var(--ac);margin-bottom:14px}
.on-top{background:var(--cool);padding-block:28px 44px}
.on-top>.gv-w{display:grid;gap:20px;grid-template-columns:minmax(0,1fr);position:relative}
.gv .on-top h1{font-size:clamp(46px,5.2vw,66px);line-height:1.02}
html[lang^="zh"] .gv .on-top h1{font-size:clamp(42px,4.8vw,62px);line-height:1.15}
.on-top .gv-lead{margin-top:20px;max-width:27em;color:var(--fg2)}
.on-top .gv-ctas{margin-top:26px}
.gv .on-top .gv-ghost{background:transparent;box-shadow:inset 0 0 0 1px rgba(14,19,26,.22)}
.gv .on-top .gv-ghost:hover{background:#FFFFFF}
.on-who{display:grid;gap:20px;margin-top:36px}
.gv .on-who p{font-size:14px;line-height:20px;color:var(--fg3)}
.gv .on-who ul{display:flex;flex-flow:row wrap;justify-content:flex-start;align-items:center;gap:8px 26px;min-height:42px;margin-top:6px}
.on-who li{display:grid;align-items:center;height:42px}
.on-who img{display:block;width:auto;height:var(--h);filter:brightness(0);opacity:.82}
.on-stage{display:grid;gap:12px;min-width:0;align-content:start;scroll-margin-top:76px}
.on-pick{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:end}
.gv .on-play{grid-column:1/-1;display:flex;justify-content:center;align-items:center;gap:10px;height:48px;padding:0 20px;border-radius:10px;cursor:pointer;white-space:nowrap}
.on-play path{fill:currentColor}.on-play .st,.on-play[aria-pressed="true"] .go{display:none}.on-play[aria-pressed="true"] .st{display:block}
.on-pick label{display:grid;gap:6px;min-width:0}
.on-pick label span{font-size:14px;line-height:20px;font-weight:500;color:var(--fg)}
.on-pick select{width:100%;height:48px;padding:0 16px;border:0;border-radius:10px;background:#FFFFFF;box-shadow:inset 0 0 0 1px rgba(14,19,26,.18);font:500 16px/1.2 var(--sans);color:var(--fg);-webkit-appearance:none;appearance:none}
.on-pick select{padding-right:40px;background:#FFFFFF url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%234D5866' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E") no-repeat right 14px center;text-overflow:ellipsis;cursor:pointer}
.on-pick select:focus-visible{outline:2px solid var(--ac);outline-offset:1px}
.gv .on-sum{display:flex;flex-wrap:wrap;align-items:center;gap:6px 28px;font-size:16px;line-height:24px;color:var(--fg2);font-variant-numeric:tabular-nums}
.on-sum span{min-height:24px}
.gv .on-check{margin-top:40px}
/* the figure. Its sheet is a tenth wider than the nation on the right, so it stands a little right of its column: what runs past the
   screen there is empty (data-bleed), and the plates' names have the room on the left */
.on-map{position:relative}
.on-fig{position:relative;width:100%;max-width:860px;margin-inline:auto;scroll-margin-top:72px}
.on-map>svg{display:block;width:100%;height:auto;overflow:visible;touch-action:manipulation}
/* close to a point the figure is a window: its edges fade, so nothing is cut */
.on-fig.near .on-map>svg{overflow:hidden}
.on-map::after{content:"";position:absolute;inset:-1px;pointer-events:none;opacity:0;transition:opacity .3s;background:linear-gradient(90deg,var(--cool),rgba(238,242,247,0) 7%,rgba(238,242,247,0) 93%,var(--cool)),linear-gradient(var(--cool),rgba(238,242,247,0) 7%,rgba(238,242,247,0) 93%,var(--cool))}
.on-fig.near .on-map::after{opacity:1}
.on-map>svg path{fill:none;stroke-linejoin:round}
.on-map>svg .sh{fill:#17263C;opacity:.09}
.on-map>svg .si{fill:#A9BCD3}.on-map>svg .to{fill:#FFFFFF;stroke:#8198B4;stroke-width:1}.on-map>svg .li{stroke:#CBD7E5;stroke-width:.8}
.on-map>svg [data-lv="2"] .to{fill:#F7FAFD}.on-map>svg [data-lv="1"] .to{fill:#DCE8F5}.on-map>svg [data-lv="1"] .si{fill:#8FA9C8}
.on-map>svg [data-lv="0"] .to{fill:#7399C6;stroke:#4A74A6}.on-map>svg [data-lv="0"] .si{fill:#3F6796}.on-map>svg [data-lv="0"] .li{stroke:#96B5D8}
.on-map>svg .sp{fill:#7399C6;stroke:#3F6796;stroke-width:1}
.on-map>svg .co{fill:#7399C6;opacity:.14}.on-map>svg .cl{stroke:#7399C6;stroke-width:1;opacity:.8}
.on-map>svg .ro{stroke:#1F4E86;stroke-width:1.5;opacity:.34}.on-map>svg .rp{stroke:#1F4E86;stroke-width:2.4}.on-map>svg .rn{stroke:#0E131A;stroke-width:3}
.nd{cursor:pointer}
.nd circle{fill:#FFFFFF;stroke:#0E131A;stroke-width:1.5;transition:fill .18s}
.nd text{font:600 13.5px/1 var(--sans);font-variant-numeric:tabular-nums;text-anchor:middle;fill:#0E131A;pointer-events:none}
.nd:hover circle{fill:#DCE8F5}
.nd.did circle{fill:#1F4E86;stroke:#1F4E86}.nd.on circle{fill:#0E131A}:is(.nd.on,.nd.did) text{fill:#FFFFFF}
.nd.did:hover circle{fill:#2F69AC}
.gv .on-tip{position:absolute;z-index:3;display:grid;gap:1px;width:max-content;max-width:270px;padding:10px 14px;border-radius:10px;background:var(--fg);color:#FFFFFF;font-size:14px;line-height:20px;transform:translateY(-50%);pointer-events:none}
.gv .on-tip[hidden]{display:none}.on-tip span{font-weight:500}.on-tip small{font-size:13px;line-height:18px;color:#C9D8E9}
.gv .on-tag{position:absolute;display:grid;gap:0;transform:translateY(-50%);text-align:right;white-space:nowrap;font-size:13px;line-height:18px;color:var(--fg2);transition:opacity .25s;pointer-events:none;text-shadow:0 0 2px var(--cool),0 0 2px var(--cool),0 0 3px var(--cool),0 0 3px var(--cool),0 0 4px var(--cool),0 0 5px var(--cool)}
.on-tag::before{content:"";position:absolute;left:calc(100% + 6px);top:50%;width:18px;height:1px;background:#8198B4}
.on-tag b{font-weight:600;color:var(--ac)}.on-tag span{font-weight:500;color:var(--fg)}.on-tag small{font-size:13px}
.gv .on-tag[data-tag="3"]{left:9%;bottom:0;transform:none;text-align:left}
.on-tag[data-tag="3"]::before{display:none}
@media (prefers-reduced-motion:no-preference){
.on-fig.up [data-lv]{animation:on-up .9s cubic-bezier(.2,.75,.2,1) both}
.on-fig.up [data-lv="2"]{animation-delay:.16s}.on-fig.up [data-lv="1"]{animation-delay:.32s}.on-fig.up [data-lv="0"]{animation-delay:.48s}
.on-fig.go .ro{stroke-dasharray:1;animation:on-draw 1.7s cubic-bezier(.45,0,.2,1) both}
.on-fig.up .ro{animation-delay:.9s}
.on-fig.go .nd{animation:on-in .35s ease both;animation-delay:calc(var(--i)*70ms)}
.on-fig.up .nd{animation-delay:calc(.8s + var(--i)*80ms)}
.on-fig.up .rn{animation:on-in .4s ease 2.3s both}
@keyframes on-up{from{opacity:0;transform:translateY(54px)}}
@keyframes on-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes on-in{from{opacity:0}}
}
/* the filing order by name, and the one permission taken apart */
.on-one{display:grid;gap:14px;min-width:0}
.gv .on-seq{display:none}
.on-seq button{display:grid;grid-template-columns:26px minmax(0,1fr);gap:1px 10px;width:100%;align-content:start;padding:10px 12px;border:0;border-radius:10px;background:none;font:400 15px/21px var(--sans);text-align:left;color:var(--fg);cursor:pointer}
.on-seq b{grid-row:1/span 2;font-weight:600;font-variant-numeric:tabular-nums;color:var(--ac)}
.on-seq span{font-weight:500}.on-seq small{font-size:14px;line-height:19px;color:var(--fg2)}
.on-seq button:hover{background:#FFFFFF}
.on-seq button[aria-pressed="true"]{background:var(--fg);color:#FFFFFF}
.on-seq button[aria-pressed="true"] :is(b,small){color:#C9D8E9}
.on-seq button:focus-visible,.on-ar:focus-visible,.on-x:focus-visible,.on-txt:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.on-card{position:relative;display:grid;gap:8px;align-content:start;justify-items:stretch;margin-top:14px;padding:14px 20px 12px;border-radius:18px;background:#FFFFFF;box-shadow:0 1px 2px rgba(14,19,26,.05),0 24px 60px -30px rgba(14,30,54,.45);overflow:hidden;touch-action:pan-y}
.on-card>:is([data-body],[data-fin]){padding-right:10px}
.on-bar{position:absolute;inset:0 auto auto 0;width:100%;height:4px;background:var(--ac);transform-origin:0 0;transform:scaleX(var(--p));transition:transform .6s cubic-bezier(.3,.7,.2,1)}
.gv .on-go{display:flex;align-items:center;gap:6px;min-height:44px}
.gv .on-at{display:flex;gap:10px;margin-right:auto;font-size:14px;line-height:20px;color:var(--fg3);font-variant-numeric:tabular-nums}
.on-at b{font-weight:600;color:var(--ac)}
html .gv .on-card h2{font:600 21px/28px var(--sans);letter-spacing:-.01em}
.on-card dl{display:grid;gap:9px;margin:10px 0 0}
.on-card dl div{display:grid;gap:1px;align-content:start;min-width:0}
.on-card dt{font-size:13px;line-height:18px;font-weight:500;color:var(--ac)}
.on-card dd{min-width:0;margin:0;font-size:15px;line-height:22px;color:var(--fg);overflow-wrap:break-word}
.on-card dd a{color:var(--fg);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}
.on-card dd small{font-size:14px;color:var(--fg3);white-space:nowrap}
.on-card q{quotes:"\\201C" "\\201D"}
.on-ac span{margin-right:14px}.on-ac span.t{display:block;margin:0}
.on-x{display:none;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:10px;background:none;color:var(--fg2);cursor:pointer}
.on-x:hover{background:var(--cool)}
.on-ar{display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:10px;background:var(--cool);color:var(--fg);cursor:pointer}
.on-ar:hover{background:#DCE8F5}.on-ar:disabled{opacity:.4;cursor:default}.on-ar[data-prev] svg{transform:scaleX(-1)}
.on-txt{justify-self:start;height:44px;margin-left:-12px;padding:0 12px;border:0;border-radius:10px;background:none;font:500 15px/1 var(--sans);color:var(--fg);cursor:pointer}
.on-txt:hover{background:var(--cool)}
.on-card h2 span{display:block}
[data-fin]:not([hidden]){display:grid;gap:14px;justify-items:start}[data-fin]>p{font-size:16px;line-height:25px;color:var(--fg2)}
[data-fin] form{display:grid;gap:12px;width:100%}[data-fin] label{display:grid;gap:6px;font-size:14px;line-height:20px;font-weight:500}
[data-fin] input{width:100%;height:48px;padding:0 16px;border:0;border-radius:10px;box-shadow:inset 0 0 0 1px rgba(14,19,26,.22);font:500 16px/1.2 var(--sans);color:var(--fg)}
[data-fin] input:focus-visible{outline:2px solid var(--ac);outline-offset:1px}[data-fin] input[aria-invalid="true"]{box-shadow:inset 0 0 0 2px #B3261E}
[data-fin] form.sent>:not(.on-done){display:none}
@media (prefers-reduced-motion:no-preference){.on-card.fresh [data-body]>*{animation:on-say .38s cubic-bezier(.2,.75,.2,1) .12s both}@keyframes on-say{from{opacity:0;transform:translateY(10px)}}}
/* what it has been used on */
.on-proof .on-n{gap:6px;align-content:start}.on-proof .on-n span{font-size:16px;line-height:24px;color:var(--fg2)}.on-proof h3{margin-top:10px}.on-proof .on-3 b{white-space:nowrap}
@media (min-width:1024px){.on-proof .on-3 li{grid-template-rows:subgrid;grid-row:span 4}.gv .on-proof .on-3{row-gap:8px}}
/* the sections */
.on-sec{padding-block:72px;scroll-margin-top:64px}
.on-tint{background:var(--cool)}
.gv .on-sec h2{font-size:clamp(35px,4.7vw,64px);line-height:1.04}
html[lang^="zh"] .gv .on-sec h2{font-size:clamp(28px,3.5vw,46px);line-height:1.28}
.on-big{max-width:34em;font-size:18px;line-height:29px;color:var(--fg2)}
.on-line .gv-w,.on-hd,.on-two{display:grid;gap:24px;grid-template-columns:minmax(0,1fr)}
.on-two h2+.on-big{margin-top:22px}
.gv .on-links{display:flex;flex-wrap:wrap;gap:10px 28px;margin-top:22px}
/* the whole country at once: the words in the corner the map leaves empty, the counts in the other */
.gv .on-land h2 b{font-weight:inherit;color:inherit;font-variant-numeric:lining-nums tabular-nums}
.on-land .gv-w{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:20px}
.on-ah .on-big{margin-top:20px;max-width:27em}
.on-ab{display:grid;gap:6px;grid-template-columns:minmax(0,1fr);max-width:320px}.on-ab span{font-size:14px;line-height:20px;font-weight:500;color:#BFD0E4}
.on-ab select{width:100%;min-width:0;height:52px;padding:0 44px 0 18px;border:0;border-radius:12px;background:#1B3657 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23FFFFFF' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E") no-repeat right 16px center;color:#FFFFFF;font:500 17px/1.2 var(--sans);-webkit-appearance:none;appearance:none;cursor:pointer}.on-ab select:focus-visible{outline:2px solid #FFFFFF;outline-offset:2px}
.on-us{position:relative;margin:-12% -16px 0}.on-us svg{display:block;width:100%;height:auto;overflow:visible}.on-us path{fill:none;stroke-linejoin:round}.on-us .as{fill:#0A1626}.on-us .at{fill:#17304F}.on-us .al{stroke:#2A4A72;stroke-width:1}
.on-us canvas{position:absolute;inset:0;width:100%;height:100%;cursor:default}.on-us canvas.hit{cursor:pointer}
.gv .on-ut{position:absolute;z-index:1;transform:translate(-50%,calc(-100% - 12px));padding:8px 12px;border-radius:9px;background:#FFFFFF;color:#0E131A;font-size:14px;font-weight:500;line-height:20px;white-space:nowrap;pointer-events:none}
.gv .on-an{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 28px}.on-an li{display:grid;gap:2px;align-content:start}.on-an b{font:400 42px/1.1 var(--serif);letter-spacing:-.02em;color:#FFFFFF;font-variant-numeric:lining-nums tabular-nums}.on-an span{font-size:15px;line-height:22px;color:#BFD0E4;text-wrap:balance}
.gv .on-al{display:flex;flex-flow:row wrap;gap:6px 20px}.on-al li{display:flex;align-items:center;gap:8px;font-size:14px;line-height:20px;color:#BFD0E4}.on-al i{width:12px;height:12px;border-radius:3px}.on-al [data-lv="0"]{background:#FFFFFF}.on-al [data-lv="1"]{background:#A9CBF2}.on-al [data-lv="2"]{background:#5C93D1}.on-al [data-lv="3"]{background:#2C5C95}
.gv .on-land .gv-btn{height:52px;max-width:100%;padding:0 clamp(16px,5.2vw,26px);border-radius:14px;background:#FFFFFF;color:#0E131A;font-size:16px;font-weight:600}.gv .on-land .gv-btn:hover{background:#DCE8F5}.gv .on-land .gv-btn:focus-visible{outline-color:#FFFFFF}
.on-af{display:grid;gap:28px}
@media (min-width:640px){.on-us{margin-inline:-24px}}
@media (min-width:1024px){.on-land{padding-block:72px 80px}.on-ah{position:absolute;z-index:1;left:40px;top:0;width:min(42%,480px)}.on-ab{position:absolute;z-index:1;right:40px;top:0;width:300px}.on-us{margin:-6px -20px 0}.on-al{position:absolute;right:40px;bottom:122px}.on-af{grid-template-columns:minmax(0,1fr) auto;align-items:end;margin-top:8px}.gv .on-an{grid-template-columns:repeat(4,auto);justify-content:start;gap:44px}}
/* the engine: every permission on file, on one dark band */
.on-dark{background:var(--night);overflow:clip}
.gv .on-dark h2,.on-dark .on-field li b{color:#FFFFFF}
.gv .on-dark h2 .m{color:#8FA9C8}
.gv .on-dark .gv-eye{color:#9CC0EA}
.on-dark .on-big,.on-dark .on-field li span{color:#BFD0E4}
.on-fh .on-big{margin-top:22px}
.on-field canvas{display:block;width:100%;height:auto;aspect-ratio:343/290;margin-top:20px}
.gv .on-field ol{display:grid;gap:20px;grid-template-columns:minmax(0,1fr);margin-top:28px}
.on-field li{display:grid;gap:2px;align-content:start}
.on-field.live li{opacity:.32;transition:opacity .5s}
.on-field.live li.on{opacity:1}
.on-field li b,.on-n b,.on-mem p b{font:400 46px/1.1 var(--serif);letter-spacing:-.02em;color:var(--fg);font-variant-numeric:lining-nums tabular-nums}
.on-field li span{font-size:16px;line-height:24px}
/* lists of what it does */
.gv .on-4,.gv .on-3,.gv .on-ctl{display:grid;gap:40px 32px;grid-template-columns:minmax(0,1fr);margin-top:44px}
.on-4 li,.on-3 li,.on-ctl li{display:grid;gap:8px;align-content:start}
.on-4 li>p:last-child,.on-3 p,.on-ctl p{font-size:16px;line-height:25px;color:var(--fg2)}
.on-gl{width:224px;height:210px;margin:0 0 12px -4px}
.on-gl path{stroke-linejoin:round;stroke-width:1}
.on-gl .gs{fill:#8FA9C8}.on-gl .gt{fill:#FFFFFF;stroke:#8198B4}.on-gl .gm{fill:#DCE8F5;stroke:#8198B4}.on-gl .ga{fill:#7399C6;stroke:#3F6796}.on-gl .gl{fill:none;stroke:#C3D0DF;stroke-width:3.5;stroke-linecap:round}.on-gl .gc{fill:#7399C6;opacity:.2}
.on-n{display:grid;gap:2px}
.on-n span{font-size:14px;line-height:20px;color:var(--fg3)}
.on-next{padding-top:0}
/* the form, taken apart */
.on-mem{display:grid;gap:36px;grid-template-columns:minmax(0,1fr);margin-top:44px}
.on-mem>div{display:grid;gap:20px;min-width:0}
.on-mem svg{display:block;width:100%;height:auto}
.fp-sh{fill:#17263C;opacity:.09}.fp-si{fill:#A9BCD3}.fp{fill:#FFFFFF;stroke:#8198B4;stroke-width:.8}.fw{fill:#D3DDE9}
.on-mem svg>path,.on-mem g path{stroke-width:.8;stroke-linejoin:round}
.on-mem .fb{fill:none;stroke:#A9BCD3}.on-mem .fk{fill:#DCE8F5;stroke:#8198B4}
.on-mem .fs{fill:#17395F}.on-mem .ft{fill:#2F69AC;stroke:#17395F}
.gv .on-mem p{display:grid;gap:2px;font-size:16px;line-height:24px;color:var(--fg2)}
.on-mem p span:first-child{font-weight:500;color:var(--fg)}
.on-mem figcaption{max-width:52em;font-size:14px;line-height:21px;color:var(--fg2)}
/* governance */
.on-log{display:grid;gap:14px}
.gv .on-log ol{display:grid;gap:0;padding:12px 24px;border-radius:18px;background:var(--cool)}
html .gv .on-log li{position:relative;display:grid;grid-template-columns:104px minmax(0,1fr);gap:16px;padding:13px 0 13px 28px;font-size:16px;line-height:24px}
.on-log li::before{content:"";position:absolute;left:3px;top:20px;width:9px;height:9px;border-radius:50%;background:#FFFFFF;box-shadow:0 0 0 1.5px var(--ac)}
.on-log li::after{content:"";position:absolute;left:7px;top:33px;bottom:-16px;width:1.5px;background:#A9BCD3}
.on-log li:last-child::after{display:none}
.on-log li.yes::before{background:var(--ac)}
.on-log b{font-weight:500;color:var(--fg)}.on-log span{color:var(--fg2)}.on-log .yes span{font-weight:500;color:var(--fg)}
.on-log figcaption{font-size:14px;line-height:20px;color:var(--fg3)}
.on-code{min-width:0;padding:24px;border-radius:18px;background:#FFFFFF}
.on-code>p{font-size:14px;line-height:20px;font-weight:500;color:var(--ac)}
.on-code pre{margin:6px 0 0;font:400 14px/23px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--fg);white-space:pre-wrap;overflow-wrap:anywhere}
.on-code pre+p{margin-top:16px}.on-code pre+.on-more{margin-top:4px;font-weight:400;color:var(--fg3)}
.on-code pre i{font-style:normal;color:var(--ac)}
/* the executive briefing: a line, the paper it writes, and that city behind it (src/site/briefing.ts) */
.on-sec.on-bf{position:relative;isolation:isolate;overflow:hidden;background:#03050B;color:#FFFFFF;padding-block:0}
.bf-sky{position:absolute;z-index:-1;left:0;top:0;width:100%;height:100%;opacity:0;transition:opacity 1.1s}.bf-sky.on{opacity:1}
.gv .on-bf h2{color:#FFFFFF}.gv .on-bf .gv-eye{color:#9FC1E8}.on-bf .on-big{color:#C3D2E4}.gv .on-bf .gv-link{color:#FFFFFF}
.bf{display:grid;gap:0;padding-block:80px 72px;grid-template-columns:minmax(0,1fr)}
.bf label{display:grid;gap:9px;min-width:0}.bf label span,.bf legend{font-size:15px;line-height:20px;font-weight:500;color:#C3D2E4}
.bf input{width:100%;height:56px;padding:0 20px;border:0;border-radius:14px;background:rgba(255,255,255,.12);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#FFFFFF;font:500 17px/1.2 var(--sans);outline:0;transition:background-color .2s}
.bf input:hover{background:rgba(255,255,255,.16)}.bf input:focus-visible{background:rgba(255,255,255,.18);box-shadow:0 0 0 2px #FFFFFF}.bf input::placeholder{color:rgba(255,255,255,.58);opacity:1}.bf input[aria-invalid="true"]{box-shadow:0 0 0 2px #FF9C8A}
.bf-ask{margin-top:28px}.bf-line input{height:72px;font:400 clamp(23px,2.35vw,31px)/1.2 var(--serif);letter-spacing:-.015em;caret-color:#FFC98A}
.bf-sum{margin-top:18px;min-height:30px;font-size:19px;line-height:30px;color:#FFD3A0}.busy .bf-sum{opacity:.55}
.bf-gap{height:250px}
.bf-paper{margin:0;padding:28px 26px 26px;border-radius:5px;background:#FBFAF7;color:#0E131A;box-shadow:0 50px 120px rgba(0,0,0,.62),0 4px 18px rgba(0,0,0,.34)}
.bf-hd{display:flex;justify-content:space-between;gap:18px;font-size:14px;line-height:20px;color:#5B6470}.bf-hd span:last-child{text-align:right;overflow-wrap:anywhere}
.gv .bf-paper h3{margin-top:22px;font:400 clamp(27px,2.5vw,33px)/1.12 var(--serif);letter-spacing:-.02em;color:#0E131A;text-wrap:balance;overflow-wrap:anywhere}
.bf-paper dl{display:flex;flex-wrap:wrap;gap:14px 34px;margin:24px 0 0}.bf-paper dl div{display:flex;flex-direction:column}.bf-paper dd{margin:0;font:400 38px/1 var(--serif);letter-spacing:-.02em;font-variant-numeric:lining-nums tabular-nums}.bf-paper dt{margin-top:7px;font-size:14px;line-height:19px;color:#5B6470}
.bf-paper ol{list-style:none;counter-reset:r;margin:28px 0 0;padding:0;display:grid;gap:15px}.bf-paper li{counter-increment:r;display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:0 8px;align-items:baseline}.bf-paper li::before{content:counter(r);font:400 17px/20px var(--serif);color:#7A828D;font-variant-numeric:lining-nums}
.bf-paper li b{display:block;font-size:15.5px;line-height:20px;font-weight:600;text-wrap:pretty}.bf-paper li span{display:block;margin-top:2px;font-size:14px;line-height:19px;color:#5B6470}.bf-paper li i{font-style:normal;font-size:15px;line-height:20px;font-variant-numeric:tabular-nums;max-width:8.5em;text-align:right}
.bf-more{margin-top:20px;min-height:20px;font-size:15px;line-height:20px;color:#1F4E86;font-weight:500}.bf-paper figcaption{margin-top:6px;font-size:14px;line-height:20px;color:#5B6470}
.bf-get{margin-top:24px}.bf-mail{display:grid;gap:12px}.gv .on-bf .gv-btn{height:56px;padding:0 28px;border-radius:14px;background:#FFFFFF;color:#0E131A;font-size:17px;font-weight:600}.gv .on-bf .gv-btn:hover{background:#FFD9AE}.gv .on-bf .gv-btn:focus-visible{outline-color:#FFFFFF}
.on-bf .on-note{margin-top:14px;color:#B6C6DA}.on-bf .on-note [data-say]:not(:empty){color:#FFD3A0}.on-bf .on-links{margin-top:14px}
.bf.sent .bf-mail,.bf.sent .on-note{display:none}.bf-done{outline:0}.bf-done>p{font-size:20px;line-height:30px;overflow-wrap:anywhere}.on-bf .bf-done b{font-weight:600;color:#FFFFFF}
.bf fieldset{margin:24px 0 0;padding:0;border:0;min-width:0}.bf legend{padding:0;margin-bottom:11px}.bf fieldset div{display:flex;flex-wrap:wrap;gap:8px}.bf-chip{height:44px;padding:0 17px;border:0;border-radius:12px;background:rgba(255,255,255,.13);color:#FFFFFF;font:500 15px/1 var(--sans);cursor:pointer;transition:background-color .2s}.bf-chip:hover{background:rgba(255,255,255,.22)}.bf-chip[aria-pressed="true"]{background:#FFFFFF;color:#0E131A}.bf-chip:focus-visible{outline:2px solid #FFFFFF;outline-offset:2px}
@media (prefers-reduced-motion:no-preference){.bf-paper.go li{animation:bf-in .5s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(.12s + var(--i)*85ms)}@keyframes bf-in{from{opacity:0;transform:translateY(12px)}}}
@media (max-width:639px){.bf-hd span:first-child{display:none}.bf-hd span:last-child{text-align:left}.bf-paper dl{flex-wrap:nowrap;gap:20px}.bf-paper dd{font-size:33px}.bf fieldset div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.bf fieldset[data-bf-q="many"] div{grid-template-columns:repeat(5,minmax(0,auto))}.bf-chip{padding:0 8px;font-size:14.5px}}
@media (min-width:640px){.bf-mail{grid-template-columns:minmax(0,1fr) auto;align-items:end}.bf-paper{padding:36px 38px 32px}}
@media (min-width:1000px){.bf{grid-template-columns:minmax(0,1fr) minmax(0,456px);column-gap:clamp(48px,7vw,112px);padding-block:88px 40px;grid-template-areas:"say paper" "ask paper" "get paper" "gap paper";grid-template-rows:auto auto auto minmax(250px,1fr)}.bf-say{grid-area:say}.bf-ask{grid-area:ask}.bf-get{grid-area:get}.bf-gap{grid-area:gap;height:auto}.bf-paper{grid-area:paper;align-self:start}}
@media print{html.bf-print body>*:not(main),html.bf-print main>*:not(.on-bf),html.bf-print .bf>*:not(.bf-paper),html.bf-print .bf-sky{display:none!important}html.bf-print .bf-paper{box-shadow:none;padding:0}html.bf-print .on-bf{background:#FFFFFF}}
.on-note{font-size:14px;line-height:21px;color:var(--fg2)}
.on-note [data-say]:not(:empty){display:block;font-weight:500;color:var(--fg)}
.on-done{font-size:20px;line-height:30px;color:var(--fg);outline:none;overflow-wrap:anywhere}
.on-done b{font-weight:600}
@media (max-width:639px){
.on-fig:not(.near) .nd text{display:none}.on-fig:not(.near) .nd circle{r:12px}
.gv .on-tag{font-size:12px;line-height:15px}.on-tag small{display:none}.on-tag::before{display:none}
html .gv .on-log li{grid-template-columns:72px minmax(0,1fr);gap:12px}
.on-pick select{padding:0 32px 0 14px;background-position:right 12px center}
.on-fig{margin-top:4px}.on-card{margin-top:34px}
.gv .on-who ul{gap:4px 15px}.on-who img{height:calc(var(--h)*.78)}
.gv .on-tag[data-tag="3"]{bottom:-14px}
.gv .on-4{gap:36px}
.on-4 li{grid-template-columns:108px minmax(0,1fr);column-gap:18px;gap:4px 18px}
.on-4 li>*{grid-column:2}
.gv .on-4 .on-gl{grid-column:1;grid-row:1/span 4;width:116px;height:109px;margin:0 0 0 -6px}
}
@media (min-width:640px){.on-in,.gv .on-4,.gv .on-ctl,.on-mem{grid-template-columns:repeat(2,minmax(0,1fr))}.on-all,.on-mem figcaption{grid-column:1/-1}.gv .on-field ol{grid-template-columns:repeat(3,minmax(0,1fr))}.on-field canvas{aspect-ratio:720/470}.on-form{padding:32px}.on-pick{grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) auto}.gv .on-play{grid-column:auto}
.gv .on-seq{display:block;columns:2;column-gap:16px;margin-inline:-12px}.on-seq li{break-inside:avoid}}
@media (min-width:640px) and (max-width:1023px){.on-card dl{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 32px}}
@media (min-width:1024px){
.on-sec{padding-block:112px}
.gv .on-4{grid-template-columns:repeat(4,minmax(0,1fr));margin-top:48px}.gv .on-3,.gv .on-ctl{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:56px}.gv .on-ctl{margin-top:88px}
.on-two{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:72px;align-items:center}
.on-hd,.on-line .gv-w{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:64px;align-items:end}
.on-mem{gap:40px 56px;margin-top:56px}
.on-form,.on-code{padding:36px}
.gv .on-seq{columns:4}
.on-one{grid-column:1/-1}
/* the answer opens beside its point, on the side the eye leaves free */
.on-fig .on-card{position:absolute;z-index:2;right:0;top:0;width:min(392px,54%);margin:0;padding:16px 14px 12px 24px;visibility:hidden;opacity:0;transform:translateX(18px);transition:opacity .3s,transform .4s cubic-bezier(.2,.75,.2,1),visibility 0s .3s}
.on-fig.near .on-card{visibility:visible;opacity:1;transform:none;transition-delay:.18s,.18s,0s}
.on-x{display:grid}
/* the words stand in the corner the plate leaves free, and the counts in the other one */
.on-dark{padding-block:88px 84px}
.on-field{position:relative}
.on-fh{position:relative;z-index:1;max-width:760px}
.on-fh .on-big{max-width:29em}
.on-field canvas{aspect-ratio:1200/640;margin-top:-104px}
.gv .on-field ol{position:absolute;right:40px;bottom:-20px;grid-template-columns:repeat(3,auto);gap:44px;margin:0}
.on-field li{max-width:248px}
}
@media (min-width:1180px){
.on-top>.gv-w{grid-template-columns:minmax(0,460px) minmax(0,1fr);gap:28px 36px;align-items:start}
.on-say{padding-top:20px;z-index:1}
.on-fig{max-width:none}
}
@media (forced-colors:active){.on-seq button{border:1px solid}}
`;
