/* ==========================================================================
   checkout.js, one checkout for stays, flights, cars, activities, cruises
   NOTE: without Stripe configured this is a sandbox flow. No payment data leaves the browser;
   only a masked last-4 is kept in localStorage so the trips page can show it.
   ========================================================================== */

import {
  esc, money, plural, fmtDateDow, fmtDate, fmtTime, fmtDuration, addDays, todayISO, diffDays, wait,
} from '../core/util.js';
import { icon, payMark, payLabel } from '../core/icons.js';
import { photo } from '../core/img.js';
import { getHotel, quote } from '../data/hotels.js';
import { searchFlights, returnOptions, cabinLabel, stopsLabel, getLiveFlight } from '../data/flights.js';
import { searchCars } from '../data/cars.js';
import { getActivity } from '../data/activities.js';
import { getCruise } from '../data/cruises.js';
import { searchTransfers } from '../data/transfers.js';
import { searchTrains, getStation, TRAIN_CLASSES } from '../data/trains.js';
import { getPlan, activePlan, isPaidMember, memberCashback } from '../data/membership.js';
import { getAirport, airportLabel, getDest } from '../data/geo.js';
import { decRooms, guestsLabel, emptyState } from '../ui/components.js';
import { getState, addBooking, signIn, getMembership, setMembership, getLastGuest, rememberGuest, spendCash, creditCash } from '../core/store.js';
import { toast, openModal } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { backendConfig, hasStripe, stripeIsLive, startStripeCheckout, pricingConfig } from '../core/backend.js';
import { BRAND } from '../ui/header.js';

/* Accepted payment methods. Card networks share the card form; wallets and
   coins each get their own confirmation panel. */
const METHODS = [
  { key: 'visa',     label: 'Visa',        type: 'card',   test: '4242 4242 4242 4242', re: /^4/,                                  len: [16], cvv: 3, luhn: true },
  { key: 'mc',       label: 'Mastercard',  type: 'card',   test: '5555 5555 5555 4444', re: /^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/, len: [16], cvv: 3, luhn: true },
  { key: 'amex',     label: 'Amex',        type: 'card',   test: '3782 822463 10005',   re: /^3[47]/,                              len: [15], cvv: 4, luhn: true },
  { key: 'discover', label: 'Discover',    type: 'card',   test: '6011 1111 1111 1117', re: /^(6011|64[4-9]|65)/,                  len: [16], cvv: 3, luhn: true },
  { key: 'jcb',      label: 'JCB',         type: 'card',   test: '3566 0020 2036 0505', re: /^35(2[89]|[3-8]\d)/,                  len: [16], cvv: 3, luhn: true },
  { key: 'diners',   label: 'Diners Club', type: 'card',   test: '3056 9309 0259 04',   re: /^3(0[0-5]|[68]\d)/,                   len: [14], cvv: 3, luhn: true },
  { key: 'unionpay', label: 'UnionPay',    type: 'card',   test: '6250 9410 0652 8599', re: /^62/,                                 len: [16, 17, 18, 19], cvv: 3, luhn: false },
  { key: 'apple',    label: 'Apple Pay',   type: 'wallet' },
  { key: 'paypal',   label: 'PayPal',      type: 'wallet' },
  { key: 'coins',    label: 'Coins',       type: 'crypto' },
];

const COIN_RATES = { btc: 64000, eth: 3100, usdc: 1, ltc: 84 };
const COIN_TICKER = { btc: 'BTC', eth: 'ETH', usdc: 'USDC', ltc: 'LTC' };

const getMethod = (k) => METHODS.find((m) => m.key === k) || METHODS[0];

/** Group digits the way the chosen network prints them on the card. */
function formatCard(digits, m) {
  const groups = m.key === 'amex' ? [4, 6, 5] : m.key === 'diners' ? [4, 6, 4] : null;
  if (!groups) return digits.replace(/(.{4})/g, '$1 ').trim();
  const out = [];
  let i = 0;
  for (const g of groups) {
    if (i >= digits.length) break;
    out.push(digits.slice(i, i + g));
    i += g;
  }
  return out.join(' ');
}

/** Identify the network from the digits actually typed. */
function detectBrand(digits) {
  const m = METHODS.filter((x) => x.type === 'card').find((x) => x.re.test(digits));
  return m ? m.key : null;
}

/* Optional extras, the upsell step every large OTA runs before payment.
   `rate` is a share of the booking total; `flat` is a fixed figure. */
const ADDONS = {
  stay: [
    { key: 'breakfast', label: 'Add breakfast', desc: 'Buffet breakfast for every guest, each morning', flat: 22, perNight: true },
    { key: 'transfer', label: 'Airport transfer', desc: 'Private car from the airport, flight tracked', flat: 58 },
    { key: 'latecheck', label: 'Guaranteed late check-out', desc: 'Stay until 4:00 PM on your last day', flat: 30 },
    { key: 'insurance', label: 'Trip protection', desc: 'Cancel for covered reasons and get your money back', rate: 0.07 },
  ],
  flight: [
    { key: 'bag', label: 'Add a checked bag', desc: 'One 23 kg bag each way, per traveller', flat: 45 },
    { key: 'seat', label: 'Choose your seat', desc: 'Pick seats now instead of at check-in', flat: 18 },
    { key: 'flex', label: 'Flexible ticket', desc: 'Change your dates once without a fee', rate: 0.09 },
    { key: 'insurance', label: 'Trip protection', desc: 'Covers cancellation, delay and lost baggage', rate: 0.07 },
  ],
  car: [
    { key: 'childseat', label: 'Child seat', desc: 'Fitted and ready at pick-up', flat: 35 },
    { key: 'addldriver', label: 'Additional driver', desc: 'Share the driving legally', flat: 42 },
    { key: 'insurance', label: 'Excess protection', desc: 'Reduces your damage excess to zero', rate: 0.12 },
  ],
  transfer: [
    { key: 'childseat', label: 'Child seat', desc: 'Suitable for infants and toddlers', flat: 12 },
    { key: 'meet', label: 'Meet & greet upgrade', desc: 'Driver waits in arrivals with a name board', flat: 15 },
    { key: 'insurance', label: 'Trip protection', desc: 'Refund if your plans change', rate: 0.07 },
  ],
  train: [
    { key: 'seat', label: 'Reserve a specific seat', desc: 'Window, aisle or table, picked on the seat map', flat: 8 },
    { key: 'bike', label: 'Bike reservation', desc: 'A guaranteed bike space on board', flat: 12 },
    { key: 'insurance', label: 'Trip protection', desc: 'Refund if your plans change', rate: 0.07 },
  ],
  activity: [
    { key: 'pickup', label: 'Hotel pick-up', desc: 'Collected from your hotel and returned', flat: 20 },
    { key: 'insurance', label: 'Trip protection', desc: 'Cancel for covered reasons', rate: 0.07 },
  ],
  cruise: [
    { key: 'drinks', label: 'Drinks package', desc: 'Unlimited soft drinks, beer and wine on board', flat: 210 },
    { key: 'wifi', label: 'Onboard WiFi', desc: 'One device for the whole sailing', flat: 95 },
    { key: 'insurance', label: 'Cruise protection', desc: 'Covers cancellation and missed port', rate: 0.08 },
  ],
  package: [
    { key: 'transfer', label: 'Airport transfer', desc: 'Private car at both ends', flat: 96 },
    { key: 'insurance', label: 'Trip protection', desc: 'Covers the whole package', rate: 0.07 },
  ],
};

/** What an extra costs for this particular booking. */
function addonPrice(a, item) {
  if (a.rate) return Math.max(9, Math.round(item.total * a.rate));
  if (a.perNight) {
    const nights = Number(String(item.lines.find(([k]) => k === 'Length of stay')?.[1] || '').match(/\d+/)?.[0]) || 1;
    return a.flat * nights;
  }
  return a.flat;
}

