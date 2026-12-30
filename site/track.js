/* Where visitors engage and where they leave (the founder, 2026-12-21: "track and know exactly where users are clicking
   off, engaging with, drop off"). First-party: every page sends its own events to Placetta's database
   (supabase/functions/events, table site_events), so the funnel can be read without any outside analytics account.

   What is sent, in batches, never more than every few seconds: the page view (path, referrer's host, utm tags, language,
   screen width), each click on a link or button (its data-track name, else its link path or its first words), how far
   the page was read (25, 50, 75 and 100 percent), the page's own events (everything the page puts on window.dataLayer,
   the visa picks, the plan form's steps and abandons, the price clicks), and on leaving: the time on the page, the
   deepest scroll and the last thing done. No cookie, no IP address, no form contents: a random id kept for the tab's
   session, and an anonymous id for this browser so a return visit and a payment are tied to the first visit's source
   (localStorage, never a cookie). Also: errors on the page, Core Web Vitals and rage clicks. Nothing at all is sent for a visitor with Global Privacy Control or Do Not Track on.
   A part of a page marked data-private (the free plan's forms, src/site/desk.ts; the sign's maker and its phone) says nothing typed there leaves the
   device, and what a button there says can be somebody's answer: a press inside it is counted by the button's own tracking name, or as "private", never by its
   words or its link. And a plan's title, which can hold the store's name, isn't sent. */
