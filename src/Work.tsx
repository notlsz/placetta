import { useRef, useState } from "react";
import { useApp } from "./ctx";
import { B, type Bi } from "./bi";
import { fmtAgo, fmtDay } from "./time";
import { I, Menu } from "./ui";
import { openSettings } from "./Settings";
import { LocalHold, useApprovalHold } from "./SendHold";
import { awayWait, cadence, continuePrompt, family, nextAction, nextRun, progress, proven, storeOf, type Job, type Routine } from "./jobs";
import { reportLines } from "./finish";
import { PREVIEW } from "./cloud/api";
import { toolbox } from "./jobs";
import { hasReplay } from "./replay";
import { AgentBot, StoreBot } from "./Bot";
import type { Approval, Store, Workspace } from "./model";
import { AskPerson, jobContext } from "./AskPerson";
import { AssignPicker, CommentsButton } from "./Comments";

/* Work: everything Odelia is on, run like an engineer's tickets, and grouped the way the business is: each store has
   its own bot working that store's jobs, and Odelia coordinates whatever spans stores, like a chief of staff over a
   team. Each job shows its plan and where it stands; what she needs from you comes first in every group; what you gave
   her while she was busy waits in order; routines repeat on schedule. Every job can be watched back, moment by moment. */

const today = () => new Date().toISOString().slice(0, 10);
const open = (j: Job) => j.status !== "done" && j.status !== "stopped";
const ORDER: Record<string, number> = { waiting: 0, running: 1, away: 2, queued: 3, done: 4, stopped: 5 };
/** A job's place in its group: what needs the person first, then what's moving, then what's with the agency. */
const rank = (j: Job) => ORDER[awayWait(j) ? "away" : j.status] ?? 6;
const byNeed = (a: Job, b: Job) => rank(a) - rank(b) || b.updated.localeCompare(a.updated);
/** "With the agency" or "With Placetta's team": a job waiting on a filing, not on the person. */
const awayLabel = (j: Job): Bi => (j.on === "team" ? B("With Placetta's team", "快哉团队办理中") : B("With the agency", "机构办理中"));
/** A job that's waiting, in the words its card shows: on the person, or on the agency. */
const needsYou = (j: Job) => j.status === "waiting" && !awayWait(j);

/** Where one store's part of a split job stands, in a word or two. */
function partState(k: Job): { key: string; label: Bi } {
  if (k.status === "queued") return { key: "queued", label: B("Waiting its turn", "排队中") };
  if (k.status === "running") return { key: "running", label: B("Working", "进行中") };
  if (awayWait(k)) return { key: "away", label: awayLabel(k) };
  if (k.status === "waiting") return { key: "waiting", label: B("Needs you", "需要您") };
  if (k.status === "stopped") return { key: "stopped", label: B("Stopped", "已停止") };
  return proven(k) ? { key: "done", label: B("Done and checked", "已完成并通过检查") } : { key: "unchecked", label: B("Done, not checked yet", "已完成，待检查") };
}

/** "Watch how she did it": opens the job's replay, when it has one. */
export function WatchLink({ job }: { job: Job }) {
  const { lang, ws, openReplay } = useApp();
  if (!hasReplay(ws, job)) return null;
  return <button type="button" className="lnk watch" onClick={() => openReplay(job.id)}><I.play />{lang === "zh" ? "看她是怎么做的" : "Watch how she did it"}</button>;
}

