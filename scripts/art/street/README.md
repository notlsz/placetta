# The street behind the first screen

`site/media/street*` is the founder's film of a shop at night, made again from the clip that was there (2026-12-24;
the first is in git, `site/media/hero-open.mp4` before that day). What was wrong with it, and what `street.py` does:

- it was mirrored, so every sign in it read backwards (OPEN, EXIT, ENTRANCE): turned the right way round;
- it began and ended in black, so the page's first picture blinked black when the film took over from it, and again
  every 16 seconds: the black is cut and the last second fades into the first, so the loop has no seam;
- the hand that held the camera drifted 22 pixels: every frame is laid back on the middle one, found on the shop's own
  front above anybody's head;
- the café's name stood on its window, another business's name on our first screen: the glass is filled in over it, and
  people still pass in front of it.

    git show <commit before 2026-12-24>:site/media/hero-open.mp4 > in.mp4
    pip install opencv-python-headless numpy pillow
    python3 scripts/art/street/street.py in.mp4 master.mp4
    scripts/art/street/cut.sh master.mp4 site/media 176

176 is the emptiest frame. `street.webp` is that frame: the picture the page opens on, and what the snow reads the
street's light from (`site/snow.js`, `look`).
