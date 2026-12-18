/* ==========================================================================
   cars.js, car rental search and results
   ========================================================================== */

import { esc, money, plural, fmtDateDow, fmtTime, addDays, todayISO, wait, diffDays } from '../core/util.js';
import { icon } from '../core/icons.js';
import { photo, heroPhoto } from '../core/img.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import { emptyState, skeletonRows } from '../ui/components.js';
import { searchCars, applyCarFilters, sortCars, defaultCarFilters, CAR_CLASSES, SUPPLIERS, CAR_SORTS } from '../data/cars.js';
import { getAirport, AIRPORTS, getDest } from '../data/geo.js';
import { getSearch, setSearch } from '../core/store.js';
import { toast } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

export async function renderCars(root, ctx) {
  const q = ctx.query;
  if (!q.loc) return renderLanding(root);

  const params = {
    loc: q.loc, drop: q.drop || q.loc,
    start: q.start || addDays(todayISO(), 7),
    end: q.end || addDays(todayISO(), 10),
    st: +q.st || 600, et: +q.et || 600,
  };
  const ap = getAirport(params.loc);
  const days = Math.max(1, diffDays(params.start, params.end));

  setSearch('cars', {
    pickup: ap ? `${ap.name} (${ap.code})` : params.loc, pickupId: params.loc,
    start: params.start, end: params.end, startTime: params.st, endTime: params.et,
    sameDrop: params.drop === params.loc, dropoffId: params.drop,
  });

  const state = { filters: defaultCarFilters(), sort: 'recommended', shown: 10 };

  root.innerHTML = `
    <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'cars', compact: true })}</div></div>
    <div class="page-wide">
      <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)} <a href="#/cars">Cars</a>
        ${icon('chevronR', 12)} <span>${esc(ap ? ap.city : params.loc)}</span></nav>
      <div class="results">
        <aside class="filters" id="car-filters"></aside>
        <div id="car-list">${skeletonRows(4)}</div>
      </div>
    </div>`;

  mountSearchWidget(root, { compact: true });
  await wait(220);

  const all = searchCars({ pickupId: params.loc, start: params.start, end: params.end });
  const listEl = root.querySelector('#car-list');
  const filtersEl = root.querySelector('#car-filters');

  function paintFilters() {
    const f = state.filters;
    const maxP = Math.max(...all.map((c) => c.total));
    const classCounts = {}; const supCounts = {};
    all.forEach((c) => { classCounts[c.cls] = (classCounts[c.cls] || 0) + 1; supCounts[c.supplier.key] = (supCounts[c.supplier.key] || 0) + 1; });

    filtersEl.innerHTML = `
      <div class="row-between mb-8"><h3>Filter by</h3><button class="link-btn small" data-clear>Clear all</button></div>
      <div class="fgroup"><h4>Total price</h4>
        <div class="small mb-8">${money(f.maxPrice ?? maxP)} or less</div>
        <input type="range" min="${Math.min(...all.map((c) => c.total))}" max="${maxP}" step="5" value="${f.maxPrice ?? maxP}" data-cmax style="width:100%"></div>
      <div class="fgroup"><h4>Car type</h4>
        ${CAR_CLASSES.filter((c) => classCounts[c.key]).map((c) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-cg="classes" data-cv="${c.key}" ${f.classes.includes(c.key) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${c.label}</span><span class="cb-count">${classCounts[c.key]}</span></label>`).join('')}</div>
      <div class="fgroup"><h4>Rental company</h4>
        ${SUPPLIERS.filter((s) => supCounts[s.key]).map((s) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-cg="suppliers" data-cv="${s.key}" ${f.suppliers.includes(s.key) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${esc(s.name)}</span><span class="cb-count">${supCounts[s.key]}</span></label>`).join('')}</div>
      <div class="fgroup"><h4>Transmission</h4>
        ${['automatic', 'manual'].map((t) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-cg="transmission" data-cv="${t}" ${f.transmission.includes(t) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${t[0].toUpperCase() + t.slice(1)}</span></label>`).join('')}</div>
      <div class="fgroup" style="border-bottom:0"><h4>Options</h4>
        ${[['unlimited', 'Unlimited mileage'], ['freeCancel', 'Free cancellation'], ['payLater', 'Pay at pick-up']].map(([k, l]) =>
          `<label class="cb" style="padding:6px 0"><input type="checkbox" data-cg="features" data-cv="${k}" ${f.features.includes(k) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${l}</span></label>`).join('')}</div>`;

    filtersEl.querySelectorAll('[data-cg]').forEach((cb) => cb.addEventListener('change', () => {
      const g = cb.dataset.cg, v = cb.dataset.cv;
      const set = new Set(state.filters[g]);
      cb.checked ? set.add(v) : set.delete(v);
      state.filters[g] = [...set]; paintList();
    }));
    filtersEl.querySelector('[data-cmax]').addEventListener('input', (e) => {
      state.filters.maxPrice = +e.target.value;
      e.target.previousElementSibling.textContent = `${money(+e.target.value)} or less`;
    });
    filtersEl.querySelector('[data-cmax]').addEventListener('change', paintList);
    filtersEl.querySelector('[data-clear]').addEventListener('click', () => {
      state.filters = defaultCarFilters(); paintFilters(); paintList(); toast('Filters cleared');
    });
  }

  function paintList() {
    const list = sortCars(applyCarFilters(all, state.filters), state.sort);
    listEl.innerHTML = `
      <div class="res-hd">
        <div><h1>${esc(ap ? ap.city : params.loc)}: ${list.length} cars available</h1>
          <p class="small muted">${fmtDateDow(params.start)} ${fmtTime(params.st)} - ${fmtDateDow(params.end)} ${fmtTime(params.et)}, ${plural(days, 'day')}</p></div>
        <label class="row gap-6 small"><span class="nowrap">Sort by</span>
          <select class="input" style="height:40px;width:auto" data-csort>
            ${CAR_SORTS.map((s) => `<option value="${s.key}" ${state.sort === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select></label>
      </div>
      ${list.length ? `<div class="res-list">
        ${list.slice(0, state.shown).map((c) => `<article class="car-card hoverable">
          <img src="${c.image}" alt="${esc(c.model)}" loading="lazy">
          <div class="rcard-mid">
            <div class="row gap-8 wrap">
              <span class="chip chip-grey">${esc(c.clsLabel)}</span>
              ${c.deal ? `<span class="chip chip-green">${c.deal}% off</span>` : ''}
            </div>
            <h3 style="font-size:18px">${esc(c.model)} <span class="small muted" style="font-weight:400">or similar</span></h3>
            <div class="amen">
              <span>${icon('users', 15)}${c.seats} seats</span>
              <span>${icon('suitcase', 15)}${c.bags} bags</span>
              <span>${icon('car', 15)}${esc(c.transmission)}</span>
              <span>${icon('ac', 15)}A/C</span>
              ${c.mpg ? `<span>${icon('refresh', 15)}${c.mpg} mpg</span>` : `<span>${icon('refresh', 15)}Electric</span>`}
            </div>
            <div class="small mt-4">${icon('pin', 14)} ${esc(c.pickupType)}</div>
            <div class="row gap-8 mt-4">
              <span class="score-num" style="font-size:12px">${c.rating.toFixed(1)}</span>
              <span class="small b">${esc(c.supplier.name)}</span>
              <span class="small muted">(${c.reviews} reviews)</span>
            </div>
            <div class="small mt-4">
              ${c.unlimited ? `<span class="refund">${icon('check', 13)} Unlimited mileage</span>` : '<span class="muted">200 mi/day included</span>'}
              ${c.freeCancel ? ' <span class="refund">Free cancellation</span>' : ''}
            </div>
          </div>
          <div class="rcard-right" style="justify-content:center;padding:16px 18px">
            <div style="font-size:22px;font-weight:700">${money(c.daily)}</div>
            <div class="xs muted">per day</div>
            <div class="small b mt-4">${money(c.total)} total</div>
            <div class="xs muted">${plural(c.days, 'day')}, taxes included</div>
            <button class="btn btn-primary btn-sm mt-8" data-book="${c.id}">Reserve</button>
            ${c.payLater ? '<div class="xs muted mt-4">Pay at pick-up</div>' : ''}
          </div>
        </article>`).join('')}
      </div>
      ${state.shown < list.length ? `<div class="center mt-24"><button class="btn btn-secondary" data-cmore>Show more cars</button></div>` : ''}`
      : emptyState({ icon: 'car', title: 'No cars match those filters', body: 'Try widening your price range.' })}`;

    listEl.querySelector('[data-csort]')?.addEventListener('change', (e) => { state.sort = e.target.value; paintList(); });
    listEl.querySelector('[data-cmore]')?.addEventListener('click', () => { state.shown += 10; paintList(); });
    listEl.querySelectorAll('[data-book]').forEach((b) => b.addEventListener('click', () => {
      go(`/checkout?type=car&car=${b.dataset.book}&loc=${params.loc}&start=${params.start}&end=${params.end}&st=${params.st}&et=${params.et}`);
    }));
  }

  paintFilters(); paintList();
  document.title = `Car rentals in ${ap ? ap.city : params.loc} | ${BRAND.full}`;
}

function renderLanding(root) {
  const popular = ['LAX', 'MCO', 'LAS', 'DEN', 'MIA', 'PHX', 'SEA', 'DFW'].map(getAirport).filter(Boolean);
  root.innerHTML = `
  <section class="hero">
    <div class="hero-inner page">
      <h1 class="hero-title">Rent a car, go anywhere</h1>
      ${searchWidgetHTML({ tab: 'cars' })}
    </div>
  </section>
  <div class="page">
    <section class="sec">
      <div class="sec-hd"><h2>Popular car rental locations</h2></div>
      <div class="grid-4">
        ${popular.map((a) => `<a class="card hoverable" href="#/cars?loc=${a.code}&drop=${a.code}&start=${addDays(todayISO(), 7)}&end=${addDays(todayISO(), 10)}&st=600&et=600" style="text-decoration:none;color:inherit">
          <img src="${photo(`carloc-${a.code}`, 'car', 500, 300)}" alt="" style="width:100%;height:140px;object-fit:cover">
          <div class="card-pad"><b>${esc(a.city)}</b><div class="small muted">${esc(a.name)}</div></div></a>`).join('')}
      </div>
    </section>
    <section class="sec">
      <div class="props">
        <div class="prop">${icon('checkCircle', 40)}<h3>Free cancellation</h3><p>Most bookings can be cancelled at no cost up to 48 hours before pick-up.</p></div>
        <div class="prop">${icon('tag', 40)}<h3>No hidden fees</h3><p>Totals include taxes, airport surcharges and mandatory fees.</p></div>
        <div class="prop">${icon('clock', 40)}<h3>Skip the counter</h3><p>Filter for in-terminal pick-up and go straight to your car.</p></div>
      </div>
    </section>
  </div>`;
  mountSearchWidget(root);
  document.title = `Car rentals | ${BRAND.full}`;
}