/** One job's plan: the steps in order, the next one marked, done ones ticked. */
/** actions: show the one button that moves the job now even on a compact card (Home, Needs you). */
export function PlanCard({ job, compact, actions, approve }: { job: Job; compact?: boolean; actions?: boolean; approve?: Approval }) {
  const { b, lang, ws, openApp } = useApp();
  const p = progress(job), next = job.steps.findIndex(s => !s.done);
  const zh = lang === "zh";
  const state = awayWait(job) ? awayLabel(job) : job.status === "waiting" ? B("Needs you", "需要您") : job.status === "done" ? B("Done", "已完成") : job.status === "stopped" ? B("Stopped", "已停止") : job.status === "queued" ? B("Waiting its turn", "排队中") : B("In progress", "进行中");
  const parent = job.parent ? (ws.jobs ?? []).find(j => j.id === job.parent) : undefined;
  // The Work tab's card at rest (Dec 2): the step it is on and the one button that moves it. Everything else (the other
  // steps, stop, ask a person, how she checks, who has it, comments, the replay) opens with Details. A compact card
  // (Home, chat) is unchanged.
  const [more, setMore] = useState(false);
  const full = compact || more;
  return (
    <section className={"job " + job.status + (compact ? " compact" : "") + (!full ? " rest" : "")} aria-label={b(job.title)}>
      <header>
        <span className="job-t"><b>{b(job.title)}</b><small>{zh ? `${p.done}/${p.all} 步，${fmtAgo(job.updated, lang)}更新` : `${p.done} of ${p.all} steps, updated ${fmtAgo(job.updated, lang).replace(/^Just/, "just")}`}</small></span>
        <em className={"job-s " + (awayWait(job) ? "away" : job.status)}>{b(state)}</em>
      </header>
      {parent && !compact && <p className="job-from">{zh ? `属于“${parent.title.zh || parent.title.en}”，由 Odelia 统筹` : `Part of “${parent.title.en}”, which Odelia coordinates`}</p>}
      {/* one segment a step, the same bar as Home and Stores (panels 3 and 7) */}
      <span className="job-bar segs" aria-hidden="true">{Array.from({ length: Math.max(p.all, 1) }, (_, i) => <i key={i} className={i < p.done ? "done" : ""} />)}</span>
      <ol className="job-steps">
        {job.steps.map((s, i) => (!full && i !== next && next >= 0 ? null :
          <li key={i} className={s.done ? "done" : i === next && job.status !== "stopped" ? "now" : ""}>
            <span className="tick" aria-hidden="true">{s.done ? <I.check /> : <em>{i + 1}</em>}</span>
            <span>{b(s.title)}</span>
          </li>)
        )}
      </ol>
      {job.status === "waiting" && job.waiting && !approve && <p className={"job-need" + (awayWait(job) ? " away" : "")}><b>{awayWait(job) ? (zh ? "进度：" : "Where it is: ") : zh ? "需要：" : "Needs: "}</b>{b(job.waiting)}</p>}
      {job.status === "done" && <DoneReport job={job} compact={compact} />}
      {(!compact || actions) && <JobActions job={job} rest={!full} />}
      {full && (needsYou(job) || (job.checked && job.checked.passed < job.checked.of && !awayWait(job))) && <AskPerson context={() => jobContext(job)} />}
      {full && <Harness job={job} compact={compact} />}
      {approve && <PlanApprove a={approve} />}
      {!compact && <button type="button" className="lnk job-more" aria-expanded={more} onClick={() => setMore(v => !v)}>{more ? (zh ? "收起" : "Less") : (zh ? "详情" : "Details")}</button>}
      {!compact && more && job.apps?.length ? (
        <p className="job-apps">{job.apps.map(id => { const a = ws.apps.find(x => x.id === id); return a ? <button key={id} type="button" className="lnk" onClick={() => openApp(id)}>{b(a.name)}</button> : null; })}</p>
      ) : null}
      {(compact ? hasReplay(ws, job) : more) && <div className="job-foot"><WatchLink job={job} />
        {/* Team review: who has this job, and its comments */}
        {!compact && <span className="job-team"><AssignPicker item={{ kind: "job", id: job.id }} title={job.title} compact /><CommentsButton item={{ kind: "job", id: job.id }} title={job.title} label /></span>}</div>}
    </section>
  );
}

/** The chief of staff's row: a job Odelia split across stores, with each store's bot and where its part stands. The
 *  job is done only when every store's part is done and checked. compact: Home's version, one line per store. */
export function ChiefRow({ job, compact }: { job: Job; compact?: boolean }) {
  const { b, lang, ws, busy, ask, stopJob } = useApp();
  const zh = lang === "zh";
  const f = family(ws, job);
  const act = nextAction(ws, job);
  const state = job.status === "done" ? B("Done", "已完成") : job.status === "stopped" ? B("Stopped", "已停止") : awayWait(job) ? awayLabel(job) : job.status === "waiting" ? B("Needs you", "需要您") : B("In progress", "进行中");
  const name = (k: Job): Bi => storeOf(ws.stores, k)?.name ?? k.title;
  return (
    <section className={"cos " + job.status + (compact ? " compact" : "")} aria-label={b(job.title)}>
      <header className="cos-h">
        <span className="cos-bot" aria-hidden="true"><AgentBot size={compact ? 30 : 38} busy={f.working > 0} interactive={false} /></span>
        <span className="cos-t">
          <small>{zh ? `Odelia 统筹 ${f.all} 家门店` : `Odelia, coordinating ${f.all} store${f.all === 1 ? "" : "s"}`}</small>
          <b>{b(job.title)}</b>
        </span>
        <em className={"job-s " + (awayWait(job) ? "away" : job.status)}>{b(state)}</em>
      </header>
      <div className="cos-prog">
        <span className="job-bar" aria-hidden="true"><i style={{ width: `${f.all ? (100 * f.done) / f.all : 0}%` }} /></span>
        <span className="cos-n">{zh ? `${f.all} 家门店中 ${f.done} 家已完成` : `${f.done} of ${f.all} stores done`}</span>
      </div>
      <ul className="cos-kids">
        {f.kids.map(k => {
          const s = partState(k), p = progress(k);
          return (
            <li key={k.id} className={"cos-kid " + s.key}>
              <span className="kid-bot" aria-hidden="true"><StoreBot id={k.store ?? k.id} size={compact ? 22 : 28} label={b(name(k))} busy={k.status === "running"} /></span>
              <span className="kid-tx">
                <b>{b(name(k))}</b>
                {!compact && <small>{k.status === "waiting" && k.waiting ? b(k.waiting) : zh ? `已完成 ${p.done}/${p.all} 步` : `${p.done} of ${p.all} steps`}</small>}
              </span>
              <em className={"kid-s " + s.key}>{b(s.label)}</em>
            </li>
          );
        })}
      </ul>
      {!compact && (
        <div className="job-act">
          {act?.who === "odelia" && <button type="button" className="sbtn ink" disabled={busy} onClick={() => ask(continuePrompt(job, lang))}><I.spark />{zh ? "让 Odelia 写汇总" : "Have Odelia write the summary"}</button>}
          <WatchLink job={job} />
          {open(job) && <button type="button" className="lnk quiet" onClick={() => stopJob(job.id)}>{zh ? "停止所有门店的这项工作" : "Stop it at every store"}</button>}
        </div>
      )}
      {compact && <div className="job-foot"><WatchLink job={job} /></div>}
    </section>
  );
}

