// deno test -A supabase/functions/_shared/tenancy_test.ts
// Every server function, read as text: how each proves who is calling, and that a workspace id or a record id from the
// request is never used before the caller's access to that workspace is checked (the IDOR class). The live checks are
// in the database tests (supabase/tests/security_audit.sql: Eve asks for Olivia's ids through every function and
// table); this keeps a new function, or a new action in an old one, from skipping the check. docs/SECURITY-AUDIT.md.
import { deepStrictEqual as assertEquals, ok } from "node:assert";

const root = new URL("../", import.meta.url);
const read = (p: string) => Deno.readTextFileSync(new URL(p, root));
const fns = [...Deno.readDirSync(root)].filter((d) => d.isDirectory && !d.name.startsWith("_")).map((d) => d.name).sort();

/** How each function knows who is calling. A new function must be added here, with its proof. */
const PROOF: Record<string, RegExp[]> = {
  // a signed-in person's session, then their role in the workspace
  "agent": [/auth\.getUser\(/, /accessFor\(ws, user, jwt\)/],
  "agent-run": [/auth\.getUser\(/, /accessRpc\(admin, ws, user\.id, jwt\)/, /monitor_key_ok|monitorKeyOk/],
  // and the database's own sweep, before any sign-in, by the monitor key alone
  "billing": [/auth\.getUser\(/, /accessFor\(ws, user, jwt\)/, /monitor_key_ok/],
  "file": [/requireUser\(req\)/, /requireAccess\(ws, user, jwt/, /monitor_key_ok/, /Ed25519/, /if \(!good\) throw new HttpError\("unauthorized", "Bad webhook signature\."\)/, /await lobSigned\(/],
  "integrations": [/requireUser\(req\)/, /requireAccess\(ws, user, jwt/, /monitor_key_ok/],
  "logins": [/requireUser\(req\)/, /requireAccess\(ws, user, jwt/, /requireStaffTwoStep/],
  // and the portal worker's run token, live for the one filing it names (filer_run_live)
  "spend": [/requireUser\(req\)/, /requireAccess\(ws, user, jwt/, /monitor_key_ok/, /filer_run_live/],
  // the business account: a person's session, then their role (owners apply; members read)
  "bank": [/requireUser\(req\)/, /requireAccess\(ws, user, jwt/],
  "sso": [/requireUser\(req\)/, /requireAccess\(ws, user, jwt, "admin"\)/],
  "team": [/requireUser\(req\)/, /requireAccess\(ws, user, jwt/],
  "tts": [/auth\.getUser\(/, /accessFor\(/],
  // Odelia in Chrome (extension/): the session, then the person's role in the workspace, before the model is asked
  "browser-step": [/auth\.getUser\(/, /accessRpc\(admin, ws, auth\.user\.id, jwt\)/, /if \(!WORKS\.has\(/],
  // Odelia reading the web: the session and the person's role, or the monitor key from her own server; a page changes
  // hands only when a person asks
  "browse": [/auth\.getUser\(jwt\)/, /accessRpc\(admin, ws, auth\.user\.id, jwt\)/, /!WORKS\.has\(String\(access\)\)/, /monitor_key_ok/, /key && \(q\.action === "take" \|\| q\.action === "back"\)/],
  // every action: the session, then access_for on the workspace; a recording only from the workspace's own folder
  "voice": [/auth\.getUser\(/, /accessRpc\(admin, ws, user\.id, jwt\)/, /startsWith\(`\$\{a\.ws\}\/`\)/],
  "forms": [/requireUser\(req\)/, /monitor_key_ok/],
  // the open map around an address: a signed-in person, and nothing of theirs is kept (the key is the address's hash)
  "street": [/requireUser\(req\)/, /print\(address\.toLowerCase\(\)\)/],
  // their own credential: a hashed token, a signed webhook, a signed state, the monitor key
  "calendar-feed": [/calendar_feeds"\)\.select\("workspace_id"\)\.eq\("token", token\)/],
  // a shared proof link's token, checked by the database (proof_doc: live, shares documents, this filing's own)
  "proof": [/tokenOk\(t\)/, /admin\.rpc\("proof_doc", \{ p_token: t, p_doc: d \}\)/],
  "chat-events": [/slackSigned\(/, /larkOpen\(/, /monitor_key_ok/],
  "mcp": [/mcp_token_auth/],
  "monitor": [/monitor_key_ok|monitorKeyOk|x-monitor-key/],
  // the world researcher: the monitor key and nothing else; no workspace is in any of it
  "research": [/monitor_key_ok/, /if \(ok !== true\) return json\(401/],
  "oauth-callback": [/verifyState\(/],
  "odelia-mail": [/verifyStandardWebhook\(|postmarkAuthOk\(/, /routeSns\(/],
  "odelia-sms": [/verifyTelnyx\(/, /verifyLinq\(/, /verifyWhatsApp\(/, /monitorKeyOk\(/],
  "odelia-voice": [/verifyTelnyx\(/, /verifyCallToken\(/, /monitorKeyOk\(/],
  "partner-api": [/partner_api_auth/],
  "scim": [/scim_auth/],
  "stripe-webhook": [/handle\(req, \{/],
  // AWS Marketplace: the owner's session for linking (the database checks they own the workspace), a shared key on the
  // relayed license events, the monitor key on the sweep; the buyer's fulfillment token is resolved by AWS itself
  "aws-marketplace": [/auth\.getUser\(jwt\)/, /sameKey\(req\.headers\.get\("x-placetta-aws-key"\)/, /monitor_key_ok/, /x-amzn-marketplace-token/],
  // public on purpose, with nothing of anyone's in it: Placetta's own screen text, by keys from its catalog only (a key
  // that isn't in it is dropped), a few calls a minute from one address
  // anyone on placetta.com, by design: only its own origin, a known signal and a capped session; reads nothing back
  // gift cards from the website: anyone may buy, so no person is proven; the order is checked against src/rewards.ts,
  // and a card is read back only with the Stripe Checkout session id Stripe gave its buyer. No workspace is touched.
  "gift": [/giftOrder\(b\)/, /SESSION\.test\(sid\)/, /gift_card_by_session/],
  // paid visa orders from the website: anyone may buy, so no person is proven; the order is checked against the published
  // visa data and src/visas/sell.ts, and an order is read back only with the Stripe session id its buyer was given
  "visa": [/visaOrder\(b, data/, /SESSION\.test\(sid\)/, /visa_order_by_session/],
  // one-click services from the website: anyone may buy; the order is checked against src/services/sell.ts, and an order
  // is read back, and its facilities given, only with the Stripe session id its buyer was given
  "service": [/serviceOrder\(b\)/, /SESSION\.test\(sid\)/, /service_order_by_session/],
  // the store plan paid from the website (/start): anyone may buy, so no person is proven; the order is checked, the price is
  // the approved one in Stripe, and a purchase is read back only with the session id Stripe gave its buyer. It goes to a
  // workspace only when the signed-in caller owns that workspace
  "buy": [/startOrder\(b\)/, /verifiedSimplePrice\(/, /SESSION\.test\(sid\)/, /auth\.getUser\(jwt\)/, /accessRpc\(admin, ws, user\.id, jwt\)/, /role !== "owner"\) return no\("not_owner"\)/],
  "intent": [/placetta\\.com\$\/\.test\(origin\)/, /parseBody\(body\)/, />= 30\) return ok\(429\)/],
  // what visitors do on the website (site/track.js): no person is proven; the page's origin, the batch checked and cut
  // to size, and a cap on each session's events
  "events": [/if \(origin && !SITE\.test\(origin\)\) return done\(403\)/, /parseBatch\(await req\.text\(\)\)/, />= 2000\) return done\(429\)/],
  "i18n": [/filter\(\(k\): k is string => typeof k === "string" && SOURCE\.has\(k\)\)/, /if \(busy\(ip\)\)/],
  // hotels and flights (/trip/): anyone may search and book, so no person is proven. A booking is read back with the token its
  // buyer was given, the email it was made with, or the session of whoever made it (run.ts, held below); the sweep with the
  // monitor key. No workspace is in any of it
  "travel": [/monitor_key_ok/, /auth\.getUser\(jwt\)/, /mine === true \? say\(/],
  // a place in the line outside a store (/line): anyone who passes, by the code on its poster. A phone is a hash of a word only it
  // has, and what comes back is the line's own public lines and that phone's place. The owner's side is in the database, by role
  "line": [/CODE\.test\(s\)/, /rpc\("door_line_join", \{ p_code: code, p_who: who, p_by: by \}\)/, /if \(raw\.length > 2000\) return say\(/],
  // a guest's card (/card): anyone with a shop's code, and a phone by a hash mixed with that brand, so the same phone is nobody in
  // particular from one brand to the next. The owner's side is in the database, by role (card_keep, card_mine)
  "card": [/rpc<string>\("card_knit", \{ p_code: code, p_who: await own\(code, who\)/, /own = async \(code: string, who: string\)/, /if \(raw\.length > 2000\) return say\(/],
};
// a function whose request handler lives in a module beside its index.ts: what that module must do
const HANDLER: Record<string, [string, RegExp[]]> = {
  "stripe-webhook": ["handler.ts", [/verified\(raw, req\.headers\.get\("stripe-signature"\)/, /if \(!\(await verified\(/]],
  // Amazon SES over SNS: the signature, our own topics, before anything else
  "odelia-mail": ["../_shared/ses_inbound.ts", [/const v = await verifySns\(raw, env/, /if \(!v\.ok\)/]],
  // a booking only to whoever holds its token, its email or its session; every action counted against the address asking
  "travel": ["run.ts", [/await hash\(token\) === row\.token_hash\) \|\| \(email && email === row\.email\) \|\| \(d\.user && d\.user === row\.user_id\)/, /throw new Refused\("busy", 429/]],
  "line": ["run.ts", [/\.hit\(/, /429/]],
  "card": ["run.ts", [/\.hit\(/, /429/]],
};

Deno.test("every server function says how it knows who is calling, and does it", () => {
  assertEquals(fns.filter((f) => !(f in PROOF)), [], "a function with no entry in PROOF: add how it proves the caller");
  for (const f of fns) {
    const src = read(`${f}/index.ts`);
    for (const r of PROOF[f]) ok(r.test(src), `${f}/index.ts no longer has ${r}`);
    if (HANDLER[f]) for (const r of HANDLER[f][1]) ok(r.test(read(`${f}/${HANDLER[f][0]}`)), `${f}/${HANDLER[f][0]} no longer has ${r}`);
  }
});

Deno.test("a workspace id from the request is checked before it's used", () => {
  for (const f of fns) {
    // the request handler (server-to-server helpers above it carry their own key: the monitor's, the filer's)
    const all = read(`${f}/index.ts`), entry = Math.max(all.lastIndexOf("serve(async"), all.lastIndexOf("export async function handle("));
    const src = entry >= 0 ? all.slice(entry) : all;
    // where the request's workspace id is read, and where the first access check comes after it
    const at = src.search(/(body|b)\.workspace_id\b/);
    if (at < 0) continue;
    const rest = src.slice(at);
    const check = rest.search(/requireAccess\(|accessFor\(|accessRpc\(|requireMember\(|isMember\(|hq_sees|monitor_key_ok|monitorKeyOk|is_member|userClient\(jwt\)\.rpc\("check_remove_member"/);
    ok(check >= 0, `${f}: reads workspace_id from the request and never checks access`);
    // and no table is read or written with it between the two
    const between = rest.slice(0, check);
    ok(!/admin\s*\.from\([^)]*\)[\s\S]{0,200}\.eq\("workspace_id", ws\)/.test(between), `${f}: uses the workspace before checking access`);
  }
});

Deno.test("a record looked up by its id is looked up inside the caller's workspace", () => {
  // the tables a customer's ids point into; a lookup by id alone must also name the workspace (or be the server's own sweep)
  const tenant = /admin\s*\.from\("(filings|agency_logins|purchases|workspace_invites|documents|integrations|mail_threads|comments)"\)\s*\.(select|update|delete)\([^)]*\)\s*\.eq\("id", (id|filingId|body\.id)\)(?![\s\S]{0,80}\.eq\("workspace_id")/;
  // the monitor answers only to the monitor key and sweeps every workspace on purpose
  for (const f of fns.filter((x) => x !== "monitor")) {
    for (const file of [...Deno.readDirSync(new URL(`${f}/`, root))].filter((e) => e.isFile && e.name.endsWith(".ts") && !/_test\.ts$|\.test\.ts$/.test(e.name))) {
      const src = read(`${f}/${file.name}`);
      const m = src.match(tenant);
      ok(!m, `${f}/${file.name}: ${m?.[0].slice(0, 120)}`);
    }
  }
});

Deno.test("signed links to stored files last an hour at most", () => {
  for (const f of fns) {
    const src = read(`${f}/index.ts`);
    for (const m of src.matchAll(/createSignedUrl\([^,]+,\s*(\d+)/g)) ok(Number(m[1]) <= 3600, `${f}: a signed link lasts ${m[1]} seconds`);
  }
});

Deno.test("a stored file's path from the request stays inside the workspace's folder", () => {
  for (const f of ["spend", "file"]) {
    const src = read(`${f}/index.ts`);
    ok(/startsWith\(`\$\{(ws|f\.workspace_id)\}\/`\)/.test(src) && /p === "\.\."/.test(src), `${f}: a path from the request must start with the workspace and have no ".."`);
  }
});
