/* What the app's page does when the app's own script doesn't come (docs/LESSONS.md, 2026-12-24, "the page outlived its files").

   index.html shows Placetta's mark until the app draws. When its script can't be fetched (a connection that drops, a
   version still on its way out) none of the app runs, so nothing in it could try again or say a word: the mark pulsed for
   as long as anyone watched. This file's name never changes, so every version has it. It opens the page again, soon at
   first and then at longer waits, for about two minutes; from the second try on it says so under the mark, with a button.
   It stands before the app's script in the page: scripts run in the page's order, so it is listening by the time that one
   can fail (npm run test:host holds the order, npm run test:buy walks it).

   Only our own script failing means the app didn't come. For two days any script failing did (docs/LESSONS.md, 2026-12-26,
   "the app opened itself again, up to eight times"): the host adds a counter of its own to the page, the page's security
   policy refuses it, and a working app was opened again after 1, 2, 4, 8, 15, 30, 30 and 30 seconds. */
(function () {
  "use strict";
  var KEY = "placetta-boot", WAITS = [1, 2, 4, 8, 15, 30, 30, 30], root = document.getElementById("root"), boot = document.getElementById("boot");
  if (!root || !boot) return;
  var SAY = {
    en: "This is taking longer than usual.|Try again", zh: "比平时要久一些。|重试", "zh-TW": "比平常要久一些。|重試",
    es: "Está tardando más de lo normal.|Reintentar", pt: "Está demorando mais que o normal.|Tentar de novo",
    fr: "C’est plus long que d’habitude.|Réessayer", de: "Das dauert länger als sonst.|Erneut versuchen",
    it: "Ci vuole più del solito.|Riprova", nl: "Dit duurt langer dan normaal.|Opnieuw proberen",
    ja: "いつもより時間がかかっています。|再読み込み", ko: "평소보다 오래 걸리고 있어요.|다시 시도",
    vi: "Lâu hơn bình thường.|Thử lại", th: "ใช้เวลานานกว่าปกติ|ลองอีกครั้ง", id: "Ini lebih lama dari biasanya.|Coba lagi",
    hi: "सामान्य से ज़्यादा समय लग रहा है।|फिर से कोशिश करें", ar: "يستغرق هذا وقتًا أطول من المعتاد.|أعد المحاولة",
    ru: "Это дольше, чем обычно.|Повторить", tr: "Bu normalden uzun sürüyor.|Tekrar dene"
  };
  var me = document.currentScript, get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  // signed in on this device: the frame of their workspace stands here at once, in the light they work in (index.html, #boot.in)
  var signed = false;
  try { for (var i = 0; i < localStorage.length; i++) if (/^sb-.+-auth-token$/.test(localStorage.key(i))) signed = true; } catch (e) { /* storage off */ }
  if (signed && !/\/app\/(trust|proof|partner)\b/.test(location.pathname)) {
    var dark = get("placetta-theme"); try { if (dark === "system") dark = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch (e) { /* as light */ }
    boot.className = "in" + (dark === "dark" ? " night" : "") + (get("placetta-side-slim") === "1" ? " slim" : "");
    boot.insertAdjacentHTML("beforeend", '<span class="bs"><u></u><u></u><u></u><u></u><u></u><u></u></span><span class="bm"><u></u><u></u><u></u><u></u></span>');
    // and what a workspace opens with is asked for now, behind our first file: until 2026-12-27 it waited for that file to come
    // and run, with the line to a phone standing idle meanwhile (scripts/fast-site.mjs partsOf writes the list)
    var ask = function (rel, href, as) { var l = document.createElement("link"); l.rel = rel; if (as) { l.as = as; l.crossOrigin = "anonymous"; } l.href = href; l.fetchPriority = "low"; document.head.appendChild(l); };
    var parts = ((me && me.getAttribute("data-parts")) || "").split(" "), sheet = document.querySelector("link[data-app-css]");
    if (sheet) ask("preload", sheet.getAttribute("href"), "style");
    for (var n = 0; n < parts.length; n++) if (parts[n]) ask("modulepreload", "/app/assets/" + parts[n]);
  }
  var again = function () { location.reload(); };
  var once = function () { if (!root.firstChild) again(); };   // never a screen somebody can see
  var tries = 0, said = false;
  try { var was = (sessionStorage.getItem(KEY) || "").split(","); if (Date.now() - was[1] < 90000) tries = +was[0] || 0; } catch (e) { tries = 3; /* nothing to count with: every wait is a long one */ }

  function say() {
    if (said || root.firstChild) return; said = true;
    // the language picked on the site or in the app, else the browser's
    var code = get("placetta-speak") || get("placetta-lang") || navigator.language || "en", base = code.slice(0, code.search(/[-_]|$/)).toLowerCase();
    if (base === "zh" && (/tw|hk|mo|hant/i.test(code) || get("placetta-zh-script") === "hant")) base = "zh-TW";
    if (!SAY[base]) base = "en";
    var words = SAY[base].split("|"), d = document.createElement("div"), p = document.createElement("p"), b = document.createElement("button");
    d.lang = base; if (base === "ar") d.dir = "rtl"; d.setAttribute("role", "status");
    // under the mark, which stays where it was
    d.style.cssText = "position:absolute;left:24px;right:24px;top:calc(50% + 40px);text-align:center;font:400 15px/1.5 Inter,system-ui,sans-serif;color:#0F1B33";
    p.style.cssText = "margin:0"; p.textContent = words[0];
    if (signed) { var m = boot.querySelector(".bm"); if (m) m.style.visibility = "hidden"; if (/night/.test(boot.className)) d.style.color = "#fff"; }
    b.type = "button"; b.style.cssText = "margin:4px 0 0;min-height:44px;padding:0 16px;border:0;background:none;color:inherit;font:inherit;font-weight:500;text-decoration:underline;text-underline-offset:4px;cursor:pointer";
    b.textContent = words[1]; b.onclick = function () { try { sessionStorage.removeItem(KEY); } catch (e) { /* storage off */ } again(); };
    d.append(p, b); boot.removeAttribute("aria-hidden"); boot.append(d);
  }
  addEventListener("error", function (e) {
    var s = e.target; if (!s || s.tagName !== "SCRIPT" || s.type !== "module" || root.firstChild || String(s.src).indexOf(location.origin + "/app/assets/")) return;
    if (navigator.onLine === false) { say(); addEventListener("online", once); return; }
    if (tries) say();
    if (tries >= WAITS.length) return;   // said, with its button; the page isn't opened again by itself for ever
    setTimeout(function () { if (root.firstChild) return; try { sessionStorage.setItem(KEY, (tries + 1) + "," + Date.now()); } catch (x) { /* storage off */ } again(); }, WAITS[tries] * 1000);
  }, true);
  setTimeout(say, 15000);   // and when it neither comes nor fails
})();
