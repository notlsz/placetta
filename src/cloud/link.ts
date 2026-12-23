/* What a sign-in link in the address asks for, read without touching the browser or the network, so every shape a
   link can take is testable (scripts/lessons-properties.ts, "link:"). src/cloud/api.ts carries it out.
   The app signs in with PKCE, so the library only handles ?code= links. Three other shapes arrive:
     ?token_hash=…&type=…                    our own invite email: redeem with verifyOtp
     #access_token=…&refresh_token=…&type=…  Supabase's own emails (the implicit flow): adopt with setSession
     #error_code=…                           a link already used or expired: say so on the sign-in screen
   Whatever it was, its parameters leave the address: a token never stays in the address bar or the history. */
export const LINK_TYPES = ["invite", "magiclink", "signup", "email", "recovery", "email_change"] as const;
export type LinkType = (typeof LINK_TYPES)[number];
const HASH_KEYS = ["access_token", "refresh_token", "expires_at", "expires_in", "token_type", "type", "provider_token", "provider_refresh_token", "error", "error_code", "error_description", "sb"];
export type LinkPlan =
  | { do: "none" }
  | { do: "error"; code: string; message: string; strip: string[] }
  | { do: "verify"; token_hash: string; type: LinkType; strip: string[] }
  | { do: "session"; access_token: string; refresh_token: string; type: string; strip: string[] };

/** search: location.search; hash: location.hash. */
export function planLink(search: string, hash: string): LinkPlan {
  const q = new URLSearchParams(search), h = new URLSearchParams(hash.replace(/^#/, ""));
  // Google and Microsoft send a person who pressed Cancel back with error=access_denied and no code of Supabase's
  const code = h.get("error_code") ?? q.get("error_code") ?? h.get("error") ?? q.get("error");
  if (code) return { do: "error", code, message: (h.get("error_description") ?? q.get("error_description") ?? "").replace(/\+/g, " "), strip: [...HASH_KEYS, "error", "error_code", "error_description"] };
  const th = q.get("token_hash"), tt = q.get("type");
  if (th && tt && (LINK_TYPES as readonly string[]).includes(tt)) return { do: "verify", token_hash: th, type: tt as LinkType, strip: ["token_hash", "type"] };
  const at = h.get("access_token"), rt = h.get("refresh_token");
  if (at && rt) return { do: "session", access_token: at, refresh_token: rt, type: h.get("type") ?? "magiclink", strip: HASH_KEYS };
  return { do: "none" };
}
/** The address with the link's parameters gone: the path, what else the query held, and the hash unless the link was in it. */
export function withoutLink(pathname: string, search: string, hash: string, keys: string[]): string {
  const q = new URLSearchParams(search), h = new URLSearchParams(hash.replace(/^#/, ""));
  keys.forEach(k => q.delete(k));
  const rest = keys.some(k => h.has(k)) ? "" : hash;
  return pathname + (q.toString() ? `?${q}` : "") + rest;
}
/** The workspace to open after sign-in: the one the address names (?ws=, as an invite's email and Odelia's texts do), else
 *  the last one opened on this device. Without it, someone invited who already had a workspace of their own landed in
 *  that one, with only a line saying they had joined another (Dec 2026). */
export function landingWorkspace(search: string, last: string): string {
  const ws = new URLSearchParams(search).get("ws") ?? "";
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ws) ? ws : last;
}
