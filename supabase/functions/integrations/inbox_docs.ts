// The inbox sweep: every document a government sends the business, taken from its own connected mailbox (Gmail, Outlook
// or a mailbox signed in with its code) into its Placetta documents. The rules are _shared/gov_mail.ts's: a government's
// domain, signed by that domain (DKIM, checked here against its published key), files that are documents, links only to
// a government host. Nothing else in the mailbox is opened: other mail is seen only as a sender in a search result.
//
// One sweep reads a window of the mailbox (15 days), oldest first, from where it stopped; the first run starts two years
// back. Each message is looked at once (inbox_docs is unique per mailbox and message) and each file is kept once per
// workspace (documents.sha256), so a certificate that came by Odelia's own address too isn't saved twice.
//
// The mailbox and the database are passed in (Source, Store), so inbox_docs_test.ts runs it against fakes.
import { type TxtLookup, verifyDkim } from "../_shared/dkim.ts";
import { scoreText } from "../_shared/injection.ts";
import { matchFiling, type Candidate } from "../_shared/carry.ts";
import { type DocKind, docKind, docLinks, fileName, fileType, isGovernment, MAX_FILE, nextWindow, senderDomain, sha256Hex, sniffOk } from "../_shared/gov_mail.ts";
import { decodeWords, parseMessage } from "./mailbox.ts";

/** A message a search found: its key in that mailbox, and the headers the search gave. */
export type Found = { key: string; from: string; subject: string; date: string };
export interface Source {
  /** Messages in [from, to) whose sender may be a government's (the search narrows; isGovernment decides). */
  list(from: number, to: number, agencies: string[]): Promise<Found[]>;
  /** The whole message as sent, for the signature check and its files. */
  raw(key: string): Promise<Uint8Array | null>;
  close?(): Promise<void>;
}

export type SweepRow = { id: string; workspace_id: string; integration_id: string; cursor_at: string; backfill_done_at: string | null; saved: number; unverified: number };
export type Saved = { name: string; kind: DocKind; bytes: Uint8Array; type: string; sha: string; filing: Candidate | null; from: string; received: string };
export type Outcome = "saved" | "nothing" | "unverified" | "held" | "duplicate" | "error";
export interface Store {
  seen(key: string): Promise<boolean>;
  /** The workspace already holds this file (by its hash). */
  has(sha: string): Promise<boolean>;
  save(f: Saved): Promise<boolean>;
  record(r: { key: string; from: string; subject: string; received: string | null; outcome: Outcome; files: number; kinds: DocKind[]; filing: string | null }): Promise<void>;
  filings(): Promise<Candidate[]>;
  /** The cursor moved: where the next sweep starts, and whether the two years back are done. */
  advance(cursor: string, backfillDone: boolean, saved: number, unverified: number): Promise<void>;
}
export type Deps = { txt: TxtLookup; fetch?: typeof fetch; now?: () => number; budgetMs?: number; agencies: string[] };

const addr = (from: string) => (/<([^>]+)>/.exec(from)?.[1] ?? from).trim().toLowerCase();
// the signature is checked over the message's bytes as UTF-8 text (dkim.ts encodes it back the same way): 7-bit mail,
// which is nearly all, reads the same either way, and 8-bit headers (SMTPUTF8) come back byte for byte
const asText = (b: Uint8Array) => new TextDecoder("utf-8").decode(b);

/** A government's own copy behind a link: https, every hop on a government host, at most three redirects, a real PDF. */
export async function fetchDoc(url: string, agencies: string[], f: typeof fetch = fetch): Promise<Uint8Array | null> {
  let u = url;
  for (let hop = 0; hop < 4; hop++) {
    let next: URL;
    try { next = new URL(u); } catch { return null; }
    if (next.protocol !== "https:" || !isGovernment(next.hostname, agencies)) return null;
    let r: Response;
    try { r = await f(next.toString(), { redirect: "manual", signal: AbortSignal.timeout(20000), headers: { accept: "application/pdf" } }); } catch { return null; }
    if (r.status >= 300 && r.status < 400) { const to = r.headers.get("location"); await r.body?.cancel(); if (!to) return null; u = new URL(to, next).toString(); continue; }
    if (!r.ok || !/application\/(pdf|x-pdf|octet-stream)/i.test(r.headers.get("content-type") ?? "")) { await r.body?.cancel(); return null; }
    const len = Number(r.headers.get("content-length") ?? 0);
    if (len > MAX_FILE) { await r.body?.cancel(); return null; }
    const b = new Uint8Array(await r.arrayBuffer());
    return b.length <= MAX_FILE && sniffOk("application/pdf", b) ? b : null;
  }
  return null;
}

