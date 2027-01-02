/* ==========================================================================
   pages.js, every page of the live build.

   One rule runs through all of it: what is on the screen came from a seller.
   Hotels are priced by the supplier the moment they are asked for; anything
   not on sale here is handed to a real seller with the search filled in.
   ========================================================================== */

import { $$, esc, addDays, diffDays, todayISO } from '../core/util.js';
import { cash, day, field, goodDates, heading, join, moment, mount, people, said, searchBar, sellersHTML, short, skeletonRows, span, testNote, trouble } from './kit.js';
import { flightTicketHTML, giveBack } from './flights.js';
import { getSearch, setSearch, getLastGuest, rememberGuest } from '../core/store.js';
import { go } from '../core/router.js';
import { mountSearchWidget, searchWidgetHTML } from '../ui/searchWidget.js';
import { encRooms, decRooms } from '../ui/rooms.js';
import { toast, confirmDialog } from '../ui/overlays.js';
import { getDest } from '../data/geo.js';
import { call, keep, kept, keptOf, onSale } from '../core/live.js';
import { airfieldLabel, airfieldOf, isoOf } from './airports.js';
import { cityOf } from './places.js';
import { sellers } from './sellers.js';
import { lang, w } from './words.js';

/* ------------------------------------------------------------------- home */
export async function renderLiveHome(root) {
  root.innerHTML = `<section class="hero" data-hero><div class="hero-inner page">
      <h1 class="hero-title">${esc(w().title)}</h1>
      ${searchWidgetHTML({ tab: 'stays' })}
    </div></section>
    <div class="page live-home" data-after></div>`;
  mountSearchWidget(root);
  const sale = await onSale(); const after = root.querySelector('[data-after]');
  if (!after?.isConnected) return;
  after.innerHTML = `${sale.hotels === 'test' ? testNote() : ''}${await tripsHTML({ few: true })}<section class="live-way"><h2>${esc(w().way)}</h2><ol>${w().steps.map(([t, x, href], i) => `<li><a class="card hoverable" href="${href}" data-track="trip_way_${i + 1}"><span class="live-no">${i + 1}</span><b>${esc(t)}</b><span class="small muted">${esc(x)}</span></a></li>`).join('')}</ol></section>`;
  wireTrips(after);
}

/* ------------------------------------------------------------- the search */
/** What the address bar asks for, in one shape, and remembered by the search bar. */
function stayOf(q) {
  const was = getSearch('stays'), ok = goodDates(q.checkin, q.checkout);
  const rooms = q.rooms ? decRooms(q.rooms) : was.rooms;
  const s = { dest: q.q || was.dest, destId: q.dest || was.destId, checkin: ok ? q.checkin : was.checkin, checkout: ok ? q.checkout : was.checkout, rooms: rooms?.length ? rooms : [{ adults: 2, children: [] }] };
  setSearch('stays', { ...s, flexible: null });
  return s;
}
const placeBody = (s) => { const d = getDest(s.destId), c = cityOf(s.destId); return s.destId?.startsWith('g:') ? { place: s.destId.slice(2) } : c ? { city: c.city, country: isoOf(c.country) } : d ? { lat: d.lat, lng: d.lng } : null; };
const stayQuery = (s) => `dest=${encodeURIComponent(s.destId)}&q=${encodeURIComponent(s.dest)}&checkin=${s.checkin}&checkout=${s.checkout}&rooms=${encRooms(s.rooms)}`;
const askOf = (s, kind) => { const d = getDest(s.destId); return { kind, to: s.dest, start: s.checkin, end: s.checkout, adults: s.rooms.reduce((n, r) => n + r.adults, 0), children: s.rooms.flatMap((r) => r.children), rooms: s.rooms.length, lang: lang(), ...(d ? { lat: d.lat, lng: d.lng } : {}) }; };
const stayLine = (s) => join([span(s.checkin, s.checkout), w().nights(diffDays(s.checkin, s.checkout)), w().travelers(people(s.rooms)), s.rooms.length > 1 ? w().rooms(s.rooms.length) : '']);

const priceHTML = (o) => `<div class="price-now">${esc(cash(o.total, o.currency))}</div>
  <div class="small muted">${esc(w().total(o.nights))}</div>
  ${o.nights > 1 ? `<div class="small muted">${esc(w().nightly(cash(Math.round(o.total / o.nights), o.currency)))}</div>` : ''}
  ${o.desk.length ? `<div class="xs muted">${esc(w().desk(cash(Math.round(o.desk.reduce((n, x) => n + x.amount, 0) * 100) / 100, o.desk[0].currency)))}</div>` : ''}`;
