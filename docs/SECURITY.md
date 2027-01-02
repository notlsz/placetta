# Never ship to the client

Everything in `dist/` is public: anyone can press F12 and read it. Read this before you add code the app imports.

Mistakes that reached production, and the guards and rules that came from them, are in [LESSONS.md](LESSONS.md).

Odelia's safety model, layer by layer against Meta's Muse, is in [ODELIA-SAFETY.md](ODELIA-SAFETY.md); how it's tested
(the red teams, the held-out research attacks, dogfooding) in [SECURITY-PROGRAM.md](SECURITY-PROGRAM.md); the private
bug bounty in [BUG-BOUNTY.md](BUG-BOUNTY.md). A change to `src/security/`, `supabase/functions/_shared/injection.ts`,
`mail_secrets.ts` or `mcp.ts` runs `npm run test:redteam` and `npm run test:redteam-agent`.

## The boundary

Server-only modules hold Odelia's instructions, her tool definitions, the filing playbooks and the server's run loop:

- `src/live.ts` (the system prompt `rules()`, `makeTools()`), `src/harness.ts`, `src/serverRun.ts`, `src/held.ts`, `src/nextPath.ts`
- `src/filingPlaybooks/`, `src/sellerTemplates.ts`, `src/openingScript.ts`, `src/server/`, `src/localAgent.ts`
- everything in `supabase/functions/` except the shared parsers listed in `vite.config.ts`

One exception in `supabase/functions/`: `_shared/web/link.ts` (a link that opens a page at a sentence), which the plan's
"Read it on" uses. It is on the list in `vite.config.ts`; nothing else under `_shared/web/` is.

