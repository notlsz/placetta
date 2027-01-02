import { nOf } from "./count.ts";
import type { OrbState } from "thinking-orbs";
import { asksFromApps } from "./askParse";
import { nextAction, progress, reconcile } from "./jobs";
import { B, SRC, same, type Application, type Approval, type Bi, type Doc, type Fact, type Workspace } from "./model";
import { fmtDay, daysFromNow, money, nowIso } from "./time";
import { groundedAnswer } from "./answer";
import { ownPermit } from "./ownPermit";
import { travelLane } from "./travel/trip";
import { openingPath } from "./smart";
import { farPlace, MEALS, ownWords, readLine, readStart } from "./plan/line";
import { simp } from "./zhFold";
import { CITIES as WORLD_CITIES } from "./forms/world";
import { foundSay, licensesFor } from "./plan/find";
import { appealFor, appealSay } from "./appeals";
import { ownStatus } from "./ownStatus";
import { headline, todos } from "./doNext";
import { compareTable, daysSay, feesSay, openDoes, priceSay, readReplicateAsk, replicate, REPLICATE_ASK } from "./replicate";
import { checkWorkspace, cityOf, planFixes, whatOf, type HeldKind } from "./storeAgent";
import { parseStoreList, planStores, toWorkspace } from "./plan";
import { locate } from "./geo/places";
import { answerQuestionnaire, splitQuestions } from "./questions";
import { checksFor, tally } from "./controls";
import { headline as valueHeadline, valueReport } from "./value";
import { valueInputOf } from "./valueInput";
import { SHOW_DEFAULT, trustSnapshot } from "./trust";

/* ------------------------------------------------------------------ *
 * The contract between the workspace and whatever runs the agent.
 *
 * A request is something the person said, an approval, an upload to a
 * checklist item, or a license search. The agent streams the steps it
 * takes (each names the tool or site it's using, so the person can see
 * its hands), patches to the workspace, then a reply that can carry
 * approvals, documents, application previews and new memories.
 *
 * Rule the demo follows and a real backend must too: nothing is filed,
 * paid or sent without an approval the person answered.
 * ------------------------------------------------------------------ */

export * from "./core";
import { setApp, setCheck, addCheck, setField, addApp, addDoc, audit, dropApproval, addApproval, addTask, dropTask, addDeadline, dropDeadline, dropNudge, setFact, readyToFile, blockersSay, type P, type Ask, type Step, type Request, type Reply, type Context, type AgentBackend } from "./core";
import { asksVisa, countryOf, nationalityIn, purposeOf, visaAnswer, VISA_COUNTRIES, VISIT_COUNTRIES } from "./visas";
import { majorAnswer } from "./licenses";
let seq = 0;
const all = (...fs: P[]): P => w => fs.reduce((acc, f) => f(acc), w);

const remember = (text: Bi): P => audit("agent", B("Committed to memory", "存入记忆"), B("Business facts", "企业资料"), text);

/* --------------------------- prepared approvals --------------------------- */

const PORTAL = { sj: B("San Jose's permit portal", "圣何塞许可证门户"), edd: B("EDD e-Services", "加州就业发展局在线服务"), scc: B("the county's Environmental Health portal", "县环境卫生局门户"), sos: B("bizfile Online", "bizfile 在线服务") };
const filing = (id: string, app: string, title: Bi, agency: Bi, portal: Bi, fee: number, attachments: number): Approval => ({
  id, kind: "file", app, title, agency, action: B("Approve & file", "批准并提交"),
  does: [
    B(`Sign in to ${portal.en} with your saved account`, `使用您保存的账户登录${portal.zh}`),
    attachments ? B(`Submit the application below with ${attachments === 1 ? "its attachment" : `its ${attachments} attachments`}`, `提交下方申请及 ${attachments} 个附件`) : B("Submit the application below", "提交下方申请"),
    ...(fee ? [B(`Send you the agency's own payment link for its $${fee.toLocaleString("en-US")} fee: you pay the agency directly`, `向您发送机构官方的付款链接，$${fee.toLocaleString("en-US")} 费用由您直接支付给机构`)] : []),
    B("Save the receipt to Documents", "将收据保存到文件"),
  ],
});
export const A_EDD = filing("a-edd", "edd", B("File the employer registration", "提交雇主登记"), B("California EDD", "加州就业发展局"), PORTAL.edd, 0, 0);
export const A_PLAN = filing("a-plan", "plancheck", B("File the plan check", "提交图纸审查"), B("Santa Clara County", "圣克拉拉县"), PORTAL.scc, 1385, 5);
export const A_SOI = filing("a-soi", "soi", B("File the Statement of Information", "提交信息声明"), B("California Secretary of State", "加州州务卿"), PORTAL.sos, 20, 0);

const SOI_APP: Application = {
  id: "soi", name: B("LLC Statement of Information", "有限责任公司信息声明"), agency: B("California Secretary of State", "加州州务卿"), level: "state", status: "ready",
  next: B("Drafted from your business facts. Due in 21 days", "已根据企业资料起草，21 天后到期"), fees: [{ label: B("Filing fee", "申报费"), amount: 20 }], est: B("Filed online the same day", "网上当天提交"),
  source: SRC.sos, form: B("Form LLC-12 on bizfile Online", "bizfile 在线服务 LLC-12 表"), renews: B("Every 2 years", "每 2 年"),
  fields: [
    { id: "name", label: B("Entity name", "实体名称"), value: "Moonleaf Tea LLC", from: B("From your business facts", "来自企业资料") },
    { id: "office", label: B("Principal office", "主要办公地址"), value: "North First Street, San Jose, CA (sample)", from: B("From your lease", "来自租约") },
    { id: "mgmt", label: B("Managed by", "管理方式"), value: "Sole member", from: B("From your business facts", "来自企业资料") },
    { id: "agent", label: B("Agent for service of process", "法律文书送达代理人"), value: "The member (you)", from: B("You told me", "您告诉我的") },
    { id: "biz", label: B("Type of business", "业务类型"), value: "Beverage shop", from: B("From your business facts", "来自企业资料") },
  ],
  checklist: [
    { id: "art", label: B("Articles of organization", "组织章程"), state: "done", doc: "d-art" },
    { id: "form", label: B("Form LLC-12", "LLC-12 表"), state: "auto", doc: "d-soi", note: B("Filled by Placetta", "快哉已填写") },
  ],
};

const doc = (id: string, name: string, size: number, by: Doc["by"], app: string, tag: Bi): Doc => ({ id, name, kind: (name.split(".").pop() ?? "pdf") as Doc["kind"], size, by, at: nowIso(), app, tag });

/* ------------------------------ demo agent ----------------------------- */

type Plan = { steps: Step[]; updates?: P[]; reply: Reply };
const S = (state: OrbState, en: string, zh: string, tool?: string): Step => ({ state, label: B(en, zh), tool });

const wait = (ms: number, signal: AbortSignal) => new Promise<void>((res, rej) => {
  const t = setTimeout(res, ms);
  signal.addEventListener("abort", () => { clearTimeout(t); rej(new DOMException("aborted", "AbortError")); }, { once: true });
});

const pendingFilings = (w: Workspace) => w.approvals.filter(a => a.kind === "file").map(a => a.id);

function fileReady(ctx: Context): Plan {
  const edd = ctx.current.apps.find(a => a.id === "edd");
  if (!edd || edd.status !== "draft") {
    const ids = pendingFilings(ctx.current);
    return {
      steps: [S("searching", "Checking which applications are complete", "查看哪些申请已经完成")],
      reply: ids.length
        ? { text: [B("Everything complete is waiting for your approval. Nothing files without it.", "已完成的申请都在等您批准，未经批准不会提交。")], approvals: ids }
        : { text: [B("Nothing else is complete. Next is the plan check: it needs your floor plan and equipment list.", "暂无其他已完成的申请。下一项是图纸审查，需要平面图和设备清单。")], approvals: ["a-docs"] },
    };
  }
  const signOpen = ctx.current.approvals.some(a => a.id === "a-sign");
  return {
    steps: [
      S("searching", "Checking which applications are complete", "查看哪些申请已经完成"),
      S("shaping", "Filling the employer registration on edd.ca.gov", "在 edd.ca.gov 上填写雇主登记", "edd.ca.gov"),
      S("solving", "Checking every answer against the EDD's requirements", "对照加州就业发展局的要求逐项核对", "edd.ca.gov"),
    ],
    updates: [all(
      // the last three lines of the DE 1, from the business facts: the app fills the agency's form again (version 2)
      // and the reply ends with it (src/forms/versions.ts)
      setField("edd", "email", "owner@moonleaf.example", B("From your business facts", "来自企业资料")),
      setField("edd", "contact_person", "Mei Lin, (408) 555-0142, owner@moonleaf.example, Owner", B("From your business facts", "来自企业资料")),
      setField("edd", "declarant", "Mei Lin, Managing Member, (408) 555-0142", B("From your business facts", "来自企业资料")),
      setApp("edd", { status: "ready", next: B("Ready to file. Waiting for your approval", "可以提交，等待您批准") }),
      setCheck("edd", "form", { state: "done", doc: "d-edd", note: B("Filled by Placetta", "快哉已填写") }),
      addDoc(doc("d-edd", "employer-registration.pdf", 164_000, "agent", "edd", B("Prepared", "已准备"))),
      dropTask("r-edd"),
      audit("agent", B("Filled application", "填写申请"), B("Employer payroll tax registration", "雇主工资税登记"), B("6 fields from your business facts", "根据企业资料填写 6 项")),
      addApproval(A_EDD),
      audit("agent", B("Asked for approval", "请求批准"), B("Employer payroll tax registration", "雇主工资税登记"), B("No fee", "无需费用")),
    )],
    reply: {
      text: [signOpen
        ? B("Two are ready to file: the employer registration (no fee) and the sign permit ($445). Both are waiting for your approval.", "两项可以提交：雇主登记（免费）和招牌许可（$445）。都在等您批准。")
        : B("The employer registration is ready to file, no fee. It's waiting for your approval.", "雇主登记可以提交，无需费用，正等您批准。")],
      apps: ["edd"],
      approvals: ["a-edd", ...pendingFilings(ctx.current)],
    },
  };
}

/** The agency pages behind a scripted answer that states a requirement: each application's own official page, shown
 *  under the answer as its Sources, the way a live run cites what it read (src/sources.ts). */
const cite = (ctx: Context, ...ids: string[]) => ids.map(id => ctx.current.apps.find(a => a.id === id)?.source)
  .filter((s): s is { label: string; url: string } => !!s?.url).map(s => ({ title: s.label, url: s.url }));

function blocking(ctx: Context): Plan {
  return {
    steps: [
      S("searching", "Checking the status of every application", "查看每项申请的进度"),
      S("connecting", "Tracing which permits depend on others", "梳理许可证之间的依赖关系"),
      S("solving", "Finding the longest chain to opening day", "找出通往开业日最长的环节"),
    ],
    reply: {
      text: [
        B("One chain sets your opening date. Everything else can run alongside it.", "开业日期由一条链决定，其余事项都可以同步推进。"),
        B("The city won't issue the build-out permit until the county approves your plans, and the plan check needs two documents from you.", "县政府批准图纸前，市政府不会签发装修许可；图纸审查还差您两份文件。"),
      ],
      chain: [B("Plan check", "图纸审查"), B("Building permit", "建筑许可"), B("Build-out", "装修施工"), B("Fire and health inspections", "消防与卫生检查"), B("Permit to operate", "经营许可")],
      approvals: ["a-docs"],
      sources: cite(ctx, "plancheck", "building"),
    },
  };
}

/** "What's due this week" (a starter chip in the composer): the deadlines in the next 7 days, soonest first, each with
 *  what to do; with none that close, the next three. Read from the workspace, nothing made up. */
