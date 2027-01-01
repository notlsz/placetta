#!/usr/bin/env node
/* Fit check: opens every page of the app at phone, tablet and desktop widths and reports anything that doesn't fit
   on screen.

   Build and serve the app first (its base is /app/, so serve the folder above it, with the site's fonts beside it at
   /fonts/, as production serves them: without them every title draws in a fallback serif, line heights change, and
   the screenshots and the alignment both measure a page nobody sees. The check refuses to run without them.):
     VITE_PREVIEW=1 npx vite build --outDir /tmp/fit/app && ln -sfn "$PWD/site/fonts" /tmp/fit/fonts && (cd /tmp/fit && python3 -m http.server 4920)
       the signed-in app on its in-browser stand-in backend (sign in with any email, code 123456)
     npx vite build --mode sample --outDir /tmp/fit-sample/app && ln -sfn "$PWD/site/fonts" /tmp/fit-sample/fonts && (cd /tmp/fit-sample && python3 -m http.server 4921)
       the sample workspace, Moonleaf Tea, with stores, applications, budgets and drawers full of data
   Then:
     node scripts/fit-check.mjs --url http://localhost:4921/app/ --out /tmp/fit-out
     node scripts/fit-check.mjs --url http://localhost:4920/app/ --signin --out /tmp/fit-out-cloud

   Options: --widths 375,414,768,880,1024,1280  --height 800  --only <name substring>  --shots-all (screenshot every state)
            --touch (widths under 1024 as touch screens, as a phone opens them)
            --scrollbars (show classic scrollbars, which headless Chromium hides)
            --dark (the app's dark look: run it over anything with colors of its own)
   --site <origin> --paths /a/,/b/: website pages (site/, served as production serves it, e.g. by
            scripts/site-links-test.mjs's router or vercel dev) in place of the app's states, each opened as it loads,
            with the same checks at the same widths (Dec 7: the customer stories, /customers/<slug>/)
   Playwright: set PLAYWRIGHT to its index.mjs if `import("playwright")` can't find it.

   On each page it flags:
     doc       the page scrolls sideways (documentElement.scrollWidth > innerWidth)
     offscreen a visible element whose right edge is past innerWidth+1 or left edge below -1, unless an ancestor
               with overflow-x auto, scroll, hidden or clip holds it (that ancestor is checked by "scroller")
     scroller  a box that scrolls or clips sideways because its content is too wide, unless it's meant to scroll
               sideways (a chip row, a tab strip, a table wrapper: see SIDEWAYS_OK) or what runs past it is an
               illustration marked to bleed off the edge (data-bleed, the cards around Finances' start)
     unread    words in the color of the ground they stand on, in something to press or anywhere else
     hover     the same with the mouse on it, where there is a mouse: a hover that darkens a button whose words are dark
     text      text that runs out of its own box without an ellipsis
     short     a name cut to its first lines where people know a thing by it: a license's under its picture on Home (Dec 27)
     beside    on a phone, a gap beside the ground behind the chat bar, where the page under it shows (Dec 27)
     strip     a drawer or dialog whose content scrolls in a box under half its height while the rest stands still
     logo      a logo drawn short of a piece: cut by its own window, by a box over it or by the screen, or squeezed
               (scripts/logo-measure.mjs; the founder's phone, Dec 25)
     moves     what a flow says holds still while a control is worked, and didn't: the button that goes to the next
               license ran out from under the pointer when a longer line pushed it down (Dec 23)
   Findings go to <out>/findings.json, with a screenshot of each page that has any, the offenders outlined.
   Exits 1 when anything is found.

   --align: the same page states (at 375,414,768,880,1280,1440 unless --widths says otherwise), checked for alignment
   instead of fit:
     dialog    a modal, the tour card, the plans modal, ⌘K or a toast whose left and right gaps differ by more than
               2px (and top and bottom, for the ones centered both ways). A toast is centered over the content
               area, like the chatbar it sits above.
     center    a child of a centering box (flex column with align-items center, grid with justify-items center, flex
               row with justify-content center) or a line of text-align:center text, off its box's center by >2px
     row       one-line items side by side (buttons, links, text, numbers, badges) whose centers differ by more than
               2px on the line they share (a wrapped row is split into its lines)
     baseline  in a row aligned on its text baselines, an item whose text's baseline is off the others' by more than
               1.5px (a box can carry a baseline of its own, such as a dot drawn before the word)
     drawing   one of Finances' drawings (svg.fi, svg.fi-art) whose drawing sits more than 1px off its frame's center
     icon      an icon (an svg up to 28px, or the small box holding only it) in a row whose single line of text it
               sits beside, off that line's center by more than 1.5px (to the first line when the row aligns to
               the top)
     title     a page's title and a button beside it (.ph) whose middles differ by more than 2px: the title's is the
               middle of its capitals, or of its characters in a script without them
     column    a header, card or list in the main column (.page, its sections, the settings column) whose left
               edge is off its column's by more than 1px, unless it's indented on purpose (data-indent)
     dock      the chatbar not centered in the content area (the scrolling column, scrollbar excluded), or the
               line above it not centered on it
     overlap   in-flow siblings that overlap, an absolutely placed control over a sibling's text, or the chatbar
               covering the end of the page when it's scrolled to the bottom. A drawing that cards are meant to open
               over (the world map's frame) is marked data-surface: its picture isn't a line of text to keep clear
     dropdown  a select or listbox trigger whose box doesn't match the shared field (.sel: height 34/38/46, radius
               12px, the 1px ring, font size for its height, room on the right for the chevron, no native arrow),
               or an open menu whose surface, items or position don't match the shared menu (.menu)
     lone      a row of like items (the same tag and classes) that wraps and leaves its last one alone on its line,
               under nine tenths of the row's width, while every line above holds two or more
   Pages with dropdowns are also checked in dark mode (-dark). */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { logoFaults } from "./logo-measure.mjs";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i < 0 ? d : args[i + 1]; };
const flag = k => args.includes("--" + k);
const SITE = opt("site", "").replace(/\/$/, ""), SITE_PATHS = opt("paths", "").split(",").filter(Boolean);
const URL_ = SITE ? SITE + "/" : opt("url", "http://localhost:4920/app/").replace(/\/?$/, "/");
const ALIGN = flag("align");
const OUT = opt("out", ALIGN ? "align-out" : "fit-out");
/* --touch: phone and tablet widths (under 1024) as touch screens, the way a phone opens them: (pointer: coarse) holds,
   so the rules made for a thumb (src/fine.css, the 44px tap layer and rows) are the ones measured. */
const TOUCH = flag("touch");
/* --dark: the app in its dark look (Settings, Appearance), on every page from its first picture on. */
const DARK_ALL = flag("dark");
const touchAt = W => TOUCH && W < 1024 ? { hasTouch: true, isMobile: true } : {};
const WIDTHS = opt("widths", ALIGN ? "375,414,768,880,1280,1440" : "375,414,768,880,1024,1280").split(",").map(Number);
const HEIGHT = Number(opt("height", "800"));
const ONLY = opt("only", "");
const SIGNIN = flag("signin");
const SHOTS_ALL = flag("shots-all");

const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() =>
  import("/home/claude/.npm-global/lib/node_modules/playwright/index.mjs"));

/* Boxes that are meant to scroll sideways: they stay inside the screen and their content scrolls within them. */
const SIDEWAYS_OK = [".set-nav", ".ptabs", ".sh-h .seg.tabs", ".gt-scroll", ".sugg", ".tscroll", ".sw-tabs", "[data-hscroll]", "input", "textarea", "select", "pre"].join(",");

