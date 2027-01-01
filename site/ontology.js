/* The Permission Ontology's page (scripts/seo/ontology.mjs): pick a business and a city, and the model answers on the spot.

   The figure is the governments that stand over one address, each in its true outline (site/data/jurisdictions, from the
   Census): the state is lifted out of the nation, the county out of the state, the city out of the county. Every permission
   that opening needs stands on the government that gives it, and one path runs through them in filing order. Press
   one and the eye flies to its government: the road there is drawn, the others step back, and the permission opens beside its
   point, taken apart into the model's four primitives. "Walk the sequence" does it for all of them, first to last, and ends
   on the one question the page has.

   The first answer is in the page's own markup, drawn by the same KIT, so it reads with no script. The rest come from the free
   plan's own files (/guides/plan/<city>.json) and from evidence.json, which holds each agency's sentence. What a visitor picks
   is sent nowhere; the briefing form sends what is typed in it when its button is pressed, and nothing before. */
(() => {
  // Keys are quoted so the catalog of the site's English (scripts/i18n-catalog.mjs) reads them for the other languages.
  const WORDS = {
    en: {
      "levels": ["City", "County", "State", "Federal"], "nation": "United States", "county": "{n} County", "one": "1 permission", "many": "{n} permissions", "none": "No permission here",
      "read": "Read it on {h}", "seen": "Read {d}", "page": "Its page: {h}",
      "sum": "{n} obligations, {k} authorities.", "ms": "Resolved in {t} ms.", "wait": "Resolving", "fail": "That didn't load. Pick it again.",
      "au": "Authority", "ob": "Obligation", "ev": "Evidence", "ac": "Action", "near": "within reach of {c}", "need": "required, in order",
      "step": "{i} of {n}", "play": "Walk the sequence", "stop": "Pause", "copied": "Copied", "fin": "{n} permissions. {k} authorities. One sequence.",
      "sending": "Sending", "bad": "Add a work email, and it's ready to go.", "err": "That didn't go through. Please email support@placetta.com.",
    },
    zh: {
      "levels": ["市", "县", "州", "联邦"], "nation": "美国", "county": "{n}县", "one": "1 项许可", "many": "{n} 项许可", "none": "此级无需许可",
      "read": "在 {h} 核对", "seen": "{d}读过", "page": "官方页面：{h}",
      "sum": "{n} 项义务，{k} 个主管机构。", "ms": "{t} 毫秒得出。", "wait": "正在推演", "fail": "没有加载出来，请再选一次。",
      "au": "主管机构", "ob": "义务", "ev": "依据", "ac": "行动", "near": "在{c}可能涉及", "need": "必须办理，顺序已定",
      "step": "第 {i} 项，共 {n} 项", "play": "逐项走一遍", "stop": "暂停", "copied": "已复制", "fin": "{n} 项许可，{k} 个主管机构，一套顺序。",
      "sending": "正在提交", "bad": "填上工作邮箱，就可以提交了。", "err": "没有提交成功，请发邮件至 support@placetta.com。",
    },
  };
  // What the build and the browser share. No outside name is used inside it: scripts/seo/ontology.mjs runs it alone, cut out
  // between these two marks. Every number is clamped or falls back where it is worked out (docs/LESSONS.md).
  /* kit */
  const KIT = {
    // the eye: turned this far, looking down at this angle; W and H are the drawing's own units, R a point's radius
    YAW: -0.42, SIN: Math.sin(0.62), COS: Math.cos(0.62), W: 900, H: 772, R: 15,
    /** How high each plate floats and the longest side it is drawn at: city, county, state, nation. */
    P: [{ z: 600, size: 184 }, { z: 436, size: 250 }, { z: 240, size: 380 }, { z: 0, size: 800 }],
    box(rs) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const r of rs) for (let i = 0; i < r.length; i += 2) { a = Math.min(a, r[i]); c = Math.max(c, r[i]); b = Math.min(b, r[i + 1]); d = Math.max(d, r[i + 1]); } return [a, b, c, d]; },
    round(n, r, x = 0, y = 0) { return Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]); },
    /** The four plates of a place, each its true outline, centred and scaled. us: jurisdictions/us.json; st: its state in it. */
    plates(us, st, slug) {
      const c = us.cities[slug], county = st.counties[c[1]], shape = [null, county, st.state, us.nation], line = [[], [], st.lines, us.lines], small = [null, null, county, us.states[c[0]]];
      return KIT.P.map((p, l) => {
        if (!l) { const r = p.size / 2, g = []; for (let k = -4; k <= 4; k++) { const u = (k / 5) * r, w = Math.sqrt(r * r - u * u); g.push([[u, -w], [u, w]], [[-w, u], [w, u]]); } return { l, z: p.z, ring: [KIT.round(56, r)], lines: g, spot: [] }; }
        const [a, b, x, y] = KIT.box(shape[l]), s = p.size / Math.max(x - a, y - b, 1), to = (u, v) => [(u - (a + x) / 2) * s, (v - (b + y) / 2) * s], pts = r => { const o = []; for (let i = 0; i + 1 < r.length; i += 2) o.push(to(r[i], r[i + 1])); return o; };
        return { l, z: p.z, ring: shape[l].map(pts), lines: line[l].map(pts), spot: l === 1 ? [KIT.round(20, 7, ...to(c[3], c[4]))] : small[l].map(pts) };
      });
    },
    /** From a plate to the screen: turned by yaw, seen from above, lifted by z. */
    see(yaw) { const y = Math.max(-1.2, Math.min(0.4, +yaw || 0)), s = Math.sin(y), c = Math.cos(y); return ([a, b], z) => [450 + a * c - b * s, 576 + (a * s + b * c) * KIT.SIN - z * KIT.COS]; },
    has(p, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; },
    edge(p, r) { let m = 1e9; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[j], b = r[i], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)); } return m; },
    /** Seats for n permissions on a plate: rows on its land, round the point deepest in it, read left to right and back to front.
     *  The rows close up on a small or narrow county, and keep apart on any. */
    seats(plate, n) {
      if (!n) return []; const r = plate.ring[0], [a, b, c, d] = KIT.box([r.flat()]), st = Math.max((c - a) / 26, 3); let deep = -1, mid = [(a + c) / 2, (b + d) / 2];
      for (let y = b; y <= d; y += st) for (let x = a; x <= c; x += st) if (KIT.has([x, y], r)) { const e = KIT.edge([x, y], r) - Math.hypot(x - (a + c) / 2, y - (b + d) / 2) * 0.12; if (e > deep) { deep = e; mid = [x, y]; } }
      let best = [];
      for (const [sx, sy, m] of [[48, 66, 24], [44, 60, 20], [40, 56, 16], [36, 54, 12], [34, 54, 4], [34, 54, -40], [34, 54, -400]]) {
        for (const ox of [0, 0.5]) for (const oy of [0, 0.5]) {
          const g = []; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const p = [mid[0] + (i + ox) * sx, mid[1] + (j + oy) * sy], land = KIT.has(p, r); if (m > 0 ? land && KIT.edge(p, r) >= m : land || KIT.edge(p, r) <= -m) g.push([p[0], p[1], Math.hypot(p[0] - mid[0], (p[1] - mid[1]) * 1.25)]); }
          if (g.length < n) continue; const pick = g.sort((p, q) => p[2] - q[2] || p[1] - q[1] || p[0] - q[0]).slice(0, n), cost = pick.reduce((s, p) => s + p[2] * p[2], 0); if (!best.length || cost < best.cost) { best = pick; best.cost = cost; }
        }
        if (best.length) break;
      }
      return best.map(p => [p[0], p[1]]).sort((p, q) => Math.round((p[1] - q[1]) / 20) || p[0] - q[0]);
    },
    line(p) { return "M" + p.map(q => Math.round(q[0] * 10) / 10 + " " + Math.round(q[1] * 10) / 10).join("L"); },
    /** Where a plate's left edge is at a height on the screen, or null past its ends. */
    left(ring, y) { let m = null; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[j], b = ring[i]; if (a[1] > y !== b[1] > y) { const x = a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]); if (m === null || x < m) m = x; } } return m; },
    /** The whole figure. o: { yaw, open: 0 flat on the map to 1 apart, on: the point that's pressed, gap: the least height between two
     *  plates' names; lit: how strongly each plate shows, leg: how much of the road to the pressed point is drawn, pin: the points' size }. Gives the drawing, and in its own units where each point stands and where each plate's name goes. */
    scene(plates, levels, o) {
      const { line: d } = KIT, f = KIT.see(o.yaw), up = Math.max(0, Math.min(1, +o.open || 0)), key = levels.join(), seat = (plates.sat?.key === key ? plates.sat : (plates.sat = { key, at: plates.map((p, l) => KIT.seats(p, levels.filter(x => x === l).length)) })).at, used = [0, 0, 0, 0], at = levels.map(l => f(seat[l][used[l]++], plates[l].z * up)), T = [6, 7, 8, 10], tags = [], cl = (v, a, b, d) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : d)), lit = l => Math.round(cl(o.lit?.[l], 0.15, 1, 1) * 100) / 100, size = Math.round(cl(o.pin, 0.4, 1.2, 1) * 100) / 100, drawn = Math.round(cl(o.leg, 0, 1, 1) * 1000) / 1000;
      let s = "";
      for (let l = 3; l >= 0; l--) {
        const p = plates[l], h = p.z * up, top = p.ring.map(r => r.map(q => f(q, h))), side = top.map(r => { let t = ""; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][0] < r[j][0] || l) t += `${d([r[j], r[i]])}v${T[l]}L${Math.round(r[j][0] * 10) / 10} ${Math.round((r[j][1] + T[l]) * 10) / 10}Z`; return t; }).join("");
        tags[l] = { ring: top[0], at: top[0].reduce((m, q) => (q[0] < m[0] ? q : m)) };
        s += `<g data-lv="${l}"${lit(l) < 1 ? ` opacity="${lit(l)}"` : ""}><path class="sh" d="${top.map(r => d(r.map(([x, y]) => [x + 5, y + T[l] + 11])) + "Z").join("")}"/><path class="si" d="${side}"/><path class="to" d="${top.map(r => d(r) + "Z").join("")}"/>`;
        if (p.lines.length) s += `<path class="li" d="${p.lines.map(r => d(r.map(q => f(q, h)))).join("")}"/>`;
        if (l) { // the part of this plate that the next one is, and the light that lifts it
          const n = plates[l - 1], hz = n.z * up, end = (a, k) => a.reduce((m, q) => (k * q[0] > k * m[0] ? q : m)), low = p.spot[0].map(q => f(q, h)), hi = n.ring[0].map(q => f(q, hz)), a = end(low, -1), b = end(low, 1), c = end(hi, 1), e = end(hi, -1);
          s += `<path class="sp" d="${p.spot.map(r => d(r.map(q => f(q, h))) + "Z").join("")}"/>`; if (up > 0.04) s += `<path class="co" d="${d([a, b, c, e])}Z"/><path class="cl" d="${d([a, e])}${d([b, c])}"/>`;
        }
        s += "</g>";
      }
      const leg = i => { const p = at[i], q = at[i - 1], m = levels[i] === levels[i - 1] ? 0 : (p[1] - q[1]) * 0.5, r = v => Math.round(v * 10) / 10; return m ? `C${r(q[0])} ${r(q[1] + m)} ${r(p[0])} ${r(p[1] - m)} ${r(p[0])} ${r(p[1])}` : `L${r(p[0])} ${r(p[1])}`; };
      const all = at.length ? d([at[0]]) + at.slice(1).map((_, i) => leg(i + 1)).join("") : "", now = o.on > 0 && at[o.on] ? d([at[o.on - 1]]) + leg(o.on) : "", past = o.on > 1 && at[o.on] ? d([at[0]]) + at.slice(1, o.on).map((_, i) => leg(i + 1)).join("") : "";
      s += `<path class="ro" pathLength="1" d="${all}"/><path class="rp" d="${past}"/><path class="rn" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${Math.round((1 - drawn) * 1000) / 1000}" d="${now}"/>` + at.map(([x, y], i) => `<g class="nd${i === o.on ? " on" : i < o.on ? " did" : ""}" data-i="${i}" transform="translate(${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10})${size === 1 ? "" : ` scale(${size})`}" style="--i:${i}"><circle r="${KIT.R}"/><text y="4.8">${i + 1}</text></g>`).join("");
      // a name stands at its plate's left end, and lower when the name above it is too near: beside the edge it then has there
      for (let l = 1, y = tags[0].at[1]; l < 3; l++) { if (tags[l].at[1] < y + (o.gap || 64)) { y += o.gap || 64; tags[l].at = [KIT.left(tags[l].ring, y) ?? tags[l].at[0], y]; } else y = tags[l].at[1]; }
      // the state's keeps off the nation under it
      const [x, y] = tags[2].at, roof = Math.min(...tags[3].ring.filter(q => q[0] > x - 190 && q[0] < x).map(q => q[1])) - 38; if (y > roof && roof > tags[1].at[1]) tags[2].at = [KIT.left(tags[2].ring, roof) ?? x, roof];
      return { svg: s, at, tags: tags.map(t => t.at) };
    },
    esc: s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"),
    put: (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s),
    day: (d, l) => { const [, m, x] = d.split("-").map(Number); return l ? `${m} 月 ${x} 日` : `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1]} ${x}`; },
    host: u => { try { return new URL(u).host.replace(/^www\./, ""); } catch { return ""; } },
    /** A city's file and the agencies' sentences, as the figure wants them. l: 0 English, 1 Simplified Chinese, 2 Traditional
     *  (a filing's z holds it, in the row's own order, and 0 where the two are written the same). */
    rows: (city, kind, said, l) => city.g[kind].f.map(i => {
      const f = city.f[i], m = f[6], e = said[m.i] || [0], c = l ? 1 : 0, z = (v, at) => (l === 2 && m.z && m.z[at]) || v || "", two = (x, at) => z(x && x[c], at);
      return { name: z(f[c], 0), agency: z(f[2 + c], 1), fee: z(f[4 + c], 2), what: two(m.p, 3), how: two(m.m, 4), time: two(m.t, 5), again: two(m.r, 6), url: m.u, level: Math.max(0, Math.min(3, e[0] | 0)), quote: e[1] || "", read: e[2] || "", seen: e[3] || "" };
    }),
    /** What each plate is called, and how many permissions stand on it. */
    names(us, slug, state, city, rows, w, zh) {
      const { put, esc } = KIT, n = l => rows.filter(r => r.level === l).length, c = us.cities[slug], county = c[0] === "DC" ? zh || c[2] : put(w.county, { n: zh || c[2] }), say = k => (k > 1 ? put(w.many, { n: k }) : k ? w.one : w.none);
      return [city, county, state, w.nation].map((x, l) => `<b>${w.levels[l]}</b><span>${esc(x)}</span><small>${say(n(l))}</small>`);
    },
    /** Where the eye stands to look at a point: the drawing's window, with the point at a (0 to 1 across and down) and k times nearer.
     *  Clamped, so no number moves the window off the figure. */
    look(c) { const n = (v, a, b, d) => Math.max(a, Math.min(b, Number.isFinite(+v) ? +v : d)), k = n(c.k, 0.5, 4, 1), W = KIT.W / k, H = KIT.H / k; return [n(c.x, 0, KIT.W, KIT.W / 2) - W * n(c.ax, 0, 1, 0.5), n(c.y, 0, KIT.H, KIT.H / 2) - H * n(c.ay, 0, 1, 0.5), W, H].map(v => Math.round(v * 10) / 10); },
    /** The filing order, by name. */
    steps: (rows, on, w) => rows.map((r, i) => `<li><button type="button" data-i="${i}" aria-pressed="${i === on}"><b>${i + 1}</b><span>${KIT.esc(r.name)}</span><small>${KIT.esc(r.agency)}</small></button></li>`).join(""),
    /** One permission, taken apart. */
    at: (r, i, w, n) => `<b>${w.levels[r.level]}</b><span>${KIT.put(w.step, { i: i + 1, n })}</span>`,
    card(r, w, l) {
      const { esc, put, day, host } = KIT, q = r.quote.replace(/^["“”「」]+|["“”「」]+$/g, "").replace(/^(?=[a-z])/, "…"), url = r.read || r.url;
      return `<h2>${esc(r.name)}</h2>
<dl><div><dt>${w.au}</dt><dd>${esc(r.agency)}</dd></div>
<div><dt>${w.ob}</dt><dd>${esc(r.what)}${r.again ? `${l ? "" : " "}<span>${esc(r.again)}</span>` : ""}</dd></div>
<div><dt>${w.ev}</dt><dd>${q ? `<q lang="en">${esc(q)}</q> ` : ""}<a href="${esc(url)}" target="_blank" rel="noopener">${esc(put(q ? w.read : w.page, { h: host(url) }))}</a>${r.seen ? ` <small>${esc(put(w.seen, { d: day(r.seen, l) }))}</small>` : ""}</dd></div>
<div><dt>${w.ac}</dt><dd class="on-ac">${[r.how, r.fee, r.time].map((x, i) => (x ? `<span${i === 2 ? ' class="t"' : ""}>${esc(x)}</span>` : "")).join(" ")}</dd></div></dl>`;
    },
  };
  /* /kit */

  const root = document.querySelector("[data-onto]"); if (!root) return;
  // a Traditional Chinese page brings its own words with it (scripts/seo/ontology.mjs)
  const l = /hant/i.test(document.documentElement.lang) ? 2 : /^zh/i.test(document.documentElement.lang) ? 1 : 0, w = l === 2 ? JSON.parse(root.dataset.words) : WORDS[l ? "zh" : "en"], $ = (s, r = root) => r.querySelector(s), files = new Map(), num = n => n.toLocaleString("en-US");
  const biz = $("[data-biz]"), city = $("[data-city]"), fig = $("[data-fig]"), map = $("[data-map]"), svg = $("svg", map), box = $("[data-card]"), form = document.querySelector("[data-brief]"), sum = $("[data-sum]"), plan = $("[data-plan-link]"), seq = $("[data-seq]"), calm = matchMedia("(prefers-reduced-motion:reduce)"), tagEls = [...root.querySelectorAll("[data-tag]")];
  const tell = (event, more) => { try { (window.dataLayer ??= []).push({ event, lang: document.documentElement.lang, ts: Date.now(), ...more }); } catch { /* counting never stops the page */ } };
  const get = u => { if (!files.has(u)) files.set(u, fetch(u).then(r => (r.ok ? r.json() : Promise.reject(new Error(u)))).catch(e => { files.delete(u); throw e; })); return files.get(u); };
  const load = async () => {
    const at = city.value, kind = biz.value, [c, s, us] = await Promise.all([get(`/guides/plan/${at}.json`), get("/guides/plan/evidence.json"), get("/data/jurisdictions/us.json")]), st = us.in[us.cities[at][0]]; if (!c.g[kind]) throw new Error("plan");
    return { rows: KIT.rows(c, kind, s, l), k: c.g[kind].k, us, plates: KIT.plates(us, st, at), at, kind };
  };

  /* ---- the figure ----
     cam is the eye: yaw and open turn and part the plates; k, x, y, ax, ay are KIT.look's; lit is how strongly each plate shows.
     Everything that moves is one number going to another, so a press in the middle of a flight simply leaves from there. */
  const FAR = { yaw: KIT.YAW, k: 1, x: KIT.W / 2, y: KIT.H / 2, ax: 0.5, ay: 0.5, l0: 1, l1: 1, l2: 1, l3: 1 }, side = matchMedia("(min-width:1024px)"), wait = ms => new Promise(r => setTimeout(r, ms));
  let X = null, on = 0, cam = { ...FAR, open: 1 }, leg = 1, near = false, end = false, turnTo = KIT.YAW, asked = 0, frame = 0, flights = 0, flying = false, tall = 64, playing = 0;
  const play = $("[data-play]"), fin = $("[data-fin]"), tip = $("[data-tip]"), body = $("[data-body]"), bar = $("[data-bar]"), copy = $("[data-copy]");
  // how much room the plates' names take, in the drawing's units: three lines, or a phone's two, and none past the figure's left end
  const wide = [], room = () => { const u = KIT.W / (svg.clientWidth || KIT.W); tall = Math.max(64, 36 * u); tagEls.forEach(e => { wide[+e.dataset.tag] = (e.offsetWidth - 14) * u; }); };
  const pct = (v, of) => `${Math.round((v / of) * 1e4) / 100}%`;
  // drawn again from the start of its entrance only when a new place is resolved: a turn or a press never replays it
  const draw = fresh => {
    if (!X) return; fig.classList.remove("up"); fig.classList.toggle("go", fresh === 1);
    const s = KIT.scene(X.plates, X.rows.map(r => r.level), { yaw: cam.yaw, open: cam.open, on: end ? X.rows.length : near ? on : -1, gap: tall, lit: [cam.l0, cam.l1, cam.l2, cam.l3], leg, pin: side.matches ? 1 / Math.sqrt(Math.max(1, cam.k)) : 1 }); svg.innerHTML = s.svg; svg.setAttribute("viewBox", KIT.look(cam).join(" ")); X.at2 = s.at;
    tagEls.forEach(e => { const k = +e.dataset.tag, t = s.tags[k]; if (k < 3) { e.style.right = pct(Math.min(KIT.W - t[0] + 30, KIT.W - (wide[k] || 0)), KIT.W); e.style.top = pct(t[1], KIT.H); } e.style.opacity = cam.open > 0.9 && !near && cam.k < 1.04 ? 1 : 0; });
  };
  // the figure turns a little toward the pointer, and rests when it does
  const turn = () => { frame = 0; if (near || flying) return; const d = turnTo - cam.yaw; if (Math.abs(d) < 0.0008) { cam.yaw = turnTo; draw(); return; } cam.yaw += d * 0.12; draw(); frame = requestAnimationFrame(turn); };
  const smooth = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  /** From where the eye is to where it's asked to be. Resolves when it is there, or when another flight takes over. */
  const fly = (to, ms, road) => new Promise(done => {
    const mine = ++flights; flying = true; const from = { ...cam }, far = road ? Math.min(1, Math.hypot(((to.x ?? cam.x) - from.x) / 420, ((to.y ?? cam.y) - from.y) / 420)) : 0; cancelAnimationFrame(frame); frame = 0;
    const set = e => { for (const k in to) cam[k] = from[k] + (to[k] - from[k]) * e; if (road) { cam.k -= far * 0.42 * Math.sin(Math.PI * e) * Math.min(1, from.k - 1); leg = e; } draw(); }, rest = () => { if (mine === flights) flying = false; done(); };
    if (calm.matches || document.hidden) { set(1); rest(); return; }
    const t0 = performance.now(), go = t => { if (mine !== flights) { done(); return; } const k = Math.max(0, Math.min(1, (t - t0) / ms)); set(k < 1 ? smooth(k) : 1); if (k < 1) requestAnimationFrame(go); else rest(); }; requestAnimationFrame(go);
  });
  /** Where the eye goes to look at one point: near it, its own plate in full light, and the answer's side of the figure left free. */
  const stand = i => { const lv = X.rows[i].level, yaw = KIT.YAW + [0.1, -0.08, 0.07, -0.05][lv], at = KIT.scene(X.plates, X.rows.map(r => r.level), { yaw, open: 1, on: i }).at[i]; return { yaw, open: 1, k: side.matches ? 1.75 : 2.1, x: at[0], y: at[1], ax: side.matches ? 0.24 : 0.5, ay: side.matches ? [0.32, 0.4, 0.46, 0.5][lv] : 0.5, ...Object.fromEntries([0, 1, 2, 3].map(l => ["l" + l, l === lv ? 1 : 0.34])) }; };
  const mark = () => seq.querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", String(near && !end && n === on)));
  const say = () => { const n = X.rows.length; fin.hidden = !end; body.hidden = end; if (end) $("h2", fin).innerHTML = KIT.put(w.fin, { n, k: X.k }).replace(/[^.]+\.?/g, "<span>$&</span>"); else { body.innerHTML = KIT.card(X.rows[on], w, l); } $("[data-at]").innerHTML = end ? "" : KIT.at(X.rows[on], on, w, n); copy.hidden = end; bar.style.setProperty("--p", end ? 1 : (on + 1) / n); $("[data-next]").disabled = end; $("[data-prev]").disabled = !on && !end; };
  const stop = () => { if (!playing) return; playing = 0; play.setAttribute("aria-pressed", "false"); $("span", play).textContent = w.play; };

  /** Open one permission. by: who asked, for the count; a press by hand stops the walk. */
  async function show(i, by) {
    if (!X?.rows[i]) return; const back = i < on || end || !near; on = i; end = false; near = true; tip.hidden = true; leg = back ? 1 : 0; box.classList.remove("fresh"); void box.offsetWidth; box.classList.add("fresh"); fig.classList.add("near"); say(); mark(); if (by) tell("onto_point", { form: X.rows[i].name, by });
    await fly(stand(i), back ? 900 : 1100, !back);
  }
  /** The end of the walk: the whole figure again, its road drawn through, and the page's one question. */
  async function finish() { if (!X) return; stop(); end = true; near = true; leg = 1; fig.classList.add("near"); say(); mark(); tell("onto_walked", { n: X.rows.length }); const x = side.matches ? { k: 0.92, ax: 0.3, x: 450 } : { k: 1, ax: 0.5, x: KIT.W / 2 }; await fly({ ...FAR, ...x }, 1000); }
  async function away() { stop(); if (!near) return; near = false; end = false; fig.classList.remove("near"); mark(); leg = 1; turnTo = KIT.YAW; await fly({ ...FAR }, 800); }
  const only = () => { const has = new Set((city.selectedOptions[0]?.dataset.k ?? "").split(" ")); for (const o of biz.options) o.disabled = o.hidden = !has.has(o.dataset.n); if (biz.selectedOptions[0]?.disabled) biz.value = [...biz.options].find(o => !o.disabled)?.value ?? biz.value; };

  async function resolve() {
    stop(); const mine = ++asked, t0 = performance.now(); only(); sum.textContent = w.wait;
    try {
      const x = await load(), ms = Math.max(1, Math.round(performance.now() - t0)); if (mine !== asked) return;
      const o = city.selectedOptions[0]; seq.innerHTML = KIT.steps(x.rows, -1, w); near = false; end = false; fig.classList.remove("near"); tip.hidden = true;
      sum.textContent = `${KIT.put(w.sum, { n: x.rows.length, k: x.k })}${l ? "" : " "}${KIT.put(w.ms, { t: ms })}`;
      plan.href = `${plan.dataset.to}?kind=${x.kind}&city=${x.at}`; field?.(x.rows.length, +o.dataset.near + x.rows.length, o.textContent); if (form && !form.elements.next.dataset.own) form.elements.next.value = o.textContent; tell("onto_resolve", { kind: x.kind, city: x.at, n: x.rows.length, ms });
      const moved = !X || X.at !== x.at; if (moved && X) { leg = 1; await fly({ ...FAR, open: 0 }, 420); if (mine !== asked) return; }
      X = x; on = 0; say(); KIT.names(x.us, x.at, o.dataset.state, o.textContent, x.rows, w, o.dataset.county).forEach((h, k) => { tagEls.find(e => +e.dataset.tag === k).innerHTML = h; }); room();
      await fly({ ...FAR, open: 1 }, moved ? 820 : 500); if (mine !== asked) return; draw(1);
    } catch { if (mine === asked) sum.textContent = w.fail; }
  }
  /** The first answer is already drawn: its files are fetched only when somebody reaches for the figure. */
  let first = null; const ready = () => (X ? Promise.resolve(X) : (first ??= load().then(x => { X ??= x; room(); draw(); return X; }).catch(() => { first = null; return null; })));

  room(); addEventListener("resize", () => { room(); if (near && !end && X) Object.assign(cam, stand(on)); draw(); });
  biz.addEventListener("change", resolve); city.addEventListener("change", resolve);
  // a point on the figure, or the nearest one to a finger; the ground around them goes back to the whole
  const point = e => { const b = e.target.closest?.("[data-i]"); if (b) return +b.dataset.i; if (!X?.at2) return -1; const r = svg.getBoundingClientRect(), v = KIT.look(cam), x = v[0] + ((e.clientX - r.left) / (r.width || 1)) * v[2], y = v[1] + ((e.clientY - r.top) / (r.height || 1)) * v[3], reach = (26 * v[2]) / (r.width || 1); let best = -1, d = reach; X.at2.forEach((p, i) => { const h = Math.hypot(p[0] - x, p[1] - y); if (h < d) { d = h; best = i; } }); return best; };
  svg.addEventListener("click", async e => { if (!(await ready())) return; stop(); const i = point(e); if (i >= 0) show(i, "point"); else away(); });
  seq.addEventListener("click", async e => { const b = e.target.closest("[data-i]"); if (!b || !(await ready())) return; stop(); const r = fig.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * 0.5) fig.scrollIntoView({ block: side.matches ? "center" : "start", behavior: calm.matches ? "auto" : "smooth" }); show(+b.dataset.i, "list"); });
  const step = async d => { if (!(await ready())) return; stop(); if (end) { if (d < 0) show(X.rows.length - 1, "step"); return; } if (!near && side.matches) { show(on, "step"); return; } if (on + d >= X.rows.length) finish(); else if (on + d >= 0) show(on + d, "step"); };
  $("[data-next]").addEventListener("click", () => step(1)); $("[data-prev]").addEventListener("click", () => step(-1)); $("[data-close]").addEventListener("click", away);
  play.addEventListener("click", async () => {
    if (playing) { stop(); return; } if (!(await ready())) return; const mine = (playing = Date.now()); play.setAttribute("aria-pressed", "true"); $("span", play).textContent = w.stop; tell("onto_walk", { kind: X.kind, city: X.at });
    const r = fig.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.45) fig.scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
    for (let i = near && !end ? on : 0; i < X.rows.length; i++) { await show(i); if (playing !== mine) return; await wait(i ? 2300 : 2600); if (playing !== mine) return; } finish();
  });
  $("[data-again]").addEventListener("click", () => { end = false; near = false; play.click(); });
  // left and right walk the filing order while the figure or its card has the keyboard, and Escape steps back from it
  seq.addEventListener("keydown", async e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; const all = [...seq.querySelectorAll("button")], to = all[Math.max(0, Math.min(all.length - 1, all.indexOf(document.activeElement) + d))]; e.preventDefault(); to?.focus(); });
  root.addEventListener("keydown", e => { if (/^(INPUT|SELECT)$/.test(e.target.tagName)) return; if (e.key === "Escape") away(); else if (box.contains(e.target) && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); } });
  // a phone's card is swiped
  let sx = null, sy = 0; box.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  box.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1); }, { passive: true });
  // a link to exactly what is on the screen: it lives after the #, which no browser sends to a server
  copy.addEventListener("click", async () => { const u = `${location.origin}${location.pathname}#at=${biz.value},${city.value},${on + 1}`; try { await navigator.clipboard.writeText(u); } catch { const t = document.createElement("textarea"); t.value = u; document.body.append(t); t.select(); try { document.execCommand("copy"); } catch { /* the address bar still works */ } t.remove(); } const was = copy.dataset.say; copy.textContent = w.copied; setTimeout(() => { copy.textContent = was; }, 1600); tell("onto_copy", { form: X?.rows[on]?.name }); });
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    fig.addEventListener("pointerenter", ready, { once: true });
    svg.addEventListener("pointermove", e => {
      const b = e.target.closest?.(".nd"), i = b ? +b.dataset.i : -1; svg.style.cursor = b || near ? "pointer" : "";
      if (i < 0 || (near && i === on && !end) || flying) tip.hidden = true;
      else { const r = b.querySelector("circle").getBoundingClientRect(), f = map.getBoundingClientRect(), c = seq.querySelector(`[data-i="${i}"]`); if (c) { if (+tip.dataset.n !== i || tip.hidden) { tip.dataset.n = i; tip.replaceChildren(c.querySelector("span").cloneNode(true), c.querySelector("small").cloneNode(true)); tip.hidden = false; } const tw = tip.offsetWidth, x = r.right - f.left + 10; tip.style.left = `${x + tw <= f.width + 8 ? x : Math.max(0, r.left - f.left - tw - 10)}px`; tip.style.top = `${r.top + r.height / 2 - f.top}px`; } }
    });
    fig.addEventListener("pointerleave", () => { tip.hidden = true; });
    if (!calm.matches) {
      fig.addEventListener("pointermove", e => { if (!X || cam.open < 1 || near) return; const b = fig.getBoundingClientRect(); turnTo = KIT.YAW + Math.max(-0.5, Math.min(0.5, (e.clientX - b.left) / (b.width || 1) - 0.5)) * 0.26; frame ||= requestAnimationFrame(turn); });
      fig.addEventListener("pointerleave", () => { turnTo = KIT.YAW; if (X && !near) frame ||= requestAnimationFrame(turn); });
    }
  }

  /* ---- every permission on file, one dot each, on a plate like the ones above. What is within reach of the place rises off it,
     and what this business has to hold is lifted out, and lined up in order ---- */
  const wrap = document.querySelector("[data-dots]"), cv = wrap?.querySelector("canvas"), ctx = cv?.getContext("2d"); let field = null;
  if (ctx) {
    const N = +wrap.dataset.n, cells = [...wrap.querySelectorAll("[data-c]")], sy = Math.sin(KIT.YAW), cy = Math.cos(KIT.YAW), unit = v => Math.max(0, Math.min(1, +v || 0)), ease = v => { const x = unit(v); return x * x * x * (x * (6 * x - 15) + 10); };
    let need = +wrap.dataset.need, near = +wrap.dataset.near, cw = 0, ch = 0, cd = 1, y0 = 0, k = 1, base, W = 1, reach = [], picks = [], raf = 0, now = 0, seen = false;
    const at = (u, v, z) => [cw / 2 + u * cy - v * sy, y0 + (u * sy + v * cy) * KIT.SIN - z * KIT.COS];
    let spot = null, D = 1, cols = 1, rows = 1;
    const size = () => {
      const b = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1); if (!b.width || !b.height) return false;
      if (!base || b.width !== cw || b.height !== ch || dpr !== cd) {   // the plate is drawn once for a size, and stays through every pick
        cd = dpr; cw = b.width; ch = b.height; cv.width = Math.round(cw * cd); cv.height = Math.round(ch * cd); k = Math.max(0.42, Math.min(1, cw / 1100));
        const r = cw >= 900 ? 0.62 : cw >= 560 ? 0.9 : 1.7; D = ((cw - 26) / (cy - sy * r)) * r; W = D / r; y0 = ch - 20 - ((W * -sy + D * cy) * KIT.SIN) / 2; rows = Math.round(Math.sqrt(N * r)); cols = Math.ceil(N / rows);
        const du = W / cols, dv = D / rows, dot = Math.max(1, Math.min(du, dv * KIT.SIN) * cd * 0.62) / cd, c = document.createElement("canvas"), x = c.getContext("2d"); spot = i => [(Math.floor(i / rows) + 0.5) * du - W / 2, ((i % rows) + 0.5) * dv - D / 2]; c.width = cv.width; c.height = cv.height; x.scale(cd, cd);
        const e = 6, ring = [[-W / 2 - e, -D / 2 - e], [W / 2 + e, -D / 2 - e], [W / 2 + e, D / 2 + e], [-W / 2 - e, D / 2 + e]].map(q => at(q[0], q[1], 0)), path = p => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.closePath(); };
        path([ring[0], ring[3], ring[2], [ring[2][0], ring[2][1] + 9], [ring[3][0], ring[3][1] + 9], [ring[0][0], ring[0][1] + 9]]); x.fillStyle = "#24466F"; x.fill(); path(ring); x.fillStyle = "#122A46"; x.fill();
        x.fillStyle = "#7FA6D6"; for (let i = 0; i < N; i++) { const [u, v] = spot(i), q = at(u, v, 0); x.fillRect(q[0] - dot / 2, q[1] - dot / 2, dot, dot); } base = c;
      }
      // the same dots every time, spread evenly with no pattern to see (Roberts' R2 sequence, set on the nearest dot)
      const used = new Set(); reach = []; for (let i = 1; reach.length < Math.min(near, N) && i < N; i++) { const n = Math.min(N - 1, Math.floor(((0.5 + i * 0.7548776662) % 1) * cols) * rows + Math.floor(((0.5 + i * 0.569840291) % 1) * rows)); if (!used.has(n)) { used.add(n); reach.push(spot(n)); } }
      // each one that's required comes from under its own place in the line, so no thread crosses another
      const left = new Set(reach.keys()); picks = Array.from({ length: Math.min(need, reach.length) }, (_, i) => { const u = ((i + 0.5) / need - 0.5) * W * 0.94, v = (((i * 0.382) % 1) - 0.35) * D * 0.7; let m = 1e9, w = 0; for (const n of left) { const h = Math.hypot((reach[n][0] - u) * 1.6, reach[n][1] - v); if (h < m) { m = h; w = n; } } left.delete(w); return [reach[w], u, w]; }); return true;
    };
    const paint = t => { // t: 0 every dot, 1 what is within reach, 2 what is required, in order
      now = t; const a = ease(t), b = ease(t - 1), up = 30 * k * a * (1 - 0.3 * b), top = 128 * k, R = Math.max(4, Math.min(14, (W * 0.94 * cy) / need / 2.5)), mine = new Set(picks.map(p => p[2])); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1 - 0.5 * a; ctx.drawImage(base, 0, 0); ctx.setTransform(cd, 0, 0, cd, 0, 0);
      if (a > 0) {
        ctx.strokeStyle = "#A9C6E8"; ctx.lineWidth = 0.75; ctx.globalAlpha = 0.34 * a * (1 - 0.45 * b); ctx.beginPath(); reach.forEach((p, i) => { if (mine.has(i)) return; const q = at(p[0], p[1], 0), h = at(p[0], p[1], up); ctx.moveTo(...q); ctx.lineTo(...h); }); ctx.stroke();
        ctx.fillStyle = "#DCEAFA"; ctx.globalAlpha = a * (1 - 0.4 * b); const d = 2.4 * Math.max(0.7, k); reach.forEach((p, i) => { if (mine.has(i)) return; const h = at(p[0], p[1], up); ctx.fillRect(h[0] - d / 2, h[1] - d / 2, d, d); });
        const seat = picks.map(([p, u]) => at(p[0] + (u - p[0]) * b, p[1] * (1 - b), up + (top - up) * b)); ctx.globalAlpha = 0.75 * a; ctx.strokeStyle = "#A9C6E8"; ctx.lineWidth = 1; ctx.beginPath(); picks.forEach(([p], i) => { ctx.moveTo(...at(p[0], p[1], 0)); ctx.lineTo(...seat[i]); }); ctx.stroke();
        const run = unit((t - 1.55) / 0.45) * (seat.length - 1); if (run > 0) { ctx.globalAlpha = 1; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(...seat[0]); for (let i = 1; i <= Math.ceil(run); i++) { const f = Math.min(1, run - i + 1); ctx.lineTo(seat[i - 1][0] + (seat[i][0] - seat[i - 1][0]) * f, seat[i - 1][1] + (seat[i][1] - seat[i - 1][1]) * f); } ctx.stroke(); }
        ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "600 13px Inter, system-ui, sans-serif"; seat.forEach((q, i) => { ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(q[0], q[1], 2 + (R - 2) * b, 0, 2 * Math.PI); ctx.fill(); if (R > 10 && b > 0.5) { ctx.fillStyle = "#0C1B2E"; ctx.fillText(String(i + 1), q[0], q[1] + 0.5); } });
      }
      ctx.globalAlpha = 1; cells.forEach((c, i) => c.classList.toggle("on", t >= i - 0.05));
    };
    const play = () => { cancelAnimationFrame(raf); if (!size()) return; if (calm.matches) { paint(2); return; } paint(0); const t0 = performance.now(), go = n => { const s = Math.max(0, (n - t0) / 1000), t = unit((s - 0.5) / 1) + unit((s - 1.9) / 1.5); paint(t); if (t < 2) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); };
    field = (n, r, name) => { need = n; near = r; const c = cells.map(e => e.querySelector("b")); c[1].textContent = num(r); c[2].textContent = num(n); cells[1].querySelector("span").textContent = KIT.put(w.near, { c: name }); if (seen) play(); };
    wrap.classList.add("live");
    // the full plate is there before anybody reaches it, and starts to move when half of it can be seen
    const wait = f => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 600)); wait(() => { if (!seen && size()) paint(0); });
    try { new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { seen = true; o.disconnect(); play(); } }, { threshold: 0.45 }).observe(cv); } catch { seen = true; play(); }
    let was = innerWidth; addEventListener("resize", () => { if (innerWidth === was) return; was = innerWidth; cancelAnimationFrame(raf); if (size()) paint(seen ? 2 : now); });
  }

  /* ---- the whole country at once: a column on every city on file, as tall as its list, in four steps from the nation up to the city itself. The counts were made when the
     page was built (scripts/seo/ontology.mjs, nation) ---- */
  const land = document.querySelector("[data-all]"), sky = land?.querySelector("canvas"), pen = sky?.getContext("2d");
  if (pen) {
    const D = JSON.parse(land.querySelector("[data-all-data]").textContent), pick = land.querySelector("[data-all-biz]"), tip = land.querySelector("[data-all-tip]"), SHADE = [["#FFFFFF", "#D5E3F3", "#B9CEE6"], ["#A9CBF2", "#8DB3E0", "#7298C6"], ["#5C93D1", "#477DBA", "#35659C"], ["#2C5C95", "#234C7E", "#1A3C66"]], unit = v => Math.max(0, Math.min(1, +v || 0)), soft = v => { const x = unit(v); return 1 - (1 - x) ** 3; };
    const read = k => { const s = D.kinds[k][5]; return D.at.map((_, i) => [0, 1, 2, 3].map(j => { const c = s[i * 4 + j]; return c === "." ? 0 : parseInt(c, 36) || 0; })); }, deep = D.at.map((_, i) => i).sort((a, b) => D.at[a][1] - D.at[b][1]), west = D.at.map(p => unit((p[0] - 60) / 1080));
    let kind = pick.value, from = D.at.map(() => [0, 0, 0, 0]), to = read(kind), t = 0, raf = 0, t0 = 0, hot = -1, seen = false, dpr = 1, z = 1, STEP = 8.6, R = 7.4;   // a small map has its columns drawn larger, or nobody could read them
    const size = () => { const b = sky.getBoundingClientRect(); if (!b.width) return false; dpr = Math.min(2, devicePixelRatio || 1); z = b.width / 1200; const g = z < .45 ? 1.75 : z < .75 ? 1.3 : 1; STEP = 8.6 * g; R = 7.4 * g; const w = Math.round(b.width * dpr), h = Math.round(b.height * dpr); if (sky.width !== w || sky.height !== h) { sky.width = w; sky.height = h; } return true; };
    const high = i => { const k = soft(t * 1.7 - west[i] * .7); return [0, 1, 2, 3].map(j => (from[i][j] + (to[i][j] - from[i][j]) * k) * STEP); };
    const col = i => { const [x, y] = D.at[i], h = high(i), r = R * (hot === i ? 1.28 : 1), q = r * .58; let up = 0; if (h[0] + h[1] + h[2] + h[3] < .5) return; for (const j of [3, 2, 1, 0]) { if (h[j] < .4) continue; const a = y - up * KIT.COS, b = a - h[j] * KIT.COS; up += h[j]; pen.fillStyle = SHADE[j][1]; pen.beginPath(); pen.moveTo(x - r, a); pen.lineTo(x, a + q); pen.lineTo(x, b + q); pen.lineTo(x - r, b); pen.fill(); pen.fillStyle = SHADE[j][2]; pen.beginPath(); pen.moveTo(x + r, a); pen.lineTo(x, a + q); pen.lineTo(x, b + q); pen.lineTo(x + r, b); pen.fill(); pen.fillStyle = SHADE[j][0]; pen.beginPath(); pen.moveTo(x - r, b); pen.lineTo(x, b - q); pen.lineTo(x + r, b); pen.lineTo(x, b + q); pen.fill(); } };
    const paint = () => { pen.setTransform(dpr * z, 0, 0, dpr * z, 0, 0); pen.clearRect(0, 0, 1200, 820); for (const i of deep) col(i); };
    const say = n => land.querySelectorAll("[data-all-n]").forEach(e => { e.textContent = num(Math.round(n[+e.dataset.allN])); }), count = land.querySelector("[data-all-k]"); let was = D.kinds[kind], next = was;
    const tick = n => { raf = 0; t = calm.matches ? 1 : unit((n - t0) / 1500); paint(); const e = soft(t), m = [0, 1, 2, 3, 4].map(i => was[i] + (next[i] - was[i]) * e); say(m); count.textContent = num(Math.round(m[4])); if (t < 1) raf = requestAnimationFrame(tick); else was = next; };
    const go = k => { from = D.at.map((_, i) => high(i).map(h => h / STEP)); to = read(k); kind = k; next = D.kinds[k]; hot = -1; tip.hidden = true; t = 0; t0 = performance.now(); if (!size()) return; if (calm.matches) { tick(t0); return; } if (!raf) raf = requestAnimationFrame(tick); };
    pick.addEventListener("change", () => { was = next; go(pick.value); tell("onto_scale", { kind }); });
    biz.addEventListener("change", () => { if (D.kinds[biz.value] && pick.value !== biz.value) { pick.value = biz.value; was = next; if (seen) go(biz.value); else { kind = biz.value; to = read(kind); next = was = D.kinds[kind]; say(was); count.textContent = num(was[4]); } } });
    // a city under the hand says its name and its number, and opens its own list
    const near = e => { const b = sky.getBoundingClientRect(), x = (e.clientX - b.left) / z, y = (e.clientY - b.top) / z; let m = -1, d = Math.max(15, 14 / z); for (const i of deep) { const h = to[i].reduce((a, v) => a + v, 0) * STEP * KIT.COS; if (!h) continue; const dy = y > D.at[i][1] ? y - D.at[i][1] : y < D.at[i][1] - h ? D.at[i][1] - h - y : 0, q = Math.hypot(x - D.at[i][0], dy); if (q <= d) { d = q; m = i; } } return m; };
    const point = i => { if (i === hot) return; hot = i; sky.classList.toggle("hit", i >= 0); tip.hidden = i < 0; if (i >= 0) { const h = to[i].reduce((a, v) => a + v, 0); tip.textContent = KIT.put(D.tip, { city: D.names[i], n: h }); tip.style.left = `${D.at[i][0] * z}px`; tip.style.top = `${(D.at[i][1] - h * STEP * KIT.COS) * z}px`; } if (!raf) paint(); };
    sky.addEventListener("pointermove", e => { if (e.pointerType === "mouse") point(near(e)); }); sky.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") point(-1); });
    sky.addEventListener("click", e => { const i = near(e); if (i < 0) { point(-1); return; } if (hot === i && e.pointerType !== "mouse" || e.pointerType === "mouse") location.href = `${D.plan}?kind=${kind}&city=${D.slugs[i]}`; else point(i); });
    land.querySelector("[data-all-go]").addEventListener("click", () => { const f = document.querySelector("[data-brief]"), n = f && f.elements.next; if (n && n.dataset.own !== "1") { n.dataset.own = "all"; n.value = `${pick.selectedOptions[0].textContent}, ${D.kinds[kind][2]} ${land.querySelector('[data-all-n="2"]').nextElementSibling.textContent}`; const all = [0, 1, 2].map(i => land.querySelector(`[data-all-n="${i}"]`)); n.dispatchEvent(new CustomEvent("pl:footprint", { detail: { what: n.value, n: all.map(x => x.textContent), names: all.map(x => x.nextElementSibling.textContent) } })); } tell("onto_footprint", { kind }); });
    addEventListener("resize", () => { if (size() && seen) paint(); });
    try { new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { seen = true; o.disconnect(); go(kind); } }, { threshold: .3 }).observe(sky); } catch { seen = true; go(kind); }
  }

  /* ---- the briefing: one row in Placetta's database, sent when its button is pressed (site/places.js) ---- */
  const free = /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|qq|163|126|foxmail|sina|sohu|yeah|naver|zoho|mail)\./i, mail = /^[^@\s<>"]{1,64}@[^@\s<>"]+\.[a-z]{2,}$/i;
  form?.elements.next.addEventListener("input", e => { e.target.dataset.own = "1"; });
  /** One request, from the form or from the end of the walk. A company nobody typed is its address's own domain, unless that is a free one. */
  const request = async (f, from) => {
    const v = n => String(f.elements[n]?.value ?? "").trim(), out = f.querySelector("[data-say]"), btn = f.querySelector("button[type=submit]"), email = v("email"), ok = mail.test(email), host = email.split("@")[1] ?? "";
    f.elements.email.setAttribute("aria-invalid", String(!ok)); if (!ok) { out.textContent = w.bad; f.elements.email.focus(); return; }
    btn.disabled = true; out.textContent = w.sending; const company = v("company") || (free.test(host) ? "" : host.toLowerCase());
    try { await window.plPlaces.send({ source: "ontology", industry: biz.value, email, ...(company ? { company: company.slice(0, 300) } : {}), locations: v("scale"), market: v("next").slice(0, 300) || city.selectedOptions[0].textContent, answers: { resolved: `${biz.value} in ${city.value}`, from } }); }
    catch { out.textContent = w.err; btn.disabled = false; return; }
    tell("ontology_request", { scale: v("scale"), from }); f.classList.add("sent"); const done = f.querySelector("[data-done]"); done.hidden = false; done.querySelector("b").textContent = email; done.focus({ preventScroll: true }); f.dispatchEvent(new CustomEvent("pl:sent", { detail: { email, company } }));
  };
  form?.addEventListener("submit", e => { e.preventDefault(); request(form, "form"); });
  // what writes the paper and lights the city behind it (src/site/briefing.ts) comes when somebody is on the way there
  if (form) { const near = () => { const x = document.createElement("script"); x.src = "/briefing.js"; document.head.append(x); }; try { new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); near(); } }, { rootMargin: "1200px 0px" }).observe(form); } catch { near(); } }
  // the two quick questions after it: when, and how many. The last answer is sent once a hand has rested on it
  let more = 0; form?.addEventListener("pl:more", e => { clearTimeout(more); const d = e.detail; more = setTimeout(() => { const email = String(form.elements.email.value).trim(), host = email.split("@")[1] ?? ""; window.plPlaces.send({ source: "ontology", industry: biz.value, email, ...(free.test(host) ? {} : { company: host.toLowerCase() }), locations: d.many ?? "", market: String(form.elements.next.value).trim().slice(0, 300), answers: { from: "briefing", when: d.when ?? "", many: d.many ?? "" } }).then(() => tell("ontology_more", { many: d.many ?? "", when: !!d.when })).catch(() => undefined); }, 1600); });
  fin.addEventListener("submit", e => { e.preventDefault(); request(e.target, "walk"); });

  // a browser that goes Back keeps what was picked in the lists: answer that, not the page's first example
  only(); const link = /^#at=([a-z-]+),([a-z-]+),(\d{1,2})$/.exec(location.hash), has = (s, v) => [...s.options].some(o => o.value === v);
  if (link && has(biz, link[1]) && has(city, link[2])) { city.value = link[2]; biz.value = link[1]; resolve().then(() => X && show(Math.max(0, Math.min(X.rows.length - 1, link[3] - 1)), "link")); }
  else if (biz.value !== root.dataset.biz || city.value !== root.dataset.city) resolve();
})();