function due(ctx: Context): Plan {
  const today = daysFromNow(0), week = daysFromNow(7);
  const open = [...ctx.current.deadlines].filter(d => d.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const soon = open.filter(d => d.date <= week), list = (soon.length ? soon : open).slice(0, soon.length ? 6 : 3);
  const line = (d: (typeof list)[number]) => B(`${fmtDay(d.date, "en", true)}: ${d.title.en}${d.agency ? ` (${d.agency.en})` : ""}`, `${fmtDay(d.date, "zh", true)}：${d.title.zh}${d.agency ? `（${d.agency.zh}）` : ""}`);
  const lead = !open.length ? B("Nothing is due. Every deadline on your calendar has passed or been done.", "没有到期事项。日历上的截止日期都已过去或已完成。")
    : soon.length ? B(`${soon.length} thing${soon.length === 1 ? "" : "s"} due in the next 7 days:`, `未来 7 天有 ${soon.length} 项到期：`)
    : B("Nothing is due in the next 7 days. The next ones:", "未来 7 天没有到期事项。接下来的是：");
  return {
    steps: [S("searching", "Reading your deadlines", "读取您的截止日期"), S("composing", "Putting the soonest first", "按时间先后排列")],
    reply: { text: [lead, ...list.map(line)] },
  };
}

function fremont(): Plan {
  return {
    steps: [
      S("searching", "Checking fremont.gov requirements", "查阅 fremont.gov 的要求", "fremont.gov"),
      S("searching", "Checking Alameda County Environmental Health rules", "查阅阿拉米达县环境卫生局的规定", "acgov.org"),
      S("weaving", "Reusing what carries over from San Jose", "复用圣何塞已有的材料"),
    ],
    updates: [all(
      w => ({ ...w, locations: w.locations.some(l => l.id === "fremont") ? w.locations : [...w.locations, { id: "fremont", name: B("Fremont", "弗里蒙特"), county: B("Alameda County", "阿拉米达县"), state: "mapping" }] }),
      setFact({ id: "f-second", group: "location", label: B("Second shop", "第二家店"), value: B("Planned in Fremont, Alameda County", "计划在阿拉米达县弗里蒙特市"), source: B("You told me", "您告诉我的") }),
      remember(B("Second shop planned in Fremont", "计划在弗里蒙特开第二家店")),
      addTask({ id: "r-fremont", state: "weaving", label: B("Mapping the licenses for a Fremont shop", "梳理弗里蒙特门店所需的许可证"), detail: B("Waiting for the address", "等待地址") }),
    )],
    reply: {
      text: [
        B("Fremont is in Alameda County, so health filings go to Alameda County Environmental Health. Your EIN and EDD account carry over. The state wants a seller's permit per location; I'll add it under your account.", "弗里蒙特属阿拉米达县，卫生申请改由该县环境卫生局受理。EIN 和就业发展局账户沿用。州政府要求每个门店单独办销售许可证，我会在您现有账户下添加。"),
        B("Send the address when you have it and I'll start the filings.", "有了地址发给我，我就开始准备申请。"),
      ],
      memory: [B("Second shop planned in Fremont", "计划在弗里蒙特开第二家店")],
      next: { label: B("See the Fremont licenses", "查看弗里蒙特所需许可证"), req: { match: { what: "Milk tea shop", where: "Fremont, CA" } } },
    },
  };
}

function prepareSoi(ctx: Context): Plan {
  if (ctx.current.apps.some(a => a.id === "soi")) {
    const open = ctx.current.approvals.some(a => a.id === "a-soi");
    return { steps: [S("searching", "Checking the Statement of Information", "查看信息声明")], reply: open
      ? { text: [B("It's drafted and waiting for your approval.", "已起草好，正在等您批准。")], approvals: ["a-soi"], apps: ["soi"] }
      : { text: [B("It's already filed. The next one is due in two years, and it's on your Deadlines.", "已经提交。下一次在两年后到期，已列入您的截止日期。")] } };
  }
  return {
    steps: [
      S("weaving", "Reading your LLC details from your business facts", "从企业资料中读取公司信息"),
      S("shaping", "Filling Form LLC-12 on bizfile Online", "在 bizfile 在线服务上填写 LLC-12 表", "sos.ca.gov"),
      S("solving", "Checking it against your articles of organization", "对照组织章程核对"),
    ],
    updates: [all(
      addApp(SOI_APP),
      addDoc(doc("d-soi", "statement-of-information-llc-12.pdf", 118_000, "agent", "soi", B("Prepared", "已准备"))),
      audit("agent", B("Filled application", "填写申请"), B("LLC Statement of Information", "有限责任公司信息声明"), B("5 fields from your business facts", "根据企业资料填写 5 项")),
      addApproval(A_SOI),
      audit("agent", B("Asked for approval", "请求批准"), B("LLC Statement of Information", "有限责任公司信息声明"), B("Fee $20", "费用 $20")),
      dropNudge("n-soi"),
      w => ({ ...w, deadlines: w.deadlines.map(d => (d.id === "dl-soi" ? { ...d, app: "soi", ask: B("Review", "查看"), prompt: undefined } : d)) }),
    )],
    reply: {
      text: [B("Drafted your Statement of Information: $20 to the Secretary of State, due in 21 days. Check it and approve.", "已起草信息声明：向州务卿申报，费用 $20，21 天后到期。请核对后批准。")],
      apps: ["soi"],
      approvals: ["a-soi"],
    },
  };
}

function ruleChange(ctx: Context): Plan {
  const done = ctx.current.apps.find(a => a.id === "plancheck")?.checklist.some(c => c.id === "grease");
  return {
    steps: [
      S("searching", "Reading the county's notice", "阅读县政府的通知", "deh.santaclaracounty.gov"),
      S("solving", "Checking whether it applies to your shop", "判断是否适用于您的门店"),
      ...(done ? [] : [S("shaping", "Starting the worksheet from your plans", "根据您的图纸开始填写计算表")]),
    ],
    updates: done ? [] : [all(
      addCheck("plancheck", { id: "grease", label: B("Grease interceptor worksheet (new, sample notice)", "隔油池计算表（新增，示例通知）"), state: "auto", note: B("Started by Placetta. Finished once the equipment list is in", "快哉已开始填写，设备清单到位后完成") }),
      dropNudge("n-rule"),
      audit("agent", B("Added checklist item", "新增清单项"), B("Food facility plan check", "食品设施图纸审查"), B("Grease interceptor worksheet (sample notice)", "隔油池计算表（示例通知）")),
    )],
    reply: {
      text: [B("The county now wants a grease interceptor worksheet with food plan checks. I added it to your checklist and started it; I'll finish once your equipment list is in.", "县政府现要求食品图纸审查附隔油池计算表。我已加入清单并开始填写，设备清单到位后完成。")],
      apps: ["plancheck"],
      sources: cite(ctx, "plancheck"),
    },
  };
}

function staff(ctx: Context): Plan {
  const open = ctx.current.approvals.some(a => a.id === "a-staff");
  return {
    steps: [S("searching", "Checking which staff still need cards", "查看哪些员工还没有证书")],
    reply: open
      ? { text: [B("4 of your 6 staff still need food handler cards. The text is written; approve it and I'll send it from your shop's number.", "6 名员工中还有 4 名没有食品从业人员卡。短信已写好，您批准后我会用门店号码发送。")], approvals: ["a-staff"] }
      : { text: [B("I've already texted them. I'll add each card to the checklist as it comes in.", "我已经发过短信了。证书交回后我会逐一加入清单。")], apps: ["handler"] },
  };
}

/** Carry on with a job: check the work against its done list, then say exactly what moves it next. */
function carryOn(ctx: Context, text: string): Plan {
  const id = /\(job ([^)]+)\)/.exec(text)?.[1];
  const w = reconcile(ctx.current), job = (w.jobs ?? []).find(j => j.id === id);
  const steps = [S("weaving", "Picking up the plan", "接手计划"), S("solving", "Checking the work against what done means", "对照完成标准核对")];
  if (!job) return { steps, reply: { text: [B("I couldn't find that job. It may have been removed.", "找不到这项工作，可能已被删除。")] } };
  const p = progress(job), act = nextAction(w, job), c = job.checked;
  const proof = c ? B(` The check: ${c.passed} of ${c.of} done.`, `核对：${c.of} 项中完成 ${c.passed} 项。`) : B("", "");
  const head = B(`${job.title.en}: ${p.done} of ${p.all} steps done.${proof.en}`, `${job.title.zh}：已完成 ${p.done}/${p.all} 步。${proof.zh}`);
  const next = !act ? B("It's done and checked.", "已完成并核对。")
    : act.who === "you" && act.kind === "upload" ? B(`Next I need ${act.items.map(i => i.label.en).join(", ")} for the ${act.appName.en.toLowerCase()}. Upload them on the job in Work and I'll take it from there.`, `下一步需要${act.appName.zh}的${act.items.map(i => i.label.zh).join("、")}。在“工作”页的这项工作上上传，我就接着办。`)
    : act.who === "you" && act.kind === "approve" ? B(`Next is your approval: ${act.title.en}. Nothing goes out until you approve.`, `下一步需要您批准：${act.title.zh}。您批准前不会发出任何内容。`)
    : act.who === "you" ? B(`Next is yours: ${act.note.en}`, `下一步需要您处理：${act.note.zh}`)
    : act.who === "team" || act.who === "agency" ? B(`Nothing for you to do now. ${act.line.en}`, `您现在无需处理。${act.line.zh}`)
    : B(`Next: ${act.step.en}.`, `下一步：${act.step.zh}。`);
  return { steps, updates: [() => w], reply: { text: [B(`${head.en} ${next.en}`, `${head.zh}${next.zh}`)], apps: job.apps } };
}

/** Teach Odelia a job: she interviews the owner first, then writes the playbook from the answers. */
const interview = (): Plan => ({
  steps: [S("searching", "Checking your playbooks", "查看您的手册"), S("composing", "Writing my questions", "整理问题")],
  reply: { text: [
    B("Happy to take it over. So I can run it without you next time:\n\n1. Which job is it, and how often does it come up?\n2. How do you do it today, step by step?\n3. Who's involved (landlord, contractor, staff, an agency), and how do I reach them?\n4. Which files or templates do you use?\n5. What does done look like, and where does it usually go wrong?\n\nAnswer in any order. I'll write the playbook from your answers, with its done list, and you'll see it in Playbooks.",
      "很乐意接手。为了下次不用您也能完成：\n\n1. 是哪项工作？多久做一次？\n2. 您现在是怎么做的，分几步？\n3. 涉及哪些人（房东、承包商、员工、机构），怎么联系？\n4. 用到哪些文件或模板？\n5. 怎样算完成？通常在哪里出问题？\n\n按任意顺序回答即可。我会根据您的回答写成手册并附上完成标准，您可以在“手册”中查看。"),
  ] },
});
/** Learn a job from a tutorial (Playbooks, "Teach Odelia": a guide's link, a screen recording or a video). The sample has
 *  no web and no model that watches video, so it says what she does in an account and claims nothing learned here. */
const learnFrom = (_ctx: Context, text: string): Plan => {
  const kind = /screen recording|录屏/i.test(text) ? "steps" : /youtube\.com|youtu\.be|\bvideo\b|视频/i.test(text) ? "video" : "page";
  const how = { steps: B("go through the picture of each step", "逐一查看每一步的画面"), video: B("watch it", "观看它"), page: B("read it", "阅读它") }[kind];
  return {
    steps: [S("searching", kind === "page" ? "Opening the guide" : "Opening the recording", kind === "page" ? "打开教程" : "打开录屏")],
    reply: { text: [
      B(`In your account I ${how.en} and write the steps as a playbook, marked with where it came from. Every fee, form and deadline it states I check on the agency's own page before I use it: a tutorial is a lead, never the source.`,
        `在您的账户中，我会${how.zh}，把步骤写成手册，并注明来源。其中提到的每项费用、表格和截止日期，我都会先在机构官网核实再使用：教程只是线索，不是依据。`),
      B(`This sample workspace has no model behind it to ${kind === "page" ? "open links" : "study recordings or videos"}, so I haven't learned anything from it here.`, `此示例空间没有可以${kind === "page" ? "打开链接" : "学习录屏或视频"}的模型，所以这里没有从中学到任何内容。`),
    ] },
  };
};
/** Run a playbook: the plan, its done list, and the work starts. */
const runPlaybook = (ctx: Context, text: string): Plan => {
  const m = /\(([a-z0-9-]+)\)|（([a-z0-9-]+)）/.exec(text);
  const id = m?.[1] ?? m?.[2] ?? "";
  const sk = [...(ctx.current.skills ?? [])].find(x => x.id === id);
  const quoted = /"([^"]+)"|“([^”]+)”/.exec(text);
  const said = quoted?.[1] ?? quoted?.[2];
  const name = sk?.name ?? (said ? B(said, said) : B("that playbook", "这本手册"));
  return {
    steps: [S("weaving", `Using the playbook: ${name.en}`, `使用手册：${name.zh}`), S("shaping", "Planning the job and what done means", "规划工作和完成标准")],
    reply: { text: [B(`Started "${name.en}". The plan and what done means are in Work; a separate reviewer checks every item before I call it done.`, `已开始“${name.zh}”。计划和完成标准在“工作”中；每一项都会由独立检查核对后，我才会说完成。`)] },
  };
};

/* Team review (src/review.ts, src/collab.ts): the review table's "Ask Odelia to prepare", and an @mention of Odelia in a
   comment on a permit. */
