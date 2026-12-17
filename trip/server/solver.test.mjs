/* ==========================================================================
   solver.test.mjs — the combinatorial core and the search economics.

   The solver is the one place where being wrong is invisible: a plausible,
   non-optimal itinerary looks exactly like an optimal one. So optimality,
   feasibility and the multi-origin arithmetic are all pinned here.
   ========================================================================== */

import { feasible, score, pareto, converge, solve, blocker, explain } from './solver.mjs';
import { tierOf, open, allow, ratio, economics, TIERS, SUPPLIER_LIMITS } from './ltb.mjs';

let pass = 0, fail = 0;
const g = (n) => console.log(`\n${n}`);
const ok = (n, c) => { if (c) { pass++; console.log(`  ok   ${n}`); } else { fail++; console.log(`  FAIL ${n}`); } };
const eq = (n, a, b) => ok(`${n} (${JSON.stringify(a)} === ${JSON.stringify(b)})`, JSON.stringify(a) === JSON.stringify(b));

/* The brief's own example, made concrete: four people, three origins,
   somewhere warm in Europe, eight days in October, under $1,400 each
   all-in, walkable, one person cannot do stairs. */
const SPEC = {
  origins: [
    { traveller: 'A', fromId: 'SFO' },
    { traveller: 'B', fromId: 'SFO' },
    { traveller: 'C', fromId: 'AUS' },
    { traveller: 'D', fromId: 'LHR' },
  ],
  nights: 8,
  budgetPerPerson: 1400,
  mustHave: ['step-free'],
  weights: { price: 3, warmth: 2, walkable: 2, rating: 1, fairness: 1, travelTime: 1 },
  perRoom: 2,
};

const INV = {
  destinations: [
    { id: 'lis', name: 'Lisbon', avgHighC: 23, has: [] },
    { id: 'bcn', name: 'Barcelona', avgHighC: 24, has: [] },
    { id: 'ath', name: 'Athens', avgHighC: 25, has: [] },
    { id: 'osl', name: 'Oslo', avgHighC: 9, has: [] },
  ],
  fares: {
    lis: { SFO: { price: 620, hours: 13 }, AUS: { price: 700, hours: 12 }, LHR: { price: 90, hours: 2.5 } },
    bcn: { SFO: { price: 700, hours: 13.5 }, AUS: { price: 780, hours: 12.5 }, LHR: { price: 110, hours: 2 } },
    ath: { SFO: { price: 900, hours: 15 }, AUS: { price: 950, hours: 14 }, LHR: { price: 180, hours: 3.5 } },
    osl: { SFO: { price: 640, hours: 11 }, AUS: { price: 720, hours: 11 }, LHR: { price: 80, hours: 2 } },
  },
  stays: {
    lis: [
      { id: 'l1', name: 'Baixa Rooms', nightly: 120, rating: 8.6, walkScore: 96, has: ['step-free'] },
      { id: 'l2', name: 'Hillside Guesthouse', nightly: 80, rating: 8.9, walkScore: 72, has: [] },
    ],
    bcn: [{ id: 'b1', name: 'Eixample Suites', nightly: 150, rating: 8.8, walkScore: 94, has: ['step-free'] }],
    ath: [{ id: 'a1', name: 'Plaka House', nightly: 110, rating: 8.4, walkScore: 90, has: ['step-free'] }],
    osl: [{ id: 'o1', name: 'Fjord Lodge', nightly: 130, rating: 8.7, walkScore: 88, has: ['step-free'] }],
  },
};

g('multi-origin convergence');
{
  const c = converge(SPEC.origins, INV.fares, 'lis');
  eq('every fare is summed, not averaged', c.airTotal, 620 + 620 + 700 + 90);
  eq('total air time across the group', c.totalTravelHours, 40.5);
  eq('the worst single journey is what hurts', c.worstLegHours, 13);
  ok('fairness falls when one person flies far longer', c.fairness < 0.3);

  const even = converge([{ fromId: 'SFO' }, { fromId: 'AUS' }], { x: { SFO: { price: 100, hours: 5 }, AUS: { price: 100, hours: 5 } } }, 'x');
  eq('and is 1 when everyone flies the same', even.fairness, 1);

  const missing = converge(SPEC.origins, INV.fares, 'nowhere');
  ok('a destination someone cannot reach is not a candidate at all', missing === null);
}

