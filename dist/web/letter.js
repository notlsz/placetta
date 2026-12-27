import { html, lines, me, t, useEffect, useRef } from './lib.js';
import { colorOf } from '../core/share.js';
import { grow } from './alive.js';
import { fight, papers, ready } from './fight.js';
/** The letter with teeth, on a page of the app: with your own, or with one that everybody where you live knows. */
export function Letter() {
  const ref = useRef(), pick = useRef(), p = papers(); useEffect(() => { let end = null, on = true; ready(); grow(ref.current, { title: p.papers[0], onTap: () => fight({ paper: p.papers[0] }) }).then(f => { if (on) end = f; else f(); }).catch(() => {}); return () => { on = false; end?.(); }; }, [p]);
  return html`<section class="teeth" style=${`--c: var(--${colorOf(me().region ?? 'GB')})`}><div class="tell"><h2>${lines(t('fi.h'))}</h2><p>${t('fi.p')}</p><button type="button" class="go big" onClick=${() => pick.current.click()}>${t('fi.snap')}</button><p class="small">${t('fi.pick')}</p><div class="starts">${[...p.papers, p.big].map((x, i, l) => html`<button type="button" class="alt" key=${x} onClick=${() => fight(i < l.length - 1 ? { paper: x } : { big: x })}>${x}</button>`)}</div></div><div class="show"><canvas ref=${ref} role="img" aria-label=${p.papers[0]}></canvas></div><input ref=${pick} type="file" accept="image/*" capture="environment" hidden onChange=${e => { const f = e.target.files[0]; e.target.value = ''; if (f) fight({ photo: f }); }} /></section>`;
}
