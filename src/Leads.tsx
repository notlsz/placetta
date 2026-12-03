import { useMemo, useState } from "react";
import { useApp } from "./ctx";
import { B, type Bi } from "./bi";
import { I, Select } from "./ui";
import { daysFromNow, fmtDay, money, nowIso } from "./time";
import { audit } from "./core";
import { kindName, leadsDue, leadStats, moveLead, planFor, sortLeads, STAGE_WORD, type Lead, type LeadStage } from "./leadgen/leads";
import "./leads.css";

/* Leads: the customers Odelia found for the business, and what each turned into (src/leadgen).

   One number matters here, sales, so the page reads in that order: what was won and what it was worth, what to do
   today (an answer owed comes before a quote to chase, before a follow-up, before a new first message), then every
   lead with the fact that makes it worth a message and the page that fact is on. The owner moves a lead with one
   choice; "Won" asks what the sale was worth, and that number is what reorders her next search.

   With no leads yet the page is not empty: it shows who meets this business's buyer first, from the map, with no
   model call, and one button that hands the search to her.

   Copied (docs/COMPARE-ALL.md, "Finding customers", Dec 3): Lindy's flow of research, criteria, a drafted message a
   person reviews before it goes, and follow-ups that stop on a reply or an opt-out; Clay's idea that a public signal
   is what makes a prospect worth a message today. Ours to add: the adjacent trades, and a score in sales, which is
   the first line here. */

const PICK: LeadStage[] = ["found", "contacted", "replied", "quoted", "won", "lost"];
const hostOf = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

