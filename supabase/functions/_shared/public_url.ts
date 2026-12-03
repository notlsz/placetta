// The base of the addresses people see and paste: a calendar link, a bot's events address, the assistant endpoint.
// On the production project it is Placetta's own site, where vercel.json sends each path to its server function
// (/mcp, /calendar-feed, /chat-events, /proof, /scim) and serves the sign-in discovery addresses at the host's root,
// where assistants look for them. PUBLIC_FUNCTIONS_URL overrides it; any other project (a test, a preview, a copy)
// uses the functions' own address.
const PRODUCTION_REF = "esquxzcfsylffuijvzec";

export function publicFunctionsUrl(env: (k: string) => string | undefined): string {
  const set = (env("PUBLIC_FUNCTIONS_URL") ?? "").replace(/\/+$/, "");
  if (set) return set;
  const own = (env("SUPABASE_URL") ?? "").replace(/\/+$/, "");
  return own.includes(`//${PRODUCTION_REF}.`) ? "https://www.placetta.com" : `${own}/functions/v1`;
}
