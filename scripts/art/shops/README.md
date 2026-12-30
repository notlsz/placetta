# The forty-four shops, their pictures, and the film

Made on 2026-12-27 for the stage on the home page and /someday (docs/growth/SHARING.md, "Someday"). The founder: "Give odelia an instantly
viral feature", "Create a exceptional demo video of odelia performing difficult filings, licenses, visas super well", "build each as if you
were a local resident who was born there grew up there".

Everybody has a friend who says they'll quit and open a little place, and in each country it is a different place: a ramen counter in Japan,
a beach bar in Italy, a guesthouse in Dali, a goat farm on the Larzac. These are those forty-four, built from numbers in Blender: nobody's
building, no brand, no person. The street furniture is the country's own (a pillar of posters in Berlin, a red kettle of sap in Quebec).

| File | What it is |
|---|---|
| `shopkit.py`, `props.py`, `shops.py` | the studio, what stands about in it, and the 44 scenes. `python3 shops.py <out> 1024 12 jp` bakes one: every face laid flat, the light on it photographed by day and by night |
| `pack.py` | one file a shop (290 to 630 KB): the points, packed small, and the two pictures of light |
| `all.sh` | all of them into `site/img/shops`, one at a time, about two minutes each |
| `pictures.cjs wall`, `og` | the wall on /someday and the street the home page ends on; what a chat shows over each link |
| `film.html`, `film.mjs` | the film, wide and upright, in English and Chinese |
| `hard.json`, `hard/` | California's own liquor license forms, filled in by the product's own program, for the film |

The viewer is `site/toy.js`: one draw call for the shop, no library, the colors multiplied by the light that was photographed. So a phone
shows the light of a studio at the cost of a flat picture.

```
scripts/art/shops/all.sh jp                                            # after a change to a scene (needs bpy); then:
node scripts/art/shops/pictures.cjs wall && node scripts/art/shops/pictures.cjs og && npm run seo
PAPERS=scripts/art/shops/hard.json FILL=scripts/art/shops/hard node scripts/seo/papers.mjs    # after a change to one of the ABC's forms
node scripts/art/shops/film.mjs wide out en,zh                         # the film: 45 minutes on two cores with no graphics card
WAV=1 node scripts/art/shops/film.mjs wide out                         # its sound alone
```

**The film shows nothing the product doesn't do.** The eight Los Angeles forms and the eight of California's Department of Alcoholic Beverage
Control are the agencies' own, filled in by the code that fills a customer's (`src/forms/fill.ts`); in the film they carry an invented shop's
name. The floor area that disagrees, and the passport that runs out too soon after a trip, are two things she checks (`src/visas/prepare.ts`). Nothing is sent before the yes, the
weeks at the agencies are said to be weeks, and the passport and the ticket say SPECIMEN across them. It names no customer and makes no
promise about time. The clock in it is how long somebody would hold their breath, not how long a license takes.

A lamp's halo is drawn only for a bulb somebody in front could see (`shopkit.py`, six rays), or lights shine through walls. A sign's name is
drawn on a texture whose sides are powers of two, so it can be made smaller cleanly: a name read from across the street was jagged until it was.
A name longer than its board is made smaller, never cut.
