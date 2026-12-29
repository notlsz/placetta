import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useApp } from "./ctx";
import { B, type Bi } from "./bi";
import { dayGroup, daysFromNow, fmtDay } from "./time";
import { I, Menu, Prose } from "./ui";
import { openSettings } from "./openSettings";
import { ChiefRow, PlanCard } from "./Work";
import { TodoButton, whyLine } from "./pages";
import { cadence, type Routine } from "./jobs";
import { ideas } from "./ideas.ts";
import { useCost } from "./CostToOpen";
import * as api from "./cloud/api";
import { board, GROUP_NAME, hitLine, routineState, rowTitle, scheduled, standing, type Group, type Row, type RoutineState, type WatchRun } from "./taskBoard";
import { SAMPLE_TALKS, type ChatLine } from "./model";
import "./tasks-panel.css";

/* Odelia's Tasks: the panel Claude Duet keeps beside its chat, for a business's permits (the founder, Dec 15: "build
   it exactly like claude duet so its easier to navigate and look back on conversations and tasks").

   Three views, as Duet has them: All, Suggested, Scheduled. All is one line to hand her a task and four groups:
   Important (what needs the owner, each with its one button), Can wait (what is moving without them), Suggested (what
   the records say is worth doing, each with Start) and Resolved (finished jobs and answered conversations). A row opens
   in place to its plan, its replay, or the conversation as it was said. Search reads every task and every past
   conversation; the filter keeps one store.

   What a row says and where it sits is src/taskBoard.ts, so Home's count, the tab's count and Important are one number.
   Only a row that needs the owner has a button: everything else ends "Nothing for you to do." */

type View = "all" | "suggested" | "scheduled";
const VIEWS: { k: View; label: Bi }[] = [{ k: "all", label: B("All", "全部") }, { k: "suggested", label: B("Suggested", "建议") }, { k: "scheduled", label: B("Scheduled", "定期") }];
const VIEW_KEY = "placetta-tasks-view", SHUT_KEY = "placetta-tasks-shut";
const readView = (): View => { try { const v = localStorage.getItem(VIEW_KEY); return VIEWS.some(x => x.k === v) ? (v as View) : "all"; } catch { return "all"; } };
/** The groups folded away: Resolved until the person opens it, as Duet keeps it. */
const readShut = (): Group[] => { try { const v = JSON.parse(localStorage.getItem(SHUT_KEY) ?? "null"); return Array.isArray(v) ? v.filter((g): g is Group => g === "wait" || g === "suggested" || g === "resolved") : ["resolved"]; } catch { return ["resolved"]; } };
/** How many rows a group shows before "Show all". */
const FIRST = 6;

const TODO_ICON = { file: I.form, send: I.message, upload: I.clip, pay: I.card, change: I.pencil };

/** Jobs Odelia knows end to end, for a business with nothing on its list yet (Grok Bot's "Start with a Bot that knows
 *  the job": don't start from a blank line). Three, all permits: the one thing this product does. */
const STARTERS: { icon: keyof typeof I; title: Bi; back: Bi; ask: Bi }[] = [
  { icon: "store", title: B("Open a new store", "开一家新店"), back: B("Every license it needs, each with its fee, its date and the agency page it comes from", "它需要的每项许可，附费用、日期和出处的机构页面"),
    ask: B("Map every permit our next store needs, prepare each one and set the deadlines.", "梳理下一家门店需要的全部许可，逐项准备并设好截止日期。") },
  { icon: "renew", title: B("Renew what expires", "办理即将到期的续期"), back: B("Each renewal in the next 90 days, prepared and waiting for your yes", "未来 90 天内的每项续期，备好后等您确认"),
    ask: B("List every license and certificate that expires in the next 90 days and prepare each renewal for my approval.", "列出未来 90 天内到期的每项许可和证书，逐项准备续期，等我确认。") },
  { icon: "shield", title: B("Get ready for an inspection", "为检查做好准备"), back: B("What the inspector checks, and what is still missing at the store", "检查员会查什么，门店还缺什么"),
    ask: B("Get our open store ready for its next health inspection.", "让已开业门店为下一次卫生检查做好准备。") },
];

