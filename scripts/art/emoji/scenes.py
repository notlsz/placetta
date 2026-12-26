"""The places at the top of the pages: City Hall, a campus, a community house and a tea shop, built from the same things and the same light.

python3 scenes.py <folder> [wide] [samples] [names…]. Signs are left blank: the page writes the visitor's own words on them (site/places.js, SIGN),
at the corners this prints when each picture is done, in percents of it: top left, top right, bottom right, bottom left."""
from people import *

S, OFF = {}, dict(hall=(1320, 1080), campus=(1320, 1100), house=(1320, 1020), shop=(1320, 1100))
def scene(name): return lambda f: S.setdefault(name, f)
LOW = dict(hall=40)  # rows more under the ground, for a shadow that would run out of the picture

GRASS, STONE = "#83C877", "#E9DDC4"


def ground(w=9.8, d=7.4, top=GRASS):
    plate(rrect(w, d, 1.1), .5, (0, 0, -.29), mat("#DCCBA8", .8, "matte"), .14, (0, 0, 0)); plate(rrect(w - .1, d - .1, 1.05), .12, (0, 0, -.05), mat(top, .95, "matte"), .045, (0, 0, 0))


def tree(x, y, s=1, kind="leaf", seed=0):
    import random; r = random.Random(seed + int(x * 10)); tube([(x, y, 0), (x + .04 * s, y, .55 * s), (x - .02 * s, y, 1.15 * s)], .11 * s, mat("#8A5A38", .9, "matte")); tube([(x + .02 * s, y, .7 * s), (x + .3 * s, y - .05 * s, 1.15 * s)], .06 * s, mat("#8A5A38", .9, "matte"))
    a, b = dict(leaf=("#4DAA68", "#77C47C"), deep=("#3D9A60", "#5FB571"), bloom=("#F4A3BA", "#FAC9D6"), gold=("#F0B23F", "#F8CF73"))[kind]; M, N = mat(a, .85, "matte"), mat(b, .85, "matte")
    blob([(.62 * s, (x, y, 1.62 * s)), (.46 * s, (x - .46 * s, y + .05 * s, 1.5 * s)), (.46 * s, (x + .46 * s, y - .05 * s, 1.55 * s)), (.46 * s, (x + .08 * s, y - .32 * s, 1.5 * s)), (.44 * s, (x + .12 * s, y + .1 * s, 2.12 * s)), (.36 * s, (x - .3 * s, y, 2.0 * s))], M, .05 * s, 5)
    for i in range(16):
        t, u = r.random() * 6.28, r.random() * 1.1 + .1; ball((.09 + r.random() * .08) * s, (x + math.cos(t) * math.cos(u - .3) * .74 * s, y + math.sin(t) * math.cos(u - .3) * .62 * s, (1.6 + math.sin(u - .3) * .78) * s), N, (1, 1, .8))


def bush(x, y, s=1, c="#4DAA68"): blob([(.34 * s, (x, y, .24 * s)), (.27 * s, (x + .34 * s, y + .04, .2 * s)), (.27 * s, (x - .33 * s, y + .03, .2 * s)), (.22 * s, (x + .1 * s, y - .16 * s, .2 * s))], mat(c, .85, "matte"), .035, 4)
def flowers(x, y, n=7, w=1.4, turn=0):
    for i in range(n):
        t = (i / max(1, n - 1) - .5) * w; X, Y = x + math.cos(rad(turn)) * t, y + math.sin(rad(turn)) * t + ((i * 7) % 3 - 1) * .08; rod((X, Y, 0), (X, Y, .2), .016, "leaf"); c = ("red", "sun", "white", "pink", "plum")[i % 5]; [ball(.045, (X + math.cos(rad(a)) * .05, Y + math.sin(rad(a)) * .03, .24 + math.sin(rad(a)) * .045), gloss(c, .4)) for a in range(0, 360, 72)]; ball(.035, (X, Y - .035, .24), "sun" if c != "sun" else "brick")
def lamp(x, y, h=2.0): cyl(.12, .1, (x, y, .05), "tar", .03); rod((x, y, .05), (x, y, h), .04, "tar"); cyl(.1, .06, (x, y, h), "tar", .02); ball(.17, (x, y, h + .17), mat("#FFE7A8", .2, "glow", e=.95)); ball(.045, (x, y, h + .36), "tar")
def bench(x, y, turn=0): group(lambda: ([box((1.3, .1, .05), (0, dy, .42), mat("#B5743F", .4, "wood"), .02) for dy in (-.13, 0, .13)], [box((1.3, .04, .11), (0, .2, z), mat("#B5743F", .4, "wood"), .02) for z in (.60, .76)], [box((.07, .4, .42), (dx, .02, .21), "tar", .02) for dx in (-.5, .5)], [rod((dx, .2, .4), (dx, .22, .82), .03, "tar") for dx in (-.5, .5)]), (x, y, 0), (0, 0, turn))
def pave(x0, y0, nx, ny, u=.52, turn=0, at=(0, 0)):
    cs = ("#F1E7D2", "#EADFC8", "#F6EEDD"); [box((u - .035, u - .035, .05), (x0 + u * (i + .5), y0 + u * (j + .5), .025), mat(cs[(i * 5 + j * 3) % 3], .8, "matte"), .012) for i in range(nx) for j in range(ny)]


