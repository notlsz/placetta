import { Icon, act, all, api, html, set, t, toast, useApp, useEffect, useRef } from './lib.js';
import { Net, PX, Player, SIZE, Tape } from '../core/net.js';
import { Small, practise, together } from '../core/practise.js';

/** What it knows about one game: your rounds, and the player it became. Rounds are forgotten when the window closes, the player is kept. */
export class Pupil {
  constructor(game) { this.game = game; this.rounds = []; this.tape = null; this.state = 'idle'; this.pct = 0; this.small = new Small(); this.held = new Set(); this.tapped = new Set(); }
  get rec() { return all('players', p => p.game === this.game)[0]; }
  start() { this.tape = new Tape(); this.last = -1e9; this.state = 'watching'; this.tapped.clear(); set({}); }
  down(k) { this.held.add(k); this.tapped.add(k); } up(k) { this.held.delete(k); }
  /** Called as often as the picture changes. Keeps twenty a second. */
  watch(canvas, at, mouse) { if (this.state !== 'watching' || at - this.last < 48) return; this.last = at; this.tape.add(this.small.of(canvas), at, [...new Set([...this.held, ...this.tapped])], mouse); this.tapped.clear(); }
  get secs() { return this.tape ? this.tape.n / 20 : 0; }
  async learn(you) {
    const T = this.tape, keep = this.rec && !this.rounds.length ? await api.do('player', { op: 'load', id: this.rec.id }).catch(() => null) : null; this.tape = null; this.held.clear(); if (T.n < 300) { this.state = this.rec ? 'ready' : 'idle'; set({}); return toast(t('p.short')); }
    const uses = T.uses, keys = keep?.keys ?? [...new Set([...(this.uses?.keys ?? []), ...uses.keys])].sort(), mouse = keep ? keep.mouse : uses.mouse; if (!keys.length && !mouse) { this.state = this.rec ? 'ready' : 'idle'; set({}); return toast(t('p.nokeys')); }
    this.uses = { keys, mouse, drags: uses.drags }; this.rounds.push(T.clip(keys)); this.state = 'learning'; this.pct = 0; set({}); const clip = together(this.rounds), secs = Math.round(clip.n / 20) + (keep ? this.rec.secs : 0);
    try { const r = await practise({ clip, make: this.uses, from: keep, how: keep ? { lr: 5e-4 } : {} }, s => { this.pct = s.done; set({}); }); this.net = r.net; this.player = new Player(await Net.load(r.net)); await act('player', { op: 'save', id: this.rec?.id, game: this.game, net: r.net, secs, same: r.score.same ?? null, off: r.score.off ?? null, you }); this.state = 'ready'; } catch (e) { this.state = this.rec ? 'ready' : 'idle'; toast(e.message, 'bad'); } set({});
  }
  async ready() { if (this.player) return this.player; const r = this.rec; if (!r) return null; this.net = await api.do('player', { op: 'load', id: r.id }); return this.player = new Player(await Net.load(this.net)); }
  async forget() { const r = this.rec; this.rounds = []; this.player = this.net = this.uses = null; this.state = 'idle'; if (r) await act('player', { op: 'drop', id: r.id }); set({}); }
}
export const pupils = {}; export const pupil = g => pupils[g] ??= new Pupil(g);
export const long = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

/** The card on the play page: show it, wait a minute, let it play. */
export function Teach({ p, onStart, onDone, onPlay, scores }) {
  useApp(); const r = p.rec, st = p.state === 'idle' && r ? 'ready' : p.state;
  return html`<div class="note teach"><div class="row" style="align-items:flex-start;gap:14px"><${Icon} n=${st === 'ready' ? 'pad' : 'wand'} size=${44} /><div class="grow"><b>${t(st === 'watching' ? 'p.watching' : st === 'learning' ? 'p.learning' : st === 'ready' ? 'p.ready' : 'p.teach')}</b><p class="dim small" style="margin:4px 0 0">${st === 'watching' ? long(p.secs) : st === 'learning' ? `${Math.round(p.pct * 100)}%` : st === 'ready' ? t('p.learned', { n: long(r?.secs ?? 0) }) : t('p.teachd')}</p></div></div>
    ${st === 'learning' && html`<div class="meter"><i style=${`width:${p.pct * 100}%`}></i></div>`}${st === 'watching' && html`<div class="meter"><i style=${`width:${Math.min(100, p.secs / 1.2)}%`}></i></div>`}
    ${st !== 'learning' && html`<div class="row wrap">${st === 'watching' ? html`<button class="go" disabled=${p.secs < 15} onClick=${onDone}>${t('p.enough')}</button>` : st === 'ready' ? html`<button class="go" onClick=${onPlay}>${t('p.let')}</button><button class="alt" onClick=${onStart}>${t('p.more')}</button><button class="txt" onClick=${() => p.forget()}>${t('p.forget')}</button>` : html`<button class="go" onClick=${onStart}>${t('p.show')}</button>`}</div>`}${scores}</div>`;
}
/** Exactly what it sees, and how sure it is of each key. */
export function Sight({ feed }) { const c = useRef(), b = useRef(); useEffect(() => { const x = c.current.getContext('2d'); return feed((small, o) => { const d = x.createImageData(SIZE, SIZE); for (let i = 0, j = 0; j < PX; i += 4) { d.data[i] = small[j++]; d.data[i + 1] = small[j++]; d.data[i + 2] = small[j++]; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); [...(b.current?.children ?? [])].forEach((e, i) => { e.style.setProperty('--v', o.sure[i] ?? 0); e.classList.toggle('on', o.keys.includes(e.dataset.k)); }); }); }, []); return html`<div class="sight"><canvas ref=${c} width=${SIZE} height=${SIZE} aria-label=${t('p.sees')}></canvas><div><span class="dim small">${t('p.sees')}</span><div class="keys" ref=${b}>${feed.keys.map(k => html`<kbd data-k=${k} key=${k}>${keyName(k)}</kbd>`)}</div></div></div>`; }
export const keyName = k => ({ ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: '␣', ShiftLeft: '⇧', ShiftRight: '⇧', ControlLeft: 'Ctrl', Enter: '⏎' })[k] ?? k.replace(/^(Key|Digit)/, '');
