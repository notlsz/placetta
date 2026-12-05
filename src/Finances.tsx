import { useCallback, useEffect, useMemo, useState } from "react";
import { useApp } from "./ctx";
import { B, type Bi } from "./model";
import { I, Modal } from "./ui";
import { money } from "./time";
import * as api from "./cloud/api";
import type { BankLink, BankTxn, IntegrationKind } from "./cloud/api";
import { openPlaid } from "./plaidLink";

/* Company finances (beta). The founder, 2026-12-05, with Claude's personal finances beside it: "add a beta feature
   company finances, copy claude's personal finances". Copied: its Beta landing (a short promise and one button, the
   kinds of answers around it as cards), "What do you want to work on?" as a grid of goals, the linking screen's three
   promises (read-only, the provider's own sign-in, unlink and it stops) with "How your data is used" one tap away, and
   then the questions themselves. Made for a business: the money is the books and the sales apps Placetta already
   connects (QuickBooks, Xero, Square, Toast, Shopify, Clover), read only, and what only Placetta knows sits beside it:
   what each licence and permit costs, which renew soon, store by store. Banks link through Plaid (its own window, the
   bank's own sign-in; supabase/functions/integrations/plaid.ts): balances and the last 30 days of transactions, read
   only, owners only. Until Placetta's Plaid keys are set the row says it turns on soon. Odelia answers from the connected apps with her tools (get_income,
   get_sales, read_records for an exported bank statement) and never moves money. */

type Goal = { id: string; label: Bi; ask: Bi; Icon: () => React.ReactElement };
const GOALS: Goal[] = [
  { id: "accounts", label: B("Keep track of all our accounts", "掌握所有账户"), Icon: I.card,
    ask: B("Give me one view of our money: income and expenses from our books, sales from our sales apps, by month.", "用一个视图告诉我们的资金情况：账簿里的收入和支出，销售应用里的销售额，按月列出。") },
  { id: "where", label: B("Know where our money goes", "知道钱花在哪里"), Icon: I.margin,
    ask: B("Where did our money go last month? Group our expenses by category from our books and compare with the month before.", "上个月我们的钱花在了哪里？按账簿中的类别汇总支出，并与前一个月比较。") },
  { id: "recurring", label: B("Find recurring charges to trim", "找出可以削减的固定支出"), Icon: I.renew,
    ask: B("Find the charges that repeat every month in our books, with what each costs a year, and which look worth cutting.", "找出账簿中每月重复的支出，列出各自一年的费用，以及哪些值得削减。") },
  { id: "bills", label: B("Stay ahead of bills and tax dates", "提前掌握账单和税务日期"), Icon: I.deadlines,
    ask: B("What do we owe in the next 60 days: bills in our books, tax filings and licence renewals, with dates and amounts?", "未来 60 天我们要付什么：账簿中的账单、税务申报和执照续期，附日期和金额。") },
  { id: "budget", label: B("Set up and track a budget", "制定并跟踪预算"), Icon: I.scale,
    ask: B("Suggest a monthly budget for each store from our last three months, and show where we are against it.", "根据过去三个月，为每家门店建议月度预算，并显示目前的执行情况。") },
  { id: "opening", label: B("Plan the cost of a new store", "规划新店成本"), Icon: I.store,
    ask: B("What will opening our next store cost us in licences, permits and fees, and when is each one paid?", "开下一家店在执照、许可和各项费用上要花多少，每笔什么时候付？") },
  { id: "cushion", label: B("Keep a cash cushion", "保留现金缓冲"), Icon: I.shield,
    ask: B("How many months of expenses could we cover from what we take in now, and what cushion should we keep?", "按目前的收入，我们能覆盖几个月的支出？应该保留多少缓冲？") },
  { id: "uneven", label: B("Plan around uneven sales", "应对销售波动"), Icon: I.fast,
    ask: B("Which weeks and months are our slow ones, from our sales apps, and what should we plan for them?", "根据销售应用，哪些周和月份是淡季？应该如何提前准备？") },
  { id: "tax", label: B("Get ready for tax time", "为报税做准备"), Icon: I.docs,
    ask: B("Get us ready for tax time: what our books show for the year, the sales tax we collected, and what's still missing.", "帮我们准备报税：账簿显示的全年情况、代收的销售税，以及还缺什么。") },
  { id: "licenses", label: B("Know what licences cost us", "掌握执照成本"), Icon: I.apps,
    ask: B("What have our licences and permits cost so far, store by store, and what will renewals cost this year?", "到目前为止，我们的执照和许可按门店分别花了多少？今年续期要花多少？") },
  { id: "payroll", label: B("Watch payroll and staff costs", "关注工资和人力成本"), Icon: I.user,
    ask: B("How are our staff costs moving against sales, store by store?", "按门店看，我们的人力成本相对销售额如何变化？") },
  { id: "margin", label: B("Understand each store's margin", "了解每家门店的利润"), Icon: I.flag,
    ask: B("What is each store's margin after its costs, and which one is slipping?", "扣除成本后每家门店的利润是多少？哪家在下滑？") },
];

