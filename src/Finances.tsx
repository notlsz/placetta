import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useApp } from "./ctx";
import { B, type Bi } from "./model";
import { I, Modal } from "./ui";
import { useLayer } from "./useLayer";
import { money } from "./time";
import * as api from "./cloud/api";
import type { BankLink, BankTxn, IntegrationKind } from "./cloud/api";
import { openPlaid } from "./plaidLink";
import { AppMark, GoalIcon, Illustration, MadeUpBank, PromiseIcon, type GoalId } from "./finArt";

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

type Goal = { id: GoalId; label: Bi; ask: Bi };
const GOALS: Goal[] = [
  // the beachhead (the founder, 2026-12-14: "a hair on fire problem"): what a multi-store owner owes any government, before
  // it's late. Only Placetta has the licenses and renewals beside the books, so it leads, and it's the first chip.
  { id: "bills", label: B("Never miss a government due date", "不错过任何政府截止日期"),
    ask: B("What do we owe any government in the next 90 days, store by store: license and permit renewals, fees, and sales and payroll tax filings, with each due date, the amount and the agency's penalty if it's late? Flag anything already late.", "未来 90 天我们欠各级政府什么？按门店列出执照和许可续期、规费、销售税和工资税申报，附每项的截止日期、金额以及机构规定的逾期罚款，并标出已经逾期的项目。") },
  { id: "accounts", label: B("Keep track of all our accounts", "掌握所有账户"),
    ask: B("Give me one view of our money: income and expenses from our books, sales from our sales apps, by month.", "用一个视图告诉我们的资金情况：账簿里的收入和支出，销售应用里的销售额，按月列出。") },
  { id: "where", label: B("Know where our money goes", "知道钱花在哪里"),
    ask: B("Where did our money go last month? Group our expenses by category from our books and compare with the month before.", "上个月我们的钱花在了哪里？按账簿中的类别汇总支出，并与前一个月比较。") },
  { id: "recurring", label: B("Find recurring charges to trim", "找出可以削减的固定支出"),
    ask: B("Find the charges that repeat every month in our books, with what each costs a year, and which look worth cutting.", "找出账簿中每月重复的支出，列出各自一年的费用，以及哪些值得削减。") },
  { id: "budget", label: B("Set up and track a budget", "制定并跟踪预算"),
    ask: B("Suggest a monthly budget for each store from our last three months, and show where we are against it.", "根据过去三个月，为每家门店建议月度预算，并显示目前的执行情况。") },
  { id: "opening", label: B("Plan the cost of a new store", "规划新店成本"),
    ask: B("What will opening our next store cost us in licenses, permits and fees, and when is each one paid?", "开下一家店在执照、许可和各项费用上要花多少，每笔什么时候付？") },
  { id: "cushion", label: B("Keep a cash cushion", "保留现金缓冲"),
    ask: B("How many months of expenses could we cover from what we take in now, and what cushion should we keep?", "按目前的收入，我们能覆盖几个月的支出？应该保留多少缓冲？") },
  { id: "uneven", label: B("Plan around uneven sales", "应对销售波动"),
    ask: B("Which weeks and months are our slow ones, from our sales apps, and what should we plan for them?", "根据销售应用，哪些周和月份是淡季？应该如何提前准备？") },
  { id: "tax", label: B("Get ready for tax time", "为报税做准备"),
    ask: B("Get us ready for tax time: what our books show for the year, the sales tax we collected, and what's still missing.", "帮我们准备报税：账簿显示的全年情况、代收的销售税，以及还缺什么。") },
  { id: "licenses", label: B("Know what licenses cost us", "掌握执照成本"),
    ask: B("What have our licenses and permits cost so far, store by store, and what will renewals cost this year?", "到目前为止，我们的执照和许可按门店分别花了多少？今年续期要花多少？") },
  { id: "payroll", label: B("Watch payroll and staff costs", "关注工资和人力成本"),
    ask: B("How are our staff costs moving against sales, store by store?", "按门店看，我们的人力成本相对销售额如何变化？") },
  { id: "margin", label: B("Understand each store's margin", "了解每家门店的利润"),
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
/** The sample's last 90 days: card sales paid out by Square, weekly supplies, rent, utilities, payroll every two weeks
 *  and one city fee, the way a tea shop's checking account reads. */
const sampleTxns = (): BankTxn[] => {
  const d = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const t = (id: string, n: number, name: string, amount: number, category: string | null, account = "s-chk", pending = false): BankTxn => ({ id, account, date: d(n), name, amount, currency: "USD", pending, category });
  const out: BankTxn[] = [t("sq0", 1, "Square payout", -2310.4, "INCOME", "s-chk", true)];
  for (let n = 4, i = 1; n <= 88; n += 3, i++) out.push(t(`sq${i}`, n, "Square payout", -(1650 + ((i * 397) % 900)), "INCOME"));
  for (let n = 2, i = 0; n <= 88; n += 7, i++) out.push(t(`sy${i}`, n, "Sysco", 640 + ((i * 131) % 260), "GENERAL_MERCHANDISE"));
  for (let n = 6, i = 0; n <= 88; n += 14, i++) out.push(t(`gu${i}`, n, "Gusto payroll", 9120, "TRANSFER_OUT"));
  for (const [i, n] of [3, 33, 63].entries()) out.push(t(`rent${i}`, n, "North First Properties", 6200, "RENT_AND_UTILITIES"));
  for (const [i, n] of [4, 34, 64].entries()) out.push(t(`pge${i}`, n, "PG&E", 486.12 - i * 22, "RENT_AND_UTILITIES", "s-cc"));
  for (const [i, n] of [12, 42, 72].entries()) out.push(t(`cc${i}`, n, "Comcast Business", 129.99, "RENT_AND_UTILITIES", "s-cc"));
  out.push(t("sj", 9, "City of San Jose", 375, "GOVERNMENT_AND_NON_PROFIT"));
  return out.sort((a, b) => b.date.localeCompare(a.date));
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
    const t = a.available && a.links.some(l => l.status === "linked") ? await api.bankTransactions(ws, 90).catch(() => null) : null;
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
/** seen: Finances has opened before, so closing a step goes back to it rather than to the start */
type Saved = { stage: Stage; goals: string[]; seen?: boolean };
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

  // closing a step goes back to Finances when it has opened before, else to the start
  const close = () => save({ ...s, stage: s.seen ? "home" : "intro" });
  if (s.stage === "intro") return <Intro onStart={() => save({ ...s, stage: "goals" })} />;
  if (s.stage === "goals") return (
    <Step title={zh ? "您想和 Odelia 一起做什么？" : "What do you want to work on with Odelia?"} onClose={close}
      foot={<button type="button" className="pill ink" onClick={() => save({ ...s, stage: "link" })}>{zh ? "继续" : "Continue"}</button>}>
      <div className="fin-art" aria-hidden="true"><Illustration kind="goals" /></div>
      <h1>{zh ? "您想和 Odelia 一起做什么？" : "What do you want to work on with Odelia?"}</h1>
      <ul className="fin-goals" role="group" aria-label={zh ? "目标" : "Goals"}>
        {GOALS.map(g => {
          const on = s.goals.includes(g.id);
          return <li key={g.id}><button type="button" className={on ? "on" : ""} aria-pressed={on} onClick={() => save({ ...s, goals: on ? s.goals.filter(x => x !== g.id) : [...s.goals, g.id] })}><GoalIcon id={g.id} /><span>{b(g.label)}</span></button></li>;
        })}
      </ul>
    </Step>
  );
  if (s.stage === "link") return (
    <Step title={zh ? "连接您的账簿和销售应用" : "Link your books and sales apps"} onBack={() => save({ ...s, stage: "goals" })} onClose={close}
      foot={<>
        <button type="button" className="pill ink" onClick={() => save({ ...s, stage: "home", seen: true })}>{linked.size || (!banks.sample && banks.links.length) ? (zh ? "继续" : "Continue") : (zh ? "暂时跳过" : "Skip for now")}</button>
        <button type="button" className="lnk" onClick={() => setData(true)}>{zh ? "了解 Odelia 如何使用您的财务数据" : "How Odelia uses your financial data"}</button>
      </>}>
      <div className="fin-art" aria-hidden="true"><Illustration kind="link" /></div>
      <h1>{zh ? "连接您的账簿和销售应用" : "Link your books and sales apps"}</h1>
      <p className="fin-lede">{zh ? "Odelia 通过您已在用的应用读取收入、支出和销售。" : "Odelia reads income, expenses and sales from the apps you already use."}</p>
      <ul className="fin-promises">
        <li><PromiseIcon kind="read" /><span>{zh ? "Odelia 只读取数据，不能动用资金。" : "Odelia only reads, and can't move money."}</span></li>
        <li><PromiseIcon kind="lock" /><span>{zh ? "在应用自己的页面登录，快哉看不到您的密码。" : "You sign in on each app's own page. Placetta never sees the password."}</span></li>
        <li><PromiseIcon kind="unlink" /><span>{zh ? "断开任一应用，Odelia 就不再读取。" : "Unlink an app and Odelia stops reading it."}</span></li>
      </ul>
      <ul className="fin-apps">
        {APPS.map(a => (
          <li key={a.kind}><AppMark kind={a.kind} /><span><b>{a.name}</b><small>{b(a.what)}</small></span>
            {linked.has(a.kind) ? <em className="fin-on"><I.check />{zh ? "已连接" : "Linked"}</em>
              : cloud ? <button type="button" className="pill quiet sm" onClick={() => void cloud.connect(a.kind)}>{zh ? "连接" : "Link"}</button>
              : <em className="fin-muted">{zh ? "账户中可用" : "In your account"}</em>}</li>
        ))}
        <li><AppMark kind="bank" /><span><b>{zh ? "银行账户" : "Bank accounts"}</b><small>{zh ? "余额和交易，通过 Plaid 连接" : "Balances and transactions, through Plaid"}</small></span>
          {banks.sample ? <em className="fin-muted">{zh ? "账户中可用" : "In your account"}</em>
            : banks.links.length ? <em className="fin-on"><I.check />{zh ? "已连接" : "Linked"}</em>
            : banks.owner && banks.available ? <button type="button" className="pill quiet sm" disabled={banks.busy} onClick={() => void banks.link()}>{zh ? "连接" : "Link"}</button>
            : <em className="fin-muted">{banks.owner ? (zh ? "即将开放" : "Turns on soon") : zh ? "由所有者连接" : "Owners link banks"}</em>}</li>
      </ul>
      {data && <DataUse onClose={() => setData(false)} />}
    </Step>
  );
  return <Home banks={banks} goals={s.goals} linked={linked} onGoals={() => save({ ...s, stage: "goals", seen: true })} onData={() => setData(true)} data={data} closeData={() => setData(false)}
    askIt={(q: string) => { ask(q); go("odelia"); }} />;
}

/** A step before Finances opens, on a screen of its own, as Claude's finances asks it (Dec 5, the founder: "make the
 *  design look like the images i sent"): back and close at the top, the question and its choices in the middle, which
 *  scroll, and its one action held at the bottom, never under the chat bar. Escape closes it. */
function Step({ title, onBack, onClose, foot, children }: { title: string; onBack?: () => void; onClose: () => void; foot: ReactNode; children: ReactNode }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  const box = useRef<HTMLDivElement>(null);
  // focus and Escape set up once (src/ui.tsx useLayer), so a choice that re-renders Finances leaves focus where it is
  useLayer(box, e => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector(".modal")) onClose(); });
  return (
    <div ref={box} className="fin-ob" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
      <div className="fin-ob-top">
        {onBack ? <button type="button" className="fin-ob-ic" onClick={onBack} aria-label={zh ? "返回" : "Back"}><I.chevL /></button> : <span />}
        <button type="button" className="fin-ob-ic" onClick={onClose} aria-label={zh ? "关闭" : "Close"}><I.x /></button>
      </div>
      <div className="fin-ob-body"><div className="page fin fin-step">{children}</div></div>
      <div className="fin-ob-foot">{foot}</div>
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  const { lang } = useApp();
  const zh = lang === "zh";
  return (
    <div className="page fin fin-intro">
      {/* illustrations, as Claude's finances opens: eight small screens of what Odelia reads, around the start */}
      <div className="fin-float" aria-hidden="true">
        <div className="fin-c fin-c1"><small>{zh ? "即将到期" : "Coming up"}</small>
          <p><em>DEC<b>18</b></em><span>{zh ? "销售税申报" : "Sales tax return"}</span><b>$2,140</b></p>
          <p><em>JAN<b>2</b></em><span>{zh ? "卫生许可续期" : "Health permit renewal"}</span><b>$750</b></p>
          <p className="tot"><span>{zh ? "合计" : "Total"}</span><b>$2,890</b></p></div>
        <div className="fin-c fin-c2"><small>{zh ? "本月预算" : "This month's budgets"}</small>
          {([[zh ? "食材" : "Ingredients", 62, "$209", ""], [zh ? "物资" : "Supplies", 96, "$12", "hot"], [zh ? "推广" : "Marketing", 84, "$72", "amber"]] as const).map(([n, w, left, c]) => (
            <div key={n} className="fin-bud"><span>{n}</span><em className={c}>{zh ? `剩 ${left}` : `${left} left`}</em><span className={"bar " + c}><i style={{ width: `${w}%` }} /></span></div>))}</div>
        <div className="fin-c fin-c3"><small className="fin-c-k">{zh ? "账户" : "Accounts"}</small>
          {([[1, "Larkhollow Trust", "4821", zh ? "经营账户" : "Operating", "$24,210.55"], [2, "Fenmere & Co", "0937", zh ? "储蓄" : "Savings", "$21,480.12"], [3, "Quillbay Bank", "7719", zh ? "工资账户" : "Payroll", "$4,331.63"]] as const).map(([n, bank, mask, what, amt]) => (
            <p key={n}><MadeUpBank n={n} /><span>{what}<small>{bank} {mask}</small></span><b>{amt}</b></p>))}
          <p className="tot"><span>{zh ? "合计" : "Total"}</span><b>$50,022.30</b></p></div>
        <div className="fin-c fin-c4"><div className="fin-donut"><svg viewBox="0 0 64 64" width="104" height="104">
            <circle cx="32" cy="32" r="25" fill="none" strokeWidth="6" className="d1" strokeDasharray="62 157" pathLength="157" />
            <circle cx="32" cy="32" r="25" fill="none" strokeWidth="6" className="d2" strokeDasharray="38 157" strokeDashoffset="-65" pathLength="157" />
            <circle cx="32" cy="32" r="25" fill="none" strokeWidth="6" className="d3" strokeDasharray="25 157" strokeDashoffset="-106" pathLength="157" />
            <circle cx="32" cy="32" r="25" fill="none" strokeWidth="6" className="d4" strokeDasharray="6 157" strokeDashoffset="-134" pathLength="157" />
            <circle cx="32" cy="32" r="25" fill="none" strokeWidth="6" className="d5" strokeDasharray="12 157" strokeDashoffset="-143" pathLength="157" /></svg>
            <span><b>$30,324</b><small>{zh ? "本月" : "This month"}</small></span></div>
          <ul>{([["d1", zh ? "人工" : "Labor", "41%", "$12,400"], ["d2", zh ? "食材" : "Ingredients", "26%", "$7,860"], ["d3", zh ? "租金" : "Rent", "18%", "$5,450"], ["d4", zh ? "执照和许可" : "Licenses", "4%", "$1,284"], ["d5", zh ? "其他" : "Everything else", "11%", "$3,330"]] as const)
            .map(([c, n, pc, amt]) => <li key={c}><i className={c} />{n}<small>{pc}</small><b>{amt}</b></li>)}</ul></div>
        <div className="fin-c fin-c5"><b className="pos">+$1,983</b><small>{zh ? "收入" : "Money in"}</small><span className="bar in"><i style={{ width: "92%" }} /></span><small>{zh ? "支出" : "Money out"}</small><span className="bar out"><i style={{ width: "71%" }} /></span></div>
        <div className="fin-c fin-c6"><b>$28,901</b><em className="pill-good">{zh ? "比 11 月少 8%" : "8% less than November"}</em>
          <span className="fin-spark">{[12, 18, 9, 22, 14, 30, 11, 16, 25, 13, 8, 34, 15, 19, 10, 27, 12, 21, 17, 9, 24, 14, 31, 12, 18, 26, 15, 11, 20, 6].map((h, i) => <i key={i} className={i === 29 ? "now" : undefined} style={{ height: `${h * 2}px` }} />)}</span>
          <span className="fin-axis"><small>{zh ? "11 月 6 日" : "Nov 6"}</small><small>{zh ? "今天" : "Today"}</small></span></div>
        <div className="fin-c fin-c7"><small className="fin-c-k">{zh ? "每月固定" : "Every month"}</small>
          {([["DEC", "1", zh ? "收银系统" : "Point of sale", "$69"], ["DEC", "4", zh ? "保险" : "Insurance", "$212"], ["DEC", "14", zh ? "排班软件" : "Scheduling", "$40"], ["DEC", "26", zh ? "音乐版权" : "Music license", "$27"]] as const).map(([m, d, n, amt]) => (
            <p key={n}><em>{m}<b>{d}</b></em><span>{n}<small>{zh ? "每月" : "Monthly"}</small></span><b>{amt}</b></p>))}</div>
        <div className="fin-c fin-c8"><b>$4,210</b><em className="pill-warm">{zh ? "比上周多 12%" : "12% more than last week"}</em>
          <span className="fin-week">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <small key={i}>{d}</small>)}
            {[0, 1, 1, 0, 1, 2, 2, 1, 0, 1, 1, 2, 2, 2].map((v, i) => <i key={i} className={"v" + v} />)}</span></div>
      </div>
      <div className="fin-hero">
        <span className="fin-beta">Beta</span>
        <h1>{zh ? "每个政府截止日期，都在逾期之前" : "Every government due date, before it's late"}</h1>
        <p>{zh ? "每家门店欠各机构的续期、规费和税务日期，附金额和逾期的代价。连接账簿和销售应用后，还能问 Odelia 现金、支出和利润。" : "Every renewal, fee and tax date your stores owe any agency, with the amount and what it costs if it's late. Link your books and sales apps to ask Odelia about cash, spending and margin too."}</p>
        <button type="button" className="pill ink" onClick={onStart}>{zh ? "开始" : "Get started"}</button>
        <small className="fin-note">{zh ? "本页卡片均为示意。" : "The cards on this page are illustrations."}</small>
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
      <ul className="fin-chips">{asks.map(g => <li key={g.id}><button type="button" onClick={() => askIt(b(g.ask))}><GoalIcon id={g.id} size={16} /><span>{b(g.label)}</span></button></li>)}
        <li><button type="button" className="fin-edit" onClick={onGoals}>{zh ? "更改目标" : "Change goals"}</button></li></ul>
      <BankCard banks={banks} />
      <div className="fin-grid">
        <section className="fin-card">
          <small>{zh ? "执照与许可费用" : "License and permit fees"}</small>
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
          <small>{zh ? "未来 90 天应付政府的款项" : "Owed to agencies, next 90 days"}</small>
          {upcoming.length ? <ul className="fin-dates">{upcoming.map(({ d, app }) => { const x = day(d.date); return (
            <li key={d.id}><em>{x.m}<b>{x.n}</b></em><span>{b(d.title)}</span>{app && feeOf(app.fees) > 0 && d.kind === "renewal" ? <b>{money(feeOf(app.fees))}</b> : null}</li>); })}</ul>
            : <p className="quiet">{zh ? "未来 90 天没有到期事项。" : "Nothing comes due in the next 90 days."}</p>}
          {/* it reaches you first, as Duet does: the monitor emails each renewal at 90, 60, 30, 14, 7 and 1 days
             (supabase/functions/monitor RENEWAL_ALERTS; daily job placetta-monitor, read 2026-12-14) */}
          {cloud && <p className="quiet">{zh ? "每项续期到期前，Odelia 会从 90 天前开始发邮件提醒您。" : "Odelia emails you before each renewal, starting 90 days out."}</p>}
        </section>
        <section className="fin-card">
          <small>{zh ? "已连接" : "Linked"}</small>
          <ul className="fin-linked">{APPS.map(a => <li key={a.kind}><span className={cloud ? undefined : "fin-muted"}><AppMark kind={a.kind} size={26} />{a.name}</span>{linked.has(a.kind) ? <em className="fin-on"><I.check />{zh ? "已连接" : "Linked"}</em>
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
        <p>{zh ? "这些数据只用于回答您的问题、规划执照和许可的费用，并保存在您的工作区中。" : "She uses it only to answer your requests and to plan what your licenses and permits cost, and it stays in your workspace."}</p>
        <p>{zh ? "随时在“设置 > 集成”中断开任一应用，或在财务中断开银行，Odelia 就不再读取它。" : "Unlink any app in Settings, Integrations, or a bank here in Finances, any time, and Odelia stops reading it."}</p>
      </div>
    </Modal>
  );
}

/** Line drawings for the steps, in the ink of the page (Claude's piggy bank and bank, as a business's ledger and bank). */
/** Spending by Plaid's category, money out only, largest first: "where it went". */
export function whereItWent(txns: BankTxn[]): { cat: string; total: number }[] {
  const by = new Map<string, number>();
  for (const t of txns) if (t.amount > 0 && !t.pending) by.set(t.category ?? "OTHER", (by.get(t.category ?? "OTHER") ?? 0) + t.amount);
  return [...by].map(([cat, total]) => ({ cat, total })).sort((a, b) => b.total - a.total);
}

/** Charges that repeat: the same payee, money out, on two or more days at least three weeks apart. */
export function recurring(txns: BankTxn[]): { name: string; amount: number; times: number; last: string }[] {
  const by = new Map<string, BankTxn[]>();
  for (const t of txns) if (t.amount > 0 && t.name) { const k = t.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); by.set(k, [...(by.get(k) ?? []), t]); }
  const out = [];
  for (const list of by.values()) {
    const days = [...new Set(list.map(t => t.date))].sort();
    if (days.length < 2) continue;
    const span = (Date.parse(days.at(-1)!) - Date.parse(days[0])) / 864e5;
    if (span < 21) continue;
    const latest = list.reduce((a, b) => (a.date >= b.date ? a : b));
    out.push({ name: latest.name, amount: latest.amount, times: days.length, last: latest.date });
  }
  return out.sort((a, b) => b.amount - a.amount);
}

/** Plaid's categories, in words. */
const CAT: Record<string, Bi> = {
  FOOD_AND_DRINK: { en: "Food and drink", zh: "餐饮" }, GENERAL_MERCHANDISE: { en: "Supplies", zh: "物资" }, RENT_AND_UTILITIES: { en: "Rent and utilities", zh: "房租和水电" },
  TRANSFER_OUT: { en: "Payroll and transfers", zh: "工资和转账" }, LOAN_PAYMENTS: { en: "Loan payments", zh: "还款" }, GENERAL_SERVICES: { en: "Services", zh: "服务" },
  GOVERNMENT_AND_NON_PROFIT: { en: "Government and fees", zh: "政府和规费" }, TRANSPORTATION: { en: "Transport", zh: "交通" }, BANK_FEES: { en: "Bank fees", zh: "银行手续费" },
  ENTERTAINMENT: { en: "Entertainment", zh: "娱乐" }, TRAVEL: { en: "Travel", zh: "差旅" }, HOME_IMPROVEMENT: { en: "Repairs and fit-out", zh: "维修和装修" },
  MEDICAL: { en: "Medical", zh: "医疗" }, PERSONAL_CARE: { en: "Personal care", zh: "个人护理" }, OTHER: { en: "Other", zh: "其他" },
};

/** Cash in the bank: each linked bank's accounts with the last four and balances, a bank that needs its sign-in again,
 *  the last 30 days in and out, where the money went and what repeats. Credit cards count as owed, not as cash. */
function BankCard({ banks }: { banks: Banks }) {
  const { lang, b } = useApp();
  const zh = lang === "zh";
  const [sure, setSure] = useState<string | null>(null);
  const accts = banks.links.filter(l => l.status === "linked").flatMap(l => l.accounts);
  const cash = accts.filter(a => a.type === "depository").reduce((n, a) => n + (a.current ?? 0), 0);
  const owed = accts.filter(a => a.type === "credit" || a.type === "loan").reduce((n, a) => n + (a.current ?? 0), 0);
  // the last 30 days for money in and out, where it went and the latest; repeats are read over all 90
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const recent = banks.txns.filter(t => t.date >= since);
  const settled = recent.filter(t => !t.pending);
  const moneyIn = settled.filter(t => t.amount < 0).reduce((n, t) => n - t.amount, 0);
  const moneyOut = settled.filter(t => t.amount > 0).reduce((n, t) => n + t.amount, 0);
  const went = whereItWent(recent).slice(0, 4);
  const top = went[0]?.total ?? 0;
  const repeats = recurring(banks.txns).slice(0, 3);
  const when = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString(zh ? "zh-CN" : "en-US", { month: "short", day: "numeric" });
  const linkBtn = banks.owner && banks.available
    ? <button type="button" className={banks.links.length ? "lnk" : "pill quiet sm"} disabled={banks.busy} onClick={() => void banks.link()}>{banks.links.length ? (zh ? "再连接一家银行" : "Link another bank") : zh ? "连接银行" : "Link a bank"}</button>
    : null;
  if (!banks.links.length) return (
    <section className="fin-card fin-bank fin-bank-empty">
      <small>{zh ? "银行现金" : "Cash in the bank"}</small>
      <p>{zh ? "连接银行，就能看到现金、每笔进出、钱花在哪里以及重复扣款。只读，通过 Plaid。" : "Link your bank to see your cash, what comes in and goes out, where it goes and what repeats. Read only, through Plaid."}</p>
      {linkBtn ?? <p className="quiet">{banks.owner ? (zh ? "银行连接即将开放。" : "Bank linking turns on soon.") : zh ? "由工作区所有者连接银行。" : "The workspace owner links banks."}</p>}
    </section>
  );
  return (
    <section className="fin-card fin-bank">
      <div className="fin-bank-a">
        <small>{zh ? "银行现金" : "Cash in the bank"}{banks.sample ? (zh ? "（示例）" : ", sample") : ""}</small>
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
        {recent.length > 0 && <><small className="fin-sub">{zh ? "最近的交易" : "Latest"}</small>
          <ul className="fin-txns">{recent.slice(0, 5).map(t => <li key={t.id + (t.link ?? "")}><span>{t.name}<em>{when(t.date)}{t.pending ? (zh ? "，处理中" : ", pending") : ""}</em></span>
            <b className={t.amount < 0 ? "pos" : undefined}>{t.amount < 0 ? "+" : "\u2212"}{money(Math.abs(t.amount), t.currency ?? "USD")}</b></li>)}</ul></>}
        {linkBtn}
      </div>
      <div className="fin-bank-b">
        <small>{zh ? "最近 30 天" : "Last 30 days"}</small>
        {recent.length > 0 ? <>
          <p className="fin-flow"><span><b>{money(Math.round(moneyIn))}</b>{zh ? "进账" : "in"}</span><span><b>{money(Math.round(moneyOut))}</b>{zh ? "出账" : "out"}</span></p>
          {went.length > 0 && <ul className="fin-went" aria-label={zh ? "钱花在哪里" : "Where it went"}>{went.map(w => (
            <li key={w.cat}><span>{b(CAT[w.cat] ?? CAT.OTHER)}</span><i aria-hidden="true"><i style={{ width: `${Math.max(4, Math.round((100 * w.total) / top))}%` }} /></i><b>{money(Math.round(w.total))}</b></li>
          ))}</ul>}
          {repeats.length > 0 && <><small className="fin-sub">{zh ? "重复扣款" : "Repeats"}</small>
            <ul className="fin-txns">{repeats.map(r => <li key={r.name}><span>{r.name}<em>{zh ? `${r.times} 次，最近 ${when(r.last)}` : `${r.times} times, last ${when(r.last)}`}</em></span><b>{"\u2212" + money(r.amount)}</b></li>)}</ul></>}
        </> : <p className="quiet">{banks.waiting ? (zh ? "银行仍在发送交易记录，几分钟后再看。" : "The bank is still sending its transactions. Check back in a few minutes.") : zh ? "这段时间没有交易。" : "No transactions in this time."}</p>}
      </div>
    </section>
  );
}
