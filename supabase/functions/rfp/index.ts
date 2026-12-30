// rfp: the proposal room (/app/rfp). Reads a buyer's request, says whether to bid, drafts Placetta's answer from confirmed facts
// and marks it as the buyer would (engine.ts). Internal: every action but the worker's own step proves the person first
// (their session, then rfp_standing: an account let in by name for the @placetta.com address it still has; migration
// 20261229090000_rfp_room). The email in the token is never read, and an address nobody proved gets a code by mail, not a door.
//   POST {action: "me"}                       in, prove, two_step or no
//   POST {action: "code"} / {action: "enter", code}      the mailed code, for an @placetta.com address
//   everything else                           in only: see ACTIONS
//   POST {action: "step", bid} + x-monitor-key           the worker: one step, then the next in a call of its own
// It spends at most RFP_BID_USD on one request (default 15) and RFP_DAILY_USD on a day (default 60). RFP=off closes it.
// Nothing here sends a proposal to anybody, signs or registers anywhere: it writes, and a person takes it from there.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { getDocumentProxy } from "npm:unpdf@3.1.0";
import { costOf, type Usage } from "../_shared/ai_cost.ts";
import { aalOf } from "../_shared/access.ts";
import { sendEmail, mailFrom, systemMailReady } from "../_shared/email.ts";
import { ANTHROPIC_MODELS, callModel } from "../_shared/llm.ts";
import { resolveHost } from "../_shared/mcp.ts";
import { hostIs } from "../_shared/public_host.ts";
import { pdfLines } from "../_shared/web/open.ts";
import { unzipSync } from "npm:fflate@0.8.3";
import { docxPages, MOVING, xlsxPages } from "../../../src/rfp/kit.ts";
import { Halt, readFacts, step, type Ask, type Bid, type IO } from "./engine.ts";
import { SEE } from "./prompts.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const ORIGINS = /^https:\/\/(www\.)?placetta\.com$|^https:\/\/([a-z0-9-]+\.)?placetta\.pages\.dev$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const cors = (o: string | null) => ({ "Access-Control-Allow-Origin": o && ORIGINS.test(o) ? o : "https://www.placetta.com", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info", Vary: "Origin", "Cache-Control": "no-store" });
const usd = (k: string, d: number) => { const v = Number(env(k) ?? d); return Number.isFinite(v) && v >= 0 ? v : d; };
const later = (p: Promise<unknown>) => (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(p);
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
class No extends Error { constructor(readonly status: number, readonly code: string, message: string) { super(message); } }

/* ------------------------------ models ------------------------------ */

const modelOf = (size: string) => size === "small" ? env("AGENT_MODEL_FAST") ?? ANTHROPIC_MODELS.fast : size === "large" ? env("AGENT_MODEL_DEEP") ?? ANTHROPIC_MODELS.deep : env("AGENT_MODEL") ?? ANTHROPIC_MODELS.plan;
const asker = (bid: string | null): Ask => async (o) => {
  const model = modelOf(o.size), t0 = Date.now();
  const r = await callModel(env, { payload: { model, max_tokens: o.max ?? 6000, system: o.system, tools: [o.tool], tool_choice: { type: "tool", name: o.tool.name }, messages: [{ role: "user", content: o.user }], output_config: { effort: o.effort ?? "low" } },
    role: o.size === "small" ? "extract" : "draft", research: false, beta: null }, model, null, fetch);
  const input = r.ok ? ((r.data?.content ?? []) as { type: string; name?: string; input?: unknown }[]).find((b) => b.type === "tool_use" && b.name === o.tool.name)?.input as Record<string, unknown> | undefined : undefined;
  await admin.rpc("rfp_spent", { p_bid: bid, p_stage: o.stage, p_model: r.model, p_usd: r.ok ? costOf(r.model, r.data?.usage as Usage | undefined) : 0, p_ms: Date.now() - t0, p_ok: !!input });
  if (!r.ok) throw new Error(`model ${r.status}`);
  // an answer cut off at its length is a part of an answer: asked again rather than kept as if it were whole
  if (!input || r.data?.stop_reason === "max_tokens") throw new Error(`no whole answer (${String(r.data?.stop_reason ?? "none")})`);
  return input;
};

/* ------------------------------ a request given by link ------------------------------ */

const MOST = 40_000_000;
async function get(url: string): Promise<{ bytes: Uint8Array; type: string; url: string }> {
  let at = url;
  for (let hop = 0; hop < 6; hop++) {
    let u: URL; try { u = new URL(at); } catch { throw new Halt("That isn't a link."); }
    if (u.protocol !== "https:" || u.port || u.username || !await hostIs(u.hostname, (h) => resolveHost(h))) throw new Halt("I can only open an ordinary https link on the public internet.");
    const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(45_000), headers: { "User-Agent": "Mozilla/5.0 (compatible; PlacettaReader/1.0)", Accept: "application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,*/*" } });
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) { await r.body?.cancel(); at = new URL(r.headers.get("location")!, u).href; continue; }
    if (!r.ok) { await r.body?.cancel(); throw new Halt(`The site didn't give me the file (${r.status}). Download it and drop it here instead.`); }
    const parts: Uint8Array[] = []; let n = 0;
    for await (const c of r.body!) { n += c.length; if (n > MOST) throw new Halt("That file is over 40 MB. Download it and drop it here instead."); parts.push(c); }
    const bytes = new Uint8Array(n); let i = 0; for (const p of parts) { bytes.set(p, i); i += p.length; }
    return { bytes, type: r.headers.get("content-type") ?? "", url: u.href };
  }
  throw new Halt("That link goes round in circles.");
}
async function fetchPages(url: string, from: number, most: number) {
  const { bytes } = await get(url), head = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
  if (head.includes("%PDF")) {
    const doc = await getDocumentProxy(bytes);
    try {
      const n = doc.numPages, to = Math.min(n, from + most), pages: string[] = [];
      if (n > 600) throw new Halt("That document has over 600 pages. Drop only the parts that matter.");
      for (let p = from; p < to; p += 4) pages.push(...await Promise.all(Array.from({ length: Math.min(4, to - p) }, async (_, k) => {
        const c = await (await doc.getPage(p + k + 1)).getTextContent(), items = c.items as { str?: string; transform: number[]; width: number; height: number }[];
        return pdfLines(items.filter((x) => typeof x.str === "string").map((x) => ({ str: x.str!, x: x.transform[4], y: x.transform[5], w: x.width, h: x.height || Math.abs(x.transform[3]) })));
      })));
      return { pages, total: n };
    } finally { await (doc as unknown as { loadingTask?: { destroy?: () => Promise<void> } }).loadingTask?.destroy?.().catch(() => undefined); }
  }
  if (head.startsWith("PK")) { let all: string[] = []; try { all = docxPages(bytes, unzipSync); } catch { try { all = xlsxPages(bytes, unzipSync); } catch { /* not one we read */ } } if (all.length) return { pages: all.slice(from), total: all.length }; }
  throw new Halt("That link opens a web page, not the document. Open it, download the files and drop them here.");
}