/** One store's group: its bot, and the jobs it's working there, what needs you first. */
function StoreGroup({ store, jobs }: { store?: Store; jobs: Job[] }) {
  const { b, lang } = useApp();
  const zh = lang === "zh";
  const needs = jobs.filter(needsYou).length, working = jobs.filter(j => j.status === "running").length, queued = jobs.filter(j => j.status === "queued").length;
  const line = [needs ? (zh ? `${needs} 项需要您` : `${needs} need${needs === 1 ? "s" : ""} you`) : "", working ? (zh ? `${working} 项进行中` : `${working} working`) : "", queued ? (zh ? `${queued} 项排队中` : `${queued} waiting their turn`) : ""].filter(Boolean).join(zh ? "，" : ", ");
  const title = store ? b(store.name) : zh ? "整个企业" : "Whole business";
  return (
    <section className="sec bot-group" aria-label={title}>
      <div className="sec-h bot-h">
        <h2>
          <span className="bot-ico" aria-hidden="true">{store ? <StoreBot id={store.id} size={30} label={title} busy={working > 0} /> : <AgentBot size={30} busy={working > 0} interactive={false} />}</span>
          <span className="bot-name"><span>{title}</span><small>{store ? (zh ? "这家店的助手" : "This store's bot") : (zh ? "Odelia 本人" : "Odelia herself")}{line ? (zh ? `：${line}` : `: ${line}`) : ""}</small></span>
        </h2>
      </div>
      {jobs.map(j => <PlanCard key={j.id} job={j} />)}
    </section>
  );
}

/** The open jobs, grouped by store, groups that need you first. Jobs that span stores (and their parts) aren't here:
 *  the chief of staff's rows carry them, and each part shows under its own store. */
function groupsOf(ws: Workspace, jobs: Job[]) {
  const stores = ws.stores ?? [];
  const groups = stores.map(s => ({ store: s as Store | undefined, jobs: jobs.filter(j => !j.children?.length && storeOf(stores, j)?.id === s.id).sort(byNeed) }));
  groups.push({ store: undefined, jobs: jobs.filter(j => !j.children?.length && !storeOf(stores, j)).sort(byNeed) });
  return groups.filter(g => g.jobs.length).sort((x, y) => Number(y.jobs.some(needsYou)) - Number(x.jobs.some(needsYou)));
}

/** The one thing that moves this job forward now: your upload, your approval, or Odelia carrying on. Nothing here
 *  ticks a step by hand; steps tick when the workspace shows the work (src/jobs.ts, reconcile). */
/** rest: the card is at rest, so only the button that moves the job shows; Stop opens with Details. */
export function JobActions({ job, rest }: { job: Job; rest?: boolean }) {
  const { lang, ws, busy, ask, upload, openApproval, openApp, stopJob, cloud } = useApp();
  const zh = lang === "zh";
  const pick = useRef<HTMLInputElement>(null);
  const [item, setItem] = useState<{ app: string; id: string } | null>(null);
  const act = nextAction(ws, job);
  if (!act) return null;
  const stop = () => stopJob(job.id);
  const sample = !cloud || PREVIEW;
  return (
    <div className="job-act">
      {act.who === "you" && act.kind === "upload" && (
        <>
          <input ref={pick} type="file" hidden multiple onChange={e => { const f = [...(e.target.files ?? [])]; if (item && f.length) upload(item.app, item.id, f); e.target.value = ""; }} />
          {act.items.slice(0, 3).map(i => (
            <button key={i.id} type="button" className="sbtn ink" disabled={busy} onClick={() => { setItem({ app: act.app, id: i.id }); pick.current?.click(); }}>
              <I.upload />{zh ? `上传${i.label.zh}` : `Upload ${/^[A-Z][a-z]/.test(i.label.en) ? i.label.en.charAt(0).toLowerCase() + i.label.en.slice(1) : i.label.en}`}
            </button>
          ))}
          {sample && <button type="button" className="sbtn line" disabled={busy} onClick={() => upload(act.app, act.items[0].id)}>{zh ? "用示例文件" : "Use a sample file"}</button>}
        </>
      )}
      {act.who === "you" && act.kind === "approve" && (
        <button type="button" className="sbtn ink" onClick={() => openApproval(act.id)}><I.check />{zh ? "查看并批准" : "Review and approve"}</button>
      )}
      {act.who === "you" && act.kind === "answer" && (
        <button type="button" className="sbtn ink" onClick={() => openApp(act.app)}><I.chevR />{zh ? `打开${act.appName.zh}` : `Open the ${act.appName.en.charAt(0).toLowerCase() + act.appName.en.slice(1)}`}</button>
      )}
      {(act.who === "team" || act.who === "agency") && <span className="job-bot-on">{zh ? "您现在无需处理，确认号或回执存档后自动完成" : "Nothing for you to do. It finishes on its own once the confirmation is on file"}</span>}
      {act.who === "odelia" && (job.parent && (job.status === "running" || job.status === "queued")
        // a store's part its bot is working (or about to): nothing to ask, it says so
        ? <span className="job-bot-on">{job.status === "queued" ? (zh ? "这家店的助手排队中，轮到时开始" : "This store's bot starts when a hand is free") : (zh ? "这家店的助手正在处理" : "This store's bot is on it")}</span>
        : <button type="button" className="sbtn ink" disabled={busy} onClick={() => ask(continuePrompt(job, lang))}>
          <I.spark />{busy ? (zh ? "Odelia 正在工作" : "Odelia is working") : zh ? "让 Odelia 继续" : "Have Odelia carry on"}
        </button>)}
      {!rest && <button type="button" className="lnk quiet" onClick={stop}>{zh ? "停止这项工作" : "Stop this job"}</button>}
    </div>
  );
}

