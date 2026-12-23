import { supabase } from "./api";
import type { TrustSnapshot } from "../trust";

/* ------------------------------------------------------------------ *
 * Odelia Network (src/OdeliaNetwork.tsx): connect with a business you
 * trust and your Odelias work together. The rules live in the database
 * (supabase/migrations/20261222100000_odelia_network.sql): only an owner
 * shares a link or connects; the token is kept only as its SHA-256 and
 * works once; a connected Odelia reads the other's plan cut to names,
 * stages and dates; anything else is an ask only the other owner answers.
 * ------------------------------------------------------------------ */

export type NetAsk = { id: string; body: string; status: "open" | "shared" | "declined"; reply: string; at: string; closed_at: string | null };
/** A store in a connected business's shared plan: the status page's cut (trust_clean), numbers and documents off. */
export type NetPlan = { stores: TrustSnapshot[] };
export type NetPeer = { link_id: string; name: string; since: string; sharing: boolean; plan: NetPlan | null; plan_at: string | null; asked: NetAsk[]; asks_in: NetAsk[] };
export type NetInvite = { id: string; prefix: string; created_at: string; expires_at: string };
export type NetState = { share_plans: boolean; peers: NetPeer[]; invites: NetInvite[] };

async function call<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().rpc(fn, args);
  if (error) throw Object.assign(new Error(error.message || fn), { code: (error as { code?: string }).code });
  return data as T;
}

export const netList = (ws: string) => call<NetState>("odelia_net_list", { ws });
export const netInvite = (ws: string) => call<{ id: string; prefix: string; token: string; expires_at: string }>("odelia_net_invite", { ws });
export const netRevokeInvite = (id: string) => call<boolean>("odelia_net_revoke_invite", { p_id: id });
/** Who shared a link, before connecting: gone for a link that no longer works. */
export const netPeek = (token: string) => call<{ status: "ok"; name: string } | { status: "gone" }>("odelia_net_peek", { p_token: token });
export const netAccept = (ws: string, token: string) => call<{ link_id: string; name: string }>("odelia_net_accept", { ws, p_token: token });
export const netDisconnect = (link: string) => call<boolean>("odelia_net_disconnect", { p_link: link });
export const netSettings = (ws: string, sharePlans: boolean) => call<boolean>("odelia_net_settings", { ws, p_share_plans: sharePlans });
export const netPublish = (ws: string, plan: NetPlan) => call<boolean>("odelia_net_publish", { ws, p_plan: plan });
export const netAsk = (ws: string, link: string, body: string) => call<{ id: string; to: string }>("odelia_net_ask", { ws, p_link: link, p_body: body });
export const netAnswer = (ask: string, status: "shared" | "declined", reply = "") => call<boolean>("odelia_net_answer", { p_ask: ask, p_status: status, p_reply: reply });

/** The link an owner sends: the app with the token after #, so it never reaches a server's logs or a Referer. */
export const netLink = (token: string, origin: string) => `${origin}/app/#odelia=${token}`;
/** A token from a pasted link or the bare token; "" when it isn't one. */
export function netToken(s: string): string {
  const m = /(?:odelia=)?([0-9a-f]{48})\b/i.exec(s.trim());
  return m ? m[1].toLowerCase() : "";
}

const ACCEPT_KEY = "placetta-odelia-invite";
/** A link to connect, from #odelia=… in the address (kept across sign-in, then taken out of the address) or left from
 *  before; "" when there's none. */
export function takeNetInvite(): string {
  try {
    const m = /^#odelia=([0-9a-f]{48})$/i.exec(location.hash);
    if (m) { sessionStorage.setItem(ACCEPT_KEY, m[1].toLowerCase()); history.replaceState(null, "", location.pathname + location.search); }
    return sessionStorage.getItem(ACCEPT_KEY) ?? "";
  } catch { return ""; }
}
export const dropNetInvite = () => { try { sessionStorage.removeItem(ACCEPT_KEY); } catch { /* storage off */ } };
