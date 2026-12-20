/* Partner with Placetta (site/partners.html): the partner's request and the earnings calculator. Requests are kept in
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
    const set = () => { const zh = (document.documentElement.lang || "").startsWith("zh"); cta.textContent = zh ? "成为合作伙伴" : "Become a partner"; cta.href = "#partner-" + (zh ? "zh" : "en"); };
    set(); new MutationObserver(set).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  const meta = () => ({ page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) });
  const send = async row => { const r = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
    if (!r.ok && r.status !== 409) throw new Error(String(r.status)); };
  const langOf = f => (f.closest("article") || document.documentElement).lang || "en";
  const base = f => ({ client_id: uuid(), source: "partner", page_lang: langOf(f), industry: "partner", contact_method: "email", ...meta() });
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
  for (const f of document.querySelectorAll("form[data-pt-form]")) wire(f, () => ({
    ...base(f), email: val(f, "email"), company: val(f, "company") || null, website: val(f, "website") || null,
    answers: { first: val(f, "first"), last: val(f, "last"), way: val(f, "way"), clients: String(f.elements.note.value || "").trim().slice(0, 2000) || null },
  }));
  // the hero's one field: a work email alone is a request, marked quick; the long form below is filled with it
  for (const f of document.querySelectorAll("form[data-pt-quick]")) wire(f, () => ({ ...base(f), email: val(f, "email"), answers: { quick: true } }), r => {
    const art = f.closest("article"), full = art && art.querySelector("form[data-pt-form]"), more = art && art.querySelector("[data-pt-more]");
    if (full && full.elements.email && !full.elements.email.value) full.elements.email.value = r.email;
    if (more) more.hidden = false;
  });
  // the calculator: stores a year times one restaurant's first-year commission (data-per, written by the build)
  for (const c of document.querySelectorAll("[data-pt-calc]")) {
    const per = Number(c.dataset.per), zh = c.dataset.zh === "1", parts = [1490 * 0.15, 3339 * 0.10];
    const money = n => { const s = Math.round(n).toLocaleString("en-US"); return zh ? s + " 美元" : "$" + s; };
    const inp = c.querySelector("input"), big = c.querySelector("[data-pt-big]"), chips = [...c.querySelectorAll(".pt-chip")];
    const show = n => {
      n = Math.max(0, Math.min(100000, Math.floor(Number(n) || 0)));
      big.textContent = money(n * per);
      c.querySelectorAll("[data-pt-r]").forEach(b => { b.textContent = money(n * parts[Number(b.dataset.ptR)]); });
      chips.forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.n) === n)));
    };
    chips.forEach(b => b.addEventListener("click", () => { inp.value = b.dataset.n; show(b.dataset.n); }));
    inp.addEventListener("input", () => show(inp.value));
  }
})();
