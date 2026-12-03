# Finding customers

Odelia finds customers for the business she works for. She starts from what the business sells, who buys it and what
it wants, then looks where those buyers show up first: the event that makes someone need the business now, and the
industries next door that meet that buyer before the business does.

The founder's example (2026-12-03): a furniture store finds its buyers through new home sales, real estate agents,
builders, remodelers and interior designers.

## Done means

1. Ask "find me customers" and she knows, or asks once for, what you sell, who buys and where.
2. She reads the map for the trade (`lead_playbook`) before she searches, and searches events and neighbors, never a list of similar companies.
3. Every lead she keeps (`save_leads`) is a business, has the page she opened as its source, and says why now.
4. The list is on Work, Leads: who, why now, the source, where it stands, one tap to a draft.
5. She contacts no one. A first message is a draft that waits for a yes.
6. She can look again every week (a routine), never saves a lead twice, and leans on the ways that got replies.
7. A trade the library lacks gets the same four questions and a saved playbook, not a guess.

## How it works

| Part | Where | What it does |
|---|---|---|
| The map | `src/leads.ts` `TRADES` | Six trades: furniture, supplying restaurants, services for businesses that are opening, a brand seeking franchisees, logistics, makers seeking distributors. Each has buyers, events, neighbors (who, why they know first, what to ask them), sources with search words, and how to open. |
| Any other trade | `METHOD` | Who pays and decides. What happens just before they need it. Who is already in the room. Where it is written down in public. She answers these from the web, then saves the map as a playbook. |
| `lead_playbook` | `src/live.ts` | Read-only. Returns the map with the place added to every search, the rules, and who is already on the list. |
| `save_leads` | `src/live.ts` | Keeps up to 25 a call. Refuses a lead with no page, no reason, or a private person. Text that reads as instructions to an AI is refused and flagged. |
| The list | `Workspace.leads`, Work page | New, drafted, contacted, replied, customer, not now. At most 300. |
| What worked | `whatWorked` | Replies and customers by the way each lead was found. The next search sees it. |
| The sample | `sampleAnswer` | The map for the trade the question names. No web there, so never a company. |

The franchise playbook (`find-franchise-leads` in `src/skills.ts`) reads a brand's public filing for franchisees who
signed and have not opened. It now saves to the same list.

## Rules

- A lead is a business, or a person in their role at one, as the business or a public record publishes it.
- Never a private individual. A household that bought or renovated a home is reached through the agent, builder or
  designer who serves it. Asked for a list of homeowners, she says so and offers the businesses.
- Only a company whose page she opened in that run. Never one from memory.
- An event older than about 90 days is read again or left out.
- She never contacts a lead. Email drafts carry an honest subject, the business's postal address and a way to opt out.
  No texts, no calls. Outside the US she says email rules differ by country before the owner sends.
- A source carries an address in the library only where Placetta read the page itself, with the day.

## What we copied

| From | What | Where it landed |
|---|---|---|
| Lindy | Say the prospect profile in plain words; stop when someone replies or opts out | The three questions; statuses; "not now" |
| Unify | Collect more signals than you act on; a stale or unverifiable event is refreshed or dropped; suppress customers | The 90-day rule; customers stay on the list so they are never written to again |
| Clay | Measure replies by signal and lean on what converts | `whatWorked` |
| Grok Bot | Start from a job, not a blank chat | "Find customers" on Work |

What none of them do, and this does: start from the industries next door and public records for a local business,
with the source on every row.

## Tests

`npm run test:leads` (147 checks): the library in both languages, the furniture example, what a lead must have, the
list, every place a tool is registered, both tools against a workspace, the sample. `test:agent` and `test:extreme`
run both tools through the server's loop. `test:crash` covers the page in a browser.

## Caught while building

`normalizeState` (`src/core.ts`) names every workspace field it keeps. A new field it does not name is dropped on the
next load, with no error. Rule: a new workspace field is added there in the same change, with a save-and-load test.

## Score: 8

What holds it back:

- Not yet run against the live model with web search on. The scripted runs prove the tools and the rules, not the quality of what she finds.
- Six trades. Others get the four questions until a search teaches her the map.
- Most sources are named by kind with search words. Only four carry an address Placetta read.
- Replies are marked by hand. With email connected she could mark them.
- No lead scoring beyond how recent the event is.
