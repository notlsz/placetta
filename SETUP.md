# Launch checklist

## Turn on online filing (Odelia submits on agency websites)

About fifteen minutes, and $0 a month to start: Render's free plan runs the worker, Steel's free plan runs its browser.
Afterwards Odelia files on agency websites herself; the owner only approves, signs, pays an agency fee, or solves a
CAPTCHA in the live browser she opens for them.

The free plan sleeps after 15 minutes with nothing to do. When a filing is queued for an agency's website, Supabase pings
the worker (`FILER_URL`, with `FILER_SECRET`), it wakes in about a minute, files, and sleeps again. If it doesn't wake
within 3 minutes (`FILER_WAKE_SECONDS`), the filing goes another way the agency takes, or to the owner with the packet.

0. **A shared secret.** Make one long random value, for example `openssl rand -hex 32`. If Supabase already has a
   `FILER_SECRET` (Placetta's email sending uses it), use that one instead. It goes in both Render and Supabase.
1. **Steel**: app.steel.dev, sign up (the free plan, no card), **API Keys**, copy the key. CAPTCHA solving stays off:
   Placetta never asks Steel to solve one.
2. **Render**: dashboard.render.com, **New**, **Blueprint**, pick this repository. Render reads `render.yaml` (plan
   `free`, `BROWSER_PROVIDER=browserbase,steel`: Steel until Browserbase's two keys are added) and asks for four values
   (and Browserbase's two, which may stay empty):
   - `SUPABASE_SERVICE_ROLE_KEY`: Supabase, Project Settings, API keys, the `service_role` secret key.
   - `ANTHROPIC_API_KEY`: console.anthropic.com, Settings, API keys, Create key (starts `sk-ant-`). Add a second
     vendor's key afterwards so a spend limit doesn't stop filings (Odelia's models, below).
   - `STEEL_API_KEY`: the key from step 1.
   - `FILER_SECRET`: the value from step 0.

   Press **Apply**. When it's live, copy the service's address from the top of placetta-filer
   (`https://placetta-filer-….onrender.com`).

   So every worker change goes live by itself once CI passes: placetta-filer, **Settings**, **Deploy Hook**, copy the
   URL. In GitHub, **Settings**, **Secrets and variables**, **Actions**, **New repository secret**, name
   `RENDER_FILER_DEPLOY_HOOK`, paste it. Then **Actions**, **Deploy filer**, **Run workflow**, once, to bring the worker up
   to date. From then on `.github/workflows/deploy-filer.yml` runs each time CI passes on main, deploys that version when it
   changes the worker, and is green only once the worker itself says it runs it (`commit` in its /healthz). Until the secret
   is there, press **Manual Deploy**, **Deploy latest commit** in Render after a change to the worker: nothing else deploys it.
3. **Supabase**: Edge Functions, Secrets (https://supabase.com/dashboard/project/esquxzcfsylffuijvzec/functions/secrets).
   Add:
   - `FILER_URL` = the Render address from step 2
   - `FILER_SECRET` = the value from step 0 (skip if it was already there)
   - `FILER_CHANNELS` = `email,fax,mail,portal`
   - `FILER_AGENCIES` = `portal` (if it already lists form ids, add `,portal` to the end): every agency website on,
     including ones added later; email, fax and mail stay per form.

The database part is two migrations, `supabase/migrations/20261102090000_filer_heartbeat.sql` and
`20261102090300_filer_wake.sql`, run like the others (Database, below). To check: open the Render address with
`/healthz` on the end (`"ok": true`, `"browser": "steel"`, `"wake_on_demand": true`, a recent `"heartbeat"`), or in
Render, placetta-filer, Shell, run `npm run check`. In the app, Settings, Agency logins says **Online filing is live**
while it's awake and **Online filing is asleep and wakes on demand** while it sleeps. If a key is missing, the deploy
shows as failed and `/healthz` names the key and where to get it; the worker takes no filing until it's set.
`FILER_ENABLED` is no longer needed in Supabase: filings queue for the worker only while it's running or asleep and
wakeable (set it to `0` to switch websites off).

**Switching later is one setting each.** The worker is a plain Docker container (`worker/filer/Dockerfile`), the same
everywhere.

| To | Change |
| --- | --- |
| Browserbase first, Steel behind it | Render, Environment: add `BROWSERBASE_API_KEY` and `BROWSERBASE_PROJECT_ID` (`BROWSER_PROVIDER` is already `browserbase,steel`) |
| Always on, more memory | `render.yaml`: `plan: standard` (2 GB, about $25 a month). `FILER_URL` can stay; it isn't needed |
| Chromium inside the container | `BROWSER_PROVIDER=local` (needs `plan: standard`; 512 MB is too small for Chromium) |
| Cloud Run (or Fly, or any host) | Build `worker/filer/Dockerfile` from the repo root, set the same variables plus `FILER_PUBLIC_URL` (its https address), and point the Supabase secret `FILER_URL` at it. On Cloud Run, deploy with `--no-cpu-throttling` (the worker files between requests) and one max instance; with zero min instances it wakes on the ping like Render free |

Still guarded: the owner approves every filing; each form's first 10 stop at the agency's review page for the team;
CAPTCHAs, codes, SSNs and fees go to a person, never to a solver (Steel's and Browserbase's CAPTCHA solving are switched
off when each session is made); every run gets a new, empty remote browser that is released when it ends; no account is
ever created; only the destination's own hosts are opened; page text is data. On a hand-back the owner gets the browser
provider's live view; a CAPTCHA for the Placetta team always opens the worker's own view, with the owner's lines covered
(no picture at all if it can't be covered). `/wake` takes only `FILER_SECRET` and at most 12 wakes a minute. Optional:
with `BROWSER_PROVIDER=local`, `BROWSERBASE_API_KEY` and `BROWSERBASE_PROJECT_ID` send only the few agency sites that
refuse a cloud server (EDD, bizfile Online, MassTaxConnect, sanjoseca.gov) to Browserbase; `FILER_DB_KEY` per
`docs/soc2/runbooks/filer-least-privilege.md`.

**Fewer sign-ins and fewer CAPTCHAs, none solved.** After a run signs in with the business's saved login, the portal's
own cookies and local storage (its hosts only) are kept in Vault for that workspace and host, so the next run starts
signed in (`agency_sessions`; ends with the portal's session or 30 days, a refused sign-in, a changed or removed login,
or the workspace). Every CAPTCHA or identity check a run meets is logged by host (`portal_challenges`). On a portal that
shows CAPTCHAs, the owner chooses once per agency: they do it (one tap on the phone), the Placetta team does it, or it
goes another way the agency takes (`captcha_preferences`); a CAPTCHA mid-run pauses with the page open and nothing sent
until they answer, and parks for the team if nobody does. ID.me and Login.gov stay the owner's own, always.

## Odelia's models: a second vendor so one spend limit doesn't stop her

On 2026-10-28 production stopped with Anthropic's "You have reached your specified API usage limits". With a second
vendor's key, the next model answers that step instead, on the server (`supabase/functions/_shared/llm.ts`) and in the
portal worker (`worker/filer/src/llm.ts`). A model call has no side effects, so asking the next one never acts twice;
the worker's guards (approved values only, the review-page check, the final submit) apply to whichever model chose.

| Key | Where | Who gets it |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | console.anthropic.com, Settings, API keys (starts `sk-ant-`). The spend limit you set in the Console is what stopped production | Claude Sonnet 5.5, first by default |
| `GEMINI_API_KEY` with `GEMINI_PAID=1` | Google AI Studio, API keys, on a Google Cloud project with billing on. Without `GEMINI_PAID=1` it gets nothing of a customer's (Google's free tier may use prompts) | Gemini 3.8 Flash, native API with function calling |
| `GEMINI_FREE_SYNTHETIC=1` (optional) | Lets a free-tier `GEMINI_API_KEY` (no `GEMINI_PAID`) run rehearsals: filings on a synthetic workspace (`workspaces.synthetic`, the production probe or a test, set by the service role only). Never a real customer's filing. With only a free key, the worker starts and every customer filing waits for the team | Rehearsals only |
| `OPENROUTER_API_KEY` | openrouter.ai, Keys (starts `sk-or-`). Add credit | Claude Sonnet 5.5 through hosts other than our Anthropic account, or any model you name; always with `data_collection: deny` |
| `MUSE_API_KEY` | dev.meta.ai, API keys (US only, public preview; Meta's docs call it `MODEL_API_KEY`) | Meta's Muse Spark 1.3, never a `-contributor` model (Meta trains on those), never files |
| `GROQ_API_KEY` | console.groq.com, API Keys (starts `gsk_`). Free tier | `openai/gpt-oss-120b` (`GROQ_MODEL` to change). Rehearsals only until `GROQ_PAID=1` |
| `MISTRAL_API_KEY` | console.mistral.ai, API Keys. Free Experiment tier | `mistral-large-latest` (`MISTRAL_MODEL`). Rehearsals only until `MISTRAL_PAID=1` |
| `NVIDIA_API_KEY` with `NVIDIA_MODEL` | build.nvidia.com, a model's page, Get API Key (starts `nvapi-`); `NVIDIA_MODEL` = that model's id, which must take tools | Rehearsals only until `NVIDIA_PAID=1` |
| An OpenRouter model ending in `:free` | Named in `FILER_MODELS`, for example `openrouter:meta-llama/llama-3.3-70b-instruct:free` | Always rehearsals only: the free hosts keep prompts |
| `FREE_MODELS_SYNTHETIC=1` | Lets every free tier above (and Gemini's) run rehearsals on synthetic workspaces. Never a real customer's filing | Rehearsals only |

Set each in **both** places that use models: Supabase, Edge Functions, Secrets (the server) and Render, placetta-filer,
Environment (the worker). Any one key runs the worker; with only one, `/healthz` and `npm run check` warn that there's
no failover, and `npm run check` asks every model one tool question so a refused key or spent limit shows before a
filing does.

The order is one setting, `provider:model` separated by commas (a bare provider takes its default model):

- `ODELIA_MODELS`: both places. On the server it replaces every role's route that has no `AGENT_ROUTE_<ROLE>` of its
  own (Anthropic is still added at the end). Example: `anthropic:claude-sonnet-5-5,gemini:gemini-3.8-flash,openrouter:anthropic/claude-sonnet-5.5,muse:muse-spark-1.3`.
- `FILER_MODELS`: the worker only, wins over `ODELIA_MODELS` there. Unset, the worker's order is Anthropic, Gemini,
  OpenRouter, Muse, each used only when its key is set. `FILER_MODEL` still names the Claude model.
- `FILER_MODEL_COOLDOWN_S`: how long a vendor that hit a limit, refused its key or was down sits out before the worker
  tries it first again (default 120). The log says which model answered each time it changes; never a key.
- `MUSE_BASE_URL`: only if Meta moves the API (default `https://api.meta.ai/v1`).

### The cascade: the cheapest model that is right for each step (2026-10-28)

Migration `20261105090800_filer_ai_cost.sql` first (Database, below). Then, all optional:

| Setting | Where | What it does |
| --- | --- | --- |
| `BROWSERBASE_API_KEY`, `BROWSERBASE_PROJECT_ID` | Render | browserbase.com, Developer plan ($20 a month: 100 browser hours, 6-hour sessions, recording off). With them, `BROWSER_PROVIDER=browserbase,steel` (render.yaml's value) runs every filing on Browserbase and falls back to Steel when Browserbase refuses a session; without them Browserbase is skipped |
| `BROWSER_PROVIDER` | Render | An order, for example `browserbase,steel,local`. A provider that refuses a session (quota, 4xx, 5xx, failed connection) passes the run to the next. A person in California who hasn't opted in is never on a recorded session: Browserbase with recording off, or local |
| `BROWSERBASE_VERIFIED=1` | Render | Browserbase's Verified browsers (Scale plan only): fewer bot checks. Web Bot Auth (Cloudflare signed agents) is switched on for the account by Browserbase on request (browserbase.com/contact-web-bot-auth); there's no per-session option. Nothing ever solves a CAPTCHA |
| `FILER_MODEL_FAST` | Render | Routine filing steps. Default `anthropic:claude-haiku-5-5` |
| `FILER_MODEL_STRONG` | Render | The agency's review page, the final submit, deficiency and status pages, CAPTCHA or identity pages, and any page the fast model got wrong. Default `anthropic:claude-opus-5-5`. Each tier fails over through `FILER_MODELS` (else Gemini, OpenRouter, Muse) |
| `FILER_ADVISOR=0`, `FILER_ADVISOR_MAX` | Render | The fast model consults Opus as its advisor (Anthropic's advisor tool, beta) at most `FILER_ADVISOR_MAX` times a run (default 3); `0` turns it off |
| `ODELIA_ADVISOR=0`, `ODELIA_ADVISOR_MAX` | Supabase | The same in Odelia's own loop: Sonnet consults Opus, at most 4 times a run by default |
| `ODELIA_FAST_MODE=1` | Supabase | Opus 5.5 fast mode (2x the price, up to 2.5x the speed) only while a person waits on an Opus answer in chat. Off by default; a 429 falls back to standard speed |
| `ODELIA_BATCH=1` | Supabase | Work nobody waits on goes through Anthropic's Message Batches API at half price, with a deadline after which it's asked the normal way (`_shared/batch.ts`; the monitor polls). `LIVE_EVAL_BATCH=1` scores the live eval that way too |

The server's roles: Opus 5.5 for the review before a filing goes out, deficiency answers and appeals (and deep
research); Sonnet 5.5 for chat and plan drafting; Haiku 5.5 for classification, routing, status reading and summaries.
Each keeps its failover. Every portal run's AI is in `filer_runs` (tier, model, tokens, price for each call) and per
filing in `filer_run_costs`, staff only.

With `AI_ZDR_REQUIRED=1`, the advisor and the Batches API run only when `AI_ZDR_PROVIDERS` lists `anthropic:advisor` and
`anthropic:batch` (a batch is stored up to 29 days).

Zero data retention (`AI_ZDR_REQUIRED=1`): only vendors and models on `AI_ZDR_PROVIDERS` get a call, on both sides.
Anthropic offers ZDR by arrangement with its sales team; the Gemini API has no ZDR by default (Google points to Vertex
AI); OpenRouter keeps no prompts itself and, when ZDR is required, the worker asks it for zero-retention hosts only;
Meta Model API states no ZDR. List a vendor only once it has confirmed ZDR for Placetta's account in writing
(`supabase/functions/_shared/zdr.ts`).

Placetta runs on the Supabase project **Placetta** (`esquxzcfsylffuijvzec`). The database, security rules and server functions are built and tested; going live means bringing the project up to date, adding your keys, configuring sign-in and hosting the app. One command does nearly all of it.

## Go live: the four things only the owner can do

Everything else is built and deployed. These need your accounts, so no one else can do them for you.

1. **Odelia's model key.** console.anthropic.com, API keys, create a key. Then Supabase, Edge Functions, Secrets
   (https://supabase.com/dashboard/project/esquxzcfsylffuijvzec/functions/secrets): add `ANTHROPIC_API_KEY`. Odelia
   answers on the web, by text and by phone as soon as it's saved. `npm run selftest` checks it.
2. **Payments.** Stripe, Developers, API keys: copy the live secret key. Add it in the same Secrets page as
   `STRIPE_SECRET_KEY`. The prices are found by lookup key (they are never made by the code; see "Stripe" below). The
   webhook is made by the code: on the monitor's next daily run, or at once when a staff member presses Check now
   under Billing health in the queue; its signing secret goes to `stripe_config`. Check that Billing health says OK
   before switching payments on: `update public.app_settings set payments_on = true;` (until then everyone has early
   access, free).
3. **The portal worker.** See "Turn on online filing" at the top: a free Steel key, a Render Blueprint (free plan)
   with four pasted values, then `FILER_URL`, `FILER_SECRET`, `FILER_CHANNELS` and `FILER_AGENCIES` in the Supabase
   secrets.
4. **Texts and calls.** iMessage first: start Linq's trial (linqapp.com) and run `npm run launch`; texts work the
   same day, no carrier registration. Telnyx for calls and as the SMS fallback: buy a number and register the 10DLC
   brand and campaign (it needs your EIN and takes a few days). See "Odelia on iMessage (Linq)" and "Text and call
   Odelia (Telnyx)" below.

## Autopilot (filing without a tap)

An owner signs one standing authorization in Settings, Odelia (scope, fee caps, 12 months, off in one tap), and every
filing inside it that passes every automated check is filed without asking (`src/autopilot.ts`, migration
`20261103090000_autopilot.sql`). It ships with the Filing Authorization's Autopilot section (version 2026-10-27, now 2026-10-28, in
`src/legal.ts`): **counsel reviews that section before the migration is applied**, as with every version.

What stays with a person, by design: a declaration under penalty of perjury (or any certification) on a form, a
handwritten signature, an agency that takes a form only from the business itself, CAPTCHAs and identity checks, the
owner's own agency logins, and paying agency fees. The adopted signature is placed without a tap only on forms listed in
`PLAIN` in `src/forms/esign.ts`, each with the agency page that shows its signature swears to nothing; the list starts
empty, so until someone reads and cites one, every e-signature form is one tap ("Sign") for the owner.

Zero-touch fees are built behind a flag that is off: see "Stripe Issuing" below.

## Placetta as your agent ("Sign once, 2 minutes")

With Autopilot, an owner signs one packet in one sitting (Settings, Odelia, "Sign once"): Placetta's own agent
authorization, each agency's own authorization form (San José's Section C, the SS-4's third party designee line), and
every owner signature whose facts are already known. Afterwards Placetta acts as the business's named agent wherever the
agency allows it, cited per form in `src/forms/agentAuthority.ts` (`agentOk`, the agency page or statute, the day read).
Code: `src/agentPacket.ts`, `src/SignOnce.tsx`, migration `20261103090100_agent_authority.sql` (the packet, the
append-only `agent_acts` log, `agent_act_ok` on every insert and submit, revoking with Autopilot). It ships with the
Filing Authorization's "Placetta as your agent" section (version 2026-10-28): **counsel reviews it before the migration
is applied.**

San José milk tea opening (8 filings), counted in `scripts/agent-authority-test.ts`: 23 owner touches before Autopilot,
16 with it; with the packet, 4 at signup in one session (2 e-signatures, 2 by hand) and 3 during the process (4 with
cards off, plus 2 county bills forwarded to accounts payable). What stays the owner's by law: the SS-4 signature
(signed at signup) and the DE 1 declaration (signed after the first payroll). The other two during-process touches go
if the agencies answer yes to the questions below.

### Agent of record (once)

Name the Placetta employee who acts as agent. Never Odelia: a declaration is a person's act. Until it's set, no packet
that names an agent can be signed.

```sql
update public.app_settings set agent_of_record = '{"name":"<full name>","title":"Filing agent","phone":"<phone>","fax":"<fax>","email":"<email>"}';
```

That person is the IRS third party designee on line 18 of each SS-4 (answers the IRS's questions and receives the EIN;
the authority ends when the EIN is released, https://www.irs.gov/instructions/iss4; the designee's fax must not be the
business's), signs San José building applications as authorized agent when the business's licensed contractor doesn't,
and works the team queue's "Send as the business's agent" tasks (the dispatcher puts filings marked as agent there).

### Accounts the founder creates once (Odelia never creates one)

| Agency | Account, in Placetta's name | What it replaces | Source |
|---|---|---|---|
| California EDD | e-Services for Business, "Other Enrollment" as an employer representative / payroll agent | the owner's EDD login; Placetta holds the payroll tax account after the DE 1 is in | https://edd.ca.gov/en/payroll_taxes/Enroll_Employer_Representative_Payroll_Agent_e-Services_Business |
| City of San José | an authorized agent's account on SJePlans and SJPermits.org | the owner's sjpermits.org login for plan-review building permits | https://www.sanjoseca.gov/businesses/development-services-permit-center/start-your-project/who-can-apply-for-a-permit |
| California Secretary of State | bizfile Online; for a Statement of Information the business grants it Full Access with its entity PIN | the owner's bizfile login (not in the San José plan) | bizfileonline.sos.ca.gov (confirm the Full Access steps there) |
| IRS | none for the SS-4 (faxed, designee). Only if Placetta later needs tax transcripts: an IRS account for "Submit Forms 2848 and 8821 Online". Form 2848 can't name Placetta (individuals eligible to practice only) | nothing in an opening | https://www.irs.gov/instructions/i8821, https://www.irs.gov/instructions/i2848 |

SJPermits.org's simple permits (the sign permit among them) take only a licensed contractor or the property owner as
applicant, so the business's sign contractor applies there; Odelia sends them the packet.

### The business's own accounts (Odelia gets the login)

The table above is Placetta's own accounts. A business's own account on an agency site, where the business has no
saved login, Odelia makes for it (`worker/filer/src/account.ts`): its email is the business's inbox at Placetta
(`odelia+<token>@in.placetta.com`), the password is new and goes straight into the vault, the agency's verification
email is read from that inbox, and the login is saved for every later filing and status check. Which sites allow it is
`supabase/functions/file/accounts.ts` (business, an owner's own ID.me or Login.gov identity, or not read yet: the team
gets a task). `docs/FILING_COVERAGE.md`, Portal logins, has the counts. To switch it on:

1. Run `20261105090000_agent_accounts.sql`, and deploy `file`, `odelia-mail`, `odelia-sms` and the worker.
2. SES inbound (Email with Amazon SES, step 5): make the rule's recipient condition the domain `in.placetta.com`, not
   only `odelia@in.placetta.com`, so the plus addresses reach `odelia-mail`.
3. COUNSEL REVIEW REQUIRED: the agent section of the Filing Authorization must say Placetta may make and hold the
   business's accounts on agency sites and accept their terms of use for it. Then, in Supabase SQL:
   `update public.app_settings set agent_accounts_on = true;` Until then nothing changes: the owner is asked as before.
4. Optional, in Render (placetta-filer): `ODELIA_NUMBER` (the owner forwards a texted code there in one tap) and
   `FILER_ACCOUNT_MAIL_MINUTES` (default 10).

A terms box is ticked only while the agent packet is live and account making is on; each acceptance (the page, its
heading, the time) is in `portal_accounts.terms`, `agent_acts` and the audit trail. A CAPTCHA on a sign-up goes to the
team as always. A code sent to the owner's phone is their one tap.

### Questions for the agencies (each yes removes a touch)

- Santa Clara County DEH (dehplancheck@deh.sccgov.org): may an authorized agent sign the plan check application's
  "Applicant Signature" line? Is a health permit certification signed at signup accepted, unchanged, months later?
- San José Finance, Business Tax: may a preparer register a business for its Business Tax Certificate, and on which site?
- San José Permit Center: is Section C signed at signup accepted with the application filed later (the alternative is a
  notarized letter dated within 12 months)?

Record each answer in `src/forms/agentAuthority.ts` (the row's `agentOk`, `owner` and `confirm`), with the page or the
email as its citation.

## Law watch (rule changes, checked by the team before owners hear)

The monitor reads the Federal Register's own feeds of rules and proposed rules for FDA, TTB and CBP each day
(`src/lawWatch.ts`). New items, the nightly sweep's "quoted words gone from the agency's page" findings, and anything
Odelia's weekly check finds for one business all wait in the team's queue (the Quality tab, "Rule changes"). Nothing
reaches an owner until someone on the team reads the official source, writes the headline and what changes in English
and Chinese, and approves. Each affected business then gets one Update the next morning, by the channel the owner chose.

1. Run `20261105091000_rule_alerts.sql` and deploy `monitor` and `agent-run`.
2. Someone on the team checks the queue on business days. Until the migration is applied, Odelia's weekly findings go
   to owners directly, as before.
3. Optional, Supabase secrets:
   - `LAW_WATCH=off` stops reading the feeds and sending approved changes.
   - `RULE_FEEDS`: more official feeds as JSON, for example a state register's RSS once you've confirmed it is the
     state's own: `[{"id":"tx-register","agency":"Texas Register","url":"https://…gov/…","jurisdiction":"US-TX","forms":[]}]`.
     Only https feeds on a `.gov` host are read. No state register feed is built in: none with a current official RSS
     was confirmed on 2026-10-28 (California OAL's feed answers, but its last post is from 2024).

## Carry to approval (after submission, nobody touches it)

Migration `20261105090300_carry_to_approval.sql`; code in `supabase/functions/_shared/carry.ts` (the decisions),
`_shared/carry_run.ts` (the moves), `monitor/carry.ts`, `odelia-mail/agency.ts` and `worker/filer/src/status.ts`.
Deploy `monitor`, `odelia-mail` and the portal worker. What it does:

- Portal status checks: a submitted portal filing with a saved login is queued each weekday inside the portal's hours
  (7:00 to 19:00 in the store's time zone); the worker signs in with the saved login, the model reads the status page,
  and the confirmation number it read must be the filing's receipt number and on the page, or nothing is decided. An
  issued license's PDF is downloaded into the filing's receipts. A CAPTCHA or code ends the check; nobody solves it.
- Agency mail to `ODELIA_EMAIL`, or to a workspace's own address (`odelia+w<first 12 hex of its id>@...`), from a
  verified sender: matched by thread, confirmation number (from the agency's domain or any .gov) or the agency's domain
  when only one filing is open with it; classified; acted on. Unsure ones go to the team to confirm.
- A deficiency or request for information the workspace answers goes back by email as the business's agent, only under
  a live agent packet covering that form and agency (checked when written and again when it leaves), after
  `SEND_HOLD_MINUTES` with Undo on the filing's timeline. Otherwise a draft for one tap, or one plain question.
- Past the agency's published time with nothing moving for a week: an email to the agency's inbox as agent, then five
  days later an agency call (Odelia says she's an AI first; needs the voice setup above), at most every 14 days each.
- A denial: the appeal is drafted to the owner's approval card with its last day; the owner's tap is always required.
- Inspections: an email booking or a new time (`inspection_booking reschedule`) is sent as agent; a phone one goes to the
  team; a confirmation in the agency's mail lands on Deadlines (and the calendar feed); photos the owner sends are checked
  against the inspector's checklist. Someone from the business still has to be there in person.
- Approved: "Your license is approved" on the filing, the PDF one tap away, and the renewal on Deadlines from the
  agency's own expiry date (or its published cycle).

Secrets (all optional; defaults shown): `CARRY=off` turns it all off; `CARRY_CHASES_PER_DAY` (20);
`PORTAL_STATUS_EVERY_HOURS` (24); `PORTAL_STATUS_PER_HOST_HOUR` (6). On the worker (Render): `FILER_STATUS_CHECKS=0`
turns its status checks off. The per-minute send (pg_cron `placetta-agency-outbox`) calls `monitor` with
`{"action":"outbox"}`.

## Stripe Issuing (zero-touch agency fees, off until approved)

Odelia pays the agency's fee herself, so the owner isn't handed the browser at the payment step. Off until Stripe
approves Placetta for Issuing: `STRIPE_ISSUING_ON` (Supabase secret and the portal worker's Render environment) and
`app_settings.issuing_on`, all off. With them off everything behaves as before: every fee goes to a person.

The pattern is Stripe's "Issuing for agents" browser checkout (https://docs.stripe.com/issuing/agents), the way Ramp
and Brex give software a scoped card: one single-use virtual card per filing, made at the moment it's needed.

- **Authority.** Only a filing with fee authority: the owner's live Autopilot grant (within its per-filing and monthly
  caps, `autopilot_spend_ok`), or an owner's explicit approval of this fee (Spend's approval, a purchase for the
  filing). Nothing else ever gets a card.
- **The card** (`supabase/functions/_shared/issuing.ts`): the registry's fee plus a small margin for an agency's card
  surcharge (3%, at least $2, at most $25), never above the Autopilot cap or the approved amount; single-use
  (`lifecycle_controls[cancel_after][payment_count]=1`), government merchant categories only (9399, 9311, 9211, 9222,
  or a destination's own list), lapsing after 24 hours (Stripe sets a virtual card's printed expiry itself, so the lapse
  is the real-time decision's and the monitor's sweep, which cancels and refunds an unused card).
- **Funding.** The business's card on file is charged the card's limit first (a PaymentIntent, off-session,
  idempotent), then the card draws on Placetta's Issuing balance, which the founder keeps funded. Stripe funds an
  Issuing balance only from a bank top-up (`POST /v1/topups` with `destination_balance=issuing`, up to 5 business days
  in the US) or a transfer from the Stripe payments balance (Dashboard, Balances, Add funds; instant in the US but only
  from available funds). The customer charges land in the payments balance as pending for a couple of days, so the
  Issuing balance is a float the charges refill; keep it above a few days of fees and turn on Stripe's low-balance
  alert. The unspent part of the charge is refunded when the agency's charge settles.
- **The worker** (`worker/filer/src/card.ts`, `run.ts`): at the payment page (a playbook's `pay` page, or card lines the
  model's page shows) it asks the server whether the fee is authorized and up to how much (`spend` `filer_fee`, with the
  run's own token, live for that one filing). If yes, the model fills the card with `fill_card {selector, which}` and
  never sees a value; the card is fetched at that moment (`filer_card`) into the run's memory. The value never reaches
  a log, a trace, a team task, a recorded skill or the model's prompt (all redacted; tested in
  `worker/filer/test/card.test.ts`), screenshots mask the card lines, the page is scrubbed before its confirmation is
  kept, and the lines are emptied before any hand-back. Steel records every session, so a Steel session never gets a
  card: with `BROWSER_PROVIDER=steel` fees still go to the owner. Use local Chromium (plan standard) or Browserbase
  (sessions are made with recording off while `STRIPE_ISSUING_ON` is set).
- **Receipt and reconciliation.** The agency's confirmation (screenshot and PDF) is attached to the purchase with the
  amount it shows (`filer_card_done`); `issuing_authorization.created` records the authorization and freezes the card;
  `issuing_transaction.created` marks it paid, refunds the unspent charge and closes the card; any mismatch (over the
  authorization, the receipt's amount off by more than $1, a merchant outside the list) becomes a `fee_mismatch` team
  task. A pay button pressed with no confirmation afterwards freezes the card and makes a `fee_check` task.
- **Checks.** An agency that takes the fee with a mailed form (`payment: "with_filing"`) gets a Lob check
  (`POST /v1/checks`) drawn on Placetta's bank account in Lob, made out to the destination's `payTo` (or its mailing
  name), the exact registry fee, with the filled form attached in the same envelope, under the same authority and cap,
  the business's card charged first. Lob mails checks first class only (no certified mail), and doesn't report when a
  check is cashed: reconcile cashed checks from the bank statement. Lob's check proof prints Placetta's account and
  routing numbers, so it is never saved to the business's Documents; Placetta's own receipt PDF is. Fees on email and
  fax stay with the team.
- **Link.** Stripe's Link agent wallet (Instinct's pattern: a spend request the person approves, then a one-time card)
  is consumer-only today (US and Canadian customers, the customer's own Link login), so it isn't built here.

What only the founder can do:

1. Test mode now: Stripe Dashboard, Issuing, **Get started** (US accounts get test access at once). Everything above runs
   in test mode with test cards.
2. **Apply for live Issuing**: dashboard.stripe.com/issuing/overview, the "Cards for your own business" use case
   (Placetta's own virtual cards, paying government fees for customers who authorize it, recharged to the customer). If
   Stripe says this is spending on customers' behalf, it will ask for "Cards for your platform" (Issuing with Connect:
   each business its own connected account, cardholder and Issuing balance), which is a sales conversation
   (stripe.com/contact/embedded-finance) and a rebuild of the funding step. Stripe publishes no review timeline
   (https://support.stripe.com/questions/how-to-apply-for-issuing).
3. Ask Stripe in the application whether retrieving a live card's full number through the API (to type it on an
   agency's checkout) needs a PCI DSS attestation from Placetta; expect it to.
4. Counsel, before switching on: whether charging the customer and paying the agency (by card or check) is money
   transmission needing a license in California, and the Terms and Filing Authorization "Fees" lines (today they say
   Placetta never types a card or bank number and doesn't pay fees). Then a new terms version.
5. Fund the Issuing balance (an authorization with too little balance is declined before it reaches Placetta).
6. Create one company cardholder for Placetta with its billing address (agencies check the ZIP); set
   `STRIPE_ISSUING_CARDHOLDER` to its id.
7. Issuing settings: set the real-time authorization endpoint to the `stripe-webhook` function's URL and save its signing
   secret as `STRIPE_ISSUING_AUTH_SECRET` (Stripe waits 2 seconds, then uses its timeout setting: set that to decline).
8. Secrets: `STRIPE_ISSUING_ON=1` in Supabase and in Render (placetta-filer, Environment), apply
   `20261105090100_issuing_cards.sql`, then `update public.app_settings set issuing_on = true;`. The next Billing
   health check adds `issuing_authorization.created` and `issuing_transaction.created` to the webhook. (The older
   `STRIPE_ISSUING=on` still works.)
9. Checks (optional): add and verify Placetta's bank account in Lob (micro-deposits, a signatory), then set
   `LOB_CHECK_BANK_ACCOUNT` to its `bank_...` id.
10. Bill forwarding: `RESEND_API_KEY` and `BILLS_FROM` (or point it at the SES sender once that lands).

## The fast way: one command

Unzip `placetta-source.zip`, then in that folder:

```bash
npm install
npm run launch
```

It asks for (typing is hidden, nothing is saved):

| It asks for | Where to get it |
| --- | --- |
| Supabase access token | supabase.com/dashboard/account/tokens |
| App address | Your domain, e.g. `https://app.placetta.com`, or let it deploy to Netlify and use that address |
| Anthropic API key | console.anthropic.com. Turn on web search for the org there too. |
| Azure Speech key and region | Azure portal, Speech service, free tier F0 |
| Stripe secret key | dashboard.stripe.com. Use `sk_test_` first, `sk_live_` when the test filing works. |
| Resend API key and sender | resend.com: add your domain, create a key. Sign-in emails need it. |
| Google and Microsoft sign-in (optional) | See "Sign in with Google or Microsoft" below |
| Telnyx, for texting and calling Odelia (optional) | See "Text and call Odelia" below. It can create the AI Assistant for you. |
| Linq, for Odelia on iMessage (optional) | See "Odelia on iMessage (Linq)" below. It subscribes the webhook and can forward calls for you. |
| Your team's emails | Whoever works the filing queue |

Then it:

1. Brings the database up to date (teams, roles, two-step sign-in, security fixes, production indexes).
2. Deploys every server function, including the new `team` function for invites.
3. Creates the Stripe prices and webhook.
4. Sets every server secret.
5. Sets sign-in: your app address and redirect URLs, the email sender, branded code emails, Google and Microsoft, two-step sign-in.
6. Builds the app and offers to deploy it to Netlify.
7. Adds your team and checks every function.

Left for you after that: turn on the Stripe customer portal, and have each teammate sign in and turn on two-step sign-in (Settings, Security). The filing queue stays locked until they do.

## Accounts and security, as shipped

- **Sign-in**: email code or link, Google, or Microsoft. Each provider button shows only when it's turned on.
- **Two-step sign-in**: any user can turn it on with an authenticator app. Once on, the account reaches nothing until the code is entered. The Placetta team must use it: the queue, customer records and saved logins require it, in the database and in every server function.
- **Teams**: owners invite people by email as owners or members. Invites are accepted when that email signs in.
  - Owners: approve filings and payments, billing, integrations, saved logins, the team.
  - Members: logs, documents, the agent.
  - A workspace always keeps at least one owner. Every team change is in the audit trail.
- **Sessions**: sign out here or everywhere (Settings, Security).
- **Hosting headers** (`vercel.json`): a strict Content Security Policy for the app (scripts only from the app, data only to Supabase), a separate one for the website, no framing, HSTS, and long caching for hashed assets.

## Human check on sign-in (Cloudflare Turnstile, free)

Every way into Odelia's model credits, emails and text messages starts at Supabase Auth: a code by email or text, a
password sign-in, a new account, a reset link. Everything after that needs a signed-in person (and, with payments on,
a plan). So the check sits there: the app gets a Turnstile token (`src/cloud/human.ts`) and Supabase verifies it on
those calls. It's invisible for almost everyone; a small box appears at the bottom only when Cloudflare wants a click.
Text codes cost money per message, so this mostly stops scripts from running up the SMS bill.

It's off until both halves are set, and turning on only the app half changes nothing (the token is sent and ignored).
Do them in this order:

1. **Cloudflare** (free, no card): dash.cloudflare.com, **Turnstile**, **Add widget**. Name it Placetta, add the
   hostnames `placetta.com` and `www.placetta.com` (add `localhost` only on a separate test widget), widget mode
   **Managed**. Copy the **Site key** and the **Secret key**.
2. **Vercel**: Project placetta, Settings, Environment Variables, add `VITE_TURNSTILE_SITE_KEY` = the site key
   (Production), then redeploy. The site key is public by design; the app's security policy already allows
   `challenges.cloudflare.com` on `/app/`.
3. **Supabase**: Authentication, **Attack Protection** (shown as Bot and Abuse Protection on some dashboards), turn on
   **Enable CAPTCHA protection**, provider **Turnstile by Cloudflare**, paste the **secret key**, Save. From this moment
   Supabase refuses a sign-in, sign-up, code or reset without a valid token, so do it only after step 2 is live.

To undo, turn the Supabase toggle off; the app keeps working with or without the Vercel variable.

**Mainland China.** Turnstile isn't blocked there, but Cloudflare's script loads slowly and fails more often. The app
starts the check as soon as the sign-in screen opens (so it runs while the person types), waits up to 20 seconds, and
then sends the call anyway; if Supabase refuses it, the screen says in English and Chinese that the check didn't pass
and to try again or email support@placetta.com. Watch for that after turning it on. If people in China report it, turn
the Supabase toggle off: Supabase's own limits below still cap what a script can send.

**Supabase's own limits** (Authentication, Rate Limits), worth tightening whether or not the check is on: SMS sent per
hour, emails sent per hour, and sign-in and verification requests per IP. Low numbers are fine for real customers.

The landing page's plan-request form, text-to-start and the partners' embedded plan box don't use the check: none of
them spends model credits from a stranger, and each already has per-IP limits in the database
(`plan_requests_limit`, `text_start` limits, partner-api's limiter). Odelia's own endpoints all need a signed-in person.
`npm run test:human` checks the token on every auth call, a fresh one each time, none while it's off, and the refusal.

## Continue with Google, Microsoft or phone

Each button shows in the app by itself the moment its method is on in Supabase (Authentication, Sign In / Providers), and
signs in to the same paywall as an email does. `npm run check:signin` says which are on and whether Google and Microsoft
accept them. Google and Microsoft both send people back to `https://esquxzcfsylffuijvzec.supabase.co/auth/v1/callback`.

- **First, email**: turn on **Confirm email** (Email provider), with your own sender under SMTP Settings. While it's off, anyone
  can make an account on an address that isn't theirs, and take a team invite sent to it.
- **Google**: Google Cloud console, Google Auth Platform, Clients, Create client, type Web application. Add the address above as an
  authorized redirect URI. Paste the client ID and secret into Supabase, Google. Publish the app (Audience, Publish):
  basic profile and email need no review.
- **Microsoft**: Entra ID, App registrations, New registration, "Accounts in any organizational directory and personal
  Microsoft accounts". Add the address above as a Web redirect URI, and create a client secret. Under **Token configuration**
  add the optional ID token claims `email` and **`xms_edov`** (if it isn't in the list, add it in the manifest under
  `optionalClaims.idToken`): it says Microsoft checked the email, and without it someone who already has a Placetta
  account can't use Microsoft to get into it (`public.provider_link_guard`). Paste the application ID and secret into
  Supabase, Azure, with the tenant URL `https://login.microsoftonline.com/common`.
- **Phone**: a Twilio account with a Verify service. In Supabase, Phone: provider Twilio Verify, and paste the account SID,
  auth token and Verify service SID. Leave "Enable phone confirmations" on. In Twilio, Verify, Geo permissions, allow only the
  countries you sell in, which is what stops people running up a text bill, and turn on **CAPTCHA** in Supabase (above).

Microsoft can send email addresses it hasn't verified, so an account that only ever signed in with Microsoft never claims an
invite or team access by email. Invited people and the Placetta team sign in with an email code or Google the first time.
Someone who signs in by phone is asked for an email once, for renewal notices.

These are separate from the Gmail, Outlook and Drive integrations below, which use their own apps and scopes.

## By hand, if you'd rather

1. **Database**: in the SQL editor, run any file in `supabase/migrations` the project doesn't have yet (they're safe to run twice). To check them locally first: `scripts/test-db.sh` against any Postgres 15+.
2. **Functions**: `SUPABASE_ACCESS_TOKEN=... npx supabase functions deploy --project-ref esquxzcfsylffuijvzec --use-api`.
3. **Secrets**: the table below, in Edge Functions, Secrets.
4. **Sign-in**:
   - Authentication, URL Configuration: Site URL and Redirect URLs set to your app address.
   - SMTP Settings: your email sender. Without it, sign-in emails only reach your Supabase team.
   - Email Templates: add `{{ .Token }}` to the Magic Link template.
   - Providers: Google and Azure (Microsoft).
5. **Team**: `insert into public.staff_emails (email) values ('you@placetta.com');`
6. **Hosting**: drag the unzipped `placetta-app.zip` folder onto app.netlify.com/drop, or connect the repo to Vercel or Netlify with the settings below.
   - `VITE_SUPABASE_URL=https://esquxzcfsylffuijvzec.supabase.co`
   - `VITE_SUPABASE_KEY=sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p`
   - Build `npm run build`, output `dist`.

| Secret | What it is |
| --- | --- |
| `GEMINI_API_KEY` | Runs the agent (Gemini 3.8 Flash first). Set `GEMINI_PAID=1` once billing is on for its Google project; without it Gemini gets no customer conversations or files. |
| `GEMINI_FREE_SYNTHETIC` | Optional, for rehearsals. `1` lets a free-tier Gemini key (no `GEMINI_PAID`) answer Odelia on a synthetic workspace only (the probe, a test). Every real customer's call still refuses it, since Google's free tier may use prompts to improve its products. |
| `ANTHROPIC_API_KEY` | The reviewer, deep research and the safety net behind Gemini. |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | The voice. Free tier F0 covers 500,000 characters a month. |
| `STRIPE_SECRET_KEY` | Stripe secret key. |
| `STRIPE_PRICE_STORE_PLAN`, `STRIPE_PRICE_STORE_MONTHLY`, `STRIPE_PRICE_LICENSE_ON_APPROVAL`, `STRIPE_PRICE_LICENSE_COMPLEX`, `STRIPE_PRICE_RENEWAL`, `STRIPE_PRICE_PACK` | Optional. Without them each price is the active one with its lookup key (`placetta_store_plan_year` $1,788 a year, `placetta_store_plan_month` $179 a month, `placetta_license_on_approval` $149 (outcome pricing, 2026-10-28: charged on the agency's decision; the old `placetta_license` $299 price is never charged again), `placetta_license_complex` $999, `placetta_renewal` $99, `placetta_odelia_pack` $49; `src/pricing.ts` SIMPLE_PRICE_ENV). Either way a price is charged only when Stripe's amount, currency and interval match exactly; otherwise the team quotes. `node scripts/stripe-outcome-prices.mjs` prints the prices to create; outcome charges run from billing `outcome_sweep` (pg_cron job `placetta-license-outcome`, the `monitor_key` vault secret), so no new secret is needed. |
| `STRIPE_WEBHOOK_SECRET` | Only for a webhook made by hand at `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/stripe-webhook` (with every event in `WEBHOOK_EVENTS`, `_shared/stripe_catalog.ts`). Leave it unset and the code makes the webhook and keeps its secret. |
| `APP_ORIGINS` | Your app address. Checkout, invites and integrations only return there. |
| `DEV_ORIGINS` | Optional, development only. Origins such as `http://localhost:5173` that Stripe checkout may return to. Without it, localhost is refused. |
| `FILER_DAILY_CAP` | Optional. Faxes and letters Placetta self-files for one workspace in 24 hours before the team takes over. Default 10. |
| `SEND_HOLD_MINUTES` | Optional. The undo window: after an approval, an email, fax, letter or portal submission waits this many minutes, with Undo, before it leaves (a pg_cron job sends it when the time is up). Default 10; 0 turns it off. |
| `LOB_API_KEY`, `LOB_FROM` | Lob (lob.com), for certified mail to agencies and the signing kits Placetta mails to owners. `LOB_FROM` is Placetta's return address as Lob's address JSON (`{"name":"Placetta","address_line1":"...","address_city":"...","address_state":"CA","address_zip":"...","address_country":"US"}`). Use a `test_` key until the first proofs look right. |
| `LOB_WEBHOOK_SECRET` | The secret of the Lob webhook at `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/file?provider=lob` (Lob dashboard, Webhooks; subscribe to every `letter.` event, including `letter.certified.*` and `letter.return_envelope.*`). Without it every Lob event is refused, and the monitor's sweep still refreshes letters every run. Return envelope tracking needs the return envelope feature on the Lob account; without it the owner taps "I've sent it". |
| `LOB_RETURN_ENVELOPE` | Optional. The id of a custom Lob return envelope for signing kits, such as a Business Reply envelope (Lob Enterprise and a USPS BRM permit), which is the only way the envelope's postage is prepaid. Without it, kits use Lob's standard #9 return envelope: the agency's address shows in its window and the owner adds a stamp. Check the first kit's proof: the agency address sits in the lower third of the last page. |
| `TELNYX_FAX_CONNECTION_ID`, `TELNYX_FAX_FROM` | The Telnyx fax application and Placetta's fax number (E.164). Point the fax application's webhook at `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/file?provider=telnyx`: every fax status goes on the filing's timeline. |
| `FORMS_PER_HOUR` | Optional. Official forms one person can fetch through the `forms` function in an hour. Default 60. |
| `ODELIA_SMS_COUNTRIES` | Optional. Country codes Odelia texts verification codes to, comma separated. Default `1,86` (US, Canada, mainland China mobiles). To add one, also add it to `app_settings.phone_countries`. |
| `OAUTH_STATE_SECRET` | Any long random string. |
| `AGENT_DAILY_CALLS`, `TTS_DAILY_CHARS` | Optional caps per workspace a day. Defaults 400 and 20,000. |
| `AGENT_MODEL`, `AGENT_MODEL_DEEP`, `AGENT_MODEL_FAST` | Optional. The Anthropic models by size: defaults `claude-sonnet-5-5`, `claude-opus-5-5` and `claude-haiku-4-5-20251001`. |
| `GEMINI_API_KEY`, `GEMINI_PAID` | Optional. A Gemini key runs the cheap roles (reading uploads, the checker, texts, the weekly scan) on Gemini 2.5 Flash-Lite, Flash and Pro, but only with `GEMINI_PAID=1`: Google's free tier may use prompts to improve its products, the paid tier doesn't. Without it the key goes unused. See docs/AI_COSTS.md. |
| `GEMINI_FREE_SYNTHETIC` | Optional. `1` lets a free Gemini key take calls for synthetic workspaces only (rehearsals). Never a customer's. |
| `GROQ_API_KEY`, `CEREBRAS_API_KEY`, `OPENROUTER_API_KEY` | Optional backups: gpt-oss-120b, used only when Gemini and Anthropic can't answer, never with customer files. `OPENROUTER_API_KEY` also reaches any OpenRouter model named in `ODELIA_MODELS` (always with `data_collection: deny`). |
| `MUSE_API_KEY` | Optional. Meta's Muse Spark on Meta Model API (dev.meta.ai), used when `ODELIA_MODELS` or a route names `muse:<model>`; never files, never a `-contributor` model. |
| `ODELIA_MODELS` | Optional. One failover order for every role without its own `AGENT_ROUTE_<ROLE>`, and for the portal worker: see Odelia's models, above. |
| `OPENAI_API_KEY`, `DEEPSEEK_API_KEY` | Optional, more vendors for custom routes. DeepSeek (PRC-hosted) also needs `ALLOW_DEEPSEEK=1` and never sees customer files. |
| `AGENT_ROUTE_PLAN`, `AGENT_ROUTE_REVIEW`, `AGENT_ROUTE_EXTRACT`, `AGENT_ROUTE_TRANSLATE`, `AGENT_ROUTE_DRAFT`, `AGENT_ROUTE_SHORT`, `AGENT_ROUTE_WATCH`, `AGENT_ROUTE_DEEP` | Optional. A role's models, cheapest first, as `provider:model` separated by commas (e.g. `gemini:gemini-2.5-flash-lite,anthropic:claude-haiku-4-5-20251001`). The old `AGENT_ROUTE_FAST`, `AGENT_ROUTE` and `AGENT_ROUTE_DEEP` still mean extract, plan and deep. |
| `AI_DAILY_LIMIT_USD`, `AI_WS_DAILY_LIMIT_USD`, `AI_TASK_LIMIT_USD` | Optional. The company's AI spend per day before everyone pauses (default $100), one workspace's spend per day before it runs in saver mode for the rest of the day (default $10), and one task's ceiling (default $1.50). |
| `TELNYX_API_KEY`, `TELNYX_PUBLIC_KEY` | Telnyx API key, and the public key that signs its webhooks. Already used for fax; also texting and calling Odelia. |
| `ODELIA_NUMBER` | Odelia's number in Telnyx, E.164 (`+14155550134`). |
| `TELNYX_MESSAGING_PROFILE_ID` | The messaging profile the number is on. Without it (and the three above), Settings says texting isn't set up yet. |
| `TELNYX_VOICE_CONNECTION_ID`, `TELNYX_ASSISTANT_ID` | The Call Control application the number is on, and the Telnyx AI Assistant that talks. Without them, calls get a short apology and a text. |
| `ODELIA_VOICE_EN`, `ODELIA_VOICE_ZH`, `ODELIA_STT_MODEL`, `ODELIA_VOICE_MODEL` | Optional. Defaults `AWS.Polly.Joanna-Neural`, `AWS.Polly.Zhiyu-Neural`, `deepgram/nova-3`, and the assistant's own model. |

## Stripe

- Prices from before the simple model (`placetta_entry`, `placetta_essentials_year`, `placetta_pro_year`,
  `placetta_opening_retail`, `placetta_opening_food`, `placetta_guarantee`) are ignored by the code; archive them in
  Stripe. Billing health lists any still active.
- Turn on the customer portal (Settings, Billing, Customer portal) with: update payment method, invoice history, cancel
  subscriptions (at the end of the period), and quantity changes off (the app keeps the store count). Manage billing
  in the app opens it.
- Tax: the code doesn't turn on Stripe Tax (no `automatic_tax` on Checkout). Decide with your accountant.
- Scale ($5,000+) is sold by email; give that workspace access with `update billing set comped = true where workspace_id = '...'`.

## Integrations (only the ones you want live)

Every provider uses one redirect address: `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/oauth-callback`

| Provider | Secrets | Note |
| --- | --- | --- |
| Google (Gmail, Calendar, Drive) | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Gmail read and Drive read are restricted scopes: Google verification plus a CASA security assessment before the public can connect. Calendar needs standard verification. Up to 100 test users work before that. |
| Microsoft (Outlook Mail, Calendar) | `MS_CLIENT_ID`, `MS_CLIENT_SECRET`, `MS_TENANT=common` | Register in Entra ID; publisher verification recommended. |
| Dropbox | `DROPBOX_APP_KEY`, `DROPBOX_APP_SECRET` | Enable `files.metadata.read` and `files.content.read`. |
| QuickBooks | `QB_CLIENT_ID`, `QB_CLIENT_SECRET`, `QB_ENV=production` | Intuit app review before production keys. |
| Slack | `SLACK_CLIENT_ID`, `SLACK_CLIENT_SECRET` | Incoming webhook only. |
| Square | `SQUARE_CLIENT_ID`, `SQUARE_CLIENT_SECRET` (`SQUARE_ENV=sandbox` to test, `SQUARE_VERSION` to pin another API version) | Developer Console (developer.squareup.com/apps), your app, OAuth: set the Redirect URL to the address above, then copy the Application ID and Application secret. Placetta asks for `MERCHANT_PROFILE_READ PAYMENTS_READ ORDERS_READ EMPLOYEES_READ TIMECARDS_READ`, read only, and renews each seller's token weekly as Square asks. |
| Toast | `TOAST_CLIENT_ID`, `TOAST_CLIENT_SECRET`, `TOAST_API_HOST` (the production hostname Toast gives you; `https://ws-api.toasttab.com` by default) | Partner integration: Toast's integration partnership process (doc.toasttab.com, Developer guide, Integration partnership process). Once Toast approves Placetta, its integrations team issues the partner client ID and secret and the hostnames. Ask for the scopes `orders:read`, `labor:read`, `labor.employees:read`, `restaurants:read` and the partners API (`restaurants:read` also gives each location's address, phone and opening hours, which fill the store's phone and hours lines the moment Toast connects: integrations `places_read`). No redirect: an owner adds Placetta in Toast Web (Integrations) and types the code Settings shows them as the Location ID, which is how Placetta knows those locations are theirs. |
| Google Business Profile | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, then `GBP_API_APPROVED=1` | Needs app registration: Google approves each project for the Business Profile APIs through its access request form (developers.google.com/my-business/content/prereqs); the API isn't visible in the Cloud console until then. Enable the Business Information API, add the scope `https://www.googleapis.com/auth/business.manage` to the consent screen, then set `GBP_API_APPROVED=1`. Reads every location the owner manages (`accounts/-/locations`) with its storefront address, phone and regular hours, and, for the first 25, each one's attributes (`locations/{id}/attributes`, the same scope) for `attributes/has_live_music`, which puts the city's entertainment permit in that store's plan (src/plan/showsStep.ts). |
| Clover | `CLOVER_APP_ID`, `CLOVER_APP_SECRET` (`CLOVER_ENV=sandbox` to test) | Needs app registration: an app in Clover's Developer Dashboard with the merchant read permission and the redirect address above, on the v2 OAuth flow (expiring tokens; docs.clover.com/dev/docs/use-oauth). To confirm on the first sandbox sign-in: the token reply's `access_token_expiration` and the refresh body, which the pages read for this pass didn't spell out (docs.clover.com/dev/docs/generate-expiring-tokens-using-v2-oauth-flow and .../refresh-access-tokens didn't load). |
| Shopify | `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET` (`SHOPIFY_VERSION` to pin another API version; 2026-10 by default) | Needs app registration: a public app in Shopify's Dev Dashboard with the scope `read_locations` and the redirect address above. The owner types the store's myshopify.com address; the redirect's HMAC is checked and an expiring offline token is asked for, as Shopify's standalone-app guide says. To confirm in a development store: the refresh request's fields. |
| Xero | `XERO_CLIENT_ID`, `XERO_CLIENT_SECRET` | Needs app registration: a Web app at developer.xero.com with the redirect address above. Scopes `openid profile email accounting.settings.read offline_access` (settings scopes weren't split in Xero's 2026 scope change). Reads the organisation's legal name, addresses, phone and tax and registration numbers. The authorize and token addresses come from a third-party guide and Xero's own blog gives `/connections` and `xero-tenant-id`; confirm both on the first sign-in. |
| Dropbox Sign | none: each business pastes its own API key in Settings (`DROPBOX_SIGN_TEST_MODE=1` sends test requests, not legally binding) | The business's own Dropbox Sign account and an API plan that includes signature requests. Owners send a document from Documents for signature; the file goes inside the request, never as a link. Confirm on the first test send that the account read (`GET /v3/account`) returns `account.email_address`. |

The calendar feed needs nothing. Square, Toast, Clover, Shopify, Xero and Google Business Profile show "Opens soon" until their keys are set. Owners connect them; only owners can read sales and staff through Odelia (`get_sales`, `get_staff`), and only from the app. Store locations (`connected_locations`) and the company's record in Xero (`company_profile`) are read by an owner or the member who connected the app. Lightspeed isn't built: its outlets endpoint couldn't be confirmed on its own docs this pass.

### Connect any app (MCP)

Settings, Integrations, Connect any app: an owner pastes any app's MCP server address (with a token, or signs in where the app asks), or picks one of the apps listed (`supabase/functions/_shared/mcp_catalog.ts`). Needs `OAUTH_STATE_SECRET` and `APP_ORIGINS` for the sign-in; nothing else for Notion, Airtable, Linear, Square, Stripe, Zapier and Dropbox, which let Placetta register itself (it serves its client document at `.../functions/v1/oauth-callback/mcp-client.json`). The rest only take clients registered with them first; each shows "Opens soon" until its secrets are set, with the redirect address above:

| App | Secrets | Where |
| --- | --- | --- |
| Google Drive, Gmail | `MCP_GOOGLE_CLIENT_ID`, `MCP_GOOGLE_CLIENT_SECRET` | Google Cloud console: a new Web application client with "Use this client for an AI-powered agent" ticked, the Drive and Gmail MCP APIs on (developers.google.com/workspace/guides/configure-mcp-servers). |
| Slack | `MCP_SLACK_CLIENT_ID`, `MCP_SLACK_CLIENT_SECRET` | A Slack app set up for the Slack MCP server (docs.slack.dev/ai/slack-mcp-server). |
| Asana | `MCP_ASANA_CLIENT_ID`, `MCP_ASANA_CLIENT_SECRET` | An Asana app (developers.asana.com, integrating with Asana's MCP server). |
| HubSpot | `MCP_HUBSPOT_CLIENT_ID`, `MCP_HUBSPOT_CLIENT_SECRET` | HubSpot: Development, MCP Connectors. |
| Box | `MCP_BOX_CLIENT_ID`, `MCP_BOX_CLIENT_SECRET` | Box Admin Console: the Box MCP server's integration credentials. |

Tools that only read run when Odelia needs them; anything else waits for an owner's approval in the app and runs once. From email, texts, calls and chat she only reads, and from plain SMS not at all. Tokens live in the vault; disconnecting drops them.

## Odelia in WeChat (a business's own Official Account)

Chinese store owners live in WeChat. A business points its own WeChat service account at Placetta, each teammate links their WeChat once, and then they message the account like a coworker: Odelia does the job as them and answers in the chat. Nothing for Placetta to set up beyond deploying; each business does this in Settings, Integrations, Odelia in WeChat, which walks them through it:

1. **Account**: a WeChat service account (服务号) verified under the company (微信认证). Customer service messages, which carry Odelia's answers, are for verified accounts only. Use one just for the team: once a server address is on, the auto-replies and menu set in WeChat's console stop.
2. **Keys**: WeChat developer platform (developers.weixin.qq.com), My business, Service account, Development keys: the AppID and AppSecret go into Settings with a Token and EncodingAESKey (Settings suggests both). Placetta checks them by asking WeChat for a token.
3. **Message push** (消息与事件推送): server address `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/chat-events/wechat/<workspace id>` (Settings shows it), the same Token and EncodingAESKey, safe mode (安全模式), XML. Submit after connecting in Placetta: WeChat checks the address immediately.
4. **Teammates**: each one taps Link my WeChat in Settings and sends the 6-digit code to the account (30 minutes; 5 tries an hour per follower).

Server addresses: WeChat only gives an API token to calls from addresses on the account's API IP whitelist when the whitelist is on, and otherwise may ask the account's admin to allow a new address (error 89503, a WeChat message the admin taps). Supabase functions don't call from fixed addresses, so either keep the whitelist off and allow Placetta when WeChat asks, or run a relay on fixed addresses and set `WECHAT_API_BASE` (the relay's URL, in place of `https://api.weixin.qq.com`) and `WECHAT_EGRESS_IPS` (its addresses, which Settings then tells owners to whitelist). The token is shared through the vault, so WeChat sees about one token request every two hours per account.

`chat-events` must be deployed with JWT verification off (it's in `supabase/config.toml`): WeChat, Slack, Lark, Teams and Telegram call it without a Supabase session, and it checks each one's own signature. Run the migration `20261017120000_wechat_pos.sql` and deploy `chat-events`, `agent-run`, `integrations` and `oauth-callback`.

## Odelia in Microsoft Teams and Telegram (a business's own bot)

Nothing for Placetta to set up: run the migration `20261029143000_chat_channels.sql` and deploy `chat-events`, `agent-run` and `integrations`. Each business connects its own bot in Settings, Integrations, which walks them through it. docs/CHANNELS.md compares every channel.

- **Teams**: in the Teams Developer Portal, Tools, Bot management, a new bot whose endpoint is the address Settings shows (`.../chat-events?teams=<workspace id>`); its ID, a client secret and the Microsoft Entra tenant ID go into Settings, which checks them by getting a Bot Framework token; then an app with that bot, published to the org. Teammates are matched by work email, people from other tenants and guests are refused. Every request's Bot Framework token is checked against Microsoft's keys. Free: Teams is a standard channel.
- **Telegram**: /newbot in @BotFather, then the token into Settings. Placetta checks it (getMe) and sets the bot's webhook to `.../chat-events/telegram/<workspace id>` with a secret only Telegram and Placetta know. Each teammate links their Telegram once with the 6-digit code or t.me link Settings gives (private chats only). Free.

## Messaging: what the founder sets up

Odelia reaches owners the way Instinct does: iMessage through Linq for iPhones, SMS through Telnyx for everyone else, WhatsApp for owners who live there, and email from her own address for documents and the morning digest. Each update goes on one channel only (`_shared/deliver.ts`): urgent ones a call or a text, important ones a text, routine ones the email digest, and never a channel the owner said not to use. Owners approve a filing by replying `YES` and the 4-digit code in the text that asked (`_shared/text_approval.ts`), with the same gates as the app's Approve. WeChat stays as it is for Chinese owners.

Check where things stand at any time, with the same secrets as Supabase, Edge Functions, Secrets (names and yes or no only, never a value):

```
npm run check:messaging -- --env-file=path/to/secrets.env      # keys, the providers' answers, the webhooks
npm run check:messaging -- --offline                            # keys only
```

The accounts, in order (each section below has the clicks):

1. **Linq** (linqapp.com), iMessage. Start the 7-day Pro trial, add one iMessage line, create an API key. `npm run launch` subscribes the webhook and sets `LINQ_API_KEY`, `LINQ_WEBHOOK_SECRET` and `LINQ_NUMBERS`. Turn it on with `LINQ_ENABLED=1` once the plan is signed. Linq's rule, which Odelia keeps: she never opens a conversation except with the verification code; updates go by iMessage only to someone who already has a conversation with the line, and by Telnyx SMS otherwise.
2. **Telnyx** (portal.telnyx.com), SMS and calls. Buy a US number (`ODELIA_NUMBER`), make a messaging profile pointed at `odelia-sms` (`TELNYX_MESSAGING_PROFILE_ID`), copy the API key and public key (`TELNYX_API_KEY`, `TELNYX_PUBLIC_KEY`). Then **10DLC**: Messaging, Compliance, register the brand (Placetta's legal name and EIN), then a campaign of type "Account notification" and "Customer care" with the sample messages "Placetta: the San Jose sign permit is waiting for your approval. Reply YES 4821 to approve, or open https://placetta.com/app" and "Placetta: you won't get more texts from Odelia. Reply START to turn them back on."; opt-in: "the account holder enters their number in Placetta, Settings and confirms a 6-digit code we text them"; opt-out STOP, help HELP. Assign the number to the campaign. Nothing is delivered to US carriers until it's approved (days to a few weeks).
3. **WhatsApp Cloud API** (developers.facebook.com). An app with WhatsApp, the business number, a System User token (`WHATSAPP_TOKEN`), the phone number ID, the app secret, and a verify token you choose. `npm run launch` submits the utility template `odelia_update` in English and Chinese (`WHATSAPP_TEMPLATE`): outside the 24-hour window only an approved template is delivered. **Business verification** (Business Settings, Security Center, Start verification, with Placetta's legal documents) lifts the limit of 250 people a day outside the window.
4. **Amazon SES** (below, "Email with Amazon SES"): verify `placetta.com` and `in.placetta.com`, request production access (out of the sandbox), the receipt rule to the SNS topic `placetta-mail`, and the SNS subscription to `odelia-mail`. Keys: `AWS_SES_ACCESS_KEY_ID`, `AWS_SES_SECRET_ACCESS_KEY`, `AWS_SES_REGION`, `AWS_SES_SNS_TOPIC_ARNS`, `ODELIA_EMAIL`.
5. Run the migration `20261105090900_messaging.sql` and deploy `odelia-sms`, `odelia-mail`, `agent-run`, `file` and `monitor`. Then `npm run check:messaging` until every channel you set up says READY.

Optional: `ODELIA_TEXT_APPROVE_MAX` (default 250), the largest agency fee an owner approves by text when Autopilot is off; with Autopilot on, its own per-filing and monthly caps apply instead. Fees above go to the app.

How messaging stays safe: every webhook is checked (Telnyx's Ed25519 signature, Linq's Standard Webhooks signature, Meta's X-Hub-Signature-256, SNS's certificate and topic) and a forged one is refused before anything is read. A number nobody linked gets the text-to-start reply or one note, never anything about a workspace. Every incoming text is scored by the injection rules (`_shared/injection.ts`): one aimed at an AI is held back and the owner told why; a suspicious one only reads and drafts. Approving by text needs the code from the text that asked (a forged plain SMS never saw it), works once, expires in 48 hours, and five wrong codes lock it for a day. STOP, START and HELP work on every channel. Quiet hours, three texts and one call a day, and 30 incoming texts an hour hold as before.

## Text and call Odelia (Telnyx)

Owners link their phone in Settings, Text and call Odelia (a 6-digit code proves it's theirs), then text or call Odelia's number like a coworker. She answers from their workspace, starts work in the background and texts the result, and texts (or calls, if they opted in) first when something needs them: at most 3 texts and 1 call a day, never in their quiet hours (9pm to 8am theirs by default). Nothing is paid, sent or deleted by text or voice, and nothing is filed except the one card an owner approves by replying YES and the code from the text that asked (the same gates as the app); otherwise the text links to the exact approval in the app.

In Telnyx (portal.telnyx.com):

1. **Number**: buy a US number with SMS and voice. That's `ODELIA_NUMBER`.
2. **Messaging profile**: create one, inbound webhook `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/odelia-sms` (API v2), and put the number on it. Its ID is `TELNYX_MESSAGING_PROFILE_ID`. Optional: auto-responses for STOP, START and HELP on the profile (`/v2/messaging_profiles/{id}/autoresp_configs`); without them `odelia-sms` sends the replies itself.
3. **Carrier registration, before anything is delivered**: US carriers block application texts from unregistered numbers. For a local number, register a 10DLC brand and campaign (Messaging, 10DLC) and assign the number to the campaign; for a toll-free number, complete toll-free verification. Describe the use case as account notifications and customer care, and the opt-in as: the account holder enters their number in Settings and confirms a texted code; STOP opts out, HELP gets help. Approval takes days to a few weeks.
4. **Calls**: create a Call Control application (Voice, Programmable Voice) with webhook `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/odelia-voice` (API v2) and an outbound voice profile that allows the US, and put the number on it. Its ID is `TELNYX_VOICE_CONNECTION_ID`.
5. **AI Assistant**: the launcher creates one named Odelia if you leave its ID blank (or create it under AI, Assistants). Each call sends its own instructions, greeting, voice, speech recognition and tools, so it needs nothing else. Its ID is `TELNYX_ASSISTANT_ID`.
6. **Public key**: Account, Keys and credentials, Public key. That's `TELNYX_PUBLIC_KEY` (already set if fax is on).

Then run the migration (`20261013000000_odelia_phone.sql`) and deploy `odelia-sms` and `odelia-voice` (the launcher does both). A pg_cron job sends the outbox every 10 minutes while anything is waiting.

How it stays safe: Telnyx webhooks are checked against the public key and refused if older than five minutes. A number is linked to one person only, and linking needs the settings PIN when it's on. Texts start the agent as that person, with the same member and plan checks as the app, and answers only ever go to the verified number. A call whose caller ID isn't fully attested (STIR/SHAKEN "A") gets a 4-digit code texted to the number on file, and Odelia says nothing about the account until the caller says it.

## Voice: talking live, agency calls, interpreting, listening back (OpenAI over Telnyx SIP)

What it is and what it costs: docs/CHANNELS.md, Voice. Telnyx stays the carrier (the same number as texts); OpenAI's
gpt-realtime does the talking; Placetta keeps identity, tools, approvals and the handoff. Without the OpenAI keys every
call keeps using the Telnyx AI Assistant above, so nothing breaks while this is set up. Never put a key in the code:
each goes in Supabase, Edge Functions, Secrets.

1. **OpenAI** (platform.openai.com): a project for Placetta. Its API key is `OPENAI_API_KEY` (this alone turns on Talk and Interpreter in the app). Its project ID (Settings, Project, General, starts with `proj_`) is `OPENAI_SIP_PROJECT`. If zero data retention is required (`AI_ZDR_PROVIDERS`), add `openai` there only once OpenAI has granted it for the project.
2. **OpenAI webhook**: in the project's Webhooks, add `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/odelia-voice` for the event `realtime.call.incoming`. Its signing secret (`whsec_...`) is `OPENAI_WEBHOOK_SECRET`.
3. **Telnyx, a SIP connection to OpenAI**: in Voice, SIP Trunking, an outbound connection (FQDN `sip.api.openai.com`, port 5061, TLS) that the Call Control application may dial. Its ID is `TELNYX_SIP_CONNECTION_ID` (or leave it unset if the Call Control application's outbound profile already allows SIP URIs).
4. **Telnyx, the Call Control application** (step 4 above): allow outbound calls to US landlines and toll-free numbers (agencies), and turn on call recording. Recordings are fetched once by `odelia-voice` into the private `call-recordings` bucket and nowhere else.
5. **Telnyx caller ID**: set the number's CNAM to "Placetta" so agencies see who's calling.
6. **Transcripts**: `GROQ_API_KEY` (already set for voice notes) transcribes each side of a recorded call.
7. **Optional, the cascaded path** (a more human voice for English agency calls): in Telnyx, add your ElevenLabs API key under integration secrets; its reference is `TELNYX_ELEVENLABS_KEY_REF`. Your ElevenLabs voice IDs are `ELEVENLABS_VOICE_EN` and `ELEVENLABS_VOICE_ZH`. Then `VOICE_BRAIN_AGENCY_PHONE_EN=telnyx` (and `VOICE_TTS_EN=elevenlabs_flash` or `elevenlabs_multilingual`). MiniMax: `VOICE_TTS_ZH=minimax` and `MINIMAX_VOICE_ZH`.
8. **Optional, Grok or Gemini**: `XAI_API_KEY` or `GEMINI_API_KEY`, then `VOICE_BRAIN_APP_TALK_EN=grok` (say). On the phone they also need a media bridge (`VOICE_BRIDGE_URL`), which isn't built; until then a phone call falls back to OpenAI.
9. **Before switching Mandarin away from OpenAI**: run the Mandarin quality check (docs/CHANNELS.md) and record the scores.
10. **Hold parking (agency calls)**: nothing to sign up for; it uses the same Telnyx account. In the Call Control application, make sure real-time transcription (Soniox) is allowed and call recording can pause. Optional settings: `VOICE_HOLD_MAX_MIN` (minutes on hold before Odelia hangs up and retries later, default 60), `VOICE_TALK_MAX_MIN` (minutes talking, default 15), `VOICE_HOLD_STT=deepgram` (English hold listener on Deepgram Nova-3 instead of Soniox). Models: `OPENAI_REALTIME_MODEL` (default `gpt-realtime-2.1`, owner calls) and `OPENAI_REALTIME_MINI_MODEL` (default `gpt-realtime-2.1-mini`, agency calls). Run migration `20261105090700_voice_hold.sql` (the hold columns and the per-minute sweep).

Then run the migration (`20261030120000_voice_calls.sql`) and deploy `odelia-voice`, `voice` and `monitor`. Agency
numbers live in `supabase/functions/_shared/agency_phones.ts`; staff add others with `agency_phone_add`, only from a
government page.

## Odelia on iMessage (Linq)

Linq (linqapp.com) gives Odelia real iMessage lines, the provider Poke, Lindy and Instinct use. Messages go as blue bubbles to iPhones and fall back to RCS or SMS for Android, and none of it waits on 10DLC. Plans: free for up to 20 contacts (enough to test), Pro from $260 a month with a 7-day trial, zero data retention and SOC 2. Don't turn zero data retention on for Odelia's lines: Linq then leaves the words out of the webhook, and Odelia has nothing to read.

1. Start the trial and add one or more iMessage lines in Linq's dashboard. Create an API key.
2. `npm run launch` asks for the key, lists the lines, subscribes `odelia-sms` to `message.received` (Linq shows the signing secret once; it goes straight to `LINQ_WEBHOOK_SECRET`), sets `LINQ_API_KEY` and `LINQ_NUMBERS`, and can forward each line's calls to `ODELIA_NUMBER` (`LINQ_FORWARDS_CALLS=1`) so people save one number. By hand: webhook `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/odelia-sms?version=2026-02-03`, event `message.received`.
3. Run the migration `20261016060000_odelia_imessage.sql` and deploy `odelia-sms`, `odelia-voice` and `agent-run`.

iMessage is behind a feature flag: nothing goes by Linq, and a Linq webhook is refused, until `LINQ_ENABLED=1` is set in the function secrets (`npm run launch` asks, and says no unless you answer yes). The keys alone leave it off, so they can be set before the plan is signed. With the flag and the keys set, answers go back the way the person wrote (an iMessage line, or the Telnyx number), and updates go by iMessage to a phone that takes it and already has a conversation with a line; codes, updates to Android phones (Linq reports the service) and anyone without a conversation yet go by Telnyx SMS when it is set up. Telnyx keeps calls and is the fallback when no line can send. With the flag off, texts go by Telnyx SMS. Settings shows each person their own line.

How the lines stay healthy (Apple banned Lindy's self-run iMessage account after 10,000 messages in 12 hours, so these are its lessons):

- People spread across lines (`LINQ_NUMBERS` can list several), and each keeps theirs, so it stays one conversation.
- Odelia only opens a conversation with the verification code, at most 25 new ones a line a day; everything else is a reply or an update to someone who has already written.
- Linq's line reputation is read every 10 minutes into `odelia_lines`. On CRITICAL, updates move to a healthy line (replies still go back on the line they wrote to); the team gets a `line_health` task when a line slips. A line Linq restricts (2027) is skipped for the next one at once.
- `select * from odelia_line_traffic(7)` shows sent against received per line. Mostly-sent, rarely-answered is the pattern that gets a line flagged.
- STOP: Linq blocks the person on every line; Odelia sends the one confirmation (`override_optout`) and nothing else until START.

Webhooks are checked against the signing secret (Standard Webhooks, five minutes either way) and deduplicated on Linq's message id. Group chats, our own echoes, late recoveries and other lines on the account are ignored.

## Odelia on WhatsApp (Meta Cloud API)

Owners who live on WhatsApp text Odelia there and hear back there. It's Meta's own Cloud API, with no reseller in between: the first 1,000 replies a month per number are free; updates outside the 24-hour window go out as one utility template at $0.0034 to a US number, and since October 1, 2026 a utility template is charged inside the window too (docs/CHANNELS.md has the rates abroad). Meta doesn't deliver marketing templates to US numbers at all, so Odelia's template is utility only: account notices, never promotion. Meta's January 2026 rule bars general-purpose AI assistants; Odelia is a business's own service for its own customers, which Meta says the rule doesn't touch. Keep her on compliance.

1. Meta for Developers: create an app, add WhatsApp, add the business phone number, and make a System User with a permanent token (`whatsapp_business_messaging`, `whatsapp_business_management`).
2. `npm run launch` asks for the token, phone number ID, WhatsApp Business Account ID, app secret and number; submits the `odelia_update` template in English and Chinese for review; subscribes the app; and prints the webhook to paste in the app's WhatsApp configuration: `https://esquxzcfsylffuijvzec.supabase.co/functions/v1/odelia-sms`, with its verify token, field `messages`.
3. Run `20261016090000_odelia_whatsapp.sql` and deploy `odelia-sms`, `odelia-voice` and `agent-run`.
4. Business verification is optional to start (250 people a day outside the window until it's done).

How it behaves: a linked phone that writes on WhatsApp is answered on WhatsApp, in one message, with the typing indicator; texting by iMessage or SMS again moves the conversation back. Photos and PDFs come in through Meta's media links. Webhooks are checked with the app secret (X-Hub-Signature-256) and deduplicated, since Meta retries for a week. Linking works the same way: the code from Settings, sent on WhatsApp.

## Text to start (a new business texts one line)

Someone who isn't on Placetta texts Odelia "Milk tea shop in Flushing, NY" (or "奶茶店，纽约法拉盛") by SMS, iMessage, WhatsApp or Placetta's WeChat account and gets back, within seconds and with no model: how many permits the registry has for that business and city, the first three in order with agency and published fee, the time to open, and a link to claim the full plan (signed with the monitor key, good for 7 days, once). The link opens the normal sign-in; after it the plan is the person's workspace and the phone it went to is linked, with the same consent words and ledger as Settings. A line that can't be read gets one question; nothing else is ever sent first, except one reminder the next day at 10am if they reply "remind me". Numbers outside `ODELIA_SMS_COUNTRIES` get nothing.

1. Run `20261018090100_text_start.sql` and deploy `odelia-sms` and `chat-events` (`npm run build:agent` builds `_shared/start.js` first).
2. It's on for any number Odelia already receives on. `ODELIA_TEXT_START=off` brings back the old one-time note for strangers.
3. The website's hero shows where to text only when you set `ODELIA_PUBLIC_NUMBER` (one of `LINQ_NUMBERS` or `ODELIA_NUMBER`) or `ODELIA_PUBLIC_WHATSAPP` (the `WHATSAPP_NUMBER`). Until then that line stays hidden.
4. WeChat: connect Placetta's own Official Account to a Placetta workspace in Settings, Integrations, then set `ODELIA_PUBLIC_WECHAT_WS` to that workspace's id (its followers who aren't teammates get text to start) and `ODELIA_PUBLIC_WECHAT` to the account's WeChat ID for the website.
5. Optional: `ODELIA_START_PER_HOUR`, the replies a whole hour may send to new businesses across everyone (default 200). Each number gets at most 4 an hour and 8 a day.

## Email with Amazon SES

All of Placetta's email goes through Amazon SES once its keys are set: Odelia's replies and her Hands-off asks to landlords and contractors, team alerts, reminders, filing updates, monitor digests and payment notices. Mail to Odelia comes back through SES too, and so do bounces and complaints (an address that hard-bounces or marks us as spam is never mailed again). Free for the first 12 months up to 3,000 messages a month, then $0.10 per 1,000. Resend and Postmark stay wired: `EMAIL_PROVIDER=resend` (or `postmark`) switches back.

Odelia receives on a subdomain, `in.placetta.com`, so the inbox you already have at IONOS for `placetta.com` is never touched. She sends as `odelia@placetta.com` and replies come to `odelia@in.placetta.com`.

**1. Account and region.** Create an AWS account at aws.amazon.com (this needs a card). Sign in, set the region at the top right to **US East (N. Virginia) us-east-1**, and open **Amazon SES**. Once the account exists, apply for **AWS Activate Founders** ($1,000 in credits) at aws.amazon.com/activate with the account ID shown at the top right.

**2. Verify placetta.com.** SES, Configuration, **Identities**, **Create identity**, **Domain**, `placetta.com`. Tick **Use a custom MAIL FROM domain** and enter `bounce` (so `bounce.placetta.com`), "Behavior on MX failure: Use default MAIL FROM domain". Leave **Easy DKIM**, RSA 2048-bit, on. Create it, and the console lists these records. Add each at IONOS (Domains & SSL, placetta.com, **DNS**, Add record). IONOS's host name field takes only the part before `.placetta.com`.

| Type | Name the console shows | Host name at IONOS | Value |
| --- | --- | --- | --- |
| CNAME | `<token1>._domainkey.placetta.com` | `<token1>._domainkey` | `<token1>.dkim.amazonses.com` |
| CNAME | `<token2>._domainkey.placetta.com` | `<token2>._domainkey` | `<token2>.dkim.amazonses.com` |
| CNAME | `<token3>._domainkey.placetta.com` | `<token3>._domainkey` | `<token3>.dkim.amazonses.com` |
| MX | `bounce.placetta.com` | `bounce` | `feedback-smtp.us-east-1.amazonses.com`, priority 10 |
| TXT | `bounce.placetta.com` | `bounce` | `v=spf1 include:amazonses.com ~all` |
| TXT (if you have none yet) | `_dmarc.placetta.com` | `_dmarc` | `v=DMARC1; p=none;` |

Copy the three tokens exactly as the console shows them. The identity says **Verified** within an hour, usually minutes. Don't change the existing MX records for `placetta.com`.

**3. Leave the sandbox.** Until this is approved SES only sends to addresses you've verified. SES, **Account dashboard**, **Request production access**. The form asks:
- **Mail type**: Transactional.
- **Website URL**: `https://placetta.com`.
- **Use case description** (if AWS asks for one, in the form or by email afterwards): "Placetta sends transactional email only, to customers who signed up for an account and to the contacts they ask us to reach for their own permit filings (a landlord, a contractor): sign-in notices, reminders about permit deadlines, filing status updates, replies to emails customers send our assistant, and payment receipts. We send no marketing. Recipients are people who signed up or whom a customer named; anyone can opt out from the account settings or by replying, and we honor it. We receive bounce and complaint notifications through SNS and stop mailing any address that hard-bounces or complains. Expected volume is under 1,000 emails a day."
- **Additional contacts**: your email. **Preferred contact language**: English. Tick the AWS Service Terms box and submit.

Approval usually takes a day.

**4. A key that can only send.** IAM, **Users**, **Create user** `placetta-ses` (no console access), **Create user**. Open it, Permissions, **Add permissions**, **Create inline policy**, JSON, paste this with your 12-digit account ID, name it `send-as-placetta`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SendAsPlacetta",
      "Effect": "Allow",
      "Action": ["ses:SendEmail", "ses:SendRawEmail"],
      "Resource": "arn:aws:ses:us-east-1:ACCOUNT_ID:identity/placetta.com"
    }
  ]
}
```

If you name a configuration set in `AWS_SES_CONFIGURATION_SET`, add `"arn:aws:ses:us-east-1:ACCOUNT_ID:configuration-set/NAME"` to `Resource` (make it a list). If you take the S3 option in step 5, add a second statement: `{"Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::BUCKET/*"}`. Then Security credentials, **Create access key**, "Application running outside AWS", and copy the key ID and secret.

**5. Odelia's inbox on in.placetta.com.** At IONOS add an MX record: host name `in`, points to `inbound-smtp.us-east-1.amazonaws.com`, priority 10. (Verifying `placetta.com` covers its subdomains; if the rule below says `in.placetta.com` isn't verified, create a domain identity for it too.) Then SES, **Email receiving**, **Create rule set** `placetta`, and **Set as active**. In it, **Create rule** `odelia`:
- Recipient condition: `odelia@in.placetta.com`, and the domain `in.placetta.com` so each business's own inbox (`odelia+<token>@in.placetta.com`, the email on accounts Odelia makes for it) arrives too. Leave spam and virus scanning on.
- Action: **Publish to Amazon SNS topic**, **Create SNS topic** named `placetta-mail` (creating it here gives SES permission to publish), **Encoding: Base64**.

That carries each message whole up to 150 KB; SES bounces larger mail back to the sender. If owners will email large scans, use instead the action **Deliver to S3 bucket** (Create S3 bucket, for example `placetta-inbound-ACCOUNT_ID`, object key prefix `inbound/`, SNS topic `placetta-mail`) and set `AWS_SES_S3_BUCKET` to the bucket's name; `odelia-mail` then reads each message from that bucket and from no other.

**6. The SNS topic.** SNS, **Topics**, `placetta-mail`: copy its ARN (`arn:aws:sns:us-east-1:ACCOUNT_ID:placetta-mail`). Placetta accepts only SHA256 signatures, so open **CloudShell** (the terminal icon at the top of the console) and run once:

```
aws sns set-topic-attributes --region us-east-1 --topic-arn arn:aws:sns:us-east-1:ACCOUNT_ID:placetta-mail --attribute-name SignatureVersion --attribute-value 2
```

Bounces and complaints use the same topic: SES, Identities, `placetta.com`, **Notifications**, Feedback notifications, **Edit**: Bounce feedback `placetta-mail`, Complaint feedback `placetta-mail`, Save. Then do step 7, and only after it **Create subscription** on the topic: protocol **HTTPS**, endpoint `https://<project-ref>.supabase.co/functions/v1/odelia-mail`. `odelia-mail` confirms it on its own (it shows **Confirmed** after a refresh) and from then on accepts messages only from the topics in `AWS_SES_SNS_TOPIC_ARNS`.

**7. Supabase secrets**, then the database and functions:

```
supabase secrets set EMAIL_PROVIDER=ses \
  AWS_SES_ACCESS_KEY_ID=AKIA... AWS_SES_SECRET_ACCESS_KEY=... AWS_SES_REGION=us-east-1 \
  AWS_SES_SNS_TOPIC_ARNS=arn:aws:sns:us-east-1:ACCOUNT_ID:placetta-mail \
  ODELIA_EMAIL=odelia@placetta.com ODELIA_REPLY_TO=odelia@in.placetta.com \
  MAIL_FROM="Placetta <hello@placetta.com>"   # optional: this is the default
supabase db push        # 20261104090000_email_suppressions.sql
supabase functions deploy odelia-mail agent-run monitor team file odelia-sms
```

Optional: `AWS_SES_CONFIGURATION_SET` (a configuration set's name, for SES's delivery dashboards) and `AWS_SES_S3_BUCKET` (the S3 option in step 5). To test, email `odelia@in.placetta.com` from the address you sign in with; she answers from `odelia@placetta.com`. Sign-in codes are sent by Supabase itself: to send those through SES too, SES, **SMTP settings**, **Create SMTP credentials**, and put host `email-smtp.us-east-1.amazonaws.com`, port 587 and those credentials in Supabase, Authentication, SMTP Settings.

## Email Odelia (Postmark or Resend)

Owners write to Odelia, or forward an agency's letter, from the address they sign in with; she answers in the same thread and saves attached photos and PDFs in Documents. Amazon SES (above) is the default once its keys are set. Without it: Postmark is the better way in ($16.50 a month on Pro for 10,000 emails, inbound included, and it strips the quoted reply). Resend is the free one (3,000 a month, counting both ways) and already sends sign-in mail. All three feed `odelia-mail`; replies go out through SES when its keys are set (or whatever `EMAIL_PROVIDER` names), else Postmark when its token is set, else Resend.

1. Pick the address (for example `odelia@placetta.com`) on a domain whose MX points at the provider: `inbound.postmarkapp.com` for Postmark, or turn on receiving for the domain in Resend.
2. `npm run launch` sets `ODELIA_EMAIL`, then either points Postmark's inbound webhook at `odelia-mail` with a random password in the URL (`POSTMARK_SERVER_TOKEN`, `POSTMARK_INBOUND_AUTH`), or creates Resend's signed `email.received` webhook (`RESEND_WEBHOOK_SECRET`).
3. Run `20261016100000_odelia_email.sql` and deploy `odelia-mail` and `agent-run`.

The same address is how Odelia goes first. Each morning the monitor asks the people an owner told her about (the landlord, contractor, insurer) for documents a filing is missing, following up every three business days, three times at most. Under **Hands-off** (Settings, How much Odelia does on her own) those asks go from `ODELIA_EMAIL` with a reference like `[P-K7QX9ABC]` in the subject; a reply that keeps it, from the very address asked and verified the same way as below, has its files put in Documents and on the checklist item, and the job carries on. Otherwise a run drafts each ask for an owner's approval. Run `20261102090100_odelia_initiative.sql` and deploy `monitor`, `odelia-mail` and `agent-run`; `ODELIA_INITIATIVE=off` turns the morning off.

Email's From line can be forged, and so can any header the sender writes (Authentication-Results, ARC, X-Spam-Tests), so Odelia trusts only what the receiving provider itself establishes. With SES, that's the receipt in the signed SNS notification: SES's DMARC pass for the message's single From address, or else a DKIM signature by that domain that `odelia-mail` verifies on the raw message (SES's own DKIM verdict doesn't say which domain signed, so it isn't enough alone); a virus verdict is always a no. With Resend, that's the `authentication` result Resend's own servers attach (DMARC pass, or DKIM pass for the From domain). With Postmark, `odelia-mail` verifies the DKIM signature on the raw message itself, so the inbound server must have **Include raw email content in JSON payload** on (`RawEmailEnabled`, which `npm run launch` sets); without it every email is treated as unverified. A signature counts only from the From address's own domain or a parent of it (Gmail, Outlook and Google Workspace with DKIM set up all qualify). Anything else gets one note a day saying it couldn't be verified, and nothing is done. Mail from addresses with no account gets nothing back, and auto-replies, bounces and lists are dropped.

## Which provider for what (checked October 2026)

| Channel | Use | Free way in | Why |
| --- | --- | --- | --- |
| iMessage | Linq, Pro from $260 a month | Linq Hobby, free for 20 contacts (they text first, which is how linking works) | What Poke, Lindy and Instinct run on; signed webhooks, SOC 2, line health. Sendblue ($100 a line) only answers people who wrote first and its webhooks aren't signed. |
| Plain texts (SMS) | Telnyx, $0.004 a text | none for real traffic | Half Twilio's price; Twilio's API answers faster but at our volume the gap is about $10 a month. Codes go here. |
| Calls | Telnyx AI Assistants, about $0.06 a minute | Telnyx's $25 trial credit | Cheapest managed option and the lowest measured caller-side latency; HIPAA on every plan. Mandarin calls use Soniox and Qwen3 voices (Deepgram Flux has no Chinese). |
| WhatsApp | Meta Cloud API, direct | 1,000 replies a month per number | No reseller fee; Twilio adds $0.005 a message. |
| Email | Amazon SES, $0.10 per 1,000 | SES, 3,000 a month for the first year | The founder's choice: fast, reliable, inbound through SNS, bounce and complaint suppression. Postmark Pro ($16.50 a month, parses replies cleanly) and Resend (3,000 a month free) stay wired; `EMAIL_PROVIDER` switches. |
| WeChat | not built | none | Needs an overseas Service Account (about $99 a year, Tencent's verification), replies only within 48 hours and 5 messages, and AI content rules. |
| Telegram | not built | free | Blocked in mainland China and rare among these owners. |

## Business bank accounts (Stripe Financial Accounts for platforms)

The bank function (`supabase/functions/bank`, rules in `src/banking.ts`) opens a US company's business account through
Stripe's Financial Accounts for platforms, filled in from the formation papers and the EIN letter Placetta holds. Off
until both of these are done; until then every company gets the bank's file to take to the bank it chooses.
1. Stripe approves Placetta's platform for Financial Accounts (Treasury for platforms is in private preview in the US:
   request access from the Stripe Dashboard). The platform keeps a fraud and compliance program Stripe reviews.
2. Supabase secrets: `BANK_PARTNERS=stripe` (the switch; empty turns it off) and `APP_ORIGIN` (where Stripe's page
   returns the owner). `STRIPE_SECRET_KEY` is the one billing already uses.
Each owner verifies their own identity and accepts the account's terms on Stripe's own page; Placetta keeps the
account's last four digits only and never moves money from it.

Airwallex, for Hong Kong and its other markets (`AIRWALLEX_MARKETS` in `src/banking.ts`): ask Airwallex's account
manager to enable connected accounts and the hosted flow for onboarding, and get its hosted flow template id. Then the
Supabase secrets `AIRWALLEX_CLIENT_ID`, `AIRWALLEX_API_KEY`, `AIRWALLEX_TEMPLATE`, `AIRWALLEX_ENV=sandbox` while testing,
and add `airwallex` to `BANK_PARTNERS` (comma-separated: `stripe,airwallex`). The owner agrees to Airwallex's terms in
the app when applying, and verifies each owner on Airwallex's own page.

## Government documents from the customer's inbox

Nothing to set up: the integrations function's `inbox_sweep` runs from `tick()` (20261204120000_inbox_documents.sql)
for every connected mailbox whose owner turned "Save government documents" on in Settings.

## Before the first paying customer

- A lawyer reviews Terms, Privacy, Filing Authorization and the AI disclosure (`legal/`), and the rules for permit expediters in each city you file in (NYC Buildings, for example, requires a registered filing representative).
- Run one full filing in Stripe test mode:
  - Sign up and invite a teammate.
  - Buy the entry plan and ask the agent.
  - Approve a filing as an owner, then work it in the queue with two-step on.
  - Send a payment link, mark it submitted and upload the receipt.
- Switch Stripe to live keys.
- Don't add SOC 2 or similar badges until you have the report.

## How a filing flows

1. The customer asks the agent. It researches the agency's own pages, fills the application and asks for approval.
2. An owner approves. A filing request lands in the team's queue with the exact fields and files.
3. The team checks it against the agency's current requirements, submits it on the agency site and records the confirmation number.
4. If there's a government fee, the team sends the agency's payment link. The customer pays the agency directly.
5. The team uploads the receipt or approval. It appears in the customer's documents and audit trail.

Nothing is filed, paid or sent without an owner's approval, and every step is written to an append-only audit trail.
