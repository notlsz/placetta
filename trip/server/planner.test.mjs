/**
 * planner.test.mjs — the free, built-in brain. No network, no key.
 * Run: node server/planner.test.mjs
 */
import assert from 'node:assert';
import { parseDates, parseTravelers, parseBudget, parsePlaces, parseOrigin, parseInterests, createPlanner } from './planner.mjs';

let passed = 0;
const fail = [];
const test = async (name, fn) => {
  try { await fn(); passed++; console.log(`  ok   ${name}`); }
  catch (e) { fail.push(name); console.error(`  FAIL ${name}\n       ${e.message}`); }
};

const TODAY = '2026-09-01';                 // a Tuesday

console.log('\ndates');
await test('an explicit ISO range is taken literally', () => {
  const d = parseDates('Tokyo 2026-10-03 to 2026-10-07', TODAY);
  assert.equal(d.checkin, '2026-10-03');
  assert.equal(d.checkout, '2026-10-07');
  assert.equal(d.nights, 4);
});
await test('"long weekend" is three nights, starting Friday', () => {
  const d = parseDates('long weekend in Barcelona', TODAY);
  assert.equal(d.nights, 3);
  assert.equal(new Date(`${d.checkin}T12:00:00Z`).getUTCDay(), 5);
});
await test('a month name jumps to that month', () => {
  const d = parseDates('Tokyo in October for 5 nights', TODAY);
  assert.ok(d.checkin.startsWith('2026-10'), d.checkin);
  assert.equal(d.nights, 5);
  assert.equal(d.phrase, 'in October');
});
await test('a past month rolls to next year', () => {
  const d = parseDates('Rome in March', TODAY);
  assert.ok(d.checkin.startsWith('2027-03'), d.checkin);
});
await test('"a week" is seven nights', () => {
  assert.equal(parseDates('a week in Lisbon', TODAY).nights, 7);
});
await test('no date at all still yields a usable weekend', () => {
  const d = parseDates('hotels in Miami', TODAY);
  assert.ok(d.checkin > TODAY);
  assert.equal(d.phrase, 'next weekend');
});

console.log('\ntravellers, budget, interests');
await test('"family of four" reads as four', () => assert.equal(parseTravelers('family of four to Barcelona'), 4));
await test('"3 adults" reads as three', () => assert.equal(parseTravelers('3 adults, Tokyo'), 3));
await test('solo reads as one', () => assert.equal(parseTravelers('just me, Lisbon'), 1));
await test('a romantic trip implies two', () => assert.equal(parseTravelers('romantic anniversary trip'), 2));
await test('budget is read with or without commas', () => {
  assert.equal(parseBudget('under $1,500'), 1500);
  assert.equal(parseBudget('around $900 for the hotel'), 900);
  assert.equal(parseBudget('no budget mentioned'), null);
});
await test('interests are picked up', () => {
  const i = parseInterests('I like food markets and quiet hotels');
  assert.ok(i.includes('food'));
  assert.ok(i.includes('quiet'));
});

console.log('\nplaces');
await test('a city is found anywhere in the sentence', () => {
  const p = parsePlaces('somewhere warm, maybe Barcelona?, in October');
  assert.equal(p[0].city, 'Barcelona');
});
await test('word boundaries hold: "nice hotel" is not the city Nice', () => {
  const p = parsePlaces('a nice hotel in Rome');
  assert.deepEqual(p.map((x) => x.city), ['Rome']);
});
await test('multiple cities keep the order they were said in', () => {
  const p = parsePlaces('Tokyo then Kyoto');
  assert.deepEqual(p.map((x) => x.city), ['Tokyo', 'Kyoto']);
});
await test('an origin is read from "from …"', () => {
  const o = parseOrigin('Tokyo in October, flying from Los Angeles', []);
  assert.equal(o.code, 'LAX');
});
await test('shorthand origins work', () => {
  assert.equal(parseOrigin('Barcelona from LA', []).code, 'LAX');
});

console.log('\nend-to-end planning');
const fakeRoutes = {
  '/api/stays': async () => ({
    provider: 'best-rate', hasPricing: true, count: 3,
    results: [
      { id: 'a', name: 'Grand Central Hotel', area: 'Centre', stars: 4, score: 8.6, reviews: 900, total: 900, nightly: 300, currency: 'USD' },
      { id: 'b', name: 'Budget Rooms', area: 'North', stars: 2, score: 7.4, reviews: 200, total: 360, nightly: 120, currency: 'USD' },
      { id: 'c', name: 'The Palace', area: 'Old Town', stars: 5, score: 9.4, reviews: 1500, total: 2400, nightly: 800, currency: 'USD' },
    ],
  }),
  '/api/flights': async () => ({ provider: 'duffel', count: 1, results: [
    { id: 'f1', price: 640, currency: 'USD', slices: [{ stops: 0, segments: [{ carrierName: 'Iberia' }] }] },
  ] }),
};

await test('a vague brief still produces bookable cards with real links', async () => {
  const p = createPlanner({ routes: fakeRoutes, today: TODAY });
  const out = await p.plan('long weekend in Barcelona for two');
  assert.ok(out.plan.items.length >= 3);
  assert.ok(out.plan.items[0].link.startsWith('#/hotel/'));
  assert.equal(out.plan.items[0].pick, true);
  assert.ok(out.plan.title.includes('Barcelona'));
});

await test('a budget brief picks value and says what fits', async () => {
  const p = createPlanner({ routes: fakeRoutes, today: TODAY });
  const out = await p.plan('cheap weekend in Barcelona, under $500 total');
  assert.equal(out.plan.items[0].title, 'Budget Rooms');
  assert.ok(/under \$500|come in under/.test(out.reply), out.reply);
});

await test('a luxury brief picks the best rated instead', async () => {
  const p = createPlanner({ routes: fakeRoutes, today: TODAY });
  const out = await p.plan('romantic anniversary in Barcelona, somewhere luxurious');
  assert.equal(out.plan.items[0].title, 'The Palace');
});

await test('naming an origin adds a priced flight, first in the plan', async () => {
  const p = createPlanner({ routes: fakeRoutes, today: TODAY });
  const out = await p.plan('Barcelona in October from Los Angeles, 4 nights');
  assert.equal(out.plan.items[0].kind, 'flight');
  assert.ok(out.plan.items[0].link.startsWith('#/flights?from=LAX'));
  assert.ok(/640/.test(out.reply));
});

await test('no city named asks for one instead of guessing', async () => {
  const p = createPlanner({ routes: fakeRoutes, today: TODAY });
  const out = await p.plan('somewhere fun next month');
  assert.equal(out.plan, null);
  assert.ok(/where you want to go/i.test(out.reply));
});

await test('a supplier outage degrades to an honest sentence, not a crash', async () => {
  const p = createPlanner({ routes: { '/api/stays': async () => { throw new Error('overpass down'); } }, today: TODAY });
  const out = await p.plan('3 nights in Rome');
  assert.equal(out.plan, null);
  assert.ok(/couldn|could not/i.test(out.reply), out.reply);
  assert.equal(out.trace[0].ok, false);
});

console.log(fail.length ? `\n${passed} passed, ${fail.length} FAILED` : `\n${passed} passed`);
process.exit(fail.length ? 1 : 0);
