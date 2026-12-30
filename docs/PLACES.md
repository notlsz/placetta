# The open places database

Added 2026-12-10. The founder, 2026-12-09: "Figure out why those mistakes happened and make locations in the future
smarter: add an open-source database of worldwide cities and countries and states and provinces so it doesn't happen
again."

## What it is

`public/data/places-v2.json` (934 KB, about 410 KB gzipped), served at `/app/data/places-v2.json`. It is
`places-v1.json`, the names as printed, put on shelves by the first letters of each name as compared: whoever loaded v1
filed all 38,000 names before it could find one, 140 ms of the 2 seconds of processor time a server instance has, to look
up two or three (2026-12-24). A shelf is opened when a name on it is asked for. v1 is kept as the source and for code
deployed before; `npm run test:places` proves v2 finds what v1 does for every name. It holds:

- 38,316 places: every US place of 1,000 people or more, and every place abroad of 15,000 or more, plus every capital
  and province seat. Each has its country, its first-level division and its population in thousands.
- 3,940 first-level divisions (states, provinces, prefectures, Länder) in 245 countries, with their ISO 3166-2 codes,
  their English names, a second English name where one is common, and a Chinese name where the source has one.
- 3,143 US counties and the states each name is in.

`src/geo/subdivisionCodes.ts` holds, for the 11 countries whose ISO code is also a US state's (CA, DE, IN, CO, ID, IL,
LA, MD, PA, AZ, SD), their division codes, so "Toronto, ON, CA" reads as Canada even before the file has loaded.

## Where it comes from, and its license

| Source | License | Used for |
|---|---|---|
| GeoNames, cities1000 (geonames.org), through the npm package `all-the-cities` 3.1.0 | CC BY 4.0 (package code MIT) | places, populations, divisions |
| GeoNames, second-level divisions, through the npm package `cities.json` 1.1.67 | CC BY 4.0 | US counties |
| ISO 3166-2 through the npm package `iso3166-2-db` 2.3.11 | MIT | division codes and names |

CC BY 4.0 asks for credit and a note of what was changed: the file's own `sources` field says both, and this page
does. Not used: `country-state-city` (GPL-3.0, would bind the code) and `@countrystatecity` (ODbL, share-alike on the
database). GeoNames' own download site (download.geonames.org) refused this environment, so the data came from the
npm registry, where the same GeoNames files are published as packages.

## The map's cities

Added 2026-12-19, for the Stores map (the founder: "drag and drop store to a new city, country to replicate just as
simply on the map. see insights, details for any city on earth"). `public/data/map-cities-v1.json` (641 KB, about
260 KB gzipped), served at `/app/data/map-cities-v1.json`: 15,738 places, every one of 40,000 people or more and every
capital and first-level seat, each with its country, its US state, its point to two decimals, its people in
thousands and its time zone (for the card's local time; the currency is the country's own, from `allCountries.ts`). Built by `scripts/places/build-map-cities.mjs` from GeoNames' cities15000 (CC BY 4.0), downloaded from
download.geonames.org on 2026-12-19 (it answered this time). The map fetches it the first time it is touched; it is in
no bundle and not on Odelia's server. The map's own Sources line credits GeoNames.

A tap on a country the map is showing, or a store dropped on the map, lands on the nearest of these cities within
400 km (a big city a little farther wins over a village at the tap). Its card shows its people, how far the nearest
store is, the time there and the money it's paid in, and what a store like the owner's would take there, planned the
way a copy is (`src/replicate.ts`). Rent and foot traffic are not in it: no open source holds them for every city, so
the card's Ask Odelia asks her to look them up with the source and date of every number, never to estimate them.

## States and provinces on the map

