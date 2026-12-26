/* ==========================================================================
   trips.js, confirmation page + trips dashboard
   ========================================================================== */

import { esc, money, plural, fmtDateDow, fmtDate, diffDays, initials, todayISO } from '../core/util.js';
import { icon } from '../core/icons.js';
import { getBooking, bookingsByBucket, cancelBooking, updateBooking, addBooking, getState, getMembership, setMembership, creditCash } from '../core/store.js';
import { getHotels, quote } from '../data/hotels.js';
import { getPlan, activePlan } from '../data/membership.js';
import { emptyState } from '../ui/components.js';
import { confirmDialog, toast, openModal } from '../ui/overlays.js';
import { go } from '../core/router.js';
import { BRAND } from '../ui/header.js';

const KIND_ICON = { stay: 'building', flight: 'plane', car: 'car', activity: 'ticket', cruise: 'ship', package: 'suitcase', transfer: 'car', train: 'train', membership: 'crown' };
const KIND_LABEL = { stay: 'Stay', flight: 'Flight', car: 'Car rental', activity: 'Activity', cruise: 'Cruise', package: 'Package', transfer: 'Transfer', train: 'Train', membership: 'Membership' };

/* -------------------------------------------------------- confirmation */

/** After payment, the webhook books with the supplier; this shows the PNR or
    hotel confirmation as soon as it exists, or the refund if it failed. */
function watchFulfillment(root, ref) {
  const slot = document.createElement('div');
  slot.id = 'fulfil-slot';
  const head = root.querySelector('.page, main > *') || root;
  head.prepend(slot);
  let tries = 0;
  const poll = async () => {
    tries++;
    try {
      const j = await fetch(`/api/checkout/fulfillment?ref=${encodeURIComponent(ref)}`).then((r) => r.json());
      if (j.state === 'confirmed') {
        const pnr = j.result?.bookingReference || j.result?.hotelConfirmationCode || j.result?.bookingId;
        slot.innerHTML = `<div class="notice notice-ok mb-16"><b>${j.kind === 'duffel-order' ? 'Airline confirmation (PNR)' : 'Hotel confirmation'}:</b>&nbsp;${pnr || 'confirmed'}</div>`;
        // Keep it: Trips needs the supplier's ids for cancellation later.
        const local = getState().bookings.find((x) => x.ref === ref);
        if (local) updateBooking(local.id, { supplier: { kind: j.kind, ...j.result } });
        return;
      }
      if (j.state === 'failed') {
        slot.innerHTML = `<div class="notice notice-warn mb-16"><b>The supplier could not complete this booking.</b> ${j.refunded ? 'Your payment has been refunded in full.' : 'Our team is refunding your payment.'}</div>`;
        return;
      }
      if (j.state === 'none') return;          // nothing supplier-side on this booking
    } catch { /* server briefly away, keep polling */ }
    if (tries < 12) setTimeout(poll, 2500);
  };
  poll();
}

