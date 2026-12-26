/* ==========================================================================
   components.js, reusable card / carousel / rating markup and wiring
   ========================================================================== */

import { esc, money, num, scoreClass, qs, plural, fmtDate } from '../core/util.js';
import { icon, iconFill, illus } from '../core/icons.js';
import { AMENITIES, quote } from '../data/hotels.js';
import { isFavorite, toggleFavorite } from '../core/store.js';
import { sourceLabel } from '../data/providers.js';
import { toast } from './overlays.js';

/* ---------------------------------------------------- search parameters */
export const encRooms = (rooms) =>
  rooms.map((r) => `${r.adults}${r.children.length ? ':' + r.children.join('.') : ''}`).join('_');

export const decRooms = (s) =>
  String(s || '2').split('_').map((p) => {
    const [a, c] = p.split(':');
    return { adults: Math.max(1, parseInt(a, 10) || 2), children: c ? c.split('.').map(Number).filter((n) => !isNaN(n)) : [] };
  });

export const totalGuests = (rooms) => rooms.reduce((s, r) => s + r.adults + r.children.length, 0);

export function guestsLabel(rooms) {
  const g = totalGuests(rooms);
  return `${plural(g, 'traveler')}, ${plural(rooms.length, 'room')}`;
}

/** Query string for a stay search. */
export const stayQS = (s) => qs({
  dest: s.destId, q: s.dest, checkin: s.checkin, checkout: s.checkout, rooms: encRooms(s.rooms),
});

export const stayLink = (hotelId, s) => `#/hotel/${hotelId}${stayQS(s)}`;

/* ------------------------------------------------------------- carousel */
let cid = 0;

export function carouselHTML(images, { alt = '', dots = true, cls = '', eager = false } = {}) {
  const id = `c${++cid}`;
  const imgs = images.length ? images : [''];
  return `<div class="carousel ${cls}" data-carousel="${id}" data-index="0" data-len="${imgs.length}">
    <div class="carousel-track">
      ${imgs.map((src, i) => `<img src="${src}" alt="${esc(alt)}${i ? ` photo ${i + 1}` : ''}" loading="${eager && i === 0 ? 'eager' : 'lazy'}" draggable="false">`).join('')}
    </div>
    ${imgs.length > 1 ? `
      <button class="carousel-nav prev" data-cnav="-1" aria-label="Previous photo">${icon('chevronL', 18)}</button>
      <button class="carousel-nav next" data-cnav="1" aria-label="Next photo">${icon('chevronR', 18)}</button>
      ${dots ? `<div class="carousel-dots">${imgs.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>` : ''}
    ` : ''}
  </div>`;
}

/** One delegated listener drives every carousel on the page. */
export function wireCarousels(root) {
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cnav]');
    if (!btn) return;
    e.preventDefault(); e.stopPropagation();
    const car = btn.closest('.carousel');
    const len = +car.dataset.len;
    let i = (+car.dataset.index + Number(btn.dataset.cnav) + len) % len;
    car.dataset.index = i;
    car.querySelector('.carousel-track').style.transform = `translateX(-${i * 100}%)`;
    car.querySelectorAll('.carousel-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  });
}

/* ------------------------------------------------------------ favourites */
export function favHTML(item) {
  const on = isFavorite(item.id);
  return `<button class="fav ${on ? 'on' : ''}" data-fav='${esc(JSON.stringify(item))}'
    aria-label="${on ? 'Remove from' : 'Save to'} favorites" aria-pressed="${on}">
    ${on ? iconFill('heart', 20) : icon('heart', 20)}</button>`;
}

export function wireFavs(root) {
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav]');
    if (!btn) return;
    e.preventDefault(); e.stopPropagation();
    let item; try { item = JSON.parse(btn.dataset.fav); } catch { return; }
    const added = toggleFavorite(item);
    btn.classList.toggle('on', added);
    btn.setAttribute('aria-pressed', String(added));
    btn.innerHTML = added ? iconFill('heart', 20) : icon('heart', 20);
    btn.setAttribute('aria-label', `${added ? 'Remove from' : 'Save to'} favorites`);
    toast(added ? 'Saved to your favorites' : 'Removed from favorites');
  });
}

