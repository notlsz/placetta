/* The Licenses page: one overview of every license (Dec 9).

   The founder, in three steps the same day. First: "the licenses section is too overwhelming ... get each resolved one
   by one super simply". Then: "it should show name of every license, time until deadline, next step for each concise,
   sharp, clear". Then: "there should still be an overview: 執照 狀態 費用 下一步". So one table, nothing folded away,
   four columns: the license (its store under it, or its agency when there is one store, and who on the team has it);
   its status, with when it's due under it; its fee; its next step in a few words, with the reason under it. A button
   does the step right there when the owner can (an upload opens the file picker, an approval its sheet, a payment the
   agency's page, a start or finished answers go to Odelia, questions open the form). Rows run in the order to do them:
   the owner's own steps, then what waits on an earlier step, Odelia's, the agencies', the approved. The first row is
   the one to do now, so it alone has the dark button. The status column says whose turn it is, so no group headers
   repeat it.

   Redrawn Dec 16 (the founder: "make the table look exceptional like anthropic and openai"): every row the same
   height, the person beside the store on one line, a faint rule between rows and the column names in view while the
   list scrolls (src/ledger.css says what was wrong and what each change is for). The markup is the same table.

   Copied: Anthropic Console's and OpenAI Platform's tables (quiet column names over a rule, rows of one height with
   a faint rule between, outlined buttons on the right edge), Linear's list (one ordered list, the status on each row,
   the action on the row), Duet's one thing first (the dark button), and Placetta's own old table (the four columns
   the founder named). The order and the words are src/turn.ts; a row opens the license's drawer. */
import { useMemo, useRef, type KeyboardEvent } from "react";
import { useApp } from "./ctx";
import { useTeam } from "./Comments";
import { shortName as personName } from "./collab";
import { I, StatusChip, feeText, feeTotal } from "./ui";
import type { Application } from "./model";
import type { Key } from "./i18n";
import { daysFromNow, fmtDay, sevOf } from "./time";
import { ledger, shownStatus, type LedgerRow, type FocusStep } from "./turn";
import "./ledger.css";

/** When it's due, said the way a person counts it: days while they're few, then the date; for an approved license, the
 *  day to renew it by. Nothing for a license with no date: a filed one's status already says it's in. */
export function dueText(r: Pick<LedgerRow, "group" | "date" | "days">, lang: "en" | "zh", today = daysFromNow(0)): { text: string; tone: string } | null {
  if (r.days == null || !r.date) return null;
  const zh = lang === "zh", n = r.days, day = fmtDay(r.date, lang, r.date.slice(0, 4) !== today.slice(0, 4));
  if (r.group === "done") return { text: zh ? `${day}前续期` : `Renew by ${day}`, tone: n <= 30 ? sevOf(n) : "" };
  if (n < 0) return { text: zh ? `逾期 ${-n} 天` : `${-n} day${n === -1 ? "" : "s"} late`, tone: sevOf(n) };
  if (n === 0) return { text: zh ? "今天到期" : "Due today", tone: sevOf(n) };
  if (n === 1) return { text: zh ? "明天到期" : "Due tomorrow", tone: sevOf(n) };
  if (n <= 90) return { text: zh ? `${n} 天后到期` : `Due in ${n} days`, tone: sevOf(n) };
  return { text: zh ? `${day}到期` : `Due ${day}`, tone: "" };
}

