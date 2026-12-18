/* ==========================================================================
   mandate.mjs — the instruction with a ceiling, and the free-look window
   that makes acting on it survivable.

   Every incumbent runs the same funnel: roughly a hundred visitors, two or
   three bookings. Every design decision follows from that ratio. Cached
   prices, because you cannot afford live searches for ninety-seven people
   who will never buy. Sponsored placement, because impressions are the only
   way to monetise them. Twelve filters and an endless results page, because
   the system does not know which option is right and making you do that
   work costs nothing. They are decision-deferral machines, and that is the
   revenue model rather than a bug.

   A mandate inverts the economics. If only committed buyers are accepted —
   ceiling set, card authorised, intent verified — look-to-book collapses,
   conversion goes up, and the budget per traveller buys live re-pricing and
   exhaustive search instead of a cached results page.

   THE CONSENT MECHANISM IS REVERSIBILITY, NOT APPROVAL.
   Autonomy is only safe where the booking can be undone for free. US DOT
   14 CFR 259.5(b)(4) gives 24 hours of penalty-free cancellation on flights
   booked at least seven days out; free-cancel hotel rates are everywhere.
   So the agent executes into reversible inventory only, then says: done,
   this much, free to cancel until Thursday. The burden moves from approve
   beforehand to undo if wrong — the Amazon 1-Click move, and the only way
   an impossible trust ask becomes an easy one.

   Where nothing reversible exists, this module refuses to act and asks.
   ========================================================================== */

const HOUR = 36e5;
const DAY = 864e5;

/** DOT's rule: 24 hours to cancel, if you booked 7+ days before departure. */
export const DOT_FREE_LOOK_HOURS = 24;
export const DOT_MIN_DAYS_AHEAD = 7;

/** Below this, a "free-look" is too short to be a real chance to object. */
export const MIN_USEFUL_FREE_LOOK_HOURS = 12;

/**
 * A mandate: one instruction, one ceiling, and the limits it must respect.
 * `standing` mandates stay open and fire when the condition is met, which is
 * the real unlock: "book me Japan whenever business drops under $2,400."
 */
export function defineMandate({
  id, text, scope = 'trip', ceiling, currency = 'USD',
  window = null, mustHave = [], standing = false, createdAt = Date.now(),
}) {
  const problems = [];
  if (!(ceiling > 0)) problems.push('a ceiling, so the agent can never spend more than you agreed');
  if (!text) problems.push('the instruction itself');
  return {
    id: id || `m_${Math.random().toString(36).slice(2, 9)}`,
    text, scope, ceiling, currency, window, mustHave, standing, createdAt,
    state: problems.length ? 'incomplete' : 'open',
    problems,
  };
}

/**
 * When can this booking still be undone for nothing? Returns null when it
 * cannot be, which is the signal that the agent must not act alone.
 */
export function freeLook(candidate, now = Date.now()) {
  const departsAt = candidate.departsAt ?? candidate.startsAt ?? null;

  // Flights: the DOT window, but only when booked far enough ahead.
  if (candidate.kind === 'flight') {
    if (departsAt == null) return null;
    const daysAhead = (departsAt - now) / DAY;
    if (daysAhead < DOT_MIN_DAYS_AHEAD) return null;
    return {
      until: now + DOT_FREE_LOOK_HOURS * HOUR,
      hours: DOT_FREE_LOOK_HOURS,
      basis: 'US DOT 14 CFR 259.5(b)(4): booked seven or more days before departure, so it can be cancelled for a full refund within 24 hours.',
    };
  }

  // Stays: whatever the rate's own policy actually says.
  if (candidate.freeCancelUntil) {
    const hours = (candidate.freeCancelUntil - now) / HOUR;
    if (hours <= 0) return null;
    return {
      until: candidate.freeCancelUntil,
      hours: Math.round(hours),
      basis: 'The rate is free to cancel until this moment, under the property’s own policy.',
    };
  }

  return null;
}

/**
 * The decision. Returns whether the agent may execute on its own, and if
 * not, exactly why — so the refusal is legible rather than a shrug.
 */
