/* The home page's third and fourth product pictures as markup (site/does.js moves them): the list of licenses on the first day of the year it shows,
   and the first page of the report. The words are site/does.js's own, so the two never drift. */
import { readFileSync } from "node:fs";
import { cutDecl } from "./extract.mjs";

const WORDS = new Function("return (" + cutDecl(readFileSync("site/does.js", "utf8"), "WORDS").code + ")")();
// each license of the sample shop: which store, the day of 2027 it runs out (0 is January 1), its small picture and the color of its heading
const LIC = [[0, 36, "store", "#E3A22A"], [1, 103, "kitchen", "#3F9A5C"], [0, 207, "noodles", "#D6402B"], [1, 250, "truck", "#C2573B"], [1, 350, "invoice", "#2E6FC4"]];
const WHO = ["/img/tea/odelia.webp", "/img/3d/pen.webp", "/img/3d/hall.webp", "/img/3d/frame.webp"], TO = [["store", "keys"], ["all", "safe"], ["hq", "tower"]];
const YEAR = 2027, day = (l, n, y = true) => new Date(Date.UTC(YEAR, 0, 1 + n)).toLocaleDateString(l === "zh" ? "zh-CN" : "en-US", { month: "short", day: "numeric", ...(y ? { year: "numeric" } : {}), timeZone: "UTC" });
/** The paper that travels: its heading, the lines Odelia fills, the place for your signature and the agency's seal. */
const paper = c => `<svg viewBox="0 0 36 46" aria-hidden="true"><path d="M3 .5h24.5l8 8V43a2.5 2.5 0 0 1-2.5 2.5H3A2.5 2.5 0 0 1 .5 43V3A2.5 2.5 0 0 1 3 .5z" fill="#fff" stroke="#00000024"/><path d="M27.5 .5v6a2 2 0 0 0 2 2h6z" fill="#E9E5DA"/><rect x="5.5" y="6.5" width="14" height="4" rx="1" fill="${c}"/><g fill="#ECE8DD"><rect x="5.5" y="15" width="25" height="2.6" rx="1.3"/><rect x="5.5" y="20.5" width="25" height="2.6" rx="1.3"/><rect x="5.5" y="26" width="17" height="2.6" rx="1.3"/></g><g class="ldg-f" fill="#8E8A80"><rect x="5.5" y="15" width="25" height="2.6" rx="1.3"/><rect x="5.5" y="20.5" width="25" height="2.6" rx="1.3"/><rect x="5.5" y="26" width="17" height="2.6" rx="1.3"/></g><path class="ldg-g" pathLength="1" d="M5.5 38.5c2.4-5.4 5.2-6.2 4.6-2.6-.4 2.5-1.5 3.6-.6 3.6 1.3 0 2.4-4.3 3.7-4.3 1.1 0 .1 3.3 1.3 3.3 1 0 1.7-2 3.2-2.1" fill="none" stroke="#1F3C72" stroke-width="1.7" stroke-linecap="round"/><g class="ldg-k"><circle cx="26.5" cy="36.5" r="5.6" fill="#2F8A4C"/><path d="M23.9 36.7l1.9 1.9 3.5-3.9" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
/** The license in force, framed. */
const framed = c => `<svg viewBox="0 0 44 54" aria-hidden="true"><rect x="1" y="1" width="42" height="52" rx="3" fill="#8A5A33"/><rect x="2.5" y="2.5" width="39" height="49" rx="2" fill="#A06C40"/><rect x="5" y="5" width="34" height="44" rx="1" fill="#FFFDF8"/><rect x="9.5" y="10" width="13" height="3.6" rx="1" fill="${c}"/><g fill="#CFCABD"><rect x="9.5" y="18" width="25" height="2.3" rx="1.15"/><rect x="9.5" y="23" width="25" height="2.3" rx="1.15"/><rect x="9.5" y="28" width="16" height="2.3" rx="1.15"/></g><circle cx="29.5" cy="39" r="4.6" fill="#2F8A4C"/><path d="M27.3 39.2l1.6 1.6 2.9-3.2" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const PLAY = `<svg class="ldg-play" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.22.68l11-6.8a.8.8 0 0 0 0-1.360l-11-6.8A.8.8 0 0 0 8 5.2z" fill="currentColor"/></svg><svg class="ldg-stop" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 5h3.2v14H7zM13.8 5H17v14h-3.2z" fill="currentColor"/></svg>`;

