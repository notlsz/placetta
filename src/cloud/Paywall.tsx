import { useEffect, useMemo, useRef, useState } from "react";
import { DoneBot } from "../Bot";
import { B, type Bi } from "../model";
import type { Lang } from "../i18n";
import { I } from "../ui";
import { consentLine } from "../contract.ts";
import { LICENSE_LINE, PLAN_STORE_YEAR_SAVES_USD, PLAN_STORE_YEAR_USD, planChargeUsd, planTerms, SIMPLE, type PlanInterval } from "../pricing.ts";
import * as api from "./api";
import { normalize } from "./session";
import { track } from "../track";
import { PlanBuild } from "./PlanBuild";
import { readyLine } from "../Desk";
import { brandPays } from "./franchise";
import { JoinBrand } from "./JoinBrand";
import "./paywall.css";

/* Paid customers only (the founder, Dec 4: "we only offer our service to paid customers").

   Verified: the screen right after the email link (or a new account's code), as Abridge's are. A new account reads
   "Welcome to Placetta" and starts; someone signing back in reads that they're signed in and goes on. Either way the
   email they used is on the screen, so a wrong address shows before anything is set up.

   Paywall: a workspace without a paid plan (migration 20261204150000_paid_only, public.plan_paid) sees its plan
   preview in full, free as the site promises (PlanBuild, the same view as onboarding), and under it the store plan:
   yearly or monthly, the renewal terms and their checkbox (California's Automatic Renewal Law), and one button to
   Stripe. Copied: Legora's and OpenAI's self-serve checkout for one store, Harvey's and Abridge's "Book a demo" for
   ten or more. Only an owner can start the plan; anyone else is told who can. Back from Stripe, it waits for the
   payment to land, then opens the workspace. Odelia, filings and the team's work are refused by the database and the
   server without the plan whatever this screen shows; this is the way in.

   Second pass, Dec 4 (the founder: "Make it look 9.5 exceptional like anthropic and openai ours look shit now"), side
   by side with Claude's pricing page: the plan as one white card named in the serif, "Everything in your free plan,
   plus:", the checkbox unboxed, the price on the button, ten or more stores as their own row (docs/COMPARE-ALL.md).

   Third pass, Dec 23 (the founder: "make people pay now"), after a press on a phone sent nothing: the price sat 2.6
   screens under the plan with nothing above it saying so, monthly hid behind a switch, and Start without the box ticked
   answered with one small line under the button. Now the price and Start are on the first screen (a bar at the thumb on a
   phone, the card beside the plan on a laptop), both ways to pay show what is charged today, and a press without the box
   points at the box, then goes on by itself once it's ticked. Coming back from Stripe with the Back button finds the
   button ready again. */

export function Verified({ lang, email, fresh, texted, onGo, onSignOut }: { lang: Lang; email: string; fresh: boolean; texted?: boolean; onGo: () => void; onSignOut: () => void }) {
  const L = (x: Bi) => x[lang];
  // Abridge's two screens in the shape of Anthropic's and OpenAI's: Odelia pleased, the title, the address that was
  // verified on its own line (a long one never breaks a sentence), what happens next in one line, one button
  return (
    <div className="gate-card verified" data-verified={fresh ? "new" : "back"}>
      <span className="vf-bot"><DoneBot size={92} /></span>
      <h1>{fresh ? L(B("Welcome to Placetta", "欢迎来到快哉")) : L(B("You're signed in", "您已登录"))}</h1>
      <p className="vf-acct" title={email}><I.check /><span className="vf-mail">{email}</span><span className="vf-said">{L(B(", verified", "，已验证"))}</span></p>
      <p className="gate-sub vf-next">{fresh
        ? texted
          ? L(B("Your email is verified. Next, the plan Odelia texted you opens here.", "邮箱已验证。接下来，Odelia 短信发给您的计划会在这里打开。"))
          : L(B("Your email is verified. Next, tell us what you're opening and where. Your plan preview is ready in minutes, and it's free.", "邮箱已验证。接下来，告诉我们您要开什么店、开在哪里。几分钟就能拿到计划预览，而且免费。"))
        : L(B("You can close the tab you asked for the link in.", "可以关闭您申请链接的那个页面。"))}</p>
      <button type="button" className="sbtn ink wide vf-go" autoFocus onClick={onGo}>{fresh ? L(B("Get started", "开始")) : L(B("Continue to Placetta", "进入快哉"))}</button>
      <button type="button" className="lnk vf-out" onClick={onSignOut}>{L(B("Not you? Sign out", "不是您？退出登录"))}</button>
    </div>
  );
}