/** The apps that carry a business's money, all connected already through Settings, Integrations. */
const APPS: { kind: IntegrationKind; name: string; what: Bi }[] = [
  { kind: "quickbooks", name: "QuickBooks", what: B("Income, expenses and bills", "收入、支出和账单") },
  { kind: "xero", name: "Xero", what: B("Income, expenses and bills", "收入、支出和账单") },
  { kind: "square", name: "Square", what: B("Sales and payouts", "销售和结算") },
  { kind: "toast", name: "Toast", what: B("Sales and labor", "销售和人工") },
  { kind: "shopify", name: "Shopify", what: B("Online sales", "线上销售") },
  { kind: "clover", name: "Clover", what: B("Sales", "销售") },
];

/** The sample's bank: Plaid's own test bank, as an account would see it once linked. */
const SAMPLE_BANKS: BankLink[] = [{ id: "sample-bank", institution: "First Platypus Bank", status: "linked", linked_at: "2026-11-02T00:00:00Z", accounts: [
  { id: "s-chk", name: "Business Checking", mask: "0000", type: "depository", subtype: "checking", current: 24210.55, available: 23980.1, currency: "USD" },
  { id: "s-sav", name: "Business Savings", mask: "1111", type: "depository", subtype: "savings", current: 61500, available: 61500, currency: "USD" },
  { id: "s-cc", name: "Business Credit Card", mask: "3333", type: "credit", subtype: "credit card", current: 1842.37, available: 8157.63, currency: "USD" }] }];
const sampleTxns = (): BankTxn[] => {
  const d = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  return [
    { id: "t1", account: "s-chk", date: d(1), name: "Square payout", amount: -2310.4, currency: "USD", pending: true, category: "INCOME" },
    { id: "t2", account: "s-chk", date: d(2), name: "Sysco", amount: 812.4, currency: "USD", pending: false, category: null },
    { id: "t3", account: "s-cc", date: d(4), name: "PG&E", amount: 486.12, currency: "USD", pending: false, category: null },
    { id: "t4", account: "s-chk", date: d(6), name: "Gusto payroll", amount: 9120, currency: "USD", pending: false, category: null },
    { id: "t5", account: "s-chk", date: d(9), name: "City of San Jose", amount: 375, currency: "USD", pending: false, category: null },
  ];
};

