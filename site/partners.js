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
    answers: { first: val(f, "first"), last: val(f, "last"), role: val(f, "role"), way: val(f, "way"), volume: val(f, "volume"), markets: val(f, "markets"),
      clients: String(f.elements.note.value || "").trim().slice(0, 2000) || null },
  }));
  // the calculator: stores a year times one restaurant's commission over three years (data-per, written by the build)
  for (const c of document.querySelectorAll("[data-pt-calc]")) {
    const per = Number(c.dataset.per), zh = c.dataset.zh === "1", parts = [1490 * 0.20 * 3, 3339 * 0.20];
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
