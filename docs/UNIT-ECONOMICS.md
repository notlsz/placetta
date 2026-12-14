# Unit economics: what it costs to run Odelia and deliver each filing

Written 2026-10-22. `npm run econ` measures the AI side from the requests Placetta really builds and rewrites the
tables between the markers below (and `docs/unit-economics.json`). Every other input lives in `src/economics.ts`:
vendor list prices with the page each was read from, and estimates marked **FOUNDER TO CONFIRM**. Nothing here comes
from production data, because there is none yet: every margin is an estimate (est.), and the staff margin view
(`ai_margin_company`, `docs/AI_COSTS.md`) is where the real numbers will show.

## The short answer

- **The founder's ceiling holds: at most $50 of AI and running cost a store a month**, saver mode from $35, so the
  $149 store plan leaves about $100. Running cost that isn't AI is $5.48 a store-month (mostly Stripe on the yearly
  invoice), so the gate now allows $44 of AI a store, saver from $29 (`ai_rules()` `store_plan_month` and
  `store_plan_soft`, `MAX_COST_PER_STORE_MONTH_USD` in `src/economics.ts`; before, the store plan shared legacy
  Essentials' $25 with saver from $15). Every customer type and every journey fits, with room: see "The $50 ceiling"
  in the tables. Nothing measured exceeds it, so no cost cut had to be built for it; the gate makes it a hard line
  rather than an estimate.
- **Every common filing now has a playbook** (`src/filingPlaybooks`): business license, health permit, seller's
  permit, sign and building permits, liquor, company formation, and the sales tax return. Odelia runs one tool,
  `follow_playbook`, instead of reasoning each filing out: it finds each store's own form, fills it from the profile,
  reuses uploaded documents, checks every line in code and asks for everything missing in one message. Measured on
  the seven kinds with a registry form: model rounds down 43%, tool calls down 60%, AI per filing down 26%, three
  stores in 2 tool calls instead of 13, and one run instead of two when the profile already has the answers. Runs per
  filing: 2 when something must be asked, 1 when not (see "Each filing type" in the tables).
- **We don't lose money on AI.** A store's typical month of Odelia costs about $0.70 of AI (20 chat turns and four
  weekly checks), under 1% of the $149 plan; with running cost, about $6.40. A heavy month (200 chat turns, five new
  licenses, a liquor license, two team renewals) costs $8.61 of AI on the dearest route, $14.09 with running cost. AI is
  never the cost that matters on a filing: a new license's whole model work is between a cent and eight cents, and its
  $299 fee pays for it; none of it comes out of the $50.
- **Team time is the cost that matters.** 24% of new licenses go to Placetta's team, measured 2026-12-10 (55% before
  that day's correction, which counted forms signed in ink, and forms only a licensed professional or an agency counter
  handles, as the team's): mostly forms whose route to the agency isn't researched yet. A new license leaves about 82%
  of $149 at 22 team minutes on average (the form checks included); a complex one 67% at five hours; a $99 renewal 66%
  at half an hour.
- **Where we would lose money**, in order of exposure: a $99 renewal that takes more than 1.6 team hours; a complex
  license past about 16 hours; comped workspaces (up to $200 of AI a month with no revenue); free workspaces (up to $5
  a month each, with no limit on how many); and the fixed $172 a month of hosting before the second customer. Each has
  a guardrail below.
- **Two prices were wrong in the code and are fixed.** Gemini 3.8 Flash, the main loop's model, was recorded at half
  its list price, so every recorded cost, the allowance and the margin views read about half of what Google bills. And
  Gemini 3 always thinks, billed as output, which a vendor reporting it apart from `completion_tokens` would have left
  unpriced; it is now counted however it's reported.

## First principles: the floor per license (added 2026-12-10)

The founder: "Use first principles cut the cost per license end to end down by 10,000x. Calculate the fundamentals.
That way we have more pricing and advantages on the pricing." His ledger baseline is $73 a license (the conservative
count in `overhead_report()`), so 10,000x is **$0.0073**. A license is made of five physical things: a person's
minutes, a model's tokens, a machine's seconds, a route to the agency (a browser session, a message, a sheet of paper)
and a share of the fixed platform bill. Collecting the price is a sixth, kept apart: it scales with the price, not the
work. `licenseLadder()` in `src/economics.ts` computes each step; `scripts/econ-test.ts` pins it.

What each part costs at its floor, from vendor prices and production (agent_runs, 30 days to 2026-12-09, 51 runs).
Corrected 2026-12-10: the route mix had counted every form signed in ink as the team's (the owner signs it; Placetta then
faxes or emails it) and every form only a licensed professional, an agency counter, an insurer or a broker handles as
the team's too; and the form checks were added on top of minutes that already held them. Today was $43.51 before those
corrections and is $24.53 after them.

