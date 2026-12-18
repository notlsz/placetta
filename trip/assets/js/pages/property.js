/* ==========================================================================
   property.js, hotel detail page
   ========================================================================== */

import {
  esc, money, num, plural, fmtDateDow, fmtDate, addDays, todayISO, diffDays, scoreClass, initials, wait,
} from '../core/util.js';
import { icon, iconFill } from '../core/icons.js';
import { photo } from '../core/img.js';
import { getHotel, quote, AMENITIES } from '../data/hotels.js';
import { getDest, label } from '../data/geo.js';
import { scoreHTML, starsHTML, favHTML, wireFavs, wireCarousels, decRooms, encRooms, guestsLabel, emptyState, skeletonRows, stayQS } from '../ui/components.js';
import { fetchLiveStay } from '../data/providers.js';
import { searchWidgetHTML, mountSearchWidget, openCalendar, openTravelers } from '../ui/searchWidget.js';
import { setSearch, getSearch, pushViewed } from '../core/store.js';
import { openModal, toast } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

const SECTIONS = [
  { key: 'overview', label: 'Overview' },
  { key: 'amenities', label: 'Amenities' },
  { key: 'rooms', label: 'Rooms' },
  { key: 'location', label: 'Location' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'policies', label: 'Policies' },
];

export async function renderProperty(root, ctx) {
  const q = ctx.query;
  let hotel = getHotel(ctx.params.id);

  // A live property this tab never searched for (shared link, refresh, or a
  // card Tor prepared): ask the server for that one row before giving up.
  if (!hotel && ctx.params.id.includes(':') && q.dest) {
    root.innerHTML = `<div class="page">${skeletonRows(1)}</div>`;
    hotel = await fetchLiveStay({
      id: ctx.params.id,
      destId: q.dest,
      checkin: q.checkin || addDays(todayISO(), 1),
      checkout: q.checkout || addDays(todayISO(), 2),
      rooms: 1,
    });
  }
  if (!hotel) { root.innerHTML = emptyState({ title: 'Property not found', body: 'It may no longer be available.' }); return; }

  const search = {
    destId: hotel.destId,
    dest: q.q || label(hotel.dest),
    checkin: q.checkin || addDays(todayISO(), 1),
    checkout: q.checkout || addDays(todayISO(), 2),
    rooms: decRooms(q.rooms),
  };
  setSearch('stays', search);
  pushViewed({ id: hotel.id, kind: 'hotel', name: hotel.name, sub: hotel.area, image: hotel.thumbs[0], destId: hotel.destId });

  const nights = Math.max(1, diffDays(search.checkin, search.checkout));
  const roomCount = search.rooms.length;
  const base = quote(hotel, search);
  const favItem = { id: hotel.id, kind: 'hotel', name: hotel.name, sub: `${hotel.area}, ${hotel.dest.region}`, image: hotel.thumbs[0], destId: hotel.destId };

  /* Photographs of this property when the supplier has them, our own
     artwork only when it does not. Never the two mixed together. */
  const shots = (hotel.photos || []).filter(Boolean);
  const gallery = shots.length
    ? Array.from({ length: 5 }, (_, i) => shots[i % shots.length])
    : [...hotel.images, ...hotel.images].slice(0, 5);

  root.innerHTML = `
  <div class="sw-bar"><div class="page-wide">${searchWidgetHTML({ tab: 'stays', compact: true })}</div></div>

  <div class="page-wide">
    <nav class="crumbs">
      <a href="#/">Home</a> ${icon('chevronR', 12)}
      <a href="#/hotels?dest=${hotel.destId}&q=${encodeURIComponent(label(hotel.dest))}&checkin=${search.checkin}&checkout=${search.checkout}&rooms=${encRooms(search.rooms)}">${esc(hotel.dest.city)}</a>
      ${icon('chevronR', 12)} <span>${esc(hotel.name)}</span>
    </nav>

    <div class="gallery mb-16">
      ${gallery.map((src, i) => `<button data-photo="${i}" aria-label="Open photo ${i + 1}">
        <img src="${src}" alt="${esc(hotel.name)} photo ${i + 1}" ${i === 0 ? '' : 'loading="lazy"'}>
        ${i === gallery.length - 1 ? `<span class="gallery-more">${icon('camera', 15)} ${shots.length ? `See all ${shots.length} photos` : 'Illustration, not a photo'}</span>` : ''}
      </button>`).join('')}
    </div>

    <div class="sticky-nav mb-24">
      <div class="tabs">
        ${SECTIONS.map((s, i) => `<button class="tab ${i === 0 ? 'active' : ''}" data-sec="${s.key}">${s.label}</button>`).join('')}
      </div>
    </div>

    <div class="prop-layout">
      <div>
        <section id="sec-overview">
          <div class="row-between gap-16" style="align-items:flex-start">
            <div>
              <div class="row gap-8 wrap mb-8">
                ${hotel.vip ? `<span class="chip chip-blue">${icon('sparkle', 12)}VIP Access</span>` : ''}
                <span class="chip chip-grey">${esc(hotel.typeLabel)}</span>
                ${starsHTML(hotel.stars)}
                ${hotel.sustainable ? `<span class="chip chip-greent">${icon('shield', 12)}Sustainable stay</span>` : ''}
              </div>
              <h1 style="font-size:30px">${esc(hotel.name)}</h1>
              <p class="mt-4 text-2 row gap-6 wrap">${icon('pin', 15)} ${esc(hotel.area)}, ${esc(hotel.dest.region)}, ${esc(hotel.dest.country)}
                <span class="dot-sep"></span>${hotel.distance} mi from ${esc(hotel.dest.city)} centre</p>
              ${hotel.score != null ? `<div class="mt-12">${scoreHTML(hotel.score, hotel.scoreWord, hotel.reviews)}</div>` : ''}
            </div>
            <div class="row gap-8">
              <button class="btn btn-neutral btn-sm" data-share>${icon('share', 16)} Share</button>
              <span style="position:relative;display:inline-flex">
                <button class="btn btn-neutral btn-sm" data-save-btn>${icon('heart', 16)} Save</button>
              </span>
            </div>
          </div>

          <div class="card card-pad mt-24">
            ${hotel.description.map((p) => `<p class="mb-12" style="font-size:15px;line-height:1.6">${esc(p)}</p>`).join('')}
          </div>
        </section>

        <div id="ota-compare"></div>

        <section id="sec-amenities" class="sec">
          <h2 style="font-size:22px" class="mb-16">Popular amenities</h2>
          <ul class="amen-grid">
            ${hotel.amenities.filter((a) => AMENITIES[a]).map((a) =>
              `<li>${icon(AMENITIES[a].icon, 20)}${esc(AMENITIES[a].label)}</li>`).join('')}
          </ul>
        </section>

        <section id="sec-rooms" class="sec">
          <div class="row-between mb-16">
            <h2 style="font-size:22px">Choose your room</h2>
            <span class="small muted">${plural(nights, 'night')}, ${guestsLabel(search.rooms)}</span>
          </div>
          <div class="col gap-16" id="rooms-list"></div>
        </section>

        <section id="sec-location" class="sec">
          <h2 style="font-size:22px" class="mb-16">Explore the area</h2>
          <div class="card" style="overflow:hidden">
            <img src="${photo(`loc-${hotel.id}`, hotel.dest.kind, 1000, 320)}" alt="Map of ${esc(hotel.area)}" style="width:100%;height:230px;object-fit:cover">
            <div class="card-pad">
              <div class="amen-grid">
                ${nearbyPlaces(hotel).map((p) => `<li>${icon(p.icon, 18)}<span>${esc(p.name)}<span class="small muted">, ${p.mins} min ${p.mode}</span></span></li>`).join('')}
              </div>
            </div>
          </div>
        </section>

        <section id="sec-reviews" class="sec">
          <h2 style="font-size:22px" class="mb-16">Guest reviews</h2>
          ${hotel.score != null ? `<div class="rev-summary card card-pad mb-16">
            <div class="center">
              <div class="big-score">${hotel.score.toFixed(1)}</div>
              <div class="b mt-4">${esc(hotel.scoreWord || '')}</div>
              ${hotel.reviews != null ? `<div class="small muted">${num(hotel.reviews)} verified reviews</div>` : ''}
            </div>
            <div class="rev-cats">
              ${Object.entries(hotel.cats || {}).map(([k, v]) => `<div>
                <div class="row-between small mb-4"><span>${esc(k)}</span><b>${v.toFixed(1)}</b></div>
                <div class="bar"><i style="width:${v * 10}%"></i></div>
              </div>`).join('')}
            </div>
          </div>` : `<div class="notice mb-16">${icon('info', 18)}
            <div><b>No guest score from this source.</b> <span class="small">OpenStreetMap describes the property but holds no ratings, scores appear when a rated supplier carries this hotel.</span></div>
          </div>`}
          <div class="col gap-12" id="rev-list"></div>
          ${hotel.reviewList.length > 3 ? `<div class="center mt-16"><button class="btn btn-secondary btn-sm" data-more-rev>Show all ${hotel.reviewList.length} reviews</button></div>` : ''}
        </section>

        <section id="sec-policies" class="sec">
          <h2 style="font-size:22px" class="mb-16">Policies</h2>
          <div class="card card-pad">
            <div class="kv"><span class="b">Check-in</span><span>${hotel.checkIn} - midnight</span></div>
            <div class="kv"><span class="b">Check-out</span><span>Before ${hotel.checkOut}</span></div>
            <div class="kv"><span class="b">Children</span><span>Children of all ages are welcome${hotel.amenities.includes('crib') ? '; cribs available on request' : ''}</span></div>
            <div class="kv"><span class="b">Pets</span><span>${hotel.amenities.includes('pet') ? 'Pets allowed (fees may apply)' : 'Pets not allowed'}</span></div>
            <div class="kv"><span class="b">Parking</span><span>${hotel.amenities.includes('parking') ? 'Free self parking' : 'Paid parking on site'}</span></div>
            <div class="kv"><span class="b">Payment</span><span>Credit cards accepted at the property</span></div>
            ${base.resortFee ? `<div class="kv"><span class="b">Resort fee</span><span>${money(base.resortFee / nights / roomCount)} per night, included in the total shown</span></div>` : ''}
          </div>
        </section>
      </div>

      <aside>
        <div class="book-card">
          ${base.strikeNightly ? `<div class="row gap-8 mb-4">
            <span class="chip chip-green">${Math.round(base.discountPct * 100)}% off</span>
            <span class="strike small">${money(base.strikeNightly)}</span></div>` : ''}
          <div class="row" style="align-items:baseline;gap:6px">
            <span style="font-size:26px;font-weight:700">${money(base.nightly)}</span>
            <span class="small muted">per night</span>
          </div>
          <div class="small muted">${money(base.total)} total, includes taxes &amp; fees</div>

          <div class="mt-16 col gap-8">
            <button class="field" data-pdates>
              ${icon('calendar', 18)}
              <span class="field-body"><span class="field-label">Dates</span>
              <span class="field-value">${fmtDate(search.checkin)} - ${fmtDate(search.checkout)}</span></span>
            </button>
            <button class="field" data-ptrav>
              ${icon('user', 18)}
              <span class="field-body"><span class="field-label">Travelers</span>
              <span class="field-value">${guestsLabel(search.rooms)}</span></span>
            </button>
          </div>

          <button class="btn btn-primary btn-block mt-16" data-reserve-top>Reserve a room</button>
          <p class="small muted center mt-8">You will not be charged yet</p>

          <hr class="divider mt-16 mb-16">
          <div class="small col gap-8">
            ${hotel.rooms.some((r) => r.refundable) ? `<div class="row gap-8">${icon('checkCircle', 16)}<span>Free cancellation on selected rooms</span></div>` : ''}
            ${hotel.rooms.some((r) => r.payLater) ? `<div class="row gap-8">${icon('card', 16)}<span>Reserve now, pay at the property</span></div>` : ''}
            <div class="row gap-8">${icon('key', 16)}<span>Earn ${money(base.total * 0.02, { cents: true })} in ${esc(BRAND.cash)}</span></div>
          </div>
        </div>
      </aside>
    </div>
  </div>`;

  mountSearchWidget(root, { compact: true });
  wireCarousels(root);
  wireFavs(root);

  /* ------------------------------------------------------------- rooms */
  const roomsList = root.querySelector('#rooms-list');
  roomsList.innerHTML = hotel.rooms.map((rm, i) => {
    const rq = quote(hotel, { ...search, rooms: roomCount, room: rm });
    /* A room photo has to be of that room. The supplier's own image wins;
       failing that, the property's photographs; failing both, artwork. */
    const img = (rm.photos || [])[0]
      || (hotel.photos || [])[i % Math.max(1, (hotel.photos || []).length)]
      || photo(`${hotel.id}-room-${i}`, rm.kind, 520, 340);
    return `<article class="room">
      <img src="${img}" alt="${esc(rm.name)}" loading="lazy">
      <div class="room-mid">
        <h3 style="font-size:17px">${esc(rm.name)}</h3>
        <div class="small text-2 row gap-6 wrap">${icon('bed', 14)} ${esc(rm.beds)} <span class="dot-sep"></span> ${rm.sqft} sq ft <span class="dot-sep"></span> Sleeps ${rm.sleeps}</div>
        <ul class="small col gap-4 mt-4">
          ${rm.perks.map((p) => `<li class="row gap-6">${icon('check', 14)}${esc(p)}</li>`).join('')}
          ${rm.breakfast ? `<li class="row gap-6">${icon('coffee', 14)}Breakfast included</li>` : ''}
        </ul>
        <div class="mt-4">
          ${rm.refundable ? '<span class="refund">Fully refundable before ' + fmtDate(addDays(search.checkin, -2)) + '</span>' : '<span class="small muted">Non-refundable</span>'}
        </div>
      </div>
      <div class="room-right">
        <div>
          ${rq.strikeNightly ? `<div class="strike small">${money(rq.strikeNightly)}</div>` : ''}
          <div style="font-size:20px;font-weight:700">${money(rq.nightly)}</div>
          <div class="small muted">per night</div>
          <div class="small b mt-4">${money(rq.total)} total</div>
          <div class="xs muted">includes taxes &amp; fees</div>
        </div>
        ${hotel.live && Number.isFinite(rm.left) && rm.left <= 4 ? `<div class="urgent">${rm.left} left at this price</div>` : ''}
        <button class="btn btn-primary btn-sm" data-reserve="${rm.id}">Reserve</button>
      </div>
    </article>`;
  }).join('');

  roomsList.querySelectorAll('[data-reserve]').forEach((b) => b.addEventListener('click', () => {
    const rm = hotel.rooms.find((r) => r.id === b.dataset.reserve);
    go(`/checkout?type=stay&hotel=${hotel.id}&room=${rm.id}&checkin=${search.checkin}&checkout=${search.checkout}&rooms=${encRooms(search.rooms)}`);
  }));

  root.querySelector('[data-reserve-top]').addEventListener('click', () => {
    root.querySelector('#sec-rooms').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ----------------------------------------------------------- reviews */
  const revList = root.querySelector('#rev-list');
  const paintReviews = (n) => {
    revList.innerHTML = hotel.reviewList.slice(0, n).map((r) => `<div class="rev-card">
      <div class="row gap-12 mb-8">
        <span class="rev-avatar">${esc(initials(r.author))}</span>
        <div class="grow">
          <b>${esc(r.author)}</b>
          <div class="small muted">${esc(r.type)}, ${plural(r.nights, 'night')}, ${r.monthsAgo} month${r.monthsAgo === 1 ? '' : 's'} ago</div>
        </div>
        <span class="score-num ${scoreClass(r.score)}">${r.score.toFixed(1)}</span>
      </div>
      <b>${esc(r.title)}</b>
      <p class="text-2 mt-4">${esc(r.body)}</p>
    </div>`).join('');
  };
  paintReviews(3);
  root.querySelector('[data-more-rev]')?.addEventListener('click', (e) => {
    paintReviews(hotel.reviewList.length); e.target.remove();
  });

  /* ------------------------------------------------------- interactions */
  root.querySelectorAll('[data-photo]').forEach((b) => b.addEventListener('click', () => {
    openModal({
      title: `${hotel.name}, photos`, size: 'full',
      body: `<div class="grid-2" style="gap:10px">
        ${((hotel.photos || []).filter(Boolean).length
            ? hotel.photos
            : [...hotel.images, ...hotel.rooms.map((r, i) => photo(`${hotel.id}-room-${i}`, r.kind, 800, 520))])
          .map((src, i) => `<img src="${src}" alt="Photo ${i + 1}" style="width:100%;border-radius:10px">`).join('')}
      </div>`,
    });
  }));

  // Nuitee/LiteAPI knows this property in depth: real description,
  // facilities, photo set, and genuine guest review text — the first
  // supplier here that returns any. Injected when it answers; the page is
  // already complete without it.
  (async () => {
    if (!hotel.live || hotel.source !== 'liteapi') return;
    try {
      const rawId = String(hotel.id).replace(/^liteapi:/, '');
      const res = await fetch(`/api/stays/details?id=${encodeURIComponent(rawId)}`);
      const j = await res.json();
      if (j.error) return;

      /* The full photo set arrives with the content call. If the card was
         showing our artwork because search returned no images, swap in the
         real photographs the moment they land. */
      const set = (j.details?.photos || []).filter(Boolean);
      if (set.length) {
        const figs = root.querySelectorAll('.gallery img');
        figs.forEach((img, i) => { img.src = set[i % set.length]; img.loading = 'lazy'; });
        const more = root.querySelector('.gallery-more');
        if (more) more.textContent = `See all ${set.length} photos`;
        hotel.photos = set;
      }

      if (j.details?.description) {
        const ov = root.querySelector('#sec-overview');
        if (ov) {
          const el = document.createElement('div');
          el.className = 'mt-16';
          el.innerHTML = `<h3 class="mb-8" style="font-size:17px">About this property</h3>
            <p class="text-2">${esc(j.details.description.slice(0, 900))}${j.details.description.length > 900 ? '…' : ''}</p>
            <p class="xs muted mt-8">Description provided by the property via Nuitée.</p>`;
          ov.appendChild(el);
        }
      }

      if (j.reviews?.length) {
        const sec = root.querySelector('#sec-reviews');
        if (sec) {
          const el = document.createElement('div');
          el.className = 'mt-16';
          el.innerHTML = `<h3 class="mb-12" style="font-size:17px">What guests actually said</h3>
            <div class="col gap-12">
              ${j.reviews.slice(0, 6).map((r) => `<div class="card card-pad">
                <div class="row-between mb-4">
                  <b>${esc(r.author)}${r.country ? `, ${esc(r.country)}` : ''}</b>
                  ${r.score != null ? `<span class="score-num">${esc(String(r.score))}</span>` : ''}
                </div>
                ${r.headline ? `<div class="b small mb-4">${esc(r.headline)}</div>` : ''}
                ${r.pros ? `<div class="small">+ ${esc(r.pros)}</div>` : ''}
                ${r.cons ? `<div class="small muted">− ${esc(r.cons)}</div>` : ''}
              </div>`).join('')}
            </div>
            <p class="xs muted mt-8">Verified guest reviews via Nuitée.</p>`;
          sec.appendChild(el);
        }
      }
    } catch { /* enrichment only, never a blocker */ }
  })();

  // Real, same-day prices other booking sites charge for this hotel —
  // fetched keyless from Xotelo (TripAdvisor data). Rendered only when a
  // confident name-match exists; otherwise the panel simply never appears.
  (async () => {
    if (!hotel.live) return;
    try {
      const qs = new URLSearchParams({
        dest: hotel.destId, name: hotel.name,
        checkin: search.checkin, checkout: search.checkout,
      });
      const res = await fetch(`/api/rates/compare?${qs}`);
      const cmp = await res.json();
      if (cmp.unavailable || !cmp.rates?.length) return;
      const slot = root.querySelector('#ota-compare');
      if (!slot) return;
      const cheapest = cmp.rates[0];
      slot.innerHTML = `<section class="sec">
        <h2 style="font-size:22px" class="mb-8">Compare tonight's prices</h2>
        <p class="small muted mb-12">Live rates other sites are charging for these dates, via TripAdvisor.</p>
        <div class="card" style="padding:12px 16px">
          ${cmp.rates.map((r, i) => `<div class="row-between" style="padding:7px 0;${i ? 'border-top:1px solid var(--line)' : ''}">
            <span>${esc(r.ota)}${i === 0 ? ' <span class="chip chip-green" style="margin-left:8px">Lowest</span>' : ''}</span>
            <b>${money(r.price)}</b>
          </div>`).join('')}
        </div>
        ${hotel.nightly != null && cheapest.price < hotel.nightly - 1
          ? `<p class="small mt-8"><b>Straight talk:</b> ${esc(cheapest.ota)} is showing a lower base rate for tonight. If it's the better deal for you, take it, we'd rather keep your trust than one booking. <a href="#/transparency">Why we say this</a></p>`
          : `<p class="small mt-8" style="color:var(--green)"><b>You're already in the right place</b>, no site we checked beats this rate tonight.</p>`}
        <p class="xs muted mt-8">Matched listing: ${esc(cmp.matchedName)}, prices in ${esc(cmp.currency)}, before taxes.</p>
      </section>`;
    } catch { /* comparison is a bonus, never a blocker */ }
  })();

  root.querySelector('[data-share]').addEventListener('click', async () => {
    const url = location.href;
    try { await navigator.clipboard.writeText(url); toast('Link copied to clipboard'); }
    catch { toast('Copy this link: ' + url); }
  });

  const saveBtn = root.querySelector('[data-save-btn]');
  saveBtn.outerHTML = `<span style="position:relative;display:inline-block;width:96px;height:36px">
    <span class="btn btn-neutral btn-sm" style="pointer-events:none">${icon('heart', 16)} Save</span>
    <span style="position:absolute;inset:0">${favHTML(favItem)}</span></span>`;
  root.querySelector('.fav').style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0';
  wireFavs(root);

  root.querySelector('[data-pdates]').addEventListener('click', (e) => {
    openCalendar(e.currentTarget, {
      start: search.checkin, end: search.checkout, allowFlexible: false,
      onApply: ({ start, end }) => go(`/hotel/${hotel.id}?checkin=${start}&checkout=${end || addDays(start, 1)}&rooms=${encRooms(search.rooms)}`),
    });
  });
  root.querySelector('[data-ptrav]').addEventListener('click', (e) => {
    openTravelers(e.currentTarget, {
      rooms: search.rooms,
      onApply: (rooms) => go(`/hotel/${hotel.id}?checkin=${search.checkin}&checkout=${search.checkout}&rooms=${encRooms(rooms)}`),
    });
  });

  /* --------------------------------------------------------- section nav */
  const tabs = [...root.querySelectorAll('[data-sec]')];
  tabs.forEach((t) => t.addEventListener('click', () => {
    root.querySelector(`#sec-${t.dataset.sec}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const key = en.target.id.replace('sec-', '');
      tabs.forEach((t) => t.classList.toggle('active', t.dataset.sec === key));
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  SECTIONS.forEach((s) => { const el = root.querySelector(`#sec-${s.key}`); if (el) obs.observe(el); });

  document.title = `${hotel.name} | ${BRAND.full}`;
}

function nearbyPlaces(hotel) {
  const city = hotel.dest.city;
  return [
    { name: `${city} city centre`, mins: Math.max(3, Math.round(hotel.distance * 2.4)), mode: 'drive', icon: 'building' },
    { name: `${hotel.dest.region} Convention Center`, mins: Math.round(hotel.distance * 3 + 4), mode: 'drive', icon: 'briefcase' },
    { name: `${city} Museum of Art`, mins: Math.round(hotel.distance * 2 + 6), mode: 'drive', icon: 'compass' },
    { name: 'Nearest airport', mins: Math.round(hotel.distance * 2.8 + 12), mode: 'drive', icon: 'plane' },
    { name: 'Grocery and pharmacy', mins: 6, mode: 'walk', icon: 'kitchen' },
    { name: 'Metro station', mins: 9, mode: 'walk', icon: 'car' },
  ];
}
