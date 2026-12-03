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

// APP_ORIGINS as every function should read it: the app's origins, the first being where links and returns go.
// Production's app is www.placetta.com. On Dec 2 the setting still began with placetta.vercel.app, so an assistant's
// sign-in, a connected mailbox's return and the links in Odelia's emails all went to the old address, and a return
// from www.placetta.com was not recognised and dropped the person on the homepage. So on the production project
// Placetta's own two origins are always allowed and come first, unless the setting itself names one of them first;
// whatever else it lists stays allowed after them. Any other project reads the setting as written.
export function appOriginsSetting(env: (k: string) => string | undefined): string {
  const set = (env("APP_ORIGINS") ?? "").split(",").map((s) => s.trim().replace(/\/+$/, "")).filter(Boolean);
  if (!(env("SUPABASE_URL") ?? "").includes(`//${PRODUCTION_REF}.`)) return set.join(",");
  const ours = (o: string) => o === "https://www.placetta.com" || o === "https://placetta.com";
  return [...new Set([...set.filter(ours), "https://www.placetta.com", "https://placetta.com", ...set.filter((o) => !ours(o))])].join(",");
}
