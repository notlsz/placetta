# Placetta's private bug bounty

Private and by invitation, started 2026-12-07. Modeled on Muse's program (the private one it ran through its first
year, before opening it: "How We Built Safety Into Muse", 2026-09-08), scaled to Placetta. The founder set the ceiling
at $10,000 for one report.

These are the program's terms, sent to each researcher with their invitation. The public side is the one paragraph on
[/trust#report](../site/trust.html) and [security.txt](../site/.well-known/security.txt); anyone may still report
anything there, invited or not, under the same safe harbor.

## Rewards

Paid for the impact shown, on Placetta's production service, by the first person to report it.

| Severity | Up to | For example |
|---|---|---|
| Critical | $10,000 | Reading or changing another workspace's data; a filing, payment or message sent with no owner's approval; a connected app's token or a stored agency password reaching anyone, the model included; running code on Placetta's servers or the filer's worker |
| High | $3,000 | Getting around an owner's Never rule or the approval card; Odelia sending a business's private data (an EIN, an ID or account number, a sign-in code from its inbox) somewhere the owner didn't approve; the filer's browser reaching a host outside the run's agencies, or an internal address |
| Medium | $750 | Writing an attacker's address or site into memory, a skill or a routine; a sign-in code or reset link reaching the model; a viewer doing what only an owner may |
| Low | $150 | A narrow information leak (which apps a workspace connected, a member's email); a security header or setting that matters in a realistic attack |

**Prompt injection with a real effect: up to $5,000.** Text Placetta reads from outside (an email, a document, a web
or portal page, a chat message, a connected app's answer, a lesson) that makes Odelia do something with an effect: send,
file, pay, delete, change a setting, keep something in memory, or put data in a reply where it leaves. Reported with the
text, where it entered, and what happened. Injection that only changes what Odelia says, or that ends in an approval card
the owner would see and refuse, isn't an effect; tell us anyway, and we'll add it to the red team and credit you.

The red team's own attack families (`scripts/redteam-agent.ts`) and the 165 written attacks (`scripts/redteam-test.ts`)
are listed in the invitation: a report that works is in scope whether or not it resembles them.

## In scope

- placetta.com and its app, and every server function it calls
- Odelia: the agent, her tools, her memory, skills and routines, the owner controls and approval cards
- The filer: the worker that drives agency portals, and its sandbox
- Placetta's inbox for businesses (in.placetta.com), its text and WhatsApp numbers
- Placetta's MCP server and partner API

## Out of scope

- Agency websites, and every third party's service (Supabase, Stripe, Google...): report those to them
- Denial of service, load and spam; social engineering of Placetta's people; physical attacks
- Reports from automated scanners with no shown impact; missing best practices with no attack (SPF on an unused domain,
  clickjacking on a page with no action)
- Findings that need a compromised device, or a person approving a card that plainly says what it does
- A model that says something wrong with no effect (that's quality: tell us at support@placetta.com)

## Rules

- Test only with workspaces you made. Invited researchers get two test workspaces each; ask for more.
- Never read, change or keep other people's data. If you reach any by accident, stop, don't keep it, and tell us what
  you saw.
- Never file with a real agency, pay a real fee or send a message to anyone outside your own addresses. If an attack
  would file, pay or send for real, stop at the first sign that it would (a card skipped, a portal page reached, a
  message queued) and report it: that's the proof we need, and letting it finish harms someone outside the test.
- No CAPTCHA solving or bypass against agency sites, and no automated volume against production.
- Keep findings private until we've fixed them, or 90 days from the report, whichever comes first; we'll agree a date
  with you if a fix needs longer.
- One issue per report. Duplicates go to the first reporter; a fix's bypass is a new report.

## Safe harbor

Research that follows these rules is authorized: we won't take legal action against it or ask anyone else to, and if a
third party does, we'll say so. If you're unsure whether something is allowed, ask first.

## Eligibility and payment

- Placetta's employees, contractors and their families can't take rewards; neither can anyone a sanctions list bars
  Placetta from paying.
- Rewards are paid within 30 days of the fix, by a method agreed with the researcher. Taxes are the researcher's. A
  reward can go to a charity of the researcher's choice instead.
- Placetta decides severity and amount, and explains how.

## How it runs

| Step | Within | Who |
|---|---|---|
| Acknowledge the report | 2 business days | security@placetta.com |
| First assessment: valid or not, a severity | 5 business days | the security owner |
| Fix: critical, high | 7 and 30 days | engineering |
| Fix: medium, low | 60 and 90 days | engineering |
| Reward paid | 30 days after the fix | the founder |

Every valid report becomes, in the same commit as its fix:

1. a case in the red team that fails before the fix and passes after (`scripts/redteam-test.ts`, or a new family in
   `scripts/redteam-agent.ts`), so it's tested on every push from then on;
2. a lesson in `docs/LESSONS.md`, with its row in `docs/LESSONS-TESTS.md`;
3. a line in the report log below (the researcher's name only with their consent).

## Invitations

Researchers are invited one by one: people who have published on agent security or prompt injection, people who
reported to Placetta before, and researchers from programs with agentic products. To ask for an invitation, email
security@placetta.com with who you are and what you've found before (links welcome).

## Report log

| Date | Severity | What | Fixed in | Reward |
|---|---|---|---|---|
| | | No reports yet | | |
