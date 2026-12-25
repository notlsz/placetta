# Odelia on skis, and the snow lion

The pictures the holiday snow moves (`site/snow.js`, `site/img/snow/ski.webp`). One model of Odelia, built from numbers
and photographed in every pose of her run by a light simulator (Blender's Cycles, as a Python module), so a turn, a
flip and a stop are the same body seen from where it is, not one drawing tilted. Nothing is drawn in 3D on a visitor's
phone: the page moves 52 small pictures.

| file | what it does |
|---|---|
| `ski.py` | the model, its light, and `frames()`: the run, picture by picture (carve 12, flip 14, land 4, stop 8, wave 8, go 6) |
| `lion.py` | the snow lion at the end of the run. In the Song dynasty people built lions out of snow, not snowmen |
| `pack.py` | trims them, lays them on one sheet, and writes where each is into `site/snow.js` (`U` and `F`) |

To make them again (two cores: about five minutes):

    pip install bpy==5.3.1 pillow
    CELL=440 SAMPLES=48 python3 scripts/art/ski/ski.py <folder>/f
    CELL=440 SAMPLES=64 python3 scripts/art/ski/lion.py <folder>/lion.png
    python3 scripts/art/ski/pack.py <folder>/f <folder>/lion.png site/img/snow/ski.webp site/snow.js

`site/snow.js` counts on the order of `frames()`: a pose added in the middle moves the names it keeps (`CARVE`, `FLIP`,
`LAND`, `STOP`, `WAVE`, `GO`, `LION`). Then `npm run test:snow`.