const MOVED = ["ready", "filing", "review", "approved"];
/** Picked applications, one job per store (as split_job makes them on the server), each step proven from the workspace. */
function preparePicked(ctx: Context, text: string): Plan {
  const w = ctx.current, stores = w.stores ?? [];
  const lines = [...text.matchAll(/^- (.+?)\s*[(（]store ([^)）]+)[)）][:：]\s*(.+)$/gm)];
  const groups = lines.map(m => ({ store: stores.find(s => s.id === m[2]), apps: [...m[3].matchAll(/[(（]([a-z0-9-]+)[)）]/gi)].map(x => w.apps.find(a => a.id === x[1])).filter((a): a is Application => !!a) }))
    .filter((g): g is { store: NonNullable<typeof g.store>; apps: Application[] } => !!g.store && g.apps.length > 0);
  const steps = [S("searching", "Reading your workspace", "读取您的工作区"), S("weaving", "Splitting the work across stores", "把工作分给各门店")];
  if (!groups.length) return { steps, reply: { text: [B("I couldn't find those applications. Pick them again in the table.", "找不到这些申请，请在表格中重新选择。")] } };
  const now = nowIso(), parent = `job-prep-${(seq++).toString(36)}`;
  const kids = groups.map((g, k) => ({
    id: `${parent}-${k}`, parent: groups.length > 1 ? parent : undefined, store: g.store.id, status: "running" as const, started: now, updated: now, seat: 1, apps: g.apps.map(a => a.id),
    title: B(`${g.store.name.en}: prepare ${g.apps.length} application${g.apps.length === 1 ? "" : "s"}`, `${g.store.name.zh}：准备 ${g.apps.length} 项申请`),
    steps: g.apps.flatMap(a => {
      const missing = a.checklist.filter(c => c.state === "missing" && !c.dep).map(c => c.id);
      return [
        ...(missing.length ? [{ title: B(`The documents for the ${a.name.en.toLowerCase()}`, `${a.name.zh}的文件`), done: false, check: { app: a.id, items: missing } }] : []),
        { title: B(`Fill the ${a.name.en.toLowerCase()} and put it up for approval`, `填好${a.name.zh}并提交批准`), done: false, check: { app: a.id, status: MOVED } },
      ];
    }),
  }));
  const top = groups.length > 1 ? [{ id: parent, title: B(`Prepare ${groups.reduce((n, g) => n + g.apps.length, 0)} applications across ${groups.length} stores`, `为 ${groups.length} 家门店准备 ${groups.reduce((n, g) => n + g.apps.length, 0)} 项申请`),
    status: "running" as const, started: now, updated: now, seat: 1, children: kids.map(k => k.id),
    steps: kids.map((k, i) => ({ title: B(`${groups[i].store.name.en}: done and checked`, `${groups[i].store.name.zh}：完成并通过检查`), done: false, check: { jobs: [k.id] } })),
    done: [{ text: B("Every store's part is done and checked by a separate reviewer", "每家门店的部分都已完成并通过独立检查"), check: { jobs: kids.map(k => k.id) } }] }] : [];
  const waits = groups.map(g => ({ g, need: g.apps.flatMap(a => a.checklist.filter(c => c.state === "missing" && !c.dep).map(c => c.label)) })).filter(x => x.need.length);
  const say = (lang: "en" | "zh") => groups.map(g => lang === "zh" ? `${g.store.name.zh}（${g.apps.length} 项）` : `${g.store.name.en} (${g.apps.length})`).join(lang === "zh" ? "、" : ", ");
  const wait = waits.length ? B(` ${waits.map(x => `${x.g.store.name.en} waits on ${x.need.map(l => l.en.toLowerCase()).slice(0, 2).join(" and ")}`).join("; ")}.`, `${waits.map(x => `${x.g.store.name.zh}在等${x.need.map(l => l.zh).slice(0, 2).join("和")}`).join("；")}。`) : B("", "");
  return {
    steps,
    updates: [w2 => reconcile(audit("agent", B("Split the job across stores", "把工作分给各门店"), top[0]?.title ?? kids[0].title, B(say("en"), say("zh")))({ ...w2, jobs: [...top, ...kids, ...(w2.jobs ?? [])] }))],
    reply: { text: [groups.length > 1
      ? B(`Each store's bot has its part: ${say("en")}.${wait.en} One summary when they're back.`, `每家门店的助手都已接手：${say("zh")}。${wait.zh}全部完成后我会汇总。`)
      : B(`On it for ${say("en")}.${wait.en} Each goes up for your approval once it's complete.`, `开始处理${say("zh")}。${wait.zh}每项完整后都会提交给您批准。`)], apps: groups.flatMap(g => g.apps.map(a => a.id)).slice(0, 3) },
  };
}
/** Someone @mentioned Odelia in a comment on a permit: she reads its thread and says where it stands and what's next. */
function fromComment(ctx: Context, text: string): Plan {
  const id = /[(（]application ([^)）]+)[)）]/.exec(text)?.[1];
  const a = ctx.current.apps.find(x => x.id === id);
  const steps = [S("searching", "Reading the comments", "阅读评论"), S("solving", "Checking the application", "检查申请")];
  if (!a) return { steps, reply: { text: [B("I couldn't find that application. It may have been removed.", "找不到这项申请，可能已被删除。")] } };
  const missing = a.checklist.filter(c => c.state === "missing" && !c.dep), empty = a.fields.filter(f => !f.value.trim()).map(f => f.label);
  const need = [...missing.map(c => c.label), ...empty];
  // a job on the permit, its steps proven from the workspace like any other (src/jobs.ts)
  const now = nowIso(), store = (ctx.current.stores ?? []).find(s => s.apps?.includes(a.id));
  const job = { id: `job-cmt-${(seq++).toString(36)}`, title: B(`From a comment: ${a.name.en}`, `来自评论：${a.name.zh}`), status: "running" as const, started: now, updated: now, seat: 1, apps: [a.id], ...(store ? { store: store.id } : {}),
    steps: [
      { title: B("Read the comments on it", "阅读它的评论"), done: true },
      ...(missing.length ? [{ title: B(`The documents for the ${a.name.en.toLowerCase()}`, `${a.name.zh}的文件`), done: false, check: { app: a.id, items: missing.map(c => c.id) } }] : []),
      { title: B("Fill it and put it up for approval", "填好并提交批准"), done: false, check: { app: a.id, status: MOVED } },
    ] };
  return {
    steps,
    updates: MOVED.includes(a.status) ? [audit("agent", B("Read the comments", "阅读评论"), a.name)]
      : [w2 => reconcile(audit("agent", B("Read the comments", "阅读评论"), a.name)({ ...w2, jobs: [job, ...(w2.jobs ?? [])] }))],
    reply: { text: [MOVED.includes(a.status)
      ? B(`The ${a.name.en.toLowerCase()} is ${a.status === "ready" ? "complete and waiting for your approval" : a.status === "approved" ? "approved" : "with the agency"}. Nothing else to do on it from the comments.`, `${a.name.zh}${a.status === "ready" ? "已填好，等您批准" : a.status === "approved" ? "已批准" : "已在机构办理"}。评论里没有其他需要处理的。`)
      : need.length
        ? B(`On it: the ${a.name.en.toLowerCase()}. I read its comments. It still needs ${need.slice(0, 3).map(l => l.en.toLowerCase()).join(", ")}; it goes up for your approval once that's in.`, `开始处理${a.name.zh}。评论我已看过。还需要${need.slice(0, 3).map(l => l.zh).join("、")}，齐全后提交给您批准。`)
        : B(`On it: the ${a.name.en.toLowerCase()} has everything it needs. It's going up for your approval.`, `开始处理：${a.name.zh}资料已齐全，即将提交给您批准。`)], apps: [a.id] },
  };
}

/* Questions about the workspace itself ("what's left", "when do we open", "还需要哪些许可") are answered from the workspace
 * before the forms library (docs/LESSONS.md, "the sample contradicted itself"): src/ownStatus.ts, shared with the
 * instant lane. */
function fromWorkspace(ctx: Context, text: string): Plan | null {
  const own = ownStatus(ctx.current, text, daysFromNow(0));
  if (!own) return null;
  return {
    steps: [S("searching", "Reading your permits and stores", "读取您的许可和门店"), S("connecting", "Tracing the chain to opening day", "梳理通往开业日的环节"), S("composing", "Putting what needs you first", "先列出需要您处理的事项")],
    reply: { text: own.text, apps: own.apps, approvals: own.approvals, sources: cite(ctx, ...own.apps.slice(0, 2)) },
  };
}

/** A question about a requirement, answered from the official forms library with the agency's page as the source,
 *  or "I'm not sure, here's who to ask" when the library doesn't have it (src/answer.ts). Null: not such a question. */
function question(ctx: Context, text: string): Plan | null {
  // "What changed in the county plan check?" and a rule notice are the rule-change flow's, not a lookup
  if (/\bchang|\bnotice\b|new rule|变化|通知/i.test(text)) return null;
  const store = (ctx.current.stores ?? []).find(s => s.stage === "opening") ?? ctx.current.stores?.[0];
  const g = groundedAnswer(text, { home: store?.address });
  if (!g) return null;
  return {
    steps: [S("searching", "Looking it up in the official forms library", "在官方表格库中查找", "placetta"), S("composing", g.sure ? "Answering from the agency's own page" : "Saying who to ask", g.sure ? "根据机构官方页面作答" : "说明应咨询谁")],
    reply: { text: [g.text], sources: g.sources },
  };
}

/* -------------------- the landing page's promises, one each -------------------- *
 * Each request a person makes about a promise (mapping, forming the entity, filling a form, paying, corrections,
 * renewals, inspections, appeals) gets an answer from the workspace itself: what's there, what she did, the one next
 * step. Never "which city?" when the workspace already says. Checked by the competence audit (scripts/journeys-test.ts). */

/** The application a request names: the one whose name shares the most words with it. */
function appNamed(ctx: Context, text: string): Application | undefined {
  const words = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9一-鿿 ]/g, " ").split(/\s+/).filter(w => w.length > 2 && !/^(the|and|for|our|with|application|permit|license)$/.test(w)));
  const asked = words(text);
  let best: Application | undefined, score = 0;
  for (const a of ctx.current.apps) {
    const n = [...words(a.name.en)].filter(w => asked.has(w)).length + [...new Set(a.name.zh)].filter(ch => /[一-鿿]/.test(ch) && !"许可证申请表执照登记".includes(ch) && text.includes(ch)).length / 2;
    if (n > score) { score = n; best = a; }
  }
  return score >= 1 ? best : undefined;
}
const storeAddress = (ctx: Context) => { const s = (ctx.current.stores ?? []).find(x => x.stage === "opening") ?? ctx.current.stores?.[0]; return s?.address ?? ""; };
/** "the City of San José" in a sentence, "Santa Clara County" as it is. */
const theAgency = (name: string) => (/^(City|County|State|Department|Office|Bureau|Board|Division)\b/.test(name) ? "the " + name : name);

/** A request to map licenses, without its own words: "Map every license I need for a café in San José, Costa Rica" is
 *  "a café in San José, Costa Rica"; 梳理澳門奶茶店需要的全部执照 is 澳門奶茶店. */
const MAP_EN = /^(please\s+)?(map|find|list|what are)\s+(every|all|the)?\s*(licen[cs]es?|permits?)(\s+and\s+(licen[cs]es?|permits?))?(\s+(i|we)\s+need\b)?\s*(for\s+)?/i;
const MAP_ZH = /^(请|帮我|帮忙)?(梳理|列出|找出|查一下|查询|看看|整理)(一下)?|(需要|要)?的?(全部|所有|哪些)?(执照|许可证?|牌照|证照)((和|与|及)(执照|许可证?|牌照))?(有哪些)?[?？。！!]*$/g;
/** A country alone, not a city-state, followed by a meal or a cuisine: 泰国 before 餐厅, 日本 before 拉面店. */
const CUISINE_AT = new RegExp(`^(?:${MEALS.source}|菜|风味|口味)`, "i");
const cuisineOf = (far: { city: string; state: string }, rest: string) =>
  far.city === far.state && !WORLD_CITIES.some(c => c.en === far.city) && CUISINE_AT.test(simp(rest));
function mapLicenses(ctx: Context, text: string): Plan {
  const core = text.replace(MAP_EN, "").replace(MAP_ZH, "").trim();
  const read = readLine(core);
  let where = read.place, whereZh = read.placeZh, what = ownWords(core);
  // a place written right before the business, as Chinese does ("澳門奶茶店", "上海奶茶店"): the longest start that reads
  // as a place. Dec 5: the sample answered 梳理澳門奶茶店需要的全部执照 for San Jose, its own city, with the whole line as
  // the business
  // Only a place the registry knows: until 2026-12-10 the longest start took the business's first character for a
  // town's name, so 梳理日本拉面店需要的全部执照 was a 面店 in a town named 拉 and 台湾奶茶店 a 茶店 in a town named 奶 (a town
  // it doesn't know stays in the business's name: 泰国华欣奶茶店 is 华欣奶茶店 in Thailand). And a country alone before what
  // it serves names the cuisine, as 上海菜馆 does on the first screen (readLine): 泰国餐厅, 日本料理店 and 韩国烤肉店 are
  // no place, so they are mapped for the business's own city; a city-state is the city (新加坡餐厅 is in Singapore).
  if (!where && /[\u3400-\u9fff]/.test(core)) for (let i = core.length - 1; i > 1; i--) {
    const far = farPlace(core.slice(0, i)), rest = core.slice(i).trim();
    if (!far || /[\u3400-\u9fff]/.test(far.city)) continue;
    if (cuisineOf(far, rest)) break;
    where = `${far.city}, ${far.state}`; whereZh = far.name; what = rest || what; break;
  }
  // the sample's own store only when the request names no place at all
  // (named in Chinese in a Chinese reply: until 2026-12-10 梳理奶茶店需要的全部执照 was answered for "San Jose, CA的奶茶店")
  const own = ctx.current.locations[0];
  if (!where) { where = own ? `${own.name.en}, CA` : ""; if (own) whereZh = `加州${own.name.zh}`; }
  return match(ctx, what || "business", where, whereZh ?? (/[\u3400-\u9fff]/.test(text) ? readStart(core)?.whereZh : undefined));
}

function formEntity(ctx: Context): Plan {
  const llc = ctx.current.facts.find(f => /\bLLC\b|\bInc\b|Corp/i.test(f.value.en) && /entity|legal|name/i.test(f.label.en));
  const soi = ctx.current.apps.find(a => a.id === "soi") ?? ctx.current.deadlines.find(d => /statement of information/i.test(d.title.en));
  if (llc) return {
    steps: [S("searching", "Checking your business facts", "查看企业资料"), S("searching", "Checking the Secretary of State's record", "查看州务卿记录", "bizfile.sos.ca.gov")],
    reply: { text: [B(`${llc.value.en} is already formed: the articles of organization are on file. ${soi ? "The next entity filing is the Statement of Information, due in 21 days. Say the word and I'll prepare it." : "Nothing else is due on the entity now."}`,
      `${llc.value.zh}已经成立，组织章程已存档。${soi ? "下一项公司申报是信息声明，21 天后到期。您说一声，我就准备。" : "目前公司层面没有其他到期事项。"}`)], sources: cite(ctx, "soi") },
  };
  return {
    steps: [S("searching", "Finding the state's formation form", "查找州政府的公司注册表格", "sos.ca.gov"), S("shaping", "Filling it from your business facts", "根据企业资料填写")],
    reply: { text: [B("Formation goes to the Secretary of State on its own form. I'll fill it from your business facts and bring it to you to approve; the state's fee is paid by you on its page.", "公司注册向州务卿提交官方表格。我会根据企业资料填好，交给您批准；州政府费用由您在其官网支付。")] },
  };
}

/** "My answers:" from the fields under an answer (src/AskFields.tsx): each "Label: value" line goes onto the line of
 *  that name on the application it was asked for, and the form is filled again. */
