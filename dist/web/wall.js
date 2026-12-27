import { ART, Hand, Icon, act, html, long, me, num, one, t, useApp, useEffect, useRef, useState } from './lib.js';
import { JOBS, level, troubles } from '../core/desks.js';
import { sleep } from '../core/util.js';
import { Win, calm, words } from './win.js';
export { Win, words };
/**
 * Office work, played like a game: a wall of small windows, a job in each, and something going wrong in every one. The
 * code that works here is the code that does your jobs by heart. The marks are given by what the site got, not by her.
 */
const HOWS = ['meg', 'macro'], SIGN = { right: ['thumb', 'leaf'], stopped: ['raise', 'sun'], wrong: ['rest', 'rose'] };
/** The wall. */
export function Wall({ start = !calm() }) {
  useApp(); const box = useRef(), keep = useRef(null), [on, setOn] = useState(start), [how, setHow] = useState('meg'), [n, setN] = useState({ right: 0, stopped: 0, wrong: 0, at: 0, ms: 0 }), [wide, setWide] = useState(6);
  const [near, setNear] = useState(true); useEffect(() => { const w = box.current.clientWidth, io = new IntersectionObserver(l => setNear(l.at(-1).isIntersecting)); setWide(calm() ? 2 : w > 860 ? 6 : 4); io.observe(box.current); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!on || !near) return; let live = true; const k0 = keep.current?.how === how ? keep.current : keep.current = { how, sum: { right: 0, stopped: 0, wrong: 0 }, ms: 0 }, w = words(), { sum } = k0, t0 = performance.now(), color = how === 'meg' ? 'sun' : 'ink'; let no = Math.floor(Date.now()) % 1e6; setN({ ...sum, ms: k0.ms });
    const work = async (root, i) => { const x = new Win(root), end = root.querySelector('.end'); x.who.querySelector('img').src = `${ART}${color}-point.webp`; await sleep(i * 90); for (let k = i; live; k++) { const seed = ++no, d = level(JOBS[(k + i) % JOBS.length], seed, w), kinds = troubles(d), kind = kinds[(seed * 7 + i) % kinds.length]; root.dataset.kind = kind; root.querySelector('.why').textContent = t(`dr.k.${kind}`); let mark; try { mark = await x.round(d, kind, w, how, () => live); } catch { break; } if (!live) break; sum[mark]++; setN({ ...sum, ms: k0.ms + performance.now() - t0 }); const [as, c] = SIGN[mark]; x.clear(); root.dataset.last = `${d.job} ${kind} ${mark} ${x.why ?? ''}`; end.dataset.mark = mark; end.querySelector('img').src = `${ART}${how === 'meg' || mark !== 'right' ? c === 'leaf' ? 'sun' : c : 'ink'}-${as}.webp`; end.classList.add('on'); await sleep(calm() ? 700 : 380); end.classList.remove('on'); } x.clear(); };
    for (const [i, root] of [...box.current.querySelectorAll('.win')].entries()) work(root, i); return () => { live = false; k0.ms += performance.now() - t0; };
  }, [on, how, wide, near]);
  useEffect(() => { if (on) return; const w = words(); for (const [i, root] of [...box.current.querySelectorAll('.win')].entries()) if (!root.querySelector('.in').childElementCount) { const x = new Win(root); x.open(level(JOBS[i % JOBS.length], 40 + i, w), 'calm', w); const p = x.mid([...root.querySelectorAll('.in button')].at(-1)); x.who.style.transform = `translate(${p.x}px,${p.y}px)`; } }, [on, wide]); // standing still, they show a job, not an empty window
  const all = n.right + n.stopped + n.wrong, share = k => all ? `${num(Math.round(n[k] / all * 100))}%` : '0%';
  return html`<section class="wall"><div class="tell"><h2>${t('de.h')}</h2><p class="dim">${t('de.p')}</p></div>
    <div class="row wrap"><button class=${on ? 'alt' : 'go'} onClick=${() => { if (!on) keep.current = null; setOn(!on); }}>${t(on ? 'stop' : 'start')}</button><div class="chips">${HOWS.map(h => html`<button key=${h} class=${h === how ? 'on' : ''} onClick=${() => { setHow(h); setOn(true); }}>${h === 'meg' ? 'Meg' : t('de.macro')}</button>`)}</div></div>
    <div class="tallies">${['right', 'stopped', 'wrong'].map(k => html`<div key=${k} class=${`fig ${k}`}><span class="dim">${t(`de.${k}`)}</span><b>${num(n[k])}</b><span class="dim small">${share(k)}</span></div>`)}<div class="fig"><span class="dim">${t('de.min')}</span><b>${n.ms > 1500 ? num(Math.round(all / n.ms * 6e4)) : '0'}</b></div></div>
    <div class="wins" ref=${box} aria-hidden="true" data-skip>${Array.from({ length: wide }, (_, i) => html`<div class="win" key=${i}><div class="wt"></div><div class="in"></div><div class="why"></div><div class="who"><img src=${`${ART}sun-point.webp`} alt="" /></div><div class="end"><img src=${`${ART}sun-thumb.webp`} alt="" /></div></div>`)}</div></section>`;
}

// ───────────── the same thing for a job of your own, on a copy of the real site
const KIND = { calm: 'tasks', slow: 'routine', shift: 'screen', popup: 'chat', twin: 'made', wait: 'lock', moving: 'pad', left: 'file', rename: 'wand', error: 'shield', out: 'key' };
export function Drill({ id, small }) {
  useApp(); const h = one('heart', id), d = h?.drill; if (!h || !h.copy && !d) return null;
  if (d?.why || !h.copy) return small ? null : html`<p class="dim">${t('dr.no')}</p>`; const go = () => act('heart', { op: 'practise', id });
  if (!d) return html`<button class="alt" onClick=${go}>${t('dr.go')}</button>`; const real = (d.marks ?? []).filter(m => !m[2]);
  if (small && !d.on) return html`<button class="txt" onClick=${go}>${t('dr.right', { a: num(d.right), n: num(d.n) })}</button>`;
  return html`<section class="card drill"><div class="ask-top"><${Hand} h=${{ color: 'sun' }} as=${d.on ? 'point' : d.wrong ? 'rest' : 'thumb'} still size=${44} /><span>${d.on ? t('dr.on', { a: num(real.length), n: num(d.n) }) : t('dr.right', { a: num(d.right), n: num(d.n) })}</span></div><p class="dim">${t('dr.sub')}</p>
    <div class="marks">${Array.from({ length: d.n }, (_, i) => { const m = real[i]; return html`<i key=${i} class=${m ? m[1] : ''} title=${m ? t(`dr.k.${m[0]}`) : ''}><${Icon} n=${m ? KIND[m[0]] : 'tasks'} size=${28} /></i>`; })}</div>
    ${!d.on && html`<p>${d.stopped ? html`${t('dr.stop', { n: num(d.stopped) })}<br />` : ''}${d.wrong ? html`${t('dr.wrong', { n: num(d.wrong) })}<br />` : ''}${t('dr.time', { a: long(d.ms), b: long(h.ms) })}</p>`}
    <div class="row">${d.on ? html`<button class="alt" onClick=${() => act('heart', { op: 'halt', id })}>${t('stop')}</button>` : html`<button class="alt" onClick=${go}>${t('dr.again')}</button>`}</div></section>`;
}
