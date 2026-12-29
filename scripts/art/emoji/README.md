# Our own 3D emoji

Made for /door, /government, /universities and /nonprofits on 2026-12-26 (the founder: "use custom designed emojis like
airbnb"). Every shape in them is ours, built here from numbers: no stock pictures, no downloads, no brand's mark. They are
photographed once by Blender's light simulator and kept as WebP; they are not part of the build, and the site loads
pictures and nothing else. Run this again only to change one.

| File | What it is |
|---|---|
| `kit.py` | The studio (one light, one camera, one box of paints) and the shapes: boxes, turned profiles, cut-out plates, tubes, wax |
| `things.py` | The emoji, one function each (`@thing("noodles")`) |
| `people.py` | The small people in the places: skin, hair, clothes, what is in their hands |
| `scenes.py` | The first places, kept for what a stand sells and a yard does: the ones on the pages are `scripts/art/model`'s |
| `make.py`, `pack.py` | Take the pictures; make the site's files of them |

```
mkdir -p /dev/shm/bl && pip install --no-cache-dir --no-deps --target /dev/shm/bl bpy==5.3.1   # 900 MB, in memory, never a dependency
export PYTHONPATH=/dev/shm/bl
python3 scripts/art/emoji/make.py /dev/shm/em/look 224 24 noodles          # four seconds: a look while drawing
python3 scripts/art/emoji/make.py /dev/shm/em/full 512 56 noodles          # the one to keep (160 samples for what is seen through: boba, wine, flask, magnifier)
python3 scripts/art/emoji/pack.py /dev/shm/em/full site/img/3d 320 noodles # …and who.webp, the eleven the sign's phone shows, in one
```

- **In the app** (since 2026-12-27) all 49 are one picture, `src/ob.webp`, seven by seven in the order of `OBS` (`src/obs.ts`):
  `python3 scripts/art/emoji/pack.py /dev/shm/em/full src/ob.webp app`; what the folder doesn't hold is taken from `site/img/3d`. `<Ob k="register" />`
  draws one (`src/Ob.tsx`), `clay` unpainted (not started yet), `part={.4}` painted that far up from the ground (a shop, by the licenses it has).
  Which one a license gets is read from its name; `npm run test:home` tries every form we hold.
- **On a page** an emoji is small and stands beside the word it is for: 38 to 60 px, on the page itself or a plain field (`--field`),
  never on a circle, and it doesn't hop or lean (the founder, 2026-12-26: "more professional not like a childrens toy"). Where a large
  picture is wanted, use a place (`scripts/art/model`) or the product's own screen.
- **Shadows.** The floor sees one lamp from straight above, so a thing never throws a long shadow; `pack.py` thins it and lets
  it go by its distance from the thing, following the outline (`soft`). Let go only at the picture's edge, a wide one was a grey
  square under the bowl, the time clock and the binder. `python3 scripts/art/emoji/pack.py site/img/3d site/img/3d soft` does it
  to pictures already packed; once is enough.
- **Bevels.** A sharp corner is rounded before it gets one (`heart()`), or the bevel runs out into a spike.
- A new emoji nothing shows, or a page asking for one that isn't there, fails `npm run test:seo`.
- Real people, real brands and other people's characters are not drawn here.
