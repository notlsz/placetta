/* Runs the page's big scripts after its first screen is drawn (docs/LESSONS.md, 2026-12-11).

   The landing's script is 490 KB. As a deferred script it ran as soon as it and the stylesheet had arrived, which on a
   fast connection or a second visit is before the browser has put the first frame on the screen: the visitor waited
   for the script to be compiled and run to see a page that was already built. Here the script is fetched early, at
   low priority (its <link rel="preload" data-late>), and run once the first paint is on the screen and its fonts are
   in, or at the first touch or key, or after 2.5 seconds, whichever comes first. The scripts run in the order their
   links stand in. window.placettaLate says "loading" until the last has run, then "done", and "placetta:late" fires. */
(function () {
  var links = document.querySelectorAll("link[data-late]"), started = false;
  if (!links.length) return;
  window.placettaLate = "loading";
  function go() {
    if (started) return; started = true;
    var left = links.length;
    function one() { if (--left > 0) return; window.placettaLate = "done"; try { dispatchEvent(new Event("placetta:late")); } catch (e) { /* an old browser: the scripts have run all the same */ } }
    for (var i = 0; i < links.length; i++) { var s = document.createElement("script"); s.src = links[i].href; s.async = false; s.onload = s.onerror = one; document.head.appendChild(s); }
  }
  // one more frame after the paint, so the frame is on the screen before the script starts
  function soon() { requestAnimationFrame(function () { setTimeout(go, 0); }); }
  // the largest words are drawn again when their font arrives: wait for it, 300 ms at most
  function drawn() { var f = document.fonts; if (f && f.status === "loading" && f.ready && f.ready.then) { var t = setTimeout(soon, 300); f.ready.then(function () { clearTimeout(t); soon(); }); } else soon(); }
  if (document.visibilityState === "hidden") return go();          // a tab opened in the background paints nothing
  ["pointerdown", "keydown", "touchstart"].forEach(function (e) { addEventListener(e, go, { capture: true, passive: true, once: true }); });
  setTimeout(go, 2500);
  try {
    if (!(window.PerformanceObserver && PerformanceObserver.supportedEntryTypes && PerformanceObserver.supportedEntryTypes.indexOf("paint") >= 0)) throw 0;
    var seen = false;
    new PerformanceObserver(function (l, o) { if (!seen && l.getEntriesByName("first-contentful-paint").length) { seen = true; o.disconnect(); drawn(); } }).observe({ type: "paint", buffered: true });
  } catch (e) { requestAnimationFrame(function () { requestAnimationFrame(drawn); }); }
})();
