import { Icon, act, app, go, html, set, t, toast, useApp, useEffect, useRef, useState } from './lib.js';
import { Pilot, edges } from '../core/play.js';
import { Catch, Chop, FIRST, H, W } from './games.js';
import { Sight, Teach, pupil } from './teach.js';
import { Desk } from './desk.js';
import { Anywhere } from './anywhere.js';
import { Coach } from './coach.js';
import { Endless } from './endless.js';
import { Today } from './today.js';
import { Letter } from './letter.js';
import { home, site } from './share.js';
import { Job } from './job.js';
import { Shift } from './shift.js';
import { Wall } from './wall.js';
import { Brain } from './brain.js';
import { Month } from './month.js';
import { ChessGame } from './chess.js';
import { RobotArm } from './robot.js';
export { FIRST };
const GAMES = { sticks: Chop, catch: Catch };

/** A day at somebody's job, from the model that is connected here, and what they would really hand over goes into the line on the first page. */
const job = async ({ job }) => ({ text: await act('day', { job }) }), hers = ({ text }) => { go('home', 'main'); setTimeout(() => { const b = document.querySelector('.bar textarea'); if (!b) return; b.value = text; b.dispatchEvent(new Event('input', { bubbles: true })); b.focus(); }, 60); };

/** The 604 games she played at once, under the one you play. */
function Many() { const [W, setW] = useState(null); useEffect(() => { let on = true; import('./simul.js').then(m => { if (on) setW(() => m.Games604); }).catch(() => {}); return () => { on = false; }; }, []); return html`<section class="stack manyin"><div class="tell"><h2>${t('wl.h')}</h2><p class="dim">${t('wl.k')}</p></div>${W && html`<${W} />`}</section>`; }
/** Which game. The first one is a new one every time. */
export function Play() {
  useApp(); const [game, pick] = useState(app.controller ? 'sticks' : ['chess', 'robot', 'today', 'office'].includes(app.id) ? app.id : app.game ?? 'hand'), chips = html`<div class="chips">${['hand', 'office', 'today', 'chess', 'robot', 'endless', 'sticks', 'catch'].map(k => html`<button key=${k} class=${k === game ? 'on' : ''} onClick=${() => { app.game = k; pick(k); }}>${t({ hand: 'fi.t', office: 'de.t', today: 'd.t', chess: 'ch.t', robot: 'ro.t', endless: 'g.endless' }[k] ?? `p.${k}`)}</button>`)}</div>`;
  return html`<div class="page">${game === 'hand' ? html`${chips}<${Letter} />` : game === 'office' ? html`${chips}<section class="stack"><${Job} big="h2" ask=${job} onReal=${hers} link=${site() ? ({ id = '', code = '', what = '' } = {}) => home(what ? `#what=${encodeURIComponent(what)}` : id ? `job/${id.split('/')[1]}/` : `job/${code ? `#${code}` : ''}`) : undefined} /><p class="dim small">${t('jb.small')}</p></section><section class="stack"><${Shift} onMine=${() => { go('home', 'main'); setTimeout(() => document.querySelector('.bar textarea')?.focus(), 60); }} link=${site() ? code => home(`shift/${code ? `#${code}` : ''}`) : undefined} /><p class="dim small">${t('cl.small')}</p></section><${Wall} /><section class="stack"><${Month} head=${html`<div class="tell"><h2>${t('mo.t')}</h2><p class="dim">${t('bz.booksd')}</p></div>`} /></section><${Brain} />` : game === 'today' ? html`<${Today} chips=${chips} />` : game === 'chess' ? html`${chips}<${ChessGame} /><${Many} />` : game === 'robot' ? html`${chips}<${RobotArm} />` : game === 'endless' ? html`<${Endless} chips=${chips} />` : html`<${Known} key=${game} game=${game} chips=${chips} />`}<${Anywhere} /><${Desk} /><${Coach} /></div>`;
}
function Known({ game, chips }) {
  useApp(); const cv = useRef(), fr = useRef(), G = useRef(), [mode, setMode] = useState(null), [st, setSt] = useState({ hits: [0, 0], miss: [0, 0], hz: 60, ms: null }), code = app.controller ?? FIRST, P = pupil(game), feed = useRef(null);
  if (!feed.current) { const f = new Set(); feed.current = Object.assign(g => { f.add(g); return () => f.delete(g); }, { send: (a, b) => { for (const g of f) g(a, b); }, keys: [] }); }
  useEffect(() => {
    const x = cv.current.getContext('2d', { willReadFrequently: true }), g = G.current = new GAMES[game](x), byHand = game === 'sticks', pilot = byHand ? new Pilot(fr.current) : null; let ok = false, held = [], prev = performance.now(), raf, waiting = false, frames = 0, since = prev, shown = 0; const lag = []; feed.current.keys = g.keys; setMode(null); setSt({ hits: [0, 0], miss: [0, 0], hz: 60, ms: null });
    if (pilot) { fr.current.src = './sealed.html'; pilot.load(code).then(() => { ok = true; }).catch(e => toast(e.message, 'bad')); pilot.onfail = e => { ok = false; toast(e, 'bad'); }; }
    const press = (want, seen) => { const e = edges(held, want.filter(k => g.mine().includes(k))); for (const k of e.down) { g.press(k); lag.push(performance.now() - seen); if (lag.length > 60) lag.shift(); } for (const k of e.up) g.release(k); held = held.filter(k => !e.up.includes(k)).concat(e.down); };
    const loop = now => {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - prev) / 1000); prev = now; if (g.on && !g.over) { g.tick(dt); frames++; } g.draw(); if (g.on && g.teaching) P.watch(cv.current, g.t * 1000);
      if (now - since > 500) { if (g.on) setSt({ hits: [...g.hits], miss: [...g.miss], hz: Math.round(frames * 1000 / (now - since)), ms: lag.length ? [...lag].sort((a, b) => a - b)[lag.length >> 1] : null, over: g.over }); frames = 0; since = now; if (g.over && g.on) { g.on = false; held = []; g.held.fill(0); app.lastPlay = { game, brain: g.brain, hits: g.hits, miss: g.miss }; set({}); } if (g.teaching && P.secs >= 180) app.taught?.(); }
      if (!g.on || g.over || g.mode === 'solo') return; const seen = performance.now();
      if (g.brain === 'net') { const small = P.small.of(cv.current), o = P.player.act(small, g.t * 1000); press(o.keys, seen); if (now - shown > 50) { shown = now; feed.current.send(small, o); } }
      else if (ok && !waiting) { waiting = true; pilot.think(x.getImageData(0, 0, W, H), g.t).then(r => { waiting = false; if (r.error) { ok = false; return toast(r.error, 'bad'); } if (g.on) press(r.keys ?? [], seen); }); }
    }; raf = requestAnimationFrame(loop);
    const lane = e => g.keys.includes(e.code) && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && g.on && (g.mode === 'solo' || g.mode === 'duet' && !g.mine().includes(e.code)) ? e.code : null, kd = e => { const k = lane(e); if (k) { e.preventDefault(); if (!e.repeat) { g.press(k); if (g.teaching) P.down(k); } } }, ku = e => { const k = lane(e); if (k) { g.release(k); P.up(k); } }; addEventListener('keydown', kd); addEventListener('keyup', ku);
    return () => { cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); pilot?.close(); g.audio?.close(); if (g.teaching) { P.tape = null; P.state = P.rec ? 'ready' : 'idle'; } };
  }, [code, game]);
  const begin = (m, { teach, brain } = {}) => { const g = G.current; g.reset(m, teach); g.teaching = !!teach; g.brain = brain ?? null; g.audio ??= new AudioContext(); g.audio.resume(); g.on = true; if (brain) P.player.reset(); setMode(m); setSt({ hits: [0, 0], miss: [0, 0], hz: 60, ms: null }); document.activeElement?.blur?.(); }; app.playNow = begin;
  const teach = () => { P.start(); begin('solo', { teach: true }); }, taught = app.taught = () => { const g = G.current; if (!g.teaching) return; g.teaching = false; g.on = false; g.held.fill(0); const you = g.hits[0] / Math.max(1, g.hits[0] + g.miss[0]); setMode(null); P.learn(you); }, let_ = async () => { try { await P.ready(); begin('watch', { brain: 'net' }); } catch (e) { toast(e.message, 'bad'); } };
  const tap = (e, d) => { const g = G.current; if (!g.on || g.mode === 'watch') return; const r = cv.current.getBoundingClientRect(), k = g.at((e.clientX - r.x) / r.width); if (g.mode === 'duet' && g.mine().includes(k)) return; if (d) { g.press(k); if (g.teaching) P.down(k); } else for (const q of g.keys) if (g.mode === 'solo' || !g.mine().includes(q)) { g.release(q); P.up(q); } };
  const sum = i => st.hits[i] + st.miss[i], pct = i => sum(i) ? `${Math.round(st.hits[i] / sum(i) * 100)}%` : '–', busy = P.state === 'watching' || P.state === 'learning', brain = G.current?.brain, keys = game === 'sticks' ? mode === 'duet' ? 'D F' : 'D F J K' : '← →';
  const figs = mode && html`<div class="two">${mode !== 'watch' && html`<div class="fig"><span class="dim">${t('you')} ${keys}</span><b>${pct(0)}</b><span class="dim small">${st.hits[0]} / ${sum(0)}</span></div>`}${mode !== 'solo' && html`<div class="fig"><span class="dim">Meg</span><b>${pct(1)}</b><span class="dim small">${st.hits[1]} / ${sum(1)}</span></div>`}${mode === 'watch' && st.ms != null && html`<div class="fig"><span class="dim">${t('p.react')}</span><b>${st.ms.toFixed(1)} ms</b></div>`}</div>`;
  return html`<iframe ref=${fr} sandbox="allow-scripts" title="controller" aria-hidden="true" tabindex="-1" style="position:absolute;width:1px;height:1px;border:0;opacity:0;pointer-events:none"></iframe><div class="arcade"><canvas ref=${cv} width=${W} height=${H} aria-label=${t('play')} onPointerDown=${e => tap(e, true)} onPointerUp=${e => tap(e, false)} onPointerLeave=${e => tap(e, false)}></canvas>
    <div class="score"><h1>${t('p.title')}</h1><p class="dim">${t('p.sub', { hz: st.hz })}</p>
      ${busy ? null : chips}
      ${!busy && html`<div class="row wrap">${game === 'sticks' ? html`<button class="go" onClick=${() => begin('duet')}>${mode === 'duet' && st.over ? t('p.again') : t('p.duet')}</button><button class="alt" onClick=${() => begin('watch')}>${t('p.watch')}</button><button class="alt" onClick=${() => begin('solo')}>${t('p.solo')}</button>` : html`<button class="go" onClick=${() => begin('solo')}>${mode === 'solo' && st.over ? t('p.again') : t('play')}</button>`}</div>`}
      ${figs}${mode === 'watch' && brain === 'net' && html`<${Sight} feed=${feed.current} key=${game} />`}
      <${Teach} p=${P} onStart=${teach} onDone=${taught} onPlay=${let_} /></div></div>`;
}
