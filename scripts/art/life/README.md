# The eight jobs, as objects

`site/img/life/`: one small object for each of Odelia's eight jobs in "From the first permit to the last day" on the
home page (`#life`), in the list's order: `open` a shop with its door open, `renew` a license and the arrow that brings
it round, `inspections` the agency's checklist under a glass, `lease` a key and its tag, `repairs` a toolbox, `rent` the
month and the money, `books` the ledger, `move` a box packed for the next shop. Same colors and same chunky shapes as
the sixteen services (`scripts/art/services`), photographed by a light simulator, so they sit in one soft light.

    pip install bpy==5.3.1 pillow
    PX=640 SAMPLES=128 python3 scripts/art/life/life.py <folder>          # or: <folder> renew move
    python3 scripts/art/life/pack.py <folder> site/img/life               # 240 px square, all standing on one line
