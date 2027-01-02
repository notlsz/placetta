/* ==========================================================================
   main.js, application bootstrap
   ========================================================================== */

import { route, setNotFound, start, render, parseHash } from './core/router.js';
import { applyLanguage } from './core/i18n.js';
import { getState as i18nState } from './core/store.js';
import { $, addDays, todayISO, fmtDate } from './core/util.js';
import { getState, setState, pushRecentSearch, getSearch } from './core/store.js';
import { renderHeader } from './ui/header.js';
import { renderFooter } from './ui/footer.js';
import { wireCarousels, wireFavs } from './ui/components.js';
import { useProps } from './ui/searchWidget.js';

import { renderHome } from './pages/home.js';
import { renderStays } from './pages/stays.js';
import { renderProperty } from './pages/property.js';
import { renderFlights } from './pages/flights.js';
import { renderCars } from './pages/cars.js';
import { renderThings } from './pages/things.js';
import { renderCruises } from './pages/cruises.js';
import { renderTransfers } from './pages/transfers.js';
import { renderTrains } from './pages/trains.js';
import { renderMembership } from './pages/membership.js';
import { renderTor } from './pages/tor.js';
import { renderPackages } from './pages/packages.js';
import { renderCheckout } from './pages/checkout.js';
import { renderConfirmation, renderTrips } from './pages/trips.js';
import { renderSignIn, renderAccount, renderRewards, renderFavorites, renderAlerts, renderAuthCallback } from './pages/account.js';
import {
  renderDeals, renderSupport, renderGuides, renderListProperty, renderMessages,
  renderLegal, renderAbout, renderNotFound, renderTransparency,
} from './pages/misc.js';
import { renderOwed } from './pages/owed.js';
import { renderRevenue } from './pages/revenue.js';
import { isPreview, sealNetwork, renderPreviewGate } from './core/preview.js';

useProps(['Grandview Suites', 'Harborview Hotel & Spa']);

// A public preview has no server: refuse /api before anything renders.
sealNetwork();

/* --------------------------------------------------------- first run */
function seedFirstRun() {
  const s = getState();
  if (s.seeded) return;
  const stay = getSearch('stays');
  const ci = stay.checkin, co = stay.checkout;
  pushRecentSearch({
    type: 'stay', title: 'Stays in Fremont', sub: '2 travelers, 1 room',
    dates: `${ci}|${co}`,
    href: `#/hotels?dest=fremont&q=${encodeURIComponent('Fremont, California, United States')}&checkin=${ci}&checkout=${co}&rooms=2`,
  });
  pushRecentSearch({
    type: 'stay', title: 'Stays in Diamond Bar', sub: '2 travelers, 1 room',
    dates: `${ci}|${co}`,
    href: `#/hotels?dest=diamond-bar&q=${encodeURIComponent('Diamond Bar, California, United States')}&checkin=${ci}&checkout=${co}&rooms=2`,
  });
  setState({ seeded: true }, 'seed');
}

/* ----------------------------------------------------------- routing */
route('/', renderHome);
route('/hotels', renderStays);
route('/hotel/:id', renderProperty);
route('/flights', renderFlights);
route('/cars', renderCars);
route('/things', renderThings);
route('/cruises', renderCruises);
route('/transfers', renderTransfers);
route('/trains', renderTrains);
route('/membership', renderMembership);
route('/tor', renderTor);
route('/packages', renderPackages);
route('/checkout', isPreview() ? renderPreviewGate : renderCheckout);   // preview.js: the checkout door
route('/confirmation/:id', renderConfirmation);
route('/trips', renderTrips);
route('/signin', renderSignIn);
route('/auth/callback', renderAuthCallback);
route('/account', renderAccount);
route('/rewards', renderRewards);
route('/favorites', renderFavorites);
route('/alerts', renderAlerts);
route('/deals', renderDeals);
route('/support', renderSupport);
route('/guides', renderGuides);
route('/list-property', renderListProperty);
route('/transparency', renderTransparency);
route('/owed', renderOwed);
route('/revenue', renderRevenue);
route('/messages', renderMessages);
route('/legal/:doc', renderLegal);
route('/about', renderAbout);
setNotFound(renderNotFound);

/* -------------------------------------------------------------- boot */
seedFirstRun();
applyLanguage(i18nState().settings.lang);   // before anything renders
renderHeader();
renderFooter();

// One delegated listener each for carousels and favourite hearts, app-wide.
wireCarousels($('#main'));
wireFavs($('#main'));

/* Sticky offsets ---------------------------------------------------------
   The header and the results search bar both stick. Their real heights depend
   on the loaded font and the viewport, so measure rather than hard-code. */
function syncStickyOffsets() {
  const head = document.querySelector('#header-root');
  const bar = document.querySelector('.sw-bar');
  const h = head ? Math.round(head.getBoundingClientRect().height) : 65;
  const root = document.documentElement.style;
  root.setProperty('--sticky-top', `${h}px`);
  // Only a bar that actually sticks adds to the pinned stack height.
  const barSticks = bar && getComputedStyle(bar).position === 'sticky';
  const barH = barSticks ? Math.round(bar.getBoundingClientRect().height) : 0;
  root.setProperty('--bar-top', `${h + barH}px`);
  // Property pages stack a second sticky strip under the header.
  const nav = document.querySelector('.sticky-nav');
  root.setProperty('--sticky-nav-h', nav ? `${Math.round(nav.getBoundingClientRect().height)}px` : '0px');
}

window.addEventListener('app:rendered', syncStickyOffsets);
window.addEventListener('resize', syncStickyOffsets);
if (document.fonts?.ready) document.fonts.ready.then(syncStickyOffsets);
syncStickyOffsets();

// Currency / language changes repaint the current page in place.
window.addEventListener('app:rerender', () => {
  applyLanguage(i18nState().settings.lang);
  renderFooter(); render(); syncStickyOffsets();
});

start();

// Surface unexpected failures instead of leaving a blank screen.
window.addEventListener('unhandledrejection', (e) => console.error('[app]', e.reason));
