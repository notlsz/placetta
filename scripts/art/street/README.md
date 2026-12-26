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

    git show <commit before 2026-12-24>:site/media/hero-open.mp4 > in.mp4
    pip install opencv-python-headless numpy pillow
    python3 scripts/art/street/street.py in.mp4 frames.npy          # the steady frames, 1.6 GB: put it on a disk with room
    python3 scripts/art/street/clean.py frames.npy master.mp4
    scripts/art/street/cut.sh master.mp4 site/media                 # the four films, street.webp, hero-poster.jpg
    python3 scripts/art/street/dark.py master-plate.png site/media/street-off.webp
    npm run seo                                                     # the pages name each picture by its bytes

`street.webp` is the film's first frame: the picture under it until it plays, and what the snow reads the street's light
from (`site/snow.js`, `look`). The sign's wall, the canopy and the shop's foot are places in the 1600 by 900 frame that
the page's sheet is written to, and a phone's film is a window of that frame (`npm run test:seo` checks the two agree):
after a change that moves the shop, run `npm run test:hero` and `npm run test:doors`.