type Banks = { available: boolean; links: BankLink[]; txns: BankTxn[]; waiting: boolean; busy: boolean; link: (relinkId?: string) => Promise<void>; unlink: (id: string) => Promise<void>; owner: boolean; sample: boolean };
/** The banks linked through Plaid. Owners only (the server refuses anyone else); the sample shows Plaid's test bank. */
function useBanks(): Banks {
  const { cloud, say, lang } = useApp();
  const ws = cloud?.wsId ?? null, owner = !!cloud?.owner;
  const [st, setSt] = useState<{ available: boolean; links: BankLink[]; txns: BankTxn[]; waiting: boolean }>({ available: false, links: [], txns: [], waiting: false });
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!ws || !owner) return;
    const a = await api.bankAccounts(ws).catch(() => null);
    if (!a) return;
    const t = a.available && a.links.some(l => l.status === "linked") ? await api.bankTransactions(ws).catch(() => null) : null;
    setSt({ available: a.available, links: a.links, txns: t?.transactions ?? [], waiting: !!t?.waiting });
  }, [ws, owner]);
  useEffect(() => { void load(); }, [load]);
  const fail = (e: unknown) => say(e instanceof Error && e.message ? e.message : lang === "zh" ? "银行没有连接成功，请重试。" : "The bank didn't link. Try again.");
  const link = async (relinkId?: string) => {
    if (!ws) return;
    setBusy(true);
    try {
      const { link_token } = await api.bankLinkToken(ws, lang, relinkId);
      const pt = await openPlaid(link_token);
      if (pt === null) return;
      // a new bank is exchanged for its access token; a bank signed in again keeps the one it has
      if (!relinkId) { const r = await api.bankExchange(ws, pt); say(lang === "zh" ? `已连接 ${r.link.institution ?? "银行"}，只读。` : `${r.link.institution ?? "Your bank"} is linked, read only.`); }
      await load();
    } catch (e) { fail(e); } finally { setBusy(false); }
  };
  const unlink = async (id: string) => {
    if (!ws) return;
    setBusy(true);
    try { await api.bankUnlink(ws, id); await load(); say(lang === "zh" ? "已断开，Odelia 不再读取这家银行。" : "Unlinked. Odelia no longer reads that bank."); } catch (e) { fail(e); } finally { setBusy(false); }
  };
  if (!cloud) return { available: false, links: SAMPLE_BANKS, txns: sampleTxns(), waiting: false, busy: false, link: async () => {}, unlink: async () => {}, owner: false, sample: true };
  return { ...st, busy, link, unlink, owner, sample: false };
}

type Stage = "intro" | "goals" | "link" | "home";
type Saved = { stage: Stage; goals: string[] };
const keyOf = (ws: string) => `placetta-finances:${ws}`;
const read = (ws: string): Saved => { try { const v = JSON.parse(localStorage.getItem(keyOf(ws)) ?? "null"); if (v && typeof v.stage === "string" && Array.isArray(v.goals)) return v; } catch { /* storage blocked */ } return { stage: "intro", goals: [] }; };
const write = (ws: string, s: Saved) => { try { localStorage.setItem(keyOf(ws), JSON.stringify(s)); } catch { /* the page works without it */ } };

