/* ==========================================================================
   things.js, things to do (activities) search, results and booking
   ========================================================================== */

import { esc, money, num, plural, fmtDateDow, addDays, todayISO, wait, clamp } from '../core/util.js';
import { icon } from '../core/icons.js';
import { photo, heroPhoto } from '../core/img.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import { carouselHTML, wireCarousels, wireFavs, favHTML, scoreHTML, emptyState, skeletonGrid } from '../ui/components.js';
import {
  getActivities, getActivity, applyActivityFilters, sortActivities, defaultActivityFilters,
  ACTIVITY_CATEGORIES, ACTIVITY_SORTS,
} from '../data/activities.js';
import { getDest, DESTINATIONS, label } from '../data/geo.js';
import { getSearch, setSearch } from '../core/store.js';
import { openModal, toast } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

export async function renderThings(root, ctx) {
  const q = ctx.query;
  if (!q.dest) return renderLanding(root);

  const dest = getDest(q.dest);
  if (!dest) { root.innerHTML = emptyState({ title: 'Destination not found' }); return; }
  const date = q.date || addDays(todayISO(), 7);
  setSearch('things', { dest: label(dest), destId: dest.id, date });

  const state = { filters: defaultActivityFilters(), sort: 'recommended', shown: 12 };

  root.innerHTML = `
    <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'things', compact: true })}</div></div>
    <div class="page-wide">
      <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)} <a href="#/things">Things to do</a>
        ${icon('chevronR', 12)} <span>${esc(dest.city)}</span></nav>
      <div class="results">
        <aside class="filters" id="th-filters"></aside>
        <div id="th-list">${skeletonGrid(6)}</div>
      </div>
    </div>`;

  mountSearchWidget(root, { compact: true });
  await wait(200);

  const all = getActivities(dest.id);
  const listEl = root.querySelector('#th-list');
  const filtersEl = root.querySelector('#th-filters');

  function paintFilters() {
    const f = state.filters;
    const maxP = Math.max(...all.map((a) => a.price));
    const counts = {};
    all.forEach((a) => { counts[a.category] = (counts[a.category] || 0) + 1; });

    filtersEl.innerHTML = `
      <div class="row-between mb-8"><h3>Filter by</h3><button class="link-btn small" data-clear>Clear all</button></div>
      <div class="fgroup"><h4>Category</h4>
        ${ACTIVITY_CATEGORIES.filter((c) => counts[c.key]).map((c) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-ag="categories" data-av="${c.key}" ${f.categories.includes(c.key) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${c.label}</span><span class="cb-count">${counts[c.key]}</span></label>`).join('')}</div>
      <div class="fgroup"><h4>Price per person</h4>
        <div class="small mb-8">Up to ${money(f.maxPrice ?? maxP)}</div>
        <input type="range" min="0" max="${maxP}" step="5" value="${f.maxPrice ?? maxP}" data-amax style="width:100%"></div>
      <div class="fgroup"><h4>Traveller rating</h4>
        ${[[9, '9+ Wonderful'], [8, '8+ Very good'], [0, 'Any']].map(([v, l]) => `<label class="cb radio" style="padding:6px 0">
          <input type="radio" name="arating" value="${v}" ${f.rating === v ? 'checked' : ''}><span class="cb-box"></span><span>${l}</span></label>`).join('')}</div>
      <div class="fgroup" style="border-bottom:0"><h4>Options</h4>
        ${[['freeCancel', 'Free cancellation'], ['instant', 'Instant confirmation'], ['pickup', 'Hotel pickup']].map(([k, l]) =>
          `<label class="cb" style="padding:6px 0"><input type="checkbox" data-ag="features" data-av="${k}" ${f.features.includes(k) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${l}</span></label>`).join('')}</div>`;

    filtersEl.querySelectorAll('[data-ag]').forEach((cb) => cb.addEventListener('change', () => {
      const g = cb.dataset.ag, v = cb.dataset.av;
      const set = new Set(state.filters[g]);
      cb.checked ? set.add(v) : set.delete(v);
      state.filters[g] = [...set]; paintList();
    }));
    filtersEl.querySelectorAll('[name="arating"]').forEach((r) => r.addEventListener('change', () => {
      state.filters.rating = +r.value; paintList();
    }));
    filtersEl.querySelector('[data-amax]').addEventListener('input', (e) => {
      state.filters.maxPrice = +e.target.value;
      e.target.previousElementSibling.textContent = `Up to ${money(+e.target.value)}`;
    });
    filtersEl.querySelector('[data-amax]').addEventListener('change', paintList);
    filtersEl.querySelector('[data-clear]').addEventListener('click', () => {
      state.filters = defaultActivityFilters(); paintFilters(); paintList(); toast('Filters cleared');
    });
  }

  function paintList() {
    const list = sortActivities(applyActivityFilters(all, state.filters), state.sort);
    listEl.innerHTML = `
      <div class="res-hd">
        <div><h1>Things to do in ${esc(dest.city)}</h1>
          <p class="small muted">${list.length} experiences, ${fmtDateDow(date)}</p></div>
        <label class="row gap-6 small"><span class="nowrap">Sort by</span>
          <select class="input" style="height:40px;width:auto" data-asort>
            ${ACTIVITY_SORTS.map((s) => `<option value="${s.key}" ${state.sort === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select></label>
      </div>
      ${list.length ? `<div class="grid-3">
        ${list.slice(0, state.shown).map((a) => `<article class="pcard">
          <div style="position:relative">
            ${carouselHTML(a.images, { alt: a.name })}
            ${favHTML({ id: a.id, kind: 'activity', name: a.name, sub: dest.city, image: a.image, destId: dest.id })}
            <span class="badge-tl chip chip-navy">${esc(a.categoryLabel)}</span>
          </div>
          <a class="pcard-title" href="#" data-act="${a.id}">${esc(a.name)}</a>
          <div class="pcard-sub">${icon('clock', 13)} ${esc(a.duration)}${a.freeCancel ? ', Free cancellation' : ''}</div>
          ${scoreHTML(a.score, a.scoreWord, a.reviews)}
          <div class="price-line">
            ${a.strike ? `<span class="strike small">${money(a.strike)}</span>` : ''}
            <span class="price-now">${money(a.price)}</span><span class="small muted">per person</span>
          </div>
        </article>`).join('')}
      </div>
      ${state.shown < list.length ? `<div class="center mt-24"><button class="btn btn-secondary" data-amore>Show more</button></div>` : ''}`
      : emptyState({ icon: 'ticket', title: 'Nothing matches those filters', body: 'Try another category or price range.' })}`;

    listEl.querySelector('[data-asort]')?.addEventListener('change', (e) => { state.sort = e.target.value; paintList(); });
    listEl.querySelector('[data-amore]')?.addEventListener('click', () => { state.shown += 12; paintList(); });
    listEl.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault(); openActivity(getActivity(b.dataset.act), date);
    }));
    wireCarousels(listEl); wireFavs(listEl);
  }

  paintFilters(); paintList();
  document.title = `Things to do in ${dest.city} | ${BRAND.full}`;
}

