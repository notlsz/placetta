import { checkAddress, RULE_LABEL } from "./forms/addressCheck";
import { docsMissing, isOpen, shortName as stepShort, waitLine, waitsOn } from "./turn";
import { FilingChargeSection } from "./FilingCharge";
import { canFill, onlineOnly, ONLINE_ONLY } from "./forms/canFill";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Ask, FOLLOWS, fileLine, onDesk, valuesOn } from "./Desk";
import { letters, readied } from "./firstAnswers";
import { askLine, follows, nearOf } from "./plain";
import { OnDesk, Slip, slipRows, slipTitle, thingOfApproval } from "./DeskThing";
import { SheetPages, SheetView } from "./SheetView";
import { signSpotOf } from "./forms/fill";
import { signRule } from "./forms/esign";
import { billLaterNote } from "./forms/billLater";
import { adoptedPng } from "./adoptedSignature";
import { routeOf, takesSaid } from "./approvalRoute";
import { byHand } from "./whiteGlove.ts";
import { whoFiles, WHO_SAYS } from "./firstRun.ts";

/** The form goes as Placetta's own copy of the PDF, which carries the signature: by email, fax or certified mail. */
const paperRoute = (app?: Application) => { const r = routeOf(app); return r === "email" || r === "fax" || r === "mail"; };
import { ThinkingOrb } from "thinking-orbs";
import { FillIt } from "./FillIt";
import { FilingLive } from "./FilingLive";
import { AskSpecialist } from "./Specialist";
import { StatusTimeline } from "./StatusTimeline";
import { useApp, type Signed, type Tab } from "./ctx";
import type { Application, Approval, CheckItem, Doc, Field } from "./model";
import { openSettings } from "./openSettings";
import { formById, METHOD } from "./forms/registry";
import { saveFile } from "./files";
import * as api from "./cloud/api";
import { fmtDay } from "./time";
import { daysFromNow, fmtStamp } from "./time";
import { denialAppeal } from "./finish";
import { NOT_A_LAW_FIRM, ROUTE_NAME } from "./appeals";
import { preflight } from "./smart";
import { holdsFor } from "./sentinel";
import { SentinelApp } from "./SentinelPanel";
import { riskBlocks, riskFlags } from "./risk";
import { RiskCard, useRisk } from "./RiskCard";
import { ProofPanel } from "./Proof";
import { OdeliaBrowser, embedUrl } from "./OdeliaBrowser";
import { cardFiles, SENDS_MAIL } from "./sendFiles";
import { FileCard, I, LevelTag, Modal, Pill, Sheet, StatusChip, feeText, feeTotal } from "./ui";
import { INK, RouteLine } from "./pages";
import { audit, filingBlockers, setCheck, isBlank } from "./core";
import { findItAsk } from "./StillNeeded";
import { clockDays, clockLine } from "./staffClock";
import { heldBy } from "./closedHold";
import { B } from "./bi";
import { BY_HAND } from "./guard";
import { Working } from "./Bot";
import { SuggestInput } from "./Suggest";
import { fieldSource, stateSource } from "./suggestions";

/** A line of the form, edited: what the workspace already knows for it, one tap away (src/suggestions.ts). */
function FieldEdit({ f, value, onValue, onEnter, label, options }: { f: Field; value: string; onValue: (v: string) => void; onEnter: () => void; label: string; options?: string[] }) {
  const { ws, lang, t } = useApp();
  const { source, fixed } = useMemo(() => fieldSource(ws, f.label.en, lang, options), [ws, f.label.en, lang, options]);
  return <SuggestInput lang={lang} value={value} onValue={onValue} source={source} fixed={fixed} placeholder={t("empty")} aria-label={label}
    onKeyDown={e => { if (e.key === "Enter") onEnter(); }} />;
}
import { AllowRule } from "./AllowRule";
import { FilledStatus, OnlineAnswers } from "./FilledForm";
import { fileable } from "./forms/versions";
import { awayLines } from "./connectorFacts";
import { lineAnswer } from "./storeContact";
import { ExpeditePick, StepTime } from "./ExpeditePick";
import { choices, expediteStep } from "./expedite";
import { Corrections } from "./PlanCorrections";
/* Team review: the permit's comment thread and who it's assigned to (src/Comments.tsx) */
import { AssignPicker, CommentThread, useItemThread, useTeam } from "./Comments";

/* ------------------------- application, opened ------------------------- */

export function AppDrawer({ id, tab, edit, version, onTab, onClose }: { id: string; tab: Tab; edit: boolean; version?: number; onTab: (t: Tab) => void; onClose: () => void }) {
  const { b, t, lang, ws, openApproval, busy, cloud, ask } = useApp();
  const team = useTeam();
  /* The drawer scrolls as one (Dec 5, the founder: "don't make scroll for visas at the bottom"). Until then the header
     (title, agency, the agency's words, assign) stood still and the tab's content scrolled in what was left under it,
     a strip a few lines tall with its own scrollbar. Now the top row stays, the title moves into it once it scrolls
     away, the tabs stick under it, and a new tab starts at its top. */
  const scroller = useRef<HTMLDivElement>(null);
  const tabMark = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [mini, setMini] = useState(false);
  useEffect(() => {
    const h = titleRef.current, s = scroller.current;
    if (s) s.scrollTop = 0;   // another permit opens at its top; the observer's first answer sets the top row
    if (!h || !s || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setMini(!e.isIntersecting), { root: s, threshold: 0 });
    io.observe(h);
    return () => io.disconnect();
  }, [id]);
  const pick = (k: Tab) => {
    onTab(k);
    // reading below the tabs: the next tab opens at its top, under the tabs, not wherever the last one was scrolled to
    const s = scroller.current, m = tabMark.current;
    if (s && m && s.scrollTop > m.offsetTop) s.scrollTop = m.offsetTop;
  };
  const a = ws.apps.find(x => x.id === id);
  /* An application opens on its form: the agency's own page with what's on it, beside everything about it (a phone has it
     over its lines). Touch a line on the paper, or its row, and it's asked in plain words; the letters land as typed. */
  const wide = useWide(1100), sheet = !!a && onDesk(a), [line, setLine] = useState<string | null>(null), [text, setText] = useState("");
  const typed = line && text.trim() ? { [line]: text } : {}, penOk = !!a && !["approved", "review", "filing"].includes(a.status);
  const pen = (lid: string | null) => {
    const v = lid ? a?.fields.find(f => f.id === lid)?.value ?? "" : "";
    setLine(lid); setText(BY_HAND.test(v) || isBlank(v) ? "" : v);
    if (lid && tab !== "form") onTab("form");   // a line touched while reading the fees: its question is on the form's tab
    if (lid) requestAnimationFrame(() => { const s = scroller.current, m = tabMark.current; if (s && m && s.scrollTop !== m.offsetTop) s.scrollTo({ top: m.offsetTop, behavior: "smooth" }); });
  };
  useEffect(() => { setLine(null); setText(""); }, [id]);
  // a phone opens it at the form: its name and the tabs stay on top, the rest about it is a scroll up
  useLayoutEffect(() => { const s = scroller.current, m = tabMark.current; if (s && m && sheet && !wide && tab === "form") s.scrollTop = m.offsetTop; }, [id]);   // eslint-disable-line react-hooks/exhaustive-deps
  // "Edit first" on an approval, or an application just started: straight to the first line still empty
  useEffect(() => { const f = edit && sheet && penOk ? a?.fields.find(x => isBlank(x.value) && askLine(a.official!, x.id)) : undefined; if (f) pen(f.id); }, [id, edit]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!a) return null;
  const talk = team.openCount({ kind: "app", id });
  const appr = ws.approvals.find(x => x.app === id && x.kind !== "upload");
  const done = a.checklist.filter(c => c.state !== "missing").length;
  const zh = lang === "zh";
  // A row from the instant plan (src/plan/preview.ts): readable in full; the paid moment is asking Odelia to fill and file it.
  const who = whoFiles(a);
  const fillAndFile = () => {
    if (cloud && cloud.plan === "none") { cloud.openPlans("start"); return; }
    onClose();
    ask(zh ? `核实${a.name.zh}（${a.agency.zh}）的现行要求，用已有资料填好，并告诉我还需要我提供什么。` : `Verify the ${a.name.en} with ${a.agency.en}, fill it from what you know, and tell me what you still need from me.`);
  };
  const tabs: { k: Tab; l: string; n?: string }[] = [
    { k: "progress", l: t("tab_progress") },
    { k: "check", l: t("tab_check"), n: `${done}/${a.checklist.length}` },
    { k: "form", l: t("tab_form") },
    { k: "fees", l: t("tab_fees") },
    { k: "receipt", l: cloud?.filings.some(x => x.app_id === a.id && x.status !== "canceled") ? (zh ? "证明" : "Proof") : t("tab_receipt") },
    { k: "comments", l: zh ? "评论" : "Comments", n: talk ? String(talk) : undefined },
  ];
  const facts = (
    <>
      <div className={"sh-top sh-pin" + (mini ? " mini" : "")}>
        <span className="sh-chips"><LevelTag l={a.level} /><StatusChip s={a.status} a={a} /></span>
        <b className="sh-mini" aria-hidden={!mini}>{b(a.name)}</b>
        <button type="button" className="icbtn close" onClick={onClose} aria-label={t("close")}><I.x /></button>
      </div>
      <div className="sh-scroll" ref={scroller}>
      <header className="sh-h">
        <h2 ref={titleRef}>{b(a.name)}</h2>
        {a.when && <p className="sh-when">{b(a.when)}</p>}
        {a.plain && <p className="sh-plain">{b(a.plain)}</p>}
        <p className="sh-ag">
          <span>{b(a.agency)}</span>
          {a.source.url && <a href={a.source.url} target="_blank" rel="noopener noreferrer" title={t("source")}>{a.source.label}<I.ext /></a>}
        </p>
        <SourceQuote a={a} />
        {a.notes?.map(n => (
          <div key={n.id} className="sh-note">
            <p><b>{b(n.title)}</b> {b(n.text)}</p>
            <SourceQuote a={{ source: n.source }} />
            <a href={n.source.url} target="_blank" rel="noopener noreferrer" title={t("source")}>{n.source.label}<I.ext /></a>
          </div>
        ))}
        {a.next &&<p className="sh-next">{a.critical && <em>{t("critical")}</em>}{b(a.next)}</p>}
        <AppealPanel a={a} onClose={onClose} />
        <SentinelApp a={a} />
        <div className="sh-asg"><AssignPicker item={{ kind: "app", id: a.id }} title={a.name} /></div>
        {a.preview && <p className="sh-pv"><I.spark />{a.status === "ready"
          // filled at sign-up (src/plan/prefill.ts) on the registry's own copy of the agency's form
          ? (zh ? "已根据您的注册信息填好机构官方表格。提交前，快哉会对照机构现行要求核对。" : "Filled from your signup on the agency's own form. Placetta checks it against the agency's current rules before filing.")
          : WHO_SAYS[who].note[lang]}</p>}
      </header>
      <div ref={tabMark} aria-hidden="true" />
      <div className="sh-h sh-tabs">
        <nav className="seg tabs" role="tablist">
          {tabs.map(x => <button key={x.k} type="button" role="tab" aria-selected={tab === x.k} onClick={() => pick(x.k)}>{x.l}{x.n && <span>{x.n}</span>}</button>)}
        </nav>
      </div>
      <div className="sh-body">
        {tab === "progress" && <Progress a={a} />}
        {tab === "check" && <Checklist a={a} />}
        {tab === "form" && sheet && <LinePen a={a} line={line} text={text} setText={setText} pen={pen} ok={penOk} wide={wide} />}
        {tab === "form" && <FormPreview key={a.id + String(edit && !sheet)} a={a} startEdit={edit && !sheet} version={version} sheet={sheet} line={line} pen={sheet && penOk ? pen : undefined} />}
        {tab === "fees" && <Fees a={a} />}
        {tab === "receipt" && <ProofPanel a={a} fallback={<Receipt a={a} />} />}
        {tab === "comments" && <AppComments a={a} />}
      </div>
      </div>
      {appr ? (
        <footer className="sh-f">
          <span><I.pause />{t("waitingYou")}</span>
          <Pill kind="ink" disabled={busy} onClick={() => openApproval(appr.id)}>{t("review")}</Pill>
        </footer>
      ) : a.preview && !["filing", "review", "approved"].includes(a.status) ? (
        <footer className="sh-f sh-f-pv">
          {/* who files it, said the way the first screen says it (src/firstRun.ts whoFiles). Until 2026-12-03 every row
              said "Odelia fills and files it", a company registration handed in at a counter in Macau included. */}
          <span>{WHO_SAYS[who].foot[lang]}</span>
          <Pill kind="ink" disabled={busy} onClick={fillAndFile}>{WHO_SAYS[who].act[lang]}</Pill>
        </footer>
      ) : null}
    </>
  );
  if (!sheet || !wide) return <Sheet label={b(a.name)} onClose={onClose}>{facts}</Sheet>;
  return (
    <Sheet label={b(a.name)} onClose={onClose} className="sh-desk">
      <SheetPages key={a.id} official={a.official!} values={{ ...valuesOn(a), ...typed }} lang={lang} focus={line} every={penOk} onPick={penOk ? pen : undefined} label={zh ? `${a.name.zh}，机构原表格` : `${a.name.en}, the agency's own form`} />
      <div className="sh-side">{facts}</div>
    </Sheet>
  );
}