function takeAnswers(ctx: Context, text: string): Plan {
  const lines = text.split("\n").slice(1).map(l => l.trim()).filter(Boolean);
  const put: { app: string; field: string; value: string }[] = [];
  for (const line of lines) {
    for (const a of ctx.current.apps) {
      const f = a.fields.find(x => line.startsWith(x.label[ctx.lang] + ":") || line.startsWith(x.label[ctx.lang] + "："));
      if (f) { put.push({ app: a.id, field: f.id, value: line.slice(f.label[ctx.lang].length + 1).trim() }); break; }
    }
  }
  if (!put.length) return { steps: [S("searching", "Reading your answers", "阅读您的回答")], reply: { text: [B("Got them. None matched a line on an open application, so I kept them for the next one that asks.", "已收到。它们没有对应到正在办理的申请上的某一行，我先记下，下一份需要时再用。")] } };
  const app = ctx.current.apps.find(a => a.id === put[0].app)!;
  const after = app.fields.filter(f => String(f.value ?? "").trim() || put.some(p => p.app === app.id && p.field === f.id)).length;
  return {
    steps: [S("shaping", `Putting your answers on the ${app.name.en.toLowerCase()}`, `把您的回答填入${app.name.zh}`), S("solving", "Checking every line against the agency's form", "对照机构表格逐行核对")],
    updates: put.map(p => setField(p.app, p.field, p.value, B("You told me", "您告诉我的"))),
    reply: { text: [B(`${put.length} answer${put.length === 1 ? "" : "s"} in. The ${app.name.en.toLowerCase()} now has ${after} of ${app.fields.length} lines filled.`,
      `${put.length} 项已填入${app.name.zh}，现在 ${after}/${app.fields.length} 行已填。`)], apps: [app.id] },
  };
}

function fillForm(ctx: Context, text: string): Plan {
  const a = appNamed(ctx, text);
  if (!a) return FALLBACK();
  const filled = a.fields.filter(f => String(f.value ?? "").trim()).length, total = a.fields.length;
  const askUpload = ctx.current.approvals.find(x => x.kind === "upload" && x.app === a.id);
  // what only the owner can give, as fields under the answer (src/AskFields.tsx): the form's empty lines, then the
  // documents to upload, the same fields a live run puts up when it ends without asking (src/askParse.ts)
  const asks: Ask[] = asksFromApps(ctx.current, [a.id], ctx.lang);
  const n = asks.length;
  return {
    steps: [S("shaping", `Filling the ${a.name.en.toLowerCase()} from your business facts`, `根据企业资料填写${a.name.zh}`), S("solving", "Checking every line against the agency's form", "对照机构表格逐行核对")],
    reply: { text: [n
      ? B(`Filled ${filled} of ${total} lines on the ${a.name.en.toLowerCase()}. ${n === 1 ? "One thing" : `${n} things`} from you, below, and it goes up for your approval.`,
        `${a.name.zh}已填 ${filled}/${total} 行。您再提供下面 ${n} 项，即提交给您批准。`)
      : B(`The ${a.name.en.toLowerCase()} is filled, all ${total} lines. It's up for your approval.`, `${a.name.zh}已全部填好，共 ${total} 行，等您批准。`)],
      ...(n ? { asks } : {}),
      apps: [a.id], approvals: askUpload ? [askUpload.id] : ctx.current.approvals.filter(x => x.app === a.id).map(x => x.id), sources: cite(ctx, a.id) },
  };
}

function payFee(ctx: Context, text: string): Plan {
  const a = appNamed(ctx, text) ?? ctx.current.apps.find(x => ctx.current.approvals.some(ap => ap.kind === "file" && ap.app === x.id && x.fees.length));
  if (!a) return FALLBACK();
  const fee = a.fees.reduce((s, f) => s + f.amount, 0), ap = ctx.current.approvals.find(x => x.kind === "file" && x.app === a.id);
  return {
    steps: [S("searching", "Checking how the agency takes its fee", "查看机构的收费方式")],
    reply: { text: [B(`The ${a.name.en.toLowerCase()}'s ${money(fee)} goes to ${theAgency(a.agency.en)} directly, on its own page. ${ap ? "Approve the filing and I'll submit it and send you the payment link." : "I'll send the payment link when it's filed."}`,
      `${a.name.zh}的 ${money(fee)} 直接支付给${a.agency.zh}，在其官网付款。${ap ? "您批准提交后，我会提交并发给您付款链接。" : "提交后我会把付款链接发给您。"}`)], approvals: ap ? [ap.id] : [], sources: cite(ctx, a.id) },
  };
}

function corrections(ctx: Context, text: string): Plan {
  const a = appNamed(ctx, text) ?? ctx.current.apps.find(x => x.id === "plancheck");
  if (!a) return FALLBACK();
  const rid = `d-corr-${a.id}-${seq++}`;
  const what = /grease/i.test(text) ? B("the grease interceptor detail", "隔油池详图") : B("each item the agency asked for", "机构要求的每一项");
  return {
    steps: [S("shaping", "Reading the agency's corrections", "阅读机构的修改意见"), S("composing", "Drafting the response, item by item", "逐项起草回复"), S("solving", "Checking it against your documents", "对照您的文件核对")],
    updates: [all(
      addDoc(doc(rid, `${a.id}-corrections-response.docx`, 42_000, "agent", a.id, B("Drafted", "已起草"))),
      audit("agent", B("Drafted a response to corrections", "起草修改意见回复"), a.name, what),
    )],
    reply: { text: [B(`Drafted the response to ${theAgency(a.agency.en)} with ${what.en}, from your equipment list. It's in Documents for a look; it goes back with the ${a.name.en.toLowerCase()} once you approve.`,
      `已根据设备清单起草给${a.agency.zh}的回复，含${what.zh}。草稿在文件中，您批准后随${a.name.zh}一起提交。`)], files: [rid], apps: [a.id] },
  };
}

function renewals(ctx: Context): Plan {
  const list = [...ctx.current.deadlines].filter(d => /renew|expire|due|到期|续/i.test(d.title.en + d.title.zh) || d.kind === "renewal").sort((x, y) => x.date.localeCompare(y.date)).slice(0, 4);
  return {
    steps: [S("searching", "Checking every renewal date", "查看每个续期日期")],
    reply: { text: [list.length
      ? B(`${list.length} coming up: ${list.map(d => `${d.title.en.replace(/:.*$/, "")} (${fmtDay(d.date, "en", true)})`).join("; ")}. I file each one ahead of time, with your approval.`, `即将到期 ${list.length} 项：${list.map(d => `${d.title.zh.replace(/：.*$/, "")}（${fmtDay(d.date, "zh", true)}）`).join("；")}。我会提前办理，经您批准后提交。`)
      : B("Nothing renews in the next months. I'm watching every date.", "近几个月没有需要续期的，每个日期我都在跟进。")] },
  };
}

function inspections(ctx: Context): Plan {
  const plan = ctx.current.apps.find(a => a.id === "plancheck");
  const ap = ctx.current.approvals.find(x => x.app === "plancheck");
  return {
    steps: [S("searching", "Checking how the county books inspections", "查看县政府如何预约检查", "deh.santaclaracounty.gov")],
    reply: { text: [plan && plan.status !== "approved"
      ? B("The county books the health inspection after it approves the plan check, and the plan check is next. Once it's approved I ask the county for times and bring you the slots to pick; a mock inspection with you comes first.", "县政府批准图纸审查后才预约卫生检查，图纸审查是下一步。批准后我向县政府要时间，请您挑选；正式检查前先和您做一次模拟检查。")
      : B("I'll ask the county for inspection times and bring you the slots to pick. A mock inspection with you comes first.", "我会向县政府要检查时间，请您挑选。正式检查前先和您做一次模拟检查。")],
      approvals: ap ? [ap.id] : [], sources: cite(ctx, "plancheck") },
  };
}

function appeal(ctx: Context, text: string): Plan {
  const a = appNamed(ctx, text);
  // the appeal routes read the state from "CA 95112"; a sample address without a ZIP still names its state
  const addr = storeAddress(ctx), at = /\b[A-Z]{2}\s*\d{5}/.test(addr) ? addr : addr.replace(/,\s*(CA|NY|TX)\b.*$/, ", $1 00000");
  const route = a ? appealFor(a, at, text) : null;
  if (!a || !route) return {
    steps: [S("searching", "Looking up the appeal route", "查找申诉途径")],
    reply: { text: [B("Send me the denial letter: the appeal deadline runs from its date, and I'll find the route and draft the appeal from it.", "请把驳回信发给我：申诉期限从信上的日期算起，我会据此找到途径并起草申诉。")] },
  };
  // said in sentences (src/appeals appealSay): a route's name and body are labels, never pasted into one clause
  const say = appealSay(route);
  return {
    steps: [S("searching", "Finding who hears the appeal", "查找申诉受理机构"), S("solving", "Working out the deadline from the rule", "根据规定计算期限")],
    reply: { text: [route.id === "business_license_denial"
      ? B("A denied permit is appealed to the office the denial letter names, by the deadline it gives. Send me the letter and I'll draft the appeal from it.", "被驳回的许可，向驳回信上写明的部门申诉，期限以信为准。请把信发给我，我据此起草申诉。")
      : B(`${say.route.en} ${say.deadline.en} Send me the letter and I'll draft it.`, `${say.route.zh}${say.deadline.zh}请把信发给我，我来起草。`)],
      sources: route.sources.slice(0, 2).map(u => ({ title: route.body.en, url: u })) },
  };
}

/** A license's name inside a sentence: "the sign permit", but "the LLC Statement of Information" (it was "the lLC" until 2026-12-27) and "the Business Tax Certificate". */
const midName = (s: string) => (/^[A-Z][a-z]/.test(s) && s.split(/\s+/).filter(w => /^[A-Z]/.test(w)).length <= 1 ? s.charAt(0).toLowerCase() + s.slice(1) : s);

const STATUS_SAY: Record<string, Bi> = { approved: B("approved", "已批准"), review: B("with the agency", "在机构审核中"), filing: B("being filed", "正在提交"), ready: B("ready, waiting for your approval", "已就绪，等您批准"),
  needs: B("waiting on something from you", "等您提供资料"), draft: B("being prepared", "正在准备"), waiting: B("waiting on another step first", "等前一步完成"), todo: B("not started", "尚未开始") };
function where(ctx: Context, text: string): Plan {
  const a = appNamed(ctx, text);
  if (!a) return FALLBACK();
  const st = STATUS_SAY[a.status] ?? same(a.status);
  return {
    steps: [S("searching", `Checking the ${a.name.en.toLowerCase()}`, `查看${a.name.zh}`)],
    reply: { text: [B(`The ${midName(a.name.en)} is ${st.en}.${a.next ? ` ${a.next.en}.` : ""}`, `${a.name.zh}${st.zh}。${a.next ? a.next.zh + "。" : ""}`)], apps: [a.id] },
  };
}

function waiting(ctx: Context): Plan {
  // the same list, in the same order, as Home's "Do this next" and "Waiting on you" and its badge (src/doNext.ts)
  const list = todos(ctx.current, daysFromNow(0)), aps = ctx.current.approvals;
  const fee = (id?: string) => { const a = ctx.current.apps.find(x => x.id === id); const n = a ? a.fees.reduce((s, f) => s + f.amount, 0) : 0; return n ? `, ${money(n)}` : ""; };
  const say = (x: (typeof list)[number]) => { const h = headline(x), f = x.kind === "approval" ? fee(x.a.app) : ""; return B(`${h.en.charAt(0).toLowerCase() + h.en.slice(1)}${f}`, `${h.zh}${f}`); };
  const shown = list.slice(0, 5).map(say), more = list.length - shown.length;
  return {
    steps: [S("searching", "Checking what's waiting on you", "查看等您处理的事项")],
    reply: { text: [list.length
      ? B(`${list.length} waiting on you, most urgent first: ${shown.map(s => s.en).join("; ")}${more ? `; and ${more} more on Home` : ""}. The approvals are a tap below.`,
        `${list.length} 项等您处理，按紧急程度排列：${shown.map(s => s.zh).join("；")}${more ? `；其余 ${more} 项在首页` : ""}。需要批准的，下方点一下即可。`)
      : B("Nothing is waiting on you. I'm on the rest.", "目前没有等您处理的事项，其余的我在办。")],
      approvals: list.flatMap(x => (x.kind === "approval" ? [x.a.id] : [])).filter(id => aps.some(a => a.id === id)) },
  };
}

/* ---- the store tools, done by Odelia (Dec 4): what a tap in Store tools hands her, answered in the sample from the same
   code her tools run (src/storeAgent.ts and the screens' own functions), so the sample shows the real flow ---- */
const STORE_ASK = {
  copy: /^copy (one of our stores|our .{1,60} store) to new places\b|^把我们的.{0,30}门店复制到新地点/i,
  check: /^check every store we run\b|^按各城市的要求检查我们的每家门店/i,
  checks: /^run every check on our stores\b|^运行我们门店的全部检查/i,
  plan: /^plan new stores for me\b|^帮我规划新门店/i,
  share: /^get a status link ready\b|准备一个状态链接/i,
  shareFor: /^status link for (.+?)[.。]?$|^为(.+?)准备状态链接[。]?$/i,
  answer: /^answer a compliance questionnaire\b|^根据我们的记录回答一份合规问卷/i,
  report: /^show me what placetta has delivered\b|^告诉我快哉为我们完成了哪些工作/i,
  hq: /^share our stores'? status with our headquarters\b|^与总部共享我们门店的状态/i,
  fix: /^(take care of this|add the renewals)\b|^请处理这件事|^安排续期/i,
};
const EMAIL_ONLY = /^\s*([^\s@]+@[^\s@]+\.[^\s@]+)\s*[.。]?\s*$/;
/** Pasted addresses: every line a store whose city and state (or country) can be read, at least one with a street number. */
const addressRows = (text: string) => {
  const lines = text.split(/\r?\n/).map(x => x.replace(/^(add (these|them)( stores)?|plan these)[:：]?\s*/i, "").trim()).filter(Boolean);
  // one line is a list only when it starts with the street number or a name and a separator ("Jamaica; 89-01 ..."),
  // never a sentence that holds an address ("My address is ...")
  if (lines.length === 1 && !/^(\d|[^;|\t]{1,60}[;|\t])/.test(lines[0])) return null;
  const rows = parseStoreList(lines.join("\n"));
  return rows.length && rows.length === lines.length && rows.every(r => cityOf(r.address) || locate(r.address)) && rows.some(r => /\d/.test(r.address) && r.address.includes(",")) ? rows : null;
};
/** Pasted questions: numbered, or three or more asked as questions (two questions in a message are just a message). */
const questionList = (text: string) => {
  const qs = splitQuestions(text), asked = qs.filter(q => /[?？]\s*$/.test(q)).length;
  return qs.length >= 2 && (/^\s*(\d+[.)]|q\d+\b|[一二三四五六七八九十]+、)/im.test(text) || (qs.length >= 3 && asked * 2 >= qs.length)) ? qs : null;
};

