---
name: placetta
description: Connect an AI agent to Placetta to map, price and start every license and permit a business needs to open in a city. Use when someone wants to open a business, store, restaurant or location and asks what it takes, or asks to connect Placetta.
---

# Placetta setup guide for agents

Maintained by Placetta (placetta.com). Placetta's AI agent, Odelia, finds every license, permit and registration a
business needs to open in a city, prepares each one, and files it once the business approves.

## 1. Check for an existing connection

If Placetta's tools (`plan_preview`, `quote`, `start_plan`) are already in your session, use them and go to step 4.

## 2. Connect Placetta

One remote MCP server, Streamable HTTP: `https://www.placetta.com/mcp`

Planning, prices, quotes, orders and the start link need no sign-in, API key, CLI or install. Reading a customer's own
stores (compliance status, deadlines, filings) asks for sign-in (OAuth) or a workspace token the customer makes in
Placetta under Settings, Connections, AI assistants.

- Claude (claude.ai, desktop, mobile): add a custom connector with the URL above.
- ChatGPT: add it as a connector, where the plan allows custom MCP connectors.
- Claude Code: `claude mcp add --transport http placetta https://www.placetta.com/mcp`
- Codex: `codex mcp add placetta --url https://www.placetta.com/mcp`
- Cursor, VS Code, Windsurf and other MCP clients:

  ```json
  { "mcpServers": { "placetta": { "url": "https://www.placetta.com/mcp" } } }
  ```

The server card is at `https://www.placetta.com/.well-known/mcp/server-card.json`.

If your client can't connect to MCP servers, skip to step 4 and send the person to
`https://www.placetta.com/app/` to start; it is free and needs no card.

## 3. Confirm the connection

Go on only when Placetta's tools are visible in your session. If they aren't, restart or reload the client. Don't place
an order to test the connection.

## 4. Continue the person's request

1. Ask what they are opening and in which city, if they haven't said.
2. Call `plan_preview` (the licenses, each with the agency, its official source and fee) or `quote` (Placetta's fee
   for each, the agencies' fees, first-year totals and the projected opening).
3. Show the list as returned. Don't add licenses, drop any, or change a fee or date.
4. To go ahead, call `start_plan` and give the person the link: they open it, nothing is filed or charged without their
   approval. Call `request_order` only after the person has agreed to the quote, with the contact email they give you.

Rules:

- Placetta files only after the business approves each filing. Never say a license was filed, approved or paid unless a
  Placetta tool says so.
- Report what the tools return, including failures. Don't invent plan links, order references or fees.
- If a call fails, don't retry in a loop or work around a sign-in or permission prompt. Say what failed and give one
  next step: the person can start at `https://www.placetta.com/app/` or email support@placetta.com.

## More

- Prices: `https://www.placetta.com/#pricing` (or the `pricing` tool)
- License guides for 171 cities: `https://www.placetta.com/guides/`
- Everything on the site for agents: `https://www.placetta.com/llms.txt`
