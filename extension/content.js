/* Odelia in Chrome: what runs inside the page. read() numbers what can be clicked, typed or chosen and sends a plain
   description of it (never the value of a password, code, card or ID box); act() does one step on one numbered element,
   the way a person would; glow() draws the border that says Odelia is working on this tab. Injected only while the owner
   has the side panel open and a task running.

   Live (2026-12-15, after OpenAI's Skydive: watch it happen, and your own input always comes first):
   run() does a run of steps from one look at the page, back to back. Before each step it checks the element is still
   the one the server judged (same tag, type, words and address): a button that has changed its words is never pressed.
   The owner sees where she is (her cursor and a frame on the box she is filling) and what she is doing (one line at the
   foot of the page, with Stop). The owner's own input wins at once: a click, a key, a scroll or a touch on the page
   ends the run and hands the page back; a moving mouse makes her wait until it rests; Esc twice stops the task.
   Everything drawn here is drawn through the CSS object model, in a closed shadow root: no HTML is parsed, the page's
   own styles can't reach it, and read() never sees it. */
(() => {
  if (window.__odelia) return;
  const SECRET = /\b(password|passcode|pin|one[- ]?time|verification code|security code|otp|card number|credit card|debit card|cvv|cvc|csc|expir|routing|account number|iban|ssn|social security|itin|passport|driver'?s? licen[cs]e)\b/i;
  const CAPTCHA = /recaptcha|hcaptcha|turnstile|captcha|arkoselabs|funcaptcha|geetest/i;
  const SEL = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=checkbox],[role=radio],[role=tab],[role=menuitem],[role=option],[contenteditable=""],[contenteditable=true],summary';
  const BLUE = "#3E6BE0";
  let map = new Map(), sig = new Map();

  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const labelOf = (e) => {
    const t = (x) => (x || "").replace(/\s+/g, " ").trim();
    if (e.labels && e.labels[0]) return t(e.labels[0].innerText);
    const by = e.getAttribute("aria-labelledby");
    if (by) return t(by.split(/\s+/).map((id) => (document.getElementById(id) || {}).innerText || "").join(" "));
    return t(e.getAttribute("aria-label") || e.innerText || e.value && e.type !== "password" && e.tagName !== "INPUT" && e.value || e.getAttribute("placeholder") || e.getAttribute("title") || e.getAttribute("alt") || e.name || "");
  };
  const secret = (e, label) => e.type === "password" || /^(current-password|new-password|one-time-code|cc-)/.test(e.autocomplete || "") || SECRET.test(label);
  /* what an element is, as the server is told it: the same words judge() read are the words checked before a step */
  const describe = (e) => {
    const label = labelOf(e).slice(0, 300), tag = e.tagName.toLowerCase(), type = (e.getAttribute("type") || (tag === "button" ? "submit" : "")).toLowerCase();
    const x = { tag, label: label || "(no label)" };
    if (type) x.type = type;
    if (e.getAttribute("role")) x.role = e.getAttribute("role");
    if (e.autocomplete) x.autocomplete = e.autocomplete;
    if (tag === "a") x.href = e.href;
    if (tag === "select") x.label += " options: " + [...e.options].slice(0, 30).map((o) => o.text.trim()).join(" | ");
    return x;
  };
  const sigOf = (x) => [x.tag, x.type || "", x.role || "", x.label, x.href || ""].join("\u0001");

  /* how many times the owner has touched the page since Odelia started on it, and which page it is: a plan made before
     a touch, or for another address, is thrown away */
  let touches = 0;
  const stamp = () => touches + " " + location.href;

  function read() {
    map = new Map(); sig = new Map();
    const els = [];
    let i = 0;
    for (const e of document.querySelectorAll(SEL)) {
      if (els.length >= 200) break;
      if (!shown(e) || e.disabled) continue;
      const d = describe(e), label = labelOf(e);
      const x = { i: ++i, ...d };
      if (x.type === "checkbox" || x.type === "radio") x.value = e.checked ? "checked" : "unchecked";
      else if ("value" in e && e.value && !secret(e, label)) x.value = String(e.value).slice(0, 300);
      else if ("value" in e && e.value) x.value = "filled";
      map.set(x.i, e); sig.set(x.i, sigOf(d));
      els.push(x);
    }
    const frames = [...document.querySelectorAll("iframe")].map((f) => f.src || f.title || "").filter(Boolean);
    const markers = [...document.querySelectorAll("[class*=captcha i],[id*=captcha i],.g-recaptcha,.h-captcha,.cf-turnstile")].filter(shown).map((e) => (e.id || "") + " " + (e.className || "")).filter((m) => CAPTCHA.test(m));
    const text = (document.body ? document.body.innerText : "").replace(/\n{3,}/g, "\n\n").slice(0, 8000);
    return { url: location.href, title: document.title, text, els, frames, markers, stamp: stamp() };
  }

  function setValue(e, v) {
    const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const set = Object.getOwnPropertyDescriptor(proto, "value");
    if (e.isContentEditable) e.textContent = v; else if (set && set.set) set.set.call(e, v); else e.value = v;
    e.dispatchEvent(new Event("input", { bubbles: true }));
    e.dispatchEvent(new Event("change", { bubbles: true }));
  }
  /* the element a step is for, only while it is still the one that was read */
  function target(a) {
    const e = map.get(a.i);
    if (!e || !e.isConnected) return { error: "That part of the page is gone." };
    if (sig.get(a.i) !== sigOf(describe(e))) return { error: "That part of the page changed." };
    return { e };
  }
  function act(a) {
    if (a.kind === "scroll") { scrollBy({ top: (a.dir === "up" ? -0.8 : 0.8) * innerHeight, behavior: "instant" }); return { ok: true }; }
    const t = target(a);
    if (t.error) return { ok: false, error: t.error };
    const e = t.e;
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

  /* ------------------------------------------------------------------ what the owner sees */
  let ring = null, host = null, cur = null, box = null, tag = null, hud = null, cap = null, btn = null, hint = null;
  let W = {}, mode = "", glowing = false;
  const el = (name, css, text) => { const x = document.createElement(name); x.style.cssText = css; if (text) x.textContent = text; return x; };
  const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ui() {
    if (host && host.isConnected) return;
    host = el("odelia-live", "all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;");
    host.setAttribute("aria-hidden", "true");
    const root = host.attachShadow({ mode: "closed" });
    const font = "font:500 13px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;";
    /* the frame on what she is working on, and the note on it while it waits for the owner's yes */
    box = el("div", `position:fixed;left:0;top:0;width:0;height:0;opacity:0;border:2px solid ${BLUE};border-radius:8px;box-sizing:border-box;transition:opacity .15s;`);
    tag = el("div", `position:absolute;left:-2px;bottom:100%;margin-bottom:6px;padding:3px 8px;border-radius:7px;background:${BLUE};color:#fff;white-space:nowrap;${font}display:none;`);
    box.appendChild(tag);
    /* her cursor: an arrow with her name */
    cur = el("div", "position:fixed;left:0;top:0;opacity:0;transform:translate(-40px,-40px);transition:transform .16s cubic-bezier(.2,.7,.2,1),opacity .15s;will-change:transform;");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "20"); svg.setAttribute("height", "20"); svg.setAttribute("viewBox", "0 0 20 20");
    const arrow = document.createElementNS("http://www.w3.org/2000/svg", "path");
    arrow.setAttribute("d", "M3 2l13 6.5-5.6 1.9L8.5 16z"); arrow.setAttribute("fill", BLUE); arrow.setAttribute("stroke", "#fff"); arrow.setAttribute("stroke-width", "1.4"); arrow.setAttribute("stroke-linejoin", "round");
    svg.appendChild(arrow); cur.appendChild(svg);
    cur.appendChild(el("span", `position:absolute;left:16px;top:16px;padding:2px 7px;border-radius:7px;background:${BLUE};color:#fff;white-space:nowrap;${font}font-size:11px;`, "Odelia"));
    /* one line at the foot of the page: what she is doing, and the way to stop her */
    hud = el("div", `position:fixed;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;box-sizing:border-box;max-width:min(600px,calc(100vw - 24px));min-height:44px;padding:7px 8px 7px 14px;border-radius:14px;background:#141413;color:#FAF9F5;box-shadow:0 8px 30px rgba(0,0,0,.28);pointer-events:auto;${font}`);
    hud.appendChild(el("b", "flex:none;font-weight:600;", "Odelia"));
    cap = el("span", "flex:1;min-width:0;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;color:#E8E6DF;");
    hint = el("span", "flex:none;color:#B5B2AB;font-size:12px;white-space:nowrap;");
    btn = el("button", `flex:none;height:30px;padding:0 13px;border:0;border-radius:9px;background:#FAF9F5;color:#141413;cursor:pointer;${font}font-weight:600;`);
    btn.type = "button"; btn.tabIndex = -1;
    btn.addEventListener("click", () => { if (mode === "took") { tell("resume"); } else { if (live) live.stop = "stop"; tell("stop"); } });
    hud.append(cap, hint, btn);
    root.append(box, cur, hud);
    document.documentElement.appendChild(host);
  }
  /* the line at the foot of the page. mode: "run" she is acting, "think" she is reading, "wait" she waits for the owner's
     answer in the side panel, "took" the owner has the page */
  function caption(text, m, words) {
    if (words) W = words;
    ui(); mode = m || mode || "run";
    cap.textContent = text || "";
    btn.textContent = mode === "took" ? (W.resume || "Resume") : (W.stop || "Stop");
    hint.textContent = mode === "took" || innerWidth < 520 ? "" : (W.esc || "");
    return { ok: true };
  }
  let framed = null, framedNote = "";
  function frame(e, note) {
    ui(); framed = e || null; framedNote = note || "";
    if (!e) { box.style.opacity = "0"; tag.style.display = "none"; return; }
    const r = e.getBoundingClientRect();
    box.style.left = Math.max(2, r.left - 4) + "px"; box.style.top = Math.max(2, r.top - 4) + "px";
    box.style.width = Math.min(innerWidth - 4, r.width + 8) + "px"; box.style.height = Math.min(innerHeight - 4, r.height + 8) + "px";
    box.style.borderStyle = note ? "dashed" : "solid"; box.style.opacity = "1";
    tag.textContent = note || ""; tag.style.display = note ? "block" : "none";
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  /* her cursor goes to the element, taking ms to get there (at once when ms is 0 or the owner asked for less motion) */
  async function point(e, ms) {
    ui();
    const r = e.getBoundingClientRect();
    // her arrow's tip rests on the element's lower edge, toward its right, so its body lies clear of the words
    const x = Math.min(innerWidth - 24, Math.max(4, Math.min(r.right - 8, r.left + 160))), y = Math.min(innerHeight - 24, Math.max(4, r.bottom - 6));
    const go = still() ? 0 : ms;
    cur.style.transitionDuration = go + "ms, 150ms";
    cur.style.opacity = "1"; cur.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    frame(e);
    if (go) await sleep(go);
  }
  /* the step in the owner's words, from the panel's own words for each kind: "Typing into Business name" */
  const sayStep = (a, e) => {
    const name = labelOf(e).replace(/ options: .*$/, "").slice(0, 60);
    const box = e.tagName === "INPUT" && (e.type === "checkbox" || e.type === "radio");
    const verb = a.kind === "type" ? W.type : a.kind === "select" ? W.select : box ? W.tick : W.click;
    return (verb || "") + name;
  };
  const tell = (what) => { try { const p = chrome.runtime.sendMessage({ odelia: what }); if (p && p.catch) p.catch(() => {}); } catch { /* the panel is closed */ } };

  /* ------------------------------------------------------------------ the owner comes first */
  let live = null, armed = false, lastEsc = 0, mx = null, my = null;
  function arm() {
    if (armed) return; armed = true;
    const ours = (e) => !!host && typeof e.composedPath === "function" && e.composedPath().includes(host);
    const took = (e) => {
      if (!e.isTrusted || !glowing || ours(e)) return;
      touches++;
      if (live && !live.stop) { live.stop = "took"; tell("took"); }
    };
    /* the frame follows its element when the page scrolls or the window changes size under it */
    const follow = () => { if (framed && host && host.isConnected) { if (framed.isConnected) frame(framed, framedNote); else frame(null); } };
    addEventListener("scroll", follow, { capture: true, passive: true }); addEventListener("resize", follow, { passive: true });
    addEventListener("mousedown", took, true);
    addEventListener("wheel", took, { capture: true, passive: true });
    addEventListener("touchstart", took, { capture: true, passive: true });
    addEventListener("keydown", (e) => {
      if (!e.isTrusted || !glowing) return;
      if (e.key === "Escape") {
        const now = Date.now();
        if (now - lastEsc < 900) { lastEsc = 0; if (live) live.stop = "stop"; tell("stop"); } else lastEsc = now;
        return;
      }
      if (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta") return;
      took(e);
    }, true);
    /* a mouse that is moving (24px or more; the browser's own "the page moved under a still mouse" events move nothing
       on the screen) makes her wait until it has rested for a second */
    addEventListener("mousemove", (e) => {
      if (!e.isTrusted || !live) return;
      if (mx === null) { mx = e.screenX; my = e.screenY; return; }
      if (Math.hypot(e.screenX - mx, e.screenY - my) >= 24) { mx = e.screenX; my = e.screenY; live.hold = Date.now() + 1000; }
    }, true);
  }

  /* A run of steps from one look at the page. Stops at the first step that fails, when the page changed under it, and
     at once when the owner touches the page or stops the task. o: { glide, dwell } in ms, and the panel's words. */
  async function run(steps, o) {
    o = o || {};
    if (o.words) W = o.words;
    const glide = Math.max(0, Math.min(1200, +o.glide || 0)), dwell = Math.max(0, Math.min(1200, +o.dwell || 0));
    ui(); arm(); glowing = true; mx = my = null;
    const st = live = { stop: null, hold: 0 };
    const results = [];
    for (const a of Array.isArray(steps) ? steps.slice(0, 40) : []) {
      while (!st.stop && Date.now() < st.hold) { caption(W.moving || "", "run"); await sleep(100); }
      if (st.stop) break;
      const t = target(a);
      if (t.error) { results.push({ ok: false, error: t.error }); break; }
      t.e.scrollIntoView({ block: "center", behavior: "instant" });
      caption(sayStep(a, t.e), "run");
      await point(t.e, glide);
      while (!st.stop && Date.now() < st.hold) await sleep(100);
      if (st.stop) break;
      const r = act(a);
      results.push(r);
      if (!r.ok) break;
      if (dwell) await sleep(dwell);
    }
    if (live === st) live = null;
    // the page is the owner's: her cursor and her frame step out of their way
    if (st.stop === "took") { caption(W.took || "", "took"); frame(null); cur.style.opacity = "0"; }
    return st.stop ? { results, stopped: st.stop } : { results };
  }
  /* the button she wants to press, framed and named while the side panel asks the owner */
  function hold(i, on, note) {
    const e = on ? map.get(i) : null;
    if (e && e.isConnected) { e.scrollIntoView({ block: "center", behavior: "instant" }); point(e, 0); frame(e, note || ""); } else frame(null);
    return { ok: true };
  }
  /* the page has stopped changing: quiet for 150ms, or max ms have passed */
  function settle(max) {
    return new Promise((done) => {
      let t = setTimeout(end, 150);
      const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(end, 150); });
      const cap_ = setTimeout(end, Math.max(200, Math.min(5000, +max || 1200)));
      function end() { clearTimeout(t); clearTimeout(cap_); mo.disconnect(); done({ ok: true }); }
      mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });
    });
  }

  function glow(on) {
    glowing = !!on;
    if (on) arm();
    if (on && !ring) {
      ring = document.createElement("div");
      ring.setAttribute("aria-hidden", "true");
      ring.style.cssText = `position:fixed;inset:0;z-index:2147483647;pointer-events:none;box-shadow:inset 0 0 0 3px ${BLUE};transition:opacity .3s;`;
      document.documentElement.appendChild(ring);
    } else if (!on) {
      if (ring) { ring.remove(); ring = null; }
      if (live) live.stop = "stop";
      if (host) { host.remove(); host = null; }
      mode = "";
    }
    return { ok: true };
  }
  /* what the owner is being shown right now (the shadow root is closed, so the tests ask) */
  const peek = () => ({ on: !!(host && host.isConnected), mode, caption: cap ? cap.textContent : "", button: btn ? btn.textContent : "", note: tag && tag.style.display !== "none" ? tag.textContent : "",
    framed: !!(box && box.style.opacity === "1"), cursor: cur && cur.style.opacity === "1" ? cur.style.transform : "", ring: !!ring });
  window.__odelia = { read, act, glow, run, hold, caption, settle, stamp, peek };
})();