/** Wide enough for the paper and the words beside it. */
function useWide(min: number): boolean {
  const q = `(min-width: ${min}px)`, read = () => typeof window !== "undefined" && !!window.matchMedia?.(q).matches, [on, set] = useState(read);
  useEffect(() => { const m = window.matchMedia?.(q), f = () => set(read()); m?.addEventListener?.("change", f); return () => m?.removeEventListener?.("change", f); }, [q]);   // eslint-disable-line react-hooks/exhaustive-deps
  return on;
}

/** The touched line, asked beside the paper it's on; then the next empty one, until they stop. */
function LinePen({ a, line, text, setText, pen, ok, wide }: { a: Application; line: string | null; text: string; setText: (v: string) => void; pen: (id: string | null) => void; ok: boolean; wide: boolean }) {
  const { lang, ws, editWs, editFields, busy, cloud } = useApp(), zh = lang === "zh", q = line ? askLine(a.official!, line, nearOf(ws, cloud?.email)) : null, f = a.fields.find(x => x.id === line);
  const vals = { ...valuesOn(a), ...(line && text.trim() ? { [line]: text } : {}) };
  const save = (typed: string) => {
    if (!line) return;
    const v = q?.put?.(typed) ?? typed;
    const next = { ...valuesOn(a), [line]: v }, more = follows(a.official, next, ws), from = a.fields.findIndex(x => x.id === line);
    editFields(a.id, { [line]: v });
    // what follows from it, and the approval's words once less is left to write by hand; nothing when the line wasn't
    // saved (a workspace on hold takes no edits)
    editWs(w => w.apps.find(x => x.id === a.id)?.fields.find(y => y.id === line)?.value === f?.value ? w : readied({ ...w, apps: w.apps.map(x => (x.id !== a.id ? x : { ...x, fields: x.fields.map(y => (more[y.id] ? { ...y, value: more[y.id], from: FOLLOWS } : y)) })) }, a.id));
    const open = [...a.fields.slice(from + 1), ...a.fields.slice(0, from)].find(x => isBlank(x.value) && !more[x.id] && x.id !== line && askLine(a.official!, x.id));
    pen(open?.id ?? null);
  };
  return (
    <div className={"lp" + (line ? " on" : "")}>
      {!wide && <SheetView official={a.official!} values={vals} lang={lang} focus={line} how={line ? "close" : "whole"} live={false} onPick={ok ? pen : undefined} label={zh ? `${a.name.zh}，机构原表格` : `${a.name.en}, the agency's own form`} />}
      {q ? <Ask lang={lang} id={q.id} q={q.q} hint={q.hint?.[lang]} as={q.as} picks={q.picks} lead={q.lead} other={q.other} auto={q.auto} value={text} onValue={setText} check={letters} onNext={save} busy={busy} next={B("Save", "保存")}>
        <button type="button" className="lnk quiet" onClick={() => pen(null)}>{zh ? "完成" : "Done"}</button>
      </Ask> : line && f ? <p className="lp-hand"><b>{f.label[lang]}</b> {zh ? "这一栏由签署人在签字时手写，快哉从不保存。" : "The signer writes this one by hand when they sign. Placetta never stores it."} <button type="button" className="lnk quiet" onClick={() => pen(null)}>{zh ? "知道了" : "OK"}</button></p>
        : ok ? <p className="lp-tip"><I.pencil /><span>{zh ? "点表格上的任意一栏即可填写或修改。" : "Touch any line on the form to fill it in or change it."}</span></p> : null}
    </div>
  );
}

/* ------------------------------- denied? appeal ------------------------------- */

/** When the agency says no: the playbook for this permit here (src/appeals), its deadline counted from the decision with
 *  the rule's citation, the file-by date, who should handle it and the next step. The deadline is on Deadlines too
 *  (src/finish.ts scheduleAppeals). Nothing is filed from here: Prepare it hands the case to Odelia, who puts the
 *  appeal up for approval. */
function AppealPanel({ a, onClose }: { a: Application; onClose: () => void }) {
  const { b, lang, ws, cloud, ask, busy, go } = useApp();
  const zh = lang === "zh", today = daysFromNow(0);
  const f = cloud?.filings.find(x => x.app_id === a.id && x.status === "rejected");
  const v = denialAppeal(ws, a, today, f ? { decided: f.decided_at ?? f.updated_at, reason: f.note } : undefined);
  if (!v) return null;
  const src = v.ap.deadline.verified?.source ?? v.ap.sources[0];
  const host = (() => { try { return new URL(src).hostname.replace(/^www\./, ""); } catch { return src; } })();
  const prompt = B(`The ${a.name.en.charAt(0).toLowerCase() + a.name.en.slice(1)} was denied on ${v.decided}. Appeal it: explain the reason plainly, show me fixing and refiling against appealing, and prepare whichever I choose for my approval.`,
    `${a.name.zh}已于 ${v.decided} 被拒，我要申诉：用简单的话解释原因，对比修正重交和上诉两种做法，并按我的选择准备好交我批准。`);
  return (
    <section className="appeal" aria-labelledby={`appeal-${a.id}`}>
      <h3 id={`appeal-${a.id}`}><I.scale />{zh ? "被拒？申诉" : "Denied? Appeal"}</h3>
      <p className="appeal-why">{zh ? `机构于 ${fmtDay(v.decided, lang, true)} 驳回。` : `The agency said no on ${fmtDay(v.decided, lang, true)}.`}{v.reason ? (zh ? `理由：${v.reason}` : ` Its reason: ${v.reason.replace(/^./, c => c.toLowerCase())}`) : ""}</p>
      <dl>
        <div><dt>{zh ? "途径" : "Route"}</dt><dd>{b(v.say.route).replace(/^(The route: |申诉途径：)/, "")}</dd></div>
        <div className={"appeal-dl" + (v.passed ? " passed" : "")}><dt>{zh ? "期限" : "Deadline"}</dt>
          <dd>{v.dl
            ? <><b>{zh ? `${fmtDay(v.dl.date, lang, true)} 前` : `By ${fmtDay(v.dl.date, lang, true)}`}</b>{v.fileBy && v.fileBy !== v.dl.date && !v.passed ? (zh ? `，建议 ${fmtDay(v.fileBy, lang, true)} 前提交` : `, file by ${fmtDay(v.fileBy, lang, true)} to be safe`) : ""}{v.passed ? (zh ? "。按规定推算的期限已过，请核对决定函。" : ". The counted deadline has passed: check the decision letter.") : ""}
              <small>{b(v.say.deadline)} <a href={src} target="_blank" rel="noopener noreferrer">{host}<I.ext /></a></small></>
            : <>{b(v.say.deadline)} <a href={src} target="_blank" rel="noopener noreferrer">{host}<I.ext /></a></>}</dd></div>
        <div><dt>{zh ? "下一步" : "Next step"}</dt><dd>{b(v.say.next).replace(/^(Next: |下一步：)/, "").replace(/^./, c => c.toUpperCase())}<small>{b(ROUTE_NAME[v.tier.route])}</small></dd></div>
      </dl>
      <div className="appeal-act">
        <Pill kind="ink" disabled={busy} onClick={() => { onClose(); ask(b(prompt)); }}>{zh ? "准备申诉" : "Prepare the appeal"}</Pill>
        {v.dl && !v.passed && <button type="button" className="lnk" onClick={() => { onClose(); go("permits", "deadlines"); }}>{zh ? "已列入截止日期" : "On Deadlines"}<I.chevR /></button>}
      </div>
      <p className="appeal-note">{b(NOT_A_LAW_FIRM)}</p>
    </section>
  );
}

