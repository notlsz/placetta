/* ==========================================================================
   membership.js, paid membership, the model Super.com is built on.

   Free tiers are earned by spending (that is `Tor Rewards`, in store.js).
   This is different: a subscription you pay for, which unlocks member rates
   and a higher cashback rate immediately.
   ========================================================================== */

export const PLANS = [
  {
    key: 'free',
    name: 'Basic',
    price: 0,
    period: null,
    tagline: 'Everything you need to book a trip.',
    discount: 0,
    cashback: 0.02,
    perks: [
      'Member prices on selected stays',
      '2% back in TorCash on every booking',
      'Free cancellation where the supplier offers it',
      'Price alerts and saved searches',
    ],
    missing: ['No priority support', 'No fee-free changes'],
  },
  {
    key: 'plus',
    name: 'Tor Plus',
    price: 9.99,
    period: 'month',
    badge: 'Most popular',
    tagline: 'Pays for itself in about one night away.',
    discount: 0.08,
    cashback: 0.05,
    trialDays: 30,
    perks: [
      '8% off every stay, every time',
      '5% back in TorCash',
      'No booking fees on flights or transfers',
      'Free date changes on flexible fares',
      'Priority support, answered first',
    ],
  },
  {
    key: 'premium',
    name: 'Tor Premium',
    price: 24.99,
    period: 'month',
    tagline: 'For people who travel most months.',
    discount: 0.14,
    cashback: 0.08,
    trialDays: 14,
    perks: [
      '14% off every stay',
      '8% back in TorCash',
      'Room upgrade requested on every stay',
      'Free cancellation on any refundable rate',
      'Airport transfers at cost',
      'Dedicated support line, 24/7',
    ],
  },
];

export const getPlan = (key) => PLANS.find((p) => p.key === key) || PLANS[0];

/** The plan a member is actually on right now, honouring expiry. */
export function activePlan(membership) {
  if (!membership || !membership.plan || membership.plan === 'free') return getPlan('free');
  if (membership.status === 'cancelled' && membership.renewsAt && Date.now() > membership.renewsAt) {
    return getPlan('free');
  }
  return getPlan(membership.plan);
}

export const memberDiscount = (membership) => activePlan(membership).discount;
export const memberCashback = (membership) => activePlan(membership).cashback;

/* The better of the two ladders wins: a free tier earned by travelling can
   beat a paid plan's rate, and the traveller always gets the higher one. */
export const bestCashback = (membership, tierBack = 0) =>
  Math.max(activePlan(membership).cashback, tierBack || 0);
export const isPaidMember = (membership) => activePlan(membership).key !== 'free';

/**
 * What the membership saved on a given basket, and whether it has paid for
 * itself this month. Shown on the membership page so the value is checkable
 * rather than asserted.
 */
export function savingsOn(total, membership) {
  const plan = activePlan(membership);
  const off = Math.round(total * plan.discount);
  const back = Math.round(total * plan.cashback * 100) / 100;
  return { plan, off, back, worthIt: off + back >= plan.price };
}
