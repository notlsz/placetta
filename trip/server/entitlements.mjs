/* ==========================================================================
   entitlements.mjs — what a disrupted traveller is legally owed.

   The airline is the counterparty to every one of these claims, so it has
   no reason to volunteer them: 93% of travellers do not know these rights
   exist, and of those who do, only about half ever file. This module is the
   rules engine that decides, from facts we already hold about a booking,
   what is owed and what evidence supports it.

   Pure functions, no network, no state — so the numbers can be tested and
   argued with rather than trusted.
   ========================================================================== */

/* Great-circle distance, the basis of every EU261 band. */
export function haversineKm(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return null;
  const R = 6371, toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(s))));
}

/* EU261/UK261 compensation bands (Art. 7). Amounts are per passenger. */
const EU_BANDS = [
  { maxKm: 1500, amount: 250, cur: 'EUR', shortDelayHours: 3 },
  { maxKm: 3500, amount: 400, cur: 'EUR', shortDelayHours: 3 },
  { maxKm: Infinity, amount: 600, cur: 'EUR', shortDelayHours: 4 },
];

/* A flight is covered if it departs the EU/UK on any carrier, or arrives in
   the EU/UK on an EU/UK carrier. */
const EU_UK = new Set(['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','CH','GB']);

export function eu261Covered({ fromCountry, toCountry, carrierCountry }) {
  if (EU_UK.has(String(fromCountry || '').toUpperCase())) return true;
  return EU_UK.has(String(toCountry || '').toUpperCase())
    && EU_UK.has(String(carrierCountry || '').toUpperCase());
}

/**
 * What a delayed or cancelled flight owes its passengers.
 * `cause` of 'extraordinary' (weather, ATC, security) removes the cash
 * compensation but never the duty of care or the refund right.
 */
export function flightEntitlement({
  distanceKm, delayHours = 0, cancelled = false, noticeDays = null,
  cause = 'airline', passengers = 1, jurisdiction = 'eu',
  fareTotal = 0, rerouted = false,
}) {
  const out = { cash: 0, currency: 'EUR', refundRight: false, dutyOfCare: false, basis: [], passengers };

  if (jurisdiction === 'eu') {
    const band = EU_BANDS.find((b) => (distanceKm ?? 0) <= b.maxKm) || EU_BANDS[2];
    // Cancellation with less than 14 days' notice, or a long delay on arrival.
    const lateEnough = delayHours >= band.shortDelayHours;
    const shortNotice = cancelled && (noticeDays == null || noticeDays < 14);

    if (cancelled || delayHours >= 2) {
      out.dutyOfCare = true;
      out.basis.push('EU261 Art. 9: meals, communication, and accommodation with transfers where an overnight is required.');
    }
    if (cancelled) {
      out.refundRight = true;
      out.basis.push('EU261 Art. 8: full refund of the unused ticket within 7 days, or re-routing, at your choice.');
    }
    if ((shortNotice || lateEnough) && cause !== 'extraordinary') {
      out.cash = band.amount * passengers;
      out.currency = band.cur;
      out.basis.push(`EU261 Art. 7: ${band.amount} ${band.cur} per passenger for a ${distanceKm} km flight ${cancelled ? 'cancelled at short notice' : `delayed ${delayHours}h`}.`);
      // Re-routing that limits the delay halves the amount (Art. 7(2)).
      if (rerouted && delayHours > 0 && delayHours < band.shortDelayHours + 1) {
        out.cash = Math.round(out.cash / 2);
        out.basis.push('EU261 Art. 7(2): reduced by 50% because re-routing limited the delay.');
      }
    }
    if (cause === 'extraordinary' && (cancelled || lateEnough)) {
      out.basis.push('No cash compensation: the airline is citing an extraordinary circumstance. Care and refund rights still stand.');
    }
    return out;
  }

  // US DOT: no delay compensation exists, but a cancellation or significant
  // change the passenger declines is a mandatory cash refund.
  out.currency = 'USD';
  if (cancelled || delayHours >= 3) {
    out.refundRight = true;
    out.basis.push('US DOT 14 CFR 259.5: a cancelled or significantly changed flight you decline must be refunded in cash to the original payment method, not a voucher.');
  }
  if (fareTotal > 0 && cancelled) {
    out.cash = 0;
    out.basis.push(`Refund due: ${fareTotal} USD. US rules provide no separate delay compensation.`);
  }
  return out;
}

/** Involuntary denied boarding (US DOT 14 CFR 250.5). */
export function deniedBoardingEntitlement({ fareOneWay = 0, arrivalDelayHours = 0, domestic = true }) {
  const cap = domestic ? 1075 : 2150;
  const shortWindow = domestic ? arrivalDelayHours <= 2 : arrivalDelayHours <= 4;
  if (arrivalDelayHours <= (domestic ? 1 : 1)) {
    return { cash: 0, currency: 'USD', basis: ['Arrival within one hour of the original time: no compensation is due.'] };
  }
  const mult = shortWindow ? 2 : 4;
  const cash = Math.min(Math.round(fareOneWay * mult), shortWindow ? cap / 2 : cap);
  return {
    cash, currency: 'USD',
    basis: [`US DOT 14 CFR 250.5: ${mult}x the one-way fare (capped at $${shortWindow ? cap / 2 : cap}) for an involuntary bump arriving ${arrivalDelayHours}h late.`],
  };
}

/** A hotel that walks you owes the difference, not an apology. */
export function walkedGuestEntitlement({ paidTotal = 0, replacementTotal = 0, nights = 1 }) {
  const gap = Math.max(0, Math.round((replacementTotal - paidTotal) * 100) / 100);
  return {
    cash: gap, currency: 'USD',
    basis: [
      'The property could not honour a paid, confirmed reservation.',
      gap > 0
        ? `Comparable replacement for ${nights} night${nights === 1 ? '' : 's'} costs ${gap} more; that difference is recoverable from the supplier.`
        : 'Replacement found at or below the price paid, so no difference is owed.',
    ],
  };
}

/** Everything owed on one disrupted booking, as one number and its reasons. */
export function summarise(claims) {
  const byCur = {};
  const basis = [];
  for (const c of claims.filter(Boolean)) {
    if (c.cash > 0) byCur[c.currency] = Math.round(((byCur[c.currency] || 0) + c.cash) * 100) / 100;
    basis.push(...(c.basis || []));
  }
  return {
    totals: byCur,
    refundRight: claims.some((c) => c && c.refundRight),
    dutyOfCare: claims.some((c) => c && c.dutyOfCare),
    basis,
  };
}
