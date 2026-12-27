import { api, app, comma, drawn, html, lines, me, num, set, t, toast, useApp, useEffect, useRef, useState } from './lib.js';
import { Fight, H, HZ, W, cell } from '../core/fight.js';
import { BIG, COLORS, Together, crowd, nameOf } from '../core/hands.js';
import { pageOf } from '../core/share.js';
import PAPERS from '../core/papers.js';
import { ART, Beast, art, mock, type } from './beast.js';
import { Film, canFilm, loadLogo, record } from './film.js';
import { Noise } from './noise.js';
import { Scene } from './scene.js';
import * as P from './photo.js';
import { Share } from './share.js';
/**
 * Give me a hand. You point your phone at a letter, it grows teeth, and you stamp it until it lies down. What is too big for one person
 * goes to friends: they get a link, or the phone itself, and their hands are in the fight and in the film with yours. Meanwhile Meg
 * reads the real letter, and what she says about it is waiting when you are done.
 */
export const papers = () => PAPERS[pageOf(me().region ?? 'GB', me().lang)] ?? PAPERS.gb;
/** Opens it over whatever is on the screen. what: { photo: a file }, { paper: a name }, { big: a name } or { friend: a Together }. */
export const fight = (what, more = {}) => { sound(); set({ ring: { what, ...more } }); };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, buzz = (...ms) => { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); }, frame = () => new Promise(ok => requestAnimationFrame(ok));
const secs = s => new Intl.NumberFormat(me().lang, { style: 'unit', unit: 'second', unitDisplay: 'short', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(s), pic = (c, p) => `${ART}${c}-${p}.webp`, stamps = () => ['paid', 'gone', 'sent', 'done'].map(k => t(`st.${k}`));
let noise = null; const sound = () => { noise ??= new Noise(); noise.wake(); noise.mute(app.hush); };
/** Everything it needs, asked for while the finger is still on its way. */
export const ready = () => Promise.all([art(), loadLogo(), document.fonts?.load('900 40px Gabarito').catch(() => {})]).then(type);

/** What there is to know about a photo: the sheet, out of focus, the room it lay in, and the tiny picture that may travel. */
async function shot(file) { const photo = await P.open(file), { sheet, q } = P.sheetOf(photo); return { photo, sheet: P.blurred(sheet, 9), room: P.roomOf(photo, q), q, tiny: P.tiny(sheet) }; }
/** The photo the way Meg gets it: whole and sharp. */
export const forMeg = photo => ({ mime: 'image/jpeg', data: photo.toDataURL('image/jpeg', .82).split(',')[1], thumb: drawn(photo, 260, .6) });
/** Where the sheet lies while the photo fills the stage. */
function lying({ photo, q }, beast, vw, vh) { const k = Math.max(vw / photo.width, vh / photo.height), p = q.map(([x, y]) => [x * photo.width * k + (vw - photo.width * k) / 2 - (vw - W) / 2, y * photo.height * k + (vh - photo.height * k) / 2 - (vh - H) / 2]); return { x: p.reduce((a, b) => a + b[0], 0) / 4, y: p.reduce((a, b) => a + b[1], 0) / 4, k: Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) / beast.w, r: Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]) }; }

