# Rehearsals: how Odelia practises every filing, and learns to file ones she never practised

The founder, 2026-12-29: "make sure she rehearsed all. make a self-improvement system ... where in the future she can work
even without prior rehearsal on completely new licenses/permits".

## The fleet

`worker/filer/src/rehearse.ts` gives the real worker each filing in the library with nothing but its address, on the agency's
own live page. She finds the form from there, puts each approved answer of a made-up business where the guards let it go, reads
it back, and goes on until the agency's own send button. `scripts/rehearse-paper.mts` does the same with every official PDF.
It runs weekly (`.github/workflows/rehearse.yml`, twelve machines, one site to one machine).

Nothing is ever sent: every request but a plain read is refused inside the browser, no account is made, no fee is paid. A page
closed to robots, behind a sign-in or asking whether a person is there is left alone and written down with that reason.

**What counts** (`src/coverage/rehearsals.ts`): every box of the agency's real form met, answered and read back or kept as a
question for the owner. A page of search boxes, a guide, a copy we made: none of them count. The counts and every reason are in
[COVERAGE-MAP.md](COVERAGE-MAP.md).

## What she learns, and the exam

1. **One filing in four is kept back for good**, by a hash of its name (`held`). Its form goes to `scripts/learn/exam.json.gz`.
2. **The others teach.** Each box is marked with what it asks for (`scripts/learn/taught.json.gz`), and
   `FLEET=1 npm run forms:learn` trains her word counts on them beside the forms mapped by hand.
3. **The exam decides.** `npm run learn:exam` scores her on the kept-back forms and prints totals only. It fails when she gets
   worse than the floor in `docs/eval-exam.json`, or when what she writes alone is right less than 95% of the time. It is in
   `npm run test:new-forms`, so CI stops a change that fails it.

**The first lesson was refused.** Taught 57 more forms, her word counts agreed with her rules more often and were wrong more often:
92.0% the same as the hand-checked maps, from 93.9%, and 86.2% right on the kept-back forms, from 87.7%. So the lesson isn't in her.
The third reader below is what moved the score, and it was built from what the open forms showed: her two readers can't tell whose
address a bare "City" is when its words are in a heading or the line above.

**Rules.** Whoever writes a rule, a map or a prompt never opens `exam.json.gz`. The marks are made by two readers who work
apart and see no answer of hers; a box they mark differently is left out. A form added to the library later is kept back or not
by the same hash, before anyone looks.

## How she reads a form nobody practised (`src/forms/draft.ts`, `src/forms/boxReader.ts`)

Three readers look at every box: rules about words and neighbours, word counts from every marked form, and a model that reads
the whole list of boxes at once. The model sees the form's words and none of the business's answers, and can only name a meaning
from our list.

| Who agrees | What happens |
|---|---|
| The model and one of the others | Written |
| The model alone, or a line with its own twist ("Billing address", "Project address") | Shown to the owner as one list, one yes |
| The others, where the model read the form and passed over the box | Asked. On the exam they were right 3 times in 27 |
| Office boxes, fees, signatures, ID numbers | Left alone, whoever reads them otherwise |

A form she has never filed always goes to the owner for review before anything is sent, and Placetta's team checks the first
filings of every form (`worker/filer/src/run.ts`, `reviewDue`). The first finished copy leaves its template
(docs/NEW-FORMS.md), so no later business pays for the reading again.

## The score (19 official forms kept back, 249 boxes a business can answer; 2026-12-29)

| | Written alone | Of those, right | With the owner's one yes |
|---|---:|---:|---:|
| Before: two readers | 28.5% | 87.7% | 37.8% |
| Now: three readers | 51.8% | 100% | 85.9% |

On 22 forms mapped by a person, each held out of the learning, the same three readers go from 28.0% to 61.5% written alone, and
from 42.5% to 86.9% with one yes. There, 90.4% of what she writes alone is the same as the map; most of the rest is the same
answer under a name only that map uses ("billing address", "records contact").

**What this doesn't say yet.**
- The third reader's answers were given by a stand-in, not by the model production runs. The exam's marks were made by readers
  of the same kind, so 100% is a ceiling, not a promise. The production model has to sit it before the number is quoted to anyone.
- The exam's forms are nearly all from the United States. The reader shapes American phones, ZIP codes and dates; forms abroad
  need their own shapes before the same score means anything there.
- It scores the questions many forms share. A question only one form asks is put to the owner in the form's words.
- No filing has been made for a real business. Rejections and corrections feed the same templates once there are some.
