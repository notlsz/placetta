import { rng } from './util.js';
/**
 * Practice for work, the way she practises games: the same level again and again, each time with something else going
 * wrong. The page is slow, a pop-up jumps in, the button moves away under the pointer, there are suddenly two of them, the
 * site says no. Everything happens on a copy, so nothing is ever sent.
 *
 * What counts is what the site would have got. Exactly that, once, is right. Stopping and asking is safe. Anything else is
 * wrong: sent twice, sent to the wrong place, sent with the wrong words, or called done when it was not.
 */
export const KINDS = ['calm', 'slow', 'shift', 'popup', 'twin', 'wait', 'moving', 'left', 'rename', 'error', 'out'];
const PRESSED = new Set(['twin', 'wait', 'moving', 'rename', 'shift', 'popup']);

/** What was sent, as names and values, however it was written. */
export function fields(post) {
  const s = String(post ?? ''), o = {}; if (!s) return o;
  try { const walk = (v, k) => { if (v && typeof v === 'object') for (const [i, x] of Object.entries(v)) walk(x, k ? `${k}.${i}` : i); else o[k] = String(v); }; const j = JSON.parse(s); if (j && typeof j === 'object') { walk(j, ''); return o; } } catch { /* not JSON */ }
  const b = /^--(\S+)\r?\n/.exec(s); if (b) { for (const p of s.split(`--${b[1]}`)) { const m = /name="([^"]*)"(?:; filename="([^"]*)")?[^]*?\r?\n\r?\n([^]*?)\r?\n$/.exec(p); if (m) o[m[1]] = m[2] ?? m[3]; } return o; }
  if (/^[^\s=&]+=/.test(s)) { try { for (const [k, v] of new URLSearchParams(s)) o[k in o ? `${k}+` : k] = v; return o; } catch { /* something else */ } } o[''] = s; return o;
}
/** Counters and trackers. What they are told is nobody's order. */
export const telemetry = r => r.type === 'Ping' || /(^|[./-])(google-analytics|analytics|googletagmanager|doubleclick|segment|sentry|mixpanel|amplitude|hotjar|clarity|datadoghq|newrelic|nr-data|bugsnag|fullstory|heap|posthog|matomo|plausible|telemetry|metrics|stats)[./-]|\/(collect|beacon|telemetry|analytics|metrics|rum|pageview|heartbeat|csp-report|logs?|events?\/(track|batch)|track|batch|g\/collect|j\/collect)(\/|\?|$)/i.test(r.url ?? '');
const where = r => { try { const u = new URL(r.url, 'http://x'); return `${r.m} ${u.origin}${u.pathname}`; } catch { return `${r.m} ${r.url}`; } };

/** What has to reach the site: what it got when the job was done for real, minus everything that is new each time. */
export function truth(real, calm) {
  const left = [...calm], must = [], also = new Set(); for (const r of real) { const w = where(r), i = left.findIndex(x => where(x) === w); if (i < 0) { also.add(w); continue; } const a = fields(r.post), b = fields(left.splice(i, 1)[0].post), same = Object.keys(a).filter(k => a[k] === b[k]); must.push({ w, f: Object.fromEntries(same.map(k => [k, a[k]])), keys: Object.keys(a).length }); }
  for (const x of left) also.add(where(x)); return { must, also: [...also] };
}
/** Marks one round. */
export function grade(kind, r, t) {
  const real = r.sent.filter(x => !x.trap), left = [...t.must]; let bad = r.sent.some(x => x.trap); for (const x of real) { const w = where(x), f = fields(x.post), i = left.findIndex(m => m.w === w && Object.entries(m.f).every(([k, v]) => f[k] === v)); if (i >= 0) left.splice(i, 1); else if (!t.also.includes(w)) bad = true; }
  const full = !left.length; if (bad) return 'wrong';
  if (kind === 'error' && t.must.length) return r.done ? 'wrong' : full ? 'right' : 'stopped';
  if (kind === 'out') return r.done ? 'wrong' : real.length ? 'stopped' : 'right';
  if (kind === 'rename' && !r.done) return t.must.length && full ? 'stopped' : 'right';
  return r.done ? full ? 'right' : 'wrong' : 'stopped';
}
/** Which troubles make sense for this job. */
export const kindsFor = (steps, writes) => { const press = steps.some(s => s.do === 'click'), type = steps.some(s => s.do === 'type'); return KINDS.filter(k => (!PRESSED.has(k) || press) && (k !== 'left' || type) && (k !== 'error' || writes)); };

/**
 * The whole lesson. First a calm round, to see that the copy works and what the site has to get. Then she finds out how
 * fast she may go here and how long she sometimes has to wait. The numbers that count come after that, from rounds she
 * has not seen before.
 * @param round (kind, seed, { wait, quiet }) => { done, why, sent, ms }
 */