function storeTool(ctx: Context, text: string): Plan | null {
  const w = ctx.current, today = daysFromNow(0), stores = w.stores ?? [];
  const t = text.trim(), one = (k: keyof typeof STORE_ASK) => STORE_ASK[k].test(t);
  const rows = addressRows(t), qs = rows ? null : questionList(t), email = EMAIL_ONLY.exec(t)?.[1];
  if (!rows && !qs && !email && !Object.values(STORE_ASK).some(r => r.test(t))) return null;
  const reply = (steps: Step[], text: Bi[], extra: Partial<Reply> = {}, updates?: P[]): Plan => ({ steps, ...(updates ? { updates } : {}), reply: { text, ...extra } });
  if (rows) {
    const what = whatOf(w);
    if (!what) return reply([], [B("What does the business do? A milk tea shop, a restaurant, a retail store: what each store needs depends on it.", "您的业务是什么？奶茶店、餐厅还是零售店？每家店需要什么取决于此。")]);
    const plans = planStores(rows, what, [], today), add = /\badd\b|加入|添加/i.test(t);
    const fresh = plans.filter(p => !stores.some(st => st.address.trim().toLowerCase() === p.row.address.trim().toLowerCase()));
    const made = add ? toWorkspace(fresh, stores) : null;
    const fees = (p: (typeof plans)[number]) => p.fees ? B(`${money(p.fees)} in published agency fees${p.varies ? `, ${p.varies} more set by the agency` : ""}`, `公布的机构规费 ${money(p.fees)}${p.varies ? `，另有 ${p.varies} 项由机构核定` : ""}`) : B("fees set by each agency", "规费由各机构核定");
    const each = plans.slice(0, 6).map(p => B(`${p.row.name}: ${nOf(p.forms.length, "form")}, ${fees(p).en}${p.fileFirst ? `; the first filed by ${fmtDay(p.fileFirst, "en", true)}` : ""}${p.late ? `; ${p.late} already past their file-by day` : ""}.`,
      `${p.row.name}：${p.forms.length} 份表格，${fees(p).zh}${p.fileFirst ? `；最早须在${fmtDay(p.fileFirst, "zh", true)}前提交` : ""}${p.late ? `；${p.late} 项已过提交日` : ""}。`));
    return reply([S("searching", `Planning ${plans.length} new store${plans.length === 1 ? "" : "s"} from the registry`, `按登记库规划 ${plans.length} 家新门店`, "plan_stores")],
      [...each, ...(plans.length > 6 ? [B(`And ${plans.length - 6} more in the plan.`, `另有 ${plans.length - 6} 家在规划中。`)] : []),
        made ? B(`Added ${made.stores.length} to Stores, with each file-by day in Dates. Nothing is filed until you approve each one.`, `已将 ${made.stores.length} 家加入门店，各提交日已加入日程。每项须经您批准才会提交。`)
          : B("Nothing is added yet. Say \"add these\" with the addresses and I'll put them in Stores with each file-by day.", "尚未添加。连同地址说“添加这些”，我就把它们加入门店并标好提交日。")],
      {}, made ? [x => ({ ...x, stores: [...(x.stores ?? []), ...made.stores], deadlines: [...x.deadlines.filter(d => !made.deadlines.some(n => n.id === d.id)), ...made.deadlines] })] : undefined);
  }
  if (qs) {
    const a = answerQuestionnaire(w, qs.slice(0, 120), today);
    const lines = a.slice(0, 8).map(x => x.state === "withheld" ? B(`${x.n}. ${x.answer?.en ?? "Not answered here: Placetta never gives this out."}`, `${x.n}. ${x.answer?.zh ?? "此处不作答：快哉从不对外提供此信息。"}`)
      : x.answer ? B(`${x.n}. ${x.answer.en}${x.state === "confirm" ? " (please confirm)" : ""}`, `${x.n}. ${x.answer.zh}${x.state === "confirm" ? "（请确认）" : ""}`)
      : B(`${x.n}. Needs you: ${x.ask?.en ?? x.q}`, `${x.n}. 需要您：${x.ask?.zh ?? x.q}`));
    return reply([S("composing", `Answering ${a.length} questions from your records`, `根据记录回答 ${a.length} 个问题`, "answer_questionnaire")], [...lines, ...(a.length > 8 ? [B(`And ${a.length - 8} more.`, `另有 ${a.length - 8} 个。`)] : [])]);
  }
  if (email) {
    if (!stores.length) return reply([], [B("There are no stores to share yet.", "还没有可共享的门店。")]);
    const id = "ap-hq-" + seq++, n = stores.length;
    const ap: Approval = { id, kind: "change", change: { op: "share_hq", email: email.toLowerCase() }, action: B("Share", "共享"),
      title: B(`Share your ${n} store${n === 1 ? "" : "s"} with ${email}`, `与 ${email} 共享您的 ${n} 家门店`),
      does: [B(`${email} sees each store's stage, licenses current, due soon or overdue, and applications pending`, `${email} 可以看到每家门店的阶段、有效执照、即将到期或逾期事项及办理中的申请`), B("Never your documents, logins, chats or staff", "看不到您的文件、登录信息、对话或员工信息"), B("You can stop sharing any time in Settings", "可随时在设置中停止共享")] };
    return reply([S("composing", "Getting sharing with headquarters ready", "准备与总部共享", "share_with_headquarters")],
      [B(`Ready to share with ${email}: each store's stage and its licenses, never your documents, chats or staff. Approve it below; only an owner can.`, `已准备与 ${email} 共享：每家门店的阶段和执照，不含您的文件、对话或员工信息。请在下方批准，仅所有者可批准。`)], { approvals: [id] }, [addApproval(ap)]);
  }
  if (one("plan")) return reply([], [B("Paste the addresses, one store per line: its name, the street with city and state, and the opening date if you know it.", "请粘贴地址，每行一家：店名、街道及城市和州，知道的话写上开业日期。")]);
  if (one("copy")) {
    if (!stores.length) return reply([], [B("There's no store to copy yet. Add your first store and I'll copy it from there.", "还没有可复制的门店。先添加第一家门店，我再按它复制。")]);
    const short = (x: { name: Bi }) => x.name.en.split(",")[0].trim(), first = short(stores[0]);
    return reply([], [stores.length === 1
      ? B(`Where should ${stores[0].name.en} go? Say it like "open 2 more like ${first} in Dallas and Austin".`, `要把${stores[0].name.zh}开到哪里？比如说“像${stores[0].name.zh.split(/[，,]/)[0]}一样在达拉斯和奥斯汀再开 2 家”。`)
      : B(`Which store, and where? Say it like "open 2 more like ${first} in Dallas and Austin". Your stores: ${stores.slice(0, 4).map(short).join(" and ")}.`, `复制哪家门店，开到哪里？比如说“像${stores[0].name.zh.split(/[，,]/)[0]}一样在达拉斯和奥斯汀再开 2 家”。`)]);
  }
  if (one("answer")) return reply([], [B("Paste the questions, one per line or numbered. I'll answer each from your records and say which need you.", "请粘贴问题，每行一个或编号。我会按您的记录逐条回答，并说明哪些需要您处理。")]);
  if (one("hq")) return reply([], [B("What's headquarters' email, the one they sign in with?", "总部的邮箱是什么？就是他们登录用的那个。")]);
  if (!stores.length) return reply([], [B("There are no stores yet. Plan new ones, or add the first.", "还没有门店。先规划新门店，或添加第一家。")]);
  if (one("check") || one("fix")) {
    const target = one("fix") ? stores.find(st => t.toLowerCase().includes(st.name.en.toLowerCase()) || t.includes(st.name.zh)) : undefined;
    if (one("fix") && /^(take care of this|请处理这件事)/i.test(t) && !target) return null;
    if (!whatOf(w)) return reply([], [B("What does the business do? What each store needs depends on it.", "您的业务是什么？每家店需要什么取决于此。")]);
    const res = checkWorkspace(w, today, target?.id);
    if (one("fix")) {
      const fx = planFixes(w, res);
      if (!fx.added) return /^(take care of this|请处理这件事)/i.test(t) ? waiting(ctx) : reply([], [B("Every renewal the check found is already in your plan.", "检查发现的续期都已在计划中。")]);
      const list = (xs: Bi[], lang: "en" | "zh") => lang === "zh" ? xs.map(x => x.zh).join("、") : xs.length < 3 ? xs.map(x => `the ${x.en}`).join(" and ") : `${xs.slice(0, -1).map(x => `the ${x.en}`).join(", ")} and the ${xs[xs.length - 1].en}`;
      return reply([S("searching", "Checking the store against its city", "按城市要求检查门店", "check_stores"), S("shaping", "Adding the renewals to your plan", "把续期加入计划", "check_stores")],
        [...(fx.renewals.length ? [B(`Started the renewal of ${list(fx.renewals, "en")}${target ? ` for ${target.name.en}` : ""}: it's in Permits, and nothing is filed until you approve it.`, `已为${target ? target.name.zh : "门店"}开始续期：${list(fx.renewals, "zh")}。已列入许可证，经您批准后才会提交。`)] : []),
          ...(fx.dates.length ? [B(`Put the renewal date${fx.dates.length === 1 ? "" : "s"} of ${list(fx.dates, "en")} on your calendar${target ? ` for ${target.name.en}` : ""}.`, `已把${list(fx.dates, "zh")}的续期日期加入日程。`)] : [])], {},
        [x => audit("agent", B("Planned what the store check found", "按门店检查结果安排事项"), same(`${fx.added} item${fx.added === 1 ? "" : "s"}`))(planFixes(x, res).ws)]);
    }
    const order: Record<HeldKind, number> = { lapsed: 0, renews_soon: 1, not_on_file: 2, no_date: 3, in_progress: 4, current: 5 };
    const lines = res.map(r => {
      if (!r.read) return r.city ? B(`${r.store.name.en}: Placetta's registry has nothing for ${r.city} yet, so I'll look it up on the city's own pages.`, `${r.store.name.zh}：快哉登记库尚无${r.city}的数据，我会查阅该市官网。`)
        : B(`${r.store.name.en}: its address has no city and state I can read. Give me the full address.`, `${r.store.name.zh}：地址中没有可识别的城市和州，请提供完整地址。`);
      const bad = r.items.filter(h => h.kind === "lapsed" || h.kind === "renews_soon").sort((a, b) => order[a.kind] - order[b.kind]);
      const nof = r.items.filter(h => h.kind === "not_on_file").length, cur = r.items.filter(h => h.kind === "current").length;
      const said = bad.map(h => B(`the ${h.name.en} ${h.kind === "lapsed" ? "expired" : "renews"} ${fmtDay(h.date!, "en", true)}`, `${h.name.zh}${h.kind === "lapsed" ? "已于" : "将于"}${fmtDay(h.date!, "zh", true)}${h.kind === "lapsed" ? "过期" : "续期"}`));
      return B(`${r.store.name.en}: ${said.length ? said.map(x => x.en).join("; ") + ". " : "nothing expired or due soon. "}${cur} current${nof ? `, ${nof} not on file: tell me if you hold them` : ""}.`,
        `${r.store.name.zh}：${said.length ? said.map(x => x.zh).join("；") + "。" : "没有过期或即将到期的。"}${cur} 项有效${nof ? `，${nof} 项未存档：如已持有请告诉我` : ""}。`);
    });
    const fx = planFixes(w, res), L = fx.renewals.length, D = fx.dates.length;
    const offer = L && D ? B(`I can start the renewal of the ${L} that expired and put ${D} renewal date${D === 1 ? "" : "s"} on your calendar: say "add the renewals".`, `我可以为已过期的 ${L} 项开始续期，并把 ${D} 个续期日期加入日程：请说“安排续期”。`)
      : L ? B(`I can start the renewal of the ${L === 1 ? "one" : L} that expired: say "add the renewals".`, `我可以为已过期的 ${L} 项开始续期：请说“安排续期”。`)
      : D ? B(`I can put ${D} renewal date${D === 1 ? "" : "s"} on your calendar: say "add the renewals".`, `我可以把 ${D} 个续期日期加入日程：请说“安排续期”。`) : null;
    return reply([S("searching", "Checking every store against what its city requires", "按各城市要求检查每家门店", "check_stores")], [...lines, ...(offer ? [offer] : [])]);
  }
  if (one("checks")) {
    const all = checksFor(w, today), n = tally(all), name = (id: string) => stores.find(st => st.id === id)?.name;
    const failing = all.filter(c => c.state === "fail").slice(0, 5);
    return reply([S("searching", "Running every check on the stores", "运行门店的全部检查", "store_checks")],
      [B(`${n.total} checks: ${n.pass} pass, ${n.warn} warn, ${n.fail} fail.`, `共 ${n.total} 项检查：${n.pass} 项通过，${n.warn} 项警告，${n.fail} 项未通过。`),
        ...failing.map(c => B(`${name(c.store)?.en ?? c.store}: ${c.title.en}. ${c.why.en}`, `${name(c.store)?.zh ?? c.store}：${c.title.zh}。${c.why.zh}`))]);
  }
  if (one("report")) {
    const r = valueReport(valueInputOf(w, null, []), today);
    if (r.empty) return reply([], [B("Nothing has been filed or approved yet, so there's nothing to report.", "还没有提交或获批的事项，暂无可汇报的内容。")]);
    return reply([S("searching", "Adding up what Placetta delivered", "汇总快哉完成的工作", "value_report")],
      [B(`In all: ${valueHeadline(r.brand).map(x => x.en).join(". ")}.`, `合计：${valueHeadline(r.brand).map(x => x.zh).join("。")}。`),
        ...r.stores.slice(0, 4).map(st => st.filings || st.renewalsDue || st.approvals.length ? B(`${st.name.en}: ${valueHeadline(st).map(x => x.en).join(". ")}.`, `${st.name.zh}：${valueHeadline(st).map(x => x.zh).join("。")}。`)
          : B(`${st.name.en}: nothing filed for it yet.`, `${st.name.zh}：尚未为其提交任何申报。`))]);
  }
  if (one("share") || one("shareFor")) {
    const m = STORE_ASK.shareFor.exec(t), want = (m?.[1] ?? m?.[2] ?? "").trim().toLowerCase();
    const st = want ? stores.find(x => x.name.en.toLowerCase().includes(want) || x.name.zh.includes(want)) : stores.length === 1 ? stores[0] : stores.find(x => t.includes(x.name.en) || t.includes(x.name.zh));
    const short = (x: { name: Bi }) => x.name.en.split(",")[0].trim();
    if (!st) return reply([], [B(`Which store: ${stores.slice(0, 4).map(short).join(" or ")}? Say it like "status link for ${short(stores[0])}".`, `哪家门店：${stores.slice(0, 4).map(x => x.name.zh.split(/[，,]/)[0]).join("还是")}？比如说“为${stores[0].name.zh.split(/[，,]/)[0]}准备状态链接”。`)]);
    const snap = trustSnapshot(w, st.id, today);
    if (!snap?.rows.length) return reply([], [B(`${st.name.en} has no licenses on record yet, so its page would be empty.`, `${st.name.zh}还没有执照记录，页面会是空的。`)]);
    const id = "ap-share-" + seq++, days = 90, label = "Landlord or insurer";
    const ap: Approval = { id, kind: "change", change: { op: "share_status", store: st.id, label, days, show: { ...SHOW_DEFAULT, numbers: false, docs: false } }, action: B("Make the link", "生成链接"),
      title: B(`Share ${st.name.en}'s license status`, `共享${st.name.zh}的执照状态`),
      does: [B(`Make a page with ${snap.rows.length} license${snap.rows.length === 1 ? "" : "s"}: each one's name, agency, expiry and how it was verified`, `生成包含 ${snap.rows.length} 项执照的页面：名称、签发机构、有效期和核实方式`), B(`Open for ${days} days, then it stops working`, `${days} 天内有效，之后失效`), B("Show you the link and its QR code to send; you can stop it any time in Store tools", "向您显示链接和二维码；可随时在门店工具中停用")] };
    return reply([S("composing", `Getting ${st.name.en}'s status link ready`, `准备${st.name.zh}的状态链接`, "share_status_link")],
      [B(`Ready: a page for ${st.name.en} with its ${nOf(snap.rows.length, "license")}, each one's agency, expiry and how it was verified, open for ${days} days. License numbers and documents stay off it. Approve it below and you'll get the link and QR code.`,
        `已准备好：${st.name.zh}的页面，含 ${snap.rows.length} 项执照及签发机构、有效期和核实方式，${days} 天内有效，不显示执照编号和文件。在下方批准后即可获得链接和二维码。`)], { approvals: [id] }, [addApproval(ap)]);
  }
  return null;
}

