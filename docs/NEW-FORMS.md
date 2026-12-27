# Forms Placetta never mapped

Odelia fills about 100 agency PDFs from box maps a person wrote and checked by filling a test copy (`src/forms/maps`).
Every other agency form is one she has never seen. This is how she works one out, and how well that holds.

## How she does it

1. **Read each box** (`src/forms/meaning.ts`, `readForm`). Its own words first (the tooltip, the box's name, or the label
   she reads off the page when the name is a code like `f1_2`), then its section (the parts of its name before the
   last), then the boxes beside it: City, State and ZIP take the address they follow; a title takes the name on its line.
   Each box gets a meaning (the business's legal name, the mailing address's ZIP code) or none.
2. **Check it against what the maps teach** (`src/forms/learned.json`, built by `npm run forms:learn`). The 86 mapped
   forms with fillable boxes hold 7,665 boxes, each with what it says and what it holds. A second reader (word counts per
   meaning) says what boxes worded like this one held. The two readers must agree for a box to be written without asking.
3. **Answer from what's on file** (`src/forms/draft.ts`, `answersOnFile`). The business's profile, then every filing it
   made, approved and filed ones first: an answer given once is reused on every form that asks it, with the filing it came
   from ("Your Texas sales tax permit, Mailing address"). Two filings that disagree are asked, never picked.
4. **Shape it to the box.** The street, city, state or ZIP of an address; an EIN as 12-3456789; a phone as 408-555-0142; a
   date as MM/DD/YYYY. A value that doesn't fit the box's length or shape is asked, never cut.
5. **Sort every box** (`src/forms/newForm.ts`, handed to Odelia by `fill_document`):
   - `write_now`: both readers agree and the answer is on file.
   - `confirm_with_owner`: one reader is sure. Put to the owner as one list, one yes.
   - `ask_owner`: each question once, by its meaning or in the form's own words.
   - `tick_boxes_to_decide`: the form's own choices (a type of action); she decides them from the job.
   - `left_blank_on_purpose`: the office's boxes, signatures, ID numbers, a second owner's lines, and a line the form asks
     only "if different" when it's the same.
6. **Read back** (`checkDraft`): every written value is checked against the answer it came from; one that doesn't match is
   taken off and asked. Then the filled copy goes to the owner's approval card like any filing.

On Odelia's server the work-out runs in the `forms` function (`src/server/newform-entry.ts`, built into
`supabase/functions/forms/newform.js`), which `agent-run` asks with the monitor key (`svc.formRoom`): `agent-run` has a
4.6 MB line and doesn't carry the reader and its model. In the app it runs in the browser.

Nothing is filed, paid or sent without the owner's approval. Where she can't understand a line, she reads the agency's
instructions for the form first (`web_fetch` on its official page), then asks.

## How well it holds (npm run forms:learn -- --eval, docs/eval-forms.json)

Each of the 86 mapped forms held out in turn: the learned reader trained on the other 85, and every box she would write
on her own compared with the hand-checked map.

| | Written | Same as the map | |
|---|---|---|---|
| Both readers agree (written) | 263 | 247 | 93.9% |
| One reader (owner confirms) | 208 | 159 | 76.4% |
| Entity tick boxes | 105 | 103 | |

Reading section headings (below) added 19 right boxes (247 + 159, up from 242 + 145) at about the same accuracy. Of the
16 written boxes that differ from the map, most hold the same answer under a line the map named for that form
only (the owner's mailing address on a health permit where the owner is the LLC; the applicant's printed name). About
three are wrong: a "Company Name" that was the workers' compensation insurer's, a W-7's "Name of company" (the
acceptance agent's), a California office's address read as the principal office's. Each is a box whose meaning was in
a heading above it, which her server doesn't read; the owner's card shows each value with the form's own words.

On the two agency forms no map was ever written for (IRS SS-4 and CBP 5106, filled by code in `src/forms/fill.ts`): she
wrote 21 boxes on her own, all 21 right.

She writes on her own about a quarter of the boxes that hold an answer another form asks too; counting the ones the owner
confirms, close to 40%. The rest she asks. That is the trade: fewer boxes filled alone, and the ones she fills, right.

Caveat: the rules in `readForm` were written while reading these 86 forms' misses, so the held-out score is the learned
reader's; the rules' own unseen score is the two never-mapped forms. Every new form she works out is the next test.

## Section headings