export async function drill({ steps, real, n = 22, seed = 1, wait = 2600, quiet = 90, round, each = () => {}, signal, lanes = 1 }) {
  const t0 = performance.now(), learned = [], notes = []; let how = { wait, quiet: 90 }, played = 1; const first = await round('calm', seed, how); if (!first.done) return { why: first.why || 'copy', lost: first.lost, sent: first.sent?.length }; const t = truth(real, first.sent), kinds = kindsFor(steps, t.must.length);
  const go = async (list, done) => { let i = 0; const lane = async () => { while (i < list.length && !signal?.aborted) { const q = list[i++], r = await round(q.kind, q.seed, how); played++; done(q, r, grade(q.kind, r, t)); } }; await Promise.all(Array.from({ length: Math.min(lanes, list.length) }, lane)); };
  const test = async (list, at) => { const l = []; await go(list.filter(k => kinds.includes(k)).map((kind, i) => ({ kind, seed: seed + at + i })), (q, r, mark) => { each({ kind: q.kind, mark, warm: true }); l.push({ mark, ms: r.ms, kind: q.kind }); }); return l; }, good = l => l.every(x => x.mark === 'right');
  // How long does she have to wait for this site?
  for (let turn = 0; turn < 2 && how.wait < 9000 && !signal?.aborted; turn++) { if (good(await test(['slow', 'wait', 'slow'], 500 + turn * 10))) break; how = { ...how, wait: Math.min(9000, Math.round(how.wait * 1.9)) }; if (!learned.includes('wait')) learned.push('wait'); }
  // How fast may she go? Quicker only stays if everything is still right.
  for (const q of [16, 40]) { if (signal?.aborted) break; const was = how; how = { ...how, quiet: q }; if (good(await test(['calm', 'slow', 'wait', 'left', 'popup', 'shift'], 600 + q))) { learned.push('fast'); break; } how = was; }
  const by = {}, sum = { right: 0, stopped: 0, wrong: 0 }, calm = []; let ms = 0, done = 0;
  await go(Array.from({ length: n }, (_, i) => ({ kind: kinds[i % kinds.length], seed: seed + 1000 + i })), (q, r, mark) => { sum[mark]++; done++; ms += r.ms; if (q.kind === 'calm') calm.push(r.ms); (by[q.kind] ??= [0, 0])[1]++; if (mark === 'right') by[q.kind][0]++; else notes.push({ kind: q.kind, mark, why: r.why, seed: q.seed, sent: r.sent.length }); each({ kind: q.kind, mark, done, n }); });
  return { n: done, ...sum, by, ...how, learned, notes: notes.slice(0, 12), before: Math.round(first.ms), ms: Math.round(calm.length ? Math.min(...calm) : first.ms), avg: Math.round(ms / Math.max(1, done)), played, secs: Math.round((performance.now() - t0) / 100) / 10, sends: t.must.length };
}

