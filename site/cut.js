/* The coffee shop cut in half (2026-12-30). The founder: "cut in half, you show whats inside, and curiosity does the selling".

   Two photographs from one place (scripts/art/cut): the shop with its front third gone, and that front third by itself, at
   nine distances. The page lays one over the other and moves the slice with the hand, so the room shows through its windows
   and past its edge as it would. Under the shop is what it stands on, and it's paper: one line on the edge of the stack for each
   filing the plan really has for that business in that city (guides/plan/<city>.json), the first one at the bottom. Press one and it
   comes out with its agency, its fee and the agency's own page. Nothing opens by itself: the slice only leans aside now and
   then, far enough to be wondered about. */
(() => {
  const box = document.getElementById("cut"), { t, L, track } = window.placettaPage || {}; if (!box || !t) return;
  const $ = s => box.querySelector(s), pic = $("[data-ct-pic]"), front = $("[data-ct-front]"), dim = $("[data-ct-dim]"), tag = $("[data-ct-tag]"), go = $("[data-ct-cut]"), back = $("[data-ct-back]"), list = $("[data-ct-list]"), card = $("[data-ct-card]"), kind = $("[data-ct-kind]"), city = $("[data-ct-city]"), link = $("[data-ct-link]"), num = box.querySelectorAll("[data-ct-n]"), off = $("[data-ct-off]"), left = $("[data-ct-left]");
  const calm = matchMedia("(prefers-reduced-motion:reduce)"), phone = matchMedia("(max-width:1023px)"), clamp = (v, a, b) => v > a ? (v < b ? v : b) : a;
  // where the photographer stood (cut.py): metres, the same for every picture
  const EYE = 27, CUT = -3.3, FRONT = .78, K = (EYE - CUT) / (EYE - FRONT), UP = 2.35, SIDE = 3.38, DOWN = 4.9, ROOF = 2.7, TOP = 4.5, OUT = 10.9, AT = [0, .8, 1.7, 2.7, 3.8, 5, 6.3, 7.7, 9.2];
  const L0 = () => phone.matches ? -4.05 : -4.25, near = v => (v - UP) * K + UP;   // a height on the slice's own face, as the picture has it
  let m = 60, dx = 0, want = 0, from = 0, t0 = 0, dur = 0, raf = 0, hold = null, touched = false, opened = false, imgs = [], shown = -1, rows = [], at = -1, read = new Set(), seen = false, peeks = 0, timer = 0;
  const hant = () => document.documentElement.lang === "zh-Hant", say = (k, o = {}) => t(k).replace(/\{(\w+)\}/g, (_, q) => o[q] ?? "");
  const place = () => {
    m = pic.clientWidth / (phone.matches ? 8.05 : 11.6); const x = v => (v - L0()) * m, y = v => (TOP - v) * m, put = (e, o) => Object.assign(e.style, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? v.toFixed(1) + "px" : v])));
    put(list, { left: x(-SIDE), width: SIDE * 2 * m, top: y(-.05), height: (DOWN - .05) * m }); put(dim, { top: y(ROOF), height: (ROOF + DOWN) * m }); put(tag, { left: x(-SIDE * K) + m * .42, top: y(near(-.62)) }); put(go, { left: x(-SIDE * K) + m * .42, top: y(near(-3.35)) }); put(back, phone.matches ? { right: 33, left: "auto" } : { left: x(SIDE) + 14, right: "auto", top: y(3.78) });
  };
  const draw = () => {
    let i = 0; while (i < AT.length - 1 && dx > (AT[i] + AT[i + 1]) / 2) i++; while (i > 0 && !(imgs[i] && imgs[i].ready)) i--;
    if (i !== shown) { imgs.forEach((e, j) => { if (e) e.style.visibility = j === i ? "" : "hidden"; }); shown = i; }
    const px = (dx - AT[i]) * K * m, edge = (-SIDE + dx - L0()) * m; if (imgs[i]) imgs[i].style.transform = `translate3d(${px.toFixed(2)}px,0,0)`;
    const slide = `translate3d(${(dx * K * m).toFixed(2)}px,0,0)`; tag.style.transform = slide; go.style.transform = slide;
    dim.style.transform = `translate3d(${(edge - dim.offsetWidth).toFixed(1)}px,0,0)`; dim.style.clipPath = `inset(0 0 0 ${Math.max(0, dim.offsetWidth - dx * m).toFixed(1)}px)`; dim.style.opacity = (clamp(dx / .5, 0, 1) * clamp((OUT - dx) / 5, 0, 1)).toFixed(3);
  };
  const ease = v => v < .5 ? 4 * v * v * v : 1 - (2 - 2 * v) ** 3 / 2;
  const beat = now => { raf = 0; if (!t0) t0 = now; const p = clamp((now - t0) / dur, 0, 1); dx = from + (want - from) * ease(p); draw(); if (p < 1) raf = requestAnimationFrame(beat); else if (want === OUT) box.classList.add("gone"); else if (peeks % 2) { peeks++; slideTo(0, 900); } };
  function slideTo(v, ms) { want = v; from = dx; t0 = 0; dur = calm.matches ? 1 : ms; if (v < OUT) box.classList.remove("gone"); cancelAnimationFrame(raf); raf = requestAnimationFrame(beat); }
  const open = how => { if (opened) return; opened = touched = true; clearTimeout(timer); load(); box.classList.add("o"); slideTo(OUT, 700 + 1500 * (1 - dx / OUT)); go.tabIndex = -1; track("cut_open", { how }); };
  const shut = () => { opened = false; put(-1); box.classList.remove("o"); go.tabIndex = 0; slideTo(0, 1500); go.focus({ preventScroll: true }); };
  // the slice by hand: it follows the finger, and past a fifth of the way it goes on by itself
  front.addEventListener("pointerdown", e => { if (opened || e.button) return; touched = true; clearTimeout(timer); load(); cancelAnimationFrame(raf); raf = 0; hold = { x: e.clientX, dx, far: 0 }; front.setPointerCapture(e.pointerId); front.classList.add("hold"); });
  front.addEventListener("pointermove", e => { if (!hold) return; const d = e.clientX - hold.x; hold.far = Math.max(hold.far, Math.abs(d)); dx = clamp(hold.dx + d / (K * m), 0, OUT); draw(); });
  const drop = e => { if (!hold) return; const h = hold; hold = null; front.classList.remove("hold"); if (h.far < 6 && e.type === "pointerup") return open("press"); if (dx > 1.3) open("slide"); else slideTo(0, 500); };
  front.addEventListener("pointerup", drop); front.addEventListener("pointercancel", drop); go.addEventListener("click", e => { if (!e.detail || !opened) open("button"); }); back.addEventListener("click", shut);
  // the other eight pictures of the slice are asked for when the part is near, and the sharp one of the room with them
  function load() { if (imgs.length) return; const p = phone.matches; imgs = AT.map((_, k) => { const e = k ? new Image() : front.querySelector("img"); if (!k) { e.ready = true; return e; } e.alt = ""; e.decoding = "async"; e.style.visibility = "hidden"; e.src = `/img/cut/s${k}${p && k < 8 ? "-m" : ""}.avif`; (e.decode ? e.decode() : Promise.resolve()).then(() => { e.ready = true; draw(); }, () => { imgs[k] = null; }); front.append(e); return e; }); }

  /* ---- what it stands on ---- */
  // a filing's id begins with whose it is: a state's two letters, or a city's own (jc is Jersey City, la Los Angeles, lv Las Vegas: none of them a state here)
  const STATE = " al- ak- az- ar- ca- co- ct- de- fl- ga- hi- ia- id- il- in- ks- ky- ma- md- me- mi- mn- mo- ms- mt- nc- nd- ne- nh- nj- nm- nv- ny- oh- ok- or- pa- ri- sc- sd- tn- tx- ut- va- vt- wa- wi- wv- wy-";
  const COLOR = { f: "#F2CE5C", s: "#8FC3E6", l: "#8CC79F" }, level = r => /^(irs|fda|ttb|cbp|uspto|fcc|dol|epa|cpsc|aphis|phmsa)-/.test(r[6].i) ? "f" : STATE.includes(` ${r[6].i.slice(0, 3)}`) && !/^Your (municipal|city|county)/.test(r[2]) ? "s" : "l", z = r => (hant() && r[6].z) || [], name = r => L() ? z(r)[0] || r[1] : r[0], agency = r => L() ? z(r)[1] || r[3] : r[2], fee = r => L() ? z(r)[2] || r[5] : r[4], two = (r, k, i) => { const v = r[6][k]; return v ? (L() ? (i && z(r)[i]) || v[1] : v[0]) : ""; };
  const get = u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(r.status)), kept = {};
  async function fill() {
    const c = city.value, k = kind.value, j = await (kept[c] ??= get(`/guides/plan/${c}.json`)).catch(() => null), g = j && j.g[k]; if (!g || c !== city.value || k !== kind.value) return;
    rows = g.f.map(i => j.f[i]); read = new Set(); put(-1); num.forEach(e => { e.textContent = e.dataset.ctN === "k" ? g.k : rows.length; }); link.href = `/plan?kind=${k}&city=${c}${L() ? "&lang=zh" : ""}`; paint();
  }
  const paint = () => { list.replaceChildren(...rows.map((r, i) => { const li = document.createElement("li"), b = document.createElement("button"), n = document.createElement("b"), f = document.createElement("i"); b.type = "button"; b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "ctC"); b.style.setProperty("--c", COLOR[level(r)]); n.textContent = name(r); f.textContent = /\d|^(Free|免费|免費)/.test(fee(r)) ? fee(r) : ""; b.append(n, f); b.onclick = () => put(at === i ? -1 : i, true); li.append(b); return li; }).reverse()); };
  function put(i, mine) {
    at = i; [...list.children].forEach((li, j) => li.firstChild.setAttribute("aria-expanded", rows.length - 1 - j === i)); card.classList.toggle("on", i >= 0); if (i < 0) return; const r = rows[i];
    const T = (q, v, c) => { const e = document.createElement(q); if (c) e.className = c; if (v) e.textContent = v; return e; }, fact = (k, v) => { if (!v) return ""; const d = T("div"); d.append(T("dt", t(k)), T("dd", v)); return d; }, dl = T("dl"), foot = T("div", "", "ct-f"), a = T("a", t("ct.page")), step = (d, k, p) => { const b = T("button"); b.type = "button"; b.setAttribute("aria-label", t(k)); b.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`; b.onclick = () => put((at + d + rows.length) % rows.length, true); return b; };
    dl.append(fact("ct.fee", two(r, "n", 7) || fee(r)), fact("ct.time", two(r, "t", 5)), fact("ct.renews", two(r, "r", 6))); a.href = r[6].u; a.target = "_blank"; a.rel = "noopener nofollow"; foot.append(a, step(1, "ct.up", "m6 15 6-6 6 6"), step(-1, "ct.down", "m6 9 6 6 6-6")); card.style.setProperty("--c", COLOR[level(r)]); card.replaceChildren(T("p", agency(r), "ct-ag"), T("h3", name(r)), T("p", two(r, "p", 3)), dl, foot);
    // it hangs from its own line, and stays inside the picture
    const H = pic.clientHeight, h = list.offsetHeight / rows.length, y = list.offsetTop + (rows.length - 1 - i) * h + 2; card.style.top = Math.max(8, Math.min(y, H - card.offsetHeight - (phone.matches ? 26 : 8))) + "px"; card.style.left = phone.matches ? (pic.clientWidth - card.offsetWidth) / 2 + "px" : Math.min(list.offsetLeft + list.offsetWidth * .62, box.clientWidth - pic.getBoundingClientRect().left - card.offsetWidth - 24) + "px";
    read.add(i); const n = rows.length - read.size; off.hidden = false; left.textContent = n ? say(read.size === 1 ? "ct.one" : "ct.more", { r: read.size, n }) : t("ct.all"); if (mine && read.size < 4) track("cut_pull", { n: read.size });
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape" && at >= 0) put(-1); }); pic.addEventListener("click", e => { if (at >= 0 && !e.composedPath().some(x => x.matches?.(".ct-c,.ct-l,.ct-back"))) put(-1); });   // the path it came by: the card's arrow has been drawn anew by now, and is in no card
  kind.onchange = city.onchange = () => { fill(); track("cut_mine", { kind: kind.value, city: city.value }); }; link.addEventListener("click", () => track("cut_go", { kind: kind.value, city: city.value }));

  box.classList.add("on"); place(); draw(); addEventListener("resize", () => { place(); draw(); if (at >= 0) put(at); }); if (window.ResizeObserver) new ResizeObserver(() => { place(); draw(); }).observe(pic);
  new MutationObserver(() => { if (rows.length) { const i = at; paint(); if (i >= 0) put(i); } link.href = link.href.replace(/&lang=zh/, "") + (L() ? "&lang=zh" : ""); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  fill(); if (calm.matches) { opened = touched = true; dx = OUT; box.classList.add("o", "gone"); draw(); return; }
  // it leans aside, far enough to show there is something behind it, and comes back: twice, and only while nobody has touched it
  const lean = () => { if (touched || !seen || document.hidden || peeks >= 4) return; peeks++; slideTo(.62, 900); timer = setTimeout(lean, 6500); };
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { load(); clearTimeout(timer); timer = setTimeout(lean, 1100); } }, { threshold: .45 }).observe(pic);
})();
