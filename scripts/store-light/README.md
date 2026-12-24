# The light in the store

`src/road/shop.ts` builds the store from numbers. What makes it look like a photograph is its light: how a lamp's glow
goes round the room, how the sky comes in at the window and reaches the back wall. That can't be worked out in a browser
sixty times a second, so it's worked out once, here, by a light simulator (Blender's Cycles, as a Python module), and kept
as five small pictures in `src/road/light/`:

| picture | what it holds |
|---|---|
| `full-lamps.webp`, `full-sky.webp` | how bright every corner of the finished store is: from its lamps, and from the sky |
| `bare-lamps.webp`, `bare-sky.webp` | the same for the room before anything is built, for the days it's still a drawing |
| `tint.webp` | the color of that light, written down exactly at a few points of every surface |
| `light.json` | how large they are, and how bright white is in each |

Brightness changes fast and color slowly, and a photograph's format stores both in the same coarse way, which left pink
and green stains on a white wall. Kept apart they are clean, and no larger. The browser puts them together once, as the
store loads (`gl.ts`, `TINT`).

The view multiplies the light by the lamps' and the sky's strength at that hour, and by what each thing is made of.
Nothing here runs in the browser or on a server, and nobody is asked for a picture: it costs nothing to run.

## When

After any change to a shape in `src/road/shop.ts` or `src/road/kit.ts` (a shape, not a color or a shader). Until then
`npm run test:road` says that the light was made for another arrangement of the store, and the view falls back to plain
light rather than light every corner wrong.

## How

    pip install bpy==5.3.1 oidn tbb numpy pillow opencv-python-headless
    npm run store:light          # 160 looks a dot, about 25 minutes on two processors
    npm run store:light 20       # rough, about 3 minutes, to see where things are

`TBB=<folder with libtbb.so.12>` if the cleaner can't find it. To compare the view with a photograph by the simulator
itself: `light.py <folder> look out.png "0,1.5,-1.2" "0,1.36,-8" 60 960 540 48` (the folder is what `export.ts` writes).

- `export.ts` writes out every corner, where it faces, where it stands on the light picture, and the lamps.
- `light.py` works the light out: the finished store, then the bare room; the lamps, then the sky. What only some stores
  have (a liquor shelf, a scale, a file on the shelf) is lit but throws no shade on the rest, so it can be left out.
- `clean.py` takes the simulator's grain away without smoothing across from one surface to the next, and writes them.
- A run that was interrupted goes on from the last picture it finished, if it's given the same folder.
