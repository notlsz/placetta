/**
 * api.mjs — the /api surface the browser talks to.
 *
 * The client never holds supplier credentials. It calls these routes; the
 * server signs and forwards to whichever supplier is configured, then returns
 * one neutral shape regardless of which supplier answered.
 */
import { loadEnv } from './env.mjs';
import { createAmadeus } from './providers/amadeus.mjs';
import { createExpedia } from './providers/expedia.mjs';
import { createBooking } from './providers/booking.mjs';
import { createOsm } from './providers/osm.mjs';
import { createDuffel } from './providers/duffel.mjs';
import { createDbRail } from './providers/db.mjs';
import { createHotelbeds } from './providers/hotelbeds.mjs';
import { createLiteApi } from './providers/liteapi.mjs';
import { createTravelpayouts } from './providers/travelpayouts.mjs';
import { createRakuten } from './providers/rakuten.mjs';
import { createXotelo } from './providers/xotelo.mjs';
import { createPayments } from './payments.mjs';
import { guard } from './guardian.mjs';
import { solve, explain } from './solver.mjs';
import { flightEntitlement, deniedBoardingEntitlement, walkedGuestEntitlement, summarise } from './entitlements.mjs';
import { buildClaim, advance, ledger, rebuttalFor } from './claims.mjs';
import { open as openBudget, allow, ratio } from './ltb.mjs';
import { createSupabase } from './supabase.mjs';
import { mergeStays, mergeFlights, fanOut } from './bestrate.mjs';
import { createFulfillment, fileStore } from './fulfillment.mjs';
import { createAssistant } from './ai.mjs';

