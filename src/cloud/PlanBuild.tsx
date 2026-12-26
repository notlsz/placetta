import { lazy, Suspense, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { AgentBot } from "../Bot";
import type { Lang } from "../i18n";
import type { Workspace } from "../model";
import { daysFromNow, fmtDay, money } from "../time";
import { formById, formsEntity } from "../forms/registry";
import { canFileLine, firstRunFacts, restLine, untilSay, whoFiles, yearlyLine, type Who } from "../firstRun.ts";
import { estimateSay } from "../smart";
import { HingeLine } from "../OpeningEstimate";
import { placeLabel, zhPlace } from "../plan/line";
import { PLAN_STORE_YEAR_USD, SIMPLE } from "../pricing.ts";
import { paperApp } from "../firstAnswers";
import { fillable } from "../forms/fill";
import { Guard } from "../SafeBoundary";
import { pictured } from "../road/ahead.ts";
import "../firstrun.css";

/* Right after what and where: Odelia builds the plan in front of the owner (Devin's first session: give it the task,
   watch it plan step by step). The plan is the real one, from Placetta's registry, built the moment they pressed
   Start (src/plan/start.ts firstWorkspace, no model call); the rows only appear one after another, a short reveal of
   what's already found (about 100 ms each, never more than 1.6 seconds in all, none with reduced motion).

   Read top to bottom, the way an owner reads it: the answer first (how many licenses, to open where), the two facts
   that follow from it on one line (when it can open, what the agencies charge), then the list, calm: each row its
   number, the license, the agency under it, and on the right who does it and the fee, each in its own column. One
   quiet line for who files what and one for what the date hinges on, then one button. No boxes per row, no stat
   cards: every figure is from the plan (src/firstRun.ts), and the list carries only one number per row. */

const STEP_MS = 100, MAX_MS = 1600;
/** An application whose own page can be shown and written on. */
const onPaper = (a: Workspace["apps"][number]) => !!a.official && a.fields.length > 0 && fillable(a.official);
/** Their own store on the day it opens, with its name over the door: over a visitor's list, for the kinds of store the photographs are of. */
const Ahead = lazy(() => import("../road/Ahead"));
/** The first application, being written on, and every form under it (src/cloud/PlanDesk.tsx). */
const Paper = lazy(() => import("./PlanDesk").then(m => ({ default: m.PlanPaper }))), Forms = lazy(() => import("./PlanDesk").then(m => ({ default: m.PlanShelf })));

export function PlanBuild({ lang, ws, desk, place, instant, busy, err, onBack, onNext, onSkip, onStart, visitor, brand = "", onBrand, actions }: {
  /** The same plan with the store's name on it, as they type it: what the forms on the desk show. */
  desk?: Workspace;
  lang: Lang; ws: Workspace; place: string; instant?: boolean; busy: boolean; err: string; onBack: () => void; onNext: () => void; onSkip: () => void;
  /** Before sign-up (src/cloud/Root.tsx PlanFirst): the plan is the same; the buttons save it, and the hint says what an account adds. */
  visitor?: boolean;
  /** The visitor's first choice: the website's pay page, with this store on it (/start). Saving the plan free is the second. */
  onStart?: () => void;
  /** What a visitor calls their store, and what to do when they say: given, their plan opens on a picture of it. */
  brand?: string; onBrand?: (name: string) => void;
  /** In place of the buttons and their hint: the paywall's plan (src/cloud/Paywall.tsx) under the same free plan. */
  actions?: ReactNode;
}) {
  const zh = lang === "zh";
  const b = (x: { en: string; zh: string }) => x[lang];
  // the local day, as Home counts it (a UTC day showed a different opening date than Home in the evening)
  const today = daysFromNow(0);
  const f = useMemo(() => firstRunFacts(ws, today), [ws, today]);
  const apps = ws.apps;
  const reduce = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [shown, setShown] = useState(() => (instant || reduce ? apps.length : 0));
  useEffect(() => {
    if (shown >= apps.length) return;
    const step = Math.min(STEP_MS, Math.floor(MAX_MS / Math.max(1, apps.length)));
    const t = window.setTimeout(() => setShown(n => n + 1), step);
    return () => window.clearTimeout(t);
  }, [shown, apps.length]);
  const done = shown >= apps.length;
  const pic = !!visitor && !!onBrand && pictured(ws), paper = useMemo(() => { const a = paperApp(ws); return !!a && onPaper(a); }, [ws]);
  // who does it, in a word or two (the full route is the row's title, as the approval card states it: src/approvalRoute.ts)
  const WHO: Record<Who, [string, string]> = {
    odelia: zh ? ["Odelia 提交", "Odelia 直接提交"] : ["Odelia files", "Odelia files it herself"],
    online: zh ? ["快哉在线提交", "在机构网站提交，由 Odelia 或快哉专员代办"] : ["Filed online", "Filed on the agency's own site for you, by Odelia or a Placetta specialist"],
    team: zh ? ["快哉专员提交", "由快哉专员为您提交"] : ["Our specialist", "A Placetta specialist files it for you"],
    prepares: zh ? ["您来寄出", "Odelia 准备好，您来寄出或提交"] : ["You send", "Odelia prepares it, you send it"],
    you: zh ? ["您本人办", "需要您本人办理"] : ["Yours", "Yours to do, like a staff certificate or a visit in person"],
    confirm: zh ? ["确认中", "Odelia 先向机构确认"] : ["Confirming", "Odelia confirms it with the agency first"],
  };
  const fee = (a: Workspace["apps"][number]) => {
    if (a.abstain || a.told) return "";   // told: the government's own words under the row say what it costs
    const tbd = a.fees.some(x => x.tbd), sum = a.fees.reduce((t, x) => t + x.amount, 0);
    return tbd ? (zh ? "机构定价" : "Set by agency") : sum === 0 ? (zh ? "免费" : "Free") : money(sum, a.currency);
  };
  const can = canFileLine(f), rest = restLine(f), yearly = yearlyLine(ws);
  const n = apps.length;
  // a plan with nothing confirmed yet (a country the registry doesn't hold): no opening date is drawn from it, and the
  // next step is confirming, not filling
  const unread = n > 0 && apps.every(a => whoFiles(a) === "confirm");
  // the steps that form the company: they leave the plan once a legal name says it's formed (src/plan/preview.ts)
  const forming = apps.filter(a => { const o = a.official ? formById(a.official) : undefined; return !!o && formsEntity(o); }).length;
  const range = f.opening && f.range && (f.range.fast !== f.opening || f.range.slow !== f.opening)
    ? b(estimateSay(f.opening, f.range)).slice(fmtDay(f.opening, lang, true).length).replace(/^[,，]\s*/, "") : "";
  // when, said once: "Opening Feb 13, 2027" up top, how far off and its likely range in the quiet line under the list
  const when = f.opening ? (zh ? `${fmtDay(f.opening, lang, true)}开业，${b(untilSay(f.opening))}${range ? `，${range}` : ""}。` : `${b(untilSay(f.opening)).replace(/^./, c => c.toUpperCase())}${range ? `, ${range}` : ""}. `) : "";
  // the city as the owner reads it: 洛杉矶, not Los Angeles, CA
  const at = zh ? zhPlace(place) ?? placeLabel(place) : placeLabel(place);
  return (
    <div className={"gate-card wide pv" + (pic ? " pv-pic" : "") + (paper ? " pv-desk" : "")} data-plan-build={done ? "done" : "building"}>
      {/* the answer keeps its place while the list is found, unseen, so nothing under it moves when it appears */}
      <div className="pv-top">
        <header className="pv-head" data-wait={!done || undefined} aria-hidden={!done || undefined}>
          <h1 aria-live="polite">{zh ? `在${/^[A-Za-z0-9]/.test(at) ? " " + at + " " : at}开业需要 ${n} 项执照和许可` : `${n} license${n === 1 ? "" : "s"} to open in ${at}`}</h1>
          <p className="pv-facts">
            {f.opening && <span>{zh ? "预计开业" : "Opening"} <b>{fmtDay(f.opening, lang, true)}</b></span>}
            {f.published > 0 && f.agencyUSD === 0 && f.unpublished > 0 ? <span>{zh ? "机构费用" : "Agency fees"} <b>{zh ? "由各机构定价" : "set by each agency"}</b></span> : f.published > 0 && <span>{zh ? "机构费用" : "Agency fees"} <b>{money(f.agencyUSD)}</b> <small>{f.unpublished ? (zh ? `另有 ${f.unpublished} 项由机构定价` : `plus ${f.unpublished} set by the agency`) : (zh ? "全部已公布" : "all published")}</small></span>}
          </p>
        </header>
        {!done && <header className="pv-building">
          <span className="pv-bot" aria-hidden="true"><AgentBot size={40} busy interactive={false} /></span>
          <p aria-live="polite"><b>{zh ? "Odelia 正在梳理您的计划…" : "Odelia is building your plan…"}</b> {zh ? `已找到 ${shown} 项` : `Found ${shown} so far`}</p>
        </header>}
      </div>
      {/* the store on the day it opens, and beside it the first application, already being written */}
      {(pic || paper) && <div className={"pv-two" + (pic && paper ? "" : " one")}>
        {pic && <Guard quiet><Suspense fallback={<div className="rd-stage rd-ahead" aria-hidden="true" />}><Ahead ws={ws} lang={lang} done={done} brand={brand} onBrand={onBrand!} /></Suspense></Guard>}
        {paper && <Guard quiet><Suspense fallback={<div className="pd-paper"><div className="sv" aria-hidden="true" /></div>}><Paper ws={desk ?? ws} was={ws} lang={lang} /></Suspense></Guard>}
      </div>}
      {paper && done && <Guard quiet><Suspense fallback={null}><Forms ws={desk ?? ws} was={ws} lang={lang} /></Suspense></Guard>}
      <ul className="pv-list" style={{ "--rows": Math.ceil(apps.length / 2) } as CSSProperties} aria-label={zh ? "开业所需的执照和许可，按机构要求的顺序" : "Licenses and permits to open, in the order the agencies want them"}>
        {apps.slice(0, shown).map((a, i) => {
          const who = whoFiles(a), fe = fee(a), [word, full] = WHO[who];
          return (
            <li key={a.id}>
              <span className="pv-n">{i + 1}</span>
              <span className="pv-name"><b>{b(a.name)}</b><small>{b(a.agency)}</small></span>
              <span className={"pv-who pv-" + who} title={full}>{word}</span>
              <span className="pv-fee">{fe}</span>
              {a.told && a.plain && <p className="pv-said">{b(a.plain)}{zh ? "" : " "}<a href={a.source.url} target="_blank" rel="noopener noreferrer">{zh ? `见 ${a.source.label}` : `Read it on ${a.source.label}`}</a></p>}
            </li>
          );
        })}
      </ul>
      {done && (
        <>
          {yearly && <p className="pv-note">{b(yearly)}</p>}
          {(can || rest) && <p className="pv-note">{can ? b(can) : ""}{can && rest && !zh ? " " : ""}{rest ? b(rest) : ""}</p>}
          {f.opening && (f.hinge.length ? <HingeLine hinge={f.hinge} lang={lang} className="pv-note" lead={when} />
            : <p className="pv-note">{when}</p>)}
          {actions ?? <>
          <div className={"pv-act" + (visitor ? " stick" : "") + (visitor && onStart ? " two" : "")}>
            {visitor && onStart ? <button type="button" className="pv-link" disabled={busy} onClick={onNext} data-plan-next="">{zh ? "保存计划，免费" : "Save my plan, free"}</button>
              : <button type="button" className="pv-link" disabled={busy} onClick={onBack}>{zh ? "返回" : "Back"}</button>}
            <span className="pv-go">
              <button type="button" className="pv-link" disabled={busy} onClick={onSkip} data-plan-skip="">{visitor ? (zh ? "已有账户，登录" : "I have an account") : zh ? "先看计划" : "Go to my plan"}</button>
              {visitor && onStart ? <button type="button" className="sbtn ink big" disabled={busy} onClick={onStart} data-plan-start="">{zh ? "交给 Odelia 办理" : "Have Odelia file them"}</button>
              : <button type="button" className="sbtn ink big" disabled={busy} onClick={onNext} data-plan-next="" autoFocus={!visitor}>{busy ? "…" : visitor ? (zh ? "保存计划，免费" : "Save my plan, free") : unread ? (zh ? "让 Odelia 逐项核实" : "Have Odelia confirm them") : zh ? "填写第一份申请" : "Fill my first application"}</button>}
            </span>
          </div>
          <p className="pv-hint">{visitor && onStart ? (zh ? `每家门店每月 ${SIMPLE.planStoreMonthlyUsd} 美元，按年付费为 ${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} 美元（免两个月）。不经您同意，不提交、不付款。` : `$${SIMPLE.planStoreMonthlyUsd} a store a month, or $${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} a year (two months free). Nothing is filed or paid without you.`)
            : visitor ? (zh ? "保存免费。开通门店方案后，Odelia 会填好第一份申请，等您批准。不经您同意，不提交、不付款。" : "Saving it is free. On the store plan, Odelia fills your first application for you to approve. Nothing is filed or paid without you.")
            : unread ? (zh ? "回答 3 个问题，Odelia 就开始查阅每个机构的官方页面，逐项核实要求。" : "3 answers, then Odelia reads each agency's own page and confirms what it asks for.")
            : zh ? "回答 3 个问题，再开通门店方案，Odelia 就会填好第一份申请，等您批准。" : "3 answers, then the store plan, and Odelia fills your first application for you to approve."}
            {!visitor && forming > 0 && (zh ? `公司已经注册？告诉她法定名称，注册公司的 ${forming} 项就会从计划中去掉。` : ` Company already formed? Give its legal name and the ${forming} formation step${forming === 1 ? "" : "s"} drop${forming === 1 ? "s" : ""} off.`)}</p>
          </>}
        </>
      )}
      {err && <p className="gate-err" role="alert">{err}</p>}
    </div>
  );
}
