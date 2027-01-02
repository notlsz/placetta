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
   own styles can't reach it, and read() never sees it.

   Spectre (2026-12-16, the rest of Skydive that fits one job):
   guide() is Show me: the same step, done by the owner. The box or button is framed with "Your turn" and the line says
   what to type or press; she waits until they have done it (or does it herself when they tap "Do it for me"), and here
   the owner's clicks and keys are the point, never a takeover. It is also how a box only the owner may type is handed
   over: framed, named, and carried on from once they have filled it.
   Accuracy: what she typed is read back from the box (a site that reformats or refuses it is told to the model, never
   assumed); a list is chosen by its exact words or its exact value, never by a fragment ("CA" is inside "American
   Samoa"); changed() says when the page has grown or lost a part since it was read, so a run never presses on past a
   box it hasn't seen; and a button drawn from its value (<input type=button value="Pay now">) is read by that value,
   which is what the approval rule reads.
   Reach: boxes inside a web component's shadow root are read and used like any other (the portals built on Salesforce
   keep theirs there), never her own; a large frame from another document can't be read from here, so its address goes
   with the page ("embeds") for her to open as a page of its own.
   The panel says it is still there every few seconds (beat); when it stops, everything drawn here goes.

   Real pages (2026-12-16, the first time she read agencies' own pages and not practice forms; the pages are listed in
   scripts/extension-real.mjs). A box the page ties no name to is named by the words a person reads beside it (a city's
   licence form names its boxes in a <span> before each one, and she had read them as "AccountName", "Fein", "DL1").
   A tick box answers its group's question, so the question is part of its name. A tick box the site hides to draw its
   own is still a tick box, and a control the site drew itself and made focusable (<span tabindex="0">) can be pressed.
   What a person can't reach she doesn't touch: when a dialog is open over the page only what is in it is read, and a
   step on something that lies under something else is refused.

   Live by voice (2026-12-17, extension/live.js): the same run() does each step the model asks for, with live set, and
   act() then refuses a box that attests, a signature line or a file as well; read() adds what is required, what the
   site marked wrong, its error lines and the section each box sits under; watch() tells the panel when the page changes
   or the owner's hands are on it; veil() blurs every secret and file box while a picture of the tab is taken. */
