import { HomeSnow } from "./Snow";
import { Guard } from "./SafeBoundary";
import { nOf } from "./count.ts";
import { ApprovedLine, ApprovedMoment } from "./Approved";
import { sampleScope } from "./sampleScope";
import { FILLABLE } from "./docFill";
import { HomeNow } from "./HomeNow";
import { odeliaNow, type Now } from "./now";
import { lazy, Suspense, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ThinkingOrb } from "thinking-orbs";
import { useApp, type PermitsTab, type Sending, type View } from "./ctx";
import { baseName, extOf } from "./upload";
import type { Approval, Application, Deadline, Doc, Fact, FactGroup, Level, LicenseHit, Status } from "./model";
import { bytes, dayGroup, daysFromNow, daysUntil, fmtAgo, fmtClock, fmtDay, fmtIn, fmtMonth, fmtStamp, money, nowIso, sevOf } from "./time";
import { ideas as ideasOf } from "./ideas.ts";
import { IdeasList } from "./Ideas";
import { catalog, catalogChoices, groupDocs, type CatalogBy } from "./docGroups";
import { FileCard, Footer, I, Menu, Modal, Pill, StatusChip, feeText, feeTotal } from "./ui";
import { isOpeningMilestone, withOpenings, workspaceEstimate, type Evidence } from "./smart";
import { EstimateDate, HingeLine } from "./OpeningEstimate";
import { choices } from "./expedite";
import { scheduleAppeals } from "./finish";
import type { Workspace } from "./model";
import { useEvidence } from "./evidence";
import { approvalRoute, planSplit, planSplitLine } from "./approvalRoute";
import { oneTap } from "./today";
import { addRule, allowOptions, handsOff } from "./autonomy";
import { audit, restoreAside, setAside } from "./core";
import { Swipe } from "./Swipe";
import { useHolds } from "./hold";
import { firstPlanClock, secondsSay } from "./plan/prefill";
import type { Key } from "./i18n";
import { AgentBot, TaskBot, Working } from "./Bot";
import { taskVerb } from "./tasks";
import { StoresStrip } from "./Stores";
import { B, same, type Bi } from "./model";
import { takeAutostart, takeWant } from "./cloud/handoff";
import { awayWait, nextRun } from "./jobs";
import { ChiefRow, PlanCard } from "./Work";
import { hrefOf, plainClick } from "./route";
import { HomeMetrics } from "./Metrics";
import { HeldSends, LocalHold, useApprovalHold } from "./SendHold";
import { CostLine } from "./CostToOpen";
import { firstActionOf, FirstRunHead, FirstRunMore, untilSay, useFirstRun } from "./FirstRun";
import { headLine, isFirstRun, splitLine } from "./firstRun.ts";
import { firstSentence } from "./phrase";
/* Team review: the review table, comments on documents, and the Mine filter (src/ReviewTable.tsx, src/Comments.tsx) */
import { hasReview, PermitsReview } from "./ReviewTable";
import { CollabCtx, CommentsButton, MineToggle, useTeam, type Collab } from "./Comments";
import { SignButton } from "./SignDoc";
import { AlsoNeed } from "./AlsoNeed";
import { findItAsk } from "./StillNeeded";
import { headline, nextRenewal, todos, type Todo } from "./doNext";
import { blanksOf } from "./letters";
import { readPasted, type Read } from "./intakeParse";
import { SuggestInput } from "./Suggest";
import { factSource, kindSource, placeSource, remember } from "./suggestions";
/* The incumbents' deliverables, filled (docs/COMPETITIVE.md, "The incumbents"): the license report and the renewal runway */
import { ReportButton } from "./LicenseReport";
import { RenewalRunway } from "./RenewalRunway";
import { runway } from "./runway";
import { renewable, startEin, usBusiness } from "./start";
import { StartSheet, type StartKind } from "./StartSheet";
import { askable, HomeDesk, onDesk, readyLine, ThingDesk } from "./Desk";
import { signDue } from "./door/where";
import { ownersLines } from "./plain";
import { Steps, thingOfApp, thingOfApproval, type Thing } from "./DeskThing";
import { cardFiles } from "./sendFiles";
import { openQuestions, paperApp } from "./firstAnswers";
import { DoneScreen } from "./DoneScreen";
import { LicenseLedger } from "./LicenseLedger";

const SignThing = lazy(() => import("./Door").then(m => ({ default: m.SignThing })));

/** What the Mine filter keeps: an application or job assigned to this person, or a job about one that is. */
const mineApp = (team: Collab, id?: string) => !!id && team.isMine({ kind: "app", id });
const mineJob = (team: Collab, j: { id: string; apps?: string[] }) => team.isMine({ kind: "job", id: j.id }) || (j.apps ?? []).some(a => mineApp(team, a));
/** The Mine filter shows where there's a team to share the work with. */
const teamOf = (team: Collab) => team.people.filter(p => p.role !== "hq").length > 1 || team.assignments.length > 0;
export const INK = "#4D73A3";
const LEVELS: Level[] = ["federal", "state", "county", "city"];
/** A level's name in the place's own terms: federal, state, county and city in the US; national (territory-wide in
 *  Hong Kong and Macau), regional, district and local elsewhere. */
const levelKey = (l: Level, country?: string): Key => (!country || country === "US" ? `lv_${l}` : l === "federal" && /^(HK|MO|MAC)$/.test(country) ? "lva_sar" : `lva_${l}`) as Key;
const ORDER: Status[] = ["ready", "needs", "draft", "review", "filing", "waiting", "todo", "approved"];
const byPriority = (a: Application, b: Application) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || Number(!!b.critical) - Number(!!a.critical);
/** Permits that are done with you for now: with the agency, with the team, or issued. */
const FILED: Status[] = ["review", "filing", "approved"];

/* A permit the instant plan listed from Placetta's registry at sign-up (src/plan/preview.ts): shown with a note until
   Odelia verifies it with the agency. */
const isPreview = (a: Application) => a.preview === true;

/* ------------------------------ shared bits ------------------------------ */

/** A page's title and what it's for. short: the same in one short sentence for a phone, where the long one would push
 *  the work below the first screen (never a long sentence cut off with "…"). */
export function PageHead({ title, sub, short, children }: { title: string; sub?: string; short?: string; children?: ReactNode }) {
  return (
    <header className="ph">
      <div className="ph-tx"><h1>{title}</h1>{sub && <p className={short ? "ph-long" : undefined}>{sub}</p>}{sub && short && <p className="ph-short">{short}</p>}</div>
      {children && <div className="ph-act">{children}</div>}
    </header>
  );
}

function SecHead({ title, count, more, onMore }: { title: string; count?: number; more?: string; onMore?: () => void }) {
  return (
    <div className="sec-h">
      <h2>{title}{count ? <em>{count}</em> : null}</h2>
      {more && onMore && <button type="button" className="more" onClick={onMore}>{more}<I.chevR /></button>}
    </div>
  );
}

/** A page's tabs: real links (bookmark, open in a new tab), handled in place on a plain click. */
export function Tabs({ view, tabs, current }: { view: View; tabs: { id: string; label: string; count?: number }[]; current: string }) {
  const { go } = useApp();
  return (
    <nav className="ptabs" role="tablist">
      {tabs.map(x => (
        <a key={x.id} role="tab" href={hrefOf(view, x.id)} aria-selected={x.id === current} aria-current={x.id === current ? "page" : undefined}
          onClick={e => { if (!plainClick(e)) return; e.preventDefault(); go(view, x.id); }}>
          {x.label}{x.count ? <span>{x.count}</span> : null}
        </a>
      ))}
    </nav>
  );
}

const KIND_ICON = { file: I.form, send: I.message, upload: I.clip, pay: I.card, change: I.pencil };

/** Something only you can do: frosted, with the one action it needs. */
/**
 * Approval fatigue is how a rubber stamp starts. Today's approvals that passed every check (src/today.ts: filings
 * complete with no line flagged and no signature to draw, and messages with nothing flagged and no fee) can be approved
 * together, from one list that still names each one, its agency or recipient, and its fee. Anything with a flag, a
 * signature, a payment, a change to the business or a second owner stays one at a time.
 */
function BatchApprove() {
  const { b, lang, ws, busy, approve, cloud } = useApp();
  const [open, setOpen] = useState(false);
  const [going, setGoing] = useState(false);
  const zh = lang === "zh";
  const today = new Date().toISOString().slice(0, 10);
  const clean = oneTap(ws, today, { account: !!cloud, filings: !cloud || cloud.plan === "monthly" }).ids.map(id => ws.approvals.find(a => a.id === id)!).filter(Boolean);
  if (clean.length < 2) return null;
  const files = clean.filter(a => a.kind === "file").length, msgs = clean.length - files;
  const what = (en: boolean) => en
    ? [files && `${files} filing${files === 1 ? "" : "s"}`, msgs && `${msgs} message${msgs === 1 ? "" : "s"}`].filter(Boolean).join(" and ")
    : [files && `${files} 份申请`, msgs && `${msgs} 条消息`].filter(Boolean).join("和");
  const go = async () => { setGoing(true); try { for (const a of clean) await approve(a.id); } finally { setGoing(false); setOpen(false); } };
  return (
    <>
      <div className="batch-row">
        <span>{zh ? `${what(false)}已通过全部核对，没有需要留意的地方。` : `${what(true).replace(/^./, c => c.toUpperCase())} passed every check with nothing flagged.`}</span>
        <Pill disabled={busy} sm onClick={() => setOpen(true)}>{zh ? `一起批准 ${clean.length} 项` : `Approve ${clean.length} together`}</Pill>
      </div>
      {open && (
        <Modal label={zh ? "一起批准" : "Approve together"} onClose={() => setOpen(false)}>
          <header className="m-h"><h2>{zh ? `批准 ${clean.length} 项` : `Approve ${clean.length} together`}</h2><p>{zh ? "每项都已逐项核对。批准后，申请交由快哉提交，消息在撤销时限过后发出；机构费用由您直接支付。" : "Each was checked line by line. Once approved, Placetta files the filings and the messages go out after the undo window; agency fees are paid by you directly."}</p></header>
          <div className="m-body">
            <ol className="batch-list">{clean.map(a => {
              if (a.kind === "send") { const to = a.data?.find(f => f.id === "to")?.value; return <li key={a.id}><b>{b(a.title)}</b>{to ? `, ${zh ? "发给" : "to"} ${to}` : ""}. {zh ? "无费用" : "No fee"}</li>; }
              const app = ws.apps.find(x => x.id === a.app)!;
              return <li key={a.id}><b>{b(a.title)}</b>{a.agency ? `, ${b(a.agency)}` : ""}. {feeTotal(app) ? money(feeTotal(app), app.currency) : zh ? "无费用" : "No fee"}</li>;
            })}</ol>
          </div>
          <footer className="m-f"><div className="m-btns">
            <button type="button" className="pill quiet" onClick={() => setOpen(false)}>{zh ? "逐份查看" : "Review one by one"}</button>
            <Pill kind="ink" disabled={busy || going} onClick={() => void go()}>{zh ? "全部批准" : "Approve all"}</Pill>
          </div></footer>
        </Modal>
      )}
    </>
  );
}

/** Who files it and how long the agency takes (src/approvalRoute.ts): a line on every approval card. The time shows only
 *  when the registry or the application states one. */
/** noFaster: the card shows the expedite choice itself (src/ExpeditePick.tsx), so its tiers aren't said twice. */
export function RouteLine({ a, app, noFaster }: { a: Approval; app?: Application; noFaster?: boolean }) {
  const { b } = useApp();
  const r = approvalRoute(a, app);
  if (!r) return null;
  return <span className="appr-route"><em>{b(r.who)}</em>{r.steps?.map((s, i) => <span key={i} className="appr-time">{b(s)}</span>)}{r.time && <span className="appr-time"><I.clock />{b(r.time)}</span>}{r.faster && !noFaster && <span className="appr-time">{b(r.faster)}</span>}</span>;
}

/** One thing only you can do, with its one tap: Approve opens the approval (you confirm there), Upload opens the file
 *  picker on the first missing document, Pay opens the agency's page. */
export function NeedRow({ a, compact }: { a: Approval; compact?: boolean }) {
  const { b, t, lang, ws, busy, openApproval, openApp, approve, upload, cloud } = useApp();
  const pick = useRef<HTMLInputElement>(null);
  const hold = useApprovalHold(a.id);   // the undo window (src/SendHold.tsx): approved, not sent yet
  const app = a.app ? ws.apps.find(x => x.id === a.app) : undefined;
  const fee = a.kind === "pay" ? a.fee ?? 0 : app && a.kind === "file" ? feeTotal(app) : 0;
  const Icon = KIND_ICON[a.kind];
  const sub = [a.agency && b(a.agency), (a.kind === "file" || a.kind === "pay") && (a.kind === "file" && app ? feeText(app, t) : fee ? money(fee) : t("free"))].filter(Boolean).join(lang === "zh" ? "，" : ", ");
  // the document this upload is for: the first one still missing on the permit (the checklist in the drawer otherwise)
  const missing = app?.checklist.find(c => c.state === "missing" && !c.dep);
  if (a.kind === "pay") return (
    <div className={"appr k-pay" + (compact ? " compact" : "")}>
      <span className={"appr-ico k-" + a.kind}><Icon /></span>
      <span className="appr-tx"><b>{b(a.title)}</b>{sub && <span>{sub}</span>}<RouteLine a={a} app={app} /></span>
      <span className="appr-btns">
        <button type="button" className="pill quiet sm" disabled={busy} onClick={() => a.filing && void cloud?.markPaid(a.filing)}>{b(B("I've paid", "我已付款"))}</button>
        <Pill onClick={() => approve(a.id)} sm={compact}>{b(B("Pay the agency", "去付款"))}</Pill>
      </span>
    </div>
  );
  return (
    <div className={"appr" + (compact ? " compact" : "")}>
      <span className={"appr-ico k-" + a.kind}><Icon /></span>
      <span className="appr-tx"><b>{b(a.title)}</b>{sub && <span>{sub}</span>}<RouteLine a={a} app={app} /></span>
      {a.kind === "upload" ? (
        <>
          <input ref={pick} type="file" hidden multiple onChange={e => { const f = Array.from(e.target.files ?? []); e.target.value = ""; if (app && missing && f.length) upload(app.id, missing.id, f); }} />
          <Pill onClick={() => (app && missing ? pick.current?.click() : app && openApp(app.id, "check"))} disabled={busy} sm={compact}>{t("upload")}</Pill>
        </>
      ) : hold ? <LocalHold hold={hold} compact /> : <Pill onClick={() => openApproval(a.id)} disabled={busy} sm={compact}>{t("approve")}</Pill>}
    </div>
  );
}

function AppRow({ a }: { a: Application }) {
  const { b, lang, openApp } = useApp();
  return (
    <Working on={a.status === "draft"} size="line">
      <button type="button" className={"row arow" + (a.critical ? " crit" : "")} onClick={() => openApp(a.id)}>
        <span className="arow-n"><b>{b(a.name)}</b><small>{a.next ? b(a.next) : b(a.agency)}</small>{(() => { const c = choices(a); if (!c.length) return null; const on = c.find(x => x.id === (a.expedite ?? null)) ?? c[0]; const alt = c.find(x => x.id !== on.id)!; return <small className="arow-x" data-expedite={a.expedite ?? "standard"}>{lang === "zh" ? `${b(on.label)}：${b(on.time)}。可选 ${b(alt.label)}：${b(alt.time)}，${b(alt.fee)}` : `${b(on.label)}: ${b(on.time)}. ${a.expedite ? "Or" : "Or pay for"} ${b(alt.label)}: ${b(alt.time)}, ${b(alt.fee)}`}</small>; })()}</span>
        <StatusChip s={a.status} a={a} />
      </button>
    </Working>
  );
}

/** What the agent is doing right now, or the last thing it did. */
function LiveLine() {
  const { b, lang, ws, busy, live } = useApp();
  const last = ws.audit.find(a => a.actor === "agent");
  // the step shows on Odelia right above this line (her outfit), so the line carries only the words
  if (busy && live) return <Working on size="line"><p className="liveline on" aria-live="polite"><b className="ll-verb">{b(taskVerb(live.state))}…</b><span>{b(live.label)}</span>{live.tool && <em className="site">{live.tool}</em>}</p></Working>;
  if (!last) return null;
  return <p className="liveline"><span className="ll-dot" aria-hidden="true" /><span>{b(last.action)}: {b(last.object)}</span><em>{fmtAgo(last.at, lang)}</em></p>;
}

