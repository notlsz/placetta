/**
 * normalise.test.mjs — verifies each supplier's response maps onto the app's
 * neutral shape. Run with: node server/normalise.test.mjs
 *
 * These fixtures mirror the documented response shapes, so the mapping is
 * checked even without live credentials.
 */
import assert from 'node:assert';
import { normaliseStay as amadeusStay, normaliseFlight, isoDurationToMinutes, titleise } from './providers/amadeus.mjs';
import { normaliseStay as epsStay } from './providers/expedia.mjs';
import { normaliseStay as bookingStay } from './providers/booking.mjs';
import { normaliseStay as hbStay } from './providers/hotelbeds.mjs';
import { normaliseStayResult as duffelStay } from './providers/duffel.mjs';
import { normaliseStay as liteStay, minRate as liteMinRate } from './providers/liteapi.mjs';
import { normaliseFare as tpFare } from './providers/travelpayouts.mjs';
import { normaliseStay as rakStay } from './providers/rakuten.mjs';

let passed = 0;
const test = (name, fn) => {
  try { fn(); passed++; console.log(`  ok   ${name}`); }
  catch (e) { console.error(`  FAIL ${name}\n       ${e.message}`); process.exitCode = 1; }
};

console.log('\nhelpers');
test('ISO durations convert to minutes', () => {
  assert.equal(isoDurationToMinutes('PT5H30M'), 330);
  assert.equal(isoDurationToMinutes('PT45M'), 45);
  assert.equal(isoDurationToMinutes('PT11H'), 660);
  assert.equal(isoDurationToMinutes('P1DT2H'), 1560);
  assert.equal(isoDurationToMinutes(null), 0);
});
test('SHOUTED supplier names are title-cased, mixed case left alone', () => {
  assert.equal(titleise('HOTEL DE PARIS'), 'Hotel De Paris');
  assert.equal(titleise('The Savoy'), 'The Savoy');
  assert.equal(titleise(''), '');
});

console.log('\namadeus, stays');
const amadeusOffer = {
  hotel: {
    hotelId: 'MCLONGHM', name: 'HOTEL DE PARIS', cityCode: 'LON',
    latitude: 51.5121, longitude: -0.1198, address: { cityName: 'LONDON' },
    amenities: ['SWIMMING_POOL', 'WIFI', 'FITNESS_CENTER', 'UNKNOWN_THING'],
  },
  offers: [],
};
const amadeusOfferRate = {
  checkInDate: '2026-09-11', checkOutDate: '2026-09-13',
  price: { currency: 'USD', base: '380.00', total: '432.90' },
  room: { typeEstimated: { category: 'DELUXE_ROOM', beds: 1, bedType: 'KING' }, description: { text: 'Deluxe Room, 1 King Bed' } },
  boardType: 'BREAKFAST_INCLUDED',
  policies: { cancellations: [{ type: 'FULL_STAY' }] },
};
test('maps price, nights and nightly rate', () => {
  const s = amadeusStay(amadeusOffer, amadeusOfferRate, {}, 'USD');
  assert.equal(s.id, 'amadeus:MCLONGHM');
  assert.equal(s.source, 'amadeus');
  assert.equal(s.total, 432.9);
  assert.equal(s.nights, 2);
  assert.equal(s.nightly, 216);         // 432.90 / 2 nights
  assert.equal(s.currency, 'USD');
});
test('title-cases the name and city', () => {
  const s = amadeusStay(amadeusOffer, amadeusOfferRate, {}, 'USD');
  assert.equal(s.name, 'Hotel De Paris');
  assert.equal(s.area, 'London');
});
test('maps known amenities and drops unknown ones', () => {
  const s = amadeusStay(amadeusOffer, amadeusOfferRate, {}, 'USD');
  assert.deepEqual(s.amenities, ['pool', 'wifi', 'gym']);
});
test('carries room detail through', () => {
  const s = amadeusStay(amadeusOffer, amadeusOfferRate, {}, 'USD');
  assert.equal(s.roomName, 'Deluxe Room');
  assert.equal(s.bedType, 'King');
  assert.equal(s.boardType, 'Breakfast Included');
  assert.equal(s.beds, 1);
});
test('coordinates survive', () => {
  const s = amadeusStay(amadeusOffer, amadeusOfferRate, {}, 'USD');
  assert.equal(s.lat, 51.5121);
  assert.equal(s.lng, -0.1198);
});

