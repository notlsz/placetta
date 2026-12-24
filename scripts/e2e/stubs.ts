// Stand-ins for the outside services the edge functions call: Anthropic (a scripted model, so the real agent loop and
// the real tools run), Telnyx, Linq (iMessage), Stripe and Resend. globalThis.fetch is patched in the function runtime so a request to
// one of their hosts is answered here and recorded; anything else that isn't local is refused, so nothing leaves the
// sandbox. Each stub checks requests the way the real API would (shapes, required fields, the documented rules the
// functions rely on) and answers with realistic bodies.

export type Rec = { service: "anthropic" | "telnyx" | "linq" | "whatsapp" | "postmark" | "stripe" | "resend" | "dns" | "telegram"; method: string; path: string; headers: Record<string, string>; body: any; raw: string; status: number; at: number };
export const recorded: Rec[] = [];
export const blockedHosts: string[] = [];
export const stubErrors: string[] = [];

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const rid = (p: string) => `${p}${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;

/* ------------------------------ Telnyx ------------------------------ */

export const telnyxState = { blocked: new Set<string>(), failActions: new Set<string>(), messages: 0 };

/** A texted photo, as Telnyx serves inbound MMS media (a 1x1 PNG). */
export const MMS_PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
function telnyx(req: Request, path: string, body: any): Response {
  if (req.method === "GET" && path.startsWith("/media/")) return new Response(MMS_PNG, { status: 200, headers: { "Content-Type": "image/png" } });
  if (!/^Bearer \S+/.test(req.headers.get("authorization") ?? "")) return json(401, { errors: [{ code: "10009", title: "Authentication failed" }] });
  if (req.method === "POST" && path === "/v2/messages") {
    for (const k of ["from", "to", "text"]) if (typeof body?.[k] !== "string" || !body[k]) return json(422, { errors: [{ code: "10004", title: "Missing required parameter", detail: k }] });
    if (!/^\+[1-9]\d{7,14}$/.test(body.to)) return json(422, { errors: [{ code: "40310", title: "Invalid 'to' address" }] });
    if (!body.messaging_profile_id) return json(422, { errors: [{ code: "40305", title: "Invalid 'from' address", detail: "messaging_profile_id is required with a number" }] });
    if (telnyxState.blocked.has(body.to)) return json(403, { errors: [{ code: "40300", title: "Blocked due to STOP message", detail: "The destination opted out." }] });
    const parts = /^[\x20-\x7e\n\r]*$/.test(body.text) ? (body.text.length <= 160 ? 1 : Math.ceil(body.text.length / 153)) : (body.text.length <= 70 ? 1 : Math.ceil(body.text.length / 67));
    telnyxState.messages++;
    return json(200, { data: { record_type: "message", id: crypto.randomUUID(), direction: "outbound", type: "SMS", from: { phone_number: body.from }, to: [{ phone_number: body.to, status: "queued" }], text: body.text, parts, messaging_profile_id: body.messaging_profile_id } });
  }
  const action = /^\/v2\/calls\/([^/]+)\/actions\/([a-z_]+)$/.exec(path);
  if (req.method === "POST" && action) {
    const ccid = decodeURIComponent(action[1]);
    if (telnyxState.failActions.has(`${ccid}:${action[2]}`)) return json(422, { errors: [{ code: "90018", title: "Call has already ended" }] });
    if (!["answer", "speak", "hangup", "ai_assistant_start", "ai_assistant_stop", "transfer"].includes(action[2])) return json(404, { errors: [{ code: "10005", title: "Resource not found" }] });
    if (action[2] === "speak" && (!body?.payload || !body?.voice)) return json(422, { errors: [{ code: "10004", title: "Missing required parameter", detail: "payload and voice" }] });
    if (action[2] === "ai_assistant_start" && !body?.assistant?.id) return json(422, { errors: [{ code: "10004", title: "Missing required parameter", detail: "assistant.id" }] });
    return json(200, { data: { result: "ok" } });
  }
  if (req.method === "POST" && path === "/v2/calls") {
    for (const k of ["connection_id", "to", "from"]) if (!body?.[k]) return json(422, { errors: [{ code: "10004", title: "Missing required parameter", detail: k }] });
    const id = rid("");
    return json(200, { data: { record_type: "call", call_control_id: `v3:${id}`, call_leg_id: crypto.randomUUID(), call_session_id: crypto.randomUUID(), is_alive: false } });
  }
  if (req.method === "POST" && path === "/v2/faxes") return json(202, { data: { id: crypto.randomUUID(), status: "queued", record_type: "fax" } });
  const fax = /^\/v2\/faxes\/([^/]+)$/.exec(path);
  if (req.method === "GET" && fax) return json(200, { data: { id: fax[1], status: "delivered", page_count: 2 } });
  return json(404, { errors: [{ code: "10005", title: "Resource not found" }] });
}

/* ------------------------------ Linq (iMessage) ------------------------------ */

/** Linq's API V3 as the functions use it: chats keyed on from + to, the first message of a new chat refused when it has
 *  a link (1005), opted-out recipients refused (2024) unless override_optout, restricted lines refused (2027), typing,
 *  line reputation, and presigned media (which must not get an API key). */
export const linqState = {
  lines: new Set<string>(), optedOut: new Set<string>(), restricted: new Set<string>(), android: new Set<string>(),
  /** The free tier: a line can only text people who texted it first (2008). */
  sandbox: false, wroteIn: new Set<string>(),
  reputation: new Map<string, string>(), chats: new Map<string, { id: string; from: string; to: string; messages: number }>(), typing: [] as string[],
};
function linq(req: Request, path: string, body: any): Response {
  const err = (status: number, code: number, message: string) => json(status, { success: false, error: { status, code, message, doc_url: `https://docs.linqapp.com/error/${code}` }, trace_id: rid("tr_") });
  if (req.method === "GET" && path.startsWith("/media/")) {
    if (req.headers.get("authorization")) return new Response("presigned URLs take no credentials", { status: 400 });
    return new Response(MMS_PNG, { status: 200, headers: { "Content-Type": "image/png" } });
  }
  if (!/^Bearer \S+/.test(req.headers.get("authorization") ?? "")) return err(401, 1001, "Unauthorized");
  const text = (m: any) => (Array.isArray(m?.parts) ? m.parts : []).filter((p: any) => p?.type === "text").map((p: any) => String(p.value ?? "")).join("\n");
  const send = (from: string, to: string, msg: any, override: boolean) => {
    if (!Array.isArray(msg?.parts) || !msg.parts.length || msg.parts.some((p: any) => p?.type === "text" && !String(p.value ?? "").trim())) return err(400, 1002, "message.parts is required");
    if (linqState.restricted.has(from)) return err(403, 2027, "Sender number is restricted from sending due to its line reputation");
    if (linqState.optedOut.has(to) && !override) return err(403, 2024, "Recipient asked you to stop messaging them");
    if (linqState.sandbox && !linqState.wroteIn.has(to)) return err(403, 2008, "This contact hasn't messaged your sandbox line yet");
    return null;
  };
  if (req.method === "POST" && path === "/api/partner/v3/chats") {
    const from = body?.from, to = body?.to;
    if (!linqState.lines.has(from)) return err(403, 4008, "Sender not eligible");
    if (!Array.isArray(to) || to.length !== 1 || !/^\+[1-9]\d{7,14}$/.test(to[0])) return err(400, 1005, "Invalid parameter value: to");
    const bad = send(from, to[0], body.message, body.override_optout === true);
    if (bad) return bad;
    const key = `${from}|${to[0]}`;
    let chat = linqState.chats.get(key);
    if (!chat && /https?:\/\//.test(text(body.message))) return err(400, 1005, "The first message of a new chat cannot contain a link");
    if (!chat) { chat = { id: crypto.randomUUID(), from, to: to[0], messages: 0 }; linqState.chats.set(key, chat); }
    chat.messages++;
    return json(201, { chat: { id: chat.id, display_name: null, is_group: false, service: linqState.android.has(to[0]) ? "SMS" : "iMessage", handles: [], health_status: { status: "HEALTHY", doc_url: "" }, message: { id: crypto.randomUUID(), created_at: new Date().toISOString(), delivery_status: "queued", is_read: false } } });
  }
  const m = /^\/api\/partner\/v3\/chats\/([^/]+)\/(messages|typing)$/.exec(path);
  if (req.method === "POST" && m) {
    const chat = [...linqState.chats.values()].find((c) => c.id === decodeURIComponent(m[1]));
    if (!chat) return err(404, 3001, "Chat not found");
    if (m[2] === "typing") { linqState.typing.push(chat.id); return new Response(null, { status: 204 }); }
    const bad = send(chat.from, chat.to, body?.message, body?.override_optout === true);
    if (bad) return bad;
    chat.messages++;
    return json(201, { chat_id: chat.id, message: { id: crypto.randomUUID(), created_at: new Date().toISOString(), delivery_status: "queued", is_read: false } });
  }
  if (req.method === "GET" && path === "/api/partner/v3/phone_numbers") {
    return json(200, { phone_numbers: [...linqState.lines].map((n, i) => ({ id: `pn_${i}`, phone_number: n, forwarding_number: null, line_type: "iMessage",
      reputation: { status: linqState.reputation.get(n) ?? "HEALTHY", doc_url: "https://docs.linqapp.com/channel/imessage/guides/phone-numbers/phone-reputation" } })) });
  }
  return err(404, 3000, "Not found");
}