export async function renderConfirmation(root, ctx) {
  let b = getBooking(ctx.params.id);

  // Returning from Stripe: the URL carries the session id, not a local
  // booking id. Verify payment server-side, then raise the booking from the
  // pre-redirect stash under the SAME ref the webhook settled.
  if (!b && /^cs_/.test(ctx.params.id)) {
    let pending = null;
    try { pending = JSON.parse(sessionStorage.getItem('tbt.pending') || 'null'); } catch { /* ignore */ }
    try {
      const st = await fetch(`/api/checkout/status?id=${encodeURIComponent(ctx.params.id)}`).then((r) => r.json());
      if (st.paid && pending?.booking && (!st.bookingRef || st.bookingRef === pending.ref)) {
        b = addBooking({ ...pending.booking, payment: { method: 'Stripe', amount: st.amount / 100, currency: (st.currency || 'usd').toUpperCase() } });
        sessionStorage.removeItem('tbt.pending');
      } else if (st.paid && !pending) {
        // Payment is real but this browser lost the stash (private mode).
        root.innerHTML = `<div class="page">${emptyState({ title: 'Payment received', body: `Your payment is confirmed (ref ${esc(st.bookingRef || ctx.params.id)}). The itinerary will appear in Trips on the device you booked from.`, cta: '<a class="btn btn-primary mt-16" href="#/trips">View your trips</a>' })}</div>`;
        return;
      }
    } catch { /* server away, fall through to not-found */ }
  }
  // A membership paid via Stripe activates here, once, when the traveller returns.
  if (b?.kind === 'membership' && b.link?.plan && activePlan(getMembership()).key !== b.link.plan) {
    const plan = getPlan(b.link.plan);
    setMembership({
      plan: plan.key, status: 'active', since: b.bookedAt || Date.now(),
      renewsAt: (b.bookedAt || Date.now()) + (plan.trialDays ? plan.trialDays : 30) * 864e5,
      trial: !!plan.trialDays,
    });
  }
  if (!b) {
    root.innerHTML = `<div class="page">${emptyState({ title: 'Booking not found', body: 'It may have been removed from this browser.', cta: '<a class="btn btn-primary mt-16" href="#/trips">View your trips</a>' })}</div>`;
    return;
  }

  watchFulfillment(root, b.ref || ctx.params.id);

  root.innerHTML = `<div class="page" style="max-width:820px;padding-bottom:70px">
    <div class="co-steps">
      <span class="co-step done"><i>${icon('check', 13)}</i> Choose</span>
      <span class="co-step done"><i>${icon('check', 13)}</i> Review &amp; pay</span>
      <span class="co-step on"><i>3</i> Confirmation</span>
    </div>

    <div class="center mt-24 mb-24">
      <div style="width:66px;height:66px;border-radius:50%;background:var(--green-tint);color:var(--green);display:flex;align-items:center;justify-content:center;margin:0 auto 16px">
        ${icon('check', 34)}
      </div>
      <h1 style="font-size:28px">You're booked!</h1>
      <p class="text-2 mt-4">A confirmation is on its way to ${esc(b.guest.email)}</p>
      <p class="small muted mt-8">Itinerary number <b>${esc(b.ref)}</b></p>
    </div>

    <div class="card mb-16">
      <div class="co-summary-top">
        <img src="${b.image}" alt="">
        <div class="grow">
          <span class="chip chip-tint">${icon(KIND_ICON[b.kind], 12)} ${KIND_LABEL[b.kind]}</span>
          <b style="display:block;font-size:18px;margin-top:6px">${esc(b.title)}</b>
          <div class="small muted">${esc(b.sub)}</div>
        </div>
      </div>
      <div class="card-pad">
        ${b.lines.map(([k, v]) => `<div class="kv"><span class="muted">${esc(k)}</span><span class="right">${esc(v)}</span></div>`).join('')}
        <hr class="divider mt-12 mb-8">
        ${b.breakdown.map(([k, v]) => `<div class="kv"><span>${esc(k)}</span>
          <span ${v < 0 ? 'style="color:var(--green)"' : ''}>${v < 0 ? '-' : ''}${money(Math.abs(v), { cents: !Number.isInteger(v) })}</span></div>`).join('')}
        <div class="kv total"><span>${b.paid ? 'Paid' : 'Due at check-in'}</span><span>${money(b.total, { cents: !Number.isInteger(b.total) })}</span></div>
        ${b.payment ? `<p class="small muted mt-8">${icon('card', 14)} ${esc(b.payment.label)}${b.payment.last4 ? ` ending ${esc(b.payment.last4)}` : ''}${b.payment.account ? `, ${esc(b.payment.account)}` : ''}</p>`
          : b.card ? `<p class="small muted mt-8">${icon('card', 14)} ${esc(b.card.brand)} ending ${esc(b.card.last4)}</p>` : ''}
      </div>
    </div>

    ${b.requests?.length ? `<div class="notice notice-info mb-16">${icon('info', 18)}
      <div><b>Your requests</b><div class="small">${b.requests.map(esc).join(', ')}${b.notes ? ` - “${esc(b.notes)}”` : ''}</div></div></div>` : ''}

    <div class="notice notice-ok mb-24">${icon('key', 18)}
      <span>You earned <b>${money(b.cashEarned ?? b.total * 0.02, { cents: true })}</b> in ${esc(BRAND.cash)} on this booking.</span></div>

    <div class="row gap-12 wrap">
      <a class="btn btn-primary" href="#/trips">View your trips</a>
      <button class="btn btn-neutral" data-print>${icon('printer', 18)} Print itinerary</button>
      <a class="btn btn-neutral" href="#/">Plan another trip</a>
    </div>
  </div>`;

  root.querySelector('[data-print]').addEventListener('click', () => window.print());
  document.title = `Booking confirmed | ${BRAND.full}`;
}