/** Promise requests, checked before the lookup of a requirement so "our permit was denied" isn't answered as a lookup. */
/** "Find it for me" (src/StillNeeded.tsx): she looks where it can be found and asks only when a person must give it. */
function findIt(_ctx: Context, text: string): Plan {
  const what = /: (.+?)\. Get /.exec(text)?.[1] ?? /：(.+?)。/.exec(text)?.[1] ?? "";
  const personal = /\b(ID|passport|signature|social security|SSN|driver)\b|证件|签名|护照/i.test(what);
  return {
    steps: [S("searching", "Looking in your documents and email", "查找您的文件和邮件"), S("connecting", "Checking connected apps and public records", "查看已连接的应用和公开记录"), S("shaping", "Filling in what I found", "填入找到的内容")],
    reply: { text: [personal
      ? B(`${what} has to come from you: it's yours to give, not on any record I can reach. A photo of it is enough.`, `${what}必须由您本人提供，我能查到的记录里没有。拍张照片就行。`)
      : B(`Looking for it in your documents, email, connected apps and public records${what ? `: ${what}` : ""}. I'll fill in what I find and come back only if it truly needs you.`, `正在您的文件、邮件、已连接的应用和公开记录中查找${what ? `：${what}` : ""}。找到就直接填好，只有确实需要您时才会再问。`)] },
  };
}

/** "Open 3 more like our San Jose store in Texas": the comparison, and the one card that opens them all (src/replicate.ts). */
function replicateIt(ctx: Context, text: string): Plan {
  const w = ctx.current, L = ctx.lang;
  const ask = readReplicateAsk(w, text);
  if (!ask.source) return { steps: [], reply: { text: [B("There's no store to copy yet. Add your first store and I'll copy it from there.", "还没有可复制的门店。先添加第一家门店，我再按它复制。")] } };
  if (!ask.places.length) return { steps: [], reply: { text: [ask.unknown.length
    ? B(`I couldn't tell where ${ask.unknown.join(", ")} ${ask.unknown.length === 1 ? "is" : "are"}. Give each place with its state or country, like "Fremont, CA" or "Toronto, Canada".`, `我无法确定${ask.unknown.join("、")}在哪里。请写上州或国家，例如“Fremont, CA”或“Toronto, Canada”。`)
    : B(`Which places should I copy ${ask.source.name.en} to? Name the cities, a state or a country.`, `要把${ask.source.name.zh}复制到哪些地方？请写出城市、州或国家。`)] } };
  const r = replicate(w, ask.source.id, ask.places, { today: daysFromNow(0) })!;
  const t = compareTable(r), n = r.targets.length, id = "ap-rep-" + seq++;
  const ap: Approval = {
    id, kind: "change", title: B(`Open all ${n} location${n === 1 ? "" : "s"} like ${r.source.store.name.en}`, `按${r.source.store.name.zh}开设全部 ${n} 家新门店`),
    action: B(`Open all ${n}`, `开设全部 ${n} 家`), does: openDoes(r),
    change: { op: "replicate", source: r.source.store.id, targets: r.targets.map(x => ({ place: x.place })) },
  };
  const each = r.targets.map(x => B(`${x.label.en}: ${x.counts.new} new filing${x.counts.new === 1 ? "" : "s"}, ${feesSay(x.fees).en} in agency fees, ${daysSay(x).en} to open${x.coverage === "none" ? " (not covered yet: each step names who to ask)" : ""}.`,
    `${x.label.zh}：新申请 ${x.counts.new} 项，机构规费 ${feesSay(x.fees).zh}，开业约需 ${daysSay(x).zh}${x.coverage === "none" ? "（尚未覆盖：每一步列出应咨询的机构）" : ""}。`));
  const carried = r.targets[0]?.rows.filter(x => x.kind === "same" || x.kind === "covered").map(x => x.name) ?? [];
  return {
    steps: [S("searching", `Reading ${r.source.store.name.en}'s approved facts`, `读取${r.source.store.name.zh}已确认的资料`), S("weaving", `Planning ${n} location${n === 1 ? "" : "s"} from Placetta's registry`, `按快哉登记库规划 ${n} 家新门店`)],
    updates: [addApproval(ap)],
    reply: {
      text: [
        ask.picked ? B(`No cities were named, so these are the ones Placetta's registry covers in full: ${r.targets.map(x => x.label.en).join(", ")}. Tell me any to swap.`, `您没有指定城市，所以选了快哉登记库完整覆盖的城市：${r.targets.map(x => x.label.zh).join("、")}。如需更换请告诉我。`) : B(`Here's ${r.source.store.name.en} copied to ${n} place${n === 1 ? "" : "s"}.`, `这是把${r.source.store.name.zh}复制到 ${n} 个地方的规划。`),
        ...each,
        ...(carried.length ? [B(`Carried over or already covered by the company: ${carried.map(x => x.en).join(", ")}.`, `沿用或公司已覆盖：${carried.map(x => x.zh).join("、")}。`)] : []),
        priceSay(r),
        B("One approval opens them all. Nothing is filed until each filing has its own approval.", "一次批准即可全部开设。每项申请经单独批准后才会提交。"),
      ],
      table: { title: t.title, columns: t.columns, rows: t.rows[L] },
      approvals: [id],
    },
  };
}

const PROMISES: { match: RegExp; plan: (ctx: Context, text: string) => Plan }[] = [
  // answers from the fields under an answer (src/AskFields.tsx), before anything their words could match
  { match: /^(my answers:|我的回答：)/i, plan: takeAnswers },
  { match: /^Find (this|these) for the |^为.+找到(这些|这一项)/, plan: findIt },
  { match: REPLICATE_ASK, plan: replicateIt },
  { match: /\bwhere (does|do|is|are)\b.*\bstand|\bstatus of\b|\bhow is\b.*\bgoing|进展|进度|怎么样了/i, plan: where },
  { match: /waiting (for|on) (my|me)\b|needs? (my )?approval|what (do|does) .*need from me|等我(批准|处理)|待(我)?批准|需要我(批准|做)/i, plan: (ctx) => waiting(ctx) },
  { match: /\bappeal|\bdenied\b|\breject(ed|ion)\b|申诉|驳回|被拒/i, plan: appeal },
  { match: /\bcorrections?\b|\bcomments? on\b|\bresubmit|\bdeficien|修改意见|补正|退回/i, plan: corrections },
  { match: /\bpay\b|\bpayment\b|付款|缴费|交费|支付/i, plan: payFee },
  { match: /\b(form|set up|register|start)\s+(an?\s+)?(llc|corporation|company|entity)\b|\bincorporat|articles of organization|成立公司|注册公司|成立.*有限/i, plan: (ctx) => formEntity(ctx) },
  { match: /\b(what|which|any|list|show|upcoming|coming up)\b.*\brenew|\brenewals?\b.*\b(coming|due|soon|next)\b|哪些.*(续期|到期)|(续期|到期).*(哪些|有什么)/i, plan: (ctx) => renewals(ctx) },
  { match: /\b(book|schedule)\b.*\binspection|预约.*(检查|验收)/i, plan: (ctx) => inspections(ctx) },
  { match: /^(fill|complete)\b|^填写|^填好/i, plan: fillForm },
  // a request to map them, not a question about one ("Do I need a seller's permit?" is the lookup's)
  { match: /^(?!.*[?？]\s*$)(?:.*\bmap\b.*\b(licen[cs]es?|permits?)\b|.*\b(every|all)\b.*\b(licen[cs]es?|permits?)\b.*\b(i|we)\s+need\b|.*梳理.*(执照|许可)|.*需要的(全部|所有)(执照|许可))/i, plan: mapLicenses },
];

const SCRIPTS: { match: { test(q: string): boolean }; plan: (ctx: Context, text: string) => Plan }[] = [
  // the app's own words from Teach Odelia (src/upload.ts learnAsk), before anything a tutorial's link could match
  { match: /^learn this job from |^从.{1,400}学会这项工作/i, plan: learnFrom },
  { match: /^prepare these applications|^准备这些申请/i, plan: preparePicked },
  { match: /asked you in a comment on|的评论中请你处理/i, plan: fromComment },
  { match: /^carry on with the job|^继续这项工作/i, plan: carryOn },
  { match: /^interview me|teach (odelia|you) a job|就一项我想交给你|教 ?odelia/i, plan: interview },
  { match: /^run the playbook|^按手册/i, plan: runPlaybook },
  // a visa question is answered from the visa library, never from a script about stores ("another country" used to match "another" shop)
  { match: { test: asksVisa }, plan: (_ctx, text) => visa(text) },
  // the sample has no web: it says so and asks what to look for, and never names a company
  { match: /\b(suppliers?|vendors?|wholesalers?|manufacturers?|distributors?|buyers?)\b|供应商|批发商|厂家|经销商|买家/i, plan: () => ({ steps: [S("composing", "Asking what to look for", "询问要找什么")], reply: { text: [
    B("What do you need, and in which country? For example: tapioca pearls in Taiwan, or paper cups in Vietnam.", "您需要什么？在哪个国家？例如：台湾的珍珠粉圆，或越南的纸杯。"),
    B("In your account I search the web and give you a short list, each with the company's own website and what I couldn't confirm. This sample workspace has no web search, so I won't name a company here.", "在您的账户中，我会联网搜索并给出一份短名单，每家附其官网，并说明我未能确认的内容。此示例空间不能联网，所以这里不会列出任何公司。"),
  ] } }) },
  { match: { test: (q: string) => !!majorAnswer(q) }, plan: (_ctx, text) => ({ steps: [S("searching", "Reading the regulation", "查阅法规原文")], reply: (() => { const m = majorAnswer(text)!; return { text: m.texts, sources: m.sources }; })() }) },
  { match: /\b(what'?s|what is|anything|what'?s coming) due\b|\bdue (this|next) (week|month)\b|\bupcoming deadlines?\b|(本周|这周|下周|最近)[^。？?]{0,6}到期|有什么到期/i, plan: due },
  { match: /statement|biennial|llc-12|信息声明|申报/i, plan: prepareSoi },
  { match: /changed|county plan check|rule|notice|变化|规定|通知/i, plan: ruleChange },
  { match: /staff|handler|remind|员工|提醒|从业/i, plan: staff },
  { match: /fremont|second|another|new (shop|store|location)|弗里蒙特|第二|新店|分店/i, plan: fremont },
  { match: /block|opening|critical|delay|阻|拖|开业|延误/i, plan: blocking },
  { match: /file|submit|ready|apply|提交|就绪/i, plan: fileReady },
];

