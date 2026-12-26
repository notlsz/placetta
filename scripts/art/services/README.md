# The services page's sixteen objects

One three.js scene, `icon.html`, rendered once to the sixteen pictures in `site/img/services/` that `/services.html`
shows, one for each service in the list's order. Soft, chunky and solid-colored, the way Airbnb draws its categories,
in the site's own colors. They are not part of the build and the site never loads the scene: run it again only to
change a picture.

| k | Picture | The object |
|---|---|---|
| 1 | `open.webp` | A shop with its awning |
| 2 | `payments.webp` | A card and a coin |
| 3 | `marketplaces.webp` | A shopping bag with an approved label |
| 4 | `logistics.webp` | A parcel |
| 5 | `marketing.webp` | A megaphone |
| 6 | `brand.webp` | A palette and a brush |
| 7 | `strategy.webp` | Three bars and the line over them |
| 8 | `markets.webp` | A globe and a pin |
| 9 | `company.webp` | An office |
| 10 | `trademark.webp` | A seal with the registered mark |
| 11 | `storefront.webp` | A website in a browser window, with its products and a pointer |
| 12 | `insurance.webp` | An umbrella |
| 13 | `visas.webp` | A passport with a boarding pass in it |
| 14 | `certification.webp` | A report under a magnifying glass |
| 15 | `wholesale.webp` | A shelf of goods |
| 16 | `hiring.webp` | A staff badge and a coin |

To render, in a scratch folder (three.js is not a dependency of this repo, and must not become one), with
`render.mjs` from `scripts/art/gov`:

```
cp scripts/art/gov/render.mjs scripts/art/services/icon.html <scratch>/ && cd <scratch> && npm i three@0.170.0
python3 -m http.server 4940 &
export PLAYWRIGHT=<playwright>/index.mjs   # Chromium with WebGL through SwiftShader
for k in $(seq 1 16); do node render.mjs "icon.html?k=$k&s=640" $k.png 640 640; done
```

Then each to WebP at 320 square, alpha kept (quality 88), under the names above. Every object is scaled to fill the
same share of its square (`fit`, 3.05 of the 4 units the camera sees), so sixteen different shapes read as one set.
