import { ART, app, comma, html, me, placeName, save, set, t, useApp, useEffect, useRef, useState } from './lib.js';
import PAPERS from '../core/papers.js';
import { level } from '../core/desks.js';
import { pageOf } from '../core/share.js';
import SHIFTS from '../core/shifts.js';
import { MIDNIGHT, RATE, WRONG, asked, clock, pack, pile, sky, sun, verdict } from '../core/shift.js';
import { dayKey } from '../core/today.js';
import { rtl } from '../core/tongue.js';
import { sleep } from '../core/util.js';
import { Noise } from './noise.js';
import { evening, hand } from './picture.js';
import { Share } from './share.js';
import { Win, calm, words } from './win.js';
/**
 * A day at the office against the clock. You get a desk with seven small jobs and the sky moves on while you click. Meg gets the same
 * desk and works on it with the code that does your jobs by heart, four windows at a time, on the same clock. Nothing here is a film.
 */
const ARMS = ['sun', 'sky', 'rose', 'leaf'], KEY = 'meg.shift', frame = () => new Promise(ok => requestAnimationFrame(ok)), buzz = (...ms) => { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); };
/** The earliest you got out today, kept in this browser. */
const best = day => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s?.day === day ? s.out : null; } catch { return null; } }, keep = (day, out) => { try { const old = best(day); localStorage.setItem(KEY, JSON.stringify({ day, out: old == null ? out : Math.min(old, out) })); } catch { /* a private window */ } };
/** The words on the desk: the ones every window has, and the ones only this day has. */
export function deskWords(cc) {
  const w = words(), cut = k => t(`cl.${k}`).split('|'), [read, got, agree] = cut('ticks'), [about, sure, sorry] = cut('meet'), p = cut('pops'), [bill, room, sign, file, tidy, meet] = cut('titles');
  return { ...w, bill, room, sign, file, tidy, meet, stamp: t('cl.stamp'), stamped: t('st.done'), read, got, agree, files: cut('files'), about, sure, sorry, ad: t('cl.ad'), pops: [[p[0], p[1]], [p[2], p[3]], [p[4], p[5]]], fail: t('cl.wrong'), paper: PAPERS[cc]?.papers[0] ?? '' };
}
const ORDER = ['bill', 'room', 'sign', 'file', 'tidy', 'meet', 'stamp'];
/** What is to be done in a window, in a few words. */
export function todo(d) { if (d.say) return d.say; const x = d.job === 'bill' ? d.rows.find(r => r.id === d.eg[0]).cells.slice(1).join(comma()) : d.job === 'room' ? d.eg[0] : d.job === 'tidy' ? d.eg.join(comma()) : ''; return (t('cl.todo').split('|')[ORDER.indexOf(d.job)] ?? '').replace('{x}', x); }
export const levelOf = (j, w) => { if (j.level) return j.level; const d = level(j.job, j.seed, j.job === 'sign' ? { ...w, sign: t('cl.sign') } : w); return { ...d, title: j.job === 'sign' ? w.sign : j.job === 'stamp' ? w.paper : d.title }; };