const termsHTML = (o) => (o.until ? `<div class="refund">${esc(w().free(moment(o.until)))}</div>` : `<div class="small muted">${esc(w().norefund)}</div>`);

const hotelHTML = (h, s) => `<article class="card hoverable rcard live-hotel">
  <a class="live-ph" href="#/hotel/${esc(h.id)}?${esc(stayQuery(s))}" tabindex="-1" aria-hidden="true">${h.photo ? `<img src="${esc(h.photo)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : `<span class="small muted">${esc(w().photo)}</span>`}</a>
  <div class="rcard-mid">
    <a class="rcard-name" href="#/hotel/${esc(h.id)}?${esc(stayQuery(s))}">${esc(h.name)}</a>
    <div class="small muted">${esc(h.address)}</div>
    <div class="small muted">${esc(join([h.stars ? w().stars(h.stars) : '', h.rating ? w().rating(h.rating) : '']))}</div>
    ${termsHTML(h.best)}
    <div class="small muted">${esc(join([h.best.room, h.best.board]))}</div>
  </div>
  <div class="rcard-right">${priceHTML(h.best)}<a class="btn btn-secondary btn-sm" href="#/hotel/${esc(h.id)}?${esc(stayQuery(s))}">${esc(w().see)}</a></div>
</article>`;

export async function renderLiveStays(root, { query }) {
  const s = stayOf(query), homes = query.homes === '1', place = short(s.dest), out = sellers(askOf(s, homes ? 'homes' : 'stays'));
  root.innerHTML = `${searchBar(homes ? 'homes' : 'stays')}<div class="page live-page">${heading(homes ? w().homes(place) : w().stays(place), stayLine(s))}<div data-here></div><div data-out></div></div>`;
  mount(root, homes ? 'homes' : 'stays');
  const here = root.querySelector('[data-here]'), away = root.querySelector('[data-out]'), sale = homes ? { hotels: null } : await onSale();
  if (!here.isConnected) return;
  const at = placeBody(s), ours = sale.hotels && at;
  // sold here for real, nobody else is offered. Test rooms can't be slept in, so beside those the real sellers stay
  const others_ = () => { away.innerHTML = sellersHTML(out, { title: ours ? w().also : w().on, quiet: !!ours }); };
  if (sale.hotels !== 'live' || !at) others_();
  if (!ours) return;
  let all = [], sort = 'price', free = false;
  const draw = () => {
    const list = all.filter((h) => !free || h.best.until).sort((a, b) => (sort === 'rating' ? (b.rating || 0) - (a.rating || 0) || a.best.total - b.best.total : a.best.total - b.best.total));
    here.innerHTML = `${sale.hotels === 'test' ? testNote() : ''}<div class="live-tools"><b>${esc(w().found(list.length))}</b>
      <label class="cb"><input type="checkbox" data-free ${free ? 'checked' : ''}><span class="cb-box"></span><span>${esc(w().freeOnly)}</span></label>
      <label class="live-sort"><span class="small muted">${esc(w().sort)}</span><select class="input" data-sort><option value="price">${esc(w().byPrice)}</option><option value="rating" ${sort === 'rating' ? 'selected' : ''}>${esc(w().byRating)}</option></select></label></div>
      <div class="res-list">${list.map((h) => hotelHTML(h, s)).join('')}</div>`;
    here.querySelector('[data-free]').addEventListener('change', (e) => { free = e.target.checked; draw(); });
    here.querySelector('[data-sort]').addEventListener('change', (e) => { sort = e.target.value; draw(); });
  };
  const load = async () => {
    here.innerHTML = `<p class="muted live-wait" role="status">${esc(w().finding)}</p>${skeletonRows(4)}`;
    try {
      const r = await call('hotels', { ...at, from: s.checkin, to: s.checkout, rooms: s.rooms });
      if (!here.isConnected) return;
      all = r.hotels;
      if (all.length) draw(); else { here.innerHTML = `<div class="empty live-empty"><h3>${esc(w().none)}</h3><p class="muted">${esc(w().noneHint)}</p></div>`; others_(); }
    } catch (e) { if (!here.isConnected) return; here.innerHTML = trouble(e); others_(); here.querySelector('[data-retry]')?.addEventListener('click', load); }
  };
  await load();
}

/* --------------------------------------------------------------- one hotel */
const roomHTML = (o, i, main) => `<li class="card live-room"><div class="grow"><b>${esc(o.room)}</b><div class="small muted">${esc(join([o.board, o.sleeps ? w().sleeps(o.sleeps) : '']))}</div>${termsHTML(o)}</div>
  <div class="rcard-right">${priceHTML(o)}<button class="btn ${main ? 'btn-primary' : 'btn-secondary'} btn-sm" data-room="${i}">${esc(w().choose)}</button></div></li>`;
let chosen = null;   // the room being booked: an offer is far too long for an address

export async function renderLiveHotel(root, { query, params }) {
  const s = stayOf(query);
  root.innerHTML = `${searchBar('stays')}<div class="page live-page" data-hotel><p class="muted live-wait" role="status">${esc(w().finding)}</p>${skeletonRows(2)}</div>`;
  mount(root, 'stays'); const box = root.querySelector('[data-hotel]');
  const load = async () => {
    try {
      const r = await call('hotel', { id: params.id, from: s.checkin, to: s.checkout, rooms: s.rooms }); if (!box.isConnected) return;
      const h = r.hotel || { name: '', photos: [], has: [], about: '', address: '' };
      box.innerHTML = `${r.test ? testNote() : ''}<div class="res-hd"><div><h1>${esc(h.name)}</h1><p class="muted mt-4">${esc(join([h.address, h.stars ? w().stars(h.stars) : '', h.rating ? w().rating(h.rating) : '']))}</p></div></div>
        ${h.photos.length ? `<div class="live-gallery" data-n="${Math.min(5, h.photos.length)}">${h.photos.slice(0, 5).map((p, i) => `<img src="${esc(p)}" alt="${i ? '' : esc(h.name)}" ${i ? 'loading="lazy"' : ''} decoding="async" referrerpolicy="no-referrer">`).join('')}</div>` : ''}
        <h2>${esc(w().rooms_)}</h2><p class="muted">${esc(stayLine(s))}</p>
        ${r.rooms.length ? `<ul class="live-rooms">${r.rooms.map((o, i) => roomHTML(o, i, i === 0)).join('')}</ul>` : `<div class="empty live-empty"><h3>${esc(w().gone)}</h3><p class="muted">${esc(w().noneHint)}</p></div>`}
        ${h.about ? `<h2>${esc(w().about)}</h2><p class="live-about">${esc(h.about)}</p>` : ''}
        ${h.has.length ? `<h2>${esc(w().has)}</h2><ul class="live-has">${h.has.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${h.checkin || h.checkout ? `<p class="muted">${esc(join([h.checkin ? `${w().checkin} ${h.checkin}` : '', h.checkout ? `${w().checkout} ${h.checkout}` : '']))}</p>` : ''}
        ${h.notes ? `<p class="small muted live-about">${esc(h.notes)}</p>` : ''}`;
      $$('[data-room]', box).forEach((b) => b.addEventListener('click', () => { chosen = { stay: s, id: params.id, hotel: { name: h.name, address: h.address, photo: h.photos[0] || null, lat: h.lat, lng: h.lng }, offer: r.rooms[+b.dataset.room], test: r.test }; go('/book'); }));
    } catch (e) { if (!box.isConnected) return; box.innerHTML = trouble(e); box.querySelector('[data-retry]')?.addEventListener('click', load); }
  };
  await load();
}

