/* ==========================================================================
   guardian.mjs — the agent that owns a trip after the money moves.

   Every travel product on earth competes for the twenty minutes before you
   book, then abandons you for the six months after. That is backwards: the
   acute pain is all post-booking. A quarter of US flights were disrupted
   last year, and when they break, rebooking capacity is human headcount
   that cannot flex when two hundred people need it at once.

   So this is not a chatbot. It is a runtime: one persistent agent per
   booking that watches, detects the break, prices the alternatives, and has
   the plan ready before the traveller has finished reading the delay text.

   The permission boundary is absolute, and matches the platform's law: the
   Guardian may WATCH, RE-PRICE, PREPARE and DOCUMENT. It may never move
   money. Anything that spends or refunds is proposed, and executed only on
   the traveller's tap.
   ========================================================================== */

import {
  flightEntitlement, deniedBoardingEntitlement, walkedGuestEntitlement,
  summarise, haversineKm,
} from './entitlements.mjs';
import { buildClaim } from './claims.mjs';

/** What the Guardian may do unattended. */
export const AUTONOMY = {
  watch: true,       // poll the supplier and re-price against live inventory
  reprice: true,     // re-shop the same room or route
  prepare: true,     // build a concrete alternative, ready to accept
  document: true,    // assemble a claim and its evidence
  hold: false,       // holding inventory costs money, so ask first
  book: false,       // never
  refund: false,     // never
  pay: false,        // never
};

export const SEVERITY = { none: 0, watch: 1, degraded: 2, broken: 3 };

/**
 * Decide what state a booking is in, from facts we can actually observe.
 * Returns a verdict rather than acting, so it stays testable in isolation.
 */
export function assess(booking, observed = {}) {
  const now = observed.now ?? Date.now();
  const findings = [];
  let severity = SEVERITY.none;
  const bump = (s) => { severity = Math.max(severity, s); };

  if (!booking || booking.status === 'cancelled') {
    return { severity: SEVERITY.none, findings: [], state: 'inactive', daysOut: null };
  }

  // 1. The supplier no longer recognises a booking we were paid for. This is
  //    the pattern that ends with a guest walked at midnight in a city they
  //    do not know.
  if (observed.supplierStatus === 'missing') {
    bump(SEVERITY.broken);
    findings.push({
      kind: 'vanished',
      title: 'The supplier cannot find this reservation',
      detail: 'We hold your payment and your confirmation, but the supplier is no longer returning this booking.',
    });
  } else if (observed.supplierStatus === 'cancelled') {
    bump(SEVERITY.broken);
    findings.push({
      kind: 'cancelled',
      title: 'The supplier cancelled this booking',
      detail: 'It was cancelled on the supplier side, not by you.',
    });
  }

  // 2. The flight is late, or gone.
  const d = observed.flight || {};
  if (d.cancelled) {
    bump(SEVERITY.broken);
    findings.push({
      kind: 'flight-cancelled',
      title: 'Your flight is cancelled',
      detail: d.reason || 'The airline has cancelled this flight.',
    });
  } else if ((d.delayHours || 0) >= 2) {
    bump(d.delayHours >= 4 ? SEVERITY.broken : SEVERITY.degraded);
    findings.push({
      kind: 'flight-delayed',
      title: `Delayed ${d.delayHours}h`,
      detail: d.reason || 'The airline has pushed the departure.',
    });
  }

  // 3. A separate-ticket connection that no longer connects. Nobody owns
  //    this risk today: the itinerary was assembled to win on price, and
  //    the two airlines treat each other as strangers.
  if (booking.selfTransfer && (d.delayHours || 0) > 0) {
    const left = (booking.connectionMinutes || 0) - d.delayHours * 60;
    if (left < 45) {
      bump(SEVERITY.broken);
      findings.push({
        kind: 'connection-at-risk',
        title: left <= 0 ? 'You will miss your connection' : `Only ${left} minutes to connect`,
        detail: 'These are separate tickets, so the onward airline records a no-show and the ticket becomes worthless. This is the failure with nothing standing behind it.',
      });
    }
  }

  // 4. The price of what you already bought has fallen.
  if (observed.repricedTotal != null && booking.total > 0) {
    const drop = Math.round((booking.total - observed.repricedTotal) * 100) / 100;
    if (drop >= 2) {
      bump(Math.max(severity, SEVERITY.watch));
      findings.push({
        kind: 'price-drop',
        title: `The same booking costs ${drop} less now`,
        detail: 'You paid more than today’s price for the identical room and dates.',
        amount: drop,
      });
    }
  }

  // 5. Documents, checked against this traveller's own route and dates
  //    rather than a generic disclaimer nobody reads.
  const dep = booking.startDate ? Date.parse(booking.startDate) : null;
  if (dep && observed.passportExpiry && observed.requiresMonthsValid) {
    const needed = observed.requiresMonthsValid * 30 * 864e5;
    if (Date.parse(observed.passportExpiry) - dep < needed) {
      bump(SEVERITY.broken);
      findings.push({
        kind: 'document',
        title: `Passport is short of the ${observed.requiresMonthsValid}-month rule`,
        detail: 'The destination requires validity beyond your travel dates. On these facts you would be refused a boarding pass at the counter, with no refund and no compensation.',
      });
    }
  }

  const daysOut = dep ? Math.floor((dep - now) / 864e5) : null;
  return {
    severity,
    findings,
    state: severity >= SEVERITY.broken ? 'broken' : severity ? 'watching' : 'ok',
    daysOut,
  };
}

