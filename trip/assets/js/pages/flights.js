/* ==========================================================================
   flights.js, flight search, filtering and two-step selection
   ========================================================================== */

import {
  esc, money, num, plural, fmtDate, fmtDateDow, fmtTime, fmtDuration, addDays, todayISO, wait, clamp,
} from '../core/util.js';
import { icon } from '../core/icons.js';
import { photo, heroPhoto } from '../core/img.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import { emptyState, destCardHTML, skeletonRows } from '../ui/components.js';
import {
  searchFlights, returnOptions, applyFlightFilters, sortFlights, defaultFlightFilters,
  AIRLINES, TIME_WINDOWS, FLIGHT_SORTS, stopsLabel, cabinLabel, CABINS,
} from '../data/flights.js';
import { getAirport, airportLabel, AIRPORTS, distanceMiles, DESTINATIONS, getDest, label } from '../data/geo.js';
import { getSearch, setSearch, isAlerted, toggleAlert } from '../core/store.js';
import { searchFlights as providerFlights, sourceLabel } from '../data/providers.js';
import { toast, openModal } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

export async function renderFlights(root, ctx) {
  const q = ctx.query;
  const hasSearch = q.from && q.to && q.depart;

  if (!hasSearch) return renderLanding(root);

  const params = {
    from: q.from, to: q.to, depart: q.depart, return: q.return,
    trip: q.trip || 'round', cabin: q.cabin || 'economy',
    adults: +q.adults || 1, children: +q.children || 0,
  };
  const A = getAirport(params.from), B = getAirport(params.to);
  if (!A || !B) { root.innerHTML = emptyState({ title: 'Unknown airport', body: 'Check your search and try again.' }); return; }

  setSearch('flights', {
    from: airportLabel(A), fromId: A.code, to: airportLabel(B), toId: B.code,
    depart: params.depart, return: params.return || addDays(params.depart, 4),
    trip: params.trip, cabin: params.cabin, adults: params.adults, children: params.children,
  });

  const state = {
    filters: defaultFlightFilters(),
    sort: 'recommended',
    step: 'out',
    outbound: null,
    shown: 8,
  };
  const travelers = params.adults + params.children;

  root.innerHTML = `
    <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'flights', compact: true })}</div></div>
    <div class="page-wide">
      <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)} <a href="#/flights">Flights</a>
        ${icon('chevronR', 12)} <span>${esc(A.city)} to ${esc(B.city)}</span></nav>
      <div class="results">
        <aside class="filters" id="fl-filters"></aside>
        <div id="fl-list">${skeletonRows(4)}</div>
      </div>
    </div>`;

  mountSearchWidget(root, { compact: true });

  const feed = await providerFlights(params);
  if (!feed.options.length) await wait(240);
  const outList = feed.options;
  // Live suppliers price a round trip as a single offer, so there is no
  // separate return-selection step.
  const liveOffers = feed.source !== 'generated';
  const listEl = root.querySelector('#fl-list');
  const filtersEl = root.querySelector('#fl-filters');

  /* ------------------------------------------------------------ filters */
  function paintFilters() {
    const f = state.filters;
    const prices = outList.map((o) => o.price);
    const maxP = Math.max(...prices, 100);
    const durations = outList.map((o) => o.slice.duration);
    const maxD = Math.max(...durations, 120);
    const carriers = [...new Set(outList.map((o) => o.slice.airline.code))]
      .map((c) => AIRLINES.find((a) => a.code === c)).filter(Boolean);

    filtersEl.innerHTML = `
      <div class="row-between mb-8"><h3>Filter by</h3>
        <button class="link-btn small" data-fl-clear>Clear all</button></div>

      <div class="fgroup"><h4>Stops</h4>
        ${[[0, 'Nonstop'], [1, '1 stop'], [2, '2+ stops']].map(([v, l]) => {
          const n = outList.filter((o) => Math.min(o.slice.stops, 2) === v).length;
          return n ? `<label class="cb" style="padding:6px 0"><input type="checkbox" data-fg="stops" data-fv="${v}" ${f.stops.includes(v) ? 'checked' : ''}>
            <span class="cb-box"></span><span>${l}</span><span class="cb-count">${n}</span></label>` : '';
        }).join('')}
      </div>

      <div class="fgroup"><h4>Max price</h4>
        <div class="small mb-8">${money(f.maxPrice ?? maxP)} or less</div>
        <input type="range" min="${Math.min(...prices)}" max="${maxP}" step="5" value="${f.maxPrice ?? maxP}" data-fmax style="width:100%">
      </div>

      <div class="fgroup"><h4>Departure time</h4>
        ${TIME_WINDOWS.map((w) => {
          const n = outList.filter((o) => o.slice.dep % 1440 >= w.from && o.slice.dep % 1440 <= w.to).length;
          return n ? `<label class="cb" style="padding:6px 0"><input type="checkbox" data-fg="depWindow" data-fv="${w.key}" ${f.depWindow.includes(w.key) ? 'checked' : ''}>
            <span class="cb-box"></span><span>${w.label}</span><span class="cb-count">${n}</span></label>` : '';
        }).join('')}
      </div>

      <div class="fgroup"><h4>Max duration</h4>
        <div class="small mb-8">Up to ${fmtDuration(f.maxDuration ?? maxD)}</div>
        <input type="range" min="${Math.min(...durations)}" max="${maxD}" step="15" value="${f.maxDuration ?? maxD}" data-fdur style="width:100%">
      </div>

      <div class="fgroup"><h4>Airlines</h4>
        ${carriers.map((a) => {
          const n = outList.filter((o) => o.slice.airline.code === a.code).length;
          return `<label class="cb" style="padding:6px 0"><input type="checkbox" data-fg="airlines" data-fv="${a.code}" ${f.airlines.includes(a.code) ? 'checked' : ''}>
            <span class="cb-box"></span><span>${esc(a.name)}</span><span class="cb-count">${n}</span></label>`;
        }).join('')}
      </div>

      <div class="fgroup" style="border-bottom:0"><h4>Fare options</h4>
        <label class="cb" style="padding:6px 0"><input type="checkbox" data-ffeat="bags" ${f.bags ? 'checked' : ''}>
          <span class="cb-box"></span><span>Checked bag included</span></label>
        <label class="cb" style="padding:6px 0"><input type="checkbox" data-ffeat="refundable" ${f.refundable ? 'checked' : ''}>
          <span class="cb-box"></span><span>Refundable fares</span></label>
      </div>`;

    filtersEl.querySelectorAll('[data-fg]').forEach((cb) => cb.addEventListener('change', () => {
      const g = cb.dataset.fg;
      const v = g === 'stops' ? +cb.dataset.fv : cb.dataset.fv;
      const set = new Set(state.filters[g]);
      cb.checked ? set.add(v) : set.delete(v);
      state.filters[g] = [...set];
      paintList();
    }));
    filtersEl.querySelectorAll('[data-ffeat]').forEach((cb) => cb.addEventListener('change', () => {
      state.filters[cb.dataset.ffeat] = cb.checked; paintList();
    }));
    filtersEl.querySelector('[data-fmax]').addEventListener('input', (e) => {
      state.filters.maxPrice = +e.target.value;
      e.target.previousElementSibling.textContent = `${money(+e.target.value)} or less`;
    });
    filtersEl.querySelector('[data-fmax]').addEventListener('change', paintList);
    filtersEl.querySelector('[data-fdur]').addEventListener('input', (e) => {
      state.filters.maxDuration = +e.target.value;
      e.target.previousElementSibling.textContent = `Up to ${fmtDuration(+e.target.value)}`;
    });
    filtersEl.querySelector('[data-fdur]').addEventListener('change', paintList);
    filtersEl.querySelector('[data-fl-clear]').addEventListener('click', () => {
      state.filters = defaultFlightFilters(); paintFilters(); paintList(); toast('Filters cleared');
    });
  }

  /* --------------------------------------------------------------- list */
  function sliceHTML(slice, o) {
    const stopDots = slice.layovers.map((l, i) =>
      `<span class="fl-stop" style="left:${((i + 1) / (slice.stops + 1)) * 100}%"></span>`).join('');
    return `<div class="fl-leg">
      <div class="fl-logo" style="background:${slice.airline.color}">${esc(slice.airline.code)}</div>
      <div class="fl-times">
        <div class="fl-time"><b>${fmtTime(slice.dep)}</b><span>${esc(slice.from)}</span></div>
        <div class="fl-path">
          <div class="small muted">${fmtDuration(slice.duration)}</div>
          <div class="fl-line">${stopDots}</div>
          <div class="xs muted">${stopsLabel(slice.stops)}${slice.layovers.length ? `, ${slice.layovers.map((l) => `${l.at} ${fmtDuration(l.mins)}`).join(', ')}` : ''}</div>
        </div>
        <div class="fl-time right"><b>${fmtTime(slice.arr)}${slice.arr >= 1440 ? '<sup>+1</sup>' : ''}</b><span>${esc(slice.to)}</span></div>
      </div>
    </div>`;
  }

  const flAlertId = () => `flight:${params.from}:${params.to}:${params.depart}`;

  function paintList() {
    if (state.step === 'ret') return paintReturn();
    const filtered = sortFlights(applyFlightFilters(outList, state.filters), state.sort);
    const slice = filtered.slice(0, state.shown);

    listEl.innerHTML = `
      <div class="res-hd">
        <div>
          <h1>${esc(A.city)} to ${esc(B.city)}</h1>
          <p class="small muted">${fmtDateDow(params.depart)}${params.trip === 'round' ? ` - ${fmtDateDow(params.return)}` : ''}
           , ${plural(travelers, 'traveler')}, ${cabinLabel(params.cabin)}, ${num(distanceMiles(params.from, params.to))} mi</p>
        </div>
        <div class="row gap-8">
        <button class="btn btn-neutral btn-sm" data-fl-track>${icon('tag', 18)} ${isAlerted(flAlertId()) ? 'Tracking' : 'Track prices'}</button>
        <label class="row gap-6 small"><span class="nowrap">Sort by</span>
          <select class="input" style="height:40px;width:auto" data-fl-sort>
            ${FLIGHT_SORTS.map((s) => `<option value="${s.key}" ${state.sort === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select></label>
      </div>
      ${feed.source !== 'generated' || feed.error ? `<div class="notice ${feed.error ? 'notice-warn' : 'notice-ok'} mb-16">
        ${icon(feed.error ? 'alert' : 'checkCircle', 18)}
        <div>${feed.error
          ? /no .*supplier is configured/i.test(feed.error)
            ? `<b>Flights are showing the sample catalogue.</b> <span class="small">Go live in ~2 minutes: create a free key at app.duffel.com/join (bookable offers) or travelpayouts.com (real cached fares), put it in <code>.env</code>, restart the server, searches switch to live automatically.</span>`
            : `<b>Showing generated results.</b> <span class="small">${esc(feed.error)}</span>`
          : `<b>Live fares from ${esc(sourceLabel(feed.source))}.</b> <span class="small">Round trips are priced as one offer.</span>`}</div>
      </div>` : ''}
      <p class="small muted mb-12">${filtered.length} of ${outList.length} flights${params.trip === 'round' ? ', prices shown are roundtrip, per traveler' : ', per traveler'}</p>

      ${filtered.length ? `<div class="res-list">
        ${slice.map((o) => `<article class="fl-card hoverable">
          <div class="fl-main">
            ${sliceHTML(o.slice, o)}
            ${o.returnSlice ? `<hr class="divider">${sliceHTML(o.returnSlice, o)}` : ''}
            <div class="row gap-16 wrap small muted">
              ${o.bags.checked ? `<span>${icon('suitcase', 14)} Checked bag included</span>` : `<span>${icon('suitcase', 14)} Carry-on only</span>`}
              ${o.wifi ? `<span>${icon('wifi', 14)} WiFi</span>` : ''}
              ${o.power ? `<span>${icon('refresh', 14)} Power outlets</span>` : ''}
              ${o.refundable ? '<span class="refund">Refundable</span>' : ''}
              ${o.co2 != null ? `<span>${icon('mountain', 14)} ${o.co2} kg CO₂e</span>` : ''}
              ${o.live ? `<span>${icon('checkCircle', 14)} ${o.rates?.length > 1
                ? `Best of ${o.rates.length} sellers` : o.priceOnly ? 'Live price' : 'Live fare'}</span>` : ''}
            </div>
          </div>
          <div class="fl-right">
            <div><span style="font-size:22px;font-weight:700">${money(o.price)}</span>
              <div class="xs muted">${params.trip === 'round' ? 'roundtrip' : 'one-way'} / traveler</div></div>
            <div class="xs muted">${money(o.price * travelers)} total</div>
            ${o.offerId && o.seats <= 4 ? `<div class="urgent">${o.seats} seats left</div>` : ''}
            <button class="btn btn-primary btn-sm" data-pick-out="${o.id}">Select</button>
            <button class="link-btn xs" data-detail="${o.id}">Flight details</button>
          </div>
        </article>`).join('')}
      </div>
      ${state.shown < filtered.length ? `<div class="center mt-24"><button class="btn btn-secondary" data-fl-more>Show more flights</button></div>` : ''}`
      : emptyState({ icon: 'plane', title: 'No flights match those filters', body: 'Try clearing a filter or two.' })}`;

    listEl.querySelector('[data-fl-track]')?.addEventListener('click', () => {
      const cheapest = filtered.length ? Math.min(...filtered.map((o) => o.price)) : 0;
      const on = toggleAlert({
        id: flAlertId(), kind: 'flight',
        title: `${A.city} → ${B.city}`,
        sub: `${fmtDate(params.depart)}${params.trip === 'round' ? ` - ${fmtDate(params.return)}` : ''}, ${cabinLabel(params.cabin)}`,
        href: `#/flights?from=${params.from}&to=${params.to}&depart=${params.depart}&return=${params.return}&trip=${params.trip}&cabin=${params.cabin}&adults=${params.adults}&children=${params.children}`,
        price: cheapest,
      });
      toast(on ? 'Tracking this route' : 'Stopped tracking');
      paintList();
    });
    listEl.querySelector('[data-fl-sort]')?.addEventListener('change', (e) => { state.sort = e.target.value; paintList(); });
    listEl.querySelector('[data-fl-more]')?.addEventListener('click', () => { state.shown += 8; paintList(); });
    listEl.querySelectorAll('[data-pick-out]').forEach((b) => b.addEventListener('click', () => {
      state.outbound = outList.find((o) => o.id === b.dataset.pickOut);
      if (liveOffers || params.trip !== 'round') goCheckout();
      else { state.step = 'ret'; state.shown = 8; paintList(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    }));
    listEl.querySelectorAll('[data-detail]').forEach((b) => b.addEventListener('click', () => showDetails(outList.find((o) => o.id === b.dataset.detail))));
  }

  /* ------------------------------------------------------- return step */
  function paintReturn() {
    const rets = returnOptions({ from: params.to, to: params.from, date: params.return, cabin: params.cabin });
    const out = state.outbound;

    listEl.innerHTML = `
      <div class="card card-pad mb-16" style="background:var(--blue-tint);border-color:var(--blue-tint-2)">
        <div class="row-between gap-16 wrap">
          <div class="grow">
            <div class="small b mb-4">${icon('check', 14)} Outbound selected, ${fmtDate(params.depart)}</div>
            ${sliceHTML(out.slice, out)}
          </div>
          <button class="btn btn-neutral btn-sm" data-change-out>Change</button>
        </div>
      </div>

      <div class="res-hd">
        <div><h1>Choose your return flight</h1>
          <p class="small muted">${esc(B.city)} to ${esc(A.city)}, ${fmtDateDow(params.return)}</p></div>
      </div>

      <div class="res-list">
        ${rets.slice(0, state.shown).map((o) => `<article class="fl-card hoverable">
          <div class="fl-main">${sliceHTML(o.slice, o)}
            <div class="row gap-16 wrap small muted">
              ${o.wifi ? `<span>${icon('wifi', 14)} WiFi</span>` : ''}
              <span>${icon('mountain', 14)} ${o.co2} kg CO₂e</span>
            </div>
          </div>
          <div class="fl-right">
            <div><span style="font-size:20px;font-weight:700">${o.delta === 0 ? 'Included' : `${o.delta > 0 ? '+' : '-'}${money(Math.abs(o.delta))}`}</span>
              <div class="xs muted">per traveler</div></div>
            <div class="small b">${money((out.price + o.delta) * travelers)} total</div>
            <button class="btn btn-primary btn-sm" data-pick-ret="${o.id}">Select</button>
          </div>
        </article>`).join('')}
      </div>
      ${state.shown < rets.length ? `<div class="center mt-24"><button class="btn btn-secondary" data-fl-more>Show more</button></div>` : ''}`;

    listEl.querySelector('[data-change-out]').addEventListener('click', () => {
      state.step = 'out'; state.outbound = null; state.shown = 8; paintList();
    });
    listEl.querySelector('[data-fl-more]')?.addEventListener('click', () => { state.shown += 8; paintList(); });
    listEl.querySelectorAll('[data-pick-ret]').forEach((b) => b.addEventListener('click', () => goCheckout(b.dataset.pickRet)));
  }

  function goCheckout(retId) {
    const p = new URLSearchParams({
      type: 'flight', from: params.from, to: params.to, depart: params.depart,
      trip: params.trip, cabin: params.cabin, adults: params.adults, children: params.children,
      out: state.outbound.id,
    });
    if (params.trip === 'round') { p.set('return', params.return); if (retId) p.set('ret', retId); }
    go(`/checkout?${p.toString()}`);
  }

  function showDetails(o) {
    openModal({
      title: 'Flight details',
      body: o.slice.segments.map((s, i) => `
        <div class="row gap-12 mb-12">
          <span class="fl-logo" style="background:${s.airline.color}">${esc(s.airline.code)}</span>
          <div class="grow">
            <b>${esc(s.airline.name)} ${esc(s.no)}</b>
            <div class="small muted">${esc(s.aircraft)}, ${fmtDuration(s.duration)}</div>
            <div class="small mt-4">${fmtTime(s.dep)} ${esc(s.from)} → ${fmtTime(s.arr)} ${esc(s.to)}</div>
          </div>
        </div>
        ${o.slice.layovers[i] ? `<div class="notice notice-info mb-12">${icon('clock', 16)}
          <span>${fmtDuration(o.slice.layovers[i].mins)} layover in ${esc(o.slice.layovers[i].at)}</span></div>` : ''}`).join('')
        + `<hr class="divider mt-8 mb-12">
        <div class="kv"><span class="muted">Cabin</span><span>${cabinLabel(o.cabin)}</span></div>
        <div class="kv"><span class="muted">Baggage</span><span>${o.bags.checked ? '1 checked bag + carry-on' : 'Carry-on only'}</span></div>
        <div class="kv"><span class="muted">Changes</span><span>${o.changeFee ? `${money(o.changeFee)} change fee` : 'Free changes'}</span></div>
        <div class="kv"><span class="muted">Emissions</span><span>${o.co2} kg CO₂e per traveler</span></div>`,
      footer: '<button class="btn btn-neutral" data-close>Close</button>',
    });
  }

  paintFilters();
  paintList();
  document.title = `${A.city} to ${B.city} flights | ${BRAND.full}`;
}