/* --------------------------------------------------------------- trips */
/* Drop Guard: re-price every open, paid catalogue stay (at most once a
   day per booking). If the same room now sells for less than what was
   paid, the difference is refunded to TorCash on the spot. */
async function dropGuardSweep() {
  const today = todayISO();
  for (const b of getState().bookings) {
    const r = b.requote;
    if (!r || !b.paid || b.status === 'cancelled' || b.startDate <= today) continue;
    if (b.dropGuard?.checkedAt && Date.now() - b.dropGuard.checkedAt < 864e5) continue;
    try {
      const hs = await getHotels(r.dest);
      const h = (hs || []).find((x) => x.id === r.hotelId);
      if (!h) continue;
      const room = h.rooms?.find((x) => x.id === r.roomId) || null;
      const q = quote(h, { checkin: r.checkin, checkout: r.checkout, rooms: r.rooms, room });
      const prev = b.dropGuard?.credited || 0;
      // A last-minute discount the paid price never carried is not a price
      // drop; refunding it would give back a discount nobody was charged.
      if (q.lastMinute > 0 && !r.paidLastMinute) {
        updateBooking(b.id, { dropGuard: { credited: prev, checkedAt: Date.now() } });
        continue;
      }
      const fresh = Math.round((r.paidTotal - q.total - prev) * 100) / 100;
      if (fresh >= 2 && creditCash(fresh)) {
        updateBooking(b.id, { dropGuard: { credited: Math.round((prev + fresh) * 100) / 100, checkedAt: Date.now() } });
        toast(`Drop Guard: ${b.title} got cheaper, ${money(fresh, { cents: true })} back in ${BRAND.cash}`);
      } else {
        updateBooking(b.id, { dropGuard: { credited: prev, checkedAt: Date.now() } });
      }
    } catch { /* the guard never breaks the page */ }
  }
}