Added 2026-12-19 (the founder: "make each 50 state show clear borders in usa, province show in other countries like
china when clicked"). `public/data/admin1`, 240 countries, 3.1 MB in all, fetched only when that country is opened on the
Stores map and drawn as thin ink lines over it. The 53 with much to draw have a file each (`US.json` 58 KB, `CN.json`
51 KB); a smaller one is in its first letter's (`a.json` holds Andorra, the biggest letter is 124 KB, 34 KB as sent), 79 files in
all since 2026-12-26: the host takes 20,000 files, and 161 places were given back to it. A tapped
city's card names the state or province it is in. Built by `scripts/places/build-provinces.mjs` from Natural Earth's
admin-1 states and provinces at 1:10m (public domain), simplified to about 1/800 of the country's span and rounded to
0.01 degrees; the outer rings are wound clockwise for d3-geo. Natural Earth draws disputed lines one way; the map is for
orientation, as its own footnote says.

## A city's photo

Added 2026-12-19 (the founder: "add photos for different cities too, high resolution ones"). The city card on the
Stores map shows the lead picture of the city's English Wikipedia article (`src/cityPhoto.ts`), 960 pixels wide with
1.5x and 2x versions for sharp screens. The founder asked for copyright-free photos with no credit under them, so only a
file on Wikimedia Commons in the public domain or under CC0 is shown (neither asks for a credit); a CC BY or CC BY-SA
photo, which would need its author named, is passed over, as are an article that isn't about the city, a drawing and a
map. Many cities lead with a CC BY-SA photo and so have none: no photo is better than a wrong or uncredited one. Wikipedia can't be reached
from mainland China, so the card has none there. Tests: `npm run test:map`, on Wikipedia's answers as given.

## How it is read

`src/geo/gazetteer.ts` loads it and answers four questions for the place reader (`worldPlaces`, `src/forms/world.ts`),
which every part of the product goes through:

- `codeAbroad`: a two-letter code at the end that is both a country's and a US state's ("Fes, MA", "Vientiane, LA",
  "Panaji, GA, IN"). Every part before it is weighed for both readings, and the US wins a tie.
- `townThenCode`: a town and its state's code with no comma ("Shreveport LA", "a bakery in Lafayette LA").
- `cityInRegion` and `cityAbroadAlone`: a city with its province ("Nagpur, Maharashtra"), or a city of 900,000 people
  or more that no US place goes by, named alone ("Ulsan", "a restaurant in Nagpur").
- A city abroad matched only by a district's name that a US city of 50,000 also has is not it ("Hanoi Pho in
  Westminster" is not London).

The hand-typed lists (`src/geo/allCountries.ts`, `src/forms/usplace.ts`, the CITIES list in `src/forms/world.ts`)
still come first. The database settles what they leave open, and never turns a place the lists read as the US into
another country by itself, except through `codeAbroad`.

The readers that go through it: `worldPlaces` itself, the plan's state (`stateOf`, `src/plan/preview.ts`), the visa
routes' country (`countryOf`, `src/visas/index.ts`) and a form's address check (`placeOfAddress`,
`src/forms/addressCheck.ts`). Not yet: billing's count of states and countries (`placeOf`, `src/modules.ts`), which
the billing and monitor functions import from the source as it is; routing it through `worldPlaces` would pull the
whole forms library into both and past the server's size limit. It reads only the code at the end, so "…, Toronto, ON,
CA" would count California there.

Who loads it: the Node tests and scripts read it from the repo (`PLACETTA_NO_PLACES_DB=1` turns it off,
`PLACETTA_PLACES_DB` points at another file); the app fetches it in the background at start (`src/main.tsx`); the
server functions (agent-run, partner-api, mcp, monitor, and text-to-start) fetch it from the site once per isolate,
with a 3-second limit. Until it arrives, places are read by the lists alone, as before.

The first box on the website is a reader of its own (`src/site/where.ts`, 2026-12-26): it runs in the visitor's browser, answers as they
type and may not cost them this file. `npm run where` (part of `npm run guides:build`) picks 14,217 towns out of it into `site/where.txt`,
253 KB, about 100 KB as it is sent: American towns of 3,000 people or more, others of 100,000 or more, and every city the app knows by a Chinese
name. GeoNames is credited on its first line. `npm run test:where` holds it to the app: what the box says it read, the app must read too.

## Rebuilding it

    mkdir /tmp/places-src && cd /tmp/places-src
    for p in all-the-cities@3.1.0 cities.json@1.1.67 iso3166-2-db@2.3.11; do npm pack $p; done
    for f in *.tgz; do d=${f%-*}; mkdir -p $d; tar -xzf $f -C $d; done
    cd - && node scripts/places/build-gazetteer.mjs /tmp/places-src

    node scripts/places/index-gazetteer.mjs

The first script writes `public/data/places-v1.json` and `src/geo/subdivisionCodes.ts`, the second makes
`places-v2.json` of it (the same bytes for the same v1; `npm run test:places` fails when they disagree). Bump the `v2` in
the name, and the paths that read it, when the shape changes: functions deploy 50 minutes after the site.

## Tests

`npm run test:places` (in CI): 149 addresses from every continent, in the ways people write them, including every
place bug of 2026-12-09, and the US places that share a name or a code with a place abroad. With
`PLACETTA_NO_PLACES_DB=1` it shows what the lists alone read (123 of 149 on 2026-12-10).