/* Requests differ by product: a train has no high floor, a hotel no window seat. */
const REQUESTS = {
  stay: ['Early check-in', 'Late check-out', 'High floor', 'Quiet room', 'Accessible room', 'Crib'],
  flight: ['Window seat', 'Aisle seat', 'Wheelchair assistance', 'Special meal', 'Traveling with an infant'],
  train: ['Window seat', 'Aisle seat', 'Table seat', 'Wheelchair space', 'Luggage assistance'],
  car: ['Child seat', 'GPS unit', 'Snow chains', 'After-hours pick-up'],
  transfer: ['Child seat', 'Extra luggage space', 'Wheelchair accessible vehicle'],
  activity: ['Wheelchair accessible', 'Dietary requirements', 'Language preference'],
  cruise: ['Early dining', 'Late dining', 'Table for two', 'Accessible cabin', 'Celebration on board'],
  package: ['Early check-in', 'Late check-out', 'Window seat', 'Quiet room', 'Accessible room'],
  membership: [],
};

const COUPONS = {
  TOR10:     { pct: 0.10, label: '10% off your booking' },
  WEEKEND15: { pct: 0.15, label: '15% off weekend stays', kinds: ['stay'] },
  FLY20:     { pct: 0.08, label: '8% off flights', kinds: ['flight'] },
  FIRSTTRIP: { pct: 0.12, label: '12% off your first trip' },
};

