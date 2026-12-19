# Placetta's MCP server

Customers ask their own assistant (Claude, ChatGPT, Claude Code, Cursor or any MCP client) about their stores. The
server is `supabase/functions/mcp`, read only but for `request_order`. Its address is `https://www.placetta.com/mcp`.

**Agents can buy (added 2026-12-18, docs/AGENT-COMMERCE.md).** Two more public tools. `quote` prices the whole job for a
business: every license with Placetta's fee and when it's charged, agency fees, the store plan, first-year totals and
the projected opening (`src/agentQuote.ts`, from `src/pricing.ts`). `request_order` orders Placetta for the business
once the agent's person agrees: a `plan_requests` row (`source` `agent:mcp`) and an email to the team. Nothing is
filed or charged; a person confirms with the contact. It is on (the founder, 2026-12-18); the function secret `AGENT_ORDERS=off` turns
it off, and it then answers `orders_off` and the agent gives its person the start link. 5 orders an hour per address, 300 an
hour in all. It is the one tool with `readOnlyHint: false` (`ORDER_TOOLS`), so Placetta's own MCP client and any
careful assistant ask before calling it.

**Agents set up the account (added 2026-12-19).** `setup_questions` gives the intake questions that can change the plan;
`setup_account` builds the workspace from the agent's answers (`src/agentSetup.ts`, the app's own `firstWorkspace`) and
keeps it as a pending start (`text_starts`, channel `agent`). Placetta emails the owner a signed link
(`_shared/agent_setup.ts`); only the person signed in with that email can claim it, and the claim screen is where they
agree to the Terms and grant the Filing Authorization (migration `20261219090000_agent_setup`). The agent never gets the
link. 2 emails a day per owner address, 100 an hour in all, 5 setups an hour per caller. Same `AGENT_ORDERS` switch.