/** What a finished job leaves behind: each filing, where it went, its proof, and the next renewal. */
function DoneReport({ job, compact }: { job: Job; compact?: boolean }) {
  const { lang, ws } = useApp();
  const lines = reportLines(ws, job, lang, today());
  if (!lines.length) return null;
  const zh = lang === "zh";
  return (
    <div className="job-report" aria-label={zh ? "完成报告" : "What was filed"}>
      <h3>{zh ? "已办好" : "What was filed"}</h3>
      <ul>{(compact ? lines.slice(0, 2) : lines).map((l, i) => <li key={i}><I.check /><span>{l}</span></li>)}</ul>
    </div>
  );
}

/** How she checks her work: what finished looks like and the reviewer's verdict on each, the playbook it follows,
 *  the files in its toolbox, and the notes left between shifts. */
function Harness({ job, compact }: { job: Job; compact?: boolean }) {
  const { b, lang, ws } = useApp();
  const [open, setOpen] = useState(false);
  const zh = lang === "zh";
  const pb = job.playbook ? (ws.skills ?? []).find(s => s.id === job.playbook) : undefined;
  const files = toolbox(ws, job), hand = job.handoffs ?? [];
  if (!job.done?.length && !pb && !files.length && !hand.length) return null;
  const c = job.checked;
  const proof = c ? (c.passed === c.of ? (zh ? `独立检查：${c.of} 项全部完成` : `Checked by a separate reviewer: all ${c.of} done`) : c.passed === 0 && job.status !== "done" && job.status !== "stopped" ? (zh ? "完成前会再由独立检查核对一遍" : "A second check runs before it counts as done") : (zh ? `独立检查：${c.of} 项中完成 ${c.passed} 项` : `Checked by a separate reviewer: ${c.passed} of ${c.of} done`))
    : job.done?.length ? (zh ? `完成标准 ${job.done.length} 项，完成后由独立检查核对` : `${job.done.length} things define done; a separate reviewer checks them at the end`) : "";
  // a check still short on a job that's under way is pending, not a warning; short on a finished job is the warning
  const short = job.status === "done" || job.status === "stopped" ? " short" : " pending";
  // the compact card (chat, Home) says the check once it has passed, or once a finished job came up short (the warning);
  // a check still pending on work under way is the Work card's line: on a card with one button it was a third line of
  // grey between the step and the button (Dec 4)
  if (compact) return c && (c.passed === c.of || short === " short") ? <div className="hz"><p className={"hz-proof" + (c.passed === c.of ? " ok" : short)}>{c.passed === c.of ? <I.check /> : <I.shield />}<span>{proof}</span></p></div> : null;
  return (
    <div className="hz">
      {proof && <p className={"hz-proof" + (c ? (c.passed === c.of ? " ok" : short) : "")}>{!c || c.passed === c.of ? <I.check /> : null}<span>{proof}{c ? <small>{zh ? `，${fmtAgo(c.at, lang)}` : `, ${fmtAgo(c.at, lang)}`}</small> : null}</span></p>}
      <button type="button" className="lnk hz-tog" onClick={() => setOpen(v => !v)} aria-expanded={open}>{open ? (zh ? "收起" : "Hide") : (zh ? "她如何检查自己的工作" : "How she checks her work")}</button>
      {open && (
        <div className="hz-body">
          {job.done?.length ? (
            <section><h3>{zh ? "完成标准" : "Done means"}</h3>
              <ul className="hz-done">{job.done.map((d, i) => (
                <li key={i} className={d.ok === true ? "ok" : d.ok === false ? "no" : ""}>
                  <span className="mark" aria-label={d.ok === true ? (zh ? "已核对" : "Checked") : d.ok === false ? (zh ? "未完成" : "Not yet") : (zh ? "未检查" : "Not checked yet")}>{d.ok === true ? <I.check /> : d.ok === false ? <I.x /> : null}</span>
                  <span>{b(d.text)}{d.why && (d.why.en || d.why.zh) ? <small>{b(d.why)}</small> : null}</span>
                </li>))}
              </ul>
            </section>) : null}
          {pb && <section><h3>{zh ? "手册" : "Playbook"}</h3><p>{b(pb.name)}{pb.interviewed ? <small>{zh ? "根据您的回答编写" : "Written from your answers"}</small> : null}</p></section>}
          {files.length ? <section><h3>{zh ? "工具箱" : "Toolbox"}</h3><p className="hz-files">{files.map(f => <span key={f.id}>{f.name}</span>)}</p></section> : null}
          {hand.length ? (
            <section><h3>{zh ? "班次之间的备注" : "Notes between shifts"}</h3>
              <ol className="hz-hand">{hand.map((h, i) => <li key={i}><b>{zh ? `第 ${h.seat} 班交给第 ${h.seat + 1} 班` : `Shift ${h.seat} to shift ${h.seat + 1}`}</b><small>{fmtAgo(h.at, lang)}</small><p>{h.note}</p></li>)}</ol>
            </section>) : null}
        </div>
      )}
    </div>
  );
}

