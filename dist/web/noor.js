import { Friends } from '../core/friends.js';
import { Store } from '../core/store.js';
import { fromWall, wall } from '../core/schedule.js';
/**
 * A friend to try things with, where there is no computer behind the page. Noor is made up. Her Meg is not: it is a second
 * one with a calendar and a mind of its own, and the two write each other sealed letters exactly like any others would.
 * Only the post box is here in the page. (That is also why it does not matter that everybody can read her key.)
 */
const NOOR = { d: {"kty": "EC", "crv": "P-256", "x": "anCXiVZ9v-6iBqlgdJtZnfr64fKZqTgdziyM_x3TplA", "y": "3ribJafGSq3OUjxdcX54BDbJ0hmwpteSK3oszgiWwyc", "d": "iV0HSWT_PF_qwX_uXtY1MEQZZ1WyJGIwM7b7kivZs5U"}, k: 'BGpwl4lWfb_uogapYHSbWZ36-uHymak4Hc4sjP8d06ZQ3ribJafGSq3OUjxdcX54BDbJ0hmwpteSK3oszgiWwyc', b: 'noor-lives-in-this-page-0001' }, LOOK = { color: 'iris' };
const ABOUT = ['Noor makes pottery and has a small kiln at home.', 'She eats vegetarian and loves Lebanese food.', 'She goes bouldering on Tuesday evenings.', 'Her birthday is on February 3. She has been wishing for a good pair of clay trimming tools, or a book about Lucie Rie.', 'She does not like phone calls before eleven.'];
export async function noor({ engine, busy, key }) {
  const boxes = new Map(), post = { async send(_, box, text) { const l = boxes.get(box) ?? boxes.set(box, []).get(box); l.push({ id: `${Date.now()}-${l.length}`, text }); setTimeout(() => (box === NOOR.b ? hers : mine)?.check(), 900); }, async read(_, box, since) { const l = boxes.get(box) ?? [], i = l.findIndex(x => x.id === since); return l.slice(i + 1); } };
  const tz = () => engine.me.tz, day = (n, h, m = 0) => { const w = wall(engine.now(), tz()); return fromWall(w.y, w.mo, w.d + n, h, m, tz()); };
  /* what she is up to, always the same week from today */ const her = [[0, 9, 23.5, 'Open studio'], [1, 12, 14, 'Glazing'], [1, 18, 23, 'Tariq\'s birthday'], [2, 9, 13, 'Kiln'], [3, 17, 22, 'Bouldering'], [4, 9, 12, 'Class'], [5, 11.5, 15, 'Market'], [6, 18, 23, 'Family']].map(([n, a, b, t]) => [day(n, Math.floor(a), a % 1 * 60), day(n, Math.floor(b), b % 1 * 60), t]);
  const store = await new Store(null).load(), think = (system, say) => engine.think(say, { system }); let mine; ABOUT.forEach((text, i) => store.put('memory', { id: `n${i}`, text, state: 'kept', tell: true }));
  const hers = new Friends({ store, post, now: engine.now, key: { get: async () => NOOR, set: async () => {} }, relay: () => 'demo', me: () => ({ name: 'Noor', meg: 'Meg', look: LOOK, region: engine.me.region, tz: tz(), language: 'English' }), busy: async () => her, think });
  // Noor is easy to please: whatever suits both is fine with her.
  hers.on('news', k => { if (k.state === 'found' && !k.sure?.me) setTimeout(() => hers.decide(k.id, { yes: true }).catch(() => {}), 1600); });
  return { post, relay: () => 'demo', key, busy, async meet(f) { mine = f; const code = await f.address(), me = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.split('#')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); store.put('friends', { id: 'you', name: engine.me.name || 'You', key: me.k, box: me.b, relay: 'demo', state: 'on', share: 'everyday', look: { color: engine.lead().color }, at: engine.now() }); await hers.address(); if (!f.store.get('friends', 'noor')) f.store.put('friends', { id: 'noor', name: 'Noor', key: NOOR.k, box: NOOR.b, relay: 'demo', state: 'on', share: 'everyday', look: LOOK, at: engine.now() }); } };
}
