import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { speakTag } from "./langs";
import { Composer } from "./Composer";
import { useApp } from "./ctx";
import type { FeedItem, Turn } from "./feed";
import type { Bi } from "./model";
import { unlockAudio, type Speaker } from "./hooks";
import { NeedRow } from "./pages";
import { AppArtifact, FileCard, I, Menu, Prose, feeTotal, type MenuItem } from "./ui";
import { preflight } from "./smart";
import { readyToFile } from "./core";
import { formById } from "./forms/registry";
import { money, daysFromNow, fmtAgo } from "./time";
import type { Approval, Workspace } from "./model";
import { FilingLive } from "./FilingLive";
import { WebLive, webPageOf } from "./WebLive";
import { wakeHerBrowser } from "./cloud/api";
import { AgentBot, LiveBot, Working } from "./Bot";
import { OdeliaBrief } from "./OdeliaBrief";
import { taskVerb } from "./tasks";
import { PlanCard } from "./Work";
import { RememberedChips } from "./Remembered";
import { NOT_CHECKED, splitSources, type Cite } from "./sources";
import { LocalHold, useApprovalHold } from "./SendHold";
import { AskSheet } from "./AskPerson";
import { AllowanceNote } from "./Allowance";
import { UndoTurn } from "./UndoTurn";
import { PlanGate } from "./PlanGate";
import { AskFields } from "./AskFields";
import { asksFromText } from "./askParse";
import { FilledCard, WithdrawnRow } from "./FilledForm";
import { planApprovalId } from "./autonomy";
import { shownPrompt } from "./internalPrompt";
import { hasReplay } from "./replay";
import { elapsed, reveal, stepTimes } from "./cloud/runFeed";
import { headline, todos } from "./doNext";
import "./panel-clean.css";
import { lastReply } from "./speech";

/* Less is more (the founder, on this screen): the owner says what they need, Odelia does the permit work, they approve.
   So the panel shows only that: the message box, her reply and live status, the Approve and Upload she asks for, and one
   quiet way to see her work. Everything else sits behind one "…" on her latest finished turn (Listen, the steps,
   Sources, Watch how she did it, Undo what she did, Ask a person), and ⌘K finds each of them (src/CommandBar.tsx sends
   "placetta:odelia" here). */

/** What ⌘K asks the panel to do with her latest turn. */
export type PanelAction = "ask-person" | "undo" | "listen" | "steps" | "sources";
type Poke = { what: PanelAction; n: number };

/** The agent, beside the work (dock), over it on a phone (sheet), or as her own page (page: Odelia, Chat): what it's
 *  doing now, every step with the site it used, and what each run produced. */
