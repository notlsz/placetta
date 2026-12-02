# Work visas for employees

Started 2026-12-01. The founder: "make her also work in getting employees their visas. All licenses and visas
worldwide, in every country, maybe the top 170 countries."

## What Odelia could already do, and what a visa needs

| A visa case needs | What Odelia had | Gap |
|---|---|---|
| Know which route fits (H-1B or L-1, Skilled Worker or a transfer) | The forms library answers "what do I need" for licenses, from the agencies' own pages | No visa routes in any library |
| Facts that stay true (fees and thresholds change every year) | Every fact carries its sentence and source, re-read nightly; a fact older than 90 days stops being claimed | Visa facts were not in the re-read |
| Prepare the packet from the company's documents | `draft_document`, `review_documents`, `fill_fields`, the company profile, files | No visa forms mapped line by line yet |
| Track deadlines (a cap season, a permit's end date) | `add_deadline`, renewals, routines | Nothing visa-specific |
| Nothing goes out without a yes | Filing, paying and sending wait for approval | Same rule applies |
| Know when a licensed person must act | Appeals already hand off to counsel where the law requires it | Who may advise on immigration, per country |

So the engine was there. What was missing was verified knowledge, and a way for her to use it.

## What shipped on 2026-12-01

- `src/visas/routes.ts`: the routes, each with the sentence that states it and where it was read. 19 routes,
  2 rules on who may advise, 55 sourced sentences on 23 government pages, all found at the source by the proof reader.
- `src/visas/index.ts`: `visaRoutes` (the verified routes for a country, filtered by nationality where a route is
  only for some), `visaAnswer` (her answer in words, both languages), `countryOf`, `nationalityIn`.
- The instant lane answers a plain "which visa" question with no model call. A question that turns on the person's
  case (a denial, a family, a change of status) goes to the model.
- The tool `visa_options`, and one rule in her instructions: answer only from it, say when a country isn't verified,
  never state a route, fee, quota or timeline from memory, and she is not a lawyer.
- The nightly proof re-read includes every visa sentence (`scripts/eval/proof-dump.ts`).
- Tests: 6 properties in `npm run test:lessons` (proved on every route and every country), a tool test in
  `npm run test:agent`.

## Countries verified: 33

| Where | Routes | Source |
|---|---|---|
| United States | H-1B, L-1, O-1, E-2 (employee), TN | 8 CFR 214.2, 214.6 and 106.2 on ecfr.gov |
| United Kingdom | Skilled Worker, Senior or Specialist Worker; the sponsor licence; who may advise (IAA) | gov.uk |
| Ireland | Critical Skills Employment Permit | enterprise.gov.ie |
| Canada | Employer-specific work permit; who may advise for pay (IRPA s. 91) | laws-lois.justice.gc.ca |
| Singapore | Employment Pass | mom.gov.sg |
| Hong Kong | General Employment Policy | immd.gov.hk |
| Denmark | Pay Limit Scheme | nyidanmark.dk |
| Norway | Skilled worker | udi.no |
| 25 EU member states | EU Blue Card (every member but Denmark and Ireland) | Directive (EU) 2021/1883 on eur-lex.europa.eu |
| Germany, France, Austria, Estonia, Spain | Their own route as well | bamf.de, service-public.fr, migration.gv.at, politsei.ee, exteriores.gob.es |

For 20 of the 25 EU states the library holds the EU-wide rule only: it is true there, and each state's own salary
threshold and application are not in yet. The answer says so.

## Not verified yet, and why

137 of the 170 are not in. Each needs its government's page read and its sentence recorded; none is added from memory.

- Could not be read from here on 2026-12-01 (bot wall, script-drawn page or timeout), so they need another official
  source or a browser read: Australia (immi.homeaffairs.gov.au), New Zealand (immigration.govt.nz), the Netherlands
  (ind.nl), Sweden (migrationsverket.se), Finland (migri.fi), Switzerland (sem.admin.ch), Japan (isa.go.jp, English
  pages), South Korea, the UAE, Saudi Arabia, India, Italy, Portugal, Belgium, Czechia, Luxembourg, Israel, South Africa.
- The United States' own agency pages (uscis.gov, travel.state.gov, dol.gov) refuse automated readers, which is why the
  US routes quote the regulations instead. Processing times and the H-1B cap count live only on those pages.
- Read, but nothing quotable yet: Malaysia (the portal page was down), Brazil, Mexico, Poland, China.

## What a visa case still needs before Odelia files one

1. A visa case on the plan: one per employee, with its steps, documents and dates. Today she answers, drafts and sets
   deadlines with the tools she has; there is no case object.
2. The forms themselves, line by line (I-129 and its supplements first), the way the license forms are mapped.
3. Who files. In most countries the employer or the worker files, and Placetta can prepare. Advising for pay is
   restricted in the UK and Canada (both sourced above), and in Australia and New Zealand (not sourced yet). The US
   rule on who may represent someone before USCIS (8 CFR 292.1) is not in the library yet. Until each is settled,
   she prepares and tracks, and says she is not a lawyer.
4. The employee's own documents (a passport, degrees) are personal data of a kind the product has not held before:
   `docs/SECURITY.md` needs a section before any are stored.

## Adding a country

1. Find the government's own page or law for the employer-sponsored route. Not a law firm's summary.
2. Add the route to `src/visas/routes.ts` with the exact sentence (`proof.quote`) and the address (`proof.read`).
   State only what a quoted sentence supports; put a fee or a threshold in only with its own sentence.
3. Dump the proofs and run the reader on them; merge what it found into `scripts/eval/proof-log.json` and
   `src/forms/proofChecks.json` (or run `npm run proof:read`, which re-reads everything).
4. `npm run test:lessons`: the six "visa:" properties must hold.
