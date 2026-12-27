import { Hand, Icon, act, all, api, app, changed, comma, go, hand, html, lead, load, me, onScreen, one, render, set, speakIn, status, t, team, toast, useApp, useEffect, useState, wear } from './lib.js';
import { Where, moveTo } from './place.js';
import { SignIn } from './signin.js';
import { langFor } from '../core/regions.js';
import { colorOf } from '../core/share.js';
import { Card, Chat } from './chat.js';
import { Made, MadeOne } from './made.js';
import { Hire, Mate, Routines, Settings, Tasks } from './views.js';
import { View } from './screen.js';
import { Play } from './play.js';
import { Friends } from './friends.js';
import { Progress } from './progress.js';
import { Find } from './find.js';
import { Ghost, LiveBar, PageScreen, tour } from './live.js';
import { hush, listen } from './voice.js';
import { Meeting } from './meeting.js';
import { Setup, TalkBar } from './talk.js';
import { JoinForm } from './call.js';
import { join, lend, pocket } from './inapp.js';
import { RingHost, close } from './ring.js';
import { home as homepage } from './share.js';
join();

const VIEWS = ['home', 'chat', 'tasks', 'made', 'routines', 'play', 'hire', 'hand', 'pen', 'friends', 'progress', 'settings'];
// "settings" is a word claude.ai keeps for itself in links, so ours is called "setup" there.
function route() { const [v0, ...r] = location.hash.slice(1).split('-'), v = v0 === 'setup' ? 'settings' : v0, id = r.join('-') || null; if (v === 'in') return set({ view: 'home', id: 'main', signin: { code: id?.toUpperCase() } }); if (!VIEWS.includes(v)) return set({ view: 'home', id: 'main' }); set({ view: v === 'chat' ? 'home' : v, id: v === 'home' ? 'main' : id, panel: null }); }
app.PageLinks = () => html`<div class="list">${Object.entries(app.apps).map(([n, a]) => { const l = all('links', l => l.name === n)[0]; return html`<div class="item" key=${n}><${Icon} n=${a.icon} size=${44} /><div><b>${n}</b><small>${l ? `${l.count} tools` : ''}</small></div>${l ? html`<button class="txt" onClick=${() => act('link', { op: 'drop', id: l.id })}>${t('remove')}</button>` : html`<button class="go" onClick=${() => act('link', { kind: n }).then(() => toast(t('done')))}>${t('connect')}</button>`}</div>`; })}</div>`;