export function ledgerBody(l) {
  const w = WORDS[l], T0 = 0;
  return `<div class="ldg run" data-ledger data-l="${l === "zh" ? 1 : 0}">
<div class="ldg-tabs" role="group" aria-label="${w.stores}"><button type="button" data-st="" aria-pressed="true">${w.all}</button>${w.s.map((s, i) => `<button type="button" data-st="${i}" aria-pressed="false">${s}</button>`).join("")}</div>
<div class="ldg-who" aria-hidden="true">${WHO.map((p, i) => `<span><img src="${p}" alt="" width="${i ? 320 : 216}" height="${i ? 320 : 216}" loading="lazy" decoding="async" draggable="false"><b data-dw="who.${i}">${w.who[i]}</b></span>`).join("")}</div>
<ol class="ldg-list">${LIC.map(([s, due, pic, c], i) => { const mine = due + -36 === T0, who = mine ? 1 : 3; return `<li data-due="${due}" data-of="${s}" data-who="${who}"${mine ? ' class="mine"' : ""}><img class="ldg-i" src="/img/3d/${pic}.webp" alt="" width="320" height="320" loading="lazy" decoding="async" draggable="false"><div class="ldg-n"><b data-dw="lic.${i}">${w.lic[i]}</b><span data-dw="s.${s}">${w.s[s]}</span><div class="ldg-nx"><span data-nx>${w.next[who]}</span> <time data-on translate="no">${mine ? "" : day(l, due, false)}</time></div></div><div class="ldg-lane"><i class="ldg-w">${framed(c)}</i><i class="ldg-p" style="${mine ? "--x:1;--o:1;--f:1" : "--x:0;--o:0;--f:0"};--g:0;--k:0;--l:0">${paper(c)}</i><button type="button" class="ldg-yes" data-yes${mine ? "" : ' tabindex="-1"'}><span data-dw="yes">${w.yes}</span></button></div></li>`; }).join("")}</ol>
<div class="ldg-foot"><button type="button" class="ldg-run" data-run aria-label="${w.pause}">${PLAY}</button><b class="ldg-day" data-day translate="no">${day(l, T0)}</b><span class="ldg-say" data-say>${w.say[0]}</span><button type="button" class="ldg-ok" data-ok data-dw="yes">${w.yes}</button></div>
<div class="ldg-year"><div class="ldg-segs" aria-hidden="true">${LIC.map(([, due]) => `<i style="left:${(Math.max(0, due - 62) / 364 * 100).toFixed(2)}%;width:${((due - Math.max(0, due - 62)) / 364 * 100).toFixed(2)}%"></i>`).join("")}</div><input type="range" data-year min="0" max="364" step="1" value="${T0}" style="--p:0%" aria-label="${w.year}" aria-valuetext="${day(l, T0)}"><div class="ldg-mo" aria-hidden="true" translate="no">${Array.from({ length: 12 }, (_, m) => `<span data-m="${m}">${new Date(Date.UTC(YEAR, m, 1)).toLocaleDateString(l === "zh" ? "zh-CN" : "en-US", { month: "short", timeZone: "UTC" })}</span>`).join("")}</div></div>
</div>`;
}

export function reportBody(l) {
  const w = WORDS[l];
  return `<div class="rp" data-report>
<div class="rp-desk" data-desk><div class="rp-still" data-still><img src="/img/report/store-1.webp" alt="${w.alt}" width="1122" height="1452" loading="lazy" decoding="async" draggable="false"></div><canvas aria-hidden="true"></canvas><button type="button" class="rp-turn" data-turn aria-label="${w.turn}"></button></div>
<div class="rp-to" role="radiogroup" aria-label="${w.for}">${TO.map(([k, pic], i) => `<button type="button" role="radio" data-to="${k}" aria-checked="${!i}"${i ? ' tabindex="-1"' : ""}><img src="/img/3d/${pic}.webp" alt="" width="320" height="320" loading="lazy" decoding="async" draggable="false"><b>${w.to[i][0]}</b><span>${w.to[i][1]}</span></button>`).join("")}</div>
<div class="rp-file"><span data-page>${w.page.replace("{n}", 1).replace("{m}", 2)}</span><a href="/samples/moonleaf-tea-flushing-licenses.pdf" target="_blank" rel="noopener nofollow" data-file>${w.open[0]}</a></div>
</div>`;
}