def corners(w, h, at=(0, 0, 0)):
    """Marks where the page writes: four points of a sign that faces -y."""
    for i, (x, z) in enumerate(((-w / 2, h / 2), (w / 2, h / 2), (w / 2, -h / 2), (-w / 2, -h / 2))): e = bpy.data.objects.new(f"corner{i}", None); bpy.context.scene.collection.objects.link(e); e.location = (at[0] + x, at[1], at[2] + z)


def monument(x, y, w=3.3, h=1.12, turn=-10):
    """City Hall's low sign: a dark face in a stone frame."""
    def m(): box((w + .5, .62, .2), (0, 0, .1), gloss("#E7D9BF", .5), .06); box((w + .26, .32, h + .24), (0, 0, .2 + (h + .24) / 2), gloss("#F7EFDF", .5), .07); box((w, .36, h), (0, 0, .32 + h / 2), gloss("#1E3A6B", .3), .05); corners(w - .2, h - .16, (0, -.185, .32 + h / 2))
    group(m, (x, y, 0), (0, 0, turn))


def banner(x, y, w=3.5, h=.98, turn=-6, z=1.72):
    """A community group's name, up on two posts behind what it's doing."""
    def m(): [(rod((dx, .02, 0), (dx, .02, z + h + .16), .075, gloss("white", .35), .02), ball(.13, (dx, .02, z + h + .24), gloss("sun", .3))) for dx in (-w / 2 - .12, w / 2 + .12)]; box((w + .12, .1, h + .12), (0, 0, z + h / 2), gloss("white", .4), .05); box((w, .14, h), (0, 0, z + h / 2), gloss("#1E3A6B", .3), .04); corners(w - .2, h - .16, (0, -.075, z + h / 2))
    group(m, (x, y, 0), (0, 0, turn))


def awn(cx, y, z, w, n, a, b="white", deep=.62, tilt=28):
    u = w / n
    for i in range(n): X, c = cx - w / 2 + u * (i + .5), gloss(a if i % 2 == 0 else b, .32); L = deep / math.cos(rad(tilt)); box((u, L, .05), (X, y - deep / 2, z - math.tan(rad(tilt)) * deep / 2), c, .014, (tilt, 0, 0)); cyl(u / 2, .05, (X, y - deep, z - math.tan(rad(tilt)) * deep), c, .012, (90 + tilt, 0, 0))


# ---------------------------------------------------------------- City Hall
@scene("hall")
def hall_():
    ground(); group(T["hall"][0], (.75, 1.15, 0), scale=1.86); pave(-.55, -3.45, 5, 4); pave(-.03, -1.41, 3, 1)
    monument(-2.75, -1.75, 3.2, 1.12, -9); flowers(-2.9, -2.42, 9, 3.0, -9)
    tree(-3.95, 1.5, 1.05, "bloom"); tree(-3.4, 3.0, 1.1, "deep"); tree(4.15, -1.0, .95, "leaf"); tree(4.35, 1.6, .8, "bloom", 3); bush(3.4, -.75, .8); bush(-2.35, -.35, .7); [lamp(x, -1.55, 1.75) for x in (-.82, 2.32)]
    person((.12, -2.35, 0), -12, .78, apron="leaf", top="white", do="bun", arms=((.16, -.32, .80), (-.16, -.32, .80)), hold=lambda: sheet((0, -.36, .86), s=1.15))
    person((1.12, -1.9, 0), 24, .78, skin="c", do="curly", top="orange", pack="sun", arms=((.42, -.1, 1.36), (-.34, 0, .58))); person((1.55, -2.85, 0), -30, .78, skin="d", hat="hard", top="#F07A2A", hair="brown", legs="slate", arms=((.26, -.26, .80), (-.24, -.3, .74)), hold=lambda: (rod((-.42, -.34, .72), (.44, -.32, .86), .062, "ice"), rod((-.45, -.34, .717), (-.40, -.34, .725), .066, "blue"))); person((.68, -.62, .52), 0, .74, skin="b", do="long", top="navy", legs="tar", arms=((.34, -.02, .58), (-.44, -.12, 1.32)))
    group(T["foodtruck"][0], (3.35, -2.55, 0), (0, 0, -8), .62)