/**
 * Turn a verdict into a plan: what to do, what is already prepared, and what
 * it costs. Nothing here executes.
 */
export function plan(booking, verdict, options = {}) {
  const steps = [];
  const alts = options.alternatives || [];
  const kinds = new Set(verdict.findings.map((f) => f.kind));

  if (kinds.has('flight-cancelled') || kinds.has('connection-at-risk')) {
    const best = alts[0];
    steps.push({
      key: 'rebook',
      title: best ? `A seat is ready on ${best.label}` : 'Finding you a seat',
      detail: best
        ? `${best.label} departs ${best.departs}, arriving ${best.arrives}. ${best.priceDelta > 0 ? `${best.priceDelta} more than you paid.` : 'At or below what you paid.'}`
        : 'Searching every carrier we can reach, not only the one that cancelled you.',
      action: best ? { label: 'Take this flight', href: best.href } : null,
      needsApproval: true,
    });
  }

  if (kinds.has('vanished') || kinds.has('cancelled')) {
    const best = alts[0];
    steps.push({
      key: 'replace-stay',
      title: best ? `Replacement room found: ${best.label}` : 'Finding a replacement room',
      detail: best
        ? `${best.label}, ${best.distance || 'nearby'}. ${best.priceDelta > 0 ? `${best.priceDelta} above what you paid, recoverable from the supplier.` : 'At or below what you paid.'}`
        : 'Re-shopping the same dates around your original property.',
      action: best ? { label: 'Take this room', href: best.href } : null,
      needsApproval: true,
    });
  }

  if (kinds.has('price-drop')) {
    const f = verdict.findings.find((x) => x.kind === 'price-drop');
    steps.push({
      key: 'price-drop',
      title: `Claim back ${f.amount}`,
      detail: 'The price fell after you booked. We return the difference instead of keeping it.',
      action: { label: 'Return the difference', href: '#/trips' },
      needsApproval: false,
    });
  }

  if (kinds.has('document')) {
    steps.push({
      key: 'document',
      title: 'Fix the document problem before you travel',
      detail: 'Renew, or change the dates, now. This is the one failure that cannot be repaired at the airport.',
      action: { label: 'See your options', href: '#/trips' },
      needsApproval: true,
    });
  }

  return { steps, autonomy: AUTONOMY };
}

/** Everything owed on this booking, with the rule behind each line. */
export function claims(booking, observed = {}) {
  const out = [];
  const d = observed.flight || {};

  if (booking.kind === 'flight' && (d.cancelled || (d.delayHours || 0) >= 2)) {
    const distanceKm = observed.distanceKm ?? haversineKm(observed.fromCoords, observed.toCoords);
    out.push(flightEntitlement({
      distanceKm: distanceKm ?? 1500,
      delayHours: d.delayHours || 0,
      cancelled: !!d.cancelled,
      noticeDays: d.noticeDays ?? null,
      cause: d.cause || 'airline',
      passengers: booking.passengers || 1,
      jurisdiction: observed.jurisdiction || 'eu',
      fareTotal: booking.total || 0,
      rerouted: !!observed.rerouted,
    }));
  }

  if (observed.deniedBoarding) {
    out.push(deniedBoardingEntitlement({
      fareOneWay: observed.deniedBoarding.fareOneWay ?? (booking.total || 0) / 2,
      arrivalDelayHours: observed.deniedBoarding.arrivalDelayHours || 0,
      domestic: observed.deniedBoarding.domestic !== false,
    }));
  }

  if (observed.walked) {
    out.push(walkedGuestEntitlement({
      paidTotal: booking.total || 0,
      replacementTotal: observed.walked.replacementTotal || 0,
      nights: observed.walked.nights || 1,
    }));
  }

  return summarise(out);
}

/**
 * One booking, fully assessed: state, plan, money owed, and the claim that
 * collects it.
 *
 * We do not move this money. The entitlement is owed by the airline or the
 * property, and it lands in the traveller's own account on the
 * counterparty's rails. What has never existed is the claim itself: named
 * counterparty, cited rule, assembled evidence, and a limitation clock. So
 * that is what we own.
 */
export function guard(booking, observed = {}) {
  const verdict = assess(booking, observed);
  const owed = claims(booking, observed);
  const now = observed.now ?? Date.now();

  const filings = Object.entries(owed.totals || {}).map(([currency, amount]) => buildClaim({
    bookingRef: booking.ref,
    incidentAt: observed.incidentAt ?? (booking.startDate ? Date.parse(booking.startDate) : now),
    country: observed.country || null,
    counterparty: observed.counterparty || booking.carrier || booking.supplierName || null,
    amount,
    currency,
    passengers: booking.passengers || 1,
    basis: owed.basis,
    evidence: observed.evidence || (booking.ref ? ['Booking confirmation'] : []),
    refundRight: owed.refundRight,
    dutyOfCare: owed.dutyOfCare,
    now,
  }));

  return {
    ref: booking.ref,
    state: verdict.state,
    severity: verdict.severity,
    daysOut: verdict.daysOut,
    findings: verdict.findings,
    plan: plan(booking, verdict, observed),
    owed,
    filings,
    checkedAt: now,
  };
}
