import { ART, app, html, me, num, placeName, save, set, t, useApp, useEffect, useRef, useState } from './lib.js';
import { LEAST, deskOf, forRace, pack, script } from '../core/job.js';
import { doing } from '../core/doing.js';
import { find, ready } from '../core/jobs.js';
import { pageOf } from '../core/share.js';
import { pile } from '../core/shift.js';
import { dayKey } from '../core/today.js';
import { rtl } from '../core/tongue.js';
import { sleep } from '../core/util.js';
import { Noise } from './noise.js';
import { Pen, trade } from './pen.js';
import { badge, hand } from './picture.js';
import { Share } from './share.js';
import { Day, Shift, levelOf, todo } from './shift.js';
import { Win, calm } from './win.js';
/**
 * "Take my job." Five of them are done on real files with a red pencil, see pen.js. For any other you type it, a desk appears with a day of it, and Meg does the lot: once slowly, so that you can read what your day
 * looks like from outside, and once at the speed she really has. Then you send it to somebody who has that job.
 */
/** A word with a hyphen in it stays on one line. */
const tie = s => String(s).replace(/(\p{L})-(?=\p{L})/gu, '$1-\u2060');
const ARMS = ['sun', 'sky', 'rose', 'leaf'], frame = () => new Promise(ok => requestAnimationFrame(ok));

/** The badge everybody gets on their first day. It says what she is today. */
export const Badge = ({ job }) => html`<div class="badge"><i class="strap"></i><div class="card1"><i class="hole"></i><div class="who1"><img src=${`${ART}sun-raise.webp`} alt="" width="96" height="96" /><div><b>Meg</b><span>${t('jb.new')}</span></div></div><strong>${job}</strong></div></div>`;
const Small = ({ i }) => html`<div class="win busy"><div class="wt"></div><div class="in"></div><div class="who"><img src=${`${ART}${ARMS[i]}-point.webp`} alt="" /></div><div class="end"><img src=${`${ART}${ARMS[i]}-thumb.webp`} alt="" /></div></div>`;

/**
 * The stage. `ask` writes a day for a job nobody has prepared: ({ job, onText, signal }) => { text, id }. `given` is a desk somebody has
 * sent, `link` makes an address out of { id } or { code } if other people can open one, `onReal` leads to where Meg does the real thing.
 */
