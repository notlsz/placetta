/* ==========================================================================
   footer.js, explore links + corporate footer
   ========================================================================== */

import { $, esc, addDays, todayISO } from '../core/util.js';
import { brandMark, icon } from '../core/icons.js';
import { DESTINATIONS, label } from '../data/geo.js';
import { BRAND } from './header.js';
import { toast } from './overlays.js';

const ci = () => addDays(todayISO(), 7);
const co = () => addDays(todayISO(), 9);

const stayHref = (d) => `#/hotels?dest=${d.id}&q=${encodeURIComponent(label(d))}&checkin=${ci()}&checkout=${co()}&rooms=2`;
const flightHref = (d) => `#/flights?to=${d.id}`;
const carHref = (d) => `#/cars?loc=${d.id}`;
const thingsHref = (d) => `#/things?dest=${d.id}`;

const US = () => DESTINATIONS.filter((d) => d.cc === 'US');
const INTL = () => DESTINATIONS.filter((d) => d.cc !== 'US');

const TABS = [
  { key: 'hotels-us',    label: 'Top Hotel Deals on Domestic Destinations',
    links: () => US().slice(0, 16).map((d) => ({ t: `Top Hotels in ${d.city}`, h: stayHref(d) })) },
  { key: 'hotels-intl',  label: 'Book hotels internationally',
    links: () => INTL().slice(0, 16).map((d) => ({ t: `Hotels in ${d.city}`, h: stayHref(d) })) },
  { key: 'flights-us',   label: 'Find flight deals to domestic cities',
    links: () => US().slice(0, 16).map((d) => ({ t: `Flights to ${d.city}`, h: flightHref(d) })) },
  { key: 'flights-intl', label: 'Top International Flights',
    links: () => INTL().slice(0, 16).map((d) => ({ t: `Flights to ${d.city}`, h: flightHref(d) })) },
  { key: 'cars',         label: 'Search car rentals by destination',
    links: () => DESTINATIONS.slice(0, 16).map((d) => ({ t: `Car rentals in ${d.city}`, h: carHref(d) })) },
  { key: 'things',       label: 'Things to do around the world',
    links: () => DESTINATIONS.slice(8, 24).map((d) => ({ t: `Things to do in ${d.city}`, h: thingsHref(d) })) },
];

const COLS = [
  { h: 'Company', links: [['About', '#/about'], ['Why book with us', '#/transparency'], ['Jobs', '#/about?s=jobs'], ['List your property', '#/list-property'],
    ['Partnerships', '#/about?s=partnerships'], ['Newsroom', '#/about?s=newsroom'], ['Investor Relations', '#/about?s=investors'],
    ['Advertising', '#/about?s=advertising'], ['Affiliate Marketing', '#/about?s=affiliates'], ['Feedback', '#/support']] },
  { h: 'Explore', links: [['United States of America travel guide', '#/guides'], ['Hotels in United States of America', '#/hotels?dest=new-york'],
    ['Vacation rentals in United States of America', '#/hotels?dest=pigeon-forge'], ['Vacation packages in United States of America', '#/packages'],
    ['Domestic flights', '#/flights'], ['Train tickets across Europe and Asia', '#/trains'],
    ['Car rentals in United States of America', '#/cars'],
    ['All accommodation types', '#/hotels?dest=san-diego'], [`Rewards with ${BRAND.rewards}`, '#/rewards'], ['Tor Plus membership', '#/membership'], ['Travel credit cards', '#/rewards']] },
  { h: 'Policies', links: [['Privacy', '#/legal/privacy'], ['Cookies', '#/legal/cookies'], ['Terms of use', '#/legal/terms'],
    [`${BRAND.rewards} terms and conditions`, '#/legal/rewards'], ['Accessibility', '#/legal/accessibility'],
    ['Your privacy choices', '#/legal/privacy'], ['Content guidelines and reporting content', '#/legal/content']] },
  { h: 'Help', links: [['Support', '#/support'], ['What you are owed', '#/owed'], ['Cancel your hotel or vacation rental booking', '#/support?a=cancel-stay'],
    ['Cancel your flight', '#/support?a=cancel-flight'], ['Refund basics', '#/support?a=refunds'], ['Use a coupon', '#/support?a=coupons'],
    ['International travel documents', '#/support?a=documents'], ['Your rights as a flights traveler', '#/support?a=flight-rights']] },
];

export function renderFooter() {
  const root = $('#footer-root');
  root.innerHTML = `
    <section class="ftr-explore">
      <div class="page">
        <h2>Explore a world of travel with ${esc(BRAND.full)}</h2>
        <div class="tabs" role="tablist">
          ${TABS.map((t, i) => `<button class="tab ${i === 0 ? 'active' : ''}" role="tab" data-ftab="${t.key}"
            aria-selected="${i === 0}">${esc(t.label)}</button>`).join('')}
        </div>
        <div class="ftr-links" id="ftr-links"></div>
      </div>
    </section>

    <footer class="ftr-group">
      <div class="page">
        <div class="ftr-brand">${brandMark(28)}<span class="brand-name" style="font-size:17px">${esc(BRAND.full)}</span></div>
        <div class="ftr-cols">
          ${COLS.map((c) => `<div><h4>${esc(c.h)}</h4><ul>
            ${c.links.map(([t, h]) => `<li><a href="${h}">${esc(t)}</a></li>`).join('')}
          </ul></div>`).join('')}
        </div>
        <div class="ftr-legal">
          <p>© ${new Date().getFullYear()} ${esc(BRAND.full)}. Every price is a total price, taxes and fees
          included from the first screen. Sample listings, where a supplier is unreachable, are always labelled.</p>
        </div>
      </div>
    </footer>
    <button class="ftr-help" data-help>${icon('chat', 18)} Help</button>`;

  const linksEl = root.querySelector('#ftr-links');
  const paint = (key) => {
    const tab = TABS.find((t) => t.key === key) || TABS[0];
    linksEl.innerHTML = tab.links().map((l) => `<a href="${l.h}">${esc(l.t)}</a>`).join('');
  };
  paint(TABS[0].key);

  root.querySelectorAll('[data-ftab]').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-ftab]').forEach((x) => { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); });
    b.classList.add('active'); b.setAttribute('aria-selected', 'true');
    paint(b.dataset.ftab);
  }));

  root.querySelector('[data-help]').addEventListener('click', () => {
    toast('Support is available 24/7 in the Help Center');
    location.hash = '#/support';
  });
}
