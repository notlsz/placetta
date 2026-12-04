// deno test supabase/functions/integrations/inbox_docs_test.ts: the inbox sweep against a fake mailbox and database,
// with messages signed the way an agency's mail server signs them (DKIM, relaxed/relaxed, RSA).
import { assert, assertEquals } from "jsr:@std/assert@1";
import type { Candidate } from "../_shared/carry.ts";
import { fetchDoc, type Found, type Saved, type Source, type Store, sweep, type SweepRow } from "./inbox_docs.ts";

const b64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer)));
const keys = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
const record = `v=DKIM1; k=rsa; p=${b64(await crypto.subtle.exportKey("spki", keys.publicKey))}`;
const txt = (name: string) => Promise.resolve(name.endsWith("._domainkey.sos.ca.gov") || name.endsWith("._domainkey.cr.gov.hk") ? [record] : null);

const PDF = new TextEncoder().encode("%PDF-1.7\n1 0 obj << >> endobj\ntrailer\n%%EOF\n".repeat(40));
const relaxBody = (body: string) => body.split("\r\n").map((l) => l.replace(/[ \t]+/g, " ").replace(/ $/, "")).join("\r\n").replace(/(\r\n)*$/, "") + "\r\n";
const canon = (line: string) => { const i = line.indexOf(":"); return line.slice(0, i).trim().toLowerCase() + ":" + line.slice(i + 1).replace(/\r\n(?=[ \t])/g, "").replace(/[ \t]+/g, " ").trim(); };

/** An agency's message with a PDF attached, signed by `d` (or unsigned). */
async function mail(o: { from: string; subject: string; text: string; file?: { name: string; bytes: Uint8Array; mime?: string }; d?: string; date?: string }) {
  const boundary = "b1";
  const headers = [`From: ${o.from}`, "To: owner@acme.com", `Subject: ${o.subject}`, `Date: ${o.date ?? "Tue, 10 Nov 2026 09:00:00 -0800"}`, "Message-ID: <m1@sos.ca.gov>",
    "MIME-Version: 1.0", `Content-Type: multipart/mixed; boundary="${boundary}"`];
  const parts = [`--${boundary}`, "Content-Type: text/plain; charset=utf-8", "", o.text];
  if (o.file) parts.push(`--${boundary}`, `Content-Type: ${o.file.mime ?? "application/pdf"}; name="${o.file.name}"`, "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment; filename="${o.file.name}"`, "", b64(o.file.bytes).replace(/.{76}/g, "$&\r\n"));
  parts.push(`--${boundary}--`, "");
  const body = parts.join("\r\n");
  if (!o.d) return new TextEncoder().encode([...headers, "", body].join("\r\n"));
  const bh = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(relaxBody(body))));
  const h = ["from", "to", "subject", "date"];
  const sigNoB = `DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=${o.d}; s=s1;\r\n h=${h.join(":")}; bh=${bh}; b=`;
  const pick = h.map((n) => headers.find((l) => l.toLowerCase().startsWith(n + ":"))!);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", keys.privateKey, new TextEncoder().encode(pick.map((l) => canon(l) + "\r\n").join("") + canon(sigNoB)));
  return new TextEncoder().encode([sigNoB + b64(sig), ...headers, "", body].join("\r\n"));
}

class FakeBox implements Source {
  constructor(public msgs: (Found & { raw: Uint8Array; at: number })[]) {}
  listed: [number, number][] = [];
  async list(from: number, to: number) { this.listed.push([from, to]); return this.msgs.filter((m) => m.at >= from && m.at < to); }
  async raw(key: string) { return this.msgs.find((m) => m.key === key)?.raw ?? null; }
}
class MemStore implements Store {
  saved: Saved[] = []; records: { key: string; outcome: string; files: number; kinds: string[]; filing: string | null }[] = []; cursor = ""; done = false;
  constructor(public cands: Candidate[] = [], public held: string[] = []) {}
  async seen(key: string) { return this.records.some((r) => r.key === key); }
  async has(sha: string) { return this.held.includes(sha) || this.saved.some((s) => s.sha === sha); }
  async save(f: Saved) { this.saved.push(f); return true; }
  async record(r: { key: string; outcome: string; files: number; kinds: string[]; filing: string | null }) { this.records.push(r); }
  async filings() { return this.cands; }
  async advance(c: string, d: boolean) { this.cursor = c; this.done = d; }
}