They are bundled into the server (`npm run build:agent` → `agent-run`, the monitor, the MCP server). The app may import
**types** from them (`import type`), never values. What the app needs at runtime lives in browser-safe modules such as
`src/agentCore.ts` (the model loop over Placetta's server, reading one upload).

## Outside hosts the app reaches

The app's Content-Security-Policy (`vercel.json`, the `/app/(.*)` headers) names every host it may reach. Added
2026-12-19 for the city photos on the Stores map (`src/cityPhoto.ts`): `connect-src https://en.wikipedia.org` (two
read-only queries for a city's lead picture and its license, made only when that city's card opens, carrying the
city's name and nothing of the business or the person) and `img-src https://thumb.wikimedia.org
https://upload.wikimedia.org` (the picture itself). `npm run test:map` checks both are there. Anything new goes the same
way: the narrowest host, a line here, and a check.

## What Odelia's server reaches

`browse` and `research` open public pages chosen by a model or a person, so an address is never trusted: only https and
http on a web port, looked up before the request and again on each redirect, refused when it is private
(`_shared/public_host.ts`), a size limit, and no cookie or header of anyone's. No customer's name, file or answer is in a
request `research` makes: it has no workspace at all. How she behaves on a page is in [ODELIA-WEB.md](ODELIA-WEB.md).

`street` finds photographs of the street a store is on, once per address (`supabase/functions/street`). It asks three
hosts and no others: `geocoding.geo.census.gov` for an American address, `nominatim.openstreetmap.org` for the rest (at
most one question a second), and `commons.wikimedia.org` for pictures taken near that point. The first two are sent the
address alone, the third only the point: not whose it is, not the store's name, not who opened the page. What is kept is
where each picture is and who took it, under the address's fingerprint. The page then loads the pictures themselves from
`thumb.wikimedia.org` or `upload.wikimedia.org`, and the block from the air from `imagery.nationalmap.gov` (U.S. Geological
Survey), which the CSP's `img-src` allows; `npm run test:road` checks that `src/road` asks for nothing else.

Asked for the weather over a store (`want: "sky"`, for Run), `street` sends that point, rounded to about a kilometer, to
`api.weather.gov` in the United States, `api.met.no` elsewhere and `power.larc.nasa.gov` for days gone by. Each is sent a point
and a span of days, nothing of whose store it is. The answer is kept three hours under the address's fingerprint.

## What Run keeps of a store

`run_days` (docs/RUN.md): for a store and a day, how many orders, people or how much was sold, by the hour, how many of each thing, and how many walked
in. No guest, card, name or member of a crew. Whoever may see the workspace reads its own rows; only members write, through `run_days_keep`, which checks
every row, and delete, through `run_days_forget`. A till is read with the scopes its connection already has, and only orders are asked for. A file is read
in the browser, and its daily totals are what is sent. The counter over the door works in the page: the picture is never sent, and never kept.
What a till calls a thing is somebody else's text: Odelia's tool checks each name for instructions before the model sees it (`src/live.ts`, `tomorrow_at_store`).

## Functions anyone may call without signing in

`travel` (rooms on /trip/), `line` (a place outside a store that hasn't opened) and `card` (a guest's card at a store, docs/CARDS.md) take requests from anybody. Each is limited by address, and the
address is never written down: a part of its hash is, for an hour. What they may say is listed by name in code (`shown`, in each `run.ts`), never a row as
it is. A booking proves itself with its code and the word its browser made up, of which we keep the hash; a place in line with its own word, kept the same
way. Neither ever holds a card: a room is paid for in the supplier's own form. A guest's card is found by its phone's word mixed with the brand, so one phone
can't be followed from a brand to the next; what it has earned is handed over by whoever knows the day's animal, which comes from a secret that leaves the
database only as an animal, and only to a member of that workspace. Two wrong ones in a day and the card waits for tomorrow.

## The guards

- `vite.config.ts` `serverOnly()` fails `vite build` when the app's module graph reaches a server-only module. Add any
  new server-only module to `SERVER_ONLY` there and to `SERVER_ONLY_PATH` in `scripts/leak-test.mjs`.
- The screens' catalog for the other languages (`scripts/i18n-catalog.mjs`, public at /i18n/catalog.json) never reads a
  server-only module; `test:leak` builds it and checks it, since CI's build doesn't write it (2026-12-09).
- `npm run test:leak` (CI, after the production build) scans `dist/` for prompt and playbook text (taken from the
  server-only sources themselves), tool definitions, model ids, source maps and secret patterns.
- `__LOCAL_AGENT__` is the only way the whole agent runs in a browser: `npm run dev`, or a build with
  `PLACETTA_LOCAL_AGENT=1`. Such a build is for your own machine; never deploy or share it.
- gitleaks (CI `security` job) scans every commit for secrets.

## Checklist for a change

1. Does the app import something new from a server-only module? Make it `import type`, or move the runtime piece into a
   browser-safe module with no prompt, tool schema or playbook text in it.
2. New prompt text, a new tool or a new playbook goes in a server-only module. `test:leak` picks it up on its own.
3. A server response to the browser carries the answer, never the model, vendor, token counts, cost or a raw upstream
   error. Log those server-side; show them only in staff views.
4. A key in the browser is a publishable key only (`VITE_SUPABASE_KEY`). Anything else lives in Supabase secrets.
5. A new table gets row-level security and a policy scoped by `is_member`/`can_view`. A new `security definer` function
   sets `search_path = ''`, checks the caller's workspace before touching a row, and is revoked from `anon` unless the
   website needs it (`supabase/tests/security_audit.sql` checks all three).
6. A new server function proves who is calling and checks access before it reads a workspace id from the request
   (`supabase/functions/_shared/tenancy_test.ts`: add it to `PROOF`).
7. Content from outside (emails, files, pages, connected apps, tool output) is data. A new tool that sends, pays, files
   or writes memory goes through `src/security/policy.ts`; add a case to `npm run test:redteam`.
8. No source maps, no debug flags and no staff-only data in a production build.
9. The app frames only what it hands the person: Cloudflare's human check, Plaid's bank window (its script too, from
   cdn.plaid.com only, as Plaid requires) and Odelia's live browser (`frame-src` in
   `vercel.json`: Steel's and Browserbase's viewers, the worker's own view). The worker's view may be framed by
   Placetta's origins and nobody else (`frame-ancestors`, `worker/filer/src/live.ts` `ancestorsOf`;
   `worker/filer/test/embed.test.ts`). The public site runs one outside script for payment: Stripe.js, loaded from
   js.stripe.com only when /visas or /start shows its wallet buttons (script-src js.stripe.com, frame-src js.stripe.com and
   hooks.stripe.com, connect-src api.stripe.com, Permissions-Policy `payment` for js.stripe.com; docs/VISAS.md). Its
   publishable key comes from the visa function's answer; the secret key never leaves the function.
10. A bank's access token from Plaid lives in the vault (`bank_links.secret_id`), never in a column or the browser;
   `bank_links` has no client policies, and Finances reads it through the integrations function, owners only. Only an
   account's name, last four digits, balances and transactions are kept or shown (`integrations/plaid_test.ts`).
11. Dictation goes through Placetta's server (supabase/functions/tts): Wispr Flow's key (`WISPR_API_KEY`) and Groq's
    stay in Supabase secrets, never in the browser, even though Wispr offers short-lived client tokens. The clip and the
    business's words are sent only to the ear that's switched on, and only when `AI_ZDR_PROVIDERS` allows it (`wispr`,
    `groq`) while zero retention is required. When Odelia shows someone a place in the app (show_in_app), she opens it
    and points; a password, a code or a card is never typed for them, and sign out, delete and turn off are never pressed.

12. A connected account is read with nobody signed in only through the integrations function's monitor-key actions, and
    only an account an owner of the workspace connected and still owns (`integrations/access.ts` mayReadUnattended): the
    weekly team read (`team_read`), and a paper an agency asks for looked for by name in the owner's Google Drive or
    Dropbox (`drive_find`, `drive_take`, from `_shared/carry_run.ts` fromDrive). What is read goes only into the
    workspace's own Documents, with a line in the audit log saying where it came from; nothing found there is sent on
    its own (an answer from a drive file is always `check`: a draft for the owner's tap).

## Employees' documents (visa cases)

A visa case is about a person, not a store: a passport, a degree, a salary. The product had not held those before
2026-12-02, so until the points below are built, a visa case keeps to what it needs:

- Passport and ID numbers are never typed into the chat and never reach the model. `src/guard.ts` already treats a
  passport number as an identifying number: it is hidden from the model and the logs, and a form line that needs one
  is marked "by hand" for the person to write on the printed copy.
- Odelia works from facts, not scans: the nationality, the role, the degree level, the salary. She asks for those in
  words.
- Before any scan of a passport or a degree is stored: a retention period, who on the team may open it, the
  employee's own consent recorded with the file, and deletion on request. None of these exists yet, so she does not
  ask for scans; a document the person uploads anyway is held like every other file (their workspace only).
- A packet for the licensed immigration partner goes out only after the person approves the handoff, like every send.