/* ------------------------------ WhatsApp (Meta Cloud API) ------------------------------ */

/** Meta's Graph API as the functions use it: free-form text only to people whose 24-hour window is open (131047
 *  otherwise), the approved update template anytime, read + typing, and media behind the same token. */
export const waState = { open: new Set<string>(), templates: new Set<string>(["odelia_update"]) };
function whatsapp(req: Request, path: string, body: any): Response {
  const err = (status: number, code: number, message: string) => json(status, { error: { message, type: "OAuthException", code, error_data: { messaging_product: "whatsapp", details: message }, fbtrace_id: rid("") } });
  if (!/^Bearer \S+/.test(req.headers.get("authorization") ?? "")) return err(401, 190, "Invalid OAuth access token");
  if (path.startsWith("/whatsapp_business/attachments")) return new Response(MMS_PNG, { status: 200, headers: { "Content-Type": "image/png" } });
  const m = /^\/v[\d.]+\/([^/]+)(\/messages)?$/.exec(path);
  if (!m) return err(404, 100, "Unknown path");
  if (req.method === "GET" && !m[2]) return json(200, { url: `https://lookaside.fbsbx.com/whatsapp_business/attachments/?mid=${m[1]}`, mime_type: "image/png", sha256: "x", file_size: MMS_PNG.length, id: m[1], messaging_product: "whatsapp" });
  if (req.method !== "POST" || !m[2] || body?.messaging_product !== "whatsapp") return err(400, 100, "Invalid parameter");
  if (body.status === "read") return json(200, { success: true });
  if (!/^\d{8,15}$/.test(String(body.to ?? ""))) return err(400, 131030, "Recipient phone number not in allowed list");
  if (body.type === "text") {
    if (!body.text?.body) return err(400, 100, "Param text['body'] is required");
    if (!waState.open.has(body.to)) return err(400, 131047, "Re-engagement message: more than 24 hours have passed since the recipient last replied");
  } else if (body.type === "template") {
    if (!waState.templates.has(body.template?.name)) return err(404, 132001, "Template name does not exist in the translation");
    const p = body.template?.components?.[0]?.parameters?.[0]?.text ?? "";
    if (!p || /[\n\t]| {5,}/.test(p)) return err(400, 132018, "Param text cannot have new-line/tab characters or more than 4 consecutive spaces");
  } else return err(400, 100, "Unsupported message type");
  return json(200, { messaging_product: "whatsapp", contacts: [{ input: body.to, wa_id: body.to }], messages: [{ id: `wamid.${rid("")}` }] });
}

