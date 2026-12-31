/* Loads the parts of the home page you can take hold of, each as it comes near (2026-12-30): cut.js, fall.js, pull.js, weigh.js, soon.js, country.js.
   They use the page's own words and counting (window.placettaPage, from site/landing.js), so they wait for it. Without this file every one of them is
   still there to be read: the pictures, the words and the links are in the page. */
(() => {
  const parts = [...document.querySelectorAll("[data-touch]")]; parts.forEach(e => e.classList.add("js"));                 // its shape is the one it will have, before anybody is near: nothing under it moves
  const go = () => { if (!("IntersectionObserver" in window)) { parts.forEach(e => e.classList.remove("js")); return; } const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const s = document.createElement("script"); s.src = e.target.dataset.touch; s.async = true; s.onerror = () => e.target.classList.remove("js"); document.head.append(s); }), { rootMargin: "1400px 0px" }); parts.forEach(e => io.observe(e)); };
  // their room is worked out once somebody moves (touch.css, ".laid"), one at a time in the browser's spare moments; all of it at once for whoever comes back to the page or goes to a part of it by a link
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 900 }) : f => setTimeout(f, 120), lay = () => { const e = parts.find(x => !x.classList.contains("laid")); if (e) { e.classList.add("laid"); idle(lay); } }, all = () => parts.forEach(e => e.classList.add("laid")), nav = performance.getEntriesByType?.("navigation")[0];
  if (location.hash.length > 1 || (nav && nav.type !== "navigate")) all(); else { const ev = ["scroll", "pointerdown", "touchstart", "wheel", "keydown"], move = () => { ev.forEach(t => removeEventListener(t, move)); idle(lay); }; ev.forEach(t => addEventListener(t, move, { passive: true })); }
  document.addEventListener("click", e => { if (e.target.closest?.('a[href*="#"],[data-sec]')) all(); }, true);
  if (window.placettaPage) go(); else addEventListener("placetta:late", go, { once: true });
})();
