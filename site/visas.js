/* Placetta Visas (site/visas.html): the search in the sky, the pass that answers "which visa", and the one field that
   asks for it to be prepared.
   The answers are site/data/visas.json, written by scripts/visa-site.mjs from the visa library: only routes whose own
   sentence was seen on the government's page within the proof window. Nothing is asked of a model and nothing leaves
   the browser until the traveller sends their email. A request is kept in public.plan_requests (source "visas"), the
   table the landing's form uses: the publishable key below can only add rows. No passport number is ever asked for.

   One drawing of the pass, two readers: the browser (below) and the build (scripts/seo/build.mjs runs this file with
   no document and takes the drawing, the words and the rule for which route fits, so the example the page is published
   with is the same markup the page draws). */
(() => {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NO_FLAG = { TW: 1 };   // scripts/visa-flags.mjs: the page reads the same in mainland China
  const flagSrc = code => "/img/flags/s/" + (code === "MAC" ? "mo" : code.toLowerCase()) + ".webp";
  const flag = code => !code || NO_FLAG[code] ? "" : `<img class="vz-flag" src="${flagSrc(code)}" alt="" width="40" height="30" decoding="async">`;
  const day = (iso, l) => new Date(iso + "T00:00:00Z").toLocaleDateString(l ? "zh-CN" : "en-GB", { year: "numeric", month: l ? "long" : "short", day: "numeric", timeZone: "UTC" });
  const PLANE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2c.8 0 1.5.9 1.5 2.2V9l7 4.2v1.9l-7-2.1v4.6l2.2 1.6V21L12 20l-3.7 1v-1.8l2.2-1.6V13l-7 2.1v-1.9l7-4.2V4.2C10.5 2.9 11.2 2 12 2z"/></svg>';
  const TICK = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* The words of the pass, in the page's two written languages. Keys are quoted so the catalog of the site's English
     (scripts/i18n-catalog.mjs) reads them for the other languages. */
  const WORDS = {
    en: {
      "kfrom": "Passport",
      "kto": "Going to",
      "any": "Any passport",
      "stay": "Good to know",
      "how": "How to apply",
      "online": "Online, on the government's site",
      "fee": "Government fee",
      "depends": "Whether your passport needs this visa is on the source page. Odelia checks it for you.",
      "also": "Also for this trip:",
      "src": "From the government's own page",
      "read": "Read it on",
      "stamp": "Seen at source",
      "none_t": "Not checked for your passport yet",
      "none_p": "Leave your email. Odelia reads that government's own page and sends you the answer with its source.",
      "pick": "This one is an example. Choose your trip and yours prints here.",
      "choose": "Choose my trip",
      "adv": "So for this country we show you the government's own page and stop there.",
      "adv_btn": "Open the government's page",
      "ok": "Got it. Odelia is on it. Look for our email within one business day.",
      "again": "Check another country",
      "ask_t": "Have Odelia prepare it",
      "none_ask": "Have Odelia check it",
      "email": "Email",
      "email_ph": "Your email",
      "btn": "Prepare it for me",
      "none_btn": "Check it for me",
      "note": "Checking is free. Any fee is quoted before you pay, and we never ask for your passport number.",
      "bad": "Please enter your email.",
      "sending": "Sending…",
      "err": "That didn't send. Please email support@placetta.com.",
      "fail": "The list didn't load. Email support@placetta.com with your trip and we'll reply.",
    },
    zh: {
      "kfrom": "护照",
      "kto": "目的地",
      "any": "任何护照",
      "stay": "须知",
      "how": "申请方式",
      "online": "在该国政府官网在线申请",
      "fee": "政府收费",
      "depends": "你的护照是否需要这张签证，以来源页面为准。Odelia 会替你核对。",
      "also": "这趟行程还可以：",
      "src": "摘自该国政府官网",
      "read": "原文见",
      "stamp": "官方原文已核对",
      "none_t": "这条路线还没有为你的护照核对",
      "none_p": "留下邮箱，Odelia 会查阅该国政府的官方页面，把答案连同原文发给你。",
      "pick": "这是一个示例。选好行程，你自己的签证就会出现在这里。",
      "choose": "选择我的行程",
      "adv": "因此对这个国家，我们只为你指向政府的官方页面。",
      "adv_btn": "打开政府官方页面",
      "ok": "收到。Odelia 已经开始处理，我们会在一个工作日内邮件回复。",
      "again": "再查一个国家",
      "ask_t": "交给 Odelia 准备",
      "none_ask": "交给 Odelia 核对",
      "email": "邮箱",
      "email_ph": "你的邮箱",
      "btn": "替我准备",
      "none_btn": "替我核对",
      "note": "查询免费。任何费用都会先报价再收取，我们从不索要护照号码。",
      "bad": "请填写邮箱。",
      "sending": "正在发送…",
      "err": "发送失败，请写信至 support@placetta.com。",
      "fail": "列表没有加载出来。请把行程发到 support@placetta.com，我们会回复。",
    },
  };

  /* The pass: a stub (the passport, the way, the place) and a body (the visa, the government's sentence with its
     stamp, the strip that asks), two boxes cut where they meet, so either can grow with its words.
     v: { l (0 English, 1 Chinese), lang, example, from: {code, name} or null, to: {code, name},
     r: the route or null, also: a second route or null, depends, advise: [words, url] or null, sent, email }. */
  function PASS(v, W) {
    const r = v.r, l = v.l, id = "vz-email-" + v.lang;
    const stub = `<div class="vz-stub"><p class="vz-leg"><span class="vz-k">${W.kfrom}</span><span class="vz-place">${v.from ? flag(v.from.code) + `<b>${esc(v.from.name)}</b>` : `<b class="vz-any">${W.any}</b>`}</span></p>`
      + `<span class="vz-way" aria-hidden="true">${PLANE}</span>`
      + `<p class="vz-leg"><span class="vz-k">${W.kto}</span><span class="vz-place">${flag(v.to.code)}<b>${esc(v.to.name)}</b></span></p></div>`;
    let main, proof = "";
    if (r) {
      const facts = [[W.stay, r.stay[l]]];
      if (r.online) facts.push([W.how, W.online]);
      if (r.fee) facts.push([W.fee, r.fee[1] + " " + r.fee[0].toLocaleString(l ? "zh-CN" : "en-US")]);
      main = `<div class="vz-main"><h2 class="vz-name">${esc(r.name[l])}</h2><p class="vz-who">${esc(r.who[l])}</p>`
        + `<dl class="vz-facts">${facts.map(([k, x]) => `<div><dt>${k}</dt><dd>${esc(x)}</dd></div>`).join("")}</dl>`
        + (v.depends && !v.example && !v.advise ? `<p class="vz-dep">${W.depends}</p>` : "")
        + (v.also ? `<p class="vz-also">${W.also} <a href="${esc(v.also.url)}" target="_blank" rel="noopener">${esc(v.also.name[l])}</a></p>` : "") + `</div>`;
      const when = day(r.seen, l);
      proof = `<div class="vz-proof"><p class="vz-k">${W.src}</p><blockquote class="vz-q" cite="${esc(r.url)}" translate="no" data-no-hant>“${esc(r.quote)}”</blockquote>`
        + `<p class="vz-src">${W.read} <a href="${esc(r.url)}" target="_blank" rel="noopener" translate="no" data-no-hant>${esc(r.host)}</a></p>`
        + `<p class="vz-stamp" role="img" aria-label="${W.stamp}, ${when}"><b>${W.stamp}</b><span>${when}</span></p></div>`;
    } else {
      main = `<div class="vz-main vz-main-none"><h2 class="vz-name">${W.none_t}</h2><p class="vz-who">${W.none_p}</p></div>`;
    }
    let ask;
    if (v.example) ask = `<div class="vz-ask vz-ask-x"><p class="vz-ask-t">${W.pick}</p><button type="button" class="gv-btn" data-choose>${W.choose}</button></div>`;
    else if (v.advise && r) ask = `<div class="vz-ask vz-ask-x"><p class="vz-ask-t vz-ask-rule">${esc(v.advise[0])} ${W.adv}</p><a class="gv-btn" href="${esc(r.url)}" target="_blank" rel="noopener">${W.adv_btn}</a></div>`;
    else if (v.sent) ask = `<div class="vz-ask vz-ask-x vz-ask-ok"><p class="vz-ask-t">${TICK}<span>${W.ok}</span></p><button type="button" class="gv-btn gv-ghost" data-choose>${W.again}</button></div>`;
    else ask = `<form class="vz-ask" data-visa-form novalidate><p class="vz-ask-t">${r ? W.ask_t : W.none_ask}</p>`
      + `<div class="vz-ask-f"><label class="vz-vh" for="${id}">${W.email}</label><input id="${id}" name="email" type="email" inputmode="email" autocomplete="email" required placeholder="${W.email_ph}" value="${esc(v.email || "")}">`
      + `<button class="gv-btn" type="submit">${r ? W.btn : W.none_btn}</button></div>`
      + `<p class="vz-ask-n">${W.note}</p><p class="gv-status" role="status" aria-live="polite"></p></form>`;
    return `<div class="vz-pass${r ? "" : " vz-pass-none"}">${stub}<div class="vz-body">${main}${proof}${ask}</div></div>`;
  }
  /* Which route answers a passport and a place: one for other passports is never shown as yours, and the ones written
     for your passport come first. Macau is MAC in the library and MO in some lists. */
  const same = (list, who) => list.includes(who) || (who === "MAC" && list.includes("MO")) || (who === "MO" && list.includes("MAC"));
  function FITS(place, who) {
    return place.routes.filter(r => !(r.notFor && who && same(r.notFor, who)) && (r.only ? (who ? same(r.only, who) : false) : true))
      .sort((a, b) => Number(!a.only) - Number(!b.only));
  }
  if (typeof document === "undefined") { globalThis.__visaPass = PASS; globalThis.__visaFits = FITS; globalThis.__visaWords = WORDS; return; }

  const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/plan_requests", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const uuid = () => crypto.randomUUID ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  const zhNow = () => (document.documentElement.lang || "").startsWith("zh");
  const track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, lang: document.documentElement.lang, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the header's button opens a business owner's plan; a traveller on this page means to check a visa
  const cta = document.querySelector(".snav .cta");
  if (cta) {
    cta.removeAttribute("data-n");
    const set = () => { cta.textContent = zhNow() ? "查签证" : "Check my visa"; cta.href = "#check-" + (zhNow() ? "zh" : "en"); };
    set(); new MutationObserver(set).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  const cards = [...document.querySelectorAll("[data-visa]")];
  const picked = { from: "", to: "" }, sent = {};   // one choice, shown in both languages' cards
  let data = null, failed = false, email = "", later = false;   // later: something was chosen before the answers arrived
  const cardNow = () => cards.find(c => c.offsetParent !== null) || cards[0];
  const place = code => data && data.places.find(p => p.code === code);
  const passport = code => data && data.passports.find(p => p[0] === code);

  function view(card) {
    const l = +card.dataset.l, lang = l ? "zh" : "en";
    const example = !picked.to;
    const who = picked.from || (example ? card.dataset.exampleFrom || "" : "");
    // the example is a place whose answer holds for the passport shown, so it never opens on "not checked yet"
    const p = example ? [card.dataset.example, "VN", "KE", "ID"].map(place).find(x => x && FITS(x, who).length) || data.places[0] : place(picked.to);
    const fits = FITS(p, who), from = who && passport(who);
    return { l, lang, example, from: from ? { code: from[0], name: from[1 + l] } : null, to: { code: p.code, name: p.name[l] }, r: fits[0] || null, also: fits[1] || null,
      depends: !!fits[0] && !fits[0].only, advise: p.advise ? [p.advise[l], p.advise[2]] : null, sent: !!sent[p.code], email };
  }
  function draw(card, stamped) {
    const W = WORDS[+card.dataset.l ? "zh" : "en"], out = card.querySelector("[data-out]");
    const from = card.querySelector("[data-from]"), to = card.querySelector("[data-to]");
    from.value = picked.from; to.value = picked.to;
    for (const b of card.querySelectorAll(".vz-try [data-pick]")) b.setAttribute("aria-pressed", String(b.dataset.pick === picked.to));
    if (!data) { later = true; if (failed) out.innerHTML = `<p class="vz-fail">${W.fail}</p>`; return; }
    const had = out.querySelector("input[name=email]"), typing = had && document.activeElement === had;
    out.innerHTML = PASS(view(card), W);
    if (typing) { const x = out.querySelector("input[name=email]"); if (x) x.focus(); }
    if (stamped && !calm) { out.firstElementChild.classList.add("vz-print"); const s = out.querySelector(".vz-stamp"); if (s) s.classList.add("vz-thump"); }
  }
  const drawAll = stamped => cards.forEach(c => draw(c, stamped));
  // a choice made anywhere on the page (the search, a popular place, a picture, the list of every country)
  function choose(code, how) {
    if (code === picked.to) return;
    picked.to = code; drawAll(true); track("visa_pick", { to: code, from: picked.from || null, how });
  }
  function show(card, focusEmail) {
    const out = card.querySelector("[data-out]"), r = out.getBoundingClientRect();
    if (r.top < 72 || r.bottom > innerHeight) out.scrollIntoView({ block: r.height > innerHeight - 96 ? "start" : "center", behavior: calm ? "auto" : "smooth" });
    const x = focusEmail && out.querySelector("input[name=email]");
    if (x) x.focus({ preventScroll: true });
  }
  function askWhere(card) {
    const to = card.querySelector("[data-to]");
    to.focus();
    try { to.showPicker && to.showPicker(); } catch { /* the list opens on the next press */ }
  }
  for (const card of cards) {
    card.querySelector("[data-from]").addEventListener("change", e => { picked.from = e.target.value; drawAll(!!picked.to); if (picked.to) track("visa_pick", { to: picked.to, from: picked.from || null, how: "passport" }); });
    card.querySelector("[data-to]").addEventListener("change", e => { const c = e.target.value; if (!c) { picked.to = ""; drawAll(); return; } choose(c, "search"); show(card); });
    card.querySelector("[data-pill]").addEventListener("submit", e => { e.preventDefault(); if (picked.to) show(card, true); else askWhere(card); });
    const out = card.querySelector("[data-out]");
    out.addEventListener("input", e => { if (e.target.name === "email") email = e.target.value; });
    out.addEventListener("click", e => { if (e.target.closest("[data-choose]")) askWhere(card); });
    out.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.hidden = true; }, true);
    out.addEventListener("submit", e => { const f = e.target.closest("form[data-visa-form]"); if (f) { e.preventDefault(); send(card, f); } });
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-pick]");
    if (a) { e.preventDefault(); choose(a.dataset.pick, a.closest(".vz-try") ? "popular" : "list"); const card = cardNow(); if (card) show(card); return; }
    const go = e.target.closest('a[href^="#check-"]');
    if (go && !picked.to) { const card = document.getElementById(go.getAttribute("href").slice(1)); if (card) setTimeout(() => card.querySelector("[data-to]").focus({ preventScroll: true }), calm ? 0 : 450); }
  });

  async function send(card, f) {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]"), W = WORDS[+card.dataset.l ? "zh" : "en"];
    const say = (t, bad) => { st.textContent = t; st.classList.toggle("bad", !!bad); };
    f.classList.add("tried");
    if (!f.checkValidity()) { say(W.bad, true); f.elements.email.focus(); return; }
    const v = view(card), lang = (card.closest("article") || document.documentElement).lang || "en";
    const row = {
      client_id: uuid(), source: "visas", page_lang: lang, industry: "travel", contact_method: "email", email: String(f.elements.email.value).trim().slice(0, 300), market: v.to.name,
      answers: { passport: v.from ? v.from.name : null, passport_code: v.from ? v.from.code : null, going_to: v.to.name, going_to_code: v.to.code, route: v.r ? v.r.id : null },
      page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300),
    };
    btn.disabled = true; say(W.sending);
    try {
      const r = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
      if (!r.ok && r.status !== 409) throw new Error(String(r.status));
      sent[v.to.code] = true; email = ""; track("visa_request", { to: v.to.code, from: v.from ? v.from.code : null, route: row.answers.route }); drawAll();
    } catch { say(W.err, true); btn.disabled = false; }
  }

  // on a phone the search scrolls away; a bar at the thumb brings it back
  const bars = [...document.querySelectorAll("[data-bar]")];
  if (bars.length && "IntersectionObserver" in window) {
    const seen = new Map();
    const foot = document.querySelector("footer.lf");
    const paint = () => { for (const b of bars) { const a = b.closest("article"); b.classList.toggle("on", seen.get(a.querySelector("[data-visa]")) === false && seen.get(a.querySelector(".gv-end")) !== true && seen.get(foot) !== true); } };
    const io = new IntersectionObserver(es => { for (const e of es) seen.set(e.target, e.isIntersecting); paint(); });
    for (const b of bars) { const a = b.closest("article"); io.observe(a.querySelector("[data-visa]")); const end = a.querySelector(".gv-end"); if (end) io.observe(end); }
    if (foot) io.observe(foot);
  }

  if (cards.length) {
    // A link can carry the trip (/visas?to=JP&from=CN). Else most Chinese-language visitors hold a Chinese passport, and
    // an English browser names its country: the search opens on that passport, and one tap changes it. The example the
    // page was published with stays as it is until a trip is chosen, so nothing moves while the answers load.
    const q = new URLSearchParams(location.search), up = s => String(s || "").toUpperCase();
    const has = (sel, code) => !!code && [...cards[0].querySelector(sel).options].some(o => o.value === code);
    const guess = zhNow() ? "CN" : up((navigator.language || "").split("-")[1]);
    picked.from = has("[data-from]", up(q.get("from"))) ? up(q.get("from")) : has("[data-from]", guess) ? guess : "";
    const linked = has("[data-to]", up(q.get("to"))) ? up(q.get("to")) : "";
    for (const c of cards) c.querySelector("[data-from]").value = picked.from;
    fetch("/data/visas.json").then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(d => {
      data = d;
      if (linked && !picked.to) { picked.to = linked; track("visa_pick", { to: linked, from: picked.from || null, how: "link" }); }
      if (picked.to || later) drawAll(!!picked.to);
    }).catch(() => { failed = true; drawAll(); });
  }
})();