/** One fight on one canvas, from the first look to the last stamp. */
class Bout {
  constructor(canvas, { o, make, auto, onEnd }) {
    Object.assign(this, { canvas, auto, onEnd, taps: [], acc: 0, prev: 0 }); this.f = new Fight(o); this.g = canvas.getContext('2d'); this.size(); this.s = make(this.vw, this.vh);
    this.s.hear = (k, n) => { noise?.play(k, n); if (k === 'stamp' || k === 'pop') buzz(9); if (k === 'big') buzz(22); if (k === 'bite') buzz(40, 30, 40); if (k === 'blow') buzz(0, 130, 60); };
    const on = this.on = { pointerdown: e => { if (e.button > 0) return; e.preventDefault(); noise?.wake(); this.finger = this.at(e); if (this.f.phase !== 'wake') this.taps.push(this.finger); }, pointermove: e => { this.finger = this.at(e); } }; for (const k in on) canvas.addEventListener(k, on[k]);
    this.key = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !/^(BUTTON|INPUT|TEXTAREA|A)$/.test(document.activeElement?.tagName)) { e.preventDefault(); const l = this.nearest(); this.taps.push([l.x + Math.sin(this.f.n) * 50, l.y + Math.cos(this.f.n * 3) * 60]); } }; this.sized = () => this.size(); addEventListener('keydown', this.key); addEventListener('resize', this.sized); this.raf = requestAnimationFrame(n => this.loop(n));
  }
  nearest() { const f = this.f; return f.foes.filter(x => x !== f.boss).sort((a, b) => a.z - b.z)[0] ?? f.boss; }
  size() { const r = this.canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.max(1, r.width), h = Math.max(1, r.height), k = Math.min(w / W, h / H); this.canvas.width = Math.round(w * d); this.canvas.height = Math.round(h * d); Object.assign(this, { k, d, vw: w / k, vh: h / k }); }
  at(e) { const r = this.canvas.getBoundingClientRect(); return [(e.clientX - r.x) / this.k - (this.vw - W) / 2, (e.clientY - r.y) / this.k - (this.vh - H) / 2]; }
  /** Meg: the nearest one first, twelve times a second. */
  meg() { const f = this.f; if (f.phase === 'wake' || f.n < (this.next ?? 0) || f.phase === 'hold' && f.since < .7) return; const l = this.nearest(); if (l !== f.boss || f.boss.away < .4) { this.taps.push([l.x + Math.sin(f.n * 7) * 36, l.y + Math.cos(f.n * 5) * 56]); this.next = f.n + HZ / 12; } }
  loop(now) {
    this.raf = requestAnimationFrame(n => this.loop(n)); const dt = this.prev ? Math.min(.1, (now - this.prev) / 1000) : 0, { f, s } = this; this.prev = now; this.acc += dt;
    while (this.acc >= 1 / HZ) { this.acc -= 1 / HZ; if (!f.over) { if (this.auto) this.meg(); s.react(f.tick(this.taps.splice(0, 3).map(p => cell(...p))), f); if (f.phase !== this.was) { this.was = f.phase; if (f.phase === 'small' || f.phase === 'boss' && !noise?.loop) noise?.beat(true); if (f.phase === 'hold') noise?.beat(false); } } s.step(1 / HZ); }
    const d = this.d * this.k; this.g.setTransform(d, 0, 0, d, 0, 0); s.draw(this.g, f, { vw: this.vw, vh: this.vh, finger: this.finger }); if (f.over && !this.told && (f.turn ? (this.rest = (this.rest ?? 0) + dt) > .7 : s.done)) { this.told = true; noise?.beat(false); this.onEnd(f); }
  }
  end() { noise?.beat(false); cancelAnimationFrame(this.raf); for (const k in this.on) this.canvas.removeEventListener(k, this.on[k]); removeEventListener('keydown', this.key); removeEventListener('resize', this.sized); }
}

