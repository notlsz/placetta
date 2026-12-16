/* Odelia in Chrome: what runs inside the page. read() numbers what can be clicked, typed or chosen and sends a plain
   description of it (never the value of a password, code, card or ID box); act() does one step on one numbered element,
   the way a person would; glow() draws the border that says Odelia is working on this tab. Injected only while the owner
   has the side panel open and a task running.
   Live mode (live.js) adds: numbers that stay with an element across reads (the brain refers to the snapshot it saw,
   even after the page changed under it), Odelia's own cursor moving to each element before she acts, point() to circle
   the owner's own steps, and watch() to tell the panel when the page changes, when the owner takes over with the mouse
   or the keyboard, and when they press Esc twice. */
(() => {
  if (window.__odelia) return;
  const SECRET = /\b(password|passcode|pin|one[- ]?time|verification code|security code|otp|card number|credit card|debit card|cvv|cvc|csc|expir|routing|account number|iban|ssn|social security|itin|passport|driver'?s? licen[cs]e)\b|密码|密碼|验证码|驗證碼|身份证|身分證|护照|護照/i;
  /* in live mode the page refuses these too, whatever the panel asks: a box that agrees, certifies or attests, a
     signature, and choosing a file (policy.ts judgeLive draws the same line before a step is sent) */
  const ATTEST = /\b(i (have )?read|i agree|agree|accept(ed)?|certify|certification|attest|acknowledge|affirm|declare|swear|under penalty|perjury|i understand|consent|terms|disclaimer)\b|同意|确认|確認|声明|聲明|保证|保證|承诺|承諾|宣誓|条款|條款/i;
  const SIGN = /\b(signature|sign here|e-?signature|signed by|initials?|type your (full |legal )?name to sign)\b|签名|簽名|签字|簽字|署名|서명/i;
  const CAPTCHA = /recaptcha|hcaptcha|turnstile|captcha|arkoselabs|funcaptcha|geetest/i;
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=checkbox],[role=radio],[role=tab],[role=menuitem],[role=option],[contenteditable=""],[contenteditable=true],summary';
  /* number -> element, and element -> number: a number stays with its element for as long as it's on the page */
  let map = new Map(), ids = new WeakMap(), next = 0;

  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const tidy = (x) => (x || "").replace(/\s+/g, " ").trim();
  const labelOf = (e) => {
    if (e.labels && e.labels[0]) return tidy(e.labels[0].innerText);
    const by = e.getAttribute("aria-labelledby");
    if (by) return tidy(by.split(/\s+/).map((id) => (document.getElementById(id) || {}).innerText || "").join(" "));
    return tidy(e.getAttribute("aria-label") || e.innerText || e.value && e.type !== "password" && e.tagName !== "INPUT" && e.value || e.getAttribute("placeholder") || e.getAttribute("title") || e.getAttribute("alt") || e.name || "");
  };
  const secret = (e, label) => e.type === "password" || /^(current-password|new-password|one-time-code|cc-)/.test(e.autocomplete || "") || SECRET.test(label);
  /* the heading or fieldset legend a field sits under, so "Name" under "Applicant" and under "Business" read apart */
  const sectionOf = (e) => {
    const fs = e.closest("fieldset"); const lg = fs && fs.querySelector("legend");
    if (lg) return tidy(lg.innerText).slice(0, 80);
    let n = e;
    for (let k = 0; n && k < 40; k++) {
      let p = n.previousElementSibling;
      while (p) { if (/^H[1-4]$/.test(p.tagName) || p.getAttribute("role") === "heading") return tidy(p.innerText).slice(0, 80); const h = p.querySelector && p.querySelector("h1,h2,h3,h4,[role=heading]"); if (h && shown(h)) return tidy(h.innerText).slice(0, 80); p = p.previousElementSibling; }
      n = n.parentElement;
    }
    return "";
  };
  const numberOf = (e) => { let i = ids.get(e); if (!i) { i = ++next; ids.set(e, i); } map.set(i, e); return i; };

  function read() {
    for (const [i, e] of map) if (!e.isConnected) map.delete(i);
    const els = [];
    for (const e of document.querySelectorAll(SEL)) {
      if (els.length >= 200) break;
      if (!shown(e) || e.disabled) continue;
      const label = labelOf(e).slice(0, 300);
      const tag = e.tagName.toLowerCase(), type = (e.getAttribute("type") || (tag === "button" ? "submit" : "")).toLowerCase();
      const x = { i: numberOf(e), tag, label: label || "(no label)" };
      if (type) x.type = type;
      if (e.getAttribute("role")) x.role = e.getAttribute("role");
      if (e.autocomplete) x.autocomplete = e.autocomplete;
      if (tag === "a") x.href = e.href;
      if (tag === "select") x.label += " options: " + [...e.options].slice(0, 30).map((o) => o.text.trim()).join(" | ");
      if (type === "checkbox" || type === "radio") x.value = e.checked ? "checked" : "unchecked";
      else if ("value" in e && e.value && !secret(e, label)) x.value = String(e.value).slice(0, 300);
      else if ("value" in e && e.value) x.value = "filled";
      if (e.required || e.getAttribute("aria-required") === "true" || /\*\s*:?\s*$/.test(label)) x.required = true;
      if (e.getAttribute("aria-invalid") === "true") x.invalid = true;
      const sec = sectionOf(e); if (sec) x.section = sec;
      els.push(x);
    }
    const frames = [...document.querySelectorAll("iframe")].map((f) => f.src || f.title || "").filter(Boolean);
    const markers = [...document.querySelectorAll("[class*=captcha i],[id*=captcha i],.g-recaptcha,.h-captcha,.cf-turnstile")].filter(shown).map((e) => (e.id || "") + " " + (e.className || "")).filter((m) => CAPTCHA.test(m));
    const errors = [...document.querySelectorAll("[role=alert],.error,.errors,.field-error,.validation-error,[class*=Error]")].filter(shown).map((e) => tidy(e.innerText)).filter(Boolean).slice(0, 10).map((t) => t.slice(0, 200));
    const text = (document.body ? document.body.innerText : "").replace(/\n{3,}/g, "\n\n").slice(0, 8000);
    return { url: location.href, title: document.title, text, els, frames, markers, errors };
  }

  function setValue(e, v) {
    const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const set = Object.getOwnPropertyDescriptor(proto, "value");
    if (e.isContentEditable) e.textContent = v; else if (set && set.set) set.set.call(e, v); else e.value = v;
    e.dispatchEvent(new Event("input", { bubbles: true }));
    e.dispatchEvent(new Event("change", { bubbles: true }));
  }
  const ownersOnly = (e, label) => e.type === "file" || SIGN.test(label) || ((e.type === "checkbox" || e.type === "radio" || /^(checkbox|radio|switch)$/.test(e.getAttribute("role") || "")) && ATTEST.test(label));
  function act(a) {
    if (a.kind === "scroll") { scrollBy({ top: (a.dir === "up" ? -0.8 : 0.8) * innerHeight, behavior: "instant" }); return { ok: true }; }
    const e = map.get(a.i);
    if (!e || !e.isConnected) return { ok: false, error: "That part of the page is gone." };
    e.scrollIntoView({ block: "center", behavior: "instant" });
    const label = labelOf(e);
    if (a.live && ownersOnly(e, label)) return { ok: false, error: "This step is the owner's." };
    if (a.kind === "click") { e.focus({ preventScroll: true }); e.click(); return { ok: true }; }
    if (a.kind === "check") {
      const on = e.checked === true || e.getAttribute("aria-checked") === "true";
      if (on !== (a.on !== false)) { e.focus({ preventScroll: true }); e.click(); }
      return { ok: true };
    }
    if (a.kind === "type") {
      if (secret(e, label)) return { ok: false, error: "The owner types this box." };
      e.focus({ preventScroll: true }); setValue(e, a.text); e.blur(); return { ok: true };
    }
    if (a.kind === "select") {
      const want = String(a.option).trim().toLowerCase();
      if (e.tagName === "SELECT") {
        const o = [...e.options].find((x) => x.text.trim().toLowerCase() === want) || [...e.options].find((x) => x.text.trim().toLowerCase().includes(want));
        if (!o) return { ok: false, error: "No such option." };
        e.value = o.value; e.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true };
      }
      e.click(); return { ok: true };
    }
    return { ok: false, error: "Unknown step." };
  }

  /* ------------------------------------------------------------------ live: her cursor, her typing, guide mode */
  const BLUE = "#3E6BE0";
  let cursor = null;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function cursorTo(e) {
    if (!cursor) {
      cursor = document.createElement("div");
      cursor.setAttribute("aria-hidden", "true");
      cursor.dataset.odelia = "cursor";
      cursor.style.cssText = `position:fixed;left:${innerWidth / 2}px;top:${innerHeight / 2}px;z-index:2147483647;pointer-events:none;transition:left .22s ease,top .22s ease;display:flex;align-items:center;gap:4px;`;
      cursor.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18"><path d="M2 1l13 7-6 1.5L6.5 16z" fill="${BLUE}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><span style="font:600 11px/1 -apple-system,Segoe UI,sans-serif;color:#fff;background:${BLUE};padding:3px 6px;border-radius:6px">Odelia</span>`;
      document.documentElement.appendChild(cursor);
    }
    const r = e.getBoundingClientRect();
    cursor.style.left = Math.round(r.left + Math.min(r.width / 2, 40)) + "px";
    cursor.style.top = Math.round(r.top + r.height / 2) + "px";
  }
  /* one live step: scroll the element into view, move her cursor to it, then do it; a text box fills in a few beats so
     the owner sees the words arrive */
  async function live(a) {
    if (a.kind === "scroll") return act(a);
    const e = map.get(a.i);
    if (!e || !e.isConnected) return { ok: false, error: "That part of the page is gone." };
    const label = labelOf(e);
    if (ownersOnly(e, label)) return { ok: false, error: "This step is the owner's." };
    e.scrollIntoView({ block: "center", behavior: "instant" });
    cursorTo(e); await wait(240);
    if (a.kind === "type" && !secret(e, label) && typeof a.text === "string" && a.text.length > 1) {
      const n = Math.min(6, a.text.length);
      for (let k = 1; k < n; k++) { setValue(e, a.text.slice(0, Math.round((a.text.length * k) / n))); await wait(25); }
    }
    return act({ ...a, live: true });
  }

  let ring = null, note = null, pointed = null, follow = 0;
  function unpoint() { cancelAnimationFrame(follow); if (ring) ring.remove(); if (note) note.remove(); ring = note = pointed = null; return { ok: true }; }
  /* guide mode: a ring around one element and a short note beside it, following it as the page scrolls */
  function point(a) {
    unpoint();
    const e = map.get(a.i);
    if (!e || !e.isConnected) return { ok: false, error: "That part of the page is gone." };
    e.scrollIntoView({ block: "center", behavior: "instant" });
    pointed = e;
    ring = document.createElement("div"); ring.setAttribute("aria-hidden", "true"); ring.dataset.odelia = "ring";
    ring.style.cssText = `position:fixed;z-index:2147483646;pointer-events:none;border:3px solid ${BLUE};border-radius:10px;box-shadow:0 0 0 6px rgba(62,107,224,.18);transition:all .15s;`;
    note = document.createElement("div"); note.setAttribute("role", "status"); note.dataset.odelia = "note";
    note.style.cssText = `position:fixed;z-index:2147483647;pointer-events:none;max-width:280px;font:500 13px/1.4 -apple-system,Segoe UI,PingFang SC,sans-serif;color:#fff;background:${BLUE};padding:8px 10px;border-radius:10px;`;
    note.textContent = String(a.note || "").slice(0, 200);
    document.documentElement.append(ring, note);
    const place = () => {
      if (!pointed || !pointed.isConnected) return unpoint();
      const r = pointed.getBoundingClientRect();
      Object.assign(ring.style, { left: r.left - 6 + "px", top: r.top - 6 + "px", width: r.width + 12 + "px", height: r.height + 12 + "px" });
      const below = r.bottom + 12 + 60 < innerHeight;
      Object.assign(note.style, { left: Math.max(8, Math.min(r.left, innerWidth - 296)) + "px", top: (below ? r.bottom + 12 : Math.max(8, r.top - 56)) + "px" });
      follow = requestAnimationFrame(place);
    };
    place();
    if (cursor) cursorTo(e);
    return { ok: true };
  }

  /* ------------------------------------------------------------------ live: watching the page and the owner */
  let watching = false, changed = 0, lastEsc = 0, moved = 0, lastMove = null, lastOwner = 0, obs = null;
  const tell = (ev) => { try { chrome.runtime.sendMessage({ odelia: ev }, () => void chrome.runtime.lastError); } catch { /* the extension was reloaded */ } };
  const owner = () => { const t = Date.now(); if (t - lastOwner > 800) { lastOwner = t; tell("owner"); } };
  const ours = (n) => n && n.nodeType === 1 && n.dataset && n.dataset.odelia;
  function onMutate(list) {
    if (veiling) return;
    if (list.every((m) => ours(m.target) || [...m.addedNodes, ...m.removedNodes].every(ours))) return;
    clearTimeout(changed); changed = setTimeout(() => tell("changed"), 500);
  }
  function onKey(ev) {
    if (!ev.isTrusted) return;
    if (ev.key === "Escape") { const t = Date.now(); if (t - lastEsc < 900) { lastEsc = 0; tell("esc2"); } else lastEsc = t; return; }
    if (/^(Shift|Control|Alt|Meta|CapsLock)$/.test(ev.key)) return;
    owner();
  }
  /* the owner's own mouse: a real move of more than 24 px within a quarter second (a hand on the mouse, not a tremor) */
  function onMove(ev) {
    if (!ev.isTrusted) return;
    const t = performance.now();
    if (!lastMove || t - lastMove.t > 250) { lastMove = { x: ev.clientX, y: ev.clientY, t }; moved = 0; return; }
    moved += Math.hypot(ev.clientX - lastMove.x, ev.clientY - lastMove.y); lastMove = { x: ev.clientX, y: ev.clientY, t };
    if (moved > 24) { moved = 0; owner(); }
  }
  const onDown = (ev) => { if (ev.isTrusted) owner(); };
  function watch(on) {
    if (on && !watching) {
      watching = true;
      obs = new MutationObserver(onMutate);
      obs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ["class", "style", "hidden", "aria-hidden", "aria-invalid", "disabled", "value"] });
      addEventListener("keydown", onKey, true); addEventListener("mousemove", onMove, true); addEventListener("mousedown", onDown, true); addEventListener("wheel", onDown, { capture: true, passive: true });
    } else if (!on && watching) {
      watching = false; if (obs) obs.disconnect(); obs = null; clearTimeout(changed);
      removeEventListener("keydown", onKey, true); removeEventListener("mousemove", onMove, true); removeEventListener("mousedown", onDown, true); removeEventListener("wheel", onDown, true);
      unpoint(); if (cursor) { cursor.remove(); cursor = null; }
    }
    return { ok: true };
  }

  /* before a picture of the tab is taken: every box that takes a secret is blurred, and back after (two frames later, so
     the picture is taken of the blurred page) */
  let veiled = [], veiling = false;
  function veil(on) {
    if (on) {
      veiling = true;
      veiled = [...document.querySelectorAll("input,textarea,[contenteditable]")].filter((e) => shown(e) && (secret(e, labelOf(e)) || e.type === "file"));
      for (const e of veiled) { e.dataset.odeliaFilter = e.style.filter; e.style.filter = "blur(8px)"; }
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r({ ok: true, n: veiled.length }))));
    }
    for (const e of veiled) { e.style.filter = e.dataset.odeliaFilter || ""; delete e.dataset.odeliaFilter; }
    veiled = [];
    setTimeout(() => { veiling = false; }, 0);
    return { ok: true };
  }

  let glowRing = null;
  function glow(on) {
    if (on && !glowRing) {
      glowRing = document.createElement("div");
      glowRing.setAttribute("aria-hidden", "true");
      glowRing.dataset.odelia = "glow";
      glowRing.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;box-shadow:inset 0 0 0 3px #3E6BE0;transition:opacity .3s;";
      document.documentElement.appendChild(glowRing);
    } else if (!on && glowRing) { glowRing.remove(); glowRing = null; }
    return { ok: true };
  }
  window.__odelia = { read, act, glow, live, point, unpoint, watch, veil };
})();