console.log('\namadeus, flights');
const flightOffer = {
  id: '1', oneWay: false, numberOfBookableSeats: 4,
  price: { currency: 'USD', total: '320.50', grandTotal: '340.50' },
  itineraries: [{
    duration: 'PT8H45M',
    segments: [
      { departure: { iataCode: 'LAX', at: '2026-09-20T08:00:00' }, arrival: { iataCode: 'ORD', at: '2026-09-20T14:05:00' },
        carrierCode: 'AA', number: '1234', aircraft: { code: '32N' }, duration: 'PT4H5M' },
      { departure: { iataCode: 'ORD', at: '2026-09-20T15:30:00' }, arrival: { iataCode: 'JFK', at: '2026-09-20T18:45:00' },
        carrierCode: 'AA', number: '4321', aircraft: { code: '738' }, duration: 'PT2H15M' },
    ],
  }],
  travelerPricings: [{ fareDetailsBySegment: [{ cabin: 'ECONOMY', includedCheckedBags: { quantity: 1 } }] }],
};
const dictCarriers = { AA: 'AMERICAN AIRLINES' };
const dictAircraft = { '32N': 'AIRBUS A320NEO', 738: 'BOEING 737-800' };

test('uses grandTotal and reports seats', () => {
  const f = normaliseFlight(flightOffer, dictCarriers, dictAircraft);
  assert.equal(f.price, 340.5);
  assert.equal(f.currency, 'USD');
  assert.equal(f.seats, 4);
  assert.equal(f.cabin, 'economy');
  assert.equal(f.checkedBags, 1);
});
test('derives stop count from segments', () => {
  const f = normaliseFlight(flightOffer, dictCarriers, dictAircraft);
  assert.equal(f.slices.length, 1);
  assert.equal(f.slices[0].stops, 1);            // two segments = one stop
  assert.equal(f.slices[0].segments.length, 2);
});
test('slice endpoints come from first and last segment', () => {
  const f = normaliseFlight(flightOffer, dictCarriers, dictAircraft);
  const s = f.slices[0];
  assert.equal(s.from, 'LAX');
  assert.equal(s.to, 'JFK');
  assert.equal(s.dep, '2026-09-20T08:00:00');
  assert.equal(s.arr, '2026-09-20T18:45:00');
  assert.equal(s.durationMin, 525);              // PT8H45M
});
test('resolves carrier and aircraft dictionaries', () => {
  const f = normaliseFlight(flightOffer, dictCarriers, dictAircraft);
  const seg = f.slices[0].segments[0];
  assert.equal(seg.carrier, 'AA');
  assert.equal(seg.carrierName, 'American Airlines');
  assert.equal(seg.flightNo, 'AA1234');
  assert.equal(seg.aircraft, 'Airbus A320neo');
});
test('missing dictionaries fall back to codes', () => {
  const f = normaliseFlight(flightOffer, {}, {});
  assert.equal(f.slices[0].segments[0].carrierName, 'AA');
  assert.equal(f.slices[0].segments[0].aircraft, '32N');
});

