/* ==========================================================================
   guardian.test.mjs — the Guardian and the entitlements it claims.

   These figures are legal entitlements shown to a traveller as money they
   are owed. Getting one wrong is worse than showing nothing, so every band,
   threshold and exclusion is pinned here.
   ========================================================================== */

import {
  haversineKm, eu261Covered, flightEntitlement,
  deniedBoardingEntitlement, walkedGuestEntitlement, summarise,
} from './entitlements.mjs';
import { assess, plan, claims, guard, SEVERITY, AUTONOMY } from './guardian.mjs';

let pass = 0, fail = 0, group = '';
const g = (name) => { group = name; console.log(`\n${name}`); };
const ok = (name, cond) => {
  if (cond) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.log(`  FAIL ${name}`); }
};
const eq = (name, a, b) => ok(`${name} (${JSON.stringify(a)} === ${JSON.stringify(b)})`, JSON.stringify(a) === JSON.stringify(b));

/* ---------------------------------------------------------------- distance */
g('distance');
{
  // London Heathrow -> Lisbon, about 1,585 km.
  const km = haversineKm({ lat: 51.47, lng: -0.4543 }, { lat: 38.7742, lng: -9.1342 });
  ok(`LHR to LIS is ~1585km (got ${km})`, km > 1540 && km < 1620);
  ok('missing coordinates give null, never a wrong number', haversineKm(null, { lat: 1, lng: 1 }) === null);
}

/* ------------------------------------------------------------ EU261 scope */
g('EU261 scope');
{
  ok('departing the EU is covered on any carrier', eu261Covered({ fromCountry: 'FR', toCountry: 'US', carrierCountry: 'US' }));
  ok('arriving in the EU on an EU carrier is covered', eu261Covered({ fromCountry: 'US', toCountry: 'DE', carrierCountry: 'DE' }));
  ok('arriving in the EU on a non-EU carrier is not', !eu261Covered({ fromCountry: 'US', toCountry: 'DE', carrierCountry: 'US' }));
  ok('the UK is treated as covered (UK261 mirrors it)', eu261Covered({ fromCountry: 'GB', toCountry: 'US', carrierCountry: 'US' }));
}

/* --------------------------------------------------------- EU261 amounts */
g('EU261 amounts');
{
  const short = flightEntitlement({ distanceKm: 900, delayHours: 3, jurisdiction: 'eu' });
  eq('under 1500km delayed 3h pays 250 EUR', short.cash, 250);

  const mid = flightEntitlement({ distanceKm: 2400, delayHours: 3, jurisdiction: 'eu' });
  eq('1500-3500km pays 400 EUR', mid.cash, 400);

  const long = flightEntitlement({ distanceKm: 6000, delayHours: 4, jurisdiction: 'eu' });
  eq('over 3500km delayed 4h pays 600 EUR', long.cash, 600);

  const longShortDelay = flightEntitlement({ distanceKm: 6000, delayHours: 3, jurisdiction: 'eu' });
  eq('over 3500km needs 4h, not 3h', longShortDelay.cash, 0);

  const two = flightEntitlement({ distanceKm: 900, delayHours: 3, passengers: 2, jurisdiction: 'eu' });
  eq('compensation is per passenger', two.cash, 500);

  const under = flightEntitlement({ distanceKm: 900, delayHours: 1, jurisdiction: 'eu' });
  eq('a 1h delay pays nothing', under.cash, 0);
  ok('and triggers no duty of care', !under.dutyOfCare);
}

