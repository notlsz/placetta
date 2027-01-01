/* The waiting room and the empty shop (scripts/seo/reader-pages.mjs, 2026-12-31). Without this file both are there to be read, start to end.

   /stuck       the red sign calls the number of whatever is being read; at the reader's own number it blinks and goes out, and their ticket falls.
   /empty-shop  the shop answers what is being read: dark, a little of what they imagined, papered, open. A hand on the glass sees in at any time. */
(() => {
  const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion:reduce)").matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), track = (n, p) => { try { window.plTrack?.(n, p); } catch {} };
  root.classList.add("js-rd");
  /** How much of a line is said: nothing before it comes, all of it in the middle, nothing once it has gone. lo, hi: where, in screens from the top. */
  const say = (els, lo, hi) => els.forEach(e => { const r = e.getBoundingClientRect(), h = innerHeight, y = (r.top + r.height / 2) / h; e.style.setProperty("--v", calm ? 1 : clamp((hi - y) / .12, 0, 1) * clamp((y - lo) / .10, 0, 1)); });
  const onScroll = f => { let q = 0; const go = () => { q = 0; f(); }; addEventListener("scroll", () => { q ||= requestAnimationFrame(go); }, { passive: true }); addEventListener("resize", go); f(); };

  const sk = document.querySelector("[data-sk]"); if (sk) {
    // five by seven dots a letter, the way those signs have been made since the eighties
    const F = { B: [30, 17, 17, 30, 17, 17, 30], 0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12] }, AT = [1.5, 10.5, 16.5, 22.5];
    const led = sk.querySelector("[data-sk-led]"), cv = led.querySelector("canvas"), g = cv.getContext("2d"), rows = [...sk.querySelectorAll("[data-n]")], lines = [...sk.querySelectorAll("li p")], tk = sk.querySelector("[data-sk-ticket]"), dn = sk.querySelector("[data-sk-down]"), said = sk.querySelector(".sk-end h2"); let shown = "", lit = 1, T = 0, gone = 0, down = false;
    const draw = (s, on) => { const w = cv.clientWidth, k = Math.min(3, devicePixelRatio || 1); cv.width = w * k; cv.height = w * 9 / 29 * k; const u = cv.width / 29; g.clearRect(0, 0, cv.width, cv.height);
      for (const lit of [0, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 35; j++) { const b = on && (F[s[i]][j / 5 | 0] >> (4 - j % 5)) & 1; if (b != lit) continue; g.shadowColor = "#FF2A12"; g.shadowBlur = b ? u * .8 : 0; g.fillStyle = b ? "#FF4A2E" : "rgba(255,60,36,.085)"; g.beginPath(); g.arc((AT[i] + j % 5 + .1) * u, (1.5 + (j / 5 | 0)) * u, u * .39, 0, 7); g.fill(); } };
    // at the reader's own number it blinks, goes out, and is drawn up out of the way: what follows isn't said by a sign
    const call = n => { if (n === shown) return; shown = n; clearInterval(T); clearTimeout(gone); led.classList.remove("gone"); lit = 1; draw("B" + n, 1); led.setAttribute("aria-label", `${led.dataset.w} B ${n}`);
      if (n === "087") { track("stuck_called", {}); let k = 0; if (!calm) T = setInterval(() => { lit ^= 1; draw("B087", lit); if (++k > 6) { clearInterval(T); lit = 1; draw("B087", 1); } }, 240); gone = setTimeout(() => { clearInterval(T); lit = 0; draw("B087", 0); led.classList.add("gone"); }, 2900); } };
    // and however fast they read, no words pass behind it: they fade as they come up to it (the veil, readers.css), and what is said after it pushes it up
    onScroll(() => { const veil = led.offsetHeight + 28, low = parseFloat(getComputedStyle(led).top) + veil; sk.style.setProperty("--veil", veil + "px"); sk.style.setProperty("--up", Math.min(0, said.getBoundingClientRect().top - low).toFixed(1) + "px"); say(lines, .33, .94); const m = innerHeight * .62; let n = "041"; for (const e of rows) if (e.getBoundingClientRect().top < m) n = e.dataset.n; call(n); if (!down && dn.getBoundingClientRect().top < innerHeight * .66) { down = true; if (!calm) setTimeout(() => tk.classList.add("gone"), 700); } });
    addEventListener("resize", () => draw("B" + shown, lit)); document.fonts?.ready.then(() => draw("B" + shown, lit));
    const v = document.querySelector("[data-sk-film]"); if (v && !calm) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); }), { threshold: .35 }).observe(v);
  }

  const es = document.querySelector("[data-es]"); if (es) {
    const p = es.querySelector("[data-es-stage]"), d = es.querySelector("[data-es-dark]"), w = es.querySelector("[data-es-paper]"), look = es.querySelector("[data-es-look]"), said = [...es.querySelectorAll("[data-s]")], small = matchMedia("(max-width:899px)");
    let r = 0, to = 0, x = 50, y = 84, tx = 50, ty = 84, o = 1, oto = 1, raf = 0, seen = false, held = false;       // the hole a hand makes: how wide, in heights of the picture, and where
    const paint = () => { r += (to - r) * .13; x += (tx - x) * .2; y += (ty - y) * .2; o += (oto - o) * .07; d.style.setProperty("--r", (r * p.clientHeight).toFixed(1) + "px"); d.style.setProperty("--px", x.toFixed(2) + "%"); d.style.setProperty("--py", y.toFixed(2) + "%"); d.style.setProperty("--o", o.toFixed(3)); raf = Math.abs(to - r) + Math.abs(oto - o) + (Math.abs(tx - x) + Math.abs(ty - y)) / 100 > .002 ? requestAnimationFrame(paint) : 0; }, wake = () => { raf ||= requestAnimationFrame(paint); };
    const peek = (e, big) => { const b = p.getBoundingClientRect(); tx = clamp((e.clientX - b.left) / b.width * 100, 0, 100); ty = clamp((e.clientY - b.top) / b.height * 100, 62, 92); if (r < .01) { x = tx; y = ty; } to = big; wake(); look.classList.add("off"); if (!seen) { seen = true; track("empty_peek", {}); } }, off = () => { held = false; to = 0; wake(); };
    p.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || held) peek(e, held ? .30 : .19); }); p.addEventListener("pointerdown", e => { if (e.target === look) return; held = true; peek(e, .28); }); addEventListener("pointerup", off); addEventListener("pointercancel", off); p.addEventListener("pointerleave", off);
    // a hand on the glass, for whoever presses the button: it stays there for as long as a look takes
    look.addEventListener("click", () => { track("empty_look", {}); look.classList.add("off"); tx = x = 38; ty = y = 84; to = .29; wake(); setTimeout(() => { if (to) { tx = 64; wake(); } }, 1100); setTimeout(off, 3600); });
    const IS = { dark: [1, 0], some: [.80, 0], most: [.36, 0], open: [0, 0], shut: [1, 1] };
    onScroll(() => { const s = small.matches, H = innerHeight; let k = "dark";
      for (const e of said) { const q = e.firstElementChild, b = e.getBoundingClientRect(), c = q.getBoundingClientRect(), mid = (c.top + c.height / 2) / H; if (e.classList.contains("es-q")) q.style.setProperty("--v", calm ? 1 : s ? clamp((.40 - b.top / H) / .12, 0, 1) * clamp((b.bottom / H - .40) / .10, 0, 1) : clamp((.90 - mid) / .12, 0, 1) * clamp((mid - .06) / .10, 0, 1)); if (s ? b.top / H < .34 : mid < .72) k = e.dataset.s; }
      const [a, b] = IS[k]; oto = a; w.classList.toggle("on", !!b); if (scrollY > H * .7) look.classList.add("off"); if (calm) o = a; wake(); });
  }
})();
