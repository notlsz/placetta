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

/* A request someone sent from a page (2026-12-23). The guides' leads went into plan_requests and told no one; nor, until
   2026-12-24, did a traveller's on /visas, an office's on /government, a partner's or a sponsor's. The page sends the
   saved row's id; the row is what is read, never the caller's words. */
export type Lead = {
  client_id: string; created_at: string; source?: string | null; page_lang?: string | null; market?: string | null; email?: string | null; wechat?: string | null; company?: string | null;
  answers?: { way?: string | null; volume?: string | null; from?: string | null; file?: string | null; name?: string | null; need?: string | null; business?: string | null; city?: string | null;
    first?: string | null; last?: string | null; role?: string | null; ask?: string | null; note?: string | null; teams?: number | null; quote?: string | null; kind?: string | null; numbers?: Record<string, number> | null;
    plan?: { state?: string | null; city?: string | null; idea?: string | null } | null;
    place?: string | null; passport?: string | null; open?: string | null; done?: number | null; of?: number | null;
    day?: string | null; part?: string | null; zone?: string | null; what?: string | null } | null;
  utm?: Record<string, string> | null; page_url?: string | null; referrer?: string | null;
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
/** The id of a saved request, when that is what the page is telling us about. */
export const leadId = (b: unknown): string | null => { const x = String((b as { lead?: unknown } | null)?.lead ?? ""); return UUID.test(x) ? x.toLowerCase() : null; };
/** A row counts as news for ten minutes: an old id sent again alerts nobody. */
export const freshLead = (r: { created_at: string }, now: Date) => { const age = now.getTime() - Date.parse(r.created_at); return age >= -60_000 && age < 600_000; };
const line = (x: unknown, n: number) => String(x ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n);

/* /government, /universities and /nonprofits (2026-12-25): who is asking, what for, and a first reply that asks one thing.
   The government page has already handed over its quote, so the reply is about the permit type and never the price.
   Since 2026-12-26 each page ends in a book that asks three things: who they are, what they'd like, and where to write. On
   /government what they'd like is the pilot, the page review or a question of their own, and each has its own reply. */
const ROLE: Record<string, string> = { center: "for an entrepreneurship center", class: "for a class", campus: "for dining, shops or travel", spinout: "for spinouts", team: "for a student team", start: "to start up", place: "to open a place", renew: "to stay current", event: "for an event", travel: "for a team's visas" };
function groupAsk(r: Lead, zh: boolean): { what: string; body: string; more: string[] } | null {
  const a = r.answers ?? {}, org = line(r.company, 80), role = ROLE[line(a.role, 20)] ?? "", name = [line(a.first, 60), line(a.last, 60)].filter(Boolean).join(" "), n = a.numbers;
  const more = [...(name ? [`Name: ${name}`] : []), ...(role ? [`What for: ${role}`] : []), ...(a.teams ? [`Teams this term: ${Number(a.teams) || 0}`] : []), ...(n ? [`Their numbers: ${Object.entries(n).map(([k, v]) => `${line(k, 10)} ${Number(v) || 0}`).join(", ")}`] : []), ...(a.plan ? [`Plan on the page: ${[a.plan.idea, a.plan.city || a.plan.state].map(x => line(x, 40).replace(/-/g, " ")).filter(Boolean).join(", ")}`] : []), ...(a.note ? [`They wrote: ${line(a.note, 900)}`] : [])];
  if (r.source === "government") {
    const no = line(a.quote, 20), kind = a.kind === "review" ? "the page review" : "the 90-day pilot", got = zh ? `已收到${org || "您"}的来信。` : `Got your note${org ? ` from ${org}` : ""}.`;
    if (!no && a.ask === "review") return { what: "a government page review", more, body: zh ? `${got}您想让我们先读哪一页？回复一个链接，我们就定下开始日期。` : `${got} Which page should we read first? Reply with one link, and we'll set a start date.` };
    if (!no && a.ask === "question") return { what: "an answer, from a government office", more, body: zh ? `${got}您的问题是关于哪种许可的？回复它的清单链接，我们就书面答复您。` : `${got} Which permit type is your question about? Reply with one link to its checklist, and we'll answer in writing.` };
    return { what: no ? `a quote, and has it: ${kind}, ${no}` : "a government pilot", more,
      body: zh ? `${no ? `您的报价单编号是 ${no}。` : got}您想先从哪种许可开始？回复一个清单链接，我们就定下开始日期。`
        : `${no ? `Your quote is ${no}.` : got} Which permit type would you start with? Reply with one link to its checklist, and we'll set a start date.` };
  }
  if (r.source === "university") return { what: `a university rate${role ? " " + role : ""}`, more,
    body: a.role === "center" ? (zh ? `已收到${org || "您"}的来信。这学期大约有多少支学生团队？回复一个数字，我们就书面确认贵中心的折扣。` : `Got your note${org ? ` from ${org}` : ""}. About how many student teams do you have this term? Reply with the number, and we'll put your center's discount in writing.`)
      : (zh ? `已收到${org || "您"}的来信。最想先办哪一件？回复一句话，我们就书面确认您的折扣。` : `Got your note${org ? ` from ${org}` : ""}. What would you like off your desk first? Reply in a line, and we'll put your discount in writing.`) };
  if (r.source === "nonprofit") return { what: `help for a nonprofit${role ? " " + role : ""}`, more,
    body: r.market ? (zh ? `已收到${org || "您"}的来信。请回复要开办或续期的事项，我们会把所需手续和书面报价发给您。` : `Got your note${org ? ` from ${org}` : ""}. Reply with what you're opening or renewing, and we'll send what it takes and a price in writing.`)
      : zh ? `已收到${org || "您"}的来信。请回复所在的州，以及要开办或续期的事项，我们会把所需手续和书面报价发给您。` : `Got your note${org ? ` from ${org}` : ""}. Reply with your state and what you're opening or renewing, and we'll send what it takes and a price in writing.` };
  return null;
}

/** What someone asked for on the other pages that aren't about one filing (/visas, /partners, /sponsor, /plan), and the first
 *  reply to it: what we got, and one question. Null for the rest, which leadAlert words itself. */
function asked(r: Lead, zh: boolean): { short: string; says: string; subject: string; body: string; more?: string } | null {
  const a = r.answers ?? {}, to = line(r.market, 80), co = line(r.company, 80), titled = (en: string, cn: string) => (zh ? `${co || cn} x 快哉` : `${co || en} x Placetta`);
  if (r.source === "visas") {
    const p = line(a.passport, 60), trip = to || "a trip";
    return { short: `a visa for ${trip}`, says: `asked about a visa for ${trip}${p ? `, on a passport of ${p}` : ""}.`, subject: zh ? `您的签证${to ? `：${to}` : ""}` : `Your visa for ${to || "your trip"}`,
      body: zh ? `已收到您的签证咨询${to ? `（${to}）` : ""}。您哪天出发${p ? "" : "，持哪国护照"}？` : `Got your request about a visa for ${to || "your trip"}. When do you fly${p ? "" : ", and which passport do you hold"}?` };
  }
  // the letter on the home page says who they bring, and how many stores a year when they moved the slider: that isn't asked again
  if (r.source === "partner") {
    const n = /^\d{1,4}$/.test(String(a.volume ?? "")) ? Number(a.volume) : 0, brings = ({ refer: "tenants", sign: "clients who open stores", cosell: "franchisees", build: "software for stores" } as Record<string, string>)[a.from === "home" ? String(a.way) : ""];
    return { short: "the partner program", says: `applied to join the partner program${brings ? `, bringing ${brings}` : ""}${n ? `, about ${n} stores a year` : ""}.`, subject: titled("Your application", "您的合作申请"),
      body: n ? (zh ? "已收到您的合作申请。这些店大多开在哪些城市？" : "Got your application to partner with us. Which cities are those stores opening in?") : zh ? "已收到您的合作申请。您的客户未来一年大约要开多少家店？" : "Got your application to partner with us. How many openings do your clients have in the next year?" };
  }
  // a call asked for on the site (site/call.js): the day, the part of it and the zone are theirs; the first reply gives the hour
  if (r.source === "call") {
    const read = /^\d{4}-\d{2}-\d{2}$/.test(String(a.day ?? "")) ? new Date(a.day + "T12:00:00Z") : null, day = read && !Number.isNaN(+read) ? read : null, part = (["morning", "afternoon", "evening"] as const).find(x => x === a.part), zone = line(a.zone, 40), about = line(a.what, 200);
    const en = day ? day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }) : "a day they'll name", cn = day ? day.toLocaleDateString("zh-CN", { month: "long", day: "numeric", weekday: "long", timeZone: "UTC" }) : "您方便的那天";
    const hour = { morning: "10:00 AM", afternoon: "2:00 PM", evening: "7:00 PM" }[part ?? "morning"], cnPart = { morning: "上午 10 点", afternoon: "下午 2 点", evening: "晚上 7 点" }[part ?? "morning"];
    return { short: `a call, ${en}${part ? ` ${part}` : ""}`, says: `asked for a call: ${en}${part ? `, ${part}` : ""}${zone ? `, their time (${zone})` : ""}.${about ? ` Opening: ${about}` : ""}`, subject: titled("Your call", "您的预约通话"),
      body: zh ? `${cn}${cnPart}（您当地的时间）可以吗？回复一个能打给您的号码，我们准时来电。` : `Does ${en} at ${hour}, your time, work? Reply with the number to reach you on, and we'll call.` };
  }
  if (r.source === "sponsor") return { short: "sponsoring Placetta", says: "asked to sponsor Placetta.", subject: titled("Your sponsorship", "您的赞助意向"), body: zh ? "已收到您的赞助意向。您最想让哪些读者看到您？" : "Got your note about sponsoring Placetta. Which readers do you most want to reach?" };
  // a plan kept from its own page (/plan): they have the whole list already, so the reply gives it back and asks about the space
  if (r.source === "plan_page") {
    const b = line(a.business, 60) || "store", c = line(a.place, 60) || to || "their city", link = line(r.page_url, 200);
    return { short: `a plan kept, ${b} in ${c}`, says: `kept a plan: ${b} in ${c}, ${Number(a.done) || 0} of ${Number(a.of) || 0} filings done, opening ${line(a.open, 7) || "not said"}.`, subject: titled("Your plan", "您的开店计划"),
      body: zh ? `您的开店计划已保存：${link} 店面定了吗？` : `Your plan for ${/^[aeiou]/i.test(b) ? "an" : "a"} ${b} in ${c} is saved: ${link} Do you have the space yet?` };
  }
  return null;
}

