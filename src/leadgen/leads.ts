import { B, type Bi } from "../bi";
import type { Workspace } from "../model";
import { KINDS, leadPlan, tradeOf, type Heat, type LeadPlan, type Results } from "./adjacent";

/* The leads Odelia found for a business, and what each turned into.

   One measure: did it become a sale. So a lead is kept with the fact that makes it worth a message today (and the page
   that fact was read on), it moves through a short pipeline (found, drafted, contacted, replied, quoted, won or lost),
   a won lead records what the sale was worth, and the score by kind of lead (src/leadgen/adjacent.ts) feeds back into
   where she looks next. Every follow-up has a date, because most sales close on the second or third message, not the
   first.

   What is never a row: a private person. A lead is a business or a professional acting for one, with the contact
   details it publishes for business. Nothing here sends anything: a message to a lead is a draft that waits for the
   owner's approval like any other (draft_message), and a lead counts as contacted only once that approval was given. */

export type LeadStage = "found" | "drafted" | "contacted" | "replied" | "quoted" | "won" | "lost";
export const STAGES: LeadStage[] = ["found", "drafted", "contacted", "replied", "quoted", "won", "lost"];
export const STAGE_WORD: Record<LeadStage, Bi> = {
  found: B("Found", "已找到"), drafted: B("Draft waiting for you", "草稿待您批准"), contacted: B("Contacted", "已联系"),
  replied: B("Replied", "已回复"), quoted: B("Quoted", "已报价"), won: B("Won", "已成交"), lost: B("Lost", "未成交"),
};
export type Lead = {
  id: string;
  /** the business, or the professional's practice */
  name: string;
  /** which adjacent kind it is (src/leadgen/adjacent.ts), or the owner's own word for it */
  kind: string;
  /** buyer: they place the order. partner: they refer their clients. */
  role: "buyer" | "partner";
  /** the fact that makes it worth a message now, as the source states it */
  why: string;
  /** the page that fact was read on */
  source: string;
  where?: string;
  website?: string;
  /** the person to write to and their title, as the business publishes it */
  person?: string;
  /** the email or phone the business publishes for business, and the page it is on */
  contact?: string;
  contact_source?: string;
  heat: Heat;
  /** what to put in front of them */
  offer?: string;
  /** what a first sale would be worth, when the owner or the source gives it */
  value?: number;
  currency?: string;
  stage: LeadStage;
  /** when it was found, and when its stage last changed */
  at: string;
  moved: string;
  /** when a message first went out to it (set when it moves; a message the owner approved counts without it) */
  reached?: string;
  /** the approval card of the drafted message */
  approval?: string;
  /** every message card drafted to it, oldest first: the approved ones are the messages that went out */
  drafts?: string[];
  /** the next thing to do and the day to do it */
  next?: { date: string; what: Bi };
  won?: { value: number; at: string };
  lost?: string;
  /** they asked not to be written to: no message is ever drafted to them again, and the row is kept so they aren't found twice */
  optedOut?: boolean;
  note?: string;
};

export const MAX_LEADS = 500;
const DAY = 86_400_000;
const day = (iso: string, plus = 0) => new Date(new Date(iso).getTime() + plus * DAY).toISOString().slice(0, 10);
const text = (v: unknown, max: number) => (typeof v === "string" ? v : v == null ? "" : String(v)).replace(/\s+/g, " ").trim().slice(0, max);

