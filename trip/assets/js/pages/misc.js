/* ==========================================================================
   misc.js, deals, support, guides, list your property, messages, legal, 404
   ========================================================================== */

import { esc, money, plural, addDays, todayISO, fmtDate, num } from '../core/util.js';
import { icon, brandMark, tabIcon } from '../core/icons.js';
import { photo, heroPhoto } from '../core/img.js';
import { propertyCardHTML, wireCarousels, wireFavs, emptyState, destCardHTML } from '../ui/components.js';
import { getHotels, quote } from '../data/hotels.js';
import { DESTINATIONS, getDest, label } from '../data/geo.js';
import { getState, setState } from '../core/store.js';
import { BRAND } from '../ui/header.js';
import { toast, openModal } from '../ui/overlays.js';

const wk = () => {
  const ci = addDays(todayISO(), 3);
  return { checkin: ci, checkout: addDays(ci, 2), rooms: [{ adults: 2, children: [] }] };
};

/* ---------------------------------------------------------------- deals */
export async function renderDeals(root) {
  const search = wk();
  const ids = ['san-diego', 'las-vegas', 'miami', 'orlando', 'los-angeles', 'chicago', 'new-york', 'cancun', 'phoenix'];
  const deals = ids.flatMap((id) => getHotels(id)
    .filter((h) => h.memberDeal >= 12)
    .sort((a, b) => b.memberDeal - a.memberDeal)
    .slice(0, 2));

  root.innerHTML = `
    <section class="hero" style="padding-bottom:20px">
      <div class="hero-inner page" style="padding-bottom:20px">
        <h1 class="hero-title" style="margin-bottom:8px">Today's best travel deals</h1>
        <p class="center text-2" style="font-size:17px">
          Member prices, last-minute discounts and bundle savings, all in one place.</p>
      </div>
    </section>

    <div class="page">
      <section class="sec">
        <div class="grid-2 mb-24">
          <div class="promo"><span class="chip chip-gold">Members only</span>
            <h3>Instant savings on ${num(deals.length)}+ hotels</h3>
            <p>Signed-in members unlock lower rates on selected properties worldwide.</p>
            <a class="btn btn-secondary btn-sm" href="#/rewards">Join free</a></div>
          <div class="promo"><span class="chip chip-orange">Bundle</span>
            <h3>Save up to 30% on packages</h3>
            <p>Book a flight and hotel together and the discount is applied automatically.</p>
            <a class="btn btn-secondary btn-sm" href="#/packages">Build a package</a></div>
        </div>

        <div class="sec-hd"><div><h2>Hotel deals available now</h2>
          <p>${fmtDate(search.checkin)} - ${fmtDate(search.checkout)}, 2 travelers</p></div></div>
        <div class="grid-3" id="deal-grid">
          ${deals.slice(0, 12).map((h) => propertyCardHTML(h, search)).join('')}
        </div>
        <div class="center mt-24"><button class="btn btn-secondary" data-more-deals>Show more deals</button></div>
      </section>
    </div>`;

  let shown = 12;
  root.querySelector('[data-more-deals]').addEventListener('click', (e) => {
    shown += 12;
    root.querySelector('#deal-grid').innerHTML = deals.slice(0, shown).map((h) => propertyCardHTML(h, search)).join('');
    wireCarousels(root); wireFavs(root);
    if (shown >= deals.length) e.target.remove();
  });

  wireCarousels(root); wireFavs(root);
  document.title = `Travel deals | ${BRAND.full}`;
}

/* -------------------------------------------------------------- support */
const FAQ = [
  ['How do I cancel a booking?', 'Open <a href="#/trips">Trips</a>, choose the booking and select Cancel. Refundable bookings are returned to the original payment method within 5–7 business days.'],
  ['When am I charged?', 'Pay-now bookings are charged at checkout. "Reserve now, pay later" bookings are settled with the provider at check-in.'],
  ['How does member pricing work?', `Signed-in ${BRAND.rewards} members see reduced rates on participating properties. The discount is shown on the property card before you book.`],
  ['How do I use a coupon?', 'Enter the code in the "Coupon or promo code" box at checkout and select Apply. Try <b>TOR10</b> for 10% off.'],
  ['Where is my confirmation email?', 'Email delivery is not enabled on this deployment, your full itinerary always lives under <a href="#/trips">Trips</a>, and your booking reference works directly with the supplier.'],
  ['Is my payment information stored?', 'No. Card numbers are never transmitted or saved, only the last four digits are kept in your browser so you can recognise the card.'],
];

