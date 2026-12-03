/* The crew row: Odelia and her store bots come alive the way a row of characters should.
   When the row scrolls into view they pop in one after another (opacity and a 0.72 scale, 0.46 s each, 70 ms apart).
   Then each one lives on its own clock, after Grok Bot's row: a calm beat, then a mood (leaning to look with its eyes
   rounded, stepping back and forward, a happy bounce with its eyes closed in arcs, a small rock), then calm again, each starting at a
   different point of its list and running a little faster or slower than its neighbours. They blink at random, their
   eyes follow the pointer, and a click or a tap gives that one happy eyes and a bounce while its neighbours look round.
   Everything moves with transforms only (the Web Animations API), only while the row is on screen and the tab is
   visible; under reduced motion they simply appear. No library, no canvas. */
(() => {
  const row = document.querySelector(".cr-row");
  if (!row || !row.animate) return;
  const bots = [...row.querySelectorAll(".cr-b")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(.22,1,.36,1)";
  row.classList.add("cr-js");

  const parts = bots.map(li => ({
    li,
    body: li.querySelector("svg"),
    look: li.querySelector(".cr-look"),
    eyes: li.querySelector(".cr-eyes"),
    moving: null,
    eyeAnim: null,
    timer: 0,
    blinkTimer: 0,
  }));

  const rand = (a, b) => a + Math.random() * (b - a);
  const joy = (p, ms) => {
    p.li.classList.add("joy");
    setTimeout(() => p.li.classList.remove("joy"), ms);
  };

  /* Moods, each a set of keyframes on the body (individual transform properties, so the row's own tilt and lift stay). */
  /* Moods, after Grok Bot's row: the bodies lean and rock (never tip over), step back and forward in depth, bob a little,
     and the faces do most of the acting: eyes slide to look, round into dots, close into happy arcs. Individual transform
     properties, so each character's own tilt and lift stay. */
  const lean = (p, deg, ms, extra = {}) => p.body.animate(
    [{ rotate: "0deg", ...extra.from }, { rotate: `${deg}deg`, offset: .3, ...extra.mid }, { rotate: `${deg * .85}deg`, offset: .72, ...extra.mid }, { rotate: "0deg", ...extra.from }],
    { duration: ms, easing: "cubic-bezier(.45,0,.25,1)" });
  const MOODS = {
    idle: p => p.body.animate(
      [{ scale: "1 1", rotate: "0deg" }, { scale: "1.03 .97", rotate: "-5deg", translate: "0 2%" }, { scale: "1 1", rotate: "0deg" }],
      { duration: 2000, easing: "ease-in-out" }),
    happy: p => {
      joy(p, 1500);
      return p.body.animate([
        { translate: "0 0", scale: "1 1", rotate: "0deg" },
        { translate: "0 2%", scale: "1.06 .94", rotate: "0deg", offset: .15 },
        { translate: "0 -7%", scale: ".97 1.04", rotate: "12deg", offset: .38 },
        { translate: "0 0", scale: "1.03 .97", rotate: "10deg", offset: .62 },
        { translate: "0 0", scale: "1 1", rotate: "0deg" },
      ], { duration: 1500, easing: "ease-in-out" });
    },
    curious: p => {
      eyeShift(p, -7, 1600); eyeDot(p, 1600);
      return lean(p, -17, 1600);
    },
    surprised: p => {
      eyeDot(p, 900, 1.2);
      return p.body.animate([{ scale: "1 1" }, { scale: "1.07 1.07", offset: .2, easing: "ease-out" }, { scale: "1.04 1.04", offset: .6 }, { scale: "1 1" }], { duration: 900 });
    },
    playful: p => {
      eyeShift(p, 6, 1800);
      return p.body.animate([{ rotate: "0deg" }, { rotate: "-15deg" }, { rotate: "14deg" }, { rotate: "0deg" }], { duration: 1800, easing: "ease-in-out" });
    },
    proud: p => {
      joy(p, 1700);
      return p.body.animate([{ scale: "1 1" }, { scale: ".78 .78", offset: .3 }, { scale: "1.04 1.04", offset: .65 }, { scale: "1 1" }], { duration: 1700, easing: "cubic-bezier(.45,0,.25,1)" });
    },
    excited: p => {
      joy(p, 1300);
      const hop = [{ translate: "0 0", scale: "1 1" }, { translate: "0 -9%", scale: ".97 1.04" }, { translate: "0 0", scale: "1.04 .96" }];
      return p.body.animate([...hop, ...hop.slice(1), { translate: "0 0", scale: "1 1" }], { duration: 1100, easing: "ease-in-out" });
    },
    // a click or a tap plays Grok Bot's happy turn at once: the eyes close into arcs and slide across the face as the
    // body turns one way and then the other (a skew and a lean stand in for the turn in depth), with a small bounce
    pressed: p => {
      joy(p, 1500);
      p.look?.animate([{ translate: "0 0" }, { translate: "-7px -3px", offset: .25 }, { translate: "-6px -3px", offset: .45 }, { translate: "6px -2px", offset: .7 }, { translate: "0 0" }],
        { duration: 1500, easing: "cubic-bezier(.45,0,.25,1)", composite: "add" });
      return p.body.animate([
        { transform: "skewX(0deg)", translate: "0 0", scale: "1 1", rotate: "0deg" },
        { transform: "skewX(0deg)", translate: "0 3%", scale: "1.08 .92", rotate: "0deg", offset: .1 },
        { transform: "skewX(7deg)", translate: "0 -8%", scale: ".96 1.05", rotate: "-13deg", offset: .28 },
        { transform: "skewX(6deg)", translate: "0 0", scale: "1.03 .97", rotate: "-11deg", offset: .46 },
        { transform: "skewX(-6deg)", translate: "0 -3%", scale: "1 1", rotate: "10deg", offset: .72 },
        { transform: "skewX(0deg)", translate: "0 0", scale: "1 1", rotate: "0deg" },
      ], { duration: 1500, easing: "cubic-bezier(.45,0,.25,1)" });
    },
  };

  function eyeScale(p, k, ms) {
    if (!p.eyes) return;
    p.eyeAnim?.cancel();
    p.eyeAnim = p.eyes.animate([{ scale: "1" }, { scale: `${k}`, offset: .2 }, { scale: `${k}`, offset: .7 }, { scale: "1" }], { duration: ms, easing: "ease-out" });
  }
  /* pills round into dots: looking hard at something */
  function eyeDot(p, ms, k = 1) {
    if (!p.eyes) return;
    p.eyeAnim?.cancel();
    p.eyeAnim = p.eyes.animate([{ scale: "1 1" }, { scale: `${k} ${.55 * k}`, offset: .2 }, { scale: `${k} ${.55 * k}`, offset: .75 }, { scale: "1 1" }], { duration: ms, easing: "ease-in-out" });
  }
  function eyeShift(p, dx, ms) {
    if (!p.look) return;
    p.look.animate([{ translate: "0 0" }, { translate: `${dx}px 0`, offset: .25 }, { translate: `${dx}px 0`, offset: .75 }, { translate: "0 0" }],
      { duration: ms, easing: "ease-in-out", composite: "add" });
  }
  function blink(p) {
    if (!p.eyes || p.li.classList.contains("joy")) return;
    p.eyeAnim?.cancel();
    p.eyeAnim = p.eyes.animate([{ scale: "1 1" }, { scale: "1 .1", offset: .45 }, { scale: "1 1" }], { duration: 170, easing: "ease-in-out" });
  }

  /* Each bot's script: calm, a mood, calm, another mood, rotated and paced per bot so the row never moves in step. */
  const SETS = [
    [["idle", 2200], ["happy", 2600], ["idle", 1800], ["curious", 2800]],
    [["idle", 1800], ["curious", 2600], ["idle", 2300], ["playful", 2800]],
    [["idle", 2500], ["proud", 2400], ["idle", 1700], ["happy", 3000]],
    [["idle", 2000], ["excited", 2400], ["idle", 2100], ["surprised", 2200]],
  ];
  const scripts = parts.map((_, i) => {
    const s = SETS[i % SETS.length], at = i % s.length, pace = .82 + ((7 * i) % 6) * .07;
    return [...s.slice(at), ...s.slice(0, at)].map(([mood, ms]) => [mood, Math.round(ms * pace)]);
  });

  let live = false;
  function step(p, i, k) {
    if (!live) return;
    const [mood, ms] = scripts[i][k % scripts[i].length];
    if (!p.moving || p.moving.playState !== "running") p.moving = MOODS[mood](p);
    p.timer = setTimeout(() => step(p, i, k + 1), ms);
  }
  function blinks(p, first) {
    if (!live) return;
    p.blinkTimer = setTimeout(() => { blink(p); blinks(p, false); }, first ? rand(1500, 9000) : rand(9000, 18000));
  }
  function start() {
    if (live || still) return;
    live = true;
    parts.forEach((p, i) => { p.timer = setTimeout(() => step(p, i, 0), 900 + i * 70); blinks(p, true); });
  }
  function stop() {
    live = false;
    parts.forEach(p => { clearTimeout(p.timer); clearTimeout(p.blinkTimer); });
  }

  /* In: one after another, once. */
  let shown = false;
  function show() {
    if (shown) return;
    shown = true;
    row.classList.add("cr-in");
    bots.forEach((b, i) => b.animate([{ opacity: 0, scale: ".72" }, { opacity: 1, scale: "1" }],
      { duration: still ? 0 : 460, delay: still ? 0 : 200 + 70 * i, easing: EASE, fill: "backwards" }));
  }
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      if (e.isIntersecting) { show(); if (!document.hidden) start(); } else stop();
    }
  }, { rootMargin: "-40px 0px" });
  io.observe(row);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (shown) start(); });

  /* A click or tap: that one is pleased, its neighbours turn and look. */
  row.addEventListener("click", e => {
    const li = e.target.closest(".cr-b");
    if (!li || still) return;
    const i = bots.indexOf(li), p = parts[i];
    p.moving?.cancel();
    p.moving = MOODS.pressed(p);
    // the nearest one shown on each side (a phone shows five of the thirteen)
    const near = d => { for (let j = i + d; j >= 0 && j < parts.length; j += d) if (parts[j].li.offsetParent) return j; return -1; };
    for (const j of [near(-1), near(1)]) {
      const n = parts[j];
      if (!n) continue;
      setTimeout(() => {
        eyeShift(n, j < i ? 7 : -7, 1400);
        eyeDot(n, 1400);
      }, 140);
    }
  });

  /* Eyes follow the pointer, a few units at most, on screens with a mouse. */
  if (!still && matchMedia("(hover: hover)").matches) {
    let raf = 0, px = 0, py = 0;
    addEventListener("pointermove", e => {
      px = e.clientX; py = e.clientY;
      if (raf || !live) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        for (const p of parts) {
          if (!p.look) continue;
          const r = p.li.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, d / 400) * 3.5;
          p.look.style.translate = `${((dx / d) * k).toFixed(2)}px ${((dy / d) * k * .7).toFixed(2)}px`;
        }
      });
    }, { passive: true });
  }
})();
