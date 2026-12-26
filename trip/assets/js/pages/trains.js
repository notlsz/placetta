/* ==========================================================================
   trains.js, rail search and results (Trip.com / Booking.com trains)
   ========================================================================== */

import { esc, money, plural, fmtDateDow, fmtTime, fmtDuration, addDays, todayISO, wait } from '../core/util.js';
import { icon } from '../core/icons.js';
import { photo, heroPhoto } from '../core/img.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import { emptyState, skeletonRows } from '../ui/components.js';
import {
  searchTrains, applyTrainFilters, sortTrains, defaultTrainFilters,
  getStation, TRAIN_CLASSES, TRAIN_SORTS, TRAIN_AMENITIES,
} from '../data/trains.js';
import { getSearch, setSearch } from '../core/store.js';
import { toast } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

const hhmm = (m) => fmtTime(m % 1440);

export async function renderTrains(root, ctx) {
  const q = ctx.query;
  if (!q.from) return renderLanding(root);

  const A = getStation(q.from), B = getStation(q.to);
  if (!A || !B || A === B) { root.innerHTML = emptyState({ title: 'Unknown route', body: 'Pick two different stations.' }); return; }

  const params = {
    from: A.code, to: B.code,
    date: q.date || addDays(todayISO(), 7),
    cls: TRAIN_CLASSES.some((c) => c.key === q.cls) ? q.cls : 'standard',
    passengers: Math.max(1, Number(q.pax) || 1),
  };

  setSearch('trains', {
    from: `${A.city} (${A.name})`, fromId: A.code,
    to: `${B.city} (${B.name})`, toId: B.code,
    date: params.date, cls: params.cls, passengers: params.passengers,
  });

  const state = { filters: defaultTrainFilters(), sort: 'depart', shown: 10, open: null };

  root.innerHTML = `
    <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'trains', compact: true })}</div></div>
    <div class="page-wide">
      <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)} <a href="#/trains">Trains</a>
        ${icon('chevronR', 12)} <span>${esc(A.city)} to ${esc(B.city)}</span></nav>
      <div class="notice notice-warn mb-16">
        ${icon('alert', 18)}
        <div><b>Indicative fares.</b> <span class="small">Rail booking is not connected yet, so these journeys and prices come from our catalogue, not a live operator quote. Nothing on this page can be charged.</span></div>
      </div>
      <div class="results">
        <aside class="filters" id="tn-filters"></aside>
        <div id="tn-list">${skeletonRows(5)}</div>
      </div>
    </div>`;

  mountSearchWidget(root, { compact: true });
  await wait(200);

  const all = searchTrains(params);
  const listEl = root.querySelector('#tn-list');
  const filtersEl = root.querySelector('#tn-filters');

  if (!all.length) {
    filtersEl.remove();
    listEl.innerHTML = emptyState({
      icon: 'train',
      title: `No through-trains from ${A.city} to ${B.city}`,
      body: 'No operator runs this route as one journey. Try a flight instead, or search each leg separately.',
      cta: `<a class="btn btn-primary mt-16" href="#/flights">Search flights</a>`,
    });
    document.title = `${A.city} to ${B.city} trains | ${BRAND.full}`;
    return;
  }

  function paintFilters() {
    const f = state.filters;
    const maxP = Math.max(...all.map((t) => t.price));
    const ops = {};
    all.forEach((t) => { ops[t.operator.key] = { name: t.operator.name, n: (ops[t.operator.key]?.n || 0) + 1 }; });
    const windows = [['early', 'Before 6:00 AM'], ['morning', '6:00 AM – noon'], ['afternoon', 'Noon – 6:00 PM'], ['evening', 'After 6:00 PM']];

    filtersEl.innerHTML = `
      <div class="row-between mb-8"><h3>Filter by</h3><button class="link-btn small" data-clear>Clear all</button></div>
      <div class="fgroup"><h4>Changes</h4>
        ${[[0, 'Direct only'], [1, 'Up to 1 change'], [2, 'Any']].map(([v, l]) => `<label class="cb radio" style="padding:6px 0">
          <input type="radio" name="tn-chg" value="${v}" ${(f.changes ?? 2) === v ? 'checked' : ''}>
          <span class="cb-box"></span><span>${l}</span></label>`).join('')}</div>
      <div class="fgroup"><h4>Departure time</h4>
        ${windows.map(([k, l]) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-tg="depWindow" data-tv="${k}" ${f.depWindow.includes(k) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${l}</span></label>`).join('')}</div>
      <div class="fgroup"><h4>Operator</h4>
        ${Object.entries(ops).map(([k, o]) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-tg="operators" data-tv="${k}" ${f.operators.includes(k) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${esc(o.name)}</span><span class="cb-count">${o.n}</span></label>`).join('')}</div>
      <div class="fgroup"><h4>Max price</h4>
        <div class="small mb-8">${money(f.maxPrice ?? maxP)} or less</div>
        <input type="range" min="${Math.min(...all.map((t) => t.price))}" max="${maxP}" step="1" value="${f.maxPrice ?? maxP}" data-tnmax style="width:100%"></div>
      <div class="fgroup" style="border-bottom:0"><h4>On board</h4>
        ${[['wifi', 'Wi-Fi'], ['catering', 'Catering'], ['quiet', 'Quiet coach'], ['accessible', 'Step-free access'], ['bike', 'Bike spaces']]
          .map(([k, l]) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-tg="features" data-tv="${k}" ${f.features.includes(k) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${l}</span></label>`).join('')}</div>`;

    filtersEl.querySelectorAll('[name="tn-chg"]').forEach((r) => r.addEventListener('change', () => {
      state.filters.changes = +r.value === 2 ? null : +r.value; paintList();
    }));
    filtersEl.querySelectorAll('[data-tg]').forEach((cb) => cb.addEventListener('change', () => {
      const g = cb.dataset.tg, set = new Set(state.filters[g]);
      cb.checked ? set.add(cb.dataset.tv) : set.delete(cb.dataset.tv);
      state.filters[g] = [...set]; paintList();
    }));
    filtersEl.querySelector('[data-tnmax]').addEventListener('input', (e) => {
      state.filters.maxPrice = +e.target.value;
      e.target.previousElementSibling.textContent = `${money(+e.target.value)} or less`;
    });
    filtersEl.querySelector('[data-tnmax]').addEventListener('change', paintList);
    filtersEl.querySelector('[data-clear]').addEventListener('click', () => {
      state.filters = defaultTrainFilters(); paintFilters(); paintList(); toast('Filters cleared');
    });
  }

  const clsLabel = (TRAIN_CLASSES.find((c) => c.key === params.cls) || TRAIN_CLASSES[0]).label;

  function fareRows(t) {
    return `<div class="fare-rows" style="border-top:1px solid var(--line);margin-top:12px;padding-top:4px">
      ${t.fares.map((fa) => `<div class="row-between" style="padding:9px 0;gap:12px">
        <div style="min-width:0">
          <div class="b" style="font-size:14px">${fa.label}, ${clsLabel}</div>
          <div class="xs muted">${fa.note}</div>
          <div class="xs ${fa.refundable ? 'refund' : 'muted'}">${fa.refundable ? `${icon('check', 12)} Refundable` : 'Non-refundable'}${fa.changeable ? ', changes allowed' : ''}</div>
        </div>
        <div class="right nowrap">
          <div class="b" style="font-size:17px">${money(fa.price * params.passengers)}</div>
          <div class="xs muted">${params.passengers > 1 ? `${money(fa.price)} each` : 'total'}</div>
          <button class="btn btn-primary btn-sm mt-4" data-fare="${t.id}|${fa.key}">Select</button>
        </div>
      </div>`).join('')}
    </div>`;
  }

  function paintList() {
    const list = sortTrains(applyTrainFilters(all, state.filters), state.sort);
    const cheapest = Math.min(...all.map((t) => t.price));
    listEl.innerHTML = `
      <div class="res-hd">
        <div><h1>${esc(A.city)} to ${esc(B.city)} by train</h1>
          <p class="small muted">${fmtDateDow(params.date)}, ${plural(params.passengers, 'passenger')}, ${clsLabel}
           , ${list.length} of ${all.length} departures</p></div>
        <label class="row gap-6 small"><span class="nowrap">Sort by</span>
          <select class="input" style="height:40px;width:auto" data-tnsort>
            ${TRAIN_SORTS.map((s) => `<option value="${s.key}" ${state.sort === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select></label>
      </div>
      ${list.length ? `<div class="res-list">
        ${list.slice(0, state.shown).map((t) => `<article class="fl-card hoverable" style="display:block">
          <div class="row gap-16 wrap" style="align-items:center">
            <span class="op-dot" style="width:34px;height:34px;border-radius:8px;background:${t.operator.color};color:#fff;display:grid;place-items:center;flex:0 0 auto">${icon('train', 20)}</span>
            <div style="flex:1;min-width:220px">
              <div class="row gap-10" style="align-items:baseline">
                <b style="font-size:19px">${hhmm(t.dep)}</b>
                <span class="muted">→</span>
                <b style="font-size:19px">${hhmm(t.arr)}${t.arr >= 1440 ? '<sup class="xs">+1</sup>' : ''}</b>
                <span class="small muted">${fmtDuration(t.durationMin)}</span>
              </div>
              <div class="small muted">${esc(A.name)} → ${esc(B.name)}</div>
              <div class="row gap-8 wrap mt-4">
                <span class="chip chip-grey">${esc(t.operator.name)} ${t.number}</span>
                <span class="chip ${t.changes === 0 ? 'chip-greent' : 'chip-tint'}">${t.changes === 0 ? 'Direct' : plural(t.changes, 'change')}</span>
                ${t.price === cheapest ? '<span class="chip chip-green">Cheapest</span>' : ''}
              </div>
              <div class="amen mt-4">${t.amenities.slice(0, 4).map((a) => `<span>${icon(TRAIN_AMENITIES[a].icon, 14)}${TRAIN_AMENITIES[a].label}</span>`).join('')}</div>
              <div class="xs mt-4" style="color:var(--green)">${icon('leaf', 13)} ${t.co2} kg CO₂e, ${Math.max(1, Math.round(t.flightCo2 / Math.max(1, t.co2)))}× less than flying</div>
            </div>
            <div class="right" style="flex:0 0 auto">
              <div class="xs muted">from</div>
              <div style="font-size:22px;font-weight:700">${money(t.price * params.passengers)}</div>
              <div class="xs muted">${params.passengers > 1 ? `${money(t.price)} per person` : `${plural(params.passengers, 'passenger')}`}</div>
              <button class="btn ${state.open === t.id ? 'btn-secondary' : 'btn-primary'} btn-sm mt-8" data-open="${t.id}">
                ${state.open === t.id ? 'Hide fares' : 'See fares'}</button>
            </div>
          </div>
          ${state.open === t.id ? fareRows(t) : ''}
        </article>`).join('')}
      </div>
      ${state.shown < list.length ? `<div class="center mt-24"><button class="btn btn-secondary" data-tnmore>Show more departures</button></div>` : ''}`
      : emptyState({ icon: 'train', title: 'No trains match those filters', body: 'Try allowing changes or a wider departure window.' })}`;

    listEl.querySelector('[data-tnsort]')?.addEventListener('change', (e) => { state.sort = e.target.value; paintList(); });
    listEl.querySelector('[data-tnmore]')?.addEventListener('click', () => { state.shown += 10; paintList(); });
    listEl.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => {
      state.open = state.open === b.dataset.open ? null : b.dataset.open; paintList();
    }));
    listEl.querySelectorAll('[data-fare]').forEach((b) => b.addEventListener('click', () => {
      const [id, fare] = b.dataset.fare.split('|');
      go(`/checkout?type=train&tn=${encodeURIComponent(id)}&fare=${fare}&from=${params.from}&to=${params.to}`
        + `&date=${params.date}&cls=${params.cls}&pax=${params.passengers}`);
    }));
  }

  paintFilters(); paintList();
  document.title = `${A.city} to ${B.city} trains | ${BRAND.full}`;
}

