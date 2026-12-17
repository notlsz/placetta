/* ==========================================================================
   revenue.test.mjs — how the platform gets paid, pinned.

   These are the numbers the owner is shown as money earned. A wrong one is
   not a display bug; it is a lie about their business. So the ledger
   arithmetic, the flight break-even, the durable store, and the restart
   path are all asserted here against a fake supplier and fake Stripe.
   ========================================================================== */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createFulfillment, fileStore } from './fulfillment.mjs';

let pass = 0, fail = 0;
const g = (n) => console.log(`\n${n}`);
const ok = (n, c) => { if (c) { pass++; console.log(`  ok   ${n}`); } else { fail++; console.log(`  FAIL ${n}`); } };
const eq = (n, a, b) => ok(`${n} (${JSON.stringify(a)} === ${JSON.stringify(b)})`, JSON.stringify(a) === JSON.stringify(b));
const near = (n, a, b) => ok(`${n} (${a} ≈ ${b})`, Math.abs(a - b) < 0.011);

const quiet = { log() {}, error() {} };

/* A supplier that books, and one that fails; a Stripe that refunds. */
const okSuppliers = {
  liteapi: { configured: true, book: async () => ({ bookingId: 'LB-1', hotelConfirmationCode: 'HC-77', total: 100 }) },
  duffel: { configured: true, createOrder: async () => ({ bookingReference: 'PNR9', id: 'ord_1' }) },
};
const refunds = [];
const payments = { configured: true, refundSession: async (id) => { refunds.push(id); } };

g('the ledger arithmetic');
{
  const f = createFulfillment({ byKey: okSuppliers, payments, log: quiet });
  f.register('TBT-H1', { kind: 'liteapi-book', payload: {}, money: { sell: 112, net: 100, currency: 'USD' } });
  await f.settle('TBT-H1', 'cs_1', 112);
  const l = f.ledger();
  eq('one settled booking', l.bookings, 1);
  eq('collected is what Stripe reported, not what was quoted', l.lines[0].collected, 112);
  eq('net is what the supplier reported at booking', l.lines[0].net, 100);
  near('processing is 2.9% + 30c on the collected amount', l.lines[0].processing, 112 * 0.029 + 0.30);
  eq('gross margin is collected minus net', l.lines[0].grossMargin, 12);
  near('kept is gross minus processing', l.lines[0].margin, 12 - (112 * 0.029 + 0.30));
  eq('the supplier reference survives onto the line', l.lines[0].supplierRef, 'HC-77');
}

g('what Stripe collected beats what the client claimed');
{
  const f = createFulfillment({ byKey: okSuppliers, payments, log: quiet });
  f.register('TBT-H2', { kind: 'liteapi-book', payload: {}, money: { sell: 999, net: 100 } });
  await f.settle('TBT-H2', 'cs_2', 112);
  eq('a client-supplied sell of 999 is ignored in favour of the webhook amount', f.ledger().lines[0].collected, 112);
}

g('flights: the fee is the difference between profit and loss');
{
  const f = createFulfillment({ byKey: okSuppliers, payments, log: quiet });
  // Fare 200, fee 12 -> sell 212. Duffel takes 3. Processing on 212 ≈ 6.45.
  // (An 8 fee LOSES 1.33 here, which is exactly why the default is 12.)
  f.register('TBT-F1', { kind: 'duffel-order', payload: {}, money: { sell: 212, net: 200, fee: 12, supplierFee: 3 } });
  await f.settle('TBT-F1', 'cs_3', 212);
  const line = f.ledger().lines[0];
  eq('Duffel’s per-order fee is charged against the booking', line.supplierFee, 3);
  eq('gross margin is fee minus Duffel', line.grossMargin, 9);
  ok('and it still nets positive after processing', line.margin > 0);

  const g2 = createFulfillment({ byKey: okSuppliers, payments, log: quiet });
  g2.register('TBT-F0', { kind: 'duffel-order', payload: {}, money: { sell: 200, net: 200, fee: 0, supplierFee: 3 } });
  await g2.settle('TBT-F0', 'cs_4', 200);
  ok('with no fee, every flight LOSES money, and the ledger says so', g2.ledger().lines[0].margin < 0);
}

g('a supplier failure keeps nothing');
{
  const bad = { liteapi: { configured: true, book: async () => { throw new Error('sold out'); } } };
  const f = createFulfillment({ byKey: bad, payments, log: quiet });
  f.register('TBT-X', { kind: 'liteapi-book', payload: {}, money: { sell: 112, net: 100 } });
  const job = await f.settle('TBT-X', 'cs_fail', 112);
  eq('the job is failed, not confirmed', job.state, 'failed');
  ok('the traveller was refunded without asking', job.refunded === true && refunds.includes('cs_fail'));
  eq('and it never reaches the ledger as income', f.ledger().bookings, 0);
  eq('but is counted as a refund', f.ledger().refunded, 1);
}

g('settling is idempotent');
{
  const calls = { n: 0 };
  const once = { liteapi: { configured: true, book: async () => { calls.n++; return { bookingId: 'B' }; } } };
  const f = createFulfillment({ byKey: once, payments, log: quiet });
  f.register('TBT-I', { kind: 'liteapi-book', payload: {}, money: { sell: 50, net: 40 } });
  await f.settle('TBT-I', 'cs_a', 50);
  await f.settle('TBT-I', 'cs_a', 50);   // Stripe retried the webhook
  eq('the supplier is booked exactly once', calls.n, 1);
  eq('and earns exactly one line', f.ledger().bookings, 1);
}

g('the book of record survives a restart');
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tbt-ledger-'));
  const file = path.join(dir, 'fulfillment.json');
  const store = fileStore(file);

  const first = createFulfillment({ byKey: okSuppliers, payments, log: quiet, store });
  first.register('TBT-P', { kind: 'liteapi-book', payload: {}, money: { sell: 112, net: 100 } });
  ok('a pending job is written to disk at registration', fs.existsSync(file) && /TBT-P/.test(fs.readFileSync(file, 'utf8')));
  ok('and no half-written temp file is left behind', !fs.readdirSync(dir).some((n) => n.endsWith('.tmp')));

  // The process dies before the webhook arrives...
  const second = createFulfillment({ byKey: okSuppliers, payments, log: quiet, store });
  eq('...and the new process still knows about the paid booking', second.get('TBT-P')?.state, 'pending');
  await second.settle('TBT-P', 'cs_p', 112);
  eq('so the late webhook settles it', second.get('TBT-P').state, 'confirmed');
  eq('and the earning is on the ledger', second.ledger().margin > 0, true);

  const third = createFulfillment({ byKey: okSuppliers, payments, log: quiet, store });
  eq('a third restart still shows the earning', third.ledger().bookings, 1);
  fs.rmSync(dir, { recursive: true, force: true });
}

g('money defaults are safe');
{
  const f = createFulfillment({ byKey: okSuppliers, payments, log: quiet });
  f.register('TBT-D', { kind: 'liteapi-book', payload: {} });   // no money block at all
  await f.settle('TBT-D', 'cs_d', 0);
  const l = f.ledger().lines[0];
  eq('missing money never becomes NaN or a phantom profit', l.grossMargin, 0);
  ok('every total on the ledger is a finite number', ['collected', 'net', 'processing', 'grossMargin', 'margin'].every((k) => Number.isFinite(f.ledger()[k])));
}

console.log(`\n${pass} passed${fail ? `, ${fail} FAILED` : ''}`);
if (fail) process.exit(1);
