/* ==========================================================================
   flights.js, flights found, chosen, paid for and ticketed on this page.

   The seats come from the airlines; the price is the one they gave a moment
   ago, with our own fee on a line beside it, never inside it. A card is held
   when it is paid with and charged only once the airline has given its own
   reference (supabase/functions/travel in Placetta's repository).
   Until flights are on sale here, who sells them: live/sellers.js.
   ========================================================================== */

import { $$, esc, addDays, diffDays, todayISO } from '../core/util.js';
import { getSearch, setSearch, getLastGuest, rememberGuest } from '../core/store.js';
import { go } from '../core/router.js';
import { confirmDialog, toast } from '../ui/overlays.js';
import { call, keep, onSale } from '../core/live.js';
import { airfieldLabel, airfieldOf } from './airports.js';
import { sellers } from './sellers.js';
import { lang, w } from './words.js';
import { cash, day, field, heading, join, locale, mount, said, searchBar, sellersHTML, skeletonRows, span, testNote, trouble } from './kit.js';

const f_ = () => w().fly;
const clock = (s) => { const [, h, m] = /T(\d{2}):(\d{2})/.exec(s); return new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(2027, 0, 1, +h, +m)); };
const later = (l) => diffDays(l.leaves.slice(0, 10), l.lands.slice(0, 10));
const money = (t, c) => (t === null ? f_().unsaid : !t.ok ? c.no : t.fee ? c.fee(cash(t.fee, t.currency)) : c.free);
/** "Nonstop", "1 stop, 1h 15m in DEN". */
const stops = (l) => (l.stops.length ? join([f_().stops(l.stops.length), ...l.stops.map((s) => f_().wait(s.at, s.minutes ? f_().time(s.minutes) : ''))]) : f_().nonstop);