export function FinancesPage() {
  const { b, lang, cloud, ask, go } = useApp();
  const zh = lang === "zh";
  const id = cloud?.wsId ?? "sample";
  const [s, setS] = useState<Saved>(() => read(id));
  const [data, setData] = useState(false);
  useEffect(() => { setS(read(id)); }, [id]);
  const save = (n: Saved) => { setS(n); write(id, n); };
  const linked = new Set((cloud?.integrations ?? []).filter(i => i.status === "connected").map(i => i.kind));
  const banks = useBanks();

  if (s.stage === "intro") return <Intro onStart={() => save({ ...s, stage: "goals" })} />;
  if (s.stage === "goals") return (
    <div className="page fin fin-step">
      <div className="fin-art" aria-hidden="true"><Art kind="goals" /></div>
      <h1>{zh ? "您想和 Odelia 一起做什么？" : "What do you want to work on with Odelia?"}</h1>
      <ul className="fin-goals" role="group" aria-label={zh ? "目标" : "Goals"}>
        {GOALS.map(g => {
          const on = s.goals.includes(g.id);
          return <li key={g.id}><button type="button" className={on ? "on" : ""} aria-pressed={on} onClick={() => save({ ...s, goals: on ? s.goals.filter(x => x !== g.id) : [...s.goals, g.id] })}><g.Icon /><span>{b(g.label)}</span></button></li>;
        })}
      </ul>
      <div className="fin-next"><button type="button" className="pill ink" onClick={() => save({ ...s, stage: "link" })}>{zh ? "继续" : "Continue"}</button></div>
    </div>
  );
  if (s.stage === "link") return (
    <div className="page fin fin-step">
      <button type="button" className="fin-back" onClick={() => save({ ...s, stage: "goals" })} aria-label={zh ? "返回" : "Back"}><I.chevL /></button>
      <div className="fin-art" aria-hidden="true"><Art kind="bank" /></div>
      <h1>{zh ? "连接您的账簿和销售应用" : "Link your books and sales apps"}</h1>
      <p className="fin-lede">{zh ? "Odelia 通过您已在用的应用读取收入、支出和销售。" : "Odelia reads income, expenses and sales from the apps you already use."}</p>
      <ul className="fin-promises">
        <li><I.find /><span>{zh ? "Odelia 只读取数据，不能动用资金。" : "Odelia only reads, and can't move money."}</span></li>
        <li><I.lock /><span>{zh ? "在应用自己的页面登录，快哉看不到您的密码。" : "You sign in on each app's own page. Placetta never sees the password."}</span></li>
        <li><I.plug /><span>{zh ? "断开任一应用，Odelia 就不再读取。" : "Unlink an app and Odelia stops reading it."}</span></li>
      </ul>
      <ul className="fin-apps">
        {APPS.map(a => (
          <li key={a.kind}><span><b>{a.name}</b><small>{b(a.what)}</small></span>
            {linked.has(a.kind) ? <em className="fin-on"><I.check />{zh ? "已连接" : "Linked"}</em>
              : cloud ? <button type="button" className="pill quiet sm" onClick={() => void cloud.connect(a.kind)}>{zh ? "连接" : "Link"}</button>
              : <em className="fin-muted">{zh ? "账户中可用" : "In your account"}</em>}</li>
        ))}
        <li><span><b>{zh ? "银行账户" : "Bank accounts"}</b><small>{zh ? "余额和交易，通过 Plaid 连接" : "Balances and transactions, through Plaid"}</small></span>
          {banks.sample ? <em className="fin-muted">{zh ? "账户中可用" : "In your account"}</em>
            : banks.links.length ? <em className="fin-on"><I.check />{zh ? "已连接" : "Linked"}</em>
            : banks.owner && banks.available ? <button type="button" className="pill quiet sm" disabled={banks.busy} onClick={() => void banks.link()}>{zh ? "连接" : "Link"}</button>
            : <em className="fin-muted">{banks.owner ? (zh ? "即将开放" : "Turns on soon") : zh ? "由所有者连接" : "Owners link banks"}</em>}</li>
      </ul>
      <div className="fin-next">
        <button type="button" className="pill ink" onClick={() => save({ ...s, stage: "home" })}>{linked.size || (!banks.sample && banks.links.length) ? (zh ? "继续" : "Continue") : (zh ? "暂时跳过" : "Skip for now")}</button>
        <button type="button" className="lnk" onClick={() => setData(true)}>{zh ? "了解 Odelia 如何使用您的财务数据" : "How Odelia uses your financial data"}</button>
      </div>
      {data && <DataUse onClose={() => setData(false)} />}
    </div>
  );
  return <Home banks={banks} goals={s.goals} linked={linked} onGoals={() => save({ ...s, stage: "goals" })} onData={() => setData(true)} data={data} closeData={() => setData(false)}
    askIt={(q: string) => { ask(q); go("odelia"); }} />;
}

