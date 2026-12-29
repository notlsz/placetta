// What Stripe's webhook (stripe-webhook/index.ts) does about a visa order, in one place so scripts/visa-through.mjs runs
// the same three: a paid Checkout is recorded once, with its task and its two emails (or kept on the team's list when no
// order can be made of it); a fee sent back in full, by us or by hand in Stripe, closes the order; a bank's dispute holds it.
import { unmatchedVisa, visaFromSession, type Data } from "./order.ts";
import { recordVisa, unmatched } from "./record.ts";
import { sessionOf, type Stripe } from "./refund.ts";

type Rpc = { rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }> };
export function visaHooks(db: Rpc, env: (k: string) => string | undefined, data: Data, stripe: () => Pick<Stripe, "get">, f: typeof fetch = fetch) {
  const on = async (pi: string, fn: string, more: Record<string, unknown> = {}) => {
    const session = await sessionOf(stripe(), pi); if (!session) return;
    const { error } = await db.rpc(fn, { p_session: session, ...more });
    if (error) throw new Error(`${fn}: ${error.message}`);   // Stripe sends the event again
  };
  return {
    visaPaid: async (o: Record<string, unknown>) => {
      const v = visaFromSession(o), u = v ? null : unmatchedVisa(o);
      if (v) await recordVisa(db, env, v, data, f); else if (u) await unmatched(db, u);
    },
    visaRefunded: (pi: string, refund: string | null) => on(pi, "visa_refund_done", { p_refund: refund }),
    visaDisputed: (pi: string) => on(pi, "visa_order_disputed"),
  };
}