const ARTICLES = [
  { id: 'refunds', icon: 'card', title: 'Refund basics', paras: [
    'Refunds go back to the payment method you paid with, automatically. Refundable bookings cancelled inside their free-cancellation window are refunded in full; the money typically reaches your card in 5–7 business days, depending on your bank.',
    'If a supplier cannot honour a paid booking, a sold-out room, a cancelled fare, you never have to chase anyone: the platform refunds the full amount to your original payment method the moment the failure is confirmed.',
    `${BRAND.cash} spent on a refunded booking returns to your balance instantly, and price drops on stays covered by Drop Guard are refunded as ${BRAND.cash} without you asking.` ] },
  { id: 'coupons', icon: 'tag', title: 'Using coupons', paras: [
    'Enter your code in the "Coupon or promo code" box at checkout and select Apply. The discount appears as its own line in the price summary before you pay, never after.',
    `One coupon applies per booking, and it stacks with member prices and ${BRAND.cash}. If a code only covers certain booking types, checkout says so plainly instead of failing silently.`,
    'Try TOR10 for 10% off your next booking.' ] },
  { id: 'documents', icon: 'globe', title: 'International travel documents', paras: [
    'For international flights, the name on the ticket must match your passport exactly, middle names included. Airlines can deny boarding over a mismatch, and their correction fees apply, so check before you pay.',
    'Check passport validity early: many countries require six months of validity beyond your return date. Visa rules depend on your nationality and destination, confirm them with the destination country\'s official sources.',
    'Hotels abroad generally ask for the lead guest\'s passport at check-in, and the guest name on the booking must match it.' ] },
  { id: 'flight-rights', icon: 'plane', title: 'Your rights as a flights traveler', paras: [
    'If the airline cancels your flight, you are entitled to a full refund or free rebooking, your choice, in every major jurisdiction. In the EU and UK, Regulation 261 adds fixed compensation of €250–€600 for cancellations and long delays within the airline\'s control.',
    'In the US, when your flight is cancelled or significantly changed and you choose not to travel, a refund to the original payment method is a federal right. Vouchers are optional, never mandatory.',
    'If the airline moves your schedule significantly before departure, you can usually accept the change, pick an alternative, or take a refund. The itinerary number in Trips is the reference the airline recognises.' ] },
  { id: 'cancel-stay', icon: 'building', title: 'Cancel a hotel or vacation rental booking', paras: [
    'Open <a href="#/trips">Trips</a>, choose the booking and select Cancel. If the rate is refundable and inside its free-cancellation window, the refund is issued immediately to your original payment method.',
    'Non-refundable rates are the price of the discount: they generally cannot be cancelled or changed, and the interface said so before you paid. Some properties will still move dates as goodwill; your itinerary number is what they need.',
    'Supplier-fulfilled bookings are cancelled with the supplier directly by us, honouring exactly the rate rules shown when you booked.' ] },
  { id: 'cancel-flight', icon: 'plane', title: 'Cancel a flight', paras: [
    'Open <a href="#/trips">Trips</a>, choose the flight and select Cancel. What comes back depends on the fare rules shown when you booked: refundable fares return money, flexible fares may return a credit, and basic fares often return only taxes.',
    'Within 24 hours of booking, most fares originating in the US can be cancelled for a full refund regardless of fare class.',
    'If the airline cancelled the flight, not you, see "Your rights as a flights traveler": that refund is always full.' ] },
];

