/* ==========================================================================
   home.js, landing page
   ========================================================================== */

import { esc, money, addDays, todayISO, fmtDate, parseISO, iso, today, plural } from '../core/util.js';
import { icon, illus, tabIcon, sparkMark } from '../core/icons.js';
import { photo, heroPhoto, skyPhoto } from '../core/img.js';
import { getState, getSearch } from '../core/store.js';
import { searchWidgetHTML, mountSearchWidget } from '../ui/searchWidget.js';
import {
  propertyCardHTML, destCardHTML, tileHTML, wireCarousels, wireFavs, stayQS,
} from '../ui/components.js';
import { weekendDeals } from '../data/hotels.js';
import { DESTINATIONS, getDest, label, STYLE_TABS, STYLE_TAGLINES, destsByStyle, LOCAL_STAY_TYPES } from '../data/geo.js';
import { BRAND } from '../ui/header.js';
import { toast } from '../ui/overlays.js';

/** Next Friday → Saturday, used for the "weekend deals" rail. */
function nextWeekend() {
  const t = today();
  const delta = (5 - t.getDay() + 7) % 7 || 7;
  const start = iso(addDays(t, delta));
  return { checkin: start, checkout: addDays(start, 1), rooms: [{ adults: 2, children: [] }] };
}

export async function renderHome(root) {
  const state = getState();
  const stay = getSearch('stays');
  const dest = getDest(stay.destId) || DESTINATIONS[0];
  const wk = nextWeekend();
  const deals = weekendDeals(3);
  const recent = state.recentSearches;

  root.innerHTML = `
  <section class="hero" data-hero>
    <div class="ai-bar">
      <div class="ai-bar-in">
        <span class="ai-bar-tx">Describe your trip and let Tor plan it</span>
        <button type="button" class="ai-switch" role="switch" aria-checked="false" data-ai-toggle aria-label="AI search">
          <span class="ai-switch-lb" data-ai-label>Off</span>
          <span class="ai-switch-tr"><span class="ai-switch-kn"></span></span>
        </button>
      </div>
    </div>
    <div class="hero-inner page">
      <h1 class="hero-title">The one place you go to go places</h1>
      <form class="tor-hero" id="tor-hero">
        <span class="tor-hero-ic">${sparkMark(30)}</span>
        <input id="tor-hero-q" placeholder="Describe your trip: “long weekend in Tokyo under $1,500, quiet hotel, great food”" autocomplete="off">
        <button class="btn btn-dark" type="submit">Ask Tor</button>
      </form>
      ${searchWidgetHTML({ tab: 'stays' })}
    </div>
  </section>

  <div class="page">
    <section class="sec" style="padding-top:26px">
      <div class="banner">
        <span class="banner-icon">${illus('dealTag', 52)}</span>
        <div class="grow">
          <h3>Save 30% or more off hotels</h3>
          <p>Save on the long weekend ahead. Find deals on select stays.</p>
        </div>
        <a class="btn btn-dark" href="#/deals">Book now</a>
      </div>
    </section>

    ${recent.length ? `<section class="sec" style="padding-top:8px">
      <div class="sec-hd"><h2>Your recent activity</h2></div>
      <div class="recent">
        ${recent.slice(0, 4).map((r) => `<a class="recent-card" href="${r.href}">
          <span class="recent-thumb">${icon(r.type === 'flight' ? 'plane' : r.type === 'car' ? 'car' : 'building', 26)}</span>
          <span class="grow">
            <b>${esc(r.title)}</b>
            <span>${esc(r.sub || '')}</span>
            ${r.dates ? `<span>${esc(r.dates.split('|').map(fmtDate).join(' - '))}</span>` : ''}
          </span>
        </a>`).join('')}
      </div>
    </section>` : ''}

    <section class="sec">
      <div class="sec-hd">
        <div>
          <h2>Last-minute weekend deals</h2>
          <p>Minimum 20% off deals for your next weekend getaway!</p>
        </div>
        <a class="btn btn-secondary btn-sm" href="#/deals">See all deals</a>
      </div>
      <div class="grid-3">
        ${deals.map((h) => propertyCardHTML(h, wk)).join('')}
      </div>
    </section>

    <section class="sec" style="padding-top:6px">
      <div class="grid-2">
        <div class="promo">
          <span class="chip chip-gold">Feature</span>
          <h3>Up to 15% off vacation rentals</h3>
          <p>Your family getaway awaits. Get up to 15% off select vacation rentals.</p>
          <a class="btn btn-secondary btn-sm" href="#/hotels?dest=${dest.id}&q=${encodeURIComponent(label(dest))}&checkin=${wk.checkin}&checkout=${wk.checkout}&rooms=2&homes=1">Book now</a>
        </div>
        <div class="promo">
          <span class="chip chip-orange">Promotion</span>
          <h3>Last minute deals, up to 25% off</h3>
          <p>Your getaway starts now. Find deals on hotels &amp; vacation rentals, packages and flights.</p>
          <a class="btn btn-secondary btn-sm" href="#/deals">Book now</a>
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="sec-hd"><h2>Stay like a local in ${esc(dest.city)}</h2></div>
      <div class="grid-5">
        ${LOCAL_STAY_TYPES.map((t) => tileHTML({
          href: `#/hotels?dest=${dest.id}&q=${encodeURIComponent(label(dest))}&checkin=${stay.checkin}&checkout=${stay.checkout}&rooms=2&type=${t.key}`,
          image: photo(`local-${t.key}-${dest.id}`, t.kind, 420, 520),
          label: t.label,
        })).join('')}
      </div>
    </section>

    <section class="sec">
      <div class="sec-hd">
        <div>
          <h2>Stays for every travel style</h2>
          <p>Average prices based on current calendar month</p>
        </div>
      </div>
      <div class="tabs mb-24" role="tablist">
        ${STYLE_TABS.map((t, i) => `<button class="tab ${i === 0 ? 'active' : ''}" role="tab"
          aria-selected="${i === 0}" data-style="${t.key}">${esc(t.label)}</button>`).join('')}
      </div>
      <div class="grid-3" id="style-grid"></div>
    </section>

    <section class="sec">
      <div class="props">
        <div class="prop">
          ${illus('bundle', 54)}
          <h3>Bundle &amp; Save</h3>
          <p>Save when you book your trip all at once, or over time.</p>
          <a class="btn btn-secondary btn-sm" href="#/packages">Get started</a>
        </div>
        <div class="prop">
          ${illus('shop', 54)}
          <h3>One-stop travel shop</h3>
          <p>Book flights, hotels, homes, cars and more, all in one place.</p>
          <a class="btn btn-secondary btn-sm" href="#/things">Start planning</a>
        </div>
        <div class="prop">
          ${illus('rewards', 54)}
          <h3>${esc(BRAND.rewards)}</h3>
          <p>Unlock instant savings and earn ${esc(BRAND.cash)} to spend on future travel.</p>
          <a class="btn btn-secondary btn-sm" href="#/rewards">Join for free</a>
        </div>
      </div>
    </section>

    <section class="sec" style="padding-top:0">
      <a class="wide-banner hoverable" href="#/rewards">
        <img src="${photo('card-banner', 'card', 640, 300)}" alt="">
        <div class="wide-banner-copy">
          <h3>Earn ${money(350)} in ${esc(BRAND.cash)}</h3>
          <p>after qualifying purchases. Terms apply.</p>
        </div>
        <span class="chev">${icon('chevronR', 24)}</span>
      </a>
    </section>

    <section class="sec" style="padding-top:0">
      <div class="adslot">
        <a href="#/things?dest=anaheim">
          <img src="${photo('ad-slot-1', 'resort', 1200, 260)}" alt="Sponsored destination" style="width:100%;height:230px;object-fit:cover">
        </a>
        <span class="ad-tag">Ad</span>
      </div>
      <p class="xs muted mt-12">*Savings vary and are not available on all packages. Savings are compared to the price
        of the same components booked separately.</p>
    </section>
  </div>`;

  /* ------------------------------------------------------------ wiring */
  mountSearchWidget(root);

  root.querySelector('#tor-hero')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = root.querySelector('#tor-hero-q').value.trim();
    location.hash = q ? `#/tor?q=${encodeURIComponent(q)}` : '#/tor';
  });

  /* The AI-search toggle (ink bar). Off: the structured pill is the hero.
     On: Tor's own conversational bar leads, the product tabs drop into a pill
     row beneath it, and the fields step aside — one source of truth for the
     tabs, moved by CSS, never duplicated. The choice is remembered per viewer. */
  const hero = root.querySelector('[data-hero]');
  const aiToggle = root.querySelector('[data-ai-toggle]');
  const aiLabel = root.querySelector('[data-ai-label]');
  const aiInput = root.querySelector('#tor-hero-q');
  const AI_PH = {
    stays: 'Describe your stay: “quiet hotel in Kyoto under $200, great breakfast”',
    homes: 'Describe your home: “sea-view villa in Lisbon for six, July”',
    flights: 'Describe your flight: “SFO to Tokyo in March, nonstop, under $900”',
    cars: 'Describe your car: “SUV in Denver for a ski week, snow tyres”',
    packages: 'Describe your trip: “flight and hotel to Cancún, five nights, all-in under $2,000”',
    things: 'Describe the day: “a food tour and a temple in Osaka, small group”',
    trains: 'Describe your journey: “Paris to Amsterdam next Friday morning”',
    transfers: 'Describe the ride: “airport to downtown Rome for four with luggage”',
    cruises: 'Describe the cruise: “a week in the Mediterranean in September, balcony”',
  };
  const setAI = (on, focus) => {
    hero.classList.toggle('ai-on', on);
    aiToggle.setAttribute('aria-checked', on ? 'true' : 'false');
    aiLabel.textContent = on ? 'On' : 'Off';
    try { localStorage.setItem('tor.aiSearch', on ? '1' : '0'); } catch { /* preview, private mode */ }
    if (on && focus) aiInput?.focus();
  };
  let aiOn = false;
  try { aiOn = localStorage.getItem('tor.aiSearch') === '1'; } catch { /* ignore */ }
  setAI(aiOn, false);
  aiToggle?.addEventListener('click', () => setAI(!hero.classList.contains('ai-on'), true));
  // In AI mode the tabs still choose a vertical; the prompt follows the tab.
  root.querySelectorAll('[data-swtab]').forEach((t) => t.addEventListener('click', () => {
    const ph = AI_PH[t.dataset.swtab];
    if (ph && aiInput) aiInput.placeholder = ph;
  }));

  wireCarousels(root);
  wireFavs(root);

  const grid = root.querySelector('#style-grid');
  const paintStyle = (key) => {
    const taglines = STYLE_TAGLINES[key] || [];
    grid.innerHTML = destsByStyle(key, 3).map((d, i) => destCardHTML({
      href: `#/hotels?dest=${d.id}&q=${encodeURIComponent(label(d))}&checkin=${stay.checkin}&checkout=${stay.checkout}&rooms=2`,
      images: [photo(`style-${key}-${d.id}`, d.kind, 800, 460)],
      tag: taglines[i % taglines.length],
      title: d.city,
      sub: `${d.region}, ${d.country}`,
      price: d.price,
      priceNote: 'avg per night',
    })).join('');
  };
  paintStyle(STYLE_TABS[0].key);

  root.querySelectorAll('[data-style]').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('[data-style]').forEach((x) => { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); });
    b.classList.add('active'); b.setAttribute('aria-selected', 'true');
    paintStyle(b.dataset.style);
  }));

  document.title = `${BRAND.full} | Hotels, Flights, Cars, Packages & Things to do`;
}
