/* ==========================================================================
   ltb.mjs — the look-to-book governor.

   This is the asymmetry, made executable.

   An incumbent serves roughly a hundred visitors per two or three bookings.
   Every design decision follows from that ratio: cached prices, because you
   cannot run live searches for ninety-seven people who will never buy;
   sponsored placement, because impressions are the only way to monetise
   them; twelve filters and an endless page, because pushing the work onto
   the traveller costs nothing.

   Serving committed buyers only — ceiling set, card authorised, mandate
   given — collapses that ratio. The same money per traveller then buys
   exhaustive enumeration and live re-pricing instead of a cached page.
   Booking.com cannot spend fifteen dollars searching for one person.
   We can, because we are not carrying the ninety-seven.

   But suppliers meter this. Duffel bills excess searches beyond a 1,500:1
   search-to-book ratio; Booking.com's Demand API auto-disables partners who
   hammer it. An agent that fires four hundred calls to "explore options"
   loses its rate limits within a quarter. Most AI travel demos are
   economically impossible at scale for exactly this reason and nobody finds
   out until month nine.

   So the budget is generous per committed traveller and stingy per browser,
   and it is enforced here rather than hoped for.
   ========================================================================== */

/* Real published supplier limits, so the ceiling is theirs, not invented. */
export const SUPPLIER_LIMITS = {
  duffel: { ratio: 1500, excessFeeUsd: 0.005, note: 'Duffel bills $0.005 per search beyond a 1,500:1 search-to-book ratio.' },
  booking: { ratio: null, note: 'Booking.com Demand API auto-disables partners for excessive connections.' },
  liteapi: { ratio: null, note: 'Commission model; keep static content cached and never poll pricing endpoints.' },
};

/**
 * Intent tiers. The whole model rests on spending nothing on browsers and
 * spending properly on the committed.
 */
export const TIERS = {
  anonymous: { searchBudget: 6, liveRepricing: false, solverBreadth: 12, maxSpendUsd: 0.05 },
  engaged:   { searchBudget: 25, liveRepricing: false, solverBreadth: 60, maxSpendUsd: 0.5 },
  committed: { searchBudget: 400, liveRepricing: true, solverBreadth: 4000, maxSpendUsd: 15 },
};

/**
 * What tier is this traveller? Committed means they have actually put
 * something at stake: a ceiling, a card, a mandate.
 */
export function tierOf(session = {}) {
  if (session.mandate && session.paymentOnFile && session.ceiling > 0) return 'committed';
  if (session.searchCount > 2 || session.saved > 0 || session.signedIn) return 'engaged';
  return 'anonymous';
}

/** A fresh budget for one session. */
export function open(session = {}) {
  const tier = tierOf(session);
  const t = TIERS[tier];
  return {
    tier,
    ...t,
    used: 0,
    liveUsed: 0,
    cacheHits: 0,
    spendUsd: 0,
    bookings: 0,
    denied: [],
  };
}

/**
 * The gate. Every supplier call asks first, and is told plainly whether to
 * go live, serve from cache, or not run at all.
 */
export function allow(budget, request = {}) {
  const { kind = 'search', live = false, supplier = 'duffel', finalist = false } = request;

  // Re-pricing a finalist is never optional: showing a stale price at the
  // moment of booking is the failure this whole system exists to avoid.
  if (kind === 'reprice' && finalist) {
    budget.used++; budget.liveUsed++;
    budget.spendUsd = round(budget.spendUsd + costOf(supplier, 1));
    return { go: true, live: true, reason: 'finalist-reprice', note: 'A price shown at checkout is always re-priced live.' };
  }

  if (budget.used >= budget.searchBudget) {
    budget.denied.push(kind);
    return { go: false, live: false, reason: 'budget-spent', note: cacheAdvice(budget) };
  }

  if (live && !budget.liveRepricing) {
    budget.used++; budget.cacheHits++;
    return { go: true, live: false, reason: 'tier-cached', note: `A ${budget.tier} session is served from cache. Live pricing opens once there is a ceiling and a card.` };
  }

  budget.used++;
  if (live) {
    budget.liveUsed++;
    budget.spendUsd = round(budget.spendUsd + costOf(supplier, 1));
  } else {
    budget.cacheHits++;
  }

  if (budget.spendUsd > budget.maxSpendUsd) {
    budget.denied.push('spend-cap');
    return { go: false, live: false, reason: 'spend-cap', note: `This session has spent ${budget.spendUsd} of its ${budget.maxSpendUsd} search budget.` };
  }

  return { go: true, live, reason: 'within-budget', note: null };
}

function costOf(supplier, n) {
  const lim = SUPPLIER_LIMITS[supplier];
  return lim?.excessFeeUsd ? lim.excessFeeUsd * n : 0.003 * n;
}
const round = (n) => Math.round(n * 1000) / 1000;

function cacheAdvice(budget) {
  return budget.tier === 'committed'
    ? 'This search has been exhaustive. Narrow the constraints rather than widening them.'
    : 'Set a ceiling and add a card, and the search goes live and exhaustive instead of cached.';
}

/**
 * The number that decides whether the business survives contact with the
 * suppliers. Report it honestly, including when it is bad.
 */
export function ratio(stats = {}) {
  const searches = stats.searches || 0;
  const bookings = stats.bookings || 0;
  if (!bookings) {
    return { ratio: null, searches, bookings, healthy: false, note: 'No bookings yet, so there is no ratio to judge.' };
  }
  const r = Math.round((searches / bookings) * 10) / 10;
  const limit = SUPPLIER_LIMITS.duffel.ratio;
  const excess = Math.max(0, searches - bookings * limit);
  return {
    ratio: r,
    searches,
    bookings,
    healthy: r <= limit,
    excessSearches: excess,
    excessCostUsd: round(excess * SUPPLIER_LIMITS.duffel.excessFeeUsd),
    headroom: Math.max(0, limit - r),
    note: r <= limit
      ? `${r}:1 against a ${limit}:1 supplier limit. An incumbent runs near 40:1 across all traffic because it carries browsers; we do not.`
      : `${r}:1 is past the ${limit}:1 limit. Cache harder, search sparsely, and re-price only finalists.`,
  };
}

/**
 * The economics, per traveller, at a given ratio. This is the argument, in
 * numbers: what the budget buys us and why they cannot follow.
 */
export function economics({ searchesPerBooking, costPerSearch = 0.005, grossPerBooking = 600 }) {
  const searchCost = round(searchesPerBooking * costPerSearch);
  return {
    searchesPerBooking,
    searchCost,
    grossPerBooking,
    netPerBooking: round(grossPerBooking - searchCost),
    searchCostShare: round(searchCost / grossPerBooking),
    /* An incumbent's constraint is not compute, it is that ninety-seven
       people in a hundred never buy. */
    verdict: searchCost / grossPerBooking < 0.05
      ? 'Search is a rounding error against the margin, so it can be exhaustive.'
      : 'Search is eating the margin. Cache more and re-price only finalists.',
  };
}
