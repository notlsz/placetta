/* The home page's demonstration (the founder, 2026-12-26: "add the best 100,000x demo to landing page"): eight of the agencies'
   own forms, filled in for a tea shop in Los Angeles by the code that fills a customer's, at the speed it does it, and
   slowed down so that it can be seen. Nothing in it is acted: the pages are the agencies' (site/img/fill, made by `npm run
   seo:papers` from public/forms), each answer stands where src/forms/fill.ts writes it, and the clock is the one it was timed
   by (forms.json, "ms": each form's own milliseconds, `npm run seo:papers -- --time`). The visitor's store goes on all eight
   as they type it.

   One canvas. plFill.draw(ctx, w, h, dpr, film) paints any moment of the film at any size, which is how the film for social
   media is made too (scripts/film). Nothing is drawn while it is off screen or nothing moves; every size is clamped where
   it's computed (docs/LESSONS.md, canvas math). The words are in the page's own markup (scripts/seo/fill.mjs). */
(() => {
  // Keys are quoted so the catalog of the site's English (scripts/i18n-catalog.mjs) reads them for the other languages.
  const WORDS = {
    en: {
      "h": "Eight government forms<br><em>in {s} seconds.</em>",
      "sub": "A tea shop in Los Angeles, on the agencies' own pages. We slowed it down so you can see it.",
      "boxes": "boxes filled", "forms": "forms done", "clock": "seconds",
      "slow": "Slow motion", "real": "Real speed", "tag": "1/{n} speed", "back": "All eight",
      "name": "Put your store on all eight", "ph": "Your store's name", "go": "Fill out mine",
      "note": "Filled by the code that fills a customer's, timed on one server core. Sample answers. Nothing is sent until you say yes.",
      "aria": "Eight official forms for a tea shop in Los Angeles being filled in: {l}.",
    },
    zh: {
      "h": "八份政府表格，<br><em>{s} 秒填完。</em>",
      "sub": "洛杉矶的一家茶饮店，用的是各机构自己的表格。我们放慢了速度，好让您看清。",
      "boxes": "已填栏目", "forms": "已填表格", "clock": "秒",
      "slow": "慢动作", "real": "真实速度", "tag": "1/{n} 速度", "back": "全部八份",
      "name": "把您的店写上八份表格", "ph": "您的英文店名", "go": "填我的",
      "note": "由给客户填表的同一套程序填写，在一个服务器核心上计时。答案为示例。您点头之前，什么都不会提交。",
      "aria": "正在为洛杉矶一家茶饮店填写的八份官方表格：{l}。",
    },
  };
  // what each agency is called under its sheet: short, as people say it
  const WHO = { "ca-llc-1": ["State of California", "加州州务卿"], "irs-ss4": ["IRS", "国税局 IRS"], "ca-edd-de1": ["California EDD", "加州就业局"], "la-btrc": ["City of Los Angeles", "洛杉矶市"], "lac-plan-check": ["Los Angeles County", "洛杉矶县"], "lac-health-permit": ["LA County Health", "洛杉矶县卫生局"], "ca-llc-12": ["State of California", "加州州务卿"], "ca-ftb-3522": ["Franchise Tax Board", "加州税务委员会"] };
  const clamp = (v, a, b) => (v > a ? (v < b ? v : b) : a), mix = (a, b, k) => a + (b - a) * k, smooth = k => { const x = clamp(k, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
  const INK = "#1D43D8", PAGE = [612, 792], GAP = [84, 128], COLS = 4, PIC = "/img/fill/";

  /* ---- the film's clock: how many of the program's own milliseconds have passed at each second of the film */
  const CLOSE = 2.7, RAMP = 1.7, SLOW = .0085, FAST = .25;   // milliseconds of the program a millisecond of film: a hundredth and less, then a quarter
  let D = null, pics = [], near = null, lines = [], plan = null, name = "";
  const real = f => { const a = CLOSE * 1000 * SLOW; if (f <= CLOSE) return f * 1000 * SLOW; const u = Math.min(f - CLOSE, RAMP) / RAMP, ramp = RAMP * 1000 * (SLOW * u + (FAST - SLOW) * u * u / 2); return a + ramp + Math.max(0, f - CLOSE - RAMP) * 1000 * FAST; };
  const pace = f => (f <= CLOSE ? SLOW : f < CLOSE + RAMP ? mix(SLOW, FAST, (f - CLOSE) / RAMP) : FAST);
  const total = () => D.ms.reduce((a, b) => a + b, 0), LENGTH = () => { const left = total() - real(CLOSE + RAMP); return CLOSE + RAMP + left / 1000 / FAST; };
  const spot = i => [(i % COLS) * (PAGE[0] + GAP[0]), Math.floor(i / COLS) * (PAGE[1] + GAP[1])];
  /** Every answer, with the millisecond it is written at. */
  function lay() {
    let t = 0; plan = [];
    D.forms.forEach((f, i) => { const n = f.on.length; f.on.forEach((r, j) => { plan.push({ i, r, a: t + D.ms[i] * j / n, b: t + D.ms[i] * (j + 1) / n, end: r }); }); f._a = t; t += D.ms[i]; f._b = t; });
  }
  const said = r => (r[4] === "n" ? name || r[3] : r[4] === "l" ? (name ? name.replace(/[\s,]+(?:LLC|L\.L\.C\.)$/i, "") + " LLC" : r[3]) : r[3]);
  /** Where the box ends, for the pointer. */
  const tip = (g, p, part) => { const [ox, oy] = spot(p.i), r = p.r; if (typeof r[3] !== "string") return [ox + r[0] + r[2] * .7, oy + r[1] + r[3] * .6]; g.font = `500 ${r[2]}px Helvetica, Arial, sans-serif`; const s = said(r), w = r[6] ? r[5] * part : Math.min(r[5], g.measureText(s.slice(0, Math.ceil(s.length * part))).width); return [ox + r[0] + w + 1.5, oy + r[1] - r[2] * .3]; };

  function answer(g, p, part, glow) {
    const [ox, oy] = spot(p.i), r = p.r, mine = name && (r[4] === "n" || r[4] === "l");
    if (typeof r[3] !== "string") {
      const [x, y, w, h] = r; if (glow > 0) { g.fillStyle = `rgba(79,132,255,${(glow * .34).toFixed(3)})`; g.fillRect(ox + x - 3, oy + y - 3, w + 6, h + 6); }
      g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ox + x + w * .2, oy + y + h * .2); g.lineTo(ox + x + w * .8, oy + y + h * .8); g.moveTo(ox + x + w * .8, oy + y + h * .2); g.lineTo(ox + x + w * .2, oy + y + h * .8); g.stroke(); return;
    }
    const [x, y, size, , , wide, cells] = r, s = said(r);
    if (glow > 0) { g.fillStyle = `rgba(79,132,255,${(glow * .30).toFixed(3)})`; g.fillRect(ox + x - 2, oy + y - size, Math.min(wide, 300) + 4, size * 1.32); }
    g.fillStyle = INK;
    if (cells) { g.font = `500 ${size}px Helvetica, Arial, sans-serif`; g.textAlign = "center"; [...s].slice(0, Math.ceil(cells * part)).forEach((c, k) => g.fillText(c, ox + x + wide / cells * (k + .5), oy + y)); g.textAlign = "left"; return; }
    g.font = `500 ${size}px Helvetica, Arial, sans-serif`; let k = 1; if (mine) { const w = g.measureText(s).width; if (w > wide - 3) { k = Math.max(.45, (wide - 3) / w); g.font = `500 ${size * k}px Helvetica, Arial, sans-serif`; } }
    g.fillText(part < 1 ? s.slice(0, Math.ceil(s.length * part)) : s, ox + x, oy + y);
  }

  /** The camera. Overview: all eight, with room for what each agency is called; close: the first line of the first form. */
  const wide = (w, h, tags) => { const W = COLS * PAGE[0] + (COLS - 1) * GAP[0], H = 2 * PAGE[1] + GAP[1] + (tags ? 96 : 24), s = Math.max(.02, Math.min((w - 8) / W, (h - 8) / H)); return [W / 2, H / 2 - (tags ? 0 : 0), s]; };
  const tight = (w, h) => { const s = clamp(w / 352, .6, 2.75); return [20 + w / s / 2 - 6, 226 + Math.min(h / s / 2, 116), s]; };
  const between = (a, b, k) => { const s = Math.exp(mix(Math.log(a[2]), Math.log(b[2]), k)), z = Math.abs(a[2] - b[2]) < 1e-6 ? k : (1 / s - 1 / a[2]) / (1 / b[2] - 1 / a[2]); return [mix(a[0], b[0], z), mix(a[1], b[1], z), s]; };
  const one = (w, h, i) => { const [x, y] = spot(i), s = Math.min((w - 24) / PAGE[0], (h - 24) / PAGE[1] * (w < 520 ? 1.6 : 1)); return [x + PAGE[0] / 2, w < 520 ? y + h / s / 2 - 10 : y + PAGE[1] / 2, s]; };

  /** The eight lines a store's name goes on, one above another in two columns: where a sheet's window is then, and how near its page. */
  const cell = (w, h, i) => { const gap = w < 520 ? 7 : 10, cw = (w - gap) / 2, ch = (h - gap * 3) / 4; return [(i % 2) * (cw + gap), Math.floor(i / 2) * (ch + gap), cw, ch, cw > 300 ? 1.62 : 1.16]; };

  /** One moment. f: the film's second; o: { real: at the program's own speed, open: a sheet pulled up, k: how far, names: how far the eight name lines are, zh, pulse } */
  function draw(g, w, h, dpr, f, o = {}) {
    const T = total(), t = o.real ? clamp(f * 1000, 0, T) : clamp(real(f), 0, T), tags = w >= 620, far = wide(w, h, tags), zoom = o.real ? 1 : smooth((f - CLOSE + .15) / (RAMP + .7)), nm = smooth(o.names || 0), up = o.open != null && o.k > 0;
    let cam = o.real || f >= CLOSE + RAMP + .6 ? far : between(tight(w, h), far, zoom); if (up) cam = between(cam, one(w, h, o.open), smooth(o.k));
    const [cx, cy, s] = cam, X = x => w / 2 + (x - cx) * s, Y = y => h / 2 + (y - cy) * s; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.textBaseline = "alphabetic"; g.textAlign = "left"; g.direction = "ltr"; /* an address on an American form reads from the left, whichever way the page around it does */
    let now = null, count = 0; const fade = o.real ? 90 : 26 + 900 * pace(f), text = x => (o.hant ? o.hant(x) : x);
    D.forms.forEach((q, i) => {
      const [x, y] = spot(i), done = o.done || t >= q._b - .5, on = o.done ? 1 : clamp((t - q._a + 26) / 26, 0, 1), rest = up && i !== o.open ? 1 - .6 * smooth(o.k) : 1;
      // the sheet's window on the screen, and where its page is in it: all of it, or drawn near to the line with the store's name
      let box = [X(x), Y(y), PAGE[0] * s, PAGE[1] * s], z = s, ax = box[0], ay = box[1];
      if (nm > 0) { const c = cell(w, h, i), r = q.on.find(v => v[4] === "n" || v[4] === "l"), a = [box[0] + r[0] * s, box[1] + r[1] * s], b = [c[0] + 14, c[1] + c[3] * .70]; z = Math.exp(mix(Math.log(s), Math.log(c[4]), nm)); ax = mix(a[0], b[0], nm) - r[0] * z; ay = mix(a[1], b[1], nm) - r[1] * z; box = box.map((v, k) => mix(v, c[k], nm)); }
      if (box[0] > w || box[0] + box[2] < 0 || box[1] > h || box[1] + box[3] + 40 < 0) { for (const p of plan) if (p.i === i && (o.done || t >= p.a)) { count++; if (!o.done) now = now && now.a > p.a ? now : p; } return; }
      g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.beginPath(); if (nm > 0) { (g.roundRect || g.rect).call(g, box[0], box[1], box[2], box[3], 9 * nm); g.clip(); }
      g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (ax - x * z), dpr * (ay - y * z)); g.globalAlpha = mix(.30, 1, on) * rest; g.fillStyle = "#FFFFFF"; g.fillRect(x - 700 * nm, y - 60, PAGE[0] + 1400 * nm, nm > 0 ? PAGE[1] + 120 : 0); g.fillRect(x, y, PAGE[0], PAGE[1]); if (pics[i]) g.drawImage(pics[i], x, y, PAGE[0], PAGE[1]);
      if (i === 0 && near && q.close && z > 1.25) { const [a, b, c, d] = q.close; g.drawImage(near, x + a, y + b, c, d); }
      if (nm > .5 && lines[i]) { const [a, b, c, d] = q.line; g.globalAlpha = clamp((nm - .5) * 4, 0, 1) * rest; g.drawImage(lines[i], x + a, y + b, c, d); }
      // the answers: what has been written, and what is being written now
      g.globalAlpha = rest;
      for (const p of plan) { if (p.i !== i) continue; if (!o.done && t < p.a) break; const part = o.done ? 1 : clamp((t - p.a) / Math.max(.5, p.b - p.a), 0, 1), mine = name && (p.r[4] === "n" || p.r[4] === "l"); count++; if (!o.done) now = p; answer(g, p, part, Math.max(o.done ? 0 : clamp(1 - (t - p.b) / fade, 0, 1), mine || nm > 0 && (p.r[4] === "n" || p.r[4] === "l") ? o.pulse || 0 : 0)); }
      g.restore(); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const u = text(WHO[q.id][o.zh ? 1 : 0]), font = 'Inter, "PingFang SC", "Noto Sans SC", system-ui, sans-serif';
      if (nm > .6 && w >= 520) { g.globalAlpha = (nm - .6) / .4; g.font = `500 12px ${font}`; const wd = g.measureText(u).width; g.fillStyle = "#E9EFFD"; g.beginPath(); (g.roundRect || g.rect).call(g, box[0] + box[2] - wd - 22, box[1], wd + 22, 25, [0, 9, 0, 9]); g.fill(); g.fillStyle = "#23407E"; g.fillText(u, box[0] + box[2] - wd - 11, box[1] + 17); g.globalAlpha = 1; }
      else if (tags && s < .8 && nm < .2) { g.globalAlpha = clamp((.8 - s) / .3, 0, 1) * rest * (done ? 1 : .55) * (1 - nm * 5); g.font = `500 13.5px ${font}`; g.fillStyle = "#F4F3EF"; const lx = box[0], ty = box[1] + box[3] + 27;
        if (done) { g.strokeStyle = "#7BD69B"; g.lineWidth = 2; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(lx + 1.5, ty - 4.5); g.lineTo(lx + 5.2, ty - 1); g.lineTo(lx + 12, ty - 9.5); g.stroke(); } g.fillText(u, lx + (done ? 18 : 0), ty); g.globalAlpha = 1; }
    });
    // Odelia's pointer, with her name on it, at the box she is in
    if (!o.done && !o.real && t < T && now) { const part = clamp((t - now.a) / Math.max(.5, now.b - now.a), 0, 1), next = plan[plan.indexOf(now) + 1], a = tip(g, now, Math.min(1, part / .72)), b = next && part > .72 ? tip(g, next, 0) : a, k = smooth((part - .72) / .28), px = X(mix(a[0], b[0], k)), py = Y(mix(a[1], b[1], k));
      g.setTransform(dpr, 0, 0, dpr, dpr * px, dpr * py); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 17); g.lineTo(4.6, 13); g.lineTo(11.6, 12.4); g.closePath(); g.fillStyle = "#2F6BE0"; g.strokeStyle = "#FFFFFF"; g.lineWidth = 1.6; g.lineJoin = "round"; g.stroke(); g.fill();
      g.font = "600 12px Inter, system-ui, sans-serif"; const q = g.measureText("Odelia").width, left = px + q + 28 > w ? -q - 22 : 10; g.beginPath(); (g.roundRect || g.rect).call(g, left, 16, q + 14, 21, 6); g.fill(); g.fillStyle = "#FFFFFF"; g.fillText("Odelia", left + 7, 30.5); }
    const all = D.forms.reduce((a, q) => a + q.n, 0), made = o.done || t >= T ? all : Math.min(all - 1, Math.round(count / plan.length * all));
    return { ms: t, boxes: made, forms: o.done ? D.forms.length : D.forms.filter(q => t >= q._b - .5).length, cam, over: t >= T };
  }
  const pic = src => new Promise(ok => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const load = async () => { if (D) return; const d = await fetch(PIC + "forms.json").then(r => r.json()); const got = await Promise.all([...d.forms.map(f => pic(PIC + f.id + ".webp")), pic(PIC + d.forms[0].id + "-close.webp")]); near = got.pop(); pics = got; D = d; lay(); };
  const nearer = async () => { if (!D || lines.length) return; lines = D.forms.map(() => null); const got = await Promise.all(D.forms.map(f => pic(PIC + f.id + "-line.webp"))); lines = got; };
  window.plFill = { load, nearer, draw, LENGTH, total: () => total(), store: s => { name = s; }, spot, pace, forms: () => D.forms };

  /* ---- on the page */
  const root = document.querySelector("[data-fill]"); if (!root) return;
  const $ = s => root.querySelector(s), cv = $("canvas"), g = cv && cv.getContext("2d"); if (!g) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)"), zh = () => /^zh/i.test(document.documentElement.lang), W = () => WORDS[zh() ? "zh" : "en"], put = (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s);
  const hant = s => { const h = window.PlacettaHant; try { return h && h.on && h.on() ? h.to(s) : s; } catch { return s; } }, track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };
  let mode = "wait", from = 0, seen = false, raf = 0, w = 0, h = 0, dpr = 1, open = null, k = 0, to = 0, nm = 0, nmTo = 0, pulse = 0, last = 0, told = "";
  const size = () => { const b = cv.parentElement.getBoundingClientRect(); w = Math.max(240, Math.round(b.width)); h = Math.max(200, Math.round(b.height)); dpr = clamp(devicePixelRatio || 1, 1, 2); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); go(); };
  const say = r => { const s = [r.boxes, r.forms, (r.ms / 1000).toFixed(3)].join(); if (s !== told) { told = s; $("[data-boxes]").textContent = r.boxes; $("[data-forms]").textContent = r.forms; $("[data-clock]").textContent = (r.ms / 1000).toFixed(r.over || mode === "rest" ? 1 : 3); } };
  function frame(now) {
    raf = 0; if (!D) return; const dt = Math.min(60, now - (last || now)); last = now; if (k !== to) k = clamp(k + Math.sign(to - k) * dt / 620, 0, 1); if (k === 0 && to === 0) open = null; if (nm !== nmTo) nm = clamp(nm + Math.sign(nmTo - nm) * dt / 640, 0, 1); if (pulse > 0) pulse = Math.max(0, pulse - dt / 900);
    const f = mode === "rest" ? LENGTH() : (now - from) / 1000, r = draw(g, w, h, dpr, f, { real: mode === "real", done: mode === "rest", open, k, names: nm, pulse, zh: zh(), hant }); say(r);
    pin(mode === "film" ? 1 / pace(f) : 0);
    if (mode !== "rest" && r.over && (mode === "real" || f >= LENGTH() + .2)) { mode = "rest"; root.classList.add("over"); press(); pin(0); go(); }
    if (seen && (mode === "film" || mode === "real" || k !== to || nm !== nmTo || pulse > 0)) go();
  }
  // under the clock: how much slower than itself the film is running, and the plain word for the figure when it isn't
  // (put when it changes, in the reader's language: compared with the English it was written again on every frame, and translated again each time)
  let pinned = "";
  const pin = n => { const e = $("[data-w=clock]"), v = n ? put(W().tag, { n: n > 20 ? Math.round(n / 10) * 10 : Math.round(n) }) : W().clock, x = hant(v); if (pinned === x) return; pinned = x; let t = ""; try { const l = window.PlacettaLocale; t = l && l.active() && l.translate(x); } catch { /* said in English */ } e.textContent = t || x; };
  const go = () => { if (!raf && seen) raf = requestAnimationFrame(frame); };
  const press = () => { $("[data-real]").setAttribute("aria-pressed", String(mode === "real")); $("[data-slow]").setAttribute("aria-pressed", String(mode === "film")); };
  const play = m => { if (!D) return; open = null; k = to = nm = nmTo = 0; shut(); mode = m; from = performance.now(); last = 0; told = ""; root.classList.remove("over"); press(); go(); };
  const shut = () => { const b = $("[data-back]"); b.hidden = to === 0 && nmTo === 0; };
  let hung = false; const begin = () => { if (!D || hung) return; hung = true; if (RM.matches) { mode = "rest"; root.classList.add("over"); go(); } else play("film"); };
  new IntersectionObserver((es, ob) => { if (es.some(e => e.isIntersecting)) { ob.disconnect(); load().then(() => { size(); if (inView) begin(); }).catch(() => { root.classList.add("still"); }); } }, { rootMargin: "1100px 0px" }).observe(cv);
  let inView = false;
  new IntersectionObserver(es => { const e = es[es.length - 1]; seen = e.isIntersecting; inView = e.intersectionRatio >= .45; if (inView) begin(); last = 0; go(); }, { threshold: [0, .45] }).observe(cv);
  new ResizeObserver(size).observe(cv.parentElement);
  $("[data-real]").addEventListener("click", () => { track("fill_real"); if (RM.matches) { mode = "rest"; go(); } else play("real"); });
  $("[data-slow]").addEventListener("click", () => { track("fill_slow"); if (RM.matches) { mode = "rest"; go(); } else play("film"); });
  // the visitor's store, on every form at once, as they write it
  const box = $("[data-name]"), link = $("[data-go]"), base = link.getAttribute("href"); let wrote = false;
  const own = v => { nmTo = 1; open = null; k = to = 0; shut(); last = 0; name = v.replace(/[\u0000-\u001f<>]/g, "").slice(0, 40).trim(); pulse = 1; if (mode !== "rest") { mode = "rest"; root.classList.add("over"); press(); } link.href = base + (name ? "#n=" + encodeURIComponent(name).replace(/%20/g, "+") : ""); go(); };
  box.addEventListener("focus", () => { nearer().then(go).catch(() => { /* the pages themselves are drawn nearer */ }); });
  box.addEventListener("input", () => { if (!wrote) { wrote = true; track("fill_named"); } own(box.value); });
  $("form").addEventListener("submit", e => { e.preventDefault(); track("fill_go", { named: !!name }); location.href = link.href; });
  link.addEventListener("click", () => track("fill_go", { named: !!name }));
  // a name already on the first screen's sign is on these too
  const sign = document.getElementById("sgI"); if (sign) { const take = () => { if (!wrote && sign.value.trim() && !/[^\x00-\u024f]/.test(sign.value)) { name = sign.value.trim().slice(0, 40); box.value = name; link.href = base + "#n=" + encodeURIComponent(name).replace(/%20/g, "+"); } }; take(); sign.addEventListener("change", take); }
  // any sheet can be pulled up and read
  const hit = e => { if (!D || mode !== "rest" || nmTo) return -1; const b = cv.getBoundingClientRect(), c = wide(w, h, w >= 620), x = (e.clientX - b.left - w / 2) / c[2] + c[0], y = (e.clientY - b.top - h / 2) / c[2] + c[1]; return D.forms.findIndex((_, i) => { const [a, d] = spot(i); return x >= a && x <= a + PAGE[0] && y >= d && y <= d + PAGE[1]; }); };
  cv.addEventListener("click", e => { if (to || nmTo) { to = nmTo = 0; shut(); last = 0; go(); return; } const i = hit(e); if (i < 0) return; open = i; to = 1; k = Math.max(k, .001); last = 0; shut(); track("fill_open", { id: D.forms[i].id }); go(); });
  cv.addEventListener("pointermove", e => { cv.style.cursor = to || nmTo ? "zoom-out" : hit(e) >= 0 ? "zoom-in" : ""; });
  $("[data-back]").addEventListener("click", () => { to = nmTo = 0; shut(); last = 0; go(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && (to || nmTo)) { to = nmTo = 0; shut(); last = 0; go(); } });
  // the page's words follow its language (the landing changes language in place)
  const words = () => { pinned = ""; const x = W(); root.querySelectorAll("[data-w]").forEach(e => { const v = x[e.dataset.w]; if (v == null) return; const s = hant(put(v, { s: root.dataset.s })); if (e.dataset.w === "h") e.innerHTML = zh() ? s : s.replace("<br>", " <br>"); else e.textContent = s; }); box.placeholder = hant(x.ph); go(); };
  let was = document.documentElement.lang; new MutationObserver(() => { if (document.documentElement.lang !== was) { was = document.documentElement.lang; words(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if ((root.dataset.l === "1") !== zh()) words();
})();
