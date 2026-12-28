"""What stands round the shops: buildings with their front open, cars, boats, animals, the things of a street."""
from shopkit import *
from shopkit import _obj


def shopfront(w=3.2, d=2.1, h=1.55, at=(0, 0), wallc="#E9D8BC", front="#2F5D4E", trim="#F7F2E7", floors=1, fh=1.12, roof="flat", roofc="#5A6470", goods="jar", cols=("#C2573B", "#F4B52C", "#3F9A5C", "#2E6FC4", "#F6EFE0"), awn=None, sign="#17325C", signw=None, signh=.50, ink="#F6EFE0",
              door=1, floor="#B98B5E", counter="#C9925B", win_=dict(w=.42, h=.66), n=3, shutters=None, arch=False, side=2, turn=0, cornice=True, pan=True, z=0, inside="#F2E3C6", step=True, keeper="#FFFFFF", hair="#3A2A20", lamps=3, bars=(1, 1), lit=(1, 0, 1, 1, 0, 1), scallop=False, apron=None, gableh=1.0, tiles=0):
    """The ground floor is open to the street, with a counter, shelves and somebody in it; above it, whatever floors and roof the place builds."""
    def f():
        b = .10 if step else .02; H = b + h
        box((w, d, .06), (0, 0, b - .03), floor, 0); box((w, .08, h), (0, d / 2 - .04, b + h / 2), inside, 0); [box((.08, d, h), (s * (w / 2 - .04), 0, b + h / 2), inside, 0) for s in (-1, 1)]
        # the outer skin of the sides and back, then the ceiling
        [box((.05, d + .02, h + .02), (s * (w / 2 + .015), 0, b + h / 2), wallc, .004) for s in (-1, 1)]; box((w + .08, .05, h + .02), (0, d / 2 + .015, b + h / 2), wallc, .004); box((w, d, .06), (0, 0, H - .03), inside, 0)
        if step: box((w + .16, .34, .08), (0, -d / 2 - .10, .04), "#D9D0BF", .01); box((w + .08, d + .04, .10), (0, 0, .045), "#CFC5B2", .006)
        # the front: posts, a base under the window, the band the name goes on
        dw = .62; dx = door * (w / 2 - .18 - dw / 2) if door else 0; gx = (w - .30 - dw - .14) if door else w - .30; cx = -door * (dw + .14) / 2 if door else 0; y = -d / 2
        [box((.13, .14, h), (x, y, b + h / 2), front, .008) for x in ([-w / 2 + .07, w / 2 - .07] + ([dx - door * (dw / 2 + .06)] if door else []))]; box((gx, .12, .34), (cx, y, b + .17), front, .008); [box((gx / 3 - .08, .02, .20), (cx - gx / 3 + i * gx / 3, y - .065, b + .17), trim, .004) for i in range(3)]
        [box((.035, .05, h - .34 - .42), (cx - gx / 2 + gx * i / 3, y, b + .34 + (h - .76) / 2), front, 0) for i in range(1, 3)]; box((gx, .06, .035), (cx, y, H - .60), front, 0)
        if door:
            [box((.05, .05, h - .42), (dx + s * (dw / 2 - .02), y, b + (h - .42) / 2), front, 0) for s in (-1, 1)]
            def leaf(): box((dw - .10, .04, .40), ((dw - .1) / 2, 0, .20), front, .004); [box((.06, .04, h - .48), (x, 0, (h - .48) / 2), front, .004) for x in (.03, dw - .13)]; box((dw - .10, .04, .06), ((dw - .1) / 2, 0, h - .50), front, .004); ball(.018, (dw - .16, -.03, .52), BRASS, n=6)
            group(leaf, (dx - dw / 2 + .05, y, b + .01), -58)
        box((w + .04, .16, .42), (0, y - .01, H - .21), front, .008); box((w + .18, .30, .06), (0, y - .06, H + signh - .42 + .03), trim, .01); box((w + .06, .20, signh + .02), (0, y - .05, H - .42 + signh / 2), front, .008); board(signw or w - .16, signh - .06, (0, y - .165, H - .42 + signh / 2), sign, t=.03)
        if awn: awning(w - .06, .55, (0, y - .10, H - .43), awn[0], awn[1], 11, .24, scallop=scallop)
        # inside: a counter across, shelves on the back wall, lamps, who works there
        box((w * .56, .32, .60), (cx * .4 - .05, .10, b + .30), apron or front, .006); box((w * .60, .40, .04), (cx * .4 - .05, .10, b + .62), counter, .006); [shelf(w * .72, (0, d / 2 - .17, b + q), 13, cols, i, "#9A7247", goods) for i, q in enumerate((.62, .90, 1.18) if h > 1.45 else (.66, .98))]
        cyl(.07, .13, (cx * .4 - w * .16, .06, b + .70), "#C6CCD4", n=10); box((.22, .20, .20), (cx * .4 + w * .14, .10, b + .74), "#C6CCD4", .02)
        if keeper: figure((cx * .4 + .05, .42, b), 0, .98, keeper, hair=hair, legs=INK, arm=((.17, -.22, .66), (-.17, -.22, .66)))
        [pendant(-w * .32 + w * .64 * i / max(1, lamps - 1), -.18, H - .52, H - .06, r=.09, e=15) for i in range(lamps)]
        # over the shop
        for k in range(floors):
            z0 = H + .04 + k * fh; box((w + .06, d + .04, fh), (0, 0, z0 + fh / 2), wallc, .006); k and box((w + .12, d + .10, .04), (0, 0, z0 + .01), trim, .006)
            for i in range(n): x = -w / 2 + w * (i + .5) / n; window(x, -d / 2 - .02, z0 + fh * .52, win_["w"], win_["h"], 0, trim, bool(lit[(i + k * 2) % len(lit)]), bars, True, arch, shutters)
            for i in range(side): yy = -d / 2 + d * (i + .5) / side; window(-w / 2 - .03, yy, z0 + fh * .52, win_["w"] * .9, win_["h"], -90, trim, bool(lit[(i + k + 1) % len(lit)]), bars, True, arch, shutters)
        T = H + .04 + floors * fh
        if roof == "flat":
            cornice and (box((w + .24, d + .22, .08), (0, 0, T + .02), trim, .012), box((w + .14, d + .12, .08), (0, 0, T - .05), trim, .008)); [box(s, p, wallc, .006) for s, p in (((w + .06, .08, .22), (0, -d / 2 + .02, T + .15)), ((w + .06, .08, .22), (0, d / 2 - .02, T + .15)), ((.08, d + .04, .22), (-w / 2 + .01, 0, T + .15)), ((.08, d + .04, .22), (w / 2 - .01, 0, T + .15)))]; box((w - .1, d - .1, .04), (0, 0, T + .07), "#B9B2A4", 0)
        if roof == "gable": gable(w + .06, d + .04, gableh, (0, 0, T), roofc, wallm=wallc, tiles=tiles)
        if roof == "front": gable(d + .04, w + .06, gableh, (0, 0, T), roofc, turn=90, wallm=wallc, tiles=tiles)
        if roof == "hip": hip(w + .06, d + .04, gableh, (0, 0, T + .05), roofc)
        if roof == "mansard":
            v = [(-w / 2 - .1, -d / 2 - .1, 0), (w / 2 + .1, -d / 2 - .1, 0), (w / 2 + .1, d / 2 + .1, 0), (-w / 2 - .1, d / 2 + .1, 0), (-w / 2 + .16, -d / 2 + .16, gableh), (w / 2 - .16, -d / 2 + .16, gableh), (w / 2 - .16, d / 2 - .16, gableh), (-w / 2 + .16, d / 2 - .16, gableh)]; box((w + .26, d + .24, .08), (0, 0, T), trim, .012); o = _obj("m", v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], roofc); o.location = (0, 0, T + .04); box((w - .24, d - .24, .05), (0, 0, T + gableh + .05), trim, .008)
            for i in range(n): x = -w / 2 + w * (i + .5) / n; box((.40, .34, .50), (x, -d / 2 + .10, T + .32), trim, .008); window(x, -d / 2 - .07, T + .32, .26, .36, 0, trim, bool(lit[(i + 1) % len(lit)]), (1, 0), False); box((.48, .40, .05), (x, -d / 2 + .09, T + .60), roofc, .008)
    group(f, (at[0], at[1], z), turn)