/* ------------------------------ Stripe ------------------------------ */

/** The account's default API version: a request without Stripe-Version gets this one, as on a new Stripe account. */
export const STRIPE_DEFAULT_VERSION = "2025-09-30.clover";
export const stripeState = {
  prices: {
    price_location: { id: "price_location", object: "price", unit_amount: 178800, currency: "usd", type: "recurring", recurring: { interval: "year", interval_count: 1 } },
    price_location_pro: { id: "price_location_pro", object: "price", unit_amount: 358800, currency: "usd", type: "recurring", recurring: { interval: "year", interval_count: 1 } },
    price_opening: { id: "price_opening", object: "price", unit_amount: 350000, currency: "usd", type: "one_time", recurring: null },
    price_opening_food: { id: "price_opening_food", object: "price", unit_amount: 650000, currency: "usd", type: "one_time", recurring: null },
    price_guarantee: { id: "price_guarantee", object: "price", unit_amount: 250000, currency: "usd", type: "one_time", recurring: null },
    price_entry: { id: "price_entry", object: "price", unit_amount: 29900, currency: "usd", type: "one_time", recurring: null },
    price_pack: { id: "price_pack", object: "price", unit_amount: 4900, currency: "usd", type: "one_time", recurring: null },
    // the store plan (src/pricing.ts SIMPLE_PRICE_ENV): $149 a store a month billed yearly, or $179 month to month
    price_store_plan: { id: "price_store_plan", object: "price", unit_amount: 178800, currency: "usd", type: "recurring", recurring: { interval: "year", interval_count: 1 } },
    price_store_month: { id: "price_store_month", object: "price", unit_amount: 17900, currency: "usd", type: "recurring", recurring: { interval: "month", interval_count: 1 } },
  } as Record<string, any>,
  coupons: new Map<string, any>(),
  subscriptions: new Map<string, any>(),
  /** checkouts opened here, as Stripe keeps them: a test pays one (status, payment_status, subscription) and asks again */
  sessions: new Map<string, any>(),
  customers: new Map<string, any>(),
  invoiceItems: [] as any[],
};

function stripeError(status: number, message: string, param?: string) {
  return json(status, { error: { type: "invalid_request_error", message, ...(param ? { param } : {}) } });
}

/** Form fields to a nested object: line_items[0][price] -> {line_items: {0: {price}}}. */
function formObject(raw: string): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of new URLSearchParams(raw)) {
    const keys = k.replace(/\]/g, "").split("[");
    let o = out;
    keys.forEach((key, i) => { if (i === keys.length - 1) o[key] = v; else o = (o[key] ??= {}); });
  }
  return out;
}
const list = (o: any) => (o ? Object.keys(o).sort((a, b) => Number(a) - Number(b)).map((k) => o[k]) : []);