/* ---------------------------------------------------------------- booking */
const script = (src) => new Promise((ok, no) => { if (window.LiteAPIPayment) { ok(); return; } const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(Object.assign(new Error('script'), { code: 'script' })); document.head.append(s); });
const summaryHTML = (c) => `<aside class="card live-sum">${c.hotel.photo ? `<img src="${esc(c.hotel.photo)}" alt="" referrerpolicy="no-referrer">` : ''}<div><b>${esc(c.hotel.name)}</b><p class="small muted">${esc(c.hotel.address)}</p><p class="small">${esc(stayLine(c.stay))}</p><p class="small">${esc(join([c.offer.room, c.offer.board]))}</p>${termsHTML(c.offer)}<div class="live-sum-p" data-price>${priceHTML(c.offer)}</div></div></aside>`;

export async function renderLiveBook(root) {
  const c = chosen; if (!c) { go('/', { replace: true }); return; }
  const g = getLastGuest() || {}, rooms = c.stay.rooms.length;
  root.innerHTML = `<div class="page live-page" data-private>${c.test ? testNote() : ''}<div class="live-two"><div data-step>
      <h1>${esc(w().who)}</h1><p class="muted mt-4">${esc(w().whoHint)}</p>
      <form class="live-form" novalidate>
        ${Array.from({ length: rooms }, (_, i) => `${rooms > 1 ? `<h2>${esc(w().room(i + 1))}</h2>` : ''}<div class="live-row">${field(`first${i}`, w().first, i ? '' : g.first, `autocomplete="${i ? 'off' : 'given-name'}" maxlength="60"${i ? ` placeholder="${esc(w().same)}"` : ''}`)}${field(`last${i}`, w().last, i ? '' : g.last, `autocomplete="${i ? 'off' : 'family-name'}" maxlength="60"`)}</div>`).join('')}
        ${field('email', w().email, g.email, 'type="email" autocomplete="email" maxlength="120"')}<p class="small muted">${esc(w().emailHint)}</p>
        <p class="live-err" role="alert" hidden></p>
        <button class="btn btn-primary btn-lg" type="submit">${esc(w().pay)}</button>
      </form></div>${summaryHTML(c)}</div></div>`;
  const step = root.querySelector('[data-step]'), form = step.querySelector('form'), err = step.querySelector('.live-err'), button = form.querySelector('button');
  const wrong = (e) => { err.textContent = said(e); err.hidden = false; button.disabled = false; button.textContent = w().pay; };
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault(); err.hidden = true;
    const v = (id) => form.elements[id].value.trim(), holder = { first: v('first0'), last: v('last0') }, email = v('email');
    const bad = !holder.first ? 'first0' : !holder.last ? 'last0' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'email' : '';
    if (bad) { wrong({ code: 'bad' }); form.elements[bad].focus(); return; }
    const guests = Array.from({ length: rooms }, (_, i) => (v(`first${i}`) && v(`last${i}`) ? { first: v(`first${i}`), last: v(`last${i}`) } : holder));
    rememberGuest({ first: holder.first, last: holder.last, email }); button.disabled = true; button.textContent = w().holding;
    try {
      const held = await call('hold', { id: c.id, offer: c.offer.offer, from: c.stay.checkin, to: c.stay.checkout, rooms: c.stay.rooms, hotel: c.hotel, shown: { total: c.offer.total, room: c.offer.room, board: c.offer.board }, people: { holder, guests, email }, lang: lang() }, { ms: 45000 });
      keep({ code: held.code, token: held.token, name: c.hotel.name, from: c.stay.checkin, to: c.stay.checkout });
      const now = { ...c.offer, total: held.total, currency: held.currency, until: held.until, desk: held.desk };
      root.querySelector('.live-sum').outerHTML = summaryHTML({ ...c, offer: now });
      const pay = async () => {
        step.innerHTML = `<h1>${esc(w().payTitle)}</h1><p class="muted mt-4">${esc(w().merchant)}</p><div id="live-pay" class="live-pay"></div><p class="live-err" role="alert" hidden></p>`;
        try { await script('https://payment-wrapper.liteapi.travel/dist/liteAPIPayment.js?v=a1'); new window.LiteAPIPayment({ publicKey: held.pay.key, appearance: { theme: 'flat' }, options: { business: { name: 'Placetta' } }, targetElement: '#live-pay', secretKey: held.pay.secret, returnUrl: `${location.origin}${location.pathname}?booked=${held.code}` }).handlePayment(); }
        catch (e) { const p = step.querySelector('.live-err'); p.textContent = said(e.code ? e : { code: 'script' }); p.hidden = false; }
      };
      // a price that moved is said out loud, and nothing goes on until they say yes to it
      if (!held.changed || held.total < c.offer.total) { await pay(); return; }
      step.innerHTML = `<h1>${esc(w().changed(cash(held.total, held.currency), cash(c.offer.total, c.offer.currency)))}</h1><div class="live-acts"><button class="btn btn-primary" data-yes>${esc(w().accept(cash(held.total, held.currency)))}</button><button class="btn btn-secondary" data-no>${esc(w().another)}</button></div>`;
      step.querySelector('[data-yes]').addEventListener('click', pay); step.querySelector('[data-no]').addEventListener('click', () => history.back());
    } catch (e) { wrong(e); }
  });
}

