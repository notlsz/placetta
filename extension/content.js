/* Odelia in Chrome: what runs inside the page. read() numbers what can be clicked, typed or chosen and sends a plain
   description of it (never the value of a password, code, card or ID box); act() does one step on one numbered element,
   the way a person would; glow() draws the border that says Odelia is working on this tab. Injected only while the owner
   has the side panel open and a task running. */
(() => {
  if (window.__odelia) return;
  const SECRET = /\b(password|passcode|pin|one[- ]?time|verification code|security code|otp|card number|credit card|debit card|cvv|cvc|csc|expir|routing|account number|iban|ssn|social security|itin|passport|driver'?s? licen[cs]e)\b/i;
  const CAPTCHA = /recaptcha|hcaptcha|turnstile|captcha|arkoselabs|funcaptcha|geetest/i;
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=checkbox],[role=radio],[role=tab],[role=menuitem],[role=option],[contenteditable=""],[contenteditable=true],summary';
  let map = new Map();

  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const labelOf = (e) => {
    const t = (x) => (x || "").replace(/\s+/g, " ").trim();
    if (e.labels && e.labels[0]) return t(e.labels[0].innerText);
    const by = e.getAttribute("aria-labelledby");
    if (by) return t(by.split(/\s+/).map((id) => (document.getElementById(id) || {}).innerText || "").join(" "));
    return t(e.getAttribute("aria-label") || e.innerText || e.value && e.type !== "password" && e.tagName !== "INPUT" && e.value || e.getAttribute("placeholder") || e.getAttribute("title") || e.getAttribute("alt") || e.name || "");
  };
  const secret = (e, label) => e.type === "password" || /^(current-password|new-password|one-time-code|cc-)/.test(e.autocomplete || "") || SECRET.test(label);

  function read() {
    map = new Map();
    const els = [];
    let i = 0;
    for (const e of document.querySelectorAll(SEL)) {
      if (els.length >= 200) break;
      if (!shown(e) || e.disabled) continue;
      const label = labelOf(e).slice(0, 300);
      const tag = e.tagName.toLowerCase(), type = (e.getAttribute("type") || (tag === "button" ? "submit" : "")).toLowerCase();
      const x = { i: ++i, tag, label: label || "(no label)" };
      if (type) x.type = type;
      if (e.getAttribute("role")) x.role = e.getAttribute("role");
      if (e.autocomplete) x.autocomplete = e.autocomplete;
      if (tag === "a") x.href = e.href;
      if (tag === "select") x.label += " options: " + [...e.options].slice(0, 30).map((o) => o.text.trim()).join(" | ");
      if (type === "checkbox" || type === "radio") x.value = e.checked ? "checked" : "unchecked";
      else if ("value" in e && e.value && !secret(e, label)) x.value = String(e.value).slice(0, 300);
      else if ("value" in e && e.value) x.value = "filled";
      map.set(x.i, e);
      els.push(x);
    }
    const frames = [...document.querySelectorAll("iframe")].map((f) => f.src || f.title || "").filter(Boolean);
    const markers = [...document.querySelectorAll("[class*=captcha i],[id*=captcha i],.g-recaptcha,.h-captcha,.cf-turnstile")].filter(shown).map((e) => (e.id || "") + " " + (e.className || "")).filter((m) => CAPTCHA.test(m));
    const text = (document.body ? document.body.innerText : "").replace(/\n{3,}/g, "\n\n").slice(0, 8000);
    return { url: location.href, title: document.title, text, els, frames, markers };
  }

  function setValue(e, v) {
    const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const set = Object.getOwnPropertyDescriptor(proto, "value");
    if (e.isContentEditable) e.textContent = v; else if (set && set.set) set.set.call(e, v); else e.value = v;
    e.dispatchEvent(new Event("input", { bubbles: true }));
    e.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function act(a) {
    if (a.kind === "scroll") { scrollBy({ top: (a.dir === "up" ? -0.8 : 0.8) * innerHeight, behavior: "instant" }); return { ok: true }; }
    const e = map.get(a.i);
    if (!e || !e.isConnected) return { ok: false, error: "That part of the page is gone." };
    e.scrollIntoView({ block: "center", behavior: "instant" });
    if (a.kind === "click") { e.focus({ preventScroll: true }); e.click(); return { ok: true }; }
    if (a.kind === "type") {
      if (secret(e, labelOf(e))) return { ok: false, error: "The owner types this box." };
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

  let ring = null;
  function glow(on) {
    if (on && !ring) {
      ring = document.createElement("div");
      ring.setAttribute("aria-hidden", "true");
      ring.style.cssText = "position:fixed;inset:0;z-index:2147483647;pointer-events:none;box-shadow:inset 0 0 0 3px #3E6BE0;transition:opacity .3s;";
      document.documentElement.appendChild(ring);
    } else if (!on && ring) { ring.remove(); ring = null; }
    return { ok: true };
  }

  /* ---------------------------------------------------------------- Saudade: the whole page in one pass
     scan() reads every box once (what extension/src/plan.ts needs to choose a value: label, name, id, type, hint,
     options), burst() fills a whole plan in one go, undo() puts back what was there, guide() shows each value beside
     its box without typing, watch() says when the page grows new boxes. The owner always wins: a box they typed in is
     never filled, and any key, click or scroll of theirs pauses Odelia before her next box (takeover); Esc twice stops. */
  const owned = new WeakSet(), prior = new Map();
  let boxes = new Map(), live = false, paused = false, lastEsc = 0, watcher = null, badges = null;
  const tell = (ev, x) => { try { chrome.runtime.sendMessage({ saudade: ev, ...(x || {}) }); } catch { /* the panel closed */ } };
  addEventListener("input", (e) => { if (e.isTrusted && e.target instanceof Element) owned.add(e.target); }, true);
  const mine = (e) => {
    if (!live || !e.isTrusted) return;
    if (e.type === "keydown" && e.key === "Escape") { const t = Date.now(); if (t - lastEsc < 1000) { paused = true; tell("stop"); } lastEsc = t; return; }
    if (badges && e.composedPath && e.composedPath().includes(badges)) return;   // a click on a badge is a fill, not a takeover
    if (!paused) { paused = true; tell("takeover", { how: e.type }); }
  };
  // a key or a click is taking over; scrolling to look is not
  for (const t of ["keydown", "pointerdown"]) addEventListener(t, mine, { capture: true, passive: true });

  const hintOf = (e) => (e.getAttribute("placeholder") || e.getAttribute("title") || (e.getAttribute("aria-describedby") || "").split(/\s+/).map((id) => (document.getElementById(id) || {}).innerText || "").join(" ")).replace(/\s+/g, " ").trim().slice(0, 200);
  const groupLabel = (e) => {
    const fs = e.closest("fieldset"), lg = fs && fs.querySelector("legend");
    if (lg) return lg.innerText.replace(/\s+/g, " ").trim();
    const rg = e.closest("[role=radiogroup]");
    if (rg) return labelOf(rg);
    return e.name || "";
  };
  /** the fieldset's legend, else the nearest heading above the box: which block of the form it belongs to */
  const sectionOf = (e) => {
    const fs = e.closest("fieldset"), lg = fs && fs.querySelector("legend");
    if (lg) return lg.innerText.replace(/\s+/g, " ").trim().slice(0, 120);
    const hs = [...document.querySelectorAll("h1,h2,h3,h4,legend,[role=heading]")];
    let best = "";
    for (const h of hs) { if (h.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) best = h.innerText; else break; }
    return best.replace(/\s+/g, " ").trim().slice(0, 120);
  };
  function scan() {
    const t0 = performance.now();
    boxes = new Map(); map = new Map();
    const out = [], buttons = [], seen = new Set();
    let i = 0;
    for (const e of document.querySelectorAll("input,select,textarea,button,[role=button],a[href]")) {
      if (!shown(e) && !(e.type === "radio" || e.type === "checkbox")) continue;
      const tag = e.tagName.toLowerCase(), type = (e.getAttribute("type") || (tag === "select" ? "select" : tag === "textarea" ? "textarea" : tag === "button" ? "submit" : "")).toLowerCase();
      if (tag === "button" || tag === "a" || e.getAttribute("role") === "button" || (tag === "input" && /^(submit|button|image)$/.test(type))) {
        if (e.disabled || !shown(e)) continue;
        const n = ++i; map.set(n, e); buttons.push({ i: n, tag, type, label: labelOf(e).slice(0, 120) || e.value || "" });
        continue;
      }
      if (e.disabled || e.readOnly || /^(hidden|reset|file)$/.test(type)) continue;
      if (type === "radio") {
        if (!e.name || seen.has(e.name)) continue;
        seen.add(e.name);
        const group = [...document.querySelectorAll(`input[type=radio][name="${CSS.escape(e.name)}"]`)];
        const n = ++i; boxes.set(n, group);
        out.push({ i: n, tag: "select", type: "radio", label: groupLabel(e).slice(0, 300), name: e.name, id: e.id || "", hint: "", options: group.map((r) => labelOf(r)), filled: group.some((r) => r.checked), owner: group.some((r) => owned.has(r)), section: sectionOf(e) });
        continue;
      }
      const label = labelOf(e).slice(0, 300), n = ++i;
      boxes.set(n, e); map.set(n, e);
      const box = { i: n, tag, type, label, name: e.name || "", id: e.id || "", hint: hintOf(e), autocomplete: e.autocomplete || "", filled: type === "checkbox" ? e.checked : tag === "select" ? e.selectedIndex > 0 : !!(e.value || "").trim(), owner: owned.has(e), section: sectionOf(e) };
      if (e.maxLength > 0 && e.maxLength < 1000) box.max = e.maxLength;
      if (tag === "select") box.options = [...e.options].slice(0, 300).map((o) => o.text.trim());
      out.push(box);
    }
    const frames = [...document.querySelectorAll("iframe")].map((f) => f.src || f.title || "").filter(Boolean);
    const markers = [...document.querySelectorAll("[class*=captcha i],[id*=captcha i],.g-recaptcha,.h-captcha,.cf-turnstile")].filter(shown).map((e) => (e.id || "") + " " + (e.className || "")).filter((m) => CAPTCHA.test(m));
    return { url: location.href, title: document.title, boxes: out, buttons, frames, markers, ms: performance.now() - t0 };
  }

  const YES = /^(yes|y|true|on|ja|oui|s[ií]|sim|是|はい|예)$/i, NO = /^(no|n|false|off|nein|non|não|nao|否|いいえ|아니요)$/i;
  const flash = (e) => { const o = e.style.outline, oo = e.style.outlineOffset; e.style.outline = "2px solid #3E6BE0"; e.style.outlineOffset = "2px"; setTimeout(() => { e.style.outline = o; e.style.outlineOffset = oo; }, 900); };
  function fillOne(n, value) {
    const e = boxes.get(n);
    if (!e) return "gone";
    if (Array.isArray(e)) {   // a radio group: the option whose label is the value
      if (e.some((r) => owned.has(r))) return "owner";
      const want = String(value).trim().toLowerCase();
      const r = e.find((x) => labelOf(x).trim().toLowerCase() === want) || e.find((x) => (x.value || "").trim().toLowerCase() === want);
      if (!r) return "no option";
      prior.set(r, { radio: e.find((x) => x.checked) || null });
      r.click(); flash(r.closest("label") || r); return "ok";
    }
    if (!e.isConnected) return "gone";
    if (owned.has(e)) return "owner";
    if (secret(e, labelOf(e))) return "secret";
    if (e.type === "checkbox") {
      const on = YES.test(String(value).trim()) ? true : NO.test(String(value).trim()) ? false : null;
      if (on === null) return "no option";
      if (e.checked !== on) { prior.set(e, { checked: e.checked }); e.click(); }
      flash(e); return "ok";
    }
    if (e.tagName === "SELECT") {
      const want = String(value).trim().toLowerCase();
      const o = [...e.options].find((x) => x.text.trim().toLowerCase() === want) || [...e.options].find((x) => x.value.trim().toLowerCase() === want);
      if (!o) return "no option";
      prior.set(e, { value: e.value });
      e.value = o.value; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true }));
      flash(e); return "ok";
    }
    prior.set(e, { value: e.isContentEditable ? e.textContent : e.value });
    setValue(e, String(value)); flash(e); return "ok";
  }
  /** A whole plan, in one pass: [{ i, value }]. Stops before the next box the moment the owner takes over. */
  function burst(entries) {
    const t0 = performance.now(), done = [], skipped = [];
    live = true;
    if (paused) return { ok: false, paused: true, done, skipped, ms: 0 };
    prior.clear();
    for (const x of entries || []) {
      if (paused) { skipped.push({ i: x.i, why: "takeover" }); continue; }
      const r = fillOne(x.i, x.value);
      (r === "ok" ? done : skipped).push(r === "ok" ? x.i : { i: x.i, why: r });
    }
    unguide();
    return { ok: true, done, skipped, ms: performance.now() - t0 };
  }
  function undo() {
    const t0 = performance.now();
    let n = 0;
    for (const [e, was] of prior) {
      if (owned.has(e)) continue;
      if ("radio" in was) { if (was.radio) was.radio.click(); else e.checked = false; }
      else if ("checked" in was) { if (e.checked !== was.checked) e.click(); }
      else if (e.tagName === "SELECT") { e.value = was.value; e.dispatchEvent(new Event("change", { bubbles: true })); }
      else setValue(e, was.value || "");
      n++;
    }
    prior.clear();
    return { ok: true, undone: n, ms: performance.now() - t0 };
  }
  /** The plan drawn on the page: each value beside its box, sure ones solid, guesses dashed. A click on one fills that box. */
  function guide(entries) {
    unguide();
    live = true;
    badges = document.createElement("div");
    badges.setAttribute("data-odelia", "guide");
    badges.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;z-index:2147483646;";
    const root = badges.attachShadow({ mode: "open" });
    root.innerHTML = `<style>.b{position:absolute;max-width:280px;padding:4px 8px;border-radius:8px;font:600 12px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC",sans-serif;color:#fff;background:#3E6BE0;box-shadow:0 2px 8px rgba(0,0,0,.18);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.b.g{background:#fff;color:#1F3F99;border:1.5px dashed #3E6BE0}.r{position:absolute;border-radius:6px;box-shadow:0 0 0 2px #3E6BE0;pointer-events:none}.r.g{box-shadow:0 0 0 2px #3E6BE0;opacity:.55}</style>`;
    let k = 0;
    for (const x of entries || []) {
      const el = boxes.get(x.i), e = Array.isArray(el) ? el[0] && (el[0].closest("fieldset") || el[0]) : el;
      if (!e || !e.isConnected) continue;
      const r = e.getBoundingClientRect(), top = r.top + scrollY, left = r.left + scrollX;
      const ring = document.createElement("div"); ring.className = "r" + (x.sure ? "" : " g");
      ring.style.cssText = `left:${left - 2}px;top:${top - 2}px;width:${r.width + 4}px;height:${r.height + 4}px`;
      const b = document.createElement("div"); b.className = "b" + (x.sure ? "" : " g");
      b.textContent = `${++k}  ${x.value}`; b.title = x.field;
      b.style.cssText = `left:${left}px;top:${Math.max(0, top - 24)}px`;
      b.onclick = () => { const res = fillOne(x.i, x.value); if (res === "ok") { b.remove(); ring.remove(); tell("filled", { i: x.i }); } };
      root.append(ring, b);
    }
    document.documentElement.appendChild(badges);
    return { ok: true, shown: k };
  }
  function unguide() { if (badges) { badges.remove(); badges = null; } return { ok: true }; }
  /** Tell the panel when the page grows or loses boxes (a wizard's next step, a box that appears for an answer). */
  function watch(on) {
    live = !!on; paused = false;
    if (watcher) { watcher.disconnect(); watcher = null; }
    if (!on) { unguide(); return { ok: true }; }
    let queued = false;
    watcher = new MutationObserver((ms) => {
      if (queued || ms.every((m) => badges && badges.contains(m.target))) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; tell("changed"); });
    });
    watcher.observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "disabled", "style", "class"] });
    return { ok: true };
  }
  const resume = () => { paused = false; live = true; return { ok: true }; };
  /** Click one of the page's own buttons by number: only the panel's Next, or the owner's approved submit. */
  function press(n) { const e = map.get(n); if (!e || !e.isConnected) return { ok: false, error: "That button is gone." }; e.scrollIntoView({ block: "center", behavior: "instant" }); e.click(); return { ok: true }; }
  window.__odelia = { read, act, glow, scan, burst, undo, guide, unguide, watch, resume, press };
})();