export function LicenseLedger({ rows: list }: { rows: Application[] }) {
  const { b, t, lang, ws, busy, cloud, openApp, openApproval, approve, upload, ask } = useApp();
  const zh = lang === "zh";
  const rows = useMemo(() => ledger({ apps: list, approvals: ws.approvals, deadlines: ws.deadlines }, daysFromNow(0)), [list, ws.approvals, ws.deadlines]);
  const pick = useRef<HTMLInputElement>(null);
  const target = useRef<{ app: string; item: string } | null>(null);
  // a business with more than one store reads which store each license is for
  const storeFor = (id: string) => (ws.stores ?? []).find(s => (s.apps ?? []).includes(id));
  const multi = (ws.stores ?? []).filter(s => (s.apps ?? []).length).length > 1;
  // who on the team has it, as the old table said under each name
  const team = useTeam();
  // the fee in a few words: "Set by the agency" is a cell's whole width in English
  const fee = (a: Application) => { const s = feeText(a, t); return s === t("feeTbd") && !zh ? "Set by agency" : s; };

  /** Do the step: right here when it can be, else where it's done. */
  const run = (s: FocusStep) => {
    const a = s.app, nm = a.name.en.charAt(0).toLowerCase() + a.name.en.slice(1);
    if (s.approval && (s.kind === "approve" || s.kind === "pay")) { if (s.kind === "pay") void approve(s.approval.id); else openApproval(s.approval.id); return; }
    if (s.doc && (s.kind === "upload" || s.kind === "staff")) { target.current = { app: a.id, item: s.doc.id }; pick.current?.click(); return; }
    if (s.kind === "answer") { openApp(a.id, "form", true); return; }
    if (s.kind === "start" || s.kind === "go") {
      if (cloud && cloud.plan === "none") { cloud.openPlans("start"); return; }
      // turned down: she reads what the agency said, fixes it and puts it up again (or says when an appeal is the way)
      if (a.filed?.status === "rejected") {
        ask(zh ? `${a.name.zh}被${a.agency.zh}驳回了。请看机构的理由，修改后交我批准重新提交；如果上诉更合适，告诉我。` : `The ${nm} was denied by ${a.agency.en}. Read why, fix it and put it up for my approval to file again, or tell me if an appeal is the better way.`);
        return;
      }
      ask(s.kind === "start"
        ? (zh ? `核实${a.name.zh}（${a.agency.zh}）的现行要求，用已有资料填好，并告诉我还需要我提供什么。` : `Verify the ${nm} with ${a.agency.en}, fill it from what you know, and tell me what you still need from me.`)
        : (zh ? `${a.name.zh}的资料已齐，请核对后交我批准提交。` : `My answers for the ${nm} are in. Check them and put it up for my approval.`));
      return;
    }
    openApp(a.id);
  };

  const first = rows.find(r => r.group === "you");
  const txt = (x: { en: string; zh: string } | undefined) => (x ? (zh ? x.zh : x.en) : "");
  const keyOpen = (e: KeyboardEvent<HTMLDivElement>, id: string) => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openApp(id); } };

  return (
    <section className="lg" aria-label={zh ? "执照总览" : "License overview"}>
      <input ref={pick} type="file" hidden multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"
        onChange={e => { const fs = Array.from(e.target.files ?? []); e.target.value = ""; const to = target.current; target.current = null; if (fs.length && to) upload(to.app, to.item, fs); }} />
      {!first && <p className="lg-calm">{zh ? "现在没有需要您处理的。有需要时，Odelia 会告诉您。" : "Nothing needs you right now. Odelia will tell you when something does."}</p>}
      <div className="lg-t" role="table" aria-label={zh ? "执照总览" : "License overview"}>
        <div className="lg-cols" role="row">
          <span role="columnheader">{zh ? "执照" : "License"}</span>
          <span role="columnheader">{zh ? "状态" : "Status"}</span>
          <span role="columnheader">{zh ? "费用" : "Fee"}</span>
          <span role="columnheader">{zh ? "下一步" : "Next step"}</span>
          <span role="columnheader"><span className="vh">{zh ? "操作" : "Action"}</span></span>
        </div>
        <div role="rowgroup">
          {rows.map(r => {
            const due = dueText(r, lang), why = txt(r.why), store = multi ? storeFor(r.app.id) : undefined;
            const lead = r === first, who = team.assigneeOf({ kind: "app", id: r.app.id }), f = fee(r.app);
            // a license that waits on an earlier step says "Waiting", whatever its own status (the fire inspection read
            // "Not started" beside "Waits on the building permit")
            const st = r.group === "waiting" ? "waiting" : shownStatus(r.app, list);
            return (
              <div key={r.key} className={"lg-row lg-open lg-r-" + r.group + (lead ? " lg-lead" : "")} data-key={r.key} role="row" tabIndex={0}
                aria-label={[b(r.app.name), r.app.filed?.status === "rejected" ? t("s_denied") : t(("s_" + st) as Key), due?.text, f, txt(r.now)].filter(Boolean).join(", ")}
                onClick={() => openApp(r.app.id)} onKeyDown={e => keyOpen(e, r.app.id)}>
                <span className="lg-name" role="cell"><b title={b(r.app.name)}>{b(r.app.name)}</b><small title={store ? `${b(store.name)}, ${b(r.app.agency)}` : b(r.app.agency)}>
                  <span className="lg-where">{store ? b(store.name) : b(r.app.agency)}</span>
                  {/* who on the team has it; its comments are in the drawer (a count here pushed the store off the line) */}
                  {who && <span className="lg-who"><I.user />{personName(who)}</span>}
                </small></span>
                <span className="lg-st" role="cell"><StatusChip s={st} a={r.app} />{due && <small className={"lg-due" + due.tone}>{due.text}</small>}</span>
                <span className={"lg-fee" + (feeTotal(r.app) ? "" : " quiet")} role="cell">{f}</span>
                <span className="lg-next" role="cell"><span>{txt(r.now)}</span>{why && <small>{why}</small>}</span>
                <span className="lg-act" role="cell">
                  {r.step && r.act && <button type="button" className={lead ? "pill ink lg-do lg-go" : "lg-do"} disabled={busy}
                    onClick={e => { e.stopPropagation(); run(r.step!); }} onKeyDown={e => e.stopPropagation()}>{txt(r.act)}</button>}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