def chimney(x, y, z, h=.5, c="#B5644A", s=.2): box((s, s, h), (x, y, z + h / 2), c, .008); box((s + .05, s + .05, .05), (x, y, z + h), "#8A8579", .006); cyl(.05, .1, (x, y, z + h + .07), "#B5644A", n=9)


def aframe(x, y, turn=0, c="#26272C", z=0):
    def f(): [box((.30, .02, .48), (0, s * .07, .25), c, .006, (s * -9, 0, 0)) for s in (-1, 1)]; [box((w, .006, .018), (0, -.092 - .0 + (.33 - q) * .158 * -1 * 0, q), "#F6EFE0", 0, (9, 0, 0)) for w, q in ((.18, .36), (.14, .30))]
    group(f, (x, y, z), turn)


def bike(x, y, turn=0, c="#2E6FC4", z=0, s=1.):
    def f():
        for wx in (-.27, .27): tube([(wx + math.cos(a) * .17, 0, .18 + math.sin(a) * .17) for a in [2 * math.pi * i / 14 for i in range(14)]], .012, INK, 5, 1, True); [rod((wx, 0, .18), (wx + math.cos(a) * .165, 0, .18 + math.sin(a) * .165), .003, "#C6CCD4", 4) for a in [math.pi * i / 3 for i in range(6)]]
        for a, b in (((-.27, 0, .18), (-.04, 0, .18)), ((-.04, 0, .18), (.17, 0, .44)), ((-.12, 0, .45), (.17, 0, .44)), ((-.12, 0, .45), (-.04, 0, .18)), ((-.27, 0, .18), (-.12, 0, .45)), ((.27, 0, .18), (.17, 0, .50))): rod(a, b, .013, c, 6)
        box((.15, .06, .03), (-.13, 0, .50), "#5A3827", .01); tube([(.12, -.11, .53), (.18, 0, .51), (.12, .11, .53)], .010, INK, 5, 2)
    group(f, (x, y, z), turn, s)


