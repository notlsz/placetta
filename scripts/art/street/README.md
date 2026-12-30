# The street behind the first screen

`site/media/street*` is the founder's film of a shop at night, made again from the clip that was there (2026-12-24, and
again on the 26th; the first is in git, `site/media/hero-open.mp4` before the 24th). The page lights the visitor's own
name on its sign (`site/landing.css` and `site/landing.js`, "the sign"), so the film has to be a shop that could be anybody's.

What `street.py` puts right:

- the clip was mirrored, so every sign in it read backwards (OPEN, EXIT, ENTRANCE): turned the right way round;
- it began and ended in black, so the page's first picture blinked black when the film took over: the black is cut;
- the hand that held the camera drifted 22 pixels: every frame is laid back on the middle one, found on the shop's own
  front above anybody's head;
- the cafe's name stood on its window: the glass is filled in over it, and people still pass in front of it.

What `clean.py` does after it:

- takes down the rest of that cafe's marks (the figure drawn on the left window, the sign on the light box, the painted
  figures next door, the CLOSED sticker), and turns the door's band from EXIT to OPEN;
- closes the loop behind a walker, where there used to be a one second dissolve with two crowds showing through each other;
- begins on the emptiest frame, and writes that street with nobody in it beside the film (`master-plate.png`).

`papers.py` tapes the agencies' own blank forms over the shop's windows (2026-12-30): the page opens on that picture, and then the forms come down
one by one and the shop is open (`site/yes.js`, "the shop's windows"). Paper on a window at night is lit from behind, so each sheet is the room's own light
through a printed page: what stands close to the glass throws a shape on it, and the guest at the window is somebody waiting. Where each hangs is written once, in
`site/yes.js`; the script takes them out of this same picture when they fall, so nothing more is fetched and nothing jumps. A phone is sent its own cut of it (`street-up-m`), the part of the frame its film shows. After moving one, run `papers.py`:
`npm run test:yes` fails until you do. `falling.jpg` is the page itself a second and a half in, with no sign on it, for the picture a shared link shows
(`scripts/seo/og.mjs`, homeCard).

`dark.py` turns the shop's lights off in that plate. From the 24th to the 30th the page opened on it, and then the shop was switched on; nothing shows it now.

The light box by the door is a built one (2026-12-26, `scripts/art/lit`): the clip's own had burnt out to a white shape with a ragged edge.
`sharp.py` and `dark.py` hang the new one in its place, lit and unlit. In front of the old one a person is whatever is broad and darker than its
white; everything else that moved there was the old box's own edge, and goes with it (it showed beside the new one for a while: look at every
frame somebody passes in, 22 to 35, 71 to 93 and 167 to 183, before the films are cut).

The clip is 1,600 dots across and a laptop's screen is 2,560 or more, so the shop looked soft beside its own letters. The street stands
still, so it needs drawing only once, at twice its size:

- `stack.py` lays 141 of the clip's own frames over each other on a finer grid. The hand that held the camera moved it by parts of a
  dot, so each frame has seen the shop from a slightly different place, and together they hold what one can't: the tiles behind the
  counter, the bottles, the paving. No model draws anything. For one day a model did (Real-ESRGAN), and the founder saw it at once:
  "it looks ai generated rn" (docs/LESSONS.md, 2026-12-26). It had made one smooth paint of metal, stone, wood and glass.
- `sharp.py` puts the light of each frame, and whoever is in it, over that street. A person is told from the street by how far each dot
  moves against how far the hand would have moved it, and is always the film's own dots. ENTRANCE is written again: it was filmed too
  small to read.
- `grade.py` is the colour. The clip came graded teal and orange, as nearly every made-up picture is; the blue comes down by nearly
  half, the orange by a quarter, the lamps go nearer white, and the dark street comes up enough to be seen. `sharp.py` gives it to the
  whole film and `dark.py` to the unlit street, so the two are the same street.
- The page does the rest (`site/landing.css`, `.sg-e`): the picture runs on behind the words before it falls into the night, and
  `site/img/grain.webp`, a tile of film grain as fine as a dot of the screen, lies over all of it.

    git show <commit before 2026-12-24>:site/media/hero-open.mp4 > in.mp4
    pip install opencv-python-headless numpy pillow
    python3 scripts/art/street/street.py in.mp4 frames.npy          # the steady frames, 1.6 GB: put it on a disk with room
    python3 scripts/art/street/clean.py frames.npy master.mp4
    python3 scripts/art/street/stack.py master.mp4 master-plate.png plate2x.png   # the street at 3,200 by 1,800, out of the film itself
    python3 scripts/art/street/sharp.py master.mp4 master-plate.png plate2x.png master-sharp.mp4 still.png
    scripts/art/street/cut.sh master-sharp.mp4 site/media           # the six films, street.webp, street-l.webp, hero-poster.jpg
    python3 scripts/art/street/papers.py                            # street-up, the shop with the forms on its windows, from street-l.webp
    npm run lit:pictures                                            # the page's own words on the sign are lit on that wall
    npm run seo                                                     # the pages name each picture by its bytes

`street.webp` is the film's first frame: the picture under it until it plays, and what the snow reads the street's light
from (`site/snow.js`, `look`). The sign's wall, the canopy and the shop's foot are places in the 1600 by 900 frame that
the page's sheet is written to, and a phone's film is a window of that frame (`npm run test:seo` checks the two agree):
after a change that moves the shop, run `npm run test:hero` and `npm run test:doors`.
