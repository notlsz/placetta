import { comma, html, me, placeName, save, stop, t, toast, useEffect, useMemo, useState } from './lib.js';
import { Pick } from './pick.js';
import { yearOf } from '../core/place.js';
import { best, calendar, holidays, loadLeave, partOf } from '../core/leave.js';
import { colorOf } from '../core/share.js';
import { Share, home } from './share.js';
/**
 * The year ahead, with its long weekends found: how many days you have goes in, which ones to take comes out. The same piece stands
 * in the chat and on the website. Everything is worked out right here, so there is nothing to wait for and nothing to sign up to.
 */
const DAY = 864e5, lang = () => me().lang ?? 'en', PLAIN = { sv: ['dag', 'dagar'], nb: ['dag', 'dager'], da: ['dag', 'dage'] };
/** "1 day", "25 dni", "25日": counted the way the language counts. */
export const daysOf = n => { const l = lang().split('-')[0], w = PLAIN[l]; return w ? `${n} ${w[+(n !== 1)]}` : new Intl.NumberFormat(lang(), { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(n).replace(/(\d) (?=[日天])/, '$1'); };
/** "26 Mar – 4 Apr", "2月11日〜14日": without the year, because there is only the one. */
const span = (a, b) => {
  const f = new Intl.DateTimeFormat(lang(), { timeZone: 'UTC', day: 'numeric', month: 'short' }), l = lang().slice(0, 2), A = new Date(a), B = new Date(b), near = A.getUTCMonth() === B.getUTCMonth(); if (a === b) return f.format(a);
  if (['ja', 'zh', 'ko'].includes(l)) return `${f.format(a)}${{ ja: '〜', zh: '至', ko: '~' }[l]}${near ? `${B.getUTCDate()}${l === 'ko' ? '일' : '日'}` : f.format(b)}`; return A.getUTCFullYear() === B.getUTCFullYear() ? f.formatRange(a, b).replace(/\s–\s(?=\d+\.? )/, near ? '–' : ' – ') : `${f.format(a)} – ${f.format(b)}`;
};
/** Which days to take, in a row where they are in a row. */
const runs = take => { const out = []; for (const x of take) { const l = out.at(-1); if (l && x - l[1] === DAY) l[1] = x; else out.push([x, x]); } return out.map(([a, b]) => span(a, b)).join(comma()); };
const saved = { get() { try { return JSON.parse(localStorage.getItem('meg-leave')) ?? {}; } catch { return {}; } }, set(v) { try { localStorage.setItem('meg-leave', JSON.stringify(v)); } catch { /* then not */ } } };

export function useLeave(region = me().region) { const [book, setBook] = useState(null); useEffect(() => { let on = true; setBook(null); loadLeave(region).then(b => on && setBook(b), () => {}); return () => { on = false; }; }, [region]); return book; }
export function Leave({ region = me().region, url = '', n = null, share = true, head = false, max = 99 }) {
  const book = useLeave(region), old = useMemo(() => { const s = saved.get(); return { ...(s.region === region ? s : {}), ...(n ? { n } : {}) }; }, [region]), [v, setV] = useState(old), [open, setOpen] = useState(false), [note, setNote] = useState(null), [all, setAll] = useState(false); if (!book) return html`<div class="leave" style="min-height:420px"></div>`;
  const o = { n: book.leave, part: partOf(book, me().tz), long: !!book.long, flip: [], ...v }, up = p => { const x = { ...o, ...p, region }; setV(x); saved.set(x); setNote(null); }, from = Date.now() > Date.UTC(book.y, 0, 1) ? Date.now() : -Infinity;
  const p = best(book, { region, ...o, lang: lang(), from }), free = new Map(holidays(book, { part: o.part, lang: lang(), flip: o.flip }).filter(h => h.on).map(h => [h.t, h.name])), year = { y: yearOf(book.y, lang()) }, used = p.take.length, off = p.breaks.reduce((s, b) => s + b.days, 0), list = holidays(book, { part: o.part, lang: lang(), flip: o.flip }).filter(h => new Date(h.t).getUTCFullYear() === book.y && ![0, 6].includes(new Date(h.t).getUTCDay()));
  const dates = () => p.breaks.map(b => `${runs(b.take)}`).join('\n'), words = t('l.pass', { ...year, a: daysOf(used), b: daysOf(off) });
  /** What it looks like as a picture: at most nine breaks, the longest ones, in the order of the year. */
  const pic = async () => {
    try {
      const { picture, hand } = await import('./picture.js'), few = p.breaks.length > 9 ? p.breaks.toSorted((a, b) => b.days - a.days).slice(0, 9).sort((a, b) => a.from - b.from) : p.breaks, rows = few.map(b => ({ span: span(b.from, b.to), len: daysOf(b.days), days: Array.from({ length: b.days }, (_, i) => b.from + i * DAY).map(d => ({ n: new Date(d).getUTCDate(), kind: b.take.includes(d) ? 'lv' : free.has(d) ? 'hd' : '' })) }));
      await hand(await picture({ title: t('l.t', year), sum: t('l.sum', { a: daysOf(used), b: daysOf(off) }), rows, place: [book.subs?.[o.part]?.[0], placeName(region), year.y].filter(Boolean).join(comma()), site: url, color: colorOf(region), rtl: document.documentElement.dir === 'rtl' }), `meg-${book.y}.png`, [words, home('#plan')].filter(Boolean).join('\n'), save);
    } catch (e) { console.error(e); toast(t('x.nosave'), 'bad'); }
  };
  return html`<div class="leave">${head && html`<h2>${t('l.t', year)}</h2>`}<p class="big" aria-live="polite">${t('l.sum', { a: daysOf(used), b: daysOf(off) })}</p>
    <div class="row wrap set"><div class="stepper" role="group" aria-label=${t('l.days')}><button type="button" aria-label="-1" onClick=${() => up({ n: Math.max(1, o.n - 1) })}>−</button><b>${new Intl.NumberFormat(lang()).format(o.n)}</b><button type="button" aria-label="+1" onClick=${() => up({ n: Math.min(60, o.n + 1) })}>+</button><span>${t('l.days')}</span></div>
      ${book.subs && html`<${Pick} label=${t('l.part')} value=${o.part} on=${part => up({ part })} options=${[...book.first ? [] : [['', t('l.any')]], ...Object.entries(book.subs).sort((a, b) => a[1][0].localeCompare(b[1][0])).map(([k, [n]]) => [k, n])]} />`}
      ${book.long && o.n >= 15 && html`<button type="button" class=${`tick ${o.long ? 'on' : ''}`} aria-pressed=${o.long} onClick=${() => up({ long: !o.long })}>${t('l.two')}</button>`}</div>
    ${p.breaks.length ? html`<div class="breaks">${p.breaks.slice(0, all ? 99 : max).map(b => html`<div class="break" key=${b.from}><b>${span(b.from, b.to)}</b><span class="len">${daysOf(b.days)}</span><div class="dots" aria-hidden="true">${Array.from({ length: b.days }, (_, i) => b.from + i * DAY).map(d => html`<i key=${d} class=${b.take.includes(d) ? 'lv' : free.has(d) ? 'hd' : ''}>${new Date(d).getUTCDate()}</i>`)}</div><small>${t('l.take', { d: runs(b.take) }).replace(/\.$/, '')}${b.names.length ? `${stop()}${b.names.join(comma())}` : ''}</small></div>`)}</div>` : html`<p class="dim">${t('l.none')}</p>`}
    ${!all && p.breaks.length > max && html`<button type="button" class="alt" onClick=${() => setAll(true)}>${t('more')}</button>`}
    <div class="row wrap key"><span><i class="lv"></i>${t('l.leave')}</span><span><i class="hd"></i>${t('l.hol')}</span><span><i></i>${t('l.free')}</span></div>
    <div class="row wrap"><button type="button" class="go" disabled=${!p.breaks.length} onClick=${() => save(`meg-${book.y}.ics`, calendar(p.breaks, { title: t('l.off'), site: url }), 'text/calendar')}>${t('l.cal')}</button><button type="button" class="alt" disabled=${!p.breaks.length} onClick=${() => setNote(note == null ? t('l.bosst', { ...year, d: dates() }) : null)}>${t('l.boss')}</button><button type="button" class="alt" aria-expanded=${open} onClick=${() => setOpen(!open)}>${t('l.holi')}</button></div>
    ${note != null && html`<div class="stack"><textarea rows="9" value=${note} aria-label=${t('l.boss')} onInput=${e => setNote(e.target.value)}></textarea><${Share} text=${note} main=${false} mail /></div>`}
    ${open && html`<div class="stack"><p class="dim">${t('l.tap')}${book.moon ? ` ${t('l.moon')}` : ''}</p><div class="chips tight">${list.map(h => html`<button type="button" key=${h.t} class=${h.on ? 'on' : ''} aria-pressed=${h.on} onClick=${() => { const d = new Date(h.t).toISOString().slice(0, 10); up({ flip: o.flip.includes(d) ? o.flip.filter(x => x !== d) : [...o.flip, d] }); }}>${span(h.t, h.t)} ${h.name}</button>`)}</div></div>`}
    ${p.left > 0 && html`<p class="dim">${t('l.left', { n: daysOf(p.left) })}</p>`}${share && p.breaks.length > 0 && html`<div class="stack"><div class="row wrap"><button type="button" class="alt" onClick=${pic}>${t('l.pic')}</button></div><${Share} text=${words} url=${home('#plan')} /></div>`}</div>`;
}