/* --------------------------------------------------------------- ratings */
export function scoreHTML(score, word, reviews, { compact = false } = {}) {
  // Some suppliers do not return guest ratings. Say so rather than invent one.
  if (score == null) {
    return `<div class="score"><span class="score-num low">--</span>
      <span class="score-word muted" style="font-weight:500">No guest rating</span></div>`;
  }
  return `<div class="score">
    <span class="score-num ${scoreClass(score)}">${score.toFixed(1)}</span>
    <span class="score-word">${esc(word)}</span>
    ${reviews != null ? `<span class="score-count">(${num(reviews)} review${reviews === 1 ? '' : 's'})</span>` : ''}
  </div>`.replace(/\s+/g, ' ');
}

export const starsHTML = (n) =>
  `<span class="stars" aria-label="${n} star property">${Array.from({ length: n }, () => iconFill('star', 12)).join('')}</span>`;

/* ------------------------------------------------------------- amenities */
export function amenityRow(hotel, limit = 4) {
  const keys = hotel.amenities.filter((a) => AMENITIES[a]).slice(0, limit);
  return `<div class="amen">${keys.map((k) =>
    `<span>${icon(AMENITIES[k].icon, 15)}${esc(AMENITIES[k].label)}</span>`).join('')}</div>`;
}

/* ------------------------------------------------------ property cards */

/** Home-page "deal" card (image on top). */
export function propertyCardHTML(hotel, search) {
  const q = quote(hotel, search);
  const favItem = { id: hotel.id, kind: 'hotel', name: hotel.name, sub: `${hotel.area}, ${hotel.dest.region}`, image: hotel.thumbs[0], destId: hotel.destId };
  return `<article class="pcard">
    <div style="position:relative">
      ${carouselHTML(hotel.images, { alt: hotel.name })}
      ${photoNote(hotel)}
      ${favHTML(favItem)}
      ${hotel.vip ? `<span class="badge-tl chip chip-blue">${icon('sparkle', 12)}VIP Access</span>` : ''}
    </div>
    <a class="pcard-title" href="${stayLink(hotel.id, search)}">${esc(hotel.name)}</a>
    <div class="pcard-sub">${esc(hotel.area)}</div>
    ${scoreHTML(hotel.score, hotel.scoreWord, hotel.reviews)}
    ${q.memberOff ? `<div><span class="member-chip">${icon('key', 12)}Member Price ${money(q.memberOff)} off</span></div>` : ''}
    <div>
      <div class="price-line">
        ${q.strikeNightly ? `<span class="strike small">${money(q.strikeNightly)}</span>` : ''}
        <span class="price-now">${money(q.nightly)}</span><span class="small muted">nightly</span>
      </div>
      <div class="price-line">
        ${q.strike ? `<span class="strike small">${money(q.strike + q.taxes)}</span>` : ''}
        <span class="price-total">${money(q.total)} total</span>
      </div>
      <div class="taxline">${icon('check', 13)}Total with taxes and fees</div>
    </div>
  </article>`;
}

/** "Live rate · Hotelbeds", or the best-rate compare proof when more than
    one supplier priced the same building. */
function liveRateLine(hotel) {
  const rates = hotel.rates || [];
  if (rates.length > 1) {
    const best = rates[0], next = rates[1];
    const save = Math.round(next.total - best.total);
    return `Best of ${rates.length} sellers, via ${esc(sourceLabel(best.source))}${save > 0
      ? `, ${money(save)} less than ${esc(sourceLabel(next.source))}` : ''}`;
  }
  return `${hotel.priceEstimated ? 'Indicative price' : 'Live rate'}, ${esc(sourceLabel(hotel.source))}`;
}

/* A picture of the property, or our drawing of one. Saying which costs a
   line of text and buys the only thing that matters when a traveller
   arrives at a door: that what they were shown was true. */
export function photoNote(hotel) {
  if (!hotel?.live) return '';
  return (hotel.photos || []).filter(Boolean).length
    ? ''
    : '<span class="xs muted">Illustration, not a photo of this property</span>';
}