/* ------------------------------ the worker ------------------------------ */

const io = (bid: string | null): IO => ({ db: admin, ask: asker(bid), fetchPages, now: () => Date.now() });
/** The day's limit is reached: asked before every call that costs, whoever starts it. */
async function spentUp(): Promise<boolean> {
  const { data: day } = await admin.from("rfp_calls").select("usd").gte("at", new Date(Date.now() - 864e5).toISOString()).limit(5000);
  return ((day ?? []) as { usd: number }[]).reduce((n, x) => n + Number(x.usd), 0) >= usd("RFP_DAILY_USD", 60);
}
const within = async () => { if (await spentUp()) throw new No(429, "spent", "Today's spending limit is reached. It can go on tomorrow."); };
async function work(id: string) {
  const { data } = await admin.rpc("rfp_take", { p_bid: id }), bid = (data as Bid[] | null)?.[0];
  if (!bid) return;
  const end = (set: Record<string, unknown>) => admin.from("rfp_bids").update({ lease_until: null, moved_at: new Date().toISOString(), ...set }).eq("id", id);
  try {
    if (Number(bid.cost_usd) >= usd("RFP_BID_USD", 15) || await spentUp()) { await end({ stage: "held", resume: bid.stage, note: Number(bid.cost_usd) >= usd("RFP_BID_USD", 15) ? "This request reached its spending limit." : "Today's spending limit is reached. It can go on tomorrow." }); return; }
    const stage = await step(io(id), bid);
    // somebody pressed Stop while it worked: that stands
    const { data: nowRow } = await admin.from("rfp_bids").select("stage, note").eq("id", id).maybeSingle(), stopped = (nowRow as { note?: string } | null)?.note === "stopping";
    if (stopped && MOVING.has(stage)) { await end({ stage: "stopped", resume: stage, note: null }); return; }
    await end({ tries: 0, ...(stopped ? { note: null } : {}) });
    if (MOVING.has(stage)) await admin.rpc("rfp_kick", { p_bid: id });
  } catch (e) {
    const known = e instanceof Halt;
    console.error("rfp", id, bid.stage, String(e).slice(0, 300));
    if (known || bid.tries >= 4) { await end({ stage: "failed", resume: bid.stage, note: known ? (e as Error).message : "This step failed four times. Try again in a few minutes." }); return; }
    await end({}); await admin.rpc("rfp_kick", { p_bid: id });
  }
}