/* -------------------------------- overview -------------------------------- */

function Welcome() {
  const { t, b, ws, ask, busy, live, cloud, mode, go } = useApp();
  const place = ws.meta?.city ?? (ws.locations[0] ? b(ws.locations[0].name) : "");
  const what = ws.meta?.what ?? "";
  const ops = /importer|seller|warehouse|3pl/i.test(what);
  const whatZh = ({ "Importer or online seller": "进口商或电商卖家", "Warehouse or 3PL": "仓库或第三方物流" } as Record<string, string>)[what] ?? what;
  const start = (want: string[] = []) => ask(b(B(`Map every license, permit and registration ${b(ws.business)} needs ${ops ? `to operate${place ? ` in ${place}` : ""} as ${/^[aeiou]/i.test(what) ? "an" : "a"} ${what.toLowerCase()}` : `to open its store${place ? ` in ${place}` : ""}${what ? `, which sells ${what.charAt(0).toLowerCase() + what.slice(1)}` : ""}`}. Use the agencies' official forms. Prepare an application for each one, fill what you can from my business facts, and tell me what you need from me.${want.length ? ` Get me these too, which I looked up by name: ${want.join("; ")}.` : ""}`, `梳理${b(ws.business)}${place ? `在${place}` : ""}${ops ? `以${whatZh}身份经营` : what ? `开设${what}` : "开店"}所需的全部执照、许可和登记，使用各机构的官方表格，为每一项准备申请，用资料填写能填的内容，并告诉我还需要我提供什么。${want.length ? `另外，我按名称找到的这几项也请一并办理：${want.join("；")}。` : ""}`)));
  // Came from the website's "Get my plan": start mapping as soon as the agent is ready, once.
  useEffect(() => { if (cloud && mode === "server" && cloud.plan !== "none" && takeAutostart()) { const want = takeWant(); setTimeout(() => start(want), 0); } }, [mode]);   // after this commit, once the agent is wired up // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="page home">
      <header className="hero">
        <div className="hero-bot"><AgentBot size={96} busy={busy} task={busy ? live?.state : undefined} gaze={[0, 2.4]} /></div>
        <h1>{b(B(`Let's get ${b(ws.business)} licensed.`, `一起为${b(ws.business)}办齐执照。`))}</h1>
        <p className="lede">{b(B("Placetta maps every license your store needs, in order, from the city to the national government, and prepares each application. You approve; our team files.", "快哉按顺序梳理门店从市级到国家所需的全部执照，并准备好每一份申请。您批准，团队提交。"))}</p>
        <div className="hero-act">
          {cloud && cloud.plan === "none"
            ? <Pill kind="ink" onClick={() => cloud.openPlans("start")}>{b(B("Get your entry plan, $299", "开通开店计划，$299"))}</Pill>
            : <Pill kind="ink" disabled={busy} onClick={() => start()}>{b(B("Map my licenses", "梳理我的执照"))}</Pill>}
          <button type="button" className="pill quiet" onClick={() => go("find")}><I.find />{t("nav_find")}</button>
        </div>
        {cloud && cloud.plan === "none" && <p className="ctx">{b(B("One market, one time. Credited toward your first year if you start a plan within 60 days.", "每个市场一次性付费；60 天内开通套餐可抵扣首年费用。"))}</p>}
      </header>
      <Footer />
    </div>
  );
}

/** The line under the plan: "Mapped 10 permits and filled 1 application in 2 seconds", or the lines filled when no
 *  application was ready to put up at sign-up. */
function firstLine(n: number, ms: number, won: boolean, lines: number): Bi {
  const s = secondsSay(ms), p = `${n} permit${n === 1 ? "" : "s"}`, took = `用时${/^\d/.test(s.zh) ? " " : ""}${s.zh}`;
  if (won) return B(`Mapped ${p} and filled 1 application in ${s.en}`, `${took}：梳理了 ${n} 项许可，填好 1 份申请`);
  if (lines) return B(`Mapped ${p} and filled ${lines} form line${lines === 1 ? "" : "s"} in ${s.en}`, `${took}：梳理了 ${n} 项许可，填好 ${lines} 栏表格`);
  return B(`Mapped ${p} in ${s.en}`, `${took}：梳理了 ${n} 项许可`);
}

/* Home answers one question first: what do I do next? (Duolingo's one big next action.) Then, in order: what else is
   waiting on me (Linear's Inbox and Ramp's "Things to do", at most three, each with one button), what Odelia is doing
   (one line each, the timeline a tap away), and what's done (folded). Everything else (the plan, dates, updates, this
   month's numbers, stores, what else a business may need) sits behind tabs below. Nothing needed: a calm "You're all
   set" with the next renewal (Superhuman's inbox zero). Progress is one line and a bar until it's done (Stripe's
   "Get started" checklist). The order of what to do is src/doNext.ts.
   Calm: the first screen holds at most three things, the card, Waiting on you and one status line ("Odelia is working on
   5 things. 2 of 10 permits done", the bar only once something is filed). Odelia's work, the plan, dates, updates,
   numbers, stores and what's done sit behind More. On a phone the card fills the first screen with its button at the
   bottom, and Waiting on you swipes sideways in its own row. */

type HomeTab = "work" | "plan" | "dates" | "updates" | "month" | "stores" | "also" | "done";
const HOME_TAB = "placetta-home-tab", HOME_MORE = "placetta-home-more";
const readTab = (): HomeTab => { try { const v = localStorage.getItem(HOME_TAB); if (v && ["work", "plan", "dates", "updates", "month", "stores", "also", "done"].includes(v)) return v as HomeTab; } catch { /* storage blocked */ } return "work"; };
const readMore = (): boolean => { try { return localStorage.getItem(HOME_MORE) === "1"; } catch { return false; } };

/** The one primary button a to-do needs: Approve opens the approval (you confirm there), Upload opens the file picker on
 *  the document it's for, Pay opens the agency's page. big: the "Do this next" card's. */
export function TodoButton({ x, big }: { x: Todo; big?: boolean }) {
  const { b, t, busy, openApproval, openApp, approve, upload, go } = useApp();
  const pick = useRef<HTMLInputElement>(null);
  const hold = useApprovalHold(x.kind === "approval" ? x.a.id : "");
  const cls = "pill " + (big ? "ink dtn-go" : "primary sm");
  const btn = (label: string, on: () => void) => <button type="button" className={cls} disabled={busy} onClick={on}><span>{label}</span><i aria-hidden="true"><I.arrow /></i></button>;
  const picker = (app: string, item: string) => <input ref={pick} type="file" hidden multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx" onChange={e => { const f = Array.from(e.target.files ?? []); e.target.value = ""; if (f.length) upload(app, item, f); }} />;
  if (x.kind === "doc") return <>{btn(big ? b(B("Photo or file", "拍照或上传")) : t("upload"), () => pick.current?.click())}{picker(x.app.id, x.item)}</>;
  if (x.kind === "job") {
    const app = x.app;
    return btn(b(B("Open", "打开")), () => (app ? openApp(app.id, "check") : go("odelia", "work")));
  }
  const a = x.a;
  if (hold) return <LocalHold hold={hold} compact={!big} />;
  if (a.kind === "pay") return btn(b(B("Pay the agency", "去付款")), () => approve(a.id));
  if (a.kind === "upload") {
    const missing = x.app?.checklist.find(c => c.state === "missing" && !c.dep);
    return <>{btn(t("upload"), () => (x.app && missing ? pick.current?.click() : x.app && openApp(x.app.id, "check")))}{x.app && missing && picker(x.app.id, missing.id)}</>;
  }
  return btn(blanksOf(a).length ? b(B("Fill in the blanks", "填写空白处")) : big ? b(B("Review and approve", "查看并批准")) : t("approve"), () => openApproval(a.id));
}

/** Why it's first, in one short line: its date, that the opening waits on it, or what happens once you act. Nothing
 *  that repeats the button. */
export function whyLine(x: Todo, lang: "en" | "zh", t: (k: Key) => string): ReactNode {
  const zh = lang === "zh";
  const parts: string[] = [];
  // the date leads, in its tone (src/severity.css): late is an alert, a week or less a hazard, a month a warning
  const due = x.due && x.days != null ? (x.days < 0 ? (zh ? `已过期 ${-x.days} 天。` : `${-x.days} day${x.days === -1 ? "" : "s"} late.`) : zh ? `${fmtIn(x.days, lang)}到期。` : `Due ${fmtIn(x.days, lang).toLowerCase()}.`) : "";
  if (x.blocks) parts.push(zh ? "开业日期取决于它。" : "Your opening waits on this.");
  if (x.kind === "approval") {
    const a = x.a, fee = a.kind === "pay" ? a.fee ?? 0 : x.app && a.kind === "file" ? feeTotal(x.app) : 0, gaps = blanksOf(a).length;
    const say = {
      file: zh ? "已填好，批准后提交。" : "Filled in. Filed once you approve.",
      send: gaps ? (zh ? `还有 ${gaps} 处空白，填好才能发出。` : `${gaps} blank${gaps === 1 ? "" : "s"} to fill in before it can go.`) : zh ? "批准后才会发出。" : "Sent once you approve.",
      upload: zh ? "缺少它就交不了申请。" : "The application needs it.",
      pay: zh ? "付款后机构才会继续。" : "The agency waits on payment.",
      change: zh ? "您确认前不会更改。" : "Nothing changes until you confirm.",
    }[a.kind];
    if (!x.blocks || a.kind !== "upload") parts.push(say);
    if (fee && x.app) parts.push(zh ? `费用 ${feeText(x.app, t)}，直接付给机构。` : `Fee ${feeText(x.app, t)}, paid to the agency.`);
    else if (fee) parts.push(zh ? `费用 ${money(fee)}。` : `Fee ${money(fee)}.`);
  } else if (x.kind === "doc") {
    if (!x.blocks) parts.push(zh ? `用于${x.app.name.zh}。` : `For the ${x.app.name.en.charAt(0).toLowerCase() + x.app.name.en.slice(1)}.`);
  } else if (x.job.waiting) parts.push(zh ? x.job.waiting.zh : x.job.waiting.en);
  const rest = parts.join(zh ? "" : " ");
  return due ? <><span className={"dtn-due" + sevOf(x.days!)}>{due}</span>{rest ? (zh ? "" : " ") + rest : ""}</> : rest;
}

/** A phone (the bottom tab bar's width): the "Do this next" card fills the first screen there. Safe without a window. */
function usePhone(q = "(max-width: 859px)") {
  const has = () => typeof window !== "undefined" && typeof window.matchMedia === "function";
  const [n, setN] = useState(() => has() && window.matchMedia(q).matches);
  useEffect(() => { if (!has()) return; const mq = window.matchMedia(q); const on = () => setN(mq.matches); mq.addEventListener("change", on); return () => mq.removeEventListener("change", on); }, []);
  return n;
}

/** The single most important thing, with one big button and a why line. Not now moves it to the end for this visit. */
function DoNextCard({ x, n, onLater, docs, title }: { x: Todo; n: number; onLater?: () => void; docs?: { i: number; of: number }; title: string }) {
  const { b, t, lang, busy, live, ask } = useApp();
  const zh = lang === "zh";
  const phone = usePhone();
  // two columns (1200 and up): the card stands beside the opening card at its height, and Odelia fills the top of it
  const wide = usePhone("(min-width: 1200px)");
  return (
    <section className="dtn" data-do-next={x.key} aria-labelledby="dtn-h">
      <h1 className="vh">{title}</h1>
      {(phone || wide) && <div className="dtn-bot" aria-hidden="true"><AgentBot size={64} busy={busy} task={busy ? live?.state : undefined} gaze={[0, 2.4]} interactive={false} /></div>}
      <p className="dtn-k">{zh ? "下一步" : "Do this next"}{docs && docs.of > 1 ? <span>{zh ? `文件 ${docs.i}/${docs.of}` : `${docs.i} of ${docs.of}`}</span> : null}</p>
      <h2 id="dtn-h">{b(headline(x))}</h2>
      <p className="dtn-why">{whyLine(x, lang, t)}</p>
      <div className="dtn-act">
        <TodoButton x={x} big />
        {x.kind === "doc" && <button type="button" className="lnk" disabled={busy} onClick={() => ask(b(findItAsk(x.label, x.app.name)))}>{zh ? "帮我找" : "Find it for me"}</button>}
        {onLater && n > 1 && <button type="button" className="lnk quiet" onClick={onLater}>{x.kind === "doc" ? (zh ? "跳过" : "Skip") : (zh ? "稍后" : "Later")}</button>}
      </div>
    </section>
  );
}

/** One row of "Waiting on you": what it is, and its one quiet button. A missing document is named by itself (the
 *  button already says Upload); Find it for me waits on the "Do this next" card. */
function TodoRow({ x }: { x: Todo }) {
  const { b, lang } = useApp();
  if (x.kind === "approval") return <NeedRow a={x.a} compact />;
  if (x.kind === "job") return <PlanCard job={x.job} compact actions />;
  // every row starts with what to do (Ive): "Add construction drawings", like the approval rows beside it
  const raw = b(x.label), verb = /^(add|upload|send|sign|get|approve|file|renew|confirm|上传|添加|提交|签)/i.test(raw);
  const label = verb ? raw : lang === "zh" ? `上传${raw}` : `Add ${/^[A-Z]{2,}/.test(raw) ? raw : raw.charAt(0).toLowerCase() + raw.slice(1)}`;
  return (
    <div className="appr compact k-doc">
      <span className="appr-ico k-upload"><I.clip /></span>
      <span className="appr-tx"><b>{label.charAt(0).toUpperCase() + label.slice(1)}</b><span>{b(x.app.name)}</span></span>
      <span className="appr-btns"><TodoButton x={x} /></span>
    </div>
  );
}

/** "Odelia is working on": one line each; a tap opens the timeline. */
function WorkLine({ title, status, children, onOpen }: { title: string; status: string; children?: ReactNode; onOpen?: () => void }) {
  const line = <><b>{title}</b><span>{status}</span></>;
  if (onOpen) return <li><button type="button" className="wl" onClick={onOpen}>{line}<I.chevR /></button></li>;
  if (!children) return <li><div className="wl">{line}</div></li>;
  return <li><details className="wl-d"><summary className="wl">{line}<I.chevR /></summary><div className="wl-body">{children}</div></details></li>;
}

/** Home's two looks: the simple one (a greeting that says what needs you, the one next step, the short list, what
 *  Odelia is doing, ideas to ask) and the classic one (the opening card, the brief, More, the wide columns). */
const CLASSIC_HOME = false as boolean;

