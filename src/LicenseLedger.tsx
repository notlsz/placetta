/* The Licenses page: every license on one line (Dec 9, round 2).

   The founder, first: "the licenses section is too overwhelming ... get each resolved one by one super simply". Then:
   "it should show name of every license, time until deadline, next step for each concise, sharp, clear". So one list
   and nothing folded away. Each row is the license's name (its store under it, or its agency when there is one store),
   the time left to its date, and the
   next step in a few words with the reason under it; a button does the step right there when the owner can (an upload
   opens the file picker, an approval its sheet, a payment the agency's page, a start or finished answers go to Odelia,
   questions open the form). The first row is the one to do now, so it alone has the dark button. Groups say whose turn
   it is (you, an earlier step, Odelia, the agency, done) and nothing else draws a line.

   Copied: Linear's Inbox and OpenAI's task list (one ordered list, one line a thing, the action on the row), Claude's
   settings tables (sentence-case column labels, quiet rows, a pill under the pointer), Duet's one thing first (the dark
   button). The order and the words are src/turn.ts; the row opens the license's drawer. */
import { useMemo, useRef } from "react";
import { useApp } from "./ctx";
import { useTeam } from "./Comments";
import { shortName as personName } from "./collab";
import { I } from "./ui";
import type { Application } from "./model";
import { daysFromNow, fmtDay, sevOf } from "./time";
import { GROUP_SAID, ledger, type LedgerGroup, type LedgerRow, type FocusStep } from "./turn";
import "./ledger.css";

/** The time left to a row's date, said the way a person counts it: days while they're few, then the date. */
function timeLeft(r: LedgerRow, lang: "en" | "zh"): { text: string; tone: string } {
  const zh = lang === "zh";
  // filed and with the agency: its deadline was met, so it says so rather than "No deadline"
  if ((r.days == null || !r.date) && r.group === "agency") return { text: zh ? "已提交" : "Filed", tone: " none" };
  if (r.days == null || !r.date) return { text: zh ? "无截止日" : "No deadline", tone: " none" };
  const n = r.days, thisYear = r.date.slice(0, 4) === daysFromNow(0).slice(0, 4);
  if (r.group === "done") return { text: fmtDay(r.date, lang, !thisYear), tone: n <= 30 ? sevOf(n) : "" };
  if (n < 0) return { text: zh ? `逾期 ${-n} 天` : `${-n} day${n === -1 ? "" : "s"} late`, tone: sevOf(n) };
  if (n === 0) return { text: zh ? "今天" : "Today", tone: sevOf(n) };
  if (n === 1) return { text: zh ? "明天" : "Tomorrow", tone: sevOf(n) };
  if (n <= 90) return { text: zh ? `${n} 天` : `${n} days`, tone: sevOf(n) };
  return { text: fmtDay(r.date, lang, !thisYear), tone: "" };
}

export function LicenseLedger({ rows: list }: { rows: Application[] }) {
  const { b, lang, ws, busy, cloud, openApp, openApproval, approve, upload, ask } = useApp();
  const zh = lang === "zh";
  const rows = useMemo(() => ledger({ apps: list, approvals: ws.approvals, deadlines: ws.deadlines }, daysFromNow(0)), [list, ws.approvals, ws.deadlines]);
  const pick = useRef<HTMLInputElement>(null);
  const target = useRef<{ app: string; item: string } | null>(null);
  // a business with more than one store reads which store each license is for
  const storeFor = (id: string) => (ws.stores ?? []).find(s => (s.apps ?? []).includes(id));
  const multi = (ws.stores ?? []).filter(s => (s.apps ?? []).length).length > 1;
  // who on the team has it, as the old table said under each name
  const team = useTeam();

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

  const groups = (["you", "waiting", "odelia", "agency", "done"] as LedgerGroup[]).map(g => ({ g, rows: rows.filter(r => r.group === g) })).filter(x => x.rows.length);
  const first = rows.find(r => r.group === "you");
  const txt = (x: { en: string; zh: string } | undefined) => (x ? (zh ? x.zh : x.en) : "");

  return (
    <section className="lg" aria-label={zh ? "全部执照" : "Every license"}>
      <input ref={pick} type="file" hidden multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"
        onChange={e => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; const to = target.current; target.current = null; if (fs.length && to) upload(to.app, to.item, fs); }} />
      {!first && <p className="lg-calm">{zh ? "现在没有需要您处理的。有需要时，Odelia 会告诉您。" : "Nothing needs you right now. Odelia will tell you when something does."}</p>}
      <div className="lg-cols" aria-hidden="true"><span>{zh ? "执照" : "License"}</span><span>{zh ? "期限" : "Due"}</span><span>{zh ? "下一步" : "Next step"}</span></div>
      {groups.map(({ g, rows: rs }) => (
        <div key={g} className={"lg-g lg-" + g}>
          <h3 className="lg-h">{b(GROUP_SAID[g])}<span>{rs.length}</span></h3>
          <ol>
            {rs.map(r => {
              const t = timeLeft(r, lang), why = txt(r.why), store = multi ? storeFor(r.app.id) : undefined;
              const lead = r === first;
              return (
                <li key={r.key} className={"lg-row" + (lead ? " lg-lead" : "")} data-key={r.key}>
                  <button type="button" className="lg-open" onClick={() => openApp(r.app.id)} aria-label={`${b(r.app.name)}, ${t.text}, ${txt(r.now)}`}>
                    <span className="lg-name"><b>{b(r.app.name)}</b><small title={store ? `${b(store.name)}, ${b(r.app.agency)}` : b(r.app.agency)}><span className="lg-where">{store ? b(store.name) : b(r.app.agency)}</span>{(() => {
                      // who on the team has it; its comments are in the drawer (a count here pushed the store off the line)
                      const who = team.assigneeOf({ kind: "app", id: r.app.id });
                      return who ? <span className="lg-who"><I.user />{personName(who)}</span> : null;
                    })()}</small></span>
                    <span className={"lg-due" + t.tone}>{t.text}</span>
                    <span className="lg-next"><span>{txt(r.now)}</span>{why && <small>{why}</small>}</span>
                  </button>
                  <span className="lg-act">
                    {r.step && r.act && <button type="button" className={lead ? "pill ink lg-do lg-go" : "lg-do"} disabled={busy} onClick={() => run(r.step!)}>{txt(r.act)}</button>}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </section>
  );
}
