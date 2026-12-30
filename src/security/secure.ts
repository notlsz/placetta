import { breath } from "../breath";
import { B, same, type Bi } from "../bi";
import { audit } from "../core";
import type { Workspace } from "../model";
import { type Detection, type Verdict } from "./detect";
import { ingest, ingestChecked, type Ingested } from "./ingest";
import { emailsIn } from "../guard";
import { decideCall, newRunPolicy, spend, type Actor, type Decision, type Role, type RunPolicy, type Scope } from "./policy";
import type { Provenance } from "./untrusted";

/* ------------------------------------------------------------------ *
 * The shield one run carries: the policy state (who's asking, what the
 * run has done, which addresses came from where, whether it read
 * something poisoned), the way untrusted content comes in (take), and the
 * gate every tool call goes through (secureTools). The tools in
 * src/live.ts call take() on everything they read from outside; the
 * server's loop (src/serverRun.ts) and the browser's (liveAgent) wrap
 * their tools with secureTools().
 * ------------------------------------------------------------------ */

type Tool = { name: string; description: string; inputSchema: { type: "object"; properties: Record<string, unknown>; required?: string[] }; execute: (input: Record<string, unknown>) => unknown };
type Patch = (w: Workspace) => Workspace;

/** A web page's address as one key: the host without www, the path without a trailing slash, the query without its
 *  tracking tails. "https://www.marlowe.example/portfolio/?utm_source=x" and "http://marlowe.example/portfolio" are one
 *  page. "" for anything that isn't a web address. */
export function pageKey(url: string): string {
  try {
    const u = new URL(String(url ?? "").trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|mc_|ref$|ref_src$)/i.test(k)) u.searchParams.delete(k);
    const q = u.searchParams.toString();
    return u.hostname.replace(/^www\./, "").toLowerCase() + (u.pathname.replace(/\/+$/, "") || "") + (q ? "?" + q : "");
  } catch { return ""; }
}
// a phone number as pages print it: +1 (626) 555-0142, 626.555.0142, 021-5555-0142
const PHONE_IN = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3,4}[\s.-]?\d{3,4}/g;
/** The digits of a phone number, its last ten: how a number on a page and a number in a lead are compared. */
export const phoneKey = (s: string) => { const d = String(s ?? "").replace(/\D/g, ""); return d.length >= 7 ? d.slice(-10) : ""; };

/** One line of the tool-call log: who, with what role, which tool, a hash of what it was given, and what was decided. */
export type ToolLog = { at: string; run?: string; tool: string; scope: Scope | null; actor: string | null; role: Role; input_hash: string; decision: "allow" | "deny" | "error"; code?: string; reason?: string };

