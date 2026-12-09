/* The Licenses page, one step at a time (Dec 9, the founder: "the licenses section is too overwhelming allow the users
   to easily focus and prioritize most urgent to least and get each resolved one by one super simply even for a dummy").

   The step that matters most is a card with one button that does it right there: an upload opens the file picker, an
   approval its sheet, a payment the agency's page, a start or a finished form goes to Odelia, answers open the form.
   The rest follow in order, each with its own button. What Odelia and the agencies have is one line, and the whole list
   is one tap away. Later puts a step at the end for this visit. Copied: Duet's one message at a time, Instinct's single
   call to action, Linear's ordered Inbox, Perplexity Computer's "everything else runs beside you" (the line under the
   card), and Home's own "Do this next" card. The order and the words are src/turn.ts. */
import { useMemo, useRef, useState } from "react";
import { useApp } from "./ctx";
import type { Application } from "./model";
import { daysFromNow, fmtIn, sevOf } from "./time";
import { I, feeText } from "./ui";
import { findItAsk } from "./StillNeeded";
import { focus, stepSay, type FocusStep } from "./turn";
import "./focus.css";

export const LIST_KEY = "placetta.licenses.list";
const SKIP_KEY = "placetta.licenses.skip";
const readSkip = (): string[] => {
  try { const v = JSON.parse(sessionStorage.getItem(SKIP_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []; } catch { return []; }
};
/** How many of the later steps show before "N more". */
const SHOW = 4;

export function LicenseFocus({ rows, open, setOpen }: { rows: Application[]; open: boolean; setOpen: (v: boolean) => void }) {
  const { b, lang, ws, busy, cloud, openApp, openApproval, approve, upload, ask, t } = useApp();
  const zh = lang === "zh";
  const [skip, setSkip] = useState<string[]>(readSkip);
  const later = (key: string) => setSkip(s => {
    const n = [...s.filter(k => k !== key), key];
    try { sessionStorage.setItem(SKIP_KEY, JSON.stringify(n)); } catch { /* storage off */ }
    return n;
  });
  const f = useMemo(() => focus({ apps: rows, approvals: ws.approvals, deadlines: ws.deadlines }, daysFromNow(0), skip), [rows, ws.approvals, ws.deadlines, skip]);
  const pick = useRef<HTMLInputElement>(null);
  const target = useRef<{ app: string; item: string } | null>(null);
  const [more, setMore] = useState(false);

  /** Do the step: right here when it can be, else where it's done. */
  const run = (s: FocusStep) => {
    const a = s.app, nm = a.name.en.charAt(0).toLowerCase() + a.name.en.slice(1);
    if (s.approval && (s.kind === "approve" || s.kind === "pay")) { if (s.kind === "pay") void approve(s.approval.id); else openApproval(s.approval.id); return; }
    if (s.doc && (s.kind === "upload" || s.kind === "staff")) { target.current = { app: a.id, item: s.doc.id }; pick.current?.click(); return; }
    if (s.kind === "answer") { openApp(a.id, "form", true); return; }
    if (s.kind === "start" || s.kind === "go") {
      if (cloud && cloud.plan === "none") { cloud.openPlans("start"); return; }
      ask(s.kind === "start"
        ? (zh ? `核实${a.name.zh}（${a.agency.zh}）的现行要求，用已有资料填好，并告诉我还需要我提供什么。` : `Verify the ${nm} with ${a.agency.en}, fill it from what you know, and tell me what you still need from me.`)
        : (zh ? `${a.name.zh}的资料已齐，请核对后交我批准提交。` : `My answers for the ${nm} are in. Check them and put it up for my approval.`));
      return;
    }
    openApp(a.id);
  };

  const first = f.steps[0], rest = f.steps.slice(1), shown = more ? rest : rest.slice(0, SHOW);
  const others = [
    f.odelia.length ? (zh ? `Odelia 正在办 ${f.odelia.length} 项` : `Odelia has ${f.odelia.length}`) : "",
    f.agency.length ? (zh ? `机构审核中 ${f.agency.length} 项` : `${f.agency.length} ${f.agency.length === 1 ? "is" : "are"} with the agency`) : "",
    f.waiting.length ? (zh ? `${f.waiting.length} 项在等前一步` : `${f.waiting.length} wait on an earlier step`) : "",
    f.done.length ? (zh ? `已批准 ${f.done.length} 项` : `${f.done.length} approved`) : "",
  ].filter(Boolean);
  const othersLine = !others.length ? "" : zh ? others.join("，") + "。" : others.join(", ").replace(/^./, c => c.toUpperCase()) + ".";
  const due = (s: FocusStep) => s.days == null ? null
    : <span className={"lf-due" + sevOf(s.days)}>{s.days < 0 ? (zh ? `已逾期 ${-s.days} 天。` : `${-s.days} day${s.days === -1 ? "" : "s"} late. `) : zh ? `${fmtIn(s.days, lang)}到期。` : `Due ${fmtIn(s.days, lang).toLowerCase()}. `}</span>;
  // the why line without its date, which leads in its own tone (src/severity.css)
  const why = (s: FocusStep, short = false) => { const w = stepSay(s, short).why; return zh ? w.zh.replace(/^(已逾期 \d+ 天|今天到期|\d+ 天后到期)。/, "") : w.en.replace(/^It (was due|is due)[^.]*\.\s*/, ""); };

  return (
    <section className="lf" aria-label={zh ? "下一步" : "What to do next"}>
      <input ref={pick} type="file" hidden multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"
        onChange={e => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; const to = target.current; target.current = null; if (fs.length && to) upload(to.app, to.item, fs); }} />
      {first ? (
        <div className="lf-card" key={first.key} data-focus={first.key}>
          <p className="lf-k"><span>{zh ? "下一步" : "Next for you"}</span>{f.steps.length > 1 && <span className="lf-n">{zh ? `共 ${f.steps.length} 项` : `1 of ${f.steps.length}`}</span>}</p>
          <h2>{b(first.app.name)}</h2>
          <p className="lf-meta"><span>{b(first.app.agency)}</span>{first.kind !== "staff" && <span>{feeText(first.app, t)}</span>}</p>
          <p className="lf-why">{due(first)}{why(first)}</p>
          <div className="lf-act">
            <button type="button" className="pill ink lf-go" disabled={busy} onClick={() => run(first)}>{b(stepSay(first).act)}</button>
            {first.kind === "upload" && first.doc && <button type="button" className="lf-lnk" disabled={busy} onClick={() => ask(b(findItAsk(first.doc!.label, first.app.name)))}>{zh ? "帮我找" : "Find it for me"}</button>}
            <button type="button" className="lf-lnk" onClick={() => openApp(first.app.id)}>{zh ? "详情" : "Details"}</button>
            {f.steps.length > 1 && <button type="button" className="lf-lnk" onClick={() => later(first.key)}>{zh ? "稍后" : "Later"}</button>}
          </div>
        </div>
      ) : (
        <div className="lf-card lf-calm">
          <p className="lf-k"><span>{zh ? "下一步" : "Next for you"}</span></p>
          <h2>{zh ? "现在没有需要您处理的。" : "Nothing needs you right now."}</h2>
          <p className="lf-why">{othersLine || (zh ? "有需要时，Odelia 会告诉您。" : "Odelia will tell you when something does.")}</p>
        </div>
      )}
      {shown.length > 0 && (
        <div className="lf-then">
          <p className="lf-th">{zh ? "之后，按先后顺序" : "Then, in order"}</p>
          <ol>
            {shown.map((s, i) => (
              <li key={s.key} className="lf-row">
                <button type="button" className="lf-open" onClick={() => openApp(s.app.id)}>
                  <span className="lf-i" aria-hidden="true">{i + 2}</span>
                  <span className="lf-tx"><b>{b(s.app.name)}</b><small>{due(s)}{why(s, true)}</small></span>
                </button>
                <button type="button" className="lf-do" disabled={busy} onClick={() => run(s)}>{b(stepSay(s).act)}</button>
              </li>
            ))}
          </ol>
          {rest.length > SHOW && <button type="button" className="lf-more" onClick={() => setMore(m => !m)}>{more ? (zh ? "收起" : "Show fewer") : (zh ? `再看 ${rest.length - SHOW} 项` : `${rest.length - SHOW} more`)}</button>}
        </div>
      )}
      <div className="lf-rest">
        {first && othersLine && <p>{othersLine}</p>}
        <button type="button" className="lf-list" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span>{open ? (zh ? "收起完整列表" : "Hide the full list") : (zh ? `查看全部 ${f.total} 项执照` : `See all ${f.total} licenses`)}</span><I.chev />
        </button>
      </div>
    </section>
  );
}
