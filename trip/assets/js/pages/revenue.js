/* ==========================================================================
   revenue.js — how the platform gets paid, booking by booking.

   Every number here is read from the fulfillment ledger: what Stripe
   actually collected, what the supplier was actually owed, the card
   processing estimate, and what stayed. Nothing is projected. If the table
   is empty it is because no booking has settled, and the page says so
   rather than dressing the emptiness up.
   ========================================================================== */

import { esc, money } from '../core/util.js';
import { icon, tabIcon } from '../core/icons.js';
import { BRAND } from '../ui/header.js';

const KIND_LABEL = { 'duffel-order': 'Flight', 'liteapi-book': 'Hotel' };
const KIND_ICON = { 'duffel-order': 'flights', 'liteapi-book': 'stays' };
const fmt = (n, cur = 'USD') => (cur === 'EUR' ? `€${Number(n).toFixed(2)}` : cur === 'GBP' ? `£${Number(n).toFixed(2)}` : money(n, { cents: true }));

export async function renderRevenue(root) {
  document.title = `Revenue | ${BRAND.full}`;
  root.innerHTML = `<div class="page" style="max-width:1080px;padding:32px 20px 70px">
    <h1 class="serif" style="font-size:32px">Revenue</h1>
    <p class="text-2 mt-4 mb-24">What the platform earned on every settled booking. Read from the ledger, not modelled.</p>
    <div id="rev"><div class="card card-pad center muted">Reading the ledger…</div></div>
  </div>`;

  let r;
  try { r = await (await fetch('/api/revenue')).json(); }
  catch { root.querySelector('#rev').innerHTML = '<div class="notice notice-warn">Could not reach the server.</div>'; return; }

  const cfg = r.config || {};
  const el = root.querySelector('#rev');

  el.innerHTML = `
    <div class="rev-grid mb-24">
      <div class="card rev-stat hero"><span class="xs">Kept, after processing</span><b>${fmt(r.margin)}</b></div>
      <div class="card rev-stat"><span class="xs">Collected from travellers</span><b>${fmt(r.collected)}</b></div>
      <div class="card rev-stat"><span class="xs">Paid to suppliers</span><b>${fmt(r.net)}</b></div>
      <div class="card rev-stat"><span class="xs">Settled bookings</span><b>${r.bookings}</b></div>
    </div>

    <div class="grid-2 mb-24" style="gap:12px">
      <div class="rev-lever">${tabIcon('stays')}<div class="small"><b>Hotels</b>: ${cfg.markupPct}% on the supplier's net rate.
        A $100 room sells at $${(100 * (1 + (cfg.markupPct || 0) / 100)).toFixed(0)}; the difference is yours. <code>PLATFORM_MARKUP_PCT</code></div></div>
      <div class="rev-lever">${tabIcon('flights')}<div class="small"><b>Flights</b>: a flat ${fmt(cfg.flightFee)} fee per booking.
        Duffel charges ${fmt(cfg.duffelOrderFee)} per order, so below that every flight loses money. <code>PLATFORM_FLIGHT_FEE</code></div></div>
    </div>

    ${r.pending ? `<div class="notice notice-info mb-16">${icon('clock', 16)}<div class="small"><b>${r.pending} booking${r.pending === 1 ? '' : 's'} paid, awaiting the supplier.</b> They join the ledger the moment the supplier confirms.</div></div>` : ''}
    ${r.refunded ? `<div class="notice notice-warn mb-16">${icon('info', 16)}<div class="small"><b>${r.refunded} refunded automatically</b> because the supplier could not deliver. Nothing was kept on those.</div></div>` : ''}

    ${r.lines.length ? `<div class="card" style="overflow:auto">
      <table class="rev-table" style="width:100%;border-collapse:collapse">
        <thead><tr><th>Booking</th><th>Supplier ref</th><th style="text-align:right">Collected</th><th style="text-align:right">To supplier</th><th style="text-align:right">Processing</th><th style="text-align:right">Kept</th></tr></thead>
        <tbody>${r.lines.map((l) => `<tr>
          <td><div class="row gap-8">${icon(KIND_ICON[l.kind] === 'flights' ? 'planeUp' : 'bed', 16)}<div><b>${esc(l.ref)}</b><div class="xs muted">${esc(KIND_LABEL[l.kind] || l.kind)}, ${l.settledAt ? new Date(l.settledAt).toLocaleDateString() : ''}</div></div></div></td>
          <td class="small muted">${esc(l.supplierRef || '—')}</td>
          <td class="num">${fmt(l.collected, l.currency)}</td>
          <td class="num">${fmt(l.net + (l.supplierFee || 0), l.currency)}</td>
          <td class="num muted">${fmt(l.processing, l.currency)}</td>
          <td class="num ${l.margin >= 0 ? 'pos' : 'neg'}">${fmt(l.margin, l.currency)}</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>` : `<div class="card card-pad center" style="padding:40px">
      ${icon('card', 28)}
      <b class="mt-8" style="display:block">No settled bookings yet</b>
      <p class="small muted mt-4" style="max-width:520px;margin-left:auto;margin-right:auto">A line appears here the moment Stripe confirms a payment and the supplier confirms the booking.
        That needs a Stripe key and a supplier key in <code>.env</code>: nothing here is real until both exist, and this page will not pretend otherwise.</p>
    </div>`}`;
}