const NOW = Date.parse("2026-12-04T12:00:00Z");
const row = (cursor: string): SweepRow => ({ id: "s", workspace_id: "w", integration_id: "i", cursor_at: cursor, backfill_done_at: null, saved: 0, unverified: 0 });
const deps = { txt, now: () => NOW, agencies: ["sunbiz.org"], budgetMs: 60_000 };
const at = (iso: string) => Date.parse(iso);

Deno.test("a signed government mail's PDF is saved once, labelled, and tied to its filing; a forged one never is", async () => {
  const cert = await mail({ from: "California Secretary of State <noreply@sos.ca.gov>", subject: "Articles of Organization filed: ACME LLC (Entity 202612345678)", text: "Your filing 202612345678 is attached.", file: { name: "Certificate.pdf", bytes: PDF }, d: "sos.ca.gov" });
  const forged = await mail({ from: "California Secretary of State <noreply@sos.ca.gov>", subject: "Your certificate", text: "attached", file: { name: "Certificate.pdf", bytes: PDF } });
  const lookalike = await mail({ from: "Registry <noreply@sos-ca-gov.com>", subject: "Your certificate", text: "attached", file: { name: "Certificate.pdf", bytes: PDF }, d: "sos-ca-gov.com" });
  const box = new FakeBox([
    { key: "a", from: "noreply@sos.ca.gov", subject: "Articles of Organization filed", date: "2026-11-10T17:00:00Z", raw: cert, at: at("2026-11-10T17:00:00Z") },
    { key: "b", from: "noreply@sos.ca.gov", subject: "Your certificate", date: "2026-11-11T17:00:00Z", raw: forged, at: at("2026-11-11T17:00:00Z") },
    { key: "c", from: "noreply@sos-ca-gov.com", subject: "Your certificate", date: "2026-11-12T17:00:00Z", raw: lookalike, at: at("2026-11-12T17:00:00Z") },
    // the same certificate sent again: kept once
    { key: "d", from: "noreply@sos.ca.gov", subject: "Articles of Organization filed", date: "2026-11-13T17:00:00Z", raw: cert, at: at("2026-11-13T17:00:00Z") },
  ]);
  const filing: Candidate = { id: "f1", workspace_id: "w", app_id: "ca-llc-1", status: "submitted", confirmation_number: "202612345678", domains: ["sos.ca.gov"], threads: [] };
  const store = new MemStore([filing]);
  const r = await sweep(box, store, row("2026-11-01T00:00:00Z"), deps);
  assertEquals(store.saved.length, 1);
  assertEquals(store.saved[0].kind, "formation");
  assertEquals(store.saved[0].name, "Certificate.pdf");
  assertEquals(store.saved[0].filing?.id, "f1", "tied to the filing by the number it prints");
  assertEquals(store.records.map((x) => [x.key, x.outcome]), [["a", "saved"], ["b", "unverified"], ["d", "duplicate"]], "the look-alike sender is never opened");
  assertEquals([r.saved, r.unverified], [1, 1]);
  assert(store.done, "two years back reached now");
  assertEquals(store.cursor, new Date(NOW).toISOString());
});

