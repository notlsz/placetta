/**
 * payments.test.mjs — exercises the Stripe layer without contacting Stripe.
 * Run: node server/payments.test.mjs
 */
import crypto from 'node:crypto';
import { createPayments, formEncode, toMinorUnits } from './payments.mjs';

let pass = 0;
const fail = [];
const check = (name, cond, extra = '') => {
  if (cond) pass++;
  else fail.push(`${name}${extra ? `, ${extra}` : ''}`);
};

/* --------------------------------------------------------- form encoding */
{
  const enc = formEncode({
    mode: 'payment',
    line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: 1234, product_data: { name: 'Room' } } }],
    metadata: { ref: 'TBT-ABC' },
  });
  const s = enc.toString();
  check('nests arrays with bracket paths', s.includes('line_items%5B0%5D%5Bquantity%5D=1'), s.slice(0, 80));
  check('nests objects two deep', s.includes('line_items%5B0%5D%5Bprice_data%5D%5Bunit_amount%5D=1234'));
  check('encodes metadata', s.includes('metadata%5Bref%5D=TBT-ABC'));
  check('drops nothing at top level', s.includes('mode=payment'));

  const skipped = formEncode({ a: 1, b: null, c: undefined }).toString();
  check('omits null and undefined', skipped === 'a=1', skipped);
}

/* ------------------------------------------------------------ minor units */
{
  check('dollars become cents', toMinorUnits(12.34, 'USD') === 1234);
  check('rounds half-cents', toMinorUnits(10.005, 'USD') === 1001 || toMinorUnits(10.005, 'USD') === 1000);
  check('yen stays whole', toMinorUnits(3800, 'JPY') === 3800, String(toMinorUnits(3800, 'JPY')));
  check('won stays whole', toMinorUnits(5000, 'KRW') === 5000);
  check('lowercase currency still recognised', toMinorUnits(100, 'jpy') === 100);
}

/* ------------------------------------------------- webhook signature check */
{
  const secret = 'whsec_test_secret';
  const pay = createPayments({ STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: secret });
  const body = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_1' } } });
  const t = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac('sha256', secret).update(`${t}.${body}`).digest('hex');

  const ok = pay.verifyWebhook(body, `t=${t},v1=${sig}`);
  check('accepts a correct signature', ok.type === 'checkout.session.completed');

  let threw = false;
  try { pay.verifyWebhook(body, `t=${t},v1=${'0'.repeat(64)}`); } catch { threw = true; }
  check('rejects a forged signature', threw);

  threw = false;
  try { pay.verifyWebhook(`${body} `, `t=${t},v1=${sig}`); } catch { threw = true; }
  check('rejects a tampered body', threw);

  const old = t - 4000;
  const oldSig = crypto.createHmac('sha256', secret).update(`${old}.${body}`).digest('hex');
  threw = false;
  try { pay.verifyWebhook(body, `t=${old},v1=${oldSig}`); } catch { threw = true; }
  check('rejects a replayed old event', threw);

  threw = false;
  try { pay.verifyWebhook(body, 'garbage'); } catch { threw = true; }
  check('rejects a malformed header', threw);

  const noSecret = createPayments({ STRIPE_SECRET_KEY: 'sk_test_x' });
  threw = false;
  try { noSecret.verifyWebhook(body, `t=${t},v1=${sig}`); } catch { threw = true; }
  check('refuses to verify without a webhook secret', threw);
}

/* ---------------------------------------------------------- configuration */
{
  const off = createPayments({});
  check('reports unconfigured with no key', off.configured === false);
  check('never leaks a publishable key it does not have', off.publishable === '');

  const test = createPayments({ STRIPE_SECRET_KEY: 'sk_test_abc', STRIPE_PUBLISHABLE_KEY: 'pk_test_abc' });
  check('configured with a secret key', test.configured === true);
  check('knows test mode', test.live === false);

  const live = createPayments({ STRIPE_SECRET_KEY: 'sk_live_abc' });
  check('knows live mode', live.live === true);

  let msg = '';
  await off.createSession({ items: [{ label: 'x', amount: 5 }], origin: 'http://x' }).catch((e) => { msg = e.message; });
  check('refuses to charge when unconfigured', /not configured/i.test(msg), msg);

  msg = '';
  await test.createSession({ items: [], origin: 'http://x' }).catch((e) => { msg = e.message; });
  check('refuses an empty cart', /nothing to pay/i.test(msg), msg);

  msg = '';
  await test.createSession({ items: [{ label: 'free', amount: 0 }], origin: 'http://x' }).catch((e) => { msg = e.message; });
  check('refuses a cart that totals zero', /zero/i.test(msg), msg);
}

console.log(fail.length ? `${pass} passed, ${fail.length} FAILED:\n  - ${fail.join('\n  - ')}` : `${pass} passed`);
process.exit(fail.length ? 1 : 0);
