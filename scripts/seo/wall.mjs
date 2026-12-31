/* The wall of forms as markup (site/wall.js draws and moves it): on the landing page and on /why. Every number is the
   library's, counted when the guides are built (site/guides/plan/wall.json), and the first sheet is a real row, so the
   section says all it says to a reader, a crawler or an agent that runs no script. */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { cutDecl } from "./extract.mjs";

const JS = readFileSync("site/wall.js", "utf8"), WORDS = new Function("return (" + cutDecl(JS, "WORDS").code + ")")(), FIRST = new Function("return (" + cutDecl(JS, "FIRST").code + ")")();
/** The counts come from the built guides, which are never in the repo: a checkout that hasn't built them, or built them
 *  before the wall was in them or before the last reading, builds them here once instead of stopping on a missing file. */
const PLAN = "site/guides/plan/wall.json";
/** What the guides were built from: every day an agency's page was read (src/forms/proofChecks.json, written every night and committed on
 *  main). On 2026-12-26 a push rebased onto a new night's reading, built these pages from the guides of the day before, and put the day
 *  before's date back on six of them. */
export const checksRead = () => createHash("sha1").update(readFileSync("src/forms/proofChecks.json")).digest("hex").slice(0, 12);
const upToDate = () => existsSync(PLAN) && JSON.parse(readFileSync(PLAN, "utf8")).checks === checksRead();
export const wallCount = () => {
  if (!upToDate()) {
    console.log("seo: the guides aren't built here yet, or were built before the forms were last read, so they are built first (npm run guides:build)");
    const r = spawnSync("npm", ["run", "-s", "guides:build"], { stdio: "inherit" });
    if (r.status || !existsSync(PLAN)) throw new Error(`npm run guides:build didn't write ${PLAN}, and npm run seo counts the forms from it`);
  }
  return JSON.parse(readFileSync(PLAN, "utf8"));
};
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const put = (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s), num = n => n.toLocaleString("en-US");
const day = (d, l) => { const x = new Date(d + "T12:00:00Z"); return l === "zh" ? `${x.getUTCMonth() + 1} 月 ${x.getUTCDate()} 日` : x.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" }); };
const TINT = ["#F6E09A", "#BFDDF0", "#C4DCD0", "#F6CDB8", "#D6CEEE"];

/** The section's inside, in one language. `top`: another heading in place of the wall's own (/why says its thesis there,
 *  as the page's h1, so the sheet's title is its first h2: `h`). */
export function wallBody(l, { top = "", h = "h3" } = {}) {
  const c = wallCount(), w = WORDS[l], data = JSON.parse(readFileSync(`site/guides/plan/wall-${l}.json`, "utf8")), r = data.rows.find(x => x[0] === FIRST.find(id => data.rows.some(y => y[0] === id))) ?? data.rows[0];
  const o = { n: num(c.n), d: day(c.read, l), a: num(c.agencies), s: num(c.sites) }, host = new URL(r[7]).host.replace(/^www\./, "");
  return `${top || `<div class="wl-top"><h2 class="h2" id="wallH" data-w="h">${put(w.h, o)}</h2><p class="wl-sub"><span data-w="sub">${esc(put(w.sub, o))}</span> <span data-w="src">${esc(put(w.src, o))}</span> <a class="wl-on" data-w="onto" href="${l === "zh" ? "/zh" : ""}/permission-ontology">${w.onto}</a></p></div>`}
<div class="wl-g">
<div class="wl-box" data-wall-box><canvas role="img" aria-label="${esc(put(w.aria, o))}"></canvas><span class="wl-od" data-wall-od aria-hidden="true"><svg viewBox="0 0 100 100"><use href="#od-av"/></svg></span></div>
<article class="wl-s" data-sheet data-id="${esc(r[0])}" data-band="${r[4]}">
<p class="wl-pl" data-f="place">${esc(r[3])}</p>
<${h} data-f="title">${esc(r[1])}</${h}>
<p class="wl-ag" data-f="agency">${esc(r[2])}</p>
<blockquote data-f="quote">${l === "zh" ? "「" : "“"}${esc(r[6].replace(/^["“”「」]+|["“”「」]+$/g, ""))}${l === "zh" ? "」" : "”"}</blockquote>
<p class="wl-src"><a data-f="read" href="${esc(r[7])}" target="_blank" rel="noopener">${esc(put(w.read, { h: host }))}</a><span data-f="day">${esc(put(w.seen, { d: day(r[8], l) }))}</span></p>
<div class="wl-ft"><p><small data-w="fee">${w.fee}</small><b data-f="fee">${esc(r[5])}</b></p><a class="wl-how" data-f="how" href="/guides/${l === "zh" ? "zh/" : ""}forms/${esc(r[0])}.html">${w.how}</a><button type="button" class="wl-nx" data-next><span data-w="next">${w.next}</span></button></div>
</article>
</div>
<div class="wl-b"><form class="wl-f" role="search"><input type="search" data-find placeholder="${esc(w.find)}" aria-label="${esc(w.findl)}" autocomplete="off" spellcheck="false" maxlength="60" enterkeyhint="search"><output data-found aria-live="polite"></output></form>
<div class="wl-st" data-store hidden aria-live="polite"><p></p><a class="wl-go" href="/start">${w.go}</a></div>
<div class="wl-l" data-legend>${w.bands.map((b, i) => `<button type="button" data-band-b="${i}" aria-pressed="false"><i style="background:${TINT[i]}" aria-hidden="true"></i><span>${esc(b)}</span><b>${num(c.bands[i])}</b></button>`).join("")}</div></div>`;
}
/** The attributes the script reads, on the element that holds the section. */
export const wallAttrs = l => { const c = wallCount(); return `data-wall data-l="${l === "zh" ? 1 : 0}" data-n="${c.n}" data-bands="${c.bands.join(",")}" data-read="${c.read}" data-agencies="${c.agencies}" data-sites="${c.sites}"`; };