export function Overview() {
  const { t, b, ws, lang, go, ask, busy, live, updates, queued, editWs, openApp, upload } = useApp();
  const n = ws.apps.length;
  /* Time to plan: from the signup press (src/cloud/Root.tsx) to this plan on screen, recorded once in the workspace,
     with one line in the audit trail, and the first win's approval request logged the way Odelia's is. */
  useEffect(() => {
    if (!ws.firstPlan || ws.firstPlan.ms != null) return;
    const frame = requestAnimationFrame(() => {
      const ms = firstPlanClock.take();
      if (ms == null) return;
      editWs(w => {
        const fp = w.firstPlan;
        if (!fp || fp.ms != null) return w;
        const s = secondsSay(ms), win = fp.win ? w.apps.find(a => a.id === fp.win && w.approvals.some(x => x.app === a.id)) : undefined;
        const planned = audit("agent", B("Mapped the opening plan", "梳理开店计划"), w.business,
          B(`${nOf(fp.apps, "permit")} from Placetta's registry and ${fp.filled ?? 0} form lines from your signup, in ${s.en}`, `用时${/^\d/.test(s.zh) ? " " : ""}${s.zh}：从快哉许可库梳理 ${fp.apps} 项许可，根据注册信息填写 ${fp.filled ?? 0} 栏`))({ ...w, firstPlan: { ...fp, ms } });
        return win ? audit("agent", B("Asked for approval", "请求批准"), win.name, B("Filled from your signup. No fee", "根据注册信息填写，无需费用"))(planned) : planned;
      });
    });
    return () => cancelAnimationFrame(frame);
  }, []);   // once, when Home first shows the plan // eslint-disable-line react-hooks/exhaustive-deps
  const team = useTeam();
  const [later, setLater] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const [tab, setTabState] = useState<HomeTab>(readTab);
  const setTab = (v: HomeTab) => { setTabState(v); try { localStorage.setItem(HOME_TAB, v); } catch { /* storage blocked */ } };
  const [more, setMoreState] = useState(readMore);
  // "Later" on the sign holds for two weeks
  const [signLater, setSignLater] = useState(() => { try { const d = localStorage.getItem("placetta-sign-later"); return !!d && daysUntil(d) > -14; } catch { return false; } });
  const setMore = (v: boolean) => { setMoreState(v); try { localStorage.setItem(HOME_MORE, v ? "1" : "0"); } catch { /* storage blocked */ } };
  const ev = useEvidence();
  // a new plan with answers still to give that would fill its forms: they're asked beside the form (src/Desk.tsx)
  const asksHere = useMemo(() => { const p = isFirstRun(ws) ? paperApp(ws) : undefined; return !!p && (onDesk(p) || (askable(p) && (openQuestions(ws).length > 0 || ownersLines(p).length > 0))); }, [ws]);
  const me = useContext(CollabCtx)?.me;
  if (!n) return <Welcome />;
  const zh = lang === "zh";
  /* the first run (src/firstRun.ts): a plan written at sign-up with nothing filed yet leads with the outcome */
  const firstRun = isFirstRun(ws);
  const today = daysFromNow(0);
  const c = (s: Status[]) => ws.apps.filter(a => s.includes(a.status)).length;
  /* Team review: Mine keeps what's assigned to this person (and the jobs about it) in each section below */
  const mine = team.mine && teamOf(team) && CLASSIC_HOME;   // the simple Home shows everything; Mine lives on Permits
  const mineN = ws.apps.filter(a => mineApp(team, a.id)).length + (ws.jobs ?? []).filter(j => j.status !== "done" && j.status !== "stopped" && team.isMine({ kind: "job", id: j.id })).length;
  const approved = c(["approved"]), agency = c(["review", "filing"]);

  /* 1. What needs you, most urgent first; Not now sends one to the end for this visit */
  const list = todos(ws, today, mine ? { app: id => mineApp(team, id), job: j => mineJob(team, j) } : {});
  const ordered = [...list.filter(x => !later.includes(x.key)), ...later.map(k => list.find(x => x.key === k)).filter((x): x is Todo => !!x)];
  const top = ordered[0], rest = ordered.slice(1);
  const docsAll = ordered.filter(x => x.kind === "doc");
  const docAt = top?.kind === "doc" ? { i: list.filter(x => x.kind === "doc").findIndex(x => x.key === top.key) + 1, of: docsAll.length } : undefined;
  const shown = all ? rest : rest.slice(0, 3);

  /* 2. Odelia is working on */
  const jobs = ws.jobs ?? [];
  const chiefs = jobs.filter(j => j.children?.length && j.status !== "done" && j.status !== "stopped" && (!mine || mineJob(team, j)));
  const running = jobs.filter(j => (j.status === "running" || awayWait(j)) && !j.parent && !j.children?.length && (!mine || mineJob(team, j)));
  const routines = ws.routines ?? [], active = routines.filter(r => !r.paused);
  const nextRoutine = active.map(r => nextRun(r, today)).filter((d): d is string => !!d).sort()[0];
  const routineLine = !routines.length ? "" : !active.length ? t("hm_routinesPaused", { n: routines.length })
    : t(routines.length === 1 ? "hm_routines1" : "hm_routinesN", { n: routines.length, d: nextRoutine ? fmtDay(nextRoutine, lang) : "" });
  const withAgency = ws.apps.filter(a => FILED.includes(a.status) && a.status !== "approved" && (!mine || mineApp(team, a.id)));
  const decision = (id: string) => ws.deadlines.filter(d => d.app === id && d.kind === "estimate" && d.date >= today).sort((x, y) => x.date.localeCompare(y.date))[0];
  const unread = updates.filter(u => !u.read).length;
  /* the morning brief: renewals coming due, what agencies sent back, what's with them now */
  const renewalsSoon = ws.deadlines.filter(d => d.kind === "renewal" && daysUntil(d.date) >= 0 && daysUntil(d.date) <= 30).length;
  const replies = updates.filter(u => !u.read && (u.kind === "filing" || u.kind === "mail")).length;
  const working =chiefs.length + running.length + ws.running.length + withAgency.length > 0 || queued.length > 0 || routines.length > 0 || (busy && !!live);
  const steps = (j: { steps: { done: boolean }[] }) => zh ? `${j.steps.filter(s => s.done).length}/${j.steps.length} 步` : `${j.steps.filter(s => s.done).length} of ${j.steps.length} steps`;

  /* 3. All set: what's issued */
  const done = ws.apps.filter(a => a.status === "approved" && (!mine || mineApp(team, a.id)));

  /* the opening date, only where the plan or a store's path gives one */
  const fp = ws.firstPlan;
  const previews = ws.apps.filter(isPreview).length;
  const est = workspaceEstimate(ws, today, ev);
  const landing = est?.date ?? null;
  const renewal = nextRenewal(ws, today);

  /* behind the tabs: the plan, the dates, the updates, this month, the stores, and what else a business may need */
  const nextAll = [...ws.apps].filter(a => a.status !== "approved" && (!mine || mineApp(team, a.id))).sort(byPriority);
  const nextUp = nextAll.slice(0, 3);
  /* who acts on what's left (src/approvalRoute.ts planSplit): from the same route data as every approval card */
  const split = planSplitLine(planSplit(nextAll));
  const biz = b(ws.business), place = ws.locations[0] ? b(ws.locations[0].name) : "", goal = b(ws.goal);
  const at = (ws.stores ?? []).length === 1 && /^\d/.test(ws.stores![0].address ?? "") ? ws.stores![0].address! : "";
  const base = place ? biz.replace(` in ${place}`, "").replace(place, "").trim() : biz;
  const ctxParts = [at ? (!base ? at : zh ? `${base}，${at}` : `${base} at ${at}`) : place && !biz.includes(place) ? t("ov_in", { biz, place }) : biz, goal].filter(Boolean);
  const ctxLine = ctxParts.length ? ctxParts.join(zh ? "。" : ". ") + (zh ? "。" : ".") : "";
  const soon = [...calendar(ws, today, ev)].filter(d => daysUntil(d.date) >= 0).sort((x, y) => x.date.localeCompare(y.date)).slice(0, 5);
  const latest = updates.slice(0, 3);
  const tabs: { id: HomeTab; label: string; on: boolean }[] = ([
    { id: "work", label: "Odelia", on: working },
    { id: "plan", label: zh ? "计划" : "Plan", on: true },
    { id: "dates", label: zh ? "日期" : "Dates", on: soon.length > 0 },
    { id: "updates", label: zh ? "动态" : "Updates", on: latest.length > 0 || ws.nudges.length > 0 },
    { id: "month", label: zh ? "数字" : "Numbers", on: true },
    { id: "stores", label: t("nav_stores"), on: (ws.stores ?? []).length > 0 },
    { id: "also", label: zh ? "其他" : "Also check", on: !!fp?.also?.length },
    { id: "done", label: zh ? "已办好" : "Done", on: done.length > 0 },
  ] as { id: HomeTab; label: string; on: boolean }[]).filter(x => x.on);
  const cur = tabs.some(x => x.id === tab) ? tab : tabs[0].id;
  const openMore = (v?: HomeTab) => { if (v) setTab(v); setMore(true); setTimeout(() => document.getElementById("hm-more")?.scrollIntoView({ behavior: "smooth", block: "start" }), 30); };

  /* the one quiet status line: what Odelia is doing, and progress once anything is filed (Linear's restraint) */
  const workN = chiefs.length + running.length + ws.running.length + withAgency.length + queued.length;
  const filed = approved + agency;
  const say: string[] = [];
  if (workN > 0) say.push(zh ? `Odelia 正在处理 ${workN} 件事` : `Odelia is working on ${workN} thing${workN === 1 ? "" : "s"}`);
  else if (busy && live) say.push(`${b(taskVerb(live.state))}…`);
  if (filed > 0) say.push(zh ? `已办好 ${approved}/${n} 项执照` : `${approved} of ${n} licenses approved`);
  if (!say.length) say.push(zh ? `计划中有 ${n} 项执照` : `${n} license${n === 1 ? "" : "s"} in your plan`);
  if (landing && !filed && !firstRun) say.push(zh ? `预计 ${fmtDay(landing, lang, true)}前后开业` : `Opening around ${fmtDay(landing, lang, true)}`);
  const status = say.join(zh ? "，" : ". ");
  const mineCtl = teamOf(team) && CLASSIC_HOME ? <MineToggle count={mineN} /> : null;
  /* what she is doing right now, for the first line (src/now.ts): the same lists the Work tab draws */
  const now = odeliaNow({
    busy, live, tasks: ws.running, chiefs, jobs: running, queued: queued.length,
    agency: withAgency.map(a => { const d = decision(a.id); return { id: a.id, name: a.name, by: d ? B(`Decision expected ${fmtDay(d.date, "en")}`, `预计 ${fmtDay(d.date, "zh")} 出结果`) : undefined }; }),
    needs: { n: ordered.length, first: top ? headline(top) : undefined },
  });

  /* The desk (src/Desk.tsx): Home's one thing is a form, so Home is the form: a new plan's first questions beside the
     first application they fill, or a finished application beside the button that files it. Anything else that's next
     (a message, a document, a payment) keeps its card. */
  const toFile = !CLASSIC_HOME && top?.kind === "approval" && top.a.kind === "file" && onDesk(top.app) ? top : null;
  const setAside = () => setLater(l => [...l.filter(k => k !== top!.key), top!.key]);
  const howMany = ordered.length > 1 ? (zh ? `有 ${ordered.length} 件事需要您，先做这一件。` : `${ordered.length} things need you.`) : "";
  // what she's doing now, under the sheets; the approval that just came in is in the line over it, its tick on its sheet
  const nowLine = !firstRun && now.state !== "idle" ? <HomeNow hi="" now={now} /> : null;
  const under = <>{!firstRun && <ApprovedLine />}{firstRun ? <DeskPlan landing={landing} /> : landing && !zh ? `${approved} of ${n} approved. Opening around ${fmtDay(landing, lang, daysUntil(landing) > 300)}.` : landing ? `已批准 ${approved}/${n} 项，预计 ${fmtDay(landing, lang, daysUntil(landing) > 300)}前后开业。` : zh ? `已批准 ${approved}/${n} 项。` : `${approved} of ${n} approved.`}{" "}<button type="button" className="lnk" onClick={() => go("permits")}>{zh ? "查看全部执照" : "See every license"}</button></>;
  /* Nothing waits on the owner. A new plan with no form to show starts with Odelia's first step on it; an old one shows
     what is with an agency now, or the license that came through last, with the next renewal beside it. */
  const start = !CLASSIC_HOME && firstRun && !top && !asksHere ? firstActionOf(ws.apps) : null;
  const resting = !CLASSIC_HOME && !firstRun && !top ? withAgency.find(onDesk) ?? withAgency[0] ?? [...done].reverse().find(onDesk) ?? done[done.length - 1] : undefined;
  /* Nothing waits, and a store that's open has no sign by its register: that is the one thing left worth doing (src/Door.tsx) */
  if (resting && !signLater && signDue(ws)) return (
    <div className={"page home desk-home" + (nowLine ? " has-now" : "")}>
      <DoneScreen />
      <Guard quiet><HomeSnow key="none" /></Guard>
      <ThingDesk title={biz} under={under} hello={<p className="dk-hi">{greeting(me?.name, zh)}{zh ? "" : " "}{zh ? "都办好了。" : "You're all set."}</p>} thing={{ cap: B("The sign by the register", "收银台旁的标牌"), node: <Suspense fallback={null}><SignThing /></Suspense> }}
        next={{ key: "door", h: zh ? "检查员来的时候，您不一定在店里。" : "The inspector won't wait for you to get there.", why: zh ? "把这张标牌贴在收银台旁。谁当班谁扫一扫：手机告诉他怎么做，替他说英文，再打给您。" : "Put this by the register. Whoever's on shift scans it: it tells them what to do, says it in English for them, and calls you.", act: <><button type="button" className="pill ink dtn-go" onClick={() => go("door")}><span>{zh ? "做成我的" : "Make it ours"}</span></button><button type="button" className="lnk quiet" onClick={() => { setSignLater(true); try { localStorage.setItem("placetta-sign-later", today); } catch { /* storage off */ } }}>{zh ? "稍后" : "Later"}</button></> }} />
      {nowLine}
      <HomeStart />
    </div>
  );
  if (start || resting) {
    const app = (start?.app ?? resting)!, by = resting ? decision(resting.id) : undefined, filed = !!resting && FILED.includes(resting.status) && resting.status !== "approved";
    const next = start ? { key: "first", h: b(start.h), why: b(start.why), act: <button type="button" className="pill ink dtn-go" disabled={busy} onClick={() => ask(b(start.say))}><span>{b(start.act)}</span></button> }
      : { key: "calm", h: zh ? "都办好了。" : "You're all set.", act: null, why: <>{zh ? "有需要您处理的事，Odelia 会告诉您。" : "Odelia will tell you when something needs you."}{renewal && <span className="dk-then">{zh ? `下次续期：${b(renewal.title)}，${fmtDay(renewal.date, lang, true)}` : `Next renewal: ${b(renewal.title)}, ${fmtDay(renewal.date, lang, true)}`}</span>}</> };
    const say = filed ? (by ? B(`Decision expected ${fmtDay(by.date, "en")}`, `预计 ${fmtDay(by.date, "zh")} 出结果`) : B("With the agency", "机构审核中")) : resting ? B("Approved", "已批准") : undefined;
    return (
      <div className={"page home desk-home" + (nowLine ? " has-now" : "")}>
        <DoneScreen />
        <Guard quiet><HomeSnow key={top?.key ?? "none"} /></Guard>
        <ThingDesk title={biz} at={app.id} form={onDesk(app) ? app : undefined} thing={{ ...thingOfApp(app, lang), ...(say ? { note: say } : {}) }} under={under} next={next}
          hello={<p className="dk-hi"><span>{greeting(me?.name, zh)}{zh ? "" : " "}{firstRun ? <DeskCount /> : null}</span>{firstRun && <DeskNews />}</p>} />
        {nowLine}
        <HomeStart />
      </div>
    );
  }
  if (!CLASSIC_HOME && top && !toFile && (!asksHere || top.kind === "approval")) {
    const onFiles = (item: string, files: File[]) => { if (top.app) upload(top.app.id, item, files); };
    const thing: Thing = top.kind === "approval" ? thingOfApproval(top.a, top.app, lang, { files: top.a.kind === "send" ? cardFiles(top.a, ws).files : undefined, onFiles, busy })
      : top.kind === "doc" ? thingOfApp(top.app, lang, { docs: true, item: top.item, onFiles, busy }) : { cap: B("The job", "任务"), node: <Steps job={top.job} lang={lang} /> };
    return (
      <div className={"page home desk-home" + (nowLine ? " has-now" : "")}>
        <DoneScreen />
        <Guard quiet><HomeSnow key={top?.key ?? "none"} /></Guard>
        <ThingDesk title={biz} at={top.app?.id} thing={thing} under={under} hello={<p className="dk-hi">{greeting(me?.name, zh)}{zh ? "" : " "}{howMany}</p>}
          next={{ key: top.key, h: b(headline(top)), why: whyLine(top, lang, t), act: <><TodoButton x={top} big />{top.kind === "doc" && <button type="button" className="lnk quiet" disabled={busy} onClick={() => ask(b(findItAsk(top.label, top.app.name)))}>{zh ? "帮我找" : "Find it for me"}</button>}{ordered.length > 1 && <button type="button" className="lnk quiet" onClick={setAside}>{top.kind === "doc" ? (zh ? "跳过" : "Skip") : zh ? "稍后" : "Later"}</button>}</> }} />
        {nowLine}
        <HomeStart />
      </div>
    );
  }
  if (!CLASSIC_HOME && (toFile || (asksHere && top?.kind !== "approval"))) {
    return (
      <div className={"page home desk-home" + (nowLine ? " has-now" : "")}>
        <DoneScreen />
        <Guard quiet><HomeSnow key={top?.key ?? "none"} /></Guard>
        {/* one desk from the first question to the yes: the same sheet stays on it, and isn't written over again */}
        <HomeDesk key="desk" title={biz} first={!toFile} hello={<p className="dk-hi"><span>{greeting(me?.name, zh)}{zh ? "" : " "}{toFile && howMany ? howMany : firstRun ? <DeskCount /> : null}</span>{firstRun && !(toFile && howMany) && <DeskNews />}</p>}
          ready={toFile ? { app: toFile.app!, key: toFile.key, h: b(readyLine(toFile.app!)), why: whyLine(toFile, lang, t), act: <><TodoButton x={toFile} big />{ordered.length > 1 && <button type="button" className="lnk quiet" onClick={setAside}>{zh ? "稍后" : "Later"}</button>}</> } : undefined}
          under={under} />
        {nowLine}
        {!firstRun && <HomeStart />}
      </div>
    );
  }

  return (
    <div className={"page home" + (CLASSIC_HOME ? "" : " simple-home") + (top ? " has-next" : "")}>
      {CLASSIC_HOME ? firstRun && <FirstRunHead /> : <HomeHello need={ordered.length} firstRun={firstRun} landing={landing} n={n} approved={approved} agency={agency} now={now} />}
      {/* Each page says one thing (Dec 19). With a task waiting, Home's one thing is that task, and the Ask box stays docked
          at the bottom as on every other page. With nothing waiting, the box is the one thing: App.tsx brings it up here,
          under the greeting as Claude and ChatGPT set theirs, on a screen 700px wide or more */}
      {!CLASSIC_HOME && !top && <div id="hm-ask" className="hm-ask" />}
      {!CLASSIC_HOME && <Guard quiet><HomeSnow key={top ? "task" : "ask"} /></Guard>}
      <DoneScreen />
      {top ? <DoNextCard x={top} n={ordered.length} docs={docAt} title={biz} onLater={() => setLater(l => [...l.filter(k => k !== top.key), top.key])} /> : (
        <section className="hm-calm" aria-live="polite">
          <h1 className="vh">{biz}</h1>
          <span className="hm-calm-i" aria-hidden="true"><I.check /></span>
          <h2>{mine ? (zh ? "没有分配给您、需要处理的事项。" : "Nothing assigned to you needs you.") : zh ? "都办好了。" : "You're all set."}</h2>
          <p>{zh ? "有需要您处理的事，Odelia 会告诉您。" : "Odelia will tell you when something needs you."}</p>
          {renewal && <p className="hm-calm-r">{zh ? `下次续期：${b(renewal.title)}，${fmtDay(renewal.date, lang, true)}` : `Next renewal: ${b(renewal.title)}, ${fmtDay(renewal.date, lang, true)}`}</p>}
          {mineCtl && !rest.length && <div className="hm-calm-mine">{mineCtl}</div>}
        </section>
      )}

      {/* the opening date, second only to the one thing to do; the wide screen's right column carries it instead */}
      {CLASSIC_HOME && !firstRun && (landing || n > 0) && <OpeningCard inline landing={landing} est={est} n={n} approved={approved} agency={agency} />}
      {CLASSIC_HOME && !firstRun && <Brief renewals={renewalsSoon} replies={replies} withAgency={withAgency.length} />}

      {/* one thing at a time (Dec 3, the founder: "only give them one thing to do at a time"): the classic Home lists what
          comes after the card; the simple Home says only how many are left, that they come one by one, and that Odelia
          does the rest. The full list stays a tap away on Licenses. */}
      {CLASSIC_HOME && rest.length > 0 && (
        <section className="sec hm-needs">
          <div className="sec-h">
            <h2>{zh ? "等您处理" : "Waiting on you"}<em>{ordered.length}</em></h2>
            {mineCtl}
          </div>
          {all && !mine && <BatchApprove />}
          <div className="stack" data-indent>{shown.map(x => <TodoRow key={x.key} x={x} />)}</div>
          <div className="hm-needs-more">
          {all && docsAll.length > 1 && <button type="button" className="lnk more" disabled={busy} onClick={() => ask(b(findItAsk(B(docsAll.slice(0, 8).map(x => x.kind === "doc" ? `${x.label.en} (${x.app.name.en})` : "").join("; "), docsAll.slice(0, 8).map(x => x.kind === "doc" ? `${x.label.zh}（${x.app.name.zh}）` : "").join("；")), B("open applications", "进行中的申请"), true)))}><I.spark />{zh ? `让 Odelia 找齐 ${docsAll.length} 份文件` : `Have Odelia find all ${docsAll.length}`}</button>}
          {rest.length > 3 && <button type="button" className="lnk more" onClick={() => setAll(!all)}>{all ? (zh ? "收起" : "Show fewer") : (zh ? `查看全部 ${rest.length} 项` : `See all ${rest.length}`)}</button>}
          </div>
        </section>
      )}
      {!CLASSIC_HOME && top && (
        <p className="hm-after" data-after={rest.length}>
          <I.check />
          <span>{rest.length > 0
            ? (zh ? `之后还有 ${rest.length} 步，一次一步。` : `${rest.length} more after this, one at a time.`)
            : (zh ? "这是最后一步。" : "This is the last one.")}
            {rest.length > 0 && <>{" "}<button type="button" className="lnk quiet" onClick={() => go("permits")}>{zh ? "查看全部" : "See the full list"}</button></>}</span>
        </p>
      )}

      {/* under the one step, a bento of three (Dec 19, the founder: "bring back bento for home"): where the licenses
          stand, the latest approval, and what Odelia is doing now. One size each, quieter than the step above them. */}
      {!CLASSIC_HOME && (n > 0 || now.state !== "idle") && (
        <div className="hm-bento">
          {n > 0 && <GoalTile n={n} approved={approved} agency={agency} landing={landing} />}
          <ApprovedMoment />
          <HomeNow hi="" now={now} part="now" />
        </div>
      )}

      {/* under the one thing to do: the four things an owner comes here to start */}
      {!CLASSIC_HOME && <HomeStart />}

      {CLASSIC_HOME && firstRun && <FirstRunMore />}

      {!CLASSIC_HOME && (
        <>
          {/* with something open, the first line says it (HomeNow); with nothing open, this is the way to her */}
          {now.state === "idle" && <button type="button" className="hm-odelia" onClick={() => go("odelia", working ? "work" : undefined)}>
            <span className="hm-odelia-bot" aria-hidden="true"><AgentBot size={32} busy={busy} task={busy ? live?.state : undefined} gaze={[0, 2.4]} interactive={false} /></span>
            <span className="hm-odelia-tx">{workN > 0 ? (zh ? `Odelia 正在处理 ${workN} 件事` : `Odelia is working on ${workN} thing${workN === 1 ? "" : "s"}`) : busy && live ? `${b(taskVerb(live.state))}…` : zh ? "Odelia 随时待命" : "Odelia is ready when you are"}</span>
            <I.chevR />
          </button>}
        </>
      )}
      {CLASSIC_HOME && <>
      <div className={"hm-status" + (more ? " open" : "")}>
        <button type="button" className="hm-status-b" onClick={() => openMore(working ? "work" : "plan")} aria-controls="hm-more">
          <span className="hm-status-bot" aria-hidden="true"><AgentBot size={40} busy={busy} task={busy ? live?.state : undefined} gaze={[0, 2.4]} interactive={false} /></span>
          <span className="hm-status-tx">{status}</span>
          {filed > 0 && <span className="bar" aria-hidden="true"><i style={{ width: `${(approved / n) * 100}%` }} /><i className="b2" style={{ width: `${(agency / n) * 100}%` }} /></span>}
        </button>
        <button type="button" className="hm-more-b" aria-expanded={more} aria-controls="hm-more" onClick={() => (more ? setMore(false) : openMore())}>{zh ? "更多" : "More"}<I.chevR /></button>
      </div>

      {more && (
      <section className="sec hm-more" id="hm-more" aria-label={zh ? "更多" : "More"}>
        <>
        <nav className="ptabs hm-tabs" role="tablist">
          {tabs.map(x => <button key={x.id} type="button" role="tab" aria-selected={x.id === cur} onClick={() => setTab(x.id)}>{x.label}</button>)}
        </nav>
        <div role="tabpanel" className="hm-panel">
          {cur === "work" && (
            <div className="hm-work">
              <LiveLine />
              <ul className="wls">
                {chiefs.map(j => <WorkLine key={j.id} title={b(j.title)} status={zh ? "多家门店同时进行" : "Across your stores"}><ChiefRow job={j} compact /></WorkLine>)}
                {running.map(j => <WorkLine key={j.id} title={b(j.title)} status={steps(j)}><PlanCard job={j} compact /></WorkLine>)}
                {withAgency.map(a => { const d = decision(a.id); return <WorkLine key={a.id} title={b(a.name)} status={d ? (zh ? `机构审核中，预计 ${fmtDay(d.date, lang)} 出结果` : `With the agency, decision ${fmtDay(d.date, lang)}`) : zh ? "机构审核中" : "With the agency"} onOpen={() => openApp(a.id, "progress")} />; })}
                {ws.running.map(r => <li key={r.id}><div className="wl"><TaskBot id={r.id} label={b(r.label)} /><b>{b(r.label)}</b>{r.detail && <span>{b(r.detail)}</span>}</div></li>)}
                {queued.length > 0 && <li><div className="wl"><b>{zh ? `${queued.length} 项排队中` : `${queued.length} waiting in line`}</b><span>{zh ? "当前任务完成后开始" : "Next when she finishes"}</span></div></li>}
                {routineLine && <WorkLine title={routineLine} status={zh ? "例行任务" : "Routines"} onOpen={() => go("odelia", "work")} />}
              </ul>
              <button type="button" className="lnk more" onClick={() => go("odelia", "updates")}>{unread ? (zh ? `动态 ${unread}` : `Updates ${unread}`) : zh ? "全部动态" : "All updates"}<I.chevR /></button>
            </div>
          )}
          {cur === "done" && <div className="tray">{done.map(a => <AppRow key={a.id} a={a} />)}</div>}
          {cur === "plan" && (
            <div className="hm-plan">
              <div className="plan-card">
                {ctxLine && <p className="ctx">{ctxLine}</p>}
                <p className="plan-sum">{t(n === 1 ? "hm_plan1" : "hm_planN", { n, a: approved, r: agency, t: n - approved - agency })}</p>
                {landing && <div className="plan-open oe"><I.deadlines /><span><span className="oe-k">{zh ? "预计开业" : "Opening"}</span> <EstimateDate date={landing} range={est?.path?.range} lang={lang} /><HingeLine hinge={est?.path?.hinge ?? []} lang={lang} onOpen={id => openApp(id, "progress")} /></span></div>}
                <CostLine />
                {nextUp.length > 0 && (
                  <>
                    <p className="plan-h">{t("hm_next")}</p>
                    <ol className="plan-next">
                      {nextUp.map((a, i) => <li key={a.id}><span className="plan-n">{i + 1}</span><AppRow a={a} /></li>)}
                    </ol>
                  </>
                )}
                {split && <p className="plan-note" data-plan-split><I.check />{b(split)}</p>}
                {previews > 0 && <p className="plan-note"><I.spark />{t("hm_preview")}</p>}
                <div className="plan-act">
                  <button type="button" className="pill quiet sm" onClick={() => go("permits")}>{zh ? "全部执照" : "All licenses"}<I.chevR /></button>
                  <button type="button" className="pill quiet sm" onClick={() => go("find")}><I.find />{t("nav_find")}</button>
                </div>
              </div>
              {fp?.ms != null && previews > 0 && <p className="plan-time" data-indent><I.check />{b(firstLine(fp.apps, fp.ms, !!fp.win && ws.apps.some(a => a.id === fp.win), fp.filled ?? 0))}</p>}
            </div>
          )}
          {cur === "dates" && (
            <>
              <ul className="tray soon">
                {soon.map(d => {
                  const k = daysUntil(d.date);
                  return (
                    <li key={d.id} className="row">
                      <span className="soon-t">{b(d.title)}</span>
                      <span className={"soon-d" + (k <= 7 ? " hot" : "")}>{fmtDay(d.date, lang)}<small>{fmtIn(k, lang)}</small></span>
                    </li>
                  );
                })}
              </ul>
              <button type="button" className="lnk more" onClick={() => go("permits", "deadlines")}>{zh ? "全部日期" : "All dates"}<I.chevR /></button>
            </>
          )}
          {cur === "updates" && (
            <>
              {ws.nudges.length > 0 && (
                <div className="notes">
                  {ws.nudges.map(x => (
                    <div key={x.id} className="note-card">
                      <span className="nc-ico"><I.spark /></span>
                      <p>{b(x.text)}{x.sample && <em className="sample">{t("sampleTag")}</em>}</p>
                      <button type="button" className="pill quiet sm" disabled={busy} onClick={() => ask(b(x.prompt))}>{b(x.ask)}</button>
                    </div>
                  ))}
                </div>
              )}
              {latest.length > 0 && <UpdateList items={latest} />}
              <button type="button" className="lnk more" onClick={() => go("odelia", "updates")}>{zh ? "全部动态" : "All updates"}<I.chevR /></button>
            </>
          )}
          {cur === "month" && <HomeMetrics />}
          {cur === "stores" && <StoresStrip onOpen={() => go("stores")} />}
          {cur === "also" && fp?.also?.length ? <AlsoNeed fp={fp} zh={zh} /> : null}
        </div>
        </>
      </section>
      )}
      <HomeNext next={nextAll.slice(0, 6)} />
      <HomeSide soon={soon} />
      </>}
      <Footer />
    </div>
  );
}

