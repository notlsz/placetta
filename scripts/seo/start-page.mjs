/* The page that takes the store plan's payment (/start), in English and Chinese: what they're opening, what it takes, and
   one card to pay on, before there is an account (docs/PRICING.md, "Paying before an account"; supabase/functions/buy).
   Until 2026-12-24 a stranger met sixteen screens before a price could be paid, the last of them asking for a password.

   Every price, the renewal terms, the consent line and what a license costs are src/pricing.ts's and src/contract.ts's
   own words, read when the page is built (through esbuild, so any Node that builds the site can), and the build stops
   if the page would say anything the checkout doesn't. Behaviour: site/start.js. Styles: site/government.css, then
   site/start.css. The layout is the one Airbnb, Claude and Stripe close on: what you get on the left, a card on the
   right with the choice, what's due today and one button (docs/COMPARE-ALL.md). */
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const code = buildSync({ stdin: { contents: 'export * from "./src/pricing.ts"; export { consentLine } from "./src/contract.ts";', resolveDir: ROOT, loader: "ts" }, bundle: true, write: false, format: "esm", platform: "neutral", logLevel: "error" }).outputFiles[0].text;
const P = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
const { SIMPLE, NEXT_LICENSE, PLAN_STORE_YEAR_USD, PLAN_STORE_YEAR_SAVES_USD, planChargeUsd, planTerms, LICENSE_LINE, consentLine } = P;

/** The most stores one checkout takes (supabase/functions/buy/logic.ts MAX_STORES; scripts/pay-walk.mjs holds the two together). */
export const MAX = 50;
/** What a stranger starts on: by the month, so the first payment is one month's and not a year's (Dec 24). Yearly is beside
 *  it with what it saves. site/start.js reads the choice from the page, so this is the only place it's set. */
export const FIRST = "month";
const num = n => n.toLocaleString("en-US"), usd = n => "$" + num(n);

/** The renewal terms as two templates, one store and several, cut from the words the checkout keeps. Filled back in for
 *  every number of stores the page takes; one that doesn't come out word for word stops the build. */
function termsOf(interval, l) {
  const one = planTerms(interval, 1)[l].replace(num(planChargeUsd(interval, 1)), "{u}");
  const many = planTerms(interval, 7)[l].replace(num(planChargeUsd(interval, 7)), "{u}").replace("7", "{n}");
  for (let n = 1; n <= MAX; n++) {
    const said = (n === 1 ? one : many).replace("{n}", n).replace("{u}", num(planChargeUsd(interval, n)));
    if (said !== planTerms(interval, n)[l]) throw new Error(`/start would say "${said}", and the checkout keeps "${planTerms(interval, n)[l]}"`);
  }
  return [one, many];
}

