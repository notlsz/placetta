# The tea house on the landing page

The sample plan's shop (`#spCard`, "Qinghuan Tea House"). It was drawn flat, in lines and colors, until 2026-12-27, when the founder asked
for it "100,000x better". It is now a photograph of a model built from numbers: a white porcelain teahouse on still water, and with each of the
plan's eight permits a part of it becomes the real thing, until it is evening, the lanterns are lit and the door stands open. Nothing is drawn in 3D
on a visitor's machine: the page lays cut-outs of photographs over each other.

| File | What it does |
|---|---|
| `tea.py` | The model, its light and its water. State 0 is all porcelain; state k has the first k permits' parts real; 8 is the evening it opens. Two views: `wide` (the card on a computer) and `tall` (a phone) |
| `shoot.py` | Takes the finished pictures: 0, 8 and the stones whole, and for each permit only the part of the picture it changes (found on small pictures of every state taken first) |
| `pack.py` | Cuts out what each permit changed, saves two sizes of each, and writes `scripts/tea-house.json` (where each cut-out, stone, lantern and the kettle is) |
| `odelia.py` | Odelia as she stands on the stones |
| `glyphs.json` | The strokes of 清歡茶舍 and 茶, as outlines |

    export PYTHONPATH=<where bpy 5.3.1 is>          # pip install --no-deps --target <there> bpy==5.3.1; never a dependency of the site
    for v in tall wide; do python3 scripts/art/tea/tea.py /dev/shm/tea/low $v 800 14 0 1 2 3 4 5 6 7 8; done
    python3 scripts/art/tea/shoot.py /dev/shm/tea/low /dev/shm/tea/full tall 1290 28     # 40 minutes on two cores
    python3 scripts/art/tea/shoot.py /dev/shm/tea/low /dev/shm/tea/full wide 2400 26     # 90 minutes
    python3 scripts/art/tea/pack.py /dev/shm/tea/full site/img/tea scripts/tea-house.json
    node scripts/tea-house.mjs && npm run seo && npm run test:tea

- The files' names carry a mark of what is in them: a cut-out laid over another day's house would show (docs/LESSONS.md, 2026-12-27).
- The open shop is in the page itself; the rest is fetched as the card comes near (`thLoad`, site/landing.js), in the size the screen needs.
- The page's color under the card comes from the picture (`day` and `eve` in the JSON), so the picture's edge can't be seen.