/** The top of the simple Home, said the way Muse and Instinct talk: a greeting, how many things need you (or, in the
 *  first run, how many licenses there are and who does them), and the goal with its progress in one quiet line. */
/** The first tile of Home's bento: how many licenses are approved, one mark per license, and the opening day. */
function GoalTile({ n, approved, agency, landing }: { n: number; approved: number; agency: number; landing: string | null }) {
  const { lang, go } = useApp();
  const zh = lang === "zh";
  const yr = !!landing && daysUntil(landing) > 300;
  return (
    <button type="button" className="hm-tile hm-tile-goal" onClick={() => go("permits")}>
      <span className="hm-tile-k">{zh ? "执照" : "Licenses"}</span>
      {n <= 24 ? (
        <span className="hm-segs" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} className={i < approved ? "done" : i < approved + agency ? "agency" : ""} />)}</span>
      ) : <span className="hm-goal-bar" aria-hidden="true"><i style={{ width: `${(approved / n) * 100}%` }} /><i className="b2" style={{ width: `${(agency / n) * 100}%` }} /></span>}
      <span className="hm-tile-big">{zh ? <>已批准 {approved}<small> / {n}</small></> : <>{approved}<small> of {n} approved</small></>}</span>
      <span className="hm-tile-sub">{landing ? (zh ? `预计 ${fmtDay(landing, lang, yr)}前后开业` : `Opening around ${fmtDay(landing, lang, yr)}`) : agency > 0 ? (zh ? `${agency} 项在机构审批中` : `${agency} with the agency`) : (zh ? "查看全部执照" : "See every license")}</span>
    </button>
  );
}

