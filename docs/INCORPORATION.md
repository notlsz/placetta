# Incorporation, the papers that come after, and the business account

The founder, 2026-12-04: "allow for easy incorporation automated across all 50 us states, all types of company types,
and worldwide across 170+ countries, hong kong, macau, shanghai, wuhan, shenzhen, guangzhou. ... after incorporation
make it super efficient and accurate odelia saves every document from the government direct from user's email/inbox
directly to placetta. and can apply for corporate checking accounts for customers too fully automated."

What is true today, and what isn't yet.

## Forming the company

| Where | Kinds of company | Verified (quoted from the agency) | Filed by Odelia |
|---|---|---|---|
| 50 states and DC | LLC, corporation, and registering one formed elsewhere | every state's row (`src/forms/entities.ts`, `entity-data*.ts`); a state whose page refused reads says so and abstains | 156 of the 199 formation rows (every kind) have a filing destination: the state's own online system as its page names it, or its mailing address (`supabase/functions/file/dest/formation.ts`); portal playbooks with dry runs for California, Washington, Georgia, Virginia (`worker/filer/src/playbooks.ts`) and Missouri's LLC and corporation, from its step-by-step guides (`worker/filer/src/formationPlaybooks.ts`); the other 18 state portals wait for a supervised first run, because their states publish no screen-by-screen guide (Wyoming lists what to have ready; Pennsylvania says to "follow the screen prompts") |
| 33 states | nonprofit, limited partnership, LLP, professional LLC and corporation, benefit corporation | 81 rows with the fee and the sentence that states it (`src/forms/entityKinds.ts`, `npm run test:entity-kinds`) | on the same system as the state's other formations, where it has one |
| Hong Kong, Macau | company incorporation and business registration | yes (`src/forms/hkmo.ts`, `expansion.ts`) | prepared for approval; the row names the registry and how it files |
| Shanghai, Shenzhen, Guangzhou, Wuhan | market entity registration (营业执照), domestic and foreign-invested | yes (`cn-business-license`, each city's market regulation bureau) | prepared for approval; the row names the city's bureau |
| 62 countries with registry forms | each country's company registration | yes | a Placetta specialist files it by hand (white glove), once approved |
| every other country | company registration as a research job: the registry's own page read and quoted first | as it is read | a Placetta specialist reads and files it by hand (white glove) |

Which kind a plan forms comes from what the owner says (Odelia's `entity_kind`) or the entity facts
(`src/entityHome.ts` `entityKindNeeds`): a nonprofit gets the state's not-for-profit incorporation, never a business
corporation's articles.

White glove (the founder, 2026-12-04: "For states that block automated readings you transfer to a placetta staff member
for white glove service same with countries. We can still do every country and state and jurisdiction"): a filing with
no destination Placetta has checked goes, once the owner approves it, to a named Placetta specialist on the team's queue
(`supabase/functions/file/logic.ts` `whiteGlove`, `index.ts` `toWhiteGlove`), who reads the agency's page by hand and
files it, on time: a specialist starts within the business hour (Monday to Friday, 9am to 6pm New York time), or by
10am the next business morning when it comes in after hours (`whiteGloveDue`). The owner's message names that time; the
filing queue's Team tasks count down to it and mark it from 40 minutes before; the monitor reminds the team 40 minutes
before and tells everyone at the time if nobody has started (`monitor/white_glove.ts`). The specialist fills the agency's
own page with Placetta Fill (`src/placettaFill.ts`): from the filing, a bookmark (or a script to paste in the console)
that fills every field it can match from what the owner approved, in the specialist's own browser on any site, including
those that refuse automated browsers. It never presses submit, writes over a field, ticks a box, or fills a passport,
bank or password field, leaves a field that fits two values for the specialist to choose, lists what it didn't place with
a copy button each, and stops working after 12 hours. The filled PDF downloads from the same place for a paper form.
The approval card says "A Placetta specialist files it for you" (`src/forms/filingRoutes.json` route
`specialist`, 802 forms: the 43 formation rows in AK, IA, IL, IN, KY, ME, MS, NH, NV, OH, OR, SD, WI and WV, whose pages
refuse automated reads, and every form abroad without a route of its own). Odelia hands a page she can't read to a
specialist too (`ask_specialist`), rather than abstaining and stopping. What stays the owner's: a form only they may
file (an exam, a licensed professional's permit, a payment: `TEAM_ONLY`), a traveller's own visa, the agency's fee
(Placetta never pays one) and a signature only they may make. America.gov isn't a source here: its answer site refuses
automated readers and no search engine indexes it (a search restricted to america.gov returns only the State
Department's ShareAmerica pages), so a person may read it by hand and hand over its links as leads. Utah's fee schedule
carries invisible characters in every line, so its kinds are not quoted yet.

## The papers that come after (`supabase/functions/integrations/inbox_docs.ts`)

With the owner's (or the mailbox's connector's) one switch in Settings, Odelia reads the connected Gmail, Outlook or
mailbox two years back, then every half hour, and saves into Documents every file a government sends: the stamped
articles, the EIN notice, a license, a notice, a tax account letter, in any country (.gov, gov.hk, gov.mo, gov.cn,
gouv.fr, gob.mx, go.jp and the agency domains the destinations name). Only when:
- the sender's domain is a government's, never a look-alike;
- the message is signed by that domain (DKIM, checked against the domain's published key), so a forged or forwarded
  message is skipped and counted, and the owner is told to forward it to Odelia's address instead;
- the file is a document (PDF, scan, Office file, checked by its first bytes), not a logo or a script;
- a link is followed only over https to a government host, every redirect included, and only to a real PDF.
Each file is saved once (by its hash), named the way the agency named it, labelled (formation papers, EIN notice,
license, tax account, annual report, notice, receipt), and tied to its filing when the mail names its number.
Nothing else in the mailbox is opened. Tests: `inbox_docs_test.ts`, `gov_mail_test.ts`.

## The business account (`src/banking.ts`, `supabase/functions/bank`)

A US company (not a sole proprietor) opens a business account through Stripe's Financial Accounts for platforms:
Odelia creates the company's account with Stripe from the formation papers and EIN letter on file, and the owner
gets one link to Stripe's own page for each owner's identity and the account's terms. When Stripe activates the
company, the financial account (routing and account number for ACH and wires) opens and the owner is told. Placetta
keeps only the last four digits and never moves money.

Off until the founder switches it on: Stripe must approve Placetta's platform (Treasury for platforms is in private
preview in the US), and `BANK_PARTNERS=stripe` is set (SETUP.md). Until then, and outside the US, Odelia assembles the
bank's file (what Placetta holds, and what the owner brings) for the bank the owner chooses. Banks identify each owner
themselves, so a traditional bank's application stays the owner's.

Hong Kong and Airwallex's other markets (`AIRWALLEX_MARKETS`): the connected account is created by API with the company
filled in (`/api/v1/accounts/create`), and the owner verifies on Airwallex's hosted flow, authorized for them each time
(`/api/v1/hosted_flows/create`, `/authorize`), from its onboarding docs read 2026-12-04. Off until Airwallex enables
the hosted flow for Placetta and the keys are set (SETUP.md); tested against a fake of its API, not yet its sandbox.