/* ------------------------------ what a person can do ------------------------------ */

type Body = Record<string, unknown>;
type Who = { id: string; email: string };
const text = (x: unknown, n: number) => typeof x === "string" ? x.replace(/\u0000/g, "").slice(0, n) : "";
const bidId = (b: Body) => { const id = String(b.bid ?? ""); if (!UUID.test(id)) throw new No(400, "bad_request", "Which request?"); return id; };
const ok = async <T>(q: PromiseLike<{ data: T | null; error: { message: string } | null }>) => { const { data, error } = await q; if (error) { console.error("rfp db", error.message); throw new No(500, "db", "That didn't save. Try again."); } return data as T; };
const pagesOf = (x: unknown): string[] => { const p = Array.isArray(x) ? x.map((s) => text(s, 40_000)) : []; if (!p.length || p.length > 600) throw new No(400, "bad_request", "That file has no pages I can read, or over 600."); if (p.reduce((n, s) => n + s.length, 0) > 4_000_000) throw new No(413, "too_big", "That file is too long for one request."); return p; };
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
async function addDoc(bid: string, d: { name: string; url?: string; pages?: string[] }) {
  const have = await ok<{ letter: string }[]>(admin.from("rfp_docs").select("letter").eq("bid_id", bid)), letter = [...LETTERS].find((l) => !have.some((h) => h.letter === l));
  if (!letter) throw new No(400, "too_many", "26 files is the most for one request.");
  const row = await ok<{ id: number }>(admin.from("rfp_docs").insert({ bid_id: bid, letter, name: d.name || `Document ${letter}`, url: d.url ?? null, pages: d.pages ?? [], page_count: d.pages?.length ?? 0, blank: (d.pages ?? []).flatMap((p, i) => p.trim().length < 20 ? [i + 1] : []) }).select("id").single());
  return { doc: row.id, letter };
}
const start = async (id: string, stage: string, set: Body = {}) => { await ok(admin.from("rfp_bids").update({ stage, resume: null, note: null, tries: 0, lease_until: null, moved_at: new Date().toISOString(), ...set }).eq("id", id)); await admin.rpc("rfp_kick", { p_bid: id }); return { stage }; };
const one = async (id: string) => { const b = await ok<Bid | null>(admin.from("rfp_bids").select("*").eq("id", id).maybeSingle()); if (!b) throw new No(404, "gone", "That request isn't here any more."); return b; };
const still = (b: Bid) => { if (MOVING.has(b.stage)) throw new No(409, "working", "It's still working. Stop it first."); return b; };
const partOf = async (b: Body) => { const p = await ok<{ id: number; bid_id: string; items: number[]; review: Body | null; body: string | null; plan: Body } | null>(admin.from("rfp_parts").select("*").eq("id", Number(b.part) || 0).maybeSingle()); if (!p) throw new No(404, "gone", "That section isn't here any more."); return p; };