function stripe(req: Request, path: string, raw: string): Response {
  if (!/^Bearer sk_test_/.test(req.headers.get("authorization") ?? "")) return stripeError(401, "Invalid API Key provided");
  const version = req.headers.get("stripe-version") ?? STRIPE_DEFAULT_VERSION;
  const basil = version >= "2025-03-31";
  const p = req.method === "POST" ? formObject(raw) : {};
  if (req.method === "POST" && raw && !/^[^=&]+=[^&]*(&[^=&]+=[^&]*)*$/.test(raw)) return stripeError(400, "Invalid request body");
  let m: RegExpExecArray | null;
  if (req.method === "GET" && (m = /^\/v1\/prices\/([^/]+)$/.exec(path))) {
    const price = stripeState.prices[decodeURIComponent(m[1])];
    return price ? json(200, price) : stripeError(404, `No such price: '${m[1]}'`, "id");
  }
  if (req.method === "POST" && path === "/v1/coupons") {
    if (p.amount_off && !p.currency) return stripeError(400, "You must specify a currency when amount_off is set.", "currency");
    if (p.amount_off && !/^\d+$/.test(p.amount_off)) return stripeError(400, "Invalid integer: " + p.amount_off, "amount_off");
    if (!p.amount_off && !p.percent_off) return stripeError(400, "Must specify one of amount_off or percent_off.");
    if (!["once", "repeating", "forever"].includes(p.duration ?? "once")) return stripeError(400, "Invalid duration", "duration");
    const c = { id: rid("cpn_"), object: "coupon", amount_off: Number(p.amount_off), currency: p.currency, duration: p.duration ?? "once", max_redemptions: p.max_redemptions ? Number(p.max_redemptions) : null, name: p.name ?? null, metadata: p.metadata ?? {} };
    stripeState.coupons.set(c.id, c);
    return json(200, c);
  }
  if (req.method === "POST" && path === "/v1/checkout/sessions") {
    if (!["payment", "subscription", "setup"].includes(p.mode)) return stripeError(400, "Missing required param: mode.", "mode");
    if (!p.success_url) return stripeError(400, "Missing required param: success_url.", "success_url");
    const items = list(p.line_items);
    if (!items.length) return stripeError(400, "line_items is required in payment and subscription mode.", "line_items");
    for (const [i, li] of items.entries()) {
      const price = stripeState.prices[li.price];
      if (!price) return stripeError(400, `No such price: '${li.price}'`, `line_items[${i}][price]`);
      if (!/^[1-9]\d*$/.test(li.quantity ?? "")) return stripeError(400, "Invalid quantity", `line_items[${i}][quantity]`);
      if (p.mode === "payment" && price.recurring) return stripeError(400, "You must be in subscription mode to use recurring prices.");
    }
    if (p.mode === "subscription" && !items.some((li) => stripeState.prices[li.price].recurring)) return stripeError(400, "You must provide at least one recurring price in subscription mode.");
    if (p.allow_promotion_codes && p.discounts) return stripeError(400, "You may only specify one of these parameters: allow_promotion_codes, discounts.");
    if (p.customer && p.customer_email) return stripeError(400, "You may only specify one of these parameters: customer, customer_email.");
    if (p.customer_creation && p.mode !== "payment") return stripeError(400, "customer_creation can only be used in payment mode.");
    for (const d of list(p.discounts)) if (d.coupon && !stripeState.coupons.has(d.coupon)) return stripeError(400, `No such coupon: '${d.coupon}'`);
    // the page named as Placetta's own is a parameter of 2025-09-30.clover; an older version doesn't know it
    if (p.branding_settings && version < "2025-09-30") return stripeError(400, "Received unknown parameter: branding_settings", "branding_settings");
    if (p.subscription_data?.billing_mode && p.mode !== "subscription") return stripeError(400, "You can not pass `subscription_data` in `payment` mode.", "subscription_data");
    if (p.payment_intent_data && p.mode !== "payment") return stripeError(400, "You can not pass `payment_intent_data` in `subscription` mode.", "payment_intent_data");
    const id = rid("cs_test_");
    const cs = { id, object: "checkout.session", url: `https://checkout.stripe.com/c/pay/${id}`, mode: p.mode, status: "open", payment_status: "unpaid", metadata: p.metadata ?? {}, client_reference_id: p.client_reference_id ?? null, customer_email: p.customer_email ?? null };
    stripeState.sessions.set(id, cs);
    return json(200, cs);
  }
  if (req.method === "GET" && (m = /^\/v1\/checkout\/sessions\/([^/]+)$/.exec(path))) {
    const s = stripeState.sessions.get(decodeURIComponent(m[1]));
    return s ? json(200, s) : stripeError(404, `No such checkout.session: ${m[1]}`, "session");
  }
  if (req.method === "GET" && path === "/v1/checkout/sessions") return json(200, { object: "list", data: [...stripeState.sessions.values()].filter((s) => s.status === "complete").reverse(), has_more: false });
  if (req.method === "POST" && (m = /^\/v1\/subscriptions\/([^/]+)$/.exec(path))) {
    const s = stripeState.subscriptions.get(decodeURIComponent(m[1]));
    if (!s) return stripeError(404, `No such subscription: '${m[1]}'`, "id");
    s.metadata = { ...s.metadata, ...(p.metadata ?? {}) };
    return json(200, s);
  }
  if (req.method === "POST" && (m = /^\/v1\/customers\/([^/]+)$/.exec(path))) {
    const c = stripeState.customers.get(decodeURIComponent(m[1])) ?? { id: m[1], object: "customer", metadata: {} };
    c.metadata = { ...c.metadata, ...(p.metadata ?? {}) }; if (p.email) c.email = p.email; stripeState.customers.set(c.id, c);
    return json(200, c);
  }
  // the ways to pay, all on already: nothing to switch
  if (req.method === "GET" && path === "/v1/payment_method_configurations") return json(200, { object: "list", data: [] });
  if (req.method === "POST" && path === "/v1/billing_portal/sessions") {
    if (!p.customer) return stripeError(400, "Missing required param: customer.", "customer");
    return json(200, { id: rid("bps_"), object: "billing_portal.session", url: `https://billing.stripe.com/p/session/${rid("")}` });
  }
  if (req.method === "GET" && (m = /^\/v1\/subscriptions\/([^/]+)$/.exec(path))) {
    const s = stripeState.subscriptions.get(decodeURIComponent(m[1]));
    return s ? json(200, s) : stripeError(404, `No such subscription: '${m[1]}'`, "id");
  }
  if (req.method === "POST" && (m = /^\/v1\/subscription_items\/([^/]+)$/.exec(path))) {
    const id = decodeURIComponent(m[1]);
    const item = [...stripeState.subscriptions.values()].flatMap((s) => s.items.data).find((i: any) => i.id === id);
    if (!item) return stripeError(404, `No such subscription item: '${id}'`, "id");
    if (p.proration_behavior && !["create_prorations", "none", "always_invoice"].includes(p.proration_behavior)) return stripeError(400, "Invalid proration_behavior", "proration_behavior");
    if (p.quantity) item.quantity = Number(p.quantity);
    return json(200, item);
  }
  if (req.method === "POST" && path === "/v1/invoiceitems") {
    if (!p.customer) return stripeError(400, "Missing required param: customer.", "customer");
    if (basil && (p.price || p.unit_amount)) return stripeError(400, `Received unknown parameter: ${p.price ? "price" : "unit_amount"}`, p.price ? "price" : "unit_amount");
    const price = basil ? p.pricing?.price : p.price;
    if (price && !stripeState.prices[price]) return stripeError(400, `No such price: '${price}'`);
    if (price && stripeState.prices[price].recurring) return stripeError(400, "The price specified is set to `type=recurring` but this field only accepts prices with `type=one_time`.");
    if (!price && (!p.amount || !p.currency)) return stripeError(400, "Must provide either amount and currency, or a price.");
    if (p.amount && !/^-?\d+$/.test(p.amount)) return stripeError(400, "Invalid integer: " + p.amount, "amount");
    if (p.subscription && !stripeState.subscriptions.has(p.subscription)) return stripeError(400, `No such subscription: '${p.subscription}'`);
    const ii = { id: rid("ii_"), object: "invoiceitem", customer: p.customer, subscription: p.subscription ?? null, quantity: Number(p.quantity ?? 1),
      amount: price ? stripeState.prices[price].unit_amount * Number(p.quantity ?? 1) : Number(p.amount), currency: p.currency ?? "usd", price: price ?? null, description: p.description ?? null, metadata: p.metadata ?? {} };
    stripeState.invoiceItems.push(ii);
    return json(200, ii);
  }
  return stripeError(404, `Unrecognized request URL (${req.method}: ${path}).`);
}