A box whose words say what but not whose ("City", "Telephone", "Name") takes the heading printed over its section
("OWNER INFORMATION", "Contact person"). The heading is the last thing read: the box's own words, its name's sections and
the boxes beside it on its line come first, because they sit closer. A form's title ("Food Establishment Plan Review")
and a question set large ("b. Select an ownership structure (choose one):") are never a heading. On Odelia's server the
headings are read off the page with the labels (`fill_document`'s reading of the numbered copy), for code-named boxes and
for boxes whose words leave whose open; the learner reads them with PDF.js (`src/forms/pageWords.ts`).

## Templates: every filled form makes the next one faster

A map is a form read by a person box by box. A template is made by filling the form once (`src/forms/formMold.ts`, `moldOf`).
Each copy a business approves says, box by box, which of its own answers was written there, so what a box holds is read
from the answer in it, whoever wrote it: Odelia, the owner or a specialist. Kept for every form, and never anybody's answer:

- what each box means ("the mailing address's city"). Where one copy can't tell two meanings apart (the owner is also the
  contact), both are kept until a business whose answers differ settles it;
- the lines only this form asks, in its own words, so the next business is asked them once, up front;
- the boxes copies left empty, the ticks every copy made, and digits-only numbers;
- the words printed beside each box and its section's heading. A form whose boxes are named by code is read off the page
  by the model once, on the first copy (up to one reading per 25 boxes), and never again.

**The next copy of the same form** starts from it (`pour`, `overlay`): two copies that agree, or one the form's own words
agree with, are written; one copy alone is offered for the owner's yes; two meanings still open are offered as a choice.
**A new edition** (same address, or half its boxes in common) keeps the boxes whose words still say the same and reads the
rest again (`carry`). A form's fingerprint is its boxes and where they sit, so an agency that moves a line and keeps the
box's name (`f1_5`) has made another form. **A form nobody filed** is offered what the same words held on other agencies'
forms (`withWords`). **A PDF with no boxes** starts from the places earlier answers landed, after they were checked and
moved; once two copies agree nobody looks at the page again.

What a later copy contradicts gives way once as many copies are against it as for it; a business that files again corrects
its own. An agency's template learns only from the agency's own file (`get_official_form`), never from an upload.

The lesson is kept when the owner says yes to the copy (`owner_confirmed`), or by itself when they approve the filing (a
trigger on `filings`; until then it is held in `form_mold_drafts`). Tables and merge: `supabase/migrations/
20261226210000_form_molds.sql`. Odelia's server asks for it through the `forms` function (`room.ts`: `words`, `work_out`,
`learn`). Who taught a template is a hash of the workspace and the form.

Measured on the 86 mapped forms (`npm run test:molds`, docs/eval-molds.json): three businesses with nothing in common file
each one, and the template sees only the filled boxes.

| | Written alone | Right | Of the answers on file: done | with one yes |
|---|---|---|---|---|
| Second business, before | 300 | 89.7% | 22.6% | 37.9% |
| Second business, from the first's copy | 464 | 95.9% | 37.5% | 68.8% |
| Third business, before | 478 | 93.1% | 36.8% | 37.4% |
| Third business, from two copies | 979 | 99.3% | 80.5% | 86.5% |
| New edition, before | 3 | 100% | 13.6% | 59.1% |
| New edition, from two copies of the old | 7 | 100% | 31.8% | 68.2% |
| Never seen, before | 290 | 89.3% | 21.8% | 37.0% |
| Never seen, with 86 other forms' words | 309 | 88.7% | 23.1% | 38.7% |

A form is started from its template in about 9 ms. The last rows are honest: other forms' words help a form nobody filed
only a little, because agencies word the same line differently and what is left open ("City", "Telephone") is whose, not
what. There the model reading the page is the reader, and the first approved copy is what makes the second one fast.
The new edition's rows are two forms and 22 answers: too few to lean on.

## Read back

After writing, the filled PDF is opened again and every box read (`readBackPdf`, `src/docFill.ts`): a box that didn't
keep its value (cut by its length, a choice the list lacks, a tick that didn't take) is taken off, the file written again
without it, and the line asked. The result says how many boxes were read back.

## Copy a store

`replicate_store` (`src/replicate.ts`, the "Copy this store" screen) plans one working store in every new place and opens
them all on one approval. Each new location's forms are now filled by meaning from every filing the business ever made
(`fillByMeaning`): the EIN given once on a Texas permit fills the EIN line of a Dallas health permit, whatever that form
calls it. What belongs to one place (its address, phone, size, seats, staff, hours, opening day) is never carried; two
filings that disagree leave the line for Odelia to ask.

## What would make her better

- **Headings for every box on the server.** Today only code-named boxes and bare "City"/"Telephone" boxes are read off
  the page; a box with a full tooltip whose section still matters ("Company Name" under workers' compensation) isn't.
- **Room on the server.** `agent-run` stands at its 4.6 MB line (0 KB left). The next feature that runs there needs a
  split, the way the form reader moved to the `forms` function.
- **Flat PDFs** (no fillable boxes) are still placed on the page by reading it (`fill_document`'s grid); the reader here
  works on fillable ones.