/** The rest of a store's life: the same jobs a property manager's AI does for a landlord (Alven), from the tenant's and
 *  the franchisor's side, each starting from the licenses. */
const LIFE: typeof STARTERS = [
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

export function TasksPanel() {
  const { b, t, lang, ws, busy, live, ask, queued, unqueue, go, me, cloud } = useApp();
  const zh = lang === "zh";
  const today = daysFromNow(0);
  const [view, setViewState] = useState<View>(readView);
  const setView = (v: View) => { setViewState(v); setOpen(null); try { localStorage.setItem(VIEW_KEY, v); } catch { /* storage off */ } };
  const [shut, setShutState] = useState<Group[]>(readShut);
  const fold = (g: Group) => setShutState(s => { const n = s.includes(g) ? s.filter(x => x !== g) : [...s, g]; try { localStorage.setItem(SHUT_KEY, JSON.stringify(n)); } catch { /* storage off */ } return n; });
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState<Group[]>([]);
  const [store, setStore] = useState<string | undefined>(undefined);
  const [finding, setFinding] = useState(false);
  const [q, setQ] = useState("");
  const [started, setStarted] = useState<string[]>([]);
  const [text, setText] = useState("");
  const find = useRef<HTMLInputElement>(null);
  useEffect(() => { if (finding) find.current?.focus(); }, [finding]);

  const unpublished = useCost().unpublished;
  const offers = useMemo(() => ideas(ws, today, { unpublished }).filter(x => !started.includes(x.id)), [ws, today, unpublished, started]);
  const query = finding ? q.trim() : "";
  // this person's own past chats; the sample has a few of its own, said in the reader's language
  const chats = useMemo<ChatLine[]>(() => [
    ...(cloud ? [] : SAMPLE_TALKS.flatMap(x => [{ at: x.at, role: "you" as const, text: x.you[lang] }, { at: x.at, role: "agent" as const, text: x.agent[lang] }])),
    ...(ws.chats?.[me] ?? []),
  ], [cloud, ws.chats, me, lang]);
  const bd = useMemo(() => board(ws, today, { queued, ideas: offers, chats, store, q: query }), [ws, today, queued, offers, chats, store, query]);
  const stores = ws.stores ?? [];

  // Scheduled: on an account, the server's background runs say when each routine last ran and whether it failed
  const [runs, setRuns] = useState<WatchRun[] | null>(null);
  const wsId = cloud?.wsId;
  useEffect(() => {
    if (!wsId || api.PREVIEW) return;
    let on = true;
    void api.watchRuns(wsId).then(r => { if (on) setRuns(r); }, () => undefined);
    return () => { on = false; };
  }, [wsId]);
  const routines = useMemo(() => {
    const rows = (ws.routines ?? []).filter(r => !query || `${r.title.en}\n${r.title.zh}\n${r.prompt}`.toLowerCase().includes(query.toLowerCase())).map(r => ({ r, s: routineState(r, today, runs) }));
    return scheduled(rows);
  }, [ws.routines, today, runs, query]);

  const add = (e: React.FormEvent) => { e.preventDefault(); const v = text.trim(); if (!v) return; setText(""); ask(v); };
  const start = (id: string, prompt: string) => { setStarted(s => [...s, id]); ask(prompt); };
  const toggle = (key: string) => setOpen(o => (o === key ? null : key));

  /* ---------------------------------------------------------------- rows */
  const storeName = (id?: string) => (stores.length > 1 && store === undefined && id ? stores.find(s => s.id === id)?.name : undefined);
  const row = (r: Row) => {
    const on = open === r.key, title = b(rowTitle(r));
    let Icon: () => ReactNode = I.queue, sub: ReactNode = null, act: ReactNode = null, body: ReactNode = null, tone = "";
    if (r.kind === "todo") {
      const x = r.todo;
      Icon = x.kind === "approval" ? TODO_ICON[x.a.kind] : x.kind === "doc" ? I.clip : I.odelia;
      sub = x.kind === "job" ? b(standing(ws, x.job).line) : whyLine(x, lang, t);
      act = x.kind === "job" ? <button type="button" className="sbtn line tk-btn" onClick={() => toggle(r.key)}>{on ? (zh ? "收起" : "Close") : zh ? "打开" : "Open"}</button> : <TodoButton x={x} />;
      body = <>
        {x.kind === "approval" && x.a.does.length > 0 && (
          <div className="tk-does"><h3>{zh ? "批准后快哉会做的事" : "What happens once you approve"}</h3><ol>{x.a.does.map((d, i) => <li key={i}>{b(d)}</li>)}</ol></div>
        )}
        {x.kind === "doc" && <p className="tk-note">{zh ? `用于${x.app.name.zh}。拍照或上传文件即可，Odelia 会读取并填入表格。` : `For the ${lower(x.app.name.en)}. A photo or a file is enough: Odelia reads it and fills the form.`}</p>}
        {/* the plan it belongs to. The row already holds the one button, so the card shows only where it stands; a job
            waiting on Odelia herself keeps its own button ("Have Odelia carry on") */}
        {r.job && (r.job.children?.length ? <ChiefRow job={r.job} /> : x.kind === "job" ? <PlanCard job={r.job} /> : <PlanCard job={r.job} compact />)}
      </>;
    } else if (r.kind === "job") {
      const st = standing(ws, r.job), nm = storeName(r.store);
      Icon = st.key === "done" ? I.check : st.key === "stopped" ? I.stopSq : st.key === "agency" || st.key === "team" ? I.clock : st.key === "queued" ? I.queue : I.odelia;
      const when = r.group === "resolved" ? dayGroup(r.job.updated, lang) : "";
      sub = [nm ? b(nm) : "", b(st.line) + (when ? (zh ? `，${when}` : `, ${lowerDay(when)}`) : "")].filter(Boolean).join(zh ? "。" : ". ");
      tone = st.key === "you" ? " need" : "";
      body = r.job.children?.length ? <ChiefRow job={r.job} /> : <PlanCard job={r.job} />;
    } else if (r.kind === "queued") {
      Icon = I.queue;
      sub = zh ? "排队中。Odelia 忙完手上的事就开始。" : "Up next. Starts when Odelia is free.";
      act = <button type="button" className="tk-ic" onClick={() => unqueue(r.id)} aria-label={zh ? `移除：${r.text}` : `Remove: ${r.text}`}><I.x /></button>;
    } else if (r.kind === "idea") {
      Icon = I.bulb;   // one mark for every suggestion, as Duet's list has it: the row's words say what kind
      sub = b(r.idea.why);
      act = <button type="button" className="sbtn line tk-btn" disabled={busy} onClick={() => start(r.idea.id, b(r.idea.ask))}>{zh ? "开始" : "Start"}</button>;
      body = <p className="tk-note"><b>{zh ? "点“开始”后交给她的话：" : "Start hands her this: "}</b>{b(r.idea.ask)}</p>;
    } else {
      Icon = I.message;
      const n = r.chat.turns.filter(x => x.you).length, hit = query ? hitLine(r.chat, query) : "";
      sub = hit || (zh ? `已回答，${dayGroup(r.chat.at, lang)}${n > 1 ? `，${n} 个问题` : ""}` : `Answered ${lowerDay(dayGroup(r.chat.at, lang))}${n > 1 ? `, ${n} questions` : ""}`);
      body = <Transcript turns={r.chat.turns} />;
    }
    const opens = !!body;
    const main = <><span className="tk-ico" aria-hidden="true"><Icon /></span><span className="tk-tx"><b>{title}</b>{sub ? <small>{sub}</small> : null}</span></>;
    return (
      <li key={r.key} className={`tk-row tk-${r.kind}${on ? " on" : ""}${tone}`}>
        <div className="tk-line">
          {opens ? <button type="button" className="tk-main" aria-expanded={on} onClick={() => toggle(r.key)}>{main}</button> : <div className="tk-main">{main}</div>}
          {act ? <span className="tk-act">{act}</span> : null}
        </div>
        {on && opens ? <div className="tk-body">{body}</div> : null}
      </li>
    );
  };

  const group = (g: Group) => {
    const rows = bd[g], fixed = g === "important" || !!query, closed = !fixed && shut.includes(g);
    if (!rows.length && g !== "important") return null;
    if (!rows.length && query) return null;
    const some = all.includes(g) || query ? rows : rows.slice(0, FIRST);
    const name = b(GROUP_NAME[g]);
    return (
      <section key={g} className={`tk-group tk-g-${g}`} aria-label={name}>
        {fixed
          ? <h2 className="tk-gh"><span>{name}</span>{rows.length ? <em>{rows.length}</em> : null}</h2>
          : <h2 className="tk-gh"><button type="button" aria-expanded={!closed} onClick={() => fold(g)}><span>{name}</span><em>{rows.length}</em><i className={closed ? "" : "down"} aria-hidden="true"><I.chevR /></i></button></h2>}
        {closed ? null : !rows.length ? (
          <div className="tk-calm">
            <span className="tk-calm-i" aria-hidden="true"><I.odelia /></span>
            <b>{store === "" ? (zh ? "整个企业目前没有需要您处理的事" : "Nothing for the whole business needs you") : picked ? (zh ? `${picked}目前没有需要您处理的事` : `Nothing at ${picked} needs you`) : zh ? "目前没有需要您处理的事" : "Nothing needs you"}</b>
            <span>{bd.wait.length ? (zh ? `Odelia 正在处理其余 ${bd.wait.length} 项，需要您时会放在这里。` : `Odelia is on the other ${bd.wait.length}. Anything that needs you shows up here.`) : (zh ? "交给 Odelia 一项任务，需要您时会放在这里。" : "Hand Odelia a task. Anything that needs you shows up here.")}</span>
          </div>
        ) : (
          <>
            <ul className="tk-list">{some.map(row)}</ul>
            {rows.length > some.length && <button type="button" className="lnk tk-all" onClick={() => setAll(a => [...a, g])}>{zh ? `显示全部 ${rows.length} 项` : `Show all ${rows.length}`}</button>}
          </>
        )}
      </section>
    );
  };

  /* ---------------------------------------------------------------- the views */
  const none = query && !bd.important.length && !bd.wait.length && !bd.suggested.length && !bd.resolved.length && !routines.running.length && !routines.idle.length;
  const filterItems = [
    { key: "all", label: zh ? "所有门店" : "All stores", picked: store === undefined, onPick: () => setStore(undefined) },
    ...stores.map(s => ({ key: s.id, label: b(s.name), picked: store === s.id, onPick: () => setStore(s.id) })),
    { key: "none", label: zh ? "整个企业" : "Whole business", picked: store === "", onPick: () => setStore("") },
  ];
  const picked = store === undefined ? "" : store === "" ? (zh ? "整个企业" : "Whole business") : b(stores.find(s => s.id === store)?.name ?? B("", ""));
  const sched = (list: { r: Routine; s: RoutineState }[]) => <ul className="tk-list">{list.map(x => <RoutineRow key={x.r.id} r={x.r} s={x.s} open={open === "r:" + x.r.id} onToggle={() => toggle("r:" + x.r.id)} unpaid={!!cloud && cloud.plan === "none"} />)}</ul>;

  return (
    <div className="work tabbed tasks">
      <div className="tk-bar">
        <div className="seg sm tk-views" role="group" aria-label={zh ? "任务视图" : "Task views"}>
          {VIEWS.map(v => <button key={v.k} type="button" aria-pressed={view === v.k} onClick={() => setView(v.k)}>{b(v.label)}</button>)}
        </div>
        <div className="tk-tools">
          {stores.length > 1 && view === "all" && (
            <Menu className="tk-filter" buttonClass={"tk-ic" + (store !== undefined ? " on" : "")} buttonLabel={zh ? "按门店筛选" : "Filter by store"} label={zh ? "按门店筛选" : "Filter by store"}
              button={<I.filter />} items={filterItems} />
          )}
          <button type="button" className={"tk-ic" + (finding ? " on" : "")} aria-pressed={finding} aria-label={zh ? "搜索任务和以往对话" : "Search tasks and past conversations"} onClick={() => { setFinding(v => !v); setQ(""); }}><I.find /></button>
        </div>
      </div>

      {finding ? (
        <div className="tk-add find">
          <span className="tk-add-i" aria-hidden="true"><I.find /></span>
          <input ref={find} type="search" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === "Escape") { setFinding(false); setQ(""); } }}
            placeholder={zh ? "搜索任务和以往对话" : "Search tasks and past conversations"} aria-label={zh ? "搜索任务和以往对话" : "Search tasks and past conversations"} />
        </div>
      ) : view === "all" ? (
        <form className="tk-add" onSubmit={add}>
          <span className="tk-add-i" aria-hidden="true"><I.plus /></span>
          <input value={text} onChange={e => setText(e.target.value)} placeholder={zh ? "添加任务，Odelia 立即开始" : "Add a task and Odelia starts on it"} aria-label={zh ? "添加任务" : "Add a task"} enterKeyHint="send" />
          <button type="submit" className="tk-add-go" disabled={!text.trim()} aria-label={zh ? "交给 Odelia" : "Hand it to Odelia"}><I.enter /></button>
        </form>
      ) : null}

      {busy && live && !finding && <p className="work-now tk-now"><I.spark /><span>{zh ? "正在做：" : "Working now: "}{b(live.label)}…</span></p>}
      {picked && view === "all" && !finding && <p className="tk-picked">{zh ? `只显示：${picked}` : `Showing only: ${picked}`}<button type="button" className="lnk" onClick={() => setStore(undefined)}>{zh ? "显示全部" : "Show everything"}</button></p>}

      {none ? <p className="quiet tk-none">{zh ? `没有找到“${query}”。换个说法试试，或直接问 Odelia。` : `Nothing matches "${query}". Try other words, or ask Odelia.`}</p> : null}

      {(view === "all" || query) && !none && (["important", "wait", "suggested", "resolved"] as Group[]).map(group)}

      {view === "suggested" && !query && (
        <>
          {offers.length ? <ul className="tk-list tk-solo">{offers.map(idea => row({ key: "i:" + idea.id, group: "suggested", kind: "idea", idea }))}</ul>
            : <p className="quiet tk-none">{zh ? "暂时没有新的建议。记录里出现值得做的事时，会写在这里。" : "Nothing new to take on right now. When your records show something worth doing, it shows up here."}</p>}
          <section className="tk-group tk-g-starters" aria-label={zh ? "Odelia 会办的事" : "Jobs Odelia knows"}>
            <h2 className="tk-gh"><span>{zh ? "或者从这些开始" : "Or start with one of these"}</span></h2>
            <ul className="tk-list">
              {STARTERS.map(j => { const Ico = I[j.icon]; return (
                <li key={j.title.en} className="tk-row tk-starter">
                  <div className="tk-line">
                    <div className="tk-main"><span className="tk-ico" aria-hidden="true"><Ico /></span><span className="tk-tx"><b>{b(j.title)}</b><small>{b(j.back)}</small></span></div>
                    <span className="tk-act"><button type="button" className="sbtn line tk-btn" disabled={busy} onClick={() => ask(b(j.ask))}>{zh ? "开始" : "Start"}</button></span>
                  </div>
                </li>
              ); })}
            </ul>
          </section>
          <section className="tk-group tk-g-starters" aria-label={zh ? "门店的其余大事" : "The rest of a store's life"}>
            <h2 className="tk-gh"><span>{zh ? "门店的其余大事" : "The rest of a store's life"}</span></h2>
            <ul className="tk-list">
              {LIFE.map(j => { const Ico = I[j.icon]; return (
                <li key={j.title.en} className="tk-row tk-starter">
                  <div className="tk-line">
                    <div className="tk-main"><span className="tk-ico" aria-hidden="true"><Ico /></span><span className="tk-tx"><b>{b(j.title)}</b><small>{b(j.back)}</small></span></div>
                    <span className="tk-act"><button type="button" className="sbtn line tk-btn" disabled={busy} onClick={() => ask(b(j.ask))}>{zh ? "开始" : "Start"}</button></span>
                  </div>
                </li>
              ); })}
            </ul>
          </section>
        </>
      )}

      {(view === "scheduled" || query) && !none && (
        <>
          {routines.running.length ? (query ? <section className="tk-group" aria-label={zh ? "定期" : "Scheduled"}><h2 className="tk-gh"><span>{zh ? "定期" : "Scheduled"}</span><em>{routines.running.length}</em></h2>{sched(routines.running)}</section> : <div className="tk-solo">{sched(routines.running)}</div>)
            : !query && !routines.idle.length ? <p className="quiet tk-none">{zh ? "还没有定期任务。告诉 Odelia 要定期做什么，例如“每周一检查在审的申请”。" : "Nothing scheduled yet. Tell Odelia what to do on a schedule, like \"every Monday, check the filings with agencies\"."}</p> : null}
          {routines.idle.length > 0 && (
            <section className="tk-group tk-g-idle" aria-label={zh ? "未运行" : "Not running"}>
              <h2 className="tk-gh"><span>{zh ? "未运行" : "Not running"}</span><em>{routines.idle.length}</em></h2>
              {sched(routines.idle)}
            </section>
          )}
        </>
      )}

      {view === "all" && !finding && (
        <div className="tk-foot">
          <button type="button" className="lnk quiet" onClick={() => openSettings(go, "activity")}>{zh ? "她做过的每件事" : "Everything she's done"}</button>
          <button type="button" className="lnk quiet" onClick={() => openSettings(go, "approvals")}>{zh ? "她不用问就能做的事" : "What she may do without asking"}</button>
        </div>
      )}
    </div>
  );
}