export async function renderTrips(root, ctx) {
  await dropGuardSweep();
  const paint = () => {
    const buckets = bookingsByBucket();
    const tab = ctx.query.tab || 'upcoming';
    const list = buckets[tab] || [];
    const user = getState().user;

    root.innerHTML = `<div class="page" style="padding-bottom:70px">
      <div class="row-between mt-24 mb-16 wrap gap-12">
        <h1 style="font-size:30px">Trips</h1>
        ${user ? `<span class="small muted">Signed in as ${esc(user.email)}</span>` : `<a class="btn btn-secondary btn-sm" href="#/signin">Sign in to sync</a>`}
      </div>

      <div class="tabs mb-24">
        ${['upcoming', 'completed', 'cancelled'].map((k) => `<a class="tab ${tab === k ? 'active' : ''}" href="#/trips?tab=${k}">
          ${k[0].toUpperCase() + k.slice(1)} (${buckets[k].length})</a>`).join('')}
      </div>

      ${list.length ? `<div class="col gap-16">${list.map(cardHTML).join('')}</div>` : emptyState({
        icon: 'suitcase',
        title: tab === 'upcoming' ? 'No upcoming trips' : `No ${tab} trips`,
        body: tab === 'upcoming' ? 'When you book, your itinerary shows up here.' : '',
        cta: tab === 'upcoming' ? '<a class="btn btn-primary mt-16" href="#/">Start planning</a>' : '',
      })}
    </div>`;

    paintGuardians(root);

  root.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', async () => {
      const bk = getBooking(b.dataset.cancel);
      const ok = await confirmDialog({
        title: 'Cancel this booking?',
        message: bk.refundable
          ? `${bk.title} is fully refundable. ${money(bk.total)} will be returned to your original payment method within 5–7 business days.`
          : `${bk.title} is non-refundable, so no money will be returned. Cancel anyway?`,
        confirmText: 'Cancel booking', cancelText: 'Keep booking', danger: true,
      });
      if (!ok) return;
      // A supplier holds this reservation: cancel THERE first, honestly.
      if (bk.supplier?.kind === 'liteapi-book' && bk.supplier.bookingId) {
        b.disabled = true; b.textContent = 'Cancelling…';
        try {
          const res = await fetch('/api/bookings/cancel', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingId: bk.supplier.bookingId }),
          }).then((r) => r.json());
          if (res.error) {
            toast(`The hotel could not cancel this booking: ${res.message || res.error}`, 'err');
            b.disabled = false; b.textContent = 'Cancel booking';
            return;
          }
          cancelBooking(bk.id);
          toast(res.refundAmount != null ? `Cancelled, ${money(res.refundAmount)} refunded per the rate's policy` : 'Cancelled with the hotel');
          paint();
          return;
        } catch {
          toast('Could not reach the booking server', 'err');
          b.disabled = false; b.textContent = 'Cancel booking';
          return;
        }
      }
      cancelBooking(bk.id);
      toast(bk.refundable ? `Cancelled, ${money(bk.total)} refunded` : 'Booking cancelled');
      paint();
    }));

    root.querySelectorAll('[data-detail]').forEach((b) => b.addEventListener('click', () => {
      const bk = getBooking(b.dataset.detail);
      openModal({
        title: bk.title,
        body: `<div class="small muted mb-12">Itinerary ${esc(bk.ref)}</div>
          ${bk.lines.map(([k, v]) => `<div class="kv"><span class="muted">${esc(k)}</span><span class="right">${esc(v)}</span></div>`).join('')}
          <hr class="divider mt-12 mb-8">
          ${bk.breakdown.map(([k, v]) => `<div class="kv"><span>${esc(k)}</span>
            <span ${v < 0 ? 'style="color:var(--green)"' : ''}>${v < 0 ? '-' : ''}${money(Math.abs(v), { cents: !Number.isInteger(v) })}</span></div>`).join('')}
          <div class="kv total"><span>Total</span><span>${money(bk.total, { cents: !Number.isInteger(bk.total) })}</span></div>
          ${bk.guest ? `<p class="small muted mt-12">Booked for ${esc(bk.guest.first)} ${esc(bk.guest.last)}, ${esc(bk.guest.email)}</p>` : ''}`,
        footer: `<button class="btn btn-neutral" data-close>Close</button>`,
      });
    }));

    document.title = `Your trips | ${BRAND.full}`;
  };

  paint();
}