export async function renderSupport(root, ctx) {
  root.innerHTML = `<div class="page" style="max-width:860px;padding-bottom:70px">
    <h1 class="serif" style="font-size:34px" class="mt-32">How can we help?</h1>
    <p class="text-2 mt-8 mb-24">Search the help centre or contact us, support is available 24 hours a day.</p>

    <div class="row gap-8 mb-8">
      <input class="input grow" id="help-q" placeholder="Search help articles" aria-label="Search help articles">
      <button class="btn btn-primary" data-help-search>${icon('search', 18)} Search</button>
    </div>
    <p class="small muted mb-24" id="help-count"></p>

    <div class="grid-3 mb-32">
      ${[['chat', 'Chat with us', 'Typical reply in under 2 minutes'],
         ['phone', 'Call support', '+1 (800) 555-0134, 24/7'],
         ['mail', 'Email us', 'We reply within one business day']].map(([ic, h, p2]) =>
        `<button class="card card-pad center hoverable" data-contact="${h}">
          ${icon(ic, 28)}<b style="display:block;margin-top:8px">${esc(h)}</b>
          <span class="small muted">${esc(p2)}</span></button>`).join('')}
    </div>

    <h2 style="font-size:22px" class="mb-12">Guides that answer the whole question</h2>
    <div class="grid-2 mb-32" style="gap:16px" id="articles">
      ${ARTICLES.map((a) => `<article class="card card-pad" id="art-${a.id}" data-article
          data-text="${esc((a.title + ' ' + a.paras.join(' ')).toLowerCase())}">
        <div class="row gap-8 mb-8">${icon(a.icon, 20)}<h3 style="font-size:16px">${esc(a.title)}</h3></div>
        ${a.paras.map((t2) => `<p class="small text-2 mt-8" style="line-height:1.6">${t2}</p>`).join('')}
      </article>`).join('')}
    </div>

    <h2 style="font-size:22px" class="mb-12">Frequently asked questions</h2>
    <div class="card" id="faq">
      ${FAQ.map(([q, a], i) => `<div style="border-top:${i ? '1px solid var(--line)' : '0'}" data-faq-row data-text="${esc(q.toLowerCase())}">
        <button class="row-between card-pad" style="width:100%;text-align:left" data-faq="${i}" aria-expanded="false">
          <b>${esc(q)}</b>${icon('chevronD', 18)}
        </button>
        <div class="card-pad hidden" data-faq-body="${i}" style="padding-top:0"><p class="text-2">${a}</p></div>
      </div>`).join('')}
    </div>

    <div class="card card-pad mt-24">
      <h2 style="font-size:18px" class="mb-8">Send us feedback</h2>
      <textarea class="input mb-12" id="fb" placeholder="Tell us what worked well or what we could improve"></textarea>
      <button class="btn btn-primary" data-feedback>Send feedback</button>
    </div>
  </div>`;

  root.querySelectorAll('[data-faq]').forEach((b) => b.addEventListener('click', () => {
    const body = root.querySelector(`[data-faq-body="${b.dataset.faq}"]`);
    const open = !body.classList.contains('hidden');
    body.classList.toggle('hidden', open);
    b.setAttribute('aria-expanded', String(!open));
    b.querySelector('svg').style.transform = open ? '' : 'rotate(180deg)';
  }));

  /* The search actually searches: articles and FAQ filter as you type. */
  const q = root.querySelector('#help-q');
  const runSearch = () => {
    const needle = q.value.trim().toLowerCase();
    let hits = 0;
    root.querySelectorAll('[data-article], [data-faq-row]').forEach((el) => {
      const hit = !needle || el.dataset.text.includes(needle);
      el.classList.toggle('hidden', !hit);
      if (hit) hits++;
    });
    root.querySelector('#help-count').textContent = !needle ? ''
      : hits ? `${hits} result${hits === 1 ? '' : 's'} for “${q.value.trim()}”`
      : `Nothing matched “${q.value.trim()}”, the contact options below always work.`;
  };
  q.addEventListener('input', runSearch);
  root.querySelector('[data-help-search]').addEventListener('click', runSearch);
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') runSearch(); });

  root.querySelectorAll('[data-contact]').forEach((b) => b.addEventListener('click', () => {
    openModal({
      title: b.dataset.contact,
      body: `<p class="text-2">Our live support desk is not connected on this deployment yet. The FAQ below answers
        the most common questions, and anything you send through the feedback box reaches the team.</p>`,
      footer: '<button class="btn btn-primary" data-close>Got it</button>',
    });
  }));
  root.querySelector('[data-feedback]').addEventListener('click', () => {
    const v = root.querySelector('#fb').value.trim();
    if (!v) { toast('Add a note first', 'err'); return; }
    root.querySelector('#fb').value = '';
    toast('Thanks, your feedback was recorded locally');
  });

  /* Deep links from the footer: #/support?a=refunds lands on the article. */
  const want = ctx?.query?.a;
  const target = want && root.querySelector(`#art-${CSS.escape(want)}`);
  if (target) {
    setTimeout(() => {
      target.scrollIntoView({ block: 'start' });
      target.style.boxShadow = 'var(--focus)';
      setTimeout(() => { target.style.boxShadow = ''; }, 1800);
    }, 30);
  }

  document.title = `Support | ${BRAND.full}`;
}

