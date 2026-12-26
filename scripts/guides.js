/* Placetta guides: search and region tabs on the hub, copy for the embeddable checklists, and the one conversion,
   the plan for your address. The lead goes to plan_requests (the website's own table) and the answers ride into the
   app through the same handoff the homepage uses, so sign-up opens already filled in. */
(() => {
  const zh = document.documentElement.lang.startsWith("zh");
  // a page in another language (scripts/guides-world.mts) names the app's own code for it on its body: the lead records its
  // language and the app opens in it; the English counts ("1,200 views") stay off it
  const LANG = (document.documentElement.lang || "en").slice(0, 2), WORLD = document.body.dataset.app;
  window.dataLayer = window.dataLayer || [];
  const track = (event, data) => window.dataLayer.push(Object.assign({ event, page: location.pathname, ts: Date.now() }, data || {}));

  /* in-page links without a #: [data-to] scrolls to that part of the page; from another page, a hub link opens the
     hub and lands on its section; a page reached by an old #link drops the # from the address bar; a # that names a part of the page stays, so a
     breadcrumb like /guides/#compare can be shared */
  const goTo = (id, now) => { const el = document.getElementById(id); if (!el) return false; el.scrollIntoView({ behavior: now ? "instant" : matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    if (id === "main") { el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); } return true; };
  const follow = a => { const id = a.dataset.to; if (goTo(id)) return; const href = a.getAttribute("href"); if (href) { try { sessionStorage.setItem("guides-to", id); } catch (e) {} location.href = href; } };
  document.addEventListener("click", e => { const a = e.target.closest("[data-to]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); follow(a); });
  document.addEventListener("keydown", e => { if (e.key !== "Enter" && e.key !== " ") return; const a = e.target.closest && e.target.closest("[data-to]:not([href])"); if (!a) return; e.preventDefault(); follow(a); });
  try { const id = sessionStorage.getItem("guides-to") || location.hash.slice(1); sessionStorage.removeItem("guides-to"); if (location.hash && !/^#script=/.test(location.hash) && !document.getElementById(location.hash.slice(1))) history.replaceState(null, "", location.pathname + location.search); if (id) { let moved = false; const stop = () => { moved = true; }; ["wheel", "touchstart", "keydown"].forEach(t => addEventListener(t, stop, { once: true, passive: true }));
    // land on the part, and stay on it while late images and fonts settle above it, unless the reader has moved
    addEventListener("load", () => [50, 250, 500, 900].forEach(ms => setTimeout(() => { if (!moved) goTo(id, true); }, ms)), { once: true }); } } catch (e) {}

  /* hub: search across every page in the sitemaps (site/guides/search-<l>.json, built by build-guides.mts), loaded on
     the first keystroke. If the index can't load, the hub's own lists filter as before (cities, answers and forms). */
  const q = document.getElementById("q"), count = document.getElementById("count");
  if (q) {
    // the search filters as you type: Enter opens the first result (no inline handler, so the CSP allows no inline script)
    const items = [...document.querySelectorAll("[data-f]")], res = document.getElementById("results");
    const list = res && res.querySelector(".rlist"), more = res && res.querySelector(".rmore");
    const KIND = zh ? { h: "指南", c: "城市", s: "州", b: "行业", p: "许可", g: "开店指南", t: "许可指南", f: "官方表格", a: "问答", w: "其他语言" }
      : { h: "Guides", c: "City", s: "State", b: "Business", p: "Permit", g: "Guide", t: "Permit guide", f: "Official form", a: "Answer", w: "Other language" };
    const RANK = { c: 0, s: 1, b: 2, p: 3, a: 4, f: 5, g: 6, t: 7, w: 8, h: 9 };
    let index = null, loading = null, shown = 0, hits = [];
    // "SS-4", "ss4" and "ss 4" find the same form; accents don't matter (Zürich, zurich)
    const norm = x => x.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    const flat = x => { const n = norm(x); return n + " " + n.replace(/[-‐–_.'’]/g, ""); };
    // the words owners type for what the guides call by another name
    const ALSO = { boba: ["milk tea"], bubble: ["milk tea"], cafe: ["coffee"], café: ["coffee"], espresso: ["coffee"], ecommerce: ["e-commerce", "ecommerce"], online: ["e-commerce"],
      salon: ["salon"], barber: ["hair salon"], nails: ["nail salon"], liquor: ["alcohol", "liquor"], alcohol: ["liquor", "alcohol"], beer: ["alcohol", "liquor"], wine: ["alcohol", "liquor"],
      llc: ["llc", "articles of organization"], ein: ["ein", "employer identification"], tax: ["tax"], trademark: ["trademark"], "3pl": ["warehouse"], shop: ["shop", "store"], store: ["store", "shop"],
      奶茶: ["奶茶"], 珍珠奶茶: ["奶茶"], 咖啡: ["咖啡"] };
    const hit = (f, w) => f.includes(w) || (ALSO[w] || []).some(a => f.includes(a));
    const load = () => loading || (loading = fetch(q.dataset.index).then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(rows => { index = rows.map(r => ({ t: r[0], u: r[1], k: r[2], f: flat(r[0] + " " + (r[3] || "") + " " + r[1].replace(/[-/]/g, " ")), h: norm(r[0]) })); })
      .catch(() => { index = null; }));
    // a page's link keeps its .html, as every link inside the guides does (scripts/seo/config.mjs, prettyPath)
    const href = u => "/guides/" + u + (u === "" || u.endsWith("/") ? "" : ".html");
    const draw = () => {
      const end = Math.min(hits.length, shown + 30);
      for (let i = shown; i < end; i++) {
        const x = hits[i], li = document.createElement("li"), a = document.createElement("a"), k = document.createElement("span");
        a.href = href(x.u); a.textContent = x.t; k.className = "rk"; k.textContent = KIND[x.k] || "";
        li.append(a, k); list.append(li);
      }
      shown = end; more.hidden = shown >= hits.length;
    };
    const filterLists = v => { // the hub's own lists, when the index isn't there
      let n = 0;
      for (const el of items) { const on = !v || el.dataset.f.includes(v); el.hidden = !on; if (on) n++; }
      document.querySelectorAll(".fgroup").forEach(g => { g.hidden = !!v && !g.querySelector("li:not([hidden])"); if (v) g.open = true; });
      return n;
    };
    const run = () => {
      const v = q.value.trim().toLowerCase(), words = norm(v).split(/\s+/).filter(Boolean).map(w => (/[-‐–_.'’]/.test(w) && w.length > 1 ? w.replace(/[-‐–_.'’]/g, "") : w));
      document.body.classList.toggle("searching", !!v);
      if (!v) { if (res) res.hidden = true; document.body.classList.remove("indexed"); filterLists(""); count.textContent = ""; return; }
      if (!index || !res) { const n = filterLists(v); count.textContent = zh ? "找到 " + n + " 项" : n + (n === 1 ? " match" : " matches"); return; }
      document.body.classList.add("indexed"); filterLists("");
      hits = index.filter(x => words.every(w => hit(x.f, w)))
        .map(x => ({ x, s: (x.h.startsWith(words[0]) ? 0 : words.every(w => hit(x.h, w)) ? 1 : 2) * 10 + (RANK[x.k] ?? 9) + x.t.length / 1000 }))
        .sort((a, b) => a.s - b.s).map(y => y.x);
      list.textContent = ""; shown = 0; res.hidden = false; draw();
      const n = hits.length.toLocaleString(zh ? "zh-CN" : "en-US");
      count.textContent = zh ? "在 " + index.length.toLocaleString("zh-CN") + " 页中找到 " + n + " 项" : n + (hits.length === 1 ? " match" : " matches") + " in " + index.length.toLocaleString("en-US") + " pages";
    };
    q.form?.addEventListener("submit", e => { e.preventDefault(); const a = list && !res.hidden && list.querySelector("a"); if (a) location.href = a.href; });
    q.addEventListener("input", () => { if (index || !q.dataset.index) run(); else { run(); load().then(run); } });
    q.addEventListener("focus", () => { if (q.dataset.index) load(); }, { once: true });
    more?.addEventListener("click", draw);
    q.addEventListener("change", () => track("guides_search", { q: q.value.slice(0, 80), n: hits.length }));
    // /guides/?q=dubai opens with the search run (the site search that search engines and assistants link to)
    try { const pre = new URLSearchParams(location.search).get("q"); if (pre) { q.value = pre.slice(0, 80); q.dispatchEvent(new Event("input")); } } catch (e) {}
  }

  /* hub: region tabs (every panel shows when scripts are off) */
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  if (tabs.length) {
    const show = t => { tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).classList.toggle("off", !on); }); };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => { show(t); track("guides_region", { region: t.id }); });
      t.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n); } });
    });
    document.body.classList.add("tabbed"); show(tabs[0]);
  }

  /* embeddable checklist */
  document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
    const ta = b.parentElement.querySelector("textarea"); ta.select();
    const done = () => { b.textContent = zh ? "已复制" : "Copied"; track("embed_copied"); };
    (navigator.clipboard ? navigator.clipboard.writeText(ta.value).then(done, () => { document.execCommand("copy"); done(); }) : (document.execCommand("copy"), done()));
  }));

  /* real counts: one view per visitor per day and one helpful vote per visitor, counted by page_hit() in Supabase.
     The button shows on every page; the counts show only once they mean something (a page reading "1 view" looks
     unread), so a guide shows its views from 500 and its helpful votes from 10. */
  const STATS = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/rpc/page_hit", SKEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const VIEWS_MIN = 500, HELPFUL_MIN = 10, path = location.pathname.toLowerCase();
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  // a page the browser built ahead of a click counts once it's opened (scripts/fast-site.mjs)
  const opened = () => document.prerendering ? new Promise(r => document.addEventListener("prerenderingchange", r, { once: true })) : Promise.resolve();
  const hit = (view, helpful) => opened().then(() => fetch(STATS, { method: "POST", headers: { apikey: SKEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_path: path, p_view: view, p_helpful: helpful }) })).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const fmt = n => n.toLocaleString(zh ? "zh-CN" : "en-US");
  const box = document.querySelector("[data-helpful]");
  if (path.startsWith("/guides/")) {
    const day = String(Math.floor(Date.now() / 864e5)), seen = get("pv:" + path) === day, voted = !!get("ph:" + path);
    // the button is on every page from the start; the counts fill in as soon as they're read
    const btn = box && box.querySelector(".hbtn"), out = box && box.querySelector(".hcount");
    const show = n => { if (out) out.textContent = n >= HELPFUL_MIN ? (zh ? fmt(n) + " 人觉得有帮助" : fmt(n) + (n === 1 ? " person found this helpful" : " people found this helpful")) : ""; };
    const thanks = () => { btn.disabled = true; btn.textContent = zh ? "谢谢反馈" : "Thanks for letting us know"; };
    if (box) {
      if (voted) thanks(); box.hidden = false;
      btn.addEventListener("click", () => {
        if (get("ph:" + path)) return;
        set("ph:" + path, "1"); thanks(); track("guides_helpful");
        hit(false, true).then(r => r && show(r.helpful));
      });
    }
    hit(!seen, false).then(s => {
      if (!s) return;
      set("pv:" + path, day);
      const meta = document.querySelector(".hero .meta");
      if (meta && s.views >= VIEWS_MIN && !WORLD) { const sp = document.createElement("span"); sp.textContent = zh ? fmt(s.views) + " 次浏览" : fmt(s.views) + (s.views === 1 ? " view" : " views"); meta.appendChild(sp); }
      show(s.helpful);
    });
  }

  /* the phone's floating button: only while neither the headline's own button nor the form it leads to is on screen */
  const dock = document.querySelector(".dock"), theirs = [...document.querySelectorAll("main a.btn, main button.btn, form[data-lead]")];
  if (dock) {
    if (!("IntersectionObserver" in window) || !theirs.length) dock.classList.add("on");
    else { const seen = new Set(), o = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? "add" : "delete"](e.target)); dock.classList.toggle("on", !seen.size); }); theirs.forEach(x => o.observe(x)); }
  }

  /* the plan in one press (2026-12-24): where and what this page is about go to the app, which shows the plan with no account
     and asks for whichever of the two the page doesn't know. The button led to a form here, then to a password. */
  // "Have Odelia file it", pressed beside this form as they filled it in (/plan?form=, src/site/plan.ts), comes back here: the request box has the name,
  // the address and the email they typed, for them to send, and an account opened from it has the rest of their answers
  let brought = null; try { const x = JSON.parse(sessionStorage.getItem("placetta-ask") || "null"); sessionStorage.removeItem("placetta-ask"); if (x && x.at > Date.now() - 36e5) brought = x; } catch (e) { /* they type it here */ }
  const hand = x => { if (WORLD) set("placetta-speak", WORLD); set("placetta-handoff", JSON.stringify(Object.assign({ v: 1, at: Date.now(), email: "", company: "", market: "", near: "", sell: "", plang: zh ? "zh" : "en" }, brought && brought.forms ? { forms: brought.forms } : {}, x))); };
  document.addEventListener("click", e => { const a = e.target.closest("a[data-plan]"); if (a) hand({ market: a.dataset.plan, near: a.dataset.plan, sell: a.dataset.sell }); });

  /* the conversion */
  document.querySelectorAll("[data-track]").forEach(a => a.addEventListener("click", () => track("guides_cta", { where: a.dataset.track })));
  const SUPA = "https://esquxzcfsylffuijvzec.supabase.co", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const INDUSTRY = { "Milk tea": "fb", Coffee: "fb", Restaurant: "fb", "Bakery and desserts": "fb", Grocery: "fb", Retail: "retail" };
  /* An address one slip from a real one (gmail.con): asked about once, the right one a tap away (as site/landing.js mailSlip). */
  const mailSlip = v => {
    const m = /^(\S+)@([^\s@]+)$/.exec(v.trim()); if (!m) return "";
    const was = m[2].toLowerCase(), d = was.replace(/\.(con|cmo|ocm|comm|vom|xom|cim|coom)$/, ".com");
    const near = { gmail: "gmial gmai gmal gnail gamil gmaill gmil ggmail gmali gmsil", hotmail: "hotmial hotmal hotmai hotmaill hotmil homail", yahoo: "yaho yahooo yhoo", outlook: "outlok outloo outlookk otlook", icloud: "iclod icoud iclould" };
    const name = d.replace(/\.com$/, ""), fix = Object.keys(near).find(k => near[k].split(" ").includes(name)), to = fix ? fix + ".com" : d;
    return to === was ? "" : m[1] + "@" + to;
  };
  /* What a Chinese keyboard leaves in an address (lin＠qq。com) is put right without asking (as site/landing.js mailTidy). */
  const mailTidy = v => v.normalize("NFKC").replace(/[。｡]/g, ".").replace(/[，、]/g, ",").replace(/\s+/g, "").replace(/[.,;]+$/, "");
  /* The team hears of a request the minute it's saved (supabase/functions/intent, 2026-12-23): until then a lead from
     any of the guides sat in the table with nobody told. It sends the saved row's id, and the server reads the row. A
     visitor with Global Privacy Control or Do Not Track on sends the id alone: no session, no page. */
  const tell = row => {
    let quiet = true; try { quiet = !!navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1"; } catch (e) {}
    const s = quiet ? null : get("placetta-vid") || crypto.randomUUID(); if (s && !get("placetta-vid")) set("placetta-vid", s);
    fetch(SUPA + "/functions/v1/intent", { method: "POST", keepalive: true, headers: { "content-type": "application/json" },
      body: JSON.stringify(Object.assign({ lead: row.client_id }, s ? { s, sig: "plan_request_submitted", path: location.pathname, email: row.email } : {})) }).catch(() => {});
  };
  // a renewal date that has passed since the page was built comes off it, and what follows it takes its place that day
  { const t = new Date(), p = n => String(n).padStart(2, "0"), today = t.getFullYear() + "-" + p(t.getMonth() + 1) + "-" + p(t.getDate());
    document.querySelectorAll("[data-due]").forEach(x => { if (x.dataset.due < today) x.remove(); });
    document.querySelectorAll("[data-from]").forEach(x => { if (x.dataset.from <= today) x.hidden = false; }); }
  // a guide to one business in one city (/guides/los-angeles/milk-tea-shop.html): someone who has read what it takes can
  // have it done from here, without the form. The pay page opens on this store (site/start.js). The guides in the other
  // languages are published in them, so the line is only on the ones this file has words for
  document.querySelectorAll('form[data-lead] input[name="business"]').forEach(b => {
    const [city, kind] = location.pathname.replace(/\.html$/, "").split("/").slice(-2), btn = b.form.querySelector("button[type=submit]");
    if (WORLD || !btn || !b.value || b.value !== kind || b.form.dataset.file) return;
    const p = document.createElement("p"), a = document.createElement("a");
    p.className = "cv-now"; a.href = "/start?kind=" + encodeURIComponent(kind) + "&city=" + encodeURIComponent(city) + "&lang=" + (zh ? "zh" : "en") + (/^\/guides\/zh-hant\//.test(location.pathname) ? "#script=hant" : ""); a.dataset.track = "guide_start"; a.textContent = zh ? "或直接交给 Odelia 办理" : "Or have Odelia file them now";
    p.append(a); btn.after(p);
  });
  document.querySelectorAll("form[data-lead]").forEach(form => {
    let started = false, seen = "";
    if (brought) { for (const k of ["company", "address", "email"]) { const e = form.elements[k]; if (e && !e.value && brought[k]) e.value = String(brought[k]).slice(0, e.maxLength > 0 ? e.maxLength : 200); } started = true; track("lead_brought"); }
    form.addEventListener("input", () => { if (!started) { started = true; track("lead_form_start"); } }, { once: false });
    form.addEventListener("submit", e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form)), err = form.querySelector(".cv-err");
      const email = mailTidy(String(f.email || "")), company = String(f.company || "").trim();
      const addr = String(f.address || "").trim(), city = String(f.city || "").trim();
      const market = (addr && city && !addr.toLowerCase().includes(city.toLowerCase()) ? addr + ", " + city : addr || city).slice(0, 200);
      const plan = () => hand({ email, company, market: addr || form.dataset.near || city, near: form.dataset.near || "", sell: form.dataset.say || f.sell || "" });
      // the plan needs no email; with one, the team hears of it and can help
      if (!email && !form.elements.email.required) { plan(); track("plan_opened", { where: "form", business: f.business, city: f.city }); location.href = "/app/"; return; }
      const bad = !company && form.elements.company ? (form.dataset.errCompany || (zh ? "请填写品牌或公司名称。" : "Add your brand or company name.")) : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? (form.dataset.errEmail || (zh ? "请填写有效的邮箱。" : "Enter a valid email address.")) : "";
      if (bad) { err.textContent = bad; err.hidden = false; return; }
      const slip = seen === email ? "" : mailSlip(email);
      if (slip) {
        seen = email; err.textContent = zh ? "您要填的是 " : WORLD ? "" : "Did you mean ";
        const b = document.createElement("button"); b.type = "button"; b.className = "cv-fix"; b.textContent = slip;
        b.addEventListener("click", () => { form.elements.email.value = slip; err.hidden = true; form.requestSubmit(); });
        err.append(b, zh ? " 吗？" : "?"); err.hidden = false; track("lead_email_slip"); return;
      }
      err.hidden = true;
      const p = new URLSearchParams(location.search), utm = {};
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].forEach(k => { if (p.get(k)) utm[k] = p.get(k).slice(0, 200); });
      const row = { client_id: crypto.randomUUID(), source: "guides", page_lang: zh ? "zh" : WORLD ? LANG : "en", preferred_language: zh ? "zh" : WORLD || "en", market, industry: INDUSTRY[f.sell] || (f.sell ? "other" : null),
        contact_method: "email", email: email.slice(0, 320), company: company.slice(0, 300) || null, answers: Object.assign({ business: f.business || null, sell: f.sell || null, city: f.city || null, address: f.address || null },
          form.dataset.file ? { file: form.dataset.file, name: form.dataset.name || null, need: f.need || (form.dataset.file === "renewal" ? "renewal" : "new") } : {}), utm,
        page_url: (location.origin + location.pathname).slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) };
      const btn = form.querySelector("button[type=submit]"); btn.disabled = true;
      plan();
      // a request for one filing says what happens next right here: the app would ask for a plan before it files anything.
      // It says so only once the row is in; if it can't be saved, the form stays as typed and says that instead
      const file = !!form.dataset.file, go = () => { location.href = "/app/"; };
      const done = () => {
        const box = document.createElement("div"), h = document.createElement("h3"), p = document.createElement("p"), a = document.createElement("a");
        box.className = "cv-form cv-done"; box.setAttribute("role", "status"); box.tabIndex = -1;
        h.textContent = form.dataset.doneH; p.textContent = form.dataset.doneP.replace("{email}", email); a.href = "/app/"; a.textContent = form.dataset.doneA;
        box.append(h, p, a); form.replaceWith(box); box.focus({ preventScroll: true });
        if (dock) dock.remove();
      };
      const failed = () => { btn.disabled = false; err.hidden = false;
        err.textContent = form.dataset.errSave || (zh ? "没有保存成功，请再试一次，或写信到 support@placetta.com。" : "That didn't save. Try again, or write to support@placetta.com."); };
      track("lead_submitted", { business: f.business, city: f.city, file: form.dataset.file || null });
      fetch(SUPA + "/rest/v1/plan_requests", { method: "POST", keepalive: true, headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) })
        .then(r => { track(r.ok ? "lead_saved" : "lead_save_failed", { status: r.status }); if (r.ok) tell(row); if (file) (r.ok ? done : failed)(); }, () => { track("lead_save_failed", { status: 0 }); if (file) failed(); })
        .finally(() => { if (!file) go(); });
      if (!file) setTimeout(go, 1500);
    });
  });
})();