# ---------------------------------------------------------------- a campus, and what a student opens on the green
def stand(kind, color):
    """A booth: a counter, an awning, and a board over it for the name."""
    W = gloss("white", .35); w = 3.1; box((w, 1.1, 1.0), (0, 0, .5), gloss(color, .32), .06); box((w + .16, 1.26, .1), (0, 0, 1.04), mat("#C98A52", .4, "wood"), .03); [box((.42, .04, .62), (-1.17 + i * .585, -.56, .5), W, .03) for i in range(5)]
    [box((.11, .11, 2.9), (dx, dy, 1.45), W, .03) for dx in (-w / 2 + .1, w / 2 - .1) for dy in (-.42, .5)]; awn(0, -.36, 2.86, w + .3, 9, color, deep=.62, tilt=26); box((w + .3, 1.0, .08), (0, .13, 2.89), W, .03); box((w + .12, .14, .84), (0, -.36, 3.33), W, .05); box((w, .18, .72), (0, -.36, 3.33), gloss("#1E3A6B", .3), .04); corners(w - .16, .60, (0, -.455, 3.33))
    z = 1.09
    if kind == "coffee":
        box((.72, .5, .62), (-.95, .12, z + .31), gloss("#C9D0D8", .25), .07); box((.6, .1, .2), (-.95, -.18, z + .40), "tar", .03); cyl(.09, .2, (-.95, -.2, z + .1), gloss("white"), .02, top=.11); [cyl(.075, .17, (-.42 + i * .19, -.2, z + .085), gloss("white"), .015, top=.095) for i in range(2)]; group(T["coffee"][0], (1.05, -.05, z), (0, 0, 20), .34)
    if kind == "bakery": group(T["croissant"][0], (-.95, -.1, z + .10), (0, 0, 10), .42); box((1.0, .7, .08), (-.95, -.05, z + .04), mat("#B5743F", .4, "wood"), .02); [lathe(curve([(0, 0), (.09, .03), (.11, .25), (.11, .62), (.08, .82), (0, .86)]), (-.42 + i * .16, .2, z), mat("#D88D3C", .5), rot=(6, -4 - i * 5, 0)) for i in range(2)]; [(cyl(.15, .1, (.92 + dx, -.12 + dy, z + .05 + dz), mat("#C97F3C", .5), .03), ball(.15, (.92 + dx, -.12 + dy, z + .14 + dz), gloss(c, .3), (1, 1, .6)), ball(.04, (.92 + dx, -.12 + dy, z + .25 + dz), "red")) for dx, dy, dz, c in ((-.18, 0, 0, "pink"), (.18, -.05, 0, "#8A5530"), (0, .26, 0, "cream"))]
    if kind == "shop": group(T["sweater"][0], (-1.02, .05, z), (0, 0, 0), .34); group(T["sprout"][0], (-.36, -.12, z), scale=.27); group(T["tag"][0], (.70, -.18, z), scale=.2); group(T["backpack"][0], (1.05, .0, z), (0, 0, 8), .36)
    if kind == "app": group(T["phone"][0], (-1.0, -.02, z), (0, 0, 6), .34); group(T["phone"][0], (-.42, .02, z), (0, 0, -4), .30); group(lambda: (box((1.15, .06, .76), (0, .3, .42), gloss("#C9D0D8", .3), .03), box((1.05, .07, .66), (0, .29, .42), gloss("#2F6BE0", .2), .02), lines([(-.36, .55, .5), (-.36, .42, .66), (-.36, .29, .4)], .245, "white", .055), box((1.15, .72, .05), (0, -.05, .025), gloss("#C9D0D8", .3), .02), box((1.0, .4, .055), (0, .05, .03), "tar", .015)), (1.0, -.12, z), (0, 0, 6), .72)
    if kind == "online": group(T["parcel"][0], (-1.0, .02, z), (0, 0, 8), .30); group(T["parcel"][0], (-.98, .04, z + .46), (0, 0, -10), .22); group(T["parcel"][0], (-.40, -.1, z), (0, 0, -6), .2); group(lambda: (box((1.15, .06, .76), (0, .3, .42), gloss("#C9D0D8", .3), .03), box((1.05, .07, .66), (0, .29, .42), gloss("paper", .2), .02), awning(0, .24, .74, .96, .2), [box((.26, .02, .24), (-.32 + i * .32, .245, .3), gloss(c, .3), .02) for i, c in enumerate(("orange", "sky", "pink"))], box((1.15, .72, .05), (0, -.05, .025), gloss("#C9D0D8", .3), .02), box((1.0, .4, .055), (0, .05, .03), "tar", .015)), (1.0, -.12, z), (0, 0, 6), .72)


def campus(kind, color):
    ground(); group(lambda: T["school"][0](False), (1.15, 1.75, 0), scale=1.52); pave(.63, -3.45, 2, 7); pave(-3.0, -3.45, 7, 1); at, turn = (-1.72, -1.05, 0), -8
    if kind == "truck":
        def t():
            group(T["foodtruck"][0], scale=1.18); W = gloss("white", .35); [rod((x, -.1, 2.35), (x, -.1, 2.75), .05, W) for x in (-.7, 1.35)]; box((2.95, .16, .84), (.32, -.1, 3.06), W, .05); box((2.83, .2, .72), (.32, -.1, 3.06), gloss("#1E3A6B", .3), .04); corners(2.67, .60, (.32, -.205, 3.06))
        group(t, (at[0] - .15, at[1], 0), (0, 0, turn)); person((.62, -1.35, 0), -20, .9, skin="a", do="bob", hair="brown", top="white", apron="red", arms=((.42, -.16, 1.34), (-.3, -.1, .7)))
    else: group(lambda: stand(kind, color), at, (0, 0, turn)); person((at[0] + .22, at[1] + .34, .46), turn, .98, skin="a", do="bob", hair="brown", top="white", apron="tar", arms=((.42, -.16, 1.3), (-.3, -.24, .8)))
    person((-1.35, -2.75, 0), 165, .82, skin="c", do="curly", top="sun", pack="red", legs="slate"); person((.55, -2.45, 0), 118, .82, skin="d", do="tail", hair="gold", top="plum", pack="sky"); person((1.95, -2.35, 0), -28, .82, skin="b", top="#2E9C8F", hair="ink", pack="orange", arms=((.40, -.1, 1.34), (-.34, 0, .58)))
    tree(-4.1, 1.7, 1.05, "gold"); tree(-3.2, 3.0, 1.0, "deep"); tree(4.25, .1, .9, "leaf"); tree(4.0, 2.9, .85, "gold", 5); bush(3.75, -1.2, .75); bench(3.55, -2.35, -18); lamp(2.4, -1.3, 1.75); flowers(-3.55, -2.55, 6, 1.6, 0)


