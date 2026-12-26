/* ==========================================================================
   transfers.js, airport taxi search and results
   ========================================================================== */

import { esc, money, plural, fmtDateDow, fmtTime, fmtDuration, addDays, todayISO, wait } from '../core/util.js';
import { icon } from '../core/icons.js';
import { photo, heroPhoto } from '../core/img.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import { emptyState, skeletonRows } from '../ui/components.js';
import {
  searchTransfers, applyTransferFilters, sortTransfers, defaultTransferFilters,
  TRANSFER_CLASSES, TRANSFER_SUPPLIERS, TRANSFER_SORTS,
} from '../data/transfers.js';
import { getAirport, getDest, DESTINATIONS, AIRPORTS } from '../data/geo.js';
import { getSearch, setSearch } from '../core/store.js';
import { toast } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

export async function renderTransfers(root, ctx) {
  const q = ctx.query;
  if (!q.from) return renderLanding(root);

  const ap = getAirport(q.from);
  const dest = getDest(q.to) || (ap ? getDest(ap.destId) : null);
  if (!ap || !dest) { root.innerHTML = emptyState({ title: 'Unknown airport', body: 'Try another pick-up point.' }); return; }

  const params = {
    airportCode: q.from,
    destId: dest.id,
    date: q.date || addDays(todayISO(), 7),
    time: Number(q.time) || 600,
    passengers: Number(q.pax) || 2,
    trip: q.trip === 'return' ? 'return' : 'one',
  };

  setSearch('transfers', {
    from: `${ap.name} (${ap.code})`, fromId: ap.code,
    to: dest.city, toId: dest.id,
    date: params.date, time: params.time,
    passengers: params.passengers, trip: params.trip,
  });

  const state = { filters: defaultTransferFilters(), sort: 'recommended', shown: 12 };

  root.innerHTML = `
    <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'transfers', compact: true })}</div></div>
    <div class="page-wide">
      <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)} <a href="#/transfers">Airport taxis</a>
        ${icon('chevronR', 12)} <span>${esc(dest.city)}</span></nav>
      <div class="results">
        <aside class="filters" id="tr-filters"></aside>
        <div id="tr-list">${skeletonRows(4)}</div>
      </div>
    </div>`;

  mountSearchWidget(root, { compact: true });
  await wait(200);

  const all = searchTransfers(params);
  const listEl = root.querySelector('#tr-list');
  const filtersEl = root.querySelector('#tr-filters');

  function paintFilters() {
    const f = state.filters;
    const maxP = Math.max(...all.map((t) => t.price));
    const counts = {};
    all.forEach((t) => { counts[t.cls] = (counts[t.cls] || 0) + 1; });

    filtersEl.innerHTML = `
      <div class="row-between mb-8"><h3>Filter by</h3><button class="link-btn small" data-clear>Clear all</button></div>
      <div class="fgroup"><h4>Vehicle</h4>
        ${TRANSFER_CLASSES.filter((c) => counts[c.key]).map((c) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-tg="classes" data-tv="${c.key}" ${f.classes.includes(c.key) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${c.label}</span><span class="cb-count">${counts[c.key]}</span></label>`).join('')}</div>
      <div class="fgroup"><h4>Max price</h4>
        <div class="small mb-8">${money(f.maxPrice ?? maxP)} or less</div>
        <input type="range" min="${Math.min(...all.map((t) => t.price))}" max="${maxP}" step="1" value="${f.maxPrice ?? maxP}" data-tmax style="width:100%"></div>
      <div class="fgroup" style="border-bottom:0"><h4>Options</h4>
        ${[['private', 'Private vehicle'], ['meetGreet', 'Meet & greet'], ['freeCancel', 'Free cancellation'], ['childSeat', 'Child seat available']]
          .map(([k, l]) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-tg="features" data-tv="${k}" ${f.features.includes(k) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${l}</span></label>`).join('')}</div>`;

    filtersEl.querySelectorAll('[data-tg]').forEach((cb) => cb.addEventListener('change', () => {
      const g = cb.dataset.tg, v = cb.dataset.tv;
      const set = new Set(state.filters[g]);
      cb.checked ? set.add(v) : set.delete(v);
      state.filters[g] = [...set]; paintList();
    }));
    filtersEl.querySelector('[data-tmax]').addEventListener('input', (e) => {
      state.filters.maxPrice = +e.target.value;
      e.target.previousElementSibling.textContent = `${money(+e.target.value)} or less`;
    });
    filtersEl.querySelector('[data-tmax]').addEventListener('change', paintList);
    filtersEl.querySelector('[data-clear]').addEventListener('click', () => {
      state.filters = defaultTransferFilters(); paintFilters(); paintList(); toast('Filters cleared');
    });
  }

  function paintList() {
    const list = sortTransfers(applyTransferFilters(all, state.filters), state.sort);
    listEl.innerHTML = `
      <div class="res-hd">
        <div><h1>${esc(ap.city)} airport transfers</h1>
          <p class="small muted">${esc(ap.name)} → ${esc(dest.city)}, ${fmtDateDow(params.date)} ${fmtTime(params.time)}
           , ${plural(params.passengers, 'passenger')}, ${params.trip === 'return' ? 'Return' : 'One way'}</p></div>
        <label class="row gap-6 small"><span class="nowrap">Sort by</span>
          <select class="input" style="height:40px;width:auto" data-tsort>
            ${TRANSFER_SORTS.map((s) => `<option value="${s.key}" ${state.sort === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select></label>
      </div>
      ${list.length ? `<div class="res-list">
        ${list.slice(0, state.shown).map((t) => `<article class="car-card hoverable">
          <img src="${t.image}" alt="${esc(t.vehicle)}" loading="lazy">
          <div class="rcard-mid">
            <div class="row gap-8 wrap">
              <span class="chip chip-grey">${esc(t.clsLabel)}</span>
              ${t.shared ? '<span class="chip chip-tint">Shared</span>' : '<span class="chip chip-greent">Private</span>'}
              ${t.meetGreet ? '<span class="chip chip-tint">Meet &amp; greet</span>' : ''}
            </div>
            <h3 style="font-size:18px">${esc(t.vehicle)} <span class="small muted" style="font-weight:400">or similar</span></h3>
            <div class="small muted">${esc(t.blurb)}</div>
            <div class="amen">
              <span>${icon('users', 15)}Up to ${t.pax}</span>
              <span>${icon('suitcase', 15)}${t.bags} bags</span>
              <span>${icon('clock', 15)}${fmtDuration(t.durationMin)}</span>
              <span>${icon('pin', 15)}${t.distanceMi} mi</span>
            </div>
            <div class="small mt-4">
              ${t.flightTracking ? `<span class="refund">${icon('check', 13)} Flight tracked</span> ` : ''}
              ${t.freeWaiting ? `<span class="muted">${t.freeWaiting} min free waiting</span> ` : ''}
              ${t.freeCancel ? ' <span class="refund">Free cancellation</span>' : ''}
            </div>
            <div class="row gap-8 mt-4">
              <span class="score-num" style="font-size:12px">${t.rating.toFixed(1)}</span>
              <span class="small b">${esc(t.supplier.name)}</span>
              <span class="small muted">(${t.reviews} reviews)</span>
            </div>
          </div>
          <div class="rcard-right" style="justify-content:center;padding:16px 18px">
            <div style="font-size:22px;font-weight:700">${money(t.price)}</div>
            <div class="xs muted">${t.trip === 'return' ? 'return, total' : 'one way, total'}</div>
            <div class="xs muted">${money(Math.round(t.price / params.passengers))} per passenger</div>
            <button class="btn btn-primary btn-sm mt-8" data-book="${t.id}">Book transfer</button>
          </div>
        </article>`).join('')}
      </div>
      ${state.shown < list.length ? `<div class="center mt-24"><button class="btn btn-secondary" data-tmore>Show more</button></div>` : ''}`
      : emptyState({ icon: 'car', title: 'No transfers match those filters', body: 'Try allowing shared vehicles or raising the price.' })}`;

    listEl.querySelector('[data-tsort]')?.addEventListener('change', (e) => { state.sort = e.target.value; paintList(); });
    listEl.querySelector('[data-tmore]')?.addEventListener('click', () => { state.shown += 12; paintList(); });
    listEl.querySelectorAll('[data-book]').forEach((b) => b.addEventListener('click', () => {
      go(`/checkout?type=transfer&tr=${b.dataset.book}&from=${params.airportCode}&to=${dest.id}`
        + `&date=${params.date}&time=${params.time}&pax=${params.passengers}&trip=${params.trip}`);
    }));
  }

  paintFilters(); paintList();
  document.title = `${ap.city} airport transfers | ${BRAND.full}`;
}

/* -------------------------------------------------------------- landing */
function renderLanding(root) {
  const popular = ['LHR', 'CDG', 'JFK', 'DXB', 'BCN', 'FCO', 'LAX', 'HND'].map(getAirport).filter(Boolean);
  root.innerHTML = `
  <section class="hero">
    <div class="hero-inner page">
      <h1 class="hero-title">Airport taxis, booked in advance</h1>
      ${searchWidgetHTML({ tab: 'transfers' })}
    </div>
  </section>
  <div class="page">
    <section class="sec">
      <div class="props">
        <div class="prop">${icon('checkCircle', 40)}<h3>Fixed price</h3><p>The fare you see is the fare you pay, no meters, no surge.</p></div>
        <div class="prop">${icon('plane', 40)}<h3>Flight tracked</h3><p>Your driver follows your flight and waits if you land late.</p></div>
        <div class="prop">${icon('shield', 40)}<h3>Free cancellation</h3><p>Cancel most transfers up to 24 hours before pick-up.</p></div>
      </div>
    </section>
    <section class="sec">
      <div class="sec-hd"><h2>Popular airport transfers</h2></div>
      <div class="grid-4">
        ${popular.map((a) => `<a class="card hoverable" href="#/transfers?from=${a.code}&to=${a.destId}&date=${addDays(todayISO(), 7)}&time=600&pax=2&trip=one" style="text-decoration:none;color:inherit">
          <img src="${photo(`tr-${a.code}`, 'car', 500, 300)}" alt="" style="width:100%;height:140px;object-fit:cover">
          <div class="card-pad"><b>${esc(a.city)}</b><div class="small muted">${esc(a.name)}</div></div></a>`).join('')}
      </div>
    </section>
  </div>`;
  mountSearchWidget(root);
  document.title = `Airport taxis | ${BRAND.full}`;
}
