import type * as api from "./api";

/* An AI assistant's request to sign in to Placetta (src/cloud/McpConsent.tsx), kept through Placetta's own sign-in. */
const KEY = "placetta-mcp-auth";
const decode = (s: string): api.McpAuthRequest | null => {
  try {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))));
    const str = (k: string) => (typeof o?.[k] === "string" ? o[k] as string : "");
    if (!str("client_id") || !/^https?:\/\//.test(str("redirect_uri")) || !/^[A-Za-z0-9_-]{43}$/.test(str("code_challenge"))) return null;
    return { client_id: str("client_id"), redirect_uri: str("redirect_uri"), scope: str("scope"), state: str("state"), code_challenge: str("code_challenge"), resource: str("resource"), iss: str("iss") };
  } catch { return null; }
};

/** Keep a sign-in request from the address (?mcp_auth=) through Placetta's own sign-in, which may leave the page. */
export function captureMcpAuth(): void {
  try {
    const q = new URLSearchParams(location.search), s = q.get("mcp_auth");
    if (s === null) return;
    q.delete("mcp_auth");
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    const r = decode(s);
    if (r) sessionStorage.setItem(KEY, JSON.stringify({ r, at: Date.now() }));
  } catch { /* no address or storage */ }
}
/** The request waiting for the person, for 15 minutes. */
export function pendingMcpAuth(): api.McpAuthRequest | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    return v && Date.now() - v.at < 15 * 60_000 ? v.r as api.McpAuthRequest : null;
  } catch { return null; }
}
export const clearMcpAuth = () => { try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } };
