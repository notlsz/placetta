# Odelia on skis, and the snow lion

The pictures the holiday snow moves (`site/snow.js`, `site/img/snow/run-<mark>.webp`). One model of Odelia, built from numbers
and photographed in every pose of her run by a light simulator (Blender's Cycles, as a Python module), so a turn, a
flip and a stop are the same body seen from where it is, not one drawing tilted. Nothing is drawn in 3D on a visitor's
phone: the page moves 81 small pictures.

| file | what it does |
|---|---|
| `ski.py` | the model, its light, and `frames()`: the run, picture by picture (carve 16, flip 20, land 4, stop 8, wave 8, go 6, spin 12, fall 6) |
| `lion.py` | the snow lion at the end of the run. In the Song dynasty people built lions out of snow, not snowmen |
| `pack.py` | trims them, lays them on one sheet, and writes where each is, and the file's name, into `site/snow.js` (`U`, `F`). The name carries a mark of what is in it, so no browser puts new places on a picture it kept |

To make them again (two cores: about fifteen minutes):

    pip install bpy==5.3.1 pillow
    CELL=560 SAMPLES=48 python3 scripts/art/ski/ski.py <folder>/f
    CELL=560 SAMPLES=64 python3 scripts/art/ski/lion.py <folder>/lion.png
    python3 scripts/art/ski/pack.py <folder>/f <folder>/lion.png site/img/snow site/snow.js

`site/snow.js` counts on the order of `frames()`: a pose added in the middle moves the names it keeps (`CARVE`, `FLIP`,
`LAND`, `STOP`, `WAVE`, `GO`, `SPIN`, `FALL`, `LION`). Then `npm run test:snow`.
