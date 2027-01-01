/* A doubt on one side of the scale; proof, a demo, a review and a guarantee on the other (2026-12-31). The founder: "make our customers section: stack proof,
   demos, reviews and guarantees that are unique and one of a kind ... tip them over the edge now they buy".

   The doubt drops in iron. Each thing that answers it lands in brass, and what it says appears beside the scale as it lands; on a phone, as the visitor reads
   down to it. The last one tips the beam and the doubt goes over the edge; its name above is crossed out. Which doubts people pick is counted (event "doubt").

   The parts are photographs of one balance, taken straight on (scripts/art/weigh). Lengths are in its own units; --u is one unit in pixels. */
(() => {
  const box = document.getElementById("doubt"), { t, track, reviews } = window.placettaPage || {}; if (!box || !t) return;
  const $ = s => box.querySelector(s), $$ = s => [...box.querySelectorAll(s)], stage = $("[data-wg-stage]"), beam = $("[data-wg-beam]"), lp = $("[data-wg-l]"), rp = $("[data-wg-r]"), fe = $("[data-wg-iron]"), de = $("[data-wg-disc]"), go = $("[data-wg-go]"), said = $("[data-wg-said]");
  const PIV = 3.9392, ARM = 2.35, DROP = 2.6787, DH = .3979, R = Math.PI / 180, calm = matchMedia("(prefers-reduced-motion:reduce)").matches, G = 30, TIP = [7.5, 3, -3.4, -11.5], HEAVY = 11, beat = new Set();
  let cur = "", n = 0, a = 0, va = 0, to = 0, pl = 0, vl = 0, pr = 0, vr = 0, iron = null, disc = null, last = 0, raf = 0, wait = 0, u = 80, on = false, seen = false;   // a: the beam, degrees, the doubt's side down; pl, pr: how far each pan swings
  const size = () => { u = Math.min(stage.clientWidth / 7.02, 122); stage.style.setProperty("--u", u + "px"); draw(); };
  const hook = s => [s * ARM * Math.cos(a * R), PIV + s * ARM * Math.sin(a * R)];                                                          // s: -1 the doubt's side, 1 ours
  const put = (e, x, y, r) => { e.style.transform = `translate(${(x * u).toFixed(2)}px,${(-y * u).toFixed(2)}px) rotate(${r.toFixed(2)}deg)`; };
  function draw() { put(beam, 0, PIV, -a); let h = hook(-1); put(lp, h[0], h[1], pl); h = hook(1); put(rp, h[0], h[1], pr); if (iron) put(fe, iron.x, iron.y, iron.r); if (disc) put(de, disc.x, disc.y, disc.r); }
  const show = (p, k) => p.querySelectorAll("img").forEach(i => i.classList.toggle("v", i.dataset.k === k));
  const word = () => $$("[data-wg-word]").forEach(e => { e.textContent = t("wg." + cur); }), rows = () => [...$(`[data-wg-set="${cur}"]`).children];
  function step(now) {
    const dt = Math.min(.034, (now - last) / 1000 || .016); last = now; const m = dt / 4;
    for (let k = 0; k < 4; k++) {                                                                                                         // four small steps: the same swing on a slow phone as on a fast one
      va += ((to - a) * 46 - va * 5.4) * m; a = Math.max(-14, Math.min(14, a + va * m)); vl += (-pl * 34 - vl * 2.6 + va * .22) * m; pl = Math.max(-9, Math.min(9, pl + vl * m)); vr += (-pr * 34 - vr * 2.6 + va * .22) * m; pr = Math.max(-9, Math.min(9, pr + vr * m));
      if (iron) { iron.vy -= G * m; iron.y += iron.vy * m; iron.x += iron.vx * m; iron.r += iron.vr * m; const h = hook(-1); if (!iron.out) { iron.x = h[0]; if (iron.y <= h[1] - DROP) { iron = null; fe.classList.remove("v"); show(lp, "d"); lp.classList.add("d"); to = HEAVY; va += 46; vl += 30; setTimeout(next, 900); } } else if (iron.y < -1.2) { iron = null; fe.classList.remove("v"); } }
      if (disc) { disc.vy -= G * m; disc.y += disc.vy * m; const h = hook(1); disc.x = h[0]; if (disc.y <= h[1] - DROP + n * DH) { disc = null; de.classList.remove("v"); land(); } }
    }
    draw(); if (iron || disc || Math.abs(to - a) + Math.abs(va) + Math.abs(pl) + Math.abs(vl) + Math.abs(pr) + Math.abs(vr) > .05) raf = requestAnimationFrame(step); else raf = 0;
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
  function land() {
    const r = rows(); n++; show(rp, String(n)); rp.dataset.n = n; r[n - 1]?.classList.add("on"); to = TIP[n - 1 + (4 - r.length)] ?? TIP[3]; va -= 34; vr -= 22; wake();
    if (n < r.length) { wait = setTimeout(next, 1500); return; }
    wait = setTimeout(() => { show(lp, "0"); lp.classList.remove("d"); const h = hook(-1); iron = { x: h[0], y: h[1] - DROP + .1, vx: -4.4, vy: 10.5, r: 0, vr: -210, out: true }; fe.classList.add("v"); beat.add(cur); $(`[data-wg-d="${cur}"]`).classList.add("wg-no"); said.textContent = t(beat.size === 4 ? "wg.n2" : "wg.n1"); go.classList.add("on"); track("doubt", { which: cur, beat: beat.size }); wake(); }, 260);
  }
  // the next weight waits until what it says is on the visitor's screen
  function next() { clearTimeout(wait); if (iron || disc) return; const e = rows()[n]; if (!e) return; const b = e.getBoundingClientRect(); if (b.top > innerHeight * .9 || document.hidden) { wait = setTimeout(next, 250); return; }
    de.querySelector("b").textContent = t(e.dataset.wgK); const h = hook(1); disc = { x: h[0], y: PIV + 1.4, vy: 0, r: 0 }; de.classList.add("v"); wake(); }
  function set(k) { cur = k; $$("[data-wg-d]").forEach(b => b.setAttribute("aria-pressed", b.dataset.wgD === k)); $$("[data-wg-set]").forEach(s => { s.hidden = s.dataset.wgSet !== k; }); word(); names(); }
  const names = () => rp.querySelectorAll("b").forEach((b, i) => { b.textContent = rows()[i] ? t(rows()[i].dataset.wgK) : ""; });
  function start(k, by) {
    clearTimeout(wait); set(k); go.classList.remove("on"); n = 0; rp.dataset.n = 0; show(rp, "0"); show(lp, "0"); lp.classList.remove("d"); disc = null; de.classList.remove("v"); rows().forEach(e => e.classList.remove("on")); $(`[data-wg-d="${k}"]`).classList.remove("wg-no"); beat.delete(k); to = 0; if (by) track("doubt_pick", { which: k });
    if (calm) { rows().forEach(e => e.classList.add("on")); n = rows().length; rp.dataset.n = n; show(rp, String(n)); show(lp, "d"); lp.classList.add("d"); a = to = TIP[3]; draw(); go.classList.add("on"); return; }
    iron = { x: -ARM, y: PIV + 1.1, vx: 0, vy: 0, r: 0, vr: 0 }; fe.classList.add("v"); wake();
  }
  box.classList.add("js"); reviews(); set("a"); size(); new ResizeObserver(size).observe(stage);
  $$("[data-wg-d]").forEach(b => b.addEventListener("click", () => { seen = true; start(b.dataset.wgD, 1); }));
  new MutationObserver(() => { reviews(); word(); names(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (calm) start("a"); else new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); if (!seen) start("a"); } }, { threshold: .55 }).observe(stage);
})();
