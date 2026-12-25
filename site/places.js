/* The little places at the top of /government, /universities and /nonprofits, and what the three pages share.
   A place is a picture (site/img/places, drawn by scripts/art/places) whose signs were left blank: this file writes the
   visitor's own words on them, at the angle the sign stands, and lays papers in the air around it. The pictures of one
   kind were drawn from one camera, so changing what somebody is starting changes the stall and nothing else moves.
   Also here: a box that finds a place as it is typed, the row a request is kept in, and the words of the page's script
   (Simplified or Traditional). Nothing is sent anywhere until somebody presses a button that says so. */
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
  /* a form of the page's own kind: checked here, sent as one row, its answer said beside the button */
  P.form = (f, source, row, done) => {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]"), say = (k, bad) => { st.textContent = P.to(f.dataset[k] || ""); st.classList.toggle("bad", !!bad); };
    const val = n => String(f.elements[n] && f.elements[n].value || "").trim().slice(0, n === "note" ? 2000 : 300), all = n => [...f.querySelectorAll(`input[name="${n}"]:checked`)].map(x => x.value);
    f.addEventListener("submit", async e => {
      e.preventDefault(); f.classList.add("tried");
      if (!f.checkValidity()) { say("bad", true); const x = f.querySelector(":invalid"); if (x) x.focus(); return; }
      btn.disabled = true; say("sending");
      try { await P.send(Object.assign({ source, industry: source, email: val("email") }, row(val, all))); f.reset(); f.classList.remove("tried"); say("ok"); P.track(source + "_request"); if (done) done(); } catch { say("err", true); }
      btn.disabled = false;
    });
  };

  /* ---- a place ---- */
  // where each picture's sign is, in percents of the picture: top left, top right, bottom right, bottom left (scripts/art/places)
  const SIGN = { hall: [600, 175, [[8.159, 61.4], [31.712, 65.6], [31.886, 74.486], [8.53, 70.076]]], campus: [600, 118, [[17.167, 42.477], [40.803, 46.486], [40.871, 52.432], [17.371, 48.252]]],
    "campus-truck": [600, 118, [[17.235, 44.342], [40.826, 48.405], [40.894, 54.333], [17.432, 50.099]]], house: [600, 160, [[47.421, 61.859], [74.015, 68.165], [73.812, 79.059], [47.451, 72.459]]] };
  // the one drawing that takes a flat box to four points: the sign stands at an angle, and so do the words
  const quad = (w, h, p) => { const [[a, b], [c, d], [e, f], [g, i]] = p, x1 = c - e, x2 = g - e, x3 = a - c + e - g, y1 = d - f, y2 = i - f, y3 = b - d + f - i, k = x1 * y2 - x2 * y1, G = (x3 * y2 - x2 * y3) / k, H = (x1 * y3 - x3 * y1) / k;
    return [(c - a + G * c) / w, (d - b + G * d) / w, 0, G / w, (g - a + H * g) / h, (i - b + H * i) / h, 0, H / h, 0, 0, 1, 0, a, b, 0, 1]; };
  P.signOf = (kind, w, h) => { const s = SIGN[kind] || SIGN[kind.split("-")[0]]; return { w: s[0], h: s[1], at: s[2].map(([x, y]) => [x / 100 * w, y / 100 * h]) }; };
  P.scene = fig => {
    const box = fig.querySelector(".sc-box"), img = box.querySelector(".sc-img"), sign = box.querySelector(".sc-sign"), big = sign.querySelector("b"), small = sign.querySelector("small"), papers = box.querySelector(".sc-papers"); let kind = fig.dataset.scene, want = kind;
    const lay = () => { const s = P.signOf(kind, box.clientWidth, box.clientHeight); if (!box.clientWidth) return; sign.style.width = s.w + "px"; sign.style.height = s.h + "px"; sign.style.transform = `matrix3d(${quad(s.w, s.h, s.at).map(v => +v.toFixed(7)).join(",")})`; sign.classList.add("on"); };
    // as large as the sign takes, in one line; a long name gets smaller, never cut
    const fit = () => { const s = SIGN[kind] || SIGN[kind.split("-")[0]], room = s[0] * .92, top = small && small.textContent ? s[1] * .5 : s[1] * .62; big.style.fontSize = top + "px"; const w = big.scrollWidth; if (w > room) big.style.fontSize = Math.max(18, top * room / w) + "px"; };
    new ResizeObserver(lay).observe(box); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    fig.classList.add("sc-on");
    return {
      name(t, sub) { if (big.textContent === t && (!small || small.textContent === (sub || ""))) return; big.textContent = t; if (small) small.textContent = sub || ""; fit(); lay(); if (!calm()) { big.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.9,.3,1.2)" }); } },
      papers(list) { const k = list.map(x => x.join("|")).join("||"); if (papers._k === k) return; papers._k = k;
        papers.innerHTML = list.map(([t, a], i) => `<li style="--i:${i}"><b>${P.esc(t)}</b><span>${P.esc(a)}</span><img src="/img/places/check.webp" alt="" width="64" height="64" decoding="async"></li>`).join(""); },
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
    inp.addEventListener("blur", () => { clearTimeout(leaving); leaving = setTimeout(close, 120); }); // a press on a row comes first, and coming straight back keeps the list x.addEventListener("click", () => { inp.value = ""; inp._set = false; x.hidden = true; inp.focus(); });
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
    { const s = P.signOf(o.kind, w, h), [a, b, , d] = s.at; x.save(); x.transform((b[0] - a[0]) / s.w, (b[1] - a[1]) / s.w, (d[0] - a[0]) / s.h, (d[1] - a[1]) / s.h, px + a[0], py + a[1]); let z = s.h * .6; do { x.font = `600 ${z}px ${serif}`; } while (x.measureText(o.name).width > s.w * .92 && (z -= 2) > 20); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(o.name, s.w / 2, s.h * .53); x.restore(); }
    const qr = window.plQr(o.url), n = qr.length, q = 148, bx = 84, by = H - 84 - q, u = q / n; x.fillStyle = "#141413"; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr[r][k]) x.fillRect(bx + k * u, by + r * u, u + .4, u + .4);
    x.textAlign = "left"; x.textBaseline = "alphabetic"; let fs = 38; do { x.font = `400 ${fs}px ${serif}`; } while (x.measureText(o.line).width > W - bx * 2 - q - 40 && (fs -= 2) > 22); x.fillStyle = "#141413"; x.fillText(o.line, bx + q + 40, by + 66); x.font = `500 26px ${sans}`; x.fillStyle = "#5E5D59"; x.fillText(o.foot, bx + q + 40, by + 112);
    return new Promise(r => c.toBlob(r, "image/png"));
  };

  /* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
  const mail = e => { if (!e.target || e.target.type !== "email") return; document.removeEventListener("focusin", mail); P.script("/email-check.js").catch(() => { /* the box works without it */ }); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement });
})();
