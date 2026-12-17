/* Placetta Visas (site/visas.html): the card that answers "which visa" and the trip form.
   The answers are site/data/visas.json, written by scripts/visa-site.mjs from the visa library: only routes whose own
   sentence was seen on the government's page within the proof window. Nothing is asked of a model and nothing leaves
   the browser until the traveller sends the form. A trip is kept in public.plan_requests (source "visas"), the table
   the landing's form uses: the publishable key below can only add rows. No passport number is ever asked for. */
(() => {
  const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/plan_requests", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const uuid = () => crypto.randomUUID ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  const zhNow = () => (document.documentElement.lang || "").startsWith("zh");
  // the header's button opens a business owner's plan; a traveller on this page means to check a visa
  const cta = document.querySelector(".snav .cta");
  if (cta) {
    cta.removeAttribute("data-n");
    const set = () => { cta.textContent = zhNow() ? "查签证" : "Check my visa"; cta.href = "#check-" + (zhNow() ? "zh" : "en"); };
    set(); new MutationObserver(set).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
  const cards = [...document.querySelectorAll("[data-visa]")];
  const picked = { from: "", to: "" };   // one choice, shown in both languages' cards
  let data = null;

  function draw(card) {
    const l = +card.dataset.l, W = JSON.parse(card.dataset.words), out = card.querySelector("[data-out]"), go = card.querySelector("[data-go]");
    const from = card.querySelector("[data-from]"), to = card.querySelector("[data-to]");
    if (data && to.options.length <= 1) {
      const names = [...data.places].sort((a, b) => a.name[l].localeCompare(b.name[l], l ? "zh-Hans-CN" : "en"));
      for (const p of names) { to.add(new Option(p.name[l], p.code)); from.add(new Option(p.name[l], p.code)); }
      from.add(new Option(W.other, "other"));
    }
    from.value = picked.from; to.value = picked.to;
    out.textContent = "";
    if (!data) { out.append(el("p", "vz-wait", W.fail)); return; }
    const place = data.places.find(p => p.code === picked.to);
    if (!place) { out.append(el("p", "vz-wait", W.wait)); return; }
    const who = picked.from && picked.from !== "other" ? picked.from : "";
    // a route for other passports is never shown as yours; with no passport chosen, the ones for everyone come first
    const fits = place.routes.filter(r => !(r.notFor && who && r.notFor.includes(who)) && (r.only ? (who ? r.only.includes(who) : false) : true));
    if (!fits.length) { out.append(el("p", "vz-wait", W.none)); return; }
    for (const r of fits.sort((a, b) => Number(!a.only) - Number(!b.only)).slice(0, 2)) {
      const box = el("div", "vz-r");
      box.append(el("h3", "", r.name[l]), el("p", "", r.who[l]));
      const facts = el("p", "vz-facts");
      const fact = (k, v) => { const s = el("span"); s.append(el("b", "", k), document.createTextNode(v)); facts.append(s); };
      fact(W.stay, r.stay[l]);
      if (r.fee) fact(W.fee, r.fee[1] + " " + r.fee[0].toLocaleString(l ? "zh-CN" : "en-US"));
      box.append(facts);
      if (!r.only) box.append(el("p", "", W.depends));
      const q = el("blockquote", "vz-q", "“" + r.quote + "”"); q.cite = r.url; box.append(q);
      const src = el("p", "vz-src"), a = el("a", "", r.host); a.href = r.url; a.rel = "noopener";
      const s1 = el("span"); s1.append(document.createTextNode(W.src + " "), a);
      src.append(s1, el("span", "", W.seen + " " + new Date(r.seen + "T00:00:00Z").toLocaleDateString(l ? "zh-CN" : "en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })));
      if (r.online) src.append(el("span", "", W.online));
      box.append(src); out.append(box);
    }
  }
  const drawAll = () => cards.forEach(draw);
  const nameOf = (code, l) => { const p = data && data.places.find(x => x.code === code); return p ? p.name[l] : ""; };
  // what was picked goes into the trip form, in the form's own language
  function carry() {
    for (const f of document.querySelectorAll("form[data-visa-form]")) {
      const l = ((f.closest("article") || document.documentElement).lang || "").startsWith("zh") ? 1 : 0;
      if (picked.to && !f.elements.to.dataset.own) f.elements.to.value = nameOf(picked.to, l);
      if (picked.from && picked.from !== "other" && !f.elements.from.dataset.own) f.elements.from.value = nameOf(picked.from, l);
    }
  }
  for (const card of cards) {
    card.querySelector("[data-from]").addEventListener("change", e => { picked.from = e.target.value; drawAll(); carry(); });
    card.querySelector("[data-to]").addEventListener("change", e => { picked.to = e.target.value; drawAll(); carry(); });
    for (const b of card.querySelectorAll("[data-pick]")) b.addEventListener("click", () => { picked.to = b.dataset.pick; drawAll(); carry(); });
  }
  if (cards.length) fetch("/data/visas.json").then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(d => {
    data = d;
    if (zhNow() && d.places.some(p => p.code === "CN")) picked.from = "CN";   // most Chinese-language visitors hold one; one tap changes it
    drawAll(); carry();
  }).catch(drawAll);

  for (const f of document.querySelectorAll("form[data-visa-form]")) {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]");
    const say = (k, bad) => { st.textContent = f.dataset[k] || ""; st.classList.toggle("bad", !!bad); };
    const val = n => String(f.elements[n] && f.elements[n].value || "").trim().slice(0, 300);
    for (const n of ["from", "to"]) f.elements[n].addEventListener("input", e => { e.target.dataset.own = "1"; });
    f.addEventListener("submit", async e => {
      e.preventDefault();
      f.classList.add("tried");
      if (!f.checkValidity()) { say("bad", true); const x = f.querySelector(":invalid"); if (x) x.focus(); return; }
      const lang = (f.closest("article") || document.documentElement).lang || "en";
      const row = {
        client_id: uuid(), source: "visas", page_lang: lang, industry: "travel", contact_method: "email", email: val("email"), market: val("to") || null,
        answers: { name: val("name") || null, passport: val("from"), going_to: val("to"), when: val("when") || null, note: String(f.elements.note.value || "").trim().slice(0, 2000) || null },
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
