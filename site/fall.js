/* The Yesfall (2026-12-30). The founder: "explain the new, sexy way that we get them results … give the process a name so it sounds one of a kind".

   Fifteen forms stand in line on a street at night, up to the door of a dark coffee shop; one yes, and each takes the next down with
   it until the last one turns on the lights (scripts/art/fall). The film is 24 frames a second from the frame before the push, so what is said under it
   goes by its own clock: which filing just landed. They are the filings of the shop cut open above, in the order its plan has them
   (guides/plan/san-francisco.json). Pressed, it runs. Left alone for a few seconds with the line in full view, it runs by itself, once. */
(() => {
  const box = document.getElementById("yesfall"), { t, L, track } = window.placettaPage || {}; if (!box || !t) return;
  const $ = s => box.querySelector(s), stage = $("[data-fl-stage]"), film = $("[data-fl-film]"), lit = $("[data-fl-lit]"), tick = $("[data-fl-tick]"), go = $("[data-fl-go]"), word = go.firstElementChild, calm = matchMedia("(prefers-reduced-motion:reduce)");
  const FIRST = 7, START = 8, GAP = 4.1, FALL = 7.4, N = 15, FPS = 24, lands = i => (START + GAP * i + FALL - FIRST) / FPS;   // fall.py's own numbers
  let ready = false, rows = null, raf = 0, on = -1, ran = false, wait = 0, seen = false, dead = 0, slow = 0;
  const hant = () => document.documentElement.lang === "zh-Hant", name = r => L() ? (hant() && r[6].z && r[6].z[0]) || r[1] : r[0];
  const load = () => { if (ready) return; ready = true; lit.src = lit.dataset.src; if (!calm.matches) { for (const [u, k] of [["/media/yesfall.webm", 'video/webm; codecs="av01.0.05M.08"'], ["/media/yesfall.mp4", "video/mp4"]]) { const s = document.createElement("source"); s.src = u; s.type = k; film.append(s); } film.preload = "auto"; film.load(); }
    fetch("/guides/plan/san-francisco.json").then(r => r.ok ? r.json() : null).then(j => { if (j) rows = j.g["coffee-shop"].f.map(i => j.f[i]); }).catch(() => {}); };
  const say = i => { if (i === on) return; on = i; tick.textContent = ""; if (i < 0) return; const b = document.createElement("b"); b.textContent = t(i >= N ? "fl.end" : "fl.on"); tick.append(...(i >= N || !rows || !rows[i] ? [b] : [b, name(rows[i])])); };
  const beat = () => { raf = 0; const at = film.currentTime; let i = -1; while (i + 1 < N && at >= lands(i + 1)) i++; say(at >= lands(N - 1) + .28 ? N : i); if (!film.paused && !film.ended) raf = requestAnimationFrame(beat); };
  const done = () => { say(N); stage.classList.add("yf-done"); word.textContent = t("fl.again"); word.removeAttribute("data-i18n"); go.setAttribute("aria-label", t("fl.again")); };
  const run = how => { load(); clearTimeout(wait); ran = true; track("yesfall", { how }); if (calm.matches) { stage.classList.toggle("yf-done"); return; } if (dead > 1) { done(); return; } clearTimeout(slow); slow = setTimeout(() => { if (film.currentTime < .05) { film.pause(); stage.classList.remove("play"); done(); } }, 5000); stage.classList.remove("yf-done"); say(-1); film.currentTime = 0; const p = film.play(); stage.classList.add("play"); if (p) p.then(() => { if (!raf) raf = requestAnimationFrame(beat); }, () => { stage.classList.remove("play"); done(); }); };
  film.addEventListener("ended", done); // a film that can't come is no reason to leave the lights off: neither kind of it was sent (each says so by itself, and play() then waits for ever), or it is too slow
  film.addEventListener("error", e => { dead += e.target === film ? 2 : 1; if (ran && dead > 1) done(); }, true); go.addEventListener("click", () => run("press"));
  new MutationObserver(() => { if (stage.classList.contains("yf-done")) { word.textContent = t("fl.again"); on = -2; say(N); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  load(); if (calm.matches) return;
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; clearTimeout(wait); if (seen && !ran) wait = setTimeout(() => { if (seen && !ran && !document.hidden) run("alone"); }, 3800); if (!seen && !film.paused) film.pause(); else if (seen && ran && film.paused && !film.ended && stage.classList.contains("play") && !stage.classList.contains("yf-done")) film.play().then(() => { if (!raf) raf = requestAnimationFrame(beat); }, done); }, { threshold: .7 }).observe(stage);
})();