/* ------------------------------------------------------- item resolvers */
function resolveItem(q) {
  const type = q.type || 'stay';

  if (type === 'stay') {
    const hotel = getHotel(q.hotel);
    if (!hotel) return null;
    const rooms = decRooms(q.rooms);
    const room = hotel.rooms.find((r) => r.id === q.room) || hotel.rooms[0];
    const search = { checkin: q.checkin, checkout: q.checkout, rooms: rooms.length, room };
    const p = quote(hotel, search);
    return {
      kind: 'stay',
      live: !!hotel.live,
      liveBooking: hotel.live && hotel.source === 'liteapi' && hotel.offerId
        ? { type: 'liteapi', offerId: hotel.offerId } : null,
      title: hotel.name,
      sub: `${hotel.area}, ${hotel.dest.region}`,
      image: hotel.thumbs[0],
      score: hotel.score, scoreWord: hotel.scoreWord, reviews: hotel.reviews,
      startDate: q.checkin, endDate: q.checkout,
      refundable: room.refundable,
      payLater: room.payLater,
      lines: [
        ['Check-in', fmtDateDow(q.checkin) + ` after ${hotel.checkIn}`],
        ['Check-out', fmtDateDow(q.checkout) + ` before ${hotel.checkOut}`],
        ['Length of stay', plural(p.nights, 'night')],
        ['Room', room.name],
        ['Guests', guestsLabel(rooms)],
      ],
      breakdown: [
        [`${plural(p.nights, 'night')} × ${plural(rooms.length, 'room')}`, p.strike || p.subtotal],
        ...(p.strike ? [['Member & last-minute savings', -(p.strike - p.subtotal)]] : []),
        ...(p.resortFee ? [['Resort fee', p.resortFee]] : []),
        ['Taxes and fees', p.taxes - p.resortFee],
      ],
      total: p.total,
      link: { hotelId: hotel.id, roomId: room.id, rooms: q.rooms },
      requote: hotel.live ? null : {
        hotelId: hotel.id, dest: hotel.dest.id, checkin: q.checkin, checkout: q.checkout,
        rooms: rooms.length, roomId: room.id, paidTotal: p.total,
        paidLastMinute: p.lastMinute > 0,
      },
    };
  }

  if (type === 'flight') {
    // A live supplier offer was selected: build the cart from IT, never from
    // a generated lookalike. Duffel offers are bookable end-to-end.
    const liveOpt = getLiveFlight(q.out);
    if (liveOpt) {
      const adults = +q.adults || 1, children = +q.children || 0;
      const travelers = adults + children;
      const A = getAirport(q.from), B = getAirport(q.to);
      const total = liveOpt.orderTotal != null ? Math.round(liveOpt.orderTotal) : liveOpt.price * travelers;
      const bookable = liveOpt.source === 'duffel' && !!liveOpt.offerId;
      return {
        kind: 'flight',
        live: true,
        title: `${A?.city || q.from} (${q.from}) → ${B?.city || q.to} (${q.to})`,
        sub: `${cabinLabel(q.cabin || 'economy')}, ${(q.trip || 'round') === 'round' ? 'Roundtrip' : 'One-way'}, via ${liveOpt.source === 'duffel' ? 'Duffel' : liveOpt.source}`,
        image: photo(`fl-${q.from}-${q.to}`, 'plane', 400, 300),
        startDate: q.depart, endDate: q.return || q.depart,
        refundable: false,
        lines: [
          ['Outbound', `${fmtDate(q.depart)}, ${liveOpt.slice.airline?.name || ''} ${liveOpt.slice.flightNo || ''}`.trim()],
          ...(liveOpt.returnSlice ? [['Return', fmtDate(q.return)]] : []),
          ['Travelers', plural(travelers, 'traveler')],
        ],
        breakdown: [[`Airfare × ${plural(travelers, 'traveler')} (taxes and carrier fees included)`, total]],
        total,
        adults, children,
        liveBooking: bookable ? { type: 'duffel', offerId: liveOpt.offerId, currency: liveOpt.currency, adults, children } : null,
        link: { out: q.out, from: q.from, to: q.to },
      };
    }
    const list = searchFlights({ from: q.from, to: q.to, depart: q.depart, cabin: q.cabin || 'economy', trip: q.trip || 'round', adults: +q.adults || 1, children: +q.children || 0 });
    const out = list.find((o) => o.id === q.out) || list[0];
    if (!out) return null;
    let ret = null;
    if ((q.trip || 'round') === 'round' && q.ret) {
      ret = returnOptions({ from: q.to, to: q.from, date: q.return, cabin: q.cabin || 'economy' }).find((o) => o.id === q.ret);
    }
    const travelers = (+q.adults || 1) + (+q.children || 0);
    const perPerson = out.price + (ret?.delta || 0);
    const sub = perPerson * travelers;
    const taxes = Math.round(sub * 0.11);
    const A = getAirport(q.from), B = getAirport(q.to);
    return {
      kind: 'flight',
      title: `${A.city} (${q.from}) → ${B.city} (${q.to})`,
      sub: `${cabinLabel(q.cabin || 'economy')}, ${(q.trip || 'round') === 'round' ? 'Roundtrip' : 'One-way'}`,
      image: photo(`fl-${q.from}-${q.to}`, 'plane', 400, 300),
      startDate: q.depart, endDate: ret ? q.return : q.depart,
      refundable: out.refundable,
      lines: [
        ['Outbound', `${fmtDate(q.depart)}, ${fmtTime(out.slice.dep)} - ${fmtTime(out.slice.arr)}, ${stopsLabel(out.slice.stops)}`],
        ...(ret ? [['Return', `${fmtDate(q.return)}, ${fmtTime(ret.slice.dep)} - ${fmtTime(ret.slice.arr)}, ${stopsLabel(ret.slice.stops)}`]] : []),
        ['Airline', out.slice.airline.name],
        ['Travelers', plural(travelers, 'traveler')],
      ],
      breakdown: [
        [`Airfare × ${travelers}`, sub],
        ['Taxes and carrier fees', taxes],
      ],
      total: sub + taxes,
      link: { out: out.id, ret: ret?.id || null, from: q.from, to: q.to },
    };
  }

  if (type === 'car') {
    const cars = searchCars({ pickupId: q.loc, start: q.start, end: q.end });
    const car = cars.find((c) => c.id === q.car) || cars[0];
    if (!car) return null;
    const ap = getAirport(q.loc);
    const sub = car.daily * car.days;
    return {
      kind: 'car',
      title: `${car.clsLabel}, ${car.model}`,
      sub: `${car.supplier.name}, ${ap ? ap.name : q.loc}`,
      image: car.image,
      startDate: q.start, endDate: q.end,
      refundable: car.freeCancel,
      payLater: car.payLater,
      lines: [
        ['Pick-up', `${fmtDateDow(q.start)}, ${fmtTime(+q.st || 600)}`],
        ['Drop-off', `${fmtDateDow(q.end)}, ${fmtTime(+q.et || 600)}`],
        ['Vehicle', `${car.model} or similar, ${car.transmission}`],
        ['Mileage', car.unlimited ? 'Unlimited' : '200 mi/day included'],
      ],
      breakdown: [
        [`${plural(car.days, 'day')} × ${money(car.daily)}`, sub],
        ['Taxes and fees', car.total - sub],
      ],
      total: car.total,
      link: { carId: car.id, loc: q.loc },
    };
  }

  if (type === 'activity') {
    const act = getActivity(q.act);
    if (!act) return null;
    const qty = Math.max(1, +q.qty || 2);
    const sub = act.price * qty;
    return {
      kind: 'activity',
      title: act.name,
      sub: `${act.categoryLabel}, ${act.duration}`,
      image: act.image,
      startDate: q.date, endDate: q.date,
      refundable: act.freeCancel,
      lines: [
        ['Date', fmtDateDow(q.date)],
        ['Time', q.time || act.times[0]],
        ['Duration', act.duration],
        ['Travelers', plural(qty, 'traveler')],
      ],
      breakdown: [[`${plural(qty, 'traveler')} × ${money(act.price)}`, sub], ['Booking fee', Math.round(sub * 0.06)]],
      total: sub + Math.round(sub * 0.06),
      link: { actId: act.id },
    };
  }

  if (type === 'cruise') {
    const cr = getCruise(q.cruise);
    if (!cr) return null;
    const cabin = cr.cabins.find((c) => c.key === q.cabin) || cr.cabins[0];
    const guests = Math.max(1, +q.guests || 2);
    const sub = cabin.price * guests;
    const taxes = Math.round(sub * 0.13);
    return {
      kind: 'cruise',
      title: `${cr.nights}-night ${cr.region} cruise`,
      sub: `${cr.line.name}, ${cr.ship}`,
      image: cr.image,
      startDate: cr.dep, endDate: cr.ret,
      refundable: true,
      lines: [
        ['Departs', `${fmtDateDow(cr.dep)} from ${cr.depPort}`],
        ['Returns', fmtDateDow(cr.ret)],
        ['Cabin', `${cabin.label}, ${cabin.sqft} sq ft`],
        ['Guests', plural(guests, 'guest')],
        ['Ports of call', cr.stops.join(', ')],
      ],
      breakdown: [[`${cabin.label} × ${plural(guests, 'guest')}`, sub], ['Taxes, fees and port expenses', taxes]],
      total: sub + taxes,
      link: { cruiseId: cr.id, cabin: cabin.key, guests },
    };
  }

  if (type === 'transfer') {
    const params = {
      airportCode: q.from, destId: q.to, date: q.date,
      time: Number(q.time) || 600, passengers: Number(q.pax) || 2,
      trip: q.trip === 'return' ? 'return' : 'one',
    };
    const t = searchTransfers(params).find((x) => x.id === q.tr) || searchTransfers(params)[0];
    if (!t) return null;
    const fees = Math.round(t.price * 0.06);
    return {
      kind: 'transfer',
      title: `${t.clsLabel} transfer, ${t.vehicle}`,
      sub: `${t.from} → ${t.to}`,
      image: t.image,
      startDate: params.date, endDate: params.date,
      refundable: t.freeCancel,
      lines: [
        ['Pick-up', `${fmtDateDow(params.date)}, ${fmtTime(params.time)}`],
        ['From', t.from],
        ['To', t.to],
        ['Vehicle', `${t.vehicle}, up to ${t.pax} passengers, ${t.bags} bags`],
        ['Journey', `${fmtDuration(t.durationMin)}, ${t.distanceMi} mi`],
        ['Trip', params.trip === 'return' ? 'Return' : 'One way'],
      ],
      breakdown: [[`${t.clsLabel} ${params.trip === 'return' ? '(return)' : '(one way)'}`, t.price], ['Booking fee', fees]],
      total: t.price + fees,
      link: { transferId: t.id, from: q.from, to: q.to },
    };
  }

  if (type === 'train') {
    const params = {
      from: q.from, to: q.to, date: q.date,
      cls: TRAIN_CLASSES.some((c) => c.key === q.cls) ? q.cls : 'standard',
      passengers: Math.max(1, Number(q.pax) || 1),
    };
    const t = searchTrains(params).find((x) => x.id === q.tn) || searchTrains(params)[0];
    if (!t) return null;
    const fare = t.fares.find((f) => f.key === q.fare) || t.fares[0];
    const clsLabel = (TRAIN_CLASSES.find((c) => c.key === params.cls) || TRAIN_CLASSES[0]).label;
    const hhmm = (m) => fmtTime(m % 1440);
    const total = fare.price * params.passengers;
    return {
      kind: 'train',
      title: `${t.from.city} → ${t.to.city} by train`,
      sub: `${t.operator.name} ${t.number}, ${clsLabel}`,
      image: photo(`train-${t.id}`, 'city', 640, 420),
      startDate: params.date, endDate: params.date,
      refundable: fare.refundable,
      lines: [
        ['Departs', `${fmtDateDow(params.date)}, ${hhmm(t.dep)}, ${t.from.name}`],
        ['Arrives', `${hhmm(t.arr)}${t.arr >= 1440 ? ' (+1 day)' : ''}, ${t.to.name}`],
        ['Journey', `${fmtDuration(t.durationMin)}, ${t.changes === 0 ? 'direct' : plural(t.changes, 'change')}`],
        ['Fare', `${fare.label}, ${clsLabel}, ${fare.note}`],
        ['Passengers', plural(params.passengers, 'passenger')],
      ],
      breakdown: [[`${fare.label} fare × ${params.passengers}`, total]],
      total,
      link: { trainId: t.id, fare: fare.key, from: q.from, to: q.to },
    };
  }

  if (type === 'membership') {
    const plan = getPlan(q.plan);
    if (!plan || plan.key === 'free') return null;
    return {
      kind: 'membership',
      title: `${plan.name} membership`,
      sub: plan.tagline,
      image: photo(`plan-${plan.key}`, 'card', 640, 420),
      startDate: todayISO(), endDate: null,
      refundable: true,
      payLater: false,
      lines: [
        ['Plan', `${plan.name}, ${money(plan.price, { cents: true })}/${plan.period}`],
        ...(plan.trialDays ? [['Free trial', `${plan.trialDays} days, cancel before it ends and pay nothing`]] : []),
        ['Member discount', `${Math.round(plan.discount * 100)}% off every stay`],
        ['Cashback', `${Math.round(plan.cashback * 100)}% back in ${BRAND.cash}`],
        ['Renews', 'Monthly, until cancelled'],
      ],
      breakdown: [[`${plan.name}, first ${plan.period}`, plan.price]],
      total: plan.price,
      link: { plan: plan.key },
    };
  }

  if (type === 'package') {
    const hotel = getHotel(q.hotel);
    const list = searchFlights({ from: q.from, to: q.to, depart: q.checkin, cabin: 'economy', trip: 'round' });
    const out = list.find((o) => o.id === q.out) || list[0];
    if (!hotel || !out) return null;
    const rooms = decRooms(q.rooms);
    const travelers = rooms.reduce((s, r) => s + r.adults + r.children.length, 0);
    const p = quote(hotel, { checkin: q.checkin, checkout: q.checkout, rooms: rooms.length });
    const air = out.price * travelers;
    const bundleOff = Math.round((p.subtotal + air) * 0.14);
    const taxes = Math.round((p.subtotal + air - bundleOff) * 0.12);
    return {
      kind: 'package',
      title: `${hotel.dest.city} package`,
      sub: `${hotel.name} + roundtrip flights`,
      image: hotel.thumbs[0],
      startDate: q.checkin, endDate: q.checkout,
      refundable: true,
      lines: [
        ['Hotel', `${hotel.name}, ${plural(p.nights, 'night')}`],
        ['Flights', `${airportLabel(getAirport(q.from))} → ${airportLabel(getAirport(q.to))}, ${out.slice.airline.name}`],
        ['Dates', `${fmtDate(q.checkin)} - ${fmtDate(q.checkout)}`],
        ['Travelers', plural(travelers, 'traveler')],
      ],
      breakdown: [
        ['Hotel', p.subtotal],
        [`Flights × ${travelers}`, air],
        ['Bundle discount', -bundleOff],
        ['Taxes and fees', taxes],
      ],
      total: p.subtotal + air - bundleOff + taxes,
      link: { hotelId: hotel.id, out: out.id, from: q.from, to: q.to },
    };
  }

  return null;
}