function Intro({ onStart }: { onStart: () => void }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  return (
    <div className="page fin fin-intro">
      <div className="fin-float" aria-hidden="true">
        <div className="fin-c fin-c1"><small>{zh ? "执照与许可" : "Licences and permits"}</small><b>$1,284</b><em className="up">{zh ? "今年" : "This year"}</em></div>
        <div className="fin-c fin-c2"><b className="pos">+$18,940</b><span className="bar in"><i style={{ width: "86%" }} /></span><small>{zh ? "收入" : "Money in"}</small><span className="bar out"><i style={{ width: "62%" }} /></span><small>{zh ? "支出" : "Money out"}</small></div>
        <div className="fin-c fin-c3"><small>{zh ? "即将到期" : "Coming up"}</small><p><em>JAN<b>20</b></em><span>{zh ? "销售税申报" : "Sales tax return"}</span><b>$2,140</b></p><p><em>MAR<b>1</b></em><span>{zh ? "卫生许可续期" : "Health permit renewal"}</span><b>$750</b></p></div>
        <div className="fin-c fin-c4"><small>{zh ? "每月固定支出" : "Every month"}</small><p><span>{zh ? "收银系统" : "Point of sale"}</span><b>$69</b></p><p><span>{zh ? "保险" : "Insurance"}</span><b>$212</b></p><p><span>{zh ? "排班软件" : "Scheduling"}</span><b>$40</b></p></div>
        <div className="fin-c fin-c5"><svg viewBox="0 0 64 64" width="72" height="72"><circle cx="32" cy="32" r="24" fill="none" strokeWidth="9" className="d1" strokeDasharray="60 151" /><circle cx="32" cy="32" r="24" fill="none" strokeWidth="9" className="d2" strokeDasharray="38 151" strokeDashoffset="-62" /><circle cx="32" cy="32" r="24" fill="none" strokeWidth="9" className="d3" strokeDasharray="28 151" strokeDashoffset="-102" /><circle cx="32" cy="32" r="24" fill="none" strokeWidth="9" className="d4" strokeDasharray="17 151" strokeDashoffset="-132" /></svg>
          <ul><li><i className="d1" />{zh ? "人工" : "Labor"}</li><li><i className="d2" />{zh ? "食材" : "Ingredients"}</li><li><i className="d3" />{zh ? "租金" : "Rent"}</li><li><i className="d4" />{zh ? "其他" : "Everything else"}</li></ul></div>
      </div>
      <div className="fin-hero">
        <span className="fin-beta">Beta</span>
        <h1>{zh ? "和 Odelia 一起读懂公司的钱" : "Understand your company's money with Odelia"}</h1>
        <p>{zh ? "连接账簿和销售应用，问 Odelia 现金、支出、税务，以及执照和许可的花费。" : "Link your books and sales apps, then ask Odelia about cash, spending, taxes and what your licences cost."}</p>
        <button type="button" className="pill ink" onClick={onStart}>{zh ? "开始" : "Get started"}</button>
        <small className="fin-note">{zh ? "以上卡片为示意。" : "The cards around this are illustrations."}</small>
      </div>
    </div>
  );
}