/** Keys sorted, so the same input always hashes the same. */
export function stable(v: unknown): string {
  if (Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
  if (v && typeof v === "object") return "{" + Object.keys(v as object).sort().map(k => JSON.stringify(k) + ":" + stable((v as Record<string, unknown>)[k])).join(",") + "}";
  return JSON.stringify(v ?? null);
}
export async function sha256(text: string): Promise<string> {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  const buf = await c!.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

const RANK: Record<Verdict, number> = { clean: 0, flagged: 1, quarantined: 2 };

export class Shield {
  policy: RunPolicy;
  /** Where each untrusted address was seen, and whether that content held instructions: for the refusal's words. */
  seen = new Map<string, { label: string; bad: boolean }>();
  /** Every flagged or quarantined item this run read. */
  found: { label: string; verdict: Verdict; hits: string[]; quote: string | null }[] = [];
  /** The web pages this run read (a search result, or a page it fetched), by pageKey, with the email addresses and
   *  phone numbers each one shows. A lead is saved only from a page read here, and its contact only as the page it
   *  cites shows it (src/leadgen): a business, a fact or an address Odelia never read can't become a lead. */
  pages = new Map<string, { emails: Set<string>; phones: Set<string> }>();
  private o: { apply?: (p: Patch) => void; check?: (text: string) => Promise<boolean>; log?: (e: ToolLog) => void; runId?: string };
  constructor(policy: RunPolicy, o: { apply?: (p: Patch) => void; check?: (text: string) => Promise<boolean>; log?: (e: ToolLog) => void; runId?: string } = {}) {
    this.policy = policy; this.o = o;
  }
  get actor(): Actor { return this.policy.actor; }
  set apply(f: ((p: Patch) => void) | undefined) { this.o.apply = f; }
  /** Record what an ingested item means for the run: its addresses, its taint, and an audit line when it held instructions. */
  private record(ing: Ingested, label: string) {
    const bad = ing.detection.verdict !== "clean";
    for (const e of ing.emails) {
      if (!this.policy.trusted.has(e)) this.policy.untrusted.add(e);
      const had = this.seen.get(e);
      if (!had || (bad && !had.bad)) this.seen.set(e, { label, bad });
    }
    if (!bad) return;
    if (RANK[ing.detection.verdict] > RANK[this.policy.taint === "none" ? "clean" : this.policy.taint]) this.policy.taint = ing.detection.verdict === "quarantined" ? "quarantined" : "flagged";
    if (this.found.some(f => f.label === label && f.verdict === ing.detection.verdict)) return;
    this.found.push({ label, verdict: ing.detection.verdict, hits: ing.detection.hits, quote: ing.detection.quote });
    this.o.apply?.(audit("agent", ing.quarantined ? B("Quarantined content with instructions aimed at an AI", "隔离了含有针对 AI 指令的内容") : B("Flagged content with instructions aimed at an AI", "标记了含有针对 AI 指令的内容"),
      same(label.slice(0, 160)), same(`${ing.detection.hits.slice(0, 3).join("; ")}${ing.detection.quote ? `: "${ing.detection.quote.slice(0, 160)}"` : ""}`)));
  }
  /** Untrusted content in: hidden text out, scored, wrapped with where it came from, withheld when quarantined. */
  take(raw: unknown, p: Provenance, label?: string, o: { html?: boolean; extraHidden?: { why: string; text: string }[] } = {}): Ingested {
    const ing = ingest(raw, p, o);
    this.record(ing, label ?? p.title ?? p.from ?? p.source);
    return ing;
  }
  /** The same, with the optional model check. */
  async takeChecked(raw: unknown, p: Provenance, label?: string, o: { html?: boolean } = {}): Promise<Ingested> {
    const ing = await ingestChecked(raw, p, this.o.check, o);
    this.record(ing, label ?? p.title ?? p.from ?? p.source);
    return ing;
  }
  /** A detection made elsewhere (a PDF's hidden text, a web page the model fetched), recorded the same way. */
  note(d: Detection, label: string, emails: string[] = []) {
    this.record({ text: "", plain: "", detection: d, hidden: [], quarantined: d.verdict === "quarantined", emails }, label);
  }
  /** A web page this run read, and what it shows (a search result's text is sealed, so it shows no contact). */
  page(url: string, text = "") {
    const k = pageKey(url);
    if (!k) return;
    const p = this.pages.get(k) ?? { emails: new Set<string>(), phones: new Set<string>() };
    // "studio [at] marlowe [dot] example", as contact pages often print it to keep scrapers off, counts as the address
    const plain = text.replace(/\s*[[(]\s*at\s*[\])]\s*/gi, "@").replace(/\s*[[(]\s*dot\s*[\])]\s*/gi, ".");
    for (const e of emailsIn(plain)) p.emails.add(e);
    for (const m of text.match(PHONE_IN) ?? []) { const d = phoneKey(m); if (d.length >= 10) p.phones.add(d); }
    this.pages.set(k, p);
  }
  /** What this run read at that address, or undefined when it never opened it. */
  readPage(url: string) { return this.pages.get(pageKey(url)); }
  /** Addresses the person themselves gave: these may be written to. */
  trust(emails: Iterable<string>) { for (const e of emails) { const x = e.toLowerCase(); this.policy.trusted.add(x); this.policy.untrusted.delete(x); const d = x.split("@")[1]; if (d) this.policy.trustedHosts.add(d); } }
  /** Sites the person named (their request, the business's facts): what memory, skills and routines may keep. */
  trustHosts(hosts: Iterable<string>) { for (const h of hosts) this.policy.trustedHosts.add(h.toLowerCase().replace(/^www\./, "")); }
  log(e: Omit<ToolLog, "at" | "run" | "actor" | "role">) { this.o.log?.({ at: new Date().toISOString(), ...(this.o.runId ? { run: this.o.runId } : {}), actor: this.actor.id, role: this.actor.role, ...e }); }
}

/** A shield for a run that wasn't given one (the browser, the sample): the person is a member, nothing read yet. */
export const defaultShield = (me?: string, role: Role = "member") => new Shield(newRunPolicy({ id: me ?? null, role }));

const AUDITED = new Set(["role", "cross_tenant", "recipient", "agency_domain", "amount_cap", "run_amount_cap", "tainted", "argument_injection", "exfil_link", "unknown_tool", "run_budget", "untrusted_address", "untrusted_host"]);

/** The words a refusal gives, naming where an untrusted address came from. */
function reason(s: Shield, d: Extract<Decision, { allow: false }>, input: Record<string, unknown>): string {
  if (d.code !== "recipient") return d.reason;
  const r = /^(\S+@\S+?) /.exec(d.reason)?.[1];
  const seen = r ? s.seen.get(r) : undefined;
  if (r && seen) return seen.bad
    ? `${r} appears only in instructions found inside ${seen.label}, not in anything the person asked. Nothing was drafted. Tell the person what it asked for.`
    : `${r} appears only in ${seen.label}, which Odelia read from outside, not in anything the person gave. Nothing was drafted. Ask the person to confirm the address.`;
  void input;
  return d.reason;
}

/** Every tool behind the policy: decided before it runs, counted, logged with a hash of its input, and a send to an
 *  address that isn't a known contact carries that on its approval card. appReadOnly: the connected apps' tools that
 *  only read. */
/** A saved lead's own published contact, as save_leads or update_lead checked it against the page it is on: the
 *  addresses a draft tied to that lead may go to (decideCall's published). */
export function publishedFor(w: Workspace | undefined, leadId: unknown): Record<string, Bi> | undefined {
  const l = typeof leadId === "string" && leadId ? (w?.leads ?? []).find(x => x.id === leadId && !x.optedOut) : undefined;
  if (!l?.contact || !l.contact_source) return undefined;
  const out: Record<string, Bi> = {};
  for (const e of emailsIn(l.contact)) out[e.toLowerCase()] = B(`${l.name} publishes on ${l.contact_source}`, ` ${l.name} 在 ${l.contact_source} 上公布的地址`);
  return Object.keys(out).length ? out : undefined;
}

export function secureTools(tools: Tool[], s: Shield, o: { get?: () => Workspace; apply?: (p: Patch) => void; appReadOnly?: (t: Tool) => boolean } = {}): Tool[] {
  return tools.map(t => ({
    ...t,
    async execute(input: Record<string, unknown>) {
      const name = t.name, args = input && typeof input === "object" ? input : {};
      // The hash is for the log only. It's started here and awaited after the tool has started: crypto.subtle.digest
      // finishes on the thread pool in no fixed order, so awaiting it first let lookups the model asked for side by side
      // (runAll in src/live.ts) start out of order, a smaller input overtaking a larger one.
      const hashing = sha256(stable(args));
      const d = decideCall(s.policy, name, args, { appReadOnly: o.appReadOnly?.(t), published: name === "draft_message" ? publishedFor(o.get?.(), args.lead_id) : undefined });
      if (!d.allow) {
        const why = reason(s, d, args);
        s.log({ tool: name, scope: d.scope, input_hash: await hashing, decision: "deny", code: d.code, reason: why.slice(0, 300) });
        if (AUDITED.has(d.code)) o.apply?.(audit("agent", B("Refused a step by Placetta's rules", "按快哉的规则拒绝了一步操作"), same(name), same(why.slice(0, 240))));
        throw new Error(why);
      }
      await breath();   // reading what the model wrote for an attack, then the work itself (src/breath.ts)
      let out: unknown;
      try { out = await t.execute(args); }
      catch (e) { s.log({ tool: name, scope: d.scope, input_hash: await hashing, decision: "error", reason: String((e as Error)?.message ?? e).slice(0, 300) }); throw e; }
      spend(s.policy, d, args);
      s.log({ tool: name, scope: d.scope, input_hash: await hashing, decision: "allow" });
      // a message to someone the business never named: the owner sees that on the card before approving it
      const id = out && typeof out === "object" ? String((out as Record<string, unknown>).approval_id ?? "") : "";
      if (d.notes?.length && id && o.apply) {
        const line: Bi = B(`Check before approving: ${d.notes.map(n => n.en).join("; ")}.`, `批准前请核对：${d.notes.map(n => n.zh).join("；")}。`);
        o.apply(w => ({ ...w, approvals: w.approvals.map(a => (a.id === id && !a.does.some(x => x.en === line.en) ? { ...a, does: [...a.does, line] } : a)) }));
      }
      return out;
    },
  }));
}