Deno.test("Hong Kong's Companies Registry in Chinese: the certificate is formation papers; a seal image and a script are not documents", async () => {
  const m = await mail({ from: "公司注册处 <noreply@cr.gov.hk>", subject: "公司註冊證明書", text: "附件為貴公司的公司註冊證明書。", file: { name: "CI.pdf", bytes: PDF }, d: "cr.gov.hk" });
  const logo = await mail({ from: "公司注册处 <noreply@cr.gov.hk>", subject: "通知", text: "x", file: { name: "seal.png", bytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]), mime: "image/png" }, d: "cr.gov.hk" });
  const script = await mail({ from: "公司注册处 <noreply@cr.gov.hk>", subject: "通知", text: "x", file: { name: "open.html", bytes: new TextEncoder().encode("<script>"), mime: "text/html" }, d: "cr.gov.hk" });
  const box = new FakeBox([
    { key: "hk1", from: "noreply@cr.gov.hk", subject: "公司註冊證明書", date: "2026-11-20T01:00:00Z", raw: m, at: at("2026-11-20T01:00:00Z") },
    { key: "hk2", from: "noreply@cr.gov.hk", subject: "通知", date: "2026-11-21T01:00:00Z", raw: logo, at: at("2026-11-21T01:00:00Z") },
    { key: "hk3", from: "noreply@cr.gov.hk", subject: "通知", date: "2026-11-22T01:00:00Z", raw: script, at: at("2026-11-22T01:00:00Z") },
  ]);
  const store = new MemStore();
  await sweep(box, store, row("2026-11-15T00:00:00Z"), deps);
  assertEquals(store.saved.map((s) => [s.name, s.kind]), [["CI.pdf", "formation"]]);
  assertEquals(store.records.map((x) => x.outcome), ["saved", "nothing", "nothing"]);
});

Deno.test("a sweep reads two years back a window at a time, picks up where it stopped, and never looks at a message twice", async () => {
  const m = await mail({ from: "SOS <noreply@sos.ca.gov>", subject: "Statement of Information", text: "attached", file: { name: "SI.pdf", bytes: PDF }, d: "sos.ca.gov" });
  const box = new FakeBox([{ key: "old", from: "noreply@sos.ca.gov", subject: "Statement of Information", date: "2025-03-01T00:00:00Z", raw: m, at: at("2025-03-01T00:00:00Z") }]);
  const store = new MemStore();
  // a short budget: the clock moves a minute a call, so only part of the two years is read
  let calls = 0; const slow = { ...deps, now: () => NOW - 3600_000 + (calls++) * 60_000, budgetMs: 5 * 60_000 };
  await sweep(box, store, row("2024-12-04T12:00:00Z"), slow);
  assert(!store.done && store.cursor < "2026", `stopped part way: ${store.cursor}`);
  const first = box.listed.length;
  await sweep(box, store, row(store.cursor), deps);
  assert(store.done);
  assertEquals(box.listed[first][0], box.listed[first - 1][1], "starts where the last stopped");
  assertEquals(store.saved.length, 1);
  await sweep(box, store, row("2025-02-25T00:00:00Z"), deps);
  assertEquals(store.records.length, 1, "seen once");
});

Deno.test("a link in the mail is followed only to a government host over https, every redirect included, and only to a real PDF", async () => {
  const calls: string[] = [];
  const f = (async (u: string | URL | Request) => {
    const s = String(u); calls.push(s);
    if (s === "https://bizfileonline.sos.ca.gov/doc/1") return new Response(null, { status: 302, headers: { location: "https://evil.example.com/x.pdf" } });
    if (s === "https://bizfileonline.sos.ca.gov/doc/2") return new Response(null, { status: 302, headers: { location: "/files/2.pdf" } });
    if (s === "https://bizfileonline.sos.ca.gov/files/2.pdf") return new Response(PDF, { headers: { "content-type": "application/pdf" } });
    if (s === "https://bizfileonline.sos.ca.gov/doc/3") return new Response("<html>sign in</html>", { headers: { "content-type": "text/html" } });
    return new Response("", { status: 404 });
  }) as typeof fetch;
  assertEquals(await fetchDoc("https://bizfileonline.sos.ca.gov/doc/1", [], f), null, "a redirect off the government host");
  assertEquals((await fetchDoc("https://bizfileonline.sos.ca.gov/doc/2", [], f))?.length, PDF.length);
  assertEquals(await fetchDoc("https://bizfileonline.sos.ca.gov/doc/3", [], f), null, "a sign-in page is not the document");
  assertEquals(await fetchDoc("http://bizfileonline.sos.ca.gov/doc/2", [], f), null);
  assert(!calls.includes("https://evil.example.com/x.pdf"));
});