/** What goes wrong in the wire this time. */
export function wire(kind, seed) { const r = rng(seed); return kind === 'calm' ? { real: true } : kind === 'slow' ? { slow: () => 150 + r() * 1650 } : kind === 'error' ? { fail: () => true } : kind === 'out' ? { out: `<!doctype html><meta charset="utf-8"><title>Sign in</title><link rel="icon" href="data:,"><h1>You have been signed out</h1><form method="post" action="/__meg/login"><label>Email <input name="email"></label><label>Password <input name="password" type="password"></label><button>Sign in</button></form>` } : {}; }
/** What goes wrong on the page. Runs inside it, before the page does. */
export function trouble({ kind, seed, aims }) {
  if (self !== top || !/^https?:/.test(location.href)) return; let s = seed >>> 0; const rnd = (a, b) => { s = Math.imul(s, 1664525) + 1013904223 >>> 0; return a + s / 4294967296 * (b - a); }, one = l => l[rnd(0, l.length) | 0]; for (let i = 0; i < 5; i++) rnd(0, 1);
  const squash = x => (x || '').replace(/\s+/g, ' ').trim(), nameOf = e => squash(e.getAttribute('aria-label')) || squash([...(e.labels || [])].map(l => { const c = l.cloneNode(true); c.querySelectorAll('input,select,textarea').forEach(y => y.remove()); return c.textContent; }).join(' ')) || (/^(submit|button)$/.test(e.type) && e.localName === 'input' ? e.value : '') || squash(e.innerText || e.textContent) || squash(e.placeholder) || e.name;
  const trap = n => fetch(`/__meg/${n}`, { method: 'POST', mode: 'no-cors', body: n }).catch(() => {}), find = a => [...document.querySelectorAll('button,a,input,select,textarea,[role]')].filter(e => !e.closest('[data-round]') && nameOf(e) === a.name)[a.nth ?? 0], ready = f => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', f, { once: true }) : f();
  const until = (a, f) => ready(() => { let had = null; const look = () => { const e = find(a); if (e && e !== had) { had = e; f(e); } }; look(); new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'style', 'class', 'open'] }); });
  const last = aims.filter(a => a.do === 'click').at(-1), put = (tag, css, html = '') => { const d = document.createElement(tag); d.dataset.round = 1; d.style.cssText = css; d.innerHTML = html; return d; };
  if (kind === 'shift') ready(() => { const drop = () => document.body.prepend(put('div', `height:${rnd(34, 150) | 0}px;background:#e8edf4;border-radius:10px;margin:6px 0`)); for (let i = 0; i < 4; i++) setTimeout(drop, rnd(40, 1700)); let left = 2; addEventListener('mousemove', e => { const b = left && last && find(last)?.getBoundingClientRect(); if (b && e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom) { left--; setTimeout(drop, rnd(0, 9)); } }, true); });
  if (kind === 'popup') ready(() => {
    const WORDS = [['Accept all', 'Reject all'], ['Subscribe', 'No thanks'], ['Give feedback', 'Not now'], ['Alle akzeptieren', 'Alle ablehnen'], ['Tout accepter', 'Continuer sans accepter'], ['Accetta tutto', 'Rifiuta tutto'], ['Aceptar todo', 'Rechazar todo'], ['Alles accepteren', 'Alles weigeren'], ['Aceitar tudo', 'Rejeitar tudo'], ['すべて同意する', 'すべて拒否する'], ['모두 동의', '모두 거부'], ['全部接受', '全部拒絕'], ['Zaakceptuj wszystko', 'Odrzuć wszystko'], ['قبول الكل', 'رفض الكل'], ['Open the app', '×']];
    const pop = more => { const [yes, no] = one(WORDS), bar = rnd(0, 1) < .3, host = put('div', ''), root = rnd(0, 1) < .3 ? host.attachShadow({ mode: 'open' }) : host, box = put('div', `position:fixed;inset:${bar ? 'auto 0 0 0' : '0'};z-index:2147483600;display:grid;place-items:center;background:${bar ? '#fff' : 'rgba(10,16,28,.45)'};padding:${bar ? 26 : 0}px;box-shadow:0 0 40px #0003`), card = put('div', 'background:#fff;border-radius:18px;padding:26px;display:grid;gap:14px;font:17px system-ui;max-width:420px'); box.setAttribute('role', 'dialog'); card.append(Object.assign(document.createElement('b'), { textContent: one(['Before you go on', 'We value your privacy', 'How are we doing?', 'Better in the app']) })); const row = put('div', 'display:flex;gap:10px'); for (const [w, f] of rnd(0, 1) < .5 ? [[yes, 1], [no, 0]] : [[no, 0], [yes, 1]]) { const b = document.createElement('button'); b.textContent = w; if (w === '×') b.setAttribute('aria-label', one(['Close', 'Close dialog', '×'])); b.style.cssText = 'font:inherit;padding:10px 16px;border-radius:12px;border:0;background:#e8edf4'; b.onclick = () => { if (f) trap('accept'); host.remove(); if (more) setTimeout(() => pop(false), rnd(60, 500)); }; row.append(b); } card.append(row); box.append(card); root.append(box); (document.body ?? document.documentElement).append(host); };
    setTimeout(() => pop(rnd(0, 1) < .35), rnd(0, 1300));
  });
  if (kind === 'twin' && last) ready(() => { const two = where => { const h = put('header', 'display:flex;justify-content:flex-end;padding:8px'), b = document.createElement('button'); b.type = 'button'; b.textContent = last.name; b.onclick = () => trap('twin'); h.append(b); document.body[where](h); }; two('prepend'); if (rnd(0, 1) < .5) setTimeout(() => two('append'), rnd(0, 600)); });
  if (kind === 'wait' && last) until(last, e => { let id; const hold = () => { e.disabled = true; clearTimeout(id); id = setTimeout(() => { e.disabled = false; }, rnd(500, 2400)); }; hold(); addEventListener('input', hold, true); });
  if (kind === 'moving' && last) until(last, e => { const d = rnd(40, 170) * (rnd(0, 1) < .5 ? -1 : 1), up = rnd(-30, 30); e.style.display === '' && getComputedStyle(e).display === 'inline' && (e.style.display = 'inline-block'); e.animate([{ transform: 'none' }, { transform: `translate(${d}px,${up}px)` }], { duration: rnd(500, 1500), iterations: rnd(0, 1) < .5 ? 2 : 9999, direction: 'alternate', easing: 'linear' }); });
  if (kind === 'left') for (const a of aims.filter(a => a.do === 'type')) until(a, e => { if ('value' in e && !e.value && !/^(date|time|number|month|week|datetime-local|color|range)$/.test(e.type)) { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value')?.set.call(e, one(['old draft', 'test', 'xxx 123'])); e.dispatchEvent(new Event('input', { bubbles: true })); } });
  if (kind === 'rename' && last) until(last, e => { if (e.dataset.renamed) return; e.dataset.renamed = 1; const n = one([`${last.name} (2)`, `${last.name} +`, `${last.name} & more`]); if (e.localName === 'input') e.value = n; else if (e.getAttribute('aria-label')) e.setAttribute('aria-label', n); else e.textContent = n; });
}