/* ----------------------------------------------------------- what is booked */
const ticketHTML = (b) => { if (b.kind === 'flight') return flightTicketHTML(b); const s = b.stay, p = b.price; return `<article class="card live-ticket" data-state="${esc(b.state)}">${b.hotel.photo ? `<img src="${esc(b.hotel.photo)}" alt="" referrerpolicy="no-referrer">` : ''}<div class="live-ticket-in">
  <h2>${esc(b.hotel.name)}</h2><p class="muted">${esc(b.hotel.address || '')}</p>
  <dl><div><dt>${esc(w().checkin)}</dt><dd>${esc(day(s.from, true))}</dd></div><div><dt>${esc(w().checkout)}</dt><dd>${esc(day(s.to, true))}</dd></div><div><dt>${esc(w().code)}</dt><dd class="live-code">${esc(b.code)}</dd></div>${b.hotelCode ? `<div><dt>${esc(w().hotelCode)}</dt><dd>${esc(b.hotelCode)}</dd></div>` : ''}<div><dt>${esc(w().paid)}</dt><dd>${esc(cash(p.total, p.currency))}</dd></div></dl>
  <p class="small muted">${esc(join([s.room, s.board, ...(b.guests || []).map((g) => `${g.first} ${g.last}`).filter((x, i, a) => a.indexOf(x) === i)]))}</p>
  ${b.state === 'booked' ? termsHTML({ until: s.until }) : ''}${(p.desk || []).map((x) => `<p class="small muted">${esc(w().desk(`${cash(x.amount, x.currency)}, ${x.what}`))}</p>`).join('')}</div></article>`; };