/* ------------------------------ Resend ------------------------------ */

export const resendState = { fail: false, sent: [] as any[], inbox: new Map<string, { email: Record<string, unknown>; files: Record<string, unknown>[] }>() };
function resend(req: Request, path: string, body: any): Response {
  // An attachment's download URL is presigned: it takes no key.
  if (req.method === "GET" && path.startsWith("/files/")) return req.headers.get("authorization") ? new Response("no credentials on presigned links", { status: 400 }) : new Response(Uint8Array.from(atob("JVBERi0xLjQKJSDi48/T"), (c) => c.charCodeAt(0)), { status: 200, headers: { "Content-Type": "application/pdf" } });
  if (!/^Bearer re_/.test(req.headers.get("authorization") ?? "")) return json(401, { name: "missing_api_key", message: "Missing API key" });
  // Inbound mail (receiving): the stored message and its attachments, as Resend's API returns them.
  const rcv = /^\/emails\/receiving\/([^/]+)(\/attachments)?$/.exec(path);
  if (req.method === "GET" && rcv) {
    const m = resendState.inbox.get(decodeURIComponent(rcv[1]));
    if (!m) return json(404, { name: "not_found", message: "Email not found" });
    return rcv[2] ? json(200, { object: "list", has_more: false, data: m.files }) : json(200, { object: "email", ...m.email });
  }
  if (req.method !== "POST" || path !== "/emails") return json(404, { name: "not_found", message: "Not found" });
  if (resendState.fail) return json(500, { name: "application_error", message: "Down" });
  const to = Array.isArray(body?.to) ? body.to : typeof body?.to === "string" ? [body.to] : [];
  if (!body?.from || !to.length || !body?.subject || !(body?.text || body?.html)) return json(422, { name: "validation_error", message: "from, to, subject and text or html are required" });
  if (to.length > 50) return json(422, { name: "validation_error", message: "Too many recipients" });
  if (to.some((t: string) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t))) return json(422, { name: "validation_error", message: "Invalid `to` field." });
  resendState.sent.push(body);
  return json(200, { id: crypto.randomUUID() });
}

/** Postmark's send API: the server token, From on a confirmed sender, a body. */
export const postmarkState = { sent: [] as any[] };
function postmark(req: Request, path: string, body: any): Response {
  if (!req.headers.get("x-postmark-server-token")) return json(401, { ErrorCode: 10, Message: "No Account or Server API tokens were supplied in the HTTP headers." });
  if (req.method !== "POST" || path !== "/email") return json(404, { ErrorCode: 404, Message: "Not found" });
  if (!body?.From || !body?.To || !(body?.TextBody || body?.HtmlBody)) return json(422, { ErrorCode: 300, Message: "Invalid email request" });
  postmarkState.sent.push(body);
  return json(200, { To: body.To, SubmittedAt: new Date().toISOString(), MessageID: crypto.randomUUID(), ErrorCode: 0, Message: "OK" });
}

/* ------------------------------ Telegram Bot API ------------------------------ */

/** The Bot API as Odelia uses it: getMe for the token, setWebhook with a secret, sendMessage (as a reply, with a link
 *  button) and sendChatAction. A token that isn't the bot's gets 401; setWebhook needs https (a loopback address is let
 *  through, since the test stack's functions are served over http); a button must open a link. */
export const telegramState = { token: "7012345678:AAH9f3kq2Zx0-LmNoPqRsTuVwXyZ_abcdEF", webhook: null as { url: string; secret: string } | null, sent: [] as any[] };
function telegram(req: Request, path: string, body: any): Response {
  const m = /^\/bot([^/]+)\/(\w+)$/.exec(path);
  if (!m) return json(404, { ok: false, error_code: 404, description: "Not Found" });
  if (decodeURIComponent(m[1]) !== telegramState.token) return json(401, { ok: false, error_code: 401, description: "Unauthorized" });
  switch (m[2]) {
    case "getMe": return json(200, { ok: true, result: { id: 7012345678, is_bot: true, first_name: "Golden Ox Odelia", username: "GoldenOxOdeliaBot", can_join_groups: true } });
    case "setWebhook": {
      let u: URL;
      try { u = new URL(String(body?.url ?? "")); } catch { return json(400, { ok: false, error_code: 400, description: "Bad Request: bad webhook: Failed to resolve host" }); }
      if (u.protocol !== "https:" && u.hostname !== "127.0.0.1") return json(400, { ok: false, error_code: 400, description: "Bad Request: bad webhook: An HTTPS URL must be provided for webhook" });
      if (body?.secret_token !== undefined && !/^[A-Za-z0-9_-]{1,256}$/.test(String(body.secret_token))) return json(400, { ok: false, error_code: 400, description: "Bad Request: secret token contains unallowed characters" });
      telegramState.webhook = { url: u.href, secret: String(body?.secret_token ?? "") };
      return json(200, { ok: true, result: true, description: "Webhook was set" });
    }
    case "deleteWebhook": telegramState.webhook = null; return json(200, { ok: true, result: true });
    case "sendChatAction": return json(200, { ok: true, result: true });
    case "sendMessage": {
      if (!body?.chat_id || typeof body.text !== "string" || !body.text.trim()) return json(400, { ok: false, error_code: 400, description: "Bad Request: message text is empty" });
      if (body.text.length > 4096) return json(400, { ok: false, error_code: 400, description: "Bad Request: message is too long" });
      for (const row of body.reply_markup?.inline_keyboard ?? []) for (const b of row) if (!b.url && !b.callback_data) return json(400, { ok: false, error_code: 400, description: "Bad Request: inline keyboard button must have a url or callback_data" });
      telegramState.sent.push(body);
      return json(200, { ok: true, result: { message_id: telegramState.sent.length + 1000, chat: { id: Number(body.chat_id) }, text: body.text } });
    }
    default: return json(404, { ok: false, error_code: 404, description: "Not Found: method not found" });
  }
}

