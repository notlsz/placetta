/* ==========================================================================
   mandate.test.mjs — the ceiling and the free-look window.

   This is the module that decides whether software spends someone's money
   without asking first. Every refusal path is pinned, because the failure
   mode is not a bad layout, it is a charge the traveller did not agree to
   and cannot undo.
   ========================================================================== */

import {
  defineMandate, freeLook, canExecute, triggerMet, receipt, readiness,
  DOT_FREE_LOOK_HOURS, DOT_MIN_DAYS_AHEAD, MIN_USEFUL_FREE_LOOK_HOURS,
} from './mandate.mjs';

let pass = 0, fail = 0;
const g = (n) => console.log(`\n${n}`);
const ok = (n, c) => { if (c) { pass++; console.log(`  ok   ${n}`); } else { fail++; console.log(`  FAIL ${n}`); } };
const eq = (n, a, b) => ok(`${n} (${JSON.stringify(a)} === ${JSON.stringify(b)})`, JSON.stringify(a) === JSON.stringify(b));

const HOUR = 36e5, DAY = 864e5;
const NOW = Date.parse('2026-09-01T10:00:00Z');

const M = defineMandate({ text: 'Tokyo, week of March 14, my usual', ceiling: 4200, currency: 'USD', mustHave: ['refundable'] });

g('defining a mandate');
{
  eq('a complete mandate is open', M.state, 'open');
  const noCeiling = defineMandate({ text: 'book me something' });
  eq('without a ceiling it is incomplete', noCeiling.state, 'incomplete');
  ok('and says a ceiling is the missing piece', noCeiling.problems.some((p) => /ceiling/.test(p)));
  ok('because the ceiling is what makes autonomy safe', /never spend more/.test(noCeiling.problems[0]));
}

g('the free-look window');
{
  const far = freeLook({ kind: 'flight', departsAt: NOW + 30 * DAY }, NOW);
  eq('a flight booked 30 days out gets the DOT 24 hours', far.hours, DOT_FREE_LOOK_HOURS);
  ok('and cites the rule', /259\.5/.test(far.basis));

  const soon = freeLook({ kind: 'flight', departsAt: NOW + 3 * DAY }, NOW);
  ok('a flight inside seven days gets no DOT window at all', soon === null);

  const edge = freeLook({ kind: 'flight', departsAt: NOW + DOT_MIN_DAYS_AHEAD * DAY }, NOW);
  ok('exactly seven days out still qualifies', edge !== null);

  const stay = freeLook({ kind: 'stay', freeCancelUntil: NOW + 4 * DAY }, NOW);
  eq('a free-cancel rate uses its own deadline', stay.hours, 96);

  const expired = freeLook({ kind: 'stay', freeCancelUntil: NOW - HOUR }, NOW);
  ok('a passed deadline is no window', expired === null);

  const nonref = freeLook({ kind: 'stay' }, NOW);
  ok('a non-refundable rate has no window', nonref === null);
}

g('executing within a mandate');
{
  const good = { kind: 'flight', total: 3890, currency: 'USD', departsAt: NOW + 30 * DAY, has: ['refundable'] };
  const d = canExecute(M, good, NOW);
  ok('inside the ceiling and reversible, it may act', d.execute);
  eq('and says why', d.reason, 'within-mandate');
  ok('with the window attached', d.freeLook.hours === 24);
}