export function createApi(rootDir) {
  const env = loadEnv(rootDir);
  // Order is preference: pick() takes the first configured provider that
  // supports a product. Content-rich contracted suppliers first, instant
  // self-serve next, keyless community data last as the always-on fallback.
  const providers = [
    createExpedia(env), createBooking(env), createHotelbeds(env), createLiteApi(env),
    createRakuten(env), createDuffel(env), createAmadeus(env), createTravelpayouts(env),
    createOsm(env), createDbRail(env),
  ];
  const byKey = Object.fromEntries(providers.map((p) => [p.key, p]));
  const payments = createPayments(env);
  const fulfillment = createFulfillment({ byKey, payments, store: fileStore(new URL('./data/fulfillment.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')) });
  const db = createSupabase(env);

  /** First configured provider that supports the product. */
  function pick(product, preferred) {
    if (preferred && byKey[preferred]?.configured && byKey[preferred].supports[product]) return byKey[preferred];
    return providers.find((p) => p.configured && p.supports[product]) || null;
  }

  /**
   * The money-per-booking lever: suppliers flagged netRates return wholesale
   * prices, and the platform's margin is added BEFORE display and before the
   * best-rate merge, so ranking always compares true sell prices and Stripe
   * charges what the traveller saw. Retail suppliers pass through untouched.
   */
  const markupFactor = 1 + Math.max(0, Number(env.PLATFORM_MARKUP_PCT) || 0) / 100;
  /* Flights are retail-priced, so no percentage applies. Without a fee each
     order LOSES money: Duffel charges $3 per order and card processing takes
     the rest. This is the line that makes air break even. */
  const flightFee = Math.max(0, Number(env.PLATFORM_FLIGHT_FEE ?? 12) || 0);
  const DUFFEL_ORDER_FEE = 3;
  function toSellPrices(provider, list) {
    if (!provider.netRates || markupFactor === 1) return list;
    return (list || []).map((r) => ({
      ...r,
      ...(r.total != null ? { total: Math.round(r.total * markupFactor * 100) / 100, netTotal: r.total } : {}),
      ...(r.nightly != null ? { nightly: Math.round(r.nightly * markupFactor) } : {}),
    }));
  }

  /** Every configured supplier for a product — the best-rate fan-out set. */
  function all(product) {
    return providers.filter((p) => p.configured && p.supports[product]);
  }

  const routes = {
    '/api/health': async () => ({
      ok: true,
      providers: providers.map((p) => ({
        key: p.key, label: p.label, configured: p.configured,
        supports: p.supports, hasPricing: p.hasPricing !== false, note: p.note || null,
      })),
      stays: pick('stays')?.key || null,
      flights: pick('flights')?.key || null,
      trains: pick('trains')?.key || null,
    }),

    /* What the browser is allowed to know. Publishable keys only — the
       secret key and service-role key never appear here. */
    '/api/config': async () => ({
      auth: {
        supabase: db.configured,
        url: db.configured ? db.url : null,
        anonKey: db.configured ? db.anonKey : null,
        google: db.configured,          // Google sign-in rides on Supabase OAuth
      },
      payments: {
        stripe: payments.configured,
        publishableKey: payments.publishable || null,
        live: payments.live,
        webhook: payments.hasWebhook,
      },
      pricing: { markupPct: Math.max(0, Number(env.PLATFORM_MARKUP_PCT) || 0), flightFee: Math.max(0, Number(env.PLATFORM_FLIGHT_FEE ?? 12) || 0) },
      suppliers: { stays: pick('stays')?.key || null, flights: pick('flights')?.key || null },
      ai: { enabled: !!(env.AI_BASE_URL || env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN), name: 'Tor' },
    }),

    /* Create a Stripe Checkout Session. The client sends the cart; the server
       prices it and Stripe collects the card on its own page. */
    '/api/checkout/session': async (q, body, ctx) => {
      if (!payments.configured) {
        return { error: 'stripe_not_configured', message: 'Add STRIPE_SECRET_KEY to .env to take real payments.' };
      }
      // A card is charged only for something that will actually be issued:
      // a membership, or a booking a configured supplier will fulfil once the
      // webhook proves payment. Catalogue fares (trains, cars, generated
      // stays) are indicative and must never reach Stripe.
      const fk = body?.fulfillment?.kind;
      const bookable = body?.kind === 'membership'
        || (fk === 'duffel-order' && byKey.duffel?.configured)
        || (fk === 'liteapi-book' && byKey.liteapi?.configured);
      if (!bookable) {
        return {
          error: 'not_bookable',
          reason: `Live booking for ${body?.kind || 'this'} is not connected yet. The price shown is indicative and your card was not charged.`,
        };
      }
      try {
        const session = await payments.createSession({
          items: body?.items || [],
          currency: body?.currency || 'USD',
          origin: ctx.origin,
          email: body?.email,
          bookingRef: body?.bookingRef,
          kind: body?.kind,
        });

        // A live supplier booking rides along as a fulfillment instruction,
        // executed only when the webhook proves payment. The Duffel amount is
        // re-read from the offer server-side — the client never prices it.
        if (body?.fulfillment?.kind === 'duffel-order' && byKey.duffel?.configured) {
          try {
            const offer = await byKey.duffel.getOffer(body.fulfillment.offerId);
            fulfillment.register(body.bookingRef, {
              kind: 'duffel-order',
              money: {
                sell: Math.round((Number(offer.price) + flightFee) * 100) / 100,
                net: Number(offer.price),
                fee: flightFee,
                supplierFee: DUFFEL_ORDER_FEE,
                currency: offer.currency || 'USD',
              },
              payload: {
                offerId: body.fulfillment.offerId,
                currency: offer.currency,
                amount: offer.price,
                passengers: (body.fulfillment.passengers || []).map((p, i) => ({
                  ...p, id: p.id || offer.passengers?.[i]?.id,
                })),
              },
            });
          } catch (e) { console.error('[api] duffel fulfillment not registered:', e.message); }
        } else if (body?.fulfillment?.kind === 'liteapi-book' && byKey.liteapi?.configured) {
          // The client sends back the prebook it holds; the money is derived
          // from the NET the supplier quoted, never from a client-supplied sell.
          const net = Number(body.fulfillment.netTotal) || 0;
          fulfillment.register(body.bookingRef, {
            kind: 'liteapi-book',
            money: {
              sell: Math.round(net * markupFactor * 100) / 100,
              net,
              fee: 0,
              supplierFee: 0,
              currency: body.fulfillment.currency || 'USD',
            },
            payload: {
              prebookId: body.fulfillment.prebookId,
              holder: body.fulfillment.holder || {},
              guests: body.fulfillment.guests || [],
            },
          });
        }

        // Record the intent before sending anyone to Stripe, so the webhook
        // has a row to settle against.
        if (db.configured && db.hasServiceRole && body?.booking) {
          try {
            await db.insertBooking({
              ...body.booking,
              ref: body.bookingRef,
              status: 'pending',
              paid: false,
              user_id: (await db.userFromToken(ctx.token))?.id || null,
            });
          } catch (e) { console.error('[api] booking insert failed:', e.message); }
        }
        return session;
      } catch (err) {
        return { error: 'stripe_error', message: err.message };
      }
    },

    /* Confirmation after the redirect back. */
    '/api/checkout/status': async (q) => {
      if (!payments.configured) return { error: 'stripe_not_configured' };
      if (!q.id) return { error: 'missing_session' };
      try {
        const s = await payments.getSession(q.id);
        return {
          id: s.id,
          paid: s.payment_status === 'paid',
          status: s.payment_status,
          amount: s.amount_total,
          currency: s.currency,
          email: s.customer_details?.email || null,
          bookingRef: s.client_reference_id || s.metadata?.bookingRef || null,
        };
      } catch (err) {
        return { error: 'stripe_error', message: err.message };
      }
    },

    '/api/stays': async (q) => {
      const lat = q.lat ? Number(q.lat) : undefined;
      const lng = q.lng ? Number(q.lng) : undefined;
      if ((lat !== undefined && !(Number.isFinite(lat) && Math.abs(lat) <= 90))
        || (lng !== undefined && !(Number.isFinite(lng) && Math.abs(lng) <= 180))) {
        return { error: 'bad_coordinates', message: 'lat must be within ±90 and lng within ±180.' };
      }
      const params = {
        cityCode: q.cityCode,
        lat,
        lng,
        cityName: q.city || '',
        radius: Number(q.radius) || 12000,
        regionId: q.regionId,
        cityId: q.cityId,
        coordinates: q.lat && q.lng ? { latitude: Number(q.lat), longitude: Number(q.lng), radius: 20 } : undefined,
        checkin: q.checkin,
        checkout: q.checkout,
        adults: Number(q.adults) || 2,
        rooms: Number(q.rooms) || 1,
        currency: q.currency || 'USD',
        limit: Math.min(1000, Number(q.limit) || 30),
      };

      // Explicit supplier requested — answer with exactly that one.
      if (q.provider) {
        const provider = pick('stays', q.provider);
        if (!provider) return { error: 'no_provider', message: 'That supplier is not configured.' };
        const { lists, errors } = await fanOut([provider], 'searchStays', params, { timeoutMs: 30000 });
        if (errors.length) return { error: 'supplier_failed', message: errors[0].error };
        const results = toSellPrices(provider, lists[0] || []);
        return { provider: provider.key, hasPricing: provider.hasPricing !== false, count: results.length, results };
      }

      const candidates = all('stays');
      if (!candidates.length) return { error: 'no_provider', message: 'No stay supplier is configured. Add credentials to .env.' };
      if (candidates.length === 1) {
        // Same time budget as the fan-out: a search that cannot answer in
        // 30s must fail fast so the client can fall back, not hang skeletons.
        const { lists, errors } = await fanOut(candidates, 'searchStays', params, { timeoutMs: 30000 });
        if (errors.length) return { error: 'supplier_failed', message: errors[0].error };
        const results = toSellPrices(candidates[0], lists[0] || []);
        return { provider: candidates[0].key, hasPricing: candidates[0].hasPricing !== false, count: results.length, results };
      }

      // Best rate: every supplier at once, same property recognised across
      // sellers, cheapest price kept, all offers on `rates` for the compare UI.
      // Overpass regularly needs 15-25s under load; do not guillotine the
      // keyless supplier that guarantees the page an answer.
      const { lists, errors } = await fanOut(candidates, 'searchStays', params, { timeoutMs: 30000 });
      const results = mergeStays(lists.map((list, i) => toSellPrices(candidates[i], list)));
      return {
        provider: 'best-rate',
        providers: candidates.map((p) => p.key),
        hasPricing: candidates.some((p) => p.hasPricing !== false),
        count: results.length,
        results,
        ...(errors.length ? { degradedSuppliers: errors } : {}),
      };
    },

    '/api/flights': async (q) => {
      const params = {
        from: q.from,
        to: q.to,
        depart: q.depart,
        returnDate: q.return || '',
        adults: Number(q.adults) || 1,
        children: Number(q.children) || 0,
        cabin: q.cabin || 'economy',
        currency: q.currency || 'USD',
        limit: Number(q.limit) || 20,
      };

      if (q.provider) {
        const provider = pick('flights', q.provider);
        if (!provider) return { error: 'no_provider', message: 'That supplier is not configured.' };
        const results = await provider.searchFlights(params);
        return { provider: provider.key, count: results.length, results };
      }

      const candidates = all('flights');
      if (!candidates.length) return { error: 'no_provider', message: 'No flight supplier is configured. Add credentials to .env.' };
      if (candidates.length === 1) {
        const { lists, errors } = await fanOut(candidates, 'searchFlights', params, { timeoutMs: 20000 });
        if (errors.length) return { error: 'supplier_failed', message: errors[0].error };
        const results = lists[0] || [];
        return { provider: candidates[0].key, count: results.length, results };
      }

      const { lists, errors } = await fanOut(candidates, 'searchFlights', params);
      const results = mergeFlights(lists);
      return {
        provider: 'best-rate',
        providers: candidates.map((p) => p.key),
        count: results.length,
        results,
        ...(errors.length ? { degradedSuppliers: errors } : {}),
      };
    },

    /* Refresh a flight offer just before checkout: current price, expiry,
       and the passenger ids the airline order will need. */
    '/api/flights/offer': async (q) => {
      const duffel = byKey.duffel;
      if (!duffel?.configured) return { error: 'no_provider', message: 'Duffel is not configured.' };
      if (!q.id) return { error: 'missing_offer' };
      try {
        return await duffel.getOffer(q.id);
      } catch (err) {
        return { error: 'offer_stale', message: err.message };
      }
    },

    /* Lock a hotel rate before checkout. Returns the SELL price — the net
       rate with the platform margin applied, which is what Stripe charges. */
    '/api/stays/prebook': async (q, body) => {
      const lite = byKey.liteapi;
      if (!lite?.configured) return { error: 'no_provider', message: 'LiteAPI is not configured.' };
      if (!body?.offerId) return { error: 'missing_offer' };
      try {
        const held = await lite.prebook(body.offerId);
        return {
          ...held,
          total: held.total != null ? Math.round(held.total * markupFactor * 100) / 100 : null,
          netTotal: held.total ?? null,
        };
      } catch (err) {
        return { error: 'prebook_failed', message: err.message };
      }
    },

    /* One live property by id. Live results normally live only in the
       browser tab that searched; this makes a live hotel URL survive a
       refresh, a share, and a card handed over by Tor. Backed by the same
       cached search, so it costs no extra supplier call. */
    '/api/stays/one': async (q) => {
      if (!q.id) return { error: 'missing_id' };
      const candidates = all('stays');
      if (!candidates.length) return { error: 'no_provider' };
      const params = {
        lat: q.lat ? Number(q.lat) : undefined,
        lng: q.lng ? Number(q.lng) : undefined,
        cityName: q.city || '',
        radius: 12000,
        checkin: q.checkin, checkout: q.checkout,
        adults: Number(q.adults) || 2, rooms: 1,
        currency: q.currency || 'USD', limit: 600,
      };
      const { lists } = await fanOut(candidates, 'searchStays', params, { timeoutMs: 30000 });
      const merged = mergeStays(lists.map((list, i) => toSellPrices(candidates[i], list)));
      const row = merged.find((r) => r.id === q.id);
      return row ? { result: row } : { error: 'not_found' };
    },

    /* Rich supplier content for one LiteAPI property: description,
       facilities, real photos, and genuine guest reviews. */
    '/api/stays/details': async (q) => {
      const lite = byKey.liteapi;
      if (!lite?.configured) return { error: 'no_provider' };
      if (!q.id) return { error: 'missing_id' };
      try {
        const [details, reviews] = await Promise.all([
          lite.hotelDetails(q.id),
          lite.hotelReviews(q.id).catch(() => []),
        ]);
        return { details, reviews };
      } catch (err) {
        return { error: 'details_failed', message: err.message };
      }
    },

    /* How the platform gets paid, per booking, in one honest table:
       collected (Stripe), net (supplier), processing, and what stayed. */
    '/api/revenue': async () => ({
      ...fulfillment.ledger(),
      config: { markupPct: Math.max(0, Number(env.PLATFORM_MARKUP_PCT) || 0), flightFee, duffelOrderFee: DUFFEL_ORDER_FEE },
    }),

    /* What you are owed. Works for ANY booking, not only ours: the traveller
       gives the facts of the disruption and gets back the entitlement with
       the rule behind every line, plus a filing packet addressed to the
       counterparty. This is the front door for people burned last month,
       and it needs no supplier contract at all. */
    '/api/claims/check': async (q, body) => {
      const f = body || {};
      const out = [];

      if (f.kind === 'flight') {
        out.push(flightEntitlement({
          distanceKm: Number(f.distanceKm) || 1500,
          delayHours: Number(f.delayHours) || 0,
          cancelled: !!f.cancelled,
          noticeDays: f.noticeDays != null ? Number(f.noticeDays) : null,
          cause: f.cause || 'airline',
          passengers: Math.max(1, Number(f.passengers) || 1),
          jurisdiction: f.jurisdiction || 'eu',
          fareTotal: Number(f.fareTotal) || 0,
          rerouted: !!f.rerouted,
        }));
        if (f.deniedBoarding) {
          out.push(deniedBoardingEntitlement({
            fareOneWay: Number(f.fareOneWay) || (Number(f.fareTotal) || 0) / 2,
            arrivalDelayHours: Number(f.arrivalDelayHours) || 0,
            domestic: f.domestic !== false,
          }));
        }
      }
      if (f.kind === 'stay') {
        out.push(walkedGuestEntitlement({
          paidTotal: Number(f.paidTotal) || 0,
          replacementTotal: Number(f.replacementTotal) || 0,
          nights: Math.max(1, Number(f.nights) || 1),
        }));
      }

      const owed = summarise(out);
      const filings = Object.entries(owed.totals).map(([currency, amount]) => buildClaim({
        bookingRef: f.bookingRef || null,
        incidentAt: f.incidentAt ? Date.parse(f.incidentAt) : Date.now(),
        country: f.country || null,
        counterparty: f.counterparty || null,
        amount, currency,
        passengers: Math.max(1, Number(f.passengers) || 1),
        basis: owed.basis,
        evidence: f.evidence || [],
        refundRight: owed.refundRight,
        dutyOfCare: owed.dutyOfCare,
      }));
      return { owed, filings };
    },

    /* Move a claim through its life, and answer the standard refusals. */
    '/api/claims/advance': async (q, body) => {
      const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
      if (!isObj(body?.claim) || !isObj(body?.event)) return { error: 'missing', message: 'claim and event must be objects.' };
      return { claim: advance(body.claim, body.event), rebuttal: body.event.reason ? rebuttalFor(body.event.reason) : null };
    },

    '/api/claims/ledger': async (q, body) => {
      const claims = body?.claims ?? [];
      if (!Array.isArray(claims) || claims.some((c) => !c || typeof c !== 'object')) {
        return { error: 'bad_request', message: 'claims must be an array of claim objects.' };
      }
      return { ledger: ledger(claims) };
    },

    /* The solver. Multi-origin, multi-constraint trips: the query class that
       has no form anywhere because it is an optimisation, not a search.

       The LLM's only job upstream is turning words into this spec. From here
       it is arithmetic, so the answer is optimal rather than plausible. The
       search budget is set by how committed the traveller is: a browser gets
       a narrow cached pass, someone with a ceiling and a card gets the
       exhaustive one. That asymmetry is the whole business. */
    '/api/solve': async (q, body) => {
      const spec = body?.spec;
      if (!spec?.origins?.length) return { error: 'missing_origins' };

      const budget = openBudget(body.session || {});
      const gate = allow(budget, { kind: 'search', live: budget.liveRepricing });
      if (!gate.go) return { error: 'budget', note: gate.note, budget };

      const inventory = body.inventory || {};
      const out = solve({ ...spec, limit: Math.min(spec.limit ?? 10, budget.solverBreadth) }, inventory);

      return {
        ...out,
        explanation: explain(out.best),
        budget: {
          tier: budget.tier, used: budget.used, of: budget.searchBudget,
          livePricing: budget.liveRepricing, spendUsd: budget.spendUsd,
        },
        ratio: ratio(body.stats || {}),
      };
    },

    /* The Guardian: what is happening to a booking right now, what we have
       prepared about it, and what the traveller is owed.

       The client posts the booking it holds plus anything it already knows;
       the server observes what only it can see (the supplier's own view of
       the reservation, today's price for the same room) and returns a
       verdict. It never books, refunds, or charges: every step it proposes
       carries needsApproval, and the money moves on the traveller's tap. */
    '/api/guardian': async (q, body) => {
      const booking = body?.booking;
      if (!booking?.ref) return { error: 'missing_booking' };
      const observed = { ...(body.observed || {}), now: Date.now() };

      // What does the supplier say about the reservation we were paid for?
      const lite = byKey.liteapi;
      const supplierId = booking.supplier?.bookingId;
      if (lite?.configured && supplierId && observed.supplierStatus == null) {
        try {
          const live = await lite.getBooking(supplierId);
          observed.supplierStatus = live?.status
            ? String(live.status).toLowerCase().includes('cancel') ? 'cancelled' : 'ok'
            : 'missing';
        } catch { /* unreachable is not the same as missing, so say nothing */ }
      }

      return guard(booking, observed);
    },

    /* Cancel a supplier-side booking. Refunds follow the rate's own policy,
       which LiteAPI reports back. */
    '/api/bookings/cancel': async (q, body) => {
      const lite = byKey.liteapi;
      if (!lite?.configured) return { error: 'no_provider' };
      if (!body?.bookingId) return { error: 'missing_booking' };
      try {
        return await lite.cancelBooking(body.bookingId);
      } catch (err) {
        return { error: 'cancel_failed', message: err.message };
      }
    },

    /* What happened after payment: the confirmation page polls this until
       the supplier answers. */
    '/api/checkout/fulfillment': async (q) => {
      const job = fulfillment.get(q.ref || '');
      if (!job) return { state: 'none' };
      return { state: job.state, kind: job.kind, result: job.result, error: job.error, refunded: job.refunded ?? null };
    },

    /* Live prices other booking sites charge for one hotel today — the
       keyless honesty check shown on the property page. */
    '/api/rates/compare': async (q) => {
      const xotelo = createXotelo();
      try {
        const out = await xotelo.compareRates({
          destId: q.dest || '',
          name: q.name || '',
          checkin: q.checkin,
          checkout: q.checkout,
          adults: Number(q.adults) || 2,
        });
        return out || { unavailable: true };
      } catch (err) {
        return { unavailable: true, error: err.message };
      }
    },

    '/api/trains': async (q) => {
      const provider = pick('trains', q.provider);
      if (!provider) return { error: 'no_provider', message: 'No rail supplier is configured.' };
      let results = [];
      try {
        results = await provider.searchTrains({
          from: q.from || '',
          to: q.to || '',
          date: q.date,
          passengers: Number(q.pax) || 1,
          limit: Number(q.limit) || 12,
        });
      } catch {
        // Keyless community API — any failure just means "no live data here"
        // and the client keeps its generated journeys.
        return { provider: provider.key, count: 0, results: [], degraded: true };
      }
      return { provider: provider.key, count: results.length, results };
    },
  };

  /** Collect a request body, with a ceiling so a huge POST cannot exhaust us. */
  function readBody(req, limit = 1_000_000) {
    return new Promise((resolve, reject) => {
      let data = '';
      req.on('data', (chunk) => {
        data += chunk;
        if (data.length > limit) { reject(new Error('Request body too large')); req.destroy(); }
      });
      req.on('end', () => resolve(data));
      req.on('error', reject);
    });
  }

  // Tor: the agentic core. Its tools are these same routes — the assistant
  // drives the identical machinery the UI does, and never touches money.
  const assistant = createAssistant({ env, routes });
  routes['/api/assistant'] = async (q, body) => {
    const messages = body?.messages ?? [];
    if (!Array.isArray(messages) || messages.some((m) => !m || typeof m !== 'object' || typeof m.role !== 'string')) {
      return { error: 'bad_request', message: 'messages must be an array of {role, content}.' };
    }
    return assistant.chat(messages);
  };

  /** Returns true when it handled the request. */
  async function handle(req, res, pathname, query) {
    /* The webhook is special: the signature covers the exact bytes Stripe
       sent, so it must be verified before any parsing, and it must answer 200
       quickly or Stripe will retry. */
    if (pathname === '/api/checkout/webhook') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      try {
        const raw = await readBody(req);
        const event = payments.verifyWebhook(raw, req.headers['stripe-signature']);

        if (event.type === 'checkout.session.completed') {
          const session = event.data.object;
          const ref = session.client_reference_id || session.metadata?.bookingRef;
          console.log(`[stripe] paid: ${ref || session.id} (${session.amount_total} ${session.currency})`);
          if (ref && db.configured && db.hasServiceRole) {
            try {
              await db.markBookingPaid(ref, {
                provider: 'stripe',
                session: session.id,
                amount: session.amount_total,
                currency: session.currency,
              });
            } catch (e) { console.error('[stripe] could not settle booking:', e.message); }
          }
          // Money confirmed — now, and only now, book with the supplier.
          const collected = session.amount_total != null ? session.amount_total / 100 : null;
          if (ref) fulfillment.settle(ref, session.id, collected).catch((e) => console.error('[fulfil]', e.message));
        }
        res.writeHead(200).end(JSON.stringify({ received: true }));
      } catch (err) {
        console.error('[stripe] webhook rejected:', err.message);
        res.writeHead(400).end(JSON.stringify({ error: 'invalid_signature', message: err.message }));
      }
      return true;
    }

    const route = routes[pathname];
    if (!route) return false;

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    try {
      let parsed = null;
      if (req.method === 'POST') {
        const raw = await readBody(req);
        try { parsed = raw ? JSON.parse(raw) : null; }
        catch { res.writeHead(400).end(JSON.stringify({ error: 'bad_json', message: 'Request body is not valid JSON.' })); return true; }
      }
      const ctx = {
        origin: `http://${req.headers.host || 'localhost:4173'}`,
        token: String(req.headers.authorization || '').replace(/^Bearer\s+/i, '') || null,
      };
      const body = await route(query, parsed, ctx);
      res.writeHead(body?.error ? 400 : 200).end(JSON.stringify(body));
    } catch (err) {
      // Supplier errors must not take the server down, and the browser needs
      // enough detail to explain the failure without leaking credentials.
      console.error(`[api] ${pathname}:`, err.message);
      res.writeHead(502).end(JSON.stringify({ error: 'supplier_error', message: err.message }));
    }
    return true;
  }

  const summary = providers.filter((p) => p.configured).map((p) => p.key);
  return { handle, routes, providers, configured: summary, payments, db };
}