export async function renderLiveBooked(root, { params }) {
  const mine = keptOf(params.code); if (!mine) { go('/trips', { replace: true }); return; }
  const say = (title, hint, acts = '') => { root.innerHTML = `<div class="page live-page live-done" data-private><h1>${esc(title)}</h1><p class="muted mt-4">${esc(hint)}</p>${acts}</div>`; };
  let looks = 0;
  const look = async () => {
    const air = mine.kind === 'flight' ? w().fly : null;
    if (!looks) { say(air ? air.confirming : w().confirming, w().confirmingHint); root.querySelector('.live-done').setAttribute('role', 'status'); }
    let b; try { b = await call('finish', { code: mine.code, token: mine.token }, { ms: 70000 }); } catch (e) { say(said(e), '', `<div class="live-acts"><button class="btn btn-primary" data-again>${esc(w().retry)}</button></div>`); root.querySelector('[data-again]').addEventListener('click', () => { looks = 0; void look(); }); return; }
    if (!location.hash.includes(mine.code)) return;
    if (b.state === 'booking' && looks++ < 30) { setTimeout(look, 4000); return; }
    if (b.state === 'booked') {
      say(air ? air.booked : w().booked, w().bookedHint(getLastGuest()?.email || w().email), `${b.live ? '' : testNote()}${ticketHTML(b)}<div class="live-acts"><button class="btn btn-primary" data-copy>${esc(w().copy)}</button><a class="btn btn-secondary" href="#/trips">${esc(w().trips)}</a></div>`);
      root.querySelector('[data-copy]').addEventListener('click', () => { void navigator.clipboard?.writeText(b.code).then(() => toast(w().copied), () => undefined); }); return;
    }
    const unpaid = b.state === 'held'; say(unpaid ? w().unpaid : air ? air.failed : w().failed, unpaid ? w().unpaidHint : air ? air.failedHint : w().failedHint, `<div class="live-acts"><button class="btn btn-primary" data-again>${esc(w().again)}</button><a class="btn btn-secondary" href="#/${air ? 'flights' : ''}">${esc(air ? air.another : w().another)}</a></div>`);
    root.querySelector('[data-again]').addEventListener('click', () => { if (unpaid && air) { go('/fly'); return; } if (unpaid && chosen) { go('/book'); return; } looks = 0; void look(); });
  };
  await look();
}