for k, c in (("coffee", "#D9573F"), ("bakery", "#E59A2F"), ("truck", ""), ("shop", "#2E7FC2"), ("app", "#7D63C9"), ("online", "#2F9B62")): S["campus-" + k] = (lambda k=k, c=c: campus(k, c))


# ---------------------------------------------------------------- a community house, and what the group does in its yard
def table(x, y, w=2.0, turn=0, cloth="#D9573F", on=None):
    def t(): box((w, .8, .06), (0, 0, .74), mat("white", .6), .02); box((w + .04, .84, .34), (0, 0, .59), mat(cloth, .9, "cloth"), .03); [rod((dx, dy, 0), (dx, dy, .7), .035, steel(.3)) for dx in (-w / 2 + .12, w / 2 - .12) for dy in (-.3, .3)]; on and on()
    group(t, (x, y, 0), (0, 0, turn))


def crate(x, y, z, c, s=1):
    def k(): [box((.62, .04, .1), (0, dy, .08 + i * .13), mat("#C98A52", .4, "wood"), .012) for dy in (-.2, .2) for i in range(2)]; [box((.04, .42, .24), (dx, 0, .14), mat("#B5743F", .4, "wood"), .012) for dx in (-.3, .3)]; [ball(.1, (-.2 + i * .135, -.09 + j * .18, .25 + ((i + j) % 2) * .02), gloss(c, .3)) for i in range(4) for j in range(2)]
    group(k, (x, y, z), scale=s)


