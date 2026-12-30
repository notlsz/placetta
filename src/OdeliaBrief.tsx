import { useContext, type ReactNode } from "react";
import { LiveBot } from "./Bot";
import { B, type Bi } from "./bi";
import { CollabCtx } from "./Comments";
import { useApp } from "./ctx";
import { headline, todos, type Todo } from "./doNext";
import { openQuestions } from "./firstAnswers";
import { headLine, isFirstRun, splitLine } from "./firstRun.ts";
import { useFirstRun } from "./FirstRun";
import { greeting } from "./greeting";
import { isBlank } from "./core";
import { awayWait } from "./jobs";
import { odeliaNow, type NowItem } from "./now";
import { Ob } from "./Ob";
import { obOf, type ObName } from "./obs";
import { daysFromNow, fmtDay } from "./time";
import "./brief.css";

/* Odelia's page before anyone has said anything: what a colleague tells you as you walk in. Where the opening stands in one
   line; what she has stopped for, each a row that opens the thing itself; and what she is on right now. All of it is the
   workspace's own records, the same lists Home reads (src/doNext.ts todos, src/now.ts), so the two never disagree. In an
   account this page used to open on "What can I do for you?" and nothing else, whatever she was in the middle of (npm run test:home). */

/** How many rows stand here; the rest are one press away. */
const ROWS = 4, NOW = 3;

/** Why it's asked now, in a few words: its date, that the opening waits on it, or the license it is for. */
function why(x: Todo, stores: { name: Bi; apps?: string[] }[]): { text: Bi; soon: boolean } {
  const d = x.days, on = x.app && stores.find(s => s.apps?.includes(x.app!.id))?.name;
  if (d !== undefined) return { soon: d <= 7, text: d < 0 ? B(`${-d} day${d === -1 ? "" : "s"} late`, `已逾期 ${-d} 天`) : d === 0 ? B("Due today", "今天到期") : d === 1 ? B("Due tomorrow", "明天到期") : B(`Due in ${d} days`, `${d} 天后到期`) };
  if (x.blocks) return { soon: false, text: B("Your opening waits on this", "开业在等这一项") };
  return { soon: false, text: x.kind !== "approval" && x.app ? x.app.name : on ?? x.app?.name ?? B("Waiting for you", "等您处理") };
}

/** A paper to add is named; the button beside it says what to do with it. */
const named = (x: Todo): Bi => { const h = headline(x), en = h.en.replace(/^(upload|add) (the |your )?/i, ""); return x.kind === "doc" || (x.kind === "approval" && x.a.kind === "upload") ? B(en.charAt(0).toUpperCase() + en.slice(1), h.zh.replace(/^(上传|添加)/, "")) : h; };

const Row = ({ ob, h, sub, act, soon, onClick }: { ob: ObName; h: ReactNode; sub?: string; act: string; soon?: boolean; onClick: () => void }) => (
  <li><button type="button" onClick={onClick}><Ob k={ob} size={42} /><span className="ob-tx"><b>{h}</b>{sub && <small className={soon ? "soon" : undefined}>{sub}</small>}</span><span className="ob-act" aria-hidden="true">{act}</span></button></li>
);