async function tripsHTML({ few = false } = {}) {
  const list = kept().slice(0, few ? 2 : 20); if (!list.length) return '';
  const all = (await Promise.all(list.map((k) => call('booking', { code: k.code, token: k.token }, { ms: 9000 }).catch(() => null)))).filter((b) => b && b.state !== 'held');
  return all.length ? `<section class="live-trips"><h2>${esc(w().trips)}</h2>${all.map(tripHTML).join('')}</section>` : '';
}
const tripHTML = (b) => `<div class="live-trip" data-trip="${esc(b.code)}"><p class="live-st" data-state="${esc(b.state)}">${esc(w().state[b.state] || b.state)}${b.live ? '' : `<span class="small muted">${esc(w().test)}</span>`}</p>${ticketHTML(b)}${b.state === 'booked' ? `<button class="link-btn" data-cancel="${esc(b.code)}" data-kind="${esc(b.kind || 'hotel')}" data-until="${esc(b.stay.until || '')}">${esc(b.kind === 'flight' ? w().fly.give : w().cancel)}</button>` : b.state === 'cancelled' && returned(b.note || '') ? `<p class="small muted">${esc(returned(b.note))}</p>` : ''}</div>`;
/** What came back, and to where: the card, or the airline's own credit. */
const returned = (note) => { const m = /^(refund|refund due|credit) ([A-Z]{3}) ([\d.]+)$/.exec(note); return m ? (m[1] === 'credit' ? w().fly.credit : w().back_)(cash(+m[3], m[2])) : ''; };
const proofs = new Map();   // found by code and email: nothing is kept in the browser for those
function wireTrips(root) {
  $$('[data-cancel]', root).forEach((btn) => btn.addEventListener('click', async () => {
    const code = btn.dataset.cancel, until = btn.dataset.until, free = until && Date.parse(until) > Date.now();
    if (btn.dataset.kind === 'flight') { const proof = { code, ...(proofs.get(code) || { token: keptOf(code)?.token }) }, b = await giveBack(proof, btn); if (b) { const at = btn.closest('[data-trip]'); at.outerHTML = tripHTML(b); } return; }
    const yes = await confirmDialog({ title: w().cancel, message: free ? w().cancelFree(moment(until)) : w().cancelNo, confirmText: w().cancelSure, cancelText: w().cancelKeep, danger: true }); if (!yes) return;
    btn.disabled = true; try { const b = await call('cancel', { code, ...(proofs.get(code) || { token: keptOf(code)?.token }), sure: true }, { ms: 45000 }); toast(w().cancelled); const at = btn.closest('[data-trip]'); at.outerHTML = tripHTML(b); } catch (e) { btn.disabled = false; toast(said(e), 'err'); }
  }));
}

export async function renderLiveTrips(root) {
  root.innerHTML = `<div class="page live-page" data-private><h1>${esc(w().trips)}</h1><div data-mine></div>
    <section class="live-find"><h2>${esc(w().find)}</h2><p class="muted">${esc(w().findHint)}</p><form class="live-form live-row" novalidate>${field('code', w().code, '', 'maxlength="12" autocomplete="off" spellcheck="false"')}${field('mail', w().email, getLastGuest()?.email, 'type="email" autocomplete="email" maxlength="120"')}<button class="btn btn-primary" type="submit">${esc(w().findGo)}</button></form><p class="live-err" role="alert" hidden></p><div data-found></div></section></div>`;
  const box = root.querySelector('[data-mine]'), html = (await tripsHTML()).replace(/<h2>.*?<\/h2>/, ''); if (!box.isConnected) return; box.innerHTML = html || `<p class="muted">${esc(w().noTrips)}</p>`; wireTrips(box);
  const form = root.querySelector('.live-find form'), err = root.querySelector('.live-find .live-err');
  form.addEventListener('submit', async (ev) => { ev.preventDefault(); err.hidden = true; const code = form.elements.code.value.trim().toUpperCase(), email = form.elements.mail.value.trim(); try { const b = await call('booking', { code, email }); proofs.set(b.code, { email }); const f = root.querySelector('[data-found]'); f.innerHTML = tripHTML(b); wireTrips(f); } catch (e) { err.textContent = said(e); err.hidden = false; } });
}

/* ---------------------------------------------------------------- the rest */
/** What no supplier gives us a price for. Once we may arrange trips (the registration is set) it is asked of us, and we write
 *  back with what it costs; until then, who sells it. */
