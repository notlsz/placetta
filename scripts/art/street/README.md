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

`dark.py` turns the shop's lights off in that plate: the page opens on it, and then the shop is switched on.

The light box by the door is a built one (2026-12-26, `scripts/art/lit`): the clip's own had burnt out to a white shape with a ragged edge.
`sharp.py` and `dark.py` hang the new one in its place, lit and unlit. In front of the old one a person is whatever is broad and darker than its
white; everything else that moved there was the old box's own edge, and goes with it (it showed beside the new one for a while: look at every
frame somebody passes in, 22 to 35, 71 to 93 and 167 to 183, before the films are cut).

What `sharp.py` does after that (2026-12-26): the clip is 1,600 dots across and a laptop's screen is 2,560 or more, so the shop looked soft
beside its own letters. The street stands still, so it needs drawing only once: `master-plate.png`, twice its size (Real-ESRGAN x2plus,
https://github.com/xinntao/Real-ESRGAN, its weights fetched apart from this repository). Over that still, each frame gives only what
changes: its light, and whoever is in it. The guest and the people walking by are the film's own dots made larger, never drawn by a model:
no face is anybody's invention. A person is told from the street by how far each dot moves against how far the hand that held the camera
would have moved it. ENTRANCE is written again, since the model had misspelt it.

    git show <commit before 2026-12-24>:site/media/hero-open.mp4 > in.mp4
    pip install opencv-python-headless numpy pillow
    python3 scripts/art/street/street.py in.mp4 frames.npy          # the steady frames, 1.6 GB: put it on a disk with room
    python3 scripts/art/street/clean.py frames.npy master.mp4
    # plate2x.png: master-plate.png through Real-ESRGAN x2plus, any runner of it, 3,200 by 1,800
    python3 scripts/art/street/sharp.py master.mp4 master-plate.png plate2x.png master-sharp.mp4 still.png
    scripts/art/street/cut.sh master-sharp.mp4 site/media           # the six films, street.webp, street-l.webp, hero-poster.jpg
    python3 scripts/art/street/dark.py master-plate.png site/media/street-off.webp
    npm run lit:pictures                                            # the page's own words on the sign are lit on that wall
    npm run seo                                                     # the pages name each picture by its bytes

`street.webp` is the film's first frame: the picture under it until it plays, and what the snow reads the street's light
from (`site/snow.js`, `look`). The sign's wall, the canopy and the shop's foot are places in the 1600 by 900 frame that
the page's sheet is written to, and a phone's film is a window of that frame (`npm run test:seo` checks the two agree):
after a change that moves the shop, run `npm run test:hero` and `npm run test:doors`.