function Home({ banks, goals, linked, onGoals, onData, data, closeData, askIt }: { banks: Banks; goals: string[]; linked: Set<string>; onGoals: () => void; onData: () => void; data: boolean; closeData: () => void; askIt: (q: string) => void }) {
  const { b, lang, ws, cloud } = useApp();
  const zh = lang === "zh";
  const today = new Date().toISOString().slice(0, 10), soon = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
  const feeOf = (fees: { amount: number; tbd?: boolean }[]) => fees.filter(f => !f.tbd).reduce((n, f) => n + f.amount, 0);
  // what only Placetta knows: each licence's fees, and the renewals coming up, from the workspace itself
  const apps = ws.apps;
  const total = apps.reduce((n, a) => n + feeOf(a.fees), 0);
  // what costs money in the next 90 days: a renewal, a due date on a filing with fees, or a date that states an amount
  const upcoming = useMemo(() => ws.deadlines.filter(d => d.date >= today && d.date <= soon)
    .map(d => ({ d, app: d.app ? apps.find(a => a.id === d.app) : undefined }))
    .filter(({ d, app }) => d.kind === "renewal" || (d.kind === "due" && !!app && feeOf(app.fees) > 0) || /\$\s?\d/.test(d.title.en))
    .sort((x, y) => x.d.date.localeCompare(y.d.date)).slice(0, 6), [ws.deadlines, apps, today, soon]);
  const paid = apps.filter(a => a.status === "approved" || a.status === "review" || a.status === "filing").reduce((n, a) => n + feeOf(a.fees), 0);
  const byStore = (ws.stores ?? []).map(st => ({ name: st.name, n: apps.filter(a => (st.apps ?? []).includes(a.id)).reduce((n, a) => n + feeOf(a.fees), 0) })).filter(x => x.n > 0).sort((x, y) => y.n - x.n).slice(0, 6);
  const top = Math.max(1, ...byStore.map(x => x.n));
  const chosen = GOALS.filter(g => goals.includes(g.id));
  const asks = (chosen.length ? chosen : GOALS.slice(0, 4)).slice(0, 6);
  const day = (iso: string) => { const d = new Date(iso + "T12:00:00"); return { m: d.toLocaleString(zh ? "zh-CN" : "en-US", { month: "short" }).toUpperCase(), n: d.getDate() }; };
  return (
    <div className="page fin fin-home">
      <header className="ph"><div className="ph-tx"><h1>{zh ? "财务" : "Finances"}<span className="fin-beta sm">Beta</span></h1>
        <p>{zh ? "从您连接的应用和快哉自己的记录读取。Odelia 只读取，不能动用资金。" : "From the apps you link and Placetta's own records. Odelia only reads, and can't move money."}</p></div></header>
      <p className="fin-ask-h">{zh ? "问 Odelia" : "Ask Odelia"}</p>
      <ul className="fin-chips">{asks.map(g => <li key={g.id}><button type="button" onClick={() => askIt(b(g.ask))}><g.Icon /><span>{b(g.label)}</span></button></li>)}
        <li><button type="button" className="fin-edit" onClick={onGoals}>{zh ? "更改目标" : "Change goals"}</button></li></ul>
      <div className="fin-grid">
        <BankCard banks={banks} />
        <section className="fin-card">
          <small>{zh ? "执照与许可费用" : "Licence and permit fees"}</small>
          <b className="fin-big">{money(total)}</b>
          <p>{zh ? `${apps.length} 项申请的已知费用` : `Known fees across ${apps.length} ${apps.length === 1 ? "filing" : "filings"}`}</p>
          {/* the largest, so the number reads as what it's made of */}
          {total > 0 && <ul className="fin-top">{[...apps].map(a => ({ a, n: feeOf(a.fees) })).filter(x => x.n > 0).sort((x, y) => y.n - x.n).slice(0, 4)
            .map(({ a, n }) => <li key={a.id}><span>{b(a.name)}</span><b>{money(n)}</b></li>)}</ul>}
          {paid > 0 && paid < total && <ul className="fin-bars">
            <li><span>{zh ? "已提交" : "Filed"}</span><span className="bar"><i style={{ width: `${Math.round((100 * paid) / total)}%` }} /></span><b>{money(paid)}</b></li>
            <li><span>{zh ? "待提交" : "Still to file"}</span><span className="bar"><i className="later" style={{ width: `${Math.round((100 * (total - paid)) / total)}%` }} /></span><b>{money(total - paid)}</b></li>
          </ul>}
          {byStore.length > 1 && <><small className="fin-sub">{zh ? "按门店" : "By store"}</small><ul className="fin-bars">{byStore.map(x => <li key={b(x.name)}><span>{b(x.name)}</span><span className="bar"><i style={{ width: `${Math.round((100 * x.n) / top)}%` }} /></span><b>{money(x.n)}</b></li>)}</ul></>}
        </section>
        <section className="fin-card">
          <small>{zh ? "未来 90 天" : "Next 90 days"}</small>
          {upcoming.length ? <ul className="fin-dates">{upcoming.map(({ d, app }) => { const x = day(d.date); return (
            <li key={d.id}><em>{x.m}<b>{x.n}</b></em><span>{b(d.title)}</span>{app && feeOf(app.fees) > 0 && d.kind === "renewal" ? <b>{money(feeOf(app.fees))}</b> : null}</li>); })}</ul>
            : <p className="quiet">{zh ? "未来 90 天没有到期事项。" : "Nothing comes due in the next 90 days."}</p>}
        </section>
        <section className="fin-card">
          <small>{zh ? "已连接" : "Linked"}</small>
          <ul className="fin-linked">{APPS.map(a => <li key={a.kind}><span className={cloud ? undefined : "fin-muted"}>{a.name}</span>{linked.has(a.kind) ? <em className="fin-on"><I.check />{zh ? "已连接" : "Linked"}</em>
            : cloud ? <button type="button" className="lnk" onClick={() => void cloud.connect(a.kind)}>{zh ? "连接" : "Link"}</button> : null}</li>)}</ul>
          {!cloud && <p>{zh ? "在您的账户中连接，Odelia 就能读取它们。" : "Link them in your account and Odelia reads them."}</p>}
          <button type="button" className="lnk fin-how" onClick={onData}>{zh ? "Odelia 如何使用您的财务数据" : "How Odelia uses your financial data"}</button>
        </section>
      </div>
      {data && <DataUse onClose={closeData} />}
    </div>
  );
}

