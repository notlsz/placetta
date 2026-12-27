import { html, lines, me, num, t, toast, useEffect, useRef, useState } from './lib.js';
import { Arcade } from '../core/arcade.js';
import { HA, HAIM, HTOUCH, HX, HY, SIZE } from '../core/kinds.js';
import { SECS, TRIES, dayKey, gameOf, hands, untilNext } from '../core/today.js';
import { Share, home } from './share.js';
import { Stick } from './stick.js';
/** One new game a day, the same for everyone. You have three tries. Meg had one. */
const KEY = 'meg.today', read = day => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.day === day && Array.isArray(s.tries) ? s.tries.slice(0, TRIES) : []; } catch { return []; } }, keep = (day, tries) => { try { localStorage.setItem(KEY, JSON.stringify({ day, tries })); } catch { /* a private window */ } };
let arcade; const load = () => arcade ??= Arcade.load();
const Need = ({ s }) => html`<div class="keys">${s & HX ? html`<kbd>←</kbd><kbd>→</kbd>` : ''}${s & HY ? html`<kbd>↑</kbd><kbd>↓</kbd>` : ''}${s & HA ? html`<kbd>${t('g.space')}</kbd>` : ''}${s & (HAIM | HTOUCH) ? html`<kbd>${t('g.mouse')}</kbd>` : ''}</div>`;
export function Today({ chips, link, bare }) {
  const cv = useRef(), R = useRef({}), tz = me().tz, [day] = useState(() => dayKey(Date.now(), tz)), g = gameOf(day), [tries, setTries] = useState(() => read(day)), [on, setOn] = useState(false), [now, setNow] = useState(null), [scheme, setScheme] = useState(0), best = tries.length ? Math.max(...tries) : null, left = TRIES - tries.length, over = !left && !on, date = new Intl.DateTimeFormat(me().lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.parse(`${day}T12:00:00Z`));
  useEffect(() => {
    const r = R.current, x = cv.current.getContext('2d'), img = new ImageData(SIZE, SIZE); let raf, alive = true, prev = 0, due = 0; const draw = () => { img.data.set(r.a.picture()); x.putImageData(img, 0, 0); }; r.stick = new Stick(cv.current, () => r.on);
    load().then(a => { if (!alive) return; r.a = a; a.start(g.seed, g.kind); setScheme(a.scheme); draw(); }, e => toast(e.message, 'bad'));
    r.go = () => { if (!r.a) return; r.a.start(g.seed, g.kind); r.stick.clear(); r.on = true; r.wait = performance.now() + 700; prev = due = 0; setOn(true); setNow(0); draw(); document.activeElement?.blur?.(); };
    const loop = time => { raf = requestAnimationFrame(loop); if (!r.on || time < r.wait) return; due = Math.min(.1, due + (prev ? (time - prev) / 1000 : 0)); prev = time; const a = r.a; while (due >= 1 / 60 && !a.over) { due -= 1 / 60; a.tick(r.stick.move(a.scheme)); if (a.secs > SECS) a.over = true; } draw(); setNow(a.score); if (a.over) { r.on = false; setOn(false); setTries(l => { const n = [...l, a.score].slice(0, TRIES); keep(day, n); return n; }); } }; raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); r.stick.end(); };
  }, []);
  const fig = (who, n) => html`<div class="fig"><span class="dim">${who}</span><b>${n == null ? '–' : num(n)}</b></div>`, head = over || best > g.meg && !on ? best > g.meg ? 'd.won' : best === g.meg ? 'd.even' : 'd.lost' : 'd.h', h = Math.floor(untilNext(Date.now(), tz) / 36e5), text = [t('d.text', { n: g.n, a: num(g.meg), b: num(best ?? 0) }), ...tries.map(s => `${hands(s, g.meg)} ${num(s)}`)].join('\n');
  return html`<div class="arcade"><canvas ref=${cv} class="square" style="touch-action:none" width=${SIZE} height=${SIZE} aria-label=${t('d.t')}></canvas>
    <div class="score">${bare && head === 'd.h' ? '' : html`<h1>${lines(t(head))}</h1><p class="dim">${over ? t('d.next', { n: h }) : t('d.sub')}</p>`}${chips}
      ${!over && html`<div class="row wrap"><button class="go" disabled=${on || !scheme} onClick=${() => R.current.go()}>${t(tries.length ? 'd.again' : 'd.go')}</button><span class="dim">${t('d.left', { n: num(left) })}</span></div>`}
      <div class="two">${fig('Meg', g.meg)}${fig(t('you'), on ? now : best)}</div>${over || best > g.meg && !on ? html`<${Share} text=${text} url=${link ?? home('play/')} />` : html`<div class="row wrap"><${Need} s=${scheme} /><span class="dim small">${date}</span></div>`}</div></div>`;
}