/** Teammates without a label first, then one block for each label. */
const groups = l => { const by = new Map([['', []]]); for (const h of l) { const k = h.lead ? '' : h.label?.trim() ?? ''; by.has(k) ? by.get(k).push(h) : by.set(k, [h]); } return [...by].filter(([, x]) => x.length); };
function Nav() {
  const [more, setMore] = useState(false), needs = all('tasks', x => x.state === 'needs' || x.state === 'ready').length, item = (v, icon, n, id) => html`<button id=${`n-${v}`} class=${`nav ${app.view === v || v === 'home' && app.view === 'home' && app.id === 'main' ? 'on' : ''}`} aria-current=${app.view === v ? 'page' : undefined} onClick=${() => go(v, id)}><${Icon} n=${icon} size=${30} /><span class="lbl">${t(v)}</span>${n > 0 && html`<span class="n">${n}</span>`}</button>`;
  return html`<nav aria-label="Meg"><button class="brand" onClick=${() => go('home', 'main')}><img src="./art/logo.webp" width="42" height="42" alt="" /><span>meg</span></button>
    ${item('home', 'chat', 0, 'main')}${item('tasks', 'tasks', needs)}${item('made', 'made')}${item('routines', 'routine')}${item('play', 'pad')}${item('friends', 'friends', all('friends', f => f.state === 'wants').length)}${item('progress', 'grow')}
    <div class="mates">${me().paused ? html`<button class="mate pausedline" onClick=${() => act('pauseAll', { on: false })}><${Hand} h=${{ color: 'ink' }} as="raise" still size=${44} /><span><b>${t('f.paused')}</b><small>${t('f.resume')}</small></span></button>` : null}${groups(team(h => more || !h.hidden || h.now?.needs)).map(([label, l]) => html`${label && html`<span class="label dim small" key=${label}>${label}</span>`}${l.map(h => html`<button key=${h.id} class=${`mate ${app.view === 'home' && app.id === h.id || app.view === 'hand' && app.id === h.id ? 'on' : ''}`} onClick=${() => h.now?.threadId && app.id !== h.id && app.view === 'home' ? go('home', h.now.threadId === 'main' ? 'main' : h.id) : go('home', h.lead ? 'main' : h.id)} onDblClick=${() => go('hand', h.id)}><${Hand} h=${h} size=${44} /><span><b class="cut">${h.name}</b><small class="cut">${status(h)}</small></span></button>`)}`)}${all('hands', h => h.hidden).length > 0 && html`<button class="mate moreline" onClick=${() => setMore(!more)}><span><small>${t(more ? 'x.less' : 'x.hidden', { n: all('hands', h => h.hidden).length })}</small></span></button>`}${all('threads', x => x.kind === 'group' || x.via).map(g => html`<button key=${g.id} class=${`mate ${app.id === g.id ? 'on' : ''}`} onClick=${() => go('home', g.id)}><${Icon} n="chat" size=${36} /><span><b class="cut">${g.title}</b><small class="cut">${g.members.map(m => hand(m)?.name).filter(Boolean).join(comma())}</small></span></button>`)}<button class="mate" onClick=${() => go('hire')}><${Hand} h=${{ color: 'ink' }} as="raise" still size=${44} /><span><b>${t('hire')}</b></span></button></div>
    <div class="last">${(app.caps.page || app.caps.desktop) && html`<button id="n-live" class="nav wide" onClick=${() => goLive()}><${Icon} n="bolt" size=${30} /><span class="lbl">${t(app.caps.desktop ? 'livedesk' : 'livehere')}</span></button>`}${item('settings', 'gear', 0, null)}${app.caps.guest || app.caps.own ? html`<a class="nav wide" href=${app.caps.own ? '../get/' : `${app.caps.site}/get/`}><${Icon} n="screen" size=${30} /><span class="lbl">${t('b.getapp')}</span></a>` : app.caps.page && html`<claude-share></claude-share>`}</div></nav>`;
}
/** The team, for screens too narrow for the side list. */
const Strip = () => html`<div class="strip" role="navigation" aria-label=${t('hire')}>${team().map(h => html`<button key=${h.id} class=${app.id === h.id || h.lead && app.id === 'main' ? 'on' : ''} onClick=${() => go('home', h.lead ? 'main' : h.id)}><${Hand} h=${h} size=${40} /><span class="cut">${h.name}</span></button>`)}${all('threads', x => x.kind === 'group' || x.via).map(g => html`<button key=${g.id} class=${app.id === g.id ? 'on' : ''} onClick=${() => go('home', g.id)}><${Icon} n="chat" size=${40} /><span class="cut">${g.title}</span></button>`)}<button onClick=${() => go('hire')}><${Hand} h=${{ color: 'ink' }} as="raise" still size=${40} /><span class="cut">${t('hire')}</span></button></div>`;
async function goLive(talk) { if (app.live) { await act('live', { on: false }); return set({ live: null }); } await act('live', { on: true, handId: lead().id, threadId: 'main', page: !!app.caps.page, desk: !!app.caps.desktop }); set({ live: { ...(app.live ?? {}), handId: lead().id, threadId: 'main', page: !!app.caps.page, talk } }); }
app.goLive = goLive; app.tour = () => tour(go);

