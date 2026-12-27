import { Icon, act, api, go as open, html, me, num, t, useApp, useEffect, useRef, useState } from './lib.js';
import { H, W, coach, draw, ready, report, stamp } from '../core/coach.js';
/** The recording is opened right here. It is never uploaded: only small pictures of a few moments go to the model you chose. */
class Reel {
  constructor(file, show) { this.file = file; this.show = show; }
  async open() { const v = this.v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; const p = ready(v); v.src = this.url = URL.createObjectURL(this.file); return this.secs = await p; }
  async sheet(times, across = 3) { const d = await draw(this.v, times, across, W, H, stamp); this.show(d); return d; }
  close() { if (this.v) this.v.removeAttribute('src'); URL.revokeObjectURL(this.url); }
}
/** For matches against people: she does not play them for you, she makes you better at them. */
export function Coach() {
  useApp(); const pick = useRef(), stop = useRef(null), [game, setGame] = useState(''), [ask, setAsk] = useState(''), [on, setOn] = useState(null), [r, setR] = useState(null), [none, setNone] = useState('');
  useEffect(() => () => { if (stop.current) stop.current.off = true; }, []);
  const go = async file => {
    if (!file) return; const me_ = stop.current = { off: false }, say = k => { if (!me_.off) setOn(o => ({ ...o, k })); }, film = new Reel(file, pic => { if (!me_.off) setOn(o => ({ ...o, pic })); }); setR(null); setNone(''); setOn({ k: 0, pic: null });
    try {
      await film.open(); const out = await coach({ film, game: game.trim(), ask: ask.trim(), language: new Intl.DisplayNames(['en'], { type: 'language' }).of(me().lang), say, turn: async (text, images) => { if (me_.off) throw new Error('off'); return api.do('coach', { text, images }); } });
      if (me_.off) return; if (!out) { setNone(t('co.none')); return; } const page = await act('coach', { op: 'keep', title: out.title, page: report(out, me().lang) }); setR({ ...out, id: page?.id });
    } catch (e) { if (!me_.off) setNone(e.message); } finally { film.close(); if (stop.current === me_) { stop.current = null; setOn(null); } }
  };
  return html`<section class="group"><h2 style="padding:0">${t('co.t')}</h2><div class="note teach"><div class="row" style="align-items:flex-start;gap:14px"><${Icon} n="screen" size=${44} /><div class="grow"><b>${t(on ? 'co.on' : 'co.h')}</b><p class="dim small" style="margin:4px 0 0">${t('co.d')}</p></div></div>
    ${on ? html`<div class="stack" style="gap:14px"><div class="row"><span class="bits grow" role="progressbar" aria-label=${t('co.on')} aria-valuenow=${Math.round(on.k * 100)} aria-valuemin="0" aria-valuemax="100"><i style=${{ width: `${on.k * 100}%` }}></i></span><small class="dim fixed">${num(Math.round(on.k * 100))}%</small><button type="button" class="alt" onClick=${() => { if (stop.current) stop.current.off = true; stop.current = null; setOn(null); }}>${t('stop')}</button></div>${on.pic && html`<img class="sheet" alt="" src=${`data:image/jpeg;base64,${on.pic}`} />`}</div>`
      : html`<div class="row wrap"><input class="grow" style="min-width:180px" value=${game} onInput=${e => setGame(e.target.value)} placeholder=${t('co.game')} aria-label=${t('co.game')} /><input class="grow" style="min-width:220px;flex-grow:2" value=${ask} onInput=${e => setAsk(e.target.value)} placeholder=${t('co.ask')} aria-label=${t('co.ask')} /><button type="button" class="go" onClick=${() => pick.current.click()}>${t('co.pick')}</button><input ref=${pick} type="file" accept="video/*,.mkv" hidden onChange=${e => { const f = e.target.files[0]; e.target.value = ''; go(f); }} /></div>`}
    ${none && html`<p>${none}</p>`}${r && html`<div class="stack coached" style="gap:22px"><div><h3>${r.title}</h3><p style="margin:6px 0 0">${r.sum}</p></div><div class="moments">${r.moments.map(m => html`<article key=${m.at}><img alt="" src=${`data:image/jpeg;base64,${m.picture}`} /><b>${stamp(m.at)} ${m.what}</b><p>${m.better}</p></article>`)}</div>${r.drill && html`<p><b>${r.drillTitle ?? ''}</b> ${r.drill}</p>`}${r.id && html`<div class="row"><button type="button" class="alt" onClick=${() => open('made', r.id)}>${t('open')}</button></div>`}</div>`}</div></section>`;
}
