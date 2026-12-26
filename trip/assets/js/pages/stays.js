/* ==========================================================================
   stays.js, hotel search results
   ========================================================================== */

import {
  esc, money, num, plural, fmtDate, todayISO, addDays, diffDays, wait, clamp, qs,
} from '../core/util.js';
import { icon } from '../core/icons.js';
import { photo } from '../core/img.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import {
  resultCardHTML, wireCarousels, wireFavs, skeletonRows, emptyState, decRooms, encRooms,
  guestsLabel, destCardHTML, stayLink,
} from '../ui/components.js';
import {
  getHotels, applyFilters, sortHotels, facetCounts, defaultFilters, propertyTypeList,
  AMENITIES, FILTER_AMENITIES, SORTS, PRICE_MAX, quote,
} from '../data/hotels.js';
import { getDest, DESTINATIONS, label, searchDests } from '../data/geo.js';
import { setSearch, getSearch, isAlerted, toggleAlert } from '../core/store.js';
import { searchStays, isLive, sourceLabel } from '../data/providers.js';
import { toast } from '../ui/overlays.js';
import { BRAND } from '../ui/header.js';

import { CHAIN_GROUPS } from '../data/brands.js';
const PER_PAGE = 25;   // one screenful of results, like the big OTAs

export async function renderStays(root, ctx) {
  const q = ctx.query;
  const destId = q.dest || getSearch('stays').destId || 'san-diego';
  const dest = getDest(destId);
  if (!dest) { root.innerHTML = emptyState({ title: 'Destination not found', body: 'Try searching for another city.' }); return; }

  const search = {
    destId,
    dest: q.q || label(dest),
    checkin: q.checkin || addDays(todayISO(), 1),
    checkout: q.checkout || addDays(todayISO(), 2),
    rooms: decRooms(q.rooms),
  };
  setSearch('stays', search);

  const state = {
    filters: { ...defaultFilters(), types: q.homes ? ['vacation', 'apartment', 'villa', 'cabin', 'cottage'] : (q.type ? [q.type] : []) },
    sort: q.sort || 'recommended',
    page: 1,
    showMap: false,
    highlight: null,
  };
  if (q.type === 'vacation-homes') state.filters.types = ['vacation'];
  if (q.type === 'apartments') state.filters.types = ['apartment', 'aparthotel'];
  if (q.type === 'cabins') state.filters.types = ['cabin'];
  if (q.type === 'cottages') state.filters.types = ['cottage'];
  if (q.type === 'villas') state.filters.types = ['villa'];

  const nights = Math.max(1, diffDays(search.checkin, search.checkout));

  /* --------------------------------------------------------- shell */
  root.innerHTML = `
    <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'stays', compact: true })}</div></div>
    <div class="page-wide">
      <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)}
        <a href="#/hotels?dest=${dest.id}">${esc(dest.country)}</a> ${icon('chevronR', 12)}
        <span>${esc(dest.city)}</span></nav>
      <div class="results" id="results">
        <aside class="filters" id="filters"></aside>
        <div id="list-col">${skeletonRows(6)}</div>
        <div class="map-panel hidden" id="map-panel"></div>
      </div>
    </div>`;

  mountSearchWidget(root, { compact: true });

  const listCol = root.querySelector('#list-col');
  const filtersEl = root.querySelector('#filters');
  const mapEl = root.querySelector('#map-panel');

  // Generated catalogue, or a live supplier via our own /api proxy.
  const totalGuests = search.rooms.reduce((n, r) => n + r.adults, 0);
  const feed = await searchStays({
    destId,
    checkin: search.checkin,
    checkout: search.checkout,
    rooms: search.rooms.length,
    adults: Math.max(1, Math.round(totalGuests / search.rooms.length)),
  });
  if (!feed.hotels.length) await wait(220);
  const all = feed.hotels;

  /* -------------------------------------------------------- rendering */
  function visible() {
    return sortHotels(applyFilters(all, state.filters, search), state.sort, search);
  }

  function paintFilters() {
    const counts = facetCounts(all, search);
    const f = state.filters;
    const price = f.price || [0, PRICE_MAX];

    filtersEl.innerHTML = `
      <div class="row-between mb-8">
        <h3>Filter by</h3>
        <button class="link-btn small" data-clear-all>Clear all</button>
      </div>

      <div class="fgroup">
        <h4>Popular filters</h4>
        ${[
          ['payment', 'refundable', 'Fully refundable', counts.payment.refundable],
          ['payment', 'paylater', 'Reserve now, pay later', counts.payment.paylater],
          ['amenities', 'breakfast', 'Breakfast included', counts.amenities.breakfast],
          ['amenities', 'pool', 'Pool', counts.amenities.pool],
          ['amenities', 'pet', 'Pet friendly', counts.amenities.pet],
          ['amenities', 'hottub', 'Hot tub', counts.amenities.hottub],
        ]
          // A filter that matches nothing is a dead end — omit it, unless it is
          // already applied, in which case the user needs a way to switch it off.
          .filter(([grp, key, , n]) => n > 0 || state.filters[grp]?.includes(key))
          .map(([grp, key, lab, n]) => cbRow(grp, key, lab, n || 0)).join('')}
        ${all.some((h) => h.vip) || f.vip ? `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-flag="vip" ${f.vip ? 'checked' : ''}><span class="cb-box"></span>
          <span>VIP Access properties</span><span class="cb-count">${all.filter((h) => h.vip).length}</span>
        </label>` : ''}
        <label class="cb" style="padding:6px 0">
          <input type="checkbox" data-flag="deals" ${f.deals ? 'checked' : ''}><span class="cb-box"></span>
          <span>Deals &amp; discounts</span>
        </label>
      </div>

      <div class="fgroup">
        <h4>Price per night</h4>
        <div class="row-between small mb-8">
          <span>${money(price[0])}</span>
          <span>${price[1] >= PRICE_MAX ? `${money(PRICE_MAX)}+` : money(price[1])}</span>
        </div>
        <div class="range">
          <div class="range-track"></div>
          <div class="range-fill" id="range-fill"></div>
          <input type="range" min="0" max="${PRICE_MAX}" step="10" value="${price[0]}" data-price="0" aria-label="Minimum price">
          <input type="range" min="0" max="${PRICE_MAX}" step="10" value="${price[1]}" data-price="1" aria-label="Maximum price">
        </div>
      </div>

      ${[9, 8, 7].some((v) => counts.rating[v]) ? `<div class="fgroup">
        <h4>Guest rating</h4>
        ${[[9, 'Wonderful 9+'], [8, 'Very good 8+'], [7, 'Good 7+'], [0, 'Any rating']]
          // Suppliers without guest scores would otherwise offer ratings that match nothing.
          .filter(([v]) => v === 0 || counts.rating[v] || f.rating === v)
          .map(([v, lab]) => `
          <label class="cb radio" style="padding:6px 0">
            <input type="radio" name="rating" value="${v}" ${f.rating === v ? 'checked' : ''}><span class="cb-box"></span>
            <span>${lab}</span>${v ? `<span class="cb-count">${counts.rating[v] || 0}</span>` : ''}
          </label>`).join('')}
      </div>` : ''}

      <div class="fgroup">
        <h4>Star rating</h4>
        <div class="pillbar">
          ${[2, 3, 4, 5].map((s) => `<button class="pill-toggle" data-star="${s}"
            aria-pressed="${f.stars.includes(s) ? 'true' : 'false'}">${s}${icon('star', 13)}</button>`).join('')}
        </div>
      </div>

      <div class="fgroup">
        <h4>Property type</h4>
        ${propertyTypeList().filter((t) => counts.types[t.key]).map((t) =>
          cbRow('types', t.key, t.label, counts.types[t.key])).join('')}
      </div>

      ${Object.keys(counts.chains).length || f.chains.length ? `<div class="fgroup">
        <h4>Hotel chain</h4>
        ${CHAIN_GROUPS
          .filter((g) => counts.chains[g.key] || f.chains.includes(g.key))
          .sort((a, b) => (counts.chains[b.key] || 0) - (counts.chains[a.key] || 0))
          .slice(0, 10)
          .map((g) => cbRow('chains', g.key, g.label, counts.chains[g.key] || 0)).join('')}
      </div>` : ''}

      <div class="fgroup">
        <h4>Amenities</h4>
        ${FILTER_AMENITIES.filter((a) => counts.amenities[a]).map((a) =>
          cbRow('amenities', a, AMENITIES[a].label, counts.amenities[a])).join('')}
      </div>

      <div class="fgroup" style="border-bottom:0">
        <h4>Neighbourhood</h4>
        ${Object.entries(counts.areas).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([area, n]) =>
          cbRow('areas', area, area, n)).join('')}
      </div>`;

    updateRangeFill();
    bindFilters();
  }

  function cbRow(group, key, lab, n) {
    const checked = state.filters[group]?.includes(key);
    return `<label class="cb" style="padding:6px 0">
      <input type="checkbox" data-g="${group}" data-k="${esc(key)}" ${checked ? 'checked' : ''}>
      <span class="cb-box"></span><span>${esc(lab)}</span>
      ${n != null ? `<span class="cb-count">${n}</span>` : ''}</label>`;
  }

  function updateRangeFill() {
    const fill = filtersEl.querySelector('#range-fill');
    if (!fill) return;
    const [a, b] = state.filters.price || [0, PRICE_MAX];
    fill.style.left = `${(a / PRICE_MAX) * 100}%`;
    fill.style.width = `${((b - a) / PRICE_MAX) * 100}%`;
  }

  function bindFilters() {
    filtersEl.querySelectorAll('[data-g]').forEach((cb) => cb.addEventListener('change', () => {
      const g = cb.dataset.g, k = cb.dataset.k;
      const arr = new Set(state.filters[g]);
      cb.checked ? arr.add(k) : arr.delete(k);
      state.filters[g] = [...arr];
      state.page = 1;
      paintList(); paintFilters();
    }));
    filtersEl.querySelectorAll('[data-flag]').forEach((cb) => cb.addEventListener('change', () => {
      state.filters[cb.dataset.flag] = cb.checked;
      state.page = 1; paintList(); paintFilters();
    }));
    filtersEl.querySelectorAll('[name="rating"]').forEach((r) => r.addEventListener('change', () => {
      state.filters.rating = +r.value; state.page = 1; paintList(); paintFilters();
    }));
    filtersEl.querySelectorAll('[data-star]').forEach((b) => b.addEventListener('click', () => {
      const s = +b.dataset.star;
      const set = new Set(state.filters.stars);
      set.has(s) ? set.delete(s) : set.add(s);
      state.filters.stars = [...set];
      state.page = 1; paintList(); paintFilters();
    }));
    const inputs = filtersEl.querySelectorAll('[data-price]');
    inputs.forEach((inp) => inp.addEventListener('input', () => {
      let a = +inputs[0].value, b = +inputs[1].value;
      if (a > b) { if (inp.dataset.price === '0') a = b; else b = a; inputs[0].value = a; inputs[1].value = b; }
      state.filters.price = [a, b];
      updateRangeFill();
      filtersEl.querySelector('.fgroup .row-between.small').innerHTML =
        `<span>${money(a)}</span><span>${b >= PRICE_MAX ? `${money(PRICE_MAX)}+` : money(b)}</span>`;
    }));
    inputs.forEach((inp) => inp.addEventListener('change', () => { state.page = 1; paintList(); }));
    filtersEl.querySelector('[data-clear-all]').addEventListener('click', () => {
      state.filters = defaultFilters(); state.page = 1; paintFilters(); paintList();
      toast('Filters cleared');
    });
  }

  function activeChips() {
    const f = state.filters, chips = [];
    f.types.forEach((t) => chips.push(['types', t, propertyTypeList().find((p) => p.key === t)?.label || t]));
    f.amenities.forEach((a) => chips.push(['amenities', a, AMENITIES[a]?.label || a]));
    f.payment.forEach((p) => chips.push(['payment', p, p === 'refundable' ? 'Fully refundable' : 'Reserve now, pay later']));
    f.areas.forEach((a) => chips.push(['areas', a, a]));
    f.stars.forEach((s) => chips.push(['stars', s, `${s} star`]));
    if (f.rating) chips.push(['rating', f.rating, `${f.rating}+ rating`]);
    if (f.vip) chips.push(['vip', true, 'VIP Access']);
    if (f.deals) chips.push(['deals', true, 'Deals & discounts']);
    if (f.price) chips.push(['price', null, `${money(f.price[0])} - ${f.price[1] >= PRICE_MAX ? `${money(PRICE_MAX)}+` : money(f.price[1])}`]);
    return chips;
  }

  const alertId = () => `stay:${destId}:${search.checkin}:${search.checkout}`;
  const alertOn = () => isAlerted(alertId());

  function paintList() {
    const list = visible();
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * PER_PAGE;
    const slice = list.slice(start, start + PER_PAGE);
    const chips = activeChips();

    listCol.innerHTML = `
      <div class="res-hd">
        <div>
          <h1>${esc(dest.city)}: ${num(list.length)} ${plural(list.length, 'property', 'properties').split(' ').slice(1).join(' ')} found</h1>
          <p class="small muted">${fmtDate(search.checkin)} - ${fmtDate(search.checkout)}, ${plural(nights, 'night')}, ${guestsLabel(search.rooms)}</p>
        </div>
        <div class="row gap-8">
          <label class="row gap-6 small">
            <span class="nowrap">Sort by</span>
            <select class="input" style="height:40px;width:auto" data-sort>
              ${SORTS.map((s) => `<option value="${s.key}" ${state.sort === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}
            </select>
          </label>
          <button class="btn btn-neutral btn-sm" data-track>${icon('tag', 18)} ${alertOn() ? 'Tracking' : 'Track prices'}</button>
          <button class="btn btn-neutral btn-sm" data-map>${icon('map', 18)} ${state.showMap ? 'Hide map' : 'Show map'}</button>
        </div>
      </div>

      ${feed.source !== 'generated' || feed.error ? `<div class="notice ${feed.error ? 'notice-warn' : 'notice-ok'} mb-16">
        ${icon(feed.error ? 'alert' : 'checkCircle', 18)}
        <div>${feed.error
          ? `<b>Showing generated results.</b> <span class="small">${esc(feed.error)}</span>`
          : feed.hasPricing === false
            ? `<b>Real properties from ${esc(sourceLabel(feed.source))}.</b> <span class="small">Names, locations and amenities are real. ${esc(sourceLabel(feed.source))} holds no rates, so prices shown are indicative, not bookable quotes.</span>`
            : `<b>Live availability from ${esc(sourceLabel(feed.source))}.</b> <span class="small">Rates and inventory are the supplier's.</span>`}</div>
      </div>` : ''}

      ${(() => {
        // Don't make them think: 600 options need a starting point. The top
        // of the Recommended blend (rating x reviews x value) is the answer,
        // said out loud — regardless of the sort they are browsing with.
        if (list.length < 5) return '';
        const top = state.sort === 'recommended' ? list[0] : sortHotels(list, 'recommended', search)[0];
        const q = quote(top, search);
        return `<a class="top-pick" href="${stayLink(top.id, search)}">
          <span class="chip chip-blue nowrap">${icon('sparkle', 12)} Top pick</span>
          <span class="grow"><b>${esc(top.name)}</b>
            <span class="small muted" style="display:block">${top.score != null ? `${top.score.toFixed(1)} guest score, ` : ''}best blend of rating, reviews and price for your dates</span></span>
          <span class="right nowrap"><b>${money(q.nightly)}</b><span class="small muted" style="display:block">a night</span></span>
        </a>`;
      })()}
      ${chips.length ? `<div class="chips-row">
        ${chips.map(([g, k, lab]) => `<span class="chip-x">${esc(lab)}
          <button data-unchip="${g}" data-k="${esc(String(k))}" aria-label="Remove ${esc(lab)}">${icon('x', 14)}</button></span>`).join('')}
      </div>` : ''}

      ${list.length ? `
        <div class="res-list">${slice.map((h) => resultCardHTML(h, search)).join('')}</div>
        ${pagerHTML(state.page, pages, start, slice.length, list.length)}
      ` : emptyState({
        title: 'No properties match those filters',
        body: 'Try removing a filter or widening your price range.',
        cta: '<button class="btn btn-primary mt-16" data-clear-all-2>Clear all filters</button>',
      })}

      <section class="sec">
        <div class="sec-hd"><h2>Travellers also viewed</h2></div>
        <div class="grid-3">
          ${nearby(dest, 3).map((d) => destCardHTML({
            href: `#/hotels?dest=${d.id}&q=${encodeURIComponent(label(d))}&checkin=${search.checkin}&checkout=${search.checkout}&rooms=${encRooms(search.rooms)}`,
            images: [photo(`nearby-${d.id}`, d.kind, 700, 400)],
            title: d.city,
            sub: `${Math.round(dist(dest, d))} miles away`,
            price: d.price,
          })).join('')}
        </div>
      </section>`;

    listCol.querySelector('[data-sort]')?.addEventListener('change', (e) => { state.sort = e.target.value; paintList(); });
    listCol.querySelector('[data-track]')?.addEventListener('click', () => {
      const cheapest = list.length ? Math.min(...list.map((h) => quote(h, search).nightly)) : 0;
      const on = toggleAlert({
        id: alertId(), kind: 'stay',
        title: `Stays in ${dest.city}`,
        sub: `${fmtDate(search.checkin)} - ${fmtDate(search.checkout)}, ${guestsLabel(search.rooms)}`,
        href: `#/hotels?dest=${destId}&checkin=${search.checkin}&checkout=${search.checkout}&rooms=${encRooms(search.rooms)}`,
        price: cheapest,
      });
      toast(on ? `Tracking ${dest.city}, we will show price changes here` : 'Stopped tracking');
      paintList();
    });

    listCol.querySelector('[data-map]')?.addEventListener('click', () => {
      state.showMap = !state.showMap;
      root.querySelector('#results').classList.toggle('with-map', state.showMap);
      mapEl.classList.toggle('hidden', !state.showMap);
      if (state.showMap) paintMap();
      paintList();
    });
    listCol.querySelectorAll('[data-page]').forEach((b) => b.addEventListener('click', () => {
      state.page = Number(b.dataset.page);
      paintList();
      // A new page starts at the top of the list, not wherever the last one ended.
      root.querySelector('#list-col').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    listCol.querySelector('[data-clear-all-2]')?.addEventListener('click', () => {
      state.filters = defaultFilters(); paintFilters(); paintList();
    });
    listCol.querySelectorAll('[data-unchip]').forEach((b) => b.addEventListener('click', () => {
      const g = b.dataset.unchip, k = b.dataset.k;
      if (g === 'vip' || g === 'deals') state.filters[g] = false;
      else if (g === 'rating') state.filters.rating = 0;
      else if (g === 'price') state.filters.price = null;
      else if (g === 'stars') state.filters.stars = state.filters.stars.filter((s) => String(s) !== k);
      else state.filters[g] = state.filters[g].filter((v) => v !== k);
      paintFilters(); paintList();
    }));

    if (state.showMap) paintMap();
    document.title = `${dest.city} hotels | ${BRAND.full}`;
  }

  /* ------------------------------------------------------------- map */
  function paintMap() {
    const list = visible().slice(0, 40);
    if (!list.length) { mapEl.innerHTML = '<div class="empty">No properties to plot</div>'; return; }
    const lats = list.map((h) => h.lat), lngs = list.map((h) => h.lng);
    const pad = 0.02;
    const minLat = Math.min(...lats) - pad, maxLat = Math.max(...lats) + pad;
    const minLng = Math.min(...lngs) - pad, maxLng = Math.max(...lngs) + pad;
    const W = 800, H = 900;
    const X = (lng) => ((lng - minLng) / (maxLng - minLng)) * (W - 90) + 45;
    const Y = (lat) => H - (((lat - minLat) / (maxLat - minLat)) * (H - 90) + 45);

    // Stylised street grid so pins have context.
    const streets = Array.from({ length: 9 }, (_, i) =>
      `<path d="M0 ${(i + 1) * (H / 10)} H${W}" stroke="#cfdce8" stroke-width="${i % 3 === 0 ? 7 : 3}"/>` +
      `<path d="M${(i + 1) * (W / 10)} 0 V${H}" stroke="#cfdce8" stroke-width="${i % 4 === 0 ? 7 : 3}"/>`).join('');

    mapEl.innerHTML = `<svg class="map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map of properties">
      <rect width="${W}" height="${H}" fill="#e8f0f6"/>
      ${streets}
      <ellipse cx="${W * 0.22}" cy="${H * 0.7}" rx="150" ry="110" fill="#cfe6d4" opacity=".8"/>
      <ellipse cx="${W * 0.8}" cy="${H * 0.28}" rx="120" ry="90" fill="#bcdcef" opacity=".9"/>
      ${list.map((h, i) => {
        const p = quote(h, search);
        const x = X(h.lng), y = Y(h.lat);
        const txt = money(p.nightly);
        const w = 20 + txt.length * 7.5;
        return `<g class="map-pin" data-pin="${h.id}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">
          <rect x="${-w / 2}" y="-13" width="${w}" height="26" rx="13" stroke-width="1.5"/>
          <text x="0" y="4" text-anchor="middle">${txt}</text>
        </g>`;
      }).join('')}
    </svg>`;

    mapEl.querySelectorAll('[data-pin]').forEach((g) => g.addEventListener('click', () => {
      mapEl.querySelectorAll('[data-pin]').forEach((x) => x.classList.remove('on'));
      g.classList.add('on');
      const card = listCol.querySelector(`[data-hotel="${g.dataset.pin}"]`);
      if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); card.style.boxShadow = 'var(--sh-2)'; }
    }));
  }

  paintFilters();
  paintList();
  wireCarousels(listCol);
  wireFavs(listCol);
}