/* -------------------------------------------------------------- landing */
function renderLanding(root) {
  const f = getSearch('flights');
  const popular = ['JFK', 'LHR', 'CDG', 'HND', 'LAX', 'MIA', 'CUN', 'BCN'].map(getAirport).filter(Boolean);

  root.innerHTML = `
  <section class="hero">
    <div class="hero-inner page">
      <h1 class="hero-title">Find your next flight</h1>
      ${searchWidgetHTML({ tab: 'flights' })}
    </div>
  </section>
  <div class="page">
    <section class="sec">
      <div class="sec-hd"><h2>Popular flight routes from ${esc(f.from)}</h2></div>
      <div class="grid-4">
        ${popular.map((a) => `<a class="card hoverable" href="#/flights?from=${f.fromId}&to=${a.code}&depart=${addDays(todayISO(), 21)}&return=${addDays(todayISO(), 26)}&trip=round&cabin=economy&adults=1&children=0" style="text-decoration:none;color:inherit">
          <img src="${photo(`route-${a.code}`, getDest(a.destId)?.kind || 'city', 500, 300)}" alt="" style="width:100%;height:150px;object-fit:cover">
          <div class="card-pad">
            <b>${esc(a.city)}</b>
            <div class="small muted">${esc(a.country)}, ${esc(a.code)}</div>
            <div class="small mt-4">${num(distanceMiles(f.fromId, a.code))} mi</div>
          </div></a>`).join('')}
      </div>
    </section>
    <section class="sec">
      <div class="props">
        <div class="prop">${icon('tag', 40)}<h3>Price transparency</h3><p>Every fare shows the full price including taxes and carrier fees.</p></div>
        <div class="prop">${icon('shield', 40)}<h3>Flexible fares</h3><p>Filter for refundable tickets and free changes in one click.</p></div>
        <div class="prop">${icon('key', 40)}<h3>Earn on every flight</h3><p>Collect ${esc(BRAND.cash)} on flights and spend it on hotels.</p></div>
      </div>
    </section>
  </div>`;
  mountSearchWidget(root);
  document.title = `Flights | ${BRAND.full}`;
}
