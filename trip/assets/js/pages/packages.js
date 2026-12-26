/* ==========================================================================
   packages.js, flight + hotel bundles
   ========================================================================== */

import { esc, money, plural, fmtDate, fmtDateDow, fmtTime, fmtDuration, addDays, todayISO, diffDays, wait } from '../core/util.js';
import { icon } from '../core/icons.js';
import { photo, heroPhoto } from '../core/img.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import { carouselHTML, wireCarousels, wireFavs, favHTML, scoreHTML, emptyState, skeletonRows, decRooms, encRooms, guestsLabel } from '../ui/components.js';
import { getHotels, quote, sortHotels, applyFilters, defaultFilters } from '../data/hotels.js';
import { searchFlights, stopsLabel } from '../data/flights.js';
import { getDest, getAirport, airportLabel, AIRPORTS, DESTINATIONS, label } from '../data/geo.js';
import { getSearch, setSearch } from '../core/store.js';
import { toast } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

const BUNDLE_OFF = 0.14;

/** Nearest airport serving a destination. */
function airportFor(destId) {
  return AIRPORTS.find((a) => a.destId === destId) || AIRPORTS.find((a) => getDest(a.destId)?.country === getDest(destId)?.country) || AIRPORTS[0];
}

export async function renderPackages(root, ctx) {
  const q = ctx.query;
  if (!q.dest) return renderLanding(root);

  const dest = getDest(q.dest);
  if (!dest) { root.innerHTML = emptyState({ title: 'Destination not found' }); return; }

  const fromCode = q.from || getSearch('flights').fromId || 'LAX';
  const toAp = airportFor(dest.id);
  const search = {
    destId: dest.id, dest: label(dest),
    checkin: q.checkin || addDays(todayISO(), 21),
    checkout: q.checkout || addDays(todayISO(), 25),
    rooms: decRooms(q.rooms),
  };
  setSearch('stays', search);

  const travelers = search.rooms.reduce((s, r) => s + r.adults + r.children.length, 0);
  const nights = Math.max(1, diffDays(search.checkin, search.checkout));

  root.innerHTML = `
    <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'packages', compact: true })}</div></div>
    <div class="page-wide">
      <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)} <a href="#/packages">Packages</a>
        ${icon('chevronR', 12)} <span>${esc(dest.city)}</span></nav>
      <div id="pk-list">${skeletonRows(4)}</div>
    </div>`;

  mountSearchWidget(root, { compact: true });
  await wait(240);

  const flights = searchFlights({ from: fromCode, to: toAp.code, depart: search.checkin, cabin: 'economy', trip: 'round', adults: travelers });
  const bestFlight = flights[0];
  const hotels = sortHotels(applyFilters(getHotels(dest.id), defaultFilters(), search), 'recommended', search).slice(0, 14);
  const listEl = root.querySelector('#pk-list');
  let shown = 8;

  if (!bestFlight) { listEl.innerHTML = emptyState({ title: 'No flights on this route', body: 'Try another origin airport.' }); return; }

  const airPer = bestFlight.price;
  const airTotal = airPer * travelers;

  function paint() {
    listEl.innerHTML = `
      <div class="res-hd">
        <div>
          <h1>${esc(dest.city)} vacation packages</h1>
          <p class="small muted">${esc(airportLabel(getAirport(fromCode)))} → ${esc(airportLabel(toAp))},
            ${fmtDate(search.checkin)} - ${fmtDate(search.checkout)}, ${plural(nights, 'night')}, ${plural(travelers, 'traveler')}</p>
        </div>
        <span class="chip chip-green chip-lg">${icon('tag', 14)} Bundle and save ${Math.round(BUNDLE_OFF * 100)}%</span>
      </div>

      <div class="card card-pad mb-16" style="background:var(--blue-tint);border-color:var(--blue-tint-2)">
        <div class="row gap-16 wrap">
          <span class="fl-logo" style="background:${bestFlight.slice.airline.color}">${esc(bestFlight.slice.airline.code)}</span>
          <div class="grow">
            <b>Included roundtrip flight, ${esc(bestFlight.slice.airline.name)}</b>
            <div class="small">${fmtTime(bestFlight.slice.dep)} ${esc(fromCode)} → ${fmtTime(bestFlight.slice.arr)} ${esc(toAp.code)},
              ${fmtDuration(bestFlight.slice.duration)}, ${stopsLabel(bestFlight.slice.stops)}</div>
          </div>
          <div class="right"><b>${money(airPer)}</b><div class="xs muted">per traveler</div></div>
        </div>
      </div>

      <div class="res-list">
        ${hotels.slice(0, shown).map((h) => {
          const hq = quote(h, search);
          const sep = hq.subtotal + airTotal;
          const off = Math.round(sep * BUNDLE_OFF);
          const taxes = Math.round((sep - off) * 0.12);
          const total = sep - off + taxes;
          return `<article class="card hoverable rcard">
            <div style="position:relative">${carouselHTML(h.images, { alt: h.name })}
              ${favHTML({ id: h.id, kind: 'hotel', name: h.name, sub: h.area, image: h.thumbs[0], destId: h.destId })}
              ${h.vip ? `<span class="badge-tl chip chip-blue">${icon('sparkle', 12)}VIP Access</span>` : ''}</div>
            <div class="rcard-mid">
              <a class="rcard-name" href="#/hotel/${h.id}?checkin=${search.checkin}&checkout=${search.checkout}&rooms=${encRooms(search.rooms)}">${esc(h.name)}</a>
              <div class="small muted">${esc(h.area)}, ${h.distance} mi from ${esc(dest.city)}</div>
              <div class="amen"><span>${icon('plane', 15)}Flight included</span><span>${icon('bed', 15)}${plural(nights, 'night')}</span>
                ${h.amenities.includes('breakfast') ? `<span>${icon('coffee', 15)}Breakfast</span>` : ''}
                ${h.amenities.includes('pool') ? `<span>${icon('pool', 15)}Pool</span>` : ''}</div>
              <div class="mt-4">${scoreHTML(h.score, h.scoreWord, h.reviews)}</div>
              <div class="refund mt-4">${icon('tag', 13)} You save ${money(off)} by booking together</div>
            </div>
            <div class="rcard-right" style="justify-content:center">
              <span class="strike small">${money(sep + Math.round(sep * 0.12))}</span>
              <div style="font-size:22px;font-weight:700">${money(total)}</div>
              <div class="xs muted">total for ${plural(travelers, 'traveler')}</div>
              <div class="xs muted">${money(Math.round(total / travelers))} per traveler</div>
              <button class="btn btn-primary btn-sm mt-8" data-pkg="${h.id}">Select package</button>
            </div>
          </article>`;
        }).join('')}
      </div>
      ${shown < hotels.length ? `<div class="center mt-24"><button class="btn btn-secondary" data-pmore>Show more packages</button></div>` : ''}
      <p class="xs muted mt-16 mb-32">*Savings compare the package price to the cost of booking the same flight and hotel separately.</p>`;

    listEl.querySelector('[data-pmore]')?.addEventListener('click', () => { shown += 8; paint(); });
    listEl.querySelectorAll('[data-pkg]').forEach((b) => b.addEventListener('click', () => {
      go(`/checkout?type=package&hotel=${b.dataset.pkg}&from=${fromCode}&to=${toAp.code}&out=${bestFlight.id}&checkin=${search.checkin}&checkout=${search.checkout}&rooms=${encRooms(search.rooms)}`);
    }));
    wireCarousels(listEl); wireFavs(listEl);
  }

  paint();
  document.title = `${dest.city} vacation packages | ${BRAND.full}`;
}

