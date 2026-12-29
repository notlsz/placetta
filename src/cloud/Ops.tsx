import { useCallback, useEffect, useMemo, useState } from "react";
import { useApp } from "../ctx";
import { B, type Bi } from "../model";
import { fmtAgo, money } from "../time";
import { startsBy, taskKind } from "../whiteGlove";
import { fillBookmarklet, fillEntries, fillScript } from "../placettaFill";
import { I, Pill, Select } from "../ui";
import * as api from "./api";
import { openSettings } from "../openSettings";
import { CompanyMetrics } from "../Metrics";
import { AskReply } from "./AskReply";
import { HumanCheckActions } from "./HumanCheck";
import { OpsMore, OpsTabs, useOpsTab } from "./OpsMore";
import { REJECTION_REASONS, rejectionReasonOf } from "../pricing";
import * as ops from "./opsApi";
import { REPORT_MS, WorkClock } from "../overhead";

/* The Placetta team's filing queue. Each request is exactly what the customer approved: the form, the fields,
   the attachments and the agency site. The team checks it against the agency's current requirements, submits it,
   sends the agency's payment link when there's a fee, and uploads the receipt. Every step lands in the
   customer's audit trail (the database writes it). */

const GROUPS: { key: string; label: Bi; match: (f: api.QueueRow) => boolean }[] = [
  { key: "new", label: B("New", "新请求"), match: f => f.status === "requested" },
  { key: "working", label: B("Working", "办理中"), match: f => f.status === "in_progress" },
  { key: "waiting", label: B("Waiting on the customer", "等待客户"), match: f => f.status === "needs_info" },
  { key: "agency", label: B("With the agency", "机构审核中"), match: f => f.status === "submitted" },
  { key: "done", label: B("Done", "已完成"), match: f => ["accepted", "rejected", "canceled"].includes(f.status) },
];

/* Why a task landed with the team (the file function writes these). */
const KIND: Record<string, Bi> = {
  handoff: B("Submit it", "需团队提交"),
  white_glove: B("White glove", "专人服务"),
  review: B("Final check before sending", "发送前核对"),
  check_agency: B("Check it reached the agency", "核实机构是否收到"),
  destination_stale: B("Re-check where this form is sent", "重新核实提交地址"),
  line_health: B("An iMessage line needs care", "iMessage 线路需要处理"),
  ai_spend: B("Unusual AI spend, in saver mode today", "AI 用量异常，今日为节省模式"),
  ask_person: B("A customer asks for a person", "客户请求真人协助"),
  margin: B("AI cost is high against this customer's revenue", "AI 成本相对该客户收入偏高"),
  team_time: B("This filing took longer than its budget", "此项申报用时超出预算"),
  playbook_review: B("Check the steps Odelia learned on a new agency site (Quality tab)", "核对 Odelia 在新机构网站上学会的步骤（质量页）"),
  billing: B("Billing needs a look", "账单需要处理"),
  human_check: B("Solve a human check (a CAPTCHA) in the live browser", "在实时浏览器中完成真人验证（验证码）"),
  security: B("The nightly database security check found something", "夜间数据库安全检查发现问题"),
};

/** The team's minutes on a filing, measured (the founder, Dec 7: "log all filing cost and minutes"). While a person has
 *  the filing open, the tab is on screen and they did something in the last two minutes, the seconds count; once a
 *  minute, and when the filing is closed or the tab hidden, they are reported (team_time_add) and land in the filing's
 *  team minutes and the overhead ledger. Typed minutes still add on top. A report that fails is dropped: a minute lost
 *  is better than a filing page that breaks. */
function useTeamTimer(filingId: string, on: boolean) {
  useEffect(() => {
    if (!on) return;
    const clock = new WorkClock(Date.now());
    const act = () => clock.active(Date.now());
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    evs.forEach(e => window.addEventListener(e, act, { passive: true }));
    const send = () => { const s = clock.take(); if (s > 0) void ops.teamTimeAdd(filingId, s).catch(() => undefined); };
    const tick = window.setInterval(() => clock.tick(Date.now(), document.visibilityState === "visible"), 1000);
    const report = window.setInterval(send, REPORT_MS);
    const hide = () => { if (document.visibilityState === "hidden") send(); };
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.clearInterval(tick); window.clearInterval(report);
      evs.forEach(e => window.removeEventListener(e, act));
      document.removeEventListener("visibilitychange", hide);
      send();
    };
  }, [filingId, on]);
}

