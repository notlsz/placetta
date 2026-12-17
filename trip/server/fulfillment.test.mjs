/**
 * fulfillment.test.mjs — payment-to-reservation engine, no network.
 * Run: node server/fulfillment.test.mjs
 */
import assert from 'node:assert';
import { createFulfillment } from './fulfillment.mjs';

let passed = 0;
const fail = [];
const test = async (name, fn) => {
  try { await fn(); passed++; console.log(`  ok   ${name}`); }
  catch (e) { fail.push(name); console.error(`  FAIL ${name}\n       ${e.message}`); }
};

const silent = { log: () => {}, error: () => {} };

await test('a paid booking becomes a supplier order exactly once', async () => {
  let orders = 0;
  const f = createFulfillment({
    byKey: { duffel: { configured: true, createOrder: async (p) => { orders++; return { orderId: 'ord_1', bookingReference: 'PNR123', payload: p }; } } },
    payments: { configured: true },
    log: silent,
  });
  f.register('TBT-1', { kind: 'duffel-order', payload: { offerId: 'off_1', currency: 'USD', amount: 420, passengers: [] } });

  const job = await f.settle('TBT-1', 'cs_1');
  assert.equal(job.state, 'confirmed');
  assert.equal(job.result.bookingReference, 'PNR123');
  assert.equal(orders, 1);

  // Stripe retries webhooks — the retry must find the result, not book twice.
  const again = await f.settle('TBT-1', 'cs_1');
  assert.equal(again.state, 'confirmed');
  assert.equal(orders, 1);
});

await test('a hotel booking routes to LiteAPI with holder and guests', async () => {
  let got = null;
  const f = createFulfillment({
    byKey: { liteapi: { configured: true, book: async (p) => { got = p; return { bookingId: 'bk_9', hotelConfirmationCode: 'HTL-77' }; } } },
    payments: { configured: true },
    log: silent,
  });
  f.register('TBT-2', { kind: 'liteapi-book', payload: { prebookId: 'pb_5', holder: { firstName: 'Ada', lastName: 'Byron', email: 'a@x.com' }, guests: [] } });
  const job = await f.settle('TBT-2', 'cs_2');
  assert.equal(job.state, 'confirmed');
  assert.equal(job.result.hotelConfirmationCode, 'HTL-77');
  assert.equal(got.prebookId, 'pb_5');
});

await test('a supplier failure refunds the payment automatically', async () => {
  let refunded = null;
  const f = createFulfillment({
    byKey: { duffel: { configured: true, createOrder: async () => { throw new Error('offer expired'); } } },
    payments: { configured: true, refundSession: async (id) => { refunded = id; return { id: 're_1' }; } },
    log: silent,
  });
  f.register('TBT-3', { kind: 'duffel-order', payload: {} });
  const job = await f.settle('TBT-3', 'cs_3');
  assert.equal(job.state, 'failed');
  assert.equal(job.error, 'offer expired');
  assert.equal(job.refunded, true);
  assert.equal(refunded, 'cs_3');
});

await test('a failed refund is flagged loudly, not swallowed', async () => {
  const f = createFulfillment({
    byKey: { liteapi: { configured: true, book: async () => { throw new Error('sold out'); } } },
    payments: { configured: true, refundSession: async () => { throw new Error('stripe down'); } },
    log: silent,
  });
  f.register('TBT-4', { kind: 'liteapi-book', payload: {} });
  const job = await f.settle('TBT-4', 'cs_4');
  assert.equal(job.state, 'failed');
  assert.equal(job.refunded, false);
});

await test('an unconfigured supplier fails cleanly and refunds', async () => {
  let refunded = false;
  const f = createFulfillment({
    byKey: {},
    payments: { configured: true, refundSession: async () => { refunded = true; return {}; } },
    log: silent,
  });
  f.register('TBT-5', { kind: 'duffel-order', payload: {} });
  const job = await f.settle('TBT-5', 'cs_5');
  assert.equal(job.state, 'failed');
  assert.ok(refunded);
});

await test('a booking with no instruction settles as a no-op', async () => {
  const f = createFulfillment({ byKey: {}, payments: { configured: false }, log: silent });
  assert.equal(await f.settle('TBT-none', 'cs_x'), null);
});

await test('registration validates its inputs', async () => {
  const f = createFulfillment({ byKey: {}, payments: {}, log: silent });
  assert.equal(f.register('', { kind: 'duffel-order' }), false);
  assert.equal(f.register('TBT-6', {}), false);
  assert.equal(f.get('TBT-6'), null);
});

console.log(fail.length ? `${passed} passed, ${fail.length} FAILED` : `${passed} passed`);
process.exit(fail.length ? 1 : 0);