/* ------------------------------- comments (Team review) ------------------------------- */

/** The permit's thread: the team's comments, @mentions of teammates, headquarters (when the owner shares with it) and
 *  Odelia, who starts on the permit when an owner or member mentions her. */
function AppComments({ a }: { a: Application }) {
  return <CommentThread source={useItemThread({ kind: "app", id: a.id }, a.name)} />;
}

/* ------------------------------- progress ------------------------------- */

type StepState = "done" | "now" | "next" | "blocked";
/** Every step from prepared to issued, live: the application's status, its checklist and the filing team's record. */
function Progress({ a }: { a: Application }) {
  const { b, lang, ws, cloud, openApproval, openApp } = useApp();
  const zh = lang === "zh";
  const f = cloud?.filings.find(x => x.app_id === a.id && x.status !== "canceled");
  // a row that is another step's result (the company formed, for the EIN) is not a document: it is counted apart and
  // named, with the step it waits on one tap away (Dec 9: the founder's EIN read "1 document still needed" with every
  // answer in, while it waited on the LLC's articles, which were not started)
  const missing = docsMissing(a).length, empty = a.fields.filter(x => !x.value).length;
  const before = waitsOn(a, ws.apps), wait = waitLine(a, ws.apps), firstWait = before[0];
  const prepAt = [...ws.audit].reverse().find(x => x.object.en === a.name.en)?.at;
  const appr = ws.approvals.find(x => x.app === a.id && x.kind === "file");
  const pay = ws.approvals.find(x => x.app === a.id && x.kind === "pay");
  const st = a.status;
  const past = (s: string[]) => s.includes(st);
  const day = (iso?: string | null) => (iso ? fmtDay(iso, lang, true) : "");
  const off = a.official ? formById(a.official) : undefined;
  const tbc = /^(to be confirmed|待确认)$/i.test(b(a.est));
  const steps: { k: string; s: StepState; t: string; d?: string; act?: { l: string; go: () => void } }[] = [
    a.preview && st === "ready"
      ? { k: "prep", s: "done", t: zh ? "根据您的注册信息填好" : "Filled from your signup", d: [off ? off.form : "", zh ? "来自快哉的登记库" : "from Placetta's registry"].filter(Boolean).join(zh ? "，" : ", ") }
      : a.preview
      ? { k: "prep", s: "done", t: zh ? "快哉的登记库列出了这一项" : "Listed from Placetta's registry", d: [off ? off.form : "", zh ? "开始计划后 Odelia 向机构核实并填写" : "Odelia verifies it with the agency and fills it when the plan starts"].filter(Boolean).join(zh ? "，" : ", ") }
      : { k: "prep", s: "done", t: zh ? "快哉准备了申请" : "Placetta prepared the application", d: [off ? off.form : "", day(prepAt)].filter(Boolean).join(zh ? "，" : ", ") },
    { k: "you", s: past(["ready", "filing", "review", "approved"]) || (!missing && !empty) ? "done" : "now",
      t: zh ? "资料与文件" : "Answers and documents",
      d: past(["ready", "filing", "review", "approved"]) || (!missing && !empty) ? (zh ? "已齐全" : "Complete") : [missing ? (zh ? `还差 ${missing} 份文件` : `${missing} document${missing === 1 ? "" : "s"} still needed`) : "", empty ? (zh ? `${empty} 项信息待填` : `${empty} answer${empty === 1 ? "" : "s"} still needed`) : ""].filter(Boolean).join(zh ? "，" : ", ") },
    ...(firstWait && wait && !past(["filing", "review", "approved"]) && !f ? [{ k: "waits", s: (!missing && !empty ? "now" : "next") as StepState,
      t: zh ? "等前一步完成" : "The step before it", d: b(wait),
      act: { l: firstWait.status === "todo" ? (zh ? `开始办理${stepShort(firstWait).zh}` : `Start the ${stepShort(firstWait).en}`) : (zh ? "打开那一步" : "Open that step"), go: () => openApp(firstWait.id) } }] : []),
    { k: "approve", s: past(["filing", "review", "approved"]) || !!f ? "done" : st === "ready" && !before.length ? "now" : "next",
      t: zh ? "您批准提交" : "You approve the filing", d: f ? (zh ? `已于 ${day(f.approved_at)} 批准` : `Approved ${day(f.approved_at)}`) : undefined,
      act: appr ? { l: zh ? "查看并批准" : "Review and approve", go: () => openApproval(appr.id) } : undefined },
    { k: "team", s: past(["review", "approved"]) || f?.status === "submitted" ? "done" : st === "filing" || (f && ["requested", "in_progress", "needs_info"].includes(f.status)) ? (pay || f?.agent_state === "needs_you" ? "blocked" : "now") : "next",
      t: f?.agent_state && f.channel !== "team" ? (zh ? `快哉核对并${CHANNEL[f.channel ?? "portal"]?.zh ?? ""}提交` : `Placetta checks it and submits it ${CHANNEL[f.channel ?? "portal"]?.en ?? ""}`) : (zh ? "快哉核对并提交" : "Placetta checks and submits it"),
      d: pay ? (zh ? "等待您向机构付款" : "Waiting for you to pay the agency fee") : f?.agent_state === "needs_you" ? (zh ? "需要您完成一步" : "Needs you for one step") : f?.status === "needs_info" && f.note ? f.note : f?.agent_log?.length ? (zh ? f.agent_log.at(-1)!.zh : f.agent_log.at(-1)!.en) : f?.requirements_checked ? (zh ? "已按机构现行要求核对" : "Checked against the agency's current requirements") : f ? (zh ? "快哉已接手" : "With Placetta") : undefined,
      act: pay ? { l: zh ? "去付款" : "Pay the agency", go: () => openApproval(pay.id) } : undefined },
    { k: "agency", s: st === "approved" ? "done" : st === "review" ? "now" : "next",
      t: zh ? "机构审核" : "The agency reviews it",
      d: f?.submitted_at ? [zh ? `${day(f.submitted_at)} 提交` : `Submitted ${day(f.submitted_at)}`, f.confirmation_number ? (zh ? `确认号 ${f.confirmation_number}` : `confirmation ${f.confirmation_number}`) : "", tbc ? "" : b(takesSaid(a.est)).replace(/^Usually/, "usually").replace(/[.。]$/, "")].filter(Boolean).join(zh ? "，" : ", ") : tbc ? undefined : b(takesSaid(a.est)) },
    { k: "done", s: st === "approved" ? "done" : "next", t: zh ? "批准并发证" : "Approved and issued",
      d: st === "approved" ? [f?.decided_at ? day(f.decided_at) : "", a.renews ? b(a.renews) : ""].filter(Boolean).join(zh ? "。" : ". ") : a.renews ? (zh ? `续期：${b(a.renews)}` : `Renewal: ${b(a.renews)}`) : undefined },
  ];
  const cur = steps.findIndex(s => s.s !== "done");
  return (
    <div className="pg">
      <p className="pg-live"><i />{cloud ? (zh ? "实时更新：团队或机构有任何进展，这里会立即显示。" : "Live: every change from the team or the agency shows here as it happens.") : (zh ? "进度：团队或机构有任何进展，这里会立即显示。" : "Progress: every change from the team or the agency shows here.")}</p>
      <ol className="pg-steps">
        {steps.map((s, i) => (
          <li key={s.k} className={"st-" + s.s + (i === cur ? " cur" : "")}>
            <span className="dot" aria-hidden="true">{s.s === "done" ? <I.check /> : i + 1}</span>
            <div><b>{s.t}</b>{s.d && <small>{s.d}</small>}{s.act && i === cur && <button type="button" className="pill ink sm" onClick={s.act.go}>{s.act.l}</button>}</div>
          </li>
        ))}
      </ol>
      <StepTime a={a} />
      <ExpeditePick a={a} />
      {f && f.status !== "requested" && <StatusTimeline a={a} filing={f} />}
      {f?.agent_state === "needs_you" && <FinishStep f={f} />}
      {f && cloud?.owner && mineNow(f) && <SendNow f={f} />}
      {f && cloud?.owner && f.channel === "team" && f.status === "submitted" && !f.confirmation_number && <AddConfirmation f={f} />}
      {f && cloud?.owner && f.channel === "team" && f.agent_state === "needs_you" && !!f.portal_url && !f.submit_clicked_at && ["requested", "in_progress"].includes(f.status) && <TeachStep f={f} />}
      <FilingLive app={a.id} embedded />
      {/* a specialist who has the filing already reviews it as they file it */}
      {!(f && byHand(f) && !["accepted", "rejected"].includes(f.status)) && <AskSpecialist app={a} />}
      {f?.note && f.status !== "needs_info" && <p className="note">{zh ? "团队备注：" : "From the team: "}{f.note}</p>}
    </div>
  );
}

function Checklist({ a }: { a: Application }) {
  const { lang } = useApp();
  // the agency's plan review comments, each to its response (src/PlanCorrections.tsx), above what's attached
  if (!a.checklist.length) return <><Corrections a={a} /><p className="quiet">{lang === "zh" ? "这一项不需要附加文件。" : "Nothing to attach for this one."}</p></>;
  return <><Corrections a={a} /><ul className="checklist">{a.checklist.map(c => <CheckRow key={c.id} a={a} c={c} />)}</ul></>;
}

