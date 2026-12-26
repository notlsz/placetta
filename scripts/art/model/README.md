# The places, as an architect's model

City Hall, a campus and its six stands, a community house and its six yards, and a shop with an inspector at the door: the pictures at
the top of /government, /universities, /nonprofits and /door, and beside the letter each of them ends with. Made on 2026-12-26 (the
founder: "make each page more professional not like a childrens toy", "change color of flag for gov building, make it display as the
country the city is in"). Everything is ours, built from numbers in `model.py`, with the studio and shapes of `scripts/art/emoji`.

**How it looks.** A model on a planner's table: plaster, limestone and pale oak, trees of foam, people in ink. One thing in it has
color, and it is the visitor's or what Placetta adds: the flag, the sign with their name, the awning, the goods on the stand.

```
mkdir -p /dev/shm/tmp /dev/shm/bl && TMPDIR=/dev/shm/tmp pip install --no-cache-dir --no-deps --target /dev/shm/bl bpy==5.3.1   # 900 MB, in memory
export PYTHONPATH=/dev/shm/bl
python3 scripts/art/model/model.py /dev/shm/em/look 480 12 hall            # half a minute: a look while drawing
python3 scripts/art/model/model.py /dev/shm/em/full 1320 64 hall           # the one to keep, four minutes on two cores
python3 scripts/art/emoji/pack.py /dev/shm/em/full site/img/places wide hall
npm run seo && node scripts/seo/og-places.mjs                              # the cards a friend sees over a link, drawn from the pages
rm -rf /dev/shm/bl                                                         # before scripts/push.sh: it is memory the checks need
```

- **The signs are blank and the pole is bare.** The page writes the visitor's own words on the sign and draws the cloth itself, at the
  corners the script prints (`SIGN` and `FLAG` in `site/places.js`). Move the camera, the ground or a sign, and copy the new numbers.
- **The flag is the country the office is in** (`src/site/flag.ts`), read by the one place reader the plans use. A place that isn't
  known flies none.
- The six stands and the six yards are one picture with a part photographed again (`FIRST`, `PART`): make the first of a kind first, and
  when what they share changes, make all six.
- The shop's sign by the register is `src/door/sign.ts`'s as it prints. Change one and change the other.
- `pack.py` thins the shadow and lets it go before the edge; under the base it was all but solid and showed as a black line, so for a
  place it is thinned there too.
- Real people, real buildings and real brands are not drawn here.