export function LeadsPage() {
  const { b, lang, ws, ask, go, busy, editWs, openApproval } = useApp();
  const zh = lang === "zh";
  const today = daysFromNow(0);
  const stats = useMemo(() => leadStats(ws), [ws]);
  const due = useMemo(() => leadsDue(ws, today), [ws, today]);
  const rows = useMemo(() => sortLeads(ws), [ws]);
  const plan = useMemo(() => planFor(ws), [ws]);
  const [winning, setWinning] = useState<string | null>(null);
  const [worth, setWorth] = useState("");
  const [showAll, setShowAll] = useState(false);

  const hand = (text: Bi) => { go("odelia"); ask(b(text)); };
  const move = (l: Lead, stage: LeadStage, value?: number) => editWs(w => {
    const r = moveLead(w, l.id, { stage, ...(value ? { value } : {}) }, nowIso());
    if ("error" in r) return w;
    return audit("you", stage === "won" ? B("Recorded a sale from a lead", "记录了一笔来自线索的成交") : B("Updated a lead", "更新了线索"),
      { en: l.name, zh: l.name }, stage === "won" ? { en: money(r.lead.won?.value ?? 0, l.currency), zh: money(r.lead.won?.value ?? 0, l.currency) } : STAGE_WORD[stage])(r.ws);
  });
  const pick = (l: Lead, stage: LeadStage) => {
    if (stage === "won") { setWinning(l.id); setWorth(l.value ? String(l.value) : ""); return; }
    setWinning(null); move(l, stage);
  };
  const saveWon = (l: Lead) => { const v = Number(worth.replace(/[^\d.]/g, "")); if (!(v > 0)) return; move(l, "won", v); setWinning(null); setWorth(""); };

  // the first messages are drafted on the next tap (Do today): an address she read on a page in the same request
  // can't be written to yet (src/security/policy.ts, recipients), so asking for both at once got every draft refused
  const find = B("Find customers for my business. Work out who meets my buyer right before they buy, find the best ten with the reason each is worth a message now, save them to Leads and tell me which three to write to first.",
    "为我的业务寻找客户。先梳理谁在顾客下单前最先接触到他们，找出最值得联系的十家并说明现在联系的理由，保存到客户线索，并告诉我最该先联系哪三家。");

  if (!rows.length) {
    return (
      <section className="leads-page" aria-label={zh ? "客户线索" : "Leads"}>
        <p className="ld-sub">{zh ? "我先找在顾客下单之前就接触到他们的商家：他们能每个月介绍顾客，或者自己就会批量购买。" : "I start with the businesses that meet your buyer before you do: they can send you a customer every month, or they buy in bulk themselves."}</p>
        <h2 className="ld-h">{zh ? "谁最先接触到您的顾客" : "Who meets your buyer first"}</h2>
        {/* a business the map doesn't hold yet: the method alone, and she asks the owner the rest */}
        {!plan.general && <p className="ld-buyer"><span>{b(plan.buyer)}</span><span>{b(plan.moment)}</span></p>}
        <ul className="ld-plan">
          {plan.adjacent.slice(0, 6).map(a => (
            <li key={a.id}>
              <b>{b(a.name)}</b>
              <span>{b(a.why)}</span>
              <small>{zh ? "给对方的提议：" : "What to offer: "}{b(a.offer)}</small>
            </li>
          ))}
        </ul>
        <button type="button" className="pill primary ld-go" disabled={busy} onClick={() => hand(find)}>{zh ? "找出我的前十条线索" : "Find my first ten leads"}<I.chevR /></button>
        <p className="ld-fine">{zh ? "只找商家和专业人士，每条都附来源页面。任何消息都要您批准后才会发出。" : "Businesses and professionals only, each with the page it came from. Nothing is sent until you approve it."}</p>
      </section>
    );
  }

  const shown = showAll ? rows : rows.slice(0, 30);
  return (
    <section className="leads-page" aria-label={zh ? "客户线索" : "Leads"}>
      <ul className="ld-score" aria-label={zh ? "成绩" : "The score"}>
        <li className="won"><b>{money(stats.wonValue, stats.currency)}</b><span>{zh ? `成交 ${stats.won} 单` : stats.won === 1 ? "from 1 sale" : `from ${stats.won} sales`}</span></li>
        <li><b>{stats.reached}</b><span>{zh ? "已联系" : "contacted"}</span></li>
        <li><b>{stats.by.replied + stats.by.quoted}</b><span>{zh ? "有回复" : "in conversation"}</span></li>
        <li><b>{stats.total}</b><span>{zh ? "已找到" : "found"}</span></li>
        {stats.rate != null && <li><b>{Math.round(stats.rate * 100)}%</b><span>{zh ? "联系后成交" : "of contacted became sales"}</span></li>}
      </ul>

      {due.length > 0 && <>
        <h2 className="ld-h">{zh ? "今天要做的" : "Do today"}</h2>
        <ul className="ld-due">
          {due.slice(0, 6).map(d => (
            <li key={d.lead.id}>
              <span className="ld-due-tx"><b>{d.lead.name}</b><small>{b(d.what)}</small></span>
              <button type="button" className="pill quiet sm" disabled={busy}
                onClick={() => hand(d.stage === "found"
                  ? B(`Draft the first message to ${d.lead.name} (lead ${d.lead.id}) for my approval.`, `为 ${d.lead.name}（线索 ${d.lead.id}）起草第一封消息，等我批准。`)
                  : B(`Next step with ${d.lead.name} (lead ${d.lead.id}): ${d.what.en.charAt(0).toLowerCase() + d.what.en.slice(1)}. Draft it for my approval.`, `${d.lead.name}（线索 ${d.lead.id}）的下一步：${d.what.zh}。起草后等我批准。`))}>
                {zh ? "交给 Odelia" : "Have Odelia draft it"}
              </button>
            </li>
          ))}
        </ul>
      </>}

      <div className="ld-head">
        <h2 className="ld-h">{zh ? "全部线索" : "All leads"}</h2>
        <button type="button" className="lnk" disabled={busy} onClick={() => hand(B("Find ten more customers for my business, starting with the kind of lead that has sold best so far. Save them to Leads and tell me which three to write to first.", "再为我的业务找十个客户，先从目前成交最好的那一类开始。保存到客户线索，并告诉我最该先联系哪三家。"))}>{zh ? "再找十条" : "Find ten more"}<I.chevR /></button>
      </div>
      <ul className="ld-list">
        {shown.map(({ lead: l, stage }) => (
          <li key={l.id} className={"ld s-" + stage}>
            <div className="ld-main">
              <p className="ld-name"><b>{l.website ? <a href={l.website} target="_blank" rel="noreferrer noopener">{l.name}</a> : l.name}</b><span>{b(kindName(l.kind))}{l.where ? (zh ? "，" : ", ") + l.where : ""}</span></p>
              <p className="ld-why">{l.why} <a href={l.source} target="_blank" rel="noreferrer noopener">{hostOf(l.source)}</a></p>
              {(l.person || l.contact) && <p className="ld-contact">{l.person && <span>{l.person}</span>}{l.contact && <span className="sel-all">{l.contact}</span>}</p>}
              {stage === "won" && l.won && <p className="ld-won">{zh ? `成交 ${money(l.won.value, l.currency)}，${fmtDay(l.won.at.slice(0, 10), lang)}` : `Sold ${money(l.won.value, l.currency)} on ${fmtDay(l.won.at.slice(0, 10), lang)}`}</p>}
              {stage === "lost" && l.lost && <p className="ld-lost">{l.lost}</p>}
              {winning === l.id && (
                <form className="ld-win" onSubmit={e => { e.preventDefault(); saveWon(l); }}>
                  <label htmlFor={"w-" + l.id}>{zh ? "这笔成交多少钱？" : "What was the sale worth?"}</label>
                  <input id={"w-" + l.id} inputMode="decimal" autoFocus value={worth} onChange={e => setWorth(e.target.value)} placeholder={zh ? "金额" : "Amount"} />
                  <button type="submit" className="pill ink sm" disabled={!(Number(worth.replace(/[^\d.]/g, "")) > 0)}>{zh ? "保存" : "Save"}</button>
                  <button type="button" className="lnk" onClick={() => setWinning(null)}>{zh ? "取消" : "Cancel"}</button>
                </form>
              )}
            </div>
            <div className="ld-side">
              {stage === "drafted"
                ? <button type="button" className="pill quiet sm" onClick={() => l.approval && openApproval(l.approval)}>{zh ? "查看草稿" : "Review the draft"}</button>
                : l.optedOut ? <span className="ld-closed">{zh ? "对方要求不再联系" : "Asked not to be contacted"}</span>
                : <Select sz="sm" value={stage} aria-label={zh ? `${l.name} 的进展` : `Where ${l.name} stands`} onChange={e => pick(l, e.target.value as LeadStage)}>
                    {PICK.map(s => <option key={s} value={s}>{b(STAGE_WORD[s])}</option>)}
                  </Select>}
            </div>
          </li>
        ))}
      </ul>
      {rows.length > shown.length && <button type="button" className="lnk more" onClick={() => setShowAll(true)}>{zh ? `显示全部 ${rows.length} 条` : `Show all ${rows.length}`}<I.chevR /></button>}
      <p className="ld-fine">{zh ? "只列商家和专业人士，每条都附来源页面。任何消息都要您批准后才会发出。" : "Businesses and professionals only, each with the page it came from. Nothing is sent until you approve it."}</p>
    </section>
  );
}