function CheckRow({ a, c }: { a: Application; c: CheckItem }) {
  const { b, t, ws, uploading, upload, busy, ask, lang, editWs, openApp } = useApp();
  const input = useRef<HTMLInputElement>(null);
  const doc = c.doc ? ws.docs.find(d => d.id === c.doc) : undefined;
  // one employee's own credential: its due date from their hire date (src/staffClock.ts), or the one date it needs
  const clock = clockLine(c, daysFromNow(0), heldBy(ws.stores, { app: a.id })), needsHire = c.state === "missing" && !c.hired && clockDays(c.clock) != null;
  const dep = c.dep ? ws.apps.find(x => x.id === c.dep) : undefined;
  const reading = !!uploading && uploading.app === a.id && (uploading.item === c.id || uploading.item === "*") && c.state === "missing" && !c.dep;
  return (
    <li className={"ck ck-" + c.state + (reading ? " reading" : "")}>
      <span className="ck-ico" aria-hidden="true">
        {reading ? <ThinkingOrb state="shaping" size={20} theme="light" color={INK} /> : c.state === "done" ? <I.check /> : c.state === "auto" ? <I.spark /> : null}
      </span>
      <div className="ck-body">
        <b>{b(c.label)}</b>
        {reading ? <Working on size="sm"><span className="reading-pill">{t("reading")}…</span></Working>
          : dep ? <small>{t("comesFrom", { x: b(dep.name) })}</small>
            : clock ? <small className={clock.late ? "ck-late" : undefined}>{b(clock.say)}</small>
            : c.note ? <small>{b(c.note)}</small>
              : c.state === "auto" ? <small>{t("prepares")}</small> : null}
        {doc && <FileCard d={doc} compact />}
        {c.extracted && (
          <div className="extract">
            <span className="ex-h"><I.spark />{t("placettaRead")}</span>
            <dl>{c.extracted.map(([k, v, q], i) => <div key={i}><dt>{b(k)}</dt><dd>{v}{q && <q className="cite">{q}</q>}</dd></div>)}</dl>
          </div>
        )}
        {needsHire && !reading && (
          <label className="ck-hire"><span>{lang === "zh" ? "入职日期" : "Hire date"}</span>
            <input type="date" max={daysFromNow(0)} disabled={busy} onChange={e => { const v = e.target.value; if (/^\d{4}-\d{2}-\d{2}$/.test(v)) editWs(setCheck(a.id, c.id, { hired: v })); }} /></label>
        )}
        {/* a row another step fills: the way to it, as the list's "Waits on" row has (Dec 9, round 2) */}
        {c.state === "missing" && dep && isOpen(dep) && (
          <div className="ck-act">
            <button type="button" className="pill quiet sm" onClick={() => openApp(dep.id)}>{lang === "zh" ? "打开那一步" : "Open that step"}</button>
          </div>
        )}
        {c.state === "missing" && !c.dep && !reading && (
          <div className="ck-act">
            <button type="button" className="pill ink sm" disabled={busy} onClick={() => input.current?.click()}><I.upload />{t("upload")}</button>
            <button type="button" className="pill quiet sm" disabled={busy} onClick={() => ask(b(findItAsk(c.label, a.name)))}>{lang === "zh" ? "帮我找" : "Find it for me"}</button>
            <input ref={input} type="file" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx" hidden onChange={e => { const f = Array.from(e.target.files ?? []); e.target.value = ""; if (f.length) upload(a.id, c.id, f); }} />
          </div>
        )}
      </div>
    </li>
  );
}

/* What the agency accepts on an address line, with the three official sources that say so, and what to do when the
   address given isn't that kind (an address abroad where the agency needs a street address in the state). */
function AddrRule({ form, field, value }: { form: string; field: string; value: string }) {
  const { b, lang } = useApp();
  const c = checkAddress(form, field, value);
  if (!c) return null;
  const n = c.rule.confirmations.length;
  return (
    <div className={"arule" + (c.ok ? "" : " bad")}>
      {!c.ok && c.problem && <p className="awarn"><b>{b(c.problem)}</b> {b(c.rule.ifNone)}</p>}
      <details>
        <summary>{b(RULE_LABEL[c.rule.rule])}{c.rule.rule !== "unconfirmed" ? (lang === "zh" ? `，${n} 个官方来源确认` : `, confirmed by ${n} official sources`) : ""}</summary>
        <p>{b(c.rule.what)}</p>
        <ul>{c.rule.confirmations.map((x, k) => <li key={k}><a href={x.url} target="_blank" rel="noopener noreferrer">{(() => { try { return new URL(x.url).hostname.replace(/^www\./, ""); } catch { return x.url; } })()}<I.ext /></a> <q>{x.quote}</q></li>)}</ul>
      </details>
    </div>
  );
}

/** A line that names another place than the application's store (docs/AUTONOMY.md item 87), settled where the owner reads
 *  it: Use the store's address, or Keep. A filed one is only said to need an amendment. */
function AwayRow({ a, field }: { a: Application; field: string }) {
  const { b, ws, editWs, busy } = useApp();
  const l = awayLines(ws, a.id).find(x => x.field === field);
  if (!l) return null;
  const answer = (choice: "use" | "keep") => {
    const r = lineAnswer(ws, a.id, field, choice);
    if (r.ok) editWs(() => r.ws);   // the line itself changes, or the row goes: nothing more to say
  };
  return (
    <div className="fl-away">
      <p>{l.as ? b(B(`From the store's record: ${l.as}.`, `门店资料：${l.as}。`)) : b(B(`The store's address is ${l.store.address}.`, `门店地址是 ${l.store.address}。`))}{l.at === "filed" ? " " + b(B("This was filed with another one. If the store's is right, it needs an amendment.", "提交时用的是另一个地址。如门店地址正确，需要办理变更。")) : ""}</p>
      <div>
        {l.at !== "filed" && (l.whole || l.as) && <button type="button" className="pill quiet sm fl-use" disabled={busy} onClick={() => answer("use")}>{l.whole ? b(B("Use the store's address", "改用门店地址")) : b(B("Use the store's record", "改用门店资料"))}</button>}
        <button type="button" className="pill quiet sm fl-keep" disabled={busy} aria-label={b(B(`Keep ${l.says}`, `保留 ${l.says}`))} onClick={() => answer("keep")}>{b(B("Keep", "保留"))}</button>
      </div>
    </div>
  );
}

