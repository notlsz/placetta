// Website intent (Dec 14): who is looking at pricing right now, so the founder can reach them inside a day.
// Copied from what works: the "you looked at pricing yesterday" touch from signal-based outbound (RB2B, Common Room,
// Koala). The window closes in about three days, so a hot visit alerts at once and the alert names a reply-by time
// 24 hours out. What we keep is small on purpose: the company an address belongs to (never the address), the pages,
// and an email only when the person gave it to us (a plan request, or signed in to the app on this site).
// Pure; tested in intent_test.ts.

export type Signal = { sig: string; path?: string; at?: string };
export const WEIGHT: Record<string, number> = {
  pricing_view: 30, price_plan_click: 40, value_calc: 35, rent_calculator: 35, sample_plan_click: 25,
  form_open: 30, starter_submit: 50, plan_request_submitted: 60, trust_view: 20, partners_view: 10,
};
export const SIGNALS = new Set(Object.keys(WEIGHT));
export const HOT = 70;

/** Score a visitor's signals in the last 7 days: each kind counts once, a return visit adds 20, a known person 40,
 *  a company (not a home or mobile network) 30. */
export function score(sigs: Signal[], o: { sessions: number; email?: string | null; company?: string | null }): number {
  const kinds = new Set(sigs.map((s) => s.sig).filter((k) => SIGNALS.has(k)));
  let n = 0;
  for (const k of kinds) n += WEIGHT[k];
  if (o.sessions > 1) n += 20;
  if (o.email) n += 40;
  if (o.company) n += 30;
  return Math.min(n, 200);
}

const ISP = /\b(comcast|verizon|at&t|att|t-mobile|tmobile|spectrum|charter|cox|centurylink|lumen|frontier|google fiber|starlink|vodafone|orange|telefonica|bt |sky|virgin|china (telecom|unicom|mobile)|chinanet|rogers|bell|telus|deutsche telekom|ntt|kddi|softbank|jio|airtel|cloudflare|amazon|aws|google cloud|microsoft|azure|digitalocean|ovh|hetzner|linode|akamai|fastly|apple)\b/i;
/** The company behind a lookup, or null for consumer, mobile, cloud and hosting networks. */
export function companyOf(r: { company?: { name?: string; domain?: string; type?: string }; org?: string } | null): { name: string; domain: string } | null {
  const c = r?.company;
  if (!c?.name || !c.domain) return null;
  if (c.type && c.type !== "business" && c.type !== "education" && c.type !== "government") return null;
  if (ISP.test(c.name) || ISP.test(c.domain)) return null;
  return { name: c.name.slice(0, 120), domain: c.domain.toLowerCase().slice(0, 120) };
}

const PAGES: Record<string, string> = {
  pricing_view: "read the pricing", price_plan_click: "clicked a plan on pricing", value_calc: "ran the savings calculator",
  rent_calculator: "ran the rent calculator", sample_plan_click: "opened a sample plan", form_open: "started a plan request",
  starter_submit: "asked for a starter plan", plan_request_submitted: "sent a plan request", trust_view: "read the trust page",
  partners_view: "looked at partners",
};

/** The alert the founder gets, with a first touch drafted to his rules: subject "<Company> x Placetta", under three
 *  sentences, one easy ask. Nothing is sent to the visitor; the founder sends it. */
export function alertFor(v: { company?: string | null; domain?: string | null; email?: string | null; country?: string | null; score: number; sigs: Signal[]; now: Date }) {
  const who = v.company || v.email || "A visitor";
  const did = [...new Set(v.sigs.map((s) => PAGES[s.sig]).filter(Boolean))];
  const by = new Date(v.now.getTime() + 24 * 3600e3);
  const first = v.email ? "" : v.domain ? ` (find the right person at ${v.domain})` : "";
  const subject = `${v.company || "Your plan"} x Placetta`;
  const draft = [
    `Hi${v.email ? "" : " [name]"}, saw ${v.company ? v.company + " was" : "you were"} looking at what opening a new location takes with Placetta.`,
    "Odelia, our AI employee, prepares every license and permit for each new store, and nothing is filed until you approve.",
    "Worth a 15-minute look at the plan for your next opening this week?",
  ].join(" ");
  const text = [
    `${who} is hot (score ${v.score})${v.country ? ", from " + v.country : ""}: ${did.join(", ")}.`,
    `Reply by ${by.toUTCString().replace(":00 GMT", " UTC")}. After three days the window is closed.`,
    v.email ? `Email: ${v.email}` : `No email yet${first}.`,
    "", `Subject: ${subject}`, "", draft,
  ].join("\n");
  return { subject: `Hot visitor: ${who} (${did[0] || "on the site"})`, text, draft: { subject, body: draft } };
}

/** One request body, cleaned: a short session id, a known signal, a same-site path. */
export function parseBody(b: unknown): { s: string; sig: string; path: string; ref: string; email: string | null } | null {
  const o = (b ?? {}) as Record<string, unknown>;
  const s = String(o.s ?? ""), sig = String(o.sig ?? "");
  if (!/^[a-z0-9-]{8,40}$/i.test(s) || !SIGNALS.has(sig)) return null;
  const path = String(o.path ?? "/").slice(0, 200);
  if (!path.startsWith("/")) return null;
  const e = String(o.email ?? "").trim().toLowerCase();
  return { s, sig, path, ref: String(o.ref ?? "").slice(0, 200), email: /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/.test(e) ? e : null };
}