/** The clock, the sky and whoever is at the desk. The page around it only shows what it says. */
export class Day {
  constructor({ cc, day, region, lang, box, say, noise, jobs }) { const s = SHIFTS[cc] ?? SHIFTS.eu; Object.assign(this, { cc, s, day, region, lang, box, say, noise, w: deskWords(cc), jobs: jobs ?? pile(day), from: s.at[0] * 60, till: s.at[1] * 60, at: s.at[0] * 60, on: false, alive: true }); this.tick = this.tick.bind(this); this.paint(true); this.raf = requestAnimationFrame(this.tick); }
  hear(k, n) { this.noise?.play(k, n); }
  tick(now) {
    if (!this.alive) return; this.raf = requestAnimationFrame(this.tick); const dt = Math.min(.25, (now - (this.prev ?? now)) / 1000); this.prev = now; if (!this.on) return;
    const was = this.at; this.at = Math.min(MIDNIGHT, was + dt * RATE); this.secs += dt; if (was < this.till && this.at >= this.till && this.who === 'you') { this.hear('bell'); this.say({ over: true }); } this.paint(); if (this.at >= MIDNIGHT && this.who === 'you') this.give?.('mid');
  }
  /** The clock on the wall and the light outside. */
  paint(first) {
    const c = clock(this.at, this.lang), s = sun(this.region, this.day, this.at), l = sky(s.up), box = this.box, q = k => box.querySelector(k), text = `${c.main}|${c.half}`; if (text !== this.shown || first) { this.shown = text; const b = q('.clk'); if (b) { b.querySelector('b').textContent = c.main; const h = b.querySelector('small'); h.textContent = c.half; b.classList.toggle('first', c.first); } }
    box.style.setProperty('--sky', l.color); box.classList.toggle('dark', l.dark); const o = q('.orb'); if (o) { o.style.left = `${8 + Math.max(-.04, Math.min(1.04, s.x)) * 84}%`; o.style.top = `${100 - Math.max(-22, Math.min(56, s.up)) / 64 * 100}%`; o.classList.toggle('low', s.up < 7); } q('.moon')?.classList.toggle('up', s.up < -4);
  }
  /** Back to another hour, and the sky with it. */
  async turn(to, ms = 900) { const from = this.at, t0 = performance.now(); if (calm()) ms = 1; for (;;) { const k = Math.min(1, (performance.now() - t0) / ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; this.at = from + (to - from) * e; this.paint(); if (k >= 1 || !this.alive) break; await frame(); } }
  /** Your turn: one window after the other, until the desk is empty or you have had enough. */
  async work() {
    this.who = 'you'; this.secs = 0; this.at = this.from; this.slips = 0; this.did = 0; let left = [...this.jobs]; const x = this.win = new Win(this.box.querySelector('.win')); x.mine = true; x.popped = () => this.hear('spit'); x.struck = () => { this.hear('stamp', this.did); buzz(9); };
    while (left.length && this.alive) {
      if (this.handed) return { out: this.at, left, how: 'meg' }; const j = left[0], d = levelOf(j, this.w), kind = calm() && /moving|shift/.test(j.kind) ? 'calm' : j.kind; this.say({ todo: j.boss ? this.s.boss : todo(d), boss: !!j.boss, left: left.length }); if (j.boss) { x.clear(); x.in.replaceChildren(); x.bar.textContent = ''; this.hear('wake'); await sleep(1250); if (!this.alive) return null; if (this.handed) return { out: this.at, left, how: 'meg' }; this.say({ todo: todo(d) }); }
      const right = JSON.parse(d.real[0].post), how = await new Promise(ok => { this.give = ok; x.heard = s => { if (!s.trap && JSON.stringify(JSON.parse(s.post)) === JSON.stringify(right)) { ok('done'); return true; } this.at = Math.min(MIDNIGHT, this.at + WRONG); this.slips++; this.hear('miss'); buzz(30); this.box.classList.remove('slip'); void this.box.offsetWidth; this.box.classList.add('slip'); return false; }; x.open(d, kind, this.w); this.box.querySelector('.job h3')?.focus({ preventScroll: true }); this.on = true; }); this.on = false; this.give = null; x.heard = null; if (!this.alive) return null;
      if (how !== 'done') { x.clear(); return { out: this.at, left, how }; } left.shift(); this.hear('stamp', this.did++); buzz(9); await sleep(90); x.clear(); await this.away();
    } return { out: this.at, left: [], how: 'done' };
  }
  /** A finished window goes off the desk, and the next one comes up from under it. */
  async away() { const c = this.box.querySelector('.job'); if (!c || calm()) return; const end = getComputedStyle(c).direction === 'rtl' ? -1 : 1; await c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${end * 70}%, -26%) rotate(${end * 16}deg)`, opacity: 0 }], { duration: 190, easing: 'cubic-bezier(.5,0,.9,.5)' }).finished.catch(() => {}); c.animate([{ transform: 'translateY(10px) scale(.95)' }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,1.5,.4,1)' }); }
  /** Her turn. Four hands take the next job from the same pile as soon as they are free. What goes out in your name waits for your yes. */
  async crew(list, { ask = true } = {}) {
    this.who = 'meg'; this.secs = 0; const jobs = [...list], own = jobs.findIndex(j => j.ask), [last] = jobs.splice(own >= 0 ? own : jobs[0]?.level ? jobs.length - 1 : asked(jobs), 1), wins = [...this.box.querySelectorAll('.four .win')], done = this.done = []; let n = 0; this.on = true;
    const one = async (x, root, j, ask) => { const d = levelOf(j, this.w); root.classList.add('busy'); root.classList.remove('gone'); let mark = 'stopped'; for (let k = 0; k < 3 && mark !== 'right' && this.alive; k++) mark = await x.round(d, k ? 'calm' : j.kind, this.w, 'meg', () => this.alive, ask && (() => ask(d))); if (!this.alive) return; done.push(j.job); this.hear('stamp', n++); x.clear(); const e = root.querySelector('.end'); e.classList.add('on'); await sleep(calm() ? 300 : 130); e.classList.remove('on'); root.classList.remove('busy'); root.classList.add('gone'); };
    const xs = wins.map(root => { const x = new Win(root); x.struck = () => this.hear('pop', n); return x; }); try {
      await Promise.all(xs.map(async (x, i) => { await sleep(i * 40); while (jobs.length && this.alive) await one(x, wins[i], jobs.shift()); }));
      const yes = d => new Promise(ok => { this.on = false; this.say({ ask: todo(d), yes: () => { this.say({ ask: null, yes: null }); this.on = true; ok({ ok: true }); } }); }); if (this.alive) await one(xs[0], wins[0], last, ask ? yes : null);
    } catch (e) { if (this.alive) throw e; } this.on = false; return this.at;
  }
  end() { this.alive = false; this.on = false; cancelAnimationFrame(this.raf); this.win?.clear(); this.give?.('over'); }
}

const Small = ({ i }) => html`<div class="win busy"><div class="wt"></div><div class="in"></div><div class="who"><img src=${`${ART}${ARMS[i]}-point.webp`} alt="" /></div><div class="end"><img src=${`${ART}${ARMS[i]}-thumb.webp`} alt="" /></div></div>`;
/**
 * The stage. `friend` is the day and the time somebody else got out, `onMine` leads to where you give her a job of your own, `link`
 * makes an address with the same desk in it, if there is one other people can open. `go` starts at once, for whoever pressed before this was here.
 */
export function Shift({ cc = pageOf(me().region ?? 'GB', me().lang), region = me().region ?? 'GB', friend = null, onMine, link, go = false, desk = null, name = '' }) {
  useApp(); const thing = `${ART}t-${cc.split('-')[0]}.webp`, box = useRef(), R = useRef({}), [day] = useState(() => friend?.day ?? dayKey(Date.now(), me().tz)), s = SHIFTS[cc] ?? SHIFTS.eu, lang = me().lang ?? 'en', [m, setM] = useState({ at: 'idle', left: 7 }), say = part => setM(o => ({ ...o, ...part })), at = x => clock(x, lang).text;
  const fresh = () => { R.current.d?.end(); return R.current.d = new Day({ cc, day, region, lang, box: box.current, say, noise: R.current.noise, jobs: desk ?? undefined }); };
  useEffect(() => { fresh(); preview(); if (go) begin(); return () => { R.current.d?.end(); R.current.noise?.close(); R.current.noise = null; delete document.documentElement.dataset.busy; }; }, [cc, day, lang]);
  /** The first job lies there already, for whoever looks before they start. */
  const preview = () => { const d = R.current.d, root = box.current.querySelector('.job .win'); if (!root) return; const j = d.jobs[0], l = levelOf(j, d.w); new Win(root).open(l, 'calm', d.w); say({ todo: todo(l) }); };
  const begin = async () => {
    const r = R.current; r.noise ??= new Noise(); r.noise.wake(); r.noise.mute(app.hush); say({ at: 'work', left: 7, over: false, boss: false, out: null, meg: null, how: null, ask: null, pass: false, pic: null }); await frame(); await frame(); const d = fresh(); document.documentElement.dataset.busy = 'shift'; box.current.scrollIntoView({ block: box.current.clientWidth > 820 ? 'center' : 'start', behavior: calm() ? 'auto' : 'smooth' }); d.hear('wake');
    const mine = await d.work(); if (!mine || !d.alive) return; const all = mine.how === 'done'; if (all) { keep(day, mine.out); say({ at: 'out', out: mine.out }); await frame(); d.paint(true); d.hear(mine.out <= d.till ? 'tada' : 'roar'); await sleep(2300); if (!d.alive) return; d.hear('back'); say({ at: 'turn' }); await d.turn(d.from); }
    const early = !all && !d.did && mine.out - d.from < 90; say({ at: 'meg', out: all ? mine.out : null, how: all ? 'done' : early ? 'early' : mine.how }); await frame(); await frame(); d.paint(true); await sleep(all ? 250 : 120); if (!d.alive) return;
    const meg = await d.crew(all ? d.jobs : mine.left); if (!d.alive) return; if (!all) keep(day, meg); d.hear('tada'); say({ at: 'end', meg }); delete document.documentElement.dataset.busy; if (box.current.clientWidth <= 820) { await frame(); box.current?.scrollIntoView({ block: 'start', behavior: 'auto' }); } const pic = await picture(all ? mine.out : meg, all ? meg : null).catch(() => null); if (d.alive && pic) say({ pic, src: URL.createObjectURL(pic) });
  };
  const picture = (out, meg) => { const c = clock(out, lang), g = meg == null ? null : clock(meg, lang), u = sun(region, day, out), l = sky(u.up); return evening({ ask: s.h, time: c.main, half: c.half, first: c.first, line: s[verdict(out, s.at[1])], sky: l.color, dark: l.dark, sun: u, moon: u.up < -4, meg: g?.main ?? '', megHalf: g?.half ?? '', place: link ? link('').replace(/^https?:\/\//, '').replace(/\/[^/]*\/?$/, '') : placeName(region), date: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(Date.parse(`${day}T12:00:00Z`)), rtl: rtl(lang), thing }); };
  const take = () => { const d = R.current.d; d.handed = true; d.give?.('meg'); }, mute = () => { app.hush = !app.hush; R.current.noise?.mute(app.hush); set({}); }, all = m.how === 'done', off = all ? m.out : m.meg, v = m.at === 'end' ? verdict(off, s.at[1]) : m.at === 'out' ? verdict(m.out, s.at[1]) : null, words = m.at === 'end' ? s.say.replace('{t}', at(off)) : '', url = m.at === 'end' && link ? link(pack(day, off)) : '';
  const pass = () => { const f = m.pic && new File([m.pic], 'meg.png', { type: 'image/png' }); if (f && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) return hand(m.pic, 'meg.png', [words, url].filter(Boolean).join('\n'), save); say({ pass: true }); };
  const line = m.at === 'idle' ? friend ? t('cl.friend', { t: at(friend.out) }) : s.h : m.at === 'work' ? s.over : m.at === 'out' || m.at === 'end' ? s[v] : t(m.at === 'turn' || all ? 'cl.now' : m.how === 'mid' ? 'cl.mid' : 'cl.rest');
  return html`<div class="shiftbox"><div class=${`shift is-${m.at}`} ref=${box}>
    <div class="sky" aria-hidden="true"><i class="orb"></i><i class="moon"></i></div>
    <div class="tell"><h2 class=${m.at === 'work' && !m.over ? 'none' : ''} aria-live="polite">${line}</h2>
      ${m.at === 'end' ? html`<div class="times" key="times">${all && html`<div><span class="nm">${t('you')}</span><b>${at(m.out)}</b></div>`}<div><span class="nm">${all ? 'Meg' : t('you')}</span><b>${at(m.meg)}</b></div></div><p>${t(m.how === 'early' ? 'cl.found' : 'cl.tip')}</p>
        <div class="row wrap"><button class="go big" onClick=${onMine}>${t('cl.yours')}</button>${!m.pass && html`<button class="alt big" onClick=${pass}>${t('cl.pass')}</button>`}</div>${m.pass && html`<${Share} text=${words} url=${url} region=${region} main=${false} /><button class="alt" onClick=${() => save('meg.png', m.pic, 'image/png')}>${t('l.pic')}</button>`}<div class="row wrap again"><button class="txt" onClick=${begin}>${t('cl.same')}</button><span>${t('cl.new')}</span></div>`
      : html`<div class="punch" key="punch"><div class="clk" role="timer"><b></b><small></small></div>${m.at === 'idle' ? html`<button class="go big" onClick=${begin}>${t('cl.in')}</button>` : m.at === 'work' ? html`<button class="alt big meg" onClick=${take}><img src=${`${ART}sun-raise.webp`} alt="" width="46" height="46" />${t('cl.meg')}</button>` : ''}</div>${m.at === 'idle' && !desk && html`<p>${friend ? s.h : t('cl.p')}</p>`}`}</div>
    <div class="spot">${m.at === 'meg' ? html`<div class="four" aria-hidden="true" inert>${[0, 1, 2, 3].map(i => html`<${Small} key=${i} i=${i} />`)}</div>${m.ask && html`<div class="okay"><img src=${`${ART}sun-raise.webp`} alt="" width="84" height="84" /><small>${t('cl.one')}</small><b>${m.ask}</b><button class="go big" onClick=${m.yes}>${t('yes')}</button></div>`}`
      : m.at === 'idle' || m.at === 'work' ? html`<div class="stack" onClick=${m.at === 'idle' ? begin : null}>${[3, 2, 1].map(i => html`<i key=${i} class=${m.left > i ? '' : 'none'}></i>`)}<div class=${`job ${m.boss ? 'boss' : ''}`}><h3 tabindex="-1">${m.todo}</h3><div class="win solo" inert=${m.at === 'idle'}><div class="wt"></div><div class="in"></div><div class="who"></div></div></div></div>`
      : m.at === 'end' && m.src ? html`<button class="shot" onClick=${() => save('meg.png', m.pic, 'image/png')} aria-label=${t('l.pic')}><img src=${m.src} alt=${`${at(off)}. ${s[v]}`} width="1080" height="1350" /></button>` : ''}</div>
    <img class="thing" src=${thing} alt="" />
    ${m.at !== 'idle' && html`<button class="tool loud" aria-pressed=${!!app.hush} aria-label=${t(app.hush ? 'fi.sound' : 'fi.quiet')} onClick=${mute}><${Ear} off=${app.hush} /></button>`}</div></div>`;
}
const Ear = ({ off }) => html`<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />${off ? html`<path d="m16 9.5 5 5m0-5-5 5" />` : html`<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" />`}</svg>`;