/** One way of a flight, as it reads on a ticket: when, where, how long. */
const legHTML = (l) => `<div class="live-leg">
  <div class="live-leg-t"><b>${esc(clock(l.leaves))}</b><span>${esc(l.from)}</span></div>
  <div class="live-leg-w"><span class="small muted">${esc(l.minutes ? f_().time(l.minutes) : '')}</span><i aria-hidden="true" data-stops="${Math.min(2, l.stops.length)}"></i><span class="small ${l.stops.length ? 'muted' : 'live-nonstop'}">${esc(stops(l))}</span></div>
  <div class="live-leg-t"><b>${esc(clock(l.lands))}</b><span>${esc(l.to)}${later(l) > 0 ? ` <em>${esc(f_().later(later(l)))}</em>` : ''}</span></div>
</div>`;
const logo = (f) => (f.logo ? `<img class="live-air" src="${esc(f.logo)}" alt="" width="28" height="28" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '');
const bags = (f) => f_().bags(f.carry, f.checked);
const flightHTML = (f, i, people, fee) => `<li class="card live-fl">
  <div class="live-fl-in"><p class="live-by">${logo(f)}<b>${esc(f.airline)}</b><span class="small muted">${esc(f.legs.flatMap((l) => l.hops.map((h) => h.flight)).join(', '))}</span></p>${f.legs.map(legHTML).join('')}
    <p class="small muted">${esc(join([bags(f), money(f.change, f_().change), money(f.refund, f_().refund)]))}</p></div>
  <div class="live-fl-p"><div class="price-now">${esc(cash(Math.round((f.total + fee * people) * 100) / 100, f.currency))}</div><div class="small muted">${esc(people > 1 ? f_().all(people) : f_().whole)}</div><button class="btn ${i ? 'btn-secondary' : 'btn-primary'}" data-pick="${i}">${esc(f_().choose)}</button></div>
</li>`;

let picked = null;   // the flight being booked

export async function renderLiveFlights(root, { query: q }) {
  const was = getSearch('flights'), from = airfieldOf(q.from || was.fromId), to = airfieldOf(q.to || was.toId), one = (q.trip || was.trip) === 'one';
  const start = q.depart && q.depart >= todayISO() ? q.depart : addDays(todayISO(), 14), end = q.return && q.return > start ? q.return : addDays(start, 4), adults = Math.max(1, +q.adults || was.adults || 1), kids = Math.max(0, +q.children || 0), cabin = q.cabin || was.cabin, name = (a) => (lang() === 'en' ? a.city : a.zh);
  setSearch('flights', { from: airfieldLabel(from, lang() !== 'en'), fromId: from.code, to: airfieldLabel(to, lang() !== 'en'), toId: to.code, depart: start, return: end, trip: one ? 'one' : 'round', adults, children: kids, cabin });
  const list = sellers({ kind: 'flights', fromCode: from.code, toCode: to.code, start, end: one ? '' : end, oneway: one, adults, children: Array.from({ length: kids }, () => 8), cabin, lang: lang() });
  root.innerHTML = `${searchBar('flights')}<div class="page live-page">${heading(w().flights(name(from), name(to)), join([one ? day(start) : span(start, end), one ? w().oneway : '', w().travelers(adults + kids)]))}<div data-here></div><div data-out></div></div>`; mount(root, 'flights');
  const here = root.querySelector('[data-here]'), away = root.querySelector('[data-out]'), sale = await onSale(); if (!here.isConnected) return;
  // sold here for real, nobody else is offered. Test seats don't fly, so beside those the real sellers stay
  const others = () => { away.innerHTML = sellersHTML(list, { title: sale.flights ? w().also : w().on, quiet: !!sale.flights }); };
  if (sale.flights !== 'live') others(); if (!sale.flights) return;
  let all = [], fee = 0, sort = 'price', direct = false; const long = (f) => f.legs.reduce((n, l) => n + (l.minutes || 0), 0), people = adults + kids;
  const draw = () => {
    const show = all.filter((f) => !direct || f.legs.every((l) => !l.stops.length)).sort((a, b) => (sort === 'quick' ? long(a) - long(b) || a.total - b.total : a.total - b.total));
    here.innerHTML = `${sale.flights === 'test' ? testNote() : ''}<div class="live-tools"><b>${esc(f_().found(show.length))}</b><label class="cb"><input type="checkbox" data-direct ${direct ? 'checked' : ''}><span class="cb-box"></span><span>${esc(f_().nonstop)}</span></label>
      <label class="live-sort"><span class="small muted">${esc(w().sort)}</span><select class="input" data-sort><option value="price">${esc(w().byPrice)}</option><option value="quick" ${sort === 'quick' ? 'selected' : ''}>${esc(f_().quick)}</option></select></label></div>
      ${fee ? `<p class="small muted live-fee">${esc(f_().feeNote(cash(fee, 'USD')))}</p>` : ''}<ul class="live-rooms">${show.map((f, i) => flightHTML(f, i, people, f.currency === 'USD' ? fee : 0)).join('')}</ul>`;
    here.querySelector('[data-direct]').addEventListener('change', (e) => { direct = e.target.checked; draw(); }); here.querySelector('[data-sort]').addEventListener('change', (e) => { sort = e.target.value; draw(); });
    $$('[data-pick]', here).forEach((b) => b.addEventListener('click', () => { const f = show[+b.dataset.pick]; picked = { flight: f, fee: f.currency === 'USD' ? fee : 0, test: sale.flights === 'test', adults, kids }; go('/fly'); }));
  };
  const load = async () => {
    here.innerHTML = `<p class="muted live-wait" role="status">${esc(f_().finding)}</p>${skeletonRows(4)}`;
    try {
      const r = await call('flights', { from: from.code, to: to.code, depart: start, back: one ? null : end, adults, children: Array.from({ length: kids }, () => 8), cabin }, { ms: 40000 }); if (!here.isConnected) return; all = r.flights; fee = r.fee || 0;
      if (all.length) draw(); else { here.innerHTML = `<div class="empty live-empty"><h3>${esc(f_().none)}</h3><p class="muted">${esc(f_().noneHint)}</p></div>`; others(); }
    } catch (e) { if (!here.isConnected) return; here.innerHTML = trouble(e); others(); here.querySelector('[data-retry]')?.addEventListener('click', load); }
  };
  await load();
}

/* -------------------------------------------------------- who is on the ticket */
const sumHTML = (c, fare = c.flight.total) => { const n = c.flight.seats.length, ours = Math.round(c.fee * n * 100) / 100, cur = c.flight.currency; return `<aside class="card live-sum live-sum-air"><div><p class="live-by">${logo(c.flight)}<b>${esc(c.flight.airline)}</b></p>${c.flight.legs.map((l) => `<p class="small muted live-day">${esc(day(l.leaves, true))}</p>${legHTML(l)}`).join('')}
  <p class="small muted">${esc(join([bags(c.flight), money(c.flight.change, f_().change), money(c.flight.refund, f_().refund)]))}</p>
  <dl class="live-bill"><div><dt>${esc(f_().fare(n))}</dt><dd>${esc(cash(fare, cur))}</dd></div>${ours ? `<div><dt>${esc(f_().fee)}</dt><dd>${esc(cash(ours, cur))}</dd></div>` : ''}<div class="live-bill-t"><dt>${esc(f_().total)}</dt><dd>${esc(cash(Math.round((fare + ours) * 100) / 100, cur))}</dd></div></dl></div></aside>`; };
const sexHTML = (i, v) => `<fieldset class="live-f live-sex"><legend>${esc(f_().sex)}</legend>${[['f', f_().f], ['m', f_().m]].map(([k, t]) => `<label class="live-pick"><input type="radio" name="sex${i}" value="${k}" ${v === k ? 'checked' : ''} required><span>${esc(t)}</span></label>`).join('')}</fieldset>`;

export async function renderLiveFly(root) {
  const c = picked; if (!c) { go('/flights', { replace: true }); return; } const g = getLastGuest() || {}, n = c.flight.seats.length;
  root.innerHTML = `<div class="page live-page" data-private>${c.test ? testNote() : ''}<div class="live-two"><div data-step><h1>${esc(f_().who)}</h1><p class="muted mt-4">${esc(f_().whoHint)}</p>
      <form class="live-form" novalidate>${c.flight.seats.map((s, i) => `${n > 1 ? `<h2>${esc(s.kind === 'adult' ? f_().adult(i + 1) : f_().child(i + 1))}</h2>` : ''}<div class="live-row">${field(`first${i}`, w().first, i ? '' : g.first, `autocomplete="${i ? 'off' : 'given-name'}" maxlength="60"`)}${field(`last${i}`, w().last, i ? '' : g.last, `autocomplete="${i ? 'off' : 'family-name'}" maxlength="60"`)}</div><div class="live-row">${field(`born${i}`, f_().born, '', `type="date" min="1905-01-01" max="${todayISO()}" autocomplete="${i ? 'off' : 'bday'}"`)}${sexHTML(i)}</div>`).join('')}
        <h2>${esc(f_().reach)}</h2><div class="live-row">${field('email', w().email, g.email, 'type="email" autocomplete="email" maxlength="120"')}${field('phone', f_().phone, '', `type="tel" autocomplete="tel" maxlength="24" placeholder="${esc(lang() === 'zh' ? '+86' : '+1')}"`)}</div><p class="small muted">${esc(f_().kept)}</p>
        <p class="live-err" role="alert" hidden></p><button class="btn btn-primary btn-lg" type="submit">${esc(w().pay)}</button>
      </form></div>${sumHTML(c)}</div></div>`;
  const step = root.querySelector('[data-step]'), form = step.querySelector('form'), err = step.querySelector('.live-err'), button = form.querySelector('button[type="submit"]');
  const wrong = (say, at) => { err.textContent = say; err.hidden = false; button.disabled = false; button.textContent = w().pay; if (at) { const el = form.elements[at]; (el?.focus ? el : el?.[0])?.focus(); } };
  const v = (id) => form.elements[id].value.trim(), latin = /^[\p{Script=Latin}][\p{Script=Latin}\p{M} .'\u2019-]*$/u;
  const send = async (accept) => {
    const travelers = c.flight.seats.map((_, i) => ({ first: v(`first${i}`), last: v(`last${i}`), born: v(`born${i}`), sex: v(`sex${i}`) })), email = v('email'), dial = v('phone').replace(/[^\d+]/g, ''), phone = dial.startsWith('+') ? dial : `+1${dial}`;
    for (let i = 0; i < n; i += 1) { const t = travelers[i]; for (const k of ['first', 'last']) { if (!t[k]) { wrong(f_().need[k], k + i); return; } if (!latin.test(t[k])) { wrong(f_().latin, k + i); return; } } if (!t.born) { wrong(f_().need.born, `born${i}`); return; } if (!t.sex) { wrong(f_().need.sex, `sex${i}`); return; } }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { wrong(f_().need.email, 'email'); return; } if (!/^\+[1-9]\d{7,14}$/.test(phone)) { wrong(f_().need.phone, 'phone'); return; }
    rememberGuest({ first: travelers[0].first, last: travelers[0].last, email }); err.hidden = true; button.disabled = true; button.textContent = f_().holding;
    try {
      const h = await call('fly', { offer: c.flight.id, people: { travelers, email, phone }, seen: c.flight.total, ...(accept ? { accept } : {}), lang: lang() }, { ms: 45000 });
      if (h.changed) { moved(h); return; } keep({ kind: 'flight', code: h.code, token: h.token, name: c.flight.airline, from: c.flight.legs[0].leaves.slice(0, 10), to: c.flight.legs.at(-1).lands.slice(0, 10) });
      if (h.pay) location.href = h.pay; else go(`/booked/${h.code}`);
    } catch (e) { wrong(e.code === 'gone' ? f_().sold : e.code === 'bad' ? f_().check : said(e)); }
  };
  /* a fare that moved is said out loud, and nothing goes on until they say yes to it */
  const moved = (h) => {
    const was = Math.round((c.flight.total + c.fee * n) * 100) / 100; form.hidden = true; const box = document.createElement('div'); box.innerHTML = `<h2>${esc(w().changed(cash(h.total, h.currency), cash(was, h.currency)))}</h2><div class="live-acts"><button class="btn btn-primary" data-yes>${esc(w().accept(cash(h.total, h.currency)))}</button><button class="btn btn-secondary" data-no>${esc(f_().another)}</button></div>`; form.before(box);
    root.querySelector('.live-sum').outerHTML = sumHTML(c, h.fare); box.querySelector('[data-yes]').focus(); box.querySelector('[data-yes]').addEventListener('click', () => { box.remove(); form.hidden = false; c.flight = { ...c.flight, total: h.fare }; void send(h.fare); }); box.querySelector('[data-no]').addEventListener('click', () => history.back());
  };
  form.addEventListener('submit', (ev) => { ev.preventDefault(); void send(); });
}

/* ------------------------------------------------------------- what is booked */
/** The ticket of a flight: what the airline's own desk asks for first. */
export const flightTicketHTML = (b) => { const f = b.hotel, p = b.price; return `<article class="card live-ticket live-ticket-air" data-state="${esc(b.state)}"><div class="live-ticket-in"><p class="live-by">${logo(f)}<b>${esc(f.airline)}</b></p>
  ${f.legs.map((l) => `<p class="live-day">${esc(`${l.fromCity || l.from}${lang() === 'en' ? ' to ' : '到'}${l.toCity || l.to}`)}<span class="small muted">${esc(join([day(l.leaves, true), l.hops.map((h) => h.flight).join(', ')]))}</span></p>${legHTML(l)}`).join('')}
  <dl>${b.hotelCode ? `<div><dt>${esc(f_().ref)}</dt><dd class="live-code">${esc(b.hotelCode)}</dd></div>` : ''}<div><dt>${esc(w().code)}</dt><dd class="live-code">${esc(b.code)}</dd></div><div><dt>${esc(w().paid)}</dt><dd>${esc(cash(p.total, p.currency))}</dd></div></dl>
  <p class="small muted">${esc((b.guests || []).map((x) => `${x.first} ${x.last}`).join(', '))}</p><p class="small muted">${esc(join([bags(f), money(f.change, f_().change), money(f.refund, f_().refund)]))}</p></div></article>`; };

/** Giving a ticket back: the airline says what returns, they decide, and only then is it done. */
export async function giveBack(proof, btn) {
  btn.disabled = true; let q; try { q = (await call('cancel', proof, { ms: 45000 })).quote; } catch (e) { btn.disabled = false; toast(said(e), 'err'); return null; }
  const back = cash(q.amount, q.currency), yes = await confirmDialog({ title: f_().give, message: !q.amount ? f_().giveNone : q.cash ? f_().giveCash(back) : f_().giveCredit(back), confirmText: f_().giveSure, cancelText: w().cancelKeep, danger: true }); btn.disabled = false; if (!yes) return null;
  btn.disabled = true; try { const b = await call('cancel', { ...proof, sure: true, expect: q.amount }, { ms: 60000 }); if (b.quote) { btn.disabled = false; toast(f_().less(cash(b.quote.amount, b.quote.currency)), 'err'); return null; } toast(w().cancelled); return b; } catch (e) { btn.disabled = false; toast(said(e), 'err'); return null; }
}
