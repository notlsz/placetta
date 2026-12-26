/* ==========================================================================
   claims.mjs — the money you are legally owed and never collected.

   We do not build rails for this money. Rails are somebody else's business
   and a licence we do not need. What nobody owns is the CLAIM: the fact
   that a specific traveller is owed a specific amount by a specific
   counterparty under a specific rule, with a deadline running against it.

   93% of travellers do not know the entitlement exists. Of those who do,
   only about half ever file, and a quarter to a third of valid claims are
   rejected on first pass. The money is not missing because it cannot move.
   It is missing because nobody assembles the claim, addresses it, files it
   before the limitation period expires, and argues the first rejection.

   So this module owns the claim end to end: it builds the filing packet,
   tracks the state, knows the deadline, and knows the standard rebuttal to
   the standard refusal. The cash lands in the traveller's own account, from
   the counterparty, on the counterparty's rails.
   ========================================================================== */

/** Where a claim is in its life. */
export const STATES = ['identified', 'documented', 'filed', 'rejected', 'escalated', 'paid', 'expired'];

/* Limitation periods for EU261, which are set by each member state's own
   civil law rather than by the regulation. Filing a day late is the single
   most common way a valid claim dies. */
const LIMITATION_YEARS = {
  GB: 6, IE: 6, FR: 5, ES: 5, BE: 1, DE: 3, AT: 3, IT: 2, NL: 2,
  PT: 3, PL: 1, SE: 3, DK: 3, FI: 3, NO: 3, CZ: 3, GR: 5, HU: 2,
  CH: 2, RO: 3, BG: 3, HR: 3, SK: 2, SI: 3, LT: 3, LV: 3, EE: 3, IS: 4,
};
const DEFAULT_LIMITATION_YEARS = 2;

/** US DOT refund timing: 7 business days on a credit card, 20 on cash. */
export const DOT_REFUND_DAYS = { card: 7, other: 20 };

export function limitationYears(country) {
  return LIMITATION_YEARS[String(country || '').toUpperCase()] ?? DEFAULT_LIMITATION_YEARS;
}

/** When this claim dies, and how long is left. */
export function deadline({ incidentAt, country, now = Date.now() }) {
  const years = limitationYears(country);
  const at = incidentAt + years * 365.25 * 864e5;
  const daysLeft = Math.floor((at - now) / 864e5);
  return {
    at,
    years,
    daysLeft,
    expired: daysLeft < 0,
    urgent: daysLeft >= 0 && daysLeft <= 60,
  };
}

/* The refusals airlines send first, and what answers each one. A third of
   valid claims die here because the traveller reads the refusal as final. */
const REBUTTALS = {
  extraordinary: {
    refusal: 'The airline cites an extraordinary circumstance.',
    answer: 'Technical faults inherent in normal operation are not extraordinary (Wallentin-Hermann, C-549/07), and the airline carries the burden of proving both the circumstance and that it took all reasonable measures. Ask for the specific cause and the evidence.',
  },
  reroute: {
    refusal: 'The airline says it re-routed you, so nothing is owed.',
    answer: 'Re-routing does not remove compensation. It reduces it by 50% only when arrival is within the Art. 7(2) window; outside that window the full amount stands.',
  },
  voucher: {
    refusal: 'The airline offers a voucher instead of cash.',
    answer: 'Compensation and refunds are payable in cash by default. A voucher requires your written agreement (Art. 7(3)); in the US, 14 CFR 259.5 requires refund to the original payment method.',
  },
  weather: {
    refusal: 'The airline blames weather without evidence.',
    answer: 'Weather is only extraordinary if it actually prevented this flight. Ask for the METAR/TAF for the window and note whether other carriers operated the same route.',
  },
  staffing: {
    refusal: 'The airline blames crew shortage or rostering.',
    answer: 'Crew scheduling is within the airline’s control and is not extraordinary. This is a compensable cause.',
  },
};

export function rebuttalFor(reason) {
  return REBUTTALS[reason] || null;
}

/**
 * Build the filing packet: who is liable, under what rule, for how much,
 * with what evidence, and by when. This is the artefact that does not exist
 * anywhere else in travel.
 */
