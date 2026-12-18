/* ==========================================================================
   cruises.js, cruise search, results and cabin selection
   ========================================================================== */

import { esc, money, plural, fmtDateDow, fmtDate, wait, addDays, todayISO } from '../core/util.js';
import { icon } from '../core/icons.js';
import { photo, heroPhoto } from '../core/img.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import { carouselHTML, wireCarousels, wireFavs, favHTML, scoreHTML, emptyState, skeletonRows } from '../ui/components.js';
import {
  searchCruises, getCruise, applyCruiseFilters, sortCruises, defaultCruiseFilters,
  CRUISE_LINES, CRUISE_REGIONS, NIGHT_BUCKETS, CRUISE_SORTS,
} from '../data/cruises.js';
import { getSearch, setSearch } from '../core/store.js';
import { openModal, toast } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

export async function renderCruises(root, ctx) {
  const q = ctx.query;
  if (!q.region) return renderLanding(root);

  const region = decodeURIComponent(q.region);
  const port = q.port ? decodeURIComponent(q.port) : '';
  const month = q.month || '';
  setSearch('cruises', { dest: region, port, month: month || getSearch('cruises').month });

  const state = { filters: defaultCruiseFilters(), sort: 'recommended', shown: 8 };

  root.innerHTML = `
    <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'cruises', compact: true })}</div></div>
    <div class="page-wide">
      <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)} <a href="#/cruises">Cruises</a>
        ${icon('chevronR', 12)} <span>${esc(region)}</span></nav>
      <div class="results">
        <aside class="filters" id="cr-filters"></aside>
        <div id="cr-list">${skeletonRows(4)}</div>
      </div>
    </div>`;

  mountSearchWidget(root, { compact: true });
  await wait(210);

  const all = searchCruises({ region, port, month });
  const listEl = root.querySelector('#cr-list');
  const filtersEl = root.querySelector('#cr-filters');

  function paintFilters() {
    const f = state.filters;
    const maxP = Math.max(...all.map((c) => c.cabins[0].price));
    const ports = [...new Set(all.map((c) => c.depPort))];
    filtersEl.innerHTML = `
      <div class="row-between mb-8"><h3>Filter by</h3><button class="link-btn small" data-clear>Clear all</button></div>
      <div class="fgroup"><h4>Cruise line</h4>
        ${CRUISE_LINES.map((l) => {
          const n = all.filter((c) => c.line.key === l.key).length;
          return n ? `<label class="cb" style="padding:6px 0"><input type="checkbox" data-rg="lines" data-rv="${l.key}" ${f.lines.includes(l.key) ? 'checked' : ''}>
            <span class="cb-box"></span><span>${esc(l.name)}</span><span class="cb-count">${n}</span></label>` : '';
        }).join('')}</div>
      <div class="fgroup"><h4>Length</h4>
        ${NIGHT_BUCKETS.map((b) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-rg="nights" data-rv="${b}" ${f.nights.includes(b) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${b} nights</span></label>`).join('')}</div>
      <div class="fgroup"><h4>Departure port</h4>
        ${ports.map((p) => `<label class="cb" style="padding:6px 0">
          <input type="checkbox" data-rg="ports" data-rv="${esc(p)}" ${f.ports.includes(p) ? 'checked' : ''}>
          <span class="cb-box"></span><span>${esc(p)}</span></label>`).join('')}</div>
      <div class="fgroup" style="border-bottom:0"><h4>Max price per guest</h4>
        <div class="small mb-8">${money(f.maxPrice ?? maxP)} or less</div>
        <input type="range" min="${Math.min(...all.map((c) => c.cabins[0].price))}" max="${maxP}" step="25" value="${f.maxPrice ?? maxP}" data-rmax style="width:100%"></div>`;

    filtersEl.querySelectorAll('[data-rg]').forEach((cb) => cb.addEventListener('change', () => {
      const g = cb.dataset.rg, v = cb.dataset.rv;
      const set = new Set(state.filters[g]);
      cb.checked ? set.add(v) : set.delete(v);
      state.filters[g] = [...set]; paintList();
    }));
    filtersEl.querySelector('[data-rmax]').addEventListener('input', (e) => {
      state.filters.maxPrice = +e.target.value;
      e.target.previousElementSibling.textContent = `${money(+e.target.value)} or less`;
    });
    filtersEl.querySelector('[data-rmax]').addEventListener('change', paintList);
    filtersEl.querySelector('[data-clear]').addEventListener('click', () => {
      state.filters = defaultCruiseFilters(); paintFilters(); paintList(); toast('Filters cleared');
    });
  }

  function paintList() {
    const list = sortCruises(applyCruiseFilters(all, state.filters), state.sort);
    listEl.innerHTML = `
      <div class="res-hd">
        <div><h1>${esc(region)} cruises</h1><p class="small muted">${list.length} sailings${port ? ` from ${esc(port)}` : ''}</p></div>
        <label class="row gap-6 small"><span class="nowrap">Sort by</span>
          <select class="input" style="height:40px;width:auto" data-rsort>
            ${CRUISE_SORTS.map((s) => `<option value="${s.key}" ${state.sort === s.key ? 'selected' : ''}>${s.label}</option>`).join('')}
          </select></label>
      </div>
      ${list.length ? `<div class="res-list">
        ${list.slice(0, state.shown).map((c) => `<article class="card hoverable rcard" data-cruise="${c.id}">
          <div style="position:relative">${carouselHTML(c.images, { alt: c.ship })}
            ${favHTML({ id: c.id, kind: 'cruise', name: `${c.nights}-night ${c.region} cruise`, sub: c.line.name, image: c.image })}</div>
          <div class="rcard-mid">
            <div class="row gap-8 wrap"><span class="chip chip-tint">${c.nights} nights</span>
              ${c.perks.slice(0, 1).map((p) => `<span class="chip chip-greent">${esc(p)}</span>`).join('')}</div>
            <a class="rcard-name" href="#" data-open="${c.id}">${c.nights}-night ${esc(c.region)} cruise</a>
            <div class="small muted">${esc(c.line.name)}, ${esc(c.ship)}</div>
            <div class="small">${icon('calendar', 14)} ${fmtDateDow(c.dep)} from ${esc(c.depPort)}</div>
            <div class="small clamp-2">${icon('pin', 14)} ${c.stops.join(', ')}</div>
            <div class="mt-4">${scoreHTML(c.score, c.scoreWord, c.reviews)}</div>
          </div>
          <div class="rcard-right" style="justify-content:center">
            <div class="xs muted">Interior from</div>
            <div style="font-size:22px;font-weight:700">${money(c.cabins[0].price)}</div>
            <div class="xs muted">per guest</div>
            <button class="btn btn-primary btn-sm mt-8" data-open="${c.id}">View sailing</button>
          </div>
        </article>`).join('')}
      </div>
      ${state.shown < list.length ? `<div class="center mt-24"><button class="btn btn-secondary" data-rmore>Show more sailings</button></div>` : ''}`
      : emptyState({ icon: 'ship', title: 'No sailings match those filters', body: 'Try another cruise line or length.' })}`;

    listEl.querySelector('[data-rsort]')?.addEventListener('change', (e) => { state.sort = e.target.value; paintList(); });
    listEl.querySelector('[data-rmore]')?.addEventListener('click', () => { state.shown += 8; paintList(); });
    listEl.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault(); openCruise(getCruise(b.dataset.open));
    }));
    wireCarousels(listEl); wireFavs(listEl);
  }

  paintFilters(); paintList();
  document.title = `${region} cruises | ${BRAND.full}`;
}

/* --------------------------------------------------------- detail modal */
function openCruise(c) {
  if (!c) return;
  let cabin = c.cabins[0];
  let guests = 2;

  openModal({
    title: `${c.nights}-night ${c.region} cruise`, size: 'full',
    body: `
      <div class="grid-2 mb-16" style="gap:10px">
        ${c.images.slice(0, 2).map((i) => `<img src="${i}" alt="" style="width:100%;height:200px;object-fit:cover;border-radius:10px">`).join('')}
      </div>
      <div class="row gap-8 wrap mb-12">
        <span class="chip chip-blue">${esc(c.line.name)}</span>
        <span class="chip chip-grey">${esc(c.ship)}</span>
        ${c.perks.map((p) => `<span class="chip chip-greent">${esc(p)}</span>`).join('')}
      </div>
      ${scoreHTML(c.score, c.scoreWord, c.reviews)}
      <div class="kv mt-12"><span class="muted">Departs</span><span>${fmtDateDow(c.dep)}, ${esc(c.depPort)}</span></div>
      <div class="kv"><span class="muted">Returns</span><span>${fmtDateDow(c.ret)}</span></div>
      <div class="kv"><span class="muted">Ship</span><span>${esc(c.ship)}, built ${c.built}, ${c.decks} decks, ${c.capacity.toLocaleString('en-US')} guests</span></div>

      <h3 class="mt-16 mb-8" style="font-size:17px">Itinerary</h3>
      <table>
        <thead><tr><th class="left small muted" style="text-align:left;padding:6px 0">Day</th>
          <th class="left small muted" style="text-align:left">Port</th>
          <th class="small muted" style="text-align:right">Arrive</th>
          <th class="small muted" style="text-align:right">Depart</th></tr></thead>
        <tbody>${c.itinerary.map((d) => `<tr style="border-top:1px solid var(--line)">
          <td style="padding:8px 0">${d.day}</td><td>${esc(d.port)}</td>
          <td class="right muted">${esc(d.arrive || '-')}</td><td class="right muted">${esc(d.depart || '-')}</td></tr>`).join('')}</tbody>
      </table>

      <h3 class="mt-16 mb-8" style="font-size:17px">Choose your cabin</h3>
      <div class="col gap-8" id="cabin-list">
        ${c.cabins.map((cb) => `<label class="paycard ${cb.key === cabin.key ? 'on' : ''}" data-cabin="${cb.key}">
          <input type="radio" name="cabin" value="${cb.key}" ${cb.key === cabin.key ? 'checked' : ''} style="margin:0">
          <span class="grow"><b>${cb.label}</b>
            <span class="small muted" style="display:block">${cb.desc}, ${cb.sqft} sq ft</span></span>
          <span class="right"><b>${money(cb.price)}</b><span class="xs muted" style="display:block">per guest</span></span>
        </label>`).join('')}
      </div>

      <div class="form-grid mt-16">
        <div><label class="lbl" for="cr-guests">Guests</label>
          <select class="input" id="cr-guests">${[1, 2, 3, 4].map((n) => `<option value="${n}" ${n === 2 ? 'selected' : ''}>${plural(n, 'guest')}</option>`).join('')}</select></div>
      </div>
      <div class="kv total mt-16"><span>Total</span><span id="cr-total">${money(cabin.price * 2)}</span></div>`,
    footer: `<button class="btn btn-neutral" data-close>Close</button>
             <button class="btn btn-primary" data-book>Continue to book</button>`,
    onMount(el, close) {
      const total = el.querySelector('#cr-total');
      const update = () => { total.textContent = money(cabin.price * guests); };
      el.querySelectorAll('[data-cabin]').forEach((l) => l.addEventListener('click', () => {
        cabin = c.cabins.find((x) => x.key === l.dataset.cabin);
        el.querySelectorAll('[data-cabin]').forEach((x) => x.classList.toggle('on', x.dataset.cabin === cabin.key));
        update();
      }));
      el.querySelector('#cr-guests').addEventListener('change', (e) => { guests = +e.target.value; update(); });
      el.querySelector('[data-book]').addEventListener('click', () => {
        close(); go(`/checkout?type=cruise&cruise=${c.id}&cabin=${cabin.key}&guests=${guests}`);
      });
    },
  });
}

/* -------------------------------------------------------------- landing */
function renderLanding(root) {
  const regions = Object.keys(CRUISE_REGIONS);
  root.innerHTML = `
  <section class="hero">
    <div class="hero-inner page">
      <h1 class="hero-title">Set sail on your next adventure</h1>
      ${searchWidgetHTML({ tab: 'cruises' })}
    </div>
  </section>
  <div class="page">
    <section class="sec">
      <div class="sec-hd"><h2>Popular cruise destinations</h2></div>
      <div class="grid-3">
        ${regions.map((r) => `<a class="card hoverable" href="#/cruises?region=${encodeURIComponent(r)}" style="text-decoration:none;color:inherit">
          <img src="${photo(`cregion-${r}`, 'ship', 600, 340)}" alt="" style="width:100%;height:170px;object-fit:cover">
          <div class="card-pad"><b style="font-size:17px">${esc(r)}</b>
            <div class="small muted">From ${esc(CRUISE_REGIONS[r].ports[0])}</div>
            <div class="small mt-4">From ${money(CRUISE_REGIONS[r].base * 3)} per guest</div></div></a>`).join('')}
      </div>
    </section>
  </div>`;
  mountSearchWidget(root);
  document.title = `Cruises | ${BRAND.full}`;
}