console.log('\nexpedia, stays');
const epsProp = {
  property_id: '19119',
  rooms: [{
    room_name: 'DELUXE KING ROOM',
    rates: [{
      refundable: true,
      occupancy_pricing: { '2': { totals: { inclusive: { request_currency: { value: '512.44', currency: 'USD' } } } } },
    }],
  }],
};
const epsContent = {
  name: 'THE SAVOY LONDON',
  address: { city: 'LONDON' },
  location: { coordinates: { latitude: 51.5101, longitude: -0.1206 } },
  ratings: { property: { rating: '5.0' }, guest: { overall: '9.2', count: '1840' } },
  amenities: { 1: { name: 'Pool' }, 2: { name: 'Free WiFi' }, 3: { name: 'Spa' }, 9: { name: 'Nonsense' } },
  images: [{ links: { '350px': { href: 'https://img/1.jpg' } } }],
};
test('reads the nested occupancy price', () => {
  const s = epsStay(epsProp, epsContent, 'USD', '2026-09-11', '2026-09-13');
  assert.equal(s.id, 'expedia:19119');
  assert.equal(s.total, 512.44);
  assert.equal(s.nights, 2);
  assert.equal(s.nightly, 256);
});
test('carries ratings and review counts', () => {
  const s = epsStay(epsProp, epsContent, 'USD', '2026-09-11', '2026-09-13');
  assert.equal(s.stars, 5);
  assert.equal(s.score, 9.2);
  assert.equal(s.reviews, 1840);
  assert.equal(s.name, 'The Savoy London');
});
test('maps amenities by name and keeps images', () => {
  const s = epsStay(epsProp, epsContent, 'USD', '2026-09-11', '2026-09-13');
  assert.deepEqual(s.amenities, ['pool', 'wifi', 'spa']);
  assert.deepEqual(s.images, ['https://img/1.jpg']);
  assert.equal(s.refundable, true);
});
test('survives missing content', () => {
  const s = epsStay(epsProp, {}, 'USD', '2026-09-11', '2026-09-13');
  assert.equal(s.total, 512.44);
  assert.equal(s.stars, null);
  assert.deepEqual(s.amenities, []);
});

console.log('\nbooking, stays');
const bookingRow = {
  id: 1234, name: 'Grand Hotel', class: 4, review_score: 8.7, review_count: 920,
  is_free_cancellable: true,
  product_price_breakdown: { gross_amount: { value: 388.2 } },
  rooms: [{ name: 'DOUBLE ROOM' }],
  coordinates: { latitude: 48.8566, longitude: 2.3522 },
};
const bookingDetail = {
  id: 1234,
  name: { 'en-gb': 'GRAND HOTEL PARIS' },
  location: { city: 'PARIS', latitude: 48.8566, longitude: 2.3522 },
  facilities: [{ id: 16 }, { id: 107 }, { id: 11 }, { id: 9999 }],
  photos: [{ url: 'https://img/b1.jpg' }],
};
test('reads gross amount and derives nightly', () => {
  const s = bookingStay(bookingRow, bookingDetail, 'USD', '2026-09-11', '2026-09-13');
  assert.equal(s.id, 'booking:1234');
  assert.equal(s.total, 388.2);
  assert.equal(s.nights, 2);
  assert.equal(s.nightly, 194);
});
test('maps numeric facility ids, dropping unknown', () => {
  const s = bookingStay(bookingRow, bookingDetail, 'USD', '2026-09-11', '2026-09-13');
  assert.deepEqual(s.amenities, ['pool', 'wifi', 'ac']);
});
test('prefers detail name and keeps score', () => {
  const s = bookingStay(bookingRow, bookingDetail, 'USD', '2026-09-11', '2026-09-13');
  assert.equal(s.name, 'Grand Hotel Paris');
  assert.equal(s.score, 8.7);
  assert.equal(s.reviews, 920);
  assert.equal(s.stars, 4);
});

console.log('\nall three suppliers agree on the neutral shape');
test('every adapter emits the same required keys', () => {
  const keys = ['id', 'source', 'name', 'currency', 'total', 'nightly', 'nights', 'amenities'];
  const shapes = [
    amadeusStay(amadeusOffer, amadeusOfferRate, {}, 'USD'),
    epsStay(epsProp, epsContent, 'USD', '2026-09-11', '2026-09-13'),
    bookingStay(bookingRow, bookingDetail, 'USD', '2026-09-11', '2026-09-13'),
  ];
  for (const s of shapes) {
    for (const k of keys) assert.ok(k in s, `${s.source} is missing "${k}"`);
    assert.ok(Number.isFinite(s.total), `${s.source} total is not a number`);
    assert.ok(Array.isArray(s.amenities), `${s.source} amenities is not an array`);
  }
});