/** "Good evening, Mei." by the clock where they are, with their name when it's known. */
const greeting = (name: string | undefined, zh: boolean): string => {
  const hr = new Date().getHours(), said = (name ?? "").trim().split(/\s+/)[0], first = said.charAt(0).toUpperCase() + said.slice(1);
  return zh ? `${hr < 12 ? "早上好" : hr < 18 ? "下午好" : "晚上好"}${first ? `，${first}` : ""}。` : `${hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening"}${first ? `, ${first}` : ""}.`;
};
/** On the desk of a new plan: how many licenses there are, and under the sheets who does them and when it can open. */
function DeskCount() {
  const { b, lang, ws } = useApp(), f = useFirstRun(), at = ws.firstPlan?.where ?? "", most = useRef({ at, n: 0 });
  most.current = { at, n: most.current.at === at ? Math.max(most.current.n, f.permits) : f.permits };
  // a company that exists doesn't have to be formed: said when the list gets shorter in front of them
  const off = ws.firstPlan?.moved || ws.firstPlan?.unsure ? 0 : most.current.n - f.permits;
  return <>{b(headLine(f))}{off > 0 && (lang === "zh" ? `公司已成立，少办 ${off} 项。` : ` ${off} came off: the company already exists.`)}</>;
}
/** A store in another town than their first line named takes that town's licenses (src/plan/town.ts): said, on a phone too.
 *  A name that may be a town or a part of the city is said to be what it is, a thing Odelia finds out first. */
function DeskNews() {
  const { lang, ws } = useApp(), fp = ws.firstPlan, zh = lang === "zh", city = (fp?.where ?? "").split(",")[0], town = zh ? fp?.whereZh ?? ` ${city}` : city;
  const news = fp?.moved ? (zh ? `门店在${town}，清单已换成当地的。` : `The store is in ${town}, so the list is now ${town}'s.`)
    : fp?.unsure ? (zh ? `地址在 ${fp.unsure}，Odelia 会先核实由哪里发照。` : `The address is in ${fp.unsure}. Odelia checks whose licenses apply there first.`) : "";
  return news ? <span className="dk-news">{zh ? "" : " "}{news}</span> : null;
}
function DeskPlan({ landing }: { landing: string | null }) {
  const { b, lang } = useApp(), f = useFirstRun(), split = splitLine(f), zh = lang === "zh";
  return <>{split ? b(split) : b(headLine(f))}{landing ? (zh ? `预计 ${fmtDay(landing, lang, daysUntil(landing) > 300)}前后可以开业。` : ` Opening around ${fmtDay(landing, lang, daysUntil(landing) > 300)}.`) : ""}</>;
}
function HomeHello({ need, firstRun, now }: { need: number; firstRun: boolean; landing?: string | null; n?: number; approved?: number; agency?: number; now: Now }) {
  const { b, lang, ws } = useApp();
  const f = useFirstRun();
  const zh = lang === "zh";
  const hr = new Date().getHours();
  // the greeting names the person (Chesky, panel 11: greet a person, not a company), the business when no name is known
  const me = useContext(CollabCtx)?.me;
  const first = (me?.name ?? "").trim().split(/\s+/)[0];
  const biz = first || b(ws.business);
  const hi = zh ? `${hr < 12 ? "早上好" : hr < 18 ? "下午好" : "晚上好"}${biz ? `，${biz}` : ""}。` : `${hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening"}${biz ? `, ${biz}` : ""}.`;
  const head = firstRun ? b(headLine(f)) : need ? (zh ? (need === 1 ? "有 1 件事需要您。" : `有 ${need} 件事需要您，先做这一件。`) : need === 1 ? "1 thing needs you." : `${need} things need you. Start with this one.`) : zh ? "今天没有需要您处理的事。" : "Nothing needs you today.";
  const split = firstRun ? splitLine(f) : null;
  return (
    <header className="hm-hello">
      {/* her greeting, and beside it what she is doing right now (src/HomeNow.tsx) */}
      <HomeNow hi={hi} now={now} part="hi" />
      <h1>{head}{split && <em>{b(split)}</em>}</h1>
    </header>
  );
}

/** Ideas to ask Odelia, the way Muse's Ideas and Instinct's example tasks show what an agent can do: one tap asks. */
/** What an owner comes here to start, each one tap from Home (the founder, 2026-12-09: "licenses, permits, trademarks,
 *  patents, ein, itin we can all do"). A renewal, a visa, a trademark, a patent and an ITIN open a short pick
 *  (src/StartSheet.tsx) and then the agency's own form, filled from the records; an EIN opens its form at once; a license
 *  or permit opens Find licenses, where what and where are the only two questions. */