/** What Odelia reads, why, where it stays, and how to stop it: what Placetta's own code does (supabase/functions/
 *  integrations reads reports and sales and never writes to a books or sales app). */
function DataUse({ onClose }: { onClose: () => void }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  return (
    <Modal onClose={onClose} label={zh ? "数据如何使用" : "How your data is used"}>
      <div className="fin-data">
        <h2>{zh ? "数据如何使用" : "How your data is used"}</h2>
        <p>{zh ? "您在每个应用自己的页面登录并授权快哉，快哉看不到您的密码。" : "You sign in to each app on its own page and allow Placetta there, so Placetta never sees your password."}</p>
        <p>{zh ? "连接后，Odelia 可以读取账簿中的收入、支出、账单和报表，以及销售应用中的销售额、结算和人工。快哉从不向这些应用写入任何内容，也不能动用资金或付款。" : "Once linked, Odelia can read your books' income, expenses, bills and reports, and your sales apps' sales, payouts and labor. Placetta never writes to these apps, and can't move money or pay anything."}</p>
        <p>{zh ? "银行通过 Plaid 连接：您在 Plaid 的窗口里登录自己的银行，快哉看不到银行密码，也看不到完整的账号。Odelia 只读取账户名称、末四位、余额和最近的交易。" : "Banks link through Plaid: you sign in to your bank in Plaid's own window, and Placetta never sees the bank password or a whole account number. Odelia reads each account's name, last four digits, balances and recent transactions, nothing more."}</p>
        <p>{zh ? "这些数据只用于回答您的问题、规划执照和许可的费用，并保存在您的工作区中。" : "She uses it only to answer your requests and to plan what your licences and permits cost, and it stays in your workspace."}</p>
        <p>{zh ? "随时在“设置 > 集成”中断开任一应用，或在财务中断开银行，Odelia 就不再读取它。" : "Unlink any app in Settings, Integrations, or a bank here in Finances, any time, and Odelia stops reading it."}</p>
      </div>
    </Modal>
  );
}

/** Line drawings for the steps, in the ink of the page (Claude's piggy bank and bank, as a business's ledger and bank). */
function Art({ kind }: { kind: "goals" | "bank" }) {
  return kind === "bank" ? (
    <svg viewBox="0 0 96 80" width="96" height="80" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 30 48 10l38 20Z" /><circle cx="48" cy="22" r="3.2" /><path d="M16 34h64M20 38v26M34 38v26M48 38v26M62 38v26M76 38v26M14 66h68M10 72h76" />
    </svg>
  ) : (
    <svg viewBox="0 0 96 80" width="96" height="80" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="18" y="10" width="60" height="62" rx="6" /><path d="M30 26h36M30 38h36M30 50h20" /><path d="M58 52l6 6 12-14" />
    </svg>
  );
}

/** Cash in the bank: each linked bank's accounts with the last four and balances, a bank that needs its sign-in again,
 *  and the last 30 days of money in and out. Credit cards count as owed, not as cash. */
