# The store's photographs

`shop.ts` builds a store from numbers: a room of 6.4 by 10.6 metres with its counter, kitchen, seats and sign, every piece
of it marked with the license it stands for. Here it is photographed, once, by a light simulator (Blender's Cycles, as a
Python module), and the photographs are what the page shows. Nothing is drawn on anybody's phone: a visit loads a picture
or two and moves them.

| file | what it does |
|---|---|
| `kit.ts`, `mesh.ts`, `shop.ts` | the store's shapes, and the lines that draw each of them |
| `export.ts` | writes them out, three times finer than they were drawn |
| `sheet.ts`, `boards.py`, `sky.py` | the words and small drawings on things; the menu screens, which show two pictures taken on this same set; the sky |
| `views.json` | the places the photographer stands: seven in the store, and one across the street from it ("poster", "garage") |
| `photo.py` | takes a photograph: what everything is made of, the sun, the sky, the lamps, the lens |
| `marks.py`, `marks.c` | what goes with each photograph: the outline of every part, its drawing with the hidden lines left out, which part is nearest to every bit of wall and floor, the corners words are laid on |
| `pack.py` | AVIF, two sizes, into `src/road/photos/` |
| `two.mjs` | a place's finished and bare photographs in one file (`front.two`), as they are; `--open` takes them apart |
| `plan.sh` | the five photographs of the free plan's page, into `site/media/plan/` (below) |
| `night.sh`, `night-pack.py` | every view once more after dark, and the two sizes of each beside the day's (`-night`). Home shows the one it would be if its owner walked in now (`src/road/hour.ts`) |
| `line.py` | the ten animals that wait outside before a store opens (docs/LINE.md): modeled here, photographed in the light of `shop-shut`, one sheet into `site/media/plan/line.webp` |
| `icons.py` | the small clay things on that page's first question, into `site/img/kinds/`: `python3 icons.py <folder> [name ...]`, then WebP |

Each place is photographed twice, finished and bare (`-bare`). The page lays one over the other (`src/road/stage.ts`):
what is approved is the photograph, what isn't is its drawing on the bare room.

## When

After any change to a shape in `shop.ts` or `kit.ts`, or to a place in `views.json`. `npm run test:road` fails until then.
A change to `photo.py` (a material, the sun) needs only the photographs it touches.

## How

    pip install bpy==5.3.1 numpy pillow opencv-python-headless
    scripts/store-photo/make.sh <a folder to work in> [view ...]

It wants two skies in that folder, both public domain, from polyhaven.com: `rooitou_park_1k.hdr` and
`potsdamer_platz_1k.hdr`. On two cores a finished view takes about ten minutes and a bare one about five. Look at each
one at full size before it ships, the bare one first: it is what a new store shows.

Two pieces never share a face. Where the wall over the window and its posts lay in the same place, the simulator drew two
black squares, and no other check saw them: a black square with clean edges is that.

The room is a typical shop, not the customer's own, so the page says "The room is a rendering" under it. No real shop is
named in it, no item and no price is on its boards, and no license in it copies an official one.

## The front on /plan

The free plan's page (`src/site/plan.ts`) shows somebody's store before it exists: their name on the sign, paper on the
glass, a sheet less for each part of the work that's done. That is two photographs and some arithmetic on a canvas
(`src/site/front.ts`): the shut front, and the open one under it, uncovered a piece at a time. `plan.sh` takes them, from
one spot 14 metres across the street with the camera level, so every line of the shop is a straight line of the picture
and a point in metres is a point in pixels. The sign is photographed white and tinted on the page. The garage is for
businesses with no shop window: a warehouse, a repair shop, a food truck.

    scripts/store-photo/plan.sh <the folder make.sh worked in> [name ...]

The page says "A rendering" on the picture. The name on the sign is the one its owner typed, and never one of ours.