/** The letter while nobody is at it: it breathes, looks around and roars now and then. */
function Alive({ make, onTap }) {
  const ref = useRef(); useEffect(() => { let on = true, prev = 0, acc = 0; ready().then(() => { if (!on || !ref.current) return; const s = make(), g = ref.current.getContext('2d'); let f; const fresh = () => { f = new Fight({ seed: 5, turn: true }); f.phase = 'boss'; }; fresh(); const loop = time => { if (!on) return; acc += prev ? Math.min(.1, (time - prev) / 1000) : 0; prev = time; while (acc >= 1 / HZ) { acc -= 1 / HZ; f.tick(); f.foes = [f.boss]; s.step(1 / HZ); if (f.since > 14) fresh(); } g.setTransform(1, 0, 0, 1, 0, 0); s.draw(g, f, { hud: false }); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }); return () => { on = false; }; }, []);
  return html`<canvas ref=${ref} class="reel" width=${W} height=${H} onClick=${onTap}></canvas>`;
}

/** The big one you are in the middle of. It waits on this device until it lies down. */
const KEEP = 'meg-hands'; export const kept = () => { try { return Together.load(JSON.parse(localStorage.getItem(KEEP))); } catch { return null; } };
const keep = g => { try { g && !g.state.done ? localStorage.setItem(KEEP, JSON.stringify(g.save())) : localStorage.removeItem(KEEP); } catch { /* a private window */ } };

/**
 * color: of the stage. link: makes an address for a friend, nothing if nobody else could open one. relay: where the post box is.
 * onRead: Meg gets the photo as soon as there is one. onReal: she starts on the real thing. news: what she has to say about it by now.
 */
export function Ring({ what, color = 'sky', cc = pageOf(me().region ?? 'GB', me().lang), onClose, onReal, onRead, news, link, relay }) {
  useApp(); const live = useRef(), reel = useRef(), pick = useRef(), r = useRef({}).current, [at, setAt] = useState('load'), [res, setRes] = useState(null), [film, setFilm] = useState(null), [now, setNow] = useState(what), [group, setGroup] = useState(what.friend ?? null), [name, setName] = useState(nameOf(me().name)), [asks, setAsks] = useState(false), [, again] = useState(0);
  const mine = papers(), st = group?.state, title = st?.title ?? now.big ?? now.paper ?? null, first = () => nameOf((r.name ?? me().name ?? '').split(' ')[0]), url = (link?.('') ?? '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  /** A fresh stage with a fresh letter on it: once for the fight, once more for every time the film runs. */
  const stage = (o, { look, people, big, name: n, many }) => (vw = W, vh = H) => { const beast = new Beast(look?.sheet ?? mock(n ?? t('fi.letter'))); return new Scene({ beast, big: big && !look?.sheet, color, still: calm(), people, many, photo: look?.room ?? null, hole: look?.photo ? lying(look, beast, vw, vh) : null, say: { stamps: stamps(), now: t('fi.now'), title: n } }); };
  const play = async (w, { auto = false, g = null } = {}) => {
    r.film?.stop(); r.bout?.end(); setNow(w); setGroup(g); setRes(null); setAt('load'); let look = null; await ready(); if (r.gone) return;
    if (w.photo) { try { look = r.look?.file === w.photo ? r.look : { ...await shot(w.photo), file: w.photo }; } catch { toast(t('fi.nopic'), 'bad'); return onClose(); } if (r.look !== look) { r.look = look; onRead?.(look.photo); } } else if (g?.state?.tiny) look = { sheet: P.grown(g.state.tiny) }; if (r.gone) return;
    const turn = !!(g || w.big), big = turn && !look, o = { seed: Math.random() * 2 ** 31 | 0, turn }, people = turn ? [{ name: '', color: COLORS[(g?.state.hands.length ?? 0) % COLORS.length] }] : null; r.make = stage(o, { look, people, big, name: g?.state.title ?? w.big ?? w.paper }); r.o = o; r.color = people?.[0].color; setAt('fight'); await frame(); await frame(); if (r.gone) return;
    r.bout = new Bout(live.current, { o, make: r.make, auto, onEnd: f => { r.log = f.log; const v = { ...f.result, meg: auto }; setRes(v); r.bout.end(); if (!turn) { setAt('end'); roll({ big: secs(v.secs), small: w.paper ?? '', stamp: stamps()[3], head: w.paper }); } else if (r.name || me().name) signed(r.name ?? me().name, g, w); else setAt('name'); } });
  };
  /** The film runs once from start to end. While it runs it is written down, so by the time you have seen it, it can be sent. */
  const roll = say => {
    r.film?.stop(); setFilm(null); let on = true, prev = 0, rec = null; r.say = say; r.film = { stop: () => { if (on) { on = false; rec?.stop(); } } }; const { make, o, log } = r;
    frame().then(frame).then(() => { const c = reel.current; if (!on || !c) return; const F = new Film({ o, log, noise, make: () => Object.assign(make(), { hear: (k, n) => noise?.play(k, n) }), say: { under: first() ? t('fi.vsn', { name: first() }) : t('fi.vs'), url, ...say, head: say.head ?? t('fi.letter') } }), g = c.getContext('2d'); try { rec = canFilm() ? record(c, noise) : null; } catch { rec = null; }
      const loop = time => { if (!on) return; F.run(prev ? (time - prev) / 1000 : 0); prev = time; F.draw(g); if (!F.done) return requestAnimationFrame(loop); on = false; if (rec) rec.stop().then(f => { if (!r.gone) setFilm(f); }); else c.toBlob(b => b && setFilm(new File([b], 'meg.png', { type: 'image/png' }))); }; requestAnimationFrame(loop); });
  };
  /** Under a name the turn counts. For a big one of your own this is where it becomes something others can join. */
  const signed = async (who, g = group, w = now) => {
    const n = r.name = nameOf(who) || t('you'), own = !g; g ??= await Together.begin({ title: w.big, from: n, place: cc, hp: BIG }, { relay }); r.own = own || r.own; r.sent = await g.add({ name: n, color: r.color, seed: r.o.seed, log: r.log }); if (r.own) keep(g); setGroup(g); setName(''); const h = g.state.hands.at(-1); if (g.state.done) return finale(g); setAt('group'); roll({ under: t('fi.vsn', { name: n }), big: num(h?.n ?? 0), small: t('fi.left', { n: num(g.state.left) }), head: g.state.title });
  };
  /** Everybody at once. */
  const finale = g => {
    const { hands, title: head, tiny } = g.state, l = crowd(hands), o = { seed: hands[0].seed, hp: l.length + 40, sway: 60, straight: true, secs: 8 }, f = new Fight(o), all = num(hands.reduce((s, h) => s + h.n, 0)); let i = 0, from = null;
    while (!f.over && f.n < HZ * 40) { const taps = []; if (f.phase === 'boss') { from ??= f.n; while (i < l.length && l[i].at <= f.n - from) { taps.push([f.boss.x + l[i].dx, f.boss.y + l[i].dy, l[i].who]); i++; } } if (f.phase === 'hold' && f.since > 1.1) taps.push([f.boss.x, f.boss.y, hands.length - 1]); f.tick(taps); }
    keep(null); r.o = o; r.log = f.log; r.make = stage(o, { look: tiny ? { sheet: P.grown(tiny) } : null, people: hands.map(({ name: n, color: c }) => ({ name: n, color: c })), big: !tiny, name: head, many: true }); setAt('won'); roll({ head, under: t('fi.vsall', { n: num(hands.length) }), big: all, small: hands.slice(0, 6).map(h => h.name).join(comma()), stamp: stamps()[3] });
  };
  useEffect(() => {
    const g = what.friend; if (g) g.look().catch(() => {}).then(() => { if (r.gone) return; const s = g.state; if (!s) return setAt('lost'); if (what.own) r.own = true; if (s.done) return ready().then(() => finale(g)); if (what.own) { setAt('group'); ready().then(() => { const h = s.hands.at(-1); if (!h) return; r.o = { seed: h.seed, turn: true }; r.log = h.log; r.make = stage(r.o, { look: s.tiny ? { sheet: P.grown(s.tiny) } : null, people: [{ name: h.name, color: h.color }], big: !s.tiny, name: s.title }); roll({ under: t('fi.vsn', { name: h.name }), big: num(h.n), small: t('fi.left', { n: num(s.left) }), head: s.title }); }); } else setAt('hello'); }); else play(what);
    const root = document.documentElement, esc = e => { if (e.key === 'Escape') onClose(); }; root.classList.add('ringing'); addEventListener('keydown', esc); return () => { r.gone = true; r.bout?.end(); r.film?.stop(); noise?.beat(false); root.classList.remove('ringing'); removeEventListener('keydown', esc); };
  }, []);
  /* the hands of others come in by themselves */
  useEffect(() => { if (at !== 'group' || !group) return; const id = setInterval(() => group.look().then(x => { if (!x || r.gone) return; if (r.own) keep(group); buzz(20); again(n => n + 1); if (group.state.done) finale(group); }).catch(() => {}), 5000); return () => clearInterval(id); }, [at, group]);

  const send = async () => { if (!film) return toast(t('fi.wait')); const text = [title && `${title} ${r.say?.under ?? ''}`.trim(), url && link('')].filter(Boolean).join('\n'); if (navigator.canShare?.({ files: [film] })) return navigator.share({ files: [film], text }).catch(() => {}); if (api.download) return api.download(film.name, film); const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(film), download: film.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60e3); };
  const btn = (kind, label, onClick, icon) => html`<button type="button" class=${kind} onClick=${onClick}>${icon && html`<img src=${pic('i', icon)} width="30" height="30" alt="" />`}${label}</button>`, own = (kind, label = 'fi.own') => btn(kind, t(label), () => pick.current.click(), 'file'), filmed = kind => html`<button type="button" class=${kind} aria-busy=${!film} onClick=${send}>${t('fi.film')}</button>`;
  const real = kind => onReal && btn(kind, t(now.photo && onRead ? 'fi.see' : 'fi.real'), () => onReal(now.photo ? { text: t('fi.read'), photo: r.look?.photo } : { text: t('fi.do', { paper: title }) }));
  const row = (...l) => html`<div class="row wrap">${l}</div>`, left = st && html`<div class="hp" role="img" aria-label=${t('fi.left', { n: num(st.left) })}><i style=${{ width: `${st.left / st.hp * 100}%` }}></i></div>`, hands = st?.hands.length > 0 && html`<div class="crowd">${st.hands.map(h => html`<span key=${h.id} style=${`--h: var(--${h.color})`}><img src=${pic(h.color, 'thumb')} alt="" width="40" height="40" /><b class="cut">${h.name}</b><small>${num(h.n)}</small></span>`)}</div>`;
  const address = group && link?.(group.link(relay)), back = group && r.sent && !r.sent.sent && !r.own && link?.(`back.${r.sent.code}`), pass = () => { r.name = null; play({ big: st.title }, { g: group }); };
  const give = () => { sound(); play({ big: st.title }, { g: group }); }, look = g => g.state.tiny ? { sheet: P.grown(g.state.tiny) } : null;
  const tell = { lost: () => html`<h2>${lines(t('fi.lost'))}</h2>${row(own('go'))}`,
    hello: () => html`<h2>${lines(t('fi.needs', { name: st.from }))}</h2><p>${t('fi.teeth', { paper: st.title })}</p>${left}${hands}${row(btn('go big', t('fi.give'), give))}`,
    name: () => html`<h2>${lines(t('fi.took', { n: num(res?.hits ?? 0) }))}</h2><form class="row" onSubmit=${e => { e.preventDefault(); signed(e.currentTarget.elements[0].value); }}><input class="grow" value=${name} maxlength="14" autocomplete="given-name" placeholder=${t('fi.name')} aria-label=${t('fi.name')} onInput=${e => setName(e.target.value)} /><button class="go">${t('done')}</button></form>`,
    group: () => html`<h2>${lines(t('fi.left', { n: num(st.left) }))}</h2>${left}${hands}${r.own ? html`<p>${t('fi.toobig')}</p>${address && html`<${Ask} ask=${mine.ask} title=${st.title} url=${address} />`}${row(btn(address ? 'alt' : 'go', t('fi.phone'), pass), filmed('alt'))}` : html`<p>${r.sent?.sent === false ? t('fi.back', { name: st.from }) : t('fi.sent', { name: st.from })}</p>${back && html`<${Share} text="" url=${back} />`}${row(own(back ? 'alt' : 'go', 'fi.yours'), filmed('alt'))}${address && !back && (asks ? html`<${Ask} ask=${mine.ask} title=${st.title} url=${address} />` : row(btn('txt', t('fi.more'), () => setAsks(true))))}`}`,
    won: () => html`<h2>${lines(t('fi.won', { n: num(st.hands.length) }))}</h2>${hands}${row(filmed('go'), real('alt'), own('alt', 'fi.yours'))}`,
    end: () => html`<h2>${lines(t(res?.meg ? 'fi.meg' : 'fi.done', { s: secs(res?.secs ?? 0) }))}</h2>${now.photo && html`<p>${t(onRead ? 'fi.unread' : 'fi.private')}</p>`}${now.photo && news?.()}${row(now.photo ? real('go') : own('go'), filmed('alt'))}${row(!now.photo && real('txt'), btn('txt', t('fi.big', { paper: mine.big }), () => play({ big: mine.big })), now.photo && own('txt'), btn('txt', t('p.again'), () => play(now)), !res?.meg && btn('txt', t('fi.let'), () => play(now, { auto: true })))}` }[at];
  return html`<div class=${`ring ${tell ? 'over' : ''}`} role="dialog" aria-modal="true" aria-label=${t('fi.t')} data-skip style=${`--c: var(--${color})`}><canvas ref=${live} class="live" hidden=${!!tell}></canvas>
    ${tell && html`<div class=${`after ${['end', 'group', 'won', 'hello'].includes(at) ? '' : 'plain'}`}>${at === 'hello' && html`<${Alive} make=${stage({}, { look: look(group), big: !st.tiny, name: st.title })} onTap=${give} />`}${['end', 'group', 'won'].includes(at) && html`<canvas ref=${reel} class="reel" width=${W} height=${H} onClick=${() => film && roll(r.say)}></canvas>`}<div class="told">${tell()}</div></div>`}
    <input ref=${pick} type="file" accept="image/*" capture="environment" hidden onChange=${e => { const f = e.target.files[0]; e.target.value = ''; if (f) { sound(); r.own = false; play({ photo: f }); } }} />
    <div class="rim"><button type="button" class="tool loud" aria-label=${t(app.hush ? 'fi.sound' : 'fi.quiet')} title=${t(app.hush ? 'fi.sound' : 'fi.quiet')} aria-pressed=${!!app.hush} onClick=${() => { app.hush = !app.hush; noise?.mute(app.hush); again(n => n + 1); }}>${Loud(app.hush)}</button><button type="button" class="tool" aria-label=${t('close')} title=${t('close')} onClick=${onClose}>${Cross}</button></div></div>`;
}
const Cross = html`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>`, Loud = off => html`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.6L12 18.500V5.500L7.600 9.500z" fill="currentColor" />${off ? html`<path d="M16 9.500l5 5M21 9.500l-5 5" />` : html`<path d="M15.800 9a4.200 4.200 0 0 1 0 6M18.600 6.500a8 8 0 0 1 0 11" />`}</svg>`;
/** The question to a friend, in the words people there would use, ready to change. */
function Ask({ ask, title, url }) { const l = ask.map(x => x.replace('{paper}', title)), [text, setText] = useState(l[0]); return html`<div class="stack asking"><div class="chips">${l.map((x, i) => html`<button type="button" key=${i} class=${x === text ? 'on' : ''} aria-pressed=${x === text} onClick=${() => setText(x)}>${t(`p.${['friend', 'family', 'group'][i]}`)}</button>`)}</div><textarea rows="4" value=${text} aria-label=${t('fi.askfor')} onInput=${e => setText(e.target.value)}></textarea><${Share} text=${text} url=${url} /></div>`; }
/** Where it opens, once on every page. `more` are the ways out that this page has. */
export function RingHost(more) { useApp(); const o = app.ring; return o && html`<${Ring} key=${o.key ??= {}} ...${more} ...${o} onClose=${() => set({ ring: null })} />`; }