const WORDS = {
  en: {
    h: "Your next store, open.", lead: "Odelia finds every license it needs, does them in order, and files only when you say yes.",
    kind: "Your business", city: "City", pickKind: "Choose a business", pickCity: "Choose a city",
    card: "Your store", plan: "Placetta store plan", pay: "Billing",
    year: "Yearly", month: "Monthly", per: "a store a month", peryr: "a store a year",
    saves: "Two months free, saves ${p}", any: "Cancel anytime",
    stores: "Stores", chain: `At ${SIMPLE.chainMinStores} or more, every new license is included`, fewer: "One store fewer", more: "One store more",
    due: "Due today", plus: `Plus each new license, from ${usd(SIMPLE.licenseOnApprovalUsd)}, charged when the agency decides.`, soon: `That goes to ${usd(NEXT_LICENSE.usd)} on ${NEXT_LICENSE.day.en}. Pay before then and yours stay ${usd(SIMPLE.licenseOnApprovalUsd)}.`, all: "Every new license is included.", btn: "Pay {p}", ask: "Tick the box to agree, and you go straight to payment.",
    how: "Apple Pay, Google Pay, Link or any card, on Stripe's secure page. No account needed first.",
    other: "Or create your account and pay inside",
    legal: `By paying you agree to the <a href="/terms" target="_blank" rel="noopener">Terms</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>.`,
    paidH: "You've already paid", paidP: "Your store plan is paid and waiting. Open your workspace to start.", paidB: "Open my workspace",
    listH: "What it takes, in order", inH: "What's in the plan", nextH: "After you pay",
    next: [["Set a password", "Your workspace opens with this plan already in it."], ["Odelia fills in each application", "She asks you only for what she can't find."], ["You say yes, she files", "Then she tracks every renewal, so nothing lapses."]],
    knowH: "Before you pay",
    know: [["What isn't in the price?", LICENSE_LINE.en],
      ["Can I stop?", "Yes, in Settings, Billing, with one click. Your plan runs to the end of the term you paid for, and that term isn't refunded."],
      ["A question first?", `Write to <a href="mailto:support@placetta.com">support@placetta.com</a>.`]],
    free: "Not ready to pay? See your plan free", barP: FIRST === "month" ? `${usd(SIMPLE.planStoreMonthlyUsd)} a store a month` : `${usd(PLAN_STORE_YEAR_USD)} a store a year`, barS: FIRST === "month" ? "Billed monthly" : "Billed yearly", nojs: `This page needs JavaScript to take a payment. Write to <a href="mailto:support@placetta.com">support@placetta.com</a> and we'll send you an invoice.`,
  },
  zh: {
    h: "让下一家店顺利开业。", lead: "Odelia 找出需要的每一项执照，按顺序办理，您点头后才提交。",
    kind: "您的业务", city: "城市", pickKind: "选择业务", pickCity: "选择城市",
    card: "您的门店", plan: "快哉门店方案", pay: "计费方式",
    year: "按年", month: "按月", per: "/店/月", peryr: "/店/年",
    saves: "免两个月，省 {p} 美元", any: "可随时取消",
    stores: "门店数量", chain: `${SIMPLE.chainMinStores} 家及以上，每项新执照均包含在内`, fewer: "减少一家", more: "增加一家",
    due: "今天应付", plus: `另加每项新执照，${SIMPLE.licenseOnApprovalUsd} 美元起，机构作出决定时才收取。`, soon: `${NEXT_LICENSE.day.zh}起涨到 ${NEXT_LICENSE.usd} 美元。在此之前付款，您的新执照一直是 ${SIMPLE.licenseOnApprovalUsd} 美元。`, all: "每项新执照均包含在内。", btn: "支付 {p}", ask: "勾选即表示同意，随后直接前往付款。",
    how: "支持 Apple Pay、Google Pay、Link 或任意银行卡，在 Stripe 的安全页面付款，无需先注册。",
    other: "或先创建账户，在里面付款",
    legal: `付款即表示您同意<a href="/terms" target="_blank" rel="noopener">服务条款</a>和<a href="/privacy" target="_blank" rel="noopener">隐私政策</a>。`,
    paidH: "您已付款", paidP: "您的门店方案已付款，正等您开启。打开工作区即可开始。", paidB: "打开我的工作区",
    listH: "开业所需，按办理顺序", inH: "方案包含", nextH: "付款之后",
    next: [["设置密码", "工作区随即打开，这份计划已经在里面。"], ["Odelia 填写每份申请", "只有她查不到的信息，才会问您。"], ["您点头，她提交", "之后由她跟踪每一次续期，不让任何一项过期。"]],
    knowH: "付款之前",
    know: [["价格不包含什么？", LICENSE_LINE.zh],
      ["可以停用吗？", "可以，在“设置 > 账单”中点一下即可。方案会用到已付款周期结束，该周期的费用不予退还。"],
      ["想先问问？", `请写信至 <a href="mailto:support@placetta.com">support@placetta.com</a>。`]],
    free: "还没准备好付款？先免费查看计划", barP: FIRST === "month" ? `每家门店每月 ${SIMPLE.planStoreMonthlyUsd} 美元` : `每家门店每年 ${PLAN_STORE_YEAR_USD.toLocaleString("en-US")} 美元`, barS: FIRST === "month" ? "按月付费" : "按年付费", nojs: `本页需要启用 JavaScript 才能付款。请写信至 <a href="mailto:support@placetta.com">support@placetta.com</a>，我们会给您发送账单。`,
  },
};