function cardHTML(b) {
  const nights = b.endDate && b.endDate !== b.startDate ? diffDays(b.startDate, b.endDate) : 0;
  const status = b.status === 'cancelled' ? 'cancelled' : (b.endDate < new Date().toISOString().slice(0, 10) ? 'completed' : 'upcoming');
  return `<article class="trip-card">
    <img src="${b.image}" alt="">
    <div class="trip-mid">
      <div class="row gap-8 wrap">
        <span class="status ${status}">${status === 'upcoming' ? 'Upcoming' : status === 'completed' ? 'Completed' : 'Cancelled'}</span>
        <span class="chip chip-grey">${icon(KIND_ICON[b.kind], 12)} ${KIND_LABEL[b.kind]}</span>
      </div>
      <h3 style="font-size:19px">${esc(b.title)}</h3>
      <div class="small muted">${esc(b.sub)}</div>
      <div class="small mt-4">${icon('calendar', 14)} ${fmtDateDow(b.startDate)}${nights ? ` - ${fmtDateDow(b.endDate)}, ${plural(nights, 'night')}` : ''}</div>
      <div class="small muted">Itinerary ${esc(b.ref)}</div>
    </div>
    <div class="trip-right">
      <div class="right">
        <div style="font-size:20px;font-weight:700">${money(b.total)}</div>
        <div class="xs muted">${b.paid ? `Paid, ${esc(b.payment?.label || b.card?.brand || 'Card')}` : 'Pay at check-in'}</div>
        ${b.dropGuard?.credited ? `<span class="chip chip-green" title="The price dropped after you booked, refunded as ${esc(BRAND.cash)}">${money(b.dropGuard.credited, { cents: true })} back</span>` : ''}
      </div>
      <button class="btn btn-neutral btn-sm" data-detail="${b.id}">View details</button>
      ${b.status !== 'cancelled' && status === 'upcoming'
        ? `<button class="btn btn-danger btn-sm" data-cancel="${b.id}">Cancel</button>` : ''}
    </div>
    ${status === 'upcoming' && b.paid ? `<div class="guard" data-guard="${b.id}">
      <span class="guard-dot"></span>
      <span class="guard-text">Tor is watching this trip</span>
    </div>` : ''}
  </article>`;
}

/* --------------------------------------------------------------- Guardian */
/* Every paid, upcoming booking gets an agent that keeps looking at it: the
   supplier's own view of the reservation, today's price for the same room,
   the documents the route needs. The strip on the card is that agent
   reporting. It proposes; the traveller decides. */
async function paintGuardians(root) {
  const bookings = getState().bookings.filter((b) => b.paid && b.status !== 'cancelled');
  for (const b of bookings) {
    const el = root.querySelector(`[data-guard="${b.id}"]`);
    if (!el) continue;
    try {
      const res = await fetch('/api/guardian', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking: b, observed: guardianObserved(b) }),
      });
      const g = await res.json();
      if (g.error) continue;
      renderGuardian(el, b, g);
    } catch { /* the strip keeps its resting message */ }
  }
}

/* What the client already knows that the server does not. */
function guardianObserved(b) {
  const o = {};
  if (b.dropGuard?.repricedTotal != null) o.repricedTotal = b.dropGuard.repricedTotal;
  if (b.passportExpiry) { o.passportExpiry = b.passportExpiry; o.requiresMonthsValid = 6; }
  return o;
}

function renderGuardian(el, b, g) {
  const cls = g.state === 'broken' ? 'broken' : g.state === 'watching' ? 'watching' : 'ok';
  el.className = `guard ${cls}`;

  if (!g.findings.length) {
    const days = g.daysOut != null && g.daysOut >= 0 ? `, checked ${new Date(g.checkedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : '';
    el.innerHTML = `<span class="guard-dot"></span>
      <span class="guard-text">Reservation confirmed with the supplier${esc(days)}</span>`;
    return;
  }

  const owed = Object.entries(g.owed.totals || {});
  el.innerHTML = `
    <span class="guard-dot"></span>
    <div class="grow">
      ${g.findings.map((f) => `<div class="guard-find"><b>${esc(f.title)}</b>
        <span>${esc(f.detail)}</span></div>`).join('')}
      ${g.plan.steps.length ? `<div class="guard-steps">
        ${g.plan.steps.map((st) => `<div class="guard-step">
          <b>${esc(st.title)}</b><span>${esc(st.detail)}</span>
          ${st.action ? `<a class="btn btn-primary btn-xs mt-8" href="${st.action.href}">${esc(st.action.label)}</a>` : ''}
        </div>`).join('')}
      </div>` : ''}
      ${owed.length ? `<div class="guard-owed">
        <b>${owed.map(([cur, amt]) => `${cur === 'EUR' ? '€' : '$'}${amt}`).join(' + ')} owed to you</b>
        <ul>${g.owed.basis.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>` : ''}
      ${g.plan.steps.some((x) => x.needsApproval) ? `<div class="guard-note">${icon('lock', 12)} Prepared, not booked. Nothing is charged or cancelled until you choose.</div>` : ''}
    </div>`;
}