def scooter(x, y, turn=0, c="#5BB0A6", z=0, s=1., seat="#5A3827"):
    def f():
        [(cyl(.115, .07, (wx, 0, .115), "#26272C", (90, 0, 0), n=14), cyl(.05, .08, (wx, 0, .115), "#C6CCD4", (90, 0, 0), n=9)) for wx in (-.30, .30)]
        tube([(-.42, 0, .26), (-.28, 0, .33), (-.10, 0, .26), (.02, 0, .15), (.16, 0, .15), (.24, 0, .30), (.27, 0, .50)], [.05, .12, .10, .055, .05, .06, .035], c, 9, 3); box((.24, .17, .03), (.09, 0, .15), c, .01); plate([(-.1, 0), (.1, 0), (.08, .28), (-.08, .28)], .03, (.23, 0, .2), c, (90, 0, 90)); box((.36, .15, .06), (-.23, 0, .44), seat, .02); tube([(.24, -.15, .58), (.28, 0, .55), (.24, .15, .58)], .013, INK, 5, 2); ball(.045, (.31, 0, .50), lamp("#FFF0CC", 3), n=8)
    group(f, (x, y, z), turn, s)


def car(x, y, turn=0, c="#D6402B", kind="car", z=0, s=1., top=None):
    """A small car, a van or a pickup, nobody's make."""
    def f():
        L, w = 1.5, .66; [(cyl(.135, .10, (dx, dy, .135), "#26272C", (90, 0, 0), n=14), cyl(.07, .11, (dx, dy, .135), "#C6CCD4", (90, 0, 0), n=10)) for dx in (-.46, .46) for dy in (-.29, .29)]; T = top or c; g = "#8FA3B0"
        if kind == "car": box((L, w, .26), (0, 0, .28), c, .06); plate([(-.52, 0), (.34, 0), (.18, .27), (-.38, .27)], w - .08, (0, 0, .40), T); [plate([(-.44, .03), (-.10, .03), (-.10, .22), (-.33, .22)], .012, (0, k * (w / 2 - .035), .40), g) for k in (-1, 1)]; [plate([(-.05, .03), (.26, .03), (.14, .22), (-.05, .22)], .012, (0, k * (w / 2 - .035), .40), g) for k in (-1, 1)]
        if kind == "van": box((L, w, .34), (0, 0, .32), c, .05); box((L - .10, w - .02, .40), (-.02, 0, .66), T, .06); [box((.20, .012, .22), (-.5 + i * .27, k * (w / 2 - .005), .68), g, 0) for i in range(4) for k in (-1, 1)]; box((.012, w - .16, .24), (.70, 0, .68), g, 0)
        if kind == "pickup": box((L, w, .22), (0, 0, .28), c, .04); plate([(-.02, 0), (.44, 0), (.32, .30), (.02, .30)], w - .06, (0, 0, .38), T); [plate([(.04, .04), (.36, .04), (.28, .25), (.06, .25)], .012, (0, k * (w / 2 - .025), .38), g) for k in (-1, 1)]; [box((.72, .03, .14), (-.38, k * (w / 2 - .02), .45), c, .006) for k in (-1, 1)]; box((.03, w - .04, .14), (-.73, 0, .45), c, .006)
        if kind == "jeep": box((L - .1, w, .22), (0, 0, .30), c, .02); box((.40, w - .06, .12), (.48, 0, .45), c, .02); box((.03, w - .06, .26), (.24, 0, .54), g, 0, (0, -12, 0)); [box((.05, w - .1, .22), (-.1 - i * .28, 0, .50), "#5A3827", .01) for i in range(2)]; [rod((dx, dy, .4), (dx, dy, .86), .014, INK, 5) for dx in (-.64, .20) for dy in (-.28, .28)]; box((.94, w, .03), (-.22, 0, .88), T, .006)
        [ball(.05, (L / 2 + .0, dy, .33), lamp("#FFF0CC", 2.5), (.5, 1, 1), 8) for dy in (-.22, .22)]; [box((.012, .08, .05), (-L / 2, dy, .33), "#B8331F", 0) for dy in (-.24, .24)]; box((.05, w - .02, .06), (L / 2, 0, .20), "#C6CCD4", .01)
    group(f, (x, y, z), turn, s)