const money = (n: number) => "$" + n.toLocaleString("en-US");
// what the store plan includes, word for word as the plans sheet says it (src/cloud/Plans.tsx) and the site prices it
const INCLUDED: [string, string][] = [
  ["Odelia, in chat, for your whole team", "Odelia 聊天，全团队可用"],
  ["Every license and renewal date tracked", "跟踪每一项执照与续期日期"],
  ["Renewal monitoring and rule-change alerts", "续期监控与规则变化提醒"],
  ["Every renewal Odelia files on her own, included", "Odelia 自行提交的续期全部包含"],
  ["Your document vault", "文件库"],
];

export function Paywall({ lang, email, row, rows, pending, settle, onPaid, onSwitch, onHq, onSignOut }: {
  lang: Lang; email: string; row: api.WorkspaceRow; rows: api.WorkspaceRow[];
  /** back from Stripe's checkout: the payment may still be on its way */
  pending: boolean;
  /** a plan paid on the website before the account, still on its way from the bank: asked for again while this waits */
  settle?: (ws: string) => Promise<unknown>;
  onPaid: () => void; onSwitch: (id: string) => void; onSignOut: () => void;
  /** franchisees shared their stores with this email: headquarters sees them free, as the site says, plan or not */
  onHq?: () => void;
}) {
  const L = (x: Bi) => x[lang];
  const zh = lang === "zh";
  const ws = useMemo(() => normalize(row.name, row.state), [row]);
  const place = ws.firstPlan?.where || [ws.meta?.city, ws.meta?.region].filter(Boolean).join(", ") || (ws.stores?.[0]?.address ?? "");
  const owner = row.role === "owner";
  const ready = useMemo(() => { const a = ws.approvals.find(x => x.kind === "file" && x.app); return a ? ws.apps.find(x => x.id === a.app && x.fields.length > 0) : undefined; }, [ws]);
  const n = Math.max(1, (ws.stores ?? []).length);
  const [interval, setInterval_] = useState<PlanInterval>("month");   // the same choice made first as on the website's pay page (/start)
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ask, setAsk] = useState(false);   // Start was pressed before the box was ticked: the box is pointed at, and ticking it goes on
  // invited by its brand, whose headquarters pays: this owner is asked for nothing (src/cloud/JoinBrand.tsx)
  const [hqPays, setHqPays] = useState(() => brandPays(row.id));
  const box = useRef<HTMLInputElement>(null), buy = useRef<HTMLDivElement>(null), go = useRef<HTMLButtonElement>(null), shown = useRef(false);
  const [away, setAway] = useState(false);   // the button to pay is off the screen: the bar holds the price and Start
  useEffect(() => {
    const el = go.current;
    if (!el || typeof IntersectionObserver !== "function") return;
    // on the screen is nearly all of it, clear of the header: an edge of the button at the bottom isn't something to press
    const io = new IntersectionObserver(([e]) => { const here = e.intersectionRatio >= .9; setAway(!here); if (here && !shown.current) { shown.current = true; track("pay_reached", { where: "app" }); } }, { threshold: [0, .9], rootMargin: "-64px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => { track("pay_view", { where: "app" }); }, []);
  // back from Stripe with the Back button: the page comes back as it was left, so the button is made ready again
  useEffect(() => {
    const back = (e: PageTransitionEvent) => { if (e.persisted) setBusy(false); };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, []);
  // back from Stripe: look again every few seconds until the plan is on (the webhook can take a moment)
  const [waited, setWaited] = useState(0);
  useEffect(() => {
    if (!pending) return;
    let alive = true;
    let n = 0;
    const t = window.setInterval(() => {
      if (settle && n++ % 5 === 0) void settle(row.id).catch(() => undefined);
      void api.paywallStatus(row.id).then(s => { if (alive && s.paid) onPaid(); }).catch(() => undefined);   // the next look is three seconds away
      setWaited(w => w + 1);
    }, 3000);
    return () => { alive = false; window.clearInterval(t); };
  }, [pending, row.id, onPaid]);   // eslint-disable-line react-hooks/exhaustive-deps
  const monthly = interval === "month", charge = planChargeUsd(interval, n), chain = n >= SIMPLE.chainMinStores;
  const start = async (ticked = agreed) => {
    if (busy || pending) return;
    if (!ticked) { track("pay_unticked", { where: "app" }); setAsk(true); setErr(""); box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView?.({ block: "center", behavior: "smooth" }); return; }
    setBusy(true); setErr(""); setAsk(false); track("pay_start", { where: "app", interval, stores: n });
    // Stripe's page is a second away; twenty without an answer is a press that went nowhere, so say so
    const slow = new Promise<never>((_, no) => window.setTimeout(() => no({ code: "slow", message: "Checkout didn't open. Nothing was charged. Try again.", message_zh: "付款页未能打开，未收取任何费用。请重试。" } as api.ApiError), 20_000));
    try { location.assign((await Promise.race([api.planCheckout(row.id, n, interval, zh ? "zh" : "en"), slow])).url); }
    catch (e) { const x = e as api.ApiError; track("pay_error", { where: "app", code: x.code ?? "" }); setErr((zh && x.message_zh) || x.message); setBusy(false); }
  };
  const tick = (on: boolean) => { setAgreed(on); setErr(""); if (on && ask) void start(true); };
  const pick = (v: PlanInterval) => { setInterval_(v); setErr(""); track("pay_option", { where: "app", interval: v }); };
  const toPay = () => { buy.current?.scrollIntoView({ block: "center", behavior: "smooth" }); if (!agreed) window.setTimeout(() => box.current?.focus({ preventScroll: true }), 450); };
  const demo = `mailto:support@placetta.com?subject=${encodeURIComponent(zh ? "快哉演示" : "Placetta demo")}`;

  // the store plan as Anthropic's and OpenAI's plans read: its name and the billing switch on one line, the price large,
  // what it bills and saves under it, what's in it, then the renewal terms, their checkbox and one button with the
  // price on it, and who takes the card. The rest (license fees, ten or more stores, the account) sits under the card.
  const pay = (
    <section className="pay" aria-labelledby="pay-h">
      {pending && (
        <p className="pay-wait" role="status">{waited < 20
          ? L(B("Payment received. Switching your plan on, usually within seconds…", "已收到付款，正在开通方案，通常只需几秒…"))
          : L(B("Stripe hasn't confirmed the payment yet. This page checks by itself; a bank payment can take longer.", "Stripe 尚未确认付款。本页会自动刷新；银行转账可能需要更久。"))}</p>
      )}
      {owner && !pending && <JoinBrand lang={lang} ws={row.id} waiting={hqPays} onWait={setHqPays} onOpen={onPaid} />}
      {!hqPays && <>
      {/* their answers have finished an application: it's what the plan starts with, by its name */}
      <h2 id="pay-h">{ready ? L(readyLine(ready)) : L(B("Have Odelia do all of it", "让 Odelia 全部办好"))}</h2>
      <p className="pay-sub">{ready ? L(B(`Start the store plan and approve it, and Odelia files it. Then she fills the other ${ws.apps.length - 1} with you and keeps every renewal on time.`, `开通门店方案并批准后，由 Odelia 提交。其余 ${ws.apps.length - 1} 项她与您一起填写，并按时完成每一次续期。`))
        : L(B("Your plan stays free. On the store plan, Odelia fills each application with you, files it once you approve, and keeps every renewal on time.", "上面的计划免费，并一直为您保留。开通门店方案后，Odelia 与您一起填写每份申请，经您批准后提交，并按时完成每一次续期。"))}</p>
      <div className="pay-card">
        <span className="pay-name">{L(B("Store plan", "门店方案"))}</span>
        {/* both ways to pay, each with what it charges today: the choice is read, not found behind a switch */}
        <div className="pay-opts" role="radiogroup" aria-label={L(B("Billing", "计费方式"))}>
          {([["month", B("Monthly", "按月"), SIMPLE.planStoreMonthlyUsd, B(`${money(SIMPLE.planStoreMonthlyUsd)} a store today. Cancel anytime.`, `今天每家门店付 ${SIMPLE.planStoreMonthlyUsd} 美元，可随时取消。`)],
            ["year", B("Yearly", "按年"), PLAN_STORE_YEAR_USD, B(`${money(PLAN_STORE_YEAR_USD)} a store today. Two months free, saves ${money(PLAN_STORE_YEAR_SAVES_USD)}.`, `今天每家门店付 ${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} 美元，免两个月，省 ${PLAN_STORE_YEAR_SAVES_USD} 美元。`)]] as [PlanInterval, Bi, number, Bi][]).map(([v, name, usd, line]) => (
            <label key={v} className={"pay-opt" + (interval === v ? " on" : "")}>
              <input type="radio" name="pay-interval" value={v} checked={interval === v} onChange={() => pick(v)} />
              <span className="po-tx"><b>{L(name)}</b><small>{L(line)}</small></span>
              <span className="po-usd"><b>{money(usd)}</b><small>{L(v === "year" ? B("a store a year", "/店/年") : B("a store a month", "/店/月"))}</small></span>
            </label>
          ))}
        </div>
        {owner ? <div className="pay-buy" ref={buy}>
          <p className="pay-terms">{L(planTerms(interval, n))}{chain ? L(B(" Every new license is included.", "每项新执照均包含在内。")) : ""}</p>
          <label className={"pay-agree" + (ask && !agreed ? " ask" : "")}><input ref={box} type="checkbox" checked={agreed} aria-invalid={ask && !agreed} aria-describedby={ask && !agreed ? "pay-ask" : undefined} onChange={e => tick(e.target.checked)} /><span>{L(consentLine)}</span></label>
          {ask && !agreed && <p className="pay-ask" id="pay-ask" role="alert">{L(B("Tick the box to agree, and you go straight to payment.", "勾选即表示同意，随后直接前往付款。"))}</p>}
          <button ref={go} type="button" className="sbtn ink big pay-go" disabled={busy || pending} onClick={() => void start()} data-pay-start="">
            {busy ? L(B("Opening checkout…", "正在打开付款页…")) : monthly ? L(B(`Start for ${money(charge)} a month`, `开通，每月 ${charge.toLocaleString("en-US")} 美元`)) : L(B(`Start for ${money(charge)} a year`, `开通，每年 ${charge.toLocaleString("en-US")} 美元`))}
          </button>
          {err && <p className="gate-err" role="alert">{err}</p>}
          <p className="pay-safe"><I.lock />{L(B("Payments by Stripe. Placetta never sees your card.", "付款由 Stripe 处理，快哉看不到您的卡号。"))}</p>
        </div> : (
          <p className="pay-terms pay-owner" role="status">{L(B(`Only an owner of ${row.name} can start the plan. Ask them to open Placetta and start it; you're in as soon as it's on.`, `只有“${row.name}”的所有者可以开通方案。请让所有者打开快哉开通；开通后您即可进入。`))}</p>
        )}
        {/* Anthropic's "Everything in Free, plus:": what the plan adds to the free plan above it. Under the button since
            2026-12-24: over it, a laptop's first screen ended before Start */}
        <p className="pay-plus">{L(B("Everything in your free plan, plus:", "免费计划的全部内容，另加："))}</p>
        <ul className="pay-in">{INCLUDED.map(([en, z], i) => <li key={i}><I.check />{zh ? z : en}</li>)}</ul>
      </div>
      {/* ten or more stores, as Claude's and ChatGPT's team plans sit beside the personal one: a quiet row, its own button */}
      <div className="pay-team">
        <p className="pay-team-tx"><b>{L(B(`${SIMPLE.chainMinStores} or more stores`, `${SIMPLE.chainMinStores} 家及以上门店`))}</b>
          <span>{L(B("Every new license is included. Write to ", "每项新执照全部包含。请写信至 "))}<span className="pay-mail">support@placetta.com</span></span></p>
        <a className="sbtn line pay-demo" href={demo}>{L(B("Book a demo", "预约演示"))}</a>
      </div>
      <p className="pay-fine">{L(LICENSE_LINE)}</p>
      </>}
      <div className="pay-foot">
        <span>{L(B("Signed in as ", "当前账户："))}<b>{email}</b></span>
        {(rows.length > 1 || onHq) && <span className="pay-other">
          {onHq && <button type="button" className="lnk" onClick={onHq}>{L(B("Your franchisees' stores", "加盟店的门店"))}</button>}
          {rows.filter(r => r.id !== row.id).slice(0, 3).map(r => <button key={r.id} type="button" className="lnk" onClick={() => onSwitch(r.id)}>{L(B(`Open ${r.name}`, `打开${r.name}`))}</button>)}
        </span>}
        <button type="button" className="lnk" onClick={onSignOut}>{L(B("Sign out", "退出登录"))}</button>
      </div>
    </section>
  );
  // on the first screen, while the button to pay is further down: the price, and a press that goes to it
  const bar = owner && away && !pending && !hqPays && (
    <div className="pay-bar"><p><b>{monthly ? L(B(`${money(SIMPLE.planStoreMonthlyUsd)} a store a month`, `每店每月 ${SIMPLE.planStoreMonthlyUsd} 美元`)) : L(B(`${money(PLAN_STORE_YEAR_USD)} a store a year`, `每店每年 ${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} 美元`))}</b><span>{monthly ? L(B(`Or ${money(PLAN_STORE_YEAR_USD)} a year, two months free`, `按年付费为 ${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} 美元，免两个月`)) : L(B(`Billed yearly, two months free, or ${money(SIMPLE.planStoreMonthlyUsd)} monthly`, `按年付费，免两个月；按月为 ${SIMPLE.planStoreMonthlyUsd} 美元`))}</span></p>
      <button type="button" className="sbtn ink" onClick={toPay} data-pay-bar="">{L(B("Start with Odelia", "开通 Odelia"))}</button></div>
  );
  const none = () => undefined;
  return <PlanBuild lang={lang} ws={ws} place={place} instant busy={false} err="" onBack={none} onNext={none} onSkip={none} actions={<>{pay}{bar}</>} />;
}