/* ------------------------------------------------------------- exclusions */
g('EU261 exclusions and care');
{
  const storm = flightEntitlement({ distanceKm: 6000, cancelled: true, cause: 'extraordinary', jurisdiction: 'eu' });
  eq('an extraordinary circumstance removes the cash', storm.cash, 0);
  ok('but never the refund right', storm.refundRight);
  ok('and never the duty of care', storm.dutyOfCare);
  ok('and says so plainly', storm.basis.some((b) => /extraordinary/i.test(b)));

  const notice = flightEntitlement({ distanceKm: 900, cancelled: true, noticeDays: 30, jurisdiction: 'eu' });
  eq('cancelled with 30 days notice pays nothing', notice.cash, 0);
  ok('but is still refundable', notice.refundRight);

  const late = flightEntitlement({ distanceKm: 900, cancelled: true, noticeDays: 3, jurisdiction: 'eu' });
  eq('cancelled inside 14 days pays', late.cash, 250);

  const rerouted = flightEntitlement({ distanceKm: 900, delayHours: 3, rerouted: true, jurisdiction: 'eu' });
  eq('re-routing that limits the delay halves it (Art 7(2))', rerouted.cash, 125);

  const care = flightEntitlement({ distanceKm: 900, delayHours: 2, jurisdiction: 'eu' });
  ok('a 2h delay still owes meals and care', care.dutyOfCare);
  eq('though no cash at 2h', care.cash, 0);
}

/* ------------------------------------------------------------------- DOT */
g('US DOT');
{
  const us = flightEntitlement({ jurisdiction: 'us', cancelled: true, fareTotal: 480 });
  ok('a US cancellation is a cash refund right', us.refundRight);
  eq('with no separate delay compensation', us.cash, 0);
  ok('and names the rule', us.basis.some((b) => /259\.5/.test(b)));
  ok('and rejects the voucher substitution', us.basis.some((b) => /voucher/i.test(b)));

  const bumpShort = deniedBoardingEntitlement({ fareOneWay: 200, arrivalDelayHours: 1.5, domestic: true });
  eq('a domestic bump arriving 1.5h late pays 2x fare', bumpShort.cash, 400);

  const bumpLong = deniedBoardingEntitlement({ fareOneWay: 200, arrivalDelayHours: 5, domestic: true });
  eq('over 2h late pays 4x fare', bumpLong.cash, 800);

  const capped = deniedBoardingEntitlement({ fareOneWay: 900, arrivalDelayHours: 5, domestic: true });
  eq('and is capped at $1,075', capped.cash, 1075);

  const none = deniedBoardingEntitlement({ fareOneWay: 200, arrivalDelayHours: 0.5, domestic: true });
  eq('arriving within the hour pays nothing', none.cash, 0);
}

/* ----------------------------------------------------------- walked guest */
g('walked guest');
{
  const w = walkedGuestEntitlement({ paidTotal: 180, replacementTotal: 260, nights: 2 });
  eq('the difference is what is owed', w.cash, 80);
  const cheaper = walkedGuestEntitlement({ paidTotal: 300, replacementTotal: 240 });
  eq('a cheaper replacement owes nothing, never a negative', cheaper.cash, 0);
}

/* -------------------------------------------------------------- summarise */
g('summarise');
{
  const s = summarise([
    flightEntitlement({ distanceKm: 900, delayHours: 3, jurisdiction: 'eu' }),
    walkedGuestEntitlement({ paidTotal: 100, replacementTotal: 150 }),
  ]);
  eq('totals are kept per currency, never added across', s.totals, { EUR: 250, USD: 50 });
  ok('and every line carries its rule', s.basis.length >= 2);
}

/* ------------------------------------------------------------- the assess */
g('guardian assess');
{
  const base = { ref: 'TBT-1', kind: 'stay', total: 400, startDate: '2026-12-01', status: 'upcoming' };
  const now = Date.parse('2026-11-01');

  eq('a quiet booking is ok', assess(base, { now }).state, 'ok');
  eq('a cancelled booking is not watched at all', assess({ ...base, status: 'cancelled' }, { now }).state, 'inactive');

  const vanished = assess(base, { now, supplierStatus: 'missing' });
  eq('a vanished reservation is broken', vanished.state, 'broken');
  ok('and names the walk risk', vanished.findings.some((f) => f.kind === 'vanished'));

  const drop = assess(base, { now, repricedTotal: 360 });
  ok('a price drop is found', drop.findings.some((f) => f.kind === 'price-drop' && f.amount === 40));
  eq('but is only a watch, not a break', drop.state, 'watching');

  const tiny = assess(base, { now, repricedTotal: 399 });
  eq('a trivial drop is ignored', tiny.findings.length, 0);

  const doc = assess(base, { now, passportExpiry: '2027-01-15', requiresMonthsValid: 6 });
  ok('a passport short of the six-month rule is caught', doc.findings.some((f) => f.kind === 'document'));
  eq('and is treated as broken, because it cannot be fixed at the airport', doc.state, 'broken');

  const docOk = assess(base, { now, passportExpiry: '2028-01-15', requiresMonthsValid: 6 });
  eq('a valid passport raises nothing', docOk.findings.length, 0);
}