/* -------------------------------- what's checked, in the page -------------------------------- */
function check(SIDEWAYS_OK) {
  const W = window.innerWidth;
  const out = [], notes = [];
  const doc = document.documentElement.scrollWidth;
  if (doc > W) out.push({ kind: "doc", sel: "html", detail: `scrollWidth ${doc} > ${W}` });

  const sel = el => {
    const part = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + [...e.classList].slice(0, 3).map(c => "." + c).join("");
    const p = []; for (let e = el; e && e !== document.body && p.length < 5; e = e.parentElement) p.unshift(part(e));
    return p.join(" > ");
  };
  const label = el => (el.getAttribute("aria-label") || el.textContent || el.value || "").replace(/\s+/g, " ").trim().slice(0, 70);
  const css = el => getComputedStyle(el);
  const visible = (el, cs) => {
    if (cs.visibility === "hidden" || cs.visibility === "collapse" || +cs.opacity === 0) return false;
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const s = a === el ? cs : css(a);
      if (s.clip && s.clip !== "auto") return false;               // screen-reader-only text
      if (s.display === "contents") continue;
      if (+s.opacity === 0) return false;
    }
    return true;
  };
  const holder = (el, cs) => {   // the nearest ancestor that scrolls or clips sideways
    if (cs.position === "fixed") return null;
    for (let a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      if (a === document.body) return null;
      const s = css(a);
      if (/^(auto|scroll|hidden|clip)$/.test(s.overflowX)) return a;
      if (s.position === "fixed") return null;       // nothing above a fixed box clips it
    }
    return null;
  };
  const marked = new Set();
  const mark = (el, rec) => { el.setAttribute("data-fit", out.length); marked.add(el); out.push(rec); };
  const underMarked = el => { for (let a = el.parentElement; a; a = a.parentElement) if (marked.has(a)) return true; return false; };

  const all = document.body.querySelectorAll("*");
  for (const el of all) {
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
    const cs = css(el);
    if (cs.display === "none" || cs.display === "contents") continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    if (!visible(el, cs)) continue;
    // offscreen
    const h = holder(el, cs);
    if ((r.right > W + 1 || r.left < -1) && !h && !underMarked(el)) {
      mark(el, { kind: "offscreen", sel: sel(el), text: label(el), detail: `left ${Math.round(r.left)} right ${Math.round(r.right)} of ${W}` });
      continue;
    }
    // past the left edge of the box that holds it: no scrolling reaches that (scrollWidth doesn't count it either)
    if (h && !underMarked(el) && !marked.has(h)) {
      const hr = h.getBoundingClientRect();
      if (r.left + h.scrollLeft < hr.left - 1 && r.right > hr.left + 1 && !(h.matches(SIDEWAYS_OK) && h.scrollLeft > 0) && !el.closest("[data-bleed]")) {
        mark(el, { kind: "offscreen", sel: sel(el), text: label(el), detail: `left ${Math.round(r.left)} is past the left edge ${Math.round(hr.left)} of ${sel(h).split(" > ").pop()}` });
        continue;
      }
    }
    // a strip that's meant to scroll sideways and does: not a failure, but listed so it can be looked at
    if (/^(auto|scroll)$/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && el.matches(SIDEWAYS_OK) && !el.matches("input, textarea, select, pre"))
      notes.push({ kind: "scrolls", sel: sel(el), text: label(el), detail: `scrollWidth ${el.scrollWidth} in ${el.clientWidth}` });
    // scroller
    if (/^(auto|scroll|hidden|clip)$/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1 && !el.matches(SIDEWAYS_OK)
        && !(cs.textOverflow === "ellipsis" && cs.whiteSpace.startsWith("nowrap")) && !underMarked(el)) {
      // ignore boxes whose only overflow is invisible (e.g. a transparent input stretched over a swatch to widen its hit area)
      const kids = [...el.querySelectorAll("*")].filter(k => {
        const kr = k.getBoundingClientRect(), ks = css(k);
        return kr.width >= 1 && kr.height >= 1 && ks.position !== "fixed" && visible(k, ks) && (kr.right > el.getBoundingClientRect().right + 1)
          && !k.closest("[data-bleed]");
      });
      if (kids.length) {
        const k = kids[0];
        mark(el, { kind: "scroller", sel: sel(el), text: label(el), detail: `${cs.overflowX}: scrollWidth ${el.scrollWidth} > clientWidth ${el.clientWidth}; widest ${sel(k)} "${label(k).slice(0, 40)}"` });
        continue;
      }
    }
  }

  // A line's box can poke out by its trailing spaces (they hang past the edge in pre-wrap text, unseen): only a
  // visible character outside the box counts.
  const inkOutside = (n, br) => {
    const r = document.createRange();
    for (let i = 0; i < n.data.length; i++) {
      if (/\s/.test(n.data[i])) continue;
      r.setStart(n, i); r.setEnd(n, i + 1);
      const c = r.getBoundingClientRect();
      if (c.width > 0 && (c.right > br.right + 1.5 || c.left < br.left - 1.5)) return true;
    }
    return false;
  };
  // text: every run of text stays inside the block that holds it, unless that block ends it with an ellipsis
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.trim() ? 1 : 2 });
  const seen = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    let box = n.parentElement;
    if (!box || box.closest("svg, script, style, textarea, select, option")) continue;
    const ps = css(box);
    if (!visible(box, ps)) continue;
    while (box && css(box).display.startsWith("inline") && !/^inline-(block|flex|grid)$/.test(css(box).display)) box = box.parentElement;
    if (!box || seen.has(box)) continue;
    const bs = css(box);
    if (bs.textOverflow === "ellipsis" && bs.overflowX !== "visible") continue;
    if (/^(auto|scroll)$/.test(bs.overflowX)) continue;
    // image replacement: text pushed out of its own clipped box on purpose (text-indent:-9999px), a mask or an image
    // drawing the words instead (the website footer's big wordmark, Dec 9). Nothing a reader sees runs out.
    if (parseFloat(bs.textIndent) <= -999 && bs.overflowX !== "visible") continue;
    const br = box.getBoundingClientRect();
    if (br.width < 1) continue;
    const range = document.createRange(); range.selectNodeContents(n);
    for (const tr of range.getClientRects()) {
      if (tr.width < 1) continue;
      if ((tr.right > br.right + 1.5 || tr.left < br.left - 1.5) && inkOutside(n, br)) {
        seen.add(box);
        if (!marked.has(box) && !underMarked(box)) mark(box, { kind: "text", sel: sel(box), text: n.data.trim().slice(0, 70), detail: `text ${Math.round(tr.left)}..${Math.round(tr.right)} in box ${Math.round(br.left)}..${Math.round(br.right)}` });
        break;
      }
    }
  }
  // beside: on a phone the ground behind the chat bar goes from edge to edge. The 14px a laptop leaves for its scrollbar showed a
  // sliver of the row of licenses beside the bar (Dec 27)
  const dock = document.querySelector(".phone .dockbar");
  if (dock && dock.getClientRects().length && parseFloat(getComputedStyle(dock, "::before").right) > 0) mark(dock, { kind: "beside", sel: sel(dock), text: "", detail: `its ground stops ${getComputedStyle(dock, "::before").right} short of the edge` });
  // short: a name people read a thing by, cut to its first lines (Home's row of licenses read "Health permit t…" and "Business
  // Tax…" at 1280, Dec 27; the ellipsis kept it out of "text")
  // unread: what is pressed has words in its own ground's color (every dark button of Run was ink on ink in the app for a day; 2027-01-01)
  { const rgb = c => { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; }, lum = c => { const [r, g, b] = c.map(v => { const x = v / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    for (const el of document.querySelectorAll("button, a, [role=button], [role=tab], summary")) {
      const cs = css(el); if (!el.getClientRects().length || !visible(el, cs) || el.disabled) continue; const t = [...el.childNodes, ...[...el.children].filter(k => /^(SPAN|B|EM|STRONG|I)$/.test(k.tagName)).flatMap(k => [...k.childNodes])].find(n => n.nodeType === 3 && n.data.trim()); if (!t) continue;
      let ground = null; for (let a = t.parentElement; a && el.contains(a); a = a.parentElement) { const q = css(a); if (q.backgroundImage !== "none") break; const c = rgb(q.backgroundColor); if (c && c[3] >= .98) { ground = c; break; } if (c && c[3] > .02) break; }   // its own ground only: what lies under a bare word may be a photograph
      const ink = rgb(css(t.parentElement).color); if (!ground || !ink || ink[3] < .5) continue; const x = lum(ground), y = lum(ink), k = (Math.max(x, y) + .05) / (Math.min(x, y) + .05); if (k < 1.5) mark(el, { kind: "unread", sel: sel(el), text: label(el), detail: `its words on its ground: ${k.toFixed(2)} to 1` }); }
    // and every other word, against what it stands on: on the screen, whatever is really under it there (a picture under it is a picture, and is left
    // alone); further down, the nearest ground it is written in. In the app's dark look every heading of Run was ink on ink (2027-01-01)
    const PIC = /^(IMG|CANVAS|VIDEO|PICTURE|svg|IFRAME|OBJECT)$/i, seenEl = new Set(), BACKS = [...document.querySelectorAll("[data-backdrop]")].map(e => e.getBoundingClientRect());
    for (let w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), t = w.nextNode(); t; t = w.nextNode()) { if (!t.data.trim()) continue; const el = t.parentElement; if (seenEl.has(el) || marked.has(el)) continue; seenEl.add(el); if (el.closest("svg, script, style, noscript, [aria-hidden=true], button, a, [role=button], [role=tab], summary, option")) continue;
      const cs = css(el); if (!visible(el, cs)) continue; const ink = rgb(cs.color); if (!ink || ink[3] < .5) continue; const box = document.createRange(); box.selectNodeContents(t); const r = [...box.getClientRects()].find(q => q.width > 2 && q.height > 2); if (!r) continue;
      const x = r.left + Math.min(r.width / 2, 40), y = r.top + r.height / 2; let ground = null, pic = false; const stack = x > 0 && y > 0 && x < innerWidth && y < innerHeight ? document.elementsFromPoint(x, y) : null; if (stack && !(stack.includes(el) && (el.contains(stack[0]) || stack[0].contains(el)))) continue;   // something lies over it (an open dialog), or it can't be touched: not ours to judge
      const under = stack ? stack.slice(stack.indexOf(el)) : (() => { const a = []; for (let e = el; e; e = e.parentElement) a.push(e); return a; })(); if (!stack && (under.some(e => /^(absolute|fixed)$/.test(css(e).position)) || BACKS.some(b => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom))) continue;
      for (const e of under) { const q = css(e); if (PIC.test(e.tagName) || q.backgroundImage !== "none") { pic = true; break; } const c = rgb(q.backgroundColor); if (c && c[3] >= .98) { ground = c; break; } if (c && c[3] > .5) { pic = true; break; } }
      if (pic) continue; ground ??= rgb(css(document.documentElement).backgroundColor); if (!ground || ground[3] < .98) continue; const A = lum(ground), B = lum(ink), k = (Math.max(A, B) + .05) / (Math.min(A, B) + .05); if (k < 1.5) mark(el, { kind: "unread", sel: sel(el), text: label(el), detail: `its words on what it stands on: ${k.toFixed(2)} to 1` }); } }
  for (const el of document.querySelectorAll(".dk-name > span, [data-whole]")) if (el.clientWidth && el.scrollHeight > el.clientHeight + 1) mark(el, { kind: "short", sel: sel(el), text: label(el), detail: `${el.clientHeight}px of ${el.scrollHeight}px shown, in ${el.clientWidth}px` });
  // strip: a drawer or dialog whose content scrolls in a box under half its height while the rest of it stands still
  // (Dec 5, the founder: a permit drawer's tall header left the tab "a scroll at the bottom", "super hard to navigate")
  for (const sh of document.querySelectorAll(".sheet, [role=dialog]")) {
    const shr = sh.getBoundingClientRect();
    if (shr.height < 300 || !shr.width) continue;
    for (const el of sh.querySelectorAll("*")) {
      const cs = getComputedStyle(el);
      if (!/(auto|scroll)/.test(cs.overflowY) || el.scrollHeight <= el.clientHeight + 40) continue;
      const r = el.getBoundingClientRect();
      if (r.width < shr.width * 0.6 || r.height < 1) continue;   // a menu or a list inside a card is fine
      if (r.height < shr.height * 0.5) mark(el, { kind: "strip", sel: sel(el), text: label(el), detail: `scrolls in ${Math.round(r.height)}px of a ${Math.round(shr.height)}px ${sh.matches(".sheet") ? "drawer" : "dialog"}; its content is ${el.scrollHeight}px` });
    }
  }
  return { out, notes };
}

/* -------------------------------- what's checked with --align -------------------------------- */
/* Boxes in the main column that start further in on purpose (none today: mark one with data-indent). */
const INDENT_OK = "[data-indent]";

function align(INDENT_OK) {
  const W = window.innerWidth, H = window.innerHeight; const PEN = document.createElement("canvas").getContext("2d");
  const out = [];
  const CS = new Map(), SH = new Map();
  const css = el => { let v = CS.get(el); if (!v) { v = getComputedStyle(el); CS.set(el, v); } return v; };
  const R = el => el.getBoundingClientRect();
  const sel = el => {
    const part = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + [...e.classList].slice(0, 3).map(c => "." + c).join("");
    const p = []; for (let e = el; e && e !== document.body && p.length < 5; e = e.parentElement) p.unshift(part(e));
    return p.join(" > ");
  };
  const label = el => (el.getAttribute("aria-label") || el.textContent || el.value || "").replace(/\s+/g, " ").trim().slice(0, 60);
  const shown = el => { let v = SH.get(el); if (v === undefined) { v = shown_(el); SH.set(el, v); } return v; };
  const shown_ = el => {
    const cs = css(el);
    if (cs.display === "none" || cs.visibility !== "visible") return false;
    const r = R(el); if (r.width < 1 || r.height < 1) return false;
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
      const s = a === el ? cs : css(a);
      if (+s.opacity === 0 || (s.clip && s.clip !== "auto")) return false;
      if (a.parentElement?.matches("details:not([open])") && !a.matches("summary")) return false;   // inside a closed fold
    }
    return true;
  };
  const onScreen = r => r.bottom > 0 && r.top < H && r.right > 0 && r.left < W;
  const seen = new Set();
  const mark = (el, kind, detail) => {
    const k = kind + "|" + sel(el); if (seen.has(k)) return; seen.add(k);
    el.setAttribute("data-al", out.length); out.push({ kind, sel: sel(el), text: label(el), detail });
  };
  const px = v => parseFloat(v) || 0;
  /** The content box, scrollbars left out. */
  const inner = el => {
    const r = R(el), s = css(el);
    // a thing drawn at a fifth less (the phone on At the door's desk) reports its own sizes unscaled and its place scaled
    const k = el.offsetWidth && Math.abs(r.width / el.offsetWidth - 1) > .01 ? r.width / el.offsetWidth : 1;
    const left = r.left + k * (el.clientLeft + px(s.paddingLeft)), top = r.top + k * (el.clientTop + px(s.paddingTop));
    const w = k * el.clientWidth || r.width, h = k * el.clientHeight || r.height;
    return { left, top, right: r.left + k * (el.clientLeft - px(s.paddingRight)) + w, bottom: r.top + k * (el.clientTop - px(s.paddingBottom)) + h };
  };
  const inFlow = el => { const p = css(el).position; return p !== "absolute" && p !== "fixed"; };
  const kids = el => {
    const k = [];
    for (const c of el.children) {
      if (c.matches("script, style, template")) continue;
      if (css(c).display === "contents") k.push(...kids(c));
      else if (shown(c)) k.push(c);
    }
    return k;
  };
  const f1 = n => Math.round(n * 10) / 10;
  /* A tilted box (an illustration card turned a few degrees, Finances' start) is measured in its own frame, not the
     page's: the straight boxes of what's inside it overlap and sit off center by the tilt alone, so none is checked. */
  const tilted = el => {
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const m = /^matrix\(\s*([^,]+),\s*([^,]+)/.exec(css(a).transform);
      if (!m) continue;
      const deg = Math.abs(Math.atan2(parseFloat(m[2]), parseFloat(m[1])) * 180 / Math.PI) % 90;   // a chevron turned 90 or 180 is still square
      if (deg > 0.5 && deg < 89.5) return true;
    }
    return false;
  };
  const all = [...document.body.querySelectorAll("*")].filter(el => !(el.closest("svg") && el.tagName.toLowerCase() !== "svg") && !tilted(el));

  /* The lines of text an element lays out itself (not in a block, flex or grid box inside it), each as its ink's left,
     right, top and bottom. Atomic inline boxes (an icon in the line) count as ink. */
  const lines = (box, deep) => {
    const got = [];
    const add = (r) => {
      if (r.width <= 0 || r.height <= 0) return;
      const l = got.find(g => Math.abs(g.top - r.top) < 3 || (r.top < g.bottom - 2 && r.bottom > g.top + 2));
      if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); l.top = Math.min(l.top, r.top); l.bottom = Math.max(l.bottom, r.bottom); }
      else got.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    };
    const walk = node => {
      for (const n of node.childNodes) {
        if (n.nodeType === 3) {
          const d = n.data; if (!d.trim()) continue;
          const rg = document.createRange();
          for (let i = 0; i < d.length; i++) {
            if (/\s/.test(d[i])) continue;
            rg.setStart(n, i); rg.setEnd(n, i + 1);
            for (const r of rg.getClientRects()) add(r);
          }
        } else if (n.nodeType === 1) {
          const s = css(n);
          if (s.display === "none" || !inFlow(n)) continue;
          if ((deep || s.display === "inline") && n.tagName.toLowerCase() !== "svg" && n.tagName.toLowerCase() !== "img" && !(deep && /^inline-(block|flex|grid)$/.test(s.display) && !n.textContent.trim())) walk(n);
          else if (/^inline/.test(s.display) || n.tagName.toLowerCase() === "svg" || n.tagName.toLowerCase() === "img") { if (s.display !== "contents") add(R(n)); }
        }
      }
    };
    walk(box);
    return got;
  };

  /* ---------------- dialogs ---------------- */
  const main = document.querySelector(".mainwrap");
  for (const el of document.querySelectorAll(".modal, .tour, .cmdk, .toast, .scrim:not(.right) > .sheet")) {
    if (!shown(el)) continue;
    const r = R(el);
    let host;
    if (el.matches(".toast")) { const c = document.querySelector(".content"); host = c ? (() => { const b = R(c); return { left: b.left + c.clientLeft, right: b.left + c.clientLeft + c.clientWidth, top: 0, bottom: H }; })() : { left: 0, right: W, top: 0, bottom: H }; }
    else { const b = R(el.parentElement); host = { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }
    const gl = r.left - host.left, gr = host.right - r.right;
    if (Math.abs(gl - gr) > 2) mark(el, "dialog", `left gap ${f1(gl)}, right gap ${f1(gr)}`);
    if (el.matches(".modal, .tour, .scrim > .sheet")) {
      const gt = r.top - host.top, gb = host.bottom - r.bottom;
      if (Math.abs(gt - gb) > 2) mark(el, "dialog", `top gap ${f1(gt)}, bottom gap ${f1(gb)}`);
    }
  }

  /* ---------------- centered boxes and text ---------------- */
  for (const el of all) {
    if (!shown(el) || el.matches("input, textarea, select, option, svg")) continue;
    const s = css(el), d = s.display;
    const r = R(el); if (!onScreen(r)) continue;
    const flex = /flex/.test(d), grid = /grid/.test(d);
    const col = flex && s.flexDirection.startsWith("column");
    const centersKids = (col && s.alignItems === "center") || (grid && /center/.test(s.justifyItems));
    const rowCenter = flex && !col && s.justifyContent === "center";
    if (centersKids || rowCenter) {
      const box = inner(el), mid = (box.left + box.right) / 2, bw = box.right - box.left;
      const ks = kids(el).filter(inFlow);
      if (centersKids) for (const k of ks) {
        const ks_ = css(k);
        const self = grid ? ks_.justifySelf : ks_.alignSelf;
        if (!/^(auto|normal|center)$/.test(self)) continue;
        if (grid && s.gridTemplateColumns.split(" ").length > 1) continue;
        const kr = R(k); if (kr.width >= bw - 1) continue;
        const off = (kr.left + kr.right) / 2 - mid;
        if (Math.abs(off) > 2) mark(k, "center", `${f1(off)}px off the center of ${sel(el).split(" > ").pop()}`);
      }
      if (rowCenter && ks.length) {
        const rows = [];
        const items = ks.map(R);
        for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); items.push(...[...rg.getClientRects()].filter(x => x.width > 0)); }
        for (const kr of items) { const row = rows.find(x => kr.top < x.bottom - 1 && kr.bottom > x.top + 1); if (row) { row.left = Math.min(row.left, kr.left); row.right = Math.max(row.right, kr.right); row.top = Math.min(row.top, kr.top); row.bottom = Math.max(row.bottom, kr.bottom); } else rows.push({ top: kr.top, bottom: kr.bottom, left: kr.left, right: kr.right }); }
        for (const row of rows) { const off = (row.left + row.right) / 2 - mid; if (row.right - row.left < bw - 1 && Math.abs(off) > 2) mark(el, "center", `its row is ${f1(off)}px off center`); }
      }
    }
    if (s.textAlign === "center" && !flex && !grid && d !== "inline" && !el.matches("button")) {
      const box = inner(el), mid = (box.left + box.right) / 2;
      for (const ln of lines(el)) {
        const off = (ln.left + ln.right) / 2 - mid;
        if (ln.right - ln.left < box.right - box.left - 1 && Math.abs(off) > 2) { mark(el, "center", `a line of its text is ${f1(off)}px off center`); break; }
      }
    }
  }

  /* ---------------- drawings centered on what they draw ----------------
     Finances' drawings (svg.fi, svg.fi-art; src/finArt.tsx): what each draws sits on its frame's center, not only its
     box (Dec 5, the founder: "make sure they are centered"), within 1px on screen. */
  for (const svg of document.querySelectorAll("svg.fi, svg.fi-art")) {
    if (!shown(svg) || !svg.viewBox?.baseVal?.width) continue;
    const vb = svg.viewBox.baseVal, bb = svg.getBBox(), r = R(svg);
    const k = r.width / vb.width;
    const dx = ((bb.x + bb.width / 2) - (vb.x + vb.width / 2)) * k, dy = ((bb.y + bb.height / 2) - (vb.y + vb.height / 2)) * k;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) mark(svg, "drawing", `what it draws is ${Math.abs(dx) > 1 ? `${f1(Math.abs(dx))}px ${dx > 0 ? "right" : "left"}` : ""}${Math.abs(dx) > 1 && Math.abs(dy) > 1 ? " and " : ""}${Math.abs(dy) > 1 ? `${f1(Math.abs(dy))}px ${dy > 0 ? "below" : "above"}` : ""} of its frame's center`);
  }

  /* ---------------- icons beside text ---------------- */
  for (const svg of document.querySelectorAll("svg")) {
    if (!shown(svg)) continue;
    let ic = svg, r = R(svg);
    if (r.width > 28 || r.height > 28 || !onScreen(r)) continue;
    // the small box that holds only the icon (a tile, a round arrow, an icon button) stands for it
    while (ic.parentElement && ic.parentElement !== document.body) {
      const p = ic.parentElement, pr = R(p);
      const hasText = [...p.childNodes].some(n => n.nodeType === 3 && n.data.trim());
      if (hasText || kids(p).length !== 1 || pr.width > 44 || pr.height > 44 || !inFlow(ic)) break;
      ic = p;
    }
    if (!inFlow(ic)) continue;
    const row = ic.parentElement; if (!row) continue;
    const rs = css(row);
    { const g = css(ic); if (/grid/.test(rs.display) && g.gridRowEnd !== "auto" && g.gridRowEnd !== "span 1" && !(+g.gridRowEnd === +g.gridRowStart + 1)) continue; }
    const rowish = (/flex/.test(rs.display) && rs.flexDirection.startsWith("row")) || /grid/.test(rs.display);
    if (!rowish) continue;
    const ir = R(ic), icy = (ir.top + ir.bottom) / 2;
    // the text beside it: a text run of the row itself, or a sibling that holds text, nearest first
    const cands = [];
    for (const n of row.childNodes) {
      if (n === ic) continue;
      if (n.nodeType === 3 && n.data.trim()) { const rg = document.createRange(); rg.selectNodeContents(n); const rs_ = [...rg.getClientRects()].filter(x => x.width > 0); if (rs_.length) cands.push({ node: n, ls: lines({ childNodes: [n] }, true), box: rs_[0] }); }
      else if (n.nodeType === 1 && shown(n) && inFlow(n) && n.textContent.trim() && !n.querySelector("input, textarea, select")) {
        const ls = lines(n, true); if (!ls.length) continue;
        cands.push({ node: n, ls, box: R(n) });
      }
    }
    const overl = c => Math.min(c.box.bottom, ir.bottom) - Math.max(c.box.top, ir.top) >= Math.min(c.box.height, ir.height) * .5;
    const near = cands.filter(overl).sort((a, b) => Math.min(Math.abs(a.box.left - ir.right), Math.abs(ir.left - a.box.right)) - Math.min(Math.abs(b.box.left - ir.right), Math.abs(ir.left - b.box.right)))[0];
    if (!near) continue;
    const ai = css(ic).alignSelf === "auto" ? rs.alignItems : css(ic).alignSelf;
    const top = /start|baseline|normal|stretch/.test(ai);
    if (near.ls.length > 1 && !top) continue;           // centered on a block of several lines: no single line to match
    const ln = near.ls.sort((a, b) => a.top - b.top)[0];
    if (near.ls.length > 1 && ir.height > (ln.bottom - ln.top) * 1.6) continue;   // a tile at the top of a block of lines
    // the line box: a one-line element's own content box when it is one line tall, else the line's glyphs
    let lc = (ln.top + ln.bottom) / 2;
    if (near.node.nodeType === 1) {
      let e = near.node;
      if (near.ls.length > 1) {
        const tw = document.createTreeWalker(near.node, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.trim() ? 1 : 2 });
        const t = tw.nextNode(); e = t?.parentElement;
        while (e && e !== near.node && css(e).display === "inline") e = e.parentElement;
      }
      if (e && lines(e, true).length === 1) {
        const b = inner(e), lh = px(css(e).lineHeight);
        if (lh && b.bottom - b.top <= lh + 1) lc = (b.top + b.bottom) / 2;
      }
    }
    const off = icy - lc;
    if (Math.abs(off) > 1.5) mark(ic, "icon", `${f1(off)}px ${off > 0 ? "below" : "above"} the center of "${(near.node.textContent || "").trim().slice(0, 30)}"`);
  }

  /* ---------------- a page's title and the button beside it ----------------
     A title with a sentence under it is two lines, so the row check below leaves it out; the eye still reads the title and
     the button at its side as one line (Licenses stood 4px off and Stores 8, 2026-12-27). */
  for (const h of document.querySelectorAll(".ph h1")) {
    const rg = document.createRange(); rg.selectNodeContents(h); const ln = rg.getClientRects()[0];
    if (!shown(h) || !ln || !onScreen(ln)) continue;
    const g = document.createElement("canvas").getContext("2d"), s = css(h); g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m = g.measureText("H"), mid = /[A-Z]/.test(h.textContent) ? ln.top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent / 2 : (ln.top + ln.bottom) / 2;
    for (const k of h.closest(".ph").querySelectorAll("button, a")) {
      const r = R(k); if (!shown(k) || h.contains(k) || r.left < ln.right || r.top > ln.bottom || r.bottom < ln.top) continue;
      const off = (r.top + r.bottom) / 2 - mid; if (Math.abs(off) > 2) mark(k, "title", `${f1(Math.abs(off))}px ${off > 0 ? "below" : "above"} the middle of "${label(h)}"`);
    }
  }

  /* ---------------- row: things side by side on one line share one center ----------------
     The founder's rule (Oct 29 2026): buttons, links, text, numbers and badges that sit next to each other on one line
     are on the same y axis. In every flex row (and every block that lays out inline buttons), the one-line items that
     overlap vertically, i.e. share a visual line, must have centers within 2px of each other. A wrapped row is split
     into its lines first; tall items (cards, multi-line text, images over 48px) are left out. */
  const oneLine = el => {
    const r = R(el); if (r.height > 48) return false;
    const lh = px(css(el).lineHeight) || px(css(el).fontSize) * 1.3;
    return el.matches("button, a, input, select, .pill, .sbtn, .lnk, [role=button], [role=tab]") || r.height <= lh * 1.6 + 2;
  };
  const rowsSeen = new Set();
  for (const box of document.body.querySelectorAll("*")) {
    if (!shown(box) || tilted(box)) continue;
    const bs = css(box);
    const flexRow = /flex/.test(bs.display) && !bs.flexDirection.startsWith("column");
    const inlineKids = !flexRow && /block/.test(bs.display) && [...box.children].filter(k => /inline/.test(css(k).display) && k.matches("button, a, .pill, .sbtn, .lnk")).length > 1;
    if (!flexRow && !inlineKids) continue;
    const items = [...box.children].filter(k => shown(k) && inFlow(k) && oneLine(k) && (k.textContent || "").trim());
    if (items.length < 2) continue;
    // split a wrapped row into its visual lines
    const linesOf = [];
    for (const k of items.sort((a, b) => R(a).top - R(b).top)) {
      const kr = R(k), ln = linesOf.find(l => Math.min(l.bottom, kr.bottom) - Math.max(l.top, kr.top) > Math.min(l.h, kr.height) * .4);
      if (ln) { ln.items.push(k); ln.top = Math.min(ln.top, kr.top); ln.bottom = Math.max(ln.bottom, kr.bottom); } else linesOf.push({ top: kr.top, bottom: kr.bottom, h: kr.height, items: [k] });
    }
    if (bs.alignItems === "baseline" || bs.alignItems === "last baseline") {
      // text baselines on purpose: then the text's own baselines must meet, on each line of the row. Home's "Working"
      // sat 2px under the words beside it, because the dot before it gave its box a baseline of its own (2026-12-07)
      // how far under its baseline a typeface's box reaches, from the typeface itself: 0.22 of its size for all of them put a 44px
      // serif 1.6px off the 15px words it stood exactly beside (2027-01-01, measured in the picture)
      const drop = el => { const c = css(el); PEN.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const d = PEN.measureText("Hg").fontBoundingBoxDescent; return Number.isFinite(d) && d > 0 ? d : 0.22 * px(c.fontSize); };
      const base = k => {
        const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT, { acceptNode: n => n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP });
        const t = w.nextNode(); if (!t) return null;
        const rg = document.createRange(); rg.selectNodeContents(t); const rr = rg.getClientRects()[0]; if (!rr) return null;
        return rr.bottom - drop(t.parentElement);
      };
      for (const ln of linesOf) {
        if (ln.items.length < 2) continue;
        const bl = ln.items.map(base), known = bl.filter(v => v !== null).sort((a, b) => a - b);
        if (known.length < 2) continue;
        const med = known[Math.floor(known.length / 2)];
        ln.items.forEach((k, j) => {
          const off = bl[j] === null ? 0 : bl[j] - med;
          if (Math.abs(off) > 1.5 && !rowsSeen.has(k)) { rowsSeen.add(k); mark(k, "baseline", `its text's baseline is ${f1(off)}px ${off > 0 ? "below" : "above"} the line it shares with "${label(ln.items[(j + 1) % ln.items.length])}"`); }
        });
      }
      continue;
    }
    for (const ln of linesOf) {
      if (ln.items.length < 2) continue;
      const cy = ln.items.map(k => { const r = R(k); return (r.top + r.bottom) / 2; });
      const sorted = [...cy].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)];
      ln.items.forEach((k, j) => {
        const off = cy[j] - med;
        if (Math.abs(off) > 2 && !rowsSeen.has(k)) { rowsSeen.add(k); mark(k, "row", `${f1(off)}px ${off > 0 ? "below" : "above"} the line it shares with "${label(ln.items[(j + 1) % ln.items.length])}"`); }
      });
    }
  }

  /* ---------------- the main column's left edge ---------------- */
  for (const page of document.querySelectorAll(".page")) {
    if (!shown(page)) continue;
    const cols = [page, ...page.querySelectorAll(":scope > .sec, :scope > section, :scope > div > .sec, .set-col, .set-col > .sg")];
    for (const c of cols) {
      if (!shown(c)) continue;
      const s = css(c);
      if (/grid/.test(s.display) && s.gridTemplateColumns.split(" ").length > 1) continue;
      if (/flex/.test(s.display) && !s.flexDirection.startsWith("column")) continue;
      if (s.textAlign === "center" || s.alignItems === "center") continue;
      const edge = inner(c).left, mid = (inner(c).left + inner(c).right) / 2;
      for (const k of kids(c).filter(inFlow)) {
        if (k.matches(INDENT_OK) || k.matches(".hero, .sg, .foot")) continue;
        const kr = R(k);
        if (Math.abs((kr.left + kr.right) / 2 - mid) <= 1 && kr.left > edge + 1) continue;   // centered on purpose
        if (Math.abs(kr.left - edge) > 1) mark(k, "column", `left edge ${f1(kr.left - edge)}px off its column (${sel(c).split(" > ").pop()})`);
      }
    }
  }

  /* ---------------- the chatbar ---------------- */
  const cw = document.querySelector(".dockbar .composer-wrap"), content = document.querySelector(".content");
  if (cw && content && shown(cw)) {
    const b = R(content), area = { left: b.left + content.clientLeft, right: b.left + content.clientLeft + content.clientWidth };
    const r = R(cw), gl = r.left - area.left, gr = area.right - r.right;
    if (Math.abs(gl - gr) > 2) mark(cw, "dock", `left gap ${f1(gl)}, right gap ${f1(gr)} in the content area`);
    const comp = cw.querySelector(".composer, .c-edge") || cw;
    const cm = (R(comp).left + R(comp).right) / 2;
    for (const k of kids(cw)) { if (k === comp || k.contains(comp)) continue; const kr = R(k); const off = (kr.left + kr.right) / 2 - cm; if (Math.abs(off) > 2) mark(k, "dock", `${f1(off)}px off the chatbar's center`); }
  }

  /* ---------------- overlap ----------------
     (data-stack: marks that overlap on purpose, like the hero's three agent discs; 2026-12-19. data-backdrop: a picture that is there to
     be stood on, like the room behind Home's first card; 2027-01-01) */
  for (const el of all) {
    if (!shown(el) || el.matches("svg") || el.hasAttribute("data-stack")) continue;
    const ks = kids(el); if (ks.length < 2) continue;
    const flow = ks.filter(inFlow);
    const boxes = flow.filter(k => css(k).display !== "inline" && css(k).position !== "sticky" && !k.hasAttribute("data-backdrop"));
    for (let i = 0; i < boxes.length; i++) {
      const a = R(boxes[i]); if (!onScreen(a)) continue;
      for (let j = i + 1; j < boxes.length; j++) {
        const b = R(boxes[j]);
        const ow = Math.min(a.right, b.right) - Math.max(a.left, b.left), oh = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ow > 1 && oh > 1) { mark(boxes[j], "overlap", `overlaps ${sel(boxes[i]).split(" > ").pop()} by ${f1(ow)}x${f1(oh)}`); break; }
      }
    }
    // a control placed over a sibling's text
    for (const a of ks.filter(k => css(k).position === "absolute")) {
      if (css(a).pointerEvents === "none") continue;
      const ar = R(a); if (!onScreen(ar)) continue;
      for (const t of flow) {
        if (t.matches("[data-surface]")) continue;
        let boxes;
        if (t.matches("input, textarea")) { const b = inner(t); boxes = [b]; }
        else boxes = lines(t).concat(...[...t.querySelectorAll("*")].filter(x => shown(x) && inFlow(x) && !/flex|grid|block/.test(css(x).display.replace("inline-", "x"))).map(lines));
        const hit = boxes.find(b => Math.min(ar.right, b.right) - Math.max(ar.left, b.left) > 1 && Math.min(ar.bottom, b.bottom) - Math.max(ar.top, b.top) > 1);
        if (hit) { mark(a, "overlap", `sits on the text of ${sel(t).split(" > ").pop()}`); break; }
      }
    }
  }
  // the chatbar over the end of the page, scrolled to the bottom (a sheet or modal over the page stands above the chatbar);
  // a chatbar set into the page's own flow (Home's, under the greeting on a wide screen, 2026-12-19) covers nothing
  if (cw && content && shown(cw) && css(cw.closest(".dockbar") ?? cw).position !== "static" && content.scrollHeight > content.clientHeight + 2) {
    const was = content.scrollTop;
    content.scrollTop = content.scrollHeight;
    const top = Math.min(...kids(cw).map(k => R(k).top));
    let last = null, lb = -1;
    for (const e of content.querySelectorAll("*")) {
      // a tilted illustration card is checked too: its turn excuses how its insides line up, never the chatbar over it
      // (Finances' foot row sat half under the bar on every desktop screen, unseen while this skipped them, 2026-12-09)
      if (e.closest(".dockbar, [aria-modal=true]") || !shown(e) || !inFlow(e) || e.closest("svg")) continue;
      const leaf = !e.children.length || [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || e.matches("img, canvas, input, textarea, select, button, .tray, .card, .store, .file, .sg, .pb, .job");
      if (!leaf || (!e.textContent.trim() && !e.matches("img, canvas, input, textarea, select")) || e.matches(".page")) continue;
      // what shows of it: a box that scrolls or clips on its own (the review table's, 2026-12-04) hides what is below its
      // edge, so the end of the page is that box's edge, not a row inside it the person scrolls the table to see
      let b = R(e).bottom;
      for (let a = e.parentElement; a && a !== content; a = a.parentElement) if (css(a).overflowY !== "visible") b = Math.min(b, R(a).bottom);
      if (b > lb) { lb = b; last = e; }
    }
    if (last && lb > top + 1) mark(last, "overlap", `the chatbar covers it at the end of the page: bottom ${f1(lb)}, chatbar top ${f1(top)}`);
    content.scrollTop = was;
  }

  /* ---------------- dropdowns ---------------- */
  const probe = st => { const d = document.createElement("div"); Object.assign(d.style, st, { position: "absolute", visibility: "hidden" }); document.body.appendChild(d); const v = getComputedStyle(d); const o = { boxShadow: v.boxShadow, background: v.backgroundColor }; d.remove(); return o; };
  const RING = probe({ boxShadow: "0 0 0 1px rgba(var(--e), .1)" }).boxShadow;
  const LIFT = probe({ boxShadow: "var(--lift)" }).boxShadow;
  const CARD = probe({ backgroundColor: "var(--card)" }).background;
  const MIST = probe({ backgroundColor: "var(--mist)" }).background;
  const FONT = { 34: "13.5px", 38: "14px", 46: "15px" };
  for (const el of document.querySelectorAll("select, [aria-haspopup=listbox]")) {
    if (!shown(el)) continue;
    const s = css(el), r = R(el), h = Math.round(r.height), bad = [];
    if (!(h in FONT)) bad.push(`height ${f1(r.height)}`);
    else if (s.fontSize !== FONT[h]) bad.push(`font ${s.fontSize} (want ${FONT[h]})`);
    if (s.borderTopLeftRadius !== "12px") bad.push(`radius ${s.borderTopLeftRadius}`);
    if (px(s.borderTopWidth) !== 0) bad.push(`border ${s.borderTopWidth} ${s.borderTopColor}`);
    if (el !== document.activeElement && !el.matches(":hover") && s.boxShadow !== RING) bad.push(`ring ${s.boxShadow}`);
    if (!el.disabled && s.backgroundColor !== CARD) bad.push(`background ${s.backgroundColor}`);
    if (px(s.paddingRight) !== 34) bad.push(`padding-right ${s.paddingRight}`);
    if (!/^url\("data:image\/svg/.test(s.backgroundImage)) bad.push("no shared chevron");
    if (el.tagName === "SELECT" && s.appearance !== "none") bad.push(`appearance ${s.appearance}`);
    if (bad.length) mark(el, "dropdown", bad.join(", "));
  }
  for (const m of document.querySelectorAll("[role=menu], [role=listbox]")) {
    // a list inside a sheet or dialog (⌘K, a modal, the dropdown's phone sheet) is that sheet's, not a floating menu
    if (!shown(m) || m.closest(".cmdk, .modal, .pk-sheet")) continue;
    const s = css(m), r = R(m), bad = [];
    if (s.borderTopLeftRadius !== "16px") bad.push(`radius ${s.borderTopLeftRadius}`);
    if (s.paddingTop !== "6px" || s.paddingLeft !== "6px") bad.push(`padding ${s.paddingTop} ${s.paddingLeft}`);
    if (s.boxShadow !== LIFT) bad.push("shadow isn't the menu's");
    if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) bad.push(`off screen ${f1(r.left)},${f1(r.top)} ${f1(r.right)},${f1(r.bottom)}`);
    const items = [...m.querySelectorAll("[role^=menuitem], [role=option]")].map(i => i.matches("li") && i.firstElementChild ? i.firstElementChild : i).filter(shown);
    for (const i of items) { const ih = R(i).height; if (Math.round(ih) !== 38) { bad.push(`item height ${f1(ih)}`); break; } }
    for (const i of items) { if (css(i).borderTopLeftRadius !== "10px") { bad.push(`item radius ${css(i).borderTopLeftRadius}`); break; } }
    // every item's label starts at the same x, with or without an icon
    const starts = items.map(i => { const t = document.createTreeWalker(i, NodeFilter.SHOW_TEXT, { acceptNode: n => n.data.trim() ? 1 : 2 }).nextNode(); if (!t) return null; const rg = document.createRange(); rg.setStart(t, t.data.search(/\S/)); rg.setEnd(t, t.data.search(/\S/) + 1); return rg.getBoundingClientRect().left; }).filter(x => x !== null);
    if (starts.length > 1 && Math.max(...starts) - Math.min(...starts) > 1) bad.push(`item labels start at ${[...new Set(starts.map(Math.round))].join(", ")}`);
    const pickd = m.querySelector("[aria-selected=true], [aria-checked=true], [aria-current=true]");
    if (pickd && !pickd.querySelector("svg.menu-check")) bad.push("the picked item has no check");
    if (bad.length) mark(m, "dropdown", bad.join(", "));
  }
  // the lists inside ⌘K and the language picker: the same items, the same highlight
  for (const i of document.querySelectorAll(".cmdk-list [role=option].on, .langpick [role=option][aria-selected=true]")) {
    if (!shown(i)) continue;
    const s = css(i), bad = [];
    if (s.borderTopLeftRadius !== "10px") bad.push(`radius ${s.borderTopLeftRadius}`);
    if (s.backgroundColor !== MIST) bad.push(`highlight ${s.backgroundColor}`);
    if (bad.length) mark(i, "dropdown", bad.join(", "));
  }
  /* lone: a row of like items (the same tag and classes: tiles, tabs, pills) that wraps and leaves its last one alone on
     its line, under nine tenths of the row's width, while every line above holds two or more. Three times on 2026-12-09
     (the sixth story's related tile, /more.html's seventh tab, Home's seventh start at 768), each caught by eye
     (docs/LESSONS.md): a last item that takes its whole row is a rule, not an orphan, so it passes. */
  for (const el of all) {
    if (!shown(el)) continue;
    const s = css(el);
    if (!((/flex/.test(s.display) && s.flexDirection.startsWith("row") && s.flexWrap === "wrap") || /grid/.test(s.display))) continue;
    // a list read down its columns (a plan's licenses, 1 to 8 and 9 to 15) ends its first column one lower: nothing is orphaned
    if (/grid/.test(s.display) && s.gridAutoFlow.startsWith("column")) continue;
    const items = kids(el).filter(inFlow);
    if (items.length < 3 || new Set(items.map(k => `${k.tagName}.${[...k.classList].sort().join(".")}`)).size !== 1) continue;
    const rows = [];
    for (const k of items) { const r = R(k); let row = rows.find(x => Math.abs(x.top - r.top) <= 4); if (!row) rows.push(row = { top: r.top, n: [] }); row.n.push(r); }
    if (rows.length < 2) continue;
    rows.sort((a, b) => a.top - b.top);
    const last = rows[rows.length - 1];
    const width = inner(el).right - inner(el).left, ls = css(items[items.length - 1]);
    // a grid item placed across every column (grid-column: 1 / -1) takes its row by rule, even centered and narrow
    const spans = /grid/.test(s.display) && (ls.gridColumnEnd === "-1" || (/^span (\d+)$/.exec(ls.gridColumnEnd)?.[1] ?? 0) >= s.gridTemplateColumns.split(" ").length);
    if (last.n.length !== 1 || rows.slice(0, -1).some(x => x.n.length < 2) || last.n[0].width >= width * .9 || spans) continue;
    mark(items[items.length - 1], "lone", `the last of ${items.length} sits alone on its line`);
  }
  return out;
}

/* -------------------------------- getting around -------------------------------- */
const settle = p => p.waitForTimeout(450);
/** The button under a sign-up question: on the desk (src/Desk.tsx), or on the card a plan with no form to show asks on. */
const ANSWER = "form.onb button[type=submit], form.dk-ask button[type=submit]";
const tourOff = async p => { const s = p.locator(".tour-skip"); if (await s.count() && await s.first().isVisible()) { await s.first().click(); await settle(p); } };
const open = async (p, path) => {
  await p.goto(URL_ + path); await p.waitForLoadState("networkidle").catch(() => {});
  // signed in, the workspace opens after the page has loaded (src/cloud/Root.tsx): a state measured before that was
  // "nothing to open" (Dec 6: settings-ways and settings-lark-bot skipped on every width)
  await p.getByText(/^(Opening your workspace|正在打开工作区)/).first().waitFor({ state: "hidden", timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(700); await tourOff(p);
};
/** Finances at one of its steps (the start, the goals, linking, the page itself): the step is kept in this browser, so
 *  it's set before the page opens. */
/** Home's next thing, n presses of Later on. */
const later = async (p, n) => { await open(p, ""); for (let i = 0; i < n; i++) { const l = p.locator(".dk-act .lnk.quiet").last(); if (!(await l.count())) return false; await l.click(); await settle(p); } return true; };
const finances = async (p, stage) => {
  await p.goto(URL_);
  await p.evaluate(st => { try { localStorage.setItem("placetta-finances:sample", JSON.stringify({ stage: st, goals: ["accounts", "where"] })); } catch { /* storage blocked */ } }, stage);
  await open(p, "finances");
};
const onScreen = async l => { const b = await l.boundingBox().catch(() => null); return !!b && b.x + b.width > 0 && b.x < p0w(l); };
const p0w = l => l.page().viewportSize().width;
const click = async (p, loc) => {
  const l = p.locator(loc).filter({ visible: true }).first();
  if (!(await l.count()) || !(await onScreen(l))) return false;   // a closed phone menu is "visible" but off to the side
  await l.click(); await settle(p); return true;
};
const clickText = async (p, text) => { const l = p.getByRole("button", { name: text }).filter({ visible: true }).first(); if (!(await l.count())) return false; await l.click(); await settle(p); return true; };

/** Opens the ledger's applications until one's form has a line naming another place than its store (src/Drawer.tsx
 *  AwayRow). The sample's stores have no street number, so there is none to compare and the state is skipped there. */
async function awayRow(p) {
  await open(p, "permits");
  const n = Math.min(await p.locator(".lg-open").filter({ visible: true }).count(), 14);
  for (let i = 0; i < n; i++) {
    await open(p, "permits");
    await p.locator(".lg-open").filter({ visible: true }).nth(i).click().catch(() => {}); await settle(p);
    if (!(await click(p, ".sh-tabs [role=tab]:nth-child(3)"))) continue;
    const row = p.locator(".fl-away").first();
    if (await row.count()) { await row.scrollIntoViewIfNeeded(); await settle(p); return true; }
  }
  return false;
}

/** Opens approval cards until one shows the Ask me / Allow / Never choices; never: pick Never too; never === "allow":
 *  pick Allow, which opens how long it lasts (24 hours, 7 days, Always). */
async function permCard(p, never) {
  for (const path of ["", "approvals"]) {
    await open(p, path);
    const opens = p.locator("main button, main a").filter({ visible: true });
    const n = Math.min(await opens.count(), 40);
    for (let i = 0; i < n; i++) {
      const b = opens.nth(i);
      if (!/approve|批准/i.test((await b.textContent().catch(() => "")) ?? "")) continue;
      await b.click().catch(() => {}); await settle(p);
      if (await p.locator(".perm-row").filter({ visible: true }).count()) {
        if (never) { await p.locator(".perm-row [role=radio]").filter({ hasText: never === "allow" ? /^(Allow|允许)$/ : /^(Never|绝不)$/ }).first().click(); await settle(p); }
        return true;
      }
      await p.keyboard.press("Escape"); await settle(p);
    }
  }
  return false;
}

/** Clicks a sidebar control, opening the phone menu first when the sidebar is tucked away. */
const viaMenu = async (p, loc) => (await click(p, loc)) || ((await click(p, ".mbar button[aria-label=Menu]")) && click(p, loc));

async function signIn(p) {
  await p.goto(URL_); await p.waitForTimeout(1200);
  if (await p.locator("#gate-email").count()) {
    await p.fill("#gate-email", "fit@example.com"); await p.click("button[type=submit]"); await p.waitForTimeout(700);
    await p.getByText("Email me a code instead").click(); await p.waitForTimeout(700);
    await p.fill("#gate-code", "123456"); await p.click("button[type=submit]"); await p.waitForTimeout(2500);
    // a new account's welcome (src/cloud/Paywall.tsx Verified)
    if (await p.locator("[data-verified] .sbtn").count()) { await p.click("[data-verified] .sbtn"); await p.waitForTimeout(2000); }
  }
  // the age check (src/cloud/AgeGate.tsx), when it shows
  if (await p.locator('input[type="date"]').count()) { await p.fill('input[type="date"]', "1990-01-01"); await p.click("button[type=submit]"); await p.waitForTimeout(2500); }
  if (await p.locator("#onb-line").count()) {
    await p.fill("#onb-line", "Milk tea shop in San Jose, CA"); if (await p.locator("#onb-agree").count()) await p.locator("#onb-agree").check();
    await p.click("button[type=submit]"); await p.waitForTimeout(700);
    // the second screen: the three optional answers that fill the first application (src/plan/prefill.ts)
    if (await p.locator("#onb-legal").count()) {
      await p.fill("#onb-legal", "Lucky Leaf Tea LLC"); await p.fill("#onb-owner", "Mei Chen"); await p.fill("#onb-address", "1 N First St, San Jose, CA 95113");
      await p.click("button[type=submit]");
    }
    await p.waitForTimeout(1500);
    // the yes-or-no questions (Dec 2026 onboarding): "Not sure" to each, then the plan preview's "Go to my plan"
    for (let i = 0; i < 6; i++) { const ns = p.locator(".onb-act3 .sbtn.line").filter({ visible: true }); if (!(await ns.count())) break; await ns.first().click(); await p.waitForTimeout(700); }
    await p.locator('[data-plan-build="done"]').waitFor({ timeout: 15000 }).catch(() => {});
    const goPlan = p.locator("[data-plan-skip]");
    if (await goPlan.count()) { await goPlan.first().click(); await p.waitForTimeout(4000); }
    await p.waitForTimeout(1500);
  }
}

/* Four places plus Settings (src/route.ts): Home, Permits with its tabs, Stores, Odelia with its tabs. The old
   addresses (/work, /applications, /context and the rest) are checked too: each opens its new home. */
const SETTINGS = ["general", "facts", "team", "odelia", "connections", "billing", "security", "privacy", "activity", "improve", "help"];
const PAGES = [["home", ""], ["permits", "permits"], ["permits-filed", "permits/filed"], ["permits-review", "permits/review"], ["permits-documents", "permits/documents"], ["permits-deadlines", "permits/deadlines"],
  ["find", "permits/find"], ["stores", "stores"], ["door", "door"], ["run", "run"], ["run-oven", "run/oven"], ["run-practice", "run/practice"], ["run-stores", "run/stores"], ["run-door", "run/door"], ["run-guests", "run/guests"], ["odelia-chat", "odelia"], ["odelia-work", "odelia/work"], ["odelia-leads", "odelia/leads"], ["odelia-playbooks", "odelia/playbooks"], ["odelia-updates", "odelia/updates"],
  ["headquarters", "headquarters"], ["partner", "partner"],
  ["old-work", "work"], ["old-applications", "applications"], ["old-documents", "documents"], ["old-deadlines", "deadlines"], ["old-activity", "activity"], ["old-context", "context"], ["old-find", "find"]];

/** Every state checked: a name and how to get there. A state whose opener finds nothing to click is skipped. */
const DARK = new Set(["settings-general", "settings-team", "settings-odelia", "settings-billing-budgets", "plans", "ws-menu", "settings-lark-bot"]);
const STATES = [
  ...PAGES.map(([n, path]) => ({ name: n, go: p => open(p, path) })),
  ...["intro", "goals", "link", "home"].map(st => ({ name: "finances-" + st, go: p => finances(p, st) })),
  ...SETTINGS.map(c => ({ name: "settings-" + c, go: p => open(p, "settings/" + c) })),
  // Connections lists each app once; an app with more than one way in lists its ways under its row (src/Settings.tsx
  // DIRECTORY): Slack's, open; then Odelia in Lark's setup, from Lark's ways
  { name: "settings-ways", go: async p => {
    await open(p, "settings/connections");
    const more = p.locator(".sg-row", { hasText: /^Slack/ }).getByRole("button", { name: "Set up" });
    if (!(await more.count())) return false;
    await more.first().click(); await settle(p);
    return (await p.locator(".sg-ways li").count()) > 1;
  } },
  { name: "settings-lark-bot", go: async p => {
    await open(p, "settings/connections");
    const more = p.locator(".sg-row", { hasText: /^Lark/ }).getByRole("button", { name: "Set up" });
    if (!(await more.count())) return false;
    await more.first().click(); await settle(p);
    const b = p.locator(".sg-ways li", { hasText: /Give Odelia jobs/ }).getByRole("button", { name: "Set up" });
    if (!(await b.count())) return false;
    await b.first().click(); await settle(p);
    return (await p.locator(".sg-bot select").count()) > 0;
  } },
  /* dictation's sheet with its language menu open (src/VoiceLang.tsx): the flags, each language in its own words */
  { name: "voice-lang", go: async p => {
    await open(p, "");
    const box = p.locator("textarea[id^=ask-]").first(); if (!(await box.count())) return false;
    await box.click(); await p.keyboard.press("Control+Shift+Space"); await p.waitForTimeout(900);
    const btn = p.locator(".vl-sel"); if (!(await btn.count())) return false;
    await btn.first().click(); await settle(p);
    return (await p.locator(".vl-wrap .menu").count()) > 0;
  } },
  /* the desk (src/Desk.tsx, Dec 24): each kind of thing it holds, one press of Later after another; an approval beside its
     message and beside a filing's lines; an application open on its own form, and one line of it being answered */
  ...[1, 2, 4].map(n => ({ name: "desk-later-" + n, go: p => later(p, n) })),
  { name: "desk-approve-text", go: async p => { await open(p, ""); return click(p, ".dk-act .dtn-go"); } },
  { name: "desk-approve-lines", go: async p => (await later(p, 4)) && click(p, ".dk-act .dtn-go") },
  { name: "desk-application", go: async p => { await open(p, ""); return (await click(p, ".dk-sheets [data-app=edd] button")) && !!(await p.locator(".sp[data-ready], .lp .sv[data-ready]").first().waitFor({ timeout: 12000 }).then(() => 1, () => 0)); } },
  { name: "desk-line", go: async p => { await open(p, ""); if (!(await click(p, ".dk-sheets [data-app=edd] button"))) return false; await p.locator(".sp[data-ready], .lp .sv[data-ready]").first().waitFor({ timeout: 12000 }).catch(() => 0); const l = p.locator(".sv-hit").nth(2); if (!(await l.count())) return false; await l.click({ force: true }); await settle(p); return (await p.locator(".lp.on").count()) > 0; } },
  { name: "ws-menu", go: async p => { await open(p, ""); const w = p.locator("button.wsname:not(:disabled)"); if (!(await w.count())) return false; return viaMenu(p, "button.wsname"); } },
  /* Home's starts and the sheet each opens (src/StartSheet.tsx; the founder, 2026-12-09: licenses, permits, trademarks,
     patents, EIN and ITIN): the patent's three fees on one line, the ITIN's two choices, the trademark's and the visa's */
  ...[["patent", /^Patent$/], ["itin", /^ITIN$/], ["tm", /^Trademark$/], ["visa", /^Get a visa$/]].map(([k, re]) => ({ name: "start-" + k, go: async p => {
    await open(p, "");
    const b = p.locator(".hm-start-g button").filter({ hasText: re });
    if (!(await b.count())) return false;
    await b.first().scrollIntoViewIfNeeded(); await b.first().click(); await settle(p);
    return (await p.locator(".st-body").count()) > 0;
  } })),
  { name: "settings-billing-budgets", go: async p => {
    await open(p, "settings/billing");
    await clickText(p, "Let Odelia suggest from the opening plan"); await clickText(p, "Add a budget");
    await p.locator(".spend-b").first().scrollIntoViewIfNeeded().catch(() => {});
    return true;
  } },
  /* suggestions under a text field, mid-typing (src/Suggest.tsx): a place, a kind of business, a state picker */
  { name: "suggest-where", go: async p => { await open(p, "permits/find"); const i = p.locator(".matcher input").nth(1); await i.click(); await i.pressSequentially("san j", { delay: 30 }); await settle(p); return (await p.locator(".sug [role=option]").count()) > 0; } },
  { name: "suggest-what", go: async p => { await open(p, "permits/find"); const i = p.locator(".matcher input").first(); await i.click(); await i.pressSequentially("milk t", { delay: 30 }); await p.keyboard.press("ArrowDown"); await settle(p); return (await p.locator(".sug [role=option]").count()) > 0; } },
  { name: "find-results", go: async p => { await open(p, "permits/find"); if (!(await clickText(p, "Milk tea shop, San Jose, CA"))) return false; await p.locator(".hit").first().waitFor({ timeout: 20000 }).catch(() => {}); await p.waitForTimeout(800); return true; } },
  { name: "nav-menu", go: async p => { await open(p, ""); return click(p, ".mbar button[aria-label=Menu]"); } },
  // the sidebar's More group opened by hand on Home (it opens by itself on the pages it lists); the phone menu lists them outright
  { name: "nav-more", go: async p => {
    await p.evaluate(() => { try { localStorage.removeItem("placetta-side-more"); } catch { /* blocked */ } }).catch(() => {});
    await open(p, ""); return click(p, ".moreb[aria-expanded=false]");
  } },
  // an ask from a page is answered on that page, in the card over its composer (src/OdeliaHere.tsx, Dec 3): working, then answered
  { name: "odelia-here-working", go: async p => { await open(p, "permits"); const box = p.locator(".dockbar textarea").filter({ visible: true }).first(); if (!(await box.count())) return false; await box.fill("What's due this week?"); await box.press("Enter"); await p.waitForTimeout(400); return true; } },
  { name: "odelia-here", go: async p => { await open(p, "permits"); const box = p.locator(".dockbar textarea").filter({ visible: true }).first(); if (!(await box.count())) return false; await box.fill("What's due this week?"); await box.press("Enter"); await p.locator(".here-done").waitFor({ timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400); return true; } },
  // a visa from Home: the sheet, Work or Travel (Dec 3), and Placetta's own dropdown open on its countries (src/Picker.tsx)
  { name: "visa-travel", go: async p => { await open(p, ""); const v = p.getByRole("button", { name: /Get a visa|办签证/ }).first(); if (!(await v.count())) return false; await v.click(); await p.waitForTimeout(500); const t = p.getByRole("button", { name: /^(Travel|出行)$/ }).first(); if (await t.count()) await t.click(); await p.waitForTimeout(400); return true; } },
  { name: "picker-open", go: async p => { await open(p, ""); const v = p.getByRole("button", { name: /Get a visa|办签证/ }).first(); if (!(await v.count())) return false; await v.click(); await p.waitForTimeout(500); const f = p.locator(".sel.pk").first(); if (!(await f.count())) return false; await f.click(); await p.waitForTimeout(400); return (await p.locator(".pk-pop").count()) > 0; } },
  // what she needs from you, as fields under her answer (src/AskFields.tsx): a fill that still needs the owner
  { name: "odelia-asks", go: async p => {
    await open(p, "permits");
    const names = (await p.locator(".tr.row .c-name b").allInnerTexts().catch(() => [])).slice(0, 8);
    for (const name of names) {
      const box = p.locator(".dockbar textarea").filter({ visible: true }).first(); if (!(await box.count())) return false;
      await box.fill(`Fill the ${name}`); await box.press("Enter");
      await p.locator(".here-done").waitFor({ timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400);
      if (await p.locator(".askf").count()) return true;
    }
    return false;
  } },
  // the chat beside the work, opened from the card's Open in chat (docked on a desktop, the chat page on a phone)
  { name: "odelia-panel", go: async p => { await open(p, "permits"); const box = p.locator(".dockbar textarea").filter({ visible: true }).first(); if (!(await box.count())) return false; await box.fill("What's due this week?"); await box.press("Enter"); await p.locator(".here-done").waitFor({ timeout: 15000 }).catch(() => {}); const o = p.getByRole("button", { name: "Open in chat" }).first(); if (await o.count()) await o.click(); await p.waitForTimeout(1200); return true; } },
  { name: "odelia-chat-typed", go: async p => {
    await open(p, "odelia");
    const box = p.locator(".panel textarea").filter({ visible: true }).first();
    if (await box.count()) { await box.fill("What do I need for https://www.sanjoseca.gov/your-government/departments-offices/planning-building-code-enforcement/permit-center-applications-and-forms"); await box.press("Enter"); await p.waitForTimeout(2500); }
    return true;
  } },
  { name: "cmdk", go: async p => { await open(p, ""); if (await viaMenu(p, ".cmdk-open")) return true; await p.keyboard.press("Control+k"); await settle(p); return true; } },
  { name: "cmdk-typed", go: async p => { await open(p, ""); if (!(await viaMenu(p, ".cmdk-open"))) { await p.keyboard.press("Control+k"); await settle(p); } await p.keyboard.type("food facility plan check permit"); await settle(p); return true; } },
  { name: "approval-drawer", go: async p => { await open(p, ""); return clickText(p, "Approve"); } },
  // the card's Ask me, Always allow or Never per kind of action (src/AllowRule.tsx), then with Never picked
  { name: "approval-choices", go: p => permCard(p, false) },
  { name: "approval-choices-never", go: p => permCard(p, true) },
  // Allow picked: the grant's length under it (Muse's time-bounded grants, 2026-12-06)
  { name: "approval-choices-allow", go: p => permCard(p, "allow") },
  { name: "tabbar-odelia", go: async p => { await open(p, ""); return click(p, ".tabbar a:last-child"); } },
  { name: "plans", go: async p => {
    await open(p, "");
    for (const t of [/^Get your entry plan/, /^See plans/, /^Change plan/, /^Compare plans/]) if (await clickText(p, t)) return true;
    await open(p, "settings/billing");
    for (const t of [/^(See|View|Compare|Change|Choose a) plans?$/i, /^Upgrade/]) if (await clickText(p, t)) return true;
    return false;
  } },
  { name: "playbooks-open", go: async p => { await open(p, "odelia/playbooks"); return click(p, ".pb-tog"); } },
  // Odelia's Tasks (src/TasksPanel.tsx, Dec 15): Resolved unfolded and a row open to its plan; a past conversation
  // open; Suggested; Scheduled with a routine open; a search
  { name: "work-open", go: async p => {
    await open(p, "odelia/work");
    const res = p.locator(".tk-g-resolved .tk-gh button"); if (await res.count() && (await res.getAttribute("aria-expanded")) === "false") await res.click().catch(() => {});
    const a = await click(p, ".tk-g-important .tk-main");
    for (const t of await p.locator(".tasks .job-more").all()) await t.click().catch(() => {});
    await click(p, ".tasks .hz-tog");
    return a;
  } },
  { name: "tasks-talk", go: async p => {
    await open(p, "odelia/work");
    const res = p.locator(".tk-g-resolved .tk-gh button"); if (await res.count() && (await res.getAttribute("aria-expanded")) === "false") await res.click().catch(() => {});
    await click(p, ".tk-g-wait .tk-main");
    return click(p, ".tk-chat .tk-main");
  } },
  { name: "tasks-suggested", go: async p => { await open(p, "odelia/work"); if (!(await click(p, ".tk-views button:nth-child(2)"))) return false; await click(p, ".tk-idea .tk-main"); return true; } },
  { name: "tasks-scheduled", go: async p => { await open(p, "odelia/work"); if (!(await click(p, ".tk-views button:nth-child(3)"))) return false; await click(p, ".tk-routine .tk-main"); return true; } },
  { name: "tasks-search", go: async p => { await open(p, "odelia/work"); if (!(await click(p, ".tk-tools > button.tk-ic"))) return false; await p.locator(".tk-add.find input").fill("plan").catch(() => {}); await settle(p); return true; } },
  // locations a connected app has that aren't stores yet (docs/AUTONOMY.md item 89), waiting, then two answered; the
  // sample has none unless its meta.placesFound is given some, so these are skipped there
  { name: "stores-found", go: async p => { await open(p, "stores"); return (await p.locator(".found-row").count()) > 0; } },
  { name: "stores-found-answered", go: async p => { await open(p, "stores"); if (!(await click(p, ".found-act .pill"))) return false; await click(p, ".found-no"); return true; } },
  // At the door (src/Door.tsx): the papers given a place, and someone here now, from the choice of store to a step
  { name: "door-papers", go: async p => { await open(p, "door"); if (!(await click(p, ".dm-all button"))) return false; await p.locator(".dm-papers").scrollIntoViewIfNeeded(); await settle(p); return true; } },
  { name: "door-now", go: async p => { await open(p, "door"); if (!(await click(p, ".dp-here"))) return false; if (await p.locator(".dn-store").count()) await click(p, ".dn-store"); return (await p.locator(".dn .dr-k").count()) > 0; } },
  { name: "door-now-step", go: async p => { await open(p, "door"); if (!(await click(p, ".dp-here"))) return false; if (await p.locator(".dn-store").count()) await click(p, ".dn-store"); return click(p, '.dn [data-kind="health"]'); } },
  { name: "store-detail", go: async p => { await open(p, "stores"); return click(p, "button.store-row"); } },
  // the store's seats corrected in place (docs/AUTONOMY.md item 36): the line under the address opens to one field
  { name: "store-detail-seats", go: async p => { await open(p, "stores"); if (!(await click(p, "button.store-row"))) return false; return click(p, ".sd-seats:not(.sd-area) .lnk"); } },
  { name: "store-detail-area", go: async p => { await open(p, "stores"); if (!(await click(p, "button.store-row"))) return false; return click(p, ".sd-area .lnk"); } },
  // the store's phone and hours, with the app each came from, corrected in place (docs/AUTONOMY.md item 77)
  { name: "store-detail-phone", go: async p => { await open(p, "stores"); if (!(await click(p, "button.store-row"))) return false; return click(p, ".sd-phone .lnk"); } },
  { name: "store-detail-hours", go: async p => { await open(p, "stores"); if (!(await click(p, "button.store-row"))) return false; return click(p, ".sd-hours .lnk"); } },
  // both saved, the hours as long as an app writes a week of them: the value wraps under the address, Change beside it
  { name: "store-detail-contact-saved", go: async p => { await open(p, "stores"); if (!(await click(p, "button.store-row"))) return false;
    for (const [k, v] of [["phone", "+1 (718) 555-0142"], ["hours", "MONDAY 10:00-22:00; TUESDAY 10:00-22:00; WEDNESDAY 10:00-22:00; FRIDAY 10:00-02:00"]]) {
      if (!(await click(p, `.sd-${k} .lnk`))) return false; await p.locator(`.sd-${k} input`).fill(v); await p.locator(`form.sd-${k}`).evaluate(f => f.requestSubmit()); await settle(p);
    }
    return true; } },
  // what a connected app says differently, under the store's own address, phone or hours, with Use this and Keep
  // (docs/AUTONOMY.md items 79 and 82):
  // the first store that has one (the sample has none unless an app disagrees, so this state is skipped there)
  { name: "store-detail-app-says", go: async p => { await open(p, "stores"); const l = p.locator("button.store-row").filter({ visible: true });
    for (let i = 0; i < await l.count(); i++) { await l.nth(i).click(); await settle(p); if (await p.locator(".sd-app").count()) return true; await open(p, "stores"); }
    return false; } },
  // a store a connected app marks closed, with Still open and Remove it under its address (docs/AUTONOMY.md item 98);
  // skipped where no store is marked, as in the sample
  { name: "store-detail-closed", go: async p => { await open(p, "stores"); const l = p.locator("button.store-row").filter({ visible: true });
    for (let i = 0; i < await l.count(); i++) { await l.nth(i).click(); await settle(p); if (await p.locator(".sd-closed-app").count()) return true; await open(p, "stores"); }
    return false; } },
  // and answered: Use this on the phone, Keep on the hours; the lines go and the phone says the app it came from
  { name: "store-detail-app-answered", go: async p => { await open(p, "stores"); const l = p.locator("button.store-row").filter({ visible: true });
    for (let i = 0; i < await l.count(); i++) { await l.nth(i).click(); await settle(p); if (await p.locator(".sd-app").count()) break; await open(p, "stores"); }
    if (!(await p.locator(".sd-app").count())) return false;
    if (await p.locator(".sd-phone-app .sd-use").count()) await click(p, ".sd-phone-app .sd-use");
    if (await p.locator(".sd-hours-app .sd-keep").count()) await click(p, ".sd-hours-app .sd-keep");
    // and the address an app spells differently (item 82): Use this, so what she says about the forms shows too
    if (await p.locator(".sd-address-app .sd-use").count()) await click(p, ".sd-address-app .sd-use");
    return true; } },
  { name: "store-detail-2", go: async p => { await open(p, "stores"); const l = p.locator("button.store-row").filter({ visible: true }); if (await l.count() < 2) return false; await l.nth(1).click(); await settle(p); return true; } },
  // The world map on Stores (src/WorldMap.tsx, Dec 12): the world, every war and embargo shown, and a war opened, which
  // glides the map to it and opens its card (the waits are the glide's .9s)
  // the copy sheet with one place pasted and its details open: address, size, guests, then the store's phone and hours
  // where that place's forms ask (docs/AUTONOMY.md item 125)
  { name: "stores-copy-sheet-details", go: async p => { await open(p, "stores"); if (!(await click(p, ".st-next"))) return false; await p.fill(".rep2-paste textarea", "Austin, TX"); await p.waitForTimeout(1500);
    if (!(await click(p, ".rep2-more summary"))) return false; await settle(p); return (await p.locator(".rep2-contact input").count()) > 0; } },
  { name: "stores-map-world", go: async p => { await open(p, "stores"); if (!(await click(p, ".wm-places button"))) return false; await p.waitForTimeout(1000); return true; } },
  { name: "stores-map-all", go: async p => { await open(p, "stores"); if (!(await click(p, ".wm-watch .w-all"))) return false; await p.waitForTimeout(1000); return true; } },
  { name: "stores-map-war", go: async p => { await open(p, "stores"); if (!(await click(p, ".wm-watch .w-all"))) return false; await p.waitForTimeout(1000); const m = p.locator(".wm-m.m-conflict").last(); if (!(await m.count())) return false; await m.click({ force: true }); await p.waitForTimeout(1200); return (await p.locator(".wm-card").count()) > 0; } },
  // Run (src/run, docs/RUN.md), past its first look: the day played, trays taken and a busy day, each of the five games, a store's strengths, and the guests' cards: what is given, the cards
  // stopped (which is how the panel looks before they begin), and the two countries with the longest words (Jan 1: a button as wide as its words pushed the form off a phone)
  ...[["day-played", "run", ["Play the day"]], ["lineup-2", "run", [/^Next$/]], ["lineup-es", "run", ["Español", /^Siguiente$/]], ["lineup-open", "run", [/^Next$/, /^Next$/, /^Next$/, /^Next$/, /^Next$/, "Open the doors"]], ["oven-busy", "run/oven", [/Bake \d+ tray/, "Busy"]], ["game-out", "run/practice", [/^What goes out/]], ["game-say", "run/practice", [/^Say it well/]], ["game-first", "run/practice", [/^What first/]], ["game-cold", "run/practice", [/^How cold/]],
    ["stores-good", "run/stores", ["What it's good at"]], ["guests-de", "run/guests", ["Germany"]], ["guests-jp", "run/guests", ["Japan"]]].map(([k, path, press]) => ({ name: "run-" + k, go: async p => { await open(p, path); for (const t of press) { const l = p.locator(".rn-app button").filter({ hasText: t, visible: true }).first(); if (!(await l.count())) return false; await l.click(); await settle(p); } await p.waitForTimeout(500); return true; } })),
  { name: "run-guests-give", go: async p => { await open(p, "run/guests"); return click(p, ".ra-more > summary"); } },
  { name: "run-guests-start", go: async p => { await open(p, "run/guests"); if (!(await click(p, ".ra-more > summary"))) return false; return clickText(p, "Stop adding lines here"); } },
  // Step inside (src/road, Dec 23): the store as it is today, on opening day, from behind its counter, and an open store's year
  { name: "stores-inside-soon", go: async p => { await open(p, "stores"); if (!(await click(p, ".rd-day button:last-child"))) return false; await p.waitForTimeout(900); return true; } },
  { name: "stores-inside-end", go: async p => { await open(p, "stores"); const l = p.locator(".rd-step.next"); if (!(await l.count())) return false; await holds(p, ".rd-step.next"); for (let i = 0; i < 40 && await l.isEnabled(); i++) { await l.click(); await holds(p, ".rd-step.next"); } await p.waitForTimeout(600); return true; } },
  { name: "stores-inside-year", go: async p => { await open(p, "stores"); if (!(await click(p, ".rd-stores button:first-child"))) return false; await p.waitForTimeout(900); return true; } },
  // Store tools (src/StoreTools.tsx): the list, then each tool in the same sheet
  { name: "stores-tools", go: async p => { await open(p, "stores"); return click(p, ".st-tools"); } },
  { name: "stores-plan-many", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); return click(p, '.stl-own[data-open="plan"]'); } },
  { name: "stores-copy", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); return click(p, '.stl-own[data-open="copy"]'); } },
  // the one form for the locations a copy opened: address, size, seats, date, and the phone and hours where their forms
  // ask (docs/AUTONOMY.md item 102)
  { name: "stores-copy-details", go: async p => {
    await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {});
    if (!(await click(p, '.stl-own[data-open="copy"]'))) return false;
    const box = p.locator("textarea").filter({ visible: true }).first(); if (!(await box.count())) return false;
    await box.fill("Austin, TX\nBoston, MA"); await p.waitForTimeout(1500);
    const go = p.getByRole("button", { name: /^Open \d location/ }).first(); if (!(await go.count()) || await go.isDisabled()) return false;
    await go.click(); await p.waitForTimeout(1500);
    const form = p.locator("section.bulk.rep"); if (!(await form.count())) return false;
    await form.scrollIntoViewIfNeeded(); await settle(p); return true;
  } },
  { name: "stores-every-check", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); return click(p, '.stl-own[data-open="checks"]'); } },
  { name: "stores-share-link", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); return click(p, '.stl-own[data-open="share"]'); } },
  { name: "stores-questionnaire", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); return click(p, '.stl-own[data-open="answer"]'); } },
  { name: "stores-delivered", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); return click(p, '.stl-own[data-open="report"]'); } },
  /* Team review: cells picked in the review table, each bulk action open, a cell opened by headquarters, and a
     document's comments */
  { name: "review-picked", go: async p => { await open(p, "permits/review"); const l = p.locator(".rv-pick").filter({ visible: true }); if (!(await l.count())) return false; await l.first().check(); await settle(p); return true; } },
  { name: "review-remind", go: async p => { await open(p, "permits/review"); const l = p.locator(".rv-pick").filter({ visible: true }); if (!(await l.count())) return false; await l.first().check(); await settle(p); return clickText(p, "Set a reminder"); } },
  { name: "review-filters", go: async p => { await open(p, "permits/review"); if (await click(p, ".rv-ftog")) return true; return (await p.locator(".rv-filters").count()) > 0; } },
  // a cell with an application in it (to do, filed, in review): asking needs one, and a phone's first card leads with a permit on file
  { name: "hq-picked-ask", go: async p => { await open(p, "headquarters"); const apps = p.locator(":is(.s-todo, .s-filed, .s-review) .rv-pick").filter({ visible: true }); const l = (await apps.count()) ? apps : p.locator(".rv-pick").filter({ visible: true }); if (!(await l.count())) return false; await l.first().check(); await settle(p); return clickText(p, "Ask the franchisee"); } },
  { name: "hq-item", go: async p => { await open(p, "headquarters"); return click(p, ".rv-c.s-missing .rv-cell, .rv-cell"); } },
  { name: "doc-comments", go: async p => { await open(p, "permits/documents"); return click(p, ".cmt-btn.has, .cmt-btn"); } },
  { name: "stores-check", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); return click(p, '.stl-own[data-open="check"]'); } },
  { name: "stores-check-list", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); if (!(await click(p, '.stl-own[data-open="check"]'))) return false; await p.locator(".sc-f input").first().fill("Flushing, NY"); return clickText(p, "Check my stores"); } },
  { name: "stores-check-gaps", go: async p => { await open(p, "stores"); await p.locator(".st-tools").first().click().catch(() => {}); if (!(await click(p, '.stl-own[data-open="check"]'))) return false; await p.locator(".sc-f input").first().fill("Irvine, CA"); if (!(await clickText(p, "Check my stores"))) return false; return clickText(p, "Show my gaps"); } },
  // the license report (Dec 9): every location, then one location picked in its bar
  { name: "license-report", go: async p => { await open(p, "permits"); if (!(await click(p, 'button:has-text("License report")'))) return false; await p.waitForSelector(".lr-root .lr-row"); return true; } },
  { name: "license-report-store", go: async p => {
    await open(p, "permits"); if (!(await click(p, 'button:has-text("License report")'))) return false;
    await p.waitForSelector(".lr-root .lr-row"); if (!(await click(p, ".lr-loc .sel"))) return false;
    await p.locator(".pk-pop li[role=option], .pk-sheet li[role=option]").nth(1).click(); await p.waitForTimeout(300); return true;
  } },
  // Licenses is one list (Dec 9, round 2): a row of each group opens its drawer
  { name: "app-drawer", tabs: true, go: async p => { await open(p, "permits"); return click(p, ".lg-open"); } },
  // a premises line that names another place than the store (docs/AUTONOMY.md item 87): the row under it with Use the
  // store's address and Keep, and the form once the store's is used
  { name: "app-form-away", go: p => awayRow(p) },
  { name: "app-form-away-used", go: async p => (await awayRow(p)) && click(p, ".fl-away .fl-use") },
  { name: "app-drawer-crit", tabs: true, go: async p => { await open(p, "permits"); return click(p, ".lg-r-agency, .lg-r-waiting"); } },
  { name: "app-drawer-done", tabs: true, go: async p => { await open(p, "permits"); return click(p, ".lg-r-done"); } },
  ...[0, 1, 2].map(step => ({ name: "tour" + (step ? "-step" + (step + 1) : ""), go: async p => {
    await p.evaluate(() => { try { for (const k of Object.keys(localStorage)) if (/tour/i.test(k)) localStorage.removeItem(k); } catch { /* blocked */ } });
    await p.goto(URL_); await p.waitForTimeout(1200);
    if (!(await p.locator(".tour-skip").count())) return false;
    for (let i = 0; i < step; i++) if (!(await click(p, ".tour .sbtn.ink"))) return false;
    await p.waitForTimeout(1200);
    return true;
  } })),
];

