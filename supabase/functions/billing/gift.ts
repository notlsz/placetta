// The Placetta gift card (src/rewards.ts GIFT): bought by anyone on /giftcards through Stripe Checkout, issued when the
// payment clears (stripe_apply.ts, kind "gift"), shown to the buyer on the thank-you page, and redeemed by a
// workspace's owner as credit on its Stripe customer, which Stripe spends before charging a card. Pure functions here;
// billing/index.ts and the webhook do the calls. Tested in gift_test.ts.
import { GIFT, giftAmountOk, type GiftDesign } from "../../../src/rewards.ts";

/** Letters and digits a person can read back without confusion: no 0, O, 1, I or L. */
export const GIFT_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** PLCT-XXXX-XXXX-XXXX: 12 random characters from 31, about 59 bits. */
export const GIFT_CODE = /^PLCT-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}-[A-HJKMNP-Z2-9]{4}$/;

export function giftCode(rand: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n))): string {
  const out: string[] = [];
  // rejection sampling: a byte over the largest multiple of 31 is drawn again, so every character is equally likely
  while (out.length < 12) for (const b of rand(16)) { if (b < 248 && out.length < 12) out.push(GIFT_ALPHABET[b % 31]); }
  return `PLCT-${out.slice(0, 4).join("")}-${out.slice(4, 8).join("")}-${out.slice(8).join("")}`;
}
/** What a person typed, as a code: spaces, dashes and case forgiven. */
export function normalizeCode(s: unknown): string | null {
  const raw = String(s ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^PLCT/, "");
  if (raw.length !== 12) return null;
  const c = `PLCT-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8)}`;
  return GIFT_CODE.test(c) ? c : null;
}

export type GiftOrder = { usd: number; design: GiftDesign; to: string; from: string; message: string; email?: string };
const clean = (s: unknown, max: number) => String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

/** The order from the page's request, or why not. Names and the message are plain text, kept short. */
export function giftOrder(b: Record<string, unknown>): GiftOrder | { error: string } {
  const usd = typeof b.usd === "number" ? b.usd : NaN;
  if (!giftAmountOk(usd)) return { error: `Choose an amount from $${GIFT.minUsd} to $${GIFT.maxUsd.toLocaleString("en-US")}.` };
  const design = GIFT.designs.find((d) => d.id === b.design)?.id;
  if (!design) return { error: "Choose a design." };
  const email = clean(b.email, 200);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Check the email address." };
  return { usd, design, to: clean(b.to, 60), from: clean(b.from, 60), message: clean(b.message, 240), ...(email ? { email } : {}) };
}

/** The Stripe Checkout for one gift card: one line, the card's own name and amount, paid now. */
export function giftCheckoutParams(o: GiftOrder, origin: string): Record<string, string> {
  const name = GIFT.designs.find((d) => d.id === o.design)!.name.en;
  return {
    mode: "payment",
    success_url: `${origin}/giftcards-thanks.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/giftcards.html`,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(o.usd * 100),
    "line_items[0][price_data][product_data][name]": `Placetta Gift Card, $${o.usd.toLocaleString("en-US")}`,
    "line_items[0][price_data][product_data][description]": `${name}${o.to ? `, for ${o.to}` : ""}. Never expires, no fees. Pays for licenses, permits, visas and everything on Placetta.`,
    "custom_text[submit][message]": "The gift card's code appears on the next page, and in your receipt. It never expires.",
    "invoice_creation[enabled]": "true",
    "metadata[kind]": "gift", "metadata[usd]": String(o.usd), "metadata[design]": o.design,
    "metadata[to]": o.to, "metadata[from]": o.from, "metadata[message]": o.message,
    "payment_intent_data[metadata][kind]": "gift",
    ...(o.email ? { customer_email: o.email } : {}),
  };
}

/** A paid gift Checkout, as the row the database keeps; null when it isn't one, or isn't paid. */
export function giftFromSession(s: { id?: unknown; payment_status?: unknown; amount_total?: unknown; currency?: unknown; metadata?: Record<string, unknown> | null; customer_details?: { email?: unknown } | null }) {
  const m = s.metadata ?? {};
  if (m.kind !== "gift" || s.payment_status !== "paid" || typeof s.id !== "string") return null;
  const cents = Number(s.amount_total);
  // what was charged is what the card is worth, and it must be what the order said
  if (!(cents > 0) || cents !== Number(m.usd) * 100 || String(s.currency ?? "").toLowerCase() !== "usd") return null;
  return { session: s.id, cents, design: String(m.design ?? "open"), to: String(m.to ?? ""), from: String(m.from ?? ""), message: String(m.message ?? ""),
    email: typeof s.customer_details?.email === "string" ? s.customer_details.email : null };
}

/** The credit a redeemed card adds to a workspace's Stripe customer: negative is credit, in Stripe's terms. */
export function giftCreditParams(cents: number, code: string, ws: string): Record<string, string> {
  return { amount: String(-Math.abs(cents)), currency: "usd", description: `Placetta Gift Card ${code.slice(-4)}`, "metadata[kind]": "gift", "metadata[workspace_id]": ws };
}