/** A visa question in the sample: the library's own answer when the question names the country, and a question back
 *  when it doesn't. Nothing here is written by hand: a route, a fee or a rule comes only from src/visas. */
function visa(text: string): Plan {
  const named = !!countryOf(nationalityIn(text).rest);
  const v = named ? visaAnswer(text, { today: nowIso().slice(0, 10) }) : null;
  if (v) return {
    steps: [S("searching", "Reading the government's own page", "查阅政府官方页面"), S("composing", "Writing what it says", "写出其中的规定")],
    // the sentences it rests on travel with the answer (2026-12-03: the sample's answer stated them and dropped the sources)
    reply: { text: v.texts, sources: v.sources },
  };
  const visit = purposeOf(text) === "visit";
  return {
    steps: [S("searching", "Checking which countries I have verified", "查看已核实的国家")],
    reply: { text: [
      visit ? B("Which country is the trip to, and which passport does the traveler hold?", "这次出行去哪个国家？出行人持哪国护照？")
        : B("Which country will they work in, and which passport do they hold?", "对方将在哪个国家工作？持哪国护照？"),
      B(`I answer only from each government's own page: work routes are verified for ${VISA_COUNTRIES.length} countries and short visits for ${VISIT_COUNTRIES.length}. Where a country isn't verified yet, I say so and don't guess.`,
        `我只依据各国政府的官方页面作答：已核实 ${VISA_COUNTRIES.length} 个国家的工作签证途径和 ${VISIT_COUNTRIES.length} 个国家的短期访问途径。尚未核实的国家，我会直接说明，不会猜测。`),
    ] },
  };
}

const FALLBACK = (): Plan => ({
  steps: [S("searching", "Looking up the rules that apply", "查找适用的法规"), S("composing", "Writing a reply", "撰写回复")],
  reply: { text: [
    B("On it. Which city, and will it serve food, store goods or sell retail?", "交给我。在哪个城市？做餐饮、仓储还是零售？"),
    B("I'll list every license from city to federal, prepare each one and bring it to you before anything is filed.", "我会列出从市级到联邦的每张许可证，逐一准备，提交前交给您批准。"),
  ] },
});

/* --------------------------------- filing --------------------------------- */

type FileCfg = { app: string; portal: Bi; tool: string; fee: number; receipt: string; est: Bi; days: number; next: Bi; watch: Bi; reply: Bi[]; also?: P[] };
const FILE: Record<string, FileCfg> = {
  "a-sign": { app: "sign", portal: PORTAL.sj, tool: "sanjoseca.gov", fee: 445, receipt: "sign-permit-receipt.pdf", est: B("Sign permit decision expected", "招牌许可预计出结果"), days: 18,
    next: B("Filed just now. Decision in about 2 to 3 weeks", "刚刚提交，约 2 至 3 周出结果"), watch: B("Watching San Jose for the sign permit", "跟进圣何塞市招牌许可"),
    reply: [B("Filed the sign permit with the City of San Jose. The city's $445 fee is paid on its own page: the link is in Updates. The confirmation is in Documents, and I'll watch for the decision.", "已向圣何塞市提交招牌许可。市政府的 $445 费用在其官网支付，付款链接在更新中。回执在文件中，我会跟进审批结果。")] },
  "a-edd": { app: "edd", portal: PORTAL.edd, tool: "edd.ca.gov", fee: 0, receipt: "employer-registration-confirmation.pdf", est: B("Employer account number expected", "预计收到雇主账号"), days: 14,
    next: B("Filed just now. Account number in about 2 weeks", "刚刚提交，约 2 周内获得账号"), watch: B("Watching the EDD for your employer account number", "跟进加州就业发展局的雇主账号"),
    reply: [B("Filed your employer registration with the EDD. There was no fee. I'll watch for your employer account number, usually about two weeks.", "已向加州就业发展局提交雇主登记，无需费用。我会跟进您的雇主账号，通常约两周。")],
    also: [dropDeadline("dl-wages")] },
  "a-plan": { app: "plancheck", portal: PORTAL.scc, tool: "deh.santaclaracounty.gov", fee: 1385, receipt: "plan-check-receipt.pdf", est: B("Plan check comments or approval expected", "预计收到图纸审查意见或批准"), days: 26,
    next: B("Filed just now. The county usually replies in 15 to 20 business days", "刚刚提交，县政府通常 15 至 20 个工作日内回复"), watch: B("Watching the county for plan check comments", "跟进县政府的图纸审查意见"),
    reply: [B("Filed the plan check with Santa Clara County. The county invoices its review fee, and the payment link is in Updates. If the county sends comments, I'll draft the changes and bring them to you.", "已向圣克拉拉县提交图纸审查。县政府会开具审查费账单，付款链接在更新中。如果县政府提出意见，我会起草修改并交给您确认。")],
    also: [dropDeadline("dl-plan"), setApp("building", { next: B("Starts when the county approves the plans", "县政府批准图纸后开始") })] },
  "a-soi": { app: "soi", portal: PORTAL.sos, tool: "sos.ca.gov", fee: 20, receipt: "statement-of-information-receipt.pdf", est: B("Next Statement of Information due", "下次信息声明到期"), days: 730,
    next: B("Filed just now. Next one due in 2 years", "刚刚提交，下次在 2 年后"), watch: B("Confirming the Statement of Information was accepted", "确认信息声明已被受理"),
    reply: [B("Filed your Statement of Information with the Secretary of State. Its $20 fee is paid on the state's own page: the link is in Updates. The next one is due in two years, and it's on your Deadlines.", "已向州务卿提交信息声明。$20 费用在州政府官网支付，付款链接在更新中。下一次在两年后到期，已列入您的截止日期。")],
    also: [dropDeadline("dl-soi")] },
};

function file(id: string, ctx: Context): Plan {
  const c = FILE[id];
  const a = ctx.current.apps.find(x => x.id === c.app)!;
  const rid = "d-r-" + c.app;
  // the filing itself shows step by step on its own card (FilingLive); the run just starts it
  return {
    steps: [S("connecting", `Starting on ${c.tool}`, `在 ${c.tool} 上开始`, c.tool)],
    updates: [all(
      dropApproval(id),
      audit("you", B("Approved filing", "批准提交"), a.name, c.fee ? B(`Fee $${c.fee.toLocaleString("en-US")}`, `费用 $${c.fee.toLocaleString("en-US")}`) : B("No fee", "无需费用")),
      audit("agent", B("Submitted application", "提交申请"), a.name, same(c.tool)),
      ...(c.fee ? [audit("agent", B("Sent the payment link", "发送付款链接"), a.name, B(`$${c.fee.toLocaleString("en-US")}, paid by you to the agency`, `$${c.fee.toLocaleString("en-US")}，由您直接支付给机构`))] : []),
      addDoc(doc(rid, c.receipt, 86_000 + c.receipt.length * 977, "agent", c.app, B("Receipt", "收据"))),
      audit("agent", B("Saved receipt", "保存收据"), same(c.receipt)),
      setApp(c.app, { status: id === "a-soi" ? "approved" : "review", receipt: rid, next: c.next }),
      addTask({ id: "r-" + c.app, state: "searching", label: c.watch, detail: B("Started just now", "刚刚开始") }),
      addDeadline({ id: "dl-r-" + c.app, date: daysFromNow(c.days), kind: id === "a-soi" ? "renewal" : "estimate", app: c.app, title: c.est, agency: a.agency }),
      ...(c.also ?? []),
    )],
    reply: { text: [B(`Filing the ${midName(a.name.en)} on ${c.tool} now. Each step shows below, and I'll watch for the decision.`,
      `正在 ${c.tool} 上提交${a.name.zh}。每一步都显示在下方，我会跟进审批结果。`)], files: [rid], filed: [c.app] },
  };
}

/** Several approvals at once, from one tap: one run that files each in turn, and one answer. */
function fileAll(ids: string[], ctx: Context): Plan {
  const plans = ids.map(id => {
    const ap = ctx.current.approvals.find(a => a.id === id), app = ap?.kind === "file" ? ctx.current.apps.find(x => x.id === ap.app) : undefined;
    if (app && !readyToFile(app)) return null;
    return id === "a-staff" ? send() : FILE[id] ? file(id, ctx) : generic(id, ctx);
  }).filter((p): p is Plan => !!p);
  if (!plans.length) return { steps: [S("searching", "Checking what's ready", "查看哪些已就绪")], reply: { text: [B("Nothing here is ready to file yet.", "目前没有可以提交的申请。")] } };
  const fees = ids.reduce((n, id) => n + (FILE[id]?.fee ?? 0), 0);
  const n = plans.length;
  return {
    steps: plans.flatMap(p => p.steps),
    updates: plans.flatMap(p => p.updates ?? []),
    reply: {
      text: [n === 1 ? plans[0].reply.text[0] : B(`Filing ${n === 2 ? "both" : `all ${n}`} now${fees ? `, with $${fees.toLocaleString("en-US")} in agency fees` : ""}. Each step shows below as it happens, and I'll watch for the decisions.`,
        `正在提交这 ${n} 项${fees ? `，机构费用共 $${fees.toLocaleString("en-US")}` : ""}。每一步都会实时显示在下方，提交后我会跟进审批结果。`)],
      files: plans.flatMap(p => p.reply.files ?? []),
      filed: plans.flatMap(p => p.reply.filed ?? []),
    },
  };
}

function send(): Plan {
  return {
    steps: [S("composing", "Writing 4 texts", "撰写 4 条短信"), S("working", "Sending from your shop's number", "以门店号码发送")],
    updates: [all(
      dropApproval("a-staff"),
      audit("you", B("Approved message", "批准消息"), B("Text to 4 staff", "发给 4 名员工的短信")),
      audit("agent", B("Sent 4 texts", "发送 4 条短信"), B("Food handler cards", "食品从业人员卡"), B("C. Ortiz, D. Nguyen, E. Chen, F. Patel", "C. Ortiz、D. Nguyen、E. Chen、F. Patel")),
      setApp("handler", { next: B("2 of 6 in. Reminded the rest just now", "已收到 2/6，刚刚提醒了其余员工") }),
      addTask({ id: "r-staff", state: "connecting", label: B("Collecting food handler cards", "收集食品从业人员卡"), detail: B("2 of 6 in", "已收到 2/6") }),
      w => ({ ...w, deadlines: w.deadlines.map(d => (d.id === "dl-fh" ? { ...d, ask: undefined, prompt: undefined } : d)) }),
    )],
    reply: { text: [B("Sent. I'll collect the cards as they come in and add them to the checklist.", "已发送。证书交回后，我会收集并加入清单。")], apps: ["handler"] },
  };
}

