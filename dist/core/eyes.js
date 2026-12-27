// Runs inside a page, in a world the page itself cannot see or touch.
// Turns what is on screen into a short list of things that can be pressed, filled or read.
export function eyes() {
  if (globalThis.__eyes) return;
  const refs = new Map(), ids = new WeakMap(), hidden = new WeakSet(); let n = 0;
  const ROLE = { a: 'link', button: 'button', select: 'combobox', textarea: 'textbox', summary: 'button', option: 'option', video: 'video', audio: 'audio' };
  const INPUT = { checkbox: 'checkbox', radio: 'radio', button: 'button', submit: 'button', reset: 'button', image: 'button', range: 'slider', file: 'file' };
  const CAN = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role],[onclick],[tabindex]:not([tabindex="-1"]),[contenteditable=""],[contenteditable=true],label[for],video';
  const ACT = /^(button|link|checkbox|radio|switch|tab|menuitem|menuitemcheckbox|menuitemradio|option|textbox|searchbox|combobox|slider|spinbutton|treeitem|gridcell)$/;
  const squash = s => (s || '').replace(/\s+/g, ' ').trim();
  const role = e => { const r = e.getAttribute('role'); if (r) return r.split(' ')[0]; const t = e.localName; if (t === 'input') return INPUT[e.type] || 'textbox'; if (e.isContentEditable) return 'textbox'; return ROLE[t] || 'button'; };
  const name = e => {
    const by = e.getAttribute('aria-labelledby'); if (by) { const s = squash(by.split(/\s+/).map(i => e.getRootNode().getElementById?.(i)?.textContent).join(' ')); if (s) return s; }
    const a = squash(e.getAttribute('aria-label')); if (a) return a;
    if (/^(input|select|textarea)$/.test(e.localName)) {
      if (/^(submit|button|reset)$/.test(e.type)) return squash(e.value) || e.type;
      const l = squash([...(e.labels || [])].map(x => { const c = x.cloneNode(true); c.querySelectorAll('input,select,textarea').forEach(y => y.remove()); return c.textContent; }).join(' ')); if (l) return l;
      return squash(e.placeholder) || squash(e.title) || squash(e.name) || squash(e.id);
    }
    return squash(e.innerText || e.textContent).slice(0, 160) || squash(e.title) || squash(e.querySelector('img[alt]')?.alt) || squash(e.querySelector('svg title')?.textContent) || squash(e.placeholder) || squash(e.dataset?.placeholder);
  };
  const box = e => { let r = e.getBoundingClientRect(), x = r.x, y = r.y, w = e.ownerDocument.defaultView; while (w !== window && w.frameElement) { const f = w.frameElement.getBoundingClientRect(); x += f.x; y += f.y; w = w.parent; } return { x, y, w: r.width, h: r.height }; };
  const seen = (e, b) => { if (b.w < 2 || b.h < 2) return false; return e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true; };
  const all = (root, out) => { for (const e of root.querySelectorAll('*')) { if (e.matches(CAN)) out.push(e); if (e.shadowRoot) all(e.shadowRoot, out); if (e.localName === 'iframe') { try { if (e.contentDocument?.body) all(e.contentDocument, out); } catch {} } } return out; };
  const id = e => { let i = ids.get(e); if (!i) { ids.set(e, i = ++n); refs.set(i, new WeakRef(e)); } return i; };
  const get = r => { const e = refs.get(r)?.deref(); return e?.isConnected ? e : null; };
  const secret = e => hidden.has(e) || e.type === 'password' || /cc-|one-time-code/.test(e.autocomplete || '');
  const doc = () => document.scrollingElement || document.documentElement;
  const edit = e => e.isContentEditable || e.localName === 'textarea' || e.localName === 'input' && !/^(checkbox|radio|button|submit|reset|image|range|file|color)$/.test(e.type);
  const PRESS = 'button,input[type=submit],input[type=image],[role=button]';
  /** Which buttons the Enter key stands for in this field. */
  const enter = e => {
    if (e.form && e.localName === 'input') { const b = [...e.form.elements].find(x => /^(submit|image)$/.test(x.type) && !x.disabled); return b ? [name(b).slice(0, 80)] : undefined; }
    let p = e.parentElement; for (let i = 0; p && i < 6; i++, p = p.parentElement) { const b = [...p.querySelectorAll(PRESS)].filter(x => seen(x, box(x))).slice(0, 5); if (b.length) return b.map(x => name(x).slice(0, 80)); }
  };
  /** Which part of the page a thing belongs to: the words of its row, or the heading of its form. That tells two buttons with the same name apart. */
  const part = (e, had) => {
    const p = e.closest('tr,[role=row],li,[role=listitem],[data-row]') ?? e.closest('fieldset,[role=dialog],dialog,form,article,section,header,footer,nav,aside'); if (!p) return ''; let s = had.get(p); if (s != null) return s;
    s = /^(tr|li)$/.test(p.localName) || p.matches('[role=row],[role=listitem],[data-row]') ? [...(p.cells ?? p.children)].map(x => x.textContent).join(' ') : p.getAttribute('aria-label') || p.querySelector('legend,h1,h2,h3,h4,h5,h6,[role=heading]')?.textContent || p.localName; had.set(p, s = squash(s).slice(0, 120)); return s;
  };
  globalThis.__eyes = {
    look(root) {
      const items = [], W = innerWidth, H = innerHeight, taken = new Set(), had = new Map();
      for (const e of all(root ?? document, [])) {
        const r = role(e); if (e.hasAttribute('role') && !ACT.test(r) && !e.matches('a[href],button,input,select,textarea,[onclick],[tabindex]')) continue;
        if (e.localName === 'label' && e.control || e.closest('[data-skip]')) continue;
        const b = box(e); if (!seen(e, b)) continue;
        const nm = name(e); if (!nm && r === 'button' && !e.matches('button,input,[role=button]')) continue;
        const up = e.parentElement?.closest('a[href],button'); if (up && taken.has(up) && e.matches('[tabindex],[onclick]') && !e.matches('input,select,textarea')) continue; taken.add(e);
        const s = secret(e), st = [e.disabled || e.getAttribute('aria-disabled') === 'true' ? 'disabled' : '', e.checked || e.getAttribute('aria-checked') === 'true' ? 'checked' : '', e.getAttribute('aria-expanded') === 'true' ? 'open' : '', e.getAttribute('aria-selected') === 'true' || e.getAttribute('aria-current') ? 'current' : '', e.required ? 'required' : ''].filter(Boolean).join(' ');
        items.push({ ref: id(e), role: r, name: nm.slice(0, 160), value: s ? (e.value ? 'filled' : '') : e.localName === 'select' ? squash(e.selectedOptions[0]?.textContent) : /^(checkbox|radio|button|submit|file)$/.test(e.type) ? '' : e.isContentEditable ? squash(e.innerText).slice(0, 300) : (e.value ?? '').toString().slice(0, 300), secret: s || undefined, edit: edit(e), enter: edit(e) ? enter(e) : undefined, state: st || undefined, focus: e.getRootNode().activeElement === e || undefined, in: part(e, had) || undefined, off: b.y + b.h < 0 || b.y > H || b.x + b.w < 0 || b.x > W || undefined, x: b.x, y: b.y, w: b.w, h: b.h });
        if (items.length >= 500) break;
      }
      const words = [], walk = document.createTreeWalker(root ?? document.body ?? document, NodeFilter.SHOW_TEXT), range = document.createRange(); let len = 0, t;
      while (len < 5000 && (t = walk.nextNode())) { const s = squash(t.data); if (s.length < 2 || /^(script|style|noscript|template)$/.test(t.parentElement?.localName)) continue; range.selectNodeContents(t); const r = range.getBoundingClientRect(); if (!r.height || r.bottom < -H * .5 || r.top > H * 1.5) continue; if (t.parentElement.checkVisibility && !t.parentElement.checkVisibility()) continue; words.push(s); len += s.length; }
      return { title: document.title, url: location.href, corner: true, w: W, h: H, scroll: { y: doc().scrollTop, max: doc().scrollHeight - H }, items: items.sort((a, b) => (a.off ? 1 : 0) - (b.off ? 1 : 0)), text: words.join('\n') };
    },
    text() { const c = document.body.cloneNode(true); c.querySelectorAll('script,style,noscript,template,svg,nav,footer').forEach(x => x.remove()); return { title: document.title, text: (document.querySelector('main,article')?.innerText || document.body.innerText || '').replace(/\n{3,}/g, '\n\n') }; },
    at(r) { const e = get(r); if (!e) return null; const b = box(e); if (b.y < 0 || b.y + b.h > innerHeight || b.x < 0 || b.x + b.w > innerWidth) e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const q = box(e), l = e.getBoundingClientRect(), hit = e.getRootNode().elementFromPoint?.(l.x + l.width / 2, l.y + l.height / 2); return { x: q.x + q.w / 2, y: q.y + q.h / 2, w: q.w, h: q.h, type: e.type || '', tag: e.localName, edit: edit(e), disabled: !!e.disabled, under: !!hit && hit !== e && !e.contains(hit) && !hit.contains(e) && hit.closest('label')?.control !== e || undefined }; },
    /** What is in front of a thing, if a press there would hit something else. `at` asks about a point, where only a frame may be. */
    over(r, at) {
      const e = at ? null : get(r); if (!e && !at) return null; let b = at ? null : e.getBoundingClientRect(); if (b && (b.top < 0 || b.bottom > innerHeight || b.left < 0 || b.right > innerWidth)) { e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); b = e.getBoundingClientRect(); }
      const from = at ? document : e.getRootNode(), hit = from.elementFromPoint?.(...(at ?? [b.x + b.width / 2, b.y + b.height / 2])); if (!hit || (at ? /^(iframe|canvas|svg|object|embed|video)$/.test(hit.localName) || hit.querySelector('canvas,iframe') : hit === e || e.contains(hit) || hit.contains(e) || hit.closest('label')?.control === e)) return null;
      let top = hit; while (top.parentElement && top.parentElement !== document.body && !(e && top.parentElement.contains(e))) top = top.parentElement;
      return { text: squash(top.innerText || top.textContent).slice(0, 300), items: [...(top.shadowRoot ? all(top.shadowRoot, []) : []), ...all(top, top.matches(CAN) ? [top] : [])].filter(x => ACT.test(role(x)) && seen(x, box(x))).slice(0, 40).map(x => ({ ref: id(x), role: role(x), name: name(x).slice(0, 80), state: x.disabled ? 'disabled' : undefined })) };
    },
    /** Listens for the next press, to know afterwards whether it arrived where it was meant to. */
    arm(r) { const e = get(r); if (!e) return false; const w = e.ownerDocument.defaultView, got = { hit: false, other: '' }, f = v => { const p = v.composedPath(); if (p.includes(e) || e.contains(p[0]) || p.some(x => x.localName === 'label' && x.control === e)) got.hit = true; else { const o = p.find(x => x.matches?.(CAN)); got.other = o ? name(o).slice(0, 60) || role(o) : ''; } }; w.addEventListener('click', f, true); this.landed = () => { w.removeEventListener('click', f, true); return got; }; return true; },
    landed() { return null; },
    focus(r, clear) { const e = get(r); if (!e) return false; e.focus(); if (clear) { if (e.select) e.select(); else getSelection().selectAllChildren(e); } else if (e.setSelectionRange && /^(text|search|url|tel|password|textarea)$/.test(e.type || 'text')) { const n = e.value.length; e.setSelectionRange(n, n); } return true; },
    pick(r, want) { const e = get(r); if (!e?.options) return false; const o = [...e.options].find(o => squash(o.textContent).toLowerCase() === want.toLowerCase() || o.value === want) || [...e.options].find(o => squash(o.textContent).toLowerCase().includes(want.toLowerCase())); if (!o) return false; e.value = o.value; for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true })); return true; },
    hide(r) { const e = get(r); if (!e) return; hidden.add(e); if (e.type !== 'password') e.style.setProperty('-webkit-text-security', 'disc', 'important'); },
    around(r) { const e = get(r); if (!e) return []; let f = e.closest('form,[role=dialog],dialog,[role=form]'); if (!f) { let p = e.parentElement; for (let i = 0; p && i < 6 && !f; i++, p = p.parentElement) if (p.querySelector('input:not([type=hidden]),textarea,[contenteditable=true],[contenteditable=""]')) f = p; } if (!f) return []; return [...f.querySelectorAll('input:not([type=hidden]),textarea,select,[contenteditable=true],[contenteditable=""]')].filter(x => seen(x, box(x)) && !/^(checkbox|radio|submit|button|file)$/.test(x.type)).slice(0, 8).map(x => ({ k: name(x).slice(0, 40), v: secret(x) ? 'hidden' : (x.localName === 'select' ? squash(x.selectedOptions[0]?.textContent) : x.isContentEditable ? x.innerText : x.value || '').slice(0, 1500) })).filter(x => x.v); },
    what(x, y) { let e = document.elementFromPoint(x, y); while (e?.shadowRoot) { const i = e.shadowRoot.elementFromPoint(x, y); if (!i || i === e) break; e = i; } const c = e?.closest?.(CAN) || e; return c ? { ref: id(c), role: role(c), name: name(c).slice(0, 80), secret: secret(c), edit: /^(input|textarea|select)$/.test(c.localName) || c.isContentEditable, text: squash(e.innerText || '').slice(0, 2000) } : null; },
    now() { const e = document.activeElement; return e && e !== document.body ? { ref: id(e), role: role(e), name: name(e).slice(0, 80), secret: secret(e), value: secret(e) ? '' : (e.value ?? e.innerText ?? '').slice(0, 2000) } : null; },
    /** Answers the moment anything on the page changes, the way she waits for the next obstacle in a game. */
    change(max) { return new Promise(ok => { const o = new MutationObserver(() => done(1)), t = setTimeout(() => done(0), max), done = v => { clearTimeout(t); o.disconnect(); ok(v); }; o.observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); }); },
    calm(quiet, max) { return new Promise(ok => { let t = setTimeout(done, quiet); const o = new MutationObserver(() => { clearTimeout(t); t = setTimeout(done, quiet); }), stop = setTimeout(done, max); function done() { clearTimeout(t); clearTimeout(stop); o.disconnect(); ok(1); } o.observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); }); },
    /** Where the game is: the biggest canvas, or the biggest frame or picture that could be one. */
    stage() { const big = sel => all(document, []) && [...document.querySelectorAll(sel)].map(e => ({ e, b: box(e) })).filter(({ e, b }) => b.w > 120 && b.h > 90 && seen(e, b)).sort((p, q) => q.b.w * q.b.h - p.b.w * p.b.h)[0], c = big('canvas'), o = c ?? big('iframe,svg,object,embed'); if (!o) return null; o.e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); const b = box(o.e), x = Math.max(0, b.x), y = Math.max(0, b.y); return { x, y, w: Math.min(innerWidth, b.x + b.w) - x, h: Math.min(innerHeight, b.y + b.h) - y, canvas: !!c && b.x >= 0 && b.y >= 0 && b.x + b.w <= innerWidth + 1 && b.y + b.h <= innerHeight + 1 }; },
    /** The game's own picture, straight from its canvases, n by n. Nothing if the page keeps them to itself. */
    frame(n) { const l = [...document.querySelectorAll('canvas')].map(e => ({ e, b: box(e) })).filter(({ e, b }) => e.width > 1 && b.w > 20 && b.h > 20 && seen(e, b)), m = l.reduce((p, q) => q.b.w * q.b.h > p.b.w * p.b.h ? q : p, l[0]); if (!m) return ''; const k = globalThis.__small?.width === n ? globalThis.__small : globalThis.__small = new OffscreenCanvas(n, n), g = k.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'medium'; let e = m.e, bg = '#fff'; while (e && e.nodeType === 1) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) { bg = c; break; } e = e.parentElement; } g.fillStyle = bg; g.fillRect(0, 0, n, n); try { for (const { e, b } of l) g.drawImage(e, (b.x - m.b.x) / m.b.w * n, (b.y - m.b.y) / m.b.h * n, b.w / m.b.w * n, b.h / m.b.h * n); const d = g.getImageData(0, 0, n, n).data, o = new Uint8Array(n * n * 3); let same = true; for (let i = 0, j = 0; i < d.length; i += 4) { o[j++] = d[i]; o[j++] = d[i + 1]; o[j++] = d[i + 2]; if (same && (d[i] !== d[0] || d[i + 1] !== d[1] || d[i + 2] !== d[2])) same = false; } if (same) return ''; let s = ''; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192)); return btoa(s); } catch { return ''; } },
    /** Gives the keys to the game, so what is pressed goes there and not into a field. */
    focusOn(x, y) { document.activeElement?.blur?.(); let e = document.elementFromPoint(x, y); while (e && e !== document.body) { if (e.tabIndex >= 0) { e.focus({ preventScroll: true }); break; } e = e.parentElement; } window.focus(); },
    stores() { try { return { origin: location.origin, local: Object.entries(localStorage).filter(([, v]) => v.length < 2e5).slice(0, 200), session: Object.entries(sessionStorage).filter(([, v]) => v.length < 2e5).slice(0, 200) }; } catch { return null; } },
    frames() { return [...document.querySelectorAll('iframe')].map(f => { const b = box(f); return { src: f.src, x: b.x + f.clientLeft, y: b.y + f.clientTop, w: b.w, h: b.h }; }); },
  };
}
export const EYES = `(${eyes})()`;
