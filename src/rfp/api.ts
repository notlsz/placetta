import { supabase } from "../cloud/api";
import type { Brief, Call, Fact, Item, Part, Review } from "./kit";

/* What the proposal room asks for. Reading goes straight to its tables, under the database's own rule (rfp_ok: nobody but an
   account let in by name gets a row); everything that changes something goes through the function, which checks again. */

export type Bid = { id: string; title: string; buyer: string | null; stage: string; resume: string | null; note: string | null; due_at: string | null; brief: Brief | null; call: Call | null; review: Review | null; test: boolean; cost_usd: number; made_at: string };
export type Doc = { id: number; letter: string; name: string; page_count: number; blank: number[] };
export type Whole = { bid: Bid; docs: Doc[]; items: Item[]; parts: Part[] };

const BID = "id, title, buyer, stage, resume, note, due_at, brief, call, review, test, cost_usd, made_at";
const got = <T,>(r: { data: unknown; error: { message: string } | null }): T => { if (r.error) throw new Error("This page couldn't load. Check your connection and try again."); return r.data as T; };

export const standing = async (): Promise<string> => { const { data, error } = await supabase().rpc("rfp_me"); return error ? "no" : String(data); };
export const bids = async () => got<Bid[]>(await supabase().from("rfp_bids").select(BID).order("made_at", { ascending: false }).limit(200));
export const facts = async () => got<Fact[]>(await supabase().from("rfp_facts").select("id, kind, say, source, state, good_until, confirmed_by, confirmed_at").neq("state", "retired").order("kind").order("id").limit(1000));
export async function whole(id: string): Promise<Whole | null> {
  const s = supabase(), items = async () => { const all: Item[] = []; for (let at = 0;; at += 1000) { const x = got<Item[]>(await s.from("rfp_items").select("*").eq("bid_id", id).order("id").range(at, at + 999)); all.push(...x); if (x.length < 1000) return all; } };
  const [b, d, i, p] = await Promise.all([s.from("rfp_bids").select(BID).eq("id", id).maybeSingle(), s.from("rfp_docs").select("id, letter, name, page_count, blank").eq("bid_id", id).order("letter"), items(), s.from("rfp_parts").select("*").eq("bid_id", id).order("n")]);
  const bid = got<Bid | null>(b); return bid && { bid, docs: got<Doc[]>(d), items: i, parts: got<Part[]>(p) };
}
export const pageText = async (doc: number, n: number) => got<{ pages: string[] }>(await supabase().from("rfp_docs").select("pages").eq("id", doc).single()).pages[n - 1] ?? "";

/** One thing done by the function. Says in plain words what went wrong. */
export async function act<T = Record<string, unknown>>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase().functions.invoke("rfp", { body: { action, ...body } });
  if (!error) return data as T;
  const said = await (error as { context?: Response }).context?.json?.().catch(() => null) as { error?: { message?: string } } | null;
  throw new Error(said?.error?.message ?? "That didn't go through. Check your connection and try again.");
}