const SOLO = new URL(location.href).searchParams.has('bar'); if (SOLO) document.documentElement.dataset.bar = '1';
/** The red pen is only fetched when somebody opens it. */
const Red = () => { const [Page, put1] = useState(null); useEffect(() => { let on = true; import('./pen.js').then(m => { if (on) put1(() => m.RedPen); }); return () => { on = false; }; }, []); return Page ? html`<${Page} given=${app.paper} />` : null; };
function Root() {
  useApp(); if (SOLO) return me().id ? html`<${LiveBar} solo Card=${Card} /><div class="toasts" role="status" data-skip>${app.toasts.map(x => html`<div key=${x.id} class=${`toast ${x.kind}`}>${x.text}</div>`)}</div>` : null; if (!me().id) return html`<div class="hello"><div class="mid" style="align-self:center"><img src="./art/logo.webp" width="140" height="140" alt="" /></div></div>`; const v = app.view, side = app.panel && hand(app.panel) && app.caps.browser;
  return html`<div class=${`frame ${side ? 'side' : ''} ${app.live && !(app.live.desk && app.caps.desktop) ? 'live' : ''}`}><${Nav} /><main class=${v === 'pen' ? 'redpen' : v}>${v === 'home' && html`<${Strip} />`}${v === 'tasks' ? html`<${Tasks} />` : v === 'made' ? (app.id ? html`<${MadeOne} id=${app.id} />` : html`<${Made} />`) : v === 'routines' ? html`<${Routines} />` : v === 'play' ? html`<${Play} />` : v === 'pen' ? html`<${Red} key=${app.id} />` : v === 'hire' ? html`<${Hire} />` : v === 'hand' ? html`<${Mate} key=${app.id} id=${app.id} />` : v === 'friends' ? html`<${Friends} />` : v === 'progress' ? html`<${Progress} />` : v === 'settings' ? html`<${Settings} id=${app.id} />` : html`<${Chat} id=${app.id ?? 'main'} />`}</main>${side && html`<aside><${View} key=${app.panel} id=${app.panel} /></aside>`}</div>
    <${Find} /><${RingHost} ...${DOORS} /><${LiveBar} /><${Meeting} /><${TalkBar} /><${Setup} /><${Where} /><${SignIn} /><${JoinForm} /><${Ghost} /><div class="toasts" role="status" aria-live="polite" data-skip>${app.toasts.map(x => html`<div key=${x.id} class=${`toast ${x.kind}`}>${x.text}</div>`)}${!app.online && html`<div class="toast">${t('offline')}</div>`}</div>`;
}

