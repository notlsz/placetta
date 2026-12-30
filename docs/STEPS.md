# Steps: every process, and the fewest it can take

The founder, 2026-12-03: "cut every process to as few steps as possible using first principles."

## The principle

A step belongs to the person only when it is one of four things. Everything else is Odelia's.

1. **A fact only they know** (who owns the company, whether they will hire).
2. **A thing only they hold** (a lease, an ID, a card).
3. **A yes the law or the rules need from them** (the terms, a filing, a payment, a message sent in their name).
4. **Proof they are who they say** (the email link or code).

Two tests follow. A question is asked only when its answer **isn't here yet** and **can change the plan**. A screen
exists only when it carries one of the four.

A step here is one thing typed or one tap. Typing a line and pressing Enter is one step.

## Every process

| Process | Steps before | Steps now | The floor | What is left, and why |
|---|---|---|---|---|
| Sign in | 2 (email, the link in the email) | 2 | 2 | Proof of who they are. By code it is 3 |
| Age, once | 1 (date of birth) | 1 | 0 | Waiting on the founder, below |
| First plan: the line | 2 (one line, the terms box) | 2 | 1 | The box is the recorded yes. Waiting on the founder, below |
| First plan: yes-or-no questions, a restaurant or tea shop | 2 | 2 | 2 | Employees, and an owner abroad: both change the plan and neither is in the line |
| First plan: yes-or-no questions, a service (salon, barber, gym, laundromat) | 6 | **2** | 2 | Four questions about products were asked of businesses with no products |
| First plan: yes-or-no questions, a shop that sells goods | up to 7 | up to 7 | up to 7 | Each one turns a licence on or off; any the line already answers is not asked |
| First plan: the plan | 1 tap | 1 | 1 | They read the plan before giving more |
| First application: legal name, owner, address | 3 screens, always | **0 to 3** | 0 to 3 | Asked beside the agency's own form, each answer landing in its box and on every other form that asks (Dec 24, src/Desk.tsx). One already given on the first screen, in a paste or in a document isn't asked |
| First application: what only the owner can answer (the EIN's nine lines) | 9 lines by hand on the signed copy | **0 to 9 taps** | 0 | Optional: each is a tap or a word, and only the Social Security number is left for the pen |
| A company that isn't formed yet: its papers, in California and New York | A conversation with Odelia | **5 to 7 taps** | 2 | The owner and the store's address are offered as answers; the rest (who runs it, who accepts legal papers) only they know |
| Approve a filing | 2 (open it, approve) | 2 | 2 | Seeing it and saying yes. It sends itself after the hold |
| Upload a document | 2 (Upload, pick the file) | 2 | 2 | A thing only they hold |
| Find licences | 2 (open Find, one line) | 2 | 2 | |
| Add a store | 2 (Add a store, one sentence to Odelia) | 2 | 2 | |
| A renewal | 1 (Start it), then the approval's 2 | 3 | 3 | |
| A visa case | 1 sentence, then the approval's 2 | 3 | 3 | |
| Ask Odelia anything | 1 | 1 | 1 | |

Most processes were already at their floor: the dashboard work of the same week put one step on Home and made
approvals two taps. The two real cuts were in sign-up, where every new account pays for each extra screen.

## What changed (2026-12-03)

- **Nothing is asked twice** (`src/cloud/MoreStep.tsx`, `nextOpen`). Sign-up's last screen walked all three questions
  even when the answer was already typed on the first screen or read from a pasted signature or a dropped document
  ("Found 3. Confirm each below" meant three more presses). It now starts at the first answer it lacks, skips the
  ones it has, and shows those as chips. A document with all three is one press.
- **Nothing is asked that can't change the plan** (`src/plan/intake.ts`, `sellsServiceOnly`). A nail salon, a barber,
  a gym or a laundromat was asked whether it makes, imports or sells its products online and whether any are for
  children. A business that sells a service has none; it gets two questions instead of six. A salon that names goods
  ("and beauty supply", "its own product line") is still asked.
- Held by `npm run test:home` ("Steps: nothing is asked twice, and nothing is asked that can't change the plan") and
  walked in a real browser by `npm run test:abroad` (24 of 24 sign-ups).

## Compared

A product that needs only to know who is there stops at the email and the code.† Placetta needs facts to build a
plan, so it cannot stop there; what it can do is show the plan after one line and ask the rest one at a time, only
for what it lacks. († not checked against any named product in this pass.)

## Waiting on the founder

Two steps could go, and both are his to decide because each changes how a legal yes is recorded.

1. **The date of birth screen** (`src/cloud/AgeGate.tsx`). Every new account types a date so Placetta can refuse
   anyone under 18. The same rule can be one sentence in the terms box ("I am 18 or older"). That removes a screen
   for every sign-up and stores no date at all; it also drops the check that a date gives.
2. **The terms box** (`#onb-agree`). A box, then a button. One button that reads "Agree and build my plan", with the
   terms linked beside it, is one step. The version agreed to is recorded either way.