/* -------------------------------------------------------------- landing */
function renderLanding(root) {
  const routes = [
    ['LDN', 'PAR'], ['PAR', 'AMS'], ['BCN', 'MAD'], ['ROM', 'VCE'],
    ['NYC', 'WAS'], ['NYC', 'BOS'], ['TYO', 'KYO'], ['ZRH', 'ZMT'],
  ].map(([a, b]) => [getStation(a), getStation(b)]).filter(([a, b]) => a && b);
  root.innerHTML = `
  <section class="hero">
    <div class="hero-inner page">
      <h1 class="hero-title">City centre to city centre, by rail</h1>
      ${searchWidgetHTML({ tab: 'trains' })}
    </div>
  </section>
  <div class="page">
    <section class="sec">
      <div class="props">
        <div class="prop">${icon('ticket', 40)}<h3>E-tickets on your phone</h3><p>No collection, no printing, scan and board.</p></div>
        <div class="prop">${icon('train', 40)}<h3>No airport, no queues</h3><p>Arrive 10 minutes before departure, leave in the city centre.</p></div>
        <div class="prop">${icon('leaf', 40)}<h3>A fraction of the carbon</h3><p>Rail emits roughly a tenth of the CO₂e of the same trip by air.</p></div>
      </div>
    </section>
    <section class="sec">
      <div class="sec-hd"><h2>Popular routes</h2></div>
      <div class="grid-4">
        ${routes.map(([a, b]) => `<a class="card hoverable" href="#/trains?from=${a.code}&to=${b.code}&date=${addDays(todayISO(), 7)}&cls=standard&pax=1" style="text-decoration:none;color:inherit">
          <img src="${photo(`tn-${a.code}-${b.code}`, 'city', 500, 300)}" alt="" style="width:100%;height:140px;object-fit:cover">
          <div class="card-pad"><b>${esc(a.city)} → ${esc(b.city)}</b><div class="small muted">${esc(a.name)}</div></div></a>`).join('')}
      </div>
    </section>
  </div>`;
  mountSearchWidget(root);
  document.title = `Train tickets | ${BRAND.full}`;
}
