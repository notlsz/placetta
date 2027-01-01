/* "Somebody had to say yes to all of it" (2026-12-31): sixteen photographs of what a country runs on, dark until their yes comes. The founder: "photorealistic
   images for customer sectors ... like defense, governments, mining, top critical industries".

   On a computer the lights come on across the wall, from wherever the pointer is. On a phone the wall is a panel of sixteen small lights, and the one that has
   just come on (or been pressed) is shown large above it, with what it waited for. Without this file every light is on. The photographs: scripts/art/country. */
(() => {
  const box = document.getElementById("country"), { track } = window.placettaPage || {}; if (!box) return;
  const wall = box.querySelector("[data-cy-wall]"), big = box.querySelector("[data-cy-big]"), all = [...wall.children], calm = matchMedia("(prefers-reduced-motion:reduce)").matches, small = matchMedia("(max-width:759px)"); let px = .5, py = .5, turn = 0, held = false;
  // the large picture on a phone: it is ready before it is shown, so a name never stands on the picture before it
  let next = null; const show = (e, by) => { if (!big) return; next = e; const a = e.querySelector("a"), i = e.querySelector("img").cloneNode(), n = document.createElement("a"); i.removeAttribute("loading"); i.removeAttribute("srcset"); n.href = a.href; n.target = "_blank"; n.rel = "noopener"; n.className = "cy-in"; n.append(i, a.querySelector(".cy-t").cloneNode(true)); if (by) track?.("country_pick", { what: e.dataset.cy });
    Promise.race([i.decode ? i.decode() : 0, new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => { if (next !== e) return; big.querySelectorAll(".cy-t").forEach(x => x.remove()); big.append(n); while (big.children.length > 2) big.firstChild.remove(); all.forEach(x => x.classList.toggle("now", x === e)); }); };
  box.classList.add("js");
  if (calm) { all.forEach(e => e.classList.add("on")); show(all[0]); }
  box.addEventListener("pointermove", e => { const r = wall.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; }, { passive: true });
  // a press on the phone's panel shows that one large; it opens the rule only from there
  wall.addEventListener("click", e => { const li = e.target.closest("li"); if (!li) return; if (small.matches) { e.preventDefault(); held = true; clearInterval(turn); li.classList.add("on"); show(li, 1); } else track?.("country_rule", { what: li.dataset.cy }); });
  if (calm) return;
  const phone = () => { const order = all.map((_, i) => i).sort((a, b) => (a * 7) % 16 - (b * 7) % 16); let k = 0; const next = () => { if (held) return; const e = all[order[k++ % 16]]; e.classList.add("on"); show(e); }; next(); turn = setInterval(() => { if (document.hidden) return; const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; if (k >= 16 && all.some(e => !e.classList.contains("on"))) all.forEach(e => e.classList.add("on")); next(); }, k < 16 ? 1500 : 2600); };
  const desk = () => { const cx = Math.max(0, Math.min(1, px)) * 4 - .5, cy = Math.max(0, Math.min(1, py)) * 4 - .5; all.forEach((e, i) => { const d = Math.hypot(i % 4 - cx, (Math.floor(i / 4) - cy) * .8); setTimeout(() => e.classList.add("on"), 260 + d * 330 + (i * 37 % 90)); }); };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); small.matches ? phone() : desk(); } }, { threshold: small.matches ? .5 : .32 }).observe(small.matches ? big : wall);
})();