def boat(x, y, turn=0, c="#2E6FC4", inside="#E9D8BC", z=0, s=1., L=1.5, mast=0, trim="#F7F2E7", oars=False):
    def f():
        N, K = 13, 6; v, fc = [], []
        for i in range(N):
            t = i / (N - 1) * 2 - 1; w = .30 * (1 - abs(t) ** 2.6) ** .75 + .008; lift = .13 * abs(t) ** 2.4
            for j in range(K + 1): a = math.pi * j / K; v.append((t * L / 2, -math.cos(a) * w, .30 + lift - math.sin(a) ** .8 * (.27 + lift * .8)))
        for i in range(N - 1):
            for j in range(K): a = i * (K + 1) + j; fc.append((a, a + K + 1, a + K + 2, a + 1))
        o = _obj("hull", v, fc, c, True); o.modifiers.new("s", "SOLIDIFY").thickness = .022
        for k in (0, K): tube([v[i * (K + 1) + k] for i in range(N)], .018, trim, 5, 1)
        [box((.10, .50 * (1 - abs(q) ** 2), .022), (q * L / 2, 0, .24), inside, 0) for q in (-.45, 0, .45)]; plate([(-L * .36, -.13), (L * .36, -.13), (L * .36, .13), (-L * .36, .13)], .02, (0, 0, .10), inside, (0, 0, 0))
        if mast: rod((.1, 0, .1), (.1, 0, .1 + mast), .018, "#C9925B", 6); _obj("sail", [(.13, 0, .34), (-.62, 0, .36), (.13, 0, mast)], [(0, 1, 2)], "#F7F2E7").modifiers.new("s", "SOLIDIFY").thickness = .01
        if oars: [rod((-.1, k * .16, .30), (.55, k * .30, .34), .012, "#C9925B", 5) for k in (-1, 1)]
    group(f, (x, y, z), turn, s)


