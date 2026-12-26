/* Is every logo on this page drawn whole? Runs inside the page (page.evaluate(logoFaults)), so it holds nothing from
   outside itself. scripts/logo-test.mjs asks it of every kind of page on the site and scripts/fit-check.mjs of whatever
   page it is given, the app's too.

   The founder's phone, 2026-12-25: Placetta's logo had its first bar cut off on 6,700 guide pages, and a sponsor's name
   its last letter. Nothing had measured a logo: each was in its place, the right size, and short a piece.

   A logo is Placetta's own (the wordmark, wherever it is drawn), a brand's file from /logos/, a sponsor's, or anything
   marked data-logo. Each is checked for four things:
     cut      something of the drawing lies outside the drawing's own window (its viewBox), so it isn't shown
     clipped  the logo runs past the screen, or past a box above it that hides what overflows
     cropped  a picture fitted by cutting its edges off, or squeezed out of its own proportions
     missing  a file that didn't load */
export function logoFaults() {
  const WHO = '.wm svg, svg[class^="wm-"], svg[aria-label="Placetta"], svg[aria-label="快哉"], [data-logo], img[src*="/logos/"], img[src*="/sponsors/"], img[src*="/img/email/"], img[src*="/email/placetta"], img[src*="/email/kuaizai"]';
  const out = [], seen = new Set(), SHAPES = "path,rect,circle,ellipse,polygon,polyline,line,text,use,image";
  const shown = el => { for (let e = el; e && e !== document.documentElement; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || +c.opacity === 0) return false; } const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const name = el => { const s = el.getAttribute("src") || el.getAttribute("aria-label") || el.closest("[aria-label]")?.getAttribute("aria-label") || el.getAttribute("class") || el.tagName; return String(s).split("/").slice(-2).join("/").slice(0, 60); };
  const px = n => Math.round(n * 100) / 100;
  // a row that moves by itself or by hand shows its logos one after the other: what waits past its edge isn't cut
  const moves = (el, box) => { if (box.closest("[data-hscroll],[data-bleed]")) return true; const c = getComputedStyle(box); if (/(auto|scroll)/.test(c.overflowX) && box.scrollWidth > box.clientWidth + 1) return true; for (let e = el; e && e !== box; e = e.parentElement) if (getComputedStyle(e).animationName !== "none" && box.scrollWidth > box.clientWidth + 1) return true; return false; };
  for (const el of document.querySelectorAll(WHO)) {
    if (el.closest("[data-surface]")) continue;   // the app's world map has the wordmark's class (.wm) and is a window onto a bigger drawing on purpose
    if (seen.has(el) || !shown(el)) continue; seen.add(el);
    const box = el.getBoundingClientRect(), say = (fault, how) => out.push({ fault, who: name(el), at: [px(box.left), px(box.top + scrollY), px(box.width), px(box.height)], how });
    // 1 the drawing inside its own window. A tenth of a bar is already seen: a third of a pixel is what rounding leaves.
    if (el.tagName.toLowerCase() === "svg") {
      if (getComputedStyle(el).overflow !== "visible") for (const s of el.querySelectorAll(SHAPES)) {
        if (s.closest("defs,symbol,clipPath,mask,pattern,marker")) continue;
        const r = s.getBoundingClientRect(); if (!r.width && !r.height) continue;
        const past = { left: box.left - r.left, right: r.right - box.right, top: box.top - r.top, bottom: r.bottom - box.bottom };
        const worst = Object.entries(past).sort((a, b) => b[1] - a[1])[0];
        if (worst[1] > 0.34) { say("cut", `${px(worst[1])}px of it on the ${worst[0]} is outside its own window (viewBox="${el.getAttribute("viewBox")}")`); break; }
      }
    } else if (el.tagName === "IMG") {
      const c = getComputedStyle(el), w = el.naturalWidth, h = el.naturalHeight;
      if (el.complete && !w) { say("missing", el.currentSrc || el.src); continue; }
      if (w && h) {
        const cw = el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), ch = el.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom);
        const off = Math.abs(cw / ch / (w / h) - 1) * Math.min(cw, ch);   // in pixels, so a 20px logo a pixel off isn't a fault
        if (/cover|fill/.test(c.objectFit) && off > 1.6) say("cropped", `drawn ${px(cw)} x ${px(ch)} (${c.objectFit}); the file is ${w} x ${h}`);
      }
    }
    // 2 the logo inside the screen and inside every box that hides what runs past it
    if (box.left < -0.5 || box.right > innerWidth + 0.5) { let held = false; for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).overflowX !== "visible" && moves(el, e)) held = true; if (!held) say("clipped", `runs past the screen (${px(box.left)} to ${px(box.right)} on ${innerWidth})`); }
    for (let e = el.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      const c = getComputedStyle(e); if (c.position === "fixed") break;
      const x = c.overflowX !== "visible", y = c.overflowY !== "visible"; if (!x && !y) continue;
      if (moves(el, e)) break;
      const b = e.getBoundingClientRect(), l = b.left + e.clientLeft, t = b.top + e.clientTop, r = l + e.clientWidth, d = t + e.clientHeight;
      if (!e.clientWidth || !e.clientHeight) continue;
      const past = Math.max(x ? Math.max(l - box.left, box.right - r) : 0, y && !(e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(c.overflowY)) ? Math.max(t - box.top, box.bottom - d) : 0);
      if (past > 0.75) { say("clipped", `${px(past)}px of it is hidden by ${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`); break; }
    }
  }
  return { logos: seen.size, faults: out };
}