def house_(kind):
    ground(9.8, 7.0); group(lambda: T["house"][0](False), (2.15, 1.35, 0), (0, 0, 0), 1.72); pave(1.50, -3.3, 2, 4, .55); banner(-2.35, 1.75); tree(-4.3, .55, .74, "leaf"); tree(-3.6, 3.0, .9, "bloom", 2); tree(4.35, -1.35, .72, "deep", 4); tree(-.35, 3.05, .8, "deep", 7); flowers(-2.6, -3.05, 11, 4.0, 0); flowers(3.75, -3.0, 5, 1.4, 0)
    bush(4.15, .1, .75); [bush(x, .0, .6) for x in (.72, 3.6)] if kind not in ("arts",) else None
    v = lambda *a, **k: person(*a, **k)
    if kind == "pantry":
        table(-1.55, .10, 2.5, -9, "#3F9A5C", lambda: (group(T["pantry"][0], (-1.0, 0, .77), scale=.27), group(T["pantry"][0], (.02, .0, .77), (0, 0, 10), .25), crate(.78, 0, .77, "red", 1.0))); crate(-2.6, -.72, 0, "orange", 1.15); crate(-.35, -.72, 0, "leaf", 1.15)
        v((-2.02, .80, .26), -6, .98, apron="leaf", top="white", do="bun", arms=((.44, -.14, 1.34), (-.3, -.25, .8))); v((-.98, .74, .26), -10, .98, skin="c", hat="leaf", top="#F6C33B", hair="ink"); v((.12, -1.35, 0), 120, .88, skin="d", do="long", hair="gray", top="plum", skirt="navy", hold=lambda: group(T["pantry"][0], (.05, -.4, .48), scale=.2), arms=((.2, -.36, .72), (-.18, -.36, .72))); v((.72, -2.1, 0), -30, .62, skin="b", do="short", top="red", stripe="white")
    if kind == "thrift":
        def rack(): [(rod((dx, 0, 0), (dx, 0, 1.75), .04, steel(.2)), rod((dx, -.3, .03), (dx, .3, .03), .04, steel(.2))) for dx in (-1.3, 1.3)]; rod((-1.35, 0, 1.75), (1.35, 0, 1.75), .04, steel(.2)); [group(lambda a=a, b=b: T["sweater"][0](a, b), (-1.0 + i * .5, 0, .62), (0, 0, 58), .375) for i, (a, b) in enumerate((("#EE7F5C", "#D9654A"), ("#5CA9E6", "#3F86C4"), ("#F4B52C", "#D9992A"), ("#7D63C9", "#654DB0"), ("#58B47A", "#3F9A5C")))]
        group(rack, (-1.75, .35, 0), (0, 0, -9)); table(.05, -1.05, 1.5, -9, "#2E7FC2", lambda: ([box((.34, .24, .07), (-.45, 0, .81 + i * .075), gloss(c, .5), .015, (0, 0, i * 9)) for i, c in enumerate(("red", "sun", "sky", "leaf"))], group(T["frame"][0], (.02, .1, .77), scale=.17), lathe([(0, 0), (.1, 0), (.12, .04), (.03, .1), (.03, .34)], (.48, 0, .77), gold()), lathe([(.2, .30), (.11, .56)], (.48, 0, .77), mat("cream", .8, "cloth"))))
        v((-2.6, -.45, 0), 150, .92, skin="b", do="long", top="pink", skirt="plum"); v((.35, -.15, 0), -14, .95, apron="blue", top="white", do="bob", hair="red", arms=((.44, -.14, 1.34), (-.3, -.25, .8))); v((-.6, -2.0, 0), 165, .92, skin="c", top="#2E9C8F", do="short", pack="sun")
    if kind == "rescue":
        group(T["dog"][0], (-1.95, -.35, 0), (0, 0, -6), .56); group(lambda: T["dog"][0]("#4A4A52", "#2E2E35", "#F4F1EC", "blue"), (-1.05, .35, 0), (0, 0, 10), .5); group(lambda: T["dog"][0]("#F1E2C8", "#C99A62", "#FFFFFF", "leaf"), (-.35, -1.35, 0), (0, 0, -20), .36)
        def kennel(): box((1.1, 1.1, .8), (0, 0, .4), gloss("#5CA9E6", .4), .04); plate([(-.55, 0), (.55, 0), (0, .5)], 1.08, (0, 0, .8), gloss("#5CA9E6", .4), .02); [box((.86, 1.34, .1), (s * .3, 0, 1.09), gloss("red", .4), .03, (0, s * 42, 0)) for s in (-1, 1)]; plate([(-.24, 0), (.24, 0), (.24, .34), (.14, .5), (-.14, .5), (-.24, .34)], .06, (0, -.55, .06), "#22334F", .01)
        group(kennel, (-2.95, .75, 0), (0, 0, -12)); lathe([(0, 0), (.2, 0), (.24, .12), (.2, .12), (.18, .05), (0, .05)], (-1.35, -1.15, 0), gloss("red", .3)); ball(.09, (-.85, -.95, .09), gloss("sun", .3))
        v((-.1, .1, 0), -16, .95, skin="a", do="tail", hair="brown", top="leaf", arms=((.34, -.1, .62), (-.36, -.2, .62))); v((.35, -2.0, 0), 140, .66, skin="c", do="curly", top="sun", arms=((.3, -.3, .7), (-.3, -.3, .7)))
    if kind == "run":
        # the name is the finish line: checks under it, a ribbon across
        group(lambda: [box((.18, .16, .15), (-1.62 + i * .18, 0, 1.40 + j * .15), "white" if (i + j) % 2 else "ink", .006) for i in range(19) for j in range(2)], (-2.35, 1.75, 0), (0, 0, -6)); tube([(-3.0, -.55, .86), (-2.0, -.92, .84), (-1.2, -1.0, .86), (-.2, -.72, .88)], .022, gloss("red", .4)); [box((.3, .02, .1), (x, y, .83), gloss("red", .4), .004, (0, 14 * d, 0)) for x, y, d in ((-3.1, -.52, 1), (-.08, -.68, -1))]
        v((-1.75, -.95, 0), -20, .92, skin="c", do="curly", top="sun", run=1, legs="navy", arms=((.42, -.1, 1.38), (-.42, -.1, 1.38)), hold=lambda: box((.24, .02, .2), (0, -.27, .72), card(), .01)); v((-.7, -.45, 0), -14, .92, skin="a", do="tail", hair="gold", top="blue", run=1, arms=((.3, -.3, .88), (-.3, .25, .75)), hold=lambda: box((.24, .02, .2), (0, -.27, .72), card(), .01)); v((-2.35, .05, 0), -10, .9, skin="b", hair="gray", hat="red", top="white", stripe="red", run=1, arms=((.3, -.3, .88), (-.3, .25, .75)), hold=lambda: box((.24, .02, .2), (0, -.27, .72), card(), .01)); v((.55, -1.6, 0), 60, .66, skin="d", do="bob", hair="red", top="leaf", arms=((.42, -.1, 1.38), (-.42, -.1, 1.38)))
        import random; r = random.Random(3); [box((.07, .07, .012), (-1.5 + (r.random() - .5) * 3.6, -.9 + (r.random() - .5) * 1.4, .9 + r.random() * 1.0), gloss(("red", "sun", "sky", "leaf", "pink")[i % 5], .4), .002, (r.random() * 90, r.random() * 90, r.random() * 90)) for i in range(34)]
    if kind == "kids":
        def slide(): [rod((dx, dy, 0), (dx * .9, dy * .9, 1.55), .05, gloss("sun", .3)) for dx in (-.42, .42) for dy in (-.4, .4)]; box((.9, .86, .08), (0, 0, 1.3), gloss("#5CA9E6", .3), .03); [rod((-.4, .44, .28 + i * .26), (.4, .44, .28 + i * .26), .035, gloss("sun", .3)) for i in range(4)]; box((.62, 2.1, .07), (0, -1.28, .72), gloss("red", .25), .03, (33, 0, 0)); [box((.07, 2.1, .2), (dx, -1.28, .78), gloss("red", .25), .03, (33, 0, 0)) for dx in (-.32, .32)]
        group(slide, (-2.75, .55, 0), (0, 0, -16), .92); 
        def swing(): [(rod((dx, -.5, 0), (dx, 0, 1.72), .05, gloss("#5CA9E6", .3)), rod((dx, .5, 0), (dx, 0, 1.72), .05, gloss("#5CA9E6", .3))) for dx in (-.95, .95)]; rod((-1.05, 0, 1.72), (1.05, 0, 1.72), .055, gloss("#5CA9E6", .3)); [rod((dx, 0, 1.70), (dx, -.42, .72), .015, "slate") for dx in (-.26, .26)]; box((.66, .3, .06), (0, -.44, .70), gloss("sun", .3), .02)
        group(swing, (-.45, .25, 0), (0, 0, -9)); v((-.52, -.42, .46), -9, .66, skin="d", do="tail", hair="gold", top="pink", skirt="plum", arms=((.24, -.05, 1.12), (-.24, -.05, 1.12))); v((-2.33, -1.0, .28), -16, .62, skin="c", do="curly", top="leaf", arms=((.42, -.1, 1.38), (-.42, -.1, 1.38))); v((-.95, -1.75, 0), -30, .66, skin="a", do="short", top="sun", pack="red", arms=((.42, -.1, 1.38), (-.3, 0, .62))); v((.45, -1.25, 0), 40, .9, skin="b", do="bun", top="white", apron="red"); ball(.24, (-.25, -2.35, .24), gloss("orange", .3)); ring(.242, .012, (-.25, -2.35, .24), "white", (70, 20, 0))
    if kind == "arts":
        def stage(): box((3.3, 1.9, .28), (0, 0, .14), mat("#C98A52", .4, "wood"), .04); box((3.36, .06, .3), (0, -.95, .15), mat("#D9573F", .85, "cloth"), .02); [rod((dx, .85, .28), (dx, .85, 1.62), .05, "white") for dx in (-1.5, 1.5)]; [ball(.065, (-1.4 + i * .35, .82 - .02, 1.50 - .12 * math.sin(i / 8 * math.pi) * 1.6), mat("#FFE7A8", .2, "glow", e=1.3)) for i in range(9)]; tube([(-1.5, .82, 1.60), (-.75, .8, 1.36), (0, .8, 1.30), (.75, .8, 1.36), (1.5, .82, 1.60)], .012, "tar")
        group(stage, (-1.75, .35, 0), (0, 0, -9))
        def guitar(): plate([(0, .34), (.17, .28), (.14, .06), (.24, -.16), (0, -.34), (-.24, -.16), (-.14, .06), (-.17, .28)], .11, m=mat("#D98A3A", .4, "wood"), bevel=.03, smooth=True); cyl(.075, .02, (0, -.065, .06), "ink", .004, (90, 0, 0)); box((.07, .05, .62), (0, -.05, .62), "cocoa", .01); box((.12, .06, .18), (0, -.05, 1.0), "cocoa", .02)
        v((-2.1, .25, .28), -6, .95, skin="c", do="curly", top="#F6C33B", legs="navy", arms=((.40, -.32, .98), (-.12, -.36, .66)), hold=lambda: group(guitar, (.02, -.31, .68), (0, 52, 0))); v((-1.05, .35, .28), -14, .95, skin="d", do="long", hair="red", top="red", skirt="navy", arms=((.12, -.36, 1.12), (-.36, 0, .6)), hold=lambda: (rod((.12, -.36, 1.10), (.08, -.40, 1.22), .025, "ink"), ball(.045, (.075, -.41, 1.24), steel(.3))))
        def easel(): [rod((dx, 0, 0), (dx * .3, .1, 1.7), .035, mat("#B5743F", .4, "wood")) for dx in (-.42, .42)]; rod((0, .55, 0), (0, .12, 1.6), .035, mat("#B5743F", .4, "wood")); box((.95, .06, .78), (0, -.02, 1.02), card(), .01); plate([(-.44, 0), (.44, 0), (.44, .2), (.12, .34), (-.16, .16), (-.44, .3)], .03, (0, -.05, .66), gloss("leaf", .5), .004); ball(.1, (.22, -.06, 1.24), gloss("sun", .4), (1, .2, 1)); plate(heart(.12), .02, (-.18, -.055, 1.18), gloss("red", .5), .004)
        group(easel, (.35, -.75, 0), (0, 0, -24)); v((.75, -1.6, 0), 162, .66, skin="b", do="tail", top="sky", arms=((.2, -.36, .95), (-.3, 0, .62)), hold=lambda: rod((.2, -.4, .9), (.24, -.52, 1.12), .022, "red")); [v((x, y, 0), 172, .7, skin=k, do=d, hair=h, top=c) for x, y, k, d, h, c in ((-1.75, -1.55, "a", "bob", "brown", "plum"), (-1.0, -1.85, "e", "short", "ink", "leaf"))]


