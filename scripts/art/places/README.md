# The little places on /government, /universities and /nonprofits

One three.js scene file, `places.html`, rendered once to the pictures in `site/img/places/`. They are not part of the build and
the site never loads three.js: run it again only to change a picture. Everything in them is ours, built from boxes, cylinders and
balls; the small icons beside them (`i-*`, `g-*`, `u-*`, `n-*`, `m-*`, `check`) are Microsoft's Fluent Emoji (`site/img/places/LICENSE`).

| `s` | `v` | Picture | What it shows |
|---|---|---|---|
| `hall` | | `hall.webp` | City Hall, its permit center's sign by the walk |
| `campus` | `coffee` `bakery` `truck` `shop` `app` `online` | `campus-*.webp` | A university hall and its clock tower, and a student's stand on the green |
| `house` | `pantry` `thrift` `rescue` `run` `kids` `arts` | `house-*.webp` | A community house, and what the group does in its yard |

One light, one camera and one plinth, so any two pictures of a kind can take each other's place on the page and only the stand
moves. **The signs are blank**: the page writes the visitor's own words on them (`site/places.js`, `SIGN`), at the four corners
this file prints when it is done (`window.probe.signs`, in the picture's own dots). Change the camera or a sign and those corners
change with it.

To render, in a scratch folder (three.js is not a dependency of this repo, and must not become one):

```
cp scripts/art/places/places.html scripts/art/gov/render.mjs <scratch>/ && cd <scratch> && npm i three@0.170.0
python3 -m http.server 4940 &
export PLAYWRIGHT=<playwright>/index.mjs   # Chromium with WebGL through SwiftShader
node render.mjs "places.html?s=campus&v=coffee" p-campus-coffee.png 1400 1200
```

Then cut to `hall` 20,84,1340,1134; `campus` 20,24,1340,1134; `house` 20,284,1350,1134 (left, top, right, bottom: the numbers in
`SIGN` are percents of these), let the soft shadow run out over the last 110 dots so no straight edge shows where it was cut, and
save as WebP at that size (quality 82) and at 680 wide (quality 80), alpha kept.