const ACTIONS: Record<string, (b: Body, who: Who) => Promise<unknown>> = {
  async create(b, who) {
    const url = text(b.url, 2000).trim();
    if (url && !/^https:\/\/[^\s]+$/i.test(url)) throw new No(400, "bad_request", "Paste a link that starts with https.");
    const row = await ok<{ id: string }>(admin.from("rfp_bids").insert({ title: text(b.title, 160).trim() || "New request", made_by: who.id, test: b.test === true }).select("id").single());
    if (url) { const last = decodeURIComponent(new URL(url).pathname.split("/").pop() ?? "").slice(0, 120); await addDoc(row.id, { name: last || new URL(url).hostname, url }); }
    return { bid: row.id };
  },
  async add(b) { const id = bidId(b); if ((await one(id)).stage !== "new") throw new No(409, "started", "Files go in before it starts reading. Start a new request with all of them."); return addDoc(id, { name: text(b.name, 160), pages: pagesOf(b.pages) }); },
  /** A page that is a picture: read by eye, before the request starts. */
  async see(b) {
    const id = bidId(b), jpeg = text(b.jpeg, 6_000_000); if ((await one(id)).stage !== "new") throw new No(409, "started", "It has started already."); if (!/^[A-Za-z0-9+/=]{1000,}$/.test(jpeg)) throw new No(400, "bad_request", "That page didn't come through.");
    const doc = await ok<{ id: number; pages: string[]; blank: number[] } | null>(admin.from("rfp_docs").select("id, pages, blank").eq("bid_id", id).eq("id", Number(b.doc) || 0).maybeSingle()), page = Number(b.page);
    if (!doc || !(page >= 1 && page <= doc.pages.length)) throw new No(404, "gone", "Which page?");
    await within();
    const model = modelOf("small"), t0 = Date.now(), r = await callModel(env, { payload: { model, max_tokens: 5000, system: SEE, messages: [{ role: "user", content: [{ type: "image", source: { type: "base64", media_type: "image/jpeg", data: jpeg } }, { type: "text", text: "Copy out this page." }] }] }, role: "extract", research: false, beta: null }, model, null, fetch);
    const said = r.ok ? ((r.data?.content ?? []) as { type: string; text?: string }[]).filter((x) => x.type === "text").map((x) => x.text).join("\n").slice(0, 40_000) : "";
    await admin.rpc("rfp_spent", { p_bid: id, p_stage: "see", p_model: r.model, p_usd: r.ok ? costOf(r.model, r.data?.usage as Usage | undefined) : 0, p_ms: Date.now() - t0, p_ok: r.ok });
    if (said.trim().length < 20) return { read: false };
    // one page at a time from one browser: read again just before it is written
    const now = await ok<{ pages: string[]; blank: number[] }>(admin.from("rfp_docs").select("pages, blank").eq("id", doc.id).single());
    now.pages[page - 1] = said; await ok(admin.from("rfp_docs").update({ pages: now.pages, blank: now.blank.filter((x) => x !== page) }).eq("id", doc.id));
    return { read: true };
  },
  async start(b) { const id = bidId(b), x = await one(id); if (x.stage !== "new") throw new No(409, "started", "It has started already."); const docs = await ok<unknown[]>(admin.from("rfp_docs").select("id").eq("bid_id", id)); if (!docs.length) throw new No(400, "empty", "Add the request first."); return start(id, "fetch"); },
  async stop(b) { const id = bidId(b), x = await one(id); if (!MOVING.has(x.stage)) return { stage: x.stage }; const { data } = await admin.from("rfp_bids").update({ stage: "stopped", resume: x.stage, note: null }).eq("id", id).is("lease_until", null).select("id"); if (!data?.length) await ok(admin.from("rfp_bids").update({ note: "stopping" }).eq("id", id)); return { stage: data?.length ? "stopped" : "stopping" }; },
  /** Go on from where it stopped, was held or failed; or draft it anyway. */
  async go(b) { const id = bidId(b), x = still(await one(id)); if (!x.resume || !MOVING.has(x.resume)) throw new No(409, "done", "There is nothing left to go on with."); return start(id, x.resume); },
  /** Somebody is watching and it hasn't moved: the step that died is asked for again. */
  async nudge(b) { const id = bidId(b), x = await one(id) as Bid & { lease_until: string | null; moved_at: string }; if (MOVING.has(x.stage) && (x.lease_until ? Date.parse(x.lease_until) < Date.now() : Date.parse(x.moved_at) < Date.now() - 40_000)) await admin.rpc("rfp_kick", { p_bid: id }); return { stage: x.stage }; },
  /** Judge it again with the facts as they are now. */
  async judge(b) { const x = still(await one(bidId(b))); if (!x.brief?.criteria) throw new No(409, "early", "It hasn't been read yet."); return start(x.id, "decide"); },
  /** A section written again, with a word on what to change. */
  async again(b) {
    const x = still(await one(bidId(b))), p = await partOf(b), note = text(b.note, 1500).trim(); if (p.bid_id !== x.id) throw new No(404, "gone", "Which section?");
    const was = p.review ?? { why: "", fix: [], unsupported: [], promises: [] };
    await ok(admin.from("rfp_parts").update({ state: "checked", review: { ...was, pct: 0, ...(note ? { why: note, fix: [note, ...((was.fix as string[] | undefined) ?? [])].slice(0, 6) } : {}) } }).eq("id", p.id));
    return start(x.id, "fix");
  },
  /** Sections that say a thing two ways: the earlier one stands, and the later ones are written again to agree with it. */
  async agree(b) {
    const x = still(await one(bidId(b))), clashes = ((x as unknown as { review: { clashes?: string[] } | null }).review?.clashes ?? []), parts = await ok<{ id: number; n: number; heading: string; review: Body | null; body: string | null }[]>(admin.from("rfp_parts").select("id, n, heading, review, body").eq("bid_id", x.id).order("n")), notes = new Map<number, string[]>();
    for (const c of clashes) { const named = parts.filter((p) => c.toLowerCase().includes(p.heading.replace(/^\d+(\.\d+)*[.)]?\s+/, "").toLowerCase())); for (const p of named.slice(1)) notes.set(p.id, [...(notes.get(p.id) ?? []), `${c} Section ${named[0].n} stands: change this section to agree with it.`]); }
    if (!notes.size) throw new No(409, "none", "I couldn't tell which sections those are. Use Rewrite on the one to change.");
    for (const p of parts) { const n = notes.get(p.id); if (n) await ok(admin.from("rfp_parts").update({ state: "checked", review: { ...(p.review ?? { unsupported: [], promises: [] }), pct: 0, why: "It disagrees with another section.", fix: n.slice(0, 6) } }).eq("id", p.id)); }
    return start(x.id, "fix");
  },
  async save(b) { const x = still(await one(bidId(b))), p = await partOf(b), body = text(b.body, 60_000).trim(); if (p.bid_id !== x.id || !body) throw new No(400, "bad_request", "There is nothing to save."); await ok(admin.from("rfp_parts").update({ body, by_hand: true, state: "written", moved_at: new Date().toISOString() }).eq("id", p.id)); return { saved: true }; },
  /** Mark what was changed by hand, and score the whole again. */
  async mark(b) { return start(still(await one(bidId(b))).id, "check"); },
  /** A gap answered: what they typed is a fact they confirm by typing it, and the section is written again with it. */
  async fill(b, who) {
    const x = still(await one(bidId(b))), p = await partOf(b), say = text(b.say, 1500).trim(), need = text(b.need, 600).trim(); if (p.bid_id !== x.id || say.length < 3) throw new No(400, "bad_request", "Type the answer first.");
    const f = await fact({ kind: b.kind, say, source: `Typed by ${who.email} to answer: ${need}`.slice(0, 600), state: "confirmed" }, who);
    await ok(admin.from("rfp_parts").update({ state: "checked", plan: { ...p.plan, facts: [...((p.plan.facts as number[] | undefined) ?? []), f.id] }, review: { ...(p.review ?? { why: "", unsupported: [], promises: [] }), pct: 0, fix: [`Fact F${f.id} answers the gap “${need}”. Use it there and close that gap.`, ...((p.review?.fix as string[] | undefined) ?? [])].slice(0, 6) } }).eq("id", p.id));
    return { fact: f.id };
  },
  async apply(b) { return start(still(await one(bidId(b))).id, "fix"); },
  async remove(b) { const x = still(await one(bidId(b))); await ok(admin.from("rfp_bids").delete().eq("id", x.id)); return { removed: true }; },
  async fact(b, who) { return fact(b, who); },
  async read_facts(b) { const name = text(b.name, 160) || "a document", t = text(b.text, 400_000); if (t.trim().length < 40) throw new No(400, "bad_request", "There are no words in that."); await within(); return { facts: await readFacts(io(null), name, t) }; },
};
const FKINDS = new Set(["company", "service", "result", "client", "person", "certificate", "security", "price", "policy"]);
/** A fact added, changed, confirmed or retired. Confirming is the person's own act and carries their address. */
async function fact(b: Body, who: Who): Promise<{ id: number }> {
  const id = Number(b.id) || 0, state = ["proposed", "confirmed", "retired"].includes(String(b.state)) ? String(b.state) : "proposed", say = text(b.say, 2000).replace(/\s+/g, " ").trim(), until = /^\d{4}-\d{2}-\d{2}$/.test(String(b.good_until ?? "")) ? String(b.good_until) : null;
  const sealed = state === "confirmed" ? { confirmed_by: who.email, confirmed_at: new Date().toISOString() } : { confirmed_by: null, confirmed_at: null };
  if (id) { const set: Body = { state, ...(say.length >= 3 ? { say } : {}), ...(b.source !== undefined ? { source: text(b.source, 600) } : {}), ...(FKINDS.has(String(b.kind)) ? { kind: b.kind } : {}), ...("good_until" in b ? { good_until: until } : {}), ...(state === "retired" ? {} : sealed) }; const { error } = await admin.from("rfp_facts").update(set).eq("id", id); if (error) throw new No(409, "twice", /once|duplicate/.test(error.message) ? "That fact is on file already." : "That didn't save. Try again."); return { id }; }
  if (say.length < 3) throw new No(400, "bad_request", "Write the fact first.");
  const { data, error } = await admin.from("rfp_facts").insert({ kind: FKINDS.has(String(b.kind)) ? b.kind : "company", say, source: text(b.source, 600), state, good_until: until, made_by: who.id, ...sealed }).select("id").single();
  if (error) {
    // the same words are on file: confirming them again confirms the one there
    const { data: was } = await admin.from("rfp_facts").select("id").eq("say", say).neq("state", "retired").maybeSingle();
    if (!was) throw new No(500, "db", "That didn't save. Try again.");
    if (state === "confirmed") await ok(admin.from("rfp_facts").update({ state, ...sealed }).eq("id", (was as { id: number }).id));
    return { id: (was as { id: number }).id };
  }
  return { id: (data as { id: number }).id };
}

