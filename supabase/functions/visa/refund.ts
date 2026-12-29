// A visa order's fee, sent back by Stripe with nobody in it (docs/VISAS.md, "From paid to decided"). One refund an order:
// the database says whether it may be made and remembers it was asked for (visa_refund_start), Stripe is asked with a key
// of the order's own, so asking again is the same refund, and what became of it is kept (visa_refund_done, _failed). An
// answer lost on the way is asked for again by the sweep. Always the whole fee, never the government's, which Placetta
// never held. VISA_REFUNDS=off in the function's settings stops every one, and people_waiting() then names each for a person.
// Tested in refund_test.ts.
type Rpc = { rpc(fn: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string } | null }> };
export type Stripe = { get(path: string): Promise<unknown>; post(path: string, params: Record<string, string>, idem?: string): Promise<unknown> };
export type Reason = "unneeded" | "unconfirmed" | "unprepared" | "duplicate" | "purpose" | "team";

export async function refund(db: Rpc, stripe: Stripe | null, env: (k: string) => string | undefined, session: string, reason: Reason): Promise<"sent" | "already" | "asked" | "no"> {
  const { data, error } = await db.rpc("visa_refund_start", { p_session: session, p_reason: reason });
  if (error) throw new Error(`visa_refund_start: ${error.message}`);
  const s = data as { ok: boolean; state?: string } | null;
  if (s?.state === "sent") return "already";   // made before this was asked: nobody is told twice
  if (!s?.ok) return "no";
  const failed = async (why: string) => { console.error("visa refund:", why); await db.rpc("visa_refund_failed", { p_session: session, p_why: why }); return "asked" as const; };
  if (/^(off|0|false)$/i.test(env("VISA_REFUNDS") ?? "")) return await failed("refunds are switched off here (VISA_REFUNDS): make it in Stripe");
  if (!stripe) return await failed("no Stripe key");
  let id = "";
  try {
    const c = await stripe.get(`checkout/sessions/${encodeURIComponent(session)}`) as { payment_intent?: string | { id?: string } | null; metadata?: Record<string, string> | null };
    const pi = typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id;
    if (!pi || c.metadata?.kind !== "visa") return await failed("the Checkout names no payment");
    try { id = String((await stripe.post("refunds", { payment_intent: pi, reason: reason === "duplicate" ? "duplicate" : "requested_by_customer", "metadata[kind]": "visa_refund", "metadata[why]": reason }, `visa-refund-${session}`) as { id?: string }).id ?? ""); }
    catch (e) { if (!/already been refunded/i.test((e as Error).message)) throw e; }   // somebody's hand was quicker, or the answer to an earlier try was lost
  } catch (e) { return await failed((e as Error).message.slice(0, 160)); }
  const { error: kept } = await db.rpc("visa_refund_done", { p_session: session, p_refund: id || null });
  if (kept) throw new Error(`visa_refund_done: ${kept.message}`);   // still asked for: the sweep asks Stripe again and is told it's done
  return "sent";
}

/** The visa Checkout behind a payment, for what Stripe says of the payment alone (a refund by hand, a dispute). */
export async function sessionOf(stripe: Pick<Stripe, "get">, paymentIntent: string): Promise<string | null> {
  const r = await stripe.get(`checkout/sessions?limit=1&payment_intent=${encodeURIComponent(paymentIntent)}`) as { data?: { id?: string; metadata?: Record<string, string> | null }[] };
  const s = r.data?.[0];
  return s?.id && s.metadata?.kind === "visa" ? s.id : null;
}