def beast(x, y, kind="sheep", turn=0, s=1., c=None, z=0):
    """An animal on four legs, in few shapes: sheep, goat, cow, horse, camel, dog, cat."""
    P = dict(sheep=("#F4EEDF", "#4A3B32", .30, .20, .16, .16), goat=("#F1E9DB", "#8A6B4C", .28, .13, .14, .22), cow=("#A5683F", "#F7F2E7", .52, .20, .21, .30), horse=("#8A5A3A", "#4A2F20", .52, .17, .18, .44), camel=("#D2A56C", "#B98850", .56, .19, .22, .58), dog=("#8A5A3A", "#5A3827", .22, .08, .08, .15), cat=("#E08A3C", "#C46E28", .15, .055, .055, .09), donkey=("#9A8F86", "#5B524B", .42, .15, .16, .32))[kind]; a, b, L, w, h, leg = P; a = c or a
    def f():
        [rod((dx * L * .36, dy * w * .55, 0), (dx * L * .36, dy * w * .5, leg + h * .3), .028 if L > .4 else .018 if L > .2 else .010, b if kind in ("sheep",) else a, 6) for dx in (-1, 1) for dy in (-1, 1)]
        (foam(.21, (0, 0, leg + h * .75), a, 3, .82, 2) if kind == "sheep" else ball(.5, (0, 0, leg + h * .62), a, (L * 1.04, w * 1.05, h * 1.05), 12)); nz = leg + h; up = dict(horse=.34, camel=.42, donkey=.2, goat=.13, cow=.06).get(kind, .05 if L > .2 else .03); hx = L * .5 + (.10 if up > .1 else .04)
        rod((L * .36, 0, leg + h * .62), (hx, 0, nz + up), w * .36, a, 8, w * .24); ball(.5, (hx + L * .10, 0, nz + up), b if kind == "sheep" else a, (L * .36, w * .56, h * .50), 10); [ball(.5, (hx + L * .02, k * w * .32, nz + up + h * .26), b, (L * .06, w * .14, h * .26), 6) for k in (-1, 1)]
        if kind == "goat": [tube([(hx, k * .025, nz + up + .03), (hx - .05, k * .035, nz + up + .12), (hx - .12, k * .04, nz + up + .13)], [.014, .010, .004], "#6B5B4B", 5, 3) for k in (-1, 1)]
        if kind == "cow": [tube([(hx, k * .06, nz + up + .06), (hx, k * .13, nz + up + .09), (hx + .02, k * .15, nz + up + .15)], [.014, .011, .004], "#F1E9DB", 5, 3) for k in (-1, 1)]; ball(.5, (.02, -w * .36, leg + h * .72), b, (.20, .10, .14), 8); ball(.03, (hx - .02, 0, nz + up - .16), BRASS, n=7)
        if kind == "camel": ball(.5, (0, 0, leg + h * 1.12), a, (.26, .17, .26), 10); box((.30, .27, .03), (0, 0, leg + h * .98), "#B5352A", .01); box((.05, .28, .22), (.10, 0, leg + h * .86), "#B5352A", 0)
        if kind in ("dog", "cat", "horse", "donkey"): tube([(-L * .48, 0, leg + h * .8), (-L * .66, 0, leg + h * (1.3 if kind != "horse" else .6)), (-L * .72, 0, leg + h * (1.7 if kind != "horse" else -.2))], [.012, .010, .005], b, 5, 3)
    group(f, (x, y, z), turn, s)


