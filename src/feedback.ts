import { B, type Bi } from "./bi";
import type { Workspace } from "./model";
import { SHIPPED } from "./feedbackShipped";

/* ------------------------------------------------------------------ *
 * What the owner tells Odelia to improve, and what she does with it.
 *
 * The founder, 2026-12-16: "add a feedback/suggestions/improvement section ... force the user to input really
 * actionable things and be as exact as possible, we need to confine them to what they can do ... she will first
 * validate and determine whether it is core to her core product being improved; if yes she will make necessary
 * upgrades."
 *
 * So it is never a blank box. It is one sentence with blanks, like a page in a child's workbook (the founder, the
 * same day: "copy fill in the blanks in children's books ... make them want to fill it out ... cut as many steps as
 * possible"). A person picks what it is about (six things, each one something Odelia can act on) and the sentence
 * for it appears, already holding one of their own filings, stores or screens. They write two short blanks: what
 * happened, and what should have. `exact` reads them and holds the Send button until they name something a builder
 * can find (a line, a fee, a page, a step); "make it better" is told why it can't be acted on.
 *
 * What is sent is checked at once, in code, with no model call (`triage`): is this part of her one job (licenses,
 * permits, filings and what they need)? If it is, it goes on her list with the kind of upgrade it calls for; if not,
 * it is kept and the person is told plainly it won't be built. The same ask from many businesses is one item (`key`).
 *
 * Building is the autonomy builder's (docs/AUTONOMY.md, every four hours): it reads the open items first, builds the
 * top one inside its limits, and adds a line to src/feedbackShipped.ts. That line ships with the app, and every
 * person who asked for it sees "Shipped", with what changed. The release is the reply.
 * ------------------------------------------------------------------ */

/** The section's title and its one line, in Settings. */
export const IMPROVE_TITLE: Bi = B("Make Odelia better", "让 Odelia 更好");
export const IMPROVE_NOTE: Bi = B("Tell her one exact thing. She checks whether it is part of her job, builds it if it is, and you see where it stands here.", "告诉她一件具体的事。她会先判断这是不是她分内的工作，是就去实现，进展会显示在这里。");

export type FbAbout = "wrong" | "asked" | "slow" | "missing" | "screen" | "idea";
export type FbWhere =
  | { kind: "filing"; id: string; label: string; form?: string }
  | { kind: "store"; id: string; label: string }
  | { kind: "screen"; id: string; label: string }
  | { kind: "place"; label: string }
  | { kind: "none" };
export type FbWeight = "blocked" | "cost" | "nice";
/** What kind of upgrade it calls for: a fact in the library, one ask or wait fewer, a license or place added, a
 *  screen made plain, or an idea weighed against her one job. */
export type FbRoute = "library" | "touchpoint" | "coverage" | "screen" | "idea";
export type Feedback = { id: string; at: string; by?: string; about: FbAbout; where: FbWhere; was: string; want: string; weight: FbWeight; key: string; core: boolean; route: FbRoute; more?: number };
export type FbState = "queued" | "kept" | "shipped";

/** One kind of feedback: its picture and title, where it can have happened, and its sentence. The sentence holds four
 *  blanks, {where} {was} {want} {weight}, in the order each language says them; `was` and `want` are the words shown in
 *  the two blanks before anything is typed, and each pair passes `exact` as written (tested). */
