/* The home page's demonstration as markup (site/fill.js draws it): eight official forms filled in for a tea shop in Los Angeles. The
   counts and the seconds are the product's own (site/img/fill/forms.json, `npm run seo:papers` and `-- --time`), so the section
   says all it says to a reader, a crawler or an agent that runs no script. */
import { readFileSync } from "node:fs";
import { cutDecl } from "./extract.mjs";

const JS = readFileSync("site/fill.js", "utf8"), WORDS = new Function("return (" + cutDecl(JS, "WORDS").code + ")")(), D = JSON.parse(readFileSync("site/img/fill/forms.json", "utf8"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), put = (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s);
/** The seconds on the page: what it took, to a tenth, as the clock beside the forms ends on. */
export const fillSeconds = () => (D.ms.reduce((a, b) => a + b, 0) / 1000).toFixed(1);
export const fillAttrs = l => `data-fill data-l="${l === "zh" ? 1 : 0}" data-s="${fillSeconds()}"`;
export function fillBody(l) {
  const w = WORDS[l], i = l === "zh" ? 1 : 0, s = fillSeconds(), n = D.forms.reduce((a, f) => a + f.n, 0), list = D.forms.map(f => `${f.t[i]}${i ? "，" : ", "}${f.a[i]}`);
  return `<div class="ctr f8-g">
<div class="f8-t"><h2 class="h2" id="fillH" data-w="h">${put(w.h, { s }).replace("<br>", l === "zh" ? "<br>" : " <br>")}</h2><p class="f8-sub" data-w="sub">${w.sub}</p></div>
<div class="f8-c"><canvas role="img" aria-label="${esc(put(w.aria, { l: list.join(i ? "；" : "; ") }))}"></canvas></div>
<dl class="f8-n"><div><dd data-forms>${D.forms.length}</dd><dt data-w="forms">${w.forms}</dt></div><div><dd data-boxes>${n}</dd><dt data-w="boxes">${w.boxes}</dt></div><div><dd data-clock>${s}</dd><dt data-w="clock">${w.clock}</dt></div></dl>
<div class="f8-v" role="group"><button type="button" data-real aria-pressed="false"><span data-w="real">${w.real}</span></button><button type="button" data-slow aria-pressed="false"><span data-w="slow">${w.slow}</span></button><button type="button" data-back hidden><span data-w="back">${w.back}</span></button></div>
<form class="f8-f" action="/plan"><label for="flName" data-w="name">${w.name}</label><input id="flName" data-name maxlength="40" autocomplete="organization" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="${esc(w.ph)}"><a class="f8-go" data-go href="/plan?kind=milk-tea-shop&amp;city=los-angeles"><span data-w="go">${w.go}</span></a></form>
<p class="f8-note" data-w="note">${w.note}</p>
</div>`;
}
