/* ==========================================================================
   membership.js, the two ladders.

   One ladder is climbed by travelling and costs nothing. The other is paid
   for monthly. The product applies whichever gives the traveller the higher
   rate (store.js uses bestCashback() to award real TorCash), so this page is
   built around saying that plainly rather than around hiding it.

   The six earned tiers are drawn exactly once, as the header of the benefit
   matrix: the staircase IS the matrix header. The metal badges sit on navy
   because metal only reads as metal against a dark ground.
   ========================================================================== */

import { esc, money, fmtDateLong } from '../core/util.js';
import { icon } from '../core/icons.js';
import { torCard } from '../core/img.js';
import { PLANS, getPlan, activePlan, isPaidMember, bestCashback } from '../data/membership.js';
import {
  getState, getMembership, cancelMembership, setMembership,
  TIERS, tier, nextTier, tripElements,
} from '../core/store.js';
import { toast, confirmDialog } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

const pct = (x) => `${Math.round(x * 1000) / 10}%`;
const CHECK = () => icon('check', 16);
const DASH = '<span class="mem-dash" aria-label="not included">&ndash;</span>';

/* -------------------------------------------------------------- the matrix
   Thirteen benefits in three groups. Tiers are cumulative, so a cell says
   what that tier gets, not what it unlocked. The "N rewards" count under
   each badge is COUNTED from this table rather than typed, so the ladder
   verifies itself and cannot overstate a tier. */
const YES = true;
const ROWS = [
  { grp: 'Money back' },
  {
    label: `${BRAND.cash} on every booking`,
    qual: 'Applied to the booking total before taxes and fees.',
    cells: TIERS.map((t) => pct(t.back)),
  },
  { label: 'Member prices on selected stays', cells: [YES, YES, YES, YES, YES, YES] },
  { grp: 'Getting help' },
  { label: 'Price alerts and saved searches', cells: [YES, YES, YES, YES, YES, YES] },
  { label: 'Priority support queue', cells: [0, YES, YES, YES, YES, YES] },
  { label: 'A dedicated support line', cells: [0, 0, YES, YES, YES, YES] },
  { label: 'A named travel manager, reachable at any hour', cells: [0, 0, 0, 0, 0, YES] },
  { grp: 'On the trip' },
  { label: 'Free cancellation reminders', cells: [0, YES, YES, YES, YES, YES] },
  {
    label: 'A room upgrade requested on every stay',
    qual: 'Requested, not guaranteed. The hotel decides.',
    cells: [0, 0, YES, YES, YES, YES],
  },
  { label: 'Late checkout requested automatically', cells: [0, 0, 0, YES, YES, YES] },
  { label: 'No booking fees on flights', cells: [0, 0, 0, YES, YES, YES] },
  { label: 'Free seat selection on flights', cells: [0, 0, 0, 0, YES, YES] },
  { label: 'An airport lounge pass', cells: [0, 0, 0, 0, 'Twice a year', 'Twice a year'] },
  { label: 'A complimentary airport transfer', cells: [0, 0, 0, 0, 0, 'Once a year'] },
];

const rewardCount = (col) => ROWS.filter((r) => r.cells && r.cells[col]).length;

/* --------------------------------------------------------------- the money
   Every figure below is computed from the same functions checkout uses. The
   free earned tier is folded in through bestCashback, so a Gold traveller is
   never shown a paid plan's 5% as though it were an improvement on their 5%. */

/** What a plan actually returns on a year of stays, given the tier they hold. */
function annualReturn(plan, spend, tierBack) {
  const back = Math.max(plan.cashback, tierBack || 0);
  return { off: spend * plan.discount, back: spend * back, rate: back };
}

/** The spend at which a paid plan overtakes staying on Basic. */
function breakEven(plan, basic, tierBack) {
  const gain = (plan.discount + Math.max(plan.cashback, tierBack || 0))
    - (basic.discount + Math.max(basic.cashback, tierBack || 0));
  if (gain <= 0) return null;
  return (plan.price * 12) / gain;
}