g('every refusal path');
{
  const base = { kind: 'flight', currency: 'USD', departsAt: NOW + 30 * DAY, has: ['refundable'] };

  const over = canExecute(M, { ...base, total: 4600 }, NOW);
  ok('over the ceiling it refuses', !over.execute);
  eq('and names the reason', over.reason, 'over-ceiling');
  ok('quoting both numbers so the refusal is checkable', /4600/.test(over.detail) && /4200/.test(over.detail));

  const wrongCur = canExecute(M, { ...base, total: 3000, currency: 'EUR' }, NOW);
  eq('a different currency is refused rather than converted silently', wrongCur.reason, 'currency');

  const missing = canExecute(M, { ...base, total: 3000, has: [] }, NOW);
  eq('a missing hard requirement is refused', missing.reason, 'missing-requirement');
  ok('and names what was required', /refundable/.test(missing.detail));

  const nonref = canExecute(M, { kind: 'stay', total: 3000, currency: 'USD', has: ['refundable'] }, NOW);
  eq('nothing irreversible is ever booked alone', nonref.reason, 'not-reversible');
  ok('and it hands the choice back rather than proceeding', /decide yourself/.test(nonref.detail));

  const tooSoon = canExecute(M, { kind: 'flight', total: 3000, currency: 'USD', departsAt: NOW + 2 * DAY, has: ['refundable'] }, NOW);
  eq('a flight inside the DOT window is not autonomous either', tooSoon.reason, 'not-reversible');

  const shortWindow = canExecute(M, { kind: 'stay', total: 3000, currency: 'USD', freeCancelUntil: NOW + 6 * HOUR, has: ['refundable'] }, NOW);
  eq('a six-hour window is too short to count as a free look', shortWindow.reason, 'window-too-short');
  ok(`and the floor is ${MIN_USEFUL_FREE_LOOK_HOURS}h`, MIN_USEFUL_FREE_LOOK_HOURS === 12);

  const none = canExecute(defineMandate({ text: 'x' }), { ...base, total: 100 }, NOW);
  eq('an incomplete mandate authorises nothing', none.reason, 'no-mandate');

  const paused = canExecute({ ...M, state: 'paused' }, { ...base, total: 100 }, NOW);
  eq('a paused mandate authorises nothing', paused.reason, 'paused');

  ok('no refusal ever returns a free-look window', [over, wrongCur, missing, nonref, tooSoon, shortWindow, none, paused]
    .every((x) => x.freeLook === null && x.execute === false));
}

g('standing mandates');
{
  const standing = defineMandate({
    text: 'Japan whenever business drops under $2,400 in a week I am free',
    ceiling: 2400, standing: true,
  });
  standing.trigger = { maxPrice: 2400, cabin: 'business', freeWeeks: [11, 12, 20] };

  ok('fires when the fare and cabin and week all match',
    triggerMet(standing, { total: 2300, cabin: 'business', week: 12 }));
  ok('not on a higher fare', !triggerMet(standing, { total: 2500, cabin: 'business', week: 12 }));
  ok('not in the wrong cabin', !triggerMet(standing, { total: 2300, cabin: 'economy', week: 12 }));
  ok('not in a week they cannot travel', !triggerMet(standing, { total: 2300, cabin: 'business', week: 30 }));
  ok('a one-off mandate has nothing to trigger and is always live', triggerMet(M, { total: 1 }));
}

g('the receipt');
{
  const cand = { kind: 'flight', total: 3890, currency: 'USD', departsAt: NOW + 30 * DAY, has: ['refundable'], ref: 'TBT-5' };
  const d = canExecute(M, cand, NOW);
  const r = receipt(M, cand, d, NOW);
  ok('it reports as done, not as a request', /^Done\./.test(r.headline));
  ok('with the amount', /3890/.test(r.headline));
  ok('and the undo deadline in plain words', /Free to cancel until/.test(r.undo));
  eq('and what is left of the ceiling', r.remaining, 310);
  eq('the undo is a real control', r.action.kind, 'cancel');
  ok('carrying the booking it would undo', r.action.ref === 'TBT-5');

  const refused = receipt(M, { ...cand, total: 9999 }, canExecute(M, { ...cand, total: 9999 }, NOW), NOW);
  ok('a refusal produces no receipt, because nothing happened', refused === null);
}

g('trip one is different');
{
  const cold = readiness({});
  ok('a new traveller is not on mandate autonomy', cold.autonomy === 'assisted');
  ok('and is told this is the hour of work', /one hour of work/.test(cold.note));
  ok('with the list of what is missing', cold.need.length === 5);

  const warm = readiness({
    importedHistory: true, ceilingSet: true, paymentOnFile: true,
    mustHave: ['refundable'], travellers: 2,
  });
  ok('a fully onboarded traveller earns mandate autonomy', warm.autonomy === 'mandate');
  ok('and never plans a trip again', /never plan a trip again/.test(warm.note));
  eq('with nothing outstanding', warm.need.length, 0);
}

console.log(`\n${pass} passed${fail ? `, ${fail} FAILED` : ''}`);
if (fail) process.exit(1);