| Part | Today (est.) | What it physically is | Floor |
|---|---:|---|---:|
| A person on the license | $15.80 | 15.8 minutes at $60 an hour: 24.2% of licenses with the team at 45 minutes, 11.5% handed over as an owner's or a professional's packet at 15, 64.3% sent by Placetta at 5 | $0: no person on a form that has passed its checks, once its route is researched |
| Placetta's check of a form's first filings | $6.43 | 10 minutes on each of a form's first 10, for the 64.3% Placetta sends; **$1.93 since 2026-12-10**: a form leaves the check after three clean checks in a row (`reviewDue`) | $0.0067: 10 minutes once, over 1,500 licenses a form a year |
| Model | $0.35 | two Sonnet 5.5 runs; a run writes 52K tokens to the cache cold (80% of its cost), reads 133K, writes 1,771 out: $0.17 a run, measured $0.169 | $0.0003: the playbook fills and checks in code, a model in 1 run of 10, Haiku 5.5 ($0.10 / $0.50, 20x cheaper) with the cache warm |
| Route to the agency | $0.23 | the filer's browser, 10 minutes at $0.10 an hour, plus 30 model steps at 3,190 tokens each | $0.00002: the portal's own requests, recorded once, about 5 seconds of an edge function; email $0.0004; fax $0.028; paper $1.066 (Lob, print and first class postage) |
| Fixed platform bill | $1.72 | $172 a month (Supabase, Vercel, Render, Resend, the fax number, Browserbase Startup $99) over 100 licenses; $93 on Browserbase's Developer plan ($20, 100 browser hours) | $0.0017 over 100,000 a month |
| Machine time | $0.0003 | about 100 edge-function calls ($2 a million) and the rows they leave | $0.0003 |
| **Delivery, total** | **$24.53** ($20.02 with the check built today) | | **$0.0089**, 8,200x |
| Collecting $149 (apart) | $4.62 by card | Stripe 2.9% + $0.30 | $1.19 by ACH (0.8%, capped at $5); $0.74 as a share of a $5,000 monthly ACH invoice (Invoicing 0.4%) |

The ladder, each step keeping the ones before it: today $24.53; the check ending at a form's third clean check $20.02
(built); no person on a routine license $4.22; the portal's own requests instead of a browser $4.00; a model only for
the unseen, on Haiku $3.65; 100,000 licenses a month $1.93; a form's check once, over 1,500 licenses a year
**$0.0089**. Ten thousand times the founder's $73 ($0.0073) needs about **2,000 licenses a form a year**
(`formVolumeFor10000x()`), true of the big forms (a city's business license, a state's seller's permit) and never of
the long tail.

Where the team's 24.2% goes (566 licenses, `scripts/econ/measure.ts`): forms with no researched route to the agency (36
licenses that name no form, 37 on 27 forms not yet researched: research once, automatic after), 7 that need a check
mailed with the form (Lob checks are built and wait on a Lob account with a bank account), and the rest the
registry marks for the team with a reason (TEAM_ONLY). Researching each form's route once is the lever: it is paid once
a form, never again a license.

The prompt grew: a new license's journey read 56,051 tokens on 2026-10-31 and 146,405 on 2026-12-10 (2.6x), and the
portal filer's step 1,732 to 3,190. Every model line above moved with it.

