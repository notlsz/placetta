# The government page's 3D pictures

Three three.js scenes, rendered once to the images in `site/img/gov/` that `/government.html` shows. They are not part
of the build and the site never loads them: run them again only to change a picture.

| Scene | Picture | What it shows |
|---|---|---|
| `restaurant.html` | `restaurant.webp` | A noodle restaurant on its plinth, its permits arriving approved (the hero) |
| `docs.html` | `precheck.webp` | The applicant's floor plan, menu, equipment list and fee receipt; the equipment list flagged |
| `cityhall.html` | `report-en.webp`, `report-zh.webp` | City Hall, with the Monday report rising over it and last week's stacked behind |
| `icon.html` | `svc-*.webp`, `role-*.webp` | The four services and the three teams that sign off, as Devin draws its bots |

To render, in a scratch folder (three.js is not a dependency of this repo, and must not become one):

```
cp scripts/art/gov/* <scratch>/ && cd <scratch> && npm i three@0.170.0
python3 -m http.server 4940 &
export PLAYWRIGHT=<playwright>/index.mjs   # Chromium with WebGL through SwiftShader
node render.mjs "restaurant.html?w=1400&h=1400&cx=30.8&cy=21.8&cz=32.5&fov=22&tx=-0.6&ty=3.4&tz=1.1&pn=[[-0.80,0.36,36,0.70,0.14],[-0.62,0.64,38,0.74,0.06],[-0.34,0.80,40,0.8,-0.02],[-0.04,0.74,42,0.86,-0.1]]" hero.png 1400 1400
node render.mjs "docs.html?w=1500&h=1200&cx=-1.4&cy=9.6&cz=9.8&fov=28&tx=0.3&tz=-0.05&exp=1.1&lay=[[2.2,2.84,-2.3,0.12,-1.5,0.14,1],[2.2,2.84,1.3,0.22,-1.65,-0.1,1],[2.2,2.84,-0.5,0.5,1.15,0.05,0],[1.62,2.84,2.6,0.3,1.2,-0.16,1]]" docs.png 1500 1200
node render.mjs "cityhall.html?w=1500&h=1200&cx=29&cy=20&cz=34&tx=-1.4&ty=3.8&tz=1.4&rp=[-0.42,0.3,31,0.62,0.04]&st=[[-0.58,0.44,35,0.6,0.1],[-0.7,0.55,38,0.56,0.15]]" report-en.png 1500 1200
node render.mjs "cityhall.html?w=1500&h=1200&cx=29&cy=20&cz=34&tx=-1.4&ty=3.8&tz=1.4&rp=[-0.42,0.3,31,0.62,0.04]&st=[[-0.58,0.44,35,0.6,0.1],[-0.7,0.55,38,0.56,0.15]]&day=周一" report-zh.png 1500 1200
for k in precheck help report review; do node render.mjs "icon.html?k=$k&s=400" svc-$k.png 400 400; done
for k in permit secure buy; do node render.mjs "icon.html?k=$k&s=400" role-$k.png 400 400; done
```

Then to WebP: the hero cropped to what is drawn plus 24px and scaled to 1120 wide, alpha kept (quality 86); the
documents set on sky blue `#6A9BCC` and the report on sage `#629987`, each scaled to 1200x960 and 600x480 (quality 84); the icons scaled to 320 square, alpha kept
(quality 88). `pn` places each floating permit on screen (x and y from -1 to 1, its distance, turn and tilt); `lay`
places each document (width, depth, x, lift, z, turn, and 1 when it passes the check); `rp` places the report and
`st` the reports behind it, as `pn` does; `day` is the day on the report's calendar.