export type AboutDef = { id: FbAbout; title: Bi; where: FbWhere["kind"][]; story: Bi; was: Bi; want: Bi; wasLabel: Bi; wantLabel: Bi };
export const ABOUTS: AboutDef[] = [
  { id: "wrong", title: B("Wrong", "弄错了"), where: ["filing", "store"],
    story: B("On {where}, Odelia got something wrong. She said {was}. What is right: {want}. {weight}.", "在{where}上，Odelia 弄错了一件事。她说的是{was}。正确的是{want}。{weight}。"),
    was: B("the health permit fee is $250", "卫生许可的费用是 250 美元"), want: B("$310, on the county's fee schedule page", "310 美元，见县政府的收费表页面"),
    wasLabel: B("What she said or filled in", "她说了什么或填了什么"), wantLabel: B("What is right, and where it says so", "正确的是什么，依据在哪里") },
  { id: "asked", title: B("Asked twice", "重复问"), where: ["filing", "store"],
    story: B("On {where}, Odelia asked me {was}. She could have read it in {want}. {weight}.", "在{where}上，Odelia 问了我{was}。她本可以从{want}读到。{weight}。"),
    was: B("for our EIN again", "我们的 EIN，又问了一次"), want: B("the SS-4 letter I uploaded in October", "我 10 月上传的 SS-4 信函"),
    wasLabel: B("What she asked", "她问了什么"), wantLabel: B("Where she could have read it", "她本可以从哪里读到") },
  { id: "slow", title: B("Too slow", "太慢"), where: ["filing", "store"],
    story: B("On {where}, a step sat waiting on me: {was}. She could have {want} herself. {weight}.", "在{where}上，有一步一直在等我：{was}。她本可以自己{want}。{weight}。"),
    was: B("the sign permit waited 9 days for the lease", "招牌许可等租约等了 9 天"), want: B("taken the lease from Documents", "从“文件”里取用租约"),
    wasLabel: B("The step that waited", "等着的那一步"), wantLabel: B("What she could have done herself", "她本可以自己做什么") },
  { id: "missing", title: B("Missing", "没覆盖"), where: ["place"],
    story: B("In {where}, Odelia doesn't cover {was}. The agency's page for it: {want}. {weight}.", "在{where}，Odelia 还没有覆盖{was}。办理机构的页面是{want}。{weight}。"),
    was: B("a sidewalk cafe permit", "人行道露天座位许可"), want: B("jerseycitynj.gov, the Division of Commerce", "jerseycitynj.gov 商务处的页面"),
    wasLabel: B("The license or permit", "哪项许可"), wantLabel: B("The agency's page or name", "办理机构的页面或名称") },
  { id: "screen", title: B("Confusing", "看不懂"), where: ["screen"],
    story: B("On the {where} screen, I was trying to {was}. I expected {want}. {weight}.", "在“{where}”页面，我当时想{was}。我本以为会看到{want}。{weight}。"),
    was: B("find which permits renew in March", "查看哪些许可在 3 月续期"), want: B("a list by month, nearest date first", "按月份排列的列表，最近的日期在前"),
    wasLabel: B("What you were trying to do", "您当时想做什么"), wantLabel: B("What you expected", "您本以为会看到什么") },
  { id: "idea", title: B("Idea", "想法"), where: [],
    story: B("I wish Odelia would {was}. It would save me {want}. {weight}.", "我希望 Odelia 能{was}。这能帮我省下{want}。{weight}。"),
    was: B("text the store manager the day before an inspection", "在检查前一天给店长发短信"), want: B("a failed inspection, like the last one", "一次不合格的检查，就像上次那样"),
    wasLabel: B("What you would have her do", "您希望她做什么"), wantLabel: B("What it would save you", "这能帮您省下什么") },
];
/** A sentence cut at its blanks, in the order it is read: plain words and the names of the blanks between them. */
export function storyParts(about: FbAbout, lang: "en" | "zh"): ({ text: string } | { blank: "where" | "was" | "want" | "weight" })[] {
  return aboutOf(about).story[lang].split(/(\{(?:where|was|want|weight)\})/).filter(Boolean).map(x => (/^\{/.test(x) ? { blank: x.slice(1, -1) as "where" | "was" | "want" | "weight" } : { text: x }));
}
export const aboutOf = (id: FbAbout) => ABOUTS.find(a => a.id === id)!;

/** How much it mattered: the sentence's last words. */
export const WEIGHTS: { id: FbWeight; title: Bi }[] = [
  { id: "blocked", title: B("It blocked me", "卡住了") },
  { id: "cost", title: B("It cost time", "费时间") },
  { id: "nice", title: B("Nice to have", "有更好") },
];

/** The screens a person can point at. */
export const SCREENS: { id: string; label: Bi }[] = [
  { id: "overview", label: B("Home", "首页") }, { id: "permits", label: B("Licenses", "执照") }, { id: "stores", label: B("Stores", "门店") }, { id: "run", label: B("Run", "运营") },
  { id: "odelia", label: B("Odelia and her tasks", "Odelia 与她的任务") }, { id: "documents", label: B("Documents", "文件") },
  { id: "billing", label: B("Billing and checkout", "账单与付款") }, { id: "settings", label: B("Settings", "设置") },
];

/** Where it can have happened, from the person's own workspace: their filings, newest first, then their stores, each
 *  with the small line that tells two alike apart (the agency, the county). */
export function wheres(w: Workspace, about: FbAbout, lang: "en" | "zh"): { w: FbWhere; sub: string }[] {
  const kinds = aboutOf(about).where, out: { w: FbWhere; sub: string }[] = [];
  if (kinds.includes("filing")) for (const a of [...w.apps].reverse().slice(0, 6)) out.push({ w: { kind: "filing", id: a.id, label: a.name[lang], form: a.official || a.name.en }, sub: a.agency[lang] });
  if (kinds.includes("store")) for (const l of w.locations.slice(0, 4)) out.push({ w: { kind: "store", id: l.id, label: l.name[lang] }, sub: l.county[lang] });
  if (kinds.includes("screen")) for (const x of SCREENS) out.push({ w: { kind: "screen", id: x.id, label: x.label[lang] }, sub: "" });
  return out;
}

/* ------------------------------------------------------------------ exact enough to act on */

const VAGUE = /^(please\s+)?(just\s+)?(make|do)?\s*(it|this|her|odelia|everything|things|the app)?\s*(is|was|be|are|needs? to be|should be)?\s*(a lot |much |way |more |very |so )*(better|faster|quicker|easier|simpler|good|great|bad|slow|broken|buggy|confusing|nice|nicer|improve[ds]?|fix(ed)?( it)?|work(s|ing)?|not work(ing)?|doesn'?t work|smarter|accurate)\W*$/i;
const VAGUE_ZH = /^(请|希望|能不能)?(把|让)?(它|她|这个|系统|软件|一切)?(变得|做得|弄得)?(更|再|太|很|非常)*(好|快|简单|方便|慢|差|乱|难用|好用|准|聪明|有问题|不好用|不行)(一点|一些|点|些)?了?[。！!.\s]*$/;
/** Something a builder can find: a number, an address on the web, a quoted word, or one of the job's own nouns. */
const SPECIFIC = /\d|https?:\/\/|\b[\w-]+\.(gov|com|org|net|us|ca|uk|au|cn|hk|sg|jp|mx|fr|de)\b|["“”'‘’「」『』][^"“”'‘’「」『』]{2,}["“”'‘’「」『』]|\b(fee|form|line|box|field|page|permit|licen[cs]e|certificate|renewal|deadline|date|address|name|owner|agency|city|county|state|inspection|lease|ein|tax|letter|email|document|upload|button|tab|list|store|step|approval|payment|invoice|receipt|signature|portal|application|filing)s?\b|费|表|栏|页|许可|执照|证|续期|截止|日期|地址|名称|机构|城市|县|州|检查|租约|税|信|邮件|文件|上传|按钮|列表|门店|步骤|批准|付款|发票|收据|签名|申请|申报/i;
const words = (s: string) => (/[\u3400-\u9fff]/.test(s) ? s.replace(/\s/g, "").length / 2 : s.trim().split(/\s+/).filter(Boolean).length);

export type Exact = { ok: boolean; score: 0 | 1 | 2 | 3; hint: Bi | null };
/** How exact the two lines are. 3: both say something and both name something findable. The hint is the one thing
 *  to add next, in the person's words, never a scolding. */
export function exact(about: FbAbout, was: string, want: string): Exact {
  const a = was.trim(), b = want.trim();
  const vague = (s: string) => VAGUE.test(s) || VAGUE_ZH.test(s);
  if (!a) return { ok: false, score: 0, hint: null };
  if (vague(a) || words(a) < 3) return { ok: false, score: 0, hint: B("Fill the first blank with a few words she could look up: which fee, which line, which step.", "第一个空请用几个她能查到的词：哪项费用、哪一栏、哪一步。") };
  if (!SPECIFIC.test(a)) return { ok: false, score: 1, hint: B("Name the thing itself: the fee, the form, the date, the page or the button.", "请说出具体是什么：费用、表格、日期、页面或按钮。") };
  if (!b) return { ok: false, score: 1, hint: about === "missing" ? B("Add the agency's page if you have it, or the agency's name.", "如有请填写办理机构的页面，或机构名称。") : B("Now the second blank.", "再填第二个空。") };
  if (vague(b) || words(b) < 3) return { ok: false, score: 2, hint: B("Say more in the second blank, so she can check she got there.", "第二个空请多写一点，她才能核对是否做到。") };
  if (about === "wrong" && !/\d|https?:\/\/|\.\w{2,3}\b|page|letter|schedule|notice|site|website|页|信|通知|网站|官网|表/i.test(b)) return { ok: false, score: 2, hint: B("Add where it says so: the agency's page, a letter, a notice.", "请补充依据：机构的页面、信函或通知。") };
  return { ok: true, score: 3, hint: null };
}

/* ------------------------------------------------------------------ is it her job */

/** Her one job, in the words people use for it. An idea that touches none of these is kept, not built. */
const CORE = /\b(licen[cs]e|permit|certificate|registration|filing|file|form|application|renew|agency|inspection|inspector|deadline|fee|compliance|zoning|health department|fire|sign|liquor|tax|ein|llc|entity|trademark|visa|lease|landlord|document|upload|approval|approve|store|location|opening|open a|city|county|state|portal|letter|notice|violation|fine|expir|odelia|remind|track|status)\w*\b|执照|许可|证|注册|申报|申请|表格|续期|机构|检查|截止|费用|合规|消防|招牌|酒|税|公司|商标|签证|租约|房东|文件|上传|批准|门店|开店|开业|城市|县|州|信函|通知|罚|到期|提醒|跟进|进度/i;

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\u3400-\u9fff]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
/** One ask, however many businesses send it: what it is about and the thing it is about (the form, never the filing). */
export function keyOf(about: FbAbout, where: FbWhere, was: string): string {
  const what = where.kind === "filing" ? "form:" + slug(where.form || where.label) : where.kind === "screen" ? "screen:" + where.id : where.kind === "place" ? "place:" + slug(where.label) : where.kind === "store" ? "store" : "any";
  // an idea, a screen and a missing license are told apart by their first words too; a wrong fee on one form is one ask
  const tail = about === "idea" || about === "screen" || about === "missing" || where.kind === "store" || where.kind === "none" ? ":" + slug(was).split("-").slice(0, 6).join("-") : "";
  return `${about}:${what}${tail}`;
}

export type Verdict = { core: boolean; route: FbRoute; state: FbState; why: Bi; next: Bi };
const ROUTE: Record<FbAbout, FbRoute> = { wrong: "library", asked: "touchpoint", slow: "touchpoint", missing: "coverage", screen: "screen", idea: "idea" };
const NEXT: Record<FbRoute, Bi> = {
  library: B("She reads the agency's own page again, corrects the library, and every business after you gets the right answer.", "她会重新查阅机构的官方页面、更正资料库，此后每家企业都会得到正确的答案。"),
  touchpoint: B("It goes on the list of things she still asks or waits for, which she takes down one at a time.", "它会进入“她仍需询问或等待的事项”清单，她会逐项消除。"),
  coverage: B("She reads the agency's page for it and proposes it to the library. Once its own sentence is proven, she lists and prepares it for everyone.", "她会查阅该机构的页面并提议加入资料库。官方原文一经核实，她就会为所有人列出并准备这项许可。"),
  screen: B("It goes to the screen's own list. A screen changes when the same thing trips more than one person, or stops a filing.", "它会进入该页面的清单。当同一处让不止一人困惑，或卡住了一项申请，页面就会改。"),
  idea: B("It is weighed against the asks and waits still on her list, and built when it removes one.", "它会与清单上仍需询问和等待的事项一起权衡，能消除其中一项时就会实现。"),
};
/** Odelia's check, the moment it is sent: is this part of her one job, and what kind of upgrade is it. */
export function triage(about: FbAbout, where: FbWhere, was: string, want: string): Verdict {
  const route = ROUTE[about];
  const core = about !== "idea" || where.kind === "filing" || where.kind === "store" || CORE.test(was) || CORE.test(want);
  if (!core) return { core, route, state: "kept",
    why: B("Odelia does one job: licenses, permits and filings, and what each one needs. This is outside it.", "Odelia 只做一件事：执照、许可和申报，以及它们各自需要的东西。这件事不在其中。"),
    next: B("It is kept with your name on it and read by the team, but it won't be built into her. If it turns out to touch a filing, tell her how and it goes on the list.", "它会署上您的名字保留下来，团队会阅读，但不会做进 Odelia。如果它其实关系到某项申报，请告诉她怎么相关，就会进入清单。") };
  const why: Record<FbAbout, Bi> = {
    wrong: B("A wrong fact on a filing is the first thing she fixes.", "申报中的错误信息，是她最先要修的。"),
    asked: B("Every question she asks you is one she means to stop asking.", "她问您的每一个问题，都是她想不再问的问题。"),
    slow: B("A step that waits on you is a step she wants to take herself.", "等您的那一步，是她想自己完成的一步。"),
    missing: B("A license she doesn't list is a hole in her one job.", "她没列出的许可，就是她这份工作里的一个缺口。"),
    screen: B("If a screen made you stop and think, the screen is wrong.", "如果一个页面让您停下来想，那是页面的问题。"),
    idea: B("This is part of her job: licenses, permits and filings.", "这属于她的工作：执照、许可和申报。"),
  };
  return { core, route, state: "queued", why: why[about], next: NEXT[route] };
}

/** Where one sent item stands now: shipped once a release names its key after it was sent. */
export function stateOf(f: Feedback): { state: FbState; shipped?: { on: string; note: Bi } } {
  const s = SHIPPED.find(x => x.key === f.key && x.on >= f.at.slice(0, 10));
  return s ? { state: "shipped", shipped: { on: s.on, note: s.note } } : { state: f.core ? "queued" : "kept" };
}

const id = () => "fb-" + Math.random().toString(36).slice(2, 10);
/** Send it: checked, keyed, and kept on the workspace. The same ask a second time adds its weight to the first. */
export function send(w: Workspace, o: { about: FbAbout; where: FbWhere; was: string; want: string; weight: FbWeight; by?: string; at: string }): { ws: Workspace; item: Feedback; verdict: Verdict; again: boolean } {
  const was = o.was.trim().slice(0, 400), want = o.want.trim().slice(0, 400);
  const verdict = triage(o.about, o.where, was, want), key = keyOf(o.about, o.where, was);
  const had = (w.feedback ?? []).find(f => f.key === key && stateOf(f).state !== "shipped");
  if (had) {
    const order: FbWeight[] = ["nice", "cost", "blocked"];
    const item: Feedback = { ...had, more: (had.more ?? 0) + 1, weight: order[Math.max(order.indexOf(had.weight), order.indexOf(o.weight))] };
    return { ws: { ...w, feedback: (w.feedback ?? []).map(f => (f.id === had.id ? item : f)) }, item, verdict, again: true };
  }
  const item: Feedback = { id: id(), at: o.at, by: o.by, about: o.about, where: o.where, was, want, weight: o.weight, key, core: verdict.core, route: verdict.route };
  return { ws: { ...w, feedback: [...(w.feedback ?? []), item] }, item, verdict, again: false };
}

/* ------------------------------------------------------------------ her list, for the builder */

export type QueueRow = { key: string; route: FbRoute; businesses: number; asks: number; weight: FbWeight; was: string; want: string; first: string };
const HEAVY: Record<FbWeight, number> = { blocked: 9, cost: 3, nice: 1 };
/** Every open item across businesses as one list, the heaviest first: a filing that stopped counts nine times a
 *  nicety, and each business counts once per ask. What the builder (docs/AUTONOMY.md) reads before anything else. */
export function queue(all: { ws: string; items: Feedback[] }[]): QueueRow[] {
  const by = new Map<string, QueueRow & { seen: Set<string>; score: number }>();
  for (const { ws, items } of all) for (const f of items) {
    if (!f.core || stateOf(f).state === "shipped") continue;
    const r = by.get(f.key) ?? { key: f.key, route: f.route, businesses: 0, asks: 0, weight: f.weight, was: f.was, want: f.want, first: f.at, seen: new Set<string>(), score: 0 };
    r.asks += 1 + (f.more ?? 0);
    if (!r.seen.has(ws)) { r.seen.add(ws); r.businesses++; r.score += HEAVY[f.weight]; }
    if (HEAVY[f.weight] > HEAVY[r.weight]) { r.weight = f.weight; r.was = f.was; r.want = f.want; }
    if (f.at < r.first) r.first = f.at;
    by.set(f.key, r);
  }
  return [...by.values()].sort((a, b) => b.score - a.score || a.first.localeCompare(b.first)).map(({ seen: _s, score: _n, ...r }) => r);
}