function RoutineRow({ r }: { r: Routine }) {
  const { b, lang, editWs, ask, busy } = useApp();
  const zh = lang === "zh", n = nextRun(r, today());
  const set = (f: (x: Routine) => Routine | null) => editWs(w => ({ ...w, routines: (w.routines ?? []).flatMap(x => (x.id === r.id ? (f(x) ? [f(x)!] : []) : [x])) }));
  return (
    <li className="row rt-row">
      <span className="lr-tx"><b>{b(r.title)}</b><small>{b(cadence(r))}{r.paused ? (zh ? "，已暂停" : ", paused") : n ? (zh ? `，下次 ${fmtDay(n, lang)}` : `, next ${fmtDay(n, lang)}`) : ""}{r.last ? (zh ? `，上次 ${fmtDay(r.last, lang)}` : `, last ${fmtDay(r.last, lang)}`) : ""}</small></span>
      <span className="rt-act">
        <button type="button" className="lnk" disabled={busy} onClick={() => { set(x => ({ ...x, last: today() })); ask(r.prompt); }}>{zh ? "立即运行" : "Run now"}</button>
        <button type="button" className="lnk" onClick={() => set(x => ({ ...x, paused: !x.paused }))}>{r.paused ? (zh ? "恢复" : "Resume") : zh ? "暂停" : "Pause"}</button>
        <button type="button" className="lnk quiet" onClick={() => set(() => null)}>{zh ? "删除" : "Remove"}</button>
      </span>
    </li>
  );
}

/** Jobs Odelia knows end to end (Grok Bot's "Start with a Bot that knows the job": don't start from a blank chat).
 *  One agent, not a bot per job. Each line says what comes back; every one stops for a yes before it files, pays or sends. */
const JOBS: { icon: keyof typeof I; title: Bi; back: Bi; ask: Bi }[] = [
  { icon: "store", title: B("Open a new store", "开一家新店"), back: B("Every license it needs, each with its fee, its date and the agency page it comes from", "它需要的每项许可，附费用、日期和出处的机构页面"),
    ask: B("Map every permit our next store needs, prepare each one and set the deadlines.", "梳理下一家门店需要的全部许可，逐项准备并设好截止日期。") },
  { icon: "renew", title: B("Renew what expires", "办理即将到期的续期"), back: B("Each renewal in the next 90 days, prepared and waiting for your yes", "未来 90 天内的每项续期，备好后等您确认"),
    ask: B("List every license and certificate that expires in the next 90 days and prepare each renewal for my approval.", "列出未来 90 天内到期的每项许可和证书，逐项准备续期，等我确认。") },
  { icon: "shield", title: B("Get ready for an inspection", "为检查做好准备"), back: B("What the inspector checks, and what is still missing at the store", "检查员会查什么，门店还缺什么"),
    ask: B("Get our open store ready for its next health inspection.", "让已开业门店为下一次卫生检查做好准备。") },
  { icon: "user", title: B("Get a hire their work visa", "为新员工办工作签证"), back: B("The routes that fit, each quoted from the government's own page, then the case step by step", "适用的签证路径，每条都引自政府官方页面，然后逐步办理"),
    ask: B("We're hiring someone from another country. Ask me where they will work and their nationality, then show the work visa routes from the official sources and start their case.", "我们要聘用一位外国员工。先问我工作国家和对方国籍，再按官方来源列出工作签证路径，并开始办理。") },
  { icon: "globe", title: B("A visa for a business trip", "商务出行签证"), back: B("What the visit allows, for how long, and the official page to apply on", "这次出行允许做什么、可停留多久，以及申请的官方页面"),
    ask: B("A team member is traveling for business. Ask me which country and their nationality, then show the visitor visa route from the official source.", "一位同事要出差。先问我去哪个国家和对方国籍，再按官方来源列出访问签证路径。") },
  { icon: "find", title: B("Find customers who are about to buy", "寻找即将下单的客户"), back: B("The businesses that meet your buyer first, each with a reason to write this week, and the first message drafted", "最先接触到您顾客的商家，每家附上本周值得联系的理由，并起草好第一封消息"),
    ask: B("Find customers for my business. Work out who meets my buyer right before they buy, find the best ten with the reason each is worth a message now, save them to Leads and draft the first messages for my approval.", "为我的业务寻找客户。先梳理谁在顾客下单前最先接触到他们，找出最值得联系的十家并说明现在联系的理由，保存到客户线索，并起草第一封消息等我批准。") },
  { icon: "find", title: B("Find suppliers or buyers", "寻找供应商或买家"), back: B("A short list in any country, each with its own website and what I could not confirm", "任意国家的一份短名单，每家附其官网，并说明我未能确认的内容"),
    ask: B("Find suppliers for my business. Ask me what I need and in which country, then give me a short list with each company's own website, and draft the first inquiry for my approval.", "为我的业务寻找供应商。先问我需要什么、在哪个国家，再给出一份短名单，附每家公司的官网，并起草第一封询价信等我确认。") },
  { icon: "clock", title: B("Watch the agencies every week", "每周跟进机构进展"), back: B("Every Monday, only what changed on the filings that are with an agency", "每周一，只告诉您在审申请有什么变化"),
    ask: B("Every Monday, check each filing that's with an agency and tell me only what changed.", "每周一检查在审的每项申请，只告诉我有变化的。") },
];
/** The rest of a store's life: the same jobs a property manager's AI does for a landlord (Alven), from the tenant's and
 *  the franchisor's side, each starting from the licenses. */