/* --------------------------------------------------------- detail modal */
function openActivity(a, date) {
  if (!a) return;
  let qty = 2;
  let time = a.times[0];

  openModal({
    title: a.name, size: 'wide',
    body: `
      <img src="${a.images[0]}" alt="" style="width:100%;height:260px;object-fit:cover;border-radius:12px" class="mb-16">
      <div class="row gap-8 wrap mb-12">
        <span class="chip chip-tint">${esc(a.categoryLabel)}</span>
        <span class="chip chip-grey">${icon('clock', 12)} ${esc(a.duration)}</span>
        ${a.freeCancel ? '<span class="chip chip-greent">Free cancellation</span>' : ''}
        ${a.instant ? '<span class="chip chip-greent">Instant confirmation</span>' : ''}
      </div>
      ${scoreHTML(a.score, a.scoreWord, a.reviews)}
      <p class="mt-12" style="font-size:15px">${esc(a.blurb)}</p>
      <h3 class="mt-16 mb-8" style="font-size:16px">What's included</h3>
      <ul class="amen-grid">${a.includes.map((i) => `<li>${icon('check', 16)}${esc(i)}</li>`).join('')}</ul>
      <h3 class="mt-16 mb-8" style="font-size:16px">Good to know</h3>
      <div class="kv"><span class="muted">Languages</span><span>${a.languages.join(', ')}</span></div>
      <div class="kv"><span class="muted">Group size</span><span>Up to ${a.groupMax} travellers</span></div>
      <div class="kv"><span class="muted">Hotel pickup</span><span>${a.pickup ? 'Included' : 'Not included'}</span></div>

      <hr class="divider mt-16 mb-16">
      <div class="form-grid">
        <div><label class="lbl" for="a-time">Start time</label>
          <select class="input" id="a-time">${a.times.map((t) => `<option>${t}</option>`).join('')}</select></div>
        <div><label class="lbl" for="a-qty">Travellers</label>
          <select class="input" id="a-qty">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}" ${i + 1 === 2 ? 'selected' : ''}>${plural(i + 1, 'traveler')}</option>`).join('')}</select></div>
      </div>
      <div class="kv total mt-16"><span>Total</span><span id="a-total">${money(a.price * 2)}</span></div>`,
    footer: `<button class="btn btn-neutral" data-close>Close</button>
             <button class="btn btn-primary" data-book>Book now</button>`,
    onMount(el, close) {
      const total = el.querySelector('#a-total');
      el.querySelector('#a-qty').addEventListener('change', (e) => { qty = +e.target.value; total.textContent = money(a.price * qty); });
      el.querySelector('#a-time').addEventListener('change', (e) => { time = e.target.value; });
      el.querySelector('[data-book]').addEventListener('click', () => {
        close();
        go(`/checkout?type=activity&act=${a.id}&date=${date}&qty=${qty}&time=${encodeURIComponent(time)}`);
      });
    },
  });
}

/* -------------------------------------------------------------- landing */
function renderLanding(root) {
  const picks = DESTINATIONS.filter((d) => ['culture', 'beach'].some((t) => d.tags.includes(t))).slice(0, 8);
  root.innerHTML = `
  <section class="hero">
    <div class="hero-inner page">
      <h1 class="hero-title">Discover things to do</h1>
      ${searchWidgetHTML({ tab: 'things' })}
    </div>
  </section>
  <div class="page">
    <section class="sec">
      <div class="sec-hd"><h2>Top destinations for experiences</h2></div>
      <div class="grid-4">
        ${picks.map((d) => `<a class="card hoverable" href="#/things?dest=${d.id}&date=${addDays(todayISO(), 7)}" style="text-decoration:none;color:inherit">
          <img src="${photo(`thing-${d.id}`, d.kind, 500, 320)}" alt="" style="width:100%;height:150px;object-fit:cover">
          <div class="card-pad"><b>${esc(d.city)}</b><div class="small muted">${esc(d.country)}</div></div></a>`).join('')}
      </div>
    </section>
  </div>`;
  mountSearchWidget(root);
  document.title = `Things to do | ${BRAND.full}`;
}