g('hard constraints');
{
  const over = feasible({ perPerson: 1600, nights: 8, has: ['step-free'] }, SPEC);
  ok('over budget fails', !over.ok);
  ok('and says by how much', /1600/.test(over.fails[0]));

  const stairs = feasible({ perPerson: 900, nights: 8, has: [] }, SPEC);
  ok('a place someone cannot enter fails', !stairs.ok);
  ok('naming the requirement', /step-free/.test(stairs.fails[0]));

  const wrongLen = feasible({ perPerson: 900, nights: 5, has: ['step-free'] }, SPEC);
  ok('the wrong trip length fails', !wrongLen.ok);

  const good = feasible({ perPerson: 900, nights: 8, has: ['step-free'] }, SPEC);
  ok('and a legal option passes', good.ok);
}

g('the solve');
{
  const out = solve(SPEC, INV);
  ok('it enumerated every destination-by-property combination', out.considered === 5);
  ok('and found workable trips', out.feasible > 0);

  const names = out.ranked.map((r) => r.destination);
  ok('Oslo is never chosen for "somewhere warm"', out.best.destination !== 'Oslo');
  ok('the accessible Lisbon room beats the cheaper one with stairs',
    !out.ranked.some((r) => r.stay === 'Hillside Guesthouse'));

  ok('the winner is inside the ceiling', out.best.perPerson <= 1400);
  ok('and carries its own reasoning', out.best.why.length >= 3);
  ok('with price weighted heaviest, as asked', out.best.why[0].key === 'price' || out.best.why.some((p) => p.key === 'price' && p.weight === 3));

  // The optimum is checkable by hand: Lisbon + Baixa Rooms.
  eq('the best trip is the one arithmetic says it is', `${out.best.destination}/${out.best.stay}`, 'Lisbon/Baixa Rooms');
  eq('at the price arithmetic says', out.best.perPerson, Math.round((2030 + 120 * 8 * 2) / 4));

  ok('every ranked option is genuinely feasible', out.ranked.every((r) => r.feasible));
  ok('and the frontier is a real subset of choices', out.frontier.length > 0 && out.frontier.length <= out.ranked.length);
  ok('an explanation reads as English, not as a score dump', /per person all-in/.test(explain(out.best)));
  ok('and names the convergence for a group', /converges on/.test(explain(out.best)));
}

g('the Pareto frontier');
{
  const set = [
    { id: 'a', perPerson: 900, totalTravelHours: 40 },
    { id: 'b', perPerson: 1100, totalTravelHours: 30 },
    { id: 'c', perPerson: 1200, totalTravelHours: 45 },   // worse on both than a
  ];
  const f = pareto(set).map((x) => x.id);
  ok('cheap-but-long survives', f.includes('a'));
  ok('costly-but-quick survives', f.includes('b'));
  ok('the option beaten on every axis is dropped', !f.includes('c'));
}

g('when nothing fits');
{
  const tight = { ...SPEC, budgetPerPerson: 300 };
  const out = solve(tight, INV);
  eq('it returns no false options', out.feasible, 0);
  ok('but never an empty shrug', out.blocker !== null);
  eq('it names the binding constraint', out.blocker.reason, 'the budget');
  ok('and the exact number that would clear it', out.blocker.cheapestPerPerson > 300);
  ok('as one concrete change', /Raising the ceiling/.test(out.blocker.suggestion));
}