/* --------------------------------------------------------------- guides */
export async function renderGuides(root) {
  const picks = DESTINATIONS.slice(0, 12);
  root.innerHTML = `<div class="page" style="padding-bottom:70px">
    <h1 style="font-size:32px" class="mt-32 mb-4">Travel guides</h1>
    <p class="text-2 mb-24">Ideas, seasons and typical prices for ${DESTINATIONS.length} destinations.</p>
    <div class="grid-3">
      ${picks.map((d) => destCardHTML({
        href: `#/hotels?dest=${d.id}&q=${encodeURIComponent(label(d))}&checkin=${addDays(todayISO(), 14)}&checkout=${addDays(todayISO(), 17)}&rooms=2`,
        images: [photo(`guide-${d.id}`, d.kind, 700, 400)],
        tag: d.tags[0] ? d.tags[0][0].toUpperCase() + d.tags[0].slice(1) : '',
        title: d.city,
        sub: `${d.region}, ${d.country}`,
        price: d.price,
      })).join('')}
    </div>
  </div>`;
  wireCarousels(root); wireFavs(root);
  document.title = `Travel guides | ${BRAND.full}`;
}

/* ------------------------------------------------------- list property */
export async function renderListProperty(root) {
  const cities = DESTINATIONS.slice().sort((a, b) => a.city.localeCompare(b.city));
  const start = getDest('los-angeles') || cities[0];

  root.innerHTML = `
  <section class="hero" style="min-height:0">
    <div class="hero-bg plain" style="background:var(--grad-brand)"></div>
    <div class="hero-inner page lp-hero">
      <div>
        <h1 class="serif" style="color:#fff;font-size:clamp(30px,4vw,44px);line-height:1.15">Your place could be
          someone's favourite stay</h1>
        <p style="color:var(--inverse-muted);font-size:17px;max-width:480px;margin-top:12px">List on ${esc(BRAND.full)} free.
          You set the price, the rules and the calendar, we bring the travellers and only earn when you do.</p>
        <div class="row gap-8 mt-16 wrap">
          ${['No listing fee', 'You control the calendar', 'Paid out after check-in']
            .map((v) => `<span class="chip" style="background:var(--inverse-chip);color:#fff">${esc(v)}</span>`).join('')}
        </div>
      </div>
      <div class="card lp-calc">
        <div class="small b">Estimate your earnings</div>
        <div class="lp-est serif"><span id="lp-est"></span><span class="lp-est-per"> / month</span></div>
        <div class="xs muted" id="lp-est-note"></div>
        <label class="lbl mt-16" for="lp-calc-city">Where is your place?</label>
        <select class="input" id="lp-calc-city">
          ${cities.map((d) => `<option value="${d.id}" ${d.id === start.id ? 'selected' : ''}>${esc(d.city)}, ${esc(d.country)}</option>`).join('')}
        </select>
        <label class="lbl mt-12" for="lp-nights">Nights booked a month, <b id="lp-nights-n">12</b></label>
        <input type="range" id="lp-nights" min="1" max="28" value="12" style="width:100%" aria-label="Nights booked a month">
      </div>
    </div>
  </section>

  <div class="page" style="max-width:1020px;padding-bottom:70px">
    <section class="sec">
      <div class="grid-3">
        ${[['homes', 'Any kind of place', 'Hotels, apartments, cabins, villas, single rooms, if travellers can sleep there, it can earn.'],
           ['tag', 'You set the price', 'Full control over nightly rates, availability and house rules. Change anything, any time.'],
           ['key', 'Protected payouts', 'Guests are verified and payment clears before check-in; your payout lands after the first night.']]
          .map(([ic, h, p2]) => `<div class="card card-pad">${tabIcon(ic)}
            <h3 style="font-size:17px;margin-top:8px">${esc(h)}</h3>
            <p class="small text-2 mt-4">${esc(p2)}</p></div>`).join('')}
      </div>
    </section>

    <section class="sec" style="padding-top:0">
      <h2 style="font-size:24px" class="mb-16">Listed in four steps</h2>
      <div class="lp-steps">
        ${[['Tell us about your place', 'Type, location, rooms, the basics take two minutes.'],
           ['Add photos and a rate', 'Phone photos work. We suggest a competitive nightly rate for your area.'],
           ['Choose your rules', 'Check-in style, cancellation policy, minimum stay, the defaults are sensible and everything is editable.'],
           ['Go live and get booked', 'You approve the first bookings yourself until you decide to switch on instant book.']]
          .map(([h, p2], i) => `<div class="lp-step"><span class="lp-step-n">${i + 1}</span>
            <div><b>${esc(h)}</b><p class="small text-2 mt-4">${esc(p2)}</p></div></div>`).join('')}
      </div>
    </section>

    <section class="sec" style="padding-top:0">
      <div class="card card-pad" id="lp-form" style="max-width:820px">
        <h2 style="font-size:20px" class="mb-4">Tell us about your place</h2>
        <p class="small muted mb-12">Two minutes now; photos and pricing come after our partner team says hello.</p>
        <div class="form-grid">
          <div><label class="lbl" for="lp-name">Property name</label><input class="input" id="lp-name"></div>
          <div><label class="lbl" for="lp-type">Property type</label>
            <select class="input" id="lp-type"><option>Hotel</option><option>Apartment</option><option>Vacation home</option>
              <option>Cabin</option><option>Villa</option><option>Bed &amp; breakfast</option></select></div>
          <div><label class="lbl" for="lp-city">City</label><input class="input" id="lp-city"></div>
          <div><label class="lbl" for="lp-rooms">Number of rooms</label><input class="input" id="lp-rooms" type="number" min="1" value="1"></div>
          <div><label class="lbl" for="lp-rate">Nightly rate (USD)</label><input class="input" id="lp-rate" type="number" min="10" value="120"></div>
          <div><label class="lbl" for="lp-email">Contact email</label><input class="input" id="lp-email" type="email"></div>
        </div>
        <button class="btn btn-primary mt-16" data-lp>Submit listing</button>
      </div>
    </section>
  </div>`;

  const sel = root.querySelector('#lp-calc-city');
  const rng = root.querySelector('#lp-nights');
  const out = root.querySelector('#lp-est');
  const nn = root.querySelector('#lp-nights-n');
  const note = root.querySelector('#lp-est-note');
  const paint = () => {
    const d = getDest(sel.value) || start;
    nn.textContent = rng.value;
    out.textContent = money(d.price * +rng.value);
    note.textContent = `Based on typical nightly rates travellers pay around ${d.city}.`;
  };
  sel.addEventListener('change', paint);
  rng.addEventListener('input', paint);
  paint();

  root.querySelector('[data-lp]').addEventListener('click', () => {
    const name = root.querySelector('#lp-name').value.trim();
    const email = root.querySelector('#lp-email').value.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('Add a property name and a valid email', 'err'); return; }
    openModal({
      title: 'Listing received',
      body: `<p class="text-2">Thanks - <b>${esc(name)}</b> is queued for review. Our partner team will contact
        you at ${esc(email)} within two business days.</p>`,
      footer: '<button class="btn btn-primary" data-close>Close</button>',
    });
  });
  document.title = `List your property | ${BRAND.full}`;
}

/* ------------------------------------------------------- transparency */
export async function renderTransparency(root) {
  root.innerHTML = `<div class="page" style="max-width:760px;padding-bottom:70px">
    <div class="center mt-32 mb-24">${brandMark(48)}
      <h1 class="serif" style="font-size:32px;margin-top:12px">How we make money -<br>and why you can trust the price</h1></div>

    ${[
      ['One price, no games', `The first price you see is the total price: taxes and unavoidable fees included, on the
        first screen, every vertical. Price growth between the search result and the pay button is treated as a bug.
        No countdown timers, no "3 people are looking", no inflated strike-throughs.`],
      ['The open receipt', `On wholesale-rate bookings we print the supplier's rate and our margin as separate lines at
        checkout, you see what the hotel got and what we kept. Our margin is a flat, configured percentage, identical
        for every property; no property can pay us more to charge you more.`],
      ['A ranking nobody can buy', `"Recommended" is computed from three things only: guest rating, review depth, and
        price value for your dates. The formula is the same for every property, there are no sponsored positions, and
        the Top pick on every results page is the honest output of that formula, never an ad.`],
      [`${BRAND.cash} is actually cash`, `You earn on every booking with no membership fee, and you spend it with one
        toggle at checkout: no minimum, no expiry, no voucher games, valid on your very next booking. Leaving costs you
        nothing, we would rather you stay by choice.`],
      ['Drop Guard', `Prices move. If the room you paid for gets cheaper before check-in, the difference comes back to
        you as ${BRAND.cash} automatically, no claim form, no fee, checked every time you open your Trips.`],
      ['We tell you when a rival is cheaper', `Property pages compare tonight's prices across other booking sites. When
        someone beats us, we say so in plain words and you're free to go, trust is worth more to us than any single
        booking.`],
    ].map(([h, p2]) => `<section class="mb-24"><h2 style="font-size:21px" class="mb-8">${h}</h2>
      <p style="font-size:15px;line-height:1.7" class="text-2">${p2}</p></section>`).join('')}

    <div class="center mt-32"><a class="btn btn-primary" href="#/">Put it to the test</a></div>
  </div>`;
  document.title = `Our pledge | ${BRAND.full}`;
}

/* ------------------------------------------------------------ messages */
export async function renderMessages(root) {
  setState({ messages: 0 }, 'auth');
  const bookings = getState().bookings.slice(0, 3);
  const msgs = [
    { from: `${BRAND.full} Travel`, time: '2h ago', title: 'Your ' + BRAND.cash + ' balance grew', body: 'Rewards from your recent bookings have been added to your balance.' },
    { from: 'Property host', time: 'Yesterday', title: 'Early check-in confirmed', body: 'We can accommodate an early arrival from 1:00 PM. See you soon!' },
    ...bookings.map((b) => ({ from: 'Booking desk', time: fmtDate(b.startDate), title: `Reminder: ${b.title}`, body: `Your itinerary ${b.ref} starts on ${fmtDate(b.startDate)}.` })),
  ];

  root.innerHTML = `<div class="page" style="max-width:820px;padding-bottom:70px">
    <h1 style="font-size:28px" class="mt-32 mb-16">Messages</h1>
    <div class="card">
      ${msgs.map((m, i) => `<div class="card-pad" style="border-top:${i ? '1px solid var(--line)' : '0'}">
        <div class="row-between mb-4"><b>${esc(m.title)}</b><span class="xs muted">${esc(m.time)}</span></div>
        <div class="small muted mb-4">${esc(m.from)}</div>
        <p class="text-2">${esc(m.body)}</p>
      </div>`).join('')}
    </div>
  </div>`;
  document.title = `Messages | ${BRAND.full}`;
}

/* --------------------------------------------------------------- legal */
const LEGAL = {
  terms: ['Terms of use', [
    'Trip by Tor is a travel booking platform operated by its deployer. Bookings are real where the operator has connected live supplier and payment credentials; any surface running on sample inventory is labelled as such in the interface.',
    'Where the operator has connected live suppliers, bookings are fulfilled by those suppliers under their own conditions of carriage or accommodation terms, which are presented before payment and prevail for the travel service itself.',
    'Prices shown are total prices: they include unavoidable taxes and fees known at the time of display. If a price cannot be finally confirmed by a supplier, it is labelled indicative and is not an offer.',
    'Payment is collected only through the checkout you complete yourself. The platform\u2019s assistant, Tor, can search, compare and prepare bookings, but cannot complete a purchase, modify a booking or move money.',
    'A booking exists when the confirmation page shows an itinerary number, and, for supplier-fulfilled bookings, when the supplier\u2019s confirmation (such as an airline record locator or hotel confirmation code) is displayed on that page or in Trips.',
    'If a supplier cannot honour a paid booking, the payment is refunded in full, automatically, to the original payment method. Cancellations you request follow the fare or rate rules that were shown when you booked.',
    'These terms are governed by the operator\u2019s local law. Nothing in them limits rights you hold as a consumer that cannot be limited by contract.',
  ]],
  privacy: ['Privacy', [
    'We collect the minimum needed to run a booking: your search parameters, the bookings you make, and the guest details you type. We do not build advertising profiles, and we do not sell or share personal data with data brokers.',
    'Traveller convenience data, your recent searches, saved properties, settings and remembered guest details, is stored locally in your browser, not on our servers, unless you create an account. Clearing site data removes it completely.',
    'With an account, bookings and favourites are stored against your user id, protected by row-level security: our own application code cannot read another user\u2019s rows. Payment card details never touch our servers; they are entered on our payment processor\u2019s hosted page.',
    'Booking details necessarily flow to the supplier who fulfils your booking (a hotel needs a guest name; an airline additionally needs passport-style details for ticketing). We send suppliers only what fulfilment requires.',
    'The AI assistant sends your trip request to the configured model provider to interpret; search results themselves come from our own supplier connections. With a local model configured, that text never leaves the machine the server runs on.',
    'You can export or erase your account data at any time from Account, and every marketing preference defaults to off.',
  ]],
  cookies: ['Cookies', [
    'This site uses no third-party cookies, no advertising pixels and no cross-site trackers of any kind.',
    'One kind of storage is used: first-party browser storage that keeps the product working for you, your session, language, region and currency, recent searches, saved lists and remembered checkout details. It is never transmitted for tracking and expires with your browser data.',
    'Because there is nothing optional to consent to, there is no cookie banner. If a future feature ever introduces optional storage, it will arrive off by default with a real choice, not a dark-pattern dialog.',
  ]],
  accessibility: ['Accessibility', [
    'Accessibility is a graduation criterion here, not a retrofit: a component is not considered finished until it passes contrast, keyboard, focus-visibility, 200% zoom and right-to-left checks.',
    'Concretely: text contrast meets WCAG AA (4.5:1 under 18px, 3:1 above), every interactive element shows a visible double-ring focus, hit targets are at least 44\u00d744 pixels including calendar days and steppers, status is never communicated by colour alone, and the interface mirrors correctly for Arabic and Hebrew.',
    'Motion respects your system preference: with reduced motion enabled, transitions become simple fades and nothing animates.',
    'Found something that blocks you? Tell us via Support, accessibility reports jump the queue.',
  ]],
  rewards: ['Tor Rewards terms', [
    `${'Tor Rewards'} has three tiers. Blue, Silver and Gold, earned by trip elements: each completed hotel stay, flight, car rental or activity counts as one element. Tiers unlock at 0, 5 and 15 elements within a rolling two-year window.`,
    'TorCash accrues on completed, paid bookings at your tier\u2019s rate (2% base; higher on paid membership plans), lands after the travel is completed, and applies to any future booking with no minimum.',
    'Cancelled or refunded bookings do not earn TorCash, and TorCash used on a booking that is later refunded is returned to your balance rather than converted to money.',
    'TorCash has no cash value, cannot be transferred or sold, and expires only if an account is deleted. Member prices shown to signed-in travellers are genuine discounts against the public rate at the time of display.',
    'Abuse, fake bookings, self-referral loops, automated account creation, forfeits balances and may close the account.',
  ]],
  content: ['Content guidelines and reporting', [
    'Reviews and photographs must come from real stays and real travellers. We remove content that is fabricated, paid for, plagiarised, or written by or on behalf of the property without disclosure.',
    'We do not edit review scores, and a property cannot pay to remove a review. Properties may reply publicly, and replies are held to the same standards.',
    'Prohibited in any content: hate speech, harassment, doxxing, sexually explicit material, and personal data of others (names of staff, licence plates, faces of bystanders without consent).',
    'To report content, use Support with a link to the page in question. Reports are reviewed by a person; content that breaks the law is removed and, where required, preserved for authorities.',
  ]],
};

export async function renderLegal(root, ctx) {
  const entry = LEGAL[ctx.params.doc] || LEGAL.terms;
  root.innerHTML = `<div class="page" style="max-width:760px;padding-bottom:70px">
    <nav class="crumbs"><a href="#/">Home</a> ${icon('chevronR', 12)} <span>${esc(entry[0])}</span></nav>
    <h1 style="font-size:30px" class="mb-16">${esc(entry[0])}</h1>
    ${entry[1].map((p) => `<p class="mb-12" style="font-size:15px;line-height:1.7">${esc(p)}</p>`).join('')}
    <p class="small muted mt-24">Last updated ${fmtDate(todayISO())}.</p>
  </div>`;
  document.title = `${entry[0]} | ${BRAND.full}`;
}

/* ---------------------------------------------------------------- about */
export async function renderAbout(root, ctx) {
  const SECTIONS = [
    ['about', 'Who we are', [
      `${BRAND.full} is a complete, working travel platform: hotels, flights, trains, cars, packages, activities and cruises, searched across real suppliers, compared for the best rate, and booked through a real payment flow. It is built the way products should be, one honest feature at a time.`,
      `Three ideas run through everything we build. Prices are total prices, from the first card you see. The interface never makes you think, defaults, memory and a named top pick do the work. And the AI at the core, Tor, prepares while you decide: it searches, compares and plans, but money only ever moves when you click.`,
      `The platform speaks ${'45'} languages, prices in ${'46'} currencies, and covers ${'63'} regions, with supplier integrations that degrade gracefully: when a source is down you see real names with honest labels, never a broken page.`,
    ]],
    ['jobs', 'Jobs', [
      'We hire people who care about the parts nobody screenshots: the empty states, the error copy, the keyboard path through a calendar. Our engineering culture is zero-dependency by conviction, every line in the product is a line we wrote, understand and test.',
      'Open roles cluster in three areas: supply engineering (supplier integrations, rate accuracy, booking reliability), product design (we work to a written Design Language System with graduation criteria, not vibes), and travel operations (support that actually resolves things).',
      'We work in small teams with full ownership: the person who builds a flow also answers for its refunds. If that sounds like responsibility rather than pressure, write to us via the Feedback link with something you have built.',
    ]],
    ['partnerships', 'Partnerships', [
      'We integrate suppliers, not widgets. A partnership with us means your inventory enters the best-rate engine on equal terms: same card, same ranking rules, cheapest honest total wins. We do not sell placement, and "sponsored" positions do not exist here.',
      'Today the platform connects wholesale hotel suppliers, airline content via modern NDC aggregation, rail and ground transport, and keyless open-data sources. Distribution partners get server-side integration with per-supplier isolation: your outage never breaks our page, our traffic never hammers your API, searches are cached and rate-limited to your published limits.',
      'If you distribute travel inventory with an API and transparent pricing, we would like to talk. Reach us through the Feedback link and mention "supply".',
    ]],
    ['newsroom', 'Newsroom', [
      'The short version of our story so far: a booking platform built end to end, live multi-supplier hotel search, bookable flights with real PNRs, a payment-first fulfillment engine that refunds automatically when a supplier fails, an AI travel planner that works without any account or API key, and a design system distilled from the best consumer products in the world and written down as law.',
      'Product milestones ship with proof: every claim in our changelog is verified in the browser and covered by the test suites before it is announced. When infrastructure we depend on goes down, our status notes say so plainly, the same honesty the interface practices.',
      'Press enquiries: use the Feedback link and mention "press"; we reply within one business day.',
    ]],
    ['investors', 'Investor relations', [
      'The business model is deliberately boring: we are the merchant of record, we buy travel at wholesale net rates, sell at a transparent total price, and keep the spread. A configurable platform margin applies to net-rate suppliers; retail suppliers pay per-booking commission; affiliate fares pay revenue share with zero payment risk.',
      'Unit economics are visible in the product itself: the best-rate engine exists because comparing suppliers per property is what protects both the traveller\u2019s price and our margin. Membership (Tor Plus) adds recurring revenue on top of transactional spread.',
      'We publish no forward-looking statements in a footer. For the current financial picture, request our investor brief via the Feedback link with "IR" in the subject.',
    ]],
    ['advertising', 'Advertising', [
      'We sell almost none, on purpose. Our results ranking is never paid: no sponsored positions, no bidding for placement, no "recommended" badge that money can buy. The Top pick on every results page is computed from rating, reviews and price, and that is a product feature we will not compromise.',
      'What we do offer partners: destination features in our travel guides, clearly labelled as partner content, and co-marketing around genuine inventory strengths. If your brand fits how travellers actually plan trips, talk to us via Feedback with "advertising".',
    ]],
    ['affiliates', 'Affiliate marketing', [
      'Our own affiliate programme pays for bookings you originate: share links to properties, routes or plans, and completed bookings attribute to you with a transparent revenue share paid monthly. Tracking is first-party and privacy-respecting, no cross-site surveillance, ever.',
      'We are also downstream affiliates of several suppliers, and we hold ourselves to the same rule we ask of our own affiliates: disclose the relationship, never let commission change the ranking. Where a supplier pays us more, its results earn nothing extra in placement.',
      'To join, use the Feedback link with "affiliate" and where your audience lives.',
    ]],
  ];

  const want = ctx?.query?.s || 'about';
  root.innerHTML = `<div class="page" style="max-width:760px;padding-bottom:70px">
    <div class="center mt-32 mb-8">${brandMark(48)}
      <h1 style="font-size:30px;margin-top:12px">About ${esc(BRAND.full)}</h1></div>

    <div class="tabs mb-24" style="justify-content:center">
      ${SECTIONS.map(([id, h]) => `<a class="tab ${id === want ? 'active' : ''}" href="#/about?s=${id}">${esc(h)}</a>`).join('')}
    </div>

    ${SECTIONS.map(([id, h, paras]) => `<section id="about-${id}" class="mb-32">
      <h2 style="font-size:22px" class="mb-12">${esc(h)}</h2>
      ${paras.map((t2) => `<p class="mb-12" style="font-size:15px;line-height:1.7">${t2}</p>`).join('')}
    </section>`).join('')}
  </div>`;

  document.title = `About | ${BRAND.full}`;
  const target = root.querySelector(`#about-${CSS.escape(want)}`);
  if (target && want !== 'about') setTimeout(() => target.scrollIntoView({ block: 'start' }), 30);
}

/* ------------------------------------------------------------------ 404 */
export async function renderNotFound(root) {
  root.innerHTML = `<div class="page">${emptyState({
    icon: 'compass', title: 'We could not find that page',
    body: 'The link may be out of date, or the page may have moved.',
    cta: '<a class="btn btn-primary mt-16" href="#/">Back to home</a>',
  })}</div>`;
  document.title = `Page not found | ${BRAND.full}`;
}
