# The demo at placetta.com/demo

A shop stands dark because it isn't allowed to open. Whoever is watching types a business, a city and a name; the
agencies' own forms fill; nothing happens until they say yes, out loud or by holding a button; each permission turns on
one light; the camera backs out through the window to their name over the door, then up over the city, where every one of
them lights its part and the name goes on a roof; then to the map, then to the Earth, where every light is a permission that
can be pressed and read at its source.

Over the city it offers to listen (`hear`). The power goes out, the screen says "Make some noise.", and what the room sounds
like brings the city back: a dog and its license, a crowd and the permit for where people gather. It's the ear and the engine of
`/ask` (`src/site/askEar.ts`, `src/ask/heard.ts`), fetched from the site only after a microphone was turned on; nothing it hears is
kept or sent. In the file somebody carries with them the site isn't there, so the scene isn't either.

It is one clock (`src/main.ts`) with twelve scenes. The film is the same page told what time it is, a frame at a time.

The music is off until the violin is in (`scripts/play-sound/README.md`); the pace is the same without it. Until then it was this: it kept time with its music, the track /ask's own (`src/site/ask-sound.ts`, `scripts/play-sound/`: "Vanguard" by Scott Buckley, CC BY 4.0, credited on the first screen),
up a step as the story goes. `steer` says which second of a scene is which second of ours, so whatever lands, lands on a
beat: the lines, a light a sixteenth as they're found, and after the yes, when the music stops and starts over, one light on
every beat. Without sound the pace is the same. It ends on white, with the logo and nothing else.

## How it's drawn

At every pixel the screen has, up to a 4K screen's worth, and without waiting on any of it:

- The room is 45 lights, each a picture of brightness 1,280 across. They're added up only when one of them changes: at 1,280 while it does, at 1,920 once it holds still. `fine`, one
  picture 3,840 across, says how much brighter a sharp render is at each point than that sum, so every edge and grain is there in any light (`set/detail.py`).
- What is soft is drawn small: haze and glow at a quarter and a sixteenth of the pixels. What has an edge is drawn at all of them.
- A machine that can't keep up is given fewer pixels while things move, after a run of late frames and not one (`src/site/steady.ts`,
  `npm run test:steady`), and all of them again as soon as the picture stands still.

## What's true in it, and how

- The plan, the forms and the answers on them come from the product's own code, imported, not copied (`src/engine.ts`:
  `src/once/`, `src/forms/coded.ts`, `src/sheet.ts`, `src/road/parts.ts`).
- Every number on the screen is counted or timed as it's shown, on the machine it's shown on. The example person and
  address say they are examples. The shop says it's a rendering.
- The papers are called the agencies' own forms and questions, not official forms: some are an agency's online questions, laid out by us
  (Los Angeles, a coffee shop: seven of the agencies' own forms and the seller's permit's questions).
- The map counts only the cities whose list is complete, and a city whose list isn't says so.
- "Come due again" counts the filings whose own source gives them a renewal or a report, and no other.
- Each light on the Earth stands in the town, state or country that asks for it. A press opens the agency's page.
- The city over the shop is not a map of theirs: how tall, how bright and whether there are hills behind is all that's theirs
  (`src/site/askPlaces.ts`).
- A sound whose permission isn't on an official page we've read says "to confirm".
- Nothing typed or said leaves the page. The ear that hears yes and no runs in it (`ear.js`): of people it had never
  heard, it took 95 yeses of 100 the first time, none for a no, and asks "Once more?" when it isn't sure.

## What's here

| | |
| --- | --- |
| `site/` | the page as it's served: `index.html`, `app.js`, `demo.bin` (the room's 45 lights, the plans, the forms, the way out, the library, in the order the scenes ask for them; it's read as it arrives) and the link's picture |
| `src/` | the page's code; `ear.js` and `ear-net.json`, the yes and no |
| `set/` | how the pictures were made: the shop lit one lamp at a time (`room.py`), the street (`street.py`), the way out seen again from its renders (`way.py`), the packers, and the fine picture laid over the small ones (`detail.py`) |
| `film/` | the film: `plan.py` says which second of each scene is on the screen at which sixteenth of the music, `capture.mjs` takes the page there 60 times a second, `make-film.sh` puts the white end and the track to them. `S=2` films it in 4K |

`npm run demo:build` writes `site/` again from `src/` and what's already packed in it; `DEMO_NEW=<folder>` takes newer
pictures and plans from there first. `npm run build` copies `site/` to `dist/demo/`. `npm run test:host` checks the pack.

Space, the right arrow or a clicker goes on; the left arrow goes back; `?` lists the keys. A link can carry a shop:
`/demo#coffee-shop--los-angeles--Moonleaf`. `/demo?play` runs by itself.