for k in ("pantry", "thrift", "rescue", "run", "kids", "arts"): S["house-" + k] = (lambda k=k: house_(k))


# ---------------------------------------------------------------- a tea shop, the inspector at the door
@scene("shop")
def shop():
    W, G = gloss("#FBF3E2", .6), gloss("#3F9A5C", .4); plate(rrect(8.6, 6.4, .35), .4, (0, 0, -.22), mat("#DCCBA8", .8, "matte"), .1, (0, 0, 0)); cs = ("#D9A568", "#D29C5E", "#DFAD72")
    for j in range(15):
        x = -4.1 - (.35, 1.05, .7)[j % 3]
        while x < 4.0: l, r = max(-4.1, x), min(4.02, x + 1.4); (box((r - l - .02, .385, .04), ((l + r) / 2, -2.98 + j * .4, .0), mat(cs[(int((x + 6) * 3) + j) % 3], .5, "matte"), .01) if r - l > .1 else None); x += 1.4
    # the back wall has the door in it; the right wall closes the room
    box((1.05, .22, 3.7), (-3.72, 3.0, 1.85), W, .04); box((5.62, .22, 3.7), (1.42, 3.0, 1.85), W, .04); box((1.9, .22, .95), (-2.3, 3.0, 3.22), W, .04); box((.22, 5.2, 3.7), (4.15, .5, 1.85), W, .04); [box(s, p, G, .02) for s, p in (((5.62, .05, 1.05), (1.42, 2.87, .54)), ((.95, .05, 1.05), (-3.72, 2.87, .54)), ((.05, 5.1, 1.05), (4.02, .5, .54)))]; [box(s, p, gloss("white", .4), .02) for s, p in (((5.62, .08, .09), (1.42, 2.86, 1.09)), ((.95, .08, .09), (-3.72, 2.86, 1.09)), ((.08, 5.1, .09), (4.01, .5, 1.09)))]
    group(T["door"][0], (-2.3, 2.92, .0), scale=.86)
    # the shop's name, over the counter
    box((4.3, .14, .92), (1.65, 2.80, 3.12), gloss("white", .35), .05); box((4.18, .18, .80), (1.65, 2.79, 3.12), gloss("#1E3A6B", .3), .04); corners(4.0, .68, (1.65, 2.695, 3.12))
    # shelves: tins, cups, a plant, the permit in its frame
    for z in (1.72, 2.32): box((2.3, .36, .07), (2.75, 2.72, z), mat("#B5743F", .4, "wood"), .02)
    [(cyl(.12, .3, (1.85 + i * .3, 2.7, 1.91), gloss(c, .3), .02), cyl(.125, .06, (1.85 + i * .3, 2.7, 2.08), gold(), .015)) for i, c in enumerate(("red", "sun", "leaf", "sky", "orange", "plum"))]; [cyl(.09, .2, (1.8 + i * .22, 2.7, 2.46), gloss("white"), .015, top=.115) for i in range(5)]; group(T["sprout"][0], (3.45, 2.68, 2.36), scale=.19); group(T["frame"][0], (.55, 2.80, 1.62), scale=.42)
    # the counter
    box((4.4, .95, 1.12), (1.55, .75, .56), gloss("#F7EFDF", .5), .06); [box((.62, .05, .78), (-.30 + i * .74, .26, .56), G, .03) for i in range(6)]; box((4.6, 1.12, .1), (1.55, .75, 1.17), mat("#B5743F", .4, "wood"), .03); z = 1.22
    group(T["sign"][0], (-.36, .50, z), (0, 0, -10), .45); group(T["register"][0], (1.72, .72, z), (0, 0, 8), .36); group(T["cloche"][0], (2.72, .62, z), scale=.25); [group(T["boba"][0], (3.32 + (i % 2) * .22, .42 + i * .22, z), (0, 0, i * 30), .19) for i in range(3)]
    # a window in the right wall, the street's light in it
    box((.1, 2.3, 1.5), (4.0, .1, 2.35), gloss("white", .4), .03); [box((.12, 1.02, 1.28), (3.98, .1 + dy, 2.35), mat("#BFE4F7", .06, coat=1), .02) for dy in (-.54, .54)]; box((.34, 2.5, .08), (3.88, .1, 1.58), gloss("white", .4), .02); [(lathe([(0, 0), (.1, 0), (.13, .18), (0, .18)], (3.86, y, 1.62), mat("#C9693F", .6, "matte")), [ball(r, (3.86, y + dy, 1.62 + z_), mat(c, .8, "matte")) for r, dy, z_, c in ((.15, 0, .3, "leaf"), (.11, .08, .43, "grass"))]) for y in (-.7, .1, .9)]
    # who is there
    person((.80, 1.48, .50), -22, 1.16, skin="a", do="bun", top="white", apron="leaf", arms=((.24, -.40, 1.06), (-.30, -.26, .86)), hold=lambda: group(T["phone"][0], (.22, -.46, .92), (8, 0, 10), .13))
    person((-2.05, 1.35, 0), 22, 1.1, skin="d", do="short", hair="gray", top="#33507F", legs="slate", shoe="ink", arms=((.18, -.34, .82), (-.2, -.32, .74)), hold=lambda: (group(T["clipboard"][0], (.02, -.40, .62), (-16, 0, 0), .17), box((.13, .02, .17), (.13, -.262, .93), gloss("sun", .4), .01), rod((-.19, -.38, .8), (-.1, -.5, .98), .014, "ink")))
    # a table by the window side, somebody with a tea
    cyl(.66, .07, (-2.55, -1.45, .92), gloss("white", .3), .03); rod((-2.55, -1.45, 0), (-2.55, -1.45, .9), .06, "tar"); cyl(.36, .06, (-2.55, -1.45, .03), "tar", .02); group(T["boba"][0], (-2.42, -1.62, .955), scale=.2); [(cyl(.3, .1, (x, y, .56), gloss("orange", .35), .04), rod((x, y, 0), (x, y, .52), .045, "tar"), cyl(.22, .05, (x, y, .025), "tar", .015)) for x, y in ((-3.45, -1.0), (-1.62, -2.05))]; person((-1.62, -2.05, .30), 118, .92, skin="b", do="long", top="pink", legs="navy", arms=((.2, -.36, .92), (-.24, -.34, .86)))
    [(rod((x, 1.0, 3.9), (x, 1.0, 3.05), .014, "tar"), lathe([(.05, .32), (.28, .02), (.30, 0), (.25, .01), (.03, .28)], (x, 1.0, 2.76), gloss("leaf", .3)), ball(.1, (x, 1.0, 2.80), mat("#FFE7A8", .2, "glow", e=2))) for x in (.3, 1.6, 2.9)] if False else None
    lathe([(0, 0), (.3, 0), (.4, .5), (.44, .5), (.44, .6), (.36, .6), (.36, .54), (0, .54)], (3.4, -1.55, .0), mat("#C9693F", .6, "matte")); blob([(.42, (3.4, -1.55, 1.0)), (.34, (3.62, -1.7, 1.3)), (.32, (3.2, -1.45, 1.36)), (.3, (3.42, -1.5, 1.66))], mat("#4DAA68", .85, "matte"), .04)


