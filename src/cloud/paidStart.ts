import { supabase, type ApiError } from "./api";

/* A store plan paid on the website before there is an account (/start, supabase/functions/buy). Stripe brings the payer
   to /app/?paid=<its session id>, and so does the email they get. The id is the plan's key: it's taken off the address
   at once, kept in this browser through sign-up (an email link or Google's sign-in leaves the page and comes back
   without it), and given up once a workspace has the plan. It opens one workspace, once (public.store_start_claim). */

const KEY = "placetta-paid";
const DAYS = 60;
const SESSION = /^cs_(test|live)_[A-Za-z0-9]{8,200}$/;

/** paid: ready to open. clearing: the bank is still sending it. open: they left Stripe before paying. opened: a workspace
 *  has it. ended: canceled. unknown: no such payment. */
export type PaidState = "paid" | "clearing" | "open" | "opened" | "ended" | "unknown";
export type PaidPeek = { state: PaidState; email?: string | null; stores?: number; interval?: "year" | "month"; line?: string; lang?: "en" | "zh" };

let held: string | null = null;   // storage off (a private window): this page still knows
const read = (): string | null => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as { id?: string; at?: number } | null;
    return v?.id && SESSION.test(v.id) && Date.now() - Number(v.at ?? 0) < DAYS * 864e5 ? v.id : held;
  } catch { return held; }
};
/** The payment a link names, taken off the address and kept; or the one kept from before. null when there's none. */
export function capturePaid(): string | null {
  try {
    const q = new URLSearchParams(location.search), id = q.get("paid")?.trim();
    if (id !== undefined) {
      q.delete("paid");
      history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
      if (SESSION.test(id)) { held = id; try { localStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() })); } catch { /* storage off: held */ } }
    }
  } catch { /* no address to read */ }
  return read();
}
export const pendingPaid = read;
export const clearPaid = () => { held = null; try { localStorage.removeItem(KEY); } catch { /* storage off */ } };

async function buy<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().functions.invoke("buy", { body });
  if (!error) return data as T;
  let e: ApiError = { code: "upstream_error", message: "Couldn't reach Placetta. Your payment is safe. Try again.", message_zh: "无法连接快哉。您的付款已妥善保存，请重试。" };
  try { const j = await (error as { context?: Response }).context?.json(); if (j?.error?.code) e = j.error as ApiError; } catch { /* not JSON */ }
  throw e;
}
/** What the link bought, before anyone signs in: for the sign-up screen. Asked again twice when there's no answer: someone
 *  who has just paid is asked for an email they already gave when this comes back empty. */
export async function peekPaid(id: string): Promise<PaidPeek> {
  for (let i = 0; ; i++) {
    try { return await buy<PaidPeek>({ action: "receipt", session_id: id }); }
    catch (e) { if (i >= 2) throw e; await new Promise(r => setTimeout(r, 900 * (i + 1))); }
  }
}

export type Opened = { ws: string } | { code: string; message?: string; message_zh?: string };
/** Give the paid plan to a workspace this person owns: tried in the order given, past any that already has a plan. "none"
 *  when there's no workspace to give it to yet. A plan that can never open is let go; one still clearing, or a server that
 *  didn't answer, is kept for the next try. */
export async function openPaid(id: string, owned: string[]): Promise<Opened> {
  let last: Opened = { code: "none" };
  for (const ws of owned) {
    try { await buy({ action: "claim", session_id: id, workspace_id: ws }); clearPaid(); return { ws }; }
    catch (e) {
      const x = e as ApiError;
      if (x.code === "already_subscribed" || x.code === "not_owner") continue;
      last = { code: x.code, message: x.message, message_zh: x.message_zh };
      if (x.code !== "opened") break;   // opened: perhaps by another of their own workspaces, so ask that one too
    }
  }
  if ("code" in last && ["unknown", "open", "ended", "opened"].includes(last.code)) clearPaid();
  return last;
}