/** The email the team gets: what was asked for, by whom, from which page, and a first reply in the reader's language,
 *  two sentences and one ask (the founder's rule for client replies). It states nothing the request didn't. */
export function leadAlert(r: Lead) {
  const a = r.answers ?? {}, zh = /^zh/i.test(r.page_lang ?? ""), who = line(r.company, 120) || line(r.email, 200) || line(r.wechat, 100) || "Someone";
  const name = line(a.name, 160), renewal = a.need === "renewal", group = groupAsk(r, zh), own = group ? null : asked(r, zh), what = group ? group.what : a.file ? `${name || line(a.file, 80)}${renewal ? " (renewal)" : ""}` : `a plan${a.business ? ` for ${line(a.business, 60)}` : ""}${a.city ? ` in ${line(a.city, 60)}` : ""}`;
  const draft = own ? { subject: own.subject, body: own.body } : {
    subject: zh ? `${line(r.company, 80) || "您的申请"} x 快哉` : `${line(r.company, 80) || "Your filing"} x Placetta`,
    body: group ? group.body : a.file
      ? (zh ? `已收到您的申请：${name}${renewal ? "（续期）" : ""}。请回复企业的法定名称和${renewal ? "现有的执照号或注册号" : "地址"}，我们填好表格后发给您过目，今天不收取任何费用。`
        : `Got your request: ${name}${renewal ? ", renewal" : ""}. Reply with the business's legal name and ${renewal ? "the current license or registration number" : "address"}, and we'll fill the form and send it to you to approve. Nothing is charged today.`)
      : (zh ? "已收到您的开店方案申请。请回复具体地址，我们会把每一项申请列给您。" : "Got your request for a plan. Reply with the exact address, and we'll send you every filing it takes."),
  };
  const from = Object.entries(r.utm ?? {}).map(([k, v]) => `${line(k, 20)}=${line(v, 60)}`).join(", ") || line(r.referrer, 200) || "direct or unknown";
  const text = [own ? `${who} ${own.says}` : `${who} asked for ${what}.`, "", `Email: ${line(r.email, 320) || "none"}`, ...(r.wechat ? [`WeChat: ${line(r.wechat, 100)}`] : []), `Where: ${line(r.market, 200) || "not given"}`,
    `Page: ${line(r.page_url, 300)}`, `Came from: ${from}`, `Language: ${zh ? "Chinese" : line(r.page_lang, 10) || "en"}`, ...(group ? group.more : []), "",
    "Reply while they still have the page open. A first reply, ready to send:", "", `Subject: ${draft.subject}`, "", draft.body].join("\n");
  // a reply goes straight to them, when what they typed is an address and nothing else
  const reply = String(r.email ?? "").trim(), replyTo = /^[^\s@,;:<>"()]{1,64}@[^\s@,;:<>"()]{1,190}\.[a-z]{2,}$/i.test(reply) ? reply : undefined;
  return { subject: `New request: ${line(own?.short ?? what, 90)}, ${line(who, 60)}`, text, draft, replyTo };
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