/** One message from a government: checked, its files saved, what came of it recorded. */
export async function takeMessage(src: Source, store: Store, f: Found, d: Deps, cands: Candidate[]): Promise<{ outcome: Outcome; files: number }> {
  const from = addr(f.from);
  const rec = (outcome: Outcome, files = 0, kinds: DocKind[] = [], filing: string | null = null) =>
    store.record({ key: f.key, from: f.from.slice(0, 320), subject: f.subject.slice(0, 300), received: Date.parse(f.date) ? new Date(f.date).toISOString() : null, outcome, files, kinds, filing });
  const raw = await src.raw(f.key).catch(() => null);
  if (!raw?.length) { await rec("error"); return { outcome: "error", files: 0 }; }
  // signed by the sender's own domain: anything else is someone saying they are a government
  const sig = await verifyDkim(asText(raw), from, { txt: d.txt, now: d.now?.() }).catch(() => ({ ok: false }));
  if (!sig.ok) { await rec("unverified"); return { outcome: "unverified", files: 0 }; }
  const p = parseMessage(raw, undefined, { keepFiles: true });
  const subject = decodeWords(p.headers.get("subject") ?? f.subject);
  // text aimed at an AI: the files are still the agency's, but its words decide nothing (kinds from file names only)
  const held = scoreText(`${subject}\n${p.text}`).verdict !== "clean";
  const words = held ? "" : p.text;
  const hit = matchFiling({ from, subject, text: words, inReplyTo: p.headers.get("in-reply-to") ?? null, references: (p.headers.get("references") ?? "").split(/\s+/).filter(Boolean) }, cands);
  const day = (Date.parse(f.date) ? new Date(f.date) : new Date(d.now?.() ?? Date.now())).toISOString().slice(0, 10);

  const files: { name: string; type: string; bytes: Uint8Array }[] = [];
  for (const a of p.attachments.slice(0, 10)) {
    const type = a.bytes ? fileType(a.name, a.mime, a.bytes.length) : null;
    if (type && a.bytes && sniffOk(type, a.bytes)) files.push({ name: a.name, type, bytes: a.bytes });
  }
  if (!held) for (const url of docLinks(p.text, p.html, d.agencies)) {
    const b = await fetchDoc(url, d.agencies, d.fetch);
    if (b) files.push({ name: decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "") || "document.pdf", type: "application/pdf", bytes: b });
  }
  if (!files.length) { await rec(held ? "held" : "nothing", 0, [], hit?.filing.id ?? null); return { outcome: held ? "held" : "nothing", files: 0 }; }

  let saved = 0, dup = 0;
  const kinds: DocKind[] = [];
  for (const x of files) {
    const sha = await sha256Hex(x.bytes);
    if (await store.has(sha)) { dup++; continue; }
    const kind = docKind(x.name, subject, words);
    const ok = await store.save({ name: fileName(x.name, kind, day, x.type), kind, bytes: x.bytes, type: x.type, sha, filing: hit?.filing ?? null, from, received: day });
    if (ok) { saved++; kinds.push(kind); }
  }
  const outcome: Outcome = saved ? "saved" : dup ? "duplicate" : "error";
  await rec(outcome, saved, kinds, hit?.filing.id ?? null);
  return { outcome, files: saved };
}

/** One mailbox's sweep: windows from its cursor until it reaches now or the time budget runs out. */
export async function sweep(src: Source, store: Store, row: SweepRow, d: Deps): Promise<{ saved: number; unverified: number; looked: number; cursor: string; done: boolean }> {
  const now = d.now ?? Date.now, start = now(), budget = d.budgetMs ?? 40_000;
  const cands = await store.filings();
  let cursor = row.cursor_at, saved = 0, unverified = 0, looked = 0, done = !!row.backfill_done_at;
  for (let i = 0; i < 60 && now() - start < budget; i++) {
    const w = nextWindow(cursor, now());
    if (w.to <= w.from) { done = true; break; }
    const found = (await src.list(w.from, w.to, d.agencies)).filter((m) => isGovernment(senderDomain(addr(m.from)), d.agencies));
    for (const m of found) {
      if (now() - start > budget * 1.5) break;
      if (await store.seen(m.key)) continue;
      const r = await takeMessage(src, store, m, d, cands);
      looked++; saved += r.files; if (r.outcome === "unverified") unverified++;
    }
    // a window is done when every message in it was looked at; the next sweep picks up an unfinished one again
    if (now() - start > budget * 1.5) break;
    cursor = new Date(w.to).toISOString();
    if (w.done) { done = true; break; }
  }
  await store.advance(cursor, done, saved, unverified);
  return { saved, unverified, looked, cursor, done };
}