/** Search-results row card. */
export function resultCardHTML(hotel, search) {
  const q = quote(hotel, search);
  const refundable = hotel.rooms.some((r) => r.refundable);
  const payLater = hotel.rooms.some((r) => r.payLater);
  const favItem = { id: hotel.id, kind: 'hotel', name: hotel.name, sub: `${hotel.area}, ${hotel.dest.region}`, image: hotel.thumbs[0], destId: hotel.destId };

  return `<article class="card hoverable rcard" data-hotel="${hotel.id}">
    <div style="position:relative">
      ${carouselHTML(hotel.images, { alt: hotel.name })}
      ${photoNote(hotel)}
      ${favHTML(favItem)}
      ${hotel.vip ? `<span class="badge-tl chip chip-blue">${icon('sparkle', 12)}VIP Access</span>` : ''}
    </div>
    <div class="rcard-mid">
      <a class="rcard-name" href="${stayLink(hotel.id, search)}">${esc(hotel.name)}</a>
      <div class="small muted">${esc(hotel.area)}${hotel.inTown ? '' : `, ${hotel.distance} mi from ${esc(hotel.dest.city)}`}${hotel.inTown ? `, ${hotel.distance} mi from center` : ''}</div>
      ${amenityRow(hotel, 4)}
      ${refundable ? '<div class="refund">Fully refundable</div>' : ''}
      ${payLater ? '<div class="small muted">Reserve now, pay later</div>' : ''}
      <div class="mt-4">${scoreHTML(hotel.score, hotel.scoreWord, hotel.reviews)}</div>
    </div>
    <div class="rcard-right">
      ${q.memberOff ? `<span class="member-chip">${icon('key', 12)}Member Price ${money(q.memberOff)} off</span>` : ''}
      ${q.strikeNightly ? `<span class="strike small">${money(q.strikeNightly)}</span>` : ''}
      <div class="price-now">${money(q.nightly)}<span class="small muted b" style="font-weight:400"> nightly</span></div>
      <div class="price-total">${money(q.total)} total</div>
      <div class="taxline">${icon('check', 13)}Total with taxes and fees</div>
      ${hotel.live ? `<div class="xs muted">${liveRateLine(hotel)}</div>` : ''}
    </div>
  </article>`;
}

/* ------------------------------------------------------------ misc cards */
export function tileHTML({ href, image, label }) {
  return `<a class="tile" href="${href}"><img src="${image}" alt="${esc(label)}" loading="lazy"><b>${esc(label)}</b></a>`;
}

export function destCardHTML({ href, images, tag, title, sub, price, priceNote, alt }) {
  return `<article class="pcard dcard">
    <div style="position:relative">
      ${carouselHTML(images, { alt: alt || title, dots: images.length > 1 })}
      ${tag ? `<span class="dcard-tag">${esc(tag)}</span>` : ''}
    </div>
    <a class="pcard-title" href="${href}">${esc(title)}</a>
    ${sub ? `<div class="pcard-sub">${esc(sub)}</div>` : ''}
    ${price != null ? `<div class="price-now mt-4">${money(price)}</div><div class="xs muted">${esc(priceNote || 'avg per night')}</div>` : ''}
  </article>`;
}

/* ----------------------------------------------------------- skeletons */
export const skeletonCard = () => `<div><div class="sk sk-card"></div>
  <div class="sk sk-line mt-12" style="width:70%"></div>
  <div class="sk sk-line" style="width:45%"></div>
  <div class="sk sk-line" style="width:60%"></div></div>`;

export const skeletonGrid = (n = 3) => `<div class="grid-3">${Array.from({ length: n }, skeletonCard).join('')}</div>`;

export const skeletonRows = (n = 5) => `<div class="res-list">${Array.from({ length: n }, () => `
  <div class="card" style="display:grid;grid-template-columns:260px 1fr;gap:0">
    <div class="sk" style="height:200px;border-radius:0"></div>
    <div style="padding:18px">
      <div class="sk sk-line" style="width:55%;height:18px"></div>
      <div class="sk sk-line" style="width:35%"></div>
      <div class="sk sk-line" style="width:70%"></div>
      <div class="sk sk-line" style="width:25%"></div>
    </div>
  </div>`).join('')}</div>`;

/* -------------------------------------------------------------- helpers */
/* Empty states use the same duotone artwork as the landing page. */
const EMPTY_ART = {
  suitcase: 'trips', heart: 'heart', key: 'rewards', search: 'search',
  plane: 'plane', car: 'car', ticket: 'ticket', ship: 'ship', compass: 'compass',
};

export function emptyState({ icon: ic = 'search', title, body, cta }) {
  const art = EMPTY_ART[ic];
  return `<div class="empty">${art ? illus(art, 96) : icon(ic, 56)}<h3>${esc(title)}</h3>
    <p class="muted">${esc(body || '')}</p>${cta || ''}</div>`;
}

export function priceRow(label, value, opts = {}) {
  return `<div class="kv ${opts.cls || ''}">
    <span class="${opts.muted ? 'muted' : ''}">${label}</span>
    <span class="${opts.strong ? 'b' : ''} ${opts.green ? '' : ''}" ${opts.green ? 'style="color:var(--green)"' : ''}>${value}</span>
  </div>`;
}

export const dateRangeLabel = (a, b) => `${fmtDate(a)} - ${fmtDate(b)}`;