/* ------------------------------ Anthropic: a scripted model ------------------------------ */

type Block = Record<string, any>;
export type Ctx = { payload: any; prompt: string; round: number; results: { name: string; content: string; is_error: boolean }[]; toolNames: string[] };
type Call = { tool: string; input: Record<string, unknown> | ((c: Ctx) => Record<string, unknown>) };
/** One call, several in one round (tools), words, or a refusal. */
export type Turn = Call & { say?: string; delayMs?: number } | { tools: Call[] | ((c: Ctx) => Call[]); say?: string; delayMs?: number } | { text: string | ((c: Ctx) => string); delayMs?: number } | { error: number; delayMs?: number };
export type Script = { name: string; match: (prompt: string) => boolean; turns: Turn[] };
export const scripts: Script[] = [];
export type ModelCall = { script: string | null; round: number; payload: any; beta: string | null; reply: any; streamed?: boolean };
export const modelCalls: ModelCall[] = [];
/** Memory's extraction model (src/recall.ts): each function gets what the person said and answers its items, or null
 *  to leave it to the next one; with none, nothing is found. */
export const recallReplies: ((said: string) => unknown[] | null)[] = [];
export const recallCalls: { said: string; payload: any }[] = [];

/** What the real Messages API would refuse: roles out of order, a tool_result without its tool_use, unknown tools. */
function invalid(p: any, headers: Headers): string | null {
  if (!headers.get("x-api-key")) return "x-api-key header is required";
  if (headers.get("anthropic-version") !== "2023-06-01") return "anthropic-version header is required";
  if (typeof p?.model !== "string" || !p.model) return "model: Field required";
  if (!Number.isInteger(p?.max_tokens) || p.max_tokens < 1) return "max_tokens: Field required";
  if (!Array.isArray(p?.messages) || !p.messages.length) return "messages: at least one message is required";
  if (p.messages[0].role !== "user") return "messages: first message must use the \"user\" role";
  for (let i = 0; i < p.messages.length; i++) {
    const m = p.messages[i];
    if (m.role !== "user" && m.role !== "assistant") return `messages.${i}.role: Input should be 'user' or 'assistant'`;
    if (i && p.messages[i - 1].role === m.role) return `messages: roles must alternate between "user" and "assistant", but found multiple "${m.role}" roles in a row`;
    if (typeof m.content !== "string" && !Array.isArray(m.content)) return `messages.${i}.content: Input should be a valid string or list`;
    if (typeof m.content === "string" && !m.content.trim() && i !== p.messages.length - 1) return `messages.${i}: text content blocks must be non-empty`;
    const uses = Array.isArray(m.content) ? m.content.filter((b: Block) => b.type === "tool_use").map((b: Block) => b.id) : [];
    if (uses.length) {
      const next = p.messages[i + 1];
      const got = Array.isArray(next?.content) ? next.content.filter((b: Block) => b.type === "tool_result").map((b: Block) => b.tool_use_id) : [];
      for (const u of uses) if (!got.includes(u)) return `messages.${i + 1}: tool_use ids were found without tool_result blocks immediately after: ${u}`;
    }
    if (Array.isArray(m.content)) for (const b of m.content) if (b.type === "tool_result") {
      const prev = p.messages[i - 1];
      if (!Array.isArray(prev?.content) || !prev.content.some((x: Block) => x.type === "tool_use" && x.id === b.tool_use_id)) return `messages.${i}: unexpected tool_use_id found in tool_result blocks: ${b.tool_use_id}`;
    }
  }
  const names = new Set<string>();
  for (const t of p.tools ?? []) {
    const n = t.name;
    if (!n) return "tools: each tool needs a name";
    if (names.has(n)) return `tools: Tool names must be unique (${n})`;
    names.add(n);
    if (!("type" in t) && (!t.input_schema || t.input_schema.type !== "object")) return `tools.${n}.input_schema: type must be object`;
    if (t.type?.startsWith("web_fetch") && !(headers.get("anthropic-beta") ?? "").includes("web-fetch")) return "web_fetch requires the web-fetch beta header";
  }
  return null;
}

const textOf = (c: unknown): string => (typeof c === "string" ? c : Array.isArray(c) ? c.map((b: Block) => (b.type === "text" ? b.text : typeof b.content === "string" ? b.content : textOf(b.content))).join("") : "");