export function AgentPanel({ feed, tts, mode, onHide, asked }: {
  feed: FeedItem[]; tts: Speaker; mode: "dock" | "sheet" | "page"; onHide?: () => void; asked: string[];
}) {
  const { t, lang, ws, busy, live, go, say: toast, cloud } = useApp();
  const zh = lang === "zh";
  // her browser takes a minute to wake: it starts when the chat opens, not when a page needs it
  const wsId = cloud?.wsId;
  useEffect(() => { if (wsId) wakeHerBrowser(wsId); }, [wsId]);

  const scroller = useRef<HTMLDivElement>(null);
  const last = feed[feed.length - 1];
  const sig = feed.length + ":" + (last && last.kind === "turn" ? last.steps.length + (last.reply ? "r" : "") : "");
  // to the newest message; one taller than the view opens at its first line, not mid-sentence (panel 9)
  useEffect(() => {
    const el = scroller.current; if (!el) return;
    const lastEl = el.lastElementChild as HTMLElement | null;
    const top = lastEl && lastEl.offsetHeight > el.clientHeight - 40 ? Math.max(0, el.scrollTop + lastEl.getBoundingClientRect().top - el.getBoundingClientRect().top - 24) : el.scrollHeight;
    el.scrollTo({ top, behavior: "smooth" });
  }, [sig]);

  const agencies = ws.connections.filter(c => c.state === "connected" && c.level !== "vault").length;
  const say = useCallback((text: string) => { unlockAudio(); if (tts.speaking === text) tts.stop(); else tts.speak(text, speakTag(lang)); }, [tts, lang]);

  // her latest finished turn: the only one with the "…", and the one ⌘K acts on
  const turns = feed.filter((x): x is Turn => x.kind === "turn");
  const lastTurn = turns[turns.length - 1];
  const latest = lastTurn?.reply && !busy ? lastTurn : undefined;
  const [asking, setAsking] = useState(false);
  const [poke, setPoke] = useState<(Poke & { turn: number }) | null>(null);
  const feedRef = useRef(feed);
  useEffect(() => { feedRef.current = feed; }, [feed]);
  useEffect(() => {
    const on = (e: Event) => {
      const what = (e as CustomEvent<PanelAction>).detail;
      if (what === "ask-person") { setAsking(true); return; }
      const all = feedRef.current.filter((x): x is Turn => x.kind === "turn" && !!x.reply);
      // Undo goes to the newest turn that still has something to put back; the rest to her latest answer
      const target = what === "undo" ? [...all].reverse().find(x => x.reply?.undo && (ws.undo ?? []).some(u => u.id === x.reply!.undo && !u.done)) : all[all.length - 1];
      if (!target) { toast(what === "undo" ? (zh ? "没有可以撤销的操作。" : "Nothing to undo.") : (zh ? "她还没有回答。" : "She hasn't answered yet.")); return; }
      setPoke(p => ({ what, turn: target.id, n: (p?.n ?? 0) + 1 }));
    };
    addEventListener("placetta:odelia", on);
    return () => removeEventListener("placetta:odelia", on);
  }, [ws.undo, toast, zh]);

  // the sample's own first turn (src/feed.ts initialFeed, id 1) says the same in words: it joins the thread with the first message
  const quiet = mode === "page" && !busy && (!feed.length || (feed.length === 1 && feed[0].id === 1));
  return (
    <aside className={"panel " + (mode === "page" ? "full" : mode)} aria-label={t("agentName")}>
      <header className="pn-h">
        <span className="pn-bot"><LiveBot size={44} busy={busy} task={busy && live ? live.state : undefined} label={t("agentName")} interactive /></span>
        <span className="pn-t">
          <b>{t("agentName")}</b>
          {/* the live step shows once, in full, in the thread below; the header only says she's on it */}
          {/* on her page the strip below says it, with more; the header keeps only that she's on it */}
          {(mode !== "page" || busy) && <small>{busy ? <em className="pn-verb">{t("working")}</em> : agencies ? t("idle", { n: agencies }) : t("idleNew")}</small>}
        </span>
        {mode !== "page" && <button type="button" className="pn-work" onClick={() => { go("odelia", "work"); if (mode === "sheet") onHide?.(); }}>{t("nav_work")}</button>}
        {onHide && <button type="button" className="icbtn" onClick={onHide} aria-label={t("close")} title={t("close")}><I.x /></button>}
      </header>

      {/* above the thread, so it stays in view however far the conversation scrolls */}
      {mode === "page" && !quiet && <NowStrip agencies={agencies} />}
      <div className="feed" ref={scroller}>
        {/* nothing said yet: where things stand, what she needs and what she's on, each a press away (src/OdeliaBrief.tsx) */}
        {quiet && <OdeliaBrief />}
        {!quiet && feed.map(m => m.kind === "user" ? <YouLine key={m.id} text={m.text} />
          : m.kind === "memory" ? <Memory key={m.id} text={m.text} />
            : <TurnView key={m.id} m={m} last={m === last} latest={m === latest} speaking={tts.speaking} onSay={say} asked={askedBefore(feed, m)}
                onAskPerson={() => setAsking(true)} poke={poke?.turn === m.id ? poke : undefined} />)}
      </div>
      {asking && <AskSheet context={panelContext(feed)} onClose={() => setAsking(false)} />}

      <div className="pn-dock"><Composer variant="panel" tts={tts} asked={asked} lastReply={lastReply(feed, lang === "zh")} />{mode === "page" && !CLASSIC_STRIP && <p className="pn-never"><I.lock />{lang === "zh" ? "未经您同意，绝不签名、付款或提交。" : "Nothing is signed, paid or submitted without you."}</p>}</div>
    </aside>
  );
}

/** Odelia's page opens on where her work stands, in three plain lines before the thread: what she is doing now, the
 *  last thing she did, and what needs the owner (the same todos() count as Home's badge and "Waiting on you"). Each
 *  opens where it's kept: Work, Activity, the first thing waiting. Facts from the workspace only. */