/** `sheet`: the form itself is open beside or over these lines; `pen` asks the line whose row is touched. */
function FormPreview({ a, startEdit, version, sheet, line, pen }: { a: Application; startEdit: boolean; version?: number; sheet?: boolean; line?: string | null; pen?: (id: string) => void }) {
  const { b, t, lang, say, editFields, downloadApp, cloud } = useApp();
  const [making, setMaking] = useState(false);
  const canEdit = !["approved", "review"].includes(a.status) && a.fields.length > 0;
  const [edit, setEdit] = useState(startEdit && canEdit);
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(a.fields.map(f => [f.id, f.value])));
  if (!a.fields.length) return <p className="quiet">{t("noForm")}</p>;
  const save = () => {
    const changed = Object.fromEntries(Object.entries(vals).filter(([k, v]) => a.fields.find(f => f.id === k)?.value !== v));
    if (Object.keys(changed).length) editFields(a.id, changed);
    setEdit(false);
  };
  const off = a.official ? formById(a.official) : undefined;
  // the agency's own blank PDF, for forms Placetta doesn't fill itself: through the server in the app, straight from the agency elsewhere
  const blank = async () => {
    if (!off?.pdf) return;
    if (!cloud) { window.open(off.pdf, "_blank", "noopener,noreferrer"); return; }
    setMaking(true);
    try { const r = await saveFile(`${off.id}.pdf`, await api.officialForm(off.pdf)); if (r === "unavailable") say(t("t_noDl")); }
    catch (e) { say((e as api.ApiError).message); window.open(off.pdf, "_blank", "noopener,noreferrer"); }
    setMaking(false);
  };
  return (
    <div className="formwrap">
      {off && (
        <div className="official">
          <div className="off-h"><I.form /><div><b>{off.form}</b><span>{b(off.title)}</span></div></div>
          {/* one line up front (how it's filed); who files it how, and the notes for foreign owners, behind Details */}
          <p className="off-how">{lang === "zh" ? `${off.agency.zh}，${METHOD[off.method].zh}。` : `${off.agency.en}. ${METHOD[off.method].en}.`}</p>
          {(off.how.en || off.foreign || onlineOnly(off)) && (
            <details className="off-more">
              <summary>{lang === "zh" ? "详情" : "Details"}<I.chev /></summary>
              {off.how.en && <p>{b(off.how)}</p>}
              {off.foreign && <p className="off-note">{b(off.foreign)}</p>}
              {onlineOnly(off) && <p className="off-note">{b(ONLINE_ONLY)}</p>}
            </details>
          )}
          <div className="off-act">
            {off.pdf && !(canFill(off) && a.fields.some(f => f.value)) && <button type="button" className="pill ink sm" disabled={making} onClick={() => void blank()}><I.download />{making ? "…" : lang === "zh" ? "下载官方表格" : "Download the official form"}</button>}
            <a className="pill quiet sm" href={off.pdf ?? off.url} target="_blank" rel="noopener noreferrer">{off.pdf ? (lang === "zh" ? "官方表格" : "Official form") : (lang === "zh" ? "机构办理入口" : "Agency filing page")}<I.ext /></a>
            {off.info !== (off.pdf ?? off.url) && <a className="pill quiet sm" href={off.info} target="_blank" rel="noopener noreferrer">{lang === "zh" ? "机构说明" : "Agency page"}<I.ext /></a>}
          </div>
          {/* the agency's own form as filled, page by page, with its versions; or, for a filing only taken online, the answers as a plain page */}
          {canFill(off) && a.fields.some(f => f.value) && <FilledStatus a={a} version={version} bare={sheet} />}
          {!canFill(off) && onlineOnly(off) && a.fields.length > 0 && <OnlineAnswers a={a} />}
        </div>
      )}
      <div className={"paper" + (edit ? " editing" : "")}>
        <div className="paper-h"><span>{b(a.agency)}</span><b>{b(a.form ?? a.name)}</b></div>
        <dl>
          {a.fields.map(f => (
            <div key={f.id} className={[!f.value && "empty", pen && !edit && "pen", line === f.id && "is-lit"].filter(Boolean).join(" ")} onClick={pen && !edit ? e => { if (!(e.target as HTMLElement).closest("button, a, input, select, textarea")) pen(f.id); } : undefined}>
              <dt>{b(f.label)}</dt>
              <dd>
                {edit ? <FieldEdit f={f} value={vals[f.id] ?? ""} onValue={x => setVals(v => ({ ...v, [f.id]: x }))} onEnter={save} label={b(f.label)} options={off?.fields.find(x => x.id === f.id)?.options} />
                  : <span>{f.value || t("empty")}</span>}
                {f.from && !edit && <small>{b(f.from)}</small>}
                {f.quote && !edit && <q className="cite">{f.quote}</q>}
                {!edit && <AwayRow a={a} field={f.id} />}
                {a.official && <AddrRule form={a.official} field={f.id} value={edit ? vals[f.id] ?? "" : f.value} />}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="form-act">
        {edit ? <>
          <button type="button" className="pill ink" onClick={save}>{t("save")}</button>
          <button type="button" className="pill quiet" onClick={() => { setVals(Object.fromEntries(a.fields.map(f => [f.id, f.value]))); setEdit(false); }}>{t("cancel")}</button>
        </> : <>
          {canEdit && <button type="button" className="pill quiet" onClick={() => setEdit(true)}><I.pencil />{t("edit")}</button>}
          <button type="button" className="pill quiet" onClick={() => downloadApp(a.id)}><I.download />{a.official ? (lang === "zh" ? "下载填写答案" : "Download your answers") : t("download") + " PDF"}</button>
        </>}
      </div>
      <p className="note">{a.official ? (lang === "zh" ? "这些是机构官方表格上的栏目，按表格顺序排列。快哉从不保存社会安全号、ITIN 或护照号，这些由签署人手写。" : "These are the lines on the agency's own form, in its order. Placetta never stores an SSN, ITIN or passport number; the signer writes those by hand.") : t("formFor")}</p>
    </div>
  );
}

function Fees({ a }: { a: Application }) {
  const { b, t } = useApp();
  const total = feeTotal(a);
  return (
    <div className="fees">
      <dl className="card feelist">
        {a.fees.map((f, i) => <div key={i}><dt>{b(f.label)}</dt><dd>{feeText(a, t, f)}</dd></div>)}
        <div className="tot"><dt>{t("total")}</dt><dd>{feeText(a, t)}</dd></div>
      </dl>
      {a.feeNote && <p className="note">{b(a.feeNote)}</p>}
      {total > 0 && <p className="note">{t("paidAfter")}</p>}
      <dl className="card kv">
        <div><dt>{t("th_takes")}</dt><dd>{b(a.est)}</dd></div>
        {a.renews && <div><dt>{t("k_renewal")}</dt><dd>{b(a.renews)}</dd></div>}
        {a.source.url && <div><dt>{t("source")}</dt><dd><a href={a.source.url} target="_blank" rel="noopener noreferrer">{a.source.label}<I.ext /></a></dd></div>}
        {/* the agency's sentence as its page reads, marked in its language as SourceQuote marks it: a screen reader says
            an English quote in English on the Chinese page (Dec 9) */}
        {a.source.quote && <div><dt>{t("src_quote")}</dt><dd className="src-q" lang={a.source.quoteEn ? undefined : "en"}>“{a.source.quote}”</dd></div>}
        {a.source.quoteEn && <div><dt>{t("src_quote_en")}</dt><dd className="src-q" lang="en">“{a.source.quoteEn}”</dd></div>}
        {a.specialist && <div><dt>{t("specialist")}</dt><dd>{b(a.specialist)}</dd></div>}
        {a.source.checked && <div><dt>{t("src_checked")}</dt><dd>{a.source.checked}</dd></div>}
      </dl>
    </div>
  );
}

/** The sentence on the agency's page that states the requirement, as read (in English, as the agency wrote it), and the
    day it was read: under the source link, so the link is proof rather than a pointer. */
export function SourceQuote({ a }: { a: Pick<Application, "source"> }) {
  const { t } = useApp();
  if (!a.source.quote) return null;
  return (
    <blockquote className="src-q" lang={a.source.quoteEn ? undefined : "en"}>
      <span className="src-q-l">{t("src_quote")}</span> “{a.source.quote}”
      {a.source.quoteEn && <span className="src-q-t" lang="en"> ({a.source.quoteEn})</span>}
      {a.source.checked && <span className="src-q-d"> {t("src_checked")} {a.source.checked}</span>}
    </blockquote>
  );
}

function Receipt({ a }: { a: Application }) {
  const { t, ws } = useApp();
  const d = a.receipt ? ws.docs.find(x => x.id === a.receipt) : undefined;
  if (!d) return <p className="quiet">{t("noReceipt")}</p>;
  return (
    <div className="receipt">
      <FileCard d={d} />
      <dl className="card kv">
        <div><dt>{t("au_time")}</dt><dd className="mono">{fmtStamp(d.at)}</dd></div>
        <div><dt>{t("ap_fee")}</dt><dd>{feeText(a, t)}</dd></div>
      </dl>
    </div>
  );
}

/* ------------------------------- approval ------------------------------- */

export function ApproveModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { b, t, lang, ws, approve, openApp, busy, cloud, go, ask } = useApp();
  // a one-tap fix changes the answers, so the card is put up again for them: follow it to its replacement
  const a = ws.approvals.find(x => x.id === id) ?? (() => { const next = ws.closed.find(x => x.id === id)?.withdrawn?.next; return next ? ws.approvals.find(x => x.id === next) : undefined; })();
  const risk = useRisk(a);
  const [override, setOverride] = useState(false);
  const [sig, setSig] = useState<Signed | null>(null);
  // Sign once: the signature this owner adopted, placed with this one tap where the agency takes an electronic signature
  const [saved, setSaved] = useState<{ by: string } | null>(null);
  const [redraw, setRedraw] = useState(false);
  const [lit, setLit] = useState<string | null>(null);   // the line pointed at, on the list or on the paper
  const small = typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 899px)").matches, column = useRef<HTMLDivElement>(null);
  useEffect(() => {   // on a phone: the answer in the middle of the screen is the line the paper shows
    const rows = small ? [...(column.current?.querySelectorAll<HTMLElement>(".on-paper") ?? [])] : [];
    if (!rows.length || typeof IntersectionObserver !== "function") return;
    const seen = new Set<Element>(), io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); const mid = rows.find(r => seen.has(r)); setLit(mid ? mid.id.slice(5) : null); }, { rootMargin: "-62% 0px -30% 0px" });
    rows.forEach(r => io.observe(r));
    return () => io.disconnect();
  }, [small, id]);
  const allow = useRef<(() => void) | null>(null);   // Always allow, ticked on this card (src/AllowRule.tsx): added on approve
  useEffect(() => {
    const ap = ws.approvals.find(x => x.id === id), app0 = ap?.app ? ws.apps.find(x => x.id === ap.app) : undefined;
    const o = app0?.official ? formById(app0.official) : undefined;
    if (!cloud || ap?.kind !== "file" || !o || !signSpotOf(o.id) || !signRule(o.id).eSignOk || !paperRoute(app0)) return;
    let live = true;
    void api.signatureMine(cloud.wsId).then(async s => {
      if (!live || !s || s.withdrawnAt) return;
      const png = await adoptedPng(s);
      if (png && live) { setSaved({ by: s.by }); setSig({ png, name: s.by, ...(s.title ? { title: s.title } : {}), kind: s.kind, adopted: s.id }); }
    }).catch(() => undefined);
    return () => { live = false; };
    // once per card: the adopted signature doesn't change while it's open
  }, [id, cloud?.wsId]);
  if (!a) return null;
  const app = a.app ? ws.apps.find(x => x.id === a.app) : undefined;
  const fee = app && a.kind === "file" ? feeTotal(app) : 0;
  const atts = a.kind === "send" ? cardFiles(a, ws).files : app ? app.checklist.map(c => (c.doc ? ws.docs.find(d => d.id === c.doc) : undefined)).filter((d): d is Doc => !!d) : [];
  const data = a.kind === "send" || a.kind === "change" ? a.data ?? [] : app?.fields ?? [];
  const off = app?.official ? formById(app.official) : undefined;
  // a signature line Placetta can place, on a form whose agency takes an electronic signature (src/forms/esign.ts) and
  // that goes as Placetta's copy of the PDF (email, fax, certified mail); an agency's site takes its own
  const needSig = !!cloud && a.kind === "file" && !!off && !!signSpotOf(off.id) && signRule(off.id).eSignOk && paperRoute(app);
  const left = app && a.kind === "file" ? filingBlockers(app) : { empty: [], missing: [] };
  const pf = preflight(ws, a, daysFromNow(0));
  // a card for answers that changed since it was put up, or a filled form that doesn't match them, can't be approved
  const gate = fileable(ws, a);
  // Sentinel's look across the business (one EIN on every filing): what the line check, the list above and the filled
  // form's gate don't already show
  const held = app && a.kind === "file" ? holdsFor(ws, app.id, daysFromNow(0)).filter(x => !x.kind.startsWith("line.") && !x.kind.startsWith("read.") && x.kind !== "ready.missing") : [];
  const blocked = left.empty.length + left.missing.length + pf.errors.length + held.length > 0 || !gate.ok || (!!risk && riskBlocks(risk, override));
  const zh = lang === "zh";
  // the filing itself beside the decision: the agency's own form with these answers on it (src/SheetView.tsx)
  const paper = app && a.kind === "file" && onDesk(app) ? app : null;
  // no page of the agency's to draw, and room beside the words: the message as they'll get it (edited here, it changes
  // there), the lines that go into the agency's site, or its bill
  const slip = !paper && !small && app && a.kind === "file" && app.fields.length > 0 ? app : null, thing = !paper && !small && !slip && (a.kind === "send" || a.kind === "pay" || (a.kind === "change" && !!a.data?.length)) ? thingOfApproval(a, app, lang, { files: atts }) : null;
  const two = !!(paper || slip || thing), promise = <>{t("ap_note")} {cloud ? (a.kind === "file" ? t("ap_team") : "") : t("ap_sim")}</>;
  const side = (
    <>
      <header className="m-h">
        <span className="m-eyebrow"><I.lock />{t("ap_title")}</span>
        <h2>{b(paper ? fileLine(paper) : a.title)}</h2>
        <p>{[a.agency && b(a.agency), app?.form && b(app.form)].filter(Boolean).join(lang === "zh" ? "。" : ". ")}</p>
        <p className="appr-tx ap-route"><RouteLine a={a} app={app} noFaster={!!app && a.kind === "file" && choices(app).length > 0} /></p>
        <button type="button" className="icbtn close" onClick={onClose} aria-label={t("close")}><I.x /></button>
      </header>
      <div className="m-body">
        {risk && <RiskCard a={a} risk={risk} override={override} setOverride={setOverride} />}
        {(a.kind === "send" || a.kind === "change") && pf.checked > 0 && (
          <section className={"ap-check" + (pf.errors.length ? " bad" : pf.warnings.length ? " warn" : " ok")} aria-live="polite">
            <h3><I.check />{pf.errors.length || pf.warnings.length
              ? (zh ? `已核对 ${pf.checked} 项：${pf.errors.length ? `${pf.errors.length} 项需要更正` : ""}${pf.errors.length && pf.warnings.length ? "，" : ""}${pf.warnings.length ? `${pf.warnings.length} 项请留意` : ""}` : `Checked ${pf.checked} lines: ${[pf.errors.length && `${pf.errors.length} to fix`, pf.warnings.length && `${pf.warnings.length} to look at`].filter(Boolean).join(", ")}`)
              : (zh ? `已核对 ${pf.checked} 项，格式、日期、地址和费用均无问题` : `Checked ${pf.checked} lines: formats, dates, address and fee all check out`)}</h3>
            {(pf.errors.length > 0 || pf.warnings.length > 0) && (
              <ul>
                {[...pf.errors, ...pf.warnings].map((c, i) => <li key={i} className={c.level}><b>{b(c.label)}</b> {b(c.note)}</li>)}
              </ul>
            )}
          </section>
        )}
        {app && a.kind === "file" && <Estimates app={app} />}
        {!gate.ok && !("estimates" in gate && gate.estimates) && <section className="ap-left" role="alert"><h3>{b(gate.why)}</h3></section>}
        {held.length > 0 && (
          <section className="ap-left" role="alert" data-sentinel="">
            <h3>{zh ? "Sentinel 发现，需先更正" : "Sentinel found this. Fix it before filing"}</h3>
            <ul>{held.map(x => <li key={x.id}>{b(x.note)}</li>)}</ul>
            {held[0].fix && <button type="button" className="pill sm" disabled={busy} onClick={() => { onClose(); ask(b(held[0].fix!)); }}><I.spark />{zh ? "交给 Odelia 更正" : "Have Odelia fix it"}</button>}
          </section>
        )}
        {left.empty.length + left.missing.length > 0 && (
          <section className="ap-left" role="alert">
            <h3>{lang === "zh" ? "提交前还需要" : "Needed before it can be filed"}</h3>
            <ul>
              {left.empty.map((l, i) => <li key={"f" + i}>{b(l)}</li>)}
              {left.missing.map((l, i) => <li key={"d" + i}>{b(l)}<small>{lang === "zh" ? "文件" : " (document)"}</small></li>)}
            </ul>
            {app && <button type="button" className="pill sm" disabled={busy} onClick={() => { onClose(); ask(b(findItAsk(B([...left.empty, ...left.missing].map(x => x.en).join(", "), [...left.empty, ...left.missing].map(x => x.zh).join("、")), app.name, true))); }}><I.spark />{zh ? "交给 Odelia 找齐" : "Have Odelia find these"}</button>}
          </section>
        )}
        <section>
          <h3>{t("ap_does")}</h3>
          <ol className="does">{a.does.map((d, i) => <li key={i}>{b(d)}</li>)}{app && a.kind === "file" && (() => { const x = expediteStep(app); return x ? <li data-expedite-step="">{b(x)}</li> : null; })()}</ol>
        </section>
        {!slip && <section>
          <h3>{a.kind === "send" ? (zh ? "发送内容（可直接修改）" : "What will be sent (edit it here)") : t("ap_data")}</h3>
          {a.kind === "send"
            ? <SendFields a={a} />
            : <dl className="kv data">{data.filter(f => !(a.kind === "file" && BY_HAND.test(f.value.trim()))).map(f => <div key={f.id} id={"ap-l-" + f.id} className={[f.confirm && "est", paper && "on-paper", lit === f.id && "is-lit"].filter(Boolean).join(" ") || undefined} onMouseEnter={paper ? () => setLit(f.id) : undefined} onClick={paper ? () => setLit(f.id) : undefined}><dt>{b(f.label)}</dt><dd>{f.value || t("empty")}{f.confirm && <em className="est-tag">{zh ? "待确认" : "Estimate"}</em>}</dd></div>)}</dl>}
          {/* the lines the signer writes on the signed copy (an SSN, and on a form filled at sign-up whatever only the
              owner knows): listed together, so what Placetta sends and what you write are plain to see */}
          {a.kind === "file" && (() => {
            const hand = data.filter(f => BY_HAND.test(f.value.trim()));
            return hand.length > 0 && (
              <div className="ap-hand">
                <p>{zh ? `签字时由您手写的 ${hand.length} 栏` : hand.length === 1 ? "The line you write by hand when you sign" : `The ${hand.length} lines you write by hand when you sign`}</p>
                <ul>{hand.map(f => <li key={f.id}>{b(f.label)}</li>)}</ul>
              </div>
            );
          })()}
          {a.kind === "send" && cloud && (() => {
            const mail = cloud.integrations.find(i => SENDS_MAIL.includes(i.kind) && i.status === "connected");
            return mail
              ? <p className="note">{zh ? `批准后从 ${mail.account ?? (mail.kind === "gmail" ? "Gmail" : mail.kind === "mailbox" ? "您的邮箱" : "Outlook")} 发出。对方回复时，Odelia 会第一时间告诉您。` : `Approving sends it from ${mail.account ?? (mail.kind === "gmail" ? "your Gmail" : mail.kind === "mailbox" ? "your mailbox" : "your Outlook")}. Odelia tells you as soon as they reply.`}</p>
              : <p className="note">{zh ? "连接 Gmail、Outlook、QQ 邮箱、163 邮箱或企业邮箱后，批准即可直接发送并跟踪回复。" : "Connect Gmail, Outlook, or a QQ, 163 or company mailbox, and approving sends it for you and tracks the reply."} <button type="button" className="linkbtn" onClick={() => { onClose(); openSettings(go, "integrations"); }}>{zh ? "去连接" : "Connect now"}</button></p>;
          })()}
        </section>
        }
        {atts.length > 0 && (
          <section>
            <h3>{t("ap_att")}</h3>
            <div className="files">{atts.map(d => <FileCard key={d.id} d={d} compact />)}</div>
          </section>
        )}
        {needSig && (
          <section>
            <h3>{lang === "zh" ? "签名" : "Signature"}</h3>
            {saved && !redraw
              ? <>
                  <p className="note">{lang === "zh" ? `批准即在这份表格上使用您已采用的签名（${saved.by}）。每次使用都会随申报记录在案。` : `Approving places the signature you adopted (${saved.by}) on this form. Each placement is recorded with the filing.`}</p>
                  <button type="button" className="linkbtn" onClick={() => { setRedraw(true); setSig(null); }}>{lang === "zh" ? "改用这次手写" : "Sign this one differently"}</button>
                </>
              : <>
                  <p className="note">{lang === "zh" ? "签名只用于这份表格，不会保存用于其他表格。" : "Your signature goes on this form only and is never kept for another."}</p>
                  <SignaturePad onChange={setSig} />
                </>}
          </section>
        )}
        {app && a.kind === "file" && <ExpeditePick a={app} />}
        <AllowRule a={a} commit={allow} onClose={onClose} />
        {app && a.kind === "file" && <FilingChargeSection approvalId={a.id} app={app} />}
        {app && a.kind === "file" && (
          <section>
            <h3>{t("ap_fee")}</h3>
            <dl className="kv feelist">
              {app.fees.map((f, i) => <div key={i}><dt>{b(f.label)}</dt><dd>{feeText(app, t, f)}</dd></div>)}
              <div className="tot"><dt>{t("total")}</dt><dd>{feeText(app, t)}</dd></div>
            </dl>
            {fee > 0 && <p className="note">{cloud ? t("paidDirect") : t("paidAfter")}</p>}
            {!fee && (() => { const later = billLaterNote(app.official, daysFromNow(0)); return later && <p className="note">{b(later)}</p>; })()}
          </section>
        )}
        {(two || small) && <p className="note ap-promise">{promise}</p>}
      </div>
      <footer className="m-f">
        {(!(two || small) || cloud?.termsHold) && <p>{cloud?.termsHold && <span className="ap-hold" role="note">{lang === "zh" ? "请先在页面顶部接受更新后的条款，然后再批准。" : "Accept the updated Terms at the top of the page to approve this."} </span>}{!(two || small) && promise}</p>}
        <div className="m-btns">
          {/* not now: nothing is sent, and the card waits where it was */}
          <button type="button" className="pill quiet ap-deny" onClick={onClose}>{zh ? "暂不" : "Not now"}</button>
          {app && <button type="button" className="pill quiet" onClick={() => { onClose(); openApp(app.id, "form", true); }}><I.pencil />{t("ap_edit")}</button>}
          <Pill kind="ink" disabled={busy || blocked || (needSig && !sig) || !!cloud?.termsHold} onClick={() => { allow.current?.(); approve(a.id, sig ?? undefined, risk && a.kind === "file" ? riskFlags(risk, override && risk.level === "high" ? { at: new Date().toISOString() } : undefined) : undefined); onClose(); }}>{b(a.action)}</Pill>
        </div>
      </footer>
    </>
  );
  if (!two) return <Modal label={b(a.title)} onClose={onClose} wide>{side}</Modal>;
  if (!paper) return (
    <Modal label={b(a.title)} onClose={onClose} wide className="ap-desk">
      {slip ? <OnDesk scroll label={zh ? `${slip.name.zh}，将按此填写` : `${slip.name.en}, as it goes to the agency`} thing={{ cap: slip.name, node: <Slip title={b(slipTitle(slip))} by={b(slip.agency)} rows={slipRows(slip, lang)} lang={lang} /> }} /> : <OnDesk scroll label={b(thing!.cap)} thing={thing!} />}
      <div className="ap-side">{side}</div>
    </Modal>
  );
  const asFiled = zh ? `${paper.name.zh}，机构原表格，将按此提交` : `${paper.name.en}, the agency's own form, as it will be filed`;
  return (
    <Modal label={b(a.title)} onClose={onClose} wide className="ap-desk">
      {/* wide: the whole form to read, page by page. On a phone it stays on top, and as the answers scroll by it turns to
          the line being read */}
      {small ? <SheetView official={paper.official!} values={valuesOn(paper)} lang={lang} focus={lit} how={lit ? "close" : "whole"} live={false} label={asFiled} />
        : <SheetPages official={paper.official!} values={valuesOn(paper)} lang={lang} focus={lit} onPick={id => { setLit(id); document.getElementById("ap-l-" + id)?.scrollIntoView({ block: "center", behavior: "smooth" }); }} label={asFiled} />}
      <div className="ap-side" ref={column}>{side}</div>
    </Modal>
  );
}

