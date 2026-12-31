/* The crew row: Odelia and her store bots, acting the way Grok Bot's row acts (grok.com/product/bot, measured Dec 2).
   Their drawings are untouched; only how they move is here.

   What was measured there, and is copied here:
   - They act pose to pose. A pose is reached fast (250 to 350 ms on a spring ease) and then held; nothing drifts.
   - A look is the whole face travelling across the body (about an eighth of its width), lifting and tilting, while the
     body turns a little the same way. Left in 350 ms, across to the right in 300 ms, held 330 ms, back in 250 ms with
     the eyes rounded into dots, held 400 ms.
   - A step back is a slow shrink to about 0.72 over 1.3 s with the body turned, held 600 ms, then a quick return.
   - A happy hop is fast: about 170 ms up and 150 ms down, a deep squash on landing, twice, with the eyes closed in arcs.
   - Between acts they stand still. Each one starts at a different act and runs at its own pace.

   Grok's row does not answer a click. Ours does: the one you press squashes, hops twice with happy eyes and looks both
   ways, at once, and its neighbours turn to look at it.

   Poses are CSS transitions on the individual transform properties, so a press in the middle of any act bends the
   motion from wherever it is. Only while the row is on screen and the tab is visible. Under reduced motion nothing
   moves: they appear, and a press only closes the eyes in a smile. No library, no canvas. */