def gull(x, y, z, turn=0, s=1., c="#FFFFFF"):
    def f(): ball(.5, (0, 0, .07), c, (.17, .08, .08), 9); ball(.032, (.09, 0, .12), c, n=7); rod((.115, 0, .118), (.15, 0, .112), .008, "#F4B52C", 5, .002); [plate([(-.10, 0), (.05, 0), (-.13, .03)], .012, (-.01, k * .035, .075), "#A9B2BC", (90, 0, 0)) for k in (-1, 1)]; [rod((0, k * .015, 0), (0, k * .015, .05), .005, "#F4B52C", 4) for k in (-1, 1)]
    group(f, (x, y, z), turn, s)


def streetlamp(x, y, h=1.9, z=0, c="#26272C", style="globe", e=30):
    lathe([(0, 0), (.08, 0), (.08, .05), (.035, .12), (.024, .3), (.02, h)], (x, y, z), c, 10)
    if style == "globe": ball(.10, (x, y, z + h + .08), lamp("#FFE9C4", 5), n=11); bulb((x, y, z + h - .06), e)
    if style == "box": lathe([(0, 0), (.06, 0), (.10, .20), (.03, .28), (0, .30)], (x, y, z + h), lamp("#FFE2B0", 4), 4); lathe([(.12, .20), (.03, .29), (0, .32)], (x, y, z + h), c, 4); bulb((x, y, z + h - .05), e)
    if style == "arm": tube([(x, y, z + h), (x, y - .05, z + h + .12), (x, y - .28, z + h + .16), (x, y - .42, z + h + .12)], .016, c, 6, 3); lathe([(.09, 0), (.03, .07), (0, .08)], (x, y - .42, z + h + .03), c, 10); ball(.05, (x, y - .42, z + h + .02), lamp(e=5), n=8); bulb((x, y - .42, z + h - .06), e)


def bunting(a, b, cols=("#D6402B", "#F4B52C", "#2E6FC4", "#3F9A5C", "#F7F2E7"), n=11, sag=.25, s=.13, square=False):
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); P = [a.lerp(b, i / 12) - Vector((0, 0, sag * 4 * (i / 12) * (1 - i / 12))) for i in range(13)]; tube(P, .005, "#E9DFC8", 4, 1); turn = math.degrees(math.atan2(d.y, d.x))
    for i in range(n): t = (i + .5) / n; p = a.lerp(b, t) - Vector((0, 0, sag * 4 * t * (1 - t))); plate([(-s / 2, 0), (s / 2, 0), (s / 2, -s * 1.2), (-s / 2, -s * 1.2)] if square else [(-s / 2, 0), (s / 2, 0), (0, -s * 1.1)], .008, p, cols[i % len(cols)], (90, 0, turn))