/* ---------------------------------------------------------------- page */
export async function renderCheckout(root, ctx) {
  const item = resolveItem(ctx.query);
  if (!item) {
    root.innerHTML = `<div class="page">${emptyState({
      title: 'That booking is no longer available', body: 'Start a new search to find current prices.',
      cta: '<a class="btn btn-primary mt-16" href="#/">Back to search</a>',
    })}</div>`;
    return;
  }

  const user = getState().user;

  // The pre-discount price the supplier quoted — the open receipt is derived
  // from this, never from a total our own discounts have already moved.
  item.listTotal = item.total;

  // Paid members see their member price on everything except the membership itself.
  const membership = getMembership();
  if (item.kind !== 'membership' && isPaidMember(membership)) {
    const plan = activePlan(membership);
    const off = Math.round(item.total * plan.discount);
    if (off > 0) {
      item.breakdown = [...item.breakdown, [`${plan.name} member discount`, -off]];
      item.total -= off;
    }
  }

  const cashRate = memberCashback(membership);

  await backendConfig();
  const stripeOn = hasStripe();

  // Flights are retail-priced, so the platform earns a flat, visible fee
  // rather than a hidden markup. It is its own line, added once, and it is
  // never member-discounted.
  const flightFee = Number(pricingConfig().flightFee) || 0;
  if (item.kind === 'flight' && item.live && flightFee > 0 && !item.feeApplied) {
    item.breakdown = [...item.breakdown, ['Platform fee', flightFee]];
    item.total = Math.round((item.total + flightFee) * 100) / 100;
    if (item.listTotal != null) item.listTotal = Math.round((item.listTotal + flightFee) * 100) / 100;
    item.feeApplied = true;
  }
  let coupon = null;
  let payMode = item.payLater ? 'later' : 'now';
  let method = 'visa';
  const extras = new Set();
  const offered = ADDONS[item.kind] || [];

  const sumBreakdown = () => item.breakdown.reduce((s, [, v]) => s + v, 0);

  const chosenExtras = () => offered.filter((a) => extras.has(a.key));
  const extrasTotal = () => chosenExtras().reduce((n, a) => n + addonPrice(a, item), 0);
  let useCash = false;
  const cashAvail = Math.floor(((user?.cash || 0)) * 100) / 100;
  const preCashTotal = () => item.total + extrasTotal() - (coupon ? Math.round((item.total + extrasTotal()) * coupon.pct) : 0);
  const cashApplied = () => (useCash && item.kind !== 'membership' && payMode === 'now')
    ? Math.min(cashAvail, Math.max(0, Math.round((preCashTotal() - 1) * 100) / 100)) : 0;
  const grandTotal = () => Math.round((preCashTotal() - cashApplied()) * 100) / 100;

  /* The open receipt: on wholesale-rate bookings we print the supplier's
     rate and our margin as separate lines. */
  let markupPct = null;
  fetch('/api/config').then((r) => r.json())
    .then((c) => { markupPct = c?.pricing?.markupPct ?? null; try { repaintSummary(); } catch { /* not rendered yet */ } })
    .catch(() => { /* the receipt link still renders */ });
  const receiptHTML = () => {
    if (item.kind === 'membership') return '';
    if (item.liveBooking?.type === 'liteapi' && markupPct > 0) {
      const gross = item.listTotal ?? item.total;
      const net = Math.round(gross / (1 + markupPct / 100) * 100) / 100;
      return `<div class="mt-12" style="border-top:1px dashed var(--line);padding-top:10px">
        <div class="xs b mb-4">The open receipt</div>
        <div class="kv xs"><span class="muted">Supplier's wholesale rate</span><span>${money(net, { cents: true })}</span></div>
        <div class="kv xs"><span class="muted">Our margin (${markupPct}%)</span><span>${money(Math.round((gross - net) * 100) / 100, { cents: true })}</span></div>
        <a class="xs" href="#/transparency">Why we show you this →</a></div>`;
    }
    return `<a class="xs" href="#/transparency" style="display:inline-block;margin-top:10px">How we make money on this booking →</a>`;
  };

  const summaryHTML = () => {
    const off = coupon ? Math.round((item.total + extrasTotal()) * coupon.pct) : 0;
    return `
      <div class="co-summary-top">
        <img src="${item.image}" alt="">
        <div class="grow">
          <b>${esc(item.title)}</b>
          <div class="small muted">${esc(item.sub)}</div>
          ${item.score ? `<div class="row gap-6 mt-4"><span class="score-num" style="font-size:12px">${item.score.toFixed(1)}</span>
            <span class="small b">${esc(item.scoreWord)}</span></div>` : ''}
        </div>
      </div>
      <div class="card-pad">
        ${item.lines.map(([k, v]) => `<div class="kv"><span class="muted">${esc(k)}</span><span class="right">${esc(v)}</span></div>`).join('')}
        <hr class="divider mt-12 mb-8">
        ${item.breakdown.map(([k, v]) => `<div class="kv"><span>${esc(k)}</span>
          <span ${v < 0 ? 'style="color:var(--green)"' : ''}>${v < 0 ? '-' : ''}${money(Math.abs(v), { cents: !Number.isInteger(v) })}</span></div>`).join('')}
        ${chosenExtras().map((a) => `<div class="kv"><span>${esc(a.label)}</span><span>${money(addonPrice(a, item))}</span></div>`).join('')}
        ${off ? `<div class="kv"><span>Coupon ${esc(coupon.code)}</span><span style="color:var(--green)">-${money(off)}</span></div>` : ''}
        ${cashApplied() ? `<div class="kv"><span>${esc(BRAND.cash)} applied</span><span style="color:var(--green)">-${money(cashApplied(), { cents: true })}</span></div>` : ''}
        <div class="kv total"><span>Total</span><span>${money(grandTotal(), { cents: !Number.isInteger(grandTotal()) })}</span></div>
        <p class="xs muted mt-4">Includes taxes and fees. Charged in USD and shown in your selected currency.</p>
        ${receiptHTML()}
        <div class="notice notice-ok mt-12">${icon('key', 16)}
          <span>You will earn <b>${money(grandTotal() * cashRate, { cents: true })}</b> in ${esc(BRAND.cash)}</span></div>
      </div>`;
  };

  root.innerHTML = `
  <div class="page">
    <div class="co-steps">
      <span class="co-step done"><i>${icon('check', 13)}</i> Choose</span>
      <span class="co-step on"><i>2</i> Review &amp; pay</span>
      <span class="co-step"><i>3</i> Confirmation</span>
    </div>

    <div class="co-layout">
      <div>
        ${item.refundable ? `<div class="notice notice-ok mb-16">${icon('checkCircle', 18)}
          <div><b>Fully refundable</b><div class="small">Cancel free of charge before ${fmtDate(addDays(item.startDate, -2))}.</div></div></div>`
        : `<div class="notice notice-warn mb-16">${icon('info', 18)}
          <div><b>Non-refundable</b><div class="small">This rate cannot be cancelled or changed.</div></div></div>`}

        <section class="co-card">
          <h2>Who's traveling?</h2>
          <p class="small muted mb-16">Names must match the government-issued ID used at check-in.</p>
          <div class="form-grid">
            <div><label class="lbl" for="fn">First name</label><input class="input" id="fn" value="${esc(user?.name?.split(' ')[0] || getLastGuest()?.first || '')}" autocomplete="given-name"></div>
            <div><label class="lbl" for="ln">Last name</label><input class="input" id="ln" value="${esc(user?.name?.split(' ').slice(1).join(' ') || getLastGuest()?.last || '')}" autocomplete="family-name"></div>
            <div><label class="lbl" for="em">Email</label><input class="input" id="em" type="email" value="${esc(user?.email || getLastGuest()?.email || '')}" autocomplete="email"></div>
            <div><label class="lbl" for="ph">Mobile phone</label><input class="input" id="ph" type="tel" value="${esc(getLastGuest()?.phone || '')}" placeholder="+1 555 010 0000" autocomplete="tel"></div>
          </div>
          <div class="mt-16">
            <label class="cb"><input type="checkbox" id="opt-updates" checked><span class="cb-box"></span>
            <span class="small">Text me trip updates and gate changes</span></label>
          </div>
        </section>

        ${item.liveBooking?.type === 'duffel' ? `<section class="co-card">
          <h2>Passenger details for the airline</h2>
          <p class="small muted mb-16">The airline issues each ticket against these exact details, name as on ID, date of birth, and gender as it appears on the travel document.</p>
          ${Array.from({ length: (item.adults || 1) + (item.children || 0) }, (_, i) => `
            <fieldset class="mb-16" style="border:0;padding:0" data-pax="${i}">
              <div class="b mb-8">Passenger ${i + 1}${i >= (item.adults || 1) ? ' (child)' : ''}</div>
              <div class="form-grid">
                <div><label class="lbl" for="px-title-${i}">Title</label>
                  <select class="input" id="px-title-${i}"><option value="mr">Mr</option><option value="mrs">Mrs</option><option value="ms">Ms</option><option value="miss">Miss</option></select></div>
                <div><label class="lbl" for="px-gender-${i}">Gender on document</label>
                  <select class="input" id="px-gender-${i}"><option value="m">Male</option><option value="f">Female</option></select></div>
                <div><label class="lbl" for="px-fn-${i}">Given name</label><input class="input" id="px-fn-${i}"></div>
                <div><label class="lbl" for="px-ln-${i}">Family name</label><input class="input" id="px-ln-${i}"></div>
                <div><label class="lbl" for="px-dob-${i}">Date of birth</label><input class="input" id="px-dob-${i}" type="date" max="${todayISO()}"></div>
              </div>
            </fieldset>`).join('')}
          <p class="xs muted">By booking, you agree to the airline's fare rules and to your details being shared with the carrier and its systems to issue and manage the ticket.</p>
        </section>` : ''}

        ${(REQUESTS[item.kind] || REQUESTS.stay).length ? `<section class="co-card">
          <h2>Special requests</h2>
          <p class="small muted mb-12">Requests are passed to the provider and are not guaranteed.</p>
          <div class="row gap-16 wrap mb-12">
            ${(REQUESTS[item.kind] || REQUESTS.stay)
              .map((r) => `<label class="cb"><input type="checkbox" data-req value="${esc(r)}"><span class="cb-box"></span><span class="small">${esc(r)}</span></label>`).join('')}
          </div>
          <textarea class="input" id="notes" placeholder="Anything else the provider should know?"></textarea>
        </section>` : '<textarea class="input hidden" id="notes"></textarea>'}

        ${offered.length ? `<section class="co-card">
          <h2>Add to your trip</h2>
          <p class="small muted mb-12">Optional. Add now and it is included in one payment.</p>
          <div class="col gap-10">
            ${offered.map((a) => `<label class="paycard" data-addon="${a.key}">
              <input type="checkbox" data-addon-cb="${a.key}" style="margin:0">
              <span class="grow"><b>${esc(a.label)}</b>
                <span class="small muted" style="display:block">${esc(a.desc)}</span></span>
              <span class="right nowrap"><b>${money(addonPrice(a, item))}</b></span>
            </label>`).join('')}
          </div>
        </section>` : ''}

        <section class="co-card">
          <h2>How do you want to pay?</h2>
          <div class="col gap-10 mt-12">
            <label class="paycard ${payMode === 'now' ? 'on' : ''}" data-pay="now">
              <input type="radio" name="pay" value="now" ${payMode === 'now' ? 'checked' : ''} style="margin:0">
              <span class="grow"><b data-pay-now-label>Pay ${money(item.total)} now</b>
                <span class="small muted" style="display:block">Charged today to your chosen method</span></span>
              ${icon('card', 22)}
            </label>
            ${item.payLater ? `<label class="paycard ${payMode === 'later' ? 'on' : ''}" data-pay="later">
              <input type="radio" name="pay" value="later" ${payMode === 'later' ? 'checked' : ''} style="margin:0">
              <span class="grow"><b>Reserve now, pay later</b>
                <span class="small muted" style="display:block">Pay at the property on ${fmtDate(item.startDate)}</span></span>
              ${icon('clock', 22)}
            </label>` : ''}
          </div>

          <div id="pay-methods" class="${payMode === 'later' ? 'hidden' : ''}">
            <h3 class="lbl mt-16">${stripeOn ? 'Accepted payment methods' : 'Choose a payment method'}</h3>
            ${stripeOn ? '<p class="small muted" style="margin:-4px 0 8px">You will choose your card or wallet on the Stripe page.</p>' : ''}
            <div class="pay-grid">
              ${METHODS.map((m) => `<button type="button" class="pay-tile ${m.key === method ? 'on' : ''}" data-method="${m.key}"
                aria-pressed="${m.key === method}" title="${esc(m.label)}">
                ${payMark(m.key)}<span>${esc(m.label)}</span></button>`).join('')}
            </div>

            ${stripeOn ? `<div class="notice notice-ok mt-16">${icon('lock', 18)}
              <div><b>Secure payment by Stripe${stripeIsLive() ? '' : ', test mode'}</b>
              <div class="small">You will be taken to Stripe to pay. Card details go straight to Stripe and never reach this application.${stripeIsLive() ? '' : ' Test card <b>4242 4242 4242 4242</b>, any future expiry, any CVC.'}</div></div>
            </div>` : `<div class="notice notice-info mt-16">${icon('lock', 18)}
              <div><b>Sandbox checkout, nothing is charged</b>
              <div class="small">This deployment has no payment provider connected yet. Add <b>STRIPE_SECRET_KEY</b> to <b>.env</b> to take real payments. Never enter real card details here.</div></div>
            </div>`}

            <div id="card-form" class="mt-16 ${stripeOn ? 'hidden' : ''}">
              <div class="notice notice-warn mb-16">${icon('info', 18)}
                <div class="small">Test number for <b id="brand-name">Visa</b>: <b id="test-num">4242 4242 4242 4242</b></div>
              </div>
              <div class="form-grid">
                <div class="full"><label class="lbl" for="cc">Card number</label>
                  <input class="input" id="cc" inputmode="numeric" placeholder="4242 4242 4242 4242" autocomplete="off"></div>
                <div><label class="lbl" for="exp">Expiry (MM/YY)</label><input class="input" id="exp" placeholder="12/29" inputmode="numeric" autocomplete="off"></div>
                <div><label class="lbl" for="cvv">Security code</label><input class="input" id="cvv" placeholder="123" inputmode="numeric" autocomplete="off"></div>
                <div class="full"><label class="lbl" for="cname">Name on card</label><input class="input" id="cname" autocomplete="off"></div>
                <div><label class="lbl" for="zip">Billing ZIP / postcode</label><input class="input" id="zip" autocomplete="off"></div>
                <div><label class="lbl" for="country">Country</label>
                  <select class="input" id="country">
                    <option>United States</option><option>Canada</option><option>United Kingdom</option>
                    <option>Australia</option><option>Germany</option><option>France</option><option>Japan</option>
                    <option>China</option><option>Singapore</option><option>Brazil</option>
                  </select></div>
              </div>
            </div>

            <div id="wallet-form" class="mt-16 hidden">
              <div class="card card-pad center">
                <div id="wallet-mark" class="row" style="justify-content:center">${payMark('apple', 68, 44)}</div>
                <p class="mt-12" style="font-size:15px">You will confirm <b>${money(item.total)}</b> with
                  <b id="wallet-name">Apple Pay</b> when you complete the booking.</p>
                <div id="paypal-email" class="hidden mt-12" style="max-width:340px;margin:12px auto 0;text-align:left">
                  <label class="lbl" for="ppmail">PayPal email</label>
                  <input class="input" id="ppmail" type="email" placeholder="you@example.com" autocomplete="off">
                </div>
                <p class="xs muted mt-12">Simulated authorisation, no external service is contacted.</p>
              </div>
            </div>

            <div id="coin-form" class="mt-16 hidden">
              <div class="card card-pad">
                <div class="row-between mb-12">
                  <b>Pay with Coins</b>
                  <span class="chip chip-gold">Rate locked 15:00</span>
                </div>
                <div class="kv"><span class="muted">Amount due</span><span class="b">${money(item.total)}</span></div>
                <div class="kv"><span class="muted">Network</span>
                  <span><select class="input" id="coin-net" style="height:36px;width:auto">
                    <option value="btc">Bitcoin (BTC)</option><option value="eth">Ethereum (ETH)</option>
                    <option value="usdc">USD Coin (USDC)</option><option value="ltc">Litecoin (LTC)</option>
                  </select></span></div>
                <div class="kv"><span class="muted">You send</span><span class="b" id="coin-amt">-</span></div>
                <label class="lbl mt-12" for="coin-addr">Your wallet address</label>
                <input class="input" id="coin-addr" placeholder="Paste the wallet you are sending from" autocomplete="off">
                <p class="xs muted mt-8">Simulated settlement, no blockchain transaction is created.</p>
              </div>
            </div>
          </div>
        </section>
        <section class="co-card">
          <h2>Coupon or promo code</h2>
          <div class="row gap-8 mt-12" style="max-width:420px">
            <input class="input grow" id="coupon" placeholder="Enter code (try TOR10)">
            <button class="btn btn-neutral" data-apply>Apply</button>
          </div>
          <p class="small muted mt-8" id="coupon-msg"></p>
        </section>

        ${cashAvail >= 1 && item.kind !== 'membership' ? `<section class="co-card" id="cash-card">
          <h2>${esc(BRAND.cash)}, ${money(cashAvail, { cents: true })} available</h2>
          <label class="paycard mt-12" data-cash-row>
            <input type="checkbox" id="use-cash" style="margin:0">
            <span class="grow"><b>Apply my balance</b>
              <span class="small muted" style="display:block">No minimum, never expires. Comes straight off today's total.</span></span>
            <span class="right nowrap b" style="color:var(--green)" data-cash-amt>-${money(Math.min(cashAvail, Math.max(0, item.total - 1)), { cents: true })}</span>
          </label>
        </section>` : ''}

        <section class="co-card">
          <label class="cb"><input type="checkbox" id="agree"><span class="cb-box"></span>
            <span class="small">I have read and accept the <a href="#/legal/terms">Terms of use</a>,
            <a href="#/legal/privacy">Privacy statement</a> and the provider's cancellation policy.</span></label>
          <button class="btn btn-primary btn-lg btn-block mt-16" data-book>
            ${payMode === 'later' ? 'Reserve now, pay later' : `Complete booking ${money(item.total, { cents: !Number.isInteger(item.total) })}`}
          </button>
          <p class="xs muted center mt-8">${icon('lock', 12)} Your details are kept in this browser only.</p>
        </section>
      </div>

      <aside><div class="co-summary" id="summary">${summaryHTML()}</div></aside>
    </div>
  </div>`;

  const $$ = (s) => root.querySelector(s);
  const repaintSummary = () => { $$('#summary').innerHTML = summaryHTML(); };

  /* ------------------------------------------------------------ events */
  function refreshTotals() {
    repaintSummary();
    const ca = $$('[data-cash-amt]');
    if (ca) ca.textContent = '-' + money(useCash ? cashApplied() : Math.min(cashAvail, Math.max(0, preCashTotal() - 1)), { cents: true });
    const t = grandTotal();
    const label = $$('[data-pay-now-label]');
    if (label) label.textContent = `Pay ${money(t)} now`;
    $$('[data-book]').textContent = payMode === 'later' ? 'Reserve now, pay later' : `Complete booking ${money(t)}`;
  }

  $$('#use-cash')?.addEventListener('change', (e) => {
    useCash = e.target.checked;
    e.target.closest('.paycard').classList.toggle('on', useCash);
    refreshTotals();
    if (getMethod(method).type === 'crypto') paintCoin();
  });

  root.querySelectorAll('[data-addon-cb]').forEach((cb) => cb.addEventListener('change', () => {
    const key = cb.dataset.addonCb;
    cb.checked ? extras.add(key) : extras.delete(key);
    cb.closest('.paycard').classList.toggle('on', cb.checked);
    refreshTotals();
  }));

  root.querySelectorAll('[data-pay]').forEach((l) => l.addEventListener('click', () => {
    payMode = l.dataset.pay;
    root.querySelectorAll('.paycard').forEach((p) => p.classList.toggle('on', p.dataset.pay === payMode));
    $$('#pay-methods').classList.toggle('hidden', payMode === 'later');
    $$('#cash-card')?.classList.toggle('hidden', payMode === 'later');
    refreshTotals();
  }));

  /* ------------------------------------------------- payment method UI */
  function paintMethod() {
    const m = getMethod(method);
    root.querySelectorAll('[data-method]').forEach((b) => {
      const on = b.dataset.method === method;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    // With Stripe on, every detail is collected on Stripe's page, so none of
    // our own panels should appear — this runs after render, so it has to
    // re-assert that rather than rely on the initial markup.
    $$('#card-form').classList.toggle('hidden', stripeOn || m.type !== 'card');
    $$('#wallet-form').classList.toggle('hidden', stripeOn || m.type !== 'wallet');
    $$('#coin-form').classList.toggle('hidden', stripeOn || m.type !== 'crypto');

    if (m.type === 'card') {
      $$('#brand-name').textContent = m.label;
      $$('#test-num').textContent = m.test;
      const cc = $$('#cc');
      cc.placeholder = m.test;
      cc.value = '';
      cc.classList.remove('err');
      $$('#cvv').placeholder = m.cvv === 4 ? '1234' : '123';
    } else if (m.type === 'wallet') {
      $$('#wallet-mark').innerHTML = payMark(m.key, 68, 44);
      $$('#wallet-name').textContent = m.label;
      $$('#paypal-email').classList.toggle('hidden', m.key !== 'paypal');
    } else {
      paintCoin();
    }
  }

  function paintCoin() {
    const net = $$('#coin-net')?.value || 'btc';
    const amt = grandTotal() / COIN_RATES[net];
    $$('#coin-amt').textContent = `${amt < 1 ? amt.toFixed(6) : amt.toFixed(4)} ${COIN_TICKER[net]}`;
  }

  root.querySelectorAll('[data-method]').forEach((b) => {
    if (stripeOn) { b.disabled = true; b.style.cursor = 'default'; return; }
    b.addEventListener('click', () => { method = b.dataset.method; paintMethod(); });
  });
  $$('#coin-net')?.addEventListener('change', paintCoin);
  paintMethod();

  $$('#cc')?.addEventListener('input', (e) => {
    // Identify the network from the raw digits *before* applying any length
    // cap, otherwise the previous network's shorter limit truncates the input.
    let digits = e.target.value.replace(/\D/g, '');
    const guess = detectBrand(digits);
    if (guess && guess !== method && digits.length >= 4) { method = guess; paintMethod(); }
    const m = getMethod(method);
    digits = digits.slice(0, Math.max(...m.len));
    e.target.value = formatCard(digits, m);
  });
  $$('#exp')?.addEventListener('input', (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
  });
  $$('#cvv')?.addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, getMethod(method).cvv || 4);
  });

  $$('[data-apply]').addEventListener('click', () => {
    const code = $$('#coupon').value.trim().toUpperCase();
    const c = COUPONS[code];
    const msg = $$('#coupon-msg');
    if (!c) { coupon = null; msg.textContent = 'That code is not valid.'; msg.style.color = 'var(--danger)'; refreshTotals(); return; }
    if (c.kinds && !c.kinds.includes(item.kind)) {
      coupon = null; msg.textContent = `${code} only applies to ${c.kinds.join(', ')} bookings.`; msg.style.color = 'var(--danger)'; refreshTotals(); return;
    }
    coupon = { ...c, code };
    msg.textContent = `${code} applied, ${c.label}.`; msg.style.color = 'var(--green)';
    refreshTotals();
    if (getMethod(method).type === 'crypto') paintCoin();
    toast(`Coupon ${code} applied`);
  });

  function paymentRecord() {
    const m = getMethod(method);
    const value = (id) => $$(`#${id}`)?.value.trim() || '';
    if (payMode === 'later') return { key: 'later', label: 'Pay at check-in' };
    if (m.type === 'card') return { key: m.key, label: m.label, last4: value('cc').replace(/\s/g, '').slice(-4) };
    if (m.key === 'paypal') return { key: 'paypal', label: 'PayPal', account: value('ppmail') };
    if (m.type === 'crypto') {
      const net = $$('#coin-net')?.value || 'btc';
      return { key: 'coins', label: `Coins (${COIN_TICKER[net]})`, network: net };
    }
    return { key: m.key, label: m.label };
  }

  $$('[data-book]').addEventListener('click', async (e) => {
    const errs = [];
    const val = (id) => $$(`#${id}`)?.value.trim() || '';
    const mark = (id, bad) => $$(`#${id}`)?.classList.toggle('err', bad);

    ['fn', 'ln', 'em'].forEach((id) => { const bad = !val(id); mark(id, bad); if (bad) errs.push(id); });
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('em'));
    mark('em', !emailOk); if (!emailOk) errs.push('em');

    const m = getMethod(method);
    // With Stripe on, the card is entered on Stripe's page, so there is
    // nothing of our own to validate here.
    if (payMode === 'now' && !stripeOn && m.type === 'card') {
      const digits = val('cc').replace(/\s/g, '');
      // Correct length for the network, and a valid checksum where the network uses one.
      const ccOk = m.len.includes(digits.length) && m.re.test(digits) && (!m.luhn || luhn(digits));
      mark('cc', !ccOk); if (!ccOk) errs.push('cc');
      const mm = +val('exp').slice(0, 2);
      const expOk = /^\d{2}\/\d{2}$/.test(val('exp')) && mm >= 1 && mm <= 12;
      mark('exp', !expOk); if (!expOk) errs.push('exp');
      const cvvOk = val('cvv').length === m.cvv;
      mark('cvv', !cvvOk); if (!cvvOk) errs.push('cvv');
      const nameOk = !!val('cname'); mark('cname', !nameOk); if (!nameOk) errs.push('cname');
    } else if (payMode === 'now' && !stripeOn && m.key === 'paypal') {
      const ppOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('ppmail'));
      mark('ppmail', !ppOk); if (!ppOk) errs.push('ppmail');
    } else if (payMode === 'now' && !stripeOn && m.type === 'crypto') {
      const addrOk = val('coin-addr').length >= 12;
      mark('coin-addr', !addrOk); if (!addrOk) errs.push('coin-addr');
    }
    if (!$$('#agree').checked) errs.push('agree');

    if (errs.length) {
      const msg = errs.includes('agree') && errs.length === 1 ? 'Please accept the terms to continue'
        : errs.includes('cc') ? `Enter a valid ${getMethod(method).label} card number`
        : errs.includes('ppmail') ? 'Enter the email on your PayPal account'
        : errs.includes('coin-addr') ? 'Enter the wallet address you are sending from'
        : 'Please check the highlighted fields';
      toast(msg, 'err');
      root.querySelector('.input.err')?.focus();
      return;
    }

    // Airline bookings need every passenger's document details, validated
    // before any money moves.
    let paxNow = null;
    if (item.liveBooking?.type === 'duffel') {
      const count = (item.adults || 1) + (item.children || 0);
      paxNow = [];
      let paxBad = false;
      for (let i = 0; i < count; i++) {
        const g = (id) => root.querySelector(`#px-${id}-${i}`);
        const fnV = g('fn')?.value.trim(), lnV = g('ln')?.value.trim(), dobV = g('dob')?.value;
        [['fn', fnV], ['ln', lnV], ['dob', dobV]].forEach(([id, v]) => {
          g(id)?.classList.toggle('err', !v);
          if (!v) paxBad = true;
        });
        paxNow.push({
          title: g('title')?.value || 'mr', gender: g('gender')?.value || 'm',
          givenName: fnV, familyName: lnV, bornOn: dobV,
          email: val('em'), phone: val('ph') || '+10000000000',
        });
      }
      if (paxBad) {
        toast('The airline needs every passenger\'s name and date of birth', 'err');
        root.querySelector('fieldset .input.err')?.focus();
        return;
      }
    }

    const btn = e.currentTarget;
    const chosenNow = chosenExtras().map((a) => ({ key: a.key, label: a.label, price: addonPrice(a, item) }));
    const refNow = 'TBT-' + Math.random().toString(36).slice(2, 8).toUpperCase();

    /* Real money goes through Stripe. We leave this page entirely; the booking
       is settled by the webhook, and confirmed again when Stripe returns. */
    if (stripeOn && payMode === 'now') {
      const btnGo = e.currentTarget;
      btnGo.disabled = true;
      btnGo.textContent = 'Taking you to Stripe…';

      const lines = [
        { label: item.title, description: item.sub, amount: item.total },
        ...chosenNow.map((a) => ({ label: a.label, amount: a.price })),
      ];
      const off = coupon ? Math.round((item.total + chosenNow.reduce((n, a) => n + a.price, 0)) * coupon.pct) : 0;
      if (off) lines.push({ label: `Coupon ${coupon.code}`, amount: -off });

      // Stripe rejects negative lines, so discounts are spread across the
      // priced lines in order. Folding everything into the first line would
      // silently overcharge whenever the discount exceeded that line.
      const cashX = cashApplied();
      const spread = (rows, amount) => {
        let left = Math.round(Math.max(0, amount) * 100) / 100;
        const out = [];
        for (const l of rows) {
          if (left <= 0) { out.push(l); continue; }
          const take = Math.min(l.amount, left);
          const rest = Math.round((l.amount - take) * 100) / 100;
          left = Math.round((left - take) * 100) / 100;
          if (rest > 0) out.push({ ...l, amount: rest });
        }
        return out;
      };
      let priced = spread(lines.filter((l) => l.amount > 0), off + cashX);
      if (!priced.length) priced = [{ label: item.title, description: item.sub, amount: 1 }];

      // Lock the supplier's price before charging: refresh a Duffel offer,
      // prebook a LiteAPI rate. If the price moved, show the new one and let
      // the traveller confirm with a second click instead of surprising them.
      let fulfillmentNow = null;
      if (item.liveBooking?.type === 'duffel') {
        try {
          const fresh = await fetch(`/api/flights/offer?id=${encodeURIComponent(item.liveBooking.offerId)}`).then((r) => r.json());
          if (fresh.error) { toast('That fare just expired, please search again', 'err'); btnGo.disabled = false; btnGo.textContent = 'Pay now'; return; }
          const freshTotal = Math.round(Number(fresh.price));
          if (Math.abs(freshTotal - item.total) > Math.max(1, item.total * 0.01)) {
            item.total = freshTotal;
            item.breakdown = [[`Airfare (repriced by the airline, taxes included)`, freshTotal]];
            refreshTotals();
            toast(`The airline repriced this fare to ${money(freshTotal)}, review and pay again`, 'err');
            btnGo.disabled = false; btnGo.textContent = 'Pay now';
            return;
          }
          fulfillmentNow = { kind: 'duffel-order', offerId: item.liveBooking.offerId, passengers: paxNow || [] };
        } catch { toast('Could not confirm the fare with the airline', 'err'); btnGo.disabled = false; btnGo.textContent = 'Pay now'; return; }
      } else if (item.liveBooking?.type === 'liteapi') {
        try {
          const held = await fetch('/api/stays/prebook', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ offerId: item.liveBooking.offerId }),
          }).then((r) => r.json());
          if (held.error) { toast('That rate is no longer available, please pick another room', 'err'); btnGo.disabled = false; btnGo.textContent = 'Pay now'; return; }
          // The prebook is the supplier's price NOW. If it moved past 1% from
          // what was shown, show the new number and let the traveller decide,
          // rather than charging one price and owing the supplier another.
          const heldSell = held.total != null ? Math.round(Number(held.total) * 100) / 100 : null;
          if (heldSell != null && Math.abs(heldSell - item.total) > Math.max(1, item.total * 0.01)) {
            item.total = heldSell;
            item.listTotal = heldSell;
            item.breakdown = [[`Room rate (repriced by the supplier, taxes included)`, heldSell]];
            refreshTotals();
            toast(`The supplier repriced this room to ${money(heldSell)}, review and pay again`, 'err');
            btnGo.disabled = false; btnGo.textContent = 'Pay now';
            return;
          }
          fulfillmentNow = {
            kind: 'liteapi-book', prebookId: held.prebookId,
            // The NET the supplier quoted rides along so the server can write
            // down sell, net and margin at registration.
            netTotal: held.netTotal ?? null, currency: held.currency || 'USD',
            holder: { firstName: val('fn'), lastName: val('ln'), email: val('em') },
          };
        } catch { toast('Could not hold the room with the supplier', 'err'); btnGo.disabled = false; btnGo.textContent = 'Pay now'; return; }
      }

      // Debit the balance before handing the browser to Stripe: the charge
      // is already reduced by this amount, so a return that never happens
      // must not leave the TorCash unspent.
      if (cashX) spendCash(cashX);

      rememberGuest({ first: val('fn'), last: val('ln'), email: val('em'), phone: val('ph') });
      // The browser is about to leave for Stripe. Stash everything the
      // confirmation page needs to raise the booking when Stripe sends the
      // traveller back — keyed by the same ref the webhook settles.
      try {
        sessionStorage.setItem('tbt.pending', JSON.stringify({
          ref: refNow,
          at: Date.now(),
          booking: {
            ref: refNow,
            kind: item.kind, title: item.title, sub: item.sub, image: item.image,
            startDate: item.startDate, endDate: item.endDate,
            lines: item.lines,
            breakdown: [...item.breakdown, ...chosenNow.map((a) => [a.label, a.price]), ...(off ? [[`Coupon ${coupon.code}`, -off]] : []), ...(cashX ? [[`${BRAND.cash} applied`, -cashX]] : [])],
            extras: chosenNow,
            total: grandTotal(),
            cashApplied: cashX,
            cashSettled: !!cashX,
            paid: true,
            refundable: !!item.refundable,
            guest: { first: val('fn'), last: val('ln'), email: val('em'), phone: val('ph') },
            link: item.link,
            requote: item.requote || null,
            supplier: fulfillmentNow ? { kind: fulfillmentNow.kind } : null,
          },
        }));
      } catch { /* private mode, the webhook still settles server-side */ }

      const out = await startStripeCheckout({
        items: priced,
        currency: 'USD',
        email: val('em'),
        bookingRef: refNow,
        kind: item.kind,
        fulfillment: fulfillmentNow,
        booking: {
          kind: item.kind, title: item.title, sub: item.sub,
          start_date: item.startDate, end_date: item.endDate,
          total: grandTotal(), currency: 'USD',
          guest: { first: val('fn'), last: val('ln'), email: val('em'), phone: val('ph') },
          extras: chosenNow,
        },
      });

      if (out.redirected) return;            // browser is on its way to Stripe
      if (cashX) creditCash(cashX);           // never left, put the balance back
      toast(out.reason || 'Could not reach Stripe', 'err');
      btnGo.disabled = false;
      btnGo.textContent = `Complete booking ${money(grandTotal())}`;
      return;
    }

    const mNow = getMethod(method);
    btn.disabled = true;
    btn.textContent = payMode === 'later' ? 'Reserving…'
      : mNow.type === 'wallet' ? `Confirming with ${mNow.label}…`
      : mNow.type === 'crypto' ? 'Waiting for confirmations…' : 'Processing payment…';
    await wait(mNow.type === 'crypto' ? 1500 : 900);

    const chosen = chosenExtras().map((a) => ({ key: a.key, label: a.label, price: addonPrice(a, item) }));
    const withExtras = item.total + chosen.reduce((n, a) => n + a.price, 0);
    const off = coupon ? Math.round(withExtras * coupon.pct) : 0;
    const cashX = cashApplied();
    const requests = [...root.querySelectorAll('[data-req]:checked')].map((c) => c.value);
    if (!getState().user) signIn({ name: `${val('fn')} ${val('ln')}`, email: val('em') });

    const booking = addBooking({
      kind: item.kind,
      title: item.title,
      sub: item.sub,
      image: item.image,
      startDate: item.startDate,
      endDate: item.endDate,
      lines: item.lines,
      breakdown: [
        ...item.breakdown,
        ...chosen.map((a) => [a.label, a.price]),
        ...(off ? [[`Coupon ${coupon.code}`, -off]] : []),
        ...(cashX ? [[`${BRAND.cash} applied`, -cashX]] : []),
      ],
      extras: chosen,
      total: Math.round((withExtras - off - cashX) * 100) / 100,
      cashApplied: cashX,
      requote: item.requote || null,
      paid: payMode === 'now',
      refundable: !!item.refundable,
      guest: { first: val('fn'), last: val('ln'), email: val('em'), phone: val('ph') },
      requests, notes: val('notes'),
      payment: paymentRecord(),
      card: payMode === 'now' && getMethod(method).type === 'card'
        ? { last4: val('cc').replace(/\s/g, '').slice(-4), brand: getMethod(method).label } : null,
      link: item.link,
    });

    if (item.kind === 'membership') {
      const plan = getPlan(item.link.plan);
      setMembership({
        plan: plan.key, status: 'active', since: Date.now(),
        renewsAt: Date.now() + (plan.trialDays ? plan.trialDays : 30) * 864e5,
        trial: !!plan.trialDays,
      });
    }

    go(`/confirmation/${booking.id}`);
  });

  document.title = `Review your booking | ${BRAND.full}`;
}

/* ------------------------------------------------------------ utilities */
function luhn(num) {
  let sum = 0, alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = +num[i];
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n; alt = !alt;
  }
  return sum % 10 === 0;
}
