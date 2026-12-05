# Incorporation, the papers that come after, and the business account

The founder, 2026-12-04: "allow for easy incorporation automated across all 50 us states, all types of company types,
and worldwide across 170+ countries, hong kong, macau, shanghai, wuhan, shenzhen, guangzhou. ... after incorporation
make it super efficient and accurate odelia saves every document from the government direct from user's email/inbox
directly to placetta. and can apply for corporate checking accounts for customers too fully automated."

What is true today, and what isn't yet.

## Forming the company

| Where | Kinds of company | Verified (quoted from the agency) | Filed by Odelia |
|---|---|---|---|
| 50 states and DC | LLC, corporation, and registering one formed elsewhere | every state's row (`src/forms/entities.ts`, `entity-data*.ts`); a state whose page refused reads says so and abstains | 153 of the 196 formation rows (every kind) have a filing destination: the state's own online system as its page names it, or its mailing address (`supabase/functions/file/dest/formation.ts`); portal playbooks with dry runs for California, Washington, Georgia, Virginia (`worker/filer/src/playbooks.ts`) and Missouri's LLC and corporation, from its step-by-step guides (`worker/filer/src/formationPlaybooks.ts`); the other 18 state portals wait for a supervised first run, because their states publish no screen-by-screen guide (Wyoming lists what to have ready; Pennsylvania says to "follow the screen prompts") |
| 33 states | nonprofit, limited partnership, LLP, professional LLC and corporation, benefit corporation | 81 rows with the fee and the sentence that states it (`src/forms/entityKinds.ts`, `npm run test:entity-kinds`) | on the same system as the state's other formations, where it has one |
| Hong Kong, Macau | company incorporation and business registration | yes (`src/forms/hkmo.ts`, `expansion.ts`) | prepared for approval; the row names the registry and how it files |
| Shanghai, Shenzhen, Guangzhou, Wuhan | market entity registration (营业执照), domestic and foreign-invested | yes (`cn-business-license`, each city's market regulation bureau) | prepared for approval; the row names the city's bureau |
| 62 countries with registry forms | each country's company registration | yes | prepared |
| every other country | company registration as a research job: the registry's own page read and quoted first | as it is read | prepared |

Which kind a plan forms comes from what the owner says (Odelia's `entity_kind`) or the entity facts
(`src/entityHome.ts` `entityKindNeeds`): a nonprofit gets the state's not-for-profit incorporation, never a business
corporation's articles.

Not yet: 42 formation rows in 14 states (AK, IA, IL, IN, KY, ME, MS, NH, NV, OH, OR, SD, WI, WV) have no filing
destination, so they are prepared and the owner (or the team) submits them: their pages refused automated reads or
named no online system. Each needs the state's own page that names where the filing goes, read and quoted, before a destination
is added; then a playbook and a dry run like the visa portals'. Utah's fee schedule carries invisible characters in
every line, so its kinds are not quoted yet.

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