const LIFE: typeof JOBS = [
  // The rest of a store's life (2026-12-16; src/skills.ts "lease-desk" and after, src/roles.ts): the lease, repairs, rent
  // and fees, the books, closing, and the whole portfolio, each from the tenant's and the franchisor's side.
  { icon: "key", title: B("Check a lease against the licenses", "对照证照核查租约"), back: B("The clauses that touch your permits, what the landlord must sign, and every lease date on the calendar", "涉及许可的条款、需要房东签署的文件，以及记入日历的每个租约日期"),
    ask: B("Act as my lease desk: read the lease for each store, check its permitted use against the licenses the store needs, list what we need the landlord to sign, and put every lease date on the calendar.", "担任我的租约专员：阅读每家门店的租约，核对许可用途与门店所需证照是否一致，列出需要房东签署的文件，并把租约上的每个日期记入日历。") },
  { icon: "fast", title: B("Fix what broke at a store", "修好门店的故障"), back: B("Who must fix it under the lease, whether it needs a permit, and quotes from contractors whose licenses were checked", "按租约应由谁维修、是否需要许可，以及已核实执照的承包商报价"),
    ask: B("Act as my repairs desk: ask me what broke and at which store, tell me whether the landlord or we must fix it and whether the work needs a permit, then get quotes from licensed contractors for my approval.", "担任我的维修专员：问我哪家门店的什么坏了，告诉我应由房东还是我们维修、是否需要许可，然后向持证承包商询价，交我批准。") },
  { icon: "card", title: B("Keep rent and fees on time", "按时缴纳租金和规费"), back: B("Everything each store owes on a schedule, with its due day, grace period and late charge", "每家门店按期应付的每一笔款项，附到期日、宽限期和滞纳金"),
    ask: B("Act as my rent and fees desk: list everything each store owes on a schedule, with the due day, grace period and late charge from the lease or the agreement, and tell me what is due in the next 30 days.", "担任我的租金与规费专员：列出每家门店按期应付的每一笔款项，以及租约或协议中的到期日、宽限期和滞纳金，并告诉我未来 30 天内到期的款项。") },
  { icon: "book", title: B("Turn the books into filings", "把账目变成申报"), back: B("Each return and renewal priced by sales or staff, filled from your apps with its source and period", "每项按销售额或员工数计费的申报和续期，从您的应用填好并注明来源和期间"),
    ask: B("Act as my books to filings desk: read this month's sales, payroll and income from the connected apps, tell me which returns and renewals depend on them and when each is due, and prepare the next one.", "担任我的账目申报专员：从已连接的应用读取本月的销售、薪资和收入，告诉我哪些申报和续期取决于这些数字、各自何时到期，并准备下一项。") },
  { icon: "logout", title: B("Close or move a store", "关闭或迁移门店"), back: B("Every license cancelled or transferred in the right order, the final returns, and the record for your deposit", "按正确顺序注销或转移的每项证照、最终申报，以及取回押金所需的记录"),
    ask: B("Act as my closing manager: ask me which store is closing or moving and when, list every license, tax account and service it holds and what happens to each, and prepare the plan with dates.", "担任我的关店经理：问我哪家门店要关闭或迁址、何时进行，列出它持有的每项证照、税务账户和服务以及各自的处理方式，并准备带日期的计划。") },
  { icon: "hq", title: B("Review every store at once", "一次看清所有门店"), back: B("The next 12 months of lease dates, renewals and inspections, the stores ranked by risk, and three things to do first", "未来 12 个月的租约日期、续期和检查，按风险排序的门店，以及最先要做的三件事"),
    ask: B("Act as my portfolio manager: review every store, show the next 12 months of lease dates, renewals and inspections on one timeline, rank the stores by risk, and give me the three things to do first.", "担任我的门店组合经理：检视所有门店，把未来 12 个月的租约日期、续期和检查放在一条时间线上，按风险给门店排序，并告诉我最先要做的三件事。") },
];

/* The overview at the top of Work (Dec 5, the founder: "add something like image 2 here with overview of tasks in
   progress, completed, scheduled, all", image 2 being the Claude app's task list): every task Odelia has, filtered by
   where it stands, one row each with its state on the right, opening to its full card. All keeps the page as it was. */
type WorkView = "all" | "progress" | "you" | "scheduled" | "done";
const VIEWS: { k: WorkView; label: Bi }[] = [
  { k: "all", label: B("All", "全部") }, { k: "progress", label: B("In progress", "进行中") }, { k: "you", label: B("Needs you", "需要您") },
  { k: "scheduled", label: B("Scheduled", "定期") }, { k: "done", label: B("Completed", "已完成") },
];
const VIEW_KEY = "placetta-work-view";
const readView = (): WorkView => { try { const v = localStorage.getItem(VIEW_KEY); return VIEWS.some(x => x.k === v) ? v as WorkView : "all"; } catch { return "all"; } };
/** A task's state in a word or two, for the overview's right edge: a job split across stores needs you when any store's
 *  part does. */