/* ---------------------------------------------------------- duffel */
console.log('\nliteapi, stays');
{
  const content = {
    id: 'lp19c8b', name: 'The Marlton Hotel', latitude: 40.7331, longitude: -73.9994,
    city: 'New York', address: '5 W 8th St', stars: 4, rating: 8.6, reviewCount: 1243,
    main_photo: 'https://img.x/1.jpg',
  };
  const rates = { hotelId: 'lp19c8b', roomTypes: [
    { rates: [
      { retailRate: { total: [{ amount: 412.5, currency: 'USD' }] }, boardName: 'Room Only',
        cancellationPolicies: { refundableTag: 'RFN' } },
      { retailRate: { total: [{ amount: 389, currency: 'USD' }] }, boardName: 'Room Only',
        cancellationPolicies: { refundableTag: 'NRFN' } },
    ] },
    { rates: [{ retailRate: { total: [{ amount: 455, currency: 'USD' }] }, boardName: 'Breakfast' }] },
  ] };
  const best = liteMinRate(rates);
  test('cheapest rate wins across room types', () => {
    assert.equal(best.amount, 389);
    assert.equal(best.refundable, false);
  });
  const stay = liteStay(content, best, '2026-09-10', '2026-09-13');
  test('content and rate merge into one stay', () => {
    assert.equal(stay.name, 'The Marlton Hotel');
    assert.equal(stay.total, 389);
    assert.equal(stay.nightly, 130);
    assert.equal(stay.score, 8.6);
    assert.equal(stay.reviews, 1243);
  });
  test('a hotel without a rate keeps its content', () => {
    const bare = liteStay(content, undefined, '2026-09-10', '2026-09-13');
    assert.equal(bare.total, null);
    assert.equal(bare.name, 'The Marlton Hotel');
  });
  test('empty roomTypes give no rate', () => assert.equal(liteMinRate({}), null));
}

console.log('\nrakuten, stays');
{
  const entry = { hotel: [
    { hotelBasicInfo: {
      hotelNo: 143994, hotelName: 'LYURO Tokyo Kiyosumi by THE SHARE HOTELS',
      latitude: 35.6812, longitude: 139.7967,
      address1: 'Tokyo-to', address2: 'Koto-ku Kiyosumi 1-1-7',
      hotelMinCharge: 14500, reviewAverage: 4.4, reviewCount: 812,
      hotelImageUrl: 'https://img.travel.rakuten.co.jp/x.jpg',
      telephoneNo: '03-0000-0000', hotelInformationUrl: 'https://travel.rakuten.co.jp/x',
    } },
    { roomInfo: [] },
  ] };
  const stay = rakStay(entry, '2026-09-10', '2026-09-12');
  test('nightly JPY charge becomes a two-night total', () => {
    assert.equal(stay.nightly, 14500);
    assert.equal(stay.total, 29000);
    assert.equal(stay.nights, 2);
    assert.equal(stay.currency, 'JPY');
  });
  test('five-point review scale maps to ten', () => {
    assert.equal(stay.score, 8.8);
    assert.equal(stay.reviews, 812);
  });
  test('the nested part-array resolves', () => {
    assert.equal(stay.id, 'rakuten:143994');
    assert.equal(stay.name, 'LYURO Tokyo Kiyosumi by THE SHARE HOTELS');
    assert.equal(stay.address, 'Tokyo-toKoto-ku Kiyosumi 1-1-7');
  });
  test('an entry without basic info is dropped, not crashed', () => {
    assert.equal(rakStay({ hotel: [{ roomInfo: [] }] }, '2026-09-10', '2026-09-12'), null);
    assert.equal(rakStay({}, '2026-09-10', '2026-09-12'), null);
  });
}