/* a routine's row: when it runs next and when it last ran; a run that could not start or finish, in red */
function RoutineRow({ r, s, open: on, onToggle, unpaid }: { r: Routine; s: RoutineState; open: boolean; onToggle: () => void; unpaid: boolean }) {
  const { b, lang, busy, ask, editWs } = useApp();
  const zh = lang === "zh", today = daysFromNow(0);
  const [sure, setSure] = useState(false);
  const set = (f: (x: Routine) => Routine | null) => editWs(w => ({ ...w, routines: (w.routines ?? []).flatMap(x => (x.id === r.id ? (f(x) ? [f(x)!] : []) : [x])) }));
  const day = (d: string) => (d === today ? (zh ? "今天" : "today") : d === daysFromNow(1) ? (zh ? "明天" : "tomorrow") : d === daysFromNow(-1) ? (zh ? "昨天" : "yesterday") : fmtDay(d, lang));
  const when = r.paused ? (s.last ? (zh ? `上次运行 ${day(s.last)}` : `last ran ${day(s.last)}`) : (zh ? "尚未运行" : "hasn't run yet"))
    : s.next ? (zh ? `下次 ${day(s.next)}` : `next run ${day(s.next)}`) : "";
  const bad = s.failed && !r.paused
    ? unpaid && s.failed.why === "start" ? null
      : s.failed.why === "start" ? (zh ? `${day(s.failed.day)}未能开始` : `Couldn't start ${day(s.failed.day)}`) : (zh ? `${day(s.failed.day)}未能完成` : `Couldn't finish ${day(s.failed.day)}`)
    : null;
  const wait = unpaid && !r.paused ? (zh ? "开通方案后开始运行" : "Runs once your plan starts") : "";
  return (
    <li className={`tk-row tk-routine${on ? " on" : ""}${bad ? " bad" : ""}`}>
      <div className="tk-line">
        <button type="button" className="tk-main" aria-expanded={on} onClick={onToggle}>
          <span className="tk-ico" aria-hidden="true">{r.paused ? <I.pause /> : <I.clock />}</span>
          <span className="tk-tx"><b>{b(r.title)}</b>
            <small>{[b(cadence(r)), wait || when].filter(Boolean).join(zh ? "，" : ", ")}</small>
            {bad ? <small className="tk-bad sev-alert">{bad}</small> : null}
          </span>
        </button>
      </div>
      {on && (
        <div className="tk-body">
          <p className="tk-note"><b>{zh ? "每次她会做：" : "Each time, she does this: "}</b>{r.prompt}</p>
          {bad && <p className="tk-note">{s.failed!.why === "start" ? (zh ? "那天没有开始运行。可以现在运行一次；如果再次发生，请告诉我们。" : "No run began that day. Run it now; if it happens again, tell us.") : (zh ? "上次运行中途失败。可以现在再运行一次。" : "The last run failed partway. Run it again now.")}</p>}
          <div className="tk-acts">
            <button type="button" className="sbtn line" disabled={busy} onClick={() => { set(x => ({ ...x, last: today })); ask(r.prompt); }}>{zh ? "立即运行" : "Run now"}</button>
            {/* Resume: today is the first day it may run again, so the days it sat paused are never read as missed. Its
                weekday or day of the month is written down first (it was read from "from" when none was given). */}
            <button type="button" className="lnk" onClick={() => set(x => (x.paused
              ? { ...x, paused: false, ...(x.every !== "daily" && x.day === undefined ? { day: x.every === "weekly" ? new Date(x.from + "T12:00:00Z").getUTCDay() : new Date(x.from + "T12:00:00Z").getUTCDate() } : {}), from: today }
              : { ...x, paused: true }))}>{r.paused ? (zh ? "恢复" : "Resume") : zh ? "暂停" : "Pause"}</button>
            {sure
              ? <><button type="button" className="lnk" onClick={() => set(() => null)}>{zh ? "确认删除" : "Yes, remove it"}</button><button type="button" className="lnk quiet" onClick={() => setSure(false)}>{zh ? "保留" : "Keep it"}</button></>
              : <button type="button" className="lnk quiet" onClick={() => setSure(true)}>{zh ? "删除" : "Remove"}</button>}
          </div>
        </div>
      )}
    </li>
  );
}

const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
/** "Today" and "Yesterday" read lower case inside a sentence; a weekday or a date stays as it is. */
const lowerDay = (s: string) => (s === "Today" || s === "Yesterday" ? s.toLowerCase() : s);

/** A past conversation as it was said: what you asked, then what she answered. */
function Transcript({ turns }: { turns: { at: string; you: string; agent: string }[] }) {
  const { lang } = useApp();
  return (
    <ol className="tk-talk" aria-label={lang === "zh" ? "对话记录" : "The conversation"}>
      {turns.map((x, i) => (
        <li key={i}>
          {x.you ? <p className="tk-you">{x.you}</p> : null}
          {x.agent ? <div className="tk-her"><Prose text={x.agent} /></div> : null}
        </li>
      ))}
    </ol>
  );
}