function BankCard({ banks }: { banks: Banks }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  const [sure, setSure] = useState<string | null>(null);
  const accts = banks.links.filter(l => l.status === "linked").flatMap(l => l.accounts);
  const cash = accts.filter(a => a.type === "depository").reduce((n, a) => n + (a.current ?? 0), 0);
  const owed = accts.filter(a => a.type === "credit" || a.type === "loan").reduce((n, a) => n + (a.current ?? 0), 0);
  const when = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString(zh ? "zh-CN" : "en-US", { month: "short", day: "numeric" });
  const linkBtn = banks.owner && banks.available
    ? <button type="button" className={banks.links.length ? "lnk" : "pill quiet sm"} disabled={banks.busy} onClick={() => void banks.link()}>{banks.links.length ? (zh ? "再连接一家银行" : "Link another bank") : zh ? "连接银行" : "Link a bank"}</button>
    : null;
  return (
    <section className="fin-card fin-bank">
      <small>{zh ? "银行现金" : "Cash in the bank"}{banks.sample ? (zh ? "（示例）" : ", sample") : ""}</small>
      {banks.links.length ? <>
        <b className="fin-big">{money(cash)}</b>
        <p>{owed > 0 ? (zh ? `信用卡欠款 ${money(owed)}` : `${money(owed)} owed on cards`) : zh ? "所有已连接的账户" : "Across your linked accounts"}</p>
        {banks.links.map(l => (
          <div key={l.id} className="fin-bank-l">
            <p className="fin-bank-h"><b>{l.institution ?? (zh ? "银行" : "Bank")}</b>
              {!banks.sample && banks.owner && (sure === l.id
                ? <button type="button" className="lnk" disabled={banks.busy} onClick={() => { setSure(null); void banks.unlink(l.id); }}>{zh ? "确认断开" : "Unlink it"}</button>
                : <button type="button" className="lnk quiet" onClick={() => setSure(l.id)}>{zh ? "断开" : "Unlink"}</button>)}</p>
            {l.status === "relink"
              ? <p className="fin-relink"><span>{zh ? "银行需要您重新登录。" : "The bank needs you to sign in again."}</span>{banks.owner && <button type="button" className="lnk" disabled={banks.busy} onClick={() => void banks.link(l.id)}>{zh ? "重新连接" : "Reconnect"}</button>}</p>
              : <ul className="fin-top">{l.accounts.map(a => <li key={a.id}><span>{a.name}{a.mask && <em className="fin-mask">{"\u2022\u2022" + a.mask}</em>}</span><b>{a.current === null ? "" : money(a.current, a.currency ?? "USD")}</b></li>)}</ul>}
          </div>
        ))}
        {banks.txns.length > 0 && <><small className="fin-sub">{zh ? "最近 30 天" : "Last 30 days"}</small>
          <ul className="fin-txns">{banks.txns.slice(0, 6).map(t => <li key={t.id + (t.link ?? "")}><span>{t.name}<em>{when(t.date)}{t.pending ? (zh ? "，处理中" : ", pending") : ""}</em></span>
            <b className={t.amount < 0 ? "pos" : undefined}>{t.amount < 0 ? "+" : "\u2212"}{money(Math.abs(t.amount), t.currency ?? "USD")}</b></li>)}</ul></>}
        {banks.waiting && <p className="quiet">{zh ? "银行仍在发送交易记录，几分钟后再看。" : "The bank is still sending its transactions. Check back in a few minutes."}</p>}
        {linkBtn}
      </> : <>
        <p>{zh ? "连接银行，Odelia 就能看到您的现金，以及每笔进出。只读，通过 Plaid。" : "Link your bank and see your cash and what comes in and goes out. Read only, through Plaid."}</p>
        {linkBtn ?? <p className="quiet">{banks.owner ? (zh ? "银行连接即将开放。" : "Bank linking turns on soon.") : zh ? "由工作区所有者连接银行。" : "The workspace owner links banks."}</p>}
      </>}
    </section>
  );
}