/**
 * Numbered pager. Only a window of page numbers is shown, so 60 pages does not
 * produce 60 buttons.
 */
function pagerHTML(page, pages, start, count, total) {
  const label = `<p class="small muted center mt-12">Showing ${num(start + 1)}-${num(start + count)} of ${num(total)} properties</p>`;
  if (pages <= 1) return label;

  const nums = [];
  const span = 2;
  for (let p = 1; p <= pages; p++) {
    const near = Math.abs(p - page) <= span;
    if (p === 1 || p === pages || near) nums.push(p);
    else if (nums[nums.length - 1] !== '...') nums.push('...');
  }

  return `<nav class="pager mt-24" aria-label="Search result pages">
      <button class="pager-btn" data-page="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Previous page">${icon('chevronL', 18)}</button>
      ${nums.map((n) => (n === '...'
        ? '<span class="pager-gap">…</span>'
        : `<button class="pager-btn ${n === page ? 'on' : ''}" data-page="${n}" ${n === page ? 'aria-current="page"' : ''}>${n}</button>`)).join('')}
      <button class="pager-btn" data-page="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="Next page">${icon('chevronR', 18)}</button>
    </nav>
    ${label}`;
}

/* ----------------------------------------------------------- utilities */
function dist(a, b) {
  const R = 3958.8, toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function nearby(dest, n = 3) {
  return DESTINATIONS.filter((d) => d.id !== dest.id)
    .map((d) => ({ d, km: dist(dest, d) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n)
    .map((x) => x.d);
}