export function OdeliaBrief() {
  const { b, lang, ws, busy, live, go, openApp, openApproval } = useApp(), zh = lang === "zh", today = daysFromNow(0), stores = ws.stores ?? [];
  const me = useContext(CollabCtx)?.me, f = useFirstRun(), fresh = isFirstRun(ws);
  const list = todos(ws, today), ask = fresh ? openQuestions(ws).length : 0;
  const done = ws.apps.filter(a => a.status === "approved").length, out = ws.apps.filter(a => a.status === "review" || a.status === "filing");
  const jobs = (ws.jobs ?? []).filter(j => (j.status === "running" || awayWait(j)) && !j.parent && !j.children?.length), chiefs = (ws.jobs ?? []).filter(j => j.children?.length && j.status !== "done" && j.status !== "stopped");
  const by_ = (id: string) => ws.apps.find(a => a.id === id), by = (id: string) => ws.deadlines.filter(d => d.app === id && d.kind === "estimate" && d.date >= today).sort((x, y) => x.date.localeCompare(y.date))[0];
  const now = odeliaNow({ busy, live, tasks: ws.running, chiefs, jobs, queued: 0, needs: { n: 0 }, agency: out.map(a => { const d = by(a.id); return { id: a.id, name: a.name, by: d ? B(`Decision expected ${fmtDay(d.date, "en")}`, `预计 ${fmtDay(d.date, "zh")} 出结果`) : B("With the agency", "机构审核中") }; }) });
  // and the first forms I'll fill, in the plan's order
  const begin = fresh && !list.length ? ws.apps.filter(a => a.fields.length && !a.yours && !a.abstain).slice(0, 3) : [];
  const n = list.length, isAre = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
  // a new plan: how many licenses, and who does them; after that, how far they are and what waits on the owner
  const split = splitLine(f), say = fresh ? [b(headLine(f)), split ? (zh ? split.zh.replace("由 Odelia 办理", "由我办理") : split.en.replace(/^Odelia does/, "I do")) : ""].filter(Boolean).join(zh ? "" : " ")
    : !ws.apps.length ? (zh ? "告诉我您要开什么店、开在哪里，我来梳理需要的每一张执照。" : "Tell me what you're opening and where, and I'll map every license it needs.")
      : zh ? `已批准 ${done}/${ws.apps.length} 项执照${out.length ? `，${out.length} 项在机构审核中` : ""}。${n ? `有 ${n} 件事需要您。` : "目前没有需要您处理的事。"}`
        : `${done} of ${isAre(ws.apps.length, "license is", "licenses are")} approved${out.length ? `, and ${isAre(out.length, "is", "are")} with the agency` : ""}. ${n ? `${isAre(n, "thing needs", "things need")} you.` : "Nothing needs you right now."}`;
  const open = (x: Todo) => (x.kind === "approval" ? openApproval(x.a.id) : x.kind === "doc" ? openApp(x.app.id, "check") : go("odelia", "work"));
  const act = (x: Todo) => (x.kind === "doc" || (x.kind === "approval" && x.a.kind === "upload") ? (zh ? "上传" : "Upload") : x.kind === "job" ? (zh ? "打开" : "Open") : x.kind === "approval" && x.a.kind === "pay" ? (zh ? "付款" : "Pay") : zh ? "审核" : "Review");
  const toNow = (x: NowItem) => (x.app ? openApp(x.app) : go("odelia", "work"));
  return (
    <section className="ob-brief" aria-label={zh ? "目前进展" : "Where things stand"}>
      <span className="ob-her"><LiveBot size={76} busy={busy} task={busy && live ? live.state : undefined} label="Odelia" interactive /></span>
      <h1>{greeting(me?.name, zh)}</h1>
      <p className="ob-say">{say}</p>
      {(ask > 0 || n > 0 || begin.length > 0) && <ul className="ob-rows">
        {ask > 0 && <Row ob="clipboard" h={zh ? `回答 ${ask} 个问题` : `Answer ${ask === 1 ? "one question" : `${ask} questions`}`} sub={zh ? "我用它们填好每份表格的开头" : "They fill the first lines on every form"} act={zh ? "开始" : "Start"} onClick={() => go("overview")} />}
        {list.slice(0, ROWS - (ask > 0 ? 1 : 0)).map(x => { const y = why(x, stores); return <Row key={x.key} ob={x.app ? obOf(x.app) : x.kind === "approval" && x.a.kind === "send" ? "bubble" : "clipboard"} h={b(named(x))} sub={b(y.text)} soon={y.soon} act={act(x)} onClick={() => open(x)} />; })}
        {begin.map(a => { const k = a.fields.filter(x => !isBlank(x.value)).length; return <Row key={a.id} ob={obOf(a)} h={b(a.name)} sub={zh ? `已填 ${k}/${a.fields.length} 栏，${a.agency.zh}` : `${k} of ${a.fields.length} line${a.fields.length === 1 ? "" : "s"} filled, for ${a.agency.en}`} act={zh ? "打开" : "Open"} onClick={() => openApp(a.id, "form")} />; })}
      </ul>}
      {now.items.length > 0 && <div className="ob-now">
        <h2>{zh ? "我正在做" : "I'm working on"}</h2>
        <ul>{now.items.slice(0, NOW).map(x => <li key={x.key}><button type="button" onClick={() => toNow(x)}><Ob k={x.app ? obOf(by_(x.app) ?? { name: x.line }) : obOf({ name: x.line })} size={32} /><span className="ob-tx"><b>{b(x.line)}</b>{x.detail && <small>{b(x.detail)}</small>}</span></button></li>)}</ul>
        {now.items.length > NOW && <button type="button" className="lnk" onClick={() => go("odelia", "work")}>{zh ? `全部 ${now.items.length} 项` : `All ${now.items.length}`}</button>}
      </div>}
    </section>
  );
}