export function canExecute(mandate, candidate, now = Date.now()) {
  const deny = (reason, detail) => ({ execute: false, reason, detail, freeLook: null });

  if (!mandate || mandate.state === 'incomplete') {
    return deny('no-mandate', 'No mandate has been given, so nothing may be booked.');
  }
  if (mandate.state === 'paused') {
    return deny('paused', 'This mandate is paused.');
  }
  if (!candidate || !(candidate.total > 0)) {
    return deny('no-candidate', 'Nothing priced to act on.');
  }

  // The ceiling is absolute. It is the whole basis of the trust.
  if (candidate.total > mandate.ceiling) {
    return deny('over-ceiling',
      `${candidate.total} ${candidate.currency || mandate.currency} is above your ceiling of ${mandate.ceiling}. Raise the ceiling or pick this yourself.`);
  }
  if ((candidate.currency || mandate.currency) !== mandate.currency) {
    return deny('currency', `Priced in ${candidate.currency}, but your ceiling is set in ${mandate.currency}.`);
  }

  // Hard constraints are hard. A soft preference may be traded off; these
  // may not.
  const missing = (mandate.mustHave || []).filter((need) => !(candidate.has || []).includes(need));
  if (missing.length) {
    return deny('missing-requirement', `This does not include ${missing.join(' or ')}, which you said was required.`);
  }

  // The consent mechanism.
  const look = freeLook(candidate, now);
  if (!look) {
    return deny('not-reversible',
      'This cannot be cancelled for free, so it is not something to book on your behalf. Here it is to decide yourself.');
  }
  if (look.hours < MIN_USEFUL_FREE_LOOK_HOURS) {
    return deny('window-too-short',
      `Only ${look.hours}h to change your mind, which is not long enough to count as a free look. Deciding this one is yours.`);
  }

  return {
    execute: true,
    reason: 'within-mandate',
    detail: `Inside your ceiling, meets what you required, and is fully reversible for ${look.hours} more hours.`,
    freeLook: look,
  };
}

/** A standing mandate only fires when its trigger is actually met. */
export function triggerMet(mandate, candidate) {
  if (!mandate?.standing) return true;
  const t = mandate.trigger || {};
  if (t.maxPrice != null && candidate.total > t.maxPrice) return false;
  if (t.cabin && candidate.cabin !== t.cabin) return false;
  if (t.route && candidate.route !== t.route) return false;
  if (Array.isArray(t.freeWeeks) && candidate.week != null && !t.freeWeeks.includes(candidate.week)) return false;
  return true;
}

/**
 * What the traveller is told the moment it is done. Not a request for
 * approval — a receipt with an undo attached.
 */
export function receipt(mandate, candidate, decision, now = Date.now()) {
  if (!decision.execute) return null;
  const until = new Date(decision.freeLook.until);
  const day = until.toLocaleDateString(undefined, { weekday: 'long' });
  const time = until.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return {
    headline: `Done. ${candidate.total} ${candidate.currency || mandate.currency}.`,
    undo: `Free to cancel until ${day} at ${time}.`,
    basis: decision.freeLook.basis,
    spent: candidate.total,
    remaining: Math.round((mandate.ceiling - candidate.total) * 100) / 100,
    /* The undo is a real control, not a phone number. */
    action: { label: 'Undo this booking', kind: 'cancel', ref: candidate.ref || null },
    at: now,
  };
}

/**
 * Trip one is different, and pretending otherwise is how you end up in
 * chargebacks. The brain-work is front-loaded into one rich onboarding and
 * amortised to nothing after that.
 */
export function readiness(profile = {}) {
  const have = [];
  const need = [];
  const check = (ok, label) => (ok ? have : need).push(label);

  check(!!profile.importedHistory, 'past bookings imported, so we know your carriers, cabins and typical spend');
  check(!!profile.ceilingSet, 'a spending ceiling');
  check(!!profile.paymentOnFile, 'a card on file');
  check(Array.isArray(profile.mustHave) && profile.mustHave.length > 0, 'your hard requirements');
  check(!!profile.travellers, 'who normally travels with you');

  const ready = need.length === 0;
  return {
    ready,
    have,
    need,
    /* Honest about which trip this is. */
    note: ready
      ? 'Set. From here a mandate is one sentence and you never plan a trip again.'
      : 'This is the one hour of work. After it, trips two through fifty take one sentence each.',
    autonomy: ready ? 'mandate' : 'assisted',
  };
}
