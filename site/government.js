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
  for (const f of document.querySelectorAll("form[data-gov-form]")) {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]");
    const say = (k, bad) => { st.textContent = f.dataset[k] || ""; st.classList.toggle("bad", !!bad); };
    const val = n => String(f.elements[n] && f.elements[n].value || "").trim().slice(0, 300);
    const picked = n => { const x = f.querySelector(`input[name="${n}"]:checked`); return x ? x.value : null; };
    f.addEventListener("submit", async e => {
      e.preventDefault();
      f.classList.add("tried");
      if (!f.checkValidity()) { say("bad", true); const x = f.querySelector(":invalid"); if (x) x.focus(); return; }
      const lang = (f.closest("article") || document.documentElement).lang || "en";
      const row = {
        client_id: uuid(), source: "government", page_lang: lang, industry: "government", contact_method: "email",
        email: val("email"), company: val("agency") || null, market: val("place") || null,
        answers: { first: val("first"), last: val("last"), title: val("title"), phone: val("phone") || null, permit: picked("permit"), volume: picked("volume"),
          langs: [...f.querySelectorAll('input[name="langs"]:checked')].map(x => x.value), note: String(f.elements.note.value || "").trim().slice(0, 2000) || null },
        page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300),
      };
      btn.disabled = true; say("sending");
      try {
        const r = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
        if (!r.ok && r.status !== 409) throw new Error(String(r.status));
        f.reset(); f.classList.remove("tried"); say("ok");
      } catch { say("err", true); }
      btn.disabled = false;
    });
  }
})();