(() => {
  const row = document.querySelector(".cr-row");
  if (!row) return;

  /* The holidays, by the visitor's own date, from December 1 to January 6: Odelia wears her maroon Christmas hat, a
     store's Odelia a green one, and a reindeer, a gingerbread man and a nutcracker join the row in place of the lychee, the latte,
     the mangosteen and the peach bun, so the row keeps its size. ?xmas=1 or ?xmas=0 shows either, any day. The app dresses Odelia on the
     same days (src/season.ts). */
  const ask = new URLSearchParams(location.search).get("xmas"), now = new Date();
  const xmas = ask === "1" || (ask !== "0" && (now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 6)));
  row.querySelectorAll(xmas ? ".cr-nx" : ".cr-x, .cr-hat").forEach(n => n.remove());
  row.classList.toggle("cr-xmas", xmas);
  /* On the same days snow falls past the hero and settles on the box where a visitor starts (site/snow.js): fetched here,
     after the page's own scripts, when the browser has a moment. ?xmas=0 stops it too. */
  // and, where the forms are still coming down from the shop's windows (site/yes.js), once the last has let go: one thing at a time
  if (xmas) { let asked = false; const ask = () => { if (asked) return; asked = true; (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => { const s = document.createElement("script"); s.src = "/snow.js"; s.async = true; document.head.appendChild(s); }); }; if (window.placettaOpen || !document.querySelector("#top .sg-d")) ask(); else { addEventListener("placetta:open", ask, { once: true }); setTimeout(ask, 6000); } }
  /* Its name for screen readers, in the page's language (the page switches language in place). */
  const NAMES = {
    en: ["Odelia among her store bots: a bao, a xiaolongbao, a milk tea, a quokka, a croissant, a lychee, a latte, a red panda, a panda, a mangosteen, a peach bun, a highland cow, a little bucket bag, a longan, an egg tart, a bowl of matcha and the moon",
      "Odelia in a maroon Christmas hat among her store bots: a bao, a xiaolongbao, a milk tea, a quokka, a croissant, a red panda, a store's Odelia in a green Christmas hat, a reindeer with a red nose, a gingerbread man, a nutcracker, a panda, a highland cow, a little bucket bag, a longan, an egg tart, a bowl of matcha and the moon"],
    zh: ["Odelia 和每家店的小机器人：包子、小笼包、奶茶、短尾矮袋鼠、可颂、荔枝、拿铁、小熊猫、熊猫、山竹、寿桃包、高地牛、小水桶包、龙眼、蛋挞、一碗抹茶和月亮",
      "戴着酒红色圣诞帽的 Odelia 和每家店的小机器人：包子、小笼包、奶茶、短尾矮袋鼠、可颂、小熊猫、戴着墨绿色圣诞帽的门店 Odelia、红鼻子驯鹿、姜饼人、胡桃夹子、熊猫、高地牛、小水桶包、龙眼、蛋挞、一碗抹茶和月亮"],
  };
  const name = () => {
    const v = NAMES[/^zh/i.test(document.documentElement.lang) ? "zh" : "en"][xmas ? 1 : 0];
    if (row.getAttribute("aria-label") !== v) row.setAttribute("aria-label", v);
  };
  name();
  new MutationObserver(name).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if (!row.animate) return;
  const bots = [...row.querySelectorAll(".cr-b")];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SPRING = "cubic-bezier(.25,1,.5,1)", OUT = "cubic-bezier(.2,.7,.3,1)", IN = "cubic-bezier(.55,0,.85,.45)", SLOW = "cubic-bezier(.45,0,.25,1)";
  row.classList.add("cr-js");

  const parts = bots.map((li, i) => {
    const look = li.querySelector(".cr-look"), hat = li.querySelector(".cr-hat");
    for (const g of [look, hat]) if (g) { g.style.transformBox = "fill-box"; g.style.transformOrigin = "center"; }
    // k: how far the face travels on a look (the gingerbread man's face sits on a small head, so it goes a little way)
    return { li, body: li.querySelector("svg"), look, hat, k: +li.dataset.k || 1, eyes: li.querySelector(".cr-eyes"), gen: 0, timer: 0, blinkTimer: 0, joyTimer: 0, at: 0,
      dir: i % 2 ? 1 : -1, pace: .82 + ((7 * i) % 6) * .07 };
  });

  /* One pose: where the body is (x, y in % of its box; sx, sy; r degrees of lean; k degrees of turn), where the face is
     on it (fx, fy in drawing units; fr tilt; fs foreshortening), and what the eyes are doing (pill, dot, joy). */
  function pose(p, o, ms, ez = SPRING) {
    const t = `${ms}ms ${ez}`;
    p.body.style.transition = `translate ${t}, scale ${t}, rotate ${t}, transform ${t}`;
    p.body.style.translate = `${o.x || 0}% ${o.y || 0}%`;
    p.body.style.scale = `${o.sx ?? 1} ${o.sy ?? 1}`;
    p.body.style.rotate = `${o.r || 0}deg`;
    p.body.style.transform = `skewX(${o.k || 0}deg)`;
    if (p.look) {
      p.look.style.transition = `translate ${t}, scale ${t}, rotate ${t}`;
      p.look.style.translate = `${(o.fx || 0) * p.k}px ${(o.fy || 0) * p.k}px`;
      p.look.style.rotate = `${o.fr || 0}deg`;
      p.look.style.scale = `${o.fs ?? 1} 1`;
    }
    // a hat is worn on the head, so it turns with the face, part of the way (the head is round; the face is on its front)
    if (p.hat) {
      p.hat.style.transition = `translate ${t}, rotate ${t}`;
      p.hat.style.translate = `${(o.fx || 0) * .55}px ${(o.fy || 0) * .7}px`;
      p.hat.style.rotate = `${(o.fr || 0) * .6}deg`;
    }
    if (p.eyes) {
      p.eyes.style.transition = `scale ${Math.min(ms, 220)}ms ease-out, opacity .12s`;
      p.eyes.style.scale = o.eyes === "dot" ? "1.38 .8" : "1 1";
    }
    p.li.classList.toggle("joy", o.eyes === "joy");
  }
  const REST = {};

  /* The acts. Each step: [pose, ms to reach it, ms to hold it, ease]. d is the bot's own side: -1 looks left first. */
  const turn = (d, far = 1) => ({ x: 2.5 * d * far, r: 5 * d * far, k: -5 * d * far, fx: 9.5 * d * far, fy: -4.5 * far, fr: 6 * d * far, fs: .93 });
  const ACTS = {
    rest: () => [[REST, 300, 1250]],
    look: d => [
      [turn(d), 350, 0],
      [turn(-d, 1.15), 300, 330],
      [{ eyes: "dot" }, 250, 400],
      [REST, 220, 500],
    ],
    back: d => [
      [{ sx: .72, sy: .72, ...turn(d, .8), fy: -6, eyes: "dot" }, 1300, 600, SLOW],
      [{ sx: .9, sy: .9, ...turn(-d, .8) }, 400, 120],
      [REST, 300, 450],
    ],
    lean: d => [
      [{ sx: 1.07, sy: 1.07, ...turn(d, .45) }, 280, 520],
      [REST, 260, 400],
    ],
    hop: () => [
      [{ y: 3, sx: 1.09, sy: .9 }, 110, 0, OUT],
      [{ y: -11, sx: .95, sy: 1.07, eyes: "joy" }, 170, 0, OUT],
      [{ y: 2, sx: 1.1, sy: .89, eyes: "joy" }, 150, 0, IN],
      [{ y: -7, sx: .97, sy: 1.04, eyes: "joy" }, 150, 0, OUT],
      [{ y: 1, sx: 1.06, sy: .95, eyes: "joy" }, 140, 0, IN],
      [{ eyes: "joy" }, 260, 520],
      [REST, 200, 300],
    ],
    // a press: the same hops, started at once and a little higher, then a look each way with the eyes still smiling
    pressed: d => [
      [{ y: 4, sx: 1.12, sy: .86, eyes: "joy" }, 80, 0, OUT],
      [{ y: -15, sx: .93, sy: 1.09, eyes: "joy" }, 170, 0, OUT],
      [{ y: 2, sx: 1.12, sy: .87, eyes: "joy" }, 150, 0, IN],
      [{ y: -8, sx: .96, sy: 1.05, eyes: "joy" }, 150, 0, OUT],
      [{ y: 1, sx: 1.07, sy: .94, eyes: "joy" }, 140, 0, IN],
      [{ ...turn(d), eyes: "joy" }, 280, 120],
      [{ ...turn(-d, 1.1), eyes: "joy" }, 300, 260],
      [{ eyes: "joy" }, 250, 300],
      [REST, 220, 200],
    ],
    // a neighbour of the pressed one: turns to it, eyes round, holds, comes back
    watch: d => [
      [{ ...turn(d, 1.1), eyes: "dot" }, 260, 1150],
      [REST, 260, 300],
    ],
  };
  const SCRIPT = ["rest", "look", "rest", "hop", "rest", "back", "rest", "lean"];

  let live = false;
  const wait = (p, ms) => new Promise(done => { p.timer = setTimeout(done, ms); });
  async function play(p, steps, mine) {
    for (const [o, ms, hold, ez] of steps) {
      if (p.gen !== mine) return false;
      pose(p, o, ms, ez);
      await wait(p, ms + (hold ? hold * p.pace : 0));
    }
    return p.gen === mine;
  }
  async function loop(p) {
    const mine = ++p.gen;
    while (live && p.gen === mine) {
      const act = SCRIPT[p.at++ % SCRIPT.length];
      if (!await play(p, ACTS[act](p.dir), mine)) return;
      if (act === "look" || act === "back") p.dir = -p.dir;
    }
  }
  /* Something outside its script: play it now, from wherever the bot is, then pick the script up again. */
  async function interrupt(p, steps) {
    clearTimeout(p.timer);
    const mine = ++p.gen;
    if (await play(p, steps, mine) && live) loop(p);
  }

  function blink(p) {
    if (!p.eyes || p.li.classList.contains("joy")) return;
    p.eyes.animate([{ scale: "1 1" }, { scale: "1 .1", offset: .45 }, { scale: "1 1" }], { duration: 170, easing: "ease-in-out" });
  }
  function blinks(p, first) {
    if (!live) return;
    p.blinkTimer = setTimeout(() => { blink(p); blinks(p, false); }, first ? 1500 + Math.random() * 7500 : 6000 + Math.random() * 9000);
  }
  function start() {
    if (live || still) return;
    live = true;
    parts.forEach((p, i) => {
      p.at = (3 * i) % SCRIPT.length;                      // each starts at a different act
      const mine = ++p.gen;
      p.timer = setTimeout(() => { if (p.gen === mine) loop(p); }, 900 + i * 110);
      blinks(p, true);
    });
  }
  function stop() {
    live = false;
    parts.forEach(p => { p.gen++; clearTimeout(p.timer); clearTimeout(p.blinkTimer); pose(p, REST, 200); });
  }

  /* In: one after another, once. */
  let shown = false;
  function show() {
    if (shown) return;
    shown = true;
    row.classList.add("cr-in");
    bots.forEach((b, i) => b.animate([{ opacity: 0, scale: ".72" }, { opacity: 1, scale: "1" }],
      { duration: still ? 0 : 460, delay: still ? 0 : 200 + 70 * i, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
  }
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      if (e.isIntersecting) { show(); if (!document.hidden) start(); } else stop();
    }
  }, { rootMargin: "-40px 0px" });
  io.observe(row);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); else if (shown && row.getBoundingClientRect().bottom > 0 && row.getBoundingClientRect().top < innerHeight) start(); });

  /* A press: that one hops, its neighbours turn and look. */
  row.addEventListener("click", e => {
    const li = e.target.closest(".cr-b");
    if (!li) return;
    const i = bots.indexOf(li), p = parts[i];
    if (still) {                                             // no motion asked for: a smile, nothing else
      li.classList.add("joy");
      clearTimeout(p.joyTimer);
      p.joyTimer = setTimeout(() => li.classList.remove("joy"), 1200);
      return;
    }
    if (!live) { live = true; parts.forEach(q => { if (q !== p) loop(q); blinks(q, true); }); }
    interrupt(p, ACTS.pressed(p.dir));
    // the nearest one shown on each side (a phone shows five of the eighteen)
    const near = d => { for (let j = i + d; j >= 0 && j < parts.length; j += d) if (parts[j].li.offsetParent) return j; return -1; };
    for (const j of [near(-1), near(1)]) {
      const n = parts[j];
      if (n) setTimeout(() => interrupt(n, ACTS.watch(j < i ? 1 : -1)), 110);
    }
  });

  /* Eyes follow the pointer, a few units at most, on screens with a mouse. The face's own travel is the pose's. */
  if (!still && matchMedia("(hover: hover)").matches) {
    let raf = 0, px = 0, py = 0;
    addEventListener("pointermove", e => {
      px = e.clientX; py = e.clientY;
      if (raf || !live) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        for (const p of parts) {
          if (!p.eyes) continue;
          const r = p.li.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, d / 400) * 3;
          p.eyes.style.translate = `${((dx / d) * k).toFixed(2)}px ${((dy / d) * k * .7).toFixed(2)}px`;
        }
      });
    }, { passive: true });
  }
})();