const LOCK = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.6 7h8.8c.6 0 1.1.5 1.1 1.1v4.8c0 .6-.5 1.1-1.1 1.1H3.6c-.6 0-1.1-.5-1.1-1.1V8.1C2.5 7.5 3 7 3.6 7z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const TICK = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.6l3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** T: the landing page's words in this language, whose pricing card says what the plan includes (price.i1 to price.i6). */
export function startBody(l, T) {
  const w = WORDS[l], id = k => `st-${k}-${l}`, zh = l === "zh", inside = [1, 2, 3, 4, 5, 6].map(n => T["price.i" + n]);
  if (inside.some(x => !x)) throw new Error("/start: the landing's pricing card no longer says what the plan includes (price.i1 to price.i6)");
  const cfg = { year: { month: PLAN_STORE_YEAR_USD, unit: PLAN_STORE_YEAR_USD, terms: termsOf("year", l) }, month: { month: SIMPLE.planStoreMonthlyUsd, unit: SIMPLE.planStoreMonthlyUsd, terms: termsOf("month", l) }, max: MAX, chain: SIMPLE.chainMinStores, saves: PLAN_STORE_YEAR_SAVES_USD };
  const opt = (v, name, why, per) => `<label class="st-opt"><input type="radio" name="interval" value="${v}"${v === FIRST ? " checked" : ""}><span class="st-opt-n">${name}</span><b class="st-opt-p">${usd(per)}</b><span class="st-opt-w"${v === "year" ? ` data-saves="${why}"` : ""}>${why.replace("{p}", num(PLAN_STORE_YEAR_SAVES_USD))}</span><span class="st-opt-u">${v === "year" ? w.peryr : w.per}</span></label>`;
  return `<div class="gv-w st" data-start data-l="${zh ? 1 : 0}" data-cfg='${JSON.stringify(cfg).replace(/'/g, "&#39;")}'>
<header class="st-head">
<h1 data-h>${w.h}</h1>
<p class="st-lead" data-lead>${w.lead}</p>
<div class="st-pick">
<label class="st-sel" for="${id("kind")}"><span>${w.kind}</span><select id="${id("kind")}" data-kind disabled><option value="">${w.pickKind}</option></select></label>
<label class="st-sel" for="${id("city")}"><span>${w.city}</span><select id="${id("city")}" data-city disabled><option value="">${w.pickCity}</option></select></label>
</div>
</header>
<section class="st-card st-paid" data-paid hidden aria-labelledby="${id("paid")}">
<img src="/img/services/open.webp" alt="" width="88" height="88" decoding="async">
<h2 id="${id("paid")}">${w.paidH}</h2><p>${w.paidP}</p>
<a class="gv-btn st-pay" data-open href="/app/">${w.paidB}</a>
</section>
<form class="st-card" data-pay novalidate aria-labelledby="${id("card")}">
<div class="st-what"><img src="/img/services/open.webp" alt="" width="76" height="76" fetchpriority="high"><p><b id="${id("card")}" data-title>${w.card}</b><span>${w.plan}</span></p></div>
<p class="st-back" data-back role="status" hidden></p>
<div class="st-opts" role="radiogroup" aria-label="${w.pay}">${opt("month", w.month, w.any, SIMPLE.planStoreMonthlyUsd)}${opt("year", w.year, w.saves, PLAN_STORE_YEAR_USD)}</div>
<div class="st-n"><p><b id="${id("n")}">${w.stores}</b><span>${w.chain}</span></p><div class="st-step" role="group" aria-labelledby="${id("n")}"><button type="button" data-step="-1" aria-label="${w.fewer}" disabled><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8h9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button><output data-stores aria-live="polite">1</output><button type="button" data-step="1" aria-label="${w.more}"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></div></div>
<p class="st-due"><span>${w.due}</span><b data-due>${usd(cfg[FIRST].unit)}</b></p>
<p class="st-plus" data-plus data-some="${w.plus}" data-every="${w.all}">${w.plus}</p>
<p class="st-plus st-soon" data-until="${NEXT_LICENSE.from}">${w.soon}</p>
<label class="st-agree" data-agree><input type="checkbox" data-tick aria-describedby="${id("ask")}"><span><span data-terms>${planTerms(FIRST, 1)[l]}</span> <b>${consentLine[l]}</b></span></label>
<p class="st-ask" id="${id("ask")}" data-ask role="alert" hidden>${w.ask}</p>
<button class="gv-btn st-pay" type="submit" data-go data-t="${w.btn}">${w.btn.replace("{p}", usd(cfg[FIRST].unit))}</button>
<div class="st-xp" data-wallets hidden></div>
<p class="gv-status st-status" data-status role="status" aria-live="polite"></p>
<p class="st-other" data-other hidden><a class="st-free" data-acct href="/app/?account=1">${w.other}</a></p>
<p class="st-how">${LOCK}<span>${w.how}</span></p>
<p class="st-legal">${w.legal}</p>
<noscript><p class="st-legal">${w.nojs}</p></noscript>
</form>
<section class="st-list" data-list hidden aria-labelledby="${id("list")}"><h2 id="${id("list")}">${w.listH}</h2><div data-rows></div></section>
<section class="st-in" aria-labelledby="${id("in")}"><h2 id="${id("in")}">${w.inH}</h2><ul>${inside.map(x => `<li>${TICK}<span>${x}</span></li>`).join("")}</ul></section>
<section class="st-next" aria-labelledby="${id("next")}"><h2 id="${id("next")}">${w.nextH}</h2><ol>${w.next.map(([a, b], i) => `<li><span class="st-i" aria-hidden="true">${i + 1}</span><p><b>${a}</b><span>${b}</span></p></li>`).join("")}</ol></section>
<section class="st-know" aria-labelledby="${id("know")}"><h2 id="${id("know")}">${w.knowH}</h2><dl>${w.know.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join("")}</dl><p><a class="st-free" data-free href="${zh ? "/zh" : ""}/plan">${w.free}</a></p></section>
</div>
<div class="st-bar" data-bar aria-hidden="true"><p><b data-bar-p>${w.barP}</b><span data-bar-s>${w.barS}</span></p><button type="button" class="gv-btn" data-bar-go tabindex="-1">${w.btn.replace("{p}", usd(cfg[FIRST].unit))}</button></div>`;
}