/** The old three-cell strip (Now, Last done, Needs you) above the thread; off for the one-line version. */
const CLASSIC_STRIP = false as boolean;

function NowStrip({ agencies }: { agencies: number }) {
  const { b, lang, ws, busy, live, go, openApproval, openApp } = useApp();
  const zh = lang === "zh";
  const today = daysFromNow(0);
  const need = todos(ws, today);
  const first = need[0];
  const jobs = (ws.jobs ?? []).filter(j => j.status === "running" && !j.children?.length);
  const withAgency = ws.apps.filter(a => a.status === "review" || a.status === "filing").length;
  const did = ws.audit.find(e => e.actor === "agent");
  const now: { t: string; s: string } = busy && live ? { t: `${b(taskVerb(live.state))}…`, s: b(live.label) }
    : jobs.length ? { t: b(jobs[0].title), s: zh ? (jobs.length > 1 ? `进行中，另有 ${jobs.length - 1} 项` : "进行中") : jobs.length > 1 ? `In progress, and ${jobs.length - 1} more` : (zh ? "进行中" : "In progress") }
    : agencies ? { t: zh ? `跟进 ${agencies} 个机构` : `Watching ${agencies} agencies`, s: withAgency ? (zh ? `${withAgency} 项申请在机构审核中` : `${withAgency} filing${withAgency === 1 ? "" : "s"} with an agency`) : (zh ? "有变化会告诉您" : "She tells you when anything changes") }
    : { t: zh ? "随时为您效劳" : "Ready when you are", s: zh ? "交给她一项任务" : "Give her a task below" };
  const openFirst = () => {
    if (!first) return;
    if (first.kind === "approval") openApproval(first.a.id);
    else if (first.kind === "doc") openApp(first.app.id, "check");
    else go("odelia", "work");
  };
  // the simple page (Muse's "Muse is working", Grok Bot's chat first): one quiet line, the whole line opens her Work
  if (!CLASSIC_STRIP) return (
    <button type="button" className={"now-line" + (busy ? " on" : "")} onClick={() => go("odelia", "work")}>
      <span className="ns-live" aria-hidden="true" /><span className="nl-k">{zh ? "正在做" : "Working on"}</span><span className="nl-t" aria-live="polite">{now.t}</span><I.chevR />
    </button>
  );
  return (
    <section className="now-strip" aria-label={zh ? "Odelia 的工作" : "Odelia's work"}>
      <button type="button" className={"ns-cell ns-now" + (busy ? " on" : "")} onClick={() => go("odelia", "work")}>
        <span className="ns-k"><span className="ns-live" aria-hidden="true" />{zh ? "正在做" : "Now"}</span>
        <b aria-live="polite">{now.t}</b><small>{now.s}</small>
      </button>
      <button type="button" className="ns-cell" onClick={() => go("settings", "activity")} disabled={!did}>
        <span className="ns-k">{zh ? "刚做完" : "Last done"}{did && <time dateTime={did.at}>{fmtAgo(did.at, lang)}</time>}</span>
        <b>{did ? b(did.action) : zh ? "还没有记录" : "Nothing yet"}</b>{did && <small>{b(did.object)}</small>}
      </button>
      <button type="button" className={"ns-cell" + (first ? " ns-need" : "")} onClick={openFirst} disabled={!first}>
        <span className="ns-k">{zh ? "需要您" : "Needs you"}{need.length > 0 && <em>{need.length}</em>}</span>
        <b>{first ? b(headline(first)) : zh ? "没有需要您处理的" : "Nothing needs you"}</b>
        {first && <small>{need.length > 1 ? (zh ? `先做这一项，共 ${need.length} 项` : `First of ${need.length}`) : (zh ? "只有这一项" : "Just this one")}</small>}
      </button>
      <p className="ns-never"><I.lock />{zh ? "未经您同意，绝不签名、声明、付款或提交。" : "Never without you: signing, attesting, paying, submitting."}</p>
    </section>
  );
}

/** The person's turn as they typed it. One the app sent for them when they approved a plan shows nothing: the plan's own
 *  "Approved" row above already says it (src/internalPrompt.ts). */
function YouLine({ text }: { text: string }) {
  const s = shownPrompt(text);
  return s.kind === "line" ? null : <div className="you"><p>{s.text}</p></div>;
}