/** An email or text waiting for approval: every line editable in place, the checks above re-run as you type. */
/** Odelia's estimates on a filing card (Field.confirm): each line with her best guess, editable, and one tap to confirm
 *  it. The card can't be approved until every one is confirmed or changed (src/forms/versions.ts fileable). Changing a
 *  value puts the card up again with the new answers, as any edit does. */
function Estimates({ app }: { app: Application }) {
  const { b, lang, editWs, busy } = useApp();
  const est = app.fields.filter(f => f.confirm);
  const [vals, setVals] = useState<Record<string, string>>({});
  if (!est.length) return null;
  const zh = lang === "zh";
  const confirm = (ids: string[]) => editWs(w => audit("you", B(ids.length === 1 ? "Confirmed an estimate" : `Confirmed ${ids.length} estimates`, `确认了 ${ids.length} 项估填`), app.name,
    B(est.filter(f => ids.includes(f.id)).map(f => `${f.label.en}: ${(vals[f.id] ?? f.value).trim()}`).join("; "), est.filter(f => ids.includes(f.id)).map(f => `${f.label.zh}：${(vals[f.id] ?? f.value).trim()}`).join("；")))({
    ...w, apps: w.apps.map(x => (x.id !== app.id ? x : { ...x, fields: x.fields.map(f => (ids.includes(f.id) ? { ...f, value: (vals[f.id] ?? f.value).trim() || f.value, confirm: false, from: B("You confirmed", "您已确认") } : f)) })),
  }));
  return (
    <section className="ap-est" aria-live="polite">
      <h3>{zh ? `Odelia 估填了 ${est.length} 项，请确认或修改` : est.length === 1 ? "Odelia estimated 1 line. Confirm or change it" : `Odelia estimated ${est.length} lines. Confirm or change them`}</h3>
      <ul>
        {est.map(f => (
          <li key={f.id}>
            <label htmlFor={"est-" + f.id}>{b(f.label)}{f.from && <small>{b(f.from)}</small>}</label>
            <input id={"est-" + f.id} className="inp" value={vals[f.id] ?? f.value} onChange={e => setVals(v => ({ ...v, [f.id]: e.target.value }))} />
            <button type="button" className="pill quiet sm" disabled={busy || !(vals[f.id] ?? f.value).trim()} onClick={() => confirm([f.id])}>{zh ? "确认" : "Confirm"}</button>
          </li>
        ))}
      </ul>
      {est.length > 1 && <button type="button" className="lnk" disabled={busy} onClick={() => confirm(est.map(f => f.id))}>{zh ? `全部确认（${est.length} 项）` : `Confirm all ${est.length}`}</button>}
    </section>
  );
}