/** An https address, or nothing. Tracking tails are dropped so the same page is the same source. */
export function httpsUrl(v: unknown): string {
  const s = text(v, 400);
  try { const u = new URL(s); if (u.protocol !== "https:") return ""; u.hash = ""; for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|mc_)/i.test(k)) u.searchParams.delete(k); return u.toString(); } catch { return ""; }
}
const host = (u?: string) => { try { return new URL(u ?? "").hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };
const keyName = (s: string) => s.toLowerCase().replace(/\b(inc|llc|ltd|corp|co|company|the|group)\b\.?|有限公司|公司/g, "").replace(/[^a-z0-9一-鿿]+/g, "");

/** A private household, not a business: never saved. The business that serves them is the lead. Narrow on purpose:
 *  "Chen Family Dental" and "Resident Property Management" are businesses. */
const HOUSEHOLD = /\b(home ?owners?|home ?buyers?|new movers?|households?|newlyweds|new parents?)\b|\b(residents?|tenants?|renters?|famil(y|ies)|couples?|individuals?) (of|at|in|on|who|that)\b|^the [\w'-]+ (family|household)$|\b(people|persons?|someone|anyone|those|everyone) (who|that)\b|\b(recently|just) (bought|purchased|moved|married|remodel\w*|renovat\w*)\b|业主|住户|购房者|买房的人|居民|新婚夫妇|刚搬/i;
/** Numbers that never belong in a lead. */
const SECRET = /\b\d{3}-\d{2}-\d{4}\b|\b(?:\d[ -]?){13,19}\b/;

export type LeadInput = Record<string, unknown>;
export type Checked = { lead: Omit<Lead, "id" | "at" | "moved" | "stage"> } | { refused: string };

/** One lead as Odelia hands it over, checked: a business, the fact and its page, and a contact only with its page. */
export function checkLead(i: LeadInput): Checked {
  const name = text(i.name, 120), why = text(i.why, 300), source = httpsUrl(i.source);
  if (!name) return { refused: "name is required: the business, or the professional's practice" };
  if (HOUSEHOLD.test(name) || text(i.role, 20) === "person" || text(i.kind, 60) === "household")
    return { refused: `"${name}" reads as a private person or household. A lead is a business or a professional with published business contact details: save the agent, builder, building or shop that serves them instead.` };
  if (!why) return { refused: `${name}: why is required: the fact that makes them worth a message now, as the page states it` };
  if (!source) return { refused: `${name}: source must be the https address of the page you read that fact on in this run` };
  const contact = text(i.contact, 160), contact_source = httpsUrl(i.contact_source);
  if (contact && !contact_source) return { refused: `${name}: a contact needs contact_source, the https page where the business itself publishes it. Leave contact out if you didn't read one.` };
  if (SECRET.test(`${name} ${why} ${contact} ${text(i.note, 300)}`)) return { refused: `${name}: that carries an ID or card number. Nothing was saved.` };
  const role = text(i.role, 20) === "partner" ? "partner" : "buyer";
  const kind = text(i.kind, 60) || "other";
  const known = KINDS[kind];
  const h = Number(i.heat), heat = (h === 1 || h === 2 || h === 3 ? h : known?.heat ?? 2) as Heat;
  const v = Number(i.value), value = Number.isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : undefined;
  const website = httpsUrl(i.website);
  return { lead: { name, kind, role: known?.role ?? role, why, source, heat,
    ...(text(i.where, 120) ? { where: text(i.where, 120) } : {}), ...(website ? { website } : {}),
    ...(text(i.person, 120) ? { person: text(i.person, 120) } : {}),
    ...(contact ? { contact, contact_source } : {}),
    ...(text(i.offer, 240) || known ? { offer: text(i.offer, 240) || known!.offer.en } : {}),
    ...(value ? { value } : {}), ...(text(i.currency, 3) ? { currency: text(i.currency, 3).toUpperCase() } : {}),
    ...(text(i.note, 300) ? { note: text(i.note, 300) } : {}) } };
}

const sameLead = (a: Pick<Lead, "name" | "website" | "source">, b: Pick<Lead, "name" | "website" | "source">) =>
  keyName(a.name) === keyName(b.name) || (!!host(a.website) && host(a.website) === host(b.website));

export type Saved = { ws: Workspace; saved: Lead[]; already: string[]; refused: string[] };

/** Add checked leads to the workspace. One already there (the same business) is not added twice; a refused one says why. */
export function saveLeads(ws: Workspace, inputs: LeadInput[], now: string): Saved {
  const have = [...(ws.leads ?? [])], saved: Lead[] = [], already: string[] = [], refused: string[] = [];
  let n = have.reduce((m, l) => Math.max(m, Number(/^lead-(\d+)$/.exec(l.id)?.[1] ?? 0)), 0);
  for (const i of inputs.slice(0, 40)) {
    const c = checkLead(i);
    if ("refused" in c) { refused.push(c.refused); continue; }
    if (have.some(l => sameLead(l, c.lead))) { already.push(c.lead.name); continue; }
    const lead: Lead = { id: `lead-${++n}`, ...c.lead, stage: "found", at: now, moved: now,
      next: { date: day(now), what: B("Draft the first message", "起草第一封消息") } };
    have.push(lead); saved.push(lead);
  }
  // past the cap, the oldest that went nowhere make room; a sale and anything in motion is kept
  // (and anyone who asked not to be written to, so they are never found again)
  const stays = (l: Lead) => (l.stage !== "found" && l.stage !== "lost") || !!l.optedOut;
  const keep = have.length > MAX_LEADS ? [...have.filter(stays), ...have.filter(l => !stays(l)).slice(-Math.max(0, MAX_LEADS - have.filter(stays).length))] : have;
  return { ws: saved.length ? { ...ws, leads: keep } : ws, saved, already, refused };
}

/** Where a lead really is. A drafted message counts as sent only once the owner approved it: the card left the open
 *  approvals and was not taken back. Until then the lead is a draft waiting for them. */
export function stageOf(l: Lead, ws: Pick<Workspace, "approvals" | "closed">): LeadStage {
  if (l.stage !== "drafted" || !l.approval) return l.stage;
  if (ws.approvals.some(a => a.id === l.approval)) return "drafted";
  const done = ws.closed.find(a => a.id === l.approval);
  return done && !done.withdrawn ? "contacted" : "found";
}

/** How many messages to this lead went out: its drafts the owner approved (not taken back). */
export function sentCount(l: Lead, ws: Pick<Workspace, "approvals" | "closed">): number {
  const ids = l.drafts?.length ? l.drafts : l.approval ? [l.approval] : [];
  return ids.filter(id => !ws.approvals.some(a => a.id === id) && ws.closed.some(a => a.id === id && !a.withdrawn)).length;
}
/** Three messages and no answer: no more follow-ups (Lindy's stop rule; and a fourth unanswered email reads as spam). */
export const MAX_UNANSWERED = 3;
/** The lead stopped answering: three messages went out and it never replied. */
export const goneQuiet = (l: Lead, ws: Pick<Workspace, "approvals" | "closed">) => {
  const s = stageOf(l, ws);
  return (s === "contacted" || s === "drafted") && sentCount(l, ws) >= MAX_UNANSWERED;
};

/** Stages that mean a message went out. Lost counts only if one had. */
const REACHED_ON: LeadStage[] = ["contacted", "replied", "quoted", "won"];
/** A message went out to this lead: it moved to a reached stage, or the owner approved the draft. */
export function wasReached(l: Lead, ws: Pick<Workspace, "approvals" | "closed">): boolean {
  if (l.reached) return true;
  const done = l.approval ? ws.closed.find(a => a.id === l.approval) : undefined;
  return !!done && !done.withdrawn;
}

const FOLLOW: Partial<Record<LeadStage, { days: number; what: Bi }>> = {
  contacted: { days: 3, what: B("Follow up: one short line and the offer again", "跟进：一句话，再提一次优惠") },
  replied: { days: 1, what: B("Answer and send a price", "回复并报价") },
  quoted: { days: 2, what: B("Ask for the order", "询问是否下单") },
};

/** The day a lead's next step is due: the one set when it moved, or, for a message the owner approved, three days on. */
export function nextOf(l: Lead, ws: Pick<Workspace, "approvals" | "closed">): { date: string; what: Bi } | undefined {
  const s = stageOf(l, ws);
  if (s === "won" || s === "lost" || s === "drafted" || goneQuiet(l, ws)) return undefined;
  if (s === "contacted" && l.stage === "drafted") return { date: day(l.moved, FOLLOW.contacted!.days), what: FOLLOW.contacted!.what };
  return l.next;
}

/** A reason that means "don't write to me again". */
export const OPT_OUT = /\b(opt(ed)?[ -]?out|unsubscrib\w*|do ?n[o']t (contact|email|write|call)|stop (emailing|contacting|writing)|asked (us )?(not )?to (stop|not)|remove (me|us))\b|退订|不要(再)?(联系|发|来信)|别再联系/i;

export type Move = { stage?: LeadStage; value?: number; lost?: string; optedOut?: boolean; note?: string; approval?: string; next_date?: string; contact?: string; contact_source?: string; person?: string };

/** Move one lead. Won records what the sale was worth; lost records why; each open stage sets the next follow-up. */
export function moveLead(ws: Workspace, id: string, m: Move, now: string): { ws: Workspace; lead: Lead } | { error: string } {
  const l = (ws.leads ?? []).find(x => x.id === id);
  if (!l) return { error: `No lead with id "${id}". Use an id from leads in the workspace.` };
  const stage = m.stage && STAGES.includes(m.stage) ? m.stage : l.stage;
  if (l.optedOut && stage !== "lost") return { error: `${l.name} asked not to be contacted. The lead stays closed.` };
  if (stage === "drafted" && !(m.approval ?? l.approval)) return { error: "A lead is drafted when a message to it is waiting for approval: use draft_message with lead_id." };
  if (stage === "contacted" && l.stage !== "contacted" && l.approval && ws.approvals.some(a => a.id === l.approval))
    return { error: `The message to ${l.name} is still waiting for the owner's approval. It is contacted once they approve it.` };
  const v = Number(m.value);
  if (stage === "won" && !(Number.isFinite(v) && v > 0) && !l.won && !l.value) return { error: `What was the sale to ${l.name} worth? Won needs value, the amount of the first order. Ask the owner if you don't know it.` };
  if (m.contact && !httpsUrl(m.contact_source)) return { error: "A contact needs contact_source, the https page where the business itself publishes it." };
  const nextDate = text(m.next_date, 10);
  const f = FOLLOW[stage];
  const next: Lead = { ...l, stage, moved: stage !== l.stage ? now : l.moved,
    ...(m.approval ? { approval: m.approval, drafts: [...new Set([...(l.drafts ?? (l.approval ? [l.approval] : [])), m.approval])].slice(-20) } : {}),
    ...(Number.isFinite(v) && v > 0 && stage !== "won" ? { value: Math.round(v * 100) / 100 } : {}),
    ...(m.note ? { note: text(m.note, 300) } : {}),
    ...(m.person ? { person: text(m.person, 120) } : {}),
    ...(m.contact ? { contact: text(m.contact, 160), contact_source: httpsUrl(m.contact_source) } : {}) };
  delete next.next; if (stage !== "won") delete next.won; if (stage !== "lost") delete next.lost;
  if (!next.reached && (REACHED_ON.includes(stage) || wasReached(l, ws))) next.reached = now;
  if (stage === "won") next.won = { value: Number.isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : l.won?.value ?? l.value ?? 0, at: stage !== l.stage ? now : l.won?.at ?? now };
  else if (stage === "lost") { if (text(m.lost, 200)) next.lost = text(m.lost, 200); if (m.optedOut || OPT_OUT.test(text(m.lost, 200))) next.optedOut = true; }
  else if (/^\d{4}-\d{2}-\d{2}$/.test(nextDate)) next.next = { date: nextDate, what: f?.what ?? l.next?.what ?? B("Follow up", "跟进") };
  else if (f && stage !== l.stage) next.next = { date: day(now, f.days), what: f.what };
  else if (l.next && stage === l.stage) next.next = l.next;
  else if (stage === "found") next.next = { date: day(now), what: B("Draft the first message", "起草第一封消息") };
  return { ws: { ...ws, leads: (ws.leads ?? []).map(x => (x.id === id ? next : x)) }, lead: next };
}

export type LeadStats = {
  total: number; by: Record<LeadStage, number>;
  /** a message went out */
  reached: number; won: number; wonValue: number;
  /** won out of reached, 0 to 1; null until one was reached */
  rate: number | null;
  /** what the open ones would be worth, where a value is known */
  open: number; openValue: number;
  byKind: Results;
  currency: string;
};


/** The score: how many were found, reached and won, what the wins were worth, and the same by kind of lead. */
export function leadStats(ws: Pick<Workspace, "leads" | "approvals" | "closed">): LeadStats {
  const by = Object.fromEntries(STAGES.map(s => [s, 0])) as Record<LeadStage, number>;
  const byKind: Results = {};
  let wonValue = 0, openValue = 0, open = 0;
  const cur = new Map<string, number>();
  for (const l of ws.leads ?? []) {
    const s = stageOf(l, ws);
    by[s]++;
    const k = (byKind[l.kind] ??= { reached: 0, won: 0, value: 0 });
    // a lead dropped before any message went out was never reached, so it doesn't count against the kind
    if (REACHED_ON.includes(s) || wasReached(l, ws)) k.reached++;
    if (s === "won") { k.won++; k.value += l.won?.value ?? 0; wonValue += l.won?.value ?? 0; }
    else if (s !== "lost") { open++; openValue += l.value ?? 0; }
    cur.set(l.currency ?? "USD", (cur.get(l.currency ?? "USD") ?? 0) + 1);
  }
  const reached = Object.values(byKind).reduce((n, k) => n + k.reached, 0);
  const currency = [...cur.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "USD";
  return { total: (ws.leads ?? []).length, by, reached, won: by.won, wonValue, rate: reached ? by.won / reached : null, open, openValue, byKind, currency };
}

/** What to do today, most likely to close first: answers owed, then quotes to chase, then follow-ups, then the hottest
 *  new leads still without a first message. */
export function leadsDue(ws: Pick<Workspace, "leads" | "approvals" | "closed">, today: string): { lead: Lead; stage: LeadStage; what: Bi; date: string }[] {
  const rank: Record<LeadStage, number> = { replied: 0, quoted: 1, contacted: 2, found: 3, drafted: 9, won: 9, lost: 9 };
  return (ws.leads ?? []).flatMap(l => {
    const stage = stageOf(l, ws), nx = nextOf(l, ws);
    return nx && nx.date <= today ? [{ lead: l, stage, what: nx.what, date: nx.date }] : [];
  }).sort((a, b) => rank[a.stage] - rank[b.stage] || b.lead.heat - a.lead.heat || (b.lead.value ?? 0) - (a.lead.value ?? 0) || a.date.localeCompare(b.date));
}

/** Leads in the order to read them: what is closest to money first. */
export function sortLeads(ws: Pick<Workspace, "leads" | "approvals" | "closed">): { lead: Lead; stage: LeadStage }[] {
  const rank: Record<LeadStage, number> = { replied: 0, quoted: 1, drafted: 2, contacted: 3, found: 4, won: 5, lost: 6 };
  return (ws.leads ?? []).map(lead => ({ lead, stage: stageOf(lead, ws) }))
    .sort((a, b) => rank[a.stage] - rank[b.stage] || b.lead.heat - a.lead.heat || b.lead.moved.localeCompare(a.lead.moved));
}

/* ---------------- a message to a lead, sent within the law ----------------
   A first note to a business is a commercial email. In the US (CAN-SPAM) it names the sender, carries a valid postal
   address and a plain way to stop hearing from them, and a request to stop is honored; Canada's CASL asks the same
   identification and unsubscribe of a message to an address a business publishes for its work, and the UK's PECR of a
   message to a company. A text or a call to a business that never answered needs its consent first (the TCPA), so
   the first messages go by email. Odelia's draft gets what it lacks added before the owner sees it; nothing is sent
   until they approve it. */

/** Words that already give the reader a way to stop hearing from the sender. */
const STOP_LINE = /\b(unsubscribe|opt[ -]?out|reply (stop|no|"?no thanks"?|"?unsubscribe"?)|won'?t (write|email|contact you) again|(not|no longer) (to )?(hear|receive))\b|退订|不再(联系|打扰|发送)|不用了/i;
const CJK = /[\u3400-\u9fff]/g;
/** The message's own language: Chinese when most of its letters are. */
const zhText = (t: string) => (t.match(CJK)?.length ?? 0) * 3 > t.replace(/\s/g, "").length;
export const STOP_SAY: Bi = B("If you'd rather not hear from us, reply \"no thanks\" and we won't write again.", "如不希望再收到我们的消息，请回复“不用了”，我们不会再联系您。");

/** Who the business is and where it receives mail, from its own records: the legal name and the mailing address. */
export function senderOf(ws: Workspace): { name: string; address: string } {
  const fact = (re: RegExp) => ws.facts.find(f => re.test(f.label.en) && (f.value.en || f.value.zh).trim())?.value.en.trim() ?? "";
  const name = fact(/^(legal name|business name|company name|trade name)$/i) || ws.business.en.trim();
  const address = fact(/mailing address|business address|^address$|street address|registered office/i)
    || (ws.stores ?? []).map(s => s.address.replace(/\s*\([^)]*\)\s*$/, "").trim()).find(a => /\d/.test(a) && a.includes(",")) || "";
  return { name, address };
}
const squash = (t: string) => t.toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/g, "");

/** The message as it may go to a lead: the sender's name and postal address and a way to stop, added when missing.
 *  An error when the business has no address on record to put in it. */
export function lawfulNote(message: string, ws: Workspace): { message: string; added: ("sender" | "address" | "stop")[] } | { error: string } {
  const { name, address } = senderOf(ws);
  if (!address) return { error: "A first email to a business must carry your business's postal address (CAN-SPAM in the US, and the same in Canada and the UK). Ask the owner for the mailing address to use (ask_owner), then draft it again." };
  const zh = zhText(message), m = squash(message), added: ("sender" | "address" | "stop")[] = [];
  const street = address.split(",")[0];
  const lines: string[] = [];
  if (name && !m.includes(squash(name))) { lines.push(name); added.push("sender"); }
  if (!m.includes(squash(street))) { lines.push(address); added.push("address"); }
  const stop = STOP_LINE.test(message) ? "" : zh ? STOP_SAY.zh : STOP_SAY.en;
  if (stop) added.push("stop");
  const tail = [lines.join("\n"), stop].filter(Boolean).join("\n\n");
  return { message: tail ? `${message.trim()}\n\n${tail}` : message, added };
}

/** What the business does and where, from its own records: what it said at sign-up, what it says it sells, its name.
 *  The first of those that names a trade the map holds is the one used ("Moonleaf Tea" says tea when nothing else does). */
export function businessOf(ws: Workspace): { what: string; city: string } {
  const sells = ws.facts.find(f => /what (you|we) sell|business type|industry|products?|services?/i.test(f.label.en))?.value.en ?? "";
  const said = [ws.meta?.what, ws.firstPlan?.what, sells, ws.business.en, ws.goal?.en].map(x => (x ?? "").trim()).filter(Boolean);
  const what = said.find(x => tradeOf(x).id !== "general") ?? said[0] ?? "";
  // "136-20 Roosevelt Ave, Flushing, NY 11354" gives Flushing
  const fromStore = (ws.stores ?? []).map(s => s.address.split(",").map(p => p.trim()).filter(Boolean)).map(p => (p.length >= 3 ? p[p.length - 2] : "")).find(Boolean);
  const city = ws.meta?.city?.trim() || ws.firstPlan?.where?.trim() || fromStore || "";
  return { what, city };
}

/** The search plan for this business, reordered by what has closed for it. */
export const planFor = (ws: Workspace, what?: string, city?: string): LeadPlan => {
  const b = businessOf(ws);
  return leadPlan(what?.trim() || b.what, city?.trim() || b.city, leadStats(ws).byKind);
};

/** The label of a lead's kind. */
export const kindName = (kind: string): Bi => KINDS[kind]?.name ?? { en: kind.replace(/[-_]/g, " "), zh: kind.replace(/[-_]/g, " ") };