Cut the same day (the founder: "cut the instructions ... by half without breaking anything"): a request carried 28,400
tokens before a word of the conversation, 20,100 of them the definitions of all 73 tools. Now the core tools go with
every request and the rest load when the request is about them, when she asks, or when a tool's result names them
(`src/toolIntent.ts`): a filing request carries 16,500 tokens, 42% fewer (tools 8,100, 60% fewer; instructions 8,300,
unchanged). Nothing was reworded and every tool still runs. What it's worth depends on the cache: a run that starts
cold pays for its whole prefix (about $0.088 before, $0.051 now, at Sonnet 5.5's price and four rounds), a run that
finds another run's prefix in the cache pays a tenth, and only an unchanged tool list is found. In production 24% of
runs came within the cache's five minutes of another (12 of 51), so a run is about 35% cheaper now; past about 80%
(a run every few minutes around the clock) one stable tool list is cheaper again, and `ODELIA_TOOLS=stable` on
agent-run brings it back. The other half of the prompt is the instructions themselves: each rule came from something
that went wrong, and shortening them changes what she does, which only a live evaluation can check. The Eval workflow
has skipped every run for want of a model key in the repository's secrets (`GEMINI_API_KEY` or `ANTHROPIC_API_KEY`):
with one, `npm run eval:live -- --tools own` against the default proves this cut on real models, and a reworded
prompt can be gated the same way.

What this says, plainly:

- **People are 90% of the cost and the whole road to 10,000x.** Model, machine and route together are under 3%.
  Making Odelia's model work cheaper first would save cents on a $24.53 license; taking the person off saves $15.80
  and the form checks $6.43.
- **The floor holds only on the routine path**: a form Odelia has filed cleanly before, sent electronically, for an
  owner who approves in one tap. Paper an agency insists on is $1.07 a letter at its floor; a liquor license with a
  hearing is hours of a person and stays at $999. The agency's own fee is the owner's and passes through.
- **Collecting is a share of the price, not of the work.** No change to the work moves it; the rail does: a $149
  charge costs $4.62 by card and $0.74 on a monthly ACH invoice.
- **Built**: playbooks that fill and check a filing in code (`src/filingPlaybooks`), Placetta's check of a form's first
  filings ending at its third clean check (2026-12-10), the filer's replay of recorded steps without the model, prompt
  caching, the per-filing ledger that will measure all of this. **Not built**: answering a portal by its own requests
  without a browser, a Haiku route for filing runs, a trimmed prompt, ACH on invoices (a Stripe setting the founder
  turns on). Nothing here is measured on a real filing yet: production has none.

What it means for pricing (options for the founder; no price changes here): at $149 a routine license leaves about 99.5%
of its price once the person is off it (collected on an ACH invoice), against expediters' $2,000 to $7,500 an opening. That room can buy routine
licenses at a lower price than the team-led ones, every renewal Odelia sends included in the plan, or simply a price a
company with people in the loop can't follow. A license that needs a person costs about $30 an hour of it, so it keeps
its price.

## Templates: the sellers' nine documents with no model (added 2026-12-11)

The founder: "create templates pre-filled with everything we can already pre-fill and easy just fill in the blank into a
template to significantly drop price 100x, without sacrificing accuracy, competence and quality."

A document is three kinds of words. The fixed ones are the same for every seller (its title, the sections the agency
names, the sentence a rule prescribes, the fee, who signs): written once in `src/sellerTemplates.ts`, each with the
official page it was read from. The known ones are in the business profile (legal name, mailing address, phone, the
contact): filled in code by the matcher the filing playbooks use. The blanks are what only the seller knows (the
product, the model, the mark) or only the lab's report says (the test date, the lab): asked once, by number. None of
the three needs a model, so none is used:

- `templateLane()` answers a request for a template and a filled copy sent back with no model call, through the
  instant lane (`src/instantLane.ts`), by chat, WhatsApp, text or email. It is stateless: the copy carries the
  template's name on its first line and its answers by number. A line it can't read as an answer sends the whole
  message to the model, as before.
- `seller_template` (`src/live.ts`) is the same code as a tool, for a conversation the lane leaves to the model: one
  call returns what's filled, what to ask at once, what would get it sent back, and the finished document.
- Checked in code before a document is written: every blank answered, Latin letters where a US form prints them, real
  dates, a street address where a P.O. box isn't accepted, a United States address where the rule requires one
  (47 CFR 2.1077), and the Section 8 window from the registration date, to the day.

| Line on the price list | Template | What comes out | Who signs or files |
|---|---|---|---|
| US toy testing and certification | `toy_cpc` | the Children's Product Certificate, CPSC's seven sections | the importer or US manufacturer, from the lab's report |
| US electronics testing and certification | `electronics_sdoc` | the 47 CFR 2.1077 compliance information, with the part 15 statement | the responsible party in the United States |
| US authorized representative | `us_agent` | the U.S. agent designation and acceptance (21 CFR part 1, subpart H) | the facility and the agent |
| US copyright registration | `copyright_registration` | the answers the Copyright Office's application asks for, and the fee | the claimant |
| US trademark registration, declaration of use, assignment | three facts sheets | what the attorney starts from | a US-licensed attorney |
| US design patent application | `design_patent` | what the practitioner starts from | a registered patent practitioner |
| US company registration | the `entity_registration` playbook | the state's own form | filed with the state |

The model's share of one document (`templateCost()`, est.: Anthropic's prices read 2026-12-11, and a production run's
tokens, 52K written to the cache cold, 133K read, 1,771 out):

| How the document is made | Model, a document |
|---|---:|
| Two Sonnet 5.5 runs, the way a filing was prepared before | $0.32 |
| One Sonnet 5.5 run with `seller_template` | $0.16 |
| The same run on Haiku 5.5 (not switched on: the live evaluation has to pass first) | $0.0087 |
| The lane: a request, then the filled copy | $0 |