/* -------------------------------- run -------------------------------- */
mkdirSync(OUT, { recursive: true });
// --scrollbars: classic scrollbars, as on Windows and Linux (headless hides them), to see the chatbar and toasts stay
// centered over the column and not the column plus its scrollbar
// the site's fonts, where the app links them (/fonts/fonts.css): Dec 4, screenshots served without them showed the
// founder every serif title in a fallback face, and the screens were judged on a page production never draws
{
  const fonts = new URL("/fonts/fonts.css", URL_).href;
  const ok = await fetch(fonts).then(r => (r.ok ? r.text() : "")).then(t => t.includes("@font-face") && t.includes("Newsreader")).catch(() => false);
  if (!ok) { console.error(`The site's fonts aren't served at ${fonts}: link site/fonts beside the build (see the top of this file), or every title is measured and drawn in a fallback face.`); process.exit(1); }
}
// a stand-in microphone, allowed, so dictation's sheet opens (the voice-lang state) as it does for a person
const browser = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"], ...(flag("scrollbars") ? { ignoreDefaultArgs: ["--hide-scrollbars"] } : {}) });
// A plain static server (python3 -m http.server) has no fallback to index.html for /app/stores and the like: give
// every page address under /app/ the app's index.html, as the real host does.
const spa = ctx => ctx.route(u => u.href.startsWith(URL_), async route => {
  if (route.request().resourceType() !== "document") return route.continue();
  try { return await route.fulfill({ response: await route.fetch({ url: URL_ }) }); }
  catch (e) { console.error(`  can't load ${URL_}: ${e.message.split("\n")[0]}`); return route.abort().catch(() => {}); }
});
let storage;
if (SIGNIN) {
  const c = await browser.newContext({ viewport: { width: 1280, height: HEIGHT } });
  await spa(c);
  const p = await c.newPage(); await signIn(p);
  storage = await c.storageState(); await c.close();
}

