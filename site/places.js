/* The little places at the top of /government, /universities and /nonprofits, and what the three pages share.
   A place is a picture (site/img/places, an architect's model photographed by scripts/art/model) whose signs were left blank: this file writes the
   visitor's own words on them, at the angle the sign stands, and lays papers in the air around it. The pictures of one
   kind were drawn from one camera, so changing what somebody is starting changes the stall and nothing else moves.
   Also here: a box that finds a place as it is typed, the letter each page ends with and the row a request is kept
   in, and the words of the page's script (Simplified or Traditional). Nothing is sent anywhere until somebody presses a button that says so. */
(() => {
  const P = window.plPlaces = {};
  P.esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  P.zh = () => (document.documentElement.lang || "").startsWith("zh");
  P.to = t => { const h = window.PlacettaHant; try { return h && h.on && h.on() ? h.to(t) : t; } catch { return t; } };
  P.here = () => document.querySelector(`article[data-block="${P.zh() ? "zh" : "en"}"]`) || document;
  P.day = d => new Date(d + "T12:00:00Z").toLocaleDateString(P.zh() ? "zh-CN" : "en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  P.track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, lang: document.documentElement.lang, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };
  P.onLang = f => new MutationObserver(f).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ---- a request: one row in Placetta's database (public.plan_requests). The key can only add rows; row-level security
     blocks reading, editing and deleting. ---- */
  const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/plan_requests", TELL = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/intent", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  P.send = async row => {
    const id = uuid(), r = await fetch(URL_, { method: "POST", keepalive: true, headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(Object.assign({ client_id: id, page_lang: P.zh() ? "zh" : "en", contact_method: "email", page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300) }, row)) });
    if (!r.ok && r.status !== 409) throw new Error(String(r.status));
    // the team is told that somebody asked to be written to: the row's id and nothing else (supabase/functions/intent)
    fetch(TELL, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: id }) }).catch(() => { /* the row is kept either way */ });
  };
  /* ---- the letter every one of these pages ends with: one sentence, its blanks, and a choice (site/book.css) ----
     The blanks are ordinary boxes and the choices ordinary radio buttons, so a keyboard, a screen reader and the browser's own
     autofill work as they do anywhere. A choice that's pressed goes into the sentence; the name typed heads the paper; sent,
     it is stamped with the day and says what happens next. o: { source, row(val, pick), typed(name, value), done() } */
  P.book = (f, o) => {
    const q = (s, r = f) => r.querySelector(s), st = q(".bk-st"), btn = q("button[type=submit]"), say = (k, bad) => { st.textContent = P.to(k ? f.dataset[k] || "" : ""); st.classList.toggle("bad", !!bad); };
    const val = n => String(f.elements[n] && f.elements[n].value || "").trim().slice(0, n === "note" ? 2000 : 300), pick = () => q(".bk-tray input:checked"), blank = q(".bk-pick"), head = q("[data-head]"), pen = document.createElement("canvas").getContext("2d"); let begun = false;
    // a blank runs to the margin. Words too long for it get a line of their own, then get smaller, and are never cut; while one
    // is being typed in it stays at 16px or more, the size under which an iPhone zooms the whole page
    const size = i => { const b = i.closest(".bk-b"); if (!b) return; const nb = b.parentElement, live = i === document.activeElement; b.classList.toggle("on", !!i.value); nb.classList.remove("own"); i.style.fontSize = "";
      const c = getComputedStyle(i), px = parseFloat(c.fontSize); pen.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const need = pen.measureText(i.value || i.placeholder).width, part = () => (i.clientWidth - px * .5) / need; let r = part(); if (!(r > 0) || r >= 1) return;
      if (r * px < 18) { nb.classList.add("own"); r = part(); if (r >= 1) return; }
      // the estimate is only where to begin: a canvas can choose another font than the blank does, so the blank itself is asked,
      // from a little above the estimate down to the smallest size there is (9px, or 16px while it is typed in)
      const floor = (live ? 16 : 9) / px, low = Math.max(floor, r), cut = () => i.scrollWidth > i.clientWidth; let k = i.value ? Math.min(1, low * 1.3) : low; do { i.style.fontSize = k.toFixed(3) + "em"; if (!cut()) break; k *= .95; } while (k > floor); if (cut()) i.style.fontSize = floor.toFixed(3) + "em"; };
    const boxes = [...f.querySelectorAll(".bk-b input")], all = () => boxes.forEach(size);
    const start = () => { if (!begun) { begun = true; P.track("book_start", { page: o.source }); } };
    boxes.forEach(i => { i.addEventListener("input", () => { i._own = !!i.value; start(); say(""); if (o.typed) o.typed(i.name, i.value.trim()); i.closest(".bk-b").classList.remove("miss"); size(i); }); for (const e of ["change", "focus", "blur"]) i.addEventListener(e, () => size(i)); });
    new ResizeObserver(all).observe(q(".bk-s")); if (document.fonts && document.fonts.ready) { document.fonts.ready.then(all); if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", all); }
    // whose paper it is: the name being written, and today's date as a letter has it
    const day = () => new Date().toLocaleDateString(P.zh() ? "zh-CN" : "en-US", { year: "numeric", month: "long", day: "numeric" }), paper = () => { const n = boxes.find(i => i.type !== "email"), v = n ? n.value.trim() : ""; if (head) { head.textContent = v || P.to(head.dataset.was); head.classList.toggle("yet", !v); } const d = q("[data-today]"); if (d) d.textContent = day(); };
    // a choice is written into the sentence
    const put = r => { const t = r.parentElement.querySelector("b").textContent; blank.innerHTML = `<span>${P.esc(P.to(r.dataset.say || t))}</span>`; blank.parentElement.classList.add("on"); blank.parentElement.classList.remove("miss"); f.classList.add("picked"); const more = q(".bk-more"); if (more) more.hidden = r.value !== more.dataset.for; };
    // Enter goes on to the next blank, and sends only once there is none; after a choice the next blank is ready to type in, except on a phone, whose keyboard would cover it
    const next = () => boxes.find(i => !i.closest("[hidden]") && !i.checkValidity());
    boxes.forEach(i => i.addEventListener("keydown", e => { if (e.key !== "Enter" || e.isComposing) return; const n = next() || (pick() ? null : q(".bk-tray input")); if (n && n !== i) { e.preventDefault(); n.focus(); } }));
    f.querySelectorAll(".bk-tray input").forEach(r => r.addEventListener("change", () => { start(); say(""); put(r); const n = next(); if (n && matchMedia("(pointer:fine)").matches && f.matches(":active, :has(:hover)")) n.focus({ preventScroll: true }); P.track("book_pick", { page: o.source, pick: r.value }); if (o.pick) o.pick(r.value); }));
    blank.addEventListener("click", () => { const r = pick() || q(".bk-tray input"); r.focus(); q(".bk-tray").scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); });
    f.addEventListener("submit", async e => {
      e.preventDefault(); const miss = boxes.filter(i => !i.closest("[hidden]") && !i.checkValidity()).map(i => i.closest(".bk-b")); if (!pick()) miss.push(blank.parentElement); f.querySelectorAll(".bk-b").forEach(b => b.classList.toggle("miss", miss.includes(b)));
      if (miss.length) { say("bad", true); const first = [...f.querySelectorAll(".bk-b")].find(b => miss.includes(b)); (q("input", first) || q(".bk-tray input")).focus(); return; }
      btn.disabled = true; say("sending"); const email = val("email");
      try { await P.send(Object.assign({ source: o.source, industry: o.source, email }, o.row(val, pick().value))); } catch { say("err", true); btn.disabled = false; return; }
      P.track(o.source + "_request", { pick: pick().value }); say(""); btn.disabled = false; q("[data-to]").textContent = email; const st = q("[data-stamp]"); if (st) st.textContent = P.zh() ? day() : new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }); boxes.forEach(i => { i.readOnly = true; }); blank.disabled = true; f.classList.add("sent"); const end = q(".bk-end"); end.hidden = false; end.focus({ preventScroll: true }); end.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); if (o.done) o.done();
    });
    q("[data-again]").addEventListener("click", () => { f.classList.remove("sent"); q(".bk-end").hidden = true; boxes.forEach(i => { i.readOnly = false; }); blank.disabled = false; boxes[0].focus({ preventScroll: true }); });
    boxes.forEach(i => i.addEventListener("input", paper)); P.onLang(paper); paper(); all();
    return { set(n, v) { const i = f.elements[n]; if (!i || i._own && i.value) return; i.value = v; size(i); paper(); }, pick(v) { const r = q(`.bk-tray input[value="${v}"]`); if (r) { r.checked = true; put(r); } }, size: all };
  };

  /* ---- a place ---- */
  const OK = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // where each picture's sign is, in percents of the picture: top left, top right, bottom right, bottom left (scripts/art/model/model.py prints them)
  const SIGN = { hall: [600, 184, [[25.56, 75.59], [47.71, 72.19], [47.72, 79.05], [25.71, 82.58]]], campus: [600, 114, [[31.18, 51.65], [53.28, 48.42], [53.26, 53.36], [31.26, 56.69]]],
    "campus-truck": [600, 116, [[31.96, 55.4], [52.49, 52.31], [52.48, 57.19], [32.03, 60.37]]], house: [600, 150, [[13.25, 38.33], [38.14, 34.22], [38.2, 41.74], [13.45, 46.02]]], shop: [600, 106, [[35.55, 19.53], [63.8, 14.2], [63.74, 20.28], [35.61, 25.8]]] };
  // City Hall's pole is bare in the picture: the cloth is drawn here, the country's the office is in (scripts/art/model/model.py prints its corners)
  const FLAG = { hall: [[51.47, 11.43], [62.09, 10.04], [61.99, 18.78], [51.45, 20.3]] };
  // a flat box laid on four points of a picture: the sign stands at an angle, and so do the words. Turned and leaned, never bent in depth: the
  // four are a pixel from straight, and an engine that draws without depth puts the end of a long name on the wall. An Arabic page is turned
  // around, stylesheets and all (site/locale.js), and a picture isn't, so the corner it is measured from is set here, where nothing turns it
  const lean = (w, h, [a, b, c, d]) => { const u = [0, 1].map(k => (b[k] + c[k] - a[k] - d[k]) / 2 / w), v = [0, 1].map(k => (c[k] + d[k] - a[k] - b[k]) / 2 / h), o = [0, 1].map(k => (a[k] + b[k] + c[k] + d[k]) / 4 - u[k] * w / 2 - v[k] * h / 2); return [...u, ...v, ...o]; }, quad = (w, h, at) => `matrix(${lean(w, h, at).map(n => +n.toFixed(5)).join()})`;
  const corner = e => Object.assign(e.style, { left: "0", right: "auto", top: "0", transformOrigin: "0 0" });
  P.signOf = (kind, w, h) => { const s = SIGN[kind] || SIGN[kind.split("-")[0]]; return { w: s[0], h: s[1], at: s[2].map(([x, y]) => [x / 100 * w, y / 100 * h]) }; };
  /* the words on a sign, painted in the sign's own measure (x is a canvas already turned to lie on it): raised letters, lit from above, as
     large as the board takes. A long name goes on two lines before it goes small. On the page and in the picture that is saved (P.poster) */
  P.words = (x, s, name, sub, serif, sans) => {
    const room = s.w * .9, wide = (t, z) => { x.font = `500 ${z}px ${serif}`; return x.measureText(t).width; }, fits = (t, z) => { const w = wide(t, z); return w > room ? z * room / w : z; }, one = fits(name, s.h * (sub ? .5 : .6));
    let lines = [name], z = one; const cut = /\s/.test(name) ? [...name.matchAll(/\s+/g)].map(m => [name.slice(0, m.index), name.slice(m.index + m[0].length)]) : /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(name) && name.length > 7 ? [[name.slice(0, Math.ceil(name.length / 2)), name.slice(Math.ceil(name.length / 2))]] : [];
    const best = cut.map(two => [Math.max(...two.map(q => wide(q, 40))), two]).sort((a, b) => a[0] - b[0])[0]; if (best) { const t = Math.min(...best[1].map(q => fits(q, s.h * (sub ? .32 : .40)))); if (t > z * 1.12) { z = t; lines = best[1]; } }   // cut where the two halves come out nearest
    const step = z * 1.04, low = sub ? s.h * .185 : 0, all = lines.length * step + (sub ? low * 1.3 : 0); let y = (s.h - all) / 2 + step * .5; x.textAlign = "center"; x.textBaseline = "alphabetic"; let widest = 0;
    for (const t of lines) { widest = Math.max(widest, wide(t, z)); const m = x.measureText("H"), up = m.actualBoundingBoxAscent || z * .66, base = y + up * .5, g = x.createLinearGradient(0, base - up, 0, base); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#E3E0D6"); x.fillStyle = "rgba(2,9,28,.55)"; x.fillText(t, s.w / 2 + z * .022, base + z * .05); x.fillStyle = g; x.fillText(t, s.w / 2, base); y += step; }
    if (sub) { let q = low; x.font = `500 ${q}px ${sans}`; const w = x.measureText(sub).width; if (w > room) { q *= room / w; x.font = `500 ${q}px ${sans}`; } x.fillStyle = "#BFD3F2"; x.fillText(sub, s.w / 2, y - step * .5 + low * .95); }
    return { size: z, lines: lines.length, wide: widest / s.w, high: all / s.h };
  };
  /* a flag in a light wind. cc: the country's two letters, "" for a bare pole. The cloth is painted a strip at a time, each a little
     higher or lower than the last, darker where it turns away. It hangs still for somebody who asked for no motion, and stops off screen */
  const cloth = (box, at) => {
    const W = 240, H = 160, M = 34, cv = document.createElement("canvas"), g = cv.getContext("2d"); let im = null, now = null, open = 0, from = 0, seen = false, ticking = 0;
    cv.className = "sc-flag"; cv.width = W + 24; cv.height = H + M * 2; cv.setAttribute("aria-hidden", "true"); corner(cv); box.append(cv);
    const lay = () => { const w = box.clientWidth, h = box.clientHeight, q = at.map(([x, y]) => [x / 100 * w, y / 100 * h]), up = (a, b, k) => [a[0] + (a[0] - b[0]) * k, a[1] + (a[1] - b[1]) * k], k = M / H, r = 24 / W, a = up(q[0], q[3], k), d = up(q[3], q[0], k), b = up(q[1], q[2], k), c = up(q[2], q[1], k);
      cv.style.transform = quad(cv.width, cv.height, [a, up(b, a, r), up(c, d, r), d]); };
    const paint = t => { g.clearRect(0, 0, cv.width, cv.height); if (!im || open <= 0) return; const n = Math.max(1, Math.round(W * open)), s = t / 1000;
      for (let x = 0; x < n; x += 2) { const u = x / W, a = 11 * Math.pow(u, .72), p = u * 7.4 - s * 3.1, y = M + a * Math.sin(p) + 5 * u * u, turn = Math.cos(p) * Math.pow(u, .5); g.drawImage(im, u * im.width, 0, im.width * 2 / W + .6, im.height, x, y, 2.6, H);
        g.fillStyle = turn > 0 ? `rgba(12,18,40,${(turn * .20).toFixed(3)})` : `rgba(255,255,255,${(-turn * .16).toFixed(3)})`; g.fillRect(x, y, 2.6, H); }
      // a hem, so a white cloth has an edge on a white page
      const edge = (x, d) => { const u = x / W, a = 11 * Math.pow(u, .72); return M + a * Math.sin(u * 7.4 - s * 3.1) + 5 * u * u + d; }; g.strokeStyle = "rgba(20,24,36,.20)"; g.lineWidth = 1.2; g.beginPath(); for (let x = 0; x <= n; x += 6) g[x ? "lineTo" : "moveTo"](x, edge(x, 0)); g.lineTo(n, edge(n, H)); for (let x = n; x >= 0; x -= 6) g.lineTo(x, edge(x, H)); g.stroke(); };
    const tick = t => { if (!seen) { ticking = 0; return; } if (from) { const k = Math.min(1, (t - from) / 620); open = 1 - Math.pow(1 - k, 3); if (k === 1) from = 0; } paint(t); ticking = requestAnimationFrame(tick); };
    const go = () => { if (calm()) { open = im ? 1 : 0; paint(900); } else if (seen && !ticking) ticking = requestAnimationFrame(tick); };
    new ResizeObserver(lay).observe(box); new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; go(); }).observe(box); lay();
    return cc => { if (cc === now) return; now = cc; box.dataset.flag = cc; if (!cc) { im = null; go(); paint(0); return; } const i = new Image(); i.src = `/img/flags/s/${cc}.webp`; i.onload = () => { if (now !== cc) return; im = i; from = performance.now(); open = 0; go(); }; i.onerror = () => { if (now === cc) { im = null; paint(0); } }; };
  };
  // the country of a place somebody typed; the reader is fetched the first time one is (src/site/flag.ts)
  P.countryOf = async text => { try { await P.script("/flag.js"); return await window.plCountry(text); } catch { return ""; } };
  P.scene = fig => {
    const box = fig.querySelector(".sc-box"), img = box.querySelector(".sc-img"), sign = box.querySelector(".sc-sign"), big = sign.querySelector("b"), small = sign.querySelector("small"), papers = fig.querySelector(".sc-papers"); let kind = fig.dataset.scene, want = kind; corner(sign);
    /* The name is painted at the size it is seen, on a canvas over the board. As a 600px line of text shrunk to a sixth it was right in every
       browser here, and on an iPhone it wasn't (the founder, 2026-12-27: "coffee logo text visual is fucked up"): there the layer is drawn large
       first and shrunk after, and the thin strokes of the letters fall apart. The text itself stays in the page, unseen, where it was. */
    const ink = document.createElement("canvas"), g = ink.getContext("2d"); ink.className = "sc-ink"; ink.setAttribute("aria-hidden", "true"); sign.after(ink);
    const lay = () => { const W = box.clientWidth, H = box.clientHeight; if (!W) return; const s = P.signOf(kind, W, H); sign.style.width = s.w + "px"; sign.style.height = s.h + "px"; sign.style.transform = quad(s.w, s.h, s.at); sign.classList.add("on");
      const k = Math.min(3, Math.max(1, window.devicePixelRatio || 1)), xs = s.at.map(p => p[0]), ys = s.at.map(p => p[1]), l = Math.floor(Math.min(...xs)) - 1, t = Math.floor(Math.min(...ys)) - 1, w = Math.ceil(Math.max(...xs)) + 1 - l, h = Math.ceil(Math.max(...ys)) + 1 - t, m = lean(s.w, s.h, s.at);
      ink.width = Math.round(w * k); ink.height = Math.round(h * k); Object.assign(ink.style, { left: l + "px", right: "auto", top: t + "px", width: w + "px", height: h + "px" }); g.setTransform(m[0] * k, m[1] * k, m[2] * k, m[3] * k, (m[4] - l) * k, (m[5] - t) * k);
      const of = e => getComputedStyle(e).fontFamily; ink._is = big.textContent.trim() ? P.words(g, s, big.textContent.trim(), small ? small.textContent.trim() : "", of(big), of(small || sign)) : null; };
    // as large as the sign takes, in one line; a long name gets smaller, never cut
    const fit = () => { const s = SIGN[kind] || SIGN[kind.split("-")[0]], room = s[0] * .92, top = small && small.textContent ? s[1] * .5 : s[1] * .62; big.style.fontSize = top + "px"; const w = big.scrollWidth; if (w > room) big.style.fontSize = Math.max(18, top * room / w) + "px"; lay(); };
    new ResizeObserver(lay).observe(box); addEventListener("resize", lay, { passive: true }); new MutationObserver(lay).observe(sign, { childList: true, characterData: true, subtree: true });
    if (document.fonts) { if (document.fonts.ready) document.fonts.ready.then(fit); if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fit); if (document.fonts.load) document.fonts.load('500 40px Newsreader', big.textContent || "A").then(fit, () => {}); }
    fig.classList.add("sc-on"); const fly = FLAG[kind] ? cloth(box, FLAG[kind]) : null;
    return {
      flag(cc) { if (fly) fly(cc); },
      name(t, sub) { if (big.textContent === t && (!small || small.textContent === (sub || ""))) return; big.textContent = t; if (small) small.textContent = sub || ""; fit(); lay(); if (!calm()) ink.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.9,.3,1.2)" }); },
      papers(list) { const k = list.map(x => x.join("|")).join("||"); if (papers._k === k) return; papers._k = k;
        papers.innerHTML = list.map(([t, a], i) => `<li style="--i:${i}">${OK}<b>${P.esc(t)}</b><span>${P.esc(a)}</span></li>`).join(""); },
      picture(next, alt) { if (next === want) return; want = next; const im = new Image(), src = "/img/places/" + next; im.srcset = `${src}-680.webp 680w, ${src}.webp 1320w`; im.sizes = img.sizes; im.src = src + ".webp"; im.decoding = "async";
        const show = () => { if (want !== next) return; const old = calm() ? null : img.cloneNode(); if (old) { old.className = "sc-img sc-old"; old.alt = ""; img.after(old); old.addEventListener("animationend", () => old.remove()); setTimeout(() => old.remove(), 900); } img.srcset = im.srcset; img.src = src + ".webp"; if (alt) img.alt = alt; kind = next; lay(); fit(); };
        (im.decode ? im.decode() : new Promise(r => { im.onload = r; })).then(show, show); },
      ahead(list) { list.forEach(n => { const im = new Image(); im.srcset = `/img/places/${n}-680.webp 680w, /img/places/${n}.webp 1320w`; im.sizes = img.sizes; im.src = `/img/places/${n}.webp`; }); },
    };
  };

  /* ---- a box that finds a place as it is typed: a combobox, by the keyboard, by touch and by voice ----
     o.items(): [{ id, t: its name, s: the state or country, n: a word at the right, k: other names }], in the order to
     offer them; o.first: how many to offer before anything is typed; o.free(text): a line for what isn't on the list;
     o.pick(item) */
  const flat = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f.'’]/g, "").replace(/[,\-/()|]+/g, " ").replace(/\s+/g, " ").trim();
  P.flat = flat;
  P.find = (items, text, n = 7) => { const q = flat(text); if (!q) return []; const parts = q.split(" ");
    return items.map((x, i) => { const t = flat(x.t), all = x._k || (x._k = flat([x.t, x.s, x.k].join(" "))), own = (x.k || "").split("|").map(flat);
      if (!parts.every(w => all.split(" ").some(y => y.startsWith(w)) || /[^\x00-\x7f]/.test(w) && all.includes(w))) return null;
      return [t === q || own.includes(q) ? 0 : t.startsWith(q) ? 1 : t.split(" ").some(w => w.startsWith(parts[0])) ? 2 : 3, i, x]; }).filter(Boolean).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).map(x => x[2]); };
  P.picker = (box, o) => {
    const inp = box.querySelector("input"), list = box.querySelector(".pk-list"), x = box.querySelector(".pk-x"); let shown = [], at = -1, open = false, leaving = 0;
    const close = () => { open = false; at = -1; list.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); };
    const mark = i => { at = i; [...list.children].forEach((li, j) => { const on = j === i; li.setAttribute("aria-selected", String(on)); if (on) { inp.setAttribute("aria-activedescendant", li.id); li.scrollIntoView({ block: "nearest" }); } }); if (i < 0) inp.removeAttribute("aria-activedescendant"); };
    const draw = async () => { const items = await o.items(), q = inp.value.trim(); if (document.activeElement !== inp) return; shown = q && !inp._set ? P.find(items, q) : items.slice(0, o.first || 6);
      if (o.free && q.length > 1 && !inp._set && !shown.some(y => flat(y.t) === flat(q))) { const f = o.free(q); if (f) shown = shown.concat(f); }
      list.innerHTML = shown.map((y, i) => `<li role="option" id="${list.id}-${i}" aria-selected="false"${y.free ? ' class="pk-free"' : ""}><b>${P.esc(P.to(y.t))}</b>${y.s ? `<span>${P.esc(P.to(y.s))}</span>` : ""}${y.n ? `<em>${P.esc(P.to(y.n))}</em>` : ""}</li>`).join("");
      open = shown.length > 0; list.hidden = !open; inp.setAttribute("aria-expanded", String(open)); mark(q && !inp._set && open ? 0 : -1); };
    const take = y => { if (!y) return; inp.value = P.to(y.label || y.t); inp._set = true; x.hidden = false; close(); inp.blur(); o.pick(y); };
    inp.addEventListener("focus", () => { clearTimeout(leaving); if (inp._set) inp.select(); draw(); });
    inp.addEventListener("input", () => { inp._set = false; x.hidden = !inp.value; draw(); });
    inp.addEventListener("keydown", e => { if (e.isComposing) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!open) return draw(); const n = shown.length; mark((at + (e.key === "ArrowDown" ? 1 : n - 1) + (at < 0 && e.key === "ArrowUp" ? 1 : 0)) % n); } else if (e.key === "Enter") { e.preventDefault(); if (open) take(shown[Math.max(0, at)]); } else if (e.key === "Escape") { if (open) { e.stopPropagation(); close(); } } });
    list.addEventListener("pointerdown", e => e.preventDefault()); // the press belongs to the row, not to leaving the box
    list.addEventListener("click", e => { const li = e.target.closest("li"); if (li) take(shown[[...list.children].indexOf(li)]); });
    inp.addEventListener("blur", () => { clearTimeout(leaving); leaving = setTimeout(close, 120); });  // a press on a row comes first, and coming straight back keeps the list
    x.addEventListener("click", () => { inp.value = ""; inp._set = false; x.hidden = true; inp.focus(); });
    return { set(t) { inp.value = t; inp._set = !!t; x.hidden = !t; }, take };
  };

  /* what the page says on a button that keeps or passes something on */
  P.copy = async (text, btn, said) => { try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;top:0;opacity:0"; document.body.append(t); t.select(); try { document.execCommand("copy"); } catch { /* nothing to copy with */ } t.remove(); }
    const was = btn._was || (btn._was = btn.innerHTML); btn.textContent = said; clearTimeout(btn._t); btn._t = setTimeout(() => { btn.innerHTML = was; btn._was = null; }, 2200); };
  P.save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 18e5); return a.href; };
  P.script = src => P.script[src] || (P.script[src] = new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = () => { P.script[src] = null; no(new Error(src)); }; document.head.append(s); }));
  P.json = src => P.json[src] || (P.json[src] = fetch(src).then(r => { if (!r.ok) throw new Error(src); return r.json(); }).catch(e => { P.json[src] = null; throw e; }));

  /* ---- the picture somebody keeps or sends: the place with their name on it, what it needs, and a code to the page ----
     o: { kind, name, big, lines: [], line, foot, url } */
  P.poster = async o => {
    const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), serif = P.zh() ? '"PingFang SC","Noto Sans SC",sans-serif' : 'Newsreader,"Iowan Old Style",Georgia,serif', sans = 'Inter,-apple-system,"PingFang SC","Noto Sans SC",system-ui,sans-serif';
    const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    await Promise.all([document.fonts.load(`400 80px ${serif}`, o.name + o.big), document.fonts.load(`500 30px ${sans}`, o.line)]).catch(() => { /* the system's own then */ });
    const [pic] = await Promise.all([load(`/img/places/${o.kind}.webp`), P.script("/qr.js")]);
    const text = (t, y, size, font, color, max, weight = 400) => { let s = size; do { x.font = `${weight} ${s}px ${font}`; } while (x.measureText(t).width > max && (s -= 2) > 18); x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillText(t, W / 2, y); };
    x.fillStyle = "#FAFAF8"; x.fillRect(0, 0, W, H); text(o.name, 150, 92, serif, "#141413", W - 120); text(o.big, 214, 36, sans, "#5E5D59", W - 140, 500);
    const w = 960, h = w * pic.naturalHeight / pic.naturalWidth, px = (W - w) / 2, py = 250 + Math.max(0, (858 - h) / 2); x.drawImage(pic, px, py, w, h);
    { const s = P.signOf(o.kind, w, h), [a, b, , d] = s.at; x.save(); x.transform((b[0] - a[0]) / s.w, (b[1] - a[1]) / s.w, (d[0] - a[0]) / s.h, (d[1] - a[1]) / s.h, px + a[0], py + a[1]); P.words(x, s, o.name, "", serif, sans); x.restore(); }
    const qr = window.plQr(o.url), n = qr.length, q = 148, bx = 84, by = H - 84 - q, u = q / n; x.fillStyle = "#141413"; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr[r][k]) x.fillRect(bx + k * u, by + r * u, u + .4, u + .4);
    x.textAlign = "left"; x.textBaseline = "alphabetic"; let fs = 38; do { x.font = `400 ${fs}px ${serif}`; } while (x.measureText(o.line).width > W - bx * 2 - q - 40 && (fs -= 2) > 22); x.fillStyle = "#141413"; x.fillText(o.line, bx + q + 40, by + 66); x.font = `500 26px ${sans}`; x.fillStyle = "#5E5D59"; x.fillText(o.foot, bx + q + 40, by + 112);
    return new Promise(r => c.toBlob(r, "image/png"));
  };

  /* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
  const mail = e => { if (!e.target || e.target.type !== "email" || !e.target.closest(".gv,.bk")) return; document.removeEventListener("focusin", mail); P.script("/email-check.js").catch(() => { /* the box works without it */ }); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement });
})();
