/* ==========================================================================
   router.js, hash router with parameters, query strings and scroll restore
   ========================================================================== */

import { $, scrollTop } from './util.js';
import { closePopover } from '../ui/overlays.js';

const routes = [];
let notFound = null;
let current = null;
let beforeEach = null;

/** route('/hotel/:id', handler) */
export function route(pattern, handler, meta = {}) {
  const parts = pattern.split('/').filter(Boolean);
  routes.push({ pattern, parts, handler, meta });
}

export function setNotFound(handler) { notFound = handler; }
export function setBeforeEach(fn) { beforeEach = fn; }

export function parseHash(hash = location.hash) {
  const raw = decodeURI(hash.replace(/^#/, '')) || '/';
  const [pathRaw, queryRaw] = raw.split('?');
  const path = pathRaw || '/';
  const query = {};
  new URLSearchParams(queryRaw || '').forEach((v, k) => { query[k] = v; });
  return { path, query, parts: path.split('/').filter(Boolean) };
}

function match(parts) {
  for (const r of routes) {
    if (r.parts.length !== parts.length) continue;
    const params = {};
    let ok = true;
    for (let i = 0; i < r.parts.length; i++) {
      const seg = r.parts[i];
      if (seg.startsWith(':')) params[seg.slice(1)] = decodeURIComponent(parts[i]);
      else if (seg !== parts[i]) { ok = false; break; }
    }
    if (ok) return { ...r, params };
  }
  return null;
}

export function go(path, { replace = false } = {}) {
  const target = path.startsWith('#') ? path : `#${path}`;
  if (location.hash === target) { render(); return; }
  if (replace) history.replaceState(null, '', target);
  else location.hash = target;
  if (replace) render();
}

export const back = () => history.back();

export function currentRoute() { return current; }

let renderToken = 0;

export async function render() {
  const token = ++renderToken;
  // Popovers live on <body>, so they would otherwise float over the next page.
  closePopover();
  const { path, query, parts } = parseHash();
  const found = match(parts);
  const ctx = { path, query, params: found?.params || {}, meta: found?.meta || {} };
  current = ctx;

  if (beforeEach) beforeEach(ctx);

  const main = $('#main');
  const handler = found ? found.handler : notFound;
  if (!handler) return;

  try {
    await handler(main, ctx);
  } catch (err) {
    console.error('[router] page failed', err);
    main.innerHTML = `<div class="page empty">
      <h3>Something went wrong</h3>
      <p class="muted">${String(err && err.message ? err.message : err)}</p>
      <a class="btn btn-primary mt-16" href="#/">Back to home</a></div>`;
  }
  if (token !== renderToken) return; // a newer navigation superseded this one

  if (!location.hash.includes('#section-')) scrollTop();
  main.focus?.({ preventScroll: true });
  window.dispatchEvent(new CustomEvent('app:rendered', { detail: ctx }));
}

export function start() {
  window.addEventListener('hashchange', render);
  render();
}
