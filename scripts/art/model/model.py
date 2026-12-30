"""The places at the top of /government, /universities, /nonprofits and /door, as an architect's models of them.

Plaster, limestone and pale oak, and one thing in color: what Placetta adds, or what is the visitor's own. The founder, 2026-12-26:
"make each page more professional not like a childrens toy". The shapes and the light simulator are scripts/art/emoji/kit.py's.

python3 model.py <folder> [wide] [samples] [names…]. Signs and the flagpole are left bare: the page writes the visitor's own words
on the sign and flies their country's flag (site/places.js, SIGN and FLAG), at the corners this prints when a picture is done, in
percents of it: top left, top right, bottom right, bottom left."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "emoji"))
from kit import *
import kit, random
from things import T, gloss, steel, gold
import scenes as Q   # what a stand sells and a yard does, small and in its own colors

# the materials of a model: nothing is as white as the paper it is planned on, and nothing shines but the brass
PLASTER, LIME, STONE, BOARD, LAWN, FOAM, BONE, INK, GLASS, NAVY, BRASS, OAK = "#F1EDE4", "#E6E0D3", "#D5CDBD", "#F6F3EC", "#DCDFCF", "#BFC8AE", "#D9D7CA", "#34363C", "#AEBAC2", "#17325C", "#B8925A", "#C9AC86"
pl = lambda c=PLASTER, r=.82: mat(c, r, "matte")
brass = lambda: mat(BRASS, .3, "metal", r=.34)
glass = lambda: mat(GLASS, .22, "paint", coat=.5)
oak = lambda: mat(OAK, .5, "wood", scale=(.5, 5, 5))


def corners(name, pts):
    for i, p in enumerate(pts): e = bpy.data.objects.new(f"{name}{i}", None); bpy.context.scene.collection.objects.link(e); e.location = p


def plinth(w=9.8, d=7.4, lawns=()):
    """The table's board: oak, with the ground laid on it."""
    plate(rrect(w, d, .16), .36, (0, 0, -.25), oak(), .03, (0, 0, 0)); plate(rrect(w - .14, d - .14, .12), .07, (0, 0, -.035), pl(BOARD, .9), .012, (0, 0, 0))
    for (x, y, W, D) in lawns: plate(rrect(W, D, .1), .05, (x, y, .012), pl(LAWN, .95), .012, (0, 0, 0))


def foam(r, at, c=FOAM, seed=0, squash=1):
    """A tree's crown as models have them: a ball of foam, its surface broken."""
    o = ball(r, at, pl(c, .95), (1, 1, squash)); t = bpy.data.textures.new("foam", "CLOUDS"); t.noise_scale = .13 * max(r, .3) / .5; t.noise_depth = 3; m = o.modifiers.new("d", "DISPLACE"); m.texture = t; m.strength = .11 * r / .5; m.mid_level = .5; m.texture_coords = "GLOBAL"
    s = o.modifiers.new("sub", "SUBSURF"); s.levels = s.render_levels = 1; o.modifiers.move(len(o.modifiers) - 1, 0); return o


def tree(x, y, s=1.0, c=FOAM, seed=0):
    r = random.Random(seed + int(x * 13 + y * 7)); rod((x, y, 0), (x, y, .95 * s), .042 * s, pl("#A89880", .9), .004); foam(.56 * s, (x, y, 1.34 * s), c, seed, .96); foam(.34 * s, (x + (.24 + r.random() * .08) * s, y - .12 * s, 1.06 * s), c, seed + 1); foam(.3 * s, (x - .27 * s, y - .04 * s, 1.12 * s), c, seed + 2)


def hedge(x, y, w, d, h=.26): o = box((w, d, h), (x, y, h / 2), pl(FOAM, .95), .05); t = bpy.data.textures.new("h", "CLOUDS"); t.noise_scale = .1; o.modifiers.new("s", "SUBSURF").render_levels = 4; o.modifiers["s"].subdivision_type = "SIMPLE"; m = o.modifiers.new("d", "DISPLACE"); m.texture = t; m.strength = .05; m.texture_coords = "GLOBAL"; return o


def figure(at, turn=0, h=.74, c=INK, walk=0, hold=None, arm=None, coat=False, bag=None, legs=None, head=None, gloves=None):
    """Somebody, at the model's scale: seven heads tall, no face. walk: the length of the step; arm: a hand's place; hold: what is in it.
    legs, head, gloves: their colors, where they aren't the rest's."""
    k = h / 1.72; m = pl(c, .7); ml, mh, mg = [pl(x, .7) if x else m for x in (legs, head, gloves)]
    def f():
        hip, sh, w = .90 * k, 1.42 * k, .085 * k
        for s in (-1, 1): foot = (s * .085 * k, s * walk * k - .02 * k, .05 * k); knee = (s * .088 * k, s * walk * .35 * k - .035 * k * bool(walk), .48 * k); tube([(s * .075 * k, 0, hip), knee, foot], .062 * k, ml); ball(.07 * k, (foot[0], foot[1] - .06 * k, .035 * k), ml, (.85, 1.7, .5))
        lathe(curve([(0, (.62 if coat else .84) * k), ((.19 if coat else .145) * k, (.64 if coat else .86) * k), (.150 * k, 1.05 * k), (.165 * k, 1.27 * k), (.150 * k, 1.42 * k), (.05 * k, 1.47 * k), (.045 * k, 1.53 * k), (0, 1.54 * k)]), m=m, n=48).scale = (1.12, .74, 1)
        ball(.105 * k, (0, -.012 * k, 1.625 * k), mh, (.88, 1, 1.13)); head and cyl(.047 * k, .09 * k, (0, 0, 1.50 * k), mh, .004)
        hands = arm or ((.23 * k, .03 * k - walk * .45 * k, .84 * k), (-.23 * k, .03 * k + walk * .45 * k, .84 * k))
        for s, p in zip((1, -1), hands): a = Vector((s * .178 * k, 0, 1.38 * k)); p = Vector(p); mid = (a + p) / 2 + Vector((s * .05 * k, .05 * k, 0)); tube([tuple(a), tuple(mid), tuple(p)], .045 * k, m); ball(.048 * k, tuple(p), mg)
        if bag: box((.13 * k, .30 * k, .24 * k), (.27 * k, 0, .70 * k), pl(bag, .7), .02 * k)
        if hold: hold(k)
    group(f, at, (0, 0, turn))


def paper(k, z=1.02, y=-.33, w=.24, tilt=-28, c="#FFFFFF"): box((w * k, .008, .32 * k), (0, y * k, z * k), pl(c, .6), .002, (tilt, 0, 0))


def lamp(x, y, h=1.35): cyl(.07, .05, (x, y, .025), pl(INK), .01); rod((x, y, 0), (x, y, h), .020, pl(INK), .002); ball(.085, (x, y, h + .07), mat("#FFF4DA", .3, "glow", e=.55))


def bench(x, y, turn=0): group(lambda: (box((1.0, .30, .035), (0, 0, .22), oak(), .008), [box((.05, .26, .2), (dx, 0, .1), pl(LIME), .008) for dx in (-.38, .38)]), (x, y, 0), (0, 0, turn))


def window(x, y, z, w, h, side=0, arch=False, bars=1):
    """A window in a wall that faces -y (side 0) or -x (side 1): a reveal, a sill, a frame, and glass."""
    def f():
        if arch: r = w / 2; pts = [(-w / 2, -h / 2), (w / 2, -h / 2)] + [(math.cos(math.pi * i / 14) * r, h / 2 - r + math.sin(math.pi * i / 14) * r) for i in range(15)]; big = [(px * 1.22, py * 1.0 + (.05 if py > 0 else -.03)) for px, py in pts]; plate(big, .05, (0, -.02, 0), pl(LIME), .008); plate(pts, .04, (0, -.035, 0), glass(), .004)
        else: box((w + .11, .06, h + .11), (0, -.02, 0), pl(LIME), .01); box((w, .04, h), (0, -.045, 0), glass(), .004)
        [box((.016, .02, h * (.86 if arch else 1)), (w * (i + 1) / (bars + 1) - w / 2, -.07, -(h * .06) if arch else 0), pl(PLASTER), .002) for i in range(bars)]; box((w, .02, .016), (0, -.07, h * .08), pl(PLASTER), .002); box((w + .2, .11, .045), (0, -.05, -h / 2 - .055), pl(LIME), .008)
    group(f, (x, y, z), (0, 0, -90 if side else 0))


