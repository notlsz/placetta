/**
 * bestrate.test.mjs — the cheapest-rate merge, tested without any supplier.
 * Run: node server/bestrate.test.mjs
 */
import assert from 'node:assert';
import { nameKey, nameSimilar, metersApart, sameProperty, mergeStays, mergeFlights, fanOut } from './bestrate.mjs';

let passed = 0;
const test = (name, fn) => {
  try { const r = fn(); if (r?.then) return r.then(() => { passed++; console.log(`  ok   ${name}`); }).catch((e) => { console.error(`  FAIL ${name}\n       ${e.message}`); process.exitCode = 1; });
    passed++; console.log(`  ok   ${name}`); }
  catch (e) { console.error(`  FAIL ${name}\n       ${e.message}`); process.exitCode = 1; }
};

console.log('\nproperty matching');
test('decoration and accents do not matter', () => {
  assert.deepEqual(nameKey('The Hôtel Café Royal'), ['cafe', 'royal']);
});
test('a short name matches its longer listing', () => {
  assert.ok(nameSimilar('Marlton', 'The Marlton Hotel New York'));
});
test('different hotels stay different', () => {
  assert.ok(!nameSimilar('Grand Plaza', 'Harbor View Suites'));
});
test('distance gates the match', () => {
  const here = { name: 'Grandview', lat: 51.5, lng: -0.12 };
  const nextDoor = { name: 'The Grandview Hotel', lat: 51.5001, lng: -0.12 };
  const acrossTown = { name: 'The Grandview Hotel', lat: 51.53, lng: -0.12 };
  assert.ok(sameProperty(here, nextDoor));
  assert.ok(!sameProperty(here, acrossTown));
  assert.ok(metersApart(here, acrossTown) > 3000);
});
test('missing coordinates never match', () => {
  assert.ok(!sameProperty({ name: 'X', lat: null, lng: null }, { name: 'X', lat: 1, lng: 1 }));
});

console.log('\nstay merging');
{
  const hotelbeds = [
    { id: 'hotelbeds:1', source: 'hotelbeds', name: 'Riu Plaza Miami Beach', lat: 25.8134, lng: -80.1224, total: 636, nightly: 212, currency: 'USD', stars: 4, score: null, reviews: null },
    { id: 'hotelbeds:2', source: 'hotelbeds', name: 'Fontainebleau Miami', lat: 25.8171, lng: -80.1223, total: 1440, nightly: 480, currency: 'USD', stars: 5, score: null, reviews: null },
  ];
  const liteapi = [
    { id: 'liteapi:a', source: 'liteapi', name: 'Riu Plaza Miami Beach Hotel', lat: 25.8135, lng: -80.1225, total: 594, nightly: 198, currency: 'USD', stars: 4, score: 8.2, reviews: 950 },
    { id: 'liteapi:b', source: 'liteapi', name: 'The Setai Miami Beach', lat: 25.7951, lng: -80.1282, total: 2670, nightly: 890, currency: 'USD', stars: 5, score: 9.4, reviews: 1200 },
  ];
  const osm = [
    { id: 'osm:x', source: 'osm', name: 'Riu Plaza Miami Beach', lat: 25.8134, lng: -80.1224, total: null, nightly: null, currency: 'USD', stars: 4, score: null, reviews: null, address: '3101 Collins Ave' },
  ];
  const merged = mergeStays([hotelbeds, liteapi, osm]);

  test('same building across three sellers becomes one card', () => {
    assert.equal(merged.length, 3);
  });
  const riu = merged.find((m) => m.name.includes('Riu'));
  test('the cheapest seller wins the card', () => {
    assert.equal(riu.total, 594);
    assert.equal(riu.source, 'liteapi');
  });
  test('the losing rate is kept for comparison', () => {
    assert.deepEqual(riu.rates.map((r) => [r.source, r.total]), [['liteapi', 594], ['hotelbeds', 636]]);
  });
  test('unpriced sellers contribute content, not rates', () => {
    assert.equal(riu.rates.length, 2);
    assert.equal(riu.address, '3101 Collins Ave');
  });
  test('cheapest first in the list', () => {
    assert.deepEqual(merged.map((m) => m.total), [594, 1440, 2670]);
  });
  test('the winner inherits reviews the cheaper listing had', () => {
    assert.equal(riu.score, 8.2);
    assert.equal(riu.reviews, 950);
  });
}

console.log('\nflight merging');
{
  const mk = (source, price, flightNo, dep) => ({
    id: `${source}:${flightNo}`, source, price, currency: 'USD', oneWay: true,
    slices: [{ from: 'LON', to: 'PAR', segments: [{ from: 'LON', to: 'PAR', dep, flightNo }] }],
  });
  const duffel = [mk('duffel', 96, 'AF1681', '2026-09-02T07:35'), mk('duffel', 120, 'BA304', '2026-09-02T09:10')];
  const tp = [mk('travelpayouts', 64, 'AF1681', '2026-09-02T07:35'), mk('travelpayouts', 71, 'U24455', '2026-09-02T06:20')];
  const merged = mergeFlights([duffel, tp]);

  test('the same flight from two sellers merges', () => assert.equal(merged.length, 3));
  test('cheaper seller wins with both rates kept', () => {
    const af = merged.find((f) => f.slices[0].segments[0].flightNo === 'AF1681');
    assert.equal(af.price, 64);
    assert.equal(af.source, 'travelpayouts');
    assert.deepEqual(af.rates.map((r) => r.price), [64, 96]);
  });
  test('results sort by price', () => assert.deepEqual(merged.map((f) => f.price), [64, 71, 120]));
}

console.log('\nfan-out isolation');
await (async () => {
  const good = { key: 'good', searchStays: async () => [{ id: 1 }] };
  const broken = { key: 'broken', searchStays: async () => { throw new Error('supplier 500'); } };
  const slow = { key: 'slow', searchStays: () => new Promise((res) => setTimeout(() => res([{ id: 2 }]), 5000)) };
  const { lists, errors } = await fanOut([good, broken, slow], 'searchStays', {}, { timeoutMs: 150 });
  test('a healthy supplier is unaffected by broken peers', () => {
    assert.equal(lists.length, 3);
    assert.deepEqual(lists[0], [{ id: 1 }]);
    assert.deepEqual(lists[1], []);          // failed slots stay aligned
    assert.deepEqual(lists[2], []);
  });
  test('failures are named, not silent', () => {
    assert.deepEqual(errors.map((e) => e.provider).sort(), ['broken', 'slow']);
  });
})();

console.log(process.exitCode ? 'FAILURES above' : `\n${passed} passed`);
process.exit(process.exitCode || 0);