const findings = [], scrolls = [];
/** Where something stands in its section, each time a flow asks: it must be the same place every time. */
const stood = new Map();
async function holds(p, sel) { await p.evaluate(() => document.fonts.ready); const y = await p.locator(sel).first().evaluate(e => Math.round(e.getBoundingClientRect().top - e.closest("section, .page, main").getBoundingClientRect().top)); (stood.get(sel) ?? stood.set(sel, new Set()).get(sel)).add(y); }
const summary = {};
const byKind = {};
/** What a mouse does to the words. Every pressable thing on the page is told at once that the mouse is on it (DevTools' own way, so nothing is pressed
 *  and nothing opens), and its words are read against its own ground again: under the mouse Home's one button was dark on dark, and standing still
 *  it was right (docs/LESSONS.md, 2027-01-01). Only where there is a mouse: from 1024 up, or anywhere without --touch. */
async function hovered(p) {
  const c = await p.context().newCDPSession(p), WHAT = "button, a, [role=button], [role=tab], [role=option], [role=menuitem], summary";
  try {
    await c.send("DOM.enable"); await c.send("CSS.enable"); const { root } = await c.send("DOM.getDocument", { depth: 0 }), { nodeIds } = await c.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: WHAT });
    const still = await p.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" }), tell = async on => { for (const nodeId of nodeIds) await c.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: on ? ["hover"] : [] }).catch(() => {}); };
    await tell(true);
    const out = await p.evaluate(WHAT => { const out = [], rgb = c => { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; }, lum = c => { const [r, g, b] = c.map(v => { const x = v / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
      const name = e => { const w = []; for (let x = e; x && x !== document.body && w.length < 5; x = x.parentElement) w.unshift(x.tagName.toLowerCase() + (typeof x.className === "string" && x.className.trim() ? "." + x.className.trim().split(/\s+/).slice(0, 3).join(".") : "")); return w.join(" > "); };
      for (const el of document.querySelectorAll(WHAT)) {
        const cs = getComputedStyle(el), r = el.getBoundingClientRect(); if (!r.width || !r.height || el.disabled || cs.visibility === "hidden" || +cs.opacity < .1) continue;
        const words = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let t = words.nextNode(); t; t = words.nextNode()) { if (!t.data.trim()) continue; const own = getComputedStyle(t.parentElement); if (own.visibility === "hidden" || !t.parentElement.getClientRects().length || t.parentElement.closest("svg")) continue;
          let ground = null; for (let a = t.parentElement; a && el.contains(a); a = a.parentElement) { const q = getComputedStyle(a); if (q.backgroundImage !== "none") break; const c = rgb(q.backgroundColor); if (c && c[3] >= .98) { ground = c; break; } if (c && c[3] > .02) break; }
          const ink = rgb(own.color); if (!ground || !ink || ink[3] < .5) continue; const x = lum(ground), y = lum(ink), k = (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
          if (k < 2) { el.setAttribute("data-fit", "hover" + out.length); out.push({ kind: "hover", sel: name(el), text: (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 70), detail: `with the mouse on it, its words are ${k.toFixed(2)} to 1 on their ground` }); break; } } }
      return out; }, WHAT);
    await tell(false); await still.evaluate(e => e.remove()); return out;
  } catch (e) { return [{ kind: "hover", sel: "page", text: "", detail: `couldn't be read: ${String(e.message).split("\n")[0].slice(0, 120)}` }]; } finally { await c.detach().catch(() => {}); }
}
async function record(p, W, name) {
  const ATTR = ALIGN ? "data-al" : "data-fit";
  await p.evaluate(a => document.querySelectorAll(`[${a}]`).forEach(e => e.removeAttribute(a)), ATTR);
  const { out: found, notes } = ALIGN ? { out: await p.evaluate(align, INDENT_OK), notes: [] } : await p.evaluate(check, SIDEWAYS_OK);
  if (!ALIGN) for (const x of (await p.evaluate(logoFaults)).faults) found.push({ kind: "logo", sel: x.who, text: x.fault, detail: `${x.how}, at ${x.at.join(", ")}` });
  if (!ALIGN && !(TOUCH && W < 1024)) found.push(...await hovered(p));
  for (const [sel, at] of stood) if (at.size > 1) found.push({ kind: "moves", sel, text: "", detail: `stood at ${[...at].sort((x, y) => x - y).join(", ")} px as it was worked` }); stood.clear();
  for (const f of found) { const k = (byKind[f.kind] ??= {}); k[W] = (k[W] ?? 0) + 1; }
  for (const n of notes) scrolls.push({ page: name, width: W, ...n });
  summary[`${name}@${W}`] = found.length;
  for (const f of found) findings.push({ page: name, width: W, ...f });
  console.log(`${found.length ? "FAIL" : " ok "} ${String(W).padStart(4)} ${name}${found.length ? `: ${found.length}` : ""}`);
  for (const f of found) console.log(`       ${f.kind.padEnd(9)} ${f.sel}  "${f.text ?? ""}"  ${f.detail}`);
  if (found.length || SHOTS_ALL) {
    await p.addStyleTag({ content: `[${ATTR}]{outline:2px solid #e0245e !important;outline-offset:-1px}` });
    await p.evaluate(a => { const e = document.querySelector(`[${a}]`); if (e && e.tagName !== "HTML" && !e.closest(".toast, .tour, .modal, .cmdk, [role=menu], [role=listbox]")) e.scrollIntoView({ block: "center", inline: "nearest" }); }, ATTR);
    await p.screenshot({ path: join(OUT, `${W}-${name}.png`) });
  }
}

/** Onboarding back to its first screen (the line and its example chips), from the questions or the plan preview. */
async function toLine(p) {
  for (let i = 0; i < 14 && !(await p.locator("#onb-line").count()); i++) {
    const back = p.locator(".pv-act .pv-link, .onb-act3 .sbtn.quiet").filter({ hasText: /^(Back|返回)$/ });
    if (!(await back.count())) return false;
    await back.first().click(); await p.waitForTimeout(250);
  }
  return (await p.locator("#onb-line").count()) > 0;
}
/** One example chip, through the yes-or-no questions ("Not sure" to each), to the finished plan preview. */
async function toPlan(p, re) {
  if (!(await toLine(p))) return false;
  await p.fill("#onb-line", ""); await p.waitForTimeout(150);
  const chip = p.locator(".chips.ex .chip").filter({ hasText: re });
  if (!(await chip.count())) return false;
  await chip.first().click();
  const agree = p.locator("#onb-agree"); if (await agree.count()) await agree.check();
  await p.click("form.onb button[type=submit]"); await p.waitForTimeout(400);
  for (let i = 0; i < 12 && !(await p.locator("[data-plan-build]").count()); i++) {
    const ns = p.locator(".onb-act3 .sbtn.line"); if (!(await ns.count())) break;
    await ns.click(); await p.waitForTimeout(200);
  }
  await p.locator('[data-plan-build="done"]').waitFor();
  await settle(p);
  return true;
}

/** Signed-out steps the walk couldn't reach, by width: each fails the run. */
const unreached = [];
/* the website mode: each page as it loads, then its fonts and pictures settled */
const RUN = SITE ? SITE_PATHS.map(path => ({ name: path, go: async p => { await p.goto(SITE + path, { waitUntil: "networkidle" }); await settle(p); return true; } })) : STATES;
if (SITE && !RUN.length) { console.error("--site needs --paths, the pages to open (/customers/wakimasu/,/customers/tor-labs/)"); process.exit(1); }
/** Signed out (with --signin): the sign-in screens and onboarding, step by step, in a fresh browser. */
async function gate(W) {
  const ctx = await browser.newContext({ viewport: { width: W, height: HEIGHT }, reducedMotion: "reduce", ...touchAt(W) });
  await spa(ctx);
  const p = await ctx.newPage(); p.setDefaultTimeout(6000);
  const steps = [
    ["gate-email", async () => { await p.goto(URL_); await p.waitForTimeout(1200); return (await p.locator("#gate-email").count()) > 0; }],
    ...(ALIGN ? [
      ["gate-region", async () => { const r = p.locator(".region [aria-haspopup=listbox]"); if (!(await r.count())) return true; await r.first().click(); await settle(p); return true; }],
      ["gate-phone", async () => { await p.keyboard.press("Escape"); await settle(p); const b = p.locator(".gate-phone"); if (!(await b.count())) return true; await b.click(); await settle(p); return true; }],
      ["gate-email-again", async () => { const b = p.getByRole("button", { name: "Use email instead" }); if (await b.count()) { await b.click(); await settle(p); } return (await p.locator("#gate-email").count()) > 0; }],
    ] : []),
    ["gate-password", async () => { await p.fill("#gate-email", `fit-${W}@example.com`); await p.click("button[type=submit]"); await p.waitForTimeout(700); return (await p.locator("#gate-pw").count()) > 0; }],
    ["gate-code", async () => { await p.getByText("Email me a code instead").click(); await p.waitForTimeout(700); return (await p.locator("#gate-code").count()) > 0; }],
    // a new account's code: the welcome screen (src/cloud/Paywall.tsx Verified), then onboarding
    ["welcome", async () => { await p.fill("#gate-code", "123456"); await p.click("button[type=submit]"); await p.waitForTimeout(2500); return (await p.locator("[data-verified]").count()) > 0; }],
    ["onboarding", async () => { await p.click("[data-verified] .sbtn"); await p.waitForTimeout(2000); return (await p.locator("#onb-line").count()) > 0; }],
    // the plan preview (src/cloud/PlanBuild.tsx) for three of the first screen's examples: food, an AI C-corp, a factory
    ...[["food", /Milk tea/], ["ai", /AI startup/], ["factory", /factory/i]].map(([k, re]) => [`onboarding-plan-${k}`, () => toPlan(p, re)]),
    ["onboarding-filled", async () => { await toLine(p); await p.fill("#onb-line", "Bubble tea and hot pot restaurant with a retail counter in Rowland Heights, Los Angeles County, CA"); await p.waitForTimeout(600); const more = p.getByRole("button", { name: /Add a name/ }); if (await more.count()) { await more.first().click(); await settle(p); } return true; }],
    // the yes-or-no questions that apply (answered "Not sure"), the plan built in front of them, then the first of the
    // three answers, one question at a time (src/cloud/MoreStep.tsx), as scripts/qa-walk.mjs signs up
    ["onboarding-answers", async () => {
      if (await p.locator("#onb-place").count()) await p.fill("#onb-place", "Rowland Heights, CA");
      await p.locator("#onb-agree").check(); await p.click("form.onb button[type=submit]");
      for (let i = 0; i < 12 && !(await p.locator("#onb-legal").count()); i++) {
        if (await p.locator("#onb-q").count()) { await p.locator(".onb-act3 .sbtn.line").click(); await p.waitForTimeout(250); }
        else if (await p.locator("[data-plan-next]").count()) { await p.locator("[data-plan-next]").click(); await p.waitForTimeout(250); }
        else await p.waitForTimeout(400);
      }
      if (!(await p.locator("#onb-legal").count())) return false;
      await p.fill("#onb-legal", "Lucky Leaf Tea LLC"); await settle(p); return true;
    }],
    // the workspace made, without a paid plan: its free plan and the store plan (src/cloud/Paywall.tsx; the preview
    // shows it when the tab asked for it, src/cloud/preview.ts)
    ["paywall", async () => {
      await p.evaluate(() => sessionStorage.setItem("placetta-preview-paywall", "1"));
      for (const [id, v] of [["#onb-owner", "Mei Chen"], ["#onb-address", "18800 Colima Rd, Rowland Heights, CA 91748"]]) {
        await p.click(ANSWER); await p.locator(id).waitFor({ timeout: 5000 }); await p.fill(id, v);
      }
      await p.click(ANSWER);
      await p.locator(".pay").first().waitFor({ timeout: 15000 }); await settle(p); return true;
    }],
  ];
  // a step the walk can't reach fails the run: a screen that drops out of the walk is a screen nobody checks (Dec 4:
  // onboarding moved to one question at a time, and every step after it had been skipped with only a log line)
  for (const [name, go] of steps) {
    if (ONLY && !name.includes(ONLY)) { if (!(await go().catch(() => false))) { unreached.push(`${W} ${name} (on the way to ${ONLY})`); break; } continue; }
    if (!(await go().catch(e => { console.error(`  [${W}] ${name}: ${e.message.split("\n")[0]}`); return false; }))) { console.log(`  [${W}] ${name}: not reached, stopped`); unreached.push(`${W} ${name}`); break; }
    await record(p, W, name);
  }
  await ctx.close();
}

/** Someone who pressed for their plan on the website and has no account (with --signin): the one question the page couldn't
 *  answer, the plan with its price and its three buttons, and saving it, with a slip in the address (src/cloud/After.tsx,
 *  PlanFirst). The pay page itself is the website's (/start), measured with --site and walked by npm run test:pay. */
async function visitor(W) {
  const ctx = await browser.newContext({ viewport: { width: W, height: HEIGHT }, reducedMotion: "reduce", ...touchAt(W) });
  await spa(ctx);
  const p = await ctx.newPage(); p.setDefaultTimeout(6000);
  const hand = async (market, sell, lang = "en") => {
    await p.goto(URL_); await p.evaluate(([market, sell, lang]) => { localStorage.setItem("placetta-agent-lang", lang); localStorage.setItem("placetta-handoff", JSON.stringify({ v: 1, at: Date.now(), market, near: market, sell, plang: lang })); }, [market, sell, lang]);
    await p.reload(); await p.locator("[data-plan-build=done], [data-plan-ask]").first().waitFor({ timeout: 15000 }); await settle(p);
  };
  const sold = async () => (await p.locator("[data-plan-start]").isVisible()) && (await p.locator("[data-plan-next]").isVisible()) && (await p.locator("[data-plan-skip]").isVisible());
  const steps = [
    ["visitor-ask-both", async () => { await hand("", ""); return (await p.locator("[data-plan-ask] #ask-where").count()) > 0; }],
    ["visitor-ask", async () => { await hand("San Jose, CA", ""); return (await p.locator("[data-plan-ask]").count()) > 0; }],
    ["visitor-plan-zh", async () => { await hand("San Jose, CA", "奶茶店", "zh"); return sold(); }],
    ["visitor-plan", async () => { await hand("San Jose, CA", "milk tea shop"); return sold(); }],
    ["visitor-save", async () => { await p.click("[data-plan-next]"); await p.locator("#gate-email").waitFor(); await p.fill("#gate-email", "jane@gmail.con"); await p.click("form button[type=submit]"); await p.locator(".email-fix").waitFor(); await settle(p); return true; }],
  ];
  for (const [name, go] of steps) {
    if (!(await go().catch(e => { console.error(`  [${W}] ${name}: ${e.message.split("\n")[0]}`); return false; }))) { console.log(`  [${W}] ${name}: not reached, stopped`); unreached.push(`${W} ${name}`); break; }
    if (!ONLY || name.includes(ONLY)) await record(p, W, name);
  }
  await ctx.close();
}

/** States that opened nothing, by how many widths: one skipped at every width was never measured (Dec 6: signed in,
 *  the Connections ways were "skipped" everywhere, because the workspace hadn't opened yet). */
const skipped = new Map();
for (const W of WIDTHS) {
  if (SIGNIN && (!ONLY || ONLY.startsWith("visitor"))) await visitor(W);
  if (SIGNIN && !ONLY.startsWith("visitor")) await gate(W);
  const ctx = await browser.newContext({ viewport: { width: W, height: HEIGHT }, reducedMotion: "reduce", permissions: ["microphone"], ...touchAt(W), ...(storage ? { storageState: storage } : {}) });
  if (!SITE) await spa(ctx);   // the website routes its own pages; the app's fallback would answer every one with /app/
  if (DARK_ALL) await ctx.addInitScript(() => { const on = () => { const h = document.documentElement; if (h && h.dataset.theme !== "dark") h.dataset.theme = "dark"; }; on(); new MutationObserver(on).observe(document, { attributes: true, childList: true, subtree: true, attributeFilter: ["data-theme"] }); });
  const p = await ctx.newPage();
  p.setDefaultTimeout(6000);
  p.on("pageerror", e => console.error(`  [${W}] page error: ${e.message}`));
  for (const st of RUN) {
    if (ONLY && !st.name.includes(ONLY)) continue;
    const ok = await st.go(p).catch(e => { console.error(`  [${W}] ${st.name}: ${e.message.split("\n")[0]}`); return false; });
    if (ok === false) { console.log(`  [${W}] ${st.name}: nothing to open, skipped`); skipped.set(st.name, (skipped.get(st.name) ?? 0) + 1); continue; }
    const variants = [{ name: st.name }];
    if (st.tabs) {
      const tabs = p.locator("[role=dialog] [role=tab], .sheet [role=tab]").filter({ visible: true });
      const n = await tabs.count();
      for (let i = 1; i < n; i++) variants.push({ name: `${st.name}-tab${i + 1}`, tab: i });
    }
    if (ALIGN && DARK.has(st.name)) variants.push({ name: st.name + "-dark", dark: true });
    for (const v of variants) {
      if (v.dark) { await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await p.waitForTimeout(150); }
      if (v.tab !== undefined) { await p.locator("[role=dialog] [role=tab], .sheet [role=tab]").filter({ visible: true }).nth(v.tab).click().catch(() => {}); await settle(p); }
      await record(p, W, v.name);
    }
  }
  await ctx.close();
}
await browser.close();

const total = findings.length;
writeFileSync(join(OUT, "findings.json"), JSON.stringify({ url: URL_, widths: WIDTHS, total, summary, findings, byKind, sidewaysStrips: scrolls }, null, 2));
const strips = [...new Set(scrolls.map(n => `${n.width} ${n.page}: ${n.sel.split(" > ").pop()}`))];
if (strips.length) console.log(`\nStrips that scroll sideways on purpose (not counted):\n  ${strips.join("\n  ")}`);
if (ALIGN) {
  console.log("\nBy check and width:");
  console.log("  " + "check".padEnd(10) + WIDTHS.map(w => String(w).padStart(6)).join("") + "   total");
  for (const [k, v] of Object.entries(byKind)) console.log("  " + k.padEnd(10) + WIDTHS.map(w => String(v[w] ?? 0).padStart(6)).join("") + String(Object.values(v).reduce((a, b) => a + b, 0)).padStart(8));
}
const never = [...skipped].filter(([, n]) => n === WIDTHS.length).map(([k]) => k);
if (never.length) console.log(`\nNever measured, skipped at every width: ${never.join(", ")}. Each needs the other build (the sample, or --signin on the preview) or its state fixed.`);
console.log(`\n${total} offender${total === 1 ? "" : "s"} across ${Object.keys(summary).length} page states. Findings: ${join(OUT, "findings.json")}`);
if (unreached.length) console.log(`\nSigned-out steps not reached (the walk is out of date with the screens):\n  ${unreached.join("\n  ")}`);
process.exit(total || unreached.length ? 1 : 0);