console.log('\ntravelpayouts, flights');
{
  const row = {
    origin: 'LON', destination: 'PAR', departure_at: '2026-09-02T07:35:00+01:00',
    price: 64, currency: 'usd', airline: 'AF', flight_number: 1681,
    transfers: 0, duration_to: 85, link: '/search/LON0209PAR1',
  };
  const f = tpFare(row, true);
  test('price and uppercased currency map', () => {
    assert.equal(f.price, 64);
    assert.equal(f.currency, 'USD');
  });
  test('a synthetic slice carries the route', () => {
    assert.equal(f.slices.length, 1);
    assert.equal(f.slices[0].from, 'LON');
    assert.equal(f.slices[0].to, 'PAR');
    assert.equal(f.slices[0].stops, 0);
    assert.equal(f.slices[0].segments[0].flightNo, 'AF1681');
  });
  test('marked price-only with an affiliate link', () => {
    assert.equal(f.priceOnly, true);
    assert.ok(f.bookingLink.startsWith('https://www.aviasales.com/'));
  });
  test('round trips grow a return slice', () => {
    const rt = tpFare({ ...row, return_at: '2026-09-06T18:10:00+02:00', duration_back: 90, return_transfers: 1 }, false);
    assert.equal(rt.slices.length, 2);
    assert.equal(rt.slices[1].from, 'PAR');
    assert.equal(rt.slices[1].stops, 1);
  });
}

console.log('\nhotelbeds, stays');
{
  const row = {
    code: 77381, name: 'HOTEL RIU PLAZA MIAMI BEACH', categoryCode: '4EST', categoryName: '4 STARS',
    zoneName: 'MIAMI BEACH', destinationName: 'MIAMI',
    latitude: '25.813411', longitude: '-80.122413',
    minRate: '212.40', maxRate: '890.10', currency: 'USD',
    rooms: [{ code: 'DBL.ST', name: 'DOUBLE STANDARD', rates: [
      { rateClass: 'NOR', net: '212.40', boardName: 'ROOM ONLY' },
      { rateClass: 'NRF', net: '188.00', boardName: 'ROOM ONLY' },
    ] }],
  };
  const stay = hbStay(row, '2026-09-10', '2026-09-13');
  test('reads minRate as the stay total', () => {
    assert.equal(stay.total, 212.4);
    assert.equal(stay.nights, 3);
    assert.equal(stay.nightly, 71);
    assert.equal(stay.currency, 'USD');
  });
  test('parses stars from the category code', () => assert.equal(stay.stars, 4));
  test('title-cases shouted names and zones', () => {
    assert.equal(stay.name, 'Hotel Riu Plaza Miami Beach');
    assert.equal(stay.area, 'Miami Beach');
  });
  test('string coordinates become numbers', () => {
    assert.equal(stay.lat, 25.813411);
    assert.equal(stay.lng, -80.122413);
  });
  test('a NOR rate means a refundable option exists', () => assert.equal(stay.refundable, true));
  test('no guest score is claimed', () => assert.equal(stay.score, null));
  test('a bare row does not crash', () => {
    const bare = hbStay({ code: 1 }, '2026-09-10', '2026-09-13');
    assert.equal(bare.name, 'Hotel 1');
    assert.equal(bare.total, null);
    assert.equal(bare.stars, null);
  });
}