So a document made through the lane costs two edge-function calls and nothing else, which is more than the 100x asked
for; one that needs the model for a turn (the seller answers in a paragraph, or sends the lab's report to be read) is
one run, 2x cheaper today and 37x on Haiku 5.5. What this doesn't touch: the lab's fee, the attorney's or the
practitioner's fee, the agency's fee and the card fee, which are the larger part of every one of these prices
(`docs/PRICING.md`). Nothing here is measured on a real order yet: production has none.

Accuracy is why the fixed words are fixed. The part 15 statement, CPSC's seven section headings and the Section 8
dates are the agency's own, copied once and tested (`scripts/agent-test.ts`, "Seller templates"), instead of written
again by a model each time. A trademark or patent template is never the application: it gathers facts for the
professional the USPTO requires, and Placetta writes no identification of goods, no claim and no assignment.

## Team minutes, apart from the $50

Team time isn't AI or running cost, so it's shown apart. On a store that pays for its licenses, the fees pay for it:
a typical opening (nine licenses, two complex) brings $265 a store-month of fees against $51 of team time. It doesn't
come out of the $50 on any customer type that pays per license.

**The chain plan is the exception.** With 10 or more stores every new license is included, so the team time on an
opening is paid by the plan: about $882 an opening (nine licenses at 31 minutes, two complex at five hours, est.). A
20-store chain opening five a year carries about $19 of team time a store-month; with its $6.37 of AI and running
cost that is $25, still inside $50. It passes $50 all in when a 10-store chain opens about nine stores a year (90%
growth), or a 20-store chain about eighteen. Three ways to fund it, for the founder to choose (none is built: each
changes a price or a promise): keep complex licenses at $999 on the chain plan (they are two thirds of the team time
an opening takes); include a set number of new licenses a store a year and price the rest at $299; or leave it, since
the margin watch and the team-time alert show it as it happens.

## Overhead, logged on every filing (added 2026-12-07)

The founder: "log all filing cost and minutes done thru odelia in the future for us to easily be able to track and
monitor our overhead across thousands hundreds of filings."

- **Every filing has a ledger row** (`filing_ledger`, migration `20261207090000_overhead_ledger.sql`): its cost by
  part (team, AI, browser, phone and fax, card fee), the team's minutes, Odelia's own minutes and replayed steps, days
  from start to submission and to approval, whether a person touched it, whether it was approved on the first try. It
  is written when the filing starts, moves or is decided, and every hour. When a filing or its workspace is deleted the
  row stays with the filing id and workspace key cleared: a form, an agency, dates and costs.
- **Team minutes are measured, not remembered.** The team console times the seconds a person has a filing open and is
  working (tab on screen, something done in the last two minutes), and a human check counts from its opening to its
  close, 30 minutes at most. Typed minutes still add. Each stretch is a line in `team_time_log`.
- **One place to read it**: the team console's Overhead tab (`overhead_report()`), with a CSV. Cost per filing against
  the three marks ($73 a license today on the conservative count, $13 in six months, $1 at the end), then by month, by
  form, and the ten dearest filings. The three numbers to watch are there with their samples: approved on the first
  try (accuracy), days from start to submission (speed), filed with no person and the count of forms filed end to end
  (competence).
- **Nothing is measured yet.** The live project has no filings as of 2026-12-07. The first one shows within the hour.

## Daily status checks (added 2026-10-22)

**A portal check that finds the same page asks no model (added 2026-12-07).** The portal worker's check used to ask the
model at every step: finding the sign-in boxes, pressing Sign in, opening the list, reading the status, usually 4 calls.
It now keeps the way it took and a mark of what the status page said, walks that way in code the next time under the
same guards, and reports "unchanged" when the page says the same thing: 0 calls. A changed page is read from where the
walk ended (1 call); a way that no longer fits starts over (as before). Measured in `worker/filer/test/status.test.ts`:
4 calls on the first check, 0 on each check after while nothing moves, 1 on the day the status changes.


Every filing with an agency (submitted, in progress, needs info) and anything holding up an opening or with a deadline
in the next 30 days is checked daily (`supabase/functions/monitor/status_checks.ts`, `src/tracking`). The weekly
background check no longer looks up statuses, only new or changed rules.

| Check | How | Model | Cost a check |
|---|---|---|---:|
| City open data (SF DBI, LADBS, NYC DOB NOW) | fetch the feed by permit or job number, parse in code | never | $0 |
| Agency status page the team set on the filing | fetch, strip times and tokens, SHA-256; read only when the hash changed | on change | $0, or one model check |
| No lookup in code (liquor, health, most others) | Odelia's one-filing check, backing off 1, 1, 2, 4, 7 days while nothing moves; daily while hot | each check | $0.0128 default route, $0.0405 Anthropic only |

A model check is priced at the measured chat turn above (2 calls), since it is one short background run. Per store-month
(`checksPerStoreMonth` in `src/tracking`, est.): three filings in flight, one with a city feed, half hot: 72 checks,
42 by the model, **$0.54** on the default route ($0.0075 a check on average), $1.70 on Anthropic only. Worst case, nine
filings all hot with no feed, all on Anthropic: 270 checks, **$10.94**. Both fit inside the $50 ceiling with the rest of
the month's AI. Real numbers: `select public.status_check_costs(30)` (staff) reports checks, model checks, cost per
check and per store-month from `filing_checks`. A model check's own cost is on its run in `agent_runs.cost_usd`
(`filing_checks.run_id`).

## Talking and voice notes (added 2026-10-23, the ears 2026-12-06, free by default the same day)

Hearing costs nothing by default (the founder, 2026-12-06: "I dont want to pay money for these languages";
docs/VOICE.md): the browser's own speech recognition (Chrome, Edge, Safari), and where it can't do as well, Whisper on
Groq's free plan and Azure Speech's free tier (F0, 5 hours a month), each only once its free key is set. The editor
that tidies each note is Claude's fast model, about $0.0001 a voice note: $0.03 a store a month at ten notes a day.

The paid ears hear only with `VOICE_PAID=1`, whatever keys are set (`supabase/functions/_shared/dictation.ts`
`usableEar`): Alibaba's Fun-ASR-Flash first for every language at $0.000035 a second, $0.0021 a minute; then Wispr
Flow's API, OpenAI's gpt-transcribe at $0.0045 a minute, Azure's fast transcription. The prices below are
gpt-transcribe's, the dearest ear that may hear first then, so they are the ceiling with paying on: with Fun-ASR each
is under half (`src/speech.ts`).

| Use with paying on, all on the server's ear | A store a month |
|---|---|
| A minute of audio | $0.0045 |
| Heavy: 10 voice notes of 30 seconds every day | $0.68 |
| At the daily cap every day (1,000 seconds a workspace) | $2.25 |

Heavy use stays under the founder's $1 a store a month line for voice. Clips share the read-aloud daily budget (20,000
of `tts_chars` a workspace; a clip counts 20 a second of audio), which caps the server's ear at about 16 minutes a
workspace a day; past it the browser hears, for nothing. `npm run test:speech` checks these numbers.

## Live voice: calls, agency calls, interpreting (added 2026-10-23)

The talking itself (docs/CHANNELS.md, Voice, has every price and its source): OpenAI gpt-realtime mini for owners, the
full model for agency calls and interpreting, on Placetta's Telnyx number. All in, a minute: $0.046 an owner's call, $0.093
an agency call (recorded), $0.106 a three-way interpreted call, $0.035 talking in the app, $0.08 interpreting in the app;
$1 a month for the number.