(() => {
  if (window.__odelia) return;
  const SECRET = /\b(password|passcode|pin|one[- ]?time|verification code|security code|otp|card number|credit card|debit card|cvv|cvc|csc|expir|routing|account number|iban|ssn|social security|itin|passport|driver'?s? licen[cs]e|signature|sign here|penalty of perjury)\b/i;
  /* Live (2026-12-17): what is only ever the owner's in a live session, whatever the model asks: a box that agrees,
     certifies or attests, a signature, and choosing a file (extension/live.js; the server's judgeLive says the same) */
  const ATTEST = /\b(i (have )?read|i agree|agree|accept(ed)?|certify|certification|attest|acknowledge|affirm|declare|swear|under penalty|perjury|i understand|consent|terms|disclaimer)\b|同意|确认|確認|声明|聲明|保证|保證|承诺|承諾|宣誓|条款|條款/i;
  const SIGN = /\b(signature|sign here|e-?signature|signed by|initials?|type your (full |legal )?name to sign)\b|签名|簽名|签字|簽字|署名|서명/i;
  const CAPTCHA = /recaptcha|hcaptcha|turnstile|captcha|arkoselabs|funcaptcha|geetest/i;
  /* what the page itself declares a control */
  const DECLARED = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=checkbox],[role=radio],[role=tab],[role=menuitem],[role=option],[contenteditable=""],[contenteditable=true],summary';
  /* and what it only makes focusable: a radio button or a toggle the site drew itself (<span class="RadButton"
     tabindex="0">, on a city's licence form), read as a control when it is one small thing with words on it */
  const SEL = DECLARED + ',[tabindex]:not([tabindex^="-"])';
  /* what ends a search for a box's name: words that sit before another box are that box's */
  const BOXES = 'input:not([type=hidden]),select,textarea,button,a[href],[role=button],[role=link],[contenteditable=""],[contenteditable=true]';
  const BLUE = "#3E6BE0";
  let map = new Map(), sig = new Map(), faces = new WeakMap();

  /* Everything on the page that matches, the web components' insides included (open roots, and closed ones through the
     door Chrome gives an extension's own script). Her own drawing is in a root of its own and is never among them. */
  const rootOf = (h) => { try { return h.shadowRoot || (h.tagName.includes("-") && chrome.dom && chrome.dom.openOrClosedShadowRoot ? chrome.dom.openOrClosedShadowRoot(h) : null); } catch { return null; } };
  function all(sel, cap) {
    const out = [];
    const walk = (root, depth) => {
      for (const e of root.querySelectorAll(sel)) { if (out.length >= cap) return; out.push(e); }
      if (depth >= 6) return;
      for (const h of root.querySelectorAll("*")) { if (out.length >= cap) return; if (h === host || h === ring) continue; const r = rootOf(h); if (r) walk(r, depth + 1); }
    };
    walk(document, 0);
    return out;
  }
  /* the words inside the web components, which the page's own text leaves out */
  function shadowText(cap) {
    let out = "";
    const walk = (root, depth) => { for (const h of root.querySelectorAll("*")) { if (out.length >= cap) return; if (h === host || h === ring) continue; const r = rootOf(h); if (!r) continue; for (const c of r.children) if (c.tagName !== "STYLE" && c.tagName !== "SCRIPT") out += (c.innerText || "") + "\n"; if (depth < 6) walk(r, depth + 1); } };
    walk(document, 0);
    return out.slice(0, cap);
  }
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
  const T = (x) => (x || "").replace(/\s+/g, " ").trim();
  const drawn = (n) => { const st = getComputedStyle(n); return st.display !== "none" && st.visibility !== "hidden"; };
  const nameOf = (w) => w.replace(/\s*[*:：]+\s*$/, "").replace(/^\*\s*/, "").trim();
  const same = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  /* The words a person reads as a box's name when the page ties none to it (no <label for>, no aria name): the nearest
     words before it, in its own line or in the cell before its cell, the way a form built on ASP.NET writes them
     (<span id="AccountNameLabel">Business Name</span> <span><input id="AccountName"></span>). Words that sit before
     another box are that box's, a heading names a section, and a passage is no name: each ends the search with nothing.
     In a table the cell before names the box, or the cell above it in the row before. after: the words that follow,
     for a tick box. */
  function near(e, after) {
    const step = after ? "nextSibling" : "previousSibling";
    for (let n = e, up = 0; n && n !== document.body && up < 4; n = n.parentElement, up++) {
      for (let x = n[step]; x; x = x[step]) {
        if (x.nodeType === 3) { const w = nameOf(T(x.nodeValue)); if (w) return w.length <= 120 ? w : ""; continue; }
        if (x.nodeType !== 1 || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|BR|HR)$/.test(x.tagName) || x === host || !drawn(x)) continue;
        if (x.matches(BOXES) || x.querySelector(BOXES)) return "";
        const w = nameOf(T(x.innerText));
        if (!w) continue;
        return /^(H[1-6]|LEGEND|CAPTION)$/.test(x.tagName) || w.length > 120 ? "" : w;
      }
      if (/^(TD|TH)$/.test(n.tagName)) {
        const row = n.parentElement, above = !after && row && row.previousElementSibling, c = above && above.cells ? above.cells[n.cellIndex] : null;
        const w = c && !c.querySelector(BOXES) ? nameOf(T(c.innerText)) : "";
        if (w) return w.length <= 120 ? w : "";
        // a one-row table is a widget's own layout (a drawn list keeps its box in one): its name is beside the table
        const table = n.closest("table");
        if (!table || table.rows.length > 1) return "";
        n = table; continue;
      }
      if (n.parentElement && n.parentElement.matches("form,fieldset,table,tbody,ul,ol,section,article,main")) break;
    }
    return "";
  }
  /* a grid of boxes under one row of headings: the heading of the box's column */
  function colHead(e) {
    const cell = e.closest("td"), row = cell && cell.parentElement, table = row && row.closest("table");
    const head = table && ((table.tHead && table.tHead.rows[0]) || table.rows[0]);
    const c = head && head !== row ? head.cells[cell.cellIndex] : null;
    const w = c && !c.querySelector(BOXES) ? nameOf(T(c.innerText)) : "";
    return w && w.length <= 120 ? w : "";
  }
  /* the question a tick box answers: its group's legend, its group's own name, or the words before the first button of
     its name ("Is this a change of ownership?" before Yes and No) */
  function groupOf(e) {
    const fs = e.closest("fieldset"), lg = fs && [...fs.children].find((c) => c.tagName === "LEGEND");
    let q = lg ? T(lg.innerText) : "";
    if (!q) { const g = e.closest("[role=radiogroup],[role=group]"); if (g) q = T(g.getAttribute("aria-label") || (g.getAttribute("aria-labelledby") || "").split(/\s+/).filter(Boolean).map((id) => (document.getElementById(id) || {}).innerText || "").join(" ")); }
    if (!q && e.type === "radio" && e.name) {
      const root = e.form || e.getRootNode(), first = root.querySelector ? root.querySelector(`input[type=radio][name="${CSS.escape(e.name)}"]`) : null;
      if (first) q = near(first.closest("label") || first);
    }
    q = nameOf(q);
    return q && q.length <= 160 ? q : "";
  }
  const labelOf = (e) => {
    const tick = e.tagName === "INPUT" && /^(checkbox|radio)$/i.test(e.type);
    const field = e.tagName === "SELECT" || e.tagName === "TEXTAREA" || e.isContentEditable || (e.tagName === "INPUT" && !/^(button|submit|reset|image)$/i.test(e.type));
    let own = e.labels && e.labels[0] ? T(e.labels[0].innerText) : "";
    const by = own ? "" : e.getAttribute("aria-labelledby");
    if (by) { const root = e.getRootNode(); own = T(by.split(/\s+/).map((id) => ((root.getElementById ? root.getElementById(id) : document.getElementById(id)) || {}).innerText || "").join(" ")); }
    // a button drawn from its value says what it does there (<input type=submit value="Pay now">): until 2026-12-16 an
    // input's value was never its label, so such a button read as "(no label)" and a "Pay now" one needed no approval.
    // A box's own contents are never its label: the label is what the element is checked against before every step.
    const face = e.tagName === "INPUT" && /^(button|submit|reset)$/i.test(e.type) ? e.value || (/^submit$/i.test(e.type) ? "Submit" : /^reset$/i.test(e.type) ? "Reset" : "") : "";
    if (!own) own = T(e.getAttribute("aria-label") || face || (field ? "" : e.innerText));
    // the words beside it, before anything the page only hints with (a placeholder is often a pattern, a name is the
    // programmer's): a tick box's words follow it, any other box's come before
    // a name that is one coded word ("RadDatePicker", a widget's default) is the programmer's: the words beside it win
    const coded = own && field && !tick && /^[A-Za-z0-9_$]+$/.test(own) && /[a-z][A-Z]|[_$]/.test(own);
    if (coded) own = near(e) || colHead(e) || own;
    if (!own && field) own = tick ? near(e, true) || near(e) : near(e) || colHead(e);
    if (!own) own = T(e.getAttribute("placeholder") || e.getAttribute("title") || e.getAttribute("alt") || e.name || "");
    // a line where the owner types their name to sign: said in its name, so the rule that keeps it theirs can see it
    if (field && !tick && /signat/i.test((e.name || "") + " " + (e.id || "")) && !/signat/i.test(own)) own = (own ? own + " " : "") + "(signature)";
    if (tick) { const q = groupOf(e); if (q && !same(own).includes(same(q))) own = own ? q + " " + own : q; }
    return own;
  };
  const secret = (e, label) => e.type === "password" || /^(current-password|new-password|one-time-code|cc-)/.test(e.autocomplete || "") || SECRET.test(label);
  const ownersOnly = (e, label) => e.type === "file" || SIGN.test(label) || ((e.type === "checkbox" || e.type === "radio" || /^(checkbox|radio|switch)$/.test(e.getAttribute("role") || "")) && ATTEST.test(label));
  /* the heading or fieldset legend a box sits under, so "Name" under "Applicant" and under "Business" read apart (live) */
  const sectionOf = (e) => {
    const fs = e.closest("fieldset"), lg = fs && fs.querySelector("legend");
    if (lg) return T(lg.innerText).slice(0, 80);
    let n = e;
    for (let k = 0; n && k < 40; k++) {
      let p = n.previousElementSibling;
      while (p) { if (/^H[1-4]$/.test(p.tagName) || p.getAttribute("role") === "heading") return T(p.innerText).slice(0, 80); const h = p.querySelector && p.querySelector("h1,h2,h3,h4,[role=heading]"); if (h && shown(h)) return T(h.innerText).slice(0, 80); p = p.previousElementSibling; }
      n = n.parentElement;
    }
    return "";
  };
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
  /* What takes an answer on the page (boxes, lists, ticks; not buttons or links), as one string. When it differs from the
     one taken at the last read, the page has grown or lost a question since (a box that appears once "LLC" is chosen, a
     county list that fills once the state is), and what was planned was planned without it. Buttons are left out on
     purpose: a site that shows a small "clear" button beside every box it fills would send her back for another look
     after every run. */
  const FIELD = 'input:not([type=hidden]):not([type=button]):not([type=submit]):not([type=reset]):not([type=image]),select,textarea,[contenteditable=""],[contenteditable=true],[role=checkbox],[role=radio],[role=combobox],[role=textbox]';
  let shapeRead = "";
  const shape = () => all(FIELD, 400).filter((e) => shown(e) && !e.disabled).map((e) => sigOf(describe(e))).join("\u0002");
  const changed = () => shape() !== shapeRead;

  /* the element really under a point, through the web components (never into her own drawing) */
  function under(x, y) {
    let e = document.elementFromPoint(x, y);
    for (let d = 0; e && e !== host && d < 6; d++) { const r = rootOf(e), inner = r && r.elementFromPoint ? r.elementFromPoint(x, y) : null; if (!inner || inner === e) break; e = inner; }
    return e;
  }
  /* a holds b, web components included */
  const holds = (a, b) => { for (let n = b; n; n = n.parentNode || n.host) if (n === a) return true; return false; };
  /* the part of an element a person sees and presses: itself, or the drawn part that stands for a hidden tick box */
  const faceOf = (e) => faces.get(e) || e;
  /* What lies over an element where a person would press it, or null. Its own parts, what it sits in and its own label
     are not "over" it; an element outside the window has nothing over it that can be told from here. */
  function over(e) {
    const f = faceOf(e), r = f.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (r.width < 1 || r.height < 1 || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return null;
    const top = under(x, y);
    if (!top || top === host || holds(f, top) || holds(top, f) || holds(e, top)) return null;
    const lab = top.closest ? top.closest("label") : null;
    if (lab && (lab.control === e || (e.labels && [...e.labels].includes(lab)))) return null;
    return top;
  }
  /* A dialog open over the page: a modal <dialog>, or a layer that fills the window and is what three of five points
     across it land on (a shade), with whatever is drawn over that layer (the dialog's own box). Only what is in the
     dialog can be reached by a person, so only that is read: on a city's licence form the first thing asked is a choice
     in a dialog, and the fifty-six boxes of the form lie under its shade. */
  function dialogOpen() {
    const modal = [...document.querySelectorAll("dialog[open]")].filter((d) => { try { return d.matches(":modal"); } catch { return false; } }).pop();
    if (modal) return { layer: modal, over: [] };
    const hits = [[0.5, 0.5], [0.06, 0.1], [0.94, 0.1], [0.06, 0.9], [0.94, 0.9]].map(([x, y]) => under(innerWidth * x, innerHeight * y)).filter((h) => h && h !== host);
    const layerOf = (n) => {
      for (; n && n !== document.body && n !== document.documentElement; n = n.parentElement || (n.getRootNode && n.getRootNode().host)) {
        if (n.nodeType !== 1) continue;
        const p = getComputedStyle(n).position, r = n.getBoundingClientRect();
        if ((p === "fixed" || p === "absolute") && r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9) return n;
      }
      return null;
    };
    const seen = new Map();
    for (const h of hits) { const l = layerOf(h); if (l) seen.set(l, (seen.get(l) || 0) + 1); }
    const found = [...seen].find(([, c]) => c >= 3);
    if (!found) return null;
    const layer = found[0];
    // what was hit and is not in the layer is drawn over it: its outermost placed part is the dialog's box
    const box_ = (h) => { let top = h; for (let n = h; n && n !== document.body; n = n.parentElement) { const p = getComputedStyle(n).position; if (p === "fixed" || p === "absolute") top = n; } return top; };
    return { layer, over: hits.filter((h) => !holds(layer, h)).map(box_) };
  }
  const reach = (dlg, e, f) => holds(dlg.layer, f) || dlg.over.some((o) => holds(o, f)) || (inWindow(f) && !over(e));
  const inWindow = (f) => { const r = f.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return x >= 0 && y >= 0 && x < innerWidth && y < innerHeight; };

  function read() {
    map = new Map(); sig = new Map(); faces = new WeakMap();
    const els = [];
    let i = 0, behind = 0;
    const dlg = dialogOpen();
    for (const e of all(SEL, 1200)) {
      if (els.length >= 200) break;
      if (e.disabled) continue;
      // a tick box the site hides to draw its own (the real one stays for the keyboard and the form): its label, or the
      // small drawn part it sits in, stands for it
      let f = e;
      if (!shown(e)) {
        const tick = e.tagName === "INPUT" && /^(checkbox|radio)$/i.test(e.type);
        const lab = tick && e.labels ? [...e.labels].find(shown) : null, par = e.parentElement;
        f = lab || (tick && getComputedStyle(e).display !== "none" && par && shown(par) && par.getBoundingClientRect().width <= 420 ? par : null);
        if (!f) continue;
      }
      // focusable and nothing the page declares: a control only when it is one small thing with words on it
      if (!e.matches(DECLARED) && (e.querySelector(SEL) || !T(e.innerText) || T(e.innerText).length > 120)) continue;
      if (f !== e) faces.set(e, f);
      if (dlg && !reach(dlg, e, f)) { behind++; continue; }
      const d = describe(e), label = labelOf(e);
      const x = { i: ++i, ...d };
      if (x.type === "checkbox" || x.type === "radio") x.value = e.checked ? "checked" : "unchecked";
      else if ("value" in e && e.value && !secret(e, label)) x.value = String(e.value).slice(0, 300);
      else if ("value" in e && e.value) x.value = "filled";
      if (e.required || e.getAttribute("aria-required") === "true" || /\*\s*:?\s*$/.test(label)) x.required = true;
      if (e.getAttribute("aria-invalid") === "true") x.invalid = true;
      const sec = sectionOf(e); if (sec) x.section = sec;
      map.set(x.i, e); sig.set(x.i, sigOf(d));
      els.push(x);
    }
    shapeRead = shape();
    const frames = [...document.querySelectorAll("iframe")].map((f) => f.src || f.title || "").filter(Boolean);
    const markers = [...document.querySelectorAll("[class*=captcha i],[id*=captcha i],.g-recaptcha,.h-captcha,.cf-turnstile")].filter(shown).map((e) => (e.id || "") + " " + (e.className || "")).filter((m) => CAPTCHA.test(m));
    const text = ((document.body ? document.body.innerText : "") + "\n" + shadowText(4000)).replace(/\n{3,}/g, "\n\n").trim().slice(0, 8000);
    // a large frame holding another web document: she can't read inside it from here, so its address goes along for her
    // to open as a page of its own
    const embeds = [...document.querySelectorAll("iframe")].filter((f) => { const r = f.getBoundingClientRect(); return /^https?:/.test(f.src || "") && !CAPTCHA.test(f.src) && shown(f) && r.width >= 240 && r.height >= 120; }).map((f) => f.src).slice(0, 8);
    const errors = [...document.querySelectorAll("[role=alert],.error,.errors,.field-error,.validation-error,[class*=Error]")].filter(shown).map((e) => T(e.innerText)).filter(Boolean).slice(0, 10).map((t) => t.slice(0, 200));
    return { url: location.href, title: document.title, text, els, frames, markers, embeds, errors, stamp: stamp(), ...(dlg && behind ? { dialog: true } : {}) };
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
    // a live session's step on what is only ever the owner's is refused here too, whatever was asked
    if (a.live && ownersOnly(e, labelOf(e))) return { ok: false, error: "This step is the owner's." };
    faceOf(e).scrollIntoView({ block: "center", behavior: "instant" });
    // the way a person would: something lying over it (a dialog, a banner) is in her way as it would be in theirs. A
    // click made by a script goes through whatever covers a button, which is how a form's own first question gets skipped.
    if (over(e)) return { ok: false, error: "Something on the page is covering that." };
    if (a.kind === "click") { e.focus({ preventScroll: true }); e.click(); return { ok: true }; }
    if (a.kind === "type") {
      if (secret(e, labelOf(e))) return { ok: false, error: "The owner types this box." };
      e.focus({ preventScroll: true }); setValue(e, a.text); e.blur();
      // what the box holds now, read back: a site may reformat it (a phone mask), cut it (maxlength) or refuse it
      const now = String((e.isContentEditable ? e.textContent : e.value) || "");
      if (now === String(a.text)) return { ok: true };
      if (!now && a.text) return { ok: false, error: "The box didn't keep what was typed." };
      return { ok: true, now: now.slice(0, 120) };
    }
    if (a.kind === "select") {
      const want = String(a.option).trim().toLowerCase();
      if (e.tagName === "SELECT") {
        // by its exact words, then its exact value, then the one option that holds the words; never the first of several
        const opts = [...e.options], text = (x) => x.text.trim().toLowerCase();
        const part = opts.filter((x) => want && text(x).includes(want));
        const o = opts.find((x) => text(x) === want) || opts.find((x) => String(x.value).trim().toLowerCase() === want) || (part.length === 1 ? part[0] : null);
        if (!o) return { ok: false, error: part.length > 1 ? "More than one option reads like that." : "No such option." };
        e.value = o.value; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true };
      }
      e.click(); return { ok: true };
    }
    return { ok: false, error: "Unknown step." };
  }

  /* ------------------------------------------------------------------ what the owner sees */
  let ring = null, host = null, cur = null, box = null, tag = null, hud = null, cap = null, btn = null, btn2 = null, hint = null;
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
    /* Show me only: "Do it for me" hands this one step to her */
    btn2 = el("button", `flex:none;height:30px;padding:0 12px;border:0;border-radius:9px;background:rgba(250,249,245,.14);color:#FAF9F5;cursor:pointer;white-space:nowrap;${font}font-weight:600;display:none;`);
    btn2.type = "button"; btn2.tabIndex = -1;
    btn2.addEventListener("click", () => { if (live && live.guide) live.want = "do"; });
    hud.append(cap, hint, btn2, btn);
    root.append(box, cur, hud);
    document.documentElement.appendChild(host);
  }
  /* the line at the foot of the page. mode: "run" she is acting, "think" she is reading, "wait" she waits for the owner's
     answer in the side panel, "took" the owner has the page, "guide" it is the owner's turn (doIt: she may do it for them) */
  function caption(text, m, words, doIt) {
    if (words) W = words;
    ui(); mode = m || mode || "run";
    cap.textContent = text || "";
    btn.textContent = mode === "took" ? (W.resume || "Resume") : (W.stop || "Stop");
    btn2.textContent = W.doIt || "Do it for me"; btn2.style.display = mode === "guide" && doIt ? "" : "none";
    hint.textContent = mode === "took" || mode === "guide" || innerWidth < 520 ? "" : (W.esc || "");
    // while she reads, no box is hers: the frame comes back with the next step
    if (mode === "think") frame(null);
    return { ok: true };
  }
  let framed = null, framedNote = "";
  function frame(e, note) {
    ui(); framed = e || null; framedNote = note || "";
    if (!e) { box.style.opacity = "0"; tag.style.display = "none"; return; }
    const r = faceOf(e).getBoundingClientRect();
    box.style.left = Math.max(2, r.left - 4) + "px"; box.style.top = Math.max(2, r.top - 4) + "px";
    box.style.width = Math.min(innerWidth - 4, r.width + 8) + "px"; box.style.height = Math.min(innerHeight - 4, r.height + 8) + "px";
    box.style.borderStyle = note ? "dashed" : "solid"; box.style.opacity = "1";
    tag.textContent = note || ""; tag.style.display = note ? "block" : "none";
    // a box's own label sits above its left end, and the owner has to read it: the note goes to the right end of a wide
    // frame, and stays at the left of a narrow one (a button), where nothing is above it
    const wide = r.width > 240;
    tag.style.left = wide ? "auto" : "-2px"; tag.style.right = wide ? "-2px" : "auto";
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  /* her cursor goes to the element, taking ms to get there (at once when ms is 0 or the owner asked for less motion) */
  async function point(e, ms) {
    ui();
    const r = faceOf(e).getBoundingClientRect();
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
      // Show me: the owner's hands on the page are the step being done, not a takeover
      if (live && !live.stop && !live.guide) { live.stop = "took"; tell("took"); }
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
      faceOf(t.e).scrollIntoView({ block: "center", behavior: "instant" });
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
  /* ------------------------------------------------------------------ Show me: the owner does it, she points */
  const fillIn = (t, n, v) => String(t || "").replace("{n}", n).replace("{v}", v);
  const sayGuide = (a, e, own) => {
    const name = labelOf(e).replace(/ options: .*$/, "").slice(0, 60), v = String(a.kind === "type" ? a.text : a.kind === "select" ? a.option : "").slice(0, 80);
    const box = e.tagName === "INPUT" && (e.type === "checkbox" || e.type === "radio");
    if (a.kind === "type") return own || !v ? fillIn(W.gOwn, name, "") : fillIn(W.gType, name, v);
    if (a.kind === "select" && e.tagName === "SELECT") return fillIn(W.gPick, name, v);
    return fillIn(box ? W.gTick : W.gClick, name, "");
  };
  /* One step, the owner's to do. o: { own } she may not do this one herself (a box only the owner types, a button that
     files or pays): no "Do it for me"; { was } what the box held when the page was read. Answers when the owner has
     done it ({ok, by: "owner"}), when she did it for them ({ok, by: "odelia"}), when it was skipped, or when the task
     was stopped. A step the owner has already done since the page was read (they went ahead while she was reading) is
     done. A box only the owner types is never read.
     It waits in short stretches ({ wait } ms, 20 seconds unless told): when one runs out with nothing done it answers
     { waiting: true } and the panel asks again with { more: true }, the step still standing as it was (Chrome ends a
     single wait after five minutes, and an owner looking for a password can take longer than that). */
  let gs = null;
  const endGuide = () => {
    if (!gs) return;
    removeEventListener("click", gs.onClick, true); removeEventListener("input", gs.onInput, true); removeEventListener("change", gs.onChange, true);
    if (live === gs.st) live = null;
    gs = null;
  };
  async function guide(a, o) {
    o = o || {};
    if (o.words) W = o.words;
    const key = JSON.stringify([a.kind, a.i, a.text || "", a.option || ""]);
    const val = (e) => String((e.isContentEditable ? e.textContent : e.value) || "");
    const want = String(a.option || "").trim().toLowerCase();
    const picked = (e) => e.tagName === "SELECT" && !!e.selectedOptions[0] && [e.selectedOptions[0].text, e.selectedOptions[0].value].some((x) => String(x).trim().toLowerCase() === want);
    if (!(o.more && gs && gs.key === key)) {
      endGuide();
      ui(); arm(); glowing = true;
      const t = target(a);
      if (t.error) return { ok: false, error: t.error };
      const e = t.e, own = !!o.own, hidden = secret(e, labelOf(e));
      const st = live = { stop: null, hold: 0, guide: true, want: "" };
      faceOf(e).scrollIntoView({ block: "center", behavior: "instant" });
      caption(sayGuide(a, e, own || hidden), "guide", null, !own && !hidden);
      await point(e, 0); frame(e, W.yours || "");
      const g = gs = { key, st, e, own, hidden, v0: val(e), c0: !!e.checked, clicked: false, typedAt: 0, wake: () => {} };
      // inside a web component the event's target is the component: the path says what was really pressed
      g.onClick = (ev) => { if (ev.isTrusted && ev.composedPath().includes(e)) { g.clicked = true; g.wake(); } };
      g.onInput = (ev) => { if (ev.composedPath()[0] === e) g.typedAt = Date.now(); };
      g.onChange = (ev) => { if (ev.composedPath()[0] === e) g.wake(); };
      addEventListener("click", g.onClick, true); addEventListener("input", g.onInput, true); addEventListener("change", g.onChange, true);
      const isBox = e.tagName === "INPUT" && (e.type === "checkbox" || e.type === "radio"), was = String(o.was || "");
      // already as asked (the list is on that option, the box holds those words): nothing for anyone to do
      const asAsked = (a.kind === "select" && picked(e)) || (a.kind === "type" && !hidden && !!a.text && g.v0 === String(a.text));
      // done by the owner since the page was read: the box was empty then, the list was elsewhere, the tick wasn't there
      const since = (a.kind === "type" && !was && !!g.v0) || (a.kind === "select" && e.tagName === "SELECT" && "was" in o && was !== g.v0) || (isBox && was === "unchecked" && g.c0);
      if (asAsked || since) { const now = a.kind === "type" && !hidden && g.v0 !== String(a.text) ? g.v0.slice(0, 120) : ""; endGuide(); return { ok: true, by: "owner", ...(now ? { now } : {}) }; }
    }
    const g = gs, { st, e, own, hidden } = g;
    const isBox = e.tagName === "INPUT" && (e.type === "checkbox" || e.type === "radio");
    const done = () => {
      if (a.kind === "type") { const v = val(e); return !!v && v !== g.v0 && (v === String(a.text) || document.activeElement !== e && e.getRootNode().activeElement !== e || (g.typedAt && Date.now() - g.typedAt > 2500)); }
      if (a.kind === "select" && e.tagName === "SELECT") return picked(e) || val(e) !== g.v0;
      if (isBox) return e.type === "radio" ? e.checked : e.checked !== g.c0;
      return g.clicked;
    };
    const until = Date.now() + Math.max(300, Math.min(25000, +o.wait || 20000));
    for (;;) {
      if (st.stop) { const how = st.stop; endGuide(); return { stopped: how }; }
      if (st.want === "skip") { endGuide(); return { ok: false, skipped: true }; }
      if (st.want === "do" && !own && !hidden) { endGuide(); const r = act(a); return { ...r, by: "odelia" }; }
      st.want = "";
      if (!e.isConnected) { endGuide(); return { ok: false, error: "That part of the page is gone." }; }
      if (done()) { const now = a.kind === "type" && !hidden ? val(e).slice(0, 120) : ""; endGuide(); return { ok: true, by: "owner", ...(now && now !== String(a.text) ? { now } : {}) }; }
      if (Date.now() >= until) return { waiting: true };
      await Promise.race([sleep(120), new Promise((r) => (g.wake = r))]);
    }
  }
  /* what the side panel tells her mid-step: "do" this one for the owner, "skip" it, "stop" (the panel's Stop ends a run
     in the page at once: it used to finish the run it was on first), or the owner said something ("note": whatever she
     is doing ends there, and the page is read again with their words) */
  function nudge(what) {
    if (!live) return { ok: false };
    if (what === "note" || what === "stop") live.stop = what; else if (live.guide) live.want = what;
    return { ok: true };
  }

  /* the button she wants to press, framed and named while the side panel asks the owner */
  function hold(i, on, note) {
    const e = on ? map.get(i) : null;
    if (e && e.isConnected) { faceOf(e).scrollIntoView({ block: "center", behavior: "instant" }); point(e, 0); frame(e, note || ""); } else frame(null);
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
      endGuide();
      if (host) { host.remove(); host = null; }
      mode = ""; beatAt = 0;
    }
    return { ok: true };
  }
  /* The panel says it is still there every few seconds while a task runs. When it stops saying so (the panel was closed
     mid-task), everything drawn here goes: no border and no "Stop" is left on a page nobody is working on. Only a panel
     that has said so once is watched. limit: ms of silence that mean it is gone (35 seconds unless told). */
  let beatAt = 0, beatLimit = 35000, watch = 0;
  function beat(limit) {
    beatAt = Date.now(); beatLimit = Math.max(300, +limit || 35000);
    if (!watch) watch = setInterval(() => {
      if (glowing && beatAt && Date.now() - beatAt > beatLimit) glow(false);
      if (!beatAt) { clearInterval(watch); watch = 0; }
    }, Math.min(5000, Math.max(100, beatLimit / 3)));
    return { ok: true };
  }
  /* Live: tell the panel when the page changes (a box that appeared, an error), and when the owner's hands are on the page
     while she isn't in the middle of a run (during a run, arm() tells it). Nothing drawn by her counts as a change. */
  let watching = null, veiling = false, saidTook = 0;
  function watchPage(on) {
    if (on && !watching) {
      let t = 0;
      const mine = (n) => n === ring || n === host;
      const mo = new MutationObserver((recs) => {
        if (veiling || recs.every((r) => mine(r.target) || [...r.addedNodes, ...r.removedNodes].some(mine))) return;
        clearTimeout(t); t = setTimeout(() => tell("changed"), 500);
      });
      mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ["class", "style", "hidden", "aria-hidden", "aria-invalid", "disabled", "value"] });
      const ours = (e) => !!host && typeof e.composedPath === "function" && e.composedPath().includes(host);
      const hands = (e) => {
        if (!e.isTrusted || live || ours(e)) return;
        if (e.type === "keydown" && /^(Escape|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
        touches++;
        if (Date.now() - saidTook > 800) { saidTook = Date.now(); tell("took"); }
      };
      addEventListener("mousedown", hands, true); addEventListener("keydown", hands, true); addEventListener("wheel", hands, { capture: true, passive: true });
      watching = () => { mo.disconnect(); clearTimeout(t); removeEventListener("mousedown", hands, true); removeEventListener("keydown", hands, true); removeEventListener("wheel", hands, true); };
    } else if (!on && watching) { watching(); watching = null; }
    return { ok: true };
  }
  /* before a picture of the tab is taken, every box that takes a secret or a file is blurred, and back after (two frames
     later, so the picture is of the blurred page) */
  let veiled = [];
  function veil(on) {
    if (on) {
      veiling = true;
      veiled = all("input,textarea,[contenteditable]", 400).filter((e) => shown(e) && (secret(e, labelOf(e)) || e.type === "file"));
      for (const e of veiled) { e.dataset.odeliaFilter = e.style.filter; e.style.filter = "blur(8px)"; }
      return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r({ ok: true, n: veiled.length }))));
    }
    for (const e of veiled) { e.style.filter = e.dataset.odeliaFilter || ""; delete e.dataset.odeliaFilter; }
    veiled = [];
    setTimeout(() => { veiling = false; }, 0);
    return { ok: true };
  }
  /* what the owner is being shown right now (the shadow root is closed, so the tests ask) */
  const peek = () => ({ on: !!(host && host.isConnected), mode, caption: cap ? cap.textContent : "", button: btn ? btn.textContent : "", button2: btn2 && btn2.style.display !== "none" ? btn2.textContent : "", note: tag && tag.style.display !== "none" ? tag.textContent : "",
    framed: !!(box && box.style.opacity === "1"), cursor: cur && cur.style.opacity === "1" ? cur.style.transform : "", ring: !!ring });
  /* the test's hand on "Do it for me" (the shadow root is closed) */
  const press2 = () => { if (btn2 && btn2.style.display !== "none") btn2.click(); return { ok: true }; };
  window.__odelia = { read, act, glow, run, hold, caption, settle, stamp, peek, guide, nudge, changed, beat, press2, watch: watchPage, veil };
})();
