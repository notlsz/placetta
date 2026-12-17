/**
 * payments.mjs — Stripe Checkout.
 *
 * Deliberately uses **hosted Checkout**, not a card form of our own. The
 * browser is redirected to Stripe, the card is entered on Stripe's page, and
 * we never see, transmit or store a card number. That keeps this out of PCI
 * scope entirely, which a hand-rolled card form would not.
 *
 * Flow:
 *   1. client POSTs the cart to /api/checkout/session
 *   2. we create a Checkout Session and hand back its URL
 *   3. browser goes to Stripe, pays, and returns to /#/confirmation/...
 *   4. Stripe POSTs /api/checkout/webhook so we can settle server-side,
 *      which is the only trustworthy confirmation (the redirect can be lost)
 *
 * Env:
 *   STRIPE_SECRET_KEY        sk_test_... (self-serve at dashboard.stripe.com)
 *   STRIPE_PUBLISHABLE_KEY   pk_test_... (safe to expose to the browser)
 *   STRIPE_WEBHOOK_SECRET    whsec_...   (from `stripe listen` or the dashboard)
 */
import crypto from 'node:crypto';
import { hasAll } from './env.mjs';

const API = 'https://api.stripe.com/v1';

/** Stripe takes form-encoded bodies with bracketed paths for nesting. */
export function formEncode(obj, prefix = '', out = new URLSearchParams()) {
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (Array.isArray(v)) v.forEach((item, i) => formEncode(item, `${key}[${i}]`, out));
    else if (typeof v === 'object') formEncode(v, key, out);
    else out.append(key, String(v));
  });
  return out;
}

/** Zero-decimal currencies are quoted in whole units, not cents. */
const ZERO_DECIMAL = new Set(['JPY', 'KRW', 'VND', 'CLP', 'ISK', 'BIF', 'DJF', 'GNF', 'KMF', 'MGA', 'PYG', 'RWF', 'UGX', 'VUV', 'XAF', 'XOF', 'XPF']);
export const toMinorUnits = (amount, currency) =>
  ZERO_DECIMAL.has(String(currency).toUpperCase()) ? Math.round(amount) : Math.round(amount * 100);

export function createPayments(env) {
  const secret = env.STRIPE_SECRET_KEY;
  const publishable = env.STRIPE_PUBLISHABLE_KEY || '';
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET || '';
  const configured = hasAll(env, 'STRIPE_SECRET_KEY');
  const live = /^sk_live_/.test(secret || '');

  async function stripe(path, body, method = 'POST') {
    const res = await fetch(API + path, {
      method,
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Stripe-Version': '2024-06-20',
      },
      body: body ? formEncode(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Stripe ${path}: ${json.error?.message || res.status}`);
    return json;
  }

  /**
   * One Checkout Session for a cart. `items` are already-priced lines from the
   * app; the total is recomputed here so a tampered client cannot set its own
   * price — the browser never dictates what Stripe charges.
   */
  async function createSession({ items, currency = 'USD', origin, email, bookingRef, kind }) {
    if (!configured) throw new Error('Stripe is not configured. Add STRIPE_SECRET_KEY to .env.');
    if (!Array.isArray(items) || !items.length) throw new Error('Nothing to pay for.');

    const line_items = items
      .filter((i) => Number(i.amount) > 0)
      .map((i) => ({
        quantity: 1,
        price_data: {
          currency: String(currency).toLowerCase(),
          unit_amount: toMinorUnits(Number(i.amount), currency),
          product_data: {
            name: String(i.label || 'Travel booking').slice(0, 120),
            ...(i.description ? { description: String(i.description).slice(0, 500) } : {}),
          },
        },
      }));

    if (!line_items.length) throw new Error('Every line came to zero.');

    const session = await stripe('/checkout/sessions', {
      mode: 'payment',
      line_items,
      success_url: `${origin}/#/confirmation/{CHECKOUT_SESSION_ID}?paid=1`,
      cancel_url: `${origin}/#/checkout?cancelled=1`,
      client_reference_id: bookingRef || undefined,
      customer_email: email || undefined,
      metadata: { bookingRef: bookingRef || '', kind: kind || '' },
      payment_intent_data: { metadata: { bookingRef: bookingRef || '' } },
    });

    return { id: session.id, url: session.url, livemode: !!session.livemode };
  }

  async function getSession(id) {
    if (!configured) throw new Error('Stripe is not configured.');
    return stripe(`/checkout/sessions/${encodeURIComponent(id)}`, null, 'GET');
  }

  /** Full refund of a paid Checkout Session, by its payment intent. */
  async function refundSession(sessionId) {
    const s = await getSession(sessionId);
    const pi = typeof s.payment_intent === 'string' ? s.payment_intent : s.payment_intent?.id;
    if (!pi) throw new Error('No payment intent on session.');
    return stripe('/refunds', { payment_intent: pi });
  }

  /**
   * Verify a webhook the way Stripe documents it: HMAC-SHA256 over
   * `${timestamp}.${rawBody}`, compared in constant time, with a tolerance so
   * a replayed old event is rejected.
   */
  function verifyWebhook(rawBody, signatureHeader, toleranceSec = 300) {
    if (!webhookSecret) throw new Error('STRIPE_WEBHOOK_SECRET is not set.');
    const parts = Object.fromEntries(
      String(signatureHeader || '').split(',').map((p) => p.split('=').map((x) => x.trim())),
    );
    const t = parts.t;
    const v1 = parts.v1;
    if (!t || !v1) throw new Error('Malformed Stripe signature header.');

    const age = Math.abs(Math.floor(Date.now() / 1000) - Number(t));
    if (age > toleranceSec) throw new Error('Stripe signature timestamp outside tolerance.');

    const expected = crypto.createHmac('sha256', webhookSecret).update(`${t}.${rawBody}`).digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(v1, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) throw new Error('Stripe signature mismatch.');

    return JSON.parse(rawBody);
  }

  return {
    key: 'stripe',
    configured,
    live,
    publishable,
    hasWebhook: !!webhookSecret,
    createSession,
    getSession,
    refundSession,
    verifyWebhook,
  };
}