/* ------------------------------------------------------- self-transfer */
g('self-transfer connection');
{
  const f = { ref: 'TBT-2', kind: 'flight', total: 300, startDate: '2026-12-01', selfTransfer: true, connectionMinutes: 90 };
  const now = Date.parse('2026-11-01');

  const fine = assess(f, { now, flight: { delayHours: 0.5 } });
  ok('a 30 minute delay on a 90 minute connection is survivable', !fine.findings.some((x) => x.kind === 'connection-at-risk'));

  const risky = assess(f, { now, flight: { delayHours: 1 } });
  ok('an hour late leaves 30 minutes and is flagged', risky.findings.some((x) => x.kind === 'connection-at-risk'));
  eq('and is broken, because the onward ticket dies', risky.state, 'broken');

  const gone = assess(f, { now, flight: { delayHours: 3 } });
  ok('a missed connection says so outright', gone.findings.some((x) => /will miss/i.test(x.title)));

  const interlined = assess({ ...f, selfTransfer: false }, { now, flight: { delayHours: 1 } });
  ok('a single-ticket itinerary is not flagged this way', !interlined.findings.some((x) => x.kind === 'connection-at-risk'));
}

/* ---------------------------------------------------------------- the plan */
g('guardian plan');
{
  const b = { ref: 'TBT-3', kind: 'flight', total: 300, startDate: '2026-12-01' };
  const v = assess(b, { flight: { cancelled: true } });
  const withAlt = plan(b, v, {
    alternatives: [{ label: 'IB 3109', departs: '18:40', arrives: '21:05', priceDelta: 0, href: '#/flights' }],
  });
  ok('a cancellation produces a rebooking step', withAlt.steps.some((s) => s.key === 'rebook'));
  ok('with the seat already identified', /IB 3109/.test(withAlt.steps[0].title));
  ok('and it still needs the traveller to approve', withAlt.steps[0].needsApproval);

  const noAlt = plan(b, v, {});
  ok('with nothing found yet it says it is still searching', /Finding/.test(noAlt.steps[0].title));
  ok('and offers no action it cannot honour', noAlt.steps[0].action === null);
}

/* ------------------------------------------------------------- the boundary */
g('permission boundary');
{
  ok('the Guardian may watch', AUTONOMY.watch);
  ok('and re-price', AUTONOMY.reprice);
  ok('and prepare a plan', AUTONOMY.prepare);
  ok('and document a claim', AUTONOMY.document);
  ok('but may never book', AUTONOMY.book === false);
  ok('never refund', AUTONOMY.refund === false);
  ok('never pay', AUTONOMY.pay === false);
  ok('and never hold inventory unasked', AUTONOMY.hold === false);
}

/* ------------------------------------------------------------------- guard */
g('guard end to end');
{
  const b = { ref: 'TBT-9', kind: 'flight', total: 520, passengers: 2, startDate: '2026-12-01' };
  const out = guard(b, {
    now: Date.parse('2026-11-25'),
    flight: { cancelled: true, noticeDays: 1, cause: 'airline' },
    distanceKm: 2400,
    jurisdiction: 'eu',
    alternatives: [{ label: 'AF 1234', departs: '07:15', arrives: '09:40', priceDelta: 0, href: '#/flights' }],
  });
  eq('the trip is broken', out.state, 'broken');
  eq('six days out', out.daysOut, 6);
  eq('800 EUR is owed for two passengers at 400 each', out.owed.totals, { EUR: 800 });
  ok('the refund right is recorded', out.owed.refundRight);
  ok('care is owed too', out.owed.dutyOfCare);
  ok('a replacement is already identified', out.plan.steps.some((s) => /AF 1234/.test(s.title)));
  ok('and the money is never moved automatically', out.plan.autonomy.refund === false);
}

console.log(`\n${pass} passed${fail ? `, ${fail} FAILED` : ''}`);
if (fail) process.exit(1);