Deno.serve(async (req) => {
  const h = cors(req.headers.get("origin")), json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...h, "Content-Type": "application/json" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
  if (req.method !== "POST") return json(405, { error: { code: "method", message: "Use POST." } });
  const b = await req.json().catch(() => ({})) as Body, action = String(b.action ?? "");
  if (action === "step") {
    const { data: key } = await admin.rpc("monitor_key_ok", { p_key: req.headers.get("x-monitor-key") ?? "" });
    if (key !== true) return json(401, { error: { code: "unauthorized", message: "Bad key." } });
    if (!UUID.test(String(b.bid ?? ""))) return json(400, { error: { code: "bad_request", message: "Which request?" } });
    if (env("RFP") === "off") return json(200, { idle: "off" });
    const going = work(String(b.bid));
    if (b.wait === true) await going; else later(going);
    return json(202, { started: true });
  }
  // a person: their session, then whether this account is let in
  const jwt = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const { data: auth } = jwt ? await admin.auth.getUser(jwt) : { data: { user: null } };
  if (!auth?.user) return json(401, { error: { code: "unauthorized", message: "Sign in first." } });
  const uid = auth.user.id, aal = aalOf(jwt), { data: standing } = await admin.rpc("rfp_standing", { p_uid: uid, p_aal: aal });
  try {
    if (action === "me") return json(200, { standing: standing ?? "no" });
    if (action === "code") {
      const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");
      if (standing !== "prove") throw new No(403, "forbidden", "This page isn't open to this account.");
      if (!systemMailReady(env)) throw new No(503, "no_mail", "Email isn't set up, so no code can be sent. Ask the founder to let this account in.");
      const { data: to } = await admin.rpc("rfp_code_new", { p_uid: uid, p_aal: aal, p_hash: await sha(`${uid}:${code}`) });
      if (typeof to !== "string") throw new No(429, "rate_limited", "Three codes an hour. Try again later.");
      const m = await sendEmail(env, { from: mailFrom(env), to: [to], subject: `${code} is your Placetta code`, text: `${code}\n\nType it on the page that asked for it. It works for ten minutes, once.\n\nIf you didn't ask for it, nobody gets in without it: ignore this.` });
      if (!m.ok) throw new No(502, "no_mail", "The code didn't send. Try again in a minute.");
      return json(200, { sent: true });
    }
    if (action === "enter") { const { data: right } = await admin.rpc("rfp_code_check", { p_uid: uid, p_aal: aal, p_hash: await sha(`${uid}:${String(b.code ?? "").replace(/\D/g, "").slice(0, 6)}`) }); return right === true ? json(200, { standing: "in" }) : json(403, { error: { code: "wrong", message: "That code isn't right, or it has run out. Ask for a new one." } }); }
    if (standing !== "in") return json(403, { error: { code: "forbidden", message: "This page isn't open to this account." } });
    if (env("RFP") === "off") throw new No(503, "off", "This is switched off for now.");
    const run = Object.hasOwn(ACTIONS, action) ? ACTIONS[action] : null;
    if (!run) throw new No(400, "bad_request", "Unknown action.");
    return json(200, await run(b, { id: uid, email: String(auth.user.email ?? "").toLowerCase() }));
  } catch (e) {
    if (e instanceof No) return json(e.status, { error: { code: e.code, message: e.message } });
    console.error("rfp", action, String(e).slice(0, 300));
    return json(500, { error: { code: "failed", message: e instanceof Halt ? e.message : "That didn't work. Try again." } });
  }
});
