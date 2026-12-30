/* Sponsor Placetta (site/sponsor.html): the sponsor's request. Kept in Placetta's database (public.plan_requests, source
   "sponsor"), the same table the landing and government forms use: the publishable key below can only add rows;
   row-level security blocks reading, editing and deleting. */
(() => {
  const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/plan_requests", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const uuid = () => crypto.randomUUID ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  // the site's header button opens a business owner's plan; here the reader is a company that means to sponsor
  const cta = document.querySelector(".snav .cta");
  if (cta) {
    cta.removeAttribute("data-n");
    const set = () => { const zh = (document.documentElement.lang || "").startsWith("zh"); cta.textContent = zh ? "成为赞助方" : "Become a sponsor"; cta.href = "#sponsor-" + (zh ? "zh" : "en"); };
    set(); new MutationObserver(set).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  const meta = () => ({ page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) });
  // the team hears of it the minute it's saved (supabase/functions/intent): it gets the saved row's id, and nothing else
  const tell = id => { fetch(URL_.replace("rest/v1/plan_requests", "functions/v1/intent"), { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: id }) }).catch(() => { /* it's saved all the same */ }); };
  const send = async row => { const r = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
    if (!r.ok && r.status !== 409) throw new Error(String(r.status)); if (r.ok) tell(row.client_id); };
  const langOf = f => (f.closest("article") || document.documentElement).lang || "en";
  const base = f => ({ client_id: uuid(), source: "sponsor", page_lang: langOf(f), industry: "sponsor", contact_method: "email", ...meta() });
  const wire = (f, row, done) => {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]");
    const say = (k, bad) => { st.textContent = f.dataset[k] || ""; st.classList.toggle("bad", !!bad); };
    f.addEventListener("submit", async e => {
      e.preventDefault();
      f.classList.add("tried");
      if (!f.checkValidity()) { say("bad", true); const x = f.querySelector(":invalid"); if (x) x.focus(); return; }
      btn.disabled = true; say("sending");
      try { const r = row(); await send(r); if (done) done(r); f.reset(); f.classList.remove("tried"); say("ok"); } catch { say("err", true); }
      btn.disabled = false;
    });
  };
  const val = (f, n) => String(f.elements[n] && f.elements[n].value || "").trim().slice(0, 300);
  for (const f of document.querySelectorAll("form[data-sp-form]")) wire(f, () => ({
    ...base(f), email: val(f, "email"), company: val(f, "company") || null, website: val(f, "website") || null,
    answers: { first: val(f, "first"), last: val(f, "last"), reach: String(f.elements.note.value || "").trim().slice(0, 2000) || null },
  }));
  // the hero's one field: a work email alone is a request, marked quick; the long form below is filled with it
  for (const f of document.querySelectorAll("form[data-sp-quick]")) wire(f, () => ({ ...base(f), email: val(f, "email"), answers: { quick: true } }), r => {
    const art = f.closest("article"), full = art && art.querySelector("form[data-sp-form]"), more = art && art.querySelector("[data-sp-more]");
    if (full && full.elements.email && !full.elements.email.value) full.elements.email.value = r.email;
    if (more) more.hidden = false;
  });
})();
/* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
{ const mail = e => { if (!e.target || e.target.type !== "email") return; document.removeEventListener("focusin", mail); const s = document.createElement("script"); s.src = "/email-check.js"; document.head.appendChild(s); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement }); }