/** What the person asked right before a run, for the allowance note on a long job. */
const askedBefore = (feed: FeedItem[], m: FeedItem) => { const i = feed.indexOf(m), u = i > 0 ? feed[i - 1] : undefined; return u?.kind === "user" ? u.text : ""; };
/** What goes to a person with "Ask a person" from the panel: the last exchange with Odelia. */
function panelContext(feed: FeedItem[]): Record<string, unknown> {
  const turn = [...feed].reverse().find((x): x is Extract<FeedItem, { kind: "turn" }> => x.kind === "turn" && !!x.reply);
  const asked = turn ? askedBefore(feed, turn) : "";
  return { from: "odelia_panel", ...(asked ? { asked: asked.slice(0, 600) } : {}), ...(turn?.reply ? { last_reply: turn.reply.text.map(x => x.en).join(" ").slice(0, 800) } : {}) };
}

function Memory({ text }: { text: Bi }) {
  const { t, b } = useApp();
  return <p className="mem"><I.spark /><span><b>{t("committed")}</b>{b(text)}</span></p>;
}

const UndoMark = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></svg>;

/** The agent memories this answer drew on, as one quiet line ("Used 2 memories") that opens to each one and why it came
 *  up: what in the request it matched, why it matters, where it came from (ChatGPT's memory Sources under a reply). */
function UsedLine({ items }: { items?: { id: string; text: Bi; why: Bi }[] }) {
  const { b, lang } = useApp();
  const [open, setOpen] = useState(false);
  if (!items?.length) return null;
  const zh = lang === "zh";
  return (
    <div className="kept">
      <button type="button" className="kept-t" aria-expanded={open} onClick={() => setOpen(v => !v)}><I.spark /><span>{zh ? `用到了 ${items.length} 条记忆` : `Used ${items.length} ${items.length === 1 ? "memory" : "memories"}`}</span><i className={open ? "up" : ""} aria-hidden="true"><I.chev /></i></button>
      {open && <div className="kept-b">
        {items.map(x => <p key={x.id} className="mem"><I.spark /><span><b>{b(x.text)}</b><small className="mem-why">{zh ? "为什么想起这条：" : "Why Odelia remembered this: "}{b(x.why)}</small></span></p>)}
        <p className="mem-foot">{zh ? "在设置的助理记忆中可修改或删除。" : "Change or delete any of them in Settings, Agent memory."}</p>
      </div>}
    </div>
  );
}

/** What a run kept, as one quiet line ("Remembered 2 things") that opens to the details, each with its Forget. */
function KeptLine({ memory, remembered, learned }: { memory?: Bi[]; remembered?: { id: string; text: Bi; suggested?: boolean }[]; learned?: Bi[] }) {
  const { b, t, lang, memory: book } = useApp();
  const [open, setOpen] = useState(false);
  const live = book?.items ?? [];
  const kept = (remembered ?? []).filter(c => live.some(x => x.id === c.id));
  const toSave = kept.filter(c => live.find(x => x.id === c.id)?.status === "suggested").length;
  const n = (memory?.length ?? 0) + (learned?.length ?? 0) + kept.length - toSave;
  if (!n && !toSave) return null;
  const zh = lang === "zh";
  const label = zh ? [n ? `记住了 ${n} 件事` : "", toSave ? `${toSave} 件待保存` : ""].filter(Boolean).join("，")
    : [n ? `Remembered ${n} thing${n === 1 ? "" : "s"}` : "", toSave ? `${toSave} to save` : ""].filter(Boolean).join(", ");
  const body: ReactNode = (
    <>
      {memory?.map((x, i) => <Memory key={i} text={x} />)}
      {remembered?.length ? <RememberedChips items={remembered} /> : null}
      {learned?.map((x, i) => <p key={"s" + i} className="mem"><I.spark /><span><b>{t("learned")}</b>{b(x)}</span></p>)}
    </>
  );
  return (
    <div className="kept">
      <button type="button" className="kept-t" aria-expanded={open} onClick={() => setOpen(v => !v)}><I.spark /><span>{label}</span><i className={open ? "up" : ""} aria-hidden="true"><I.chev /></i></button>
      {open && <div className="kept-b">{body}</div>}
    </div>
  );
}

/** The clock, ticking each second while on (the live elapsed time, as Claude Code shows it while it works). */
function useNow(on: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [on]);
  return now;
}