export function buildClaim({
  bookingRef, incidentAt, country, counterparty, amount, currency,
  basis = [], evidence = [], passengers = 1, refundRight = false,
  dutyOfCare = false, now = Date.now(),
}) {
  const dl = deadline({ incidentAt, country, now });
  const missing = [];
  if (!counterparty) missing.push('the airline or property the claim is addressed to');
  if (!bookingRef) missing.push('your booking reference');
  if (!evidence.some((e) => /boarding|ticket|confirmation/i.test(e))) missing.push('a copy of the ticket or confirmation');

  return {
    bookingRef,
    counterparty: counterparty || null,
    amount: Math.round((amount || 0) * 100) / 100,
    currency: currency || 'EUR',
    passengers,
    state: missing.length ? 'identified' : 'documented',
    basis,
    evidence,
    missing,
    refundRight,
    dutyOfCare,
    deadline: dl,
    /* The claim reads as a demand, not a request. */
    demand: counterparty
      ? `${counterparty} is asked to pay ${Math.round((amount || 0) * 100) / 100} ${currency || 'EUR'} for ${passengers} passenger${passengers === 1 ? '' : 's'} on booking ${bookingRef}, under the rules cited below, within 14 days.`
      : null,
    nextStep: missing.length
      ? `Add ${missing[0]} and this is ready to file.`
      : dl.expired
        ? 'The limitation period has passed; this cannot be filed.'
        : `Ready to file. ${dl.daysLeft} days remain before the ${dl.years}-year limitation period expires.`,
  };
}

/**
 * Move a claim forward. Rejections are not the end: the standard refusals
 * have standard answers, and escalation is a real step with real bodies
 * behind it (national enforcement body in the EU, DOT in the US).
 */
export function advance(claim, event) {
  const c = { ...claim };
  switch (event.type) {
    case 'documented':
      c.state = 'documented';
      c.evidence = [...new Set([...(c.evidence || []), ...(event.evidence || [])])];
      c.missing = [];
      break;
    case 'filed':
      c.state = 'filed';
      c.filedAt = event.at ?? Date.now();
      c.reference = event.reference || null;
      break;
    case 'rejected': {
      c.state = 'rejected';
      c.rejectedReason = event.reason || 'unstated';
      const r = rebuttalFor(event.reason);
      c.rebuttal = r || null;
      c.nextStep = r
        ? `The refusal has a standard answer. ${r.answer}`
        : 'Ask the airline for the specific cause in writing; an unstated reason is not a defence.';
      break;
    }
    case 'escalated':
      c.state = 'escalated';
      c.escalatedTo = event.body || 'the national enforcement body';
      c.nextStep = `Escalated to ${c.escalatedTo}. They rule on the airline’s stated cause, at no cost to you.`;
      break;
    case 'paid':
      c.state = 'paid';
      c.paidAmount = event.amount ?? c.amount;
      c.paidAt = event.at ?? Date.now();
      c.nextStep = 'Collected. The money went from the counterparty straight to you.';
      break;
    case 'expired':
      c.state = 'expired';
      c.nextStep = 'The limitation period passed before this was filed.';
      break;
    default:
      break;
  }
  return c;
}

/** The ledger: what is owed, what has been collected, what is at risk. */
export function ledger(claims, now = Date.now()) {
  const open = claims.filter((c) => !['paid', 'expired'].includes(c.state));
  const owed = {};
  const collected = {};
  for (const c of claims) {
    const bucket = c.state === 'paid' ? collected : owed;
    if (c.state === 'expired') continue;
    bucket[c.currency] = Math.round(((bucket[c.currency] || 0) + (c.state === 'paid' ? c.paidAmount ?? c.amount : c.amount)) * 100) / 100;
  }
  const expiringSoon = open.filter((c) => c.deadline && !c.deadline.expired && c.deadline.daysLeft <= 60);
  return {
    owed,
    collected,
    openCount: open.length,
    expiringSoon: expiringSoon.length,
    /* The number that matters: money identified but not yet in their hands. */
    uncollected: owed,
    checkedAt: now,
  };
}