function SendFields({ a }: { a: Approval }) {
  const { b, lang, editWs } = useApp();
  const set = (id: string, value: string) => editWs(w => ({ ...w, approvals: w.approvals.map(x => (x.id === a.id ? { ...x, data: (x.data ?? []).map(f => (f.id === id ? { ...f, value } : f)) } : x)) }));
  return (
    <div className="sendf">
      {(a.data ?? []).map(f => {
        const long = f.id === "msg" || /message|内容|body/i.test(f.label.en) || f.value.length > 120;
        return (
          <label key={f.id} className="sendf-row">
            <span>{b(f.label)}</span>
            {long
              ? <textarea value={f.value} rows={Math.min(16, Math.max(6, f.value.split("\n").length + 1))} onChange={e => set(f.id, e.target.value)} placeholder={lang === "zh" ? "在此填写" : "Write it here"} />
              : <input value={f.value} inputMode={f.id === "to" ? "email" : undefined} autoComplete="off" spellCheck={f.id !== "to"} onChange={e => set(f.id, e.target.value)} placeholder={f.id === "to" ? "name@example.com" : ""} />}
          </label>
        );
      })}
    </div>
  );
}

const CHANNEL: Record<string, { en: string; zh: string }> = {
  email: { en: "by email", zh: "通过邮件" }, fax: { en: "by fax", zh: "通过传真" }, mail: { en: "by certified mail", zh: "通过挂号信" }, portal: { en: "on the agency's site", zh: "在机构网站上" },
};

/** A hand-back: what Placetta needs, the live view to do it in, and "I've done it, carry on". A filing the business
 *  sends itself (its packet, an owner-only form, a hand-signed form) ends with "I've sent it" and the agency's
 *  confirmation number; Odelia tracks it from there. */
function FinishStep({ f }: { f: NonNullable<ReturnType<typeof useApp>["cloud"]>["filings"][number] }) {
  const { lang, cloud, busy, b } = useApp();
  const zh = lang === "zh";
  const [conf, setConf] = useState("");
  // the live step opens in Odelia's browser here (src/OdeliaBrowser.tsx), not in another tab
  const [pane, setPane] = useState(false);
  const ask = [...(f.agent_log ?? [])].reverse().find(e => ["need_person", "needs_you", "wet_signature"].includes(e.kind));
  const upload = ask?.kind === "wet_signature" && ask.ref === "upload";
  // "Mail me the page" (file function, action kit): the form that needs ink, printed and mailed to the owner, with a
  // return envelope to the agency when it wants the original
  const kitable = ask?.kind === "wet_signature" && (ask.ref === "upload" || ask.ref === "kit_return");
  // The same form with the same answers as one already sent: going on means sending it again, so the button says so.
  const duplicate = ask?.kind === "needs_you" && ask.ref === "duplicate";
  // The agency's site shows a "prove you're human" check: the owner picks who handles it (file function captcha_choice)
  const captcha = (ask?.kind === "needs_you" || ask?.kind === "need_person") && ask.ref === "captcha_choice";
  // the 30-day answer is offered only where the database has it (a project a step behind its code has no such table)
  const [month, setMonth] = useState(false);
  const wsId = cloud?.wsId;
  useEffect(() => { let live = true; if (captcha && wsId) void api.captchaStanding(wsId).then(v => { if (live) setMonth(v !== "none"); }, () => undefined); return () => { live = false; }; }, [captcha, wsId]);
  const otherWay = captcha && /\(c\)/.test(ask?.en ?? "");
  // the business sends it itself (file function: sentByYou)
  const yours = ask?.kind === "wet_signature" || (ask?.kind === "needs_you" && (ask.ref === "yours" || ask.ref === "owner_packet"));
  // a live step on the agency's own page (a CAPTCHA, a code, an ID check, the agency's fee): the browser waits there with
  // everything else filled and notices by itself when the step is done, so opening it is the one button
  const live = ask?.kind === "need_person" && !!f.handoff_url && !yours;
  // the browser is theirs because they asked for it (Take control): Hand back, not "I've done it"
  const control = ask?.kind === "need_person" && ask.ref === "control";
  const app = useApp().ws.apps.find(x => x.id === f.app_id);
  // theirs to send: the site itself where it is filed, not the page that tells about it
  const off = yours && app?.official ? formById(app.official) : undefined, site = off && (off.method === "online" || off.method === "portal") && /^https:/.test(off.url) ? off.url : f.handoff_url;
  const sent = <div className="sent-it">
    <input type="text" className="inp sm" maxLength={60} value={conf} onChange={e => setConf(e.target.value)} disabled={busy}
      placeholder={zh ? "机构确认号" : "Confirmation number"} aria-label={zh ? "机构确认号（如有）" : "Agency confirmation number (if any)"} />
    <button type="button" className={upload ? "pill quiet sm" : "pill ink sm"} disabled={busy} onClick={() => void cloud?.resumeFiling(f.id, false, conf)}>{zh ? "我已发出" : "I've sent it"}</button>
  </div>;
  return (
    <div className="finish-step" role="status">
      <b>{yours ? (zh ? "请您提交这一份" : "This one is yours to send") : control ? (zh ? "您已接管浏览器" : "You have control") : zh ? "完成这一步" : "Finish this step"}</b>
      <p>{ask ? (zh ? ask.zh : ask.en) : zh ? "快哉需要您完成一步。" : "Placetta needs you for one step."}</p>
      {yours && app && cloud?.owner && <FillIt app={app} />}
      {live && !control && <p className="note">{zh ? "其余内容 Odelia 都已填好。页面一往下走，她就会自动继续。" : "Odelia filled everything else. She carries on by herself the moment the page moves on."}</p>}
      <div className="m-btns">
        {f.handoff_url && (live || control)
          ? <button type="button" className={live && !control ? "pill ink sm" : "pill quiet sm"} onClick={() => setPane(true)}>{control ? (zh ? "打开浏览器" : "Open browser") : zh ? "打开这一步" : "Open the step"}</button>
          : site && <a className="pill quiet sm" href={site} target="_blank" rel="noopener noreferrer">{yours ? (zh ? "打开机构网站" : "Open the agency's site") : zh ? "打开" : "Open"}<I.ext /></a>}
        {!cloud?.owner
          // Carrying on, uploading the signed copy and sending again are an owner's; the file function refuses members.
          ? <span className="note">{zh ? "需要工作区所有者完成这一步。" : "An owner of this workspace finishes this step."}</span>
          : upload
          ? <><KitButton f={f} /><label className={`pill ink sm${busy ? " off" : ""}`}>
              {zh ? "上传签名件" : "Upload the signed copy"}
              <input type="file" accept="application/pdf,image/jpeg,image/png" hidden disabled={busy}
                onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) void cloud?.uploadSigned(f.id, f.app_id, file); }} />
            </label>{sent}</>
          : captcha
          ? <>
              <button type="button" className="pill ink sm" disabled={busy} onClick={() => void cloud?.captchaChoice(f.id, "me")}>{zh ? "我来完成" : "I'll do it"}</button>
              <button type="button" className="pill quiet sm" disabled={busy} onClick={() => void cloud?.captchaChoice(f.id, "team")}>{zh ? "由快哉团队完成" : "Placetta's team does it"}</button>
              {otherWay && <button type="button" className="pill quiet sm" disabled={busy} onClick={() => void cloud?.captchaChoice(f.id, "route")}>{zh ? "改用其他方式" : "Send it another way"}</button>}
              <button type="button" className="pill quiet sm" disabled={busy} onClick={() => void cloud?.captchaChoice(f.id, "ask")}>{zh ? "每次都问我" : "Ask me each time"}</button>
              {/* one answer for every agency's site, for 30 days (captcha_standing): a person on the team, never software */}
              {month && <button type="button" className="pill quiet sm" disabled={busy} title={zh ? "30 天内，任何机构网站的真人验证都由快哉团队的工作人员完成。可在设置中随时停止。" : "For 30 days a person on Placetta's team does this on every agency's site. Stop it anytime in Settings."} onClick={() => void cloud?.captchaChoice(f.id, "team_month")}>{zh ? "30 天内全部代办" : "Do them all for 30 days"}</button>}
            </>
          : duplicate
          ? <button type="button" className="pill ink sm" disabled={busy} onClick={() => void cloud?.resumeFiling(f.id, true)}>{zh ? "再次提交" : "Send it again"}</button>
          : yours
          ? <>{kitable && <KitButton f={f} />}{sent}</>
          : control
          ? <button type="button" className="pill ink sm" disabled={busy} onClick={() => void cloud?.resumeFiling(f.id)}>{zh ? "交还" : "Hand back"}</button>
          : <button type="button" className={live ? "pill quiet sm" : "pill ink sm"} disabled={busy} onClick={() => void cloud?.resumeFiling(f.id)}>{zh ? "我已完成，继续" : "I've done it, carry on"}</button>}
      </div>
      {pane && f.handoff_url && <OdeliaBrowser host={hostOfUrl(f.portal_url)} title={b(f.title)} mode={control ? "mine" : "step"} page={{ kind: "live", url: embedUrl(f.handoff_url) }}
        ask={ask ? (zh ? ask.zh : ask.en) : undefined} owner={!!cloud?.owner} busy={busy}
        onHandBack={() => void cloud?.resumeFiling(f.id)} onClose={() => setPane(false)} />}
    </div>
  );
}
const hostOfUrl = (u?: string | null) => { try { return u ? new URL(u).hostname.replace(/^www\./, "") : ""; } catch { return ""; } };

