// Only in the preview (tools/preview.py): the shop's real server code, run on this device with a pretend checkout. Nothing is sent anywhere and nothing is charged.
import { serve } from './core.js'; import { crewOf, lock, unlock } from './lock.js'; import { fakedb } from './fakedb.js';
export const ID = 'cs_test_samplegoldenwok'; const KEY = 'pnf-preview4', D = fetch('./data.json').then(r => r.json()), wait = ms => new Promise(r => setTimeout(r, ms));
const A = { name: 'Golden Wok', city: 'oakland', staff: 12, crew: ['es', 'zh'], menu: ['es'], alcohol: 'none', brand: 1, fast: false, raw: false, buffet: false, norestroom: false, chem: true, sinks: 2, doors: 1 };
const read = () => { let t = null; try { t = localStorage.getItem(KEY); } catch { /* no storage here */ } return t ?? (window.name.startsWith(KEY) ? window.name.slice(KEY.length) : null); };
const write = t => { try { localStorage.setItem(KEY, t); } catch { window.name = KEY + t; } };                      // where the browser keeps nothing, the tab's own name carries it to the next page
const NAMES = ['Maria', 'Wei', 'José', 'Linh', 'Ana', 'Chen', 'Luis', 'Mei', 'Carlos', 'Rosa', 'Minjun', 'Diego', 'Lan', 'Sofía', 'Jun', 'Grace', 'Tomás', 'Hoa', 'Lucía', 'Kai', 'Andrea', 'Bảo', 'Elena', 'Marco', 'Yan', 'Pedro', 'Hana', 'Miguel', 'Thu', 'Daniel'], TONGUES = ['es', 'zh', 'es', 'vi', 'es', 'zh', 'es', 'zh', 'es', 'es', 'ko', 'es', 'vi', 'es', 'ko', 'tl'];
const hand = (d, l) => d.signs.filter(s => s.place === 'hand').map(s => { const f = s.files[l] ? l : 'en'; return `${s.id}/${f} ${s.files[f].since}`; }).join(', '), order = (id, a, l, more = {}) => ({ id, status: 'complete', payment_status: 'paid', created: Date.now() / 1000, metadata: { kind: 'post_no_fines', l: String(l), a, ...more }, payment_intent: { id: 'pi_' + id.slice(8), metadata: { kind: 'post_no_fines' }, latest_charge: { refunded: false } }, customer_details: { email: 'you@example.com' } });
let line = Promise.resolve();
const turn = f => (line = line.then(async () => {                           // one thing at a time, and what changed is kept for the next page
  const s = JSON.parse(read() ?? '{}'), db = fakedb(), S = new Map(s.orders ?? []); for (const [k, v] of s.crews ?? []) db.crews.set(k, v); for (const [k, v] of s.people ?? []) db.all.set(k, v);
  if (!S.has(ID)) {                                                         // the sample a scanned poster leads back to: twelve made-up people, nine have tapped
    const { code, key } = await crewOf(ID), d = await D, t = Date.now() - 26 * 6e4; S.set(ID, order(ID, JSON.stringify(A), 0)); await db.open({ code, shop: A.name, l: 0, city: A.city, a: { trade: 'restaurants', staff: 12, crew: A.crew, city: A.city }, paid: ID });
    await db.add(await Promise.all(NAMES.slice(0, 12).map(async (n, i) => ({ code, n: i + 1, who: await lock(key, n), ...(i < 9 ? { lang: TONGUES[i], how: 'link', at: new Date(t + i * 97e3).toISOString(), what: hand(d, TONGUES[i]) } : {}), contact: i ? null : await lock(key, JSON.stringify({ name: 'Ana López', phone: '510-555-0134', call: true })) }))));
  }
  const r = await f(db, S, s); write(JSON.stringify({ last: s.last, crews: [...db.crews], people: [...db.all], orders: [...S] })); return r;
})).catch(e => { line = Promise.resolve(); throw e; });
export const pretend = (u, o = {}) => turn((db, S) => serve(new Request(new URL(u, location.href), { method: o.method ?? 'GET', body: o.body }), { now: Date.now, page: new URL('./', location.href).href, files: '', ready: () => true, mailReady: () => false, mail: async () => true, data: () => D, later: () => {}, db,
  stripe: {
    get: async p => { const id = /sessions\/([^?]+)/.exec(p)?.[1]; if (!id) return { data: [], has_more: false }; if (!S.has(id)) throw new Error('No such checkout.session'); return S.get(id); },
    post: async (p, x) => {
      const meta = Object.fromEntries(Object.entries(x).filter(([k]) => k.startsWith('metadata[')).map(([k, v]) => [k.slice(9, -1), v]));
      if (p === 'checkout/sessions') { const id = 'cs_test_' + [...crypto.getRandomValues(new Uint8Array(16))].map(b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join(''); S.set(id, order(id, meta.a, meta.l, meta)); return { url: new URL(`pay.html#${id}&${x['line_items[0][price_data][unit_amount]'] / 100}`, location.href).href }; }
      if (p.startsWith('charges/')) return {};                              // no receipt leaves this preview
      const pi = [...S.values()].find(s => s.payment_intent.id === p.split('/')[1]).payment_intent; for (const [k, v] of Object.entries(meta)) if (v === '') delete pi.metadata[k]; else pi.metadata[k] = v; return pi;
    } } }));
export const last = id => (id ? turn((db, S, s) => { s.last = id; }) : JSON.parse(read() ?? '{}').last ?? ID);      // the owner's page a worker's page goes back to
export async function tapAll(id) {                                          // everyone who hasn't tapped yet does, one after the other
  const { code, key } = await crewOf(id), d = await D; let left = 0, k = 0;
  do {
    left = await turn(async (db) => {
      const c = db.crews.get(code), all = await db.people(code), used = new Set((await Promise.all(all.map(q => unlock(key, q.who)))).map(x => x?.split(' ')[0])), free = NAMES.filter(x => !used.has(x)), here = all.filter(p => !p.gone), total = Math.max(Number(c?.a?.staff) || 12, here.length), got = here.filter(p => p.at).length; if (!c || got >= total) return 0;
      for (let i = 0; i < Math.max(1, Math.round(total / 14)) && got + i < total; i++) { const l = TONGUES[(got + i) % TONGUES.length], tap = { how: 'link', at: new Date().toISOString(), lang: l, what: hand(d, l) }, p = here.filter(q => !q.at)[i], n = got + i; if (p) await db.change(code, p.id, tap); else await db.add([{ code, n: all.reduce((m, q) => Math.max(m, q.n), 0) + 1 + i, who: await lock(key, free[i] ?? `${NAMES[n % NAMES.length]} ${String.fromCharCode(65 + Math.floor(n / NAMES.length) % 26)}.`), ...tap }]); }
      return 1;
    }); await wait(650);
  } while (left && ++k < 60);
}
