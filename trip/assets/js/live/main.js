/* ==========================================================================
   main.js of the live build (core/live.js): the search, and what it finds.

   The sample build's other pages (deals, member prices, messages, reviews)
   are made up, so here they do not exist: an old link to one lands on the
   search instead of on an error.
   ========================================================================== */

import { route, setNotFound, start, render, go } from '../core/router.js';
import { addWords, applyLanguage } from '../core/i18n.js';
import { $, esc } from '../core/util.js';
import { brandMark } from '../core/icons.js';
import { usePlaces } from '../ui/searchWidget.js';
import { onSale } from '../core/live.js';
import { livePlaces } from './places.js';
import { barWords, lang, langOf, setLang, w } from './words.js';
import { getSearch, setSearch } from '../core/store.js';
import { airfield, airfieldLabel } from './airports.js';
import {
  renderLiveHome, renderLiveStays, renderLiveHotel, renderLiveBook, renderLiveBooked, renderLiveTrips,
  renderLiveCars, renderLiveThings, renderLiveTrains, renderLiveTransfers, renderLiveCruises, renderLivePackages,
} from './pages.js';
import { renderLiveFlights, renderLiveFly } from './flights.js';

/* The language chosen on Placetta, else the browser's. */
const chosen = () => { try { return localStorage.getItem('placetta-speak') || localStorage.getItem('placetta-lang') || ''; } catch { return ''; } };
setLang(langOf(navigator.language, chosen()));
applyLanguage({ zh: 'zh-cn', hant: 'zh-tw' }[lang()] || 'en');
document.documentElement.lang = { zh: 'zh-CN', hant: 'zh-TW' }[lang()] || 'en';
if (barWords(lang())) addWords(barWords(lang()));
usePlaces(livePlaces);
/* Airports remembered from before say their name in the language of today. */
for (const [kind, pairs] of [['flights', [['from', 'fromId'], ['to', 'toId']]], ['cars', [['pickup', 'pickupId']]], ['transfers', [['from', 'fromId']]]]) {
  const was = getSearch(kind);
  const now = Object.fromEntries(pairs.map(([name, id]) => [name, airfield(was[id])]).filter((x) => x[1]).map(([name, a]) => [name, airfieldLabel(a, lang() !== 'en')]));
  if (Object.keys(now).some((k) => now[k] !== was[k])) setSearch(kind, now);
}

function chrome() {
  const host = document.documentElement.getAttribute('data-host-href') || '/';
  $('#header-root').innerHTML = `<header class="hdr"><div class="page-wide hdr-inner">
    <a class="brand" href="#/" aria-label="Trip by Tor">${brandMark(30)}<span class="brand-name">Trip<em>by Tor</em></span></a>
    <span class="hdr-spacer"></span>
    <a class="hdr-btn" href="#/trips">${esc(w().trips)}</a>
    <a class="hdr-btn live-back" href="${esc(host)}">${esc(w().back)}</a>
  </div></header>`;
  $('#footer-root').innerHTML = `<footer class="live-foot"><div class="page"><p data-sold hidden></p><p data-seller hidden></p><p><a href="/terms">${esc(w().terms)}</a><a href="/privacy">${esc(w().privacy)}</a></p></div></footer>`;
  void onSale().then((s) => { const sold = $('[data-sold]'); if (sold && (s.hotels || s.flights)) { sold.textContent = w().footer(!!s.hotels, !!s.flights); sold.hidden = false; } const el = $('[data-seller]'); if (el && s.seller) { el.textContent = w().seller(s.seller); el.hidden = false; } });
}

/* Back from the payment form: ?booked=CODE, which the form could carry where a # would have been lost. */
function returned() {
  const code = new URLSearchParams(location.search).get('booked');
  if (code && /^[A-Z2-9]{8}$/.test(code)) history.replaceState(null, '', `${location.pathname}#/booked/${code}`);
}

/* A page stands at once and fills in by itself. The router puts the page at its top and moves the focus when a page says it
   is done, and a page that waited for a supplier first would take the field out from under somebody already typing. */
const now = (page) => (root, ctx) => { void page(root, ctx).catch((e) => console.error('[trip]', e)); };

route('/', now(renderLiveHome));
route('/hotels', now(renderLiveStays));
route('/hotel/:id', now(renderLiveHotel));
route('/book', now(renderLiveBook));
route('/booked/:code', now(renderLiveBooked));
route('/trips', now(renderLiveTrips));
route('/flights', now(renderLiveFlights));
route('/fly', now(renderLiveFly));
route('/cars', renderLiveCars);
route('/things', renderLiveThings);
route('/trains', renderLiveTrains);
route('/transfers', renderLiveTransfers);
route('/cruises', renderLiveCruises);
route('/packages', renderLivePackages);
setNotFound(() => go('/', { replace: true }));

returned();
chrome();

/* The header sticks, and so does the search bar under it: measured, never guessed. */
function pin() {
  const head = $('#header-root'), h = head ? Math.round(head.getBoundingClientRect().height) : 65;
  document.documentElement.style.setProperty('--sticky-top', `${h}px`);
}
window.addEventListener('app:rendered', pin);
window.addEventListener('resize', pin);
if (document.fonts?.ready) document.fonts.ready.then(pin);
pin();
window.addEventListener('app:rerender', () => { void render(); });
start();