/** What Odelia's models cost this month against what the plans pay, with the ten workspaces that cost the most. */
function AiMarginCard() {
  const { lang } = useApp();
  const zh = lang === "zh";
  const [m, setM] = useState<api.AiMargin | null | undefined>(undefined);
  useEffect(() => { void api.aiMarginCompany().then(setM); }, []);
  if (!m) return null;
  const usd = (n: number) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const pct = (n: number | null) => (n == null ? "-" : `${n}%`);
  return (
    <section className="sec">
      <div className="sec-h"><h2>{zh ? "AI 成本" : "AI cost this month"}</h2></div>
      <div className="q-margin">
        <p className="q-margin-line">{zh
          ? `本月 AI 成本 ${usd(m.ai_cost_usd)}，方案收入 ${usd(m.mrr_usd)}（占 ${pct(m.cost_pct)}），AI 毛利率 ${pct(m.gross_margin_pct)}`
          : `AI cost this month: ${usd(m.ai_cost_usd)} of ${usd(m.mrr_usd)} revenue (${pct(m.cost_pct)}), gross margin on AI ${pct(m.gross_margin_pct)}`}</p>
        <p className="note">{zh
          ? `${m.workspaces_using_ai} 个工作区使用了 AI，共 ${m.calls} 次调用。${m.by_vendor.map(v => `${v.provider} ${usd(v.cost_usd)}`).join("，")}`
          : `${m.workspaces_using_ai} workspace${m.workspaces_using_ai === 1 ? "" : "s"} used AI, ${m.calls} call${m.calls === 1 ? "" : "s"}. ${m.by_vendor.map(v => `${v.provider} ${usd(v.cost_usd)}`).join(", ")}`}</p>
        {m.top.length > 0 && (
          <table className="q-margin-t">
            <thead><tr><th>{zh ? "工作区" : "Workspace"}</th><th>{zh ? "AI 成本" : "AI cost"}</th><th>{zh ? "收入" : "Revenue"}</th><th>{zh ? "占比" : "Share"}</th><th>{zh ? "主要用途" : "Mostly"}</th></tr></thead>
            <tbody>{m.top.map(r => (
              <tr key={r.workspace_id}>
                <td>{r.name ?? r.workspace_id.slice(0, 8)}</td>
                <td>{usd(r.ai_cost_usd)}</td>
                <td>{usd(r.revenue_usd)}</td>
                <td>{pct(r.cost_pct)}</td>
                <td>{r.top_roles.slice(0, 2).map(x => x.role).join(", ") || "-"}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </section>
  );
}

function Copy({ text }: { text: string }) {
  const { say, lang } = useApp();
  return <button type="button" className="icbtn copy" title={lang === "zh" ? "复制" : "Copy"} aria-label={lang === "zh" ? "复制" : "Copy"} onClick={() => { void navigator.clipboard?.writeText(text); say(lang === "zh" ? "已复制" : "Copied"); }}><I.copy /></button>;
}

/* Placetta Fill (src/placettaFill.ts): what a specialist uses on any agency page, in their own browser, including sites
   that refuse Odelia's filer and forms abroad with no route of hers. The bookmark fills what fits from what the owner
   approved and never presses submit; the script is the same thing to paste in the console where a site blocks
   bookmarks; the filled form is the owner's approved PDF, for a paper form or an upload. */
function FillKit({ f }: { f: api.QueueRow }) {
  const { lang, say } = useApp();
  const zh = lang === "zh";
  const entries = useMemo(() => fillEntries(f.payload.fields), [f.payload.fields]);
  const bm = useMemo(() => fillBookmarklet(entries), [entries]);
  const script = useMemo(() => fillScript(entries), [entries]);
  if (!entries.length && !f.payload.pdf_path) return null;
  const download = async () => {
    try { const blob = await api.downloadDoc(f.payload.pdf_path!); const u = URL.createObjectURL(blob); const x = document.createElement("a"); x.href = u; x.download = `${(f.payload.official ?? "form").replace(/[^\w-]+/g, "-")}.pdf`; x.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
    catch (e) { say((e as api.ApiError).message); }
  };
  return (
    <section className="q-fill">
      <h3>{zh ? "快哉填表" : "Placetta Fill"}</h3>
      <p className="note">{zh
        ? `在机构的页面上一键填好 ${entries.length} 项已批准的内容（在您自己的浏览器中，任何网站都可用）。它从不点击提交，不覆盖已填内容，不填写护照、银行或密码，12 小时后失效。`
        : `Fills the ${entries.length} approved value${entries.length === 1 ? "" : "s"} into the agency's own page, in your browser, on any site. It never presses submit, never writes over a field, never fills a passport, bank or password field, and stops working after 12 hours.`}</p>
      <div className="m-btns">
        {entries.length > 0 && <a className="pill ink sm" ref={el => { if (el) el.setAttribute("href", bm); }} onClick={e => { e.preventDefault(); say(zh ? "把这个按钮拖到书签栏，然后在机构页面上点击它" : "Drag this to your bookmarks bar, then click it on the agency's page"); }} draggable title={zh ? "拖到书签栏" : "Drag to your bookmarks bar"}>{zh ? "快哉填表（拖到书签栏）" : "Placetta Fill (drag to bookmarks)"}</a>}
        {entries.length > 0 && <button type="button" className="pill quiet sm" onClick={() => { void navigator.clipboard?.writeText(script).then(() => say(zh ? "已复制：在机构页面按 F12，粘贴到控制台" : "Copied: on the agency's page press F12 and paste it in the Console"), () => say(zh ? "无法复制" : "Couldn't copy")); }}>{zh ? "复制填表脚本" : "Copy fill script"}</button>}
        {f.payload.pdf_path && <button type="button" className="pill quiet sm" onClick={() => void download()}><I.download />{zh ? "下载已填表格" : "Download the filled form"}</button>}
      </div>
    </section>
  );
}

function Detail({ f, me, onChange }: { f: api.QueueRow; me: string; onChange: () => void }) {
  // the team's time on an open filing is measured while it is being worked (not once it is decided)
  useTeamTimer(f.id, !["accepted", "rejected", "canceled"].includes(f.status));
  const { b, lang, say } = useApp();
  const [logins, setLogins] = useState<api.AgencyLogin[]>([]);
  const [shown, setShown] = useState<Record<string, string>>({});
  const [conf, setConf] = useState(f.confirmation_number ?? "");
  const [payUrl, setPayUrl] = useState(f.payment_url ?? "");
  const [fee, setFee] = useState(String(f.fee_paid ?? f.fee_estimate ?? ""));
  const [note, setNote] = useState(f.note ?? "");
  const [minutes, setMinutes] = useState("");
  const [reason, setReason] = useState("");
  const [rnote, setRnote] = useState("");
  const [checked, setChecked] = useState(f.requirements_checked);
  useEffect(() => setChecked(f.requirements_checked), [f.requirements_checked]);
  useEffect(() => { void api.listLogins(f.workspace_id).then(setLogins).catch(() => setLogins([])); }, [f.workspace_id]);
  const act = async (patch: Parameters<typeof api.updateFiling>[1], done?: string) => {
    try { await api.updateFiling(f.id, patch); if (done) say(done); onChange(); return true; } catch (e) { say((e as api.ApiError).message); return false; }
  };
  const agent = async (action: "team_approve" | "take_over") => {
    try { await api.teamFiling(f.workspace_id, f.id, action); say(action === "team_approve" ? "Approved. Placetta is sending it." : "It's yours now."); onChange(); } catch (e) { say((e as api.ApiError).message); }
  };
  const reveal = async (id: string) => {
    try { const r = await api.revealLogin(f.workspace_id, id); setShown(s => ({ ...s, [id]: r.password })); setTimeout(() => setShown(s => { const n = { ...s }; delete n[id]; return n; }), 30_000); }
    catch (e) { say((e as api.ApiError).message); }
  };
  const p = f.payload;
  const closed = ["accepted", "rejected", "canceled"].includes(f.status);
  const upload = <label className="pill primary sm upl"><input type="file" hidden onChange={async e => { const file = e.target.files?.[0]; e.target.value = ""; if (!file) return; try { await api.uploadReceipt(f, file); say(lang === "zh" ? "收据已上传" : "Receipt uploaded"); onChange(); } catch (er) { say((er as api.ApiError).message); } }} /><I.upload /><span>{lang === "zh" ? "上传收据或批文" : "Upload receipt or approval"}</span></label>;
  return (
    <div className="q-detail">
      <header>
        <span className="m-eyebrow">{f.business}</span>
        <h2>{b(f.title)}</h2>
        <p>{[f.agency ? b(f.agency) : "", f.approver_email ?? ""].filter(Boolean).join(lang === "zh" ? "，" : ", ")}</p>
      </header>

      <section>
        <h3>{lang === "zh" ? "在哪里提交" : "Where to file"}</h3>
        <p className="q-line">{f.portal_url || p.source?.url ? <a href={f.portal_url || p.source!.url} target="_blank" rel="noreferrer">{f.portal_url || p.source!.url}<I.ext /></a> : "-"}{p.form ? <span>{b(p.form)}</span> : null}</p>
        {logins.length > 0 && (
          <ul className="q-logins">
            {logins.map(l => (
              <li key={l.id}><b>{l.agency}</b><span>{l.username}<Copy text={l.username} /></span>
                {shown[l.id] ? <span className="pw">{shown[l.id]}<Copy text={shown[l.id]} /></span> : <button type="button" className="more" onClick={() => void reveal(l.id)}>{lang === "zh" ? "显示密码（会记录）" : "Show password (logged)"}</button>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <FillKit f={f} />

      {f.agent_state && (
        <section>
          <h3>{lang === "zh" ? "快哉的运行" : "Placetta's run"}</h3>
          <p className="q-line"><span>{f.channel ?? "-"}</span><span>{f.agent_state}</span>{f.attempts ? <span>{f.attempts} tries</span> : null}{f.submit_clicked_at ? <span>submit pressed {f.submit_clicked_at.slice(0, 16)}</span> : null}{f.handoff_url ? <a href={f.handoff_url} target="_blank" rel="noreferrer">Live view<I.ext /></a> : null}</p>
          <ol className="q-log">{(f.agent_log ?? []).map((e, i) => <li key={i}><small>{e.at?.slice(5, 16).replace("T", " ")}</small> {e.en}{e.ref ? <code> {e.ref}</code> : null}</li>)}</ol>
          {f.agent_state === "handoff" && (
            <div className="m-btns">
              {f.channel !== "team" && <button type="button" className="pill ink sm" onClick={() => void agent("team_approve")}>Approve review and send</button>}
              <button type="button" className="pill quiet sm" onClick={() => void agent("take_over")}>Take over</button>
            </div>
          )}
          {(f.agent_state === "running" || f.agent_state === "queued" || f.agent_state === "needs_you") && <button type="button" className="pill quiet sm" onClick={() => void agent("take_over")}>Take over</button>}
        </section>
      )}

      <section>
        <h3>{lang === "zh" ? "客户批准的内容" : "What the customer approved"}</h3>
        <dl className="kv data">{p.fields.map((x, i) => <div key={i}><dt>{b(x.label)}</dt><dd>{x.value || "-"}{x.value && <Copy text={x.value} />}</dd></div>)}</dl>
        {p.attachments.length > 0 && (
          <ul className="q-att">{p.attachments.map(a => <li key={a.path}><button type="button" className="more" onClick={async () => { try { const blob = await api.downloadDoc(a.path); const u = URL.createObjectURL(blob); const x = document.createElement("a"); x.href = u; x.download = a.name; x.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); } catch (e) { say((e as api.ApiError).message); } }}><I.download />{a.name}</button></li>)}</ul>
        )}
        <p className="note">{lang === "zh" ? `预估机构费用 ${money(f.fee_estimate)}，由客户直接支付给机构。` : `Estimated agency fee ${money(f.fee_estimate)}, paid by the customer directly to the agency.`}</p>
      </section>

      <section className="q-steps">
        <h3>{closed ? (lang === "zh" ? "结果" : "Outcome") : lang === "zh" ? "办理" : "Work it"}</h3>
        {f.status === "requested" && <Pill kind="ink" onClick={() => void act({ status: "in_progress", assigned_to: me }, lang === "zh" ? "已接手" : "Started").then(ok => {
          // the owner had been told nobody had started and could send it (file/logic.ts gloveLate): it is the team's again on
          // their card too, so it is never sent twice
          if (ok && f.agent_state === "needs_you") return agent("take_over");
        })}>{lang === "zh" ? "接手办理" : "Start this filing"}</Pill>}
        {closed ? (
          <div className={"q-done" + (f.status === "accepted" ? " good" : "")}>
            <b>{f.status === "accepted" ? (lang === "zh" ? "机构已批准" : "Approved by the agency") : f.status === "rejected" ? (lang === "zh" ? "被机构退回" : "Returned by the agency") : (lang === "zh" ? "客户已取消" : "Canceled by the customer")}</b>
            {f.confirmation_number && <span>{(lang === "zh" ? "确认号 " : "Confirmation ") + f.confirmation_number}</span>}
            {f.note && f.status === "rejected" && <span>{f.note}</span>}
            {f.status === "rejected" && <RejectionFix f={f} act={act} />}
            <span>{f.receipt_path ? (lang === "zh" ? "收据已存入客户文件" : "Receipt is in the customer's documents") : (lang === "zh" ? "尚未上传收据" : "No receipt uploaded yet")}</span>
          </div>
        ) : <>
        <label className="chk"><input type="checkbox" checked={checked} onChange={e => { const v = e.target.checked; setChecked(v); void act({ requirements_checked: v }).then(ok => { if (!ok) setChecked(!v); }); }} />{lang === "zh" ? "已对照机构现行要求核对（提交前必选）" : "Checked against the agency's current requirements (needed before submitting)"}</label>

        <form className="q-form" onSubmit={e => { e.preventDefault(); if (!/^https:\/\//.test(payUrl)) { say(lang === "zh" ? "付款链接须以 https:// 开头" : "The payment link must start with https://"); return; } void act({ status: "needs_info", payment_url: payUrl, fee_paid: Number(fee) || null, note: null }, lang === "zh" ? "已发送付款链接" : "Payment link sent"); }}>
          <b>{lang === "zh" ? "请客户支付机构费用" : "Ask the customer to pay the agency"}</b>
          <input value={payUrl} onChange={e => setPayUrl(e.target.value)} placeholder="https://… (agency payment page)" aria-label="Payment link" />
          <input value={fee} onChange={e => setFee(e.target.value)} inputMode="decimal" placeholder="$" aria-label="Amount" className="sm" />
          <Pill sm>{lang === "zh" ? "发送" : "Send"}</Pill>
        </form>

        <form className="q-form" onSubmit={e => { e.preventDefault(); if (!note.trim()) return; void act({ status: "needs_info", note: note.trim(), payment_url: null }, lang === "zh" ? "已通知客户" : "Customer notified"); }}>
          <b>{lang === "zh" ? "需要客户补充" : "Needs something from the customer"}</b>
          <input value={note} onChange={e => setNote(e.target.value)} placeholder={lang === "zh" ? "例如：请上传房东同意书" : "e.g. Upload the landlord's consent letter"} aria-label="Note" />
          <Pill sm>{lang === "zh" ? "发送" : "Send"}</Pill>
        </form>

        <form className="q-form" onSubmit={e => { e.preventDefault(); if (!checked) { say(lang === "zh" ? "请先核对机构现行要求" : "Check it against the agency's current requirements first"); return; } void act({ status: "submitted", confirmation_number: conf.trim() || null }, lang === "zh" ? "已标记为提交" : "Marked submitted"); }}>
          <b>{lang === "zh" ? "已提交至机构" : "Submitted to the agency"}</b>
          <input value={conf} onChange={e => setConf(e.target.value)} placeholder={lang === "zh" ? "确认号" : "Confirmation number"} aria-label="Confirmation number" />
          <Pill sm kind="ink">{lang === "zh" ? "标记已提交" : "Mark submitted"}</Pill>
        </form>

        <form className="q-form" onSubmit={e => { e.preventDefault(); const n = Math.round(Number(minutes)); if (!(n >= 1 && n <= 1440)) { say(lang === "zh" ? "请输入 1 到 1440 分钟" : "Enter 1 to 1440 minutes"); return; }
          void api.addTeamMinutes(f.id, n).then(r => { setMinutes(""); say(lang === "zh" ? `共 ${r.minutes} 分钟，预算 ${r.budget} 分钟${r.over ? "，已超出" : ""}` : `${r.minutes} minutes in all, budget ${r.budget}${r.over ? ", over it" : ""}`); }, er => say((er as api.ApiError).message)); }}>
          <b>{lang === "zh" ? "团队用时（打开时自动计时，此处可补记）" : "Team time (timed while this is open; add what wasn't)"}</b>
          <input value={minutes} onChange={e => setMinutes(e.target.value)} inputMode="numeric" placeholder={lang === "zh" ? "分钟" : "Minutes"} aria-label={lang === "zh" ? "分钟" : "Minutes"} className="sm" />
          <Pill sm>{lang === "zh" ? "记录" : "Add"}</Pill>
        </form>

        <div className="q-row">
          {upload}
          <Pill sm onClick={() => void act({ status: "accepted" }, lang === "zh" ? "已标记为批准" : "Marked approved")}>{lang === "zh" ? "机构已批准" : "Agency approved"}</Pill>
        </div>
        <form className="q-form" onSubmit={e => { e.preventDefault(); const r = rejectionReasonOf(reason); if (!r) { say(lang === "zh" ? "请选择退回原因" : "Choose why it was returned"); return; } if (!rnote.trim()) { say(lang === "zh" ? "请写一句说明（客户可见）" : "Add a note (the customer sees it)"); return; }
          void act({ status: "rejected", note: rnote.trim(), rejection_reason: r.id, rejection_note: rnote.trim() }, r.ours ? (lang === "zh" ? "已标记为我们的失误：不收费，已付款项将退还。如机构不退规费或再次收费，请向客户赔付该规费（不以抵用额代替）" : "Marked our fault: no charge, anything paid is refunded. If the agency keeps its fee or charges it again, pay the owner that back, in money, not credit") : (lang === "zh" ? "已标记：将收取执照费用" : "Marked: the license price is charged")); }}>
          <b>{lang === "zh" ? "被机构退回" : "Agency returned it"}</b>
          <Select value={reason} onChange={e => setReason(e.target.value)} aria-label={lang === "zh" ? "退回原因" : "Why"}>
            <option value="">{lang === "zh" ? "选择原因" : "Choose why"}</option>
            <optgroup label={lang === "zh" ? "快哉的失误：不收费，退还已付款项，赔付因此损失的机构规费" : "Placetta's fault: no charge, refund anything paid, pay back an agency fee it cost"}>{REJECTION_REASONS.filter(r => r.ours).map(r => <option key={r.id} value={r.id}>{lang === "zh" ? r.label.zh : r.label.en}</option>)}</optgroup>
            <optgroup label={lang === "zh" ? "非快哉的失误：收取执照费用" : "Not Placetta's fault: the license price is charged"}>{REJECTION_REASONS.filter(r => !r.ours).map(r => <option key={r.id} value={r.id}>{lang === "zh" ? r.label.zh : r.label.en}</option>)}</optgroup>
          </Select>
          <input value={rnote} onChange={e => setRnote(e.target.value)} placeholder={lang === "zh" ? "说明（客户可见）" : "Note (the customer sees it)"} aria-label={lang === "zh" ? "说明" : "Note"} />
          <Pill sm kind="quiet">{lang === "zh" ? "标记退回" : "Mark returned"}</Pill>
        </form>
        </>}
        {f.status === "accepted" && !f.receipt_path && <div className="q-row">{upload}</div>}
      </section>
    </div>
  );
}

/** A rejected filing's reason, as marked (outcome pricing): shown, with any dispute from the owner, and changeable. Changing
 *  it to Placetta's fault refunds anything paid (and the team pays back an agency fee it cost, by hand: the Terms of
 *  2026-12-09); to another reason charges the license price (migration 20261105091200). */
function RejectionFix({ f, act }: { f: api.QueueRow; act: (patch: Parameters<typeof api.updateFiling>[1], done?: string) => Promise<boolean> }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  const [r, setR] = useState<api.Rejection | null>(null);
  const [pick, setPick] = useState("");
  const [n, setN] = useState(0);
  useEffect(() => { void api.filingRejection(f.id).then(setR, () => setR(null)); }, [f.id, f.updated_at, n]);
  const cur = rejectionReasonOf(r?.reason);
  const open = !!r?.dispute && !r.dispute.resolved_at;
  return (
    <span className="q-reject">
      <span>{cur ? `${zh ? cur.label.zh : cur.label.en}${cur.ours ? (zh ? "（我们的失误，不收费）" : " (our fault, no charge)") : (zh ? "（已收取执照费用）" : " (license price charged)")}` : (zh ? "尚未标记原因：在标记前不会收费" : "No reason marked yet: nothing is charged until it is")}</span>
      {open && <span>{zh ? "客户提出异议：" : "The owner disputes it: "}{r?.dispute?.note ?? (zh ? "（未附说明）" : "(no note)")}</span>}
      <Select value={pick} onChange={e => setPick(e.target.value)} aria-label={zh ? "更改原因" : "Change the reason"}>
        <option value="">{zh ? "更改原因" : "Change the reason"}</option>
        {REJECTION_REASONS.map(x => <option key={x.id} value={x.id}>{(x.ours ? (zh ? "我们的失误：" : "Our fault: ") : (zh ? "非我们的失误：" : "Not ours: ")) + (zh ? x.label.zh : x.label.en)}</option>)}
      </Select>
      <button type="button" className="more" disabled={!pick || pick === r?.reason} onClick={() => { const x = rejectionReasonOf(pick); if (x) void act({ rejection_reason: x.id }, x.ours ? (zh ? "已改为我们的失误：将退款。如机构不退规费或再次收费，请向客户赔付该规费" : "Changed to our fault: refunded. If the agency keeps its fee or charges it again, pay the owner that back") : (zh ? "已更改原因" : "Reason changed")).then(() => setN(k => k + 1)); }}>{zh ? "保存" : "Save"}</button>
    </span>
  );
}

/** Billing health, for staff: is Stripe set up so a customer who pays gets their plan. Check now makes or repairs the
 *  webhook first (the monitor does the same each day); the list says what's missing and which old prices to archive. */
function BillingHealthCard() {
  const { lang, say } = useApp();
  const zh = lang === "zh";
  const [h, setH] = useState<api.BillingHealth | null>(null);
  const [busy, setBusy] = useState(false);
  const check = async () => {
    setBusy(true);
    try { setH((await api.billingHealth()).health); } catch (e) { const x = e as api.ApiError; say((zh && x.message_zh) || x.message); }
    setBusy(false);
  };
  return (
    <section className="sec">
      <div className="sec-h"><h2>{zh ? "账单健康" : "Billing health"}{h ? <em>{h.ok ? (zh ? "正常" : "OK") : `${h.problems.length}`}</em> : null}</h2>
        <Pill sm kind="quiet" disabled={busy} onClick={() => void check()}>{busy ? "…" : zh ? "立即检查" : "Check now"}</Pill></div>
      {h && (
        <div className="q-margin">
          <p className="q-margin-line">{zh
            ? `密钥：${h.key.set ? (h.key.mode === "live" ? "正式" : "测试") : "未设置"}。Webhook：${h.webhook.exists ? (h.webhook.missing_events.length ? `缺少 ${h.webhook.missing_events.join("、")}` : "已就绪") : "不存在"}。签名密钥：${h.secret.stored || h.secret.env ? "已保存" : "缺失"}。`
            : `Key: ${h.key.set ? h.key.mode : "not set"}. Webhook: ${h.webhook.exists ? (h.webhook.missing_events.length ? `missing ${h.webhook.missing_events.join(", ")}` : "ready") : "missing"}. Signing secret: ${h.secret.stored || h.secret.env ? "stored" : "missing"}.`}</p>
          <table className="q-margin-t">
            <thead><tr><th>{zh ? "价格" : "Price"}</th><th>{zh ? "状态" : "Status"}</th></tr></thead>
            <tbody>{h.prices.map(p => <tr key={p.lookup}><td>{p.lookup}</td><td>{p.ok ? (zh ? "正确" : "OK") : p.found ? (zh ? "金额不符" : "Wrong amount") : (zh ? "未找到" : "Not found")}</td></tr>)}</tbody>
          </table>
          {h.problems.length > 0 && <ul className="note">{h.problems.map((p, i) => <li key={i}>{p}</li>)}</ul>}
          {h.legacy_active.length > 0 && <p className="note">{zh ? "请在 Stripe 中归档这些旧价格（代码已忽略它们）：" : "Archive these old prices in Stripe (the code ignores them): "}{h.legacy_active.join(", ")}</p>}
          <p className="note">{h.tax}</p>
        </div>
      )}
    </section>
  );
}

/** Early access, run from here instead of SQL (migration 20261205060000): on or off with a second press to confirm,
 *  codes to hand out, and who is waiting, oldest first, each let in with one press. Staff with two steps only: the
 *  queue opens only after two-step sign-in, and the database checks it again on every call. */
function EarlyAccessCard() {
  const { lang, say } = useApp();
  const zh = lang === "zh";
  const [a, setA] = useState<api.EarlyAdmin | null>(null);
  const [sure, setSure] = useState(false);
  const [codes, setCodes] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const fail = (e: unknown) => { const x = e as api.ApiError; say((zh && x.message_zh) || x.message); };
  const load = useCallback(async () => { try { setA(await api.earlyAccessAdmin()); } catch { setA(null); } }, []);
  useEffect(() => { void load(); }, [load]);
  if (!a) return null;
  const turn = async () => {
    if (!sure) { setSure(true); return; }
    setBusy(true); setSure(false);
    try { const on = await api.setEarlyAccess(!a.on); say(on ? (zh ? "抢先体验已开启：新用户需要邀请码或加入候补名单。" : "Early access is on: new people need a code or join the waitlist.") : (zh ? "抢先体验已关闭：任何人都可以直接开始。" : "Early access is off: anyone can start.")); await load(); }
    catch (e) { fail(e); }
    setBusy(false);
  };
  const make = async () => { setBusy(true); try { setCodes(await api.makeAccessCodes(10, 1, `Ops ${new Date().toISOString().slice(0, 10)}`)); await load(); } catch (e) { fail(e); } setBusy(false); };
  const letIn = async (email: string) => { try { if (await api.letIn(email)) say(zh ? `已放行 ${email}` : `Let in ${email}`); await load(); } catch (e) { fail(e); } };
  return (
    <section className="sec q-early">
      <div className="sec-h"><h2>{zh ? "抢先体验" : "Early access"}<em>{a.on ? (zh ? "已开启" : "On") : (zh ? "已关闭" : "Off")}</em></h2>
        <Pill sm kind={sure ? "ink" : "quiet"} disabled={busy} onClick={() => void turn()}>{sure ? (a.on ? (zh ? "确认关闭" : "Yes, turn it off") : (zh ? "确认开启" : "Yes, turn it on")) : a.on ? (zh ? "关闭" : "Turn off") : (zh ? "开启" : "Turn on")}</Pill></div>
      <div className="q-margin">
        <p className="q-margin-line">{sure
          ? (a.on ? (zh ? "关闭后，任何新用户都能直接开始，候补名单上的人也一样。" : "Off, anyone new can start at once, the waitlist included.") : (zh ? "开启后，新用户在开始前需要输入邀请码或加入候补名单；已有工作区的人不受影响。" : "On, someone new needs a code or joins the waitlist before starting; anyone already on a workspace is never asked."))
          : zh ? `${a.waiting_count} 人在候补，已放行 ${a.let_in} 人。邀请码 ${a.codes} 个，还可使用 ${a.uses_left} 次，已兑换 ${a.redeemed} 次。` : `${a.waiting_count} waiting, ${a.let_in} let in. ${a.codes} codes, ${a.uses_left} uses left, ${a.redeemed} redeemed.`}
          {!sure && a.changed ? (zh ? `上次${a.changed.on ? "开启" : "关闭"}：${fmtAgo(a.changed.at, lang)}。` : ` Last turned ${a.changed.on ? "on" : "off"} ${fmtAgo(a.changed.at, lang)}.`) : ""}</p>
        <div className="q-early-act"><Pill sm kind="quiet" disabled={busy} onClick={() => void make()}>{zh ? "生成 10 个邀请码" : "Make 10 codes"}</Pill>
          {sure && <Pill sm kind="quiet" onClick={() => setSure(false)}>{zh ? "取消" : "Cancel"}</Pill>}</div>
        {codes.length > 0 && <div className="q-early-codes"><code>{codes.join("\n")}</code><Copy text={codes.join("\n")} /></div>}
        {a.waiting.length > 0 && (
          <ul className="q-early-list">{a.waiting.map(w => (
            <li key={w.email}><span><b>{w.email}</b>{w.note ? <small>{w.note}</small> : null}</span><small className="ago">{fmtAgo(w.at, lang)}</small>
              <Pill sm kind="quiet" onClick={() => void letIn(w.email)}>{zh ? "放行" : "Let in"}</Pill></li>
          ))}</ul>
        )}
      </div>
    </section>
  );
}

export function Queue() {
  const { b, lang, say } = useApp();
  const [rows, setRows] = useState<api.QueueRow[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [me, setMe] = useState("");
  const [tasks, setTasks] = useState<api.TeamTask[]>([]);
  const load = useCallback(async () => {
    try { setRows(await api.queue()); } catch (e) { say((e as api.ApiError).message); }
    setTasks(await api.teamTasks());
  }, [say]);
  const finish = async (id: string) => { try { await api.finishTeamTask(id); setTasks(t => t.filter(x => x.id !== id)); say(lang === "zh" ? "已完成" : "Done"); } catch (e) { say((e as api.ApiError).message); } };
  useEffect(() => { void load(); void api.getSession().then(s => setMe(s?.user.id ?? "")); const id = setInterval(() => void load(), 20_000); return () => clearInterval(id); }, [load]);
  const cur = useMemo(() => rows.find(r => r.id === sel) ?? null, [rows, sel]);
  // the review queue, Agent health, partners and the incident log live beside the queue (src/cloud/OpsMore.tsx)
  const opsTab = useOpsTab();
  if (opsTab !== "filings") return <OpsMore tab={opsTab} />;
  return (
    <div className="page queue">
      <header className="ph"><div className="ph-tx"><h1>{lang === "zh" ? "申报队列" : "Filing queue"}</h1><p>{lang === "zh" ? "客户批准的每一份申请。核对要求、提交、发送付款链接、上传收据。" : "Every application a customer approved. Check the requirements, submit, send the payment link, upload the receipt."}</p></div></header>
      <OpsTabs tab={opsTab} />
      <div className="q-grid">
        <div className="q-list">
          <AiMarginCard />
          <BillingHealthCard />
          <CompanyMetrics />
          <EarlyAccessCard />
          {tasks.length > 0 && (
            <section className="sec">
              <div className="sec-h"><h2>{lang === "zh" ? "团队待办" : "Team tasks"}<em>{tasks.length}</em></h2></div>
              <div className="tray">{tasks.map(t => (
                <div key={t.id} className="row q-row-btn q-task">
                  <button type="button" className="arow-n" onClick={() => { if (t.filing_id) setSel(t.filing_id); }} disabled={!t.filing_id}>
                    <b title={t.title}>{t.title}</b><small title={startsBy(t) ? b(startsBy(t)!.text) : undefined}>{startsBy(t) ? <>{b(KIND.white_glove)}{lang === "zh" ? "，" : ", "}<span className={startsBy(t)!.soon ? "soon" : undefined}>{b(startsBy(t)!.text)}</span>{t.business ? (lang === "zh" ? "，" : ", ") + t.business : ""}</> : [t.business, b(KIND[taskKind(t)] ?? B(t.kind, t.kind))].filter(Boolean).join(lang === "zh" ? "，" : ", ")}</small>
                  </button>
                  <small className="ago">{fmtAgo(t.created_at, lang)}</small>
                  <Pill sm kind="quiet" onClick={() => void finish(t.id)}>{lang === "zh" ? "完成" : "Done"}</Pill>
                  {t.kind === "ask_person" && <AskReply t={t} onDone={id => setTasks(x => x.filter(y => y.id !== id))} />}
                  {t.kind === "human_check" && <HumanCheckActions t={t} onDone={id => setTasks(x => x.filter(y => y.id !== id))} />}
                </div>
              ))}</div>
            </section>
          )}
          {GROUPS.map(g => { const list = rows.filter(g.match); if (!list.length && g.key === "done") return null; return (
            <section key={g.key} className="sec">
              <div className="sec-h"><h2>{b(g.label)}{list.length ? <em>{list.length}</em> : null}</h2></div>
              {list.length ? <div className="tray">{list.map(r => (
                <button key={r.id} type="button" className={"row q-row-btn" + (r.id === sel ? " on" : "")} onClick={() => setSel(r.id)}>
                  <span className="arow-n"><b>{b(r.title)}</b><small>{[r.business, r.assignee_email].filter(Boolean).join(lang === "zh" ? "，" : ", ")}</small></span>
                  <small className="ago">{fmtAgo(r.updated_at, lang)}</small>
                </button>
              ))}</div> : <p className="quiet">{lang === "zh" ? "暂无" : "Nothing here"}</p>}
            </section>
          ); })}
        </div>
        {cur ? <Detail key={cur.id} f={cur} me={me} onChange={() => void load()} /> : <div className="q-detail empty"><p>{lang === "zh" ? "选择一份申请开始办理。" : "Pick a filing to work on."}</p></div>}
      </div>
    </div>
  );
}

/** Staff who haven't signed in with two-step yet: the queue holds customers' records and saved logins, so it waits for that. */
export function QueueLocked() {
  const { lang, go } = useApp();
  const zh = lang === "zh";
  return (
    <div className="page queue">
      <header className="ph"><div className="ph-tx"><h1>{zh ? "申报队列" : "Filing queue"}</h1>
        <p>{zh ? "队列包含客户记录和已保存的登录信息，需要两步登录才能打开。" : "The queue holds customers' records and saved logins, so it opens only after two-step sign-in."}</p></div></header>
      <div className="q-lock">
        <I.lock />
        <p>{zh ? "在设置中开启两步登录，然后用验证码登录即可打开队列。" : "Turn on two-step sign-in in Settings, then sign in with the code to open the queue."}</p>
        <Pill kind="ink" onClick={() => openSettings(go, "security")}>{zh ? "设置两步登录" : "Set up two-step sign-in"}</Pill>
      </div>
    </div>
  );
}