const US_ONLY = new Set(["tm", "patent", "ein", "itin"]);
function HomeStart() {
  const { b, lang, go, ws, editWs, openApp, say } = useApp();
  const zh = lang === "zh";
  const [open, setOpen] = useState<StartKind | null>(null);
  const due = useMemo(() => renewable(ws, nowIso().slice(0, 10)).length, [ws]);
  // the trademark, patent, EIN and ITIN starts are US filings: a business whose every place is abroad isn't offered them
  const us = useMemo(() => usBusiness(ws), [ws]);
  // the EIN application the plan already holds, or a new one filled from the records: no question decides which form it is
  const ein = () => {
    const r = startEin(ws, nowIso().slice(0, 10));
    if (!r) return;
    if (!r.existing) editWs(() => r.ws);
    openApp(r.app, "form", true);
    if (!r.existing) say(zh ? `已填好 ${r.filled} 项，还有 ${r.open} 项需要您提供。` : `${r.filled} lines filled. ${r.open} left for you.`);
  };
  // each opens a pick, not a chat (src/StartSheet.tsx): the application is there the moment the person chooses
  const items: { k: string; icon: ReactNode; label: Bi; sub: Bi; run: () => void }[] = [
    { k: "new", icon: <I.plus />, label: B("License or permit", "执照或许可"), sub: B("Say what and where", "说明办什么、在哪办"), run: () => go("find") },
    { k: "renew", icon: <I.renew />, label: B("Renew", "续期"), sub: due ? B(`${due} due in 90 days`, `90 天内 ${due} 项到期`) : B("Nothing due in 90 days", "90 天内没有到期"), run: () => setOpen("renew") },
    { k: "tm", icon: <I.shield />, label: B("Trademark", "注册商标"), sub: B("Your name or logo", "名称或标志"), run: () => setOpen("tm") },
    { k: "patent", icon: <I.bulb />, label: B("Patent", "专利"), sub: B("Your invention's filing date", "为发明取得申请日"), run: () => setOpen("patent") },
    { k: "ein", icon: <I.hq />, label: B("EIN", "EIN 税号"), sub: B("Your business's federal tax number", "企业的联邦税号"), run: ein },
    { k: "itin", icon: <I.user />, label: B("ITIN", "ITIN 税号"), sub: B("A tax number without a Social Security number", "无社会安全号者的税号"), run: () => setOpen("itin") },
    { k: "visa", icon: <I.globe />, label: B("Get a visa", "办签证"), sub: B("Pick the type", "选择类型"), run: () => setOpen("visa") },
  ].filter(x => us || !US_ONLY.has(x.k));
  return (
    <section className="sec hm-start" aria-label={zh ? "开始办理" : "Start something"}>
      {/* four and three: one line where all seven fit, two even lines where they don't (src/home-simple.css) */}
      <div className="hm-start-g" data-hscroll="">
        {[items.slice(0, 4), items.slice(4)].filter(row => row.length).map((row, r) => (
          <div key={r} className="hm-start-r">
            {row.map(x => <button key={x.k} type="button" onClick={x.run} title={b(x.sub)}>{x.icon}<span>{b(x.label)}</span></button>)}
          </div>
        ))}
      </div>
      {open && <StartSheet kind={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

export function HomeIdeas() {
  const { b, lang, ask, busy, ws } = useApp();
  // what she can take on, from the records (src/ideas.ts); the plain questions only when there's nothing to offer
  const offers = useMemo(() => ideasOf(ws, nowIso().slice(0, 10)), [ws]);
  if (offers.length) return (
    <section className="sec hm-offers" aria-label={lang === "zh" ? "Odelia 可以接手" : "Odelia can take on"}>
      <div className="sec-h"><h2>{lang === "zh" ? "Odelia 还可以接手" : "Odelia can also take on"}</h2></div>
      <IdeasList max={3} />
    </section>
  );
  const ideas = [
    B("What's blocking my opening?", "什么在拖慢我的开业？"),
    B("File everything that's ready", "把准备好的都提交"),
    B("What renews next?", "下一个要续期的是什么？"),
  ];
  return (
    <nav className="hm-ideas" aria-label={lang === "zh" ? "问 Odelia" : "Ask Odelia"}>
      {ideas.map(x => <button key={x.en} type="button" disabled={busy} onClick={() => ask(b(x))}>{b(x)}</button>)}
    </nav>
  );
}

/** Home's list on a wide screen, under the one thing to do: the next permits with their status, fee and next step. */
function HomeNext({ next }: { next: Application[] }) {
  const { b, lang, go, openApp, t } = useApp();
  const zh = lang === "zh";
  if (!next.length) return null;
  return (
    <section className="hm-nextwide hs-card" aria-label={zh ? "接下来" : "Next up"}>
      <div className="hs-h"><h2>{zh ? "接下来" : "Next up"}</h2><button type="button" className="lnk" onClick={() => go("permits")}>{zh ? "全部执照" : "All licenses"}<I.chevR /></button></div>
      <ul className="hs-list hn-list">
        {next.map(a => (
          <li key={a.id}>
            <button type="button" onClick={() => openApp(a.id)}>
              <span className="hs-n"><b>{b(a.name)}</b><small>{b(a.agency)}</small></span>
              <span className="hn-next" title={a.next ? b(a.next) : undefined}>{a.next ? firstSentence(b(a.next)) : ""}</span>
              <span className="hn-fee">{feeText(a, t)}</span>
              <StatusChip s={a.status} a={a} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The morning brief, one calm line: renewals due within 30 days, unread replies from agencies, filings with agencies
 *  now. Each part opens where it's kept. Counted from the workspace; a zero is said plainly, never hidden. */
function Brief({ renewals, replies, withAgency }: { renewals: number; replies: number; withAgency: number }) {
  const { lang, go } = useApp();
  const zh = lang === "zh";
  const s = (n: number, one: string, many: string) => (n === 1 ? one : many).replace("{n}", String(n));
  return (
    <nav className="hm-brief" aria-label={zh ? "今日简报" : "Today's brief"}>
      <button type="button" className={renewals ? "on" : ""} title={zh ? "30 天内到期的续期" : "Renewals due within 30 days"} onClick={() => go("permits", "deadlines")}>
        <I.deadlines /><span>{zh ? (renewals ? `30 天内 ${renewals} 项续期` : "30 天内无续期") : renewals ? s(renewals, "1 renewal due soon", "{n} renewals due soon") : "No renewals due soon"}</span>
      </button>
      <button type="button" className={replies ? "on" : ""} onClick={() => go("odelia", "updates")}>
        <I.message /><span>{zh ? (replies ? `${replies} 条机构回复未读` : "没有未读的机构回复") : replies ? s(replies, "1 new agency reply", "{n} new agency replies") : "No new agency replies"}</span>
      </button>
      <button type="button" onClick={() => go("permits", "filed")}>
        <I.clock /><span>{zh ? (withAgency ? `${withAgency} 项在机构审核中` : "目前没有在机构审核的申请") : withAgency ? s(withAgency, "1 with an agency", "{n} with agencies") : "Nothing with an agency"}</span>
      </button>
    </nav>
  );
}

/** The projected opening, Home's second anchor after the one thing to do: the date large, how far off it is, the range,
 *  what it hinges on, the permits behind it and the cost to open. One card, two places: the right column on a wide
 *  screen, under "Do this next" on anything narrower (the column isn't shown there). All from workspaceEstimate. */
function OpeningCard({ landing, est, n, approved, agency, inline }: { landing: string | null; est: ReturnType<typeof workspaceEstimate>; n: number; approved: number; agency: number; inline?: boolean }) {
  const { b, lang, openApp } = useApp();
  const zh = lang === "zh";
  const left = n - approved - agency;
  return (
    <section className={"hs-card hs-open" + (inline ? " hm-open-inline" : "")} aria-labelledby={inline ? "hs-open-h2" : "hs-open-h"}>
      <p className="hs-k"><span id={inline ? "hs-open-h2" : "hs-open-h"}>{zh ? "预计开业" : "Projected opening"}</span>{landing && daysUntil(landing) >= 0 && <span className="hs-when">{b(untilSay(landing))}</span>}</p>
      <p className="hs-date">{landing ? <EstimateDate date={landing} range={est?.path?.range} lang={lang} /> : zh ? "待定" : "Not set yet"}</p>
      {est?.path && <HingeLine hinge={est.path.hinge} lang={lang} onOpen={id => openApp(id, "progress")} className="hs-sub" />}
      <div className="hs-prog">
        <span className="hs-bar" aria-hidden="true"><i style={{ width: `${n ? (approved / n) * 100 : 0}%` }} /><i className="b2" style={{ width: `${n ? (agency / n) * 100 : 0}%` }} /></span>
        <p className="hs-sub">{zh ? `${n} 项许可：已办好 ${approved}，机构审核中 ${agency}，待办 ${left}` : `${nOf(n, "permit")}: ${approved} done, ${agency} with the agency, ${left} to do`}</p>
      </div>
      <CostLine noDate />
    </section>
  );
}

/** Home's right column on a wide screen (1200px and up), under the opening card (OpeningCard sits beside "Do this
 *  next" at its height): what Odelia did lately and the next dates,
 *  all from the workspace, so a laptop's width carries the plan beside the one thing to do (Linear's and Stripe's
 *  dashboards). Narrower screens keep the single column; the same lists are under More. */
function HomeSide({ soon }: { soon: Deadline[] }) {
  const { b, lang, go, ws } = useApp();
  const zh = lang === "zh";
  const recent = ws.audit.slice(0, 4);
  // in the first run the head of Home already carries the opening and the money (src/FirstRun.tsx): one of each, not two
  const first = isFirstRun(ws);
  if (first) soon = soon.filter(d => !isOpeningMilestone(d) && !d.id.startsWith("open-"));
  return (
    <aside className="hm-side" aria-label={zh ? "计划概览" : "Plan at a glance"}>
      {recent.length > 0 && (
        <section className="hs-card">
          <div className="hs-h"><h2>{zh ? "最近" : "Recent"}</h2><button type="button" className="lnk" onClick={() => go("settings", "activity")}>{zh ? "全部记录" : "Activity"}<I.chevR /></button></div>
          <ul className="hs-list hs-recent">
            {recent.map(e => <li key={e.id}><span className="hs-t"><b>{b(e.action)}</b>{" "}{b(e.object)}</span><small>{fmtAgo(e.at, lang)}</small></li>)}
          </ul>
        </section>
      )}
      {soon.length > 0 && (
        <section className="hs-card">
          <div className="hs-h"><h2>{zh ? "近期日期" : "Coming up"}</h2><button type="button" className="lnk" onClick={() => go("permits", "deadlines")}>{zh ? "全部日期" : "All dates"}<I.chevR /></button></div>
          <ul className="hs-list hs-dates">
            {soon.map(d => { const k = daysUntil(d.date); return (
              <li key={d.id}><span className="hs-d"><b>{fmtDay(d.date, lang)}</b><small>{fmtIn(k, lang)}</small></span><span className="hs-t">{b(d.title)}</span></li>
            ); })}
          </ul>
        </section>
      )}
    </aside>
  );
}

/* --------------------------------- permits --------------------------------- */

/** Permits: one page for everything you file. To do (yours and Odelia's to finish), Filed (with an agency, the team or
 *  issued), the documents behind them and the dates they set. Find licenses is a button here, not a place of its own. */
export function Permits({ tab: asked }: { tab: PermitsTab }) {
  const { t, ws, go, lang } = useApp();
  const team = useTeam();
  /* Team review: a workspace with two or more stores gets the review table, stores against permits */
  const review = hasReview(ws.stores);
  /* One list (Dec 3, "the customer shouldn't have to think where should I go"): Open and Filed were two tabs asking the
     owner to know which state a license is in. Now every license is on one list, grouped by who has it: you, Odelia, the
     agency, not started, approved. The old /permits/filed address opens the same list. */
  const tab: PermitsTab = (asked === "review" && !review) || asked === "filed" ? "todo" : asked;
  const mine = team.mine && teamOf(team);
  const keep = (a: Application) => !mine || mineApp(team, a.id);
  const all = ws.apps.filter(keep);
  const soon = ws.deadlines.filter(d => { const k = daysUntil(d.date); return k >= 0 && k <= 30; }).length;
  const zh = lang === "zh";
  const tabs = [
    { id: "todo", label: zh ? "全部执照" : "All licenses", count: all.length },
    ...(review ? [{ id: "review", label: zh ? "按门店" : "By store" }] : []),
    { id: "documents", label: t("nav_docs"), count: groupDocs(ws.docs).length }, { id: "deadlines", label: zh ? "日期" : "Dates", count: soon },
  ];
  const short = tab === "documents" ? (zh ? "您上传的、快哉准备的、机构发回的文件。" : "What you uploaded, what Placetta prepared, what agencies sent.")
    : tab === "deadlines" ? (zh ? "每个重要日期，按先后排列。" : "Every date that matters, in order.")
    : tab === "review" ? (zh ? "每家门店的每项许可。" : "Every permit at every store.")
    : zh ? "每项执照，以及现在轮到谁。" : "Every license, and whose turn it is.";
  return (
    <div className="page permits">
      <PageHead title={t("nav_apps")} sub={short} short={short}>
        <button type="button" className="pill quiet" onClick={() => go("find")}><I.find />{t("nav_find")}</button>
      </PageHead>
      <div className="pm-tabrow">
        <Tabs view="permits" tabs={tabs} current={tab} />
        {tab === "todo" && teamOf(team) && (
          <div className="mine-row">
            <MineToggle count={ws.apps.filter(a => mineApp(team, a.id)).length} />
          </div>
        )}
      </div>
      {/* every license on one line: its name, the time left and the next step (src/LicenseLedger.tsx) */}
      {tab === "todo" && (all.length > 0 ? <LicenseLedger rows={all} /> : <p className="quiet tab-empty">{mine ? (zh ? "没有分配给您的执照。" : "No license is assigned to you.") : t("empty")}</p>)}
      {/* what the licenses cost and the report of all of them belong to the page */}
      {tab === "todo" && all.length > 0 && (
        <div className="pm-bar pm-foot">
          <CostLine page />
          <ReportButton />
        </div>
      )}
      {tab === "review" && <PermitsReview />}
      {tab === "documents" && <Documents />}
      {tab === "deadlines" && <Deadlines />}
    </div>
  );
}

/* -------------------------------- documents -------------------------------- */

/** How Documents is sorted, remembered in this browser (a convenience: it starts by purpose without it). */
const SHELF_KEY = "placetta.docs.by";
const savedShelf = (): CatalogBy => { try { const v = localStorage.getItem(SHELF_KEY); return v === "agency" || v === "store" || v === "none" ? v : "purpose"; } catch { return "purpose"; } };
const SHELF_BY: Record<CatalogBy, { en: string; zh: string }> = {
  purpose: { en: "What it's for", zh: "按用途" }, agency: { en: "Agency", zh: "按机构" }, store: { en: "Store", zh: "按门店" }, none: { en: "Newest first", zh: "按时间" },
};

/** The Documents tab of Permits. */
/** A file of the business's own, with its name open to change: tap the pencil, type a name in any language, Enter or
 *  a tap elsewhere saves it, Escape leaves it (the way Drive and Dropbox rename). The extension stands outside the box,
 *  so it can't be typed away. What Odelia prepared and what an agency sent keep their names. */
function DocCard({ d, older }: { d: Doc; older?: Doc[] }) {
  const { lang, renameDoc, ask, busy } = useApp();
  const zh = lang === "zh";
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState("");
  const [saving, setSaving] = useState(false);
  const left = useRef(false);
  const ext = extOf(d.name);
  const save = async () => {
    if (saving || left.current) return;
    if (!v.trim() || v.trim() === baseName(d.name)) { setEdit(false); return; }
    setSaving(true);
    const ok = await renameDoc(d.id, v);
    setSaving(false);
    if (ok) setEdit(false);
  };
  return (
    <FileCard d={d} older={older}
      name={edit ? (
        <form className="frename" onSubmit={e => { e.preventDefault(); void save(); }}>
          <input autoFocus value={v} disabled={saving} maxLength={200} enterKeyHint="done" autoComplete="off" spellCheck={false}
            aria-label={zh ? `重命名 ${d.name}` : `Rename ${d.name}`} onChange={e => setV(e.target.value)} onFocus={e => e.target.select()}
            onBlur={() => void save()} onKeyDown={e => { if (e.key === "Escape") { left.current = true; setEdit(false); } }} />
          {ext && <span aria-hidden="true">.{ext}</span>}
        </form>
      ) : undefined}
      extra={<span className="fx">
        {d.by === "you" && !edit && <button type="button" className="icbtn frn" aria-label={zh ? `重命名 ${d.name}` : `Rename ${d.name}`} title={zh ? "重命名" : "Rename"} onClick={() => { left.current = false; setV(baseName(d.name)); setEdit(true); }}><I.pencil /></button>}
        {/* the owner's own form, Word file or sheet: Odelia fills it from the business's facts into a copy (src/docFill.ts) */}
        {d.by === "you" && !edit && FILLABLE.test(d.name) && <button type="button" className="icbtn ffill" disabled={busy} aria-label={zh ? `让 Odelia 填写 ${d.name}` : `Have Odelia fill in ${d.name}`} title={zh ? "让 Odelia 填写" : "Have Odelia fill it in"}
          onClick={() => ask(zh ? `帮我填写 ${d.name}：先看它要填哪些内容，用我的企业资料填好能填的，其余的问我。原件不要改，另存一份。` : `Fill in ${d.name} for me: see what it asks, fill what you know from my business facts, and ask me the rest. Keep the original; save a filled copy.`)}><I.form /></button>}
        <CommentsButton item={{ kind: "doc", id: d.id }} title={{ en: d.name, zh: d.name }} /><SignButton d={d} />
      </span>} />
  );
}

/** A file on its way to Documents, shown the moment it is picked; one that didn't get there says why, and stays until
 *  it is sent again or put away. */
function SendingCard({ s }: { s: Sending }) {
  const { b, lang, retryUpload, dropUpload } = useApp();
  const zh = lang === "zh", failed = s.state === "failed";
  return (
    <div className={"file has-extra up up-" + s.state} role={failed ? "alert" : "status"}>
      <span className="ftile ft-pdf" aria-hidden="true">{(extOf(s.name) || "file").toUpperCase().slice(0, 4)}</span>
      <span className="fmeta">
        <b title={s.name}>{s.name}</b>
        {failed ? <span className="up-why">{b(s.why ?? B("Couldn't upload it. Try again.", "上传失败，请重试。"))}</span>
          : <span><em>{bytes(s.size)}</em><em>{s.state === "sent" ? (zh ? "已上传" : "Uploaded") : (zh ? "正在上传" : "Uploading")}</em></span>}
        {!failed && <i className="up-bar" aria-hidden="true" />}
      </span>
      {/* the card's third column, as on every file (src/styles.css .file) */}
      <span className="fbtns">
        {failed && s.again !== false && <button type="button" className="pill quiet sm" onClick={() => retryUpload(s.id)}>{zh ? "重试" : "Try again"}</button>}
        {failed && <button type="button" className="fdl" aria-label={zh ? `移除 ${s.name}` : `Remove ${s.name}`} onClick={() => dropUpload(s.id)}><I.x /></button>}
      </span>
    </div>
  );
}

/** The Documents tab of Permits: every document once (its earlier versions behind it), on shelves by what it's for, its
 *  agency or its store (src/docGroups.ts), with nobody sorting them. Files are added by Upload, a drop anywhere on the tab
 *  or a paste, each with its own card while it goes. */
export function Documents() {
  const { t, b, ws, upload, busy, ask, mode, sending, lang } = useApp();
  const zh = lang === "zh";
  const [f, setF] = useState<"all" | "you" | "agent" | "agency">("all");
  const [by0, setBy] = useState<CatalogBy>(savedShelf);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  // one entry per document: a filled form's earlier versions sit in its version history, not beside it (src/docGroups.ts)
  const all = groupDocs(ws.docs);
  const docs = all.filter(g => f === "all" || g.head.by === f);
  const choices = catalogChoices(all, ws.apps, ws.stores);
  const by = choices.includes(by0) ? by0 : "purpose";
  const shelves = catalog(docs, by, ws.apps, ws.stores);
  const pickBy = (v: CatalogBy) => { setBy(v); try { localStorage.setItem(SHELF_KEY, v); } catch { /* remembered for this visit only */ } };
  const chips: { k: typeof f; l: Key }[] = [{ k: "all", l: "f_all" }, { k: "you", l: "f_you" }, { k: "agent", l: "f_agent" }, { k: "agency", l: "f_agency" }];
  const card = ({ head: d, older }: (typeof docs)[number]) => <DocCard key={d.id} d={d} older={older} />;
  const add = (fs: File[]) => { if (fs.length) { setF(x => (x === "agent" || x === "agency" ? "all" : x)); upload("", "", fs); } };
  // a screenshot or a file copied anywhere pastes straight in (never over a box someone is typing in)
  useEffect(() => {
    const on = (e: ClipboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, [contenteditable]")) return;
      const fs = Array.from(e.clipboardData?.files ?? []);
      if (fs.length) { e.preventDefault(); add(fs); }
    };
    document.addEventListener("paste", on);
    return () => document.removeEventListener("paste", on);
  });
  const going = f === "all" || f === "you" ? sending : [];
  return (
    <div className={"tabbed docs-drop" + (over ? " over" : "")}
      onDragOver={e => { if (Array.from(e.dataTransfer.types).includes("Files")) { e.preventDefault(); setOver(true); } }}
      onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false); }}
      onDrop={e => { e.preventDefault(); setOver(false); add(Array.from(e.dataTransfer.files)); }}>
      <div className="tab-bar">
        <div className="seg" data-hscroll role="group" aria-label={zh ? "按来源查看文件" : "Show files from"}>
          {chips.map(c => <button key={c.k} type="button" aria-pressed={f === c.k} onClick={() => setF(c.k)}>{t(c.l)}<span>{c.k === "all" ? all.length : all.filter(g => g.head.by === c.k).length}</span></button>)}
        </div>
        <div className="tab-act">
          {all.length > 1 && (
            <Menu kind="listbox" className="shelf-by" buttonClass="sel shelf-by-b" label={zh ? "文件分组方式" : "Group documents by"}
              buttonLabel={(zh ? "分组：" : "Group by: ") + (zh ? SHELF_BY[by].zh : SHELF_BY[by].en)}
              button={<><span className="shelf-by-k">{zh ? "分组" : "Group"}</span><span>{zh ? SHELF_BY[by].zh : SHELF_BY[by].en}</span></>}
              items={choices.map(c => ({ key: c, label: zh ? SHELF_BY[c].zh : SHELF_BY[c].en, picked: c === by, onPick: () => pickBy(c) }))} />
          )}
          {mode !== "demo" && ws.docs.some(d => d.by !== "agent") && <Pill kind="quiet" disabled={busy} onClick={() => ask(b(B("Review my documents: list each license, permit and certificate with its number and expiry, and set up renewal reminders.", "审阅我的文件：列出每项执照、许可和证书的编号与到期日，并设置续期提醒。")))}>{b(B("Review with Placetta", "让快哉审阅"))}</Pill>}
          <button type="button" className="pill ink" onClick={() => input.current?.click()}><I.upload />{t("upload")}</button>
          <input ref={input} type="file" multiple hidden onChange={e => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; add(fs); }} />
        </div>
      </div>
      {!docs.length && !going.length ? <p className="quiet tab-empty">{f === "all" || f === "you" ? (zh ? "还没有文件。点“上传”，或把文件拖到这里。任何语言的文件名都可以。" : "No files yet. Tap Upload, or drop files here. A file's name can be in any language.") : t("empty")}</p>
        : <>
          {going.length > 0 && <div className="files grid">{going.map(s => <SendingCard key={s.id} s={s} />)}</div>}
          {!docs.length ? null
            : by === "none" ? <div className="files grid">{docs.map(card)}</div>
            : <div className="shelves">{shelves.map(s => (
                <section key={s.key} className="shelf" aria-label={b(s.label)}>
                  <h3 className="shelf-h">{b(s.label)}<em>{s.groups.length}</em></h3>
                  <div className="files grid">{s.groups.map(card)}</div>
                </section>
              ))}</div>}
        </>}
      {over && <p className="docs-over" aria-hidden="true">{zh ? "松开即可添加到文件" : "Drop to add to Documents"}</p>}
    </div>
  );
}

/* -------------------------------- deadlines -------------------------------- */

/** The calendar as Deadlines and Home's Dates show it: the stored deadlines, the last day to appeal each denial (counted
 *  by its rule, src/finish.ts scheduleAppeals) and each opening store's opening where its permits put it (src/smart.ts). */
export const calendar = (ws: Workspace, today: string, ev: Evidence) => withOpenings(scheduleAppeals(ws, today), today, ev);

/** The Deadlines tab of Permits. */
export function Deadlines() {
  const { t, b, ws, lang, ask, openApp, busy } = useApp();
  // the opening is the one the store card shows, worked out from the permits (src/smart.ts withOpenings)
  const ev = useEvidence();
  // a renewal the runway above already shows, with who acts and its button, is not listed a second time below (Dec 3)
  const above = useMemo(() => new Set(runway(ws, daysFromNow(0)).map(x => x.id)), [ws]);
  const list = calendar(ws, daysFromNow(0), ev).filter(d => !above.has(d.id)).sort((x, y) => x.date.localeCompare(y.date));
  const months = useMemo(() => {
    const m = new Map<string, typeof list>();
    for (const d of list) { const k = d.date.slice(0, 7); m.set(k, [...(m.get(k) ?? []), d]); }
    return [...m.entries()];
  }, [list]);
  if (!months.length) return <div className="tabbed"><RenewalRunway /><p className="quiet tab-empty">{t("empty")}</p></div>;
  return (
    <div className="tabbed">
      <RenewalRunway />
      {months.map(([k, ds]) => (
        <section key={k} className="sec tl-m">
          <SecHead title={fmtMonth(k + "-01", lang)} />
          <ol className="tray">
            {ds.map(d => {
              const n = daysUntil(d.date);
              const day = new Date(d.date + "T12:00:00");
              return (
                <li key={d.id} className={"row tl k-" + d.kind + (d.kind === "due" || d.kind === "renewal" ? sevOf(n) : "")}>
                  <span className="tl-date"><b>{day.getDate()}</b><small>{day.toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", { weekday: "short" })}</small></span>
                  <span className="tl-body">
                    <b>{b(d.title)}</b>
                    <span><em className="kind">{t(("k_" + d.kind) as Key)}</em>{d.agency && <em>{b(d.agency)}</em>}</span>
                  </span>
                  <span className="tl-act">
                    <em className={"in" + (n <= 7 ? " hot" : "")}>{fmtIn(n, lang)}</em>
                    {d.prompt && d.ask ? <button type="button" className="pill primary sm" disabled={busy} onClick={() => ask(b(d.prompt!))}>{b(d.ask)}</button>
                      : d.app ? <button type="button" className="pill quiet sm" onClick={() => openApp(d.app!)}>{t("open")}</button> : null}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <p className="note">{t("estimates")}</p>
    </div>
  );
}

/* ------------------------------- audit trail ------------------------------- */

/* --------------------------------- updates --------------------------------- */

const UPDATE_KIND: Record<string, { label: { en: string; zh: string }; Icon: () => React.ReactElement }> = {
  deadline: { label: B("Deadline", "截止日期"), Icon: I.deadlines }, renewal: { label: B("Renewal", "续期"), Icon: I.deadlines },
  filing: { label: B("Filing", "申报"), Icon: I.apps }, payment: { label: B("Payment", "付款"), Icon: I.card }, team: { label: B("Team", "团队"), Icon: I.user },
  mail: { label: B("Reply", "回复"), Icon: I.message },
  purchase: { label: B("Purchase", "购买"), Icon: I.card },
  mention: { label: B("Comment", "评论"), Icon: I.message },
};

/** Whether an update leaves the owner something to do. Odelia's own progress (started, submitted, approved by the
 *  agency, what she began this morning) is news with nothing to press; it keeps Open when it has a permit. */
const forOwner = (u: import("./model").UpdateItem): boolean => {
  if (/^(started|weekdone|week|mailed|done|run|payment_ok|refund):/.test(u.key ?? "")) return false;
  if (u.kind === "filing") return /^(Action needed|Returned by the agency)|^(需要您处理|被机构退回)/.test(u.title.en + "\n" + u.title.zh) || /rejected|agency-asks|rfi|needs_you/.test(u.key ?? "");
  return true;
};
/** The one press on a row that needs the owner, said as what it does (it was "Handle it" on every row). */
const ACT_WORD: Record<string, { en: string; zh: string }> = {
  renewal: B("Start the renewal", "开始续办"), deadline: B("Have Odelia do it", "交给 Odelia"), payment: B("Pay it", "去付款"),
  filing: B("See what's needed", "查看需要什么"), mail: B("Read the reply", "查看回复"), mention: B("See the comment", "查看评论"),
  purchase: B("See the purchase", "查看购买"), team: B("Ask Odelia", "问 Odelia"),
};

/** Updates as rows: each one opens the permit or hands it to Odelia. Home shows the latest few; the Updates tab, all. */
function UpdateList({ items }: { items: import("./model").UpdateItem[] }) {
  const { lang } = useApp();
  // under the day's name, as notifications are listed on a phone: Today, Yesterday, the weekday, then the date. One day
  // alone needs no name
  const days: { name: string; items: typeof items }[] = [];
  for (const u of items) { const name = dayGroup(u.at, lang); const last = days[days.length - 1]; if (last?.name === name) last.items.push(u); else days.push({ name, items: [u] }); }
  if (days.length < 2) return <UpdateRows items={items} />;
  return (
    <div className="upd-days">
      {days.map((d, i) => (
        <section key={d.name + i} className="upd-day" aria-label={d.name}>
          <h3 className="upd-dh">{d.name}</h3>
          <UpdateRows items={d.items} clock={i > 0 || d.name !== dayGroup(new Date().toISOString(), lang)} />
        </section>
      ))}
    </div>
  );
}

function UpdateRows({ items, clock }: { items: import("./model").UpdateItem[]; clock?: boolean }) {
  const { b, lang, openApp, ask, ws, cloud } = useApp();
  const canUndo = !!cloud && (cloud.owner || cloud.admin);
  return (
    <ul className="updates">
      {items.map(u => {
        const k = UPDATE_KIND[u.kind] ?? UPDATE_KIND.team, app = u.app ? ws.apps.find(a => a.id === u.app) : undefined;
        return (
          <li key={u.id} className={"upd k-" + u.kind + (u.read ? "" : " unread")}>
            <span className="upd-ic" aria-hidden="true"><k.Icon /></span>
            <div className="upd-tx">
              <p className="upd-t">{b(u.title)}</p>
              {u.body && <p className="upd-b">{b(u.body)}</p>}
              <p className="upd-m"><span>{b(k.label)}</span><span>{clock ? fmtClock(u.at, lang) : fmtAgo(u.at, lang)}</span>{u.times && u.times > 1 && <span>{lang === "zh" ? `共 ${u.times} 次` : `${u.times} times`}</span>}{!u.read && <em>{b(B("New", "新"))}</em>}</p>
            </div>
            <div className="upd-act">
              {app && <button type="button" className="sbtn quiet" onClick={() => openApp(app.id, u.kind === "mention" ? "comments" : undefined)}>{b(B("Open", "打开"))}</button>}
              {u.prompt && forOwner(u) && <button type="button" className="sbtn ink" onClick={() => ask(b(u.prompt!))}>{b(ACT_WORD[u.kind] ?? ACT_WORD.team)}</button>}
              {u.undo && canUndo && <button type="button" className="sbtn warm" onClick={() => void cloud!.undoAsk(u.undo!)}>{b(B("Undo", "撤销"))}</button>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * What is waiting on you, once, each with its one tap (the founder's Updates page, Dec 4: two approvals had made 44
 * notices in 22 days and none could be answered where it was read). The things themselves are shown here, live from the
 * workspace, so the list is always true: approved, and the row is gone. The notices that only repeated them are folded
 * out of the list below (src/notice.ts).
 *
 * A message that passed every check (src/today.ts) is approved right here: who it goes to is on the row, its title opens
 * the whole card, Skip sets it aside unsent (kept as not sent), and the undo window still covers an approval. Two or more go together. "Don't ask again" adds the owner's own
 * Always allow rule for that recipient, the same rule the card offers, so the next one like it never asks. A filing to
 * sign, a payment, a document or anything flagged keeps its own card, one tap away.
 */
function NeedsNow() {
  const { b, lang, ws, busy, approve, openApproval, editWs, cloud, go } = useApp();
  const [going, setGoing] = useState(false);
  // just set aside: shown where they were, with Undo, for 8 seconds (a skip by swipe is as easy to take back as to make)
  const [asides, setAsides] = useState<Approval[]>([]);
  const holds = useHolds();
  const zh = lang === "zh", owner = !cloud || cloud.owner;
  const today = new Date().toISOString().slice(0, 10);
  // approved and in its undo window: it waits at the top of Updates with its countdown and Undo (HeldSends), not here
  // as if still unanswered
  const waiting = ws.approvals.filter(a => !a.auto && !holds.some(h => h.ids.includes(a.id)));
  if (!waiting.length && !asides.length) return null;
  const tap = new Set(oneTap(ws, today, { account: !!cloud, filings: !cloud || cloud.plan === "monthly" }).ids);
  const clean = waiting.filter(a => tap.has(a.id));
  const all = async () => { setGoing(true); try { for (const a of clean) await approve(a.id); } finally { setGoing(false); } };
  const always = async (a: Approval) => { const o = allowOptions(a, ws)[0]; if (!o) return; editWs(addRule({ kind: "allow", action: o.action, target: o.target }, cloud?.email)); await approve(a.id); };
  // Skip: set aside, never sent, and kept as such (a lead stays uncontacted, Odelia doesn't count it as asked)
  const skip = (a: Approval) => {
    editWs(w => audit("you", B("Set it aside: not needed", "已搁置：不需要"), a.title)(setAside(a.id, B("Not needed", "不需要"))(w)));
    setAsides(x => [a, ...x.filter(y => y.id !== a.id)]);
    window.setTimeout(() => setAsides(x => x.filter(y => y.id !== a.id)), 8000);
  };
  const back = (a: Approval) => { editWs(w => audit("you", B("Put it back", "已放回"), a.title)(restoreAside(a.id)(w))); setAsides(x => x.filter(y => y.id !== a.id)); };
  const sends = waiting.filter(a => a.kind === "send").length;
  return (
    <section className="nn" aria-label={zh ? "等您处理" : "Waiting on you"}>
      <header className="nn-h">
        <h2>{!waiting.length ? (zh ? "没有等您处理的事项" : "Nothing is waiting on you") : zh ? `${waiting.length} 项等您处理` : waiting.length === 1 ? "1 thing is waiting on you" : `${waiting.length} things are waiting on you`}</h2>
        {clean.length > 1 && <Pill kind="ink" sm disabled={busy || going} onClick={() => void all()}>{zh ? (clean.length === waiting.length ? "全部批准" : `批准 ${clean.length} 项`) : clean.length === 2 && waiting.length === 2 ? "Approve both" : `Approve ${clean.length}`}</Pill>}
      </header>
      <ul className="nn-l">
        {asides.map(a => (
          <li key={"aside-" + a.id} className="nn-undo" role="status">
            <span>{zh ? "已搁置：" : "Set aside: "}{b(a.title)}</span>
            <button type="button" className="lnk" onClick={() => back(a)}>{zh ? "撤销" : "Undo"}</button>
          </li>
        ))}
        {waiting.map(a => {
          if (!tap.has(a.id) || a.kind !== "send") return <li key={a.id}><NeedRow a={a} compact /></li>;
          const to = a.data?.find(f => f.id === "to")?.value, rule = owner ? allowOptions(a, ws)[0] : undefined;
          return (
            <li key={a.id} className="nn-sw">
            <Swipe right={{ label: zh ? "批准" : "Approve", go: () => void approve(a.id) }} left={{ label: zh ? "跳过" : "Skip", go: () => skip(a) }}>
            <div className="nn-r">
              <span className="nn-tx"><button type="button" className="nn-t" onClick={() => openApproval(a.id)}>{b(a.title)}</button><small>{[to && (zh ? `发给 ${to}` : `To ${to}`), zh ? "无费用" : "No fee", zh ? "已通过全部核对" : "Passed every check"].filter(Boolean).join(zh ? "，" : ", ")}</small></span>
              <span className="nn-act">
                <button type="button" className="lnk" disabled={busy || going} onClick={() => skip(a)}>{zh ? "不需要" : "Skip"}</button>
                {rule && <button type="button" className="lnk" disabled={busy || going} title={b(rule.label)} onClick={() => void always(a)}>{zh ? "始终批准" : "Always approve"}</button>}
                <Pill sm disabled={busy || going} onClick={() => void approve(a.id)}>{zh ? "批准" : "Approve"}</Pill>
              </span>
            </div>
            </Swipe>
            </li>
          );
        })}
      </ul>
      <p className="nn-f">
        <span>{clean.some(a => a.kind === "send") && <span className="nn-swipe">{zh ? "向右滑动批准，向左滑动跳过。" : "Swipe right to approve, left to skip. "}</span>}{zh ? "您批准之前，不会提交、付款或发送任何内容。批准后的短暂时间内仍可撤销。" : "Nothing is filed, paid or sent until you approve. You can undo for a few minutes after."}</span>
        {owner && sends > 0 && !handsOff(ws.controls?.autonomy) && <button type="button" className="lnk" onClick={() => go("settings", "autonomy")}>{zh ? "少问我一些" : "Ask me less"}<I.chevR /></button>}
      </p>
    </section>
  );
}

/** The inbox, the Updates tab of Odelia's page: what changed and what's coming up, found by the daily monitor. */
export function UpdatesPage() {
  const { b, updates, readUpdates, cloud } = useApp();
  const unread = updates.filter(u => !u.read).length;
  // seen once the page has been open a moment
  useEffect(() => { if (!unread) return; const id = setTimeout(readUpdates, 1500); return () => clearTimeout(id); }, [unread, readUpdates]);
  return (
    <div className="tabbed">
      <p className="tab-lede">{b(cloud
        ? B("Placetta checks every morning for filing changes, deadlines and renewals, and emails the owners when something needs them.", "快哉每天早上检查申报进展、截止日期和续期，有需要处理的事项时会发邮件通知所有者。")
        : B("What changed and what's coming up, checked every morning.", "每天早上检查的最新进展和即将到来的事项。"))}</p>
      <HeldSends />
      <NeedsNow />
      {updates.length === 0 ? (
        <div className="empty-up"><p>{b(B("Nothing new. Deadlines, renewals and filing changes show up here as they happen.", "暂无新动态。截止日期、续期和申报进展会在发生时显示在这里。"))}</p></div>
      ) : <UpdateList items={updates} />}
      <Footer />
    </div>
  );
}

/** Activity (Settings): every action by Placetta, you and the agencies, with the time. */
export function AuditTrail() {
  const { t, b, ws, exportAudit } = useApp();
  const [f, setF] = useState<"all" | "agent" | "you" | "agency">("all");
  const rows = ws.audit.filter(a => f === "all" || a.actor === f);
  const chips: { k: typeof f; l: Key }[] = [{ k: "all", l: "f_all" }, { k: "agent", l: "actor_agent" }, { k: "you", l: "actor_you" }, { k: "agency", l: "f_agency" }];
  return (
    <section className="sg embed" id="set-activity" aria-labelledby="set-activity-h">
      <header className="embed-h">
        <div><h2 id="set-activity-h">{t("nav_audit")}</h2><p>{t("au_sub")}</p></div>
        <Pill kind="ink" onClick={exportAudit}>{t("exportCsv")}</Pill>
      </header>
      <div className="seg" role="group">
        {chips.map(c => <button key={c.k} type="button" aria-pressed={f === c.k} onClick={() => setF(c.k)}>{t(c.l)}<span>{c.k === "all" ? ws.audit.length : ws.audit.filter(a => a.actor === c.k).length}</span></button>)}
      </div>
      <div className="table audit-t" role="table">
        <div className="tr th" role="row"><span>{t("au_time")}</span><span>{t("au_who")}</span><span>{t("au_action")}</span><span>{t("au_object")}</span><span>{t("au_detail")}</span></div>
        <div className="tray">
          {rows.map(a => (
            <div key={a.id} className="tr row" role="row">
              <span className="c-time">{fmtStamp(a.at)}</span>
              <span className={"c-who by-" + a.actor}><i aria-hidden="true" />{a.actor === "agency" && a.who ? b(a.who) : t(("actor_" + a.actor) as Key)}</span>
              <span className="c-act">{b(a.action)}</span>
              <span className="c-obj">{b(a.object)}</span>
              <span className="c-det">{a.detail ? b(a.detail) : ""}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------- context --------------------------------- */

function FactRow({ f }: { f: Fact }) {
  const { b, t, editFact, ws, lang } = useApp();
  const [edit, setEdit] = useState(false);
  const [v, setV] = useState("");
  // one-tap fills from the stores' addresses and the same line on the workspace's applications
  const fills = useMemo(() => factSource(ws, f.label.en, lang), [ws, f.label.en, lang]);
  const save = () => { const x = v.trim(); if (x && x !== b(f.value)) editFact(f.id, x); setEdit(false); };
  return (
    <div className="row fact">
      <dt>{b(f.label)}</dt>
      <dd>
        {edit ? (
          <form className="fact-edit" onSubmit={e => { e.preventDefault(); save(); }}>
            <SuggestInput lang={lang} autoFocus value={v} onValue={setV} source={fills} aria-label={b(f.label)} onKeyDown={e => { if (e.key === "Escape") setEdit(false); }} />
            <button type="submit" className="pill ink sm">{t("save")}</button>
            <button type="button" className="pill quiet sm" onClick={() => setEdit(false)}>{t("cancel")}</button>
          </form>
        ) : <span className="fact-v">{/^ein$/i.test(f.label.en) ? b(f.value).replace(/\d(?=(?:\D*\d){4})/g, "•") : b(f.value)}</span>}
      </dd>
      <span className="fact-src">{f.locked ? <><I.lock />{t("alwaysOn")}</> : b(f.source)}</span>
      {!f.locked && !edit && <button type="button" className="icbtn" aria-label={t("edit") + " " + b(f.label)} onClick={() => { setV(b(f.value)); setEdit(true); }}><I.pencil /></button>}
    </div>
  );
}

/** Update the facts from anything pasted, dropped or chosen: an email, a government letter, a Google Doc's text, a
 *  PDF, a photo. It reads as soon as something lands (no button), shows each change as old to new with the words it
 *  came from, and one tap applies them all (Stripe Atlas and Mercury prefill the same way).
 *
 *  A file is read here, in the browser, and shows as its own name with what was found, never as a wall of its text.
 *  What can't be read here (a scan, a photo) goes to Documents by itself and Odelia reads the facts from it; a file
 *  that was read and changes nothing can be handed to her in one tap. Her answer shows on this page.
 *  Lines are read by their labels in English and Chinese (src/intakeParse.ts), and any fact on this page is found by
 *  its own name ("Hours: 10 to 9", "营业时间：10 点到 21 点"). */
function FactImport() {
  const { b, lang, ws, editFact, upload, mode } = useApp();
  const zh = lang === "zh";
  const [text, setText] = useState("");
  const [note, setNote] = useState<Bi | null>(null);
  const [over, setOver] = useState(false);
  const [reading, setReading] = useState<string | null>(null);
  // the files read here: their names, their words, and the files themselves in case Odelia is asked to read them
  const [read, setRead] = useState<{ names: string[]; text: string; files: File[] } | null>(null);
  const pick = useRef<HTMLInputElement>(null);
  const words = read ? read.text : text;
  const got = useMemo(() => (words.trim() ? readPasted(words) : null), [words]);
  const MAP: [keyof Read, RegExp][] = [["legal", /^legal name$/i], ["owner", /^owner$/i], ["address", /^(storefront|address|store address)$/i], ["ein", /^ein$/i], ["website", /^website$/i], ["phone", /^phone$/i], ["email", /^e-?mail$/i]];
  const offers = useMemo(() => {
    if (!got) return [];
    const byKind = MAP.map(([k, re]) => ({ k: k as string, f: ws.facts.find(x => re.test(x.label.en) && !x.locked), v: got[k] }));
    const taken = new Set(byKind.filter(o => o.f).map(o => o.f!.id));
    // every other fact on the page, by its own name at the start of a line, in either language (not the rules for
    // Placetta at the foot of the page: a document's "联系方式：138…" is a phone number, not how to reach the owner)
    const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const byName = ws.facts.filter(f => !f.locked && f.group !== "rules" && !taken.has(f.id)).map(f => {
      const m = new RegExp(`^\\s*(?:${esc(f.label.en)}|${esc(f.label.zh)})\\s*(?:[:：]\\s*|\\s{2,})(.{1,200})$`, "im").exec(words);
      const value = m?.[1].replace(/\s+/g, " ").trim().replace(/[。；;]+$/, "");
      return { k: f.id, f, v: value ? { value, quote: m![0].replace(/\s+/g, " ").trim().slice(0, 140) } : undefined };
    });
    return [...byKind, ...byName].filter(o => o.f && o.v && b(o.f.value) !== o.v.value);
  }, [got, words, ws.facts, lang]);   // eslint-disable-line react-hooks/exhaustive-deps
  // a link to a Google Doc has no words in it: its text has to be pasted, since the doc is private to its owner
  const docLink = !read && /^\s*https?:\/\/docs\.google\.com\/\S+\s*$/.test(text);
  const odelia = mode !== "demo";
  const files = async (fs: File[]) => {
    if (!fs.length) return;
    let all = "";
    const here: File[] = [], unread: File[] = [];
    for (const f of fs) {
      setReading(f.name);
      try {
        if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) { const { pdfText } = await import("./forms/render"); const tx = await pdfText(new Uint8Array(await f.arrayBuffer())); if (tx.trim()) { all += tx + "\n"; here.push(f); } else unread.push(f); }
        else if (/^text\//.test(f.type) || /\.(txt|eml|md|csv)$/i.test(f.name)) { const tx = await f.text(); if (tx.trim()) { all += tx + "\n"; here.push(f); } else unread.push(f); }
        else unread.push(f);
      } catch (e) { console.warn("Business facts: couldn't read", f.name, e); unread.push(f); }   // never silent: "a scan or a photo" once hid a reader that had failed
    }
    setReading(null);
    setText("");
    setRead(here.length ? { names: here.map(f => f.name), text: all.trim(), files: here } : null);
    // A file with no words to read here (a scan, a photo) is never handed back: it goes to Documents itself, and
    // Odelia reads the facts from it. Before 2026-12-03 the note told the person to go and add it there.
    if (unread.length) upload("", "", unread, "facts");
    const names = unread.map(f => f.name).join(zh ? "、" : ", ");
    setNote(unread.length ? (odelia
      ? B(`${names} had no words I could read here (a scan or a photo), so ${unread.length > 1 ? "they are" : "it is"} in Documents now and Odelia is reading ${unread.length > 1 ? "them" : "it"}. Each change shows here.`, `${names} 在这里读不出文字（扫描件或照片），已存入“文件”，Odelia 正在读取。每项改动都会显示在这里。`)
      : B(`${names} had no words I could read here (a scan or a photo), so ${unread.length > 1 ? "they are" : "it is"} in Documents now, where Odelia reads ${unread.length > 1 ? "them" : "it"}.`, `${names} 在这里读不出文字（扫描件或照片），已存入“文件”，由 Odelia 读取。`)) : null);
  };
  // a file that was read here and changes nothing: one tap hands it to Odelia, who reads more than labels
  const hand = () => {
    if (!read) return;
    const names = read.names.join(zh ? "、" : ", ");
    upload("", "", read.files, "facts");
    setRead(null);
    setNote(odelia ? B(`${names} ${read.files.length > 1 ? "are" : "is"} in Documents now and Odelia is reading ${read.files.length > 1 ? "them" : "it"}. Each change shows here.`, `${names} 已存入“文件”，Odelia 正在读取。每项改动都会显示在这里。`)
      : B(`${names} ${read.files.length > 1 ? "are" : "is"} in Documents now.`, `${names} 已存入“文件”。`));
  };
  // paste anywhere on the page, not only in the box
  useEffect(() => {
    const on = (e: ClipboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.closest("input, textarea, [contenteditable]"))) return;
      const fs = Array.from(e.clipboardData?.files ?? []);
      if (fs.length) { e.preventDefault(); void files(fs); return; }
      const tx = e.clipboardData?.getData("text/plain") ?? "";
      if (tx.trim()) { e.preventDefault(); setNote(null); setRead(null); setText(tx); }
    };
    document.addEventListener("paste", on);
    return () => document.removeEventListener("paste", on);
  });
  // a fact read from a file says which file, where the page shows each fact's source
  const from = read ? same(read.names.join(", ").slice(0, 80)) : B("You pasted it", "您粘贴的");
  const apply = (o: (typeof offers)[number]) => editFact(o.f!.id, o.v!.value, from);
  const applyAll = () => { const n = offers.length; offers.forEach(apply); setText(""); setRead(null); setNote(B(`Updated ${n} facts.`, `已更新 ${n} 项资料。`)); };
  // an EIN is shown the way the page shows it everywhere else: its last four digits
  const shown = (k: string, v: string) => (k === "ein" ? v.replace(/\d(?=(?:\D*\d){4})/g, "•") : v);
  return (
    <div className={"fact-imp" + (over ? " over" : "")}
      onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); void files(Array.from(e.dataTransfer.files)); }}>
      {read ? (
        <p className="fi-file"><I.form /><b title={read.names.join(", ")}>{read.names.join(zh ? "、" : ", ")}</b>
          <button type="button" className="icbtn" aria-label={zh ? "移除" : "Remove"} onClick={() => { setRead(null); setNote(null); }}><I.x /></button></p>
      ) : (
        <textarea rows={2} value={text} onChange={e => { setNote(null); setText(e.target.value); }}
          onPaste={e => { const fs = Array.from(e.clipboardData.files); if (fs.length) { e.preventDefault(); void files(fs); } }}
          placeholder={zh ? "粘贴邮件、政府来函或 Google 文档的文字，或把 PDF、照片拖到这里" : "Paste an email, a government letter or a Google Doc's text, or drop a PDF or a photo here"} aria-label={zh ? "粘贴或拖入资料" : "Paste or drop anything"} />
      )}
      <input ref={pick} type="file" hidden multiple accept="application/pdf,text/plain,.eml,.txt,.csv,.md,image/*" onChange={e => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; void files(fs); }} />
      <div className="fact-imp-act" aria-live="polite">
        {offers.length > 1 && <button type="button" className="pill primary sm" onClick={applyAll}>{zh ? `更新这 ${offers.length} 项` : `Update all ${offers.length}`}</button>}
        {!offers.length && !reading && !read && <button type="button" className="lnk" onClick={() => pick.current?.click()}>{zh ? "选择文件" : "Choose a file"}</button>}
        {read && !offers.length && <button type="button" className="pill primary sm" onClick={hand}>{odelia ? (zh ? "让 Odelia 读取" : "Have Odelia read it") : (zh ? "存入文件" : "Keep it in Documents")}</button>}
        {reading ? <small>{zh ? `正在读取 ${reading}` : `Reading ${reading}`}</small>
          : docLink ? <small>{zh ? "这是一个链接，里面没有文字。请打开文档，全选并复制，再粘贴到这里。" : "That's a link, with no words in it. Open the doc, select all, copy, and paste its text here."}</small>
          : read && !offers.length ? <small>{odelia ? (zh ? "已在这里读完，没有发现可更新的资料。Odelia 能读懂的不止是带标签的行。" : "Read here, and no line in it changes a fact. Odelia reads more than labeled lines.") : (zh ? "已在这里读完，没有发现可更新的资料。" : "Read here, and no line in it changes a fact.")}</small>
          : note ? <small>{b(note)}</small>
          : got && !offers.length ? <small>{zh ? "没有可更新的内容。" : "Nothing new to update."}</small>
          : !got ? <small>{zh ? "文字和 PDF 在您的浏览器中读取，不会发送到任何地方。扫描件和照片会存入“文件”，由 Odelia 读取。" : "Words and PDFs are read in your browser and sent nowhere. A scan or a photo goes to Documents for Odelia to read."}</small> : null}
      </div>
      {offers.length > 0 && (
        <ul className="fact-chg" aria-label={zh ? "可更新的资料" : "What would change"}>
          {offers.map(o => (
            <li key={o.k}>
              <span className="fc-tx"><b>{b(o.f!.label)}</b><span><s>{b(o.f!.value)}</s>{shown(o.k, o.v!.value)}</span><small>{zh ? "来自：" : "From: "}{o.k === "ein" ? o.v!.quote.replace(o.v!.value, shown(o.k, o.v!.value)) : o.v!.quote}</small></span>
              <button type="button" className="lnk" onClick={() => apply(o)}>{zh ? "更新" : "Update"}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Business facts (Settings): what Placetta knows about the business, and fills every form from. */
export function ContextPage() {
  const { t, ws } = useApp();
  const groups: FactGroup[] = ["business", "location", "operations", "rules"];
  return (
    <section className="sg embed" id="set-facts" aria-labelledby="set-facts-h">
      <header className="embed-h"><div><h2 id="set-facts-h">{t("nav_context")}</h2><p>{t("cx_sub")}</p></div></header>
      <FactImport />
      {groups.map(g => (
        <section key={g} className="sec">
          <SecHead title={t(("g_" + g) as Key)} />
          <dl className="tray facts">{ws.facts.filter(f => f.group === g).map(f => <FactRow key={f.id} f={f} />)}</dl>
        </section>
      ))}
    </section>
  );
}

/* ------------------------------ find licenses ------------------------------ */

/** Find licenses: reached from the button on Permits (and the chip on Home); it lives at /permits/find. */
export function FindLicenses({ result, live }: { result: { what: string; where: string; hits: LicenseHit[]; country?: string; local?: boolean } | null; live: string | null }) {
  const { t, b, lang, run, busy, openApp, ask, mode, go: nav } = useApp();
  const [what, setWhat] = useState(result?.what ?? "");
  const [where, setWhere] = useState(result?.where ?? "");
  // what kind of business, by its words and NAICS code; where, from the places the registry maps
  const whatSrc = useMemo(() => kindSource(lang), [lang]);
  const whereSrc = useMemo(() => placeSource(lang), [lang]);
  const go = (w = what, p = where) => { const W = w.trim() || b({ en: "Milk tea shop", zh: "奶茶店" }), P = p.trim() || b({ en: "San Jose, CA", zh: "加州圣何塞" }); setWhat(W); setWhere(P); remember("find-what", W); remember("find-where", P); run({ match: { what: W, where: P } }, lang === "zh" ? `查找许可：${W}，${P}` : `Find licenses: ${W} in ${P}`); };
  const examples: [string, string][] = lang === "zh" ? [["奶茶店", "加州圣何塞"], ["奶茶店", "加州弗里蒙特"], ["美发店", "加州奥克兰"]] : [["Milk tea shop", "San Jose, CA"], ["Milk tea shop", "Fremont, CA"], ["Hair salon", "Oakland, CA"]];
  const isFremont = !!result && result.hits.length > 0 && sampleScope(result.where) === "fremont";
  return (
    <div className="page find">
      <a className="back" href={hrefOf("permits")} onClick={e => { if (!plainClick(e)) return; e.preventDefault(); nav("permits"); }}><I.chevR />{t("nav_apps")}</a>
      <PageHead title={t("nav_find")} sub={t("fd_sub")} />
      <form className="matcher" onSubmit={e => { e.preventDefault(); go(); }}>
        <label><span>{t("fd_what")}</span><SuggestInput lang={lang} value={what} onValue={setWhat} source={whatSrc} recent="find-what" placeholder={t("fd_whatPh")} /></label>
        <i aria-hidden="true" />
        <label><span>{t("fd_where")}</span><SuggestInput lang={lang} value={where} onValue={setWhere} source={whereSrc} recent="find-where" placeholder={t("fd_wherePh")} /></label>
        <button type="submit" className="m-go" disabled={busy} aria-label={t("fd_go")}><I.find /></button>
      </form>
      <div className="examples">{examples.map(([w, p]) => <button key={w + p} type="button" disabled={busy} onClick={() => go(w, p)}>{w}, {p}</button>)}</div>

      {!result && !live && (
        <ol className="fd-empty" aria-label={lang === "zh" ? "查询结果包括" : "What you get"}>
          {([[B("Every license, city to federal", "每一项执照，从市级到联邦"), B("In the order the agencies need them, for that business at that address.", "按机构要求的顺序，针对该业务和地址。")],
            [B("The fee and the usual wait", "费用与通常的等待时间"), B("Taken from each agency's own published fees and processing times.", "取自各机构公布的费用与办理时间。")],
            [B("Where to file it", "在哪里提交"), B("A link to the agency's own page, and Odelia can add any of them to your applications.", "附机构官网链接，Odelia 可将任意一项加入您的申请。")]] as [Bi, Bi][]).map(([h, p], i) => (
            <li key={i}><span aria-hidden="true">{i + 1}</span><b>{b(h)}</b><small>{b(p)}</small></li>
          ))}
        </ol>
      )}

      {live && (
        <Working on size="line"><div className="matching" aria-live="polite">
          <ThinkingOrb state="searching" size={20} theme="light" color={INK} aria-label={live} />
          <span>{live}</span>
        </div></Working>
      )}

      {result && !live && (
        <section className="results">
          <div className="sec-h">
            <h2>{result.hits.length ? t("fd_found", { n: result.hits.length }) : t("fd_none")}<span className="for">{result.what}, {result.where}</span></h2>
            {isFremont && <Pill disabled={busy} onClick={() => ask(lang === "zh" ? "在弗里蒙特开第二家店" : "Add a second shop in Fremont")}>{t("fd_addAll")}</Pill>}
          </div>
          {LEVELS.map(l => {
            const hits = result.hits.filter(h => h.level === l);
            if (!hits.length) return null;
            return (
              <div key={l} className="tgroup">
                <p className="tg-h">{t(levelKey(l, result.country))}<span>{hits.length}</span></p>
                <div className="tray hits">
                  {hits.map((h, i) => (
                    <div key={i} className="row hit">
                      <span className="hit-n"><b>{b(h.name)}</b><small>{b(h.agency)}</small><small className="hit-e2">{b(h.est)}</small></span>
                      <span className="hit-f">{b(h.fee)}</span>
                      <span className="hit-e">{b(h.est)}</span>
                      <span className="hit-s">{h.abstain ? <em>{t("fd_confirm")}</em> : h.source.url ? <a href={h.source.url} target="_blank" rel="noopener noreferrer" title={h.source.quote ? `“${h.source.quote}”${h.source.checked ? ` (${t("src_checked")} ${h.source.checked})` : ""}` : undefined}>{h.source.label}<I.ext /></a> : <em>{t("fd_check")}</em>}</span>
                      <span className="hit-a">
                        {h.have ? <button type="button" className="pill quiet sm" onClick={() => openApp(h.have!)}><I.check />{t("fd_have")}</button>
                          : h.carry ? <em className="carry">{t("fd_carry")}</em>
                            : mode !== "demo" ? <button type="button" className="pill primary sm" disabled={busy} onClick={() => ask(lang === "zh" ? `把“${b(h.name)}”（${b(h.agency)}）加入我的申请，并尽量填好` : `Add the ${b(h.name)} (${b(h.agency)}) to my applications and fill what you can`)}><I.plus />{t("fd_add")}</button>
                          : /Statement of Information/.test(h.name.en) ? <button type="button" className="pill primary sm" disabled={busy} onClick={() => ask(lang === "zh" ? "准备信息声明" : "Prepare the Statement of Information")}><I.plus />{t("fd_add")}</button> : null}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {result.hits.length > 0 && <p className="note">{t("estimates")}</p>}
        </section>
      )}
    </div>
  );
}

/* -------------------------------- settings -------------------------------- */
