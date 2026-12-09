import { useEffect, useMemo, useState } from "react";
import { DoneBot } from "../Bot";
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
   server without the plan whatever this screen shows; this is the way in.

   Second pass, Dec 4 (the founder: "Make it look 9.5 exceptional like anthropic and openai ours look shit now"), side
   by side with Claude's pricing page: the plan as one white card named in the serif, "Everything in your free plan,
   plus:", the checkbox unboxed, the price on the button, ten or more stores as their own row (docs/COMPARE-ALL.md). */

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
      <h2 id="pay-h">{L(B("Have Odelia do all of it", "让 Odelia 全部办好"))}</h2>
      <p className="pay-sub">{L(B("Your plan stays free. On the store plan, Odelia fills each application with you, files it once you approve, and keeps every renewal on time.", "上面的计划免费，并一直为您保留。开通门店方案后，Odelia 与您一起填写每份申请，经您批准后提交，并按时完成每一次续期。"))}</p>
      <div className="pay-card">
        <div className="pay-top">
          <span className="pay-name">{L(B("Store plan", "门店方案"))}</span>
          <div className="seg sm" role="group" aria-label={L(B("Billing", "计费方式"))}>
            <button type="button" aria-pressed={!monthly} onClick={() => setInterval_("year")}>{L(B("Yearly", "按年"))}</button>
            <button type="button" aria-pressed={monthly} onClick={() => setInterval_("month")}>{L(B("Monthly", "按月"))}</button>
          </div>
        </div>
        <p className="pay-price"><b>{money(monthly ? SIMPLE.planStoreMonthlyUsd : SIMPLE.planStoreMonthUsd)}</b><span>{L(B("a store a month", "/店/月"))}</span></p>
        <p className="pay-bill">{monthly
          ? L(B("Billed monthly. Cancel anytime.", "按月计费，可随时取消。"))
          : <>{L(B(`Billed yearly, ${money(PLAN_STORE_YEAR_USD)} a store. `, `按年计费，每家门店 ${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} 美元。`))}<span className="pay-save">{L(B(`Save ${money(PLAN_STORE_YEAR_SAVES_USD)} a store a year`, `每家门店每年节省 ${PLAN_STORE_YEAR_SAVES_USD} 美元`))}</span></>}</p>
        {/* Anthropic's "Everything in Free, plus:": what the plan adds to the free plan above it */}
        <p className="pay-plus">{L(B("Everything in your free plan, plus:", "免费计划的全部内容，另加："))}</p>
        <ul className="pay-in">{INCLUDED.map(([en, z], i) => <li key={i}><I.check />{zh ? z : en}</li>)}</ul>
        {owner ? <div className="pay-buy">
          <p className="pay-terms">{L(planTerms(interval, n))}{chain ? L(B(` Every $${SIMPLE.licenseOnApprovalUsd} and $${SIMPLE.complexOnApprovalUsd} license is included.`, `每项 ${SIMPLE.licenseOnApprovalUsd} 美元和 ${SIMPLE.complexOnApprovalUsd} 美元的执照均包含在内。`)) : ""}</p>
          <label className="pay-agree"><input type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); setErr(""); }} /><span>{L(consentLine)}</span></label>
          <button type="button" className="sbtn ink big pay-go" disabled={busy || pending} onClick={() => void start()} data-pay-start="">
            {busy ? "…" : monthly ? L(B(`Start for ${money(charge)} a month`, `开通，每月 ${charge.toLocaleString("en-US")} 美元`)) : L(B(`Start for ${money(charge)} a year`, `开通，每年 ${charge.toLocaleString("en-US")} 美元`))}
          </button>
          {err && <p className="gate-err" role="alert">{err}</p>}
          <p className="pay-safe"><I.lock />{L(B("Payments by Stripe. Placetta never sees your card.", "付款由 Stripe 处理，快哉看不到您的卡号。"))}</p>
        </div> : (
          <p className="pay-terms pay-owner" role="status">{L(B(`Only an owner of ${row.name} can start the plan. Ask them to open Placetta and start it; you're in as soon as it's on.`, `只有“${row.name}”的所有者可以开通方案。请让所有者打开快哉开通；开通后您即可进入。`))}</p>
        )}
      </div>
      {/* ten or more stores, as Claude's and ChatGPT's team plans sit beside the personal one: a quiet row, its own button */}
      <div className="pay-team">
        <p className="pay-team-tx"><b>{L(B(`${SIMPLE.chainMinStores} or more stores`, `${SIMPLE.chainMinStores} 家及以上门店`))}</b>
          <span>{L(B(`Every $${SIMPLE.licenseOnApprovalUsd} and $${SIMPLE.complexOnApprovalUsd} license is included, and brands can have one yearly agreement from $${SIMPLE.brandFromYearUsd.toLocaleString("en-US")}. Write to `, `每项 ${SIMPLE.licenseOnApprovalUsd} 美元和 ${SIMPLE.complexOnApprovalUsd} 美元的执照全部包含，品牌可签一份年度协议，${SIMPLE.brandFromYearUsd.toLocaleString("en-US")} 美元起。请写信至 `))}<span className="pay-mail">support@placetta.com</span></span></p>
        <a className="sbtn line pay-demo" href={demo}>{L(B("Book a demo", "预约演示"))}</a>
      </div>
      <p className="pay-fine">{L(B(`On the plan, most licenses are ${money(SIMPLE.licenseOnApprovalUsd)} and a complex one ${money(SIMPLE.complexOnApprovalUsd)}, each charged only when the agency approves it. A major license (alcohol, a building permit, a licensed trade) is ${money(SIMPLE.majorUsd)} and a health or care license ${money(SIMPLE.careUsd)}, paid when you approve the filing and refunded in full if it's turned down because of a mistake on our side. Regulated licenses are quoted. Government fees at cost.`, `开通方案后，大多数执照 ${SIMPLE.licenseOnApprovalUsd} 美元，复杂执照 ${SIMPLE.complexOnApprovalUsd} 美元，均仅在机构批准时收费。重大执照（酒类、建筑许可、持牌行业）${SIMPLE.majorUsd.toLocaleString("en-US")} 美元，医疗与护理执照 ${SIMPLE.careUsd.toLocaleString("en-US")} 美元，在您批准申报时收取，如因我们的失误被退回则全额退款。受监管执照另行报价。政府规费按实际金额。`))}</p>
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