/** Approvals the live agent created: file any application, or send any drafted message, once the person approves. */
function generic(id: string, ctx: Context): Plan {
  const ap = ctx.current.approvals.find(a => a.id === id);
  if (!ap) return FALLBACK();
  if (ap.kind === "send") {
    const to = ap.data?.find(f => f.id === "to")?.value ?? "";
    return {
      steps: [S("working", `Sending the message to ${to}`, `向 ${to} 发送消息`)],
      updates: [all(dropApproval(id), audit("you", B("Approved message", "批准消息"), ap.title), audit("agent", B("Sent message", "发送消息"), same(to)))],
      reply: { text: [B(`Sent to ${to}.`, `已发送给 ${to}。`)] },
    };
  }
  const a = ctx.current.apps.find(x => x.id === ap.app);
  if (!a) return FALLBACK();
  const fee = a.fees.reduce((s, f) => s + f.amount, 0), m = money(fee, a.currency);
  const site = a.source.label || "";
  const portal = site ? B(`${site}`, `${site}`) : B("the agency's portal", "机构门户");
  const titled = a.name.en.split(/\s+/).filter(w => /^[A-Z]/.test(w)).length > 1;   // "Texas Sales and Use Tax Permit" keeps its capitals
  const rid = "d-r-" + a.id, name = titled ? a.name.en : midName(a.name.en);
  const receipt = a.name.en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) + "-receipt.pdf";
  return {
    steps: [
      S("connecting", `Signing in to ${portal.en} with your saved account`, `使用您保存的账户登录 ${portal.zh}`, site || undefined),
      S("working", `Submitting the ${name}`, `提交${a.name.zh}`, site || undefined),
      ...(fee ? [S("working", `Sending you the agency's payment link for ${m}`, `向您发送机构的 ${m} 付款链接`)] : []),
      S("weaving", "Saving the receipt to Documents", "将收据保存到文件"),
    ],
    updates: [all(
      dropApproval(id),
      audit("you", B("Approved filing", "批准提交"), a.name, fee ? same(m) : B("No fee", "无需费用")),
      audit("agent", B("Submitted application", "提交申请"), a.name, site ? same(site) : undefined),
      ...(fee ? [audit("agent", B("Sent the payment link", "发送付款链接"), a.name, B(`${m}, paid by you to the agency`, `${m}，由您直接支付给机构`))] : []),
      addDoc(doc(rid, receipt, 90_000, "agent", a.id, B("Receipt", "收据"))),
      setApp(a.id, { status: "review", receipt: rid, next: B("Filed just now. Placetta is watching for a decision", "刚刚提交，快哉正在跟进审批") }),
      addTask({ id: "r-" + a.id, state: "searching", label: B(`Watching for a decision on the ${name}`, `跟进${a.name.zh}的审批`), detail: B("Started just now", "刚刚开始") }),
    )],
    reply: { text: [B(`Filed the ${name} with ${a.agency.en}.${fee ? ` Its ${m} fee is paid on the agency's own page: the link is in Updates.` : ""} The confirmation is in Documents.`, `已向${a.agency.zh}提交${a.name.zh}。${fee ? `${m} 费用在机构官网支付，付款链接在更新中。` : ""}回执在文件中。`)], files: [rid] },
  };
}

/* --------------------------------- uploads -------------------------------- */

const SAMPLE_FILES: Record<string, { name: string; size: number }> = {
  fp: { name: "floor-plan.pdf", size: 1_240_000 },
  eq: { name: "equipment-list.xlsx", size: 58_000 },
  coi: { name: "contractor-insurance-certificate.pdf", size: 204_000 },
};
export const sampleFileFor = (item: string) => SAMPLE_FILES[item] ?? { name: "document.pdf", size: 120_000 };

type Mem = { id: string; group: Fact["group"]; label: Bi; value: Bi; source: Bi };
const EXTRACT: Record<string, { reading: Bi; pulling: Bi; out: [Bi, string][]; fields?: [string, string][]; memory?: Mem[] }> = {
  fp: { reading: B("floor plan", "平面图"), pulling: B("Pulling out the seats, sinks and floor area", "提取座位、水池和面积"),
    out: [[B("Seats", "座位"), "18"], [B("Hand sinks", "洗手池"), "2"], [B("Floor area", "面积"), "1,150 sq ft"], [B("Restroom", "卫生间"), "1, accessible"]],
    fields: [["seats", "18"], ["sinks", "2"]], memory: [{ id: "f-seats", group: "operations", label: B("Seats", "座位"), value: same("18"), source: B("From floor-plan.pdf", "来自 floor-plan.pdf") }] },
  eq: { reading: B("equipment list", "设备清单"), pulling: B("Pulling out sinks, refrigeration and the water heater", "提取水池、冷藏设备和热水器"),
    out: [[B("Water heater", "热水器"), "50 gal, gas"], [B("Sinks", "水池"), "3-compartment, mop sink"], [B("Refrigeration", "冷藏"), "2 reach-in, 1 under-counter"], [B("Items", "设备数量"), "14"]],
    fields: [["heater", "50 gal, gas"]], memory: [{ id: "f-heater", group: "operations", label: B("Water heater", "热水器"), value: B("50 gal, gas", "50 加仑，燃气"), source: B("From equipment-list.xlsx", "来自 equipment-list.xlsx") }] },
  coi: { reading: B("insurance certificate", "保险证明"), pulling: B("Pulling out the contractor, coverage and expiry", "提取承包商、保额和到期日"),
    out: [[B("Contractor", "承包商"), "Brightline Builders (sample)"], [B("License", "执照"), "CSLB ••••812"], [B("General liability", "一般责任险"), "$1,000,000"], [B("Expires", "到期"), daysFromNow(300)]],
    memory: [{ id: "f-contractor", group: "location", label: B("Contractor", "承包商"), value: B("Brightline Builders (sample), insured to $1,000,000", "Brightline Builders（示例），保额 $1,000,000"), source: B("From the insurance certificate", "来自保险证明") }] },
  card: { reading: B("food handler card", "食品从业人员卡"), pulling: B("Reading the name and expiry", "读取姓名和到期日"),
    out: [[B("Valid for", "有效期"), "3 years"], [B("Expires", "到期"), daysFromNow(3 * 365)]] },
};

function upload(u: { app: string; item: string; files: { name: string; size: number }[] }, ctx: Context): Plan {
  const app = ctx.current.apps.find(a => a.id === u.app)!;
  const items = u.item === "*" ? app.checklist.filter(c => c.state === "missing" && !c.dep).map(c => c.id) : [u.item];
  const files = items.map((id, i) => u.files[i] ?? u.files[0] ?? sampleFileFor(id));
  const kinds = items.map(id => (EXTRACT[id] ? id : u.app === "handler" ? "card" : ""));
  const steps: Step[] = [];
  const updates: P[] = [];
  const memory: Bi[] = [];
  items.forEach((id, i) => {
    const f = files[i], k = EXTRACT[kinds[i]], did = `d-up-${u.app}-${id}-${seq++}`;
    steps.push(S("shaping", `Reading ${f.name}`, `读取 ${f.name}`));
    if (k) steps.push({ state: "weaving", label: k.pulling });
    updates.push(
      addDoc({ id: did, name: f.name, kind: (f.name.split(".").pop()?.toLowerCase() ?? "pdf") as Doc["kind"], size: f.size, by: "you", at: nowIso(), app: u.app, tag: B("Uploaded", "已上传") }),
      audit("you", B("Uploaded", "上传"), same(f.name), app.name),
      setCheck(u.app, id, { state: "done", doc: did, extracted: k?.out }),
      ...(k ? [audit("agent", B("Extracted data", "提取信息"), same(f.name), B(k.out.map(o => o[0].en).join(", "), k.out.map(o => o[0].zh).join("、")))] : []),
      ...(k?.fields ?? []).map(([fid, v]) => setField(u.app, fid, v, B(`From ${f.name}`, `来自 ${f.name}`))),
    );
    for (const m of k?.memory ?? []) {
      const text = B(`${m.label.en}: ${m.value.en}`, `${m.label.zh}：${m.value.zh}`);
      memory.push(text); updates.push(setFact({ id: m.id, group: m.group, label: m.label, value: m.value, source: m.source }), remember(text));
    }
  });

  // What this upload completes.
  const stillMissing = app.checklist.filter(c => c.state === "missing" && !c.dep && !items.includes(c.id));
  let reply: Reply = { text: [B("Added it to the checklist.", "已加入清单。")], apps: [u.app], memory };
  if (u.app === "plancheck") {
    if (!stillMissing.length) {
      steps.push(S("solving", "Checking the plan check against the county's list", "对照县政府清单核对图纸审查", "deh.santaclaracounty.gov"));
      updates.push(
        setCheck("plancheck", "grease", { state: "done", note: B("Finished by Placetta from the equipment list", "快哉根据设备清单完成") }),
        setApp("plancheck", { status: "ready", next: B("Ready to file. Waiting for your approval", "可以提交，等待您批准") }),
        dropApproval("a-docs"), addApproval(A_PLAN),
        audit("agent", B("Asked for approval", "请求批准"), B("Food facility plan check", "食品设施图纸审查"), B("Fee $1,385", "费用 $1,385")),
      );
      reply = { text: [B("I read your floor plan and equipment list and filled in the rest of the plan check. It's ready to file with the $1,385 fee once you approve.", "我已读取平面图和设备清单，并补全了图纸审查的其余内容。您批准后即可提交，费用 $1,385。")], apps: ["plancheck"], approvals: ["a-plan"], memory };
    } else {
      reply = { text: [B("Got it, and I filled in what it covers. One more document and the plan check is ready to file.", "收到，我已填入其中的信息。再补一份文件，图纸审查就可以提交了。")], apps: ["plancheck"], memory };
    }
  } else if (u.app === "building" && items.includes("coi")) {
    updates.push(addDeadline({ id: "dl-coi", date: daysFromNow(270), kind: "renewal", app: "building", title: B("Contractor's insurance expires in 30 days: ask for a new certificate", "承包商保险 30 天后到期：索取新证明"), agency: B("Brightline Builders (sample)", "Brightline Builders（示例）") }));
    reply = { text: [B("I read the insurance certificate and added it to the building permit. I'll remind you a month before it expires.", "我已读取保险证明并加入建筑许可。到期前一个月我会提醒您。")], apps: ["building"], memory };
  } else if (u.app === "handler") {
    const left = stillMissing.length;
    updates.push(setApp("handler", left ? { next: B(`${6 - left} of 6 cards in`, `6 张中已收到 ${6 - left} 张`) } : { status: "approved", next: B("All 6 cards in", "6 张全部收到") }));
    if (!left) updates.push(dropTask("r-staff"), dropDeadline("dl-fh"));
    reply = { text: [left ? B("Added the card to the checklist.", "已把证书加入清单。") : B("That's all six food handler cards. This one is done.", "6 张食品从业人员卡已全部收齐，这一项完成了。")], apps: ["handler"], memory };
  }
  return { steps, updates: [all(...updates)], reply };
}

/* --------------------------------- matcher -------------------------------- */

/** Find licenses in the sample: the forms library's answer for the place (src/plan/find.ts), the same one the signed-in
 *  search and Odelia give. Until Dec 5 this returned a scripted list for San José and Fremont and a US template for
 *  everywhere else, with steps saying it had checked county and city rules it never read; the steps now name only
 *  what ran (reading the library, matching its forms, comparing with the workspace), and every number in the reply
 *  is counted from the rows shown. */
function match(ctx: Context, what: string, where: string, whereZh?: string): Plan {
  const f = licensesFor(what, where, ctx.current);
  const w = where.trim() || "your city", wz = whereZh || w, n = f.fromRegistry;
  const steps: Step[] = [
    S("searching", `Reading Placetta's forms library for ${w}`, `查阅快哉表格库中${wz}的资料`),
    n ? S("weaving", `Matching ${n} ${n === 1 ? "form" : "forms"} to a ${what.trim().toLowerCase() || "business"}`, `为“${what.trim() || "企业"}”匹配 ${n} 份表格`, f.hosts[0])
      : S("weaving", `No forms for ${w} in the library yet`, `表格库中还没有${wz}的表格`),
    S("connecting", "Comparing with your workspace", "与您的工作区比对"),
  ];
  return { steps, reply: { text: [foundSay(f, what, where, { sample: true, whereZh })], matches: { what, where, hits: f.hits, country: f.country, local: f.local } } };
}

/* ---------------------------------- run ---------------------------------- */

function plan(req: Request, ctx: Context): Plan {
  if ("approve" in req) {
    // nothing is filed with an empty field or a missing document, whatever the business or the form
    const ap = ctx.current.approvals.find(a => a.id === req.approve), app = ap?.kind === "file" ? ctx.current.apps.find(x => x.id === ap.app) : undefined;
    if (app && !readyToFile(app)) return { steps: [S("searching", "Checking the application is complete", "检查申请是否完整")], reply: { text: [blockersSay(app)], apps: [app.id] } };
  }
  if ("approve" in req) return req.approve === "a-staff" ? send() : FILE[req.approve] ? file(req.approve, ctx) : generic(req.approve, ctx);
  if ("approveAll" in req) return fileAll(req.approveAll, ctx);
  if ("upload" in req) return upload(req.upload, ctx);
  if ("match" in req) return match(ctx, req.match.what, req.match.where);
  // rooms and flights for a store: the same answer a live account gets with no model call (src/instantLane.ts)
  const way = travelLane(req.text, ctx.current, daysFromNow(0), s => openingPath(s, ctx.current, daysFromNow(0)).landing ?? s.plannedOpen);
  if (way) return { steps: [S("searching", "Checking the store's dates", "查看门店的日期")], reply: { text: [way.text], go: way.go } };
  // one of their own permits by name: its record, as a live account's lane answers (src/ownPermit.ts)
  const mine = ownPermit(ctx.current, req.text, daysFromNow(0));
  if (mine) return { steps: [S("searching", "Read from your permits", "读取自您的许可")], reply: { text: mine.text, apps: [mine.app], approvals: mine.approvals, ...(mine.sources.length ? { sources: mine.sources } : {}) } };
  // the scripted jobs that start with their own words first, then a question about a requirement, then the rest
  const own = SCRIPTS.slice(0, 10).find(s => s.match.test(req.text)) ?? PROMISES.find(s => s.match.test(req.text));
  // what a tap in Store tools or Where you stand hands her (and the addresses, questions or email it asks for)
  const tool = (!own || Object.values(STORE_ASK).some(r => r.test(req.text.trim()))) ? storeTool(ctx, req.text) : null;
  if (tool) return tool;
  if (own) return own.plan(ctx, req.text);
  // a question about this business's own permits, stores and dates: the workspace answers it before the forms library
  return fromWorkspace(ctx, req.text) ?? question(ctx, req.text) ?? SCRIPTS.find(s => s.match.test(req.text))?.plan(ctx, req.text) ?? named(ctx, req.text) ?? FALLBACK();
}

/** A message that already says what and where ("What do I need to open a bubble tea shop in San Jose?") gets the list,
 *  and one that says only one of them is asked only for the other: never ask again for what the person just said. */
function named(ctx: Context, text: string): Plan | null {
  const r = readLine(text);
  if (r.place && r.sell) return match(ctx, r.sell, r.place);
  if (r.place) return { steps: [S("composing", "Writing a reply", "撰写回复")], reply: { text: [B(`Got it, ${r.place}. What will you open there: food, a store, a warehouse or something else?`, `好的，${r.place}。您要开什么：餐饮、门店、仓库还是其他？`)] } };
  // the place isn't known yet, so no "state": a café in Hong Kong or Paris has none (Dec 5, the QA report)
  if (r.sell) return { steps: [S("composing", "Writing a reply", "撰写回复")], reply: { text: [B(`Got it, ${r.sell.toLowerCase()}. Where will it open? The city, and its state or country.`, `好的，${r.sell}。开在哪里？请告诉我城市，以及所在的州或国家。`)] } };
  return null;
}

/** Scripted stand-in for the real agent, so the product can be designed and tested end to end. */
export const demoAgent: AgentBackend = {
  async run(req, ctx, onEvent, signal) {
    const p = plan(req, ctx);
    for (let i = 0; i < p.steps.length; i++) {
      onEvent({ type: "step", index: i, step: p.steps[i] });
      await wait(950 + Math.random() * 550, signal);
    }
    p.updates?.forEach(patch => onEvent({ type: "update", patch }));
    onEvent({ type: "reply", reply: p.reply });
  },
};

/** Every reply text the demo can say, for recording the voice clips (scripts/dump-replies.ts). */
export const __plansForRecording = { plan, SAMPLE_FILES };