/** What a fight leads to in here: Meg reads the photo while you are at it, and does the real thing when you say so. */
const read = {}; const DOORS = {
  link: code => { const u = homepage('hand/'); return u && `${u}${code ? `#${code}` : ''}`; }, get relay() { return me().relay || undefined; }, get color() { return colorOf(me().region ?? 'GB'); },
  async onRead(photo) { const { forMeg } = await import('./fight.js'); read.from = Date.now(); read.sent = act('send', { threadId: 'main', text: t('fi.read'), images: [forMeg(photo)] }).catch(() => { read.sent = null; }); },
  news() { const m = read.from && all('messages', m => m.threadId === 'main' && m.at >= read.from && m.from !== 'you' && (m.text || m.trouble)).sort((a, b) => b.at - a.at)[0]; return read.from ? html`<div class="card row"><${Hand} h=${lead()} as=${m && !m.live ? 'thumb' : 'point'} size=${52} /><p class="grow">${m?.text ? m.text.replace(/[#*_`]/g, '').slice(0, 220) + (m.text.length > 220 ? '…' : '') : t('working')}</p></div>` : null; },
  async onReal({ text, photo }) { close(); go('home', 'main'); if (photo && read.sent) return; const { forMeg } = await import('./fight.js'); await act('send', { threadId: 'main', text, ...(photo ? { images: [forMeg(photo)] } : {}) }).catch(() => {}); },
};
/** Something the website put aside for us, taken out once. */
const pocketed = k => { try { const v = sessionStorage.getItem(k) ?? localStorage.getItem(k); sessionStorage.removeItem(k); localStorage.removeItem(k); return v; } catch { return null; } };
/** What somebody has already said on the website is not asked again: she lives in the same country, speaks the same language, and starts on it. */
async function begun() { let f = globalThis.megFirst; delete globalThis.megFirst; if (!f) try { f = JSON.parse(pocketed('meg-first')); } catch { return; } if (!f?.text && !f?.in && !f?.at || !f.text && !f.at && all('messages', m => m.from === 'you').length) return; if (f.region && (f.region !== me().region || f.lang !== me().lang)) await moveTo(f.region, f.lang).catch(() => {}); if (/^[a-z]+(-[a-z0-9]+)?$/.test(f.at ?? '')) { location.hash = f.at; return; } go('home', 'main'); if (!f.text) return app.caps.claude ? toast(t('in.claude')) : null; const text = String(f.text).slice(0, 20000); await act(f.act === 'leave' ? 'leave' : 'send', { threadId: 'main', text, ...(Array.isArray(f.images) ? { images: f.images.slice(0, 4) } : {}) }).catch(() => set({ shared: { text } })); }

// Esc twice stops everything, from anywhere. Control or Command with a full stop does too.
let esc = 0; addEventListener('keydown', e => { if (e.key === 'Escape') { const n = Date.now(); if (n - esc < 1000) { act('stop', { all: true }); hush(); tour.on = false; esc = 0; } else esc = n; } if ((e.ctrlKey || e.metaKey) && e.key === '.') act('stop', { all: true }); if (e.ctrlKey && e.code === 'Space') { e.preventDefault(); goLive(true); } }, true);
addEventListener('hashchange', route);
/** What another app on this phone or computer has shared with her lies ready in the message box. It is never sent by itself. */
function handedIn() { const q = new URLSearchParams(location.search), l = ['title', 'text', 'url'].map(k => q.get(k)?.trim()).filter(Boolean); if (!l.length) return; history.replaceState(null, '', location.pathname + location.hash); set({ shared: { passed: l.filter((x, i) => !l.some((y, j) => j !== i && y.includes(x) && (y !== x || j < i))).join('\n').slice(0, 20000) } }); }
(async () => {
  await speakIn(navigator.language); render(html`<${Root} />`, document.getElementById('app'));
  const solo = pocket.on && pocket.alone, guest = !solo && document.documentElement.dataset.mode === 'guest' && !globalThis.claude?.use, paged = !solo && !guest && (globalThis.claude?.use || document.documentElement.dataset.mode === 'page' || !/^(localhost|127\.|\[::1\])/.test(location.hostname) && !(await fetch('./api/ping', { method: 'HEAD' }).then(r => r.status !== 404).catch(() => false)));
  if (solo) { const { start } = await import('./alone.js'); await start(); } else if (document.documentElement.dataset.mode === 'own') { const { start } = await import('./own.js'); await start(); } else if (guest) { const { start } = await import('./guest.js'); await start({ gift: () => pocketed('meg-gift') }); } else if (paged) { const { start } = await import('./page.js'); await start(); } else { const { connect } = await import('./net.js'); await connect(); }
  lend(); /* the first time, the browser knows better than the terminal which language you read */ if (me().guess) { const lang = langFor(me().region, navigator.language); await act('settings', { guess: false, lang }).catch(() => {}); }
  await speakIn(me().lang); let was = me().lang; let worn = ''; app.relang = () => { if (me().lang !== was) speakIn(was = me().lang); const l = me().look, k = JSON.stringify(l ?? {}); if (l && k !== worn) { worn = k; wear(l); } }; app.relang(); route(); if (!paged) handedIn(); const first = begun(); /* what you typed on the website is there from the first picture on */ await onScreen(); document.documentElement.dataset.ready = '1'; await first;
})().catch(e => { document.getElementById('app').textContent = e.message; console.error(e); });
export { PageScreen };