export function Job({ cc = pageOf(me().region ?? 'GB', me().lang), region = me().region ?? 'GB', ask, given = null, link, onReal, first = '', had = '', jobs: ones = null, big = 'h1' }) {
  useApp(); const box = useRef(), field = useRef(), R = useRef({}), lang = me().lang ?? 'en', day = dayKey(Date.now(), me().tz), [m, setM] = useState({ at: given ? 'sent' : 'idle', job: given?.job ?? '', done: 0 }), say = p => setM(o => ({ ...o, ...p })), [list, setList] = useState(ones ?? []), [race, setRace] = useState(null);
  useEffect(() => { if (ones) return; let on = true; ready(cc).then(l => { if (on) setList(l); }); return () => { on = false; }; }, [cc]);
  const fresh = jobs => { R.current.d?.end(); return R.current.d = new Day({ cc, day, region, lang, box: box.current, say, noise: R.current.noise, jobs }); };
  useEffect(() => { if (race) return; if (!R.current.d?.alive) fresh([]); if (first && !R.current.went) { R.current.went = true; go(first); } return () => { R.current.stop?.abort(); R.current.d?.end(); R.current.noise?.close(); R.current.noise = null; delete document.documentElement.dataset.busy; }; }, [cc, race]);
  // The hands at the edge tap along with what is typed, and as long as nobody types they show what one could.
  const arms = () => [...box.current?.querySelectorAll('.arm') ?? []], tap = () => { const l = arms(); let k; do k = Math.random() * 4 | 0; while (l.length > 1 && k === R.current.last); R.current.last = k; l[k]?.classList.add('hit'); setTimeout(() => l[k]?.classList.remove('hit'), 90); };
  useEffect(() => {
    if (m.at !== 'idle' || calm()) return; let on = true; const wait = ms => new Promise(ok => setTimeout(ok, ms)); (async () => { await wait(1600); for (let i = 0; on; i++) { const l = list.map(x => x.job), s = [...l.length ? l[i % l.length] : '']; if (!s.length) { await wait(700); continue; } for (let n = 1; n <= s.length && on; n++) { while (on && field.current?.value) await wait(400); if (!on || !field.current) return; field.current.placeholder = s.slice(0, n).join(''); tap(); await wait(75); } await wait(1900); for (let n = s.length - 1; n >= 0 && on; n -= 2) { if (field.current?.value) break; if (field.current) field.current.placeholder = s.slice(0, Math.max(0, n)).join(''); await wait(24); } if (on && field.current) field.current.placeholder = t('jb.ask'); await wait(700); } })(); return () => { on = false; };
  }, [m.at, list]);

  const go = async (job, desk = null, show = false) => {
    job = String(job ?? '').trim(); const r = R.current; if (!job && !desk) return field.current?.focus(); const five = desk ? -1 : trade(job); if (five >= 0) return say({ at: 'idle', job: '', bad: '', five, work: null, k: (m.k ?? 0) + 1 }); const work = desk || show ? null : await doing(job, lang, t).catch(() => null); if (work) { document.activeElement?.blur?.(); return say({ at: 'idle', job: '', bad: '', five: 0, work: { ...work, job: job.replace(/^\p{Ll}/u, c => c.toLocaleUpperCase(lang)) }, k: (m.k ?? 0) + 1 }); } r.stop?.abort(); const stop = r.stop = new AbortController(), alive = () => !stop.signal.aborted && r.d?.alive; r.noise ??= new Noise(); r.noise.wake(); r.noise.mute(app.hush); document.activeElement?.blur?.();
    say({ at: 'wait', job: desk?.job ?? job, done: 0, n: 0, todo: '', bad: '', far: false, end: '', pic: null, src: null, pass: false, wait: 0 }); await frame(); await frame(); const d = fresh([]); document.documentElement.dataset.busy = 'job'; box.current.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); d.hear('wake');
    desk ??= await find(job, lang, !ask, list); if (!alive()) return; let s = desk, jobs = desk ? deskOf(desk, d.w) : [], over = !!desk, news = () => {}; const more = () => new Promise(ok => { news = ok; });
    // The day is written while she is already at it: as soon as two things lie on the desk, she begins.
    if (!desk) (async () => { let text = '', id = ''; const take = (x, end) => { const o = script(x, job, end); if (o?.no) { s = o; return; } if (!o) return; const all = end ? deskOf(o, d.w) : deskOf(o, d.w).filter(j => !j.ask); s = o; jobs = end ? [...jobs, ...all.filter(j => !jobs.some(q => q.x?.say === j.x.say))] : all.length > jobs.length ? [...jobs, ...all.slice(jobs.length)] : jobs; }; try { if (ask) ({ text, id } = await ask({ job, signal: stop.signal, onText: x => { if (!alive()) return; take(x, false); news(); } }) ?? { text: '', id: '' }); if (text) take(text, true); if (s && id) s.id = id; } catch { /* then it is an ordinary day */ } const like = !s?.no && jobs.length < LEAST && ask ? await find(job, lang, true, list) : null; if (like) { jobs = [...jobs, ...deskOf(like, d.w)].slice(0, 7); s = like; } else if (!s?.no && jobs.length < LEAST) { jobs = [...jobs, ...pile(day).filter(j => !j.boss).map(j => { const level = levelOf(j, d.w); return { ...j, level: { ...level, say: todo(level) }, ask: j.job === 'bill' }; })].slice(0, 7); jobs.sort((a, b) => !!a.ask - !!b.ask); s = { job: s?.job || job, end: '', far: true }; } over = true; news(); })();
    const t0 = performance.now(), turn = setInterval(() => say({ wait: Math.floor((performance.now() - t0) / 1500) }), 500); while (alive() && !s?.no && !over && jobs.length < 2) await more(); if (desk) await sleep(calm() ? 60 : 900); clearInterval(turn); if (!alive()) return; if (s?.no) { delete document.documentElement.dataset.busy; return say({ at: 'idle', job: '', bad: t('jb.no') }); }
    say({ at: 'slow', job: s.job || job, far: !!s.far }); await frame(); await frame(); if (!alive()) return;
    // Once slowly.
    const x = d.win = new Win(box.current.querySelector('.job .win')); x.pace = 330; x.keys = 3; x.read = calm() ? 500 : 900; x.typed = () => d.hear('miss'); x.struck = () => d.hear('pop', x.k = (x.k ?? 0) + 1); x.popped = () => d.hear('spit'); let i = 0; for (;; i++) {
      while (alive() && !over && i >= jobs.length) await more(); if (!alive()) return; const j = jobs[i]; if (!j) break; const l = j.level; x.pace = l.steps.length > 3 ? 170 : 330; const img = box.current.querySelector('.job .who img'); if (img) img.src = `${ART}${ARMS[i % 4]}-point.webp`; x.who.style.transition = 'none'; x.who.style.transform = `translate(${x.root.clientWidth * .82}px,${x.root.clientHeight * .9}px)`; say({ todo: l.say, i, n: Math.max(jobs.length, over ? 0 : 8) });
      const yes = () => new Promise(ok => say({ ask: l.say, quote: j.x?.k === 'write' ? j.x.rows[0] : '', yes: () => { say({ ask: null, yes: null }); ok({ ok: true }); } })); let mark = 'stopped'; for (let k = 0; k < 3 && mark !== 'right' && alive(); k++) mark = await x.round(l, k || calm() ? 'calm' : j.kind, d.w, 'meg', alive, j.ask ? yes : null); if (!alive()) return; d.hear('stamp', i); say({ done: i + 1 }); await sleep(calm() ? 80 : 330); x.clear(); await d.away();
    }
    // And once the way she really is. Your yes from before still counts, it is the same message.
    say({ at: 'turn', end: s.end ?? '' }); await frame(); d.at = d.from; d.paint(true); d.hear('back'); await sleep(calm() ? 200 : 1150); if (!alive()) return; say({ at: 'fast' }); await frame(); await frame(); d.paint(true); await sleep(200); const out = await d.crew(jobs, { ask: false }); if (!alive()) return; const secs = d.secs, desk1 = { job: s.job || job, end: s.end ?? '', things: jobs.map(j => j.x).filter(Boolean) }; r.desk = desk1; r.jobs = jobs; d.hear('tada'); say({ at: 'end', n: jobs.length, secs, out }); delete document.documentElement.dataset.busy;
    say({ url: s.far || !link ? '' : link(s.id ? { id: s.id } : { code: await pack(desk1).catch(() => '') }) }); const pic = await badge({ job: desk1.job, tag: t('jb.new'), rows: jobs.map(j => j.level.say), got: got(jobs.length, secs), sky: getComputedStyle(box.current).getPropertyValue('--sky').trim(), dark: box.current.classList.contains('dark'), place: link ? link({}).replace(/^https?:\/\//, '').replace(/\/[^/]*\/[^/]*\/?$/, '') : placeName(region), rtl: rtl(lang), done: t('st.done') }).catch(() => null); if (alive() && pic) say({ pic, src: URL.createObjectURL(pic) });
  };
  const got = (n, s) => t('jb.got', { n: num(n), s: new Intl.NumberFormat(lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(s) }), words = m.at === 'end' ? t('jb.msg', { job: m.job, s: new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(m.secs) }) : '', back = () => { R.current.stop?.abort(); say({ at: 'idle', job: '', bad: '' }); fresh([]); setTimeout(() => field.current?.focus(), 40); }, mute = () => { app.hush = !app.hush; R.current.noise?.mute(app.hush); set({}); };
  const pass = () => { const f = m.pic && new File([m.pic], 'meg.png', { type: 'image/png' }); if (f && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) return hand(m.pic, 'meg.png', [words, m.url].filter(Boolean).join('\n'), save); say({ pass: true }); };
  if (race) return html`<div class="racing"><${Shift} cc=${cc} region=${region} desk=${race} name=${m.job} onMine=${() => setRace(null)} /></div>`;
  const waits = t('jb.wait').split('|'), H = big;
  return html`<div class="shiftbox"><div class=${`shift take is-${m.at}`} ref=${box}>
    <div class="sky" aria-hidden="true"><i class="orb"></i><i class="moon"></i></div>
    ${m.at === 'idle' ? html`<div class="front pens" key="front"><${Pen} key=${`${cc}${m.k ?? 0}`} cc=${cc} region=${region} first=${m.five ?? 0} work=${m.work} onDay=${name => go(name, null, true)} auto=${!m.k} link=${link ? (_, what) => link(what ? { what } : {}) : undefined} head=${html`<${H} class=${(list.head ?? t('jb.h')).length > 18 ? 'much' : ''}>${list.head ?? t('jb.h')}</${H}><p class="lead">${t('pn.p')}</p>`}
        foot=${() => html`<form class="what other" onSubmit=${e => { e.preventDefault(); go(field.current.value); }}><input ref=${field} name="job" defaultValue=${had} autocomplete="organization-title" enterkeyhint="go" maxlength="60" placeholder=${t('jb.ask')} aria-label=${t('jb.next')} onInput=${tap} /><button class="go">${t('jb.go')}</button></form>${m.bad && html`<p class="bad1" role="alert">${m.bad}</p>`}`} /></div>`
    : m.at === 'sent' ? html`<div class="front" key="sent"><p class="lead">${t('jb.from')}</p><${Badge} job=${m.job} /><button class="go big" onClick=${() => go(given.job, given)}>${t('jb.see')}</button><button class="txt" onClick=${back}>${t('jb.next')}</button></div>`
    : m.at === 'turn' ? html`<div class="front" key="turn"><h2>${t('jb.turn')}</h2></div>`
    : html`<div class="tell" key="tell">${m.at === 'end' ? html`${m.end && html`<h2>${tie(m.end)}</h2>`}<p class="got">${got(m.n, m.secs)}</p>${m.far && html`<p>${t('jb.far')}</p>`}
        <div class="row wrap"><button class="go big" onClick=${pass}>${t('jb.send')}</button><button class="alt big" onClick=${back}>${t('jb.next')}</button></div>${m.pass && html`<${Share} text=${words} url=${m.url} region=${region} main=${false} /><button class="alt" onClick=${() => save('meg.png', m.pic, 'image/png')}>${t('l.pic')}</button>`}
        ${forRace(R.current.jobs ?? []).length >= LEAST && html`<button class="txt" onClick=${() => { R.current.d?.end(); setRace(forRace(R.current.jobs)); }}>${t('jb.race')}</button>`}`
      : m.at === 'fast' ? html`<h2>${t('jb.turn')}</h2><div class="clk" role="timer"><b></b><small></small></div>`
      : html`<${Badge} job=${m.job} /><p class="cap" aria-live="polite">${m.at === 'wait' ? waits[(m.wait ?? 0) % waits.length] : t('jb.slow')}</p><div class="thumbs" aria-label=${m.n ? `${m.done}/${m.n}` : ''}>${Array.from({ length: m.done }, (_, i) => html`<img key=${i} src=${`${ART}${ARMS[i % 4]}-thumb.webp`} alt="" width="46" height="46" />`)}</div>`}</div>
    <div class="spot">${m.at === 'fast' ? html`<div class="four" aria-hidden="true" inert>${[0, 1, 2, 3].map(i => html`<${Small} key=${i} i=${i} />`)}</div>`
      : m.at === 'end' ? m.src && html`<button class="shot" onClick=${() => save('meg.png', m.pic, 'image/png')} aria-label=${t('l.pic')}><img src=${m.src} alt=${`${m.job}. ${got(m.n, m.secs)}`} width="1080" height="1350" /></button>`
      : html`<div class="stack"><i></i><i></i><i></i><div class=${`job ${m.at === 'wait' ? 'empty' : ''}`}>${m.at === 'wait' && html`<img class="drum" src=${`${ART}sun-rest.webp`} alt="" />`}<h3>${m.todo}</h3><div class="win solo" inert><div class="wt"></div><div class="in"></div><div class="who"><img src=${`${ART}sun-point.webp`} alt="" /></div></div></div></div>${m.ask && html`<div class="okay"><img src=${`${ART}sun-raise.webp`} alt="" width="84" height="84" /><small>${t('cl.one')}</small><b>${m.ask}</b>${m.quote && html`<p>${m.quote}</p>`}<button class="go big" onClick=${m.yes}>${t('yes')}</button></div>`}`}</div>`}
    ${!['idle', 'sent'].includes(m.at) && html`<button class="tool loud" aria-pressed=${!!app.hush} aria-label=${t(app.hush ? 'fi.sound' : 'fi.quiet')} onClick=${mute}><${Ear} off=${app.hush} /></button>`}</div>
    ${m.at === 'end' && onReal && !m.far && R.current.desk?.things.some(x => x.real) && html`<div class="which"><h3>${t('jb.real')}</h3><div class="starts">${R.current.desk.things.filter(x => x.real).map(x => html`<button type="button" class="alt" key=${x.say} onClick=${() => onReal({ text: x.real, job: m.job })}>${x.say}</button>`)}</div></div>`}</div>`;
}
const Ear = ({ off }) => html`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z" fill="currentColor" />${off ? html`<path d="m16 9.5 5 5m0-5-5 5" />` : html`<path d="M15.6 9a4.2 4.2 0 0 1 0 6M18.4 6.4a8 8 0 0 1 0 11.2" />`}</svg>`;
