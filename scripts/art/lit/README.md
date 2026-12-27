# The sign over the shop, and the light box by its door

The founder, 2026-12-26: "Just the sign right now it doesnt look realistic. Make it 100,000x better like its a real sign". It had been the
page's own letters with a glow round them. A real sign of this kind is a set of boxes: a lit acrylic face, metal sides a hand deep, and lamps
at the back that light the wall behind it. So one was built, in the film's own camera, and photographed by a light simulator (Blender's
Cycles); the page's maker (`src/site/lit.ts`) was fitted to that photograph, and builds any name or logo in a twentieth of a second on the
visitor's machine. Nothing here runs on the site.

- `camera.py` works out where the film's camera stood from the shop's own straight lines, and writes `camera.json`: for the wall (0.5 dots
  off on average, in a frame 1,600 wide) and for the light box, which hangs 58 degrees round (0.7).
- `letters.py` builds "Your brand" on that wall and photographs it, one kind of light at a time.
- `compare.py` adds those up as a camera does, has the page's maker draw the same letters, and says how far apart they are. On 2026-12-26, on and
  round the letters: 5.6 steps of 255 unlit, 5.9 lit.
- `lightbox.py` builds the light box and writes `../street/lightbox-on.png` and `lightbox-off.png`, which `sharp.py` and `dark.py` hang in
  the film where the cafe's own overexposed box was.

      pip install bpy OpenEXR opencv-python-headless numpy scipy fonttools brotli
      python3 scripts/art/lit/camera.py
      python3 scripts/art/lit/letters.py /tmp/letters 192
      python3 scripts/art/lit/compare.py /tmp/letters plate2x.png       # plate2x.png: ../street/README.md
      python3 scripts/art/lit/lightbox.py 256

What was taken from the photograph into `lit.ts`: the light the backs throw is three round spreads of 3.1, 8.75 and 28 dots (they follow it
with a correlation of .999); its colour goes from the lamp's to a deeper orange as it fades; a side is black to the eye beside a lit face and
only shows where it stands before a lit wall; the letters keep the street's light off the wall a little to their left and below. What the
founder will look at is the page, so after any change there: `npm run test:lit`, `npm run lit:pictures` (the page's own two words are pictures
made ahead), then the page itself at 1440 and 390, close up.