function taskState(j: Job, all: Job[]): { key: string; label: Bi } {
  const parts = (j.children ?? []).map(id => all.find(x => x.id === id)).filter((x): x is Job => !!x);
  if (parts.some(needsYou)) return { key: "waiting", label: B("Needs you", "需要您") };
  if (parts.length && open(j)) return { key: "running", label: B(`${parts.filter(k => !open(k)).length} of ${parts.length} stores done`, `${parts.length} 家门店已完成 ${parts.filter(k => !open(k)).length} 家`) };
  return partState(j);
}
function TaskRow({ job }: { job: Job }) {
  const { b, lang, ws } = useApp();
  const [shown, setShown] = useState(false);
  const all = ws.jobs ?? [], st = taskState(job, all), store = storeOf(ws.stores, job);
  // how far it has got, as Claude's task list shows it: steps done of the plan's steps, while it is still open
  const n = job.steps.length, done = job.steps.filter(x => x.done).length;
  const far = n > 1 && done < n ? (lang === "zh" ? `已完成 ${done}/${n} 步` : `${done} of ${n} steps`) : "";
  return (
    <li className={`wv-row${shown ? " on" : ""}`}>
      <button type="button" className="wv-main" aria-expanded={shown} onClick={() => setShown(v => !v)}>
        <span className="wv-tx"><b>{b(job.title)}</b><small>{[store ? b(store.name) : "", far, fmtAgo(job.updated, lang)].filter(Boolean).join(lang === "zh" ? "，" : ", ")}</small></span>
        <span className={`wv-st ${st.key}`}>{b(st.label)}</span>
      </button>
      {shown && <div className="wv-card">{job.children?.length ? <ChiefRow job={job} /> : <PlanCard job={job} />}</div>}
    </li>
  );
}
function TaskList({ view }: { view: Exclude<WorkView, "all"> }) {
  const { b, lang, ws, queued, unqueue } = useApp();
  const zh = lang === "zh";
  const jobs = ws.jobs ?? [], top = jobs.filter(j => !j.parent).sort(byNeed);
  const needs = (j: Job) => needsYou(j) || (j.children ?? []).some(id => { const k = jobs.find(x => x.id === id); return !!k && needsYou(k); });
  if (view === "scheduled") {
    const routines = [...(ws.routines ?? [])].sort((x, y) => (nextRun(x, today()) ?? "9").localeCompare(nextRun(y, today()) ?? "9"));
    return routines.length ? <ul className="tray wv-list">{routines.map(r => <RoutineRow key={r.id} r={r} />)}</ul>
      : <p className="quiet wv-none">{zh ? "还没有定期任务。告诉 Odelia 要定期做什么，例如“每周一检查在审的申请”。" : "Nothing scheduled yet. Tell Odelia what to do on a schedule, like \"every Monday, check the filings with agencies\"."}</p>;
  }
  const list = view === "you" ? top.filter(j => open(j) && needs(j)) : view === "progress" ? top.filter(j => open(j) && !needs(j)) : top.filter(j => !open(j)).sort((x, y) => y.updated.localeCompare(x.updated));
  const none = view === "you" ? B("Nothing needs you right now.", "目前没有需要您处理的事。") : view === "progress" ? B("Nothing in progress. Ask Odelia for a job, or start one below.", "目前没有进行中的工作。可以让 Odelia 接一项工作，或从下方开始。") : B("Nothing completed yet.", "还没有已完成的工作。");
  return (
    <>
      {list.length ? <ul className="tray wv-list">{list.map(j => <TaskRow key={j.id} job={j} />)}</ul> : <p className="quiet wv-none">{b(none)}</p>}
      {view === "progress" && queued.length > 0 && (
        <ol className="tray q-list wv-next" aria-label={zh ? "接下来" : "Up next"}>
          {queued.map((q, i) => (
            <li key={q.id} className="row">
              <span className="q-n">{i + 1}</span>
              <span className="lr-tx"><b>{q.text}</b></span>
              <span className="wv-st queued">{zh ? "排队中" : "Up next"}</span>
              <button type="button" className="icbtn" onClick={() => unqueue(q.id)} aria-label={zh ? "移除" : "Remove"}><I.x /></button>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** The Work tab of Odelia's page (App renders the page shell and the tab strip). */
export function WorkPage() {
  const { b, lang, ws, busy, live, ask, queued, unqueue, go } = useApp();
  const [showDone, setShowDone] = useState(false);
  const [view, setViewState] = useState<WorkView>(readView);
  const setView = (v: WorkView) => { setViewState(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* storage off */ } };
  const zh = lang === "zh";
  const jobs = ws.jobs ?? [], routines = ws.routines ?? [];
  const live_ = jobs.filter(open);
  const chiefs = live_.filter(j => j.children?.length);
  const groups = groupsOf(ws, live_);
  const done = jobs.filter(j => !open(j) && !j.parent);
  const top = jobs.filter(j => !j.parent);
  const needsAny = (j: Job) => needsYou(j) || (j.children ?? []).some(id => { const k = jobs.find(x => x.id === id); return !!k && needsYou(k); });
  const count: Record<WorkView, number> = { all: top.length + routines.length + queued.length, progress: top.filter(j => open(j) && !needsAny(j)).length + queued.length,
    you: top.filter(j => open(j) && needsAny(j)).length, scheduled: routines.length, done: done.length };
  // Muse's avatar opens its activity log and the permissions you've approved; Codex and Linear keep a list's other
  // places in one menu at the end of its filter row. So: one row, the views and then More, not a sentence, a line of
  // four links and the views stacked over the first job (Dec 7). Ideas left the tabs Nov 2 and Leads came Dec 3
  // (src/Leads.tsx); both open from here.
  const more = [
    { key: "activity", label: zh ? "她做过的每件事" : "Everything she's done", onPick: () => openSettings(go, "activity") },
    { key: "approvals", label: zh ? "她不用问就能做的事" : "What she may do without asking", onPick: () => openSettings(go, "approvals") },
    { key: "ideas", label: zh ? "她给门店的建议" : "Her ideas for your stores", onPick: () => go("odelia", "ideas") },
    { key: "leads", label: zh ? "她找到的客户" : "Customers she found", onPick: () => go("odelia", "leads") },
  ];
  return (
    <div className="work tabbed">
      {/* what Work is, said once, while there's nothing on it yet; after that the jobs say it */}
      {!top.length && <p className="tab-lede">{zh ? "Odelia 手上的每项工作，按门店分组。每项都可以回看。" : "Every job Odelia is on, by store. Watch back any of them."}</p>}

      {busy && live && <p className="work-now"><I.spark /><span>{zh ? "正在做：" : "Working now: "}{b(live.label)}…</span></p>}

      <div className="tab-bar wk-bar">
        <div className="seg sm wv-views" data-hscroll role="group" aria-label={zh ? "按状态查看" : "Show tasks"}>
          {VIEWS.map(v => <button key={v.k} type="button" aria-pressed={view === v.k} onClick={() => setView(v.k)}>{b(v.label)}<span>{count[v.k]}</span></button>)}
        </div>
        <Menu className="wk-more" buttonClass="wk-more-b" label={zh ? "她的记录、权限、建议和客户" : "Her record, permissions, ideas and customers"}
          button={<><span>{zh ? "更多" : "More"}</span><I.chev /></>} items={more} />
      </div>

      {view !== "all" ? <TaskList view={view} /> : <>
      {chiefs.length > 0 && (
        <section className="sec">
          <div className="sec-h"><h2>{zh ? "跨门店的工作" : "Across your stores"}<em>{chiefs.length}</em></h2></div>
          {chiefs.map(j => <ChiefRow key={j.id} job={j} />)}
        </section>
      )}

      {groups.map(g => <StoreGroup key={g.store?.id ?? "business"} store={g.store} jobs={g.jobs} />)}

      {queued.length > 0 && (
        <section className="sec">
          <div className="sec-h"><h2>{zh ? "接下来" : "Up next"}<em>{queued.length}</em></h2></div>
          <ol className="tray q-list">
            {queued.map((q, i) => (
              <li key={q.id} className="row">
                <span className="q-n">{i + 1}</span>
                <span className="lr-tx"><b>{q.text}</b></span>
                <button type="button" className="icbtn" onClick={() => unqueue(q.id)} aria-label={zh ? "移除" : "Remove"}><I.x /></button>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="sec">
        <div className="sec-h"><h2>{zh ? "例行任务" : "Routines"}{routines.length ? <em>{routines.length}</em> : null}</h2></div>
        {routines.length ? <ul className="tray">{routines.map(r => <RoutineRow key={r.id} r={r} />)}</ul>
          : <p className="quiet">{zh ? "告诉 Odelia 要定期做什么，例如“每周一检查在审的申请”，她会按时在后台完成并告诉您变化。" : "Tell Odelia what to do on a schedule, like \"every Monday, check the filings with agencies\", and she runs it in the background and tells you what changed."}</p>}
      </section>

      <section className="sec wk-jobs">
        <div className="sec-h"><h2>{zh ? "Odelia 会办的事" : "Jobs Odelia knows"}</h2></div>
        <ul className="ideas">
          {JOBS.map(j => { const Ico = I[j.icon]; return (
            <li key={j.title.en}><button type="button" className="idea" disabled={busy} onClick={() => ask(b(j.ask))}>
              <span className="idea-ico" aria-hidden="true"><Ico /></span>
              <span className="idea-tx"><b>{b(j.title)}</b><small>{b(j.back)}</small></span>
              <I.chevR />
            </button></li>
          ); })}
        </ul>
      </section>

      <section className="sec wk-jobs">
        <div className="sec-h"><h2>{zh ? "门店的其余大事" : "The rest of a store's life"}</h2></div>
        <ul className="ideas">
          {LIFE.map(j => { const Ico = I[j.icon]; return (
            <li key={j.title.en}><button type="button" className="idea" disabled={busy} onClick={() => ask(b(j.ask))}>
              <span className="idea-ico" aria-hidden="true"><Ico /></span>
              <span className="idea-tx"><b>{b(j.title)}</b><small>{b(j.back)}</small></span>
              <I.chevR />
            </button></li>
          ); })}
        </ul>
      </section>

      {done.length > 0 && (
        <section className="sec">
          <button type="button" className="sec-h tog" onClick={() => setShowDone(v => !v)} aria-expanded={showDone}><h2>{zh ? "已完成" : "Done"}<em>{done.length}</em></h2><span className={showDone ? "up" : ""}><I.chev /></span></button>
          {showDone && done.slice(0, 20).map(j => (j.children?.length ? <ChiefRow key={j.id} job={j} /> : <PlanCard key={j.id} job={j} />))}
        </section>
      )}
      </>}
    </div>
  );
}

/** The approval a plan waits on, inside the plan's own card (Jobs, Ive: one card, the task said once): just the button,
 *  or the undo window once approved. */
function PlanApprove({ a }: { a: Approval }) {
  const { lang, busy, openApproval } = useApp();
  const hold = useApprovalHold(a.id);
  return <div className="job-approve">{hold ? <LocalHold hold={hold} compact /> : <button type="button" className="pill ink sm" onClick={() => openApproval(a.id)} disabled={busy}><span>{lang === "zh" ? "查看并批准" : "Review and approve"}</span><i aria-hidden="true"><I.arrow /></i></button>}</div>;
}