def column(x, y, z, h, r=.095):
    box((r * 2.7, r * 2.7, .06), (x, y, z + .03), pl(LIME), .008); lathe([(0, 0), (r * 1.22, 0), (r * 1.28, .03), (r * 1.16, .06), (r * 1.02, .085), (r, .12), (r * 1.01, h * .36), (r * .84, h - .15), (r * .92, h - .13), (r * .84, h - .11), (r * 1.18, h - .06), (0, h - .06)], (x, y, z + .06), pl(), n=40); box((r * 2.9, r * 2.9, .055), (x, y, z + h + .03), pl(LIME), .008)


def pediment(x, y, z, w, h, d, face=True):
    plate([(-w / 2, 0), (w / 2, 0), (0, h)], d, (x, y, z), pl(), .012); s = math.hypot(w / 2, h); a = math.degrees(math.atan2(h, w / 2))
    for k in (-1, 1): box((s + .07, d + .16, .07), (x + k * w / 4, y - .01, z + h / 2 + .03), pl(LIME), .01, (0, k * a, 0))
    if face: plate([(-w * .36, .07), (w * .36, .07), (0, h * .80)], .04, (x, y - d / 2 - .012, z), pl(STONE), .006)


def monument(x, y, w=3.0, h=.92, turn=-9, base=LIME):
    """The low sign in front: a dark face, a thin stone edge, a step under it."""
    def m():
        box((w + .46, .56, .10), (0, 0, .05), pl(STONE), .012); box((w + .16, .24, h + .24), (0, 0, .10 + (h + .24) / 2), pl(base), .016); box((w, .27, h), (0, 0, .24 + h / 2 - .02), mat(NAVY, .42, "paint", coat=.15), .008)
        z = .22 + h / 2; corners("sign", [(dx * (w / 2 - .08), -.142, z + dz * (h / 2 - .06)) for dx, dz in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
    have = set(bpy.data.objects); group(m, (x, y, 0), (0, 0, turn))


def flagpole(x, y, z, h, fly=1.52, turn=0, name="flag"):
    """A bare pole. The cloth is the page's: as long as three halves of its height, out to the right of it."""
    lathe([(0, 0), (.10, 0), (.10, .05), (.05, .09), (0, .09)], (x, y, z), brass(), n=32); rod((x, y, z), (x, y, z + h), .024, brass(), .002); ball(.052, (x, y, z + h + .04), brass()); a = rad(turn); H = fly / 1.5; t = z + h - .07
    corners(name, [(x + .03 * math.cos(a), y, t), (x + (.03 + fly) * math.cos(a), y + (.03 + fly) * math.sin(a), t), (x + (.03 + fly) * math.cos(a), y + (.03 + fly) * math.sin(a), t - H), (x + .03 * math.cos(a), y, t - H)])


# ---------------------------------------------------------------- City Hall
S = {}
def scene(name): return lambda f: S.setdefault(name, f)


def cityhall():
    P, L, W, D, H, b = pl(), pl(LIME), 5.7, 2.5, 1.98, .44
    # the podium and its steps
    box((W + .5, D + .5, b), (0, 0, b / 2), L, .015); box((W + .3, D + .3, .06), (0, 0, b + .02), P, .01)
    for i in range(6): d = .16 * (6 - i); box((3.1 + .0 * i, d, b / 6), (0, -(D + .5) / 2 - .52 - d / 2 + .0, b / 6 * (i + .5)), P, .008)
    box((3.1, .56, b), (0, -(D + .5) / 2 - .26, b / 2), P, .01); [box((.2, 1.62, b + .10), (dx, -(D + .5) / 2 - .74, (b + .10) / 2), L, .012) for dx in (-1.68, 1.68)]
    # the body, its corners, its cornice, its parapet
    z = b + .05; box((W, D, H), (0, 0, z + H / 2), P, .012); [box((.26, .26, H), (dx * (W / 2 - .10), dy * (D / 2 - .10), z + H / 2), L, .01) for dx in (-1, 1) for dy in (-1, 1)]
    box((W + .06, D + .06, .05), (0, 0, z + 1.02), L, .008); box((W + .30, D + .30, .10), (0, 0, z + H + .03), L, .014); box((W + .16, D + .16, .05), (0, 0, z + H - .05), P, .008)
    n = 46; [box((.05, .05, .05), (-(W + .2) / 2 + (W + .2) * i / (n - 1), -(D + .26) / 2 + .02, z + H - .035), L, .004) for i in range(n)]; [box((.05, .05, .05), (-(W + .26) / 2 + .02, -(D + .2) / 2 + (D + .2) * i / 19, z + H - .035), L, .004) for i in range(20)]
    [box(s, p, P, .01) for s, p in (((W - .1, .10, .26), (0, -D / 2 + .06, z + H + .21)), ((W - .1, .10, .26), (0, D / 2 - .06, z + H + .21)), ((.10, D - .1, .26), (-W / 2 + .06, 0, z + H + .21)), ((.10, D - .1, .26), (W / 2 - .06, 0, z + H + .21)))]
    # windows: two floors, either side of the portico, and down the side
    for x in (-2.42, -1.80, 1.80, 2.42): window(x, -D / 2, z + 1.50, .30, .62); window(x, -D / 2, z + .50, .30, .66, arch=True)
    for y in (-.80, -.27, .27, .80): window(-W / 2, y, z + 1.50, .30, .62, 1); window(-W / 2, y, z + .50, .30, .66, 1, True)
    # the portico: six columns, what they carry, and the doors behind them
    y = -D / 2 - .52; h = 1.66; [column(-1.22 + i * .488, y, z - .02, h, .094) for i in range(6)]; box((2.86, .74, .10), (0, y + .20, z + h + .09), L, .01); box((2.80, .68, .16), (0, y + .20, z + h + .21), P, .01); box((3.02, .84, .06), (0, y + .18, z + h + .32), L, .01); pediment(0, y + .20, z + h + .35, 2.98, .62, .66)
    box((2.5, .05, h), (0, -D / 2 - .02, z + h / 2), pl(STONE), .005); [(box((.44, .05, 1.10), (dx, -D / 2 - .05, z + .56), mat("#6E5A43", .5, "wood"), .01), box((.44, .05, .30), (dx, -D / 2 - .05, z + 1.30), glass(), .006)) for dx in (-.73, 0, .73)]
    # the drum, the dome, the lantern
    t = z + H + .08; lathe([(0, 0), (1.22, 0), (1.22, .16), (1.12, .18), (1.12, .30), (0, .30)], (0, .10, t), L, n=96); lathe([(0, 0), (.90, 0), (.90, .62), (0, .62)], (0, .10, t + .30), P, n=96)
    [column(math.cos(a) * 1.0, .10 + math.sin(a) * 1.0, t + .30, .50, .042) for a in [2 * math.pi * (i + .5) / 20 for i in range(20)]]; [group(lambda: box((.13, .05, .36), (0, -.90, .32), glass(), .01), (0, .10, t + .30), (0, 0, 360 * i / 20)) for i in range(20)]
    lathe([(0, 0), (1.10, 0), (1.14, .05), (1.14, .10), (1.02, .12), (1.02, .24), (0, .24)], (0, .10, t + .92), L, n=96); R = .98; dome = [(R * math.cos(a), R * 1.06 * math.sin(a)) for a in [math.pi / 2 * i / 30 for i in range(29)]]; lathe(dome + [(0, R * 1.055)], (0, .10, t + 1.16), P, n=128)
    for i in range(16):
        a = 2 * math.pi * (i + .5) / 16; tube([(math.cos(a) * r * 1.006, .10 + math.sin(a) * r * 1.006, t + 1.16 + q) for r, q in dome[:27:2]], .020, L)
    lathe([(0, 0), (.24, 0), (.24, .06), (.17, .08), (.17, .40), (.23, .42), (.23, .47), (0, .47)], (0, .10, t + 2.17), L, n=64); [box((.05, .05, .27), (math.cos(a) * .175, .10 + math.sin(a) * .175, t + 2.41), pl(STONE), .004) for a in [math.pi * i / 4 for i in range(8)]]; lathe([(.22 * math.cos(a), .24 * math.sin(a)) for a in [math.pi / 2 * i / 14 for i in range(14)]] + [(0, .24)], (0, .10, t + 2.64), P, n=64)
    return t + 2.87


@scene("hall")
def hall():
    plinth(lawns=((-3.05, -.3, 3.2, 6.2), (3.95, -.3, 1.5, 6.2), (.2, 3.32, 9.3, .42))); at = (.95, 1.05, 0); top = [0]
    def f(): top[0] = cityhall()
    group(f, at, scale=1.08); flagpole(at[0], at[1] + .108, top[0] * 1.08 - .02, 1.42, 1.62)
    # the way in: pavers, two lamps, hedges along the front
    [box((.60, .60, .02), (.95 - 1.24 + i * .62, -3.28 + j * .62, .012), pl(("#FBF9F4", "#F3EFE6", "#F8F5EE")[(i * 2 + j) % 3], .9), .005) for i in range(5) for j in range(4)]; [lamp(x, -1.52, 1.18) for x in (-.88, 2.78)]
    monument(-2.95, -2.05, 3.05, .96, -8); hedge(-2.75, -.78, 2.6, .22); hedge(3.95, -.78, 1.1, .22); tree(-4.25, .55, .98); tree(-3.72, 2.05, 1.12, BONE, 3); tree(-2.95, 3.1, 1.0, FOAM, 5); tree(4.42, .2, .92, BONE, 7); tree(4.45, 2.3, 1.02, FOAM, 9); tree(4.38, -2.35, .86, FOAM, 11)
    figure((.55, -2.35, .02), 172, .72, walk=.20, bag="#8A6A48"); figure((1.32, -2.92, .02), 188, .74, walk=.16, hold=lambda k: paper(k), arm=((.10 * .43, -.30 * .43, .98 * .43), (-.10 * .43, -.30 * .43, .98 * .43)), c="#4A4D55"); figure((1.72, -2.62, .02), 20, .71, c="#6B6E76"); figure((.98, -1.02, .30), 5, .72); figure((-.62, -3.05, .02), 96, .73, walk=.22, c="#5A5D66", bag="#34363C"); figure((3.32, -2.2, .02), -62, .70, walk=.18, c="#4A4D55")


# ---------------------------------------------------------------- a college, and what one of its students opens on the lawn
def roof(w, d, h, at, c=STONE, over=.16, along="x"):
    """A gable roof: two slopes with a thickness, a ridge, and the wall's triangle under them."""
    def f():
        a = math.degrees(math.atan2(h, d / 2)); L = math.hypot(d / 2 + over, h * (d / 2 + over) / (d / 2))
        for k in (-1, 1): box((w + over * 2, L, .07), (0, k * (d / 2 + over) / 2, h - h * (d / 2 + over) / d), pl(c), .008, (-k * a, 0, 0))
        box((w + over * 2, .09, .06), (0, 0, h + .035), pl(LIME), .01)
        for k in (-1, 1): plate([(-d / 2, 0), (d / 2, 0), (0, h - .05)], .08, (k * (w / 2 - .04), 0, 0), pl(), .004, (90, 0, 90))
    group(f, at, (0, 0, 0 if along == "x" else 90))


def clock(r, at, turn=0):
    def f(): cyl(r * 1.12, .05, (0, 0, 0), pl(LIME), .01, (90, 0, 0)); cyl(r, .06, (0, -.012, 0), pl("#FBF9F4", .6), .006, (90, 0, 0)); [box((.018, .02, .055 if i % 3 else .09), (math.sin(rad(30 * i)) * r * .84, -.045, math.cos(rad(30 * i)) * r * .84), pl(INK), .002, (0, 30 * i, 0)) for i in range(12)]; box((.028, .02, r * .56), (-.13 * r, -.052, .24 * r), pl(INK), .004, (0, -28, 0)); box((.020, .02, r * .78), (.30 * r, -.056, .20 * r), pl(INK), .004, (0, 58, 0)); cyl(.03, .03, (0, -.055, 0), brass(), .004, (90, 0, 0))
    group(f, at, (0, 0, turn))


def college():
    P, L, W, D, H, b = pl(), pl(LIME), 6.3, 1.9, 1.62, .16
    box((W + .3, D + .3, b), (0, 0, b / 2), L, .01); box((W, D, H), (0, 0, b + H / 2), P, .01); box((W + .10, D + .10, .07), (0, 0, b + H), L, .01); box((W + .06, D + .06, .05), (0, 0, b + .52), L, .006); roof(W, D, 1.02, (0, 0, b + H + .03))
    for i in range(9):
        x = -W / 2 + .36 + i * (W - .72) / 8
        if abs(x - .55) > .95: window(x, -D / 2, b + 1.02, .30, .86, arch=True); box((.11, .16, H - .1), (x + (W - .72) / 16, -D / 2 - .05, b + (H - .1) / 2), L, .01) if i < 8 and abs(x + .35 - .55) > .95 else None
    for y in (-.55, 0, .55): window(-W / 2, y, b + 1.02, .28, .80, 1, True)
    for x in (-2.35, -1.25, 2.45):   # dormers
        def dorm(): box((.42, .5, .34), (0, .1, .17), P, .008); window(0, -.15, .19, .20, .22); roof(.5, .46, .22, (0, .1, .34), over=.05, along="y")
        group(dorm, (x, -.62, b + H + .20))
    # the tower
    x, w, t = .55, 1.34, 4.05; y = -.42; box((w, w, t), (x, y, b + t / 2), P, .012); [box((.17, .17, t + .12), (x + dx * (w / 2 - .03), y + dy * (w / 2 - .03), b + (t + .12) / 2), L, .012) for dx in (-1, 1) for dy in (-1, 1)]; [box((w + .10, w + .10, .06), (x, y, b + z), L, .008) for z in (1.62, 2.92, 4.02)]
    plate([(-.33, 0), (.33, 0)] + [(math.cos(math.pi * i / 16) * .33, .86 + math.sin(math.pi * i / 16) * .33) for i in range(17)], .10, (x, y - w / 2 - .02, b), L, .01); plate([(-.24, 0), (.24, 0)] + [(math.cos(math.pi * i / 16) * .24, .86 + math.sin(math.pi * i / 16) * .24) for i in range(17)], .10, (x, y - w / 2 - .05, b), mat("#6E5A43", .5, "wood"), .006); [box((.9, .16 * (3 - i), .05), (x, y - w / 2 - .08 * (3 - i), .05 * i + .03), P, .006) for i in range(3)]
    window(x, y - w / 2, b + 2.12, .26, .62, arch=True); window(x - w / 2, y, b + 2.12, .26, .62, 1, True); clock(.36, (x, y - w / 2 - .03, b + 3.46)); clock(.36, (x - w / 2 - .03, y, b + 3.46), -90)
    z = b + t + .06; box((w + .22, w + .22, .10), (x, y, z + .02), L, .012); box((w - .1, w - .1, .62), (x, y, z + .36), P, .01)
    for k in (-1, 0, 1):
        for sd in (0, 1): box((.17, .05, .40), (x + k * .32, y - (w - .1) / 2 - .01, z + .36), pl(STONE), .008) if not sd else box((.05, .17, .40), (x - (w - .1) / 2 - .01, y + k * .32, z + .36), pl(STONE), .008)
    box((w + .16, w + .16, .09), (x, y, z + .71), L, .012); [(box((.13, .13, .22), (x + dx * w * .5, y + dy * w * .5, z + .85), P, .01), cyl(.10, .20, (x + dx * w * .5, y + dy * w * .5, z + 1.05), L, .004, (0, 0, 45), 0.004, 4)) for dx in (-1, 1) for dy in (-1, 1)]
    cyl(w * .66, 1.42, (x, y, z + 1.46), pl(STONE), .008, (0, 0, 45), .02, 4); rod((x, y, z + 2.12), (x, y, z + 2.44), .016, brass(), .002); ball(.04, (x, y, z + 2.46), brass())


STALL = dict(coffee="#B45F43", bakery="#C08A3A", truck="#2F6B57", shop="#3F6F9E", app="#6D5C97", online="#4C7A6B")
def stall(kind, c):
    """A stand at the model's scale: oak, a cloth awning, the name on a board over it, and what it sells in its own colors."""
    W, w, o = pl("#FBFAF6", .7), 3.0, oak(); [rod((dx, dy, 0), (dx, dy, 2.42), .035, pl(INK), .002) for dx in (-w / 2 + .06, w / 2 - .06) for dy in (-.46, .46)]
    box((w - .04, .86, .78), (0, 0, .39), W, .012); [box((.018, .02, .70), (-w / 2 + .12 + i * (w - .24) / 17, -.435, .39), pl(LIME), .002) for i in range(18)]; box((w + .10, 1.0, .06), (0, 0, .81), o, .012)
    # the awning: straight cloth, a hem, no scallops
    n = 11; u = (w + .24) / n; M = [mat(c, .85, "cloth"), mat("#F4F1EA", .85, "cloth")]
    for i in range(n): x = -(w + .24) / 2 + u * (i + .5); box((u, .86, .025), (x, -.60, 2.16), M[i % 2], .003, (24, 0, 0)); box((u, .018, .15), (x, -.985, 1.90), M[i % 2], .003)
    box((w + .24, .94, .035), (0, .02, 2.42), W, .004); box((w + .02, .07, .66), (0, -.30, 2.78), brass(), .008); box((w - .03, .09, .61), (0, -.30, 2.78), mat(NAVY, .42, "paint", coat=.15), .006); [rod((dx, -.27, 2.42), (dx, -.27, 2.5), .02, pl(INK), .002) for dx in (-1.2, 1.2)]
    corners("sign", [(dx * (w / 2 - .06), -.35, 2.78 + dz * .27) for dx, dz in ((-1, 1), (1, 1), (1, -1), (-1, -1))]); z = .84
    if kind == "coffee": box((.62, .44, .46), (-.92, .10, z + .23), steel(.28), .03); box((.52, .06, .14), (-.92, -.13, z + .32), pl(INK), .01); rod((-.92, -.16, z + .22), (-.92, -.16, z + .14), .02, steel(.2)); [cyl(.055, .13, (-.38 + i * .15, -.18, z + .065), pl("#FFFFFF", .5), .008, top=.07) for i in range(4)]; group(T["coffee"][0], (1.0, -.05, z), (0, 0, 20), .20); [cyl(.08, .26, (.42 + i * .19, .16, z + .13), pl(("#B45F43", "#EDE7DA", "#8A6A48")[i], .6), .01) for i in range(3)]
    if kind == "bakery": box((.86, .56, .05), (-.88, -.02, z + .025), o, .008); group(T["croissant"][0], (-.88, -.04, z + .06), (0, 0, 10), .25); [lathe(curve([(0, 0), (.06, .02), (.075, .18), (.075, .44), (.055, .58), (0, .61)]), (-.22 + i * .12, .12, z), mat("#C98645", .6, "matte"), rot=(5, -3 - i * 4, 0)) for i in range(4)]; [cyl(.10, .07, (.70 + dx, -.10 + dy, z + .035 + dz), mat("#C08A3A", .6, "matte"), .02) for dx, dy, dz in ((0, 0, 0), (.22, .02, 0), (.44, 0, 0), (.11, .05, .07), (.33, .04, .07), (.22, .03, .14))]
    if kind == "shop": group(T["sweater"][0], (-1.0, .02, z), scale=.22); group(T["sprout"][0], (-.42, -.10, z), scale=.17); group(T["tag"][0], (.42, -.14, z), scale=.13); group(T["backpack"][0], (.98, .0, z), (0, 0, 8), .24)
    if kind == "app": group(T["phone"][0], (-1.0, -.06, z), (0, 0, 6), .22); group(T["phone"][0], (-.55, -.02, z), (0, 0, -4), .19); group(lambda: (box((.94, .03, .58), (0, .2, .33), steel(.3), .012), box((.88, .035, .52), (0, .195, .33), mat("#2F6BE0", .3, "paint"), .004), box((.94, .60, .03), (0, -.10, .015), steel(.3), .01)), (.62, .02, z), (0, 0, 8))
    if kind == "online": [group(T["parcel"][0], (x, y, z + q), (0, 0, r), k) for x, y, q, r, k in ((-1.0, .02, 0, 8, .20), (-.98, .02, .31, -10, .15), (-.52, -.08, 0, -6, .15))]; group(lambda: (box((.94, .03, .58), (0, .2, .33), steel(.3), .012), box((.88, .035, .52), (0, .195, .33), pl("#FFFFFF", .5), .004), [box((.2, .04, .2), (-.26 + i * .26, .19, .36), pl(k), .004) for i, k in enumerate(("#B45F43", "#C08A3A", "#3F6F9E"))], box((.94, .60, .03), (0, -.10, .015), steel(.3), .01)), (.62, .02, z), (0, 0, 8))


def van(c):
    """A food truck as models have them: a plain body, one window open, the name over it."""
    W = pl("#FBFAF6", .7); box((3.05, 1.24, 1.46), (.1, 0, 1.06), W, .05); box((.74, 1.18, .98), (-1.70, 0, .82), W, .08); plate([(-.30, -.24), (.24, -.24), (.24, .26), (-.12, .26)], 1.0, (-1.76, 0, 1.06), glass(), .01); box((3.7, 1.26, .10), (-.18, 0, .36), pl(INK), .02); box((3.08, .02, .16), (.1, -.625, .58), mat(c, .6, "matte"), .003)
    [(cyl(.27, .18, (x, y, .27), pl("#2B2C31", .8), .03, (90, 0, 0)), cyl(.14, .19, (x, y, .27), steel(.3), .01, (90, 0, 0))) for x in (-1.62, 1.02) for y in (-.56, .56)]
    box((1.70, .05, .66), (.34, -.62, 1.36), pl("#3A3630", .9), .006); box((1.62, .28, .05), (.34, -.76, 1.01), oak(), .008); n = 7; u = 1.78 / n; M = [mat(c, .85, "cloth"), mat("#F4F1EA", .85, "cloth")]; [box((u, .62, .025), (.34 - .89 + u * (i + .5), -.90, 1.80), M[i % 2], .003, (16, 0, 0)) for i in range(n)]
    [rod((x, 0, 1.78), (x, 0, 1.98), .03, pl(INK), .002) for x in (-.9, 1.1)]; box((2.86, .07, .66), (.1, -.06, 2.28), brass(), .008); box((2.81, .09, .61), (.1, -.06, 2.28), mat(NAVY, .42, "paint", coat=.15), .006); corners("sign", [(.1 + dx * 1.35, -.11, 2.28 + dz * .27) for dx, dz in ((-1, 1), (1, 1), (1, -1), (-1, -1))])


def campus(kind):
    plinth(lawns=((-2.62, -.9, 4.2, 4.9), (3.62, -1.55, 2.2, 3.6), (0, 3.35, 9.3, .36))); group(college, (1.15, 1.72, 0))
    [box((.50, .50, .02), (1.18 + i * .52, -3.35 + j * .52, .012), pl(("#FBF9F4", "#F3EFE6", "#F8F5EE")[(i * 2 + j) % 3], .9), .004) for i in range(3) for j in range(7)]; at = (-1.85, -1.35, .035)
    if kind == "truck": group(lambda: van(STALL[kind]), (at[0] - .02, at[1], .035), (0, 0, -8)); figure((-1.15, -2.72, .035), 172, 1.12, c="#4A4D55", bag="#8A6A48"); figure((.38, -1.62, .02), -14, 1.14, c=INK, arm=((.28, -.12, .62), (-.15, -.02, .55)))
    else: group(lambda: stall(kind, STALL[kind]), at, (0, 0, -8)); figure((at[0] + .12, at[1] + .62, .12), -6, 1.16, c=INK, arm=((.22, -.30, .74), (-.20, -.30, .72))); figure((-1.30, -2.92, .035), 170, 1.12, walk=.10, c="#4A4D55", bag="#8A6A48")
    figure((1.72, -2.62, .02), 118, 1.10, walk=.24, c="#6B6E76", bag="#34363C"); figure((2.12, -1.22, .02), 186, 1.12, walk=.20, c=INK); figure((3.55, -2.45, .035), -40, 1.08, c="#5A5D66", hold=lambda k: paper(k, 1.0, -.3, .2), arm=((.07, -.20, .62), (-.07, -.20, .62)))
    tree(-4.25, 1.35, 1.12); tree(-3.15, 2.55, 1.02, BONE, 3); tree(4.35, -.35, 1.0, FOAM, 6); tree(4.42, 2.75, 1.05, BONE, 8); hedge(-2.75, 1.05, 2.6, .20); hedge(4.05, .55, 1.2, .20); bench(3.62, -1.15, 90); lamp(.92, -1.45, 1.5); lamp(2.98, -3.1, 1.5)


for k in ("coffee", "bakery", "truck", "shop", "app", "online"): S["campus-" + k] = (lambda k=k: campus(k))


# ---------------------------------------------------------------- a neighborhood's own house, and what the group does in its yard
def hallhouse():
    """A meeting house: white boards, a porch, a bell over the door."""
    P, L, W, D, H, b = pl("#F7F4EC"), pl(LIME), 3.7, 2.9, 1.72, .22; box((W + .2, D + .2, b), (0, 0, b / 2), pl(STONE), .012); box((W, D, H), (0, 0, b + H / 2), P, .008); n = 13
    [(box((W + .02, .012, .012), (0, -D / 2 - .004, b + H * (i + 1) / n), pl("#D8D2C5"), .001), box((.012, D + .02, .012), (-W / 2 - .004, 0, b + H * (i + 1) / n), pl("#D8D2C5"), .001)) for i in range(n - 1)]; [box((.12, .12, H), (dx * (W / 2 - .02), dy * (D / 2 - .02), b + H / 2), L, .008) for dx in (-1, 1) for dy in (-1, 1)]
    roof(D, W, 1.42, (0, 0, b + H), "#A9A79F", .20, "y"); cyl(.27, .06, (0, -D / 2 - .06, b + H + .60), L, .008, (90, 0, 0)); cyl(.21, .08, (0, -D / 2 - .06, b + H + .60), glass(), .006, (90, 0, 0)); [box((.02, .02, .42), (0, -D / 2 - .11, b + H + .60), P, .002, (0, a, 0)) for a in (0, 90)]
    for x in (-1.32, 1.32): window(x, -D / 2, b + .92, .46, .84, bars=1)
    for y in (-.82, .82): window(-W / 2, y, b + .92, .46, .84, 1, bars=1)
    # the porch
    y = -D / 2 - .42; box((2.0, .84, .12), (0, y, .06 + .05), L, .01); box((1.7, .30, .07), (0, y - .55, .04), L, .008); [box((.085, .085, 1.38), (dx, y - .32, .17 + .69), P, .008) for dx in (-.90, -.42, .42, .90)]; box((2.06, .10, .12), (0, y - .32, 1.60), P, .008); group(lambda: roof(.98, 2.06, .46, (0, 0, 0), "#A9A79F", .08, "y"), (0, y + .06, 1.66)); [box((.36, .05, 1.16), (dx, -D / 2 - .03, b + .60), mat("#6E5A43", .5, "wood"), .008) for dx in (-.19, .19)]; [ball(.022, (dx, -D / 2 - .075, b + .60), brass()) for dx in (-.045, .045)]
    # the bell
    z = b + H + 1.36; box((.50, .50, .30), (0, -.72, z), P, .01); [box((.07, .07, .42), (dx, -.72 + dy, z + .34), P, .006) for dx in (-.18, .18) for dy in (-.18, .18)]; lathe(curve([(.02, .22), (.05, .20), (.07, .08), (.12, 0)]), (0, -.72, z + .22), brass(), n=40); cyl(.42, .34, (0, -.72, z + .72), pl("#A9A79F"), .006, (0, 0, 45), .01, 4); rod((0, -.72, z + .88), (0, -.72, z + 1.10), .014, brass(), .002)


def board(x, y, w=3.4, h=.92, turn=-6, z=1.62):
    """The group's name, up on two oak posts behind what it's doing."""
    def m():
        for dx in (-w / 2 - .06, w / 2 + .06): box((.09, .09, z + h + .10), (dx, .03, (z + h + .10) / 2), oak(), .008)
        box((w + .02, .07, h + .02), (0, 0, z + h / 2), brass(), .006); box((w - .03, .09, h - .03), (0, 0, z + h / 2), mat(NAVY, .42, "paint", coat=.15), .006); corners("sign", [(dx * (w / 2 - .08), -.05, z + h / 2 + dz * (h / 2 - .07)) for dx, dz in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
    group(m, (x, y, 0), (0, 0, turn))


def trestle(x, y, w=2.2, turn=0, on=None):
    def t(): box((w, .72, .05), (0, 0, .70), oak(), .01); [(rod((dx, -.26, 0), (dx, .1, .68), .025, pl(INK), .002), rod((dx, .26, 0), (dx, -.1, .68), .025, pl(INK), .002)) for dx in (-w / 2 + .2, w / 2 - .2)]; on and on()
    group(t, (x, y, .02), (0, 0, turn))


def dog(at, turn=0, s=1, c=INK, sit=False):
    m = pl(c, .8)
    def f():
        if sit: blob([(.13, (0, .10, .17)), (.12, (0, .02, .28)), (.10, (0, -.04, .40)), (.085, (0, -.08, .50))], m, .018, 6); [tube([(dx * .06, -.08, .36), (dx * .065, -.13, .18), (dx * .065, -.15, .03)], .028, m) for dx in (-1, 1)]; hz, hy = .60, -.12
        else: blob([(.115, (0, .20, .33)), (.12, (0, .04, .335)), (.125, (0, -.12, .35)), (.075, (0, -.22, .44))], m, .018, 6); [tube([(dx * .07, dy, .30), (dx * .07, dy + .02, .16), (dx * .07, dy, .03)], .030, m) for dx in (-1, 1) for dy in (-.13, .21)]; hz, hy = .53, -.29
        ball(.095, (0, hy, hz), m, (.92, 1.05, .95)); ball(.055, (0, hy - .10, hz - .025), m, (.8, 1.25, .75)); [plate([(-.03, 0), (.03, 0), (0, .085)], .02, (dx * .055, hy + .03, hz + .055), m, .004, (90, dx * 14, 0)) for dx in (-1, 1)]; tube([(0, .28 if not sit else .22, .36 if not sit else .10), (0, .38, .46 if not sit else .10), (0, .42, .58 if not sit else .18)], .022, m)
    group(f, at, (0, 0, turn), s)


def house(kind):
    plinth(9.8, 7.0, lawns=((-2.35, -.15, 4.7, 6.3), (4.15, -.15, 1.0, 6.3))); group(hallhouse, (2.2, 1.15, 0), scale=1.06); [box((.50, .50, .02), (1.70 + i * .52, -3.15 + j * .52, .012), pl(("#FBF9F4", "#F3EFE6", "#F8F5EE")[(i * 2 + j) % 3], .9), .004) for i in range(3) for j in range(4)]
    board(-2.35, 1.75); tree(-4.3, .55, .95); tree(-3.75, 2.75, 1.1, BONE, 2); tree(4.42, -1.9, .92, FOAM, 4); tree(-.35, 2.95, 1.0, FOAM, 7); hedge(4.25, .6, .22, 2.2)
    if kind == "pantry":
        trestle(-1.6, .05, 2.5, -9, lambda: (group(T["pantry"][0], (-.95, 0, .73), scale=.21), group(T["pantry"][0], (-.42, .02, .73), (0, 0, 12), .19), Q.crate(.22, 0, .73, "#B8432F", .82), Q.crate(.84, 0, .73, "#5E8C4A", .82))); Q.crate(-2.7, -.75, .03, "#C98A3A", .95); Q.crate(-2.05, -.82, .03, "#5E8C4A", .95)
        figure((-2.05, .72, .03), -4, 1.18, arm=((.24, -.30, .74), (-.20, -.30, .72))); figure((-1.05, .62, .03), -14, 1.14, c="#5A5D66", arm=((.20, -.30, .74), (-.24, -.24, .70))); figure((-.05, -1.25, .03), 118, 1.10, c="#4A4D55", bag="#C9A26A"); figure((.55, -2.1, .03), -35, .78, c="#6B6E76"); figure((.28, -2.25, .03), -28, 1.12, c=INK)
    if kind == "thrift":
        def rack(): [(rod((dx, 0, 0), (dx, 0, 1.42), .022, brass(), .002), rod((dx, -.24, .02), (dx, .24, .02), .022, brass(), .002)) for dx in (-1.15, 1.15)]; rod((-1.18, 0, 1.42), (1.18, 0, 1.42), .022, brass(), .002); [group(lambda a=a, b=b: T["sweater"][0](a, b), (-.92 + i * .37, 0, .50), (0, 0, 62), .31) for i, (a, b) in enumerate((("#B8604A", "#A04E3A"), ("#6F93B5", "#567A9C"), ("#D9C9A3", "#C4B287"), ("#7A8F6A", "#647A55"), ("#C08A3A", "#A87630"), ("#E8E3D6", "#D3CCBC")))]
        group(rack, (-1.95, .25, .03), (0, 0, -9)); trestle(.05, -.95, 1.5, -9, lambda: ([box((.32, .22, .055), (-.45, 0, .75 + i * .06), pl(c), .008, (0, 0, i * 7)) for i, c in enumerate(("#B8604A", "#D9C9A3", "#6F93B5", "#7A8F6A"))], group(T["frame"][0], (.0, .1, .73), scale=.13), lathe([(0, 0), (.08, 0), (.10, .03), (.02, .08), (.02, .28)], (.46, 0, .73), brass()), lathe([(.16, .25), (.09, .46)], (.46, 0, .73), pl("#F4EFE2")))); figure((-2.75, -.55, .03), 150, 1.14, c="#4A4D55"); figure((1.06, -1.42, .03), 82, 1.14, arm=((.24, -.28, .74), (-.20, -.12, .56))); figure((-.75, -2.0, .03), 165, 1.12, walk=.14, c="#5A5D66", bag="#8A6A48")
    if kind == "rescue":
        dog((-2.35, -.55, .03), -24, 1.12, "#8A6A48"); dog((-1.55, -1.35, .03), 60, 1.0, INK, True); dog((-.45, -.95, .03), -60, .80, "#D9D2C2"); dog((-3.05, -1.55, .03), 20, .86, "#5A5D66", True); group(lambda: (box((1.0, 1.0, .72), (0, 0, .36), oak(), .01), group(lambda: roof(1.0, 1.0, .42, (0, 0, 0), "#A9A79F", .10, "y"), (0, 0, .72)), plate([(-.20, 0), (.20, 0), (.20, .30), (.12, .42), (-.12, .42), (-.20, .30)], .04, (0, -.505, .04), pl("#3A3630", .9), .004)), (-3.15, .75, .03), (0, 0, -12))
        figure((-1.05, .10, .03), -20, 1.16, arm=((.24, -.16, .52), (-.24, -.12, .55))); figure((.35, -1.75, .03), 128, 1.12, c="#4A4D55"); figure((.02, -2.05, .03), 138, .74, c="#6B6E76"); lathe([(0, 0), (.14, 0), (.17, .08), (.14, .08), (.13, .03), (0, .03)], (-2.0, -1.95, .03), brass()); tube([(-1.02, -.05, .52), (-.75, -.45, .40), (-.55, -.80, .46)], .010, pl("#B8604A"))
    if kind == "run":
        group(lambda: [box((.16, .012, .13), (-1.52 + i * .16, -.05, 1.33 + j * .13), pl("#FFFFFF" if (i + j) % 2 else INK), .002) for i in range(20) for j in range(2)], (-2.35, 1.75, 0), (0, 0, -6)); tube([(-3.15, -.62, .84), (-2.2, -1.0, .82), (-1.2, -1.02, .82), (-.25, -.75, .84)], .016, pl("#B8432F"))
        bib = lambda k: box((.24 * k, .012, .20 * k), (0, -.155 * k, 1.22 * k), pl("#FFFFFF", .5), .002)
        figure((-1.75, -.92, .03), -14, 1.20, walk=.42, c=INK, arm=((.30, -.05, 1.24), (-.30, -.05, 1.24)), hold=bib); figure((-.85, -.35, .03), -14, 1.16, walk=.40, c="#4A4D55", arm=((.22, -.24, .72), (-.22, .20, .66)), hold=bib); figure((-2.65, .05, .03), -14, 1.14, walk=.38, c="#5A5D66", arm=((.22, .20, .66), (-.22, -.24, .72)), hold=bib); figure((.45, -1.75, .03), 70, 1.12, c="#4A4D55", arm=((.24, -.12, 1.16), (-.24, -.12, 1.16))); figure((.80, -2.15, .03), 60, .76, c="#6B6E76", arm=((.17, -.10, .82), (-.17, -.10, .82)))
    if kind == "kids":
        B, R, Y = pl("#6F93B5"), pl("#B8604A"), pl("#C9A04A")
        def slide(): [rod((dx, dy, 0), (dx, dy, 1.40), .035, B, .002) for dx in (-.36, .36) for dy in (-.32, .32)]; box((.80, .72, .05), (0, 0, 1.16), oak(), .008); [rod((-.36, .36, .24 + i * .23), (.36, .36, .24 + i * .23), .022, brass(), .002) for i in range(4)]; box((.52, 1.86, .045), (0, -1.14, .62), R, .01, (33, 0, 0)); [box((.04, 1.86, .14), (dx, -1.14, .67), R, .01, (33, 0, 0)) for dx in (-.27, .27)]
        def swing(): [rod((dx, dy, 0), (dx, 0, 1.56), .032, B, .002) for dx in (-.92, .92) for dy in (-.46, .46)]; rod((-1.0, 0, 1.56), (1.0, 0, 1.56), .034, B, .002); [(rod((x + dx, 0, 1.55), (x + dx, -.30 * k, .54), .008, pl(INK), .001)) for x, k in ((-.42, 1), (.42, 0)) for dx in (-.16, .16)]; [box((.42, .18, .035), (x, -.30 * k, .52), Y, .006) for x, k in ((-.42, 1), (.42, 0))]
        group(slide, (-3.0, .55, .03), (0, 0, -16)); group(swing, (-.75, .30, .03), (0, 0, -9)); figure((-1.14, -.02, .30), -9, .82, c="#4A4D55", arm=((.13, -.06, .84), (-.13, -.06, .84))); figure((-1.35, -1.55, .03), -34, .80, walk=.30, c=INK, arm=((.18, -.06, .92), (-.18, -.10, .55))); figure((-.55, -2.05, .03), 122, .76, walk=.26, c="#5A5D66"); figure((.55, -1.35, .03), 60, 1.14, c="#4A4D55"); ball(.16, (-1.0, -2.35, .19), R)
    if kind == "arts":
        def stage(): box((3.1, 1.7, .22), (0, 0, .11), oak(), .012); [rod((dx, .74, .22), (dx, .74, 1.42), .025, pl(INK), .002) for dx in (-1.42, 1.42)]; tube([(-1.42, .74, 1.40), (-.7, .74, 1.22), (0, .74, 1.17), (.7, .74, 1.22), (1.42, .74, 1.40)], .007, pl(INK)); [ball(.036, (-1.26 + i * .315, .74, 1.15 + .20 * ((-1.26 + i * .315) / 1.42) ** 2), mat("#FFF0CC", .2, "glow", e=1.1)) for i in range(9)]
        def guitar(): plate([(0, .30), (.15, .25), (.12, .05), (.21, -.14), (0, -.30), (-.21, -.14), (-.12, .05), (-.15, .25)], .07, m=mat("#B87A3C", .4, "wood"), bevel=.012, smooth=True); box((.05, .03, .52), (0, -.03, .52), pl("#4A3324"), .004)
        def easel(): [rod((dx, 0, 0), (dx * .3, .08, 1.42), .020, oak(), .002) for dx in (-.36, .36)]; rod((0, .46, 0), (0, .10, 1.36), .020, oak(), .002); box((.82, .035, .66), (0, -.02, .88), pl("#FFFFFF", .6), .004); plate([(-.38, 0), (.38, 0), (.38, .17), (.10, .29), (-.14, .14), (-.38, .26)], .012, (0, -.045, .57), pl("#7A8F6A"), .002); cyl(.085, .012, (.19, -.045, 1.06), pl("#C9A04A"), .002, (90, 0, 0))
        group(stage, (-2.05, .30, .03), (0, 0, -9)); figure((-2.45, .20, .25), -6, 1.16, arm=((.24, -.20, .84), (-.08, -.24, .60)), hold=lambda k: group(guitar, (.02, -.20, .64), (0, 56, 0), .82)); figure((-1.35, .30, .25), -14, 1.14, c="#4A4D55", arm=((.08, -.26, .98), (-.24, .02, .62)), hold=lambda k: (rod((.08, -.27, .98), (.05, -.29, 1.08), .014, pl(INK), .001), ball(.03, (.045, -.295, 1.10), steel(.3)))); group(easel, (.10, -.95, .03), (0, 0, -24)); figure((.45, -1.75, .03), 160, 1.10, c="#5A5D66", arm=((.16, -.32, .86), (-.18, .02, .54))); [figure((x, y, .03), 176, .80 + q, c=c) for x, y, q, c in ((-2.45, -1.55, .30, INK), (-1.75, -1.80, .0, "#6B6E76"), (-1.25, -1.55, .28, "#4A4D55"))]


for k in ("pantry", "thrift", "rescue", "run", "kids", "arts"): S["house-" + k] = (lambda k=k: house(k))


# ---------------------------------------------------------------- a tea shop with its front taken off, somebody at the door
def counter_sign():
    """The sign by the register, as src/door/sign.ts prints it: the question, a door in the shop's color, the code its window."""
    box((1.62, .62, .12), (0, .02, .06), oak(), .012)
    def sheet():
        box((1.44, .05, 1.86), (0, 0, .93), pl("#FFFFFF", .55), .004); [box((w, .012, h), (x, -.029, z), pl(INK, .6), .003) for w, h, x, z in ((1.16, .13, 0, 1.70), (.52, .05, -.32, 1.545), (.36, .05, .40, 1.545))]
        box((1.20, .014, 1.24), (0, -.029, .85), mat("#1B3FC4", .5, "paint"), .003); box((1.30, .02, .024), (0, -.032, .225), pl(INK, .6), .002); box((.86, .012, .86), (0, -.040, .98), pl("#FFFFFF", .5), .004); box((.022, .02, .28), (.51, -.040, .98), pl("#FFFFFF", .5), .003)
        r = random.Random(7); n = 21; c = .74 / n; full = {(x, y) for x in range(n) for y in range(n) if r.random() < .47 and not (x < 8 and (y < 8 or y > 12)) and not (x > 12 and y > 12)}
        for ox, oy in ((0, 0), (0, 14), (14, 14)): full |= {(ox + x, oy + y) for x in range(7) for y in range(7) if x in (0, 6) or y in (0, 6) or (1 < x < 5 and 1 < y < 5)}
        for y in range(n):
            x = 0
            while x < n:
                w = 0
                while (x + w, y) in full: w += 1
                if w: box((w * c, .008, c * 1.02), (-.37 + (x + w / 2) * c, -.047, .61 + (y + .5) * c), pl("#0B0B0C", .6), 0)
                x += max(w, 1)
        [box((w, .010, .036), (-.43 + w / 2, -.040, z), pl("#FFFFFF", .5), .002) for w, z in ((.86, .465), (.80, .395), (.58, .325))]; [box((w, .010, .03), (x, -.029, .145), pl("#B9281B", .6), .002) for w, x in ((.36, -.42), (.42, .02), (.28, .42))]
    group(sheet, (0, 0, .11), (-7, 0, 0))


@scene("shop")
def shop():
    P, L = pl(), pl(LIME); plate(rrect(8.6, 6.4, .14), .36, (0, 0, -.25), oak(), .03, (0, 0, 0)); box((8.46, 6.26, .05), (0, 0, -.045), pl("#E9E3D6"), .006)
    # the floor: narrow boards, laid by hand
    r = random.Random(4); w = .26
    for j in range(24):
        x = -4.2 - r.random() * 1.2
        while x < 4.15: n = 1.1 + r.random() * .9; l, q = max(-4.2, x), min(4.2, x + n); (box((q - l - .012, w - .012, .03), ((l + q) / 2, -3.0 + j * w, -.005), mat(("#D9C3A0", "#D2BA94", "#DEC9A8")[r.randrange(3)], .6, "wood", scale=(.6, 5, 5)), .003) if q - l > .08 else None); x += n
    # the back wall with its door, the right wall with its window
    H = 3.35; [box(s, p, P, .006) for s, p in (((.92, .16, H), (-3.74, 3.0, H / 2)), ((5.78, .16, H), (1.33, 3.0, H / 2)), ((1.78, .16, H - 2.36), (-2.42, 3.0, 2.36 + (H - 2.36) / 2)), ((.16, 5.2, .95), (4.14, .42, .475)), ((.16, 5.2, H - 2.55), (4.14, .42, 2.55 + (H - 2.55) / 2)), ((.16, .85, 1.6), (4.14, 2.60, 1.75)), ((.16, .85, 1.6), (4.14, -1.75, 1.75)))]; [box(s, p, L, .006) for s, p in (((9.0 - .56, .20, .06), (0 - .06, 3.0, H + .03)), ((.20, 5.2, .06), (4.14, .42, H + .03)), ((5.78, .05, .09), (1.33, 2.90, .045)), ((.05, 5.2, .09), (4.04, .42, .045)))]
    box((.05, 3.5, .05), (4.10, .425, .97), L, .004); [box((.05, .04, 1.6), (4.12, y, 1.75), pl(INK), .003) for y in (-1.32, -.16, 1.00, 2.17)]; [box((.05, 3.5, .04), (4.12, .425, z), pl(INK), .003) for z in (.97, 2.02, 2.55)]
    # the door, standing open, and the light from the street
    def door(): box((1.62, .05, 2.30), (.81, 0, 1.15), pl(INK), .006); box((1.34, .06, 1.62), (.81, 0, 1.36), glass(), .004); rod((1.44, -.09, .92), (1.44, -.09, 1.40), .020, brass(), .002); box((.62, .012, .30), (.81, -.045, 1.62), pl("#FFFFFF", .6), .002)
    group(door, (-3.24, 2.94, .02), (0, 0, -52)); [box(s, p, pl(INK), .004) for s, p in (((.06, .20, 2.36), (-3.27, 3.0, 1.18)), ((.06, .20, 2.36), (-1.56, 3.0, 1.18)), ((1.76, .20, .06), (-2.42, 3.0, 2.36)))]; box((1.5, .72, .02), (-2.42, 2.36, .02), pl("#6B6459", .95), .004)
    # the name over the counter
    box((3.9, .05, .76), (1.65, 2.88, 2.86), brass(), .006); box((3.85, .07, .71), (1.65, 2.87, 2.86), mat(NAVY, .42, "paint", coat=.15), .005); corners("sign", [(1.65 + dx * 1.86, 2.83, 2.86 + dz * .31) for dx, dz in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
    # shelves with tins and cups; the permit in its frame, by the door
    for z in (1.46, 1.98): box((2.7, .28, .045), (2.35, 2.76, z), oak(), .006); [box((.03, .22, .12), (x, 2.80, z - .08), pl(INK), .003) for x in (1.15, 3.55)]
    [(cyl(.095, .25, (1.15 + i * .245, 2.74, 1.61), pl(("#E9E3D6", "#C9BFAE", "#F7F4EC", "#A8A294")[i % 4], .6), .008), cyl(.098, .035, (1.15 + i * .245, 2.74, 1.75), brass(), .006)) for i in range(10)]; [cyl(.065, .15, (1.15 + i * .17, 2.74, 2.08), pl("#FFFFFF", .5), .008, top=.08) for i in range(9)]; [lathe([(0, 0), (.09, 0), (.12, .16), (0, .16)], (x, 2.74, 2.005), pl("#B9785A")) for x in (2.95, 3.32)]; [foam(.16, (x, 2.74, 2.30), FOAM, i) for i, x in enumerate((2.95, 3.32))]
    box((.60, .035, .46), (-.42, 2.90, 1.72), brass(), .004); box((.55, .045, .41), (-.42, 2.895, 1.72), pl("#FFFFFF", .6), .003); [box((.34 - .1 * (i == 0), .05, .022), (-.42, 2.89, 1.82 - i * .075), pl("#A9A79F"), .001) for i in range(3)]; cyl(.035, .05, (-.27, 2.89, 1.58), brass(), .002, (90, 0, 0))
    # the counter
    box((4.4, .84, .98), (1.55, .78, .49), pl("#FBFAF6", .7), .012); [box((.016, .02, .90), (-.58 + i * .152, .35, .49), L, .002) for i in range(29)]; box((4.56, .98, .06), (1.55, .78, 1.01), oak(), .010); z = 1.04
    group(counter_sign, (-.30, .46, z), (0, 0, -12), .52); box((.56, .42, .24), (1.95, .80, z + .12), pl(INK), .02); box((.52, .03, .33), (1.95, .64, z + .35), pl(INK), .012, (-16, 0, 0)); box((.46, .032, .27), (1.95, .625, z + .354), mat("#2F6BE0", .3, "paint"), .003, (-16, 0, 0)); box((.84, .52, .40), (2.86, .82, z + .20), steel(.28), .03); box((.72, .06, .12), (2.86, .54, z + .29), pl(INK), .01); [rod((2.66 + i * .20, .51, z + .22), (2.66 + i * .20, .51, z + .14), .018, steel(.2), .002) for i in range(3)]; [cyl(.062, .16, (3.42 + (i % 2) * .15, .56 + (i // 2) * .16, z + .08), pl("#FFFFFF", .5), .006, top=.075) for i in range(6)]
    [(rod((x, .78, 3.32), (x, .78, 2.62), .008, pl(INK), .001), lathe([(.03, .20), (.06, .19), (.20, .02), (.205, 0), (.19, .01), (.045, .175)], (x, .78, 2.42), brass(), n=64), ball(.05, (x, .78, 2.46), mat("#FFF0CC", .2, "glow", e=1.2))) for x in (.3, 1.6, 2.9)] if False else None
    # who is there: on shift behind the counter, her phone in her hand; at the door, somebody with a badge and a clipboard; a guest
    figure((1.05, 1.66, .16), -44, 1.66, c="#4A4D55", arm=((.20, -.42, 1.12), (-.28, -.22, .98)), hold=lambda k: (box((.115, .016, .225), (.20, -.455, 1.20), pl(INK), .012, (-14, 0, 0)), box((.10, .018, .20), (.20, -.460, 1.20), mat("#2F6BE0", .3, "paint"), .003, (-14, 0, 0))))
    def held(k): box((.27, .02, .36), (.0, -.36, 1.05), oak(), .006, (-24, 0, 0)); box((.24, .024, .31), (0, -.368, 1.045), pl("#FFFFFF", .6), .002, (-24, 0, 0)); box((.10, .03, .03), (0, -.31, 1.215), brass(), .004, (-24, 0, 0)); tube([(-.075, -.13, 1.42), (-.03, -.185, 1.22), (0, -.19, 1.15)], .008, pl("#2F6BE0")); tube([(.075, -.13, 1.42), (.03, -.185, 1.22), (0, -.19, 1.15)], .008, pl("#2F6BE0")); box((.105, .012, .145), (0, -.195, 1.08), pl("#FFFFFF", .5), .003); box((.075, .016, .05), (0, -.197, 1.105), brass(), .002)
    figure((-1.72, .98, .02), 40, 1.72, c=INK, coat=True, arm=((.12, -.34, .98), (-.13, -.34, 1.02)), hold=held)
    cyl(.52, .045, (-2.75, -1.35, .82), oak(), .008); rod((-2.75, -1.35, 0), (-2.75, -1.35, .80), .030, pl(INK), .002); cyl(.27, .025, (-2.75, -1.35, .03), pl(INK), .006); cyl(.058, .15, (-2.60, -1.45, .92), pl("#FFFFFF", .5), .006, top=.072)
    def stool(x, y): cyl(.20, .05, (x, y, .52), oak(), .010); [rod((x + math.cos(a) * .19, y + math.sin(a) * .19, 0), (x + math.cos(a) * .12, y + math.sin(a) * .12, .50), .014, pl(INK), .001) for a in (.4, 2.0, 3.5, 5.1)]
    stool(-3.5, -1.0); stool(-1.95, -1.95); figure((-3.42, -.02, .02), 150, 1.60, c="#7A7D85", bag="#8A6A48")
    lathe([(0, 0), (.24, 0), (.31, .44), (.27, .44), (.25, .40), (0, .40)], (3.45, -1.75, 0), pl("#B9785A")); foam(.40, (3.45, -1.75, .86), FOAM, 3); foam(.28, (3.60, -1.88, 1.22), FOAM, 5)


def snap(path, wide, tall, frame, view=(-29, 19), pad=.018, low=40):
    """The same camera for every place; frame: the points the picture is fitted to."""
    W, H = wide, round(tall * wide / 1320); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = W, H; cam = s.camera; a, e = rad(view[0]), rad(view[1]); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); pts = [Vector(p) for p in frame]
    cam.location = Vector((0, 0, 2)) + d * 46; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = 90; cam.data.clip_end = 400
    for _ in range(6):
        bpy.context.view_layer.update(); uv = [world_to_camera_view(s, cam, p) for p in pts]; x0, x1, y0, y1 = min(p.x for p in uv), max(p.x for p in uv), min(p.y for p in uv), max(p.y for p in uv); k = min((1 - 2 * pad) / (x1 - x0), (1 - 2 * pad) / (y1 - y0)); cam.data.lens *= k; cam.data.shift_x = (cam.data.shift_x + (x0 + x1) / 2 - .5) * k; cam.data.shift_y = (cam.data.shift_y + ((y0 + y1) / 2 - .5) * H / W) * k
    low = round(low * W / 1320); H += low; s.render.resolution_y = H; cam.data.shift_y -= low / 2 / W; bpy.context.view_layer.update()
    for name in ("sign", "flag"):
        q = {o.name: world_to_camera_view(s, cam, o.matrix_world.translation) for o in s.objects if o.type == "EMPTY" and o.name[:4] == name}
        if len(q) >= 4: print(name.upper(), os.path.basename(path)[:-4], [[round(q[f"{name}{i}"].x * 100, 2), round((1 - q[f"{name}{i}"].y) * 100, 2)] for i in range(4)], flush=True)
    # daylight from the left, long enough to draw each step and column; the room's own light in the shadows
    for o in list(s.objects):
        if o.type == "LIGHT": bpy.data.objects.remove(o)
    def light(kind, at, e, size, col): l = bpy.data.lights.new("l", kind); l.energy = e; l.color = col; (setattr(l, "angle", rad(size)) if kind == "SUN" else setattr(l, "size", size)); o = bpy.data.objects.new("l", l); s.collection.objects.link(o); o.location = at; o.rotation_euler = (-Vector(at)).to_track_quat("-Z", "Y").to_euler(); return o
    lights = [light("SUN", (-7.4, -5.2, 7.6), 2.75, 4.5, (1, .955, .89)), light("AREA", (13, -11, 9), 1150, 12, (.90, .95, 1)), light("AREA", (3, 16, 13), 1300, 9, (1, .98, .95))]
    bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 0, -.44)); p = bpy.context.object; p.is_shadow_catcher = True; p.visible_glossy = p.visible_diffuse = p.visible_transmission = False
    l = bpy.data.lights.new("under", "AREA"); l.energy = 9000; l.shape = "DISK"; l.size = 26; u = bpy.data.objects.new("under", l); s.collection.objects.link(u); u.location = (0, 0, 26); ground, rest = bpy.data.collections.new("ground"), bpy.data.collections.new("rest"); ground.objects.link(p); [rest.objects.link(o) for o in s.objects if o.type in ("MESH", "CURVE") and o is not p]
    u.light_linking.receiver_collection = ground
    for o in lights: o.light_linking.receiver_collection = rest
    s.world.node_tree.nodes["Background"].inputs["Strength"].default_value = .40; s.view_settings.exposure = .02; s.render.filepath = path; kind = os.path.basename(path).split("-")[0]; one = os.path.join(os.path.dirname(path), FIRST.get(kind, "") + ".png")
    # the second and later pictures of a kind differ only where the stand or the yard is: that part is photographed, and set into the first one
    part = kind in FIRST and os.path.abspath(one) != os.path.abspath(path) and os.path.exists(one)
    if part: l, r, t, b = PART[kind]; s.render.use_border = True; s.render.use_crop_to_border = False; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = l, r, 1 - b, 1 - t
    bpy.ops.render.render(write_still=True)
    if part:
        from PIL import Image
        a, n = Image.open(one).convert("RGBA"), Image.open(path).convert("RGBA"); at = [round(v) for v in (l * W, t * H, r * W, b * H)]; at = [at[0] + 2, at[1] + 2, at[2] - 2, at[3] - 2]; a.paste(n.crop(at), at[:2]); a.save(path)


FIRST, PART = dict(campus="campus-coffee", house="house-pantry"), dict(campus=(.12, .72, .40, .93), house=(.03, .66, .28, .93))
GROUND = [(x * 4.9, y * 3.7, z) for x in (-1, 1) for y in (-1, 1) for z in (-.43, 0)]
FRAME = dict(hall=(1160, GROUND + [(.95, 1.15, 8.35)]), campus=(1060, GROUND + [(1.70, 1.30, 7.15)]), house=(1000, [(x * 4.9, y * 3.5, z) for x in (-1, 1) for y in (-1, 1) for z in (-.43, 0)] + [(2.2, .4, 5.05)]), shop=(1060, [(x * 4.3, y * 3.2, z) for x in (-1, 1) for y in (-1, 1) for z in (-.43, 0)] + [(-4.2, 3.0, 3.45), (4.2, 3.0, 3.45)]))
if __name__ == "__main__":
    import time
    out, wide, n, names = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1320, int(sys.argv[3]) if len(sys.argv) > 3 else 96, sys.argv[4:]; os.makedirs(out, exist_ok=True)
    for k in names or S:
        t = time.time()
        try: studio(64, n); S[k](); tall, frame = FRAME[k.split("-")[0]]; snap(f"{out}/{k}.png", wide, tall, frame); print(k, round(time.time() - t, 1), flush=True)
        except Exception as e: import traceback; print("BAD", k, repr(e), traceback.format_exc()[-900:], flush=True)