**No sign-in for five tools (added 2026-12-02): how Placetta sells to AI agents.** An agent that has never heard of
Placetta connects with no token, lists every tool, and calls `plan_preview`, `visa_routes`, `regulated_license`,
`pricing` and `start_plan`. They read the registry and the published price list, never a workspace. `start_plan`
returns a link (`https://www.placetta.com/app/?line=…`, with `&ref=` for a partner's code) that the person opens to
sign up; the tool creates nothing. Any other tool without a token is HTTP `401` with `WWW-Authenticate`, which is what
makes Claude show its Connect card and ChatGPT its sign-in, then call again
([lazy authentication](https://claude.com/docs/connectors/building/lazy-authentication)). A token that doesn't work is
still a `401` on every call. Before sign-in no resources or prompts are listed. Limits with no token: 120 requests a
minute and 3,000 tool calls a day per address (an assistant's servers call for many people from few addresses). Calls
with no token have no workspace to audit them in; each is one line in the function's log (`mcp anon allow start_plan`).
Tests: `logic_test.ts` ("no token"), and `inspector_test.ts` runs the official SDK client through it.

| Tool | Scope | Answers |
|---|---|---|
| `compliance_status` | status | Each store's licenses and permits by status, with the open items and their next step |
| `upcoming_deadlines` | deadlines | Deadlines in the next 1 to 365 days (default 60), soonest first |
| `store_readiness` | readiness | Ready-to-open or inspection-ready score per store, with its parts |
| `plan_preview` | plan, or none | The permits a kind of business needs in a US city, from the registry, each with its source |
| `pricing` | plan, or none | Placetta's published prices, from the landing page's own table (`src/publishedPrices.ts`, written by `npm run seo`) |
| `quote` | plan, or none | A priced quote: licenses, Placetta's fee per license and when it's charged, agency fees, first-year totals, projected opening. Nothing due today |
| `request_order` | plan, or none | Orders Placetta for a business (company, contact email) once the person agrees. Saves a lead; files and charges nothing. `AGENT_ORDERS=off` turns it off |
| `setup_questions` | plan, or none | The intake questions that can change this business's plan, and the details to ask for |
| `setup_account` | plan, or none | Sets up the business's account from the agent's answers; the owner approves it from Placetta's email. Files and charges nothing |
| `start_plan` | plan, or none | A link for the person to open to start with Placetta for one business in one city; creates nothing |
| `visa_routes` | plan, or none | Work or visitor visa routes for a country, each quoted from the government's own page; an unverified country says so |
| `regulated_license` | plan, or none | The US federal high-cost licenses (money transmitter, FDA, DEA, firearms, alcohol, tobacco, defense trade), each quoted from the CFR, with what isn't covered yet |
| `filing_status` | filings | Filings the team submits: status, confirmation number, dates |
| `status_timeline` | filings | Each filing's timeline, newest first: status changes, what the agency's own lookup showed, escalations, appeal deadlines and inspections, each with its source and confidence (`filing_events`) |
| `appeals` | filings | Denials being appealed: the route, the last day and the safer file-by date, days left, stage, hearing, outcome, and whether an attorney is advised |
| `inspections` | readiness | Inspections booked or being booked per store: how, status, slot, result with corrections and the reinspection |

The last three were added 2026-10-23 under existing scopes (an appeal and a timeline are about filings; an inspection is
about readiness), so tokens already given keep working and no table changed. All three only read, like the rest.

**Resources** (an assistant attaches them as context, or a person @-mentions them in Claude), each needing the scope
shown: `placetta://status` (status), `placetta://stores/<id>/status` (status, one per store, also a template),
`placetta://stores/<id>/readiness` (readiness, template), `placetta://deadlines` (deadlines, next 60 days),
`placetta://filings/open` (filings), `placetta://appeals` (filings), `placetta://inspections` (readiness) and
`placetta://filings/<application id>/timeline` (filings, template). They are built from the same tools, so a resource
and its tool always agree.

**Prompts** (Claude shows them as slash commands), each with its data attached so it answers in one turn:
`renewal_checklist` (days, store_id, lang), `weekly_brief` (lang), `opening_readiness` (store_id, lang),
`appeal_deadlines` (lang) and `inspection_prep` (store_id, lang). A prompt is listed only for a token with every scope it
reads.

**Tested end to end** (`supabase/functions/mcp/inspector_test.ts`, `deno test -A --node-modules-dir=none`): the official
MCP TypeScript SDK client (1.32.1, the library the MCP Inspector is built on) over real HTTP against the handler on a
local port, with an in-memory database holding the migration's rules. It gets the 401, reads both metadata documents,
registers with a loopback redirect, signs in with PKCE S256 and the resource bound, trades the code (twice: refused),
then calls all 10 tools (the client checks each answer against its `outputSchema`), lists and reads the resources, gets
the prompts, and rotates the refresh token (the old one again: refused). The MCP Inspector CLI 2.10.0 was also run
against the same handler for tools, resources, templates and prompts (2026-10-23). Neither has run against the deployed
address yet: that is a founder step.

**Pages and errors.** Every list (`tools/list`, `resources/list`, `resources/templates/list`, `prompts/list`) and the
two long tools (`upcoming_deadlines`, `filing_status`) return 50 at a time with an opaque `nextCursor` /
`next_cursor`; an invalid cursor is `-32602`. Every error carries a stable code: protocol errors in `error.data.code`
(`unauthorized`, `rate_limited`, `scope_missing`, `unknown_tool`, `not_found`, `invalid_cursor`, `workspace_gone`,
`method_not_found`, `internal`), tool errors in `structuredContent.error.code` with `isError: true`, so the model can
correct itself. Each tool has an `outputSchema`.

Copied from: the MCP spec's resources, prompts, pagination and tools pages (2025-11-25 and 2026-07-28); GitHub's and
Linear's servers (resources for records, read-only annotations); Stripe's API (stable error codes); Devin's server
(`mcp.devin.ai`, Streamable HTTP with a bearer key).

## How it works

- **Protocol.** Streamable HTTP, stateless: one JSON-RPC request per POST, answered with JSON. It speaks 2026-07-28
  (`server/discover`, version in `_meta`, `resultType`, `Mcp-Method` and `Mcp-Name` checked, `ttlMs` and
  `cacheScope` on `tools/list`) and 2025-11-25, 2025-06-18 and 2025-03-26 (`initialize` without a session). GET is 405.
  Every tool is annotated `readOnlyHint`.
- **Auth.** A workspace token, `plc_mcp_<prefix>_<48 hex>`, made in Settings, Connections, AI assistants by an owner
  or admin. It is shown once; only its SHA-256 is stored (`mcp_tokens`). It is sent as `Authorization: Bearer`, or as
  the last part of the address for assistants whose setup only takes a URL. Each token has scopes (the table above).
  It stops when revoked, or when the person who made it is no longer an owner or admin of that workspace.
- **One workspace.** The workspace comes from the token, never from the arguments. A store id from another workspace
  is "no such store", and an argument naming a workspace is refused (`logic_test.ts`, cross-tenant test).
- **Limits and audit.** 60 calls a minute per token and 120 a minute per address (`rate_hit`). Every call is logged in
  `agent_tool_calls` as `mcp:<method or tool>`, with the token's maker and role, a hash of the input and the decision.
  Making and revoking tokens go in the audit trail. Browser origins other than the app, claude.ai and chatgpt.com
  are refused (DNS rebinding); set `MCP_ALLOWED_ORIGINS` to add more.
- **OAuth 2.1 (added 2026-10-22).** Both directories require it for a server that reads a person's account: Claude's
  submission page says "Authentication: use OAuth 2.0 for authenticated services"
  ([submission](https://claude.com/docs/connectors/building/submission)), and ChatGPT apps sign in with OAuth and PKCE
  ([Apps SDK auth](https://developers.openai.com/apps-sdk/build/auth)). `supabase/functions/mcp/oauth.ts` makes the
  server its own authorization server, at its own address (issuer = resource):
  - a call with no token gets `401` and `WWW-Authenticate: Bearer resource_metadata=".../mcp/.well-known/oauth-protected-resource", scope="..."`;
  - `GET .../mcp/.well-known/oauth-protected-resource` (RFC 9728) and `GET .../mcp/.well-known/oauth-authorization-server`
    (RFC 8414, also at `openid-configuration`): S256 only, public clients only (`token_endpoint_auth_methods_supported: ["none"]`),
    `authorization_response_iss_parameter_supported: true` so ChatGPT uses its stable redirect;
  - `POST .../mcp/oauth/register` (RFC 7591): https redirects, or a loopback address matched on any port (Claude Code);
  - `GET .../mcp/oauth/authorize`: refuses a redirect the client didn't register with a page (never a redirect), requires
    `code_challenge_method=S256`, checks `resource` is this server, then sends the person to the app's consent screen
    (`src/cloud/McpConsent.tsx`): which assistant, where they go back to (with a warning for a loopback address, as the MCP
    spec asks), the workspace and the scopes. The database makes the code only for an owner or admin (`mcp_oauth_approve`);
  - `POST .../mcp/oauth/token`, form-encoded (JSON accepted): codes are single use for ten minutes, bound to client,
    redirect, PKCE and resource; a code used twice revokes what it gave; access tokens last an hour; refresh tokens last
    90 days, rotate on every use, and an old one used again disconnects the assistant and says so in the audit trail.
    Errors are RFC 6749 codes (`invalid_grant`, `unsupported_grant_type`).
  An OAuth connection is a row in `mcp_tokens`, so Settings lists it ("Connected by signing in") and Disconnect stops
  it at once. Pasted tokens still work for clients without OAuth. Not offered: client ID metadata documents (both
  directories fall back to registration, and fetching a client's document means Placetta fetching an address a caller
  names), and confidential clients. Tests: `supabase/functions/mcp/oauth_test.ts`, `supabase/tests/mcp_oauth.sql`.
- **Per-tool security schemes.** Each tool says `securitySchemes: [{ type: "oauth2", scopes: ["<its scope>"] }]`, which
  ChatGPT reads to show the sign-in and the scope asked for.

## Founder steps

1. Apply migrations `20261023090000_run_push` and `20261023100000_mcp_tokens`.
2. Deploy the function: `supabase functions deploy mcp` (`verify_jwt = false` is in `supabase/config.toml`).
3. Make a token in Settings, Connections, AI assistants, and add it to Claude with the address shown there. Ask
   "which of my stores have deadlines in the next 60 days?", or pick "Prepare my renewal checklist" from the prompts.
4. OAuth: apply `20261028090000_mcp_oauth`, redeploy `mcp`, and check `APP_ORIGINS` starts with the app's origin (the
   consent screen is `<that origin>/app/`; set `MCP_CONSENT_URL` otherwise). Then in Claude, Settings, Connectors, Add
   custom connector, paste only `https://<ref>.supabase.co/functions/v1/mcp`: Claude should send you to Placetta to
   allow it. Do the same in ChatGPT (developer mode, Create, OAuth). Directory submissions: `docs/mcp/DIRECTORIES.md`.
5. List it in the MCP Registry (optional, free): `docs/mcp/server.json` is ready. Prove you own placetta.com with a
   DNS TXT record (`mcp-publisher login dns --domain placetta.com`), then `mcp-publisher publish docs/mcp/server.json`.
   See https://modelcontextprotocol.io/registry/remote-servers.