g('scoring is explainable');
{
  const s = score({ perPerson: 700, rating: 9, walkScore: 90, avgHighC: 24, totalTravelHours: 12, fairness: 0.9, travellers: 4 }, SPEC);
  ok('a score comes out of the weights', s.total > 0 && s.total <= 1);
  ok('every contribution is itemised', s.parts.length >= 5);
  ok('sorted by what actually moved the ranking', s.parts[0].points >= s.parts[s.parts.length - 1].points);
  ok('and each carries a human label', s.parts.every((p) => typeof p.label === 'string' && p.label.length));
}

/* ------------------------------------------------------------------- LTB */
g('who gets the expensive search');
{
  eq('a stranger is anonymous', tierOf({}), 'anonymous');
  eq('someone poking around is engaged', tierOf({ searchCount: 5 }), 'engaged');
  eq('a ceiling, a card and a mandate makes them committed',
    tierOf({ mandate: true, paymentOnFile: true, ceiling: 4200 }), 'committed');
  ok('a mandate without a card is not committed',
    tierOf({ mandate: true, ceiling: 4200 }) !== 'committed');

  ok('the committed budget is orders above the anonymous one',
    TIERS.committed.searchBudget / TIERS.anonymous.searchBudget > 50);
  ok('and only they get live re-pricing', TIERS.committed.liveRepricing && !TIERS.anonymous.liveRepricing);
}

g('the governor');
{
  const b = open({});
  const first = allow(b, { kind: 'search', live: true });
  ok('a browser asking for live pricing is served from cache instead', first.go && !first.live);
  ok('and told what would unlock it', /ceiling and a card/.test(first.note));

  const c = open({ mandate: true, paymentOnFile: true, ceiling: 4200 });
  const live = allow(c, { kind: 'search', live: true });
  ok('a committed traveller gets the live call', live.go && live.live);
  ok('and it is costed', c.spendUsd > 0);

  // Exhaust the anonymous budget.
  const d = open({});
  for (let i = 0; i < TIERS.anonymous.searchBudget; i++) allow(d, { kind: 'search' });
  const over = allow(d, { kind: 'search' });
  ok('past the budget it stops rather than quietly overspending', !over.go);
  eq('and says why', over.reason, 'budget-spent');

  const rp = allow(d, { kind: 'reprice', finalist: true, live: true });
  ok('but a finalist is ALWAYS re-priced live, budget or not', rp.go && rp.live);
  ok('because a stale price at checkout is the failure this exists to stop', /re-priced live/.test(rp.note));
}

g('the ratio that decides survival');
{
  const healthy = ratio({ searches: 5000, bookings: 20 });
  eq('250:1 is well inside the supplier limit', healthy.ratio, 250);
  ok('and is reported as healthy', healthy.healthy);
  ok('with the incumbent contrast named', /incumbent/.test(healthy.note));

  const bad = ratio({ searches: 400000, bookings: 20 });
  ok('20,000:1 is not healthy', !bad.healthy);
  ok('and the excess is costed in real dollars', bad.excessCostUsd > 0);
  ok('with the fix stated', /re-price only finalists/.test(bad.note));

  const none = ratio({ searches: 100, bookings: 0 });
  ok('no bookings means no ratio, not a divide by zero', none.ratio === null && !none.healthy);
  ok(`the supplier limit is theirs, not invented`, SUPPLIER_LIMITS.duffel.ratio === 1500);
}

g('the economics');
{
  const good = economics({ searchesPerBooking: 5, costPerSearch: 0.005, grossPerBooking: 600 });
  ok('at 5:1 search is a rounding error', /rounding error/.test(good.verdict));
  ok('and the margin survives', good.netPerBooking > 599);

  const bad = economics({ searchesPerBooking: 40000, costPerSearch: 0.005, grossPerBooking: 600 });
  ok('at 40,000:1 it eats the margin', /eating the margin/.test(bad.verdict));
  ok('which is why an incumbent cannot run this search', bad.searchCostShare > 0.05);
}

console.log(`\n${pass} passed${fail ? `, ${fail} FAILED` : ''}`);
if (fail) process.exit(1);
