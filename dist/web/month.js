import { ART, Icon, comma, go, hand, html, me, t, useApp, useEffect, useLayoutEffect, useMemo, useRef, useState } from './lib.js';
import { reconcile } from '../core/finance.js';
import { places, written } from '../core/money.js';
import { month, steps } from '../core/month.js';
import { sleep } from '../core/util.js';
/**
 * A month being closed where you can see it. The bank stands on one side and the books on the other. What belongs together goes pale,
 * and what a person has to know about stays. The lines are made up, the matching is the code that does yours.
 */
const LOOK = { twice: ['bell', 'rose'], swap: ['wand', 'sun'], three: ['bag', 'sky'], fee: ['file', 'iris'], late: ['cal', 'clay'] }, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A number on its way to another one. */
function useSlide(to, grain) { const [v, set] = useState(to), now = useRef(to); useEffect(() => { if (calm() || now.current === to) { now.current = to; set(to); return; } const from = now.current, t0 = performance.now(); let id = requestAnimationFrame(function go(at) { const k = Math.min(1, (at - t0) / 220); now.current = k < 1 ? Math.round((from + (to - from) * k) / grain) * grain : to; set(now.current); if (k < 1) id = requestAnimationFrame(go); }); return () => cancelAnimationFrame(id); }, [to]); return v; }
/** On to the real one: what to ask stands there already, and the files are one tap away. */
export function mine(text) { const who = hand('penny') ? 'penny' : 'main'; go('home', who, { shared: { text: typeof text === 'string' ? text : t('mo.ask'), to: who } }); if (typeof text !== 'string') setTimeout(() => document.querySelector('#attach')?.click(), 90); }
export function Month(o) {
  const [Own, setOwn] = useState(null); if (Own) return html`<${Own} onMeg=${o.onMeg ?? mine} sample=${async () => { const { sample } = await import('../core/month.js'), f = sample(Date.now() % 9973, t('mo.things').split('|'), me().region ?? 'GB'); return { bank: { name: `${t('cb.bank')}.csv`, text: f.bank }, books: { name: `${t('cb.books')}.csv`, text: f.books } }; }} />`;
  return html`<${Watch} ...${o} onMine=${() => import('./closing.js').then(m => setOwn(() => m.Closing))} />`;
}
function Watch({ onMine, head, seed: first }) {
  useApp(); const lang = me().lang ?? 'en', region = me().region ?? 'GB', [seed, setSeed] = useState(() => first ?? Date.now() % 99991), names = t('mo.things').split('|'), [left, right] = t('mo.sides').split('|');
  const m = useMemo(() => month(seed, names, region), [seed, lang, region]), l = useMemo(() => steps(m.found), [m]), took = useMemo(() => { const t0 = performance.now(); for (let i = 0; i < 40; i++) reconcile(m.bank, m.books); return (performance.now() - t0) / 40; }, [m]);
  const [n, setN] = useState(0), [hot, setHot] = useState(-1), [near, setNear] = useState(false), box = useRef(), hands = [useRef(), useRef()], worth = s => Math.max(...s.sums), d = [...m.bank, ...m.books].every(x => x.amount % 10 ** places(m.cur) === 0) ? 0 : places(m.cur), open = useSlide(l.slice(n).reduce((s, x) => s + worth(x), 0), 10 ** (places(m.cur) - d)), over = n >= l.length;
  useEffect(() => { const io = new IntersectionObserver(x => { if (x.some(e => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { threshold: .3 }); io.observe(box.current); return () => io.disconnect(); }, []);
  useEffect(() => { if (!near) return; if (calm()) { setN(l.length); return; } let live = true; setN(0); setHot(-1); (async () => { await sleep(500); for (let i = 0; i < l.length; i++) { const word = l[i].kind !== 'pair'; if (!live) return; setHot(i); await sleep(word ? 620 : 210); if (!live) return; setN(i + 1); await sleep(word ? 170 : 60); } if (live) setHot(-1); })(); return () => { live = false; }; }, [m, near]);
  // One hand on each side, on the line that is being looked at.
  useLayoutEffect(() => { const s = l[hot], c = box.current.getBoundingClientRect(); for (const [j, side] of ['bank', 'books'].entries()) { const e = hands[j].current, at = s?.[side]; e.classList.toggle('on', !!at?.length); if (!at?.length) continue; const r = box.current.querySelector(`[data-${side}="${at[at.length >> 1]}"]`).getBoundingClientRect(); e.style.transform = `translate(${r.left - c.left + r.width * .5}px,${r.top - c.top + r.height * .5}px)`; } }, [hot, m]);
  const where = side => { const at = new Map(); l.forEach((s, i) => s[side].forEach(k => at.set(k, i))); return at; }, on = { bank: where('bank'), books: where('books') }, plain = new Intl.NumberFormat(lang, { minimumFractionDigits: d, maximumFractionDigits: d }), look = i => i < n ? l[i].kind === 'pair' ? 'off' : `c-${LOOK[l[i].kind][1]}` : i === hot ? 'hot' : '', money = v => written(v, m.cur, lang, d);
  const col = (side, name) => html`<div class="col"><b>${name}</b>${m[side].map((x, i) => html`<div key=${i} class=${`ln ${look(on[side].get(i))}`} data-bank=${side === 'bank' ? i : undefined} data-books=${side === 'books' ? i : undefined}><span>${x.text}</span><i>${plain.format(-x.amount / 10 ** places(m.cur))}</i></div>`)}</div>`;
  return html`<div class="monthbox"><div class="month">${head}
    <div class="open" aria-live="polite"><span class="dim">${t(over ? 'mo.done' : 'mo.open')}</span><b>${money(open)}</b></div>
    <div class="cols" ref=${box}>${col('bank', left)}${col('books', right)}${['leaf', 'sun'].map((c, j) => html`<div class="who" ref=${hands[j]} aria-hidden="true"><img src=${`${ART}${c}-point.webp`} alt="" /></div>`)}</div>
    <div class="notes">${l.map((s, i) => s.kind !== 'pair' && html`<div key=${s.kind} class=${`note c-${LOOK[s.kind][1]} ${i < n ? 'on' : ''}`}><${Icon} n=${LOOK[s.kind][0]} size=${40} /><span class="grow"><b>${t(`mo.${s.kind}`)}</b><span>${s.kind === 'swap' ? t('mo.two', { a: money(s.sums[0]), b: money(s.sums[1]) }) : s.names.join(comma())}</span></span>${s.kind !== 'swap' && html`<i>${money(worth(s))}</i>`}</div>`)}</div>
    <div class="foot"><div class="row wrap"><button type="button" class="go" onClick=${onMine}>${t('mo.mine')}</button><button type="button" class="alt" onClick=${() => setSeed(seed + 1)}>${t('mo.again')}</button></div><p class="dim small">${t('mo.p')} ${!calm() && t('mo.slow', { n: new Intl.NumberFormat(lang, { maximumSignificantDigits: 1 }).format(Math.max(took, .01)) })}</p></div></div></div>`;
}