def crate(x, y, z=0, c="#C9925B", fruit="#E0662F", s=1., turn=0):
    def f(): box((.34, .24, .02), (0, 0, .02), c, 0); [box((.34, .015, .05), (0, k * .115, .05 + i * .06), c, 0) for k in (-1, 1) for i in range(2)]; [box((.015, .24, .05), (k * .165, 0, .05 + i * .06), c, 0) for k in (-1, 1) for i in range(2)]; r = random.Random(int(x * 10 + y * 7)); [ball(.036, (-.12 + (i % 5) * .06, -.07 + (i // 5) * .07, .11 + r.random() * .02), fruit, n=7) for i in range(15)]
    group(f, (x, y, z), turn, s)


def barrel(x, y, z=0, s=1., c="#A5703F", lying=False):
    def f(): lathe([(0, 0), (.12, 0), (.155, .16), (.155, .22), (.12, .38), (0, .38)], (0, 0, 0), c, 14); [lathe([(q - .002, h - .012), (q + .006, h - .012), (q + .006, h + .012), (q - .002, h + .012)], (0, 0, 0), INK, 14) for q, h in ((.137, .07), (.158, .19), (.137, .31))]
    group(f, (x, y, z + (.155 * s if lying else 0)), rot=(0, 90, 20) if lying else (0, 0, 0), scale=s)


def bench(x, y, turn=0, c="#A5703F", z=0, L=.9): group(lambda: ([box((L, .07, .025), (0, -.10 + i * .09, .23), c, .004) for i in range(3)], [box((L, .02, .06), (0, .14, .33 + i * .09), c, .004) for i in range(2)], [box((.03, .26, .23), (k * (L / 2 - .08), 0, .115), INK, .004) for k in (-1, 1)]), (x, y, z), turn)


def hills(fn, m="#9DB67F", step=.2, w=W, d=D, rim=True):
    """The board, with a hillside on it. fn(x, y) gives the height; the board's edge is closed with earth."""
    plate(rrect(w, d, .22), .34, (0, 0, -.24), M(OAK, "base"), (0, 0, 0)); W2, D2 = w / 2 - .07, d / 2 - .07; ground(fn, W2 * 2, D2 * 2, m=m, step=step); n = 26
    if rim:
        P = [(-W2 + W2 * 2 * i / n, -D2) for i in range(n)] + [(W2, -D2 + D2 * 2 * i / n) for i in range(n)] + [(W2 - W2 * 2 * i / n, D2) for i in range(n)] + [(-W2, D2 - D2 * 2 * i / n) for i in range(n)]; v, f = [], []
        for x, y in P: v += [(x, y, -.08), (x, y, fn(x, y))]
        for i in range(len(P)): a, b = i * 2, (i + 1) % len(P) * 2; f.append((a, b, b + 1, a + 1))
        _obj("rim", v, f, "#A98A63")


def rocks(pts, c="#B9B2A4", seed=0): [foam(r, (x, y, z), c, seed + i, .7, 2) for i, (x, y, z, r) in enumerate(pts)]


def flowers(x, y, w, d, c="#C95FA8", n=26, z=0, leaf="#6FA06A", seed=2, h=.12):
    r = random.Random(seed)
    for i in range(n): a, b, q = x + (r.random() - .5) * w, y + (r.random() - .5) * d, h * (.7 + r.random() * .6); zz = z(a, b) if callable(z) else z; rod((a, b, zz), (a, b, zz + q), .008, leaf, 4); ball(.030, (a, b, zz + q), c if isinstance(c, str) else c[i % len(c)], n=6)


def pavers(x0, y0, w, d, u=.42, c=("#E9E2D3", "#DED6C5", "#E4DCCB"), z=.012, gap=.015, seed=0):
    r = random.Random(seed); [box((min(u, x0 + w - x) - gap, min(u, y0 + d - y) - gap, .02), (x + min(u, x0 + w - x) / 2, y + min(u, y0 + d - y) / 2, z), c[r.randrange(len(c))], 0) for x in [x0 + i * u for i in range(math.ceil(w / u - .01))] for y in [y0 + j * u for j in range(math.ceil(d / u - .01))]]


def street(road="#8C8A86", walk=("#E3DCCD", "#DAD2C1", "#DFD7C7"), y=-1.45, line="#F4F1EA", u=.46, cobble=False):
    """A board with a pavement and a street along its front."""
    plinth("#D8D0C0"); W2, D2 = W / 2 - .08, D / 2 - .08
    if cobble: r = random.Random(5); pavers(-W2, -D2, W2 * 2, y + D2 - .06, .24, ("#A9A297", "#9C958A", "#B3AC9F", "#938C82"), .008, .02, 3)
    else: box((W2 * 2, y + D2, .03), (0, (y - D2) / 2, .008), road, 0); [box((.42, .05, .01), (-W2 + .5 + i * .92, (y - D2) / 2, .027), line, 0) for i in range(8)] if line else None
    box((W2 * 2, .09, .09), (0, y, .03), "#CFC6B5", .01); pavers(-W2, y + .05, W2 * 2, D2 - y - .05, u, walk, .03)


def noren(w, at, c="#24457A", n=4, h=.34, mark="#F7F2E7"):
    def f(): rod((-w / 2 - .06, 0, .01), (w / 2 + .06, 0, .01), .012, "#8A6240", 6); [box((w / n - .02, .012, h), (-w / 2 + w * (i + .5) / n, 0, -h / 2), c, 0, (3 * math.sin(i * 2), 0, 0)) for i in range(n)]; [ball(.5, (-w / 2 + w * (i + .5) / n, -.012, -h * .5), mark, (.10, .008, .10), 10) for i in range(n)] if mark else None
    group(f, at)


def lantern(at, c="#D6402B", r=.10, h=.24, e=5, light=14, cap=INK): lathe([(r * .5, -h / 2), (r * .95, -h * .32), (r, 0), (r * .95, h * .32), (r * .5, h / 2)], at, M(c, "lamp", e, c), 12); [cyl(r * .52, .025, (at[0], at[1], at[2] + s * h / 2), cap, n=10) for s in (-1, 1)]; light and bulb((at[0], at[1] - r - .05, at[2] - .02), light, c)


def pole(x, y, h=3.2, c="#8A7D6E", wires=(), z=0): rod((x, y, z), (x, y, z + h), .05, c, 8, .038); box((.75, .04, .05), (x, y, z + h - .22), c, 0); box((.55, .04, .05), (x, y, z + h - .48), c, 0); [ball(.022, (x + q, y, z + h - .18), "#F1EDE4", n=6) for q in (-.32, -.1, .12, .33)]; cyl(.09, .26, (x + .16, y, z + h - .82), "#A8A9A6", n=12); [tube([(x + a, y, z + h - .18), ((x + a + bx) / 2, (y + by) / 2, z + (h + bz) / 2 - .32), (bx, by, z + bz)], .006, INK, 4, 4) for a, bx, by, bz in wires]


def steam(x, y, z, s=1., n=4): [foam((.09 + .05 * i) * s, (x + .07 * i * s * math.sin(i * 1.7), y + .02 * i, z + .17 * i * s), "#FFFFFF", i, .8, 2) for i in range(n)]


def snowcap(pts, c="#F8FBFD"): [box((w, d, t), (x, y, z), c, .02, r) for x, y, z, w, d, t, r in pts]


def peak(x, y, r, h, c="#8E9AA6", snow=.38, z=0, n=9, seed=0):
    """A mountain far off, small, with snow on it."""
    q = random.Random(seed); ks = [.82 + q.random() * .36 for _ in range(n)]; ring = lambda t, k2=1: [(x + math.cos(2 * math.pi * i / n) * r * t * ks[i] * k2, y + math.sin(2 * math.pi * i / n) * r * t * ks[i] * .62 * k2, z + h * (1 - t) ** 1.12) for i in range(n)]
    A, B, C = ring(1), ring(.62), ring(snow); v = A + B + C + [(x, y, z + h)]; f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(2) for i in range(n)]; _obj("mt", v, f, c); D = [(p[0], p[1], p[2] + .012) for p in ring(snow * 1.06)]; _obj("sn", D + [(x, y, z + h + .015)], [(i, (i + 1) % n, n) for i in range(n)], "#F7FAFC")
