/* The partners on the home page as markup (site/company.js moves it): nine partners, two companies Placetta is built for (site/company.js says
   why they are apart), what the first is to an opening, and the reader's own place, with what a partner earns. The commission is /partners'
   own figure, handed in by the build, never written here. */
import { readFileSync } from "node:fs";
import { cutDecl } from "./extract.mjs";
import { book } from "./government.mjs";

const JS = readFileSync("site/company.js", "utf8"), WORDS = new Function("return (" + cutDecl(JS, "WORDS").code + ")")();
// name, the announcement (none for a company that isn't a partner), its logo (docs/BRAND-LOGOS.md), and the height that gives each the same
// weight on the wall. The order of WORDS.p in site/company.js is this one's
const WHO = [["anthropic", "/news/anthropic-ipo/", `<img src="/logos/brands/anthropic-word.png" alt="" style="height:17px" loading="lazy" decoding="async">`, "Anthropic"], ["intuit", "/news/intuit/", `<img src="/logos/brands/intuit-word.svg" alt="" style="height:24px" loading="lazy" decoding="async">`, "Intuit"], ["tiktok", "/news/tiktok/", `<img src="/logos/brands/tiktok-word.svg" alt="" style="height:28px" loading="lazy" decoding="async">`, "TikTok"],
  ["nvidia", "/news/nvidia/", `<img src="/logos/brands/nvidia-word.png" alt="" style="height:30px" loading="lazy" decoding="async">`, "NVIDIA"], ["google", "/news/google/", `<img src="/logos/brands/google-word.svg" alt="" style="height:32px;margin-top:6px" loading="lazy" decoding="async">`, "Google"], ["spacexsi", "", `<img src="/logos/brands/spacexsi.svg" alt="" style="height:20px" loading="lazy" decoding="async">`, "SpaceXSI"], ["aws", "/news/aws/", `<img src="/logos/brands/aws.svg" alt="" style="height:32px;margin-top:4px" loading="lazy" decoding="async">`, "AWS"],
  ["sap", "", `<img src="/logos/brands/sap.svg" alt="" style="height:36px" loading="lazy" decoding="async">`, "SAP"], ["siemens", "/news/siemens/", `<img src="/logos/brands/siemens.png" alt="" style="height:20px" loading="lazy" decoding="async">`, "Siemens"], ["bp", "/news/bp/", `<img src="/logos/brands/bp-helios.svg" alt="" style="height:32px" loading="lazy" decoding="async"><b>bp</b>`, "bp"], ["fernando_mendoza", "/news/fernando-mendoza/", `<b class="co-pn">Fernando<br>Mendoza</b>`, "Fernando Mendoza"]];
const GO = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FORM = {
  en: { head: "Your company", dear: "Dear Placetta,", say: "We're {org}.|We bring {pick}.|Please write to {email}.", blanks: { org: ["text", "organization", "your company", "Harbor Realty"], email: ["email", "email", "your work email", "you@company.com"] }, pickCap: ["one of these", "choose one below"], trayL: "Who do you bring?",
    picks: [["refer", "store", "Tenants", "tenants"], ["sign", "invoice", "Clients", "clients who open stores"], ["cosell", "stores", "Franchisees", "franchisees"], ["build", "phone", "Software", "software for stores"]], end: { seal: "Received", who: "Placetta", fin: "Thank you.", then: "The partner team reads every application and writes to {email}.", again: "Write another" },
    consent: "By application only. We'll only use this to reply.", alt: `<a href="/partners">The whole program</a>`, submit: "Apply", msg: { sending: "Sending…", err: "That didn't go through. Please email support@placetta.com.", bad: "Fill in the red blanks, and it's ready to go." } },
  zh: { head: "贵公司", dear: "快哉团队：", say: "我们是{org}，|能带来{pick}。|请回信到{email}。", blanks: { org: ["text", "organization", "您的公司", "海港地产"], email: ["email", "email", "您的工作邮箱", "name@company.com"] }, pickCap: ["选一项", "在下面选"], trayL: "您能带来谁？",
    picks: [["refer", "store", "租户", "租户"], ["sign", "invoice", "客户", "要开店的客户"], ["cosell", "stores", "加盟商", "加盟商"], ["build", "phone", "软件用户", "使用我们软件的商家"]], end: { seal: "收讫", who: "快哉", fin: "谢谢您。", then: "合作伙伴团队会阅读每一份申请，并回信到 {email}。", again: "再写一封" },
    consent: "仅限申请加入。这些信息只用于回信。", alt: `<a href="/partners">完整计划</a>`, submit: "申请加入", msg: { sending: "正在寄出…", err: "没有寄出去，请发邮件至 support@placetta.com。", bad: "把红线上的空填好，就能寄出了。" } },
};
export const companyAttrs = (l, per) => `data-company data-l="${l === "zh" ? 1 : 0}" data-per="${per}"`;
export function companyBody(l, per) {
  const w = WORDS[l], n = Math.round(10 * per).toLocaleString("en-US"), f = FORM[l], earn = l === "zh" ? `${n} 美元` : `$${n}`;
  const calc = `<div class="co-c"><label for="coStores"><span data-w="yl">${w.yl}</span><output data-n-out for="coStores">10</output></label><input id="coStores" type="range" data-stores min="0" max="14" step="1" value="4" style="--p:28.57%" aria-valuetext="10"><p class="co-big"><b data-earn aria-live="polite">${earn}</b><span data-w="yb">${w.yb}</span></p><p class="co-n"><span data-w="yn">${w.yn}</span> <a href="/partners" data-w="ya">${w.ya}</a></p></div>`;
  return `<div class="ctr">
<div class="co-t"><h2 class="h2" id="ptH" data-w="h">${w.h}</h2><p class="co-sub" data-w="sub">${w.sub}</p></div>
<div class="co-g">
<div class="co-l"><div class="co-ls" role="tablist" aria-label="${w.list}">${WHO.map(([k, to, logo, say], i) => `<button type="button" role="tab" id="co-${k}" data-co="${k}" aria-selected="${!i}" aria-controls="co-${k}-p" aria-label="${say}"${i ? ' tabindex="-1"' : ""}>${logo}</button>`).join("")}</div><a class="co-you" href="/partners"><span data-co-you data-w="you">${w.you}</span></a></div>
<div class="co-p">${WHO.map(([k, to], i) => `<div role="tabpanel" id="co-${k}-p" aria-labelledby="co-${k}"${i ? "" : ' class="on"'}><h3 data-ph>${w.p[i][0]}</h3><p data-pp>${w.p[i][1]}</p><a href="${to || (l === "zh" ? "/zh/plan" : "/plan")}"${to ? "" : " data-co-plan"} data-track="partner_${k}"><span data-w="${to ? "news" : "own"}">${to ? w.news : w.own}</span>${GO}</a></div>`).join("")}</div>
</div>
<div class="co-y">${book({ attr: "data-co-form", id: `co-${l}`, lv: "h3", h: w.yh, w: "yh", art: calc, ...f })}</div>
</div>`;
}
