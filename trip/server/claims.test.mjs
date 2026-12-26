/* ==========================================================================
   claims.test.mjs — the claim ledger.

   A claim shown to a traveller is a promise about their money. Deadlines,
   counterparties and rebuttals are pinned here because a claim filed a day
   late is worth exactly nothing.
   ========================================================================== */

import { STATES, limitationYears, deadline, buildClaim, advance, ledger, rebuttalFor, DOT_REFUND_DAYS } from './claims.mjs';

let pass = 0, fail = 0;
const g = (n) => console.log(`\n${n}`);
const ok = (n, c) => { if (c) { pass++; console.log(`  ok   ${n}`); } else { fail++; console.log(`  FAIL ${n}`); } };
const eq = (n, a, b) => ok(`${n} (${JSON.stringify(a)} === ${JSON.stringify(b)})`, JSON.stringify(a) === JSON.stringify(b));

const DAY = 864e5;
const NOW = Date.parse('2026-09-01');

g('limitation periods');
{
  eq('the UK allows six years', limitationYears('GB'), 6);
  eq('Germany three', limitationYears('DE'), 3);
  eq('Belgium only one', limitationYears('BE'), 1);
  eq('an unknown country falls back to two, never to forever', limitationYears('ZZ'), 2);
  eq('and a missing country too', limitationYears(null), 2);
}

g('deadlines');
{
  const fresh = deadline({ incidentAt: NOW - 30 * DAY, country: 'DE', now: NOW });
  ok('a month-old German claim is alive', !fresh.expired);
  ok('and not yet urgent', !fresh.urgent);

  const soon = deadline({ incidentAt: NOW - (365 * 3 - 20) * DAY, country: 'DE', now: NOW });
  ok('twenty days from the German limit is urgent', soon.urgent);
  ok('and still filable', !soon.expired);

  const dead = deadline({ incidentAt: NOW - 400 * DAY, country: 'BE', now: NOW });
  ok('a 400-day-old Belgian claim has expired', dead.expired);
  ok('and reports negative days left rather than pretending', dead.daysLeft < 0);
}

g('building the claim');
{
  const c = buildClaim({
    bookingRef: 'TBT-77', incidentAt: NOW - 10 * DAY, country: 'DE',
    counterparty: 'Lufthansa', amount: 800, currency: 'EUR', passengers: 2,
    basis: ['EU261 Art. 7'], evidence: ['Booking confirmation', 'Boarding pass'],
    refundRight: true, now: NOW,
  });
  eq('a complete claim is documented, not merely identified', c.state, 'documented');
  eq('the amount carries', c.amount, 800);
  ok('the demand names the counterparty, the money and the booking',
    /Lufthansa/.test(c.demand) && /800 EUR/.test(c.demand) && /TBT-77/.test(c.demand));
  ok('it demands rather than requests', /is asked to pay/.test(c.demand) && /within 14 days/.test(c.demand));
  ok('and says how long is left', /days remain/.test(c.nextStep));

  const bare = buildClaim({ bookingRef: 'TBT-78', incidentAt: NOW, country: 'FR', amount: 250, currency: 'EUR', now: NOW });
  eq('without a counterparty it is only identified', bare.state, 'identified');
  ok('and names exactly what is missing', bare.missing.length >= 2);
  ok('with no demand it cannot honour', bare.demand === null);
  ok('and tells the traveller the one next thing', /Add /.test(bare.nextStep));

  const late = buildClaim({
    bookingRef: 'TBT-79', incidentAt: NOW - 800 * DAY, country: 'BE',
    counterparty: 'Brussels Airlines', amount: 250, currency: 'EUR',
    evidence: ['Booking confirmation'], now: NOW,
  });
  ok('an expired claim says so plainly rather than inviting a filing', /limitation period has passed/.test(late.nextStep));
}

g('rebuttals to the standard refusals');
{
  ok('extraordinary circumstance has an answer', /Wallentin-Hermann/.test(rebuttalFor('extraordinary').answer));
  ok('so does the voucher substitution', /cash/.test(rebuttalFor('voucher').answer));
  ok('and crew shortage is named as within the airline’s control', /control/.test(rebuttalFor('staffing').answer));
  ok('an unknown reason returns nothing rather than inventing law', rebuttalFor('nonsense') === null);
}

g('the lifecycle');
{
  let c = buildClaim({
    bookingRef: 'TBT-80', incidentAt: NOW - 5 * DAY, country: 'GB',
    counterparty: 'British Airways', amount: 520, currency: 'GBP',
    evidence: ['Booking confirmation'], now: NOW,
  });
  c = advance(c, { type: 'filed', at: NOW, reference: 'BA-CLAIM-1' });
  eq('filing records the reference', c.reference, 'BA-CLAIM-1');
  eq('and the state', c.state, 'filed');

  c = advance(c, { type: 'rejected', reason: 'extraordinary' });
  eq('a rejection is recorded, not swallowed', c.state, 'rejected');
  ok('and comes with the standard answer attached', /burden of proving/.test(c.rebuttal.answer));
  ok('and a next step that keeps the claim alive', /standard answer/.test(c.nextStep));

  c = advance(c, { type: 'escalated', body: 'the UK CAA' });
  eq('escalation is a real step', c.state, 'escalated');
  ok('to a named body, free to the traveller', /UK CAA/.test(c.escalatedTo) && /no cost/.test(c.nextStep));

  c = advance(c, { type: 'paid', amount: 520, at: NOW });
  eq('and collection closes it', c.state, 'paid');
  ok('with the money going counterparty to traveller, not through us',
    /straight to you/.test(c.nextStep));

  const unstated = advance(buildClaim({ bookingRef: 'X', incidentAt: NOW, country: 'FR', counterparty: 'AF', amount: 250, currency: 'EUR', evidence: ['ticket'], now: NOW }), { type: 'rejected', reason: 'unstated' });
  ok('an unstated refusal is challenged rather than accepted', /not a defence/.test(unstated.nextStep));
}

g('the ledger');
{
  const base = { deadline: { expired: false, daysLeft: 300 } };
  const l = ledger([
    { ...base, state: 'documented', amount: 400, currency: 'EUR' },
    { ...base, state: 'filed', amount: 250, currency: 'EUR' },
    { ...base, state: 'paid', amount: 600, paidAmount: 600, currency: 'EUR' },
    { ...base, state: 'expired', amount: 999, currency: 'EUR' },
    { ...base, state: 'documented', amount: 120, currency: 'USD' },
  ], NOW);
  eq('uncollected money is the headline number', l.uncollected, { EUR: 650, USD: 120 });
  eq('collected is tracked separately', l.collected, { EUR: 600 });
  eq('expired money is counted in neither', l.owed.EUR, 650);
  eq('open claims are counted', l.openCount, 3);

  const urgent = ledger([
    { state: 'documented', amount: 400, currency: 'EUR', deadline: { expired: false, daysLeft: 12 } },
    { state: 'documented', amount: 400, currency: 'EUR', deadline: { expired: false, daysLeft: 300 } },
  ], NOW);
  eq('claims about to expire are surfaced', urgent.expiringSoon, 1);
}

g('shape');
{
  ok('every state a claim can hold is declared', STATES.length === 7);
  eq('DOT card refunds are seven business days', DOT_REFUND_DAYS.card, 7);
}

console.log(`\n${pass} passed${fail ? `, ${fail} FAILED` : ''}`);
if (fail) process.exit(1);