console.log('\nduffel, stays');
{
  const row = {
    id: 'srr_1',
    cheapest_rate_total_amount: '636.00', cheapest_rate_currency: 'GBP',
    accommodation: {
      id: 'acc_9', name: 'The Fable Hotel', rating: 5, review_score: 8.7,
      photos: [{ url: 'https://x/1.jpg' }, { url: 'https://x/2.jpg' }],
      location: {
        geographic_coordinates: { latitude: 51.5237, longitude: -0.1585 },
        address: { line_one: '15 Baker Street', city_name: 'London' },
      },
    },
  };
  const stay = duffelStay(row, '2026-09-10', '2026-09-13');
  test('total, nightly and currency map', () => {
    assert.equal(stay.total, 636);
    assert.equal(stay.nightly, 212);
    assert.equal(stay.currency, 'GBP');
  });
  test('stars and guest score both carry', () => {
    assert.equal(stay.stars, 5);
    assert.equal(stay.score, 8.7);
  });
  test('address and city resolve', () => {
    assert.equal(stay.area, 'London');
    assert.equal(stay.address, '15 Baker Street');
  });
  test('photos become plain urls', () => assert.deepEqual(stay.photos, ['https://x/1.jpg', 'https://x/2.jpg']));
  test('missing accommodation does not crash', () => {
    const bare = duffelStay({ id: 'srr_2' }, '2026-09-10', '2026-09-13');
    assert.equal(bare.id, 'duffel:srr_2');
    assert.equal(bare.lat, null);
  });
}

console.log('\nduffel, flights');
{
  const { normaliseOffer } = await import('./providers/duffel.mjs');
  const f = normaliseOffer({
    id: 'off_123', total_amount: '412.30', total_currency: 'USD', cabin_class: 'economy',
    passengers: [{ baggages: [{ type: 'checked', quantity: 1 }] }],
    slices: [{ duration: 'PT6H15M', segments: [
      { origin: { iata_code: 'JFK' }, destination: { iata_code: 'LHR' },
        departing_at: '2026-09-02T19:00:00', arriving_at: '2026-09-03T07:15:00',
        duration: 'PT6H15M', marketing_carrier: { iata_code: 'BA', name: 'British Airways' },
        marketing_carrier_flight_number: '112', aircraft: { name: 'Boeing 777-300ER' } },
    ] }],
  });

  test('price and currency map', () => assert.ok(f.price === 412.30 && f.currency === 'USD'));
  test('slice endpoints and duration', () => assert.ok(f.slices[0].from === 'JFK' && f.slices[0].to === 'LHR' && f.slices[0].durationMin === 375));
  test('carrier name and flight number', () => assert.ok(f.slices[0].segments[0].carrierName === 'British Airways' && f.slices[0].segments[0].flightNo === 'BA112'));
  test('checked bags counted', () => assert.ok(f.checkedBags === 1));
  test('one-way detected', () => assert.ok(f.oneWay === true));
}

/* ---------------------------------------------------------- db rail */
console.log('\ndb, trains');
{
  const { normaliseJourney } = await import('./providers/db.mjs');
  const j = normaliseJourney({
    refreshToken: 'tok1',
    price: { amount: 87.9, currency: 'EUR' },
    legs: [
      { origin: { name: 'Berlin Hbf', id: '8011160' }, destination: { name: 'Erfurt Hbf' },
        departure: '2026-09-02T08:00:00+02:00', arrival: '2026-09-02T09:50:00+02:00',
        line: { name: 'ICE 501', product: 'nationalExpress', operator: { name: 'DB Fernverkehr AG' } } },
      { walking: true },
      { origin: { name: 'Erfurt Hbf' }, destination: { name: 'München Hbf', id: '8000261' },
        departure: '2026-09-02T10:05:00+02:00', arrival: '2026-09-02T12:30:00+02:00',
        line: { name: 'ICE 705', product: 'nationalExpress' } },
    ],
  }, 0, 2);

  test('endpoints span the whole journey', () => assert.ok(j.from.name === 'Berlin Hbf' && j.to.name === 'München Hbf'));
  test('walking legs are not changes', () => assert.ok(j.changes === 1));
  test('duration from first dep to last arr', () => assert.ok(j.durationMin === 270));
  test('price kept with per-person split', () => assert.ok(j.price === 87.9 && j.perPerson === 43.95));
  test('operator resolved', () => assert.ok(j.operator.name === 'DB Fernverkehr AG'));
}

console.log(`\n${passed} passed${process.exitCode ? ', with failures above' : ''}\n`);