const others = (tab, read) => async (root, { query }) => {
  const { title, sub, list, groups } = read(query), out = (groups || [{ list }]).map((g, i) => sellersHTML(g.list, { title: g.title, quiet: i > 0 })).join('');
  root.innerHTML = `${searchBar(tab)}<div class="page live-page">${heading(title, sub)}<div data-out>${out}</div></div>`; mount(root, tab);
  const box = root.querySelector('[data-out]'), sale = await onSale(); if (sale.desk && box?.isConnected) deskFor(box, tab, join([title, sub]));
};
/** The trip desk: what is wanted, in their own words, and where to write back. Nothing is booked or charged from here. */
function deskFor(box, kind, about) {
  box.innerHTML = `<section class="live-desk"><h2>${esc(w().desk_)}</h2><p class="muted">${esc(w().deskHint)}</p>
    <form class="live-form" novalidate><label class="live-f"><span>${esc(w().deskSay)}</span><textarea class="input" name="say" rows="3" maxlength="600">${esc(about)}</textarea></label>${field('mail', w().email, getLastGuest()?.email, 'type="email" autocomplete="email" maxlength="120"')}<p class="live-err" role="alert" hidden></p><button class="btn btn-primary btn-lg" type="submit">${esc(w().deskGo)}</button></form></section>`;
  const form = box.querySelector('form'), err = box.querySelector('.live-err'), go_ = form.querySelector('button');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault(); err.hidden = true; go_.disabled = true; const email = form.elements.mail.value.trim();
    try { await call('ask', { kind, email, say: form.elements.say.value.trim(), lang: lang() }); box.innerHTML = `<section class="live-desk" role="status"><h2>${esc(w().deskDone)}</h2><p class="muted">${esc(w().deskDoneHint(email))}</p></section>`; }
    catch (e) { err.textContent = said(e); err.hidden = false; go_.disabled = false; }
  });
}
const place = (code) => { const a = airfieldOf(code); return a ? (lang() === 'en' ? a.city : a.zh) : ''; };
export const renderLiveCars = others('cars', (q) => { const c = getSearch('cars'), a = airfieldOf(q.loc || c.pickupId), start = q.start >= todayISO() ? q.start : c.start, end = q.end > start ? q.end : addDays(start, 3); setSearch('cars', { pickup: airfieldLabel(a, lang() !== 'en'), pickupId: a.code, start, end }); return { title: w().cars(place(a.code)), sub: span(start, end), list: sellers({ kind: 'cars', toCode: a.code, to: a.city, start, end, lang: lang() }) }; });
export const renderLiveThings = others('things', (q) => { const t = getSearch('things'), d = getDest(q.dest || t.destId), to = d ? `${d.city}, ${d.region}` : t.dest, start = q.date >= todayISO() ? q.date : t.date; if (d) setSearch('things', { dest: to, destId: d.id, date: start }); return { title: w().things(short(to)), sub: day(start), list: sellers({ kind: 'things', to, start, lang: lang() }) }; });
export const renderLiveTrains = others('trains', () => { const t = getSearch('trains'), name = (x) => x.replace(/\s*\(.*$/, ''); return { title: w().trains(name(t.from), name(t.to)), sub: join([day(t.date), w().travelers(t.passengers)]), list: sellers({ kind: 'trains', from: t.from.replace(/[()]/g, ''), to: t.to.replace(/[()]/g, ''), start: t.date, lang: lang() }) }; });
export const renderLiveTransfers = others('transfers', () => { const t = getSearch('transfers'), a = airfieldOf(t.fromId), d = getDest(t.toId); return { title: w().transfers(place(a.code), t.to), sub: join([day(t.date), w().travelers(t.passengers)]), list: sellers({ kind: 'transfers', from: `${a.name} Airport ${a.code}`, to: d ? `${d.city}, ${d.region}` : t.to, lat: d?.lat, lng: d?.lng, lang: lang() }) }; });
export const renderLiveCruises = others('cruises', () => ({ title: w().cruises, sub: getSearch('cruises').dest, list: sellers({ kind: 'cruises', lang: lang() }) }));
export const renderLivePackages = others('packages', (q) => { const s = stayOf(q), from = airfieldOf(q.from || getSearch('flights').fromId), d = getDest(s.destId), to = airfieldOf(d?.city || s.dest) || airfieldOf('SFO'); return { title: w().packages(place(from.code), short(s.dest)), sub: stayLine(s), groups: [{ title: w().flightOn, list: sellers({ kind: 'flights', fromCode: from.code, toCode: to.code, start: s.checkin, end: s.checkout, adults: people(s.rooms), lang: lang() }).slice(0, 3) }, { title: w().stayOn, list: sellers(askOf(s, 'stays')).slice(0, 3) }] }; });
