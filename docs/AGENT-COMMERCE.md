# Selling to AI agents

The founder, 2026-12-18: "make it so we can sell to agents, instead of just real people. i believe 80% of our sales
will come from ai agents." This is how an agent finds Placetta, prices the job and orders it for a business.

## How an agent buys

1. **Finds us.** MCP Registry (`com.placetta/placetta`), `/.well-known/mcp.json`, the server card, `agents.txt`,
   `llms.txt` and `openapi.json` all name the server at `https://www.placetta.com/mcp` and the REST mirror.
2. **Learns what the business needs.** `plan_preview` (or `GET /v1/plan`): every permit for a kind of business in a
   US city, each with the agency's page and fee.
3. **Prices it.** `quote` (or `GET /v1/quote?type=&city=&stores=&billing=`): every license with Placetta's fee and when
   it's charged, agency fees, the store plan, first-year totals, filings count and projected opening. `PQ-` id, valid
   30 days, `due_today_usd: 0`. Every number comes from `src/pricing.ts`, the list the landing page and Stripe use.
4. **Orders it.** `request_order` (or `POST /v1/orders`) with business, place, stores, billing, company and a contact
   email, once its person agrees. Returns a `PO-XXXX-XXXX` reference and `what_happens_next`.
5. **A person closes it.** The order is a `plan_requests` row (`source` `agent:mcp` or `agent:api`) plus an email to
   `INTENT_ALERT_TO` (default jim.lau@placetta.com). Placetta confirms with the contact, the business signs up and
   approves, and only then is anything filed or charged. The license fee is still charged on agency approval.

6. **Or sets up the account.** `setup_questions` (or `GET /v1/setup/questions`) gives the questions to ask; `setup_account`
   (or `POST /v1/setup`) builds the workspace from the answers and the owner's email. Placetta emails the owner a signed
   link; only that address can approve, and the owner agrees to the Terms and grants the Filing Authorization on the
   claim screen. Added 2026-12-19 (the founder: "Build it").

No tool signs, approves, files or pays for anyone. Code: `src/agentQuote.ts`, `src/mcpServer.ts`,
`supabase/functions/mcp/logic.ts`, `supabase/functions/partner-api/logic.ts`. Tests: the "selling to agents" test in
`mcp/logic_test.ts` and the "agents" test in `partner-api/logic_test.ts`.

## Switches and limits

- Ordering is on (the founder, 2026-12-18). `AGENT_ORDERS=off` (Supabase function secret, read by `mcp` and
  `partner-api`) turns it off: `request_order`
  answers `orders_off` and `POST /v1/orders` answers 503, both pointing the agent to the start link. `quote` is always on.
- Orders: 5 an hour per address, 300 an hour in all (the service role skips the table's own trigger, so the function
  limits them). Quotes share the plan box's limits: 20 a minute, 300 a day per address.
- No migration: `plan_requests` already takes these rows (email check, `client_id` unique, sizes checked).

## Why not a checkout protocol yet (research, 2026-12-18)

| Protocol | Who | Fits Placetta? |
|---|---|---|
| MCP | Anthropic, now industry-wide | Yes: the front door every assistant already speaks |
| MPP (Machine Payments Protocol) | Stripe and Tempo; HTTP 402 challenge, Shared Payment Tokens (from $0.50) | Later, for charging the store plan upfront |
| ACP (Agentic Commerce Protocol) | Stripe and OpenAI | Built for retail checkout; OpenAI has wound down Instant Checkout |
| UCP | Google | Consumer retail catalogs |
| AP2 | Google, moved to FIDO | Signed payment mandates; no live merchant need yet |
| x402 | Coinbase | USDC per API call; not how businesses pay for licensing |

Placetta charges when the agency approves, not at checkout, so a payment protocol has little to collect at order time.
Quote and order over MCP and REST is what an agent needs to buy today.

**Phase 2 (not built):** charge the first store-plan payment through MPP inside `request_order`, so an agent with a
spending mandate can close without a human call. Needs the founder's Stripe account to enable machine payments and
give its profile id, and the `mppx` library. After that, bump the MCP Registry entry (new version needs the registry
signing key and the IONOS TXT record kept).
