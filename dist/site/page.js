import { sky, sun } from '../core/shift.js';
import SHIFTS from '../core/shifts.js';
import { SITES, langOf } from './places.js';
/** In Russian a short word never stands alone at the end of a line. Only what is read is touched, not the code around it. */
const held = h => h.replace(/(^|[\s>«(])([а-яё]{1,2}) (?=[^<>]*(?:<|$))/giu, '$1$2\u00a0').replace(/(\d) (?=\d{3}(?!\d)|₽)(?=[^<>]*(?:<|$))/g, '$1\u00a0'), tongueOf = l => String(l).split('-')[0];
/** One page, written the same way on the server and in the browser. `w` are the words of the country, `p` its place, `plan` its price. */
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** What a company gets on top, in the words the app uses for it. */
const FIRM = [['tasks', 'co.two', 'bz.twod'], ['shield', 'co.log', 'co.logd'], ['key', 'co.sso', 'co.ssod']];
export const ARMS = [['sky', 9], ['sun', 31], ['rose', 53], ['leaf', 75]];
const hand = (c, as, size) => `<img src="{art}${c}-${as}.webp" alt="" width="${size}" height="${size}" loading="lazy">`;
const said = (who, text) => who === 'you' ? `<p class="mine">${esc(text)}</p>` : `<div class="hers">${hand('sun', 'rest', 46)}<p>${esc(text)}</p></div>`;
const acts = (...l) => `<div class="acts">${l.map((x, i) => `<span class="${i ? 'alt' : 'go'}">${esc(x)}</span>`).join('')}</div>`;
const scene = (x, body, id) => `<section class="scene" id="${id}"><div class="tell"><h2>${brk(x.h)}</h2><p>${esc(x.p)}</p></div><div class="show" aria-hidden="true">${body}</div></section>`;
/** Every sentence of a headline stays in one piece while there is room for it. */
const brk = t => lines(t).replaceAll('|', '<wbr>');
const lines = t => (t.match(/(?:[^.?!。？！]|\.(?=\d))+[.?!。？！\s\u202f\u00a0]*/g) ?? [t]).map(x => `<span>${esc(x.trim())}</span>`).join(' ');
/** The top of the page before anything moves on it: five jobs, an empty sheet and the pencil. */
export function stage(cc, t, { region, lang }, jobs = [], day = new Date().toISOString().slice(0, 10)) {
  const l = sky(sun(region, day, (SHIFTS[cc] ?? SHIFTS.eu).at[0] * 60).up);
  return `<div class="shiftbox"><div class="shift take is-idle ${l.dark ? 'dark' : ''}" style="--sky:${l.color}"><div class="sky"></div><div class="front pens"><div class="pen is-none"><div class="ask5"><div class="head5"><h1${(jobs.head ?? t('jb.h')).length > 18 ? ' class="much"' : ''}>${esc(jobs.head ?? t('jb.h'))}</h1><p class="lead">${esc(t('pn.p'))}</p></div><div class="five">${t('pn.jobs').split('|').map((j, i) => `<button type="button" aria-selected="${!i}">${esc(j)}</button>`).join('')}</div><div class="nums"><div><b>0</b><span>${esc(t('pn.n'))}</span></div><div><b>–</b><span>${esc(t('pn.s'))}</span></div></div><p class="now"></p><div class="row wrap do"><button type="button" class="go big">${esc(t('pn.yours'))}</button></div><p class="small">${esc(t('pn.kinds'))}${/^(ja|zh)/.test(lang) ? '。' : /^(hi|bn)/.test(lang) ? '।' : '.'} ${esc(t('pn.here'))}</p><form class="what other" id="what"><input name="job" autocomplete="organization-title" enterkeyhint="go" maxlength="60" placeholder="${esc(t('jb.ask'))}" aria-label="${esc(t('jb.next'))}"><button class="go">${esc(t('jb.go'))}</button></form></div><div class="desk5"><div class="sheetbox"></div><img class="nib" src="{art}sky-write.webp" alt="" width="150" height="150"></div></div></div></div></div>`;
}
/** The one that flutters by at the top. */
export const bait = t => `<button type="button" class="alt withteeth" id="bait"><img src="{art}teeth.webp" width="46" height="41" alt="">${esc(t('fi.t'))}</button>`;
/** What she does at work first: the month is closed in front of you, then your own, on the same spot. The numbers of her exam come from dev/exam.mjs. */
/** What she found of the mistakes that dev/pen.mjs hides in 510 signed contracts and 189 workbooks that people really worked with. */
export const PENCIL = { n: 510 + 189, m: 2546 + 613, k: 2368 + 582 };
export const EXAM = { firms: 1000, planted: 11488, whole: 986 };
export const closing = (t, lang) => { const n = v => new Intl.NumberFormat(lang).format(v); return `<section class="shut" id="month-end"><h2>${lines(t('cb.h'))}</h2><p>${esc(t('cb.p'))}</p><div id="books"><div class="month"></div></div><p class="small">${esc(t('cb.exam', { n: n(EXAM.firms), m: n(EXAM.planted), k: n(EXAM.whole) }))}</p></section>\n`; };
/** 604 games of chess at once. Under them stands what that way of searching is good for at work. */
const span = (lang, ms) => { const m = Math.floor(ms / 6e4), s = Math.floor(ms / 1000) % 60; return /^ja/.test(lang) ? `${m}分${s}秒` : /^zh/.test(lang) ? `${m} 分 ${s} 秒` : /^ko/.test(lang) ? `${m}분 ${s}초` : `${m}:${String(s).padStart(2, '0')}`; };
export const many = (t, lang) => `<section class="many" id="games"><h2>${lines(t('wl.h'))}</h2><p>${esc(t('wl.p', { t: span(lang, 231800) }))}</p><div id="simul"></div><p class="small">${esc(t('wl.k'))}</p></section>\n`;
/** A letter that has grown teeth: with your own, or with one that everybody there knows. */
export const teeth = (p, t, color) => `<section class="teeth ${color}" id="teeth"><div class="tell"><h2>${lines(t('fi.h'))}</h2><p>${esc(t('fi.p'))}</p><div class="acts"><button type="button" class="go big" id="snap">${esc(t('fi.snap'))}</button></div><p class="small">${esc(t('fi.pick'))}</p><div class="starts" id="papers">${[...p.papers, p.big].map(x => `<button type="button" class="alt">${esc(x)}</button>`).join('')}</div></div><div class="show"><canvas id="beast" role="img" aria-label="${esc(p.papers[0])}"></canvas></div><input id="shot" type="file" accept="image/*" capture="environment" hidden></section>\n`;
/**
 * The first thing on it is not a picture of Meg but Meg: you type your job and she does a day of it. Below that is a line for something of
 * your own, with what people there are busy with this week one tap away. Whatever is said there is started right away. `t` are the words of the app in the same language.
 */
export function page(cc, w, p, price, { repo = '', links = true, others = '', t = k => k, year = '', chips = [], film = '', papers = null, write = [], jobs = [], door = '' } = {}) {
  const s = SITES[cc], to = (path, text) => links ? `<a href="${path}">${esc(text)}</a>` : '';
  return (tongueOf(s.lang) === 'ru' ? held : x => x)(`<header class="top"><a class="logo" href="#top"><img src="{art}logo.webp" alt="" width="46" height="46"><b>meg</b></a>${others}${door ? `<a class="in" id="in" href="${door}">${esc(t('in.t'))}</a>` : ''}<a class="go" href="#say">${esc(w.cta)}</a></header>
<main id="top">
<section class="day"><div id="day">${stage(cc, t, s, jobs)}</div><p class="small">${esc(t('pn.real'))} ${esc(t('pn.exam', Object.fromEntries(Object.entries(PENCIL).map(([k, v]) => [k, new Intl.NumberFormat(langOf(cc)).format(v)]))))}</p></section>
<section class="hero" id="give"><h2>${lines(p.hero)}</h2><p class="sub"><span>${esc(p.sub)}</span> <span>${esc(w.nocard)}</span></p>
<div class="starts" id="starts">${papers ? bait(t) : ''}${chips.map(c => `<button type="button" class="alt">${esc(c)}</button>`).join('')}</div>${write.length ? `<p class="write"><span>${esc(t('tx.write'))}</span>${write.map(([n, u], i) => `<a class="${i ? 'alt' : 'go'}" href="${esc(u)}" rel="noopener">${esc(n)}</a>`).join('')}${write.some(([n]) => n !== 'LINE') ? `<small>${esc(t('tx.fwd1'))}</small>` : ''}</p>` : ''}
<form class="desk" id="ask" action="{root}get/"><div class="bar"><input id="say" autocomplete="off" enterkeyhint="send" maxlength="4000" placeholder="${esc(w.one.ask)}" aria-label="${esc(t('write'))}"><button class="hand" aria-label="${esc(t('send'))}"><img src="{art}sun-point.webp" alt="" width="50" height="50"></button></div><div class="arms" aria-hidden="true">${ARMS.map(([c, x], i) => `<img class="arm" data-i="${i}" src="{art}${c}-play.webp" alt="" style="left:${x}%">`).join('')}</div></form></section>
${closing(t, langOf(cc))}${many(t, langOf(cc))}${film && w.film ? `<section class="film"><h2>${brk(w.film.h)}</h2><p>${esc(w.film.p)}</p><video controls playsinline muted loop preload="none" data-poster="${film}.webp" src="${film}.mp4" width="1280" height="720"></video></section>\n` : ''}
${papers ? teeth(papers, t, s.color) : ''}<section class="scene plan" id="plan"><div class="tell"><h2>${esc(t('l.t', { y: year }))}</h2><p>${esc(t('l.p'))}</p></div><div class="show" id="leave"></div></section>
${scene(w.one, said('you', w.one.ask) + said('meg', w.one.say) + acts(w.one.yes, w.one.no), 'one')}
${scene(w.two, said('you', w.two.ask) + `<div class="sheet">${w.two.rows.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}<div class="sum"><b>${esc(w.two.sum)}</b><span class="go">${esc(w.two.yes)}</span></div></div>`, 'two')}
${scene(w.three, said('you', w.three.ask) + `<div class="sheet">${w.three.slots.map(([a, b], i) => `<div class="${i ? '' : 'top1'}"><span><b>${esc(a)}</b><small>${esc(b)}</small></span></div>`).join('')}</div>` + said('meg', w.three.say), 'three')}
<section class="asks"><h2>${brk(w.first.h)}</h2><p>${esc(w.first.p)}</p><div class="card" aria-hidden="true">${hand('rose', 'raise', 92)}<div><b>${esc(w.first.title)}</b><p>${esc(w.first.line)}</p></div>${acts(w.first.yes, w.first.no)}</div></section>
<section class="play" id="play"><h2>${brk(w.game.h)}</h2><p>${esc(w.game.p)}</p><div id="game"></div></section>
<section class="firm" id="firm"><h2>${esc(t('bz.h'))}</h2><p>${esc(t('bz.p'))}</p><div class="three">${FIRM.map(([i, a, b]) => `<div><img src="{art}i-${i}.webp" alt="" width="64" height="64"><h3>${esc(t(a))}</h3><p>${esc(t(b))}</p></div>`).join('')}</div></section>
${w.price ? `<section class="price ${s.color}" id="start"><div class="inner"><h2>${brk(w.price.h)}</h2><p class="lead">${esc(w.price.p)}</p>${w.price.source ? `<p class="small">${esc(w.price.source)}</p>` : ''}
<div class="cost"><b id="month">${esc(price.month)}</b><span>${esc(w.price.per)}<small id="year">${esc(w.price.year.replace('{price}', price.year))}</small></span></div><div class="acts"><a class="go big" href="#say">${esc(w.cta)}</a>${links ? `<a class="alt big" href="{root}get/">${esc(t('b.getapp'))}</a>` : ''}</div><p class="small">${esc(w.price.tax)}</p></div></section>
` : ''}<section class="free"${w.price ? '' : ' id="start"'}><h2>${brk(w.free.h)}</h2><p>${esc(w.free.p)}</p>${repo ? `<a class="alt big" href="${esc(repo)}">${esc(w.free.cta)}</a>` : ''}</section>
<section class="ask">${w.q.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
</main>
<footer>${to('./legal/', w.foot.terms)}${to('./legal/#privacy', w.foot.privacy)}${repo ? `<a href="${esc(repo)}">${esc(w.foot.code)}</a>` : ''}</footer>`);
}
