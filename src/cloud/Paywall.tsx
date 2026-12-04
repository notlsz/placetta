import { useEffect, useMemo, useState } from "react";
import { GateBot } from "../Bot";
import { B, type Bi } from "../model";
import type { Lang } from "../i18n";
import { I } from "../ui";
import { consentLine } from "../contract.ts";
import { PLAN_STORE_YEAR_SAVES_USD, PLAN_STORE_YEAR_USD, planChargeUsd, planTerms, SIMPLE, type PlanInterval } from "../pricing.ts";
import * as api from "./api";
import { normalize } from "./session";
import { PlanBuild } from "./PlanBuild";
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
   server without the plan whatever this screen shows; this is the way in. */

export function Verified({ lang, email, fresh, texted, onGo, onSignOut }: { lang: Lang; email: string; fresh: boolean; texted?: boolean; onGo: () => void; onSignOut: () => void }) {
  const L = (x: Bi) => x[lang];
  return (
    <div className="gate-card verified" data-verified={fresh ? "new" : "back"}>
      <div className="gate-bot"><GateBot /></div>
      <h1>{fresh ? L(B("Welcome to Placetta", "欢迎来到快哉")) : L(B("You're signed in", "您已登录"))}</h1>
      <p className="gate-sub">{fresh
        ? <>{L(B("Your email is verified: ", "邮箱已验证："))}<b className="vf-mail">{email}</b>{texted
          ? L(B(". Next, the plan Odelia texted you opens here.", "。接下来，Odelia 短信发给您的计划会在这里打开。"))
          : L(B(". Next, tell us what you're opening and where. Your plan preview is ready in minutes, and it's free.", "。接下来，告诉我们您要开什么店、开在哪里。几分钟就能拿到计划预览，而且免费。"))}</>
        : <>{L(B("Signed in as ", "当前账户："))}<b className="vf-mail">{email}</b>{L(B(". You can close the tab you asked for the link in.", "。可以关闭您申请链接的那个页面。"))}</>}</p>
      <button type="button" className="sbtn ink wide" autoFocus onClick={onGo}>{fresh ? L(B("Get started", "开始")) : L(B("Continue to Placetta", "进入快哉"))}</button>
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

export function Paywall({ lang, email, row, rows, pending, onPaid, onSwitch, onHq, onSignOut }: {
  lang: Lang; email: string; row: api.WorkspaceRow; rows: api.WorkspaceRow[];
  /** back from Stripe's checkout: the payment may still be on its way */
  pending: boolean;
  onPaid: () => void; onSwitch: (id: string) => void; onSignOut: () => void;
  /** franchisees shared their stores with this email: headquarters sees them free, as the site says, plan or not */
  onHq?: () => void;
}) {
  const L = (x: Bi) => x[lang];
  const zh = lang === "zh";
  const ws = useMemo(() => normalize(row.name, row.state), [row]);
  const place = ws.firstPlan?.where || [ws.meta?.city, ws.meta?.region].filter(Boolean).join(", ") || (ws.stores?.[0]?.address ?? "");
  const owner = row.role === "owner";
  const n = Math.max(1, (ws.stores ?? []).length);
  const [interval, setInterval_] = useState<PlanInterval>("year");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  // back from Stripe: look again every few seconds until the plan is on (the webhook can take a moment)
  const [waited, setWaited] = useState(0);
  useEffect(() => {
    if (!pending) return;
    let alive = true;
    const t = window.setInterval(() => {
      void api.paywallStatus(row.id).then(s => { if (alive && s.paid) onPaid(); });
      setWaited(w => w + 1);
    }, 3000);
    return () => { alive = false; window.clearInterval(t); };
  }, [pending, row.id, onPaid]);
  const monthly = interval === "month", charge = planChargeUsd(interval, n), chain = n >= SIMPLE.chainMinStores;
  const start = async () => {
    if (!agreed) { setErr(L(B("Check the box to agree to the renewal terms.", "请勾选同意续费条款。"))); return; }
    setBusy(true); setErr("");
    try { location.assign((await api.planCheckout(row.id, n, interval)).url); }
    catch (e) { const x = e as api.ApiError; setErr((zh && x.message_zh) || x.message); setBusy(false); }
  };
  const demo = `mailto:support@placetta.com?subject=${encodeURIComponent(zh ? "快哉演示" : "Placetta demo")}`;

  const pay = (
    <section className="pay" aria-labelledby="pay-h">
      {pending && (
        <p className="pay-wait" role="status">{waited < 20
          ? L(B("Payment received. Switching your plan on, usually within seconds…", "已收到付款，正在开通方案，通常只需几秒…"))
          : L(B("Stripe hasn't confirmed the payment yet. This page checks by itself; a bank payment can take longer.", "Stripe 尚未确认付款。本页会自动刷新；银行转账可能需要更久。"))}</p>
      )}
      <h2 id="pay-h">{L(B("Have Odelia do all of it", "让 Odelia 全部办好"))}</h2>
      <p className="pay-sub">{L(B("The plan above is free and stays yours. On the store plan, Odelia gets to work on it: she fills each application with you, files it once you approve, and keeps every renewal on time.", "上面的计划免费，并一直为您保留。开通门店方案后，Odelia 就开始办理：与您一起填写每份申请，经您批准后提交，并按时完成每一次续期。"))}</p>
      <div className="pay-plan">
        <div className="pay-top">
          <div className="seg sm" role="group" aria-label={L(B("Billing", "计费方式"))}>
            <button type="button" aria-pressed={!monthly} onClick={() => setInterval_("year")}>{L(B("Yearly", "按年"))}</button>
            <button type="button" aria-pressed={monthly} onClick={() => setInterval_("month")}>{L(B("Monthly", "按月"))}</button>
          </div>
          {!monthly && <span className="pay-save">{L(B(`Save ${money(PLAN_STORE_YEAR_SAVES_USD)} a store a year`, `每家门店每年节省 ${PLAN_STORE_YEAR_SAVES_USD} 美元`))}</span>}
        </div>
        <p className="pay-price">
          <b>{money(monthly ? SIMPLE.planStoreMonthlyUsd : SIMPLE.planStoreMonthUsd)}</b>
          <span>{monthly ? L(B(" a store a month, cancel anytime", " /店/月，可随时取消")) : L(B(` a store a month, billed yearly (${money(PLAN_STORE_YEAR_USD)})`, ` /店/月，按年计费（${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} 美元）`))}</span>
        </p>
        <ul className="pay-in">{INCLUDED.map(([en, z], i) => <li key={i}><I.check />{zh ? z : en}</li>)}</ul>
        {owner ? <>
          <p className="pay-terms">{L(planTerms(interval, n))}{chain ? L(B(" Every new license is included.", "每项新执照均包含在内。")) : ""}</p>
          <label className="terms-check pay-agree"><input type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); setErr(""); }} /><span>{L(consentLine)}</span></label>
          <button type="button" className="sbtn ink big pay-go" disabled={busy || pending} onClick={() => void start()} data-pay-start="">
            {busy ? "…" : monthly ? L(B(`Start the store plan, ${money(charge)} a month`, `开通门店方案，每月 ${charge.toLocaleString("en-US")} 美元`)) : L(B(`Start the store plan, ${money(charge)} a year`, `开通门店方案，每年 ${charge.toLocaleString("en-US")} 美元`))}
          </button>
          {err && <p className="gate-err" role="alert">{err}</p>}
        </> : (
          <p className="pay-terms" role="status">{L(B(`Only an owner of ${row.name} can start the plan. Ask them to open Placetta and start it; you're in as soon as it's on.`, `只有“${row.name}”的所有者可以开通方案。请让所有者打开快哉开通；开通后您即可进入。`))}</p>
        )}
      </div>
      <p className="pay-fine">{L(B(`On the plan, each new license is ${money(SIMPLE.licenseOnApprovalUsd)} (${money(SIMPLE.complexOnApprovalUsd)} for a liquor license, building plan review or import permit), charged only when the agency approves it. Government fees at cost. Payments by Stripe; Placetta never sees your card.`, `开通方案后，每项新执照 ${SIMPLE.licenseOnApprovalUsd} 美元（酒类执照、建筑图纸审查或进口许可为 ${SIMPLE.complexOnApprovalUsd} 美元），仅在机构批准时收费。政府规费按实际金额。付款由 Stripe 处理，快哉看不到您的卡号。`))}</p>
      <p className="pay-chain">{L(B(`${SIMPLE.chainMinStores} or more stores? Every new license is included.`, `${SIMPLE.chainMinStores} 家及以上门店？每项新执照全部包含。`))} <a href={demo}>{L(B("Book a demo", "预约演示"))}</a> <span className="pay-mail">support@placetta.com</span></p>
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
  const none = () => undefined;
  return <PlanBuild lang={lang} ws={ws} place={place} instant busy={false} err="" onBack={none} onNext={none} onSkip={none} actions={pay} />;
}
