/* Which home page. The Chinese ones (/zh, and /zh-hant in Traditional characters) are written in Chinese from top to bottom; this address, opened by
   somebody whose browser reads Chinese, turned its English words into Simplified a moment after it drew, left whatever was new in English, and showed
   Hong Kong and Taiwan the wrong characters. So that reader is taken to their own page before this one is drawn (2026-12-29).
   What somebody picked by hand always wins: EN on /zh comes back here and stays, and so does any of the other languages (site/locale.js).
   Its own small file because the site runs no inline script (vercel.json, Content-Security-Policy); async, so an English reader waits for nothing. */
(function () {
  try {
    if (location.pathname !== "/") return;
    var kept = function (k) { return localStorage.getItem(k) || ""; }, q = new URLSearchParams(location.search), asked = (/^(?:en|zh)$/.exec(q.get("lang") || "") || [""])[0], picked = kept("placetta-speak"), own = String((navigator.languages && navigator.languages[0]) || navigator.language || "");
    // (placetta-lang alone is no choice when it says English: a page that is only in English writes it for its own script)
    if (!(asked ? asked === "zh" : picked ? /^zh/.test(picked) : kept("placetta-lang") === "zh" || /^zh/i.test(own))) return;
    var script = kept("placetta-zh-script") || (/hant|-(tw|hk|mo)\b/i.test(own) ? "hant" : "hans");
    if (asked) { localStorage.setItem("placetta-lang", "zh"); q.delete("lang"); }
    // who sent them is read on the next page (site/track.js): there, the page before it is this one
    if (document.referrer) sessionStorage.setItem("pl-from", document.referrer);
    location.replace((script === "hant" ? "/zh-hant" : "/zh") + (String(q) ? "?" + q : "") + location.hash);
  } catch (e) { /* storage off: the page turns Chinese by itself, as it did */ }
})();
