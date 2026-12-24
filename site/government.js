/* Placetta for Government (site/government.html): the pilot request form. A request is kept in Placetta's database
   (public.plan_requests, source "government"), the same table the landing page's form uses (site/landing.js): the
   publishable key below can only add rows; row-level security blocks reading, editing and deleting. */
(() => {
  const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/plan_requests", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const uuid = () => crypto.randomUUID ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  // The site's header button opens a business owner's plan; on this page a buyer from a permit office means to start a
  // pilot, so it goes to the pilot form, in the page's language.
  const cta = document.querySelector(".snav .cta");
  if (cta) {
    cta.removeAttribute("data-n");
    const set = () => { const zh = (document.documentElement.lang || "").startsWith("zh"); cta.textContent = zh ? "开始试点" : "Start a pilot"; cta.href = "#pilot-" + (zh ? "zh" : "en"); };
    set(); new MutationObserver(set).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  const meta = () => ({ page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) });
  const send = async row => { const r = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
    if (!r.ok && r.status !== 409) throw new Error(String(r.status)); };
  const langOf = f => (f.closest("article") || document.documentElement).lang || "en";
  for (const f of document.querySelectorAll("form[data-gov-form]")) {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]");
    const say = (k, bad) => { st.textContent = f.dataset[k] || ""; st.classList.toggle("bad", !!bad); };
    const val = n => String(f.elements[n] && f.elements[n].value || "").trim().slice(0, 300);
    const picked = n => { const x = f.querySelector(`input[name="${n}"]:checked`); return x ? x.value : null; };
    f.addEventListener("submit", async e => {
      e.preventDefault();
      f.classList.add("tried");
      if (!f.checkValidity()) { say("bad", true); const x = f.querySelector(":invalid"); if (x) x.focus(); return; }
      const row = {
        client_id: uuid(), source: "government", page_lang: langOf(f), industry: "government", contact_method: "email",
        email: val("email"), company: val("agency") || null, market: val("place") || null,
        answers: { first: val("first"), last: val("last"), title: val("title") || null, phone: val("phone") || null, permit: picked("permit"), volume: picked("volume"),
          langs: [...f.querySelectorAll('input[name="langs"]:checked')].map(x => x.value), note: String(f.elements.note.value || "").trim().slice(0, 2000) || null },
        ...meta(),
      };
      btn.disabled = true; say("sending");
      try { await send(row); f.reset(); f.classList.remove("tried"); say("ok"); } catch { say("err", true); }
      btn.disabled = false;
    });
  }
  // The hero's one field (2026-12-16): a work email alone is a request. It is kept the same way, marked quick, and the
  // long form in the same language is filled with the address, with a link to it, for a buyer who wants to say more.
  for (const f of document.querySelectorAll("form[data-gov-quick]")) {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]"), box = f.elements.email;
    const say = (k, bad) => { st.textContent = f.dataset[k] || ""; st.classList.toggle("bad", !!bad); };
    f.addEventListener("submit", async e => {
      e.preventDefault();
      f.classList.add("tried");
      const email = String(box.value || "").trim().slice(0, 300);
      if (!f.checkValidity() || !email) { say("bad", true); box.focus(); return; }
      btn.disabled = true; say("sending");
      try {
        await send({ client_id: uuid(), source: "government", page_lang: langOf(f), industry: "government", contact_method: "email", email, answers: { quick: true }, ...meta() });
        const art = f.closest("article"), full = art && art.querySelector("form[data-gov-form]"), more = art && art.querySelector("[data-gov-more]");
        if (full && full.elements.email && !full.elements.email.value) full.elements.email.value = email;
        if (more) more.hidden = false;
        f.reset(); f.classList.remove("tried"); say("ok");
      } catch { say("err", true); }
      btn.disabled = false;
    });
  }
})();
/* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
{ const mail = e => { if (!e.target || e.target.type !== "email") return; document.removeEventListener("focusin", mail); const s = document.createElement("script"); s.src = "/email-check.js"; document.head.appendChild(s); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement }); }