export function renderMembership(root) {
  const membership = getMembership();
  const plan = activePlan(membership);
  const user = getState().user;

  const trips = tripElements();
  const t = tier();
  const next = nextTier();
  const tierBack = t.back;
  const applied = bestCashback(membership, tierBack);
  const myCol = TIERS.findIndex((x) => x.key === t.key);

  const basic = getPlan('free');
  const paying = isPaidMember(membership);

  /* ---------------------------------------------------------- state card */
  let head;
  if (!user) {
    head = {
      chips: `<span class="chip chip-tint">Free to join</span>`,
      h2: 'Everyone starts at Blue, at 2% back',
      lede: `Sign in and this card shows your tier, the trips behind you, and the exact rate we are applying to you today.`,
      fig: pct(basic.cashback), figL: 'back on every booking', qual: 'Blue tier. Nothing to join.',
      cta: `<button class="btn btn-primary" data-signin>Create a free account</button>`,
      meter: '',
    };
  } else {
    const gap = next ? next.min - trips : 0;
    const floor = next ? TIERS[Math.max(0, myCol)].min : 0;
    const span = next ? next.min - floor : 1;
    const done = next ? trips - floor : 1;
    const meter = !next
      ? `<div class="mem-meter-l">You are on the top rung.</div>`
      : span <= 12
        ? `<div class="mem-pips ${next.key}" role="img" aria-label="${done} of ${span} trips toward ${esc(next.name)}">
             ${Array.from({ length: span }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('')}
           </div><div class="mem-meter-l">${trips} of ${next.min} trips toward ${esc(next.name)}</div>`
        : `<div class="mem-bar ${next.key}"><i style="width:${Math.max(3, Math.round((done / span) * 100))}%"></i></div>
           <div class="mem-meter-l">${trips} of ${next.min} trips toward ${esc(next.name)}</div>`;
    head = {
      chips: `<span class="acct-tier ${t.key}">${esc(t.name)}</span>${paying ? `<span class="chip chip-green">${esc(plan.name)}</span>` : ''}`,
      h2: `You're on ${esc(t.name)}, earning ${pct(applied)} back`,
      lede: next
        ? `${next.min - trips} more ${next.min - trips === 1 ? 'trip takes' : 'trips take'} you to ${esc(next.name)} and ${pct(next.back)} back. A trip counts once you have travelled it.`
        : `You hold the highest tier we have. ${pct(t.back)} back on everything, for as long as you travel with us.`,
      fig: pct(applied), figL: `back on every booking`,
      qual: paying
        ? `The higher of ${esc(t.name)} at ${pct(tierBack)} and ${esc(plan.name)} at ${pct(plan.cashback)}.`
        : `Earned free, on ${esc(t.name)}.`,
      cta: paying ? '' : `<a class="btn btn-secondary" href="#membership-plans">See the paid plans</a>`,
      meter,
    };
  }

  /* -------------------------------------------------------- member status */
  const since = membership?.since || 0;
  const memberCard = paying ? `
    <section class="sec">
      <div class="card" style="padding:22px 26px">
        <div class="row-between wrap gap-12">
          <div>
            <div class="row gap-8">
              <span class="chip chip-green">${esc(plan.name)}</span>
              ${membership.status === 'cancelled' ? '<span class="chip chip-grey">Cancelled, benefits run to your renewal date</span>' : ''}
            </div>
            <h2 class="mt-8">Your plan</h2>
            <p class="small muted">Member since ${esc(fmtDateLong(new Date(since).toISOString().slice(0, 10)))}
             , ${money(plan.price, { cents: true })}/${esc(plan.period)}</p>
          </div>
          <div class="right">
            <div class="small muted">Your rates today</div>
            <div class="mem-num" style="font-size:24px;font-weight:700">${pct(plan.discount)} off, ${pct(applied)} back</div>
            <div class="xs muted">Member prices apply at checkout automatically.</div>
          </div>
        </div>
        ${membership.status !== 'cancelled'
          ? `<button class="link-btn small mt-12" data-cancel>Cancel membership</button>`
          : `<button class="btn btn-secondary btn-sm mt-12" data-resume>Keep my membership</button>`}
      </div>
    </section>` : '';

  /* ------------------------------------------------------------ the plans */
  const planCard = (p, i) => {
    const isCurrent = p.key === plan.key;
    const rec = !!p.badge;
    const cls = p.key === 'free' ? 'is-base' : rec ? 'is-rec' : '';
    const back = Math.max(p.cashback, tierBack);
    const beaten = user && back > p.cashback;
    return `
    <div class="mem-plan ${cls}">
      <div class="mem-plan-hd">
        <h3>${esc(p.name)}</h3>
        ${rec ? `<span class="chip chip-tint">${esc(p.badge)}</span>` : isCurrent ? `<span class="chip chip-green">Current</span>` : ''}
      </div>
      <div class="mem-price">
        <b>${p.price ? money(p.price, { cents: true }) : '$0'}</b>
        <span>/${esc(p.period || 'month')}</span>
      </div>
      <div class="mem-rates">
        <div class="mem-rate"><b>${pct(p.discount)}</b><span>off every stay</span></div>
        <div class="mem-rate"><b>${pct(back)}</b><span>back${beaten ? ` (your ${esc(t.name)} rate)` : ''}</span></div>
      </div>
      ${i > 0 ? `<div class="mem-inherit">Everything in ${esc(PLANS[i - 1].name)}, plus:</div>` : ''}
      <ul class="mem-list">
        ${p.perks.slice(i > 0 ? 2 : 0).map((k) => `<li>${icon('check', 16)}<span>${esc(k)}</span></li>`).join('')}
        ${(p.missing || []).map((k) => `<li class="off">${icon('x', 16)}<span>${esc(k)}</span></li>`).join('')}
      </ul>
      <div class="mem-plan-foot">
        ${isCurrent
          ? `<button class="btn btn-secondary" disabled>Current plan</button>`
          : p.key === 'free'
            ? `<button class="btn btn-secondary" disabled>Included with every account</button>`
            : `<button class="btn ${rec ? 'btn-primary' : 'btn-secondary'}" data-join="${esc(p.key)}">
                 ${p.trialDays ? `Try free for ${p.trialDays} days` : `Join ${esc(p.name)}`}</button>`}
        <div class="mem-fine">${isCurrent ? 'You are on this plan.'
          : p.key === 'free' ? 'No card, no expiry.'
          : `No charge until the trial ends. Cancel anytime.`}</div>
      </div>
    </div>`;
  };

  /* ------------------------------------------------------------- the page */
  root.innerHTML = `
  <section class="mem-hero">
    <div class="page mem-hero-in">
      <div>
        <h1>Two ways to save. You always get the better one.</h1>
        <p>One ladder you climb by travelling, which costs nothing. One plan you pay for.
          We apply whichever gives you the higher rate, on every booking.</p>
      </div>
      <div class="mem-hero-art">${torCard(260)}</div>
    </div>
  </section>

  <div class="page mem-lift">
    <div class="mem-state">
      <div>
        <div class="row gap-8 wrap">${head.chips}</div>
        <h2>${head.h2}</h2>
        <p class="mem-lede">${head.lede}</p>
        ${head.meter}
      </div>
      <div class="mem-fig">
        <b>${head.fig}</b>
        <div class="mem-fig-l">${head.figL}</div>
        <div class="mem-qual">${head.qual}</div>
        ${head.cta}
      </div>
    </div>
  </div>

  <div class="page">
    ${memberCard}

    <section class="sec">
      <div class="sec-hd">
        <h2>The ladder you climb by travelling</h2>
        <p class="muted">Free. Nothing to join and nothing to cancel. A trip counts once you have travelled it.</p>
      </div>
      <div class="mem-ladder">
        <div class="mem-scroll">
          <table class="mem-mtx">
            <thead>
              <tr>
                <th class="mem-lbl" scope="col">
                  <h3>Earned tiers</h3>
                  <p>Six rungs. The rate rises with the number of trips behind you.</p>
                </th>
                ${TIERS.map((x, i) => `
                <th scope="col" class="${user && i === myCol ? 'mem-you' : ''}">
                  <div class="mem-step">
                    ${user && i === myCol ? `<span class="chip chip-tint">You are here</span>` : ''}
                    <span class="acct-tier ${x.key}">${esc(x.name)}</span>
                    <span class="mem-step-req">${x.min ? `${x.min} trips` : 'Start here'}</span>
                    <span class="mem-step-n">${rewardCount(i)} rewards</span>
                  </div>
                </th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${ROWS.map((r) => r.grp
                ? `<tr class="mem-grp"><th class="mem-lbl" scope="colgroup">${esc(r.grp)}</th>${TIERS.map(() => '<td></td>').join('')}</tr>`
                : `<tr>
                     <th class="mem-lbl" scope="row">${esc(r.label)}
                       ${r.qual ? `<span class="mem-qual">${esc(r.qual)}</span>` : ''}</th>
                     ${r.cells.map((c, i) => `<td class="${c ? 'on' : ''} ${user && i === myCol ? 'mem-you' : ''}">
                       ${c === true ? CHECK() : c ? esc(String(c)) : DASH}</td>`).join('')}
                   </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="mem-foot">Once you reach a tier it is yours to keep. A dash means the tier does not include that
          benefit, not that it has been switched off. <a href="#/rewards">See your rewards</a></div>
      </div>
    </section>

    <section class="sec">
      <div class="notice notice-info">
        ${icon('sparkle', 20)}
        <div>
          <b>We apply the higher of your two rates. Never both, never less.</b>
          <span class="small">A Black Diamond traveller earns ${pct(TIERS[5].back)} back without paying anything, which beats
          ${esc(getPlan('premium').name)}'s ${pct(getPlan('premium').cashback)}. If that is you, we are not going to quietly charge you for a rate you already have.
          ${user ? ` Today you are on ${esc(t.name)} at ${pct(tierBack)} and ${esc(plan.name)} at ${pct(plan.cashback)}, so we are applying ${pct(applied)}.` : ''}</span>
        </div>
      </div>
    </section>

    <section class="sec" id="membership-plans">
      <div class="sec-hd">
        <h2>The plan you pay for</h2>
        <p class="muted">Every account already gets ${BRAND.cash} back, member prices on selected stays, price alerts
          and free cancellation wherever the supplier offers it. These are the differences.</p>
      </div>
      <div class="mem-plans">${PLANS.map(planCard).join('')}</div>
    </section>

    <section class="sec">
      <div class="mem-proof">
        <div>
          <h2>Check it against your own travel</h2>
          <p>Tell us roughly what you spend on stays in a year. We run the same arithmetic the checkout runs,
            and if Basic wins we say so.</p>
          <div class="mem-in">
            <label for="mem-spend">I spend about</label>
            <input id="mem-spend" type="number" inputmode="numeric" min="0" max="200000" step="100" value="2400">
            <span>a year on stays</span>
          </div>
          <div class="mem-be" data-be></div>
        </div>
        <div class="mem-out" data-out></div>
      </div>
    </section>

    <section class="sec">
      <div class="sec-hd"><h2>Questions</h2></div>
      <div class="mem-qa">
        ${[
          ['What counts as a trip?',
           'A booking you have actually travelled. It moves you up the ladder when the trip is behind you, not when you pay. Cancelled bookings do not count.'],
          ['If I pay for a plan, do I still climb the free ladder?',
           'Yes. The two run alongside each other and paying does not pause the tiers. We apply whichever rate is higher on the day you book.'],
          ['Can I lose a tier?',
           'No. Once you reach a rung it is yours to keep.'],
          ['What happens if I cancel a paid plan?',
           'Cancelling stops the next renewal. Everything you already paid for keeps working until the end of that period, then you move to Basic and keep your earned tier.'],
          [`When do I get my ${BRAND.cash}?`,
           `The moment a booking is confirmed. It sits in your account, never expires, has no minimum, and comes off your next booking like cash.`],
          ['How do member prices work?',
           'The discount comes off the total at checkout, on top of any sale price. What you see on the pay button is what you pay.'],
        ].map(([q, a]) => `
        <details>
          <summary>${esc(q)}${icon('chevronD', 18)}</summary>
          <p>${esc(a)}</p>
        </details>`).join('')}
      </div>
    </section>
  </div>`;

  /* ----------------------------------------------------------- the proof
     Recomputed from the real plan data on every keystroke, including the
     traveller's earned rate, so the instrument can and does conclude
     "stay on Basic". */
  const spendEl = root.querySelector('#mem-spend');
  const outEl = root.querySelector('[data-out]');
  const beEl = root.querySelector('[data-be]');

  function paint() {
    const spend = Math.max(0, Math.min(200000, Number(spendEl.value) || 0));
    const rows = PLANS.map((p) => {
      const r = annualReturn(p, spend, tierBack);
      const cost = p.price * 12;
      return { p, ...r, cost, net: r.off + r.back - cost };
    });
    const best = rows.reduce((a, b) => (b.net > a.net ? b : a), rows[0]);

    outEl.innerHTML = `
      ${rows.map((r) => `
        <div class="mem-row ${r === best ? 'win' : ''}">
          <span>${esc(r.p.name)}${r === best ? ', best for you' : ''}</span>
          <b>${money(Math.round(r.net), { sign: true })}</b>
        </div>`).join('')}
      <div class="mem-verdict ${best.p.key === 'free' ? '' : 'yes'}">
        ${best.p.key === 'free'
          ? `At ${money(spend)} a year, stay on Basic. A paid plan would cost you more than it returns.`
          : `At ${money(spend)} a year, ${esc(best.p.name)} returns ${money(Math.round(best.net))} more than Basic does.`}
      </div>
      <div class="mem-note">A year of stays at ${money(spend)}: discount plus ${BRAND.cash} earned, minus what the
        plan costs. Your rate back is the higher of the plan and your ${esc(t.name)} tier.</div>`;

    const be = PLANS.filter((p) => p.price).map((p) => {
      const s = breakEven(p, basic, tierBack);
      return s ? `${esc(p.name)} pays for itself at about ${money(Math.round(s / 12))} of stays a month` : null;
    }).filter(Boolean);
    beEl.textContent = be.length ? `${be.join('. ')}.` : '';
  }
  spendEl.addEventListener('input', paint);
  paint();

  /* ------------------------------------------------------------- actions */
  root.querySelector('[data-signin]')?.addEventListener('click', () => go('/signin'));
  root.querySelectorAll('[data-join]').forEach((b) => b.addEventListener('click', () => {
    if (!user) { toast(`Sign in to join ${getPlan(b.dataset.join).name}`, 'err'); go('/signin'); return; }
    go(`/checkout?type=membership&plan=${b.dataset.join}`);
  }));
  root.querySelector('[data-cancel]')?.addEventListener('click', async () => {
    const ok = await confirmDialog({
      title: 'Cancel your membership?',
      message: 'Your member prices and cashback keep working until the end of the period you already paid for. After that you move to Basic, and you keep the tier you earned.',
      confirmText: 'Cancel membership', cancelText: 'Keep my plan', danger: true,
    });
    if (ok) { cancelMembership(); toast('Membership cancelled, benefits continue until your renewal date'); renderMembership(root); }
  });
  root.querySelector('[data-resume]')?.addEventListener('click', () => {
    setMembership({ ...getMembership(), status: 'active' });
    toast('Welcome back, your membership continues'); renderMembership(root);
  });

  document.title = `Membership and rewards | ${BRAND.full}`;
}