def snap(path, wide, kind, view=(-29, 19), pad=.016):
    W, H = OFF[kind]; W, H = wide, round(H * wide / W); s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = W, H; cam = s.camera; a, e = rad(view[0]), rad(view[1]); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    # what every picture of a kind is framed by: the ground, and the top of the building, never what stands on it this time
    gx, gy, top = dict(hall=(4.9, 3.7, (.75, 1.52, 7.05)), campus=(4.9, 3.7, (1.15, 1.75, 6.3)), house=(4.9, 3.5, (2.9, 2.2, 4.45)), shop=(4.3, 3.2, (0, 3.0, 3.75)))[kind]
    pts = [Vector((x * gx, y * gy, z)) for x in (-1, 1) for y in (-1, 1) for z in (-.5, 0)] + [Vector(top)] + ([Vector((x, 3.0, 3.72)) for x in (-4.2, 4.2)] if kind == "shop" else [Vector((x, 1.7, 2.6)) for x in (-4.9, 5.1)]); mid = Vector((0, 0, 2)); cam.location = mid + d * 46; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = 90; cam.data.clip_end = 400
    for _ in range(6):
        bpy.context.view_layer.update(); uv = [world_to_camera_view(s, cam, p) for p in pts]; x0, x1, y0, y1 = min(p.x for p in uv), max(p.x for p in uv), min(p.y for p in uv), max(p.y for p in uv); k = min((1 - 2 * pad) / (x1 - x0), (1 - 2 * pad) / (y1 - y0)); cam.data.lens *= k; cam.data.shift_x = (cam.data.shift_x + (x0 + x1) / 2 - .5) * k; cam.data.shift_y = (cam.data.shift_y + ((y0 + y1) / 2 - .5) * H / W) * k
    low = round(LOW.get(kind, 0) * W / 1320)
    if low: H += low; s.render.resolution_y = H; cam.data.shift_y -= low / 2 / W
    bpy.context.view_layer.update(); q = {o.name[:7]: world_to_camera_view(s, cam, o.matrix_world.translation) for o in s.objects if o.name.startswith("corner")}; print("SIGN", os.path.basename(path)[:-4], [[round(q[f"corner{i}"].x * 100, 2), round((1 - q[f"corner{i}"].y) * 100, 2)] for i in range(4)], flush=True)
    # a room this size wants its lamps further away and bigger; the ground gets its soft shadow from one of its own
    for o in list(s.objects):
        if o.type == "LIGHT": o.location = Vector(o.location) * 3.1; o.data.size *= 3.1; o.data.energy *= 9.6
    bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 0, -1.25)); p = bpy.context.object; p.is_shadow_catcher = True; p.visible_glossy = p.visible_diffuse = p.visible_transmission = False
    l = bpy.data.lights.new("under", "AREA"); l.energy = 9000; l.shape = "DISK"; l.size = 24; u = bpy.data.objects.new("under", l); s.collection.objects.link(u); u.location = (0, 0, 26); ground_, rest = bpy.data.collections.new("ground"), bpy.data.collections.new("rest"); ground_.objects.link(p); [rest.objects.link(o) for o in s.objects if o.type in ("MESH", "CURVE") and o is not p]
    for o in [o for o in s.objects if o.type == "LIGHT"]: o.light_linking.receiver_collection = ground_ if o is u else rest
    # the second and later pictures of a kind differ only where the stand or the yard is: that part is photographed, and set into the first one
    one = os.path.join(os.path.dirname(path), FIRST.get(kind, "") + ".png"); part = kind in FIRST and os.path.abspath(one) != os.path.abspath(path) and os.path.exists(one)
    if part: l, r, t, b = PART[kind]; s.render.use_border = True; s.render.use_crop_to_border = False; s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = l, r, 1 - b, 1 - t
    s.render.filepath = path; bpy.ops.render.render(write_still=True)
    if part:
        from PIL import Image
        a, n = Image.open(one).convert("RGBA"), Image.open(path).convert("RGBA"); at = [round(v) for v in (l * W, t * H, r * W, b * H)]; at = [at[0] + 2, at[1] + 2, at[2] - 2, at[3] - 2]; a.paste(n.crop(at), at[:2]); a.save(path)


FIRST, PART = dict(campus="campus-coffee", house="house-pantry"), dict(campus=(.20, .66, .34, .90), house=(.04, .67, .27, .90))
if __name__ == "__main__":
    import sys, time
    out, wide, n, names = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1320, int(sys.argv[3]) if len(sys.argv) > 3 else 96, sys.argv[4:]; os.makedirs(out, exist_ok=True)
    for k in names or S:
        t = time.time()
        try: studio(64, n); S[k](); snap(f"{out}/{k}.png", wide, k.split("-")[0]); print(k, round(time.time() - t, 1), flush=True)
        except Exception as e: import traceback; print("BAD", k, repr(e), traceback.format_exc()[-600:], flush=True)