/** "Mail me the page": the owner types where to mail it once; Placetta prints it and mails it (held for the undo
 *  window, cancel until it's printed). After that the card says it's on its way. */
function KitButton({ f }: { f: NonNullable<ReturnType<typeof useApp>["cloud"]>["filings"][number] }) {
  const { lang, cloud, busy } = useApp();
  const zh = lang === "zh";
  const [open, setOpen] = useState(false);
  const [a, setA] = useState({ name: "", line1: "", line2: "", city: "", state: "", zip: "" });
  const stateSrc = useMemo(() => stateSource(lang, { code: true }), [lang]);
  // the kit on its way: the last sign_kit since the card asked for ink, unless it was canceled
  const log = f.agent_log ?? [];
  let onWay = false;
  for (const e of [...log].reverse()) { if (e.kind === "sign_kit_canceled" || e.kind === "wet_signature") break; if (e.kind === "sign_kit") { onWay = true; break; } }
  if (onWay) return <button type="button" className="pill quiet sm" disabled={busy} onClick={() => void cloud?.kitUndo(f.id)}>{zh ? "取消寄送" : "Cancel the mailing"}</button>;
  if (!open) return <button type="button" className="pill quiet sm" disabled={busy} onClick={() => setOpen(true)}>{zh ? "把表格寄给我" : "Mail me the page"}</button>;
  const ok = a.name.trim().length >= 2 && a.line1.trim().length >= 3 && a.city.trim().length >= 2 && /^[A-Za-z]{2}$/.test(a.state.trim()) && /^\d{5}(-\d{4})?$/.test(a.zip.trim());
  const field = (k: keyof typeof a, en: string, zhL: string, max: number, extra: Partial<React.InputHTMLAttributes<HTMLInputElement>> = {}) => (
    <input className="inp sm" value={a[k]} maxLength={max} placeholder={zh ? zhL : en} aria-label={zh ? zhL : en} onChange={e => setA(x => ({ ...x, [k]: e.target.value }))} {...extra} />
  );
  return (
    <form className="kit-addr" onSubmit={e => { e.preventDefault(); if (ok) void cloud?.kitFiling(f.id, { name: a.name.trim(), line1: a.line1.trim(), ...(a.line2.trim() ? { line2: a.line2.trim() } : {}), city: a.city.trim(), state: a.state.trim().toUpperCase(), zip: a.zip.trim() }); }}>
      {field("name", "Name", "收件人", 40, { autoComplete: "name" })}
      {field("line1", "Street address", "街道地址", 64, { autoComplete: "address-line1" })}
      {field("line2", "Suite (optional)", "单元（可选）", 64, { autoComplete: "address-line2" })}
      {field("city", "City", "城市", 40, { autoComplete: "address-level2" })}
      <SuggestInput className="inp sm" lang={lang} fixed value={a.state} onValue={v => setA(x => ({ ...x, state: v }))} source={stateSrc} placeholder={zh ? "州" : "State"} aria-label={zh ? "州" : "State"} />
      {field("zip", "ZIP code", "邮编", 10, { autoComplete: "postal-code", inputMode: "numeric" })}
      <button type="submit" className="pill ink sm" disabled={busy || !ok}>{zh ? "寄给我" : "Mail it to me"}</button>
    </form>
  );
}

/** A specialist has it and hasn't started (file/logic.ts mineNow, the same rule): the owner may send it now instead. */
const mineNow = (f: NonNullable<ReturnType<typeof useApp>["cloud"]>["filings"][number]) => f.status === "requested" && f.agent_state === "handoff" && !f.submit_clicked_at && f.agent_log?.at(-1)?.kind === "white_glove";
function SendNow({ f }: { f: NonNullable<ReturnType<typeof useApp>["cloud"]>["filings"][number] }) {
  const { lang, cloud, busy } = useApp(), zh = lang === "zh";
  return (
    <div className="finish-step" role="note">
      <b>{zh ? "不想等？现在就可以自己提交" : "Rather not wait? Send it now"}</b>
      <p>{zh ? "每一项答案都已备好，一个按钮就能把它们填进机构的网页。您核对后提交，Odelia 继续跟进结果。" : "Every answer is ready, and one button types them into the agency's page. You check it and submit, and Odelia follows it from there."}</p>
      <div className="m-btns"><button type="button" className="pill ink sm" disabled={busy} onClick={() => void cloud?.mineFiling(f.id)}>{zh ? "我现在提交" : "I'll send it now"}</button></div>
    </div>
  );
}

/** A filing the business sent itself, without the agency's confirmation number yet: add it when it comes. */
function AddConfirmation({ f }: { f: NonNullable<ReturnType<typeof useApp>["cloud"]>["filings"][number] }) {
  const { lang, cloud, busy } = useApp();
  const zh = lang === "zh";
  const [conf, setConf] = useState("");
  return (
    <div className="finish-step" role="note">
      <b>{zh ? "补充确认号" : "Add the confirmation number"}</b>
      <p>{zh ? "收到机构的确认号后填在这里，Odelia 会用它查询进度。" : "When the agency sends its confirmation number, add it here. Odelia uses it to check the status."}</p>
      <div className="m-btns sent-it">
        <input type="text" className="inp sm" maxLength={60} value={conf} onChange={e => setConf(e.target.value)} disabled={busy}
          placeholder={zh ? "机构确认号" : "Agency confirmation number"} aria-label={zh ? "机构确认号" : "Agency confirmation number"} />
        <button type="button" className="pill ink sm" disabled={busy || !conf.trim()} onClick={() => void cloud?.addConfirmation(f.id, conf)}>{zh ? "保存" : "Save"}</button>
      </div>
    </div>
  );
}

/** "Show Odelia how" (teach mode): a filing the team takes because Odelia has no steps for its agency's site yet. The
 *  owner can file it once in the live browser while she watches; the steps go to the team's review, then help every
 *  business filing there. While she watches, FinishStep shows the live browser and "I've done it". */
function TeachStep({ f }: { f: NonNullable<ReturnType<typeof useApp>["cloud"]>["filings"][number] }) {
  const { lang, cloud, busy } = useApp();
  const zh = lang === "zh";
  return (
    <div className="finish-step teach-step" role="note">
      <b>{zh ? "教 Odelia 一次" : "Show Odelia how"}</b>
      <p>{zh
        ? "Odelia 还没学过这个机构网站。您可以在实时浏览器中亲自提交一次，Odelia 会在旁记下步骤，从不记录密码或保密号码。快哉核对后，她会为每家在该网站办理的企业提交这份表格，每次提交仍需批准。"
        : "Odelia hasn't learned this agency's site yet. File it once yourself in the live browser while she watches. She writes down the steps, never your password or any secret number. Once Placetta checks them, she files this form there for every business, and each filing still needs its approval."}</p>
      <div className="m-btns"><button type="button" className="pill ink sm" disabled={busy} onClick={() => void cloud?.teachFiling(f.id)}>{zh ? "教 Odelia 一次" : "Show Odelia how"}</button></div>
    </div>
  );
}

/** Sign inside the approval card: a canvas with pointer events and Clear, plus the signer's name and title. */
export function SignaturePad({ onChange }: { onChange: (s: Signed | null) => void }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  const cv = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false), inked = useRef(false);
  const [name, setName] = useState(""), [title, setTitle] = useState("");
  const emit = (n = name, t = title) => {
    const c = cv.current;
    if (!c || !inked.current || !n.trim()) { onChange(null); return; }
    c.toBlob(async b => { if (b) onChange({ png: new Uint8Array(await b.arrayBuffer()), name: n.trim(), title: t.trim() || undefined, kind: "drawn" }); }, "image/png");
  };
  const at = (e: React.PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return [(e.clientX - r.left) * (e.currentTarget.width / r.width), (e.clientY - r.top) * (e.currentTarget.height / r.height)] as const; };
  return (
    <div className="sigpad">
      <canvas ref={cv} width={600} height={160} aria-label={zh ? "签名区" : "Signature pad"}
        onPointerDown={e => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); const ctx = e.currentTarget.getContext("2d")!; const [x, y] = at(e); ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.strokeStyle = "#111"; ctx.beginPath(); ctx.moveTo(x, y); }}
        onPointerMove={e => { if (!drawing.current) return; const ctx = e.currentTarget.getContext("2d")!; const [x, y] = at(e); ctx.lineTo(x, y); ctx.stroke(); inked.current = true; }}
        onPointerUp={() => { drawing.current = false; emit(); }} />
      <div className="sigpad-row">
        <input placeholder={zh ? "签署人姓名" : "Signer's name"} value={name} onChange={e => { setName(e.target.value); emit(e.target.value, title); }} />
        <input placeholder={zh ? "职务" : "Title"} value={title} onChange={e => { setTitle(e.target.value); emit(name, e.target.value); }} />
        <button type="button" className="pill quiet sm" onClick={() => { const c = cv.current; c?.getContext("2d")?.clearRect(0, 0, c.width, c.height); inked.current = false; onChange(null); }}>{zh ? "清除" : "Clear"}</button>
      </div>
    </div>
  );
}
