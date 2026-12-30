# The wall of paper, and what is behind it

Under the home page's first screen since 2026-12-30: the agencies' own forms cover the window, and as they come off, behind each one is
somebody the second the yes came. The founder: "be creative, be radically different … we sell a story, an epic story people buy and
believe in … a feeling, a dream, something intangible that evokes the 5 senses, pathos, ethos, logos." For a few hours it was the first screen
itself, and never live there: "move new hero below old hero". The first screen is the shop at night, whose windows are papered with the
same forms until they come down (`scripts/art/street/README.md`).

| File | What it is |
|---|---|
| `make.py` | Makes every picture in `site/img/yes`: the photographs in a phone's size and a computer's, the forms as folded sheets of paper, and the crew the five thousand sheets turn into |
| `site/yes.js` | How paper falls (a chain of 25 points seen from the side: it doesn't stretch and bends one way at a time); the sheets on the shop's windows; the wall: which sheet comes off when |
| `site/yes-more.js` | What a yes smells, sounds, tastes, feels and looks like, "Hear it", "High five", and the five thousand |
| `site/yes.css` | All of it but the shop, whose styles are in `site/landing.css`, "the sign" |
| `site/call.js` | "Book a call": a day, a part of it, an email |
| `scripts/yes-test.mjs` | `npm run test:yes` holds all of the above |

**The photographs** were made for the founder in November (docs/LANDING-PHOTOS.md) and are said to be illustrative right under the wall
(`vis.ill`). Nobody in them is a customer, and no line on them may say so. What each says ("Hiring our first 40 people in Texas.") was on
the home page before, and the permits named beside the five senses are the real ones each project needs.

**The forms** are the agencies' own blank pages (`site/img/paper`, from `scripts/seo/papers.mjs`), with their seals left off. None is filled
in here, so nobody's name is on one.

**A new tile.** Add the photograph to `PHOTOS` or the form to `FORMS`, run `make.py`, and add a `<figure class="ys-t">` to `site/index.html`:
`data-n` is its turn to fall, `--r` how crooked it was taped, `--m` its place on a phone, which shows eight (`ys-no` stays off phones, and
its first `<source>` keeps a phone from fetching it). Then `npm run seo`, `npm run test:yes` and `npm run test:hero`.

**What is laid over a photograph moves where its sense is and nowhere else**: steam off the bread, telephones flashing, a candle, two hands,
the red lights on the turbines, blinking together as the aviation rules have them do. The places are parts of the picture (0 to 1), read
off it. A picture that changes needs its places read again.
