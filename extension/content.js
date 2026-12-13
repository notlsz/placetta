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
  window.__odelia = { read, act, glow };
})();