/** The words so far, revealed as an even flow between the server's 300 ms saves (src/cloud/runFeed.ts, reveal). */
function useSmooth(text: string | undefined): string {
  const [shown, setShown] = useState(text ?? "");
  const cur = useRef(shown);
  useEffect(() => {
    const target = text ?? "";
    const reduced = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !target || typeof requestAnimationFrame === "undefined") { cur.current = target; setShown(target); return; }
    let last = performance.now(), raf = 0;
    const tick = (t: number) => {
      const next = reveal(cur.current, target, t - last);
      last = t;
      if (next !== cur.current) { cur.current = next; setShown(next); }
      if (next.length < target.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);
  return shown;
}

/** One run: a quiet log of the steps, then the answer and whatever it produced. */
export function TurnView({ m, last, latest, speaking, onSay, asked, onAskPerson, poke }: {
  m: Turn; last: boolean; latest: boolean; speaking: string | null; onSay: (text: string) => void; asked: string; onAskPerson: () => void; poke?: Poke;
}) {
  const { b, t, lang, ws, busy, run, go, cloud, openReplay } = useApp();
  const [show, setShow] = useState(false);
  const [showSources, setShowSources] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const foot = useRef<HTMLDivElement>(null);
  const live = !m.reply;
  const r = m.reply;
  const said = r ? r.text.map(b).join(" ") : "";
  // what she needs from you: her ask_owner fields, or, when she wrote the list in her reply instead, that list turned
  // into fields and taken out of the text (src/askParse.ts), so the questions show once, as fields
  const parsedAsks = r && !r.asks?.length ? r.text.map(p => asksFromText(splitSources(b(p))[0])).find(x => !!x) ?? null : null;
  const asks = r?.asks?.length ? r.asks : parsedAsks?.asks;
  const pending = (r?.approvals ?? []).filter(id => ws.approvals.some(a => a.id === id));
  const done = (r?.approvals ?? []).filter(id => !pending.includes(id) && ws.closed.some(a => a.id === id));
  // filings that passed every check go out together from one card; anything flagged, unsigned or not a filing stays its own row
  const group = pending.filter(id => batchable(ws, ws.approvals.find(a => a.id === id)!, !!cloud));
  const rows = group.length > 1 ? pending.filter(id => !group.includes(id)) : pending;
  const asking = pending.some(id => ws.approvals.find(a => a.id === id)?.kind !== "upload");
  const covered = new Set([...pending, ...done].map(id => (ws.approvals.find(a => a.id === id) ?? ws.closed.find(a => a.id === id))?.app).filter(Boolean));
  const filed = r?.filed ?? [];
  const cur = live ? m.steps[m.active] : undefined;
  const web = last ? webPageOf(m.steps) : null;
  // live: the time since she started, and how long each step took (the current one ticking)
  const now = useNow(live);
  const t0 = Date.parse(m.at);
  const sinceStart = live && Number.isFinite(t0) && now >= t0 ? elapsed(now - t0, lang === "zh") : "";
  const took = stepTimes(m.steps, now, live);
  const draft = useSmooth(live ? m.draft : undefined);
  // the plan this run kept: the job it last updated
  const plan = !last ? undefined : (ws.jobs ?? []).filter(j => j.updated >= m.at).sort((x, y) => y.updated.localeCompare(x.updated))[0];
  // the one approval a waiting plan needs goes inside the plan's card, not as a second card under it
  const planAp = plan && plan.status === "waiting" && rows.length === 1 ? ws.approvals.find(a => a.id === rows[0] && a.kind !== "upload" && a.kind !== "pay" && a.id !== planApprovalId(plan.id)) : undefined;
  const zh = lang === "zh";
  const undoPt = r?.undo ? (ws.undo ?? []).find(x => x.id === r.undo) : undefined;
  const hasSources = !!r && (!!r.sources?.length || !!splitSources(said)[1]);
  // ⌘K (src/CommandBar.tsx) asked for one of the things behind the "…"
  useEffect(() => {
    if (!poke) return;
    if (poke.what === "listen" && said) onSay(said);
    if (poke.what === "steps") setShow(true);
    if (poke.what === "sources") setShowSources(true);
    if (poke.what === "undo") setUndoing(true);
    setTimeout(() => foot.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poke?.n]);
  const more: MenuItem[] = !latest || !r ? [] : [
    ...(said ? [{ key: "listen", label: speaking === said ? t("stopListen") : t("listen"), icon: speaking === said ? <I.stopSq /> : <I.speaker />, onPick: () => onSay(said) }] : []),
    ...(m.steps.length ? [{ key: "steps", label: show ? (zh ? "收起步骤" : "Hide the steps") : (zh ? `查看 ${m.steps.length} 个步骤` : (m.steps.length === 1 ? "Show the step" : `Show the ${m.steps.length} steps`)), icon: <I.chev />, onPick: () => setShow(s => !s) }] : []),
    ...(hasSources ? [{ key: "sources", label: showSources ? (zh ? "收起来源" : "Hide sources") : (zh ? "来源" : "Sources"), icon: <I.ext />, onPick: () => setShowSources(s => !s) }] : []),
    ...(plan && hasReplay(ws, plan) ? [{ key: "watch", label: zh ? "看她是怎么做的" : "Watch how she did it", icon: <I.play />, onPick: () => openReplay(plan.id) }] : []),
    ...(undoPt && !undoPt.done ? [{ key: "undo", label: zh ? "撤销她这次的操作" : "Undo what she did", icon: <UndoMark />, disabled: busy, onPick: () => setUndoing(true) }] : []),
    { key: "person", label: zh ? "找真人" : "Ask a person", icon: <I.user />, onPick: onAskPerson },
  ];
  return (
    <div className="turn">
      <div className={"work-hd" + (!live && asking ? " wait" : "")}>
        {live && cur ? <LiveBot task={cur.state} size={26} label={b(cur.label)} solo />
          : !live && asking ? <span className="wico"><I.pause /></span> : <span className="spark"><I.spark /></span>}
        {live && cur
          ? <span className="wh-now" aria-live="polite"><b>{b(taskVerb(cur.state))}…</b>{m.steps.length > 0 ? <span className="sr">{b(cur.label)}</span> : <small>{b(cur.label)}</small>}</span>
          : <span>{live ? t("working") : asking ? t("waitingYou") : m.ms ? t("workedFor", { s: Math.max(1, Math.round(m.ms / 1000)) }) : fmtAgo(m.at, lang)}</span>}
        {sinceStart && <span className="wh-time" aria-label={lang === "zh" ? `已用时 ${sinceStart}` : `Working for ${sinceStart}`}>{sinceStart}</span>}
      </div>
      {(live || show) && m.steps.length > 0 && (
        <Working on={live} size="sm">
        <ol className={"steps" + (live ? " live" : "")}>
          {m.steps.map((s, i) => {
            const st = live ? (i < m.active ? "done" : i === m.active ? "now" : "next") : "done";
            return (
              <li key={i} className={st}>
                <i aria-hidden="true" />
                <span>{b(s.label)}{st === "now" ? "…" : ""}{s.tool && <em>{s.tool}</em>}</span>
                {took[i] != null && (st === "now" || took[i]! >= 1000) && <small className="st-t">{elapsed(took[i]!, lang === "zh")}</small>}
              </li>
            );
          })}
        </ol>
        </Working>
      )}
      {/* the page she has open in her own browser, live: yours with one press (src/WebLive.tsx) */}
      {last && web && <WebLive key={web.session} page={web} live={live} doing={live && cur ? b(cur.label) : undefined} />}
      {live && last && <AllowanceNote asked={asked} />}
      {/* while she works, the plan leads; once she has answered, her words come first, then the task, then what she
          needs from you (message, task, action) */}
      {live && plan && <PlanCard job={plan} compact />}
      {live && plan && <PlanGate job={plan} />}
      {live && draft && <p className="drafting" aria-live="polite">{draft}</p>}
      {r && (
        <div className="answer"><span className="ans-bot" aria-hidden="true"><AgentBot size={24} interactive={false} /></span>
          {r.text.map((p, i) => { const raw = splitSources(b(p))[0], hit = parsedAsks && asksFromText(raw), body = hit ? hit.text : raw; return body ? <Prose key={i} text={body} cites={i === r.text.length - 1 ? r.sources : undefined} /> : null; })}
          {r.chain && <ol className="chain">{r.chain.map((c, i) => <li key={i}>{b(c)}</li>)}</ol>}
          {asks && asks.length > 0 && <AskFields asks={asks} turn={m.id} />}
          {plan && <PlanCard job={plan} compact approve={planAp} />}
          {plan && <PlanGate job={plan} />}
          {filed.map(id => <FilingLive key={id} app={id} />)}
          {(r.apps?.some(id => !covered.has(id) && !filed.includes(id)) || (r.files?.length && !filed.length)) ? (
            <div className="made">
              {r.apps?.filter(id => !covered.has(id) && !filed.includes(id)).map(id => { const a = ws.apps.find(x => x.id === id); return a ? <AppArtifact key={id} a={a} /> : null; })}
              {!filed.length && r.files?.map(id => { const d = ws.docs.find(x => x.id === id); return d ? <FileCard key={id} d={d} compact /> : null; })}
            </div>
          ) : null}
          {r.table && r.table.rows.length > 0 && (
            <figure className="gtable">
              <figcaption>{b(r.table.title)}</figcaption>
              <div className="gt-scroll"><table>
                <thead><tr>{r.table.columns.map((c, i) => <th key={i} scope="col">{b(c)}</th>)}</tr></thead>
                <tbody>{r.table.rows.map((row, i) => <tr key={i}>{row.map((c, j) => { const q = r.table?.cite?.[i]?.[j]; return <td key={j}><span className="cv">{c}</span>{q && <q className="cite">{q}</q>}</td>; })}</tr>)}</tbody>
              </table></div>
            </figure>
          )}
          {group.length > 1 && <ApproveGroup ids={group} />}
          {rows.filter(id => !(plan && id === planApprovalId(plan.id)) && id !== planAp?.id).map(id => { const a = ws.approvals.find(x => x.id === id)!; return <NeedRow key={id} a={a} compact />; })}
          {/* the agency's forms this run filled again: each opens the filled form on its application */}
          {r.forms?.map(n => <FilledCard key={n.app + n.version} n={n} />)}
          {done.map(id => { const a = ws.closed.find(x => x.id === id)!; return a.withdrawn ? <WithdrawnRow key={id} a={a} /> : <p key={id} className="resolved"><span className="ok-dot"><I.check /></span><span>{b(a.title)}</span><em>{t("approvedIt")}</em></p>; })}
          <UsedLine items={r.recalled} />
          <KeptLine memory={r.memory} remembered={r.remembered} learned={r.skills} />
          {showSources && <SourcesRow said={said} links={r.sources} />}
          {!!r.go?.length && <p className="t-go">{r.go.map((g, i) => <a key={g.url} className={"pill sm " + (i ? "quiet" : "ink")} href={g.url} target="_blank" rel="noopener" data-track="chat_go">{b(g.label)}</a>)}</p>}
          {last && r.matches && <button type="button" className="pill quiet" onClick={() => go("find")}>{b({ en: "Open the results", zh: "查看结果" })}</button>}
          {last && r.next && <button type="button" className="pill primary sm" disabled={busy} onClick={() => run(r.next!.req, b(r.next!.label))}><span>{b(r.next.label)}</span><i aria-hidden="true"><I.arrow /></i></button>}
          {r.undo && <UndoTurn id={r.undo} open={undoing} onClose={() => setUndoing(false)} />}
          {more.length > 0 && (
            <div className="t-foot" ref={foot}>
              <Menu className="t-more-wrap" buttonClass="t-more" label={zh ? "详情" : "Details"} buttonLabel={zh ? "这条回复的详情" : "Details for this answer"}
                // a word, not three dots: the dots under a finished answer read as her still typing (panel 3, all three reviewers)
                button={<><span>{zh ? "详情" : "Details"}</span><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></>} items={more} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Where the answer came from (src/sources.ts): the Sources line the reply ends with, shown as links where there's a
 *  page; the plain note when it states a rule nothing was checked against; the cited pages of an older reply otherwise. */
function SourcesRow({ said, links }: { said: string; links?: Cite[] }) {
  const { b } = useApp();
  const line = splitSources(said)[1];
  if (line === NOT_CHECKED.en || line === NOT_CHECKED.zh) return <p className="sources unchecked"><span>{line}</span></p>;
  const named = line ? line.replace(/^(Sources: |来源：)/, "").split(/, |、/) : [];
  if (!links?.length && !named.length) return null;
  const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
  // a name in the line with no page behind it (a document, an email) shows as plain text
  const plain = named.filter(n => !(links ?? []).some(x => n.startsWith(x.title)));
  return (
    <p className="sources"><span>{b({ en: "Sources", zh: "来源" })}</span>
      {/* numbered as in the text above, so a number there is the link here */}
      {(links ?? []).map((x, i) => <a key={x.url} href={x.url} target="_blank" rel="noreferrer" title={x.quote ? `“${x.quote}”` : x.url}><b className="sn">{i + 1}</b>{line ? x.title : host(x.url)}{line && x.title !== host(x.url) && <small>{host(x.url)}</small>}</a>)}
      {plain.map(n => <em key={n}>{n}</em>)}
    </p>
  );
}

/** A filing that can go out with others from one tap: complete, nothing the second look flags, no signature to draw. */
function batchable(w: Workspace, a: Approval | undefined, account: boolean): boolean {
  if (!a || a.kind !== "file" || a.second) return false;   // two owners under a business rule: one at a time
  const app = w.apps.find(x => x.id === a.app);
  if (!app || !readyToFile(app)) return false;
  const off = app.official ? formById(app.official) : undefined;
  if (account && off?.sign && off.esign) return false;
  const pf = preflight(w, a, daysFromNow(0));
  return !pf.errors.length && !pf.warnings.length;
}

/** Everything that's ready, approved with one tap. Each filing still named, with its agency, its fee and what was checked. */
function ApproveGroup({ ids }: { ids: string[] }) {
  const { b, lang, ws, busy, approveAll, openApproval, cloud } = useApp();
  const [going, setGoing] = useState(false);
  const zh = lang === "zh";
  const list = ids.map(id => ws.approvals.find(a => a.id === id)!).filter(Boolean);
  const apps = list.map(a => ws.apps.find(x => x.id === a.app));
  const total = apps.reduce((n, a) => n + (a ? feeTotal(a) : 0), 0);
  const tbd = apps.some(a => a?.fees.some(f => f.tbd));
  const n = list.length;
  const hold = useApprovalHold(ids[0]);   // the undo window: approved together, not sent yet
  const go = () => { setGoing(true); approveAll(ids); };
  return (
    <div className="agroup" role="group" aria-label={zh ? `${n} 项可以提交` : `${n} ready to file`}>
      <div className="ag-h">
        <b>{zh ? `${n} 项可以提交` : `${n} ready to file`}</b>
        <span>{total ? (zh ? `机构费用共 ${money(total)}${tbd ? "起" : ""}` : `${money(total)}${tbd ? "+" : ""} in agency fees`) : (zh ? "均无费用" : "No fees")}</span>
      </div>
      <ul>
        {list.map((a, i) => {
          const app = apps[i], fee = app ? feeTotal(app) : 0, answers = app?.fields.filter(f => f.value).length ?? 0, docs = app?.checklist.filter(c => c.state === "done").length ?? 0;
          return (
            <li key={a.id}>
              <span className="ag-ok" aria-hidden="true"><I.check /></span>
              <span className="ag-tx">
                <b>{b(a.title)}</b>
                <small>{[a.agency && b(a.agency), fee ? money(fee, app?.currency) : (zh ? "无费用" : "No fee"),
                  zh ? `已核对 ${answers} 项回答${docs ? `和 ${docs} 份文件` : ""}` : `${answers} answer${answers === 1 ? "" : "s"}${docs ? ` and ${docs} document${docs === 1 ? "" : "s"}` : ""} checked`].filter(Boolean).join(zh ? "，" : ", ")}</small>
              </span>
              <button type="button" className="ag-open" onClick={() => openApproval(a.id)}>{zh ? "查看" : "Review"}<I.chevR /></button>
            </li>
          );
        })}
      </ul>
      <div className="ag-f">
        <small>{cloud ? (zh ? "点按之前不会提交任何内容。机构费用由您直接支付给机构。" : "Nothing goes out until you tap. Agency fees are paid to the agency.") : (zh ? "点按之前不会提交任何内容。" : "Nothing goes out until you tap.")}</small>
        {hold ? <LocalHold hold={hold} compact /> : <button type="button" className="pill ink sm" disabled={busy || going} onClick={go}><I.check />{zh ? (n === 2 ? "两项都批准" : `全部批准 ${n} 项`) : n === 2 ? "Approve both" : `Approve all ${n}`}</button>}
      </div>
    </div>
  );
}