function renderLanding(root) {
  const picks = DESTINATIONS.filter((d) => ['beach', 'family'].some((t) => d.tags.includes(t))).slice(0, 8);
  root.innerHTML = `
  <section class="hero">
    <div class="hero-inner page">
      <h1 class="hero-title">Bundle your flight and hotel, save more</h1>
      ${searchWidgetHTML({ tab: 'packages' })}
    </div>
  </section>
  <div class="page">
    <section class="sec">
      <div class="sec-hd"><h2>Popular package destinations</h2>
        <p>Save up to 30% when you book a flight and hotel together</p></div>
      <div class="grid-4">
        ${picks.map((d) => `<a class="card hoverable" href="#/packages?dest=${d.id}&checkin=${addDays(todayISO(), 21)}&checkout=${addDays(todayISO(), 25)}&rooms=2" style="text-decoration:none;color:inherit">
          <img src="${photo(`pkg-${d.id}`, d.kind, 500, 320)}" alt="" style="width:100%;height:150px;object-fit:cover">
          <div class="card-pad"><b>${esc(d.city)}</b><div class="small muted">${esc(d.country)}</div>
            <div class="small mt-4">Packages from ${money(d.price * 4)}</div></div></a>`).join('')}
      </div>
    </section>
  </div>`;
  mountSearchWidget(root);
  document.title = `Vacation packages | ${BRAND.full}`;
}