| A store a month | Voice | With the rest of the month's AI and running cost | Under $50 |
|---|---:|---:|---|
| Typical: 10 min of calls, 15 min in the app, 4 agency calls of 6 min talk and 15 min hold (parked), 20 min interpreting | $6.42 | $12.82 | yes |
| Heavy, uncapped: 60 min, 60 min, 12 agency calls of 10 min talk and 25 min hold (parked), 2 hours interpreting | $29.39 | $43.78 | yes; capped at $22 anyway |
| Heavy, as the gate holds it: voice at most half the store's $44 AI allowance | $22.00 | $36.39 | yes |

**FOUNDER TO CONFIRM.** Live voice is far past the $1 a store a month line set for voice notes: a typical month is about
$8, almost all of it agency calls (hold time is billed like talk). It fits the $50 ceiling because `voice_gate` gives voice
at most half the AI allowance and every call's price goes into `ai_events`. Cheaper options if $8 is too much: agency
calls on gpt-realtime mini ($0.048 a minute, `VOICE_BRAIN_AGENCY_PHONE_EN=openai_mini`) halve the biggest line; a lower
share in `voice_gate`; or calls only for filings past the agency's usual time. `deno test
supabase/functions/_shared/voice_test.ts` checks these numbers.

## What was measured, and how

**AI per journey.** Each journey runs through `runRounds` (`src/serverRun.ts`, what agent-run runs) with a scripted
model, so the prompt is Odelia's real rules, tools, workspace and tool results. Tokens are counted as the offline eval
counts them (about 4 characters a token, 1 for Chinese). Each call is priced on four routes at the list prices in
`supabase/functions/_shared/ai_cost.ts`: the default route (Gemini 3.8 Flash) with its cache hitting the shared prefix,
the same at Google's 2027 price, Gemini with no cache hit (implicit caching isn't guaranteed), and Anthropic only
(Sonnet 5.5, cache writes 1.25x, reads 0.05x). The checker and document reads are priced on Sonnet 5.5. What can't be
measured offline: the model's own words beyond the scripted ones, and Gemini 3's thinking tokens. The last column
prices each thousand thinking tokens a call so the first live eval can be read against it.

**Routes.** How a license goes out is decided by the dispatcher's own `pick()` (`supabase/functions/file/logic.ts`)
over the verified destinations, with every channel on, for every chargeable license in the plans of the 63 gold and
held-out accuracy fixtures.

**Renewals.** From the same plans' own published cycles (`src/renewal.ts`), once a year where the agency's words
don't give a cycle Placetta reads.

**Team minutes, chat volume and how many pages a filing has** are estimates (`ASSUME` in `src/economics.ts`).

<!-- econ:start -->
### AI per journey, measured from the requests Placetta builds

| Journey | Model calls | Prompt tokens | From cache | Output tokens | Gemini 3.8 Flash, 2026 | Same, 2027 price | Gemini, no cache hit | Anthropic only (Sonnet 5.5) | Per 1,000 thinking tokens a call |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| One chat turn on an open store (the average of "what's due" and "which licenses") | 2 | 48,922 | 47.3% | 41.5 | $0.0212 | $0.0425 | $0.0368 | $0.0672 | $0.0075 |
| A new license: found, prepared, filled from the workspace, put up for approval | 5 | 101,220 | 79.4% | 429 | $0.0233 | $0.0466 | $0.0775 | $0.0645 | $0.0188 |
| A complex license: beer and wine in Flushing (SLA license, community board notice, TTB registration) | 5 | 105,235 | 72.2% | 1,946 | $0.0349 | $0.0698 | $0.0862 | $0.1001 | $0.0188 |
| A renewal the monitor starts: found, prepared, filled, put up for approval | 5 | 111,245 | 79.7% | 145 | $0.0242 | $0.0483 | $0.0840 | $0.0669 | $0.0188 |
| A four-city entry: four stores added, one plan_markets packet | 3 | 59,289 | 46.1% | 219 | $0.0268 | $0.0537 | $0.0453 | $0.0848 | $0.0113 |

The portal filer (worker/filer, Sonnet 5.5, no prompt cache): 3,190 tokens a step, $0.0070 a step, $0.21 for 30 steps (est.), $0.56 at its 80-step cap.

### How a license goes out, measured over the accuracy fixtures' plans

566 chargeable licenses in 63 store plans (gold and held-out sets), routed by the dispatcher's own pick() with every channel on:

| Route | Licenses | Share |
|---|---:|---:|
| portal | 285 | 50.4% |
| email | 25 | 4.4% |
| fax | 65 | 11.5% |
| mail | 0 | 0% |
| owner | 67 | 11.8% |
| team | 124 | 21.9% |

Renewals: 2.51 a store a year from the plans' own cycles; 27.5% of them go to the team or the owner (so they are the $99 kind), the rest Odelia can send on her own (included in the plan).

### Contribution margin per thing sold (est.)

| Item | Price | AI | Delivery | Team | Stripe | Cost | Margin | Basis |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| Store plan, a store a month (typical) | $149.00 | $0.86 | $0.09 | $0.76 | $5.39 | $7.10 | 95.2% | 20 chat turns, 4 weekly checks, 0.15 included renewals |
| Store plan, a store a month (heavy chat) | $149.00 | $4.68 | $0.09 | $0.76 | $5.39 | $10.92 | 92.7% | 200 chat turns |
| Store plan, a store a month (abusive: at the allowance) | $149.00 | $44.00 | $0.09 | $0.76 | $5.39 | $50.24 | 66.3% | the gate holds AI at the store plan's $44 allowance (the $50 ceiling less running cost) |
| New license | $149.00 | $0.02 | $0.12 | $21.57 | $4.62 | $26.33 | 82.3% | route mix measured over 566 licenses |
| New license, pessimistic AI and all by the team | $149.00 | $0.08 | $0.00 | $45.00 | $4.62 | $49.70 | 66.6% | worst route, the team files it |
| Complex license (liquor) | $999.00 | $0.03 | $0.00 | $300.00 | $29.27 | $329.30 | 67% | team-led: hearings, notices, corrections |
| Renewal the plan doesn't include ($99) | $99.00 | $0.02 | $0.00 | $30.00 | $3.17 | $33.19 | 66.5% | it needs the team by definition |
| Four-city entry (plan_markets), the planning run | $0.00 | $0.03 | $0.00 | $0.00 | $0.00 | $0.03 | free | the plan preview is free; licenses are bought one by one |

### Contribution margin per customer, a year (est.)

| Customer | Stores | Opens | Revenue | Cost | Margin | Licenses included free |
|---|---:|---:|---:|---:|---:|---:|
| One store, open | 1 | 0 | $1,856 | $108 | 94.2% | 0 |
| One store, opening (the typical San José restaurant) | 1 | 1 | $6,089 | $1,046 | 82.8% | 0 |
| 5-store chain, opens 1 a year | 5 | 1 | $13,515 | $1,479 | 89.1% | 0 |
| 20-store chain, opens 1 a year | 20 | 1 | $38,021 | $3,000 | 92.1% | 11 |
| 20-store chain, opens 5 a year (25% growth) | 20 | 5 | $41,597 | $6,353 | 84.7% | 55 |
| 10-store chain, opens 3 a year (25% growth, just over the line) | 10 | 3 | $21,246 | $3,595 | 83.1% | 33 |

### The $50 ceiling a store a month

AI and running cost a store may cost in a month: $50, saver mode from $35. Running cost that isn't AI is $5.48 a store-month (Stripe on the yearly invoice by card, alert texts, the renewals Odelia sends), so the gate allows $44 of AI a store (saver from $29).

Each journey on the dearest of the four routes (with 1,000 thinking tokens a call at 2027's price), and how many fit in the AI allowance:

| Journey | AI, dearest route | Fits in $44 |
|---|---:|---:|
| One chat turn on an open store (the average of "what's due" and "which licenses") | $0.0822 | 535 |
| A new license: found, prepared, filled from the workspace, put up for approval | $0.1150 | 382 |
| A complex license: beer and wine in Flushing (SLA license, community board notice, TTB registration) | $0.1376 | 319 |
| A renewal the monitor starts: found, prepared, filled, put up for approval | $0.1215 | 362 |
| A four-city entry: four stores added, one plan_markets packet | $0.1073 | 410 |

Each customer type, a store-month: AI and running cost against the ceiling, and team time apart, against the fees that pay it:

| Customer | AI and running a store-month | Under $50 | Team a store-month | License and renewal fees a store-month | Profit a store-month |
|---|---:|---|---:|---:|---:|
| One store, open | $6.52 | yes | $2.49 | $5.70 | $145.69 |
| One store, opening (the typical San José restaurant) | $12.10 | yes | $46.03 | $189.30 | $280.17 |
| 5-store chain, opens 1 a year | $8.04 | yes | $14.36 | $55.77 | $182.36 |
| 20-store chain, opens 1 a year | $6.52 | yes | $5.67 | $5.56 | $142.36 |
| 20-store chain, opens 5 a year (25% growth) | $6.53 | yes | $17.00 | $5.06 | $130.54 |
| 10-store chain, opens 3 a year (25% growth, just over the line) | $6.53 | yes | $19.52 | $4.95 | $127.90 |

A heavy month for one store, everything on the dearest route: 200 chat turns, 5 new licenses, 1 complex, 2 renewals the team sends and the weekly checks cost $14.54 of AI, $20.02 with running cost: under $50. The licenses' and renewals' own AI is $0.66; their fees ($1,942) pay it many times over, and pay their team time ($467.85) and Stripe ($58.71) too, so none of it has to come out of the $50. Their AI still counts against the store's allowance in the gate; at about $0.083 a filing it never decides whether one fits.

### Each filing type, first request to approval, before and after its playbook

Measured on one store whose profile lacks the form's own answers (the usual case: two runs, one question in between), through runRounds with a scripted model. "Before" is Odelia reasoning it out: find the form, prepare it, try the approval, ask; then fill the answers and put it up. "After" is follow_playbook twice. "Profile complete" is the playbook when nothing is missing. AI on Gemini 3.8 Flash at 2026's price. Team minutes are the estimate for the route the dispatcher picks for that store's form (FOUNDER TO CONFIRM).

| Filing | Form | Runs before / after | Model rounds before / after | Tool calls before / after | Prompt tokens before / after | AI before / after | Profile complete: runs, rounds, AI | Three stores: tool calls before / after | Route | Team minutes (est.) | Agency time | Renews |
|---|---|---|---|---|---|---|---|---|---|---:|---|---|
| Business license or tax certificate | sj-business-tax | 2 / 2 | 7 / 4 | 5 / 2 | 150,854 / 76,428 | $0.0445 / $0.0325 | 1, 2, $0.0179 | 13 / 2 | team | 45 | If you pay during registration, the account activates in 2 to 3 business days; otherwise the invoice is mailed within 5 to 10 business days. | Every year, due on the 15th of the month your business started in San José; a 25% penalty is added the day after it's due, and another 25% a month later. |
| Health permit (food facility) | nyc-fse | 2 / 2 | 7 / 4 | 5 / 2 | 147,527 / 76,707 | $0.0428 / $0.0325 | 1, 2, $0.0181 | 13 / 2 | portal | 15 | You may open 22 days after applying, even before the pre-permit inspection. | Every year. |
| Seller's permit or sales tax registration | ca-cdtfa | 2 / 2 | 7 / 4 | 5 / 2 | 159,801 / 80,803 | $0.0469 / $0.0347 | 1, 2, $0.0196 | 13 / 2 | portal | 15 | Often issued the same day. | Does not expire. |
| Sign permit | sj-sign | 2 / 2 | 7 / 4 | 5 / 2 | 153,269 / 77,292 | $0.0468 / $0.0340 | 1, 2, $0.0179 | 13 / 2 | portal | 15 | Average: 2 weeks. | not stated |
| Building permit for the build-out | sj-building-ti | 2 / 2 | 7 / 4 | 5 / 2 | 154,013 / 77,690 | $0.0476 / $0.0344 | 1, 2, $0.0180 | 13 / 2 | portal | 15 | San José's standard plan review for a commercial tenant improvement takes about 10 working days for the first round and 5 working days for each recheck. | not stated |
| Liquor license | ny-sla-rw | 2 / 2 | 7 / 4 | 5 / 2 | 156,513 / 78,368 | $0.0512 / $0.0351 | 1, 2, $0.0182 | 13 / 2 | team | 300 | not published | Every 2 years. |

Across the 6 kinds: model rounds down 42.9%, tool calls down 60%, AI cost down 27.4%. Runs stay at two when something must be asked (one question, one answer) and drop to one when the profile already has it. A rejection by the agency adds one run either way (read the reason, fix, approve again); the playbook's checks in code are there to make it rarer, and there is no production rejection rate yet to measure it against. Sales tax returns have no registry form yet, so their playbook hands them to the team (no row).

Fixed platform cost before the first customer: $172 a month ($2,064 a year): Supabase Pro, Vercel Pro, the Render worker, Resend Pro, a Telnyx number and Browserbase Startup. It is left out of the per-customer margin above.
<!-- econ:end -->

## Cost sources, from the code

| Source | Where in the code | Unit cost | Read from |
|---|---|---|---|
| Model calls, main loop (`plan`) | `supabase/functions/_shared/llm.ts` routes, `ai_cost.ts` | Gemini 3.8 Flash $0.75 in, $3.75 out, cached $0.075 a million (doubles 2027-01-01); Sonnet 5.5 $2, $10, cached $0.10 | [Google](https://ai.google.dev/gemini-api/docs/pricing), [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| Checker (`review`), document reads (`extract`), weekly checks (`watch`) | same | Sonnet 5.5; Gemini 2.5 Flash-Lite $0.10, $0.40; Haiku 4.5 $1, $5 | same |
| Web research | Anthropic's web search and fetch | $10 per 1,000 searches; fetched pages billed as input | [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) |
| The portal filer's model | `worker/filer/src/model.ts`, Sonnet 5.5, one uncached call a step | about $0.004 a step, 80 steps at most | measured above |
| The portal filer's browser | `worker/filer/src/main.ts`, Browserbase | $99 a month for 500 hours, then $0.10 an hour | [Browserbase](https://docs.browserbase.com/account/plans) |
| The filer's host | `render.yaml`, Render worker | $7 a month | [Render](https://render.com/pricing) |
| Database, functions, storage | Supabase | $25 a month (Pro) | [Supabase](https://supabase.com/pricing) |
| App hosting | Vercel | $20 a month (Pro, one seat) | [Vercel](https://vercel.com/docs/plans/pro-plan) |
| Email | `supabase/functions/_shared/mail.ts`, Resend | $20 a month for 50,000 | [Resend](https://resend.com/pricing) |
| Texts and fax | `supabase/functions/_shared/odelia.ts`, `file/index.ts`, Telnyx | SMS from $0.004 plus carrier fees up to $0.012; fax $0.007 a page; a number $1 a month | [Telnyx](https://telnyx.com/pricing) |
| Certified mail | `file/index.ts`, Lob | $0.89 a letter, $0.09 a page, $6.95 certified (Startup) | [Lob](https://help.lob.com/print-and-mail/ready-to-get-started/pricing-details) |
| Notary | none: the owner signs before a notary (owner packets) | $0 to Placetta; the fee is the owner's, passed through | `file/destinations.ts` |
| Payments | Stripe | card 2.9% + $0.30, Billing 0.7%, ACH 0.8% capped at $5 | [Stripe](https://stripe.com/pricing) |
| Team | the staff queue, two-key reviews, team filings | $60 an hour loaded (FOUNDER TO CONFIRM) | `docs/PRICING.md` |

## Where we lose money, and the fix for each

| Exposure | When it loses | Guardrail |
|---|---|---|
| A $99 renewal that needs the team | past 1.6 team hours (est.) | the team-minutes alert: a filing past 1.5x its budget opens a staff alert (`teamOverBudget`, migration `20261025090000_margin_guard.sql`) so a form that keeps running long is moved to a quote or automated |
| A complex license | past about 16 team hours (est.); below 50% margin past about 8 | the same alert, at 1.5x five hours |
| Comped workspaces | up to $200 of AI a month, no revenue | the margin watch alerts staff when a workspace with no revenue passes $5 of AI in a month |
| Free workspaces (plan preview) | $5 of AI a month each, no limit on workspaces | the same alert; the preview itself is the registry, no model |
| A store past the $50 ceiling | never: the gate holds AI at $44 a store a month, and a task that crosses it finishes in saver mode, bounded by its $1.50 task cap, instead of stopping mid-filing | `store_plan_month` and `store_plan_soft` in `ai_rules()`, `ai_gate_in_task()` |
| A store whose AI passes 10% of its revenue (about $15) | not a loss, the early sign of a runaway pattern | the margin watch, daily, one alert a workspace a month |
| A chain growing fast on included licenses | team time past about $44 a store-month (see above) | the team-time alert per filing and the margin watch; the funding choice is the founder's |
| A multi-store workspace's allowance is pooled | one store can use more than $44 while others use less; the workspace average stays at or under it | none needed: the ceiling is a store-month average across the workspace |
| Fixed platform cost | $172 a month until about the second store | none needed: covered by the first two stores' plans |
| Stripe on yearly plans | 3.6% by card, $64 a store a year | not a loss; ACH would cost about $17.50 a store a year (est.). Founder step: offer ACH on yearly invoices |
| Gemini 3.8 Flash doubling on 2027-01-01 | AI per run doubles | not a loss at these volumes (a chat turn goes from about $0.012 to $0.025); the price table applies it on the day |
| Unpriced thinking tokens | Gemini 3 thinks on every call and bills it as output | now counted however the vendor reports it (`billedOutput`); the first live eval measures how much |

## Each change, before and after (kept only when better)

| Change | Before | After | Kept |
|---|---|---|---|
| Model prices re-read from the vendors | Gemini 3.8 Flash recorded at half its list price; Sonnet 5.5 cache reads at twice theirs | recorded at what the vendors bill, with 2027's price change applied on its day | yes: the allowance and margin views were wrong |
| Thinking billed as output | a vendor reporting thinking apart from `completion_tokens` went unpriced | counted however it's reported | yes |
| The $50 store ceiling | store plan AI capped at $25, saver from $15, no total-cost line | $44 of AI (saver from $29), $50 all in, tested against `src/economics.ts` | yes: the founder's rule |
| Never stopped mid-task | a run that crossed the allowance part way through a filing stopped there | finishes in saver mode, within its $1.50 task cap | yes |
| Margin watch and team-time alert | no alert on AI against revenue or on a filing's team time | a staff task for each, once | yes |
| Filing playbooks | 7 model rounds, 5 tool calls, $0.025 a filing (one store, one question) | 4 rounds, 2 calls, $0.018; three stores in 2 calls instead of 13 | yes |
| Field validators | an EIN with a prefix the IRS doesn't assign, an ITIN on the EIN line, a P.O. box as the premises passed the check | refused or questioned before approval | yes |
| Edge-case fixes | food trucks got a restaurant's permits; a county-only address lost the county; deadlines counted from UTC | each fixed, each with a test | yes |
| Quality loops | rules re-checked only by age (90 days), no grading of real runs, no mutation testing | nightly sweep, 20% online grading, 459 mutations, a triage queue | yes: the first sweep found two real changes |
| A separate chat limit | | | no: the allowance, saver mode and rate limits already hold it (below) |

## What was checked and left alone

- **Cheap-model routing for the main loop.** Measured again at today's prices: with its cache hitting, Gemini 3.8 Flash
  costs about a third of Sonnet 5.5 on these journeys in 2026 and two thirds to three quarters in 2027, and with no
  cache hit it costs as much as Sonnet or more (a new license: $0.042 against $0.037). The earlier finding stands: routing a loop's calls to a cheaper model breaks the
  per-model cache, and the saving goes. Saver mode (Flash then Haiku from the soft line) stays as it is.
- **A separate chat fair-use limit.** At a measured $0.012 a chat turn (about $0.05 on the dearest route), the $44
  allowance is about 800 turns a store a month on the dearest route; saver mode, the per-person limits (15 tasks an
  hour, 80 a day) and the daily throttle ($10 a workspace, or 5x the median) already are the fair-use policy. A fourth
  limit would only refuse customers who are still far inside the ceiling.
- **Haiku 5.5** lists at $0.10 and $0.50 a million, a tenth of Haiku 4.5, the Anthropic fallback of the cheap roles.
  Its quality on Odelia's work isn't measured; `AGENT_MODEL_FAST` switches it on after the live eval has run on it.
- **A shared cache of agency rule lookups.** The registry is that cache: every form, fee, rule and proof is code, read
  once and shared by every workspace, and the plan preview uses no model. Web research runs inside Anthropic's own
  tools, whose results Placetta never sees separately, so there is nothing more to share. The sweeper keeps the
  registry fresh instead (`docs/QUALITY.md`).
- **The portal filer's model cost** is not recorded in `ai_events` (the worker has its own key). At about $0.004 a step
  and 80 steps at most, a filing costs at most $0.33; recording it needs a column the filer's role may write, which is
  left for when portal filing is switched on.
