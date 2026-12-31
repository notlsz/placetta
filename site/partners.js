/* Partner with Placetta (site/partners.html): the partner's request, and the city of their clients' stores with what it pays them. Requests are kept in
   Placetta's database (public.plan_requests, source "partner"), the same table the landing, government and sponsor
   forms use: the publishable key below can only add rows; row-level security blocks reading, editing and deleting. */
(() => {
  const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/plan_requests", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const uuid = () => crypto.randomUUID ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  // the site's header button opens a business owner's plan; here the reader is an organization that means to partner
  const cta = document.querySelector(".snav .cta");
  if (cta) {
    cta.removeAttribute("data-n");
    const set = () => { const zh = (document.documentElement.lang || "").startsWith("zh"); cta.textContent = zh ? "申请加入" : "Apply to join"; cta.href = "#partner-" + (zh ? "zh" : "en"); };
    set(); new MutationObserver(set).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  const meta = () => ({ page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) });
  // the team hears of it the minute it's saved (supabase/functions/intent): it gets the saved row's id, and nothing else
  const tell = id => { fetch(URL_.replace("rest/v1/plan_requests", "functions/v1/intent"), { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: id }) }).catch(() => { /* it's saved all the same */ }); };
  const send = async row => { const r = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
    if (!r.ok && r.status !== 409) throw new Error(String(r.status)); if (r.ok) tell(row.client_id); };
  const langOf = f => (f.closest("article") || document.documentElement).lang || "en";
  const base = f => ({ client_id: uuid(), source: "partner", page_lang: langOf(f), industry: "partner", contact_method: "email", ...meta() });
  const wire = (f, row, done) => {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]");
    const say = (k, bad) => { st.textContent = f.dataset[k] || ""; st.classList.toggle("bad", !!bad); };
    f.addEventListener("submit", async e => {
      e.preventDefault();
      f.classList.add("tried"); const site = f.elements.website; if (site && site.value.trim() && !/^[a-z]+:\/\//i.test(site.value.trim())) site.value = "https://" + site.value.trim();   // "example.com" is an address too
      if (!f.checkValidity()) { say("bad", true); const x = f.querySelector(":invalid"); if (x) x.focus(); return; }
      btn.disabled = true; say("sending");
      try { const r = row(); await send(r); if (done) done(r); f.reset(); f.classList.remove("tried"); say("ok"); } catch { say("err", true); }
      btn.disabled = false;
    });
  };
  const val = (f, n) => String(f.elements[n] && f.elements[n].value || "").trim().slice(0, 300);
  for (const f of document.querySelectorAll("form[data-pt-form]")) wire(f, () => ({
    ...base(f), email: val(f, "email"), company: val(f, "company") || null, website: val(f, "website") || null,
    // one box for a name, kept as the two the team's list has; how many stores is a number, and the reply says it back
    answers: { first: val(f, "name").split(/\s+/)[0], last: val(f, "name").split(/\s+/).slice(1).join(" "), role: val(f, "role"), way: val(f, "way"), volume: val(f, "volume").replace(/\D/g, "").slice(0, 5), markets: val(f, "markets"),
      clients: String(f.elements.note.value || "").trim().slice(0, 2000) || null },
  }));
  // the first screen (2026-12-30): the stores their clients open in a year, one lit store each (site/city.js), and what 20% of them comes to over three years. A chain
  // of ten or more has its new licenses inside the plan, so what it pays is the plan, and so is the share. The build writes both parts (data-parts)
  const track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, lang: document.documentElement.lang, ts: Date.now() }, more)); } catch { /* counting never stops it */ } };
  let what = 100; const earn = [];
  for (const root of document.querySelectorAll("[data-pt-earn]")) {
    const art = root.closest("article") || document, zh = root.dataset.zh === "1", parts = root.dataset.parts.split(" ").map(Number), money = n => { const s = Math.round(n).toLocaleString("en-US"); return zh ? s + " 美元" : "$" + s; }, chain = () => root.querySelector("[data-pt-kind]:checked").value === "chain";
    let city = null; const show = n => { const p = chain() ? [parts[0], 0] : parts; art.querySelectorAll("[data-pt-big]").forEach(b => { b.textContent = money(n * (p[0] + p[1])); }); art.querySelectorAll("[data-pt-r]").forEach(b => { b.textContent = money(n * p[+b.dataset.ptR]); }); art.querySelectorAll("[data-pt-in]").forEach(e => { e.textContent = chain() ? e.dataset.ptIn : e.dataset.ptWas; }); };
    if (!window.plDial) continue; let told = 0; const dial = window.plDial(root, { n: what, change: (n, by) => { what = n; show(n); if (city) city.set(n); if (by === "run") return; art.querySelectorAll("[data-pt-vol]").forEach(i => { i.value = n.toLocaleString("en-US"); }); clearTimeout(told); told = setTimeout(() => track("partner_stores", { n, chain: chain() }), 900); } });
    root.querySelectorAll("[data-pt-kind]").forEach(i => i.addEventListener("change", () => { show(dial.n); track("partner_kind", { chain: chain() }); })); root.querySelector("form").addEventListener("submit", e => e.preventDefault()); show(what); earn.push({ root, dial, start: () => { if (city) return; const wide = () => innerWidth >= 960; city = window.plCity(root.querySelector("[data-city]"), { n: dial.n, max: 46, mid: () => wide() ? [Math.max(.5, .5 + (600 / innerWidth) * .5) - .005, .5] : [.5, .5], box: () => wide() ? [Math.max(.3, 1 - 600 / innerWidth), .9] : [.98, .98] }); dial.run(city); } });
  }
  // both languages are in the page and one of them is shown: its city is drawn, and the other's when somebody turns to it
  const lit = () => earn.forEach(x => { if (x.root.getClientRects().length) x.start(); }); lit(); new MutationObserver(() => setTimeout(lit, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // a call (site/call.js); without it the link is still an email
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("[data-call]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); track("call_open", { from: "partners" }); const go = () => window.placettaCall ? window.placettaCall.open({ what: /^zh/.test(document.documentElement.lang) ? "合作伙伴" : "Partnering", from: "partners" }) : (location.href = a.href); if (window.placettaCall) { go(); return; } const s = document.createElement("script"); s.src = "/call.js"; s.onload = s.onerror = go; document.head.append(s); });
  // the companies: a kind picked stands in its own colours, with one line on how it would partner
  for (const g of document.querySelectorAll(".pt-kinds")) {
    const chips = [...g.children], why = g.nextElementSibling, w = why.nextElementSibling;
    g.addEventListener("click", e => { const b = e.target.closest("[data-kind]"); if (!b) return; const k = b.dataset.kind;
      chips.forEach(c => c.setAttribute("aria-pressed", String(c === b))); why.textContent = b.dataset.say; w.classList.toggle("pick", !!k); for (const li of w.children) li.classList.toggle("on", !!k && li.dataset.k === k); });
  }
  /* near */
for (const w of document.querySelectorAll("[data-cw]")) { const go = () => { for (const u of w.querySelectorAll("use[data-href]")) { u.setAttribute("href", u.dataset.href); u.removeAttribute("data-href"); } }; if (!("IntersectionObserver" in window)) { go(); continue; } new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); go(); } }, { rootMargin: "900px 0px" }).observe(w); }
/* /near */
})();
/* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
{ const mail = e => { if (!e.target || e.target.type !== "email") return; document.removeEventListener("focusin", mail); const s = document.createElement("script"); s.src = "/email-check.js"; document.head.appendChild(s); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement }); }
