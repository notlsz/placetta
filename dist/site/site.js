import * as L from '../web/lib.js';
import { Leave } from '../web/leave.js';
import { hasLeave } from '../core/leave.js';
import { leaveTime, loadPlace, offers, placeOf, voice } from '../core/place.js';
import { planOf, priceText } from '../core/plus.js';
import { ARMS } from './page.js';
import { ROOT, base, passed } from './root.js';
import PAPERS from '../core/papers.js';
import { ready } from '../core/jobs.js';
import { RingHost, ring, soon as arm } from '../web/ring.js';
import { Pick } from '../web/pick.js';
import { writer } from '../web/writer.js';
import { FACES, SITES, guess, langOf, nameOf, names, regionOf } from './places.js';
/** What moves on the page: the hands type what people there are busy with this very week, the first job is done already, and yours starts where you write it. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, clock = () => Intl.DateTimeFormat().resolvedOptions().timeZone, $ = id => document.getElementById(id);
export const here = () => guess(clock(), navigator.languages ?? [navigator.language]);
/** Whether Meg herself lives next to this page: with a brain of her own, or for whoever brings a key. */
const hers = () => ['app', 'own'].some(k => k in document.documentElement.dataset);
/** Hands a job over to Meg. She takes it from the shelf of this window as soon as she is there; nothing of it is in the address. */
const over = first => { try { sessionStorage.setItem('meg-first', JSON.stringify(first)); } catch { /* then she starts with an empty line */ } location.assign(hers() ? `../app/${first.at ? `#${first.at}` : first.in ? '#in' : ''}` : '../get/'); };

/** Meg herself comes ahead of the first job: as soon as somebody looks like starting, or after a moment on a connection that can take it. So there is nothing to wait for when they do. */
let came = false; function ahead(region, lang) {
  if (came || !hers()) return; came = true; const at = new URL('../app/', location.href), get = f => fetch(new URL(f, at), { priority: 'low' }).catch(() => {});
  fetch(at).then(r => r.text()).then(async h => { const l = [`../web/words/${L.tongue(lang)}.js`, `../core/places/${placeOf(region)}.js`]; for (const m of h.matchAll(/<link rel="(?:modulepreload|preload|stylesheet)" href="([^"]+)"/g)) l.push(m[1]); await Promise.all(l.map(get)); FACES.forEach(get); }).catch(() => { came = false; });
}

export async function wake(cc, w, { onPlace, start = over, soon = ahead } = {}) {
  const s = SITES[cc], tz = clock(), region = regionOf(cc, tz, navigator.language), out = [], now = Date.now(); let alive = true; out.push(() => { alive = false; });
  for (const a of document.querySelectorAll('a[href="#say"]')) a.addEventListener('click', e => { e.preventDefault(); give(); });
  L.load({ settings: [{ id: 'me', lang: s.lang, region, tz }] }); L.app.caps = { site: base() }; const [place] = await Promise.all([loadPlace(s.region).then(p => voice(p, s.lang) ?? p), L.speakIn(s.lang)]); document.documentElement.lang = langOf(cc); if (!alive) return () => {};
  if ($('month') && region !== s.region) { const c = planOf(region); $('month').textContent = priceText(c.month, c.currency, s.lang); $('year').textContent = w.price.year.replace('{price}', priceText(c.year, c.currency, s.lang)); }
  const go = o => start({ ...o, region, lang: s.lang }), plan = hasLeave(region) && leaveTime(now), list = offers(place, { now, tz, n: 5, lang: s.lang }).filter(o => plan || o.act !== 'leave').slice(0, 4), arms = [...document.querySelectorAll('.desk .arm')]; let last = -1; const hit = () => { let k; do k = Math.random() * 4 | 0; while (k === last); last = k; arms[k]?.classList.add('hit'); setTimeout(() => arms[k]?.classList.remove('hit'), 90); };
  $('in')?.addEventListener('click', e => { e.preventDefault(); go({ in: true }); });
  // What there is to do this week, one tap away. The leave is done already, so that one only takes you there.
  $('starts')?.replaceChildren(...[$('bait')].filter(Boolean), ...list.map(o => { const b = document.createElement('button'); b.type = 'button'; b.className = 'alt'; b.textContent = o.label; b.onclick = () => o.act === 'leave' ? $('plan').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }) : go({ text: o.ask }); return b; }));
  const say = $('say'), lines = [w.one.ask, ...list.filter(o => !o.act).slice(0, 1).map(o => o.label), w.two.ask, ...list.filter(o => !o.act).slice(1, 2).map(o => o.label), w.three.ask], wait = ms => new Promise(ok => setTimeout(ok, ms)); $('ask')?.addEventListener('submit', e => { e.preventDefault(); const text = say.value.trim(); text ? go({ text }) : say.focus(); }); say?.addEventListener('input', hit);
  if (say && !still) (async () => { for (let i = 0; alive; i = (i + 1) % lines.length) { const l = [...lines[i]]; for (let n = 1; n <= l.length && alive; n++) { while (say.value && alive) await wait(400); say.placeholder = l.slice(0, n).join(''); hit(); await wait(l.length > 24 ? 46 : 70); } await wait(2300); } })();
  for (const e of [$('starts'), $('ask')]) for (const k of ['pointerover', 'focusin', 'touchstart']) e?.addEventListener(k, () => soon(region, s.lang), { passive: true }); const net = navigator.connection; if (!net?.saveData && !/2g|3g/.test(net?.effectiveType ?? '')) { const id = setTimeout(() => soon(region, s.lang), 2500); out.push(() => clearTimeout(id)); }
  const box = $('leave'); if (box) plan ? L.render(L.html`<${Leave} key=${cc} region=${region} url=${base()} max=${4} />`, box) : box.closest('section').remove(); if (box && plan) out.push(() => L.render(null, box));
  // The list of countries was a plain one until now, for whoever has no script. Every country is found by its own name, its English one and the one people here use.
  const plain = document.querySelector('.top select'); if (plain) { const said = (r, l) => { try { return new Intl.DisplayNames([l], { type: 'region' }).of(r); } catch { return ''; } }, box = document.createElement('span'), to = v => onPlace ? onPlace(v) : location.assign(`../${v}/`); box.className = 'where'; plain.replaceWith(box); L.render(L.html`<${Pick} label=${w.foot.place} value=${cc} on=${to} wide find options=${names().map(([k, n]) => { const { region: r, color, thing, lang } = SITES[k], here = said(r, s.lang), sub = r === 'EU' || n.includes(here) ? '' : here; return [k, n, { land: thing, color, sub, also: `${said(r, 'en')} ${said(r, lang)} ${ALSO[r] ?? ''}` }]; })} />`, box); out.push(() => L.render(null, box)); }
  const crumbs = document.body.appendChild(document.createElement('div')); L.render(L.html`<${Toasts} /><${RingHost} ...${doors(cc, s.color, go)} />`, crumbs); out.push(() => { L.render(null, crumbs); crumbs.remove(); });
  const box1 = $('day'); if (box1) out.push(job(box1, { cc, s, region, go }));
  const mouth = $('teeth'); if (mouth) out.push(teeth(cc));
  // The film of her playing runs without a sound as soon as it is in front of you, unless you would rather have no motion or save your data.
  const film = document.querySelector('.film video'); if (film) { const thrifty = still || navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType ?? ''), near = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { near.disconnect(); film.poster = film.dataset.poster; } }, { rootMargin: '900px' }), seen = new IntersectionObserver(l => { if (thrifty) return; const on = l.at(-1).isIntersecting; if (on && film.muted) film.play().catch(() => {}); else if (!on) film.pause(); }, { threshold: .5 }); near.observe(film); seen.observe(film); out.push(() => { near.disconnect(); seen.disconnect(); film.pause(); }); }
  const books = $('books'); if (books) { const io = new IntersectionObserver(l => { if (!l.some(x => x.isIntersecting)) return; io.disconnect(); import('../web/month.js').then(M => { if (!alive) return; const box = document.createElement('div'); L.render(L.html`<${M.Month} onMeg=${text => go({ text })} />`, box); if (!box.firstChild) return; books.replaceChildren(box); out.push(() => L.render(null, box)); }).catch(() => {}); }, { rootMargin: '400px' }); io.observe(books); out.push(() => io.disconnect()); }
  const wall = $('simul'); if (wall) { const io = new IntersectionObserver(l => { if (!l.some(x => x.isIntersecting)) return; io.disconnect(); import('../web/simul.js').then(W => { if (!alive) return; L.render(L.html`<${W.Games604} play=${() => go({ at: 'play-chess' })} />`, wall); out.push(() => L.render(null, wall)); }).catch(() => wall.closest('section')?.remove()); }, { rootMargin: '900px' }); io.observe(wall); out.push(() => io.disconnect()); }
  const game = $('game'); if (game) { const io = new IntersectionObserver(l => { if (!l.some(x => x.isIntersecting)) return; io.disconnect(); import('../web/today.js').then(T => { if (!alive) return; L.render(L.html`<${T.Today} bare />`, game); out.push(() => L.render(null, game)); }).catch(() => game.closest('section')?.remove()); }, { rootMargin: '500px' }); io.observe(game); out.push(() => io.disconnect()); }
  return () => out.forEach(f => f());
}
/** What people type when they look for a country, besides its name. */
const ALSO = { US: 'USA America', GB: 'UK Britain England Scotland Wales', AE: 'UAE Dubai Abu Dhabi', KR: 'Korea', NL: 'Holland', SA: 'KSA', EU: 'Europe Finland Portugal Greece', CZ: 'Czechia', TR: 'Turkey' };
/** To the line where you give her something of your own. */
const give = () => { $('give')?.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); $('say')?.focus({ preventScroll: true }); };
/** "Take my job" at the top. It comes as soon as the page stands, and whoever was quicker than that finds her at it already. */
function job(box, { cc, s, region, go }) {
  let alive = true, first = ''; try { first = decodeURIComponent(/^#what=(.+)/.exec(location.hash)?.[1] ?? '').slice(0, 60); } catch { /* then it is an ordinary visit */ } const form = $('what'), typed = () => form?.elements.job.value ?? ''; if (form) form.onsubmit = e => { e.preventDefault(); first = typed().trim(); }; box.querySelectorAll('.five button').forEach(b => { b.onclick = () => { first = b.textContent; }; });
  Promise.all([import('../web/job.js'), writer({ lang: s.lang, region, cloud: 'app' in document.documentElement.dataset ? ROOT.replace(/\/$/, '') : undefined })]).then(async ([M, ask]) => { const jobs = await ready(cc); if (!alive) return; const had = typed(); L.render(null, box); box.replaceChildren(); L.render(L.html`<${M.Job} cc=${cc} region=${region} ask=${ask} jobs=${jobs} first=${first} had=${had} link=${base() ? passed(cc) : undefined} onReal=${({ text }) => go({ text })} />`, box); }).catch(() => {});
  return () => { alive = false; L.render(null, box); };
}
/** The ways out of a fight that this page has: an address for friends if other people can open it, and Meg herself for the real thing. */
export const doors = (cc, color, go) => ({ cc, color, relay: 'app' in document.documentElement.dataset ? ROOT.replace(/\/$/, '') : undefined, link: base() ? code => `${base()}/${cc}/hand/${code ? `#${code}` : ''}` : undefined, onReal: async ({ text, photo }) => { const { forMeg } = await import('../web/fight.js'); L.set({ ring: null }); go({ text, ...(photo ? { images: [forMeg(photo)] } : {}) }); } });
/** The letter with teeth on the page: tap it, pick another one, or take a photo of your own. */
export function teeth(cc) {
  const p = PAPERS[cc], box = $('teeth'); let end = null, alive = true; const io = new IntersectionObserver(l => { if (!l.some(x => x.isIntersecting)) return; io.disconnect(); arm(); import('../web/alive.js').then(m => m.grow($('beast'), { title: p.papers[0], onTap: () => ring({ paper: p.papers[0] }) })).then(f => { if (alive) end = f; else f(); }).catch(() => {}); }, { rootMargin: '700px' }); io.observe(box);
  [...$('papers').children].forEach((b, i) => { b.onclick = () => ring(i < p.papers.length ? { paper: p.papers[i] } : { big: p.big }); b.onpointerenter = arm; }); const bait = $('bait'); if (bait) { bait.onclick = () => ring({ paper: p.papers[0] }); bait.onpointerenter = arm; } $('snap').onclick = () => { arm(); $('shot').click(); }; $('shot').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) ring({ photo: f }); };
  return () => { alive = false; io.disconnect(); end?.(); };
}
function Toasts() { L.useApp(); return L.html`<div class="toasts" role="status">${L.app.toasts.map(x => L.html`<div key=${x.id} class="toast">${x.text}</div>`)}</div>`; }
export { ARMS, base, nameOf };