async function anthropic(req: Request, path: string, body: any): Promise<Response> {
  if (req.method !== "POST" || path !== "/v1/messages") return json(404, { type: "error", error: { type: "not_found_error", message: "Not found" } });
  const bad = invalid(body, req.headers);
  if (bad) { stubErrors.push(`anthropic 400: ${bad}`); return json(400, { type: "error", error: { type: "invalid_request_error", message: bad } }); }
  const msgs = body.messages as { role: string; content: unknown }[];
  let pi = -1;
  // The prompt is the last user turn that's the person's words: a string, or (with an image or PDF attached) blocks
  // that carry text and no tool results.
  const words = (c: unknown) => typeof c === "string" ? c : Array.isArray(c) && !c.some((b: Block) => b.type === "tool_result") ? c.filter((b: Block) => b.type === "text").map((b: Block) => b.text).join("\n") : null;
  for (let i = msgs.length - 1; i >= 0; i--) if (msgs[i].role === "user" && words(msgs[i].content) !== null) { pi = i; break; }
  const prompt = pi >= 0 ? String(words(msgs[pi].content)) : "";
  const round = msgs.slice(pi + 1).filter((m) => m.role === "assistant").length;
  const results: Ctx["results"] = [];
  const nameOf = new Map<string, string>();
  for (const m of msgs.slice(pi + 1)) for (const b of Array.isArray(m.content) ? m.content as Block[] : []) {
    if (b.type === "tool_use") nameOf.set(b.id, b.name);
    if (b.type === "tool_result") results.push({ name: nameOf.get(b.tool_use_id) ?? "", content: textOf(b.content), is_error: !!b.is_error });
  }
  const toolNames = (body.tools ?? []).filter((t: Block) => !("type" in t)).map((t: Block) => t.name);
  // Memory's extraction pass (src/recall.ts) quotes the person's words, so it would match their chat's script: it's
  // answered here instead, from recallReplies (by what the person said), and counted apart in recallCalls.
  if (prompt.startsWith("Pull out the durable details")) {
    const said = /Their message:\n"""\n([\s\S]*?)\n"""/.exec(prompt)?.[1] ?? "";
    const items = recallReplies.map((f) => f(said)).find(Boolean) ?? [];
    recallCalls.push({ said, payload: body });
    const reply = { id: rid("msg_"), type: "message", role: "assistant", model: body.model, content: [{ type: "text", text: JSON.stringify({ items }) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 400, output_tokens: 40 } };
    return body.stream === true ? streamOf(reply) : json(200, reply);
  }
  const script = scripts.find((s) => s.match(prompt)) ?? null;
  const ctx: Ctx = { payload: body, prompt, round, results, toolNames };
  let content: Block[], stop: string;
  if (!script) {
    stubErrors.push(`anthropic: no script for prompt ${JSON.stringify(prompt.slice(0, 120))}`);
    content = [{ type: "text", text: "No script." }]; stop = "end_turn";
  } else {
    const turn = script.turns[round] ?? { text: "Done." };
    if (turn.delayMs) await new Promise((r) => setTimeout(r, turn.delayMs));
    if ("error" in turn) {
      modelCalls.push({ script: script.name, round, payload: body, beta: req.headers.get("anthropic-beta"), reply: null });
      return json(turn.error, { type: "error", error: { type: turn.error === 529 ? "overloaded_error" : "api_error", message: turn.error === 529 ? "Overloaded" : "Internal server error" } });
    }
    if ("tool" in turn || "tools" in turn) {
      const calls = "tool" in turn ? [turn] : typeof turn.tools === "function" ? turn.tools(ctx) : turn.tools;
      for (const c of calls) if (!toolNames.includes(c.tool)) stubErrors.push(`anthropic: script ${script.name} wants tool ${c.tool}, which wasn't offered (${toolNames.join(", ")})`);
      content = [...(turn.say ? [{ type: "text", text: turn.say }] : []), ...calls.map((c) => ({ type: "tool_use", id: rid("toolu_"), name: c.tool, input: typeof c.input === "function" ? c.input(ctx) : c.input }))];
      stop = "tool_use";
    } else {
      content = [{ type: "text", text: typeof turn.text === "function" ? turn.text(ctx) : turn.text }];
      stop = "end_turn";
    }
  }
  const reply = { id: rid("msg_"), type: "message", role: "assistant", model: body.model, content, stop_reason: stop, stop_sequence: null, usage: { input_tokens: 1200 + JSON.stringify(msgs).length / 4 | 0, output_tokens: 60 } };
  modelCalls.push({ script: script?.name ?? null, round, payload: body, beta: req.headers.get("anthropic-beta"), reply, streamed: body.stream === true });
  return body.stream === true ? streamOf(reply) : json(200, reply);
}

/** How a streamed answer arrives: the pause between its events, the words in a piece of text and the letters in a piece
 *  of a tool call's input. The flows run it fast; the processor-time budget (cpu.ts) at the pace of a real answer. */
export const pace = { ms: 2, words: 4, letters: 40 };

/** The same reply as the Messages API streams it: text in a few pieces, a tool call's input as pieces of JSON, the
 *  stop reason and usage at the end, a little apart, as the real thing arrives. */
function streamOf(reply: { content: Block[]; stop_reason: string; usage: Record<string, number> } & Record<string, unknown>): Response {
  const ev = (type: string, data: Record<string, unknown>) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
  const parts: string[] = [ev("message_start", { message: { ...reply, content: [], stop_reason: null, usage: { input_tokens: reply.usage.input_tokens, output_tokens: 1 } } })];
  reply.content.forEach((b, index) => {
    if (b.type === "text") {
      parts.push(ev("content_block_start", { index, content_block: { type: "text", text: "" } }));
      const words = String(b.text).split(/(?<= )/);
      for (let i = 0; i < words.length; i += pace.words) parts.push(ev("content_block_delta", { index, delta: { type: "text_delta", text: words.slice(i, i + pace.words).join("") } }));
    } else if (b.type === "tool_use") {
      parts.push(ev("content_block_start", { index, content_block: { ...b, input: {} } }));
      const raw = JSON.stringify(b.input ?? {});
      for (let i = 0; i < raw.length; i += pace.letters) parts.push(ev("content_block_delta", { index, delta: { type: "input_json_delta", partial_json: raw.slice(i, i + pace.letters) } }));
    } else parts.push(ev("content_block_start", { index, content_block: b }));
    parts.push(ev("content_block_stop", { index }));
  });
  parts.push(ev("message_delta", { delta: { stop_reason: reply.stop_reason, stop_sequence: null }, usage: { output_tokens: reply.usage.output_tokens } }), ev("message_stop", {}));
  const enc = new TextEncoder();
  return new Response(new ReadableStream({
    async start(c) { for (const p of parts) { c.enqueue(enc.encode(p)); await new Promise((r) => setTimeout(r, pace.ms)); } c.close(); },
  }), { status: 200, headers: { "content-type": "text/event-stream" } });
}

/* ------------------------------ the patched fetch ------------------------------ */

/** DNS over HTTPS (Cloudflare's and Google's JSON API): the TXT records odelia-mail looks up to check DKIM signatures. */
export const dnsState = { txt: new Map<string, string>() };
function dns(_req: Request, u: URL): Response {
  const name = (u.searchParams.get("name") ?? "").toLowerCase().replace(/\.$/, "");
  const rec = u.searchParams.get("type") === "TXT" ? dnsState.txt.get(name) : undefined;
  if (rec === undefined) return json(200, { Status: 3, Answer: [] });
  // long records come back as several quoted strings, as real resolvers send them
  const data = (rec.match(/.{1,200}/g) ?? [""]).map((s) => `"${s}"`).join(" ");
  return json(200, { Status: 0, Answer: [{ name, type: 16, TTL: 300, data }] });
}

const HOSTS: Record<string, Rec["service"]> = { "cloudflare-dns.com": "dns", "dns.google": "dns", "api.anthropic.com": "anthropic", "api.telnyx.com": "telnyx", "media.telnyx.com": "telnyx", "api.linqapp.com": "linq", "cdn.linqapp.com": "linq", "graph.facebook.com": "whatsapp", "lookaside.fbsbx.com": "whatsapp", "api.postmarkapp.com": "postmark", "files.resend.test": "resend", "api.stripe.com": "stripe", "api.resend.com": "resend", "api.telegram.org": "telegram" };

/** GET https://app.placetta.test/app/forms/<file>.pdf or /app/data/<file>.json: the copy the site serves, from public/;
 *  404 otherwise. (Until 2026-12-24 the data was a 404 here, so no test saw what loading the places costs a run.) */
async function siteForm(path: string): Promise<Response> {
  const m = /^\/app\/((?:forms\/[\w.-]+\.pdf)|(?:data\/[a-z0-9-]+\.json))$/.exec(path);
  // a function goes on quietly without a file the site doesn't have, and every test after it tests something else
  const none = () => { stubErrors.push(`the site was asked for ${path}, which it doesn't have`); return new Response("not found", { status: 404 }); };
  if (!m) return none();
  try {
    const bytes = await Deno.readFile(new URL(`../../public/${m[1]}`, import.meta.url));
    return new Response(bytes, { status: 200, headers: { "content-type": m[1].endsWith(".pdf") ? "application/pdf" : "application/json" } });
  } catch { return none(); }
}

export function patchFetch(local: (u: URL) => boolean) {
  const realFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const req = new Request(input, init);
    const u = new URL(req.url);
    const service = HOSTS[u.hostname];
    if (service) {
      const raw = req.method === "GET" || req.method === "HEAD" ? "" : await req.text();
      let body: any = raw;
      try { body = raw && (req.headers.get("content-type") ?? "").includes("json") ? JSON.parse(raw) : raw; } catch { /* left as text */ }
      const res = service === "dns" ? dns(req, u) : service === "telnyx" ? telnyx(req, u.pathname, body) : service === "linq" ? linq(req, u.pathname, body) : service === "whatsapp" ? whatsapp(req, u.pathname, body) : service === "postmark" ? postmark(req, u.pathname, body) : service === "stripe" ? stripe(req, u.pathname, raw) : service === "resend" ? resend(req, u.pathname, body) : service === "telegram" ? telegram(req, u.pathname, body) : await anthropic(req, u.pathname, body);
      recorded.push({ service, method: req.method, path: u.pathname + u.search, headers: Object.fromEntries(req.headers), body: service === "stripe" ? formObject(raw) : body, raw, status: res.status, at: Date.now() });
      return res;
    }
    if (local(u)) return realFetch(req);
    // The app's own site: agent-run fetches the agencies' PDFs from APP_ORIGINS/app/forms/ (sitePdf), the SS-4 and CBP
    // 5106 included since they left agent.js. The site serves public/forms/ there, so the stand-in does too.
    if (u.hostname === "app.placetta.test" && req.method === "GET") return siteForm(u.pathname);
    // The monitor's law watch reads the Federal Register's RSS (src/lawWatch.ts): an empty feed here, so it reads
    // nothing and queues nothing, and the run still proves that nothing else leaves the sandbox.
    if (u.hostname === "www.federalregister.gov" && req.method === "GET") return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Federal Register</title></channel></rss>', { status: 200, headers: { "content-type": "application/rss+xml" } });
    blockedHosts.push(u.host);
    throw new TypeError(`e2e: outbound network to ${u.host} is blocked`);
  };
}