(function start() {
  // a page the browser built ahead of a click (the speculation rules, scripts/fast-site.mjs) is a visit only once it's opened
  if (document.prerendering) { document.addEventListener("prerenderingchange", start, { once: true }); return; }
  try { if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1") return; } catch (e) { return; }
  // only the live site counts: a local copy, a preview or a test run is never sent
  if (!/(^|\.)placetta\.com$/.test(location.hostname)) return;
  if (window.__plTrack) return; window.__plTrack = 1;
  var URL_ = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/events";
  var sid = "", n = 0, q = [], t0 = Date.now(), deep = 0, last = "view", timer = 0, left = false;
  try { sid = sessionStorage.getItem("pl-sid") || ""; } catch (e) {}
  if (!sid) { sid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9-]/gi, "").slice(0, 36); try { sessionStorage.setItem("pl-sid", sid); } catch (e) {} }
  // the visitor across visits (anonymous, this browser only) and the first place they came from, kept with every batch
  // so a payment months later is still credited to the search, ad or link that first brought them
  var vid = "", first = "";
  try {
    vid = localStorage.getItem("pl-vid") || "";
    if (!/^[a-z0-9-]{8,36}$/i.test(vid)) { vid = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)).replace(/[^a-z0-9-]/gi, "").slice(0, 36); localStorage.setItem("pl-vid", vid); }
    first = localStorage.getItem("pl-first") || "";
  } catch (e) {}
  window.plIds = function () { return { sid: sid, vid: vid }; };
  var title = function () { return /(^|\/)plan\/?$/.test(location.pathname) ? "" : document.title; };
  var cut = function (s, k) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, k); };
  var lang = function () { return (document.documentElement.lang || "").slice(0, 8); };
  function flush(beacon) {
    clearTimeout(timer); timer = 0;
    if (!q.length) return;
    var body = JSON.stringify({ s: sid, v: vid, f: first, p: location.pathname.slice(0, 200), e: q.splice(0, 40) });
    try {
      if (!(beacon && navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([body], { type: "text/plain" }))))
        fetch(URL_, { method: "POST", keepalive: true, headers: { "content-type": "text/plain" }, body: body }).catch(function () {});
    } catch (e) {}
    // forty at a time, and all of them: a page closed with more than that waiting used to lose the rest
    if (q.length) flush(beacon);
  }
  // one event: a name, a short label and a few plain fields; at most 300 a page
  function add(name, label, data) {
    if (n++ > 300) return;
    var e = { n: cut(name, 48), t: Date.now() - t0 };
    if (label) e.l = cut(label, 120);
    if (data) { var d = {}, k = 0; for (var key in data) { if (k++ > 8) break; var v = data[key]; if (v == null || typeof v === "object") continue; d[cut(key, 24)] = typeof v === "number" || typeof v === "boolean" ? v : cut(v, 80); } e.d = d; }
    q.push(e); if (name !== "scroll") last = name + (label ? ":" + cut(label, 40) : "");
    if (!timer) timer = setTimeout(flush, 4000);
  }
  window.plTrack = add;

  // the visit
  var ref = "", host = location.hostname.replace(/^www\./, ""), from = function (u) { try { return u ? new URL(u).hostname.replace(/^www\./, "") : ""; } catch (e) { return ""; } };
  ref = from(document.referrer);
  if (ref === host) { ref = ""; try { ref = from(sessionStorage.getItem("pl-from")); } catch (e) {} if (ref === host) ref = ""; }   // the home page handed a Chinese reader over (site/home.js)
  try { sessionStorage.removeItem("pl-from"); } catch (e) {}
  var qs = new URLSearchParams(location.search), utm = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "ref"].forEach(function (k) { if (qs.get(k)) utm[k.replace("utm_", "")] = qs.get(k); });
  utm.ref_host = ref; utm.lang = lang(); utm.w = Math.round(innerWidth / 100) * 100; utm.title = title();
  // the visit's source: an ad or campaign tag first, then the site that linked here, else direct
  var src = utm.source ? utm.source + (utm.medium ? "/" + utm.medium : "") + (utm.campaign ? "/" + utm.campaign : "") : utm.gclid ? "google/cpc" : ref ? ref + "/referral" : "direct";
  utm.src = cut(src, 80);
  if (!first) { first = utm.src; try { localStorage.setItem("pl-first", first); } catch (e) {} }
  add("view", "", utm);

  // the page's own events: whatever it puts on dataLayer, as it does now and from here on
  var dl = window.dataLayer = window.dataLayer || [];
  var take = function (x) { if (x && typeof x === "object" && !Array.isArray(x) && typeof x.event === "string" && !/^gtm\./.test(x.event)) { var c = {}; for (var k in x) if (k !== "event" && k !== "ts") c[k] = x[k]; add(x.event, "", c); } };
  for (var i = 0; i < dl.length; i++) take(dl[i]);
  var push = dl.push; dl.push = function () { for (var j = 0; j < arguments.length; j++) take(arguments[j]); return push.apply(dl, arguments); };

  // every click on something clickable: its tracking name, else where it goes, else its words
  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest("a,button,[role=button],[data-track],summary,label,select") : null;
    if (!el) return;
    // (inside a data-private part only the tracking name is counted: the note at the top)
    var priv = !!el.closest("[data-private]");
    var name = el.getAttribute("data-track") || el.getAttribute("data-sec") || (priv ? "private" : "");
    var href = !priv && el.tagName === "A" ? el.getAttribute("href") || "" : "";
    var words = priv ? "" : cut(el.getAttribute("aria-label") || el.textContent, 60);
    var out = /^https?:/.test(href) && href.indexOf(location.host) < 0;
    add(out ? "click_out" : "click", name || href || words, { tag: el.tagName.toLowerCase(), words: words, sec: (el.closest("section[id],[data-block],main,footer,header,nav") || {}).id || "" });
  }, { capture: true, passive: true });

  // rage clicks: three on the same thing within a second, the surest sign something doesn't respond
  var rage = { el: null, n: 0, t: 0 };
  document.addEventListener("click", function (ev) {
    var el = ev.target, now = Date.now();
    if (el === rage.el && now - rage.t < 1000) rage.n++; else { rage.el = el; rage.n = 1; }
    rage.t = now;
    if (rage.n === 3) add("rage_click", el.closest && el.closest("[data-private]") ? "private" : cut((el.closest && el.closest("[data-track],a,button") || el).textContent || el.tagName, 60), { tag: (el.tagName || "").toLowerCase() });
  }, { capture: true, passive: true });

  // what broke: the page's errors, without the visitor's data (message, file and line only)
  var errs = 0;
  addEventListener("error", function (e) { if (errs++ < 5 && e && e.message) add("js_error", cut(e.message, 120), { src: cut((e.filename || "").replace(location.origin, ""), 80), line: e.lineno || 0 }); });
  addEventListener("unhandledrejection", function (e) { if (errs++ < 5) add("js_error", cut(e && e.reason && (e.reason.message || e.reason), 120), { kind: "promise" }); });

  // how fast it felt (Core Web Vitals): largest paint, layout shift and the slowest response to a tap, sent on leaving
  var vit = {}, open_ = 0;
  try {
    // for a page built ahead, the clock starts when it was opened, not when it was built
    var nav0 = performance.getEntriesByType("navigation")[0]; open_ = nav0 && nav0.activationStart || 0;
    new PerformanceObserver(function (l) { var x = l.getEntries(); if (x.length) vit.lcp = Math.max(1, Math.round(x[x.length - 1].startTime - open_)); }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (x) { if (!x.hadRecentInput) vit.cls = Math.round(((vit.cls || 0) + x.value * 1000)) ; }); }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver(function (l) { l.getEntries().forEach(function (x) { if (x.interactionId && (!vit.inp || x.duration > vit.inp)) vit.inp = Math.round(x.duration); }); }).observe({ type: "event", buffered: true, durationThreshold: 40 });
    var nav = performance.getEntriesByType("navigation")[0]; if (nav) vit.ttfb = Math.max(0, Math.round(nav.responseStart - open_));
  } catch (e) {}
  var vitSent = false;
  function sendVitals() { if (vitSent) return; vitSent = true; if (vit.lcp || vit.ttfb) add("vitals", "", vit); }

  // how far it was read
  var marks = [25, 50, 75, 100], sTick = 0;
  addEventListener("scroll", function () {
    if (sTick) return; sTick = requestAnimationFrame(function () {
      sTick = 0;
      var h = document.documentElement.scrollHeight - innerHeight, pct = h > 0 ? Math.round(scrollY / h * 100) : 100;
      if (pct > deep) deep = pct;
      while (marks.length && deep >= marks[0]) add("scroll", "", { pct: marks.shift() });
    });
  }, { passive: true });

  // the fields a visitor starts and leaves (the field's name only, never what was typed)
  var touched = {};
  document.addEventListener("focusin", function (ev) { var f = ev.target; if (f && /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName) && f.type !== "hidden") { var k = cut(f.name || f.id || f.type, 40); if (!touched[k]) { touched[k] = 1; add("field", k); } } }, true);

  // a page that changes its address without loading (the app): each new screen is a view of its own
  var at = location.pathname;
  function moved() { if (location.pathname === at) return; flush(true); at = location.pathname; deep = 0; marks = [25, 50, 75, 100]; add("view", "", { spa: true, title: title(), src: first }); }
  ["pushState", "replaceState"].forEach(function (k) { var o = history[k]; history[k] = function () { var r = o.apply(this, arguments); setTimeout(moved, 0); return r; }; });
  addEventListener("popstate", function () { setTimeout(moved, 0); });

  // leaving: how long, how deep, and the last thing done before going
  function bye() { if (left) return; left = true; sendVitals(); add("leave", last, { secs: Math.round((Date.now() - t0) / 1000), deep: deep, fields: Object.keys(touched).length }); flush(true); }
  addEventListener("pagehide", bye);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") { sendVitals(); add("hidden", last, { secs: Math.round((Date.now() - t0) / 1000), deep: deep }); flush(true); } });
})();
