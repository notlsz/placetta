/**
 * fulfillment.mjs — turns a settled payment into a real reservation.
 *
 * The order of operations is the whole design: the traveller is charged
 * FIRST (Stripe), and only when the webhook proves the money landed does
 * this module call the supplier's book endpoint. If the supplier then
 * fails — the room sold out in the gap, the offer expired — the payment is
 * automatically refunded and the failure recorded, so money and inventory
 * can never disagree silently.
 *
 * Instructions are registered when the checkout session is created and
 * settled exactly once; settling is idempotent because Stripe retries
 * webhooks.
 */

import fs from 'node:fs';
import path from 'node:path';

/* Card processing, so the margin reported is the one you keep. Stripe's
   published US card rate; override in .env if your account differs. */
const PROCESSING_PCT = Number(process.env.PROCESSING_PCT ?? 2.9);
const PROCESSING_FIXED = Number(process.env.PROCESSING_FIXED ?? 0.30);

/**
 * A JSON file store with an atomic write, so a crash mid-save can never
 * leave a half-written book of record. No database, no dependency.
 */
export function fileStore(file) {
  return {
    load() {
      try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return {}; }
    },
    save(data) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
      fs.renameSync(tmp, file);
    },
  };
}

export function createFulfillment({ byKey, payments, log = console, store = null }) {
  /** ref -> { kind, payload, money, state, result, error, sessionId, ledger } */
  const jobs = new Map();

  // A booking that is paid for but not yet booked must survive a restart:
  // the webhook that settles it can arrive minutes later, after a deploy.
  if (store?.load) {
    try {
      for (const [ref, job] of Object.entries(store.load() || {})) jobs.set(ref, job);
      log.log(`[fulfil] restored ${jobs.size} job(s)`);
    } catch (e) { log.error('[fulfil] could not restore jobs:', e.message); }
  }
  const persist = () => { try { store?.save?.(Object.fromEntries(jobs)); } catch (e) { log.error('[fulfil] persist failed:', e.message); } };

  /**
   * `money` is what this booking is worth to the platform, written down at
   * registration so it can never be argued with later:
   *   sell     what the traveller is charged (the Stripe total)
   *   net      what the supplier is owed (wholesale rate, or the fare)
   *   fee      a flat platform fee on retail-priced products (flights)
   *   supplierFee  what the supplier charges us per order (Duffel: $3)
   */
  function register(ref, instruction) {
    if (!ref || !instruction?.kind) return false;
    const money = { sell: 0, net: 0, fee: 0, supplierFee: 0, currency: 'USD', ...(instruction.money || {}) };
    jobs.set(ref, { ...instruction, money, state: 'pending', result: null, error: null, registeredAt: Date.now() });
    persist();
    return true;
  }

  const get = (ref) => jobs.get(ref) || null;

  /* Every confirmed booking becomes one honest line: what came in, what
     went out, what stayed. Processing is estimated from the configured
     rate so the margin shown is the margin you actually keep. */
  function ledgerLine(job) {
    const m = job.money || {};
    const collected = job.collected != null ? job.collected : m.sell;
    // Nothing collected means nothing to reconcile: an all-zero line, never
    // a fabricated debt. Otherwise the registered net (from the server-side
    // prebook) is what we agreed to pay; the supplier's reported total is a
    // fallback only when nothing was registered.
    const net = !(collected > 0) ? 0
      : (m.net > 0 ? m.net : (job.result?.netTotal ?? job.result?.total ?? 0));
    const processing = Math.round((collected * (PROCESSING_PCT / 100) + PROCESSING_FIXED) * 100) / 100;
    const gross = Math.round((collected - net - (m.supplierFee || 0)) * 100) / 100;
    return {
      ref: job.ref, kind: job.kind, currency: m.currency,
      collected: Math.round(collected * 100) / 100,
      net: Math.round(net * 100) / 100,
      supplierFee: m.supplierFee || 0,
      processing,
      grossMargin: gross,
      margin: Math.round((gross - processing) * 100) / 100,
      settledAt: job.settledAt,
      supplierRef: job.result?.bookingReference || job.result?.hotelConfirmationCode || job.result?.bookingId || null,
    };
  }

  /** The book of record: every settled booking and what it earned. */
  function ledger() {
    const lines = [...jobs.values()].filter((j) => j.state === 'confirmed').map(ledgerLine);
    const by = (k) => Math.round(lines.reduce((s, l) => s + (l[k] || 0), 0) * 100) / 100;
    return {
      bookings: lines.length,
      collected: by('collected'),
      net: by('net'),
      processing: by('processing'),
      grossMargin: by('grossMargin'),
      margin: by('margin'),
      refunded: [...jobs.values()].filter((j) => j.refunded).length,
      pending: [...jobs.values()].filter((j) => j.state === 'pending').length,
      lines: lines.sort((a, b) => (b.settledAt || 0) - (a.settledAt || 0)),
    };
  }

  /** Execute one instruction against its supplier. */
  async function execute(job) {
    if (job.kind === 'duffel-order') {
      const duffel = byKey.duffel;
      if (!duffel?.configured) throw new Error('Duffel is not configured.');
      return duffel.createOrder(job.payload);
    }
    if (job.kind === 'liteapi-book') {
      const lite = byKey.liteapi;
      if (!lite?.configured) throw new Error('LiteAPI is not configured.');
      return lite.book(job.payload);
    }
    throw new Error(`Unknown fulfillment kind: ${job.kind}`);
  }

  /**
   * Called from the payment webhook. Idempotent: a job settles once, and
   * Stripe's webhook retries find the finished state, not a second booking.
   */
  async function settle(ref, sessionId, collected = null) {
    const job = jobs.get(ref);
    if (!job) return null;                       // nothing supplier-side to do
    if (job.state !== 'pending') return job;     // webhook retry, already handled
    job.ref = ref;
    job.state = 'running';
    job.sessionId = sessionId || job.sessionId;
    // What Stripe actually collected, in major units, from the webhook —
    // the one number the client can never have influenced.
    if (collected != null) job.collected = collected;
    persist();

    try {
      job.result = await execute(job);
      job.state = 'confirmed';
      job.settledAt = Date.now();
      const line = ledgerLine(job);
      log.log(`[fulfil] ${ref}: confirmed (${job.kind}) — collected ${line.collected}, net ${line.net}, margin ${line.margin} ${line.currency}`);
    } catch (err) {
      job.error = err.message;
      job.state = 'failed';
      log.error(`[fulfil] ${ref}: ${job.kind} failed, ${err.message}`);
      // The traveller has paid for something the supplier cannot deliver:
      // give the money back without being asked.
      if (job.sessionId && payments?.configured) {
        try {
          await payments.refundSession(job.sessionId);
          job.refunded = true;
          log.log(`[fulfil] ${ref}: payment refunded`);
        } catch (re) {
          job.refunded = false;
          log.error(`[fulfil] ${ref}: REFUND FAILED, ${re.message} (manual action needed)`);
        }
      }
    }
    persist();
    return job;
  }

  return { register, get, settle, ledger, ledgerLine };
}
