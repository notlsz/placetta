"""The tea house on the home page: a porcelain model of a shop, on still water, that becomes the shop one permit at a time.

The founder, 2026-12-27, of the drawing that stood here: "Make the visual in screenshot 100,000x better." The section's line is
"Watch a store go from an idea to open", and the shop's is "Wuyi Mountains to San José". So the idea is white porcelain, as Dehua
makes it, an hour from Wuyi; the water and the peaks are Wuyi's Nine-Bend Stream; eight stones cross it to the door, a permit each.

Everything is built here from numbers and photographed by a light simulator (Blender's Cycles, as a Python module) with the shapes
of scripts/art/emoji/kit.py. The sign's four characters are Yuji Boku's outlines (SIL Open Font License 1.1).

python3 tea.py <out folder> <wide|tall> <long side> <samples> <state 0-8 …> [--only part] [--stones] [--probe]
A state is how many permits are approved. --probe prints where things are in the picture, in percents of it, for the page."""
import json, math, os, random, sys, time, warnings
warnings.filterwarnings('ignore')
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "emoji"))
from kit import *
import kit
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
FOG = "#CBDDD5"                       # the far air, and the card's own color
R = random.Random(7)

# ---------------------------------------------------------------- the kit's shapes, made straight from numbers (Blender's own commands
# read the whole scene each time they are called, and there are two thousand things in this one)
def _solid(v, f, at, m, bevel, rot, seg, angle=35):
    me = bpy.data.meshes.new("s"); me.from_pydata(v, [], f); o = kit._link("s", me); o.location = at; o.rotation_euler = [rad(a) for a in rot]; return put(o, m, bevel, seg, angle=angle)


def box(size, at=(0, 0, 0), m="white", bevel=.04, rot=(0, 0, 0), seg=3):
    x, y, z = [q / 2 for q in size]; v = [(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    return _solid(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], at, m, min(bevel, min(size) * .48), rot, seg)


def cyl(r, h, at=(0, 0, 0), m="white", bevel=.03, rot=(0, 0, 0), top=None, n=40):
    t = r if top is None else top; a = [2 * math.pi * i / n for i in range(n)]; v = [(math.cos(q) * r, math.sin(q) * r, -h / 2) for q in a] + [(math.cos(q) * t, math.sin(q) * t, h / 2) for q in a]
    return _solid(v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], at, m, min(bevel, h * .45), rot, 3)


def rod(a, b, r, m="ink", bevel=.02, n=20):
    a, b = Vector(a), Vector(b); d = b - a; e = d.to_track_quat("Z", "Y").to_euler(); return cyl(r, d.length, (a + b) / 2, m, min(bevel, r * .6), [math.degrees(q) for q in e], n=n)


def ball(r, at=(0, 0, 0), m="white", scale=(1, 1, 1), rot=(0, 0, 0), n=48, k=24):
    v = [(0, 0, -r * scale[2])] + [(math.cos(2 * math.pi * j / n) * math.sin(math.pi * i / k) * r * scale[0], math.sin(2 * math.pi * j / n) * math.sin(math.pi * i / k) * r * scale[1], -math.cos(math.pi * i / k) * r * scale[2]) for i in range(1, k) for j in range(n)] + [(0, 0, r * scale[2])]; e = len(v) - 1
    f = [(0, 1 + (j + 1) % n, 1 + j) for j in range(n)] + [(1 + (i - 1) * n + j, 1 + (i - 1) * n + (j + 1) % n, 1 + i * n + (j + 1) % n, 1 + i * n + j) for i in range(1, k - 1) for j in range(n)] + [(e, 1 + (k - 2) * n + j, 1 + (k - 2) * n + (j + 1) % n) for j in range(n)]
    return _solid(v, f, at, m, 0, rot, 1)


# ---------------------------------------------------------------- the paints
_n = {}


def node_mat(name, c, rough=.6, amount=.12, scale=3.0, bump=.0, bscale=40, coat=0.0, sss=0.0, stretch=(1, 1, 1), attr=None, spec=.5, metal=0.0, emit=None):
    """A paint that isn't one flat color: a soft cloud in it, a grain on it."""
    if name in _n: return _n[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; I = b.inputs; a = lin(c)
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch; nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 5; n.inputs["Roughness"].default_value = .6; nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
    r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position, e[1].position = .28, .72; e[0].color = (*[v * (1 - amount * 1.6) for v in a], 1); e[1].color = (*[min(1, v * (1 + amount)) for v in a], 1); nt.links.new(n.outputs["Fac"], r.inputs["Fac"]); col = r.outputs["Color"]
    if attr:   # each tile was fired on its own: a little darker, a little lighter
        at = nt.nodes.new("ShaderNodeAttribute"); at.attribute_name = "rnd"; mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 1 - attr, 1 + attr
        nt.links.new(at.outputs["Fac"], mr.inputs["Value"]); mx = nt.nodes.new("ShaderNodeVectorMath"); mx.operation = "SCALE"; nt.links.new(col, mx.inputs[0]); nt.links.new(mr.outputs["Result"], mx.inputs["Scale"]); col = mx.outputs["Vector"]
    nt.links.new(col, I["Base Color"]); I["Roughness"].default_value = rough; I["Specular IOR Level"].default_value = spec; I["Metallic"].default_value = metal
    if coat: I["Coat Weight"].default_value = coat; I["Coat Roughness"].default_value = .1
    if sss: I["Subsurface Weight"].default_value = sss; I["Subsurface Radius"].default_value = (.12, .08, .05); I["Subsurface Scale"].default_value = .4
    if bump: t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = bscale; t.inputs["Detail"].default_value = 4; nt.links.new(mp.outputs["Vector"], t.inputs["Vector"]); bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = bump; bp.inputs["Distance"].default_value = .02; nt.links.new(t.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], I["Normal"])
    if emit: I["Emission Color"].default_value = (*lin(emit[0]), 1); I["Emission Strength"].default_value = emit[1]
    _n[name] = m; return m


# white porcelain: what every part is until its permit is approved
def porcelain(): return node_mat("porcelain", "#F2EFE7", .3, .012, 1.4, coat=.55, sss=.12, spec=.45)


PAINT = dict(
    granite=lambda: node_mat("granite", "#A9A79D", .78, .16, 5, .5, 60), slab=lambda: node_mat("slab", "#C4C0B3", .74, .12, 4, .4, 55), step=lambda: node_mat("step", "#CFCBBE", .72, .10, 4, .4, 55),
    wood=lambda: node_mat("wood", "#6B3A20", .46, .30, 2.4, .25, 22, coat=.18, stretch=(5, 5, .5)), beam=lambda: node_mat("beam", "#6B3A20", .46, .30, 2.4, .25, 22, coat=.18, stretch=(.5, 5, 5)), lattice=lambda: node_mat("lattice", "#7F4826", .42, .24, 2.6, .2, 22, coat=.2, stretch=(4, 4, .8)),
    under=lambda: node_mat("under", "#8A5630", .6, .22, 2, .2, 20, stretch=(5, .5, 5)), plaster=lambda: node_mat("plaster", "#F3EBDA", .86, .05, 1.6, .35, 26), brick=lambda: node_mat("brick", "#8F9893", .84, .14, 3, .5, 40),
    tile=lambda: node_mat("tile", "#5C6D76", .44, .14, 2.2, .2, 30, coat=.35, attr=.30), pan=lambda: node_mat("pan", "#3F4C54", .62, .14, 2, .2, 30, attr=.12), ridge=lambda: node_mat("ridge", "#4A5A62", .46, .12, 2, .25, 30, coat=.25),
    iron=lambda: node_mat("iron", "#2A2E31", .42, .12, 6, .3, 60, metal=.55), copper=lambda: node_mat("copper", "#B9714A", .3, .12, 3, .1, 40, metal=1.0), brass=lambda: node_mat("brass", "#C79A4B", .3, .08, 4, metal=1.0), gold=lambda: node_mat("gold", "#E2B65C", .26, .06, 6, .15, 50, metal=1.0),
    lacquer=lambda: node_mat("lacquer", "#17201F", .22, .05, 2, coat=.7), counter=lambda: node_mat("counter", "#9A623A", .42, .26, 2.2, .2, 22, coat=.2, stretch=(.5, 5, 5)), inner=lambda: node_mat("inner", "#E9D9B8", .85, .06, 2),
    floor=lambda: node_mat("floor", "#8C5B38", .5, .24, 2, .2, 20, coat=.1, stretch=(.5, 4, 4)), moss=lambda: node_mat("moss", "#6F8F55", .95, .34, 3.2, 1.0, 34), rock=lambda: node_mat("rock", "#8B928C", .85, .26, 2.4, .9, 12), soil=lambda: node_mat("soil", "#857B66", .9, .2, 3, .8, 20),
    bamboo=lambda: node_mat("bamboo", "#6F9A58", .42, .18, 2, coat=.2, stretch=(4, 4, .6)), leaf=lambda: node_mat("leaf", "#4E8450", .55, .3, 1.4, sss=.2), leaf2=lambda: node_mat("leaf2", "#7BA65F", .55, .3, 1.4, sss=.2), pine=lambda: node_mat("pine", "#3E6E4C", .7, .35, 4, 1.0, 60), bark=lambda: node_mat("bark", "#6A4B35", .85, .3, 4, .9, 26, stretch=(3, 3, 1)),
    blossom=lambda: node_mat("blossom", "#FFCBD6", .6, .12, 5, sss=.3, emit=("#FF9DB2", .16)), heart2=lambda: node_mat("heart2", "#D9607A", .6, .05, 4), pad=lambda: node_mat("pad", "#5C8F62", .5, .2, 3, .15, 14, coat=.15, sss=.1), petal=lambda: node_mat("petal", "#F3C6C4", .5, .12, 2, sss=.3), heart=lambda: node_mat("heart", "#E5B94A", .6, .1, 8), glaze=lambda: node_mat("glaze", "#7FA9A2", .2, .1, 2, coat=.8), cat=lambda: node_mat("cat", "#1E2123", .62, .1, 5, .4, 90), paper=lambda: node_mat("paper", "#F6EEDC", .85, .03, 2), ink=lambda: node_mat("ink", "#23272A", .7, .03, 2),
)


def P(part, name): return PAINT[name]()


def part(k, fn, *a, **kw):
    """Build something and remember which permit it waits for."""
    have = set(bpy.data.objects); out = fn(*a, **kw)
    for o in bpy.data.objects:
        if o not in have and o.type in ("MESH", "CURVE") and "part" not in o: o["part"] = k
    return out


def dress(state, stones=None):
    """The paints of a state: what is approved wears its own, the rest is porcelain. stones: how many of the eight are real."""
    white = porcelain(); stones = state if stones is None else stones
    for o in bpy.data.objects:
        if "part" not in o: continue
        if o.name not in OWN: OWN[o.name] = [m for m in o.data.materials]
        for i, m in enumerate(OWN[o.name]): o.data.materials[i] = m if o["part"] < (stones if o.name.startswith("stone") else state) else white


OWN = {}


def silk():
    """A lantern's red silk, and the lamp seen through it."""
    k, on = "silk", 1.0
    if k in _n: return _n[k]
    m = bpy.data.materials.new(k); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; I = b.inputs; I["Base Color"].default_value = (*lin("#B4200F"), 1); I["Roughness"].default_value = .55; I["Subsurface Weight"].default_value = .2; I["Subsurface Radius"].default_value = (.3, .06, .03)
    if on:
        tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(tc.outputs["Object"], sp.inputs[0]); r = nt.nodes.new("ShaderNodeValToRGB"); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = -.36, .36; nt.links.new(sp.outputs["Z"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], r.inputs["Fac"])
        e = r.color_ramp.elements; e[0].position, e[1].position = 0, 1; e[0].color = (*lin("#8E0F06"), 1); e[1].color = (*lin("#860D05"), 1); x = e.new(.46); x.color = (*lin("#FF3C12"), 1); nt.links.new(r.outputs["Color"], I["Emission Color"]); I["Emission Strength"].default_value = on
    _n[k] = m; return m


def mesh(name, v, f, m, rnd=None, smooth=True, sharp=40):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.validate()
    if rnd is not None: a = me.attributes.new("rnd", "FLOAT", "POINT"); a.data.foreach_set("value", rnd)
    o = kit._link(name, me); o.data.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=rad(sharp))
    return o


def sweep(path, prof, m, up=Vector((0, 0, 1)), scale=None, cap=True):
    """A profile (across, up) carried along a line."""
    path = [Vector(p) for p in path]; n, k, v, f = len(path), len(prof), [], []
    for i, p in enumerate(path):
        t = (path[min(i + 1, n - 1)] - path[max(i - 1, 0)]).normalized(); b = t.cross(up).normalized(); u = b.cross(t).normalized(); s = scale(i / (n - 1)) if scale else 1
        v += [tuple(p + b * x * s + u * y * s) for x, y in prof]
    for i in range(n - 1):
        for j in range(k): a, b = i * k + j, i * k + (j + 1) % k; f.append((a, b, b + k, a + k))
    if cap: f += [tuple(range(k))[::-1], tuple(range((n - 1) * k, n * k))]
    return mesh("sweep", v, f, m)


# ---------------------------------------------------------------- the roof: a hipped one, its corners lifted
W, DEEP, OUT = 4.0, 4.3, 1.28             # half the row of posts, how deep the house is, how far the eave comes out
FLOOR, EAVE, TOP = .46, 3.74, 6.02        # the floor on its plinth, the eave, the ridge
LE, LR, YR = W + OUT, 2.95, DEEP / 2      # half the eave, half the ridge, where the ridge stands
RUN = YR + OUT                            # from the ridge to the eave, seen from above
fall = lambda t: TOP - (TOP - EAVE) * (1 - (1 - t) ** 1.55)
lift = lambda t, s: .82 * t ** 2.2 * abs(s) ** 5.5


def front(x, t, side=-1):
    """A point of the front slope (or the back's), t from the ridge to the eave."""
    s = x / (LR + t * (LE - LR)); return Vector((x, YR + side * RUN * t, fall(t) + lift(t, min(1, abs(s)))))


def flank(y, t, side=1):
    """A point of an end slope: y from the ridge's line, t from the ridge's end to the eave."""
    s = (y - YR) / max(1e-6, RUN * t); return Vector((side * (LR + t * (LE - LR)), y, fall(t) + lift(t, min(1, abs(s)))))


def tiles(kind, side, m, step=.205, r=.066, long=.30):
    """The rows of round tiles down one slope, each tile a hair wider at its foot than the next one's head."""
    v, f, q = [], [], []; half = LE if kind == "front" else RUN; count = int(half * 2 / step); K = 7
    for i in range(count + 1):
        c = -half + (half * 2 - count * step) / 2 + i * step; edge = abs(c)
        t0 = max(0, (edge - LR) / (LE - LR)) if kind == "front" else edge / RUN
        if t0 > .985: continue
        at = (lambda t: front(c, t, side)) if kind == "front" else (lambda t: flank(YR + c, t, side)); across = Vector((1, 0, 0)) if kind == "front" else Vector((0, 1, 0))
        n = max(1, round((1 - t0) * 4.35 / long)); q0 = R.random()
        for j in range(n):
            a, b = t0 + (1 - t0) * j / n, t0 + (1 - t0) * (j + 1) / n; pa, pb = at(a), at(min(1, b + .004)); d = (pb - pa).normalized(); u = d.cross(across).normalized(); u = u if u.z > 0 else -u; base = len(v); tone = min(1, max(0, q0 * .3 + R.random() * .7))
            for p, rr in ((pa, r * .9), (pb, r * 1.1)):
                for h in range(K + 1): g = math.pi * h / K; v.append(tuple(p + across * math.cos(g) * rr + u * (math.sin(g) * rr * 1.05 + .012))); q.append(tone)
            for h in range(K): f.append((base + h, base + h + 1, base + K + 2 + h, base + K + 1 + h))
            v += [tuple(pb + across * math.cos(math.pi * h / K) * r * .86 + u * (math.sin(math.pi * h / K) * r * .82 + .012)) for h in range(K + 1)]; q += [tone] * (K + 1)
            for h in range(K): f.append((base + K + 1 + h, base + K + 2 + h, base + 2 * K + 3 + h, base + 2 * K + 2 + h))
    return mesh("tiles", v, f, m, q, sharp=50)


def slope(kind, side, m, drop=0.0, n=64, k=26, t1=1.0):
    v, f = [], []
    for i in range(k + 1):
        t = i / k * t1
        for j in range(n + 1):
            s = -1 + 2 * j / n; p = front(s * (LR + t * (LE - LR)), t, side) if kind == "front" else flank(YR + s * RUN * t, t, side); v.append((p.x, p.y, p.z - drop))
    for i in range(k):
        for j in range(n): a = i * (n + 1) + j; f.append((a, a + 1, a + n + 2, a + n + 1))
    return mesh("slope", v, f, m)


def roof(p):
    tile, pan, dark, under, wood = P(p, "tile"), P(p, "pan"), P(p, "ridge"), P(p, "under"), P(p, "beam")
    for kind, side in (("front", -1), ("front", 1), ("flank", 1), ("flank", -1)): slope(kind, side, pan); slope(kind, side, under, .075); tiles(kind, side, tile)
    # the eave: a board, the round ends of the tiles and the drip tiles between them, the rafters under it
    for side in (-1, 1): sweep([front(-LE + 2 * LE * i / 90, 1, side) - Vector((0, 0, .055)) for i in range(91)], [(-.03, -.055), (.03, -.055), (.03, .045), (-.03, .045)], wood); sweep([flank(YR - RUN + 2 * RUN * i / 70, 1, side) - Vector((0, 0, .055)) for i in range(71)], [(-.03, -.055), (.03, -.055), (.03, .045), (-.03, .045)], wood)
    ends, half = [], LE; step = .205; count = int(half * 2 / step)
    for i in range(count + 1):
        c = -half + (half * 2 - count * step) / 2 + i * step; q = front(c, 1, -1); ends.append((q + Vector((0, -.012, .035)), (90, 0, 0)))
    half = RUN; count = int(half * 2 / step)
    for i in range(count + 1):
        c = -half + (half * 2 - count * step) / 2 + i * step
        for side in (1, -1): q = flank(YR + c, 1, side); ends.append((q + Vector((side * .012, 0, .035)), (0, 90, 0)))
    for q, r in ends: cyl(.082, .045, q, dark, .014, r, n=20); cyl(.045, .055, q, tile, .01, r, n=14)
    for i in range(int(LE * 2 / .29) + 1):
        x = -LE + .16 + i * .29
        if x > LE - .1: break
        a, b = front(x, 1, -1), front(x, .66, -1); rod(a + Vector((0, .05, -.15)), b + Vector((0, 0, -.16)), .042, wood, .008)
    for i in range(int(RUN * 2 / .29) + 1):
        y = YR - RUN + .16 + i * .29
        if y > YR + RUN - .1: break
        for side in (1, -1): a, b = flank(y, 1, side), flank(YR + (y - YR) * .66, .66, side); rod(a + Vector((-side * .05, 0, -.15)), b + Vector((0, 0, -.16)), .042, wood, .008)
    # the ridge, its ends swept up, and the four hips, each ending in a lifted tip
    rr = [(-.12, 0), (-.13, .06), (-.085, .09), (-.085, .30), (-.13, .33), (-.11, .42), (0, .47), (.11, .42), (.13, .33), (.085, .30), (.085, .09), (.13, .06), (.12, 0)]
    L = LR + .16; sweep([(-L + 2 * L * i / 60, YR, TOP - .06 + .20 * abs(-1 + 2 * i / 60) ** 7) for i in range(61)], rr, dark)
    for s in (-1, 1):   # the ridge's two ends: a leaf of tile curling back over it
        horn = [(0, 0), (.10, .30), (.02, .62), (-.26, .84), (-.52, .80), (-.36, .92), (-.02, .98), (.30, .78), (.44, .42), (.40, 0)]
        plate([(x * s, y) for x, y in horn], .17, (s * (L - .20), YR, TOP + .12), dark, .035, smooth=True)
        for y0 in (-1, 1):
            pts = [flank(YR + y0 * RUN * t * .999, t, s) for t in [i / 40 for i in range(1, 41)]]; tip = pts[-1]; d = (pts[-1] - pts[-4]).normalized(); pts += [tip + d * .16 + Vector((0, 0, .05)), tip + d * .30 + Vector((0, 0, .15)), tip + d * .40 + Vector((0, 0, .29))]
            hp = [(-.085, -.01), (-.095, .05), (-.06, .08), (-.06, .17), (-.09, .20), (0, .265), (.09, .20), (.06, .17), (.06, .08), (.095, .05), (.085, -.01)]
            sweep(pts, hp, dark, scale=lambda u: 1 if u < .9 else 1 - (u - .9) * 5.5)


# ---------------------------------------------------------------- the house
GLYPHS = json.load(open(os.path.join(HERE, "glyphs.json")))


def outline(d):
    """An outline's loops as points (the font's quadratic curves, cut fine)."""
    import re
    tok = re.findall(r"[MLHVQZ]|-?\d+(?:\.\d+)?", d); loops, cur, i, op = [], [], 0, ""
    while i < len(tok):
        if tok[i] in "MLHVQZ": op = tok[i]; i += 1
        if op == "Z":
            if cur: loops.append(cur); cur = []
            continue
        if op == "M": cur = [(float(tok[i]), float(tok[i + 1]))]; i += 2; op = "L"
        elif op == "L": cur.append((float(tok[i]), float(tok[i + 1]))); i += 2
        elif op == "H": cur.append((float(tok[i]), cur[-1][1])); i += 1
        elif op == "V": cur.append((cur[-1][0], float(tok[i]))); i += 1
        elif op == "Q":
            x0, y0 = cur[-1]; x1, y1, x2, y2 = [float(z) for z in tok[i:i + 4]]; i += 4
            for k in range(1, 5): t = k / 4; cur.append(((1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * y1 + t * t * y2))
    if cur: loops.append(cur)
    return loops


def char(c, at, size, m, deep=.03, rot=(90, 0, 0)):
    loops = [[((x - 50) / 100 * size, (52 - y) / 100 * size) for x, y in l] for l in outline(GLYPHS[c])]; loops = [[q for i, q in enumerate(l) if math.dist(q, l[i - 1]) > 1e-5] for l in loops]; return plate(loops[0], deep, at, m, 0, rot, holes=loops[1:])


def base(p):
    """The plinth: dressed blocks with their joints, a course of slabs over them, two steps to the water."""
    g, s, st = P(p, "granite"), P(p, "slab"), P(p, "step"); X, Y0, Y1 = W + .62, -.98, DEEP + .55; r = random.Random(3)
    box((X * 2 - .1, Y1 - Y0 - .1, FLOOR - .1), (0, (Y0 + Y1) / 2, (FLOOR - .1) / 2 - .02), g, .01)
    def course(a, b, fixed, along, z, h, m, d, n):
        cuts = [a + (b - a) * i / n + (r.random() - .5) * .22 * (0 < i < n) for i in range(n + 1)]
        for u, w in zip(cuts, cuts[1:]): L = w - u - .018; c = (u + w) / 2; box((L, d, h) if along == "x" else (d, L, h), (c, fixed, z) if along == "x" else (fixed, c, z), m, .018, seg=3)
    course(-X, X, Y0 + .12, "x", .155, .30, g, .26, 11); course(Y0 + .26, Y1, X - .12, "y", .155, .30, g, .26, 7); course(Y0 + .26, Y1, -X + .12, "y", .155, .30, g, .26, 7)
    course(-X - .05, X + .05, Y0 + .16, "x", FLOOR - .075, .15, s, .46, 8); course(Y0 + .39, Y1, X - .13, "y", FLOOR - .075, .15, s, .36, 6); course(Y0 + .39, Y1, -X + .13, "y", FLOOR - .075, .15, s, .36, 6)
    box((X * 2 - .7, Y1 - Y0 - .7, .08), (0, (Y0 + Y1) / 2 + .1, FLOOR - .06), s, .01)
    for i, (w, h, d) in enumerate(((2.3, .30, .42), (2.9, .15, .42))): box((w, d + .1, h), (0, Y0 - .16 - i * .40, h / 2), st, .03)


def frame(p):
    """Posts on stone drums, beams, brackets: what holds the roof."""
    w, b, g = P(p, "wood"), P(p, "beam"), P(p, "slab"); posts = [(x, 0) for x in (-W, -1.56, 1.56, W)] + [(x, DEEP) for x in (-W, W)] + [(x, DEEP / 2) for x in (-W, W)]
    for x, y in posts: lathe([(0, 0), (.21, 0), (.235, .05), (.235, .10), (.19, .16), (.165, .18), (0, .18)], (x, y, FLOOR), g, 48); cyl(.128, EAVE - FLOOR - .36, (x, y, FLOOR + .16 + (EAVE - FLOOR - .36) / 2), w, .01, n=40)
    for y in (0, DEEP): box((W * 2 + .56, .17, .30), (0, y, 3.18), b, .025); box((W * 2 + .40, .13, .14), (0, y, 3.47), b, .02)
    for x in (-W, W): box((.17, DEEP + .5, .30), (x, DEEP / 2, 3.18), w, .025); box((.13, DEEP + .4, .14), (x, DEEP / 2, 3.47), w, .02)
    for x, y in [(x, 0) for x in (-W, -1.56, 0, 1.56, W)] + [(W, DEEP / 2), (-W, DEEP / 2)]:
        lathe([(0, 0), (.10, 0), (.15, .06), (.16, .13), (0, .13)], (x, y, 3.545), w, 4, rot=(0, 0, 45)); box((.86, .10, .11), (x, y, 3.72), b, .03); box((.10, .80, .11), (x, y - .12, 3.72), w, .03)
        for dx in (-.36, .36): box((.15, .15, .09), (x + dx, y, 3.81), w, .02)
    for x in (-W + .52, -2.08, -1.04, 1.04, 2.08, W - .52):   # the carved corners where a post meets its beam
        s = 1 if x in (-W + .52, 1.04 * 0 + 2.08, -1.04) else -1; q = [(0, 0), (.40 * s, 0), (.36 * s, -.08), (.22 * s, -.11), (.16 * s, -.20), (.06 * s, -.25), (0, -.40)]
    for x0, s in ((-W + .12, 1), (-1.68, -1), (-1.44, 1), (1.44, -1), (1.68, 1), (W - .12, -1)): plate([(0, 0), (.42 * s, 0), (.38 * s, -.07), (.24 * s, -.10), (.18 * s, -.18), (.08 * s, -.23), (0, -.38)], .05, (x0, 0, 3.03), b, .012)


GATE, GZ = 1.14, FLOOR + 1.27          # the moon gate's half width, and its middle


def walls(p):
    pl, br, w = P(p, "plaster"), P(p, "brick"), P(p, "wood"); Y = .40; H = 3.10
    ring_ = round_poly(72, GATE + .02); plate([(-1.46, FLOOR), (1.46, FLOOR), (1.46, H), (-1.46, H)], .16, (0, Y, 0), pl, .008, holes=[[(x, z + GZ) for x, z in ring_]])
    for s in (-1, 1):
        a, b = s * 1.66, s * 3.88; lo, hi = min(a, b), max(a, b)
        plate([(lo, FLOOR), (hi, FLOOR), (hi, H), (lo, H)], .16, (0, Y, 0), pl, .008, holes=[[(s * 2.77 - .82, 1.32), (s * 2.77 + .82, 1.32), (s * 2.77 + .82, 2.72), (s * 2.77 - .82, 2.72)]])
        bricks(lo, hi, FLOOR + .02, 1.14, Y - .10, br, "x"); window(s * 2.77, Y - .04, w, P(p, "lattice"), P(p, "slab"))
    for s in (-1, 1):
        x = s * (W - .06); plate([(.14, FLOOR), (DEEP - .14, FLOOR), (DEEP - .14, H), (.14, H)], .16, (x, 0, 0), pl, .008, (90, 0, 90), holes=[[(1.0, 1.42), (1.62, 1.42), (1.62, 2.62), (1.0, 2.62)], [(DEEP - 1.62, 1.42), (DEEP - 1.0, 1.42), (DEEP - 1.0, 2.62), (DEEP - 1.62, 2.62)]])
        bricks(.16, DEEP - .16, FLOOR + .02, 1.14, x + s * .10, br, "y")
        for cy in (1.31, DEEP - 1.31):
            for z in (1.42, 2.62): box((.2, .74, .06), (x + s * .03, cy, z), w, .015)
            for dy in (-.33, .33): box((.2, .06, 1.24), (x + s * .03, cy + dy, 2.02), w, .015)
            for i in range(1, 6): box((.05, .025, 1.18), (x + s * .03, cy - .31 + i * .1033, 2.02), P(p, "lattice"), .004)
            for i in range(1, 9): box((.05, .60, .025), (x + s * .03, cy, 1.42 + i * .1333), P(p, "lattice"), .004)
    box((W * 2 - .2, .16, H - FLOOR), (0, DEEP - .06, (H + FLOOR) / 2), pl, .01)


def bricks(a, b, z0, z1, fixed, m, along):
    n = 6; h = (z1 - z0) / n; L = .52; v = random.Random(int(a * 10) + 5)
    for j in range(n):
        u = a - (L / 2 if j % 2 else 0)
        while u < b - .02:
            lo, hi = max(a, u), min(b, u + L); u += L
            if hi - lo < .05: continue
            c, w = (lo + hi) / 2, hi - lo - .014; d = .07 + v.random() * .012; box((w, d, h - .014) if along == "x" else (d, w, h - .014), (c, fixed, z0 + (j + .5) * h) if along == "x" else (fixed, c, z0 + (j + .5) * h), m, .008, seg=2)
    if along == "x": box((b - a, .13, .06), ((a + b) / 2, fixed + .01, z1 + .03), m, .012)
    else: box((.13, b - a, .06), (fixed, (a + b) / 2, z1 + .03), m, .012)


def window(x, y, w, l, sill):
    a, z0, z1 = .82, 1.32, 2.72; cz = (z0 + z1) / 2
    for s in (-1, 1): box((.09, .22, z1 - z0 + .12), (x + s * a, y, cz), w, .015)
    for z in (z0, z1): box((a * 2 + .26, .22, .09), (x, y, z), w, .015)
    box((a * 2 + .40, .34, .07), (x, y - .05, z0 - .08), sill, .015)
    # a cracked-ice fret in the head of the window, open below it so what stands inside is seen
    for dz in (.26,): box((a * 2 - .06, .05, .035), (x, y, z1 - dz), l, .005)
    for i in range(1, 12): box((.028, .045, .24), (x - a + i * a * 2 / 12, y, z1 - .13), l, .004)
    for s in (-1, 1):
        for (dx, dz, ww, hh) in ((.17, .43, .26, .03), (.30, .35, .03, .19), (.09, .52, .10, .03), (.145, .475, .03, .12)): box((ww, .045, hh), (x + s * (a - dx), y, z1 - dz), l, .004)


def gate(p):
    """The moon gate's ring, and its two sliding leaves."""
    r, l, w, br = P(p, "slab"), P(p, "lattice"), P(p, "wood"), P(p, "brass"); ringp = [(GATE + .22 * k, z) for k, z in ((0, -.13), (0, .13), (.35, .16), (1, .16), (1.05, 0), (1, -.13))]
    o = lathe(ringp + [ringp[0]], (0, .37, GZ), r, 96, rot=(90, 0, 0)); box((1.2, .5, .10), (0, .30, FLOOR + .03), P(p, "step"), .02)
    for s in (-1, 1):
        have = set(bpy.data.objects); cx = s * (GATE / 2 + .01); X0, X1 = cx - GATE / 2, cx + GATE / 2; y = .64; z0, z1 = FLOOR + .04, 3.0
        for x in (X0 + .04, X1 - .04): box((.085, .07, z1 - z0), (x, y, (z0 + z1) / 2), w, .012)
        for z in (z0 + .05, z0 + .74, z1 - .05): box((GATE, .07, .09), (cx, y, z), w, .012)
        box((GATE - .12, .03, .62), (cx, y + .01, z0 + .40), l, .008)
        for i in range(1, 8): box((.026, .045, z1 - z0 - .84), (X0 + i * GATE / 8, y, (z0 + .78 + z1 - .1) / 2), l, .004)
        for i in range(0, 11): box((GATE - .12, .045, .026), (cx, y, z0 + .86 + i * .154), l, .004)
        ring(.062, .013, (cx - s * (GATE / 2 - .10), y - .06, z0 + 1.10), br, (90, 0, 0))
        for q in bpy.data.objects:
            if q not in have: q["slide"] = (q.location.x, s * .86 * (GATE + .02))


def shelves(p):
    """The seller's side: tins of tea in the window, on two shelves and a counter."""
    x0, y = 2.77, 1.02; c, i, b = P(p, "counter"), P(p, "inner"), P(p, "brass"); box((2.1, .06, 2.0), (x0, y + .42, 2.0), i, .01); box((1.9, .62, .08), (x0, y - .02, 1.38), c, .015)
    for z in (1.98, ): box((1.9, .40, .05), (x0, y + .16, z), c, .01)
    cols = ("#B5472F", "#6F9C93", "#D8A544", "#3F5F58", "#E7DCC3", "#7C4A34", "#8FB3AC", "#C9743F"); r = random.Random(2)
    def tin(x, yy, z, w, h, col):
        m = node_mat("tin" + col, col, .38, .06, 3, coat=.35); lathe([(0, 0), (w, 0), (w, h * .74), (w * .97, h * .76), (0, h * .76)], (x, yy, z), m, 40); lathe([(0, 0), (w * 1.03, 0), (w * 1.03, h * .20), (w * .96, h * .24), (0, h * .24)], (x, yy, z + h * .765), m, 40)
        if h > .3: box((w * .95, .012, h * .26), (x, yy - w * .985, z + h * .36), P(p, "paper"), .003)
    k = 0
    for z, n, w, h in ((1.42, 6, .115, .40), (2.005, 6, .105, .34)):
        for j in range(n): x = x0 - .68 + j * .272; tin(x, y - .02 if z < 1.6 else y + .10, z, w * (.92 + r.random() * .14), h * (.84 + r.random() * .26), cols[(k * 3 + 1) % 8]); k += 1


def kitchen(p):
    """The kitchen: a stove, an iron kettle on it, a ladle rack."""
    x0, y = -2.77, 1.0; c, i, fe, cu = P(p, "counter"), P(p, "inner"), P(p, "iron"), P(p, "copper"); box((2.1, .06, 2.0), (x0, y + .46, 2.0), i, .01); box((1.9, .66, .08), (x0, y, 1.38), c, .015)
    lathe([(0, 0), (.25, 0), (.27, .03), (.27, .13), (.23, .17), (.19, .17), (0, .17)], (x0 - .24, y - .05, 1.42), P(p, "glaze"), 56)
    body = curve([(0, .0), (.20, .01), (.29, .10), (.30, .22), (.23, .34), (.11, .39), (0, .40)]); lathe(body, (x0 - .24, y - .05, 1.60), fe, 72); lathe(curve([(0, 0), (.10, .01), (.08, .05), (.02, .065), (.035, .10), (0, .125)]), (x0 - .24, y - .05, 1.985), fe, 40)
    tube([(x0 - .47, y - .05, 1.93), (x0 - .43, y - .05, 2.20), (x0 - .24, y - .05, 2.30), (x0 - .05, y - .05, 2.20), (x0 - .01, y - .05, 1.93)], .019, cu); tube([(x0 + .02, y - .05, 1.76), (x0 + .14, y - .05, 1.84), (x0 + .20, y - .05, 1.98)], .032, fe)
    for j, (dx, h) in enumerate(((.42, .20), (.62, .16))): lathe(curve([(0, 0), (.06, 0), (.085, .06), (.09, h), (.078, h), (.07, .05), (0, .03)], 6), (x0 + dx, y - .12, 1.42), P(p, "glaze") if j else P(p, "paper"), 40)
    rod((x0 - .78, y + .30, 2.42), (x0 + .78, y + .30, 2.42), .014, cu)
    for j in range(4): x = x0 + .10 + j * .19; rod((x, y + .30, 2.42), (x, y + .30, 2.10), .010, cu); ball(.052, (x, y + .28, 2.07), cu, (1, .55, 1))


def room():
    """Behind the gate: a low table, a pot and cups, a scroll with the character for tea."""
    real = lambda n: PAINT[n]()
    box((W * 2 - .3, DEEP - .8, .05), (0, DEEP / 2 + .2, FLOOR + .02), real("floor"), .005); box((4.8, .05, 2.6), (-.75, DEEP - .6, 1.76), real("inner"), .01)
    box((.06, DEEP - 1.4, 2.6), (1.62, DEEP / 2 + .3, 1.76), real("inner"), .01); box((.06, DEEP - 2.2, 2.6), (-3.1, DEEP / 2 + .7, 1.76), real("inner"), .01)
    y, X = DEEP - .68, -1.42; box((.92, .02, 1.50), (X, y, 1.70), real("paper"), .004); [rod((X - .52, y - .02, z), (X + .52, y - .02, z), .032, real("wood"), .01) for z in (2.47, .93)]; char("茶", (X, y - .035, 1.93), .74, real("ink"), .016); box((.15, .02, .15), (X, y - .03, 1.26), node_mat("seal", "#B8321F", .7, .05), .01)
    t, X = 2.2, -.78; box((1.7, .72, .07), (X, t, FLOOR + .62), real("counter"), .015)
    for sx in (-1, 1):
        for sy in (-1, 1): box((.08, .08, .60), (X + sx * .74, t + sy * .28, FLOOR + .30), real("wood"), .01)
    pot = real("glaze"); z = FLOOR + .655; lathe(curve([(0, 0), (.11, 0), (.20, .08), (.21, .17), (.13, .25), (.05, .27), (.05, .28), (.022, .30), (.03, .335), (0, .35)]), (X, t, z), pot, 64); tube([(X + .18, t, z + .10), (X + .28, t, z + .15), (X + .32, t, z + .24)], .026, pot); tube([(X - .18, t, z + .20), (X - .31, t, z + .19), (X - .30, t, z + .08), (X - .17, t, z + .06)], .017, pot)
    for x, dy in ((-.52, -.10), (.55, -.08), (-.36, .14), (.42, .16)): lathe(curve([(0, .012), (.038, .012), (.062, .05), (.066, .085), (.056, .085), (.05, .05), (0, .03)], 6), (X + x, t + dy, z), real("paper"), 40)
    if True:
        for at, e, s, c in (((-.7, 2.0, 2.96), 130, 1.0, (1, .70, .38)), ((-2.77, 1.05, 2.86), 46, .7, (1, .72, .42)), ((2.77, 1.05, 2.86), 46, .7, (1, .72, .42)), ((-1.4, DEEP - 1.1, 2.9), 46, .6, (1, .74, .44))):
            d = bpy.data.lights.new("lamp", "AREA"); d.shape = "DISK"; d["full"] = float(e); d.size = s; d.color = c; o = bpy.data.objects.new("lamp", d); bpy.context.scene.collection.objects.link(o); o.location = at


def lantern(x, y, z, p):
    m = silk(); g = P(p, "gold"); v, f, N, K = [], [], 96, 22
    for i in range(K + 1):
        a = math.pi * (i / K) * .86 + math.pi * .07; h = -math.cos(a) * .35; r0 = math.sin(a) ** .8 * .43
        for j in range(N): b = 2 * math.pi * j / N; r = r0 * (1 - .035 * abs(math.cos(b * 8)) ** 6); v.append((math.cos(b) * r, math.sin(b) * r, h))
    for i in range(K):
        for j in range(N): f.append((i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j))
    o = mesh("lantern", v, f, m, sharp=70); o.location = (x, y, z)
    for s in (-1, 1): lathe([(0, -.035), (.13, -.035), (.145, 0), (.13, .035), (0, .035)], (x, y, z + s * .35), g, 48)
    rod((x, y, z + .37), (x, y, z + .62), .012, g); ball(.034, (x, y, z - .43), g)
    for j in range(9): b = 2 * math.pi * j / 9; rod((x + math.cos(b) * .022, y + math.sin(b) * .022, z - .46), (x + math.cos(b) * .045, y + math.sin(b) * .045, z - .80), .009, g, .002)
    d = bpy.data.lights.new("glow", "POINT"); d["full"] = 16.0; d.color = (1, .42, .20); d.shadow_soft_size = .4; q = bpy.data.objects.new("glow", d); bpy.context.scene.collection.objects.link(q); q.location = (x, y - .55, z - .1)


def sign(p):
    """清歡茶舍, right as a visitor reads it."""
    w, h, y, z, tilt = 2.42, .66, -.30, 3.30, 9; fr, la, go = P(p, "wood"), P(p, "lacquer"), P(p, "gold")
    def f():
        plate(rrect(w, h, .04), .09, (0, 0, 0), la, .012); [box((w + .14, .13, .075), (0, 0, s * h / 2), fr, .02) for s in (-1, 1)]; [box((.075, .13, h + .10), (s * w / 2, 0, 0), fr, .02) for s in (-1, 1)]
        for i, c in enumerate("清歡茶舍"): char(c, (-.87 + i * .58, -.062, .0), .56, go, .035)
    group(f, (0, y, z), (-tilt, 0, 0)); [rod((s * .9, y + .02, z + .34), (s * .9, -.02, 3.62), .014, P(p, "iron")) for s in (-1, 1)]


# ---------------------------------------------------------------- what grows and who waits, once the door is open
def bamboo(x, y, h, s, p, seed):
    r = random.Random(seed); m, a, b = P(p, "bamboo"), P(p, "leaf"), P(p, "leaf2"); lean = Vector(((r.random() - .5) * .5, (r.random() - .5) * .3, 0)); at = lambda t: Vector((x, y, -.1)) + lean * t * t + Vector((0, 0, h * t)); n = int(h / .42)
    for i in range(n): u, w = i / n, (i + 1) / n; rod(at(u), at(w), .045 * s * (1 - u * .35), m, .006); cyl(.052 * s * (1 - u * .35), .022, at(w), m, .006, n=24)
    for i in range(int(h * 6.5)):
        t = .34 + .66 * r.random(); q = at(t); ang = r.random() * 2 * math.pi; out = (.10 + r.random() * .34) * s; c = q + Vector((math.cos(ang) * out, math.sin(ang) * out, r.random() * .12)); rod(q, c, .008, m, .001)
        for k in range(4): aa = ang + (k - 1.5) * .55 + (r.random() - .5) * .3; leaf(c, aa, -(.25 + r.random() * .55), (.30 + r.random() * .16) * s, a if r.random() < .6 else b)


LEAVES = {}


def leaf(at, turn, dip, L, m):
    v, f = LEAVES.setdefault(m, ([], [])); k = len(v); d = Vector((math.cos(turn) * math.cos(dip), math.sin(turn) * math.cos(dip), math.sin(dip))); b = d.cross(Vector((0, 0, 1))).normalized(); u = b.cross(d).normalized()
    for i in range(7): t = i / 6; w = .052 * L / .36 * math.sin(math.pi * min(1, t * 1.02 + .02)) ** .8 * (1 - t * .25); c = at + d * L * t + u * (-.16 * L * t * t); v += [tuple(c - b * w + u * w * .35), tuple(c), tuple(c + b * w + u * w * .35)]
    for i in range(6):
        for j in range(2): a = k + i * 3 + j; f.append((a, a + 1, a + 4, a + 3))


def rock(x, y, s, p, seed, squash=.7, z=-.12):
    o = ball(s, (x, y, z), P(p, "rock"), (1, .82, squash), (0, 0, seed * 40)); t = bpy.data.textures.new("rk", "VORONOI"); t.noise_scale = .75 * s; t.weight_1 = 1; m = o.modifiers.new("d", "DISPLACE"); m.texture = t; m.strength = .42 * s; m.mid_level = .55; m.texture_coords = "GLOBAL"
    t2 = bpy.data.textures.new("rk2", "CLOUDS"); t2.noise_scale = .22 * s; m = o.modifiers.new("d2", "DISPLACE"); m.texture = t2; m.strength = .10 * s; o.modifiers.move(0, len(o.modifiers) - 1); return o


def blossom(x, y, h, p, seed=5):
    """A peach in flower, as it is in Wuyi in March, when this shop opens: a black branch and its flowers, no leaf yet."""
    r = random.Random(seed); bark = P(p, "bark"); tips = []
    def limb(at, d, L, w, deep):
        n = 7; pts = [Vector(at)]; q = Vector(d).normalized()
        for i in range(n): q = (q + Vector((r.random() - .5, r.random() - .5, (r.random() - .42) * .8)) * .42).normalized(); pts.append(pts[-1] + q * (L / n))
        prof = [(math.cos(2 * math.pi * k / 8) * w, math.sin(2 * math.pi * k / 8) * w) for k in range(8)]; sweep(pts, prof, bark, up=Vector((.3, .1, 1)).normalized(), scale=lambda u: 1.1 - .55 * u)
        if deep <= 2: tips.extend((pts[i], pts[i + 1], deep) for i in range(1 if deep else 0, n))
        if deep == 0: return
        for k in range(4):
            i = min(n, int(n * (.34 + .66 * (k + 1) / 4))); a = r.random() * 6.283; side = Vector((math.cos(a), math.sin(a), .25 + r.random() * .5)); limb(pts[i], (q * .7 + side * .85), L * (.62 + r.random() * .16), w * .58, deep - 1)
    limb((x, y, -.1), (-.16, -.10, 1), h * .44, .17, 3); v, f = [], []; hv, hf = [], []
    def flower(c, up, s):
        t = up.orthogonal().normalized(); b = up.cross(t); a0 = r.random() * 6.283
        for j in range(5):
            a = a0 + j * 1.2566; d = t * math.cos(a) + b * math.sin(a); e = t * -math.sin(a) + b * math.cos(a); k = len(v); lift_ = up * s * .30
            v.extend(tuple(c + q) for q in (d * s * .10, d * s * .55 + e * s * .36 + lift_ * .55, d * s * .95 + e * s * .22 + lift_, d * s * .88 + lift_ * .86, d * s * .95 - e * s * .22 + lift_, d * s * .55 - e * s * .36 + lift_ * .55)); f.extend(((k, k + 1, k + 2, k + 3), (k, k + 3, k + 4, k + 5)))
        k = len(hv); hv.extend(tuple(c + up * s * .10 + (t * math.cos(z) + b * math.sin(z)) * s * .13) for z in (0, 1.57, 3.14, 4.71)); hf.append((k, k + 1, k + 2, k + 3))
    for a, b, deep in tips:
        for _ in range({0: 9, 1: 6, 2: 2}[deep]):
            c = a + (b - a) * r.random(); up = Vector((r.random() - .5, r.random() - .5, r.random() * .9 - .15)).normalized(); s_ = .105 + r.random() * .06; flower(c + up * (.03 + .13 * r.random() ** 2), up, s_)
    mesh("blossom", v, f, P(p, "blossom"), smooth=False); mesh("hearts", hv, hf, P(p, "heart2"), smooth=False)
    # a few already on the moss and the water
    v2, f2 = [], []
    for _ in range(90):
        a = r.random() * 6.283; q = 1.9 * math.sqrt(r.random()); cx, cy = x - .5 + math.cos(a) * q * 1.3, y - .7 + math.sin(a) * q; k = len(v2); t = r.random() * 6.283; s_ = .055; z = .10 if (abs(cx) / 6.9) ** 2.6 + (abs(cy - 1.75) / 4.3) ** 2.6 < .8 else WATER + .006; v2 += [(cx + math.cos(t + u) * s_ * w, cy + math.sin(t + u) * s_ * w, z) for u, w in ((0, 1), (1.2, .7), (2.4, .7), (3.6, .9), (4.8, .7))]; f2.append(tuple(range(k, k + 5)))
    mesh("fallen", v2, f2, P(p, "blossom"), smooth=False)


def pine(x, y, p):
    """A pine in a glazed pot, as a scholar's yard keeps one."""
    g, b, n = P(p, "glaze"), P(p, "bark"), P(p, "pine"); z = FLOOR; lathe(curve([(0, 0), (.24, 0), (.31, .12), (.35, .34), (.38, .40), (.38, .46), (.33, .46), (.31, .38), (0, .36)], 5), (x, y, z), g, 72); cyl(.31, .05, (x, y, z + .39), P(p, "soil"), .01)
    pts = curve([(x, y, z + .38), (x + .10, y, z + .62), (x - .12, y, z + .86), (x + .06, y, z + 1.12), (x + .34, y, z + 1.32)], 6); sweep(pts, [(math.cos(2 * math.pi * k / 10) * .055, math.sin(2 * math.pi * k / 10) * .055) for k in range(10)], b, scale=lambda u: 1.15 - .65 * u)
    def pad(cx, cy, cz, rr):
        r = random.Random(int(cx * 100 + cz * 10)); N = 900; v, f = [], []
        for i in range(N):
            a, q = r.random() * 6.283, math.sqrt(r.random()); px, py = math.cos(a) * q * rr, math.sin(a) * q * rr * .8; pz = (1 - q * q) * rr * .42 * (.6 + .4 * r.random()); d = Vector((px * .9, py * .9, rr * .75 + r.random() * .1)).normalized(); s = Vector((0, 0, 1)).cross(d).normalized() * .0065; L = .075 + r.random() * .05; o = Vector((cx + px, cy + py, cz + pz)); k = len(v); v += [tuple(o - s), tuple(o + s), tuple(o + d * L)]; f.append((k, k + 1, k + 2))
        mesh("needles", v, f, n, smooth=False); ball(rr * .8, (cx, cy, cz + .01), n, (1, .8, .22))
    pad(x + .38, y, z + 1.34, .34); pad(x - .30, y - .02, z + .92, .27); pad(x + .20, y + .02, z + 1.66, .26); rod(pts[-1], (x + .20, y, z + 1.66), .022, b, .004); rod(pts[14], (x - .28, y, z + .94), .02, b, .004); pad(x + .56, y - .05, z + 1.06, .20); rod(pts[-6], (x + .54, y - .04, z + 1.08), .016, b, .003)


def cat(x, y, z, p, turn=0):
    m = P(p, "cat"); eye = node_mat("eye", "#F2C14E", .2, .02, emit=("#F2C14E", .4))
    def f():
        blob([(.150, (0, .02, .15), (1, 1.1, .95)), (.135, (0, -.02, .26), (.88, .92, 1.05)), (.108, (0, -.05, .38), (.86, .86, 1.1)), (.104, (0, -.085, .50), (1.06, .94, .92)), (.052, (-.07, -.15, .055), (.8, 1.1, 1)), (.052, (.07, -.15, .055), (.8, 1.1, 1)), (.044, (-.062, -.13, .16), (.8, .8, 2.4)), (.044, (.062, -.13, .16), (.8, .8, 2.4)), (.036, (0, -.17, .478), (1, .8, .8))], m, .012, 6)
        for s in (-1, 1): plate([(-.045, 0), (.045, 0), (.006 * s, .098)], .03, (s * .062, -.075, .575), m, .008, (90, 0, 0)); ball(.0165, (s * .043, -.172, .517), eye, (1, .6, 1.15))
        tube([(.08, .12, .05), (.22, .10, .035), (.27, -.04, .035), (.20, -.13, .04)], .028, m)
    group(f, (x, y, z), (0, 0, turn))


def lotus(x, y, s, p, seed, bloom=0):
    """A lotus: round leaves on the water, one cut each, and a flower or a bud standing over them."""
    r = random.Random(seed); a = P(p, "pad"); cut = r.random() * 6.28; v, f, N = [], [], 56
    for q, z in ((0, .012), (.35, .008), (.7, .012), (.93, .03), (1.0, .055)):
        for j in range(N + 1): t = cut + .16 + (6.283 - .32) * j / N; k = q * s * (1 + .03 * math.sin(5 * t + seed)); v.append((x + math.cos(t) * k, y + math.sin(t) * k, WATER + z + .012 * q * math.sin(4 * t + seed)))
    for i in range(4):
        for j in range(N): f.append((i * (N + 1) + j, i * (N + 1) + j + 1, (i + 1) * (N + 1) + j + 1, (i + 1) * (N + 1) + j))
    o = mesh("pad", v, f, a, sharp=70); m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = .012
    if not bloom: return
    h = WATER + bloom; bx, by = x + s * .3, y + s * .2; rod((bx, by, WATER - .1), (bx, by, h), .016, P(p, "bamboo"), .003); pt = P(p, "petal"); lathe(curve([(0, 0), (.04, 0), (.055, .06), (.05, .08), (0, .085)], 5), (bx, by, h + .03), P(p, "heart"), 32)
    for ring_n, tilt, L, w in ((7, .62, .27, .085), (7, .98, .25, .08), (6, 1.22, .21, .07)):
        for j in range(ring_n):
            t = 6.283 * (j + (.5 if tilt > .9 and tilt < 1 else 0)) / ring_n; d = Vector((math.cos(t) * math.cos(tilt), math.sin(t) * math.cos(tilt), math.sin(tilt))); b = Vector((-math.sin(t), math.cos(t), 0)); u = b.cross(d); vv, ff = [], []
            for i in range(8):
                g = i / 7; ww = w * math.sin(math.pi * (g * .93 + .06)) ** .7; c = Vector((bx, by, h)) + d * L * g + u * (-.10 * L * math.sin(math.pi * g)); vv += [tuple(c - b * ww - u * ww * .35), tuple(c), tuple(c + b * ww - u * ww * .35)]
            for i in range(7):
                for k in range(2): q = i * 3 + k; ff.append((q, q + 1, q + 4, q + 3))
            o = mesh("petal", vv, ff, pt, sharp=80); m = o.modifiers.new("t", "SOLIDIFY"); m.thickness = .008; m = o.modifiers.new("s", "SUBSURF"); m.levels = m.render_levels = 1


def garden(p):
    for i, (x, y, s, b) in enumerate(((3.2, -3.35, .30, 0), (3.85, -3.55, .36, 0), (4.6, -3.3, .28, 0), (4.35, -4.05, .25, 0), (5.2, -3.7, .32, 0), (3.5, -4.15, .20, 0), (-5.1, -2.75, .26, 0), (-5.75, -2.45, .31, 0), (-6.3, -2.0, .23, 0))): lotus(x, y, s, p, i + 3, b)
    r = random.Random(4)
    for i, (x, y, h, s) in enumerate(((-5.55, 1.9, 5.6, 1.1), (-5.95, 1.2, 4.7, 1.0), (-5.25, 2.7, 5.1, 1.0), (-6.25, 2.2, 5.3, 1.05), (-5.75, .55, 3.6, .9), (-6.55, 1.5, 4.1, .95))): bamboo(x, y, h, s, p, 11 + i)
    [mesh("leaves", v, f, m, sharp=80) for m, (v, f) in LEAVES.items()]; LEAVES.clear()
    blossom(5.55, 2.9, 7.4, p); pine(4.02, -.62, p); cat(-1.02, -.80, FLOOR, p, 24)


def rocks(p):
    for i, (x, y, s) in enumerate(((-5.3, -.35, .52), (-6.1, .1, .40), (-4.75, -1.05, .26), (5.7, -.5, .46), (6.15, .3, .60), (5.15, -1.05, .24))): rock(x, y, s, p, i + 1)


def island(p):
    """The bank the house stands on: a low hill of moss, its edge in the water. It is there from the first day."""
    r = random.Random(9); N = 160; ph = [r.random() * 6.28 for _ in range(6)]; v, f = [], []
    edge = lambda a: 1 + .05 * math.sin(2 * a + ph[0]) + .035 * math.sin(3 * a + ph[1]) + .02 * math.sin(5 * a + ph[2]) + .012 * math.sin(9 * a + ph[3])
    prof = ((0, .06), (.55, .05), (.80, .03), (.90, -.01), (.955, -.07), (.985, -.16), (1.0, -.30), (1.01, -.5)); cy = 1.75
    for q, z in prof:
        for j in range(N): a = 2 * math.pi * j / N; e = edge(a); ca, sa = math.cos(a), math.sin(a); k = 2.6; rr = (abs(ca) ** k + abs(sa) ** k) ** (-1 / k); v.append((ca * rr * 6.95 * e * q, cy + sa * rr * 4.35 * e * q, z))
    for i in range(len(prof) - 1):
        for j in range(N): f.append((i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j))
    o = mesh("island", v, f, P(p, "moss"), sharp=60); s = o.modifiers.new("s", "SUBSURF"); s.levels = s.render_levels = 2; t = bpy.data.textures.new("ms", "CLOUDS"); t.noise_scale = .35; t.noise_depth = 3; d = o.modifiers.new("d", "DISPLACE"); d.texture = t; d.strength = .10; d.mid_level = .5; return o


# ---------------------------------------------------------------- the water, the peaks, the air
WATER = -.24


def fog_all(near, far, most, most_water=1.0):
    """The air between: what is far off goes to the sky's color, as it does over water in the morning."""
    for m in bpy.data.materials:
        if not m.use_nodes or m.get("fogged"): continue
        nt = m.node_tree; out = next((n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"), None)
        if not out or not out.inputs["Surface"].links: continue
        src = out.inputs["Surface"].links[0].from_socket; cd = nt.nodes.new("ShaderNodeCameraData"); mr = nt.nodes.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"; mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value, mr.inputs["To Max"].default_value = near, far * (.72 if m.name == "water" else 1), most_water if m.name == "water" else most
        lp = nt.nodes.new("ShaderNodeLightPath"); mu = nt.nodes.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; e = nt.nodes.new("ShaderNodeEmission"); e.name = "air"; mx = nt.nodes.new("ShaderNodeMixShader"); see = nt.nodes.new("ShaderNodeMath"); see.operation = "MAXIMUM"
        nt.links.new(lp.outputs["Is Camera Ray"], see.inputs[0]); nt.links.new(lp.outputs["Is Glossy Ray"], see.inputs[1]); nt.links.new(cd.outputs["View Distance"], mr.inputs["Value"]); thick = mr.outputs["Result"]
        if m.name == "peak":   # their feet are lost in the mist that lies on the water
            ge = nt.nodes.new("ShaderNodeNewGeometry"); sx = nt.nodes.new("ShaderNodeSeparateXYZ"); lo = nt.nodes.new("ShaderNodeMapRange"); lo.interpolation_type = "SMOOTHSTEP"; lo.inputs["From Min"].default_value, lo.inputs["From Max"].default_value, lo.inputs["To Min"].default_value, lo.inputs["To Max"].default_value = 0, 13, 1, 0; mm = nt.nodes.new("ShaderNodeMath"); mm.operation = "MAXIMUM"
            nt.links.new(ge.outputs["Position"], sx.inputs[0]); nt.links.new(sx.outputs["Z"], lo.inputs["Value"]); nt.links.new(lo.outputs["Result"], mm.inputs[0]); nt.links.new(thick, mm.inputs[1]); thick = mm.outputs[0]
        nt.links.new(thick, mu.inputs[0]); nt.links.new(see.outputs[0], mu.inputs[1]); nt.links.new(mu.outputs[0], mx.inputs["Fac"]); nt.links.new(src, mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs["Surface"]); m["fogged"] = True


def water():
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 60, WATER)); o = bpy.context.object; m = bpy.data.materials.new("water"); m.use_nodes = True; nt = m.node_tree; nt.nodes.remove(nt.nodes["Principled BSDF"]); out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    d = nt.nodes.new("ShaderNodeBsdfDiffuse"); d.inputs["Color"].default_value = (*lin("#A9C9BD"), 1); g = nt.nodes.new("ShaderNodeBsdfGlossy"); g.inputs["Roughness"].default_value = .045; g.inputs["Color"].default_value = (.93, .97, .95, 1)
    fr = nt.nodes.new("ShaderNodeLayerWeight"); fr.inputs["Blend"].default_value = .36; mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value, mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 0, 1, .16, .92
    mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(fr.outputs["Facing"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], mx.inputs["Fac"]); nt.links.new(d.outputs[0], mx.inputs[1]); nt.links.new(g.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs["Surface"])
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.55, 1.7, 1); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1.15; n.inputs["Detail"].default_value = 3; b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = .10; b.inputs["Distance"].default_value = .10
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], n.inputs["Vector"]); nt.links.new(n.outputs["Fac"], b.inputs["Height"]); nt.links.new(b.outputs["Normal"], g.inputs["Normal"]); o.data.materials.append(m); return o


def peaks(view):
    """Wuyi's peaks: bald, upright, run together at the foot, one behind another in the haze."""
    m = node_mat("peak", "#7FA497", .95, .16, .12, .4, 2); r = random.Random(21); a = rad(VIEWS[view]["turn"]); fwd, right = Vector((-math.sin(a), math.cos(a), 0)), Vector((math.cos(a), math.sin(a), 0))
    for (sx, dist, w, h, sq) in PEAKS[view]:
        c = fwd * dist + right * sx; prof = curve([(0, h), (w * .34, h * .985), (w * .56, h * .90), (w * .70, h * .70), (w * .80, h * .42), (w * 1.02, h * .16), (w * 1.5, 0), (w * 1.6, -1)], 6)[::-1]; v, f, N = [], [], 72; ph = [r.random() * 6.28 for _ in range(4)]
        for rad_, z in prof:
            for j in range(N): b = 2 * math.pi * j / N; k = 1 + .10 * math.sin(2 * b + ph[0]) + .07 * math.sin(3 * b + ph[1] + z * .12) + .035 * math.sin(7 * b + ph[2] + z * .2); v.append((c.x + math.cos(b) * rad_ * k, c.y + math.sin(b) * rad_ * k * sq, z - .3))
        for i in range(len(prof) - 1):
            for j in range(N): f.append((i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j))
        o = mesh("peak", v, f, m, sharp=80); t = bpy.data.textures.new("pk", "CLOUDS"); t.noise_scale = w * .35; t.noise_depth = 4; d = o.modifiers.new("d", "DISPLACE"); d.texture = t; d.strength = w * .14; d.texture_coords = "GLOBAL"


def stones(cam, targets):
    """The eight across the water: each where the page has room for its button, so they are placed from the picture back to the world."""
    s = bpy.context.scene; W_, H_ = s.render.resolution_x, s.render.resolution_y; frame_ = cam.data.view_frame(scene=s); tr, br, bl, tl = [cam.matrix_world @ v for v in frame_]; o = cam.matrix_world.translation; out = []; r = random.Random(12)
    for i, (u, v, size) in enumerate(targets):
        p = tl + (tr - tl) * u + (bl - tl) * v; d = (p - o).normalized(); k = (WATER + .13 - o.z) / d.z; c = o + d * k; out.append(c); N = 48; ph = [r.random() * 6.28 for _ in range(3)]
        pts = [((1 + .045 * math.sin(2 * a + ph[0]) + .03 * math.sin(3 * a + ph[1]) + .015 * math.sin(5 * a + ph[2])) * size * math.cos(a), (1 + .045 * math.sin(2 * a + ph[0]) + .03 * math.sin(3 * a + ph[1])) * size * .92 * math.sin(a)) for a in [2 * math.pi * j / N for j in range(N)]]
        q = plate(pts, .34, (c.x, c.y, WATER - .03), node_mat("ford", "#8E9189", .8, .20, 2.6, .8, 26), .055, (0, 0, r.random() * 40)); q.name = f"stone{i}"; q["part"] = i
    return out


VIEWS = dict(
    # where the camera stands (turn, height, how far), what it looks at, the lens, and the eight stones in the picture
    wide=dict(ratio=(2400, 1264), turn=25, up=9, dist=30, look=(0, 1.2, 2.3), lens=43.6, shift=(-.184, .012), stones=[(.125, .905, .47), (.195, .917, .47), (.266, .921, .47), (.336, .915, .47), (.403, .901, .47), (.462, .882, .47), (.518, .857, .47), (.568, .825, .47)]),
    tall=dict(ratio=(1290, 1200), turn=18, up=10, dist=30, look=(0, 1.2, 2.0), lens=65, shift=(.0, -.075), stones=[(.095, .885, .45), (.215, .918, .45), (.338, .932, .45), (.462, .930, .45), (.582, .910, .45), (.680, .864, .45), (.640, .792, .45), (.512, .722, .45)]),
)
def studio2(view, long, samples):
    kit.studio(long, samples); s = bpy.context.scene; r = s.render; v = VIEWS[view]; a, b = v["ratio"]; k = long / max(a, b); r.resolution_x, r.resolution_y = round(a * k), round(b * k); r.film_transparent = False; r.image_settings.color_mode = "RGB"; r.use_persistent_data = True
    c = s.cycles; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 2; c.sample_clamp_indirect = 5; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.caustics_reflective = c.caustics_refractive = False; c.blur_glossy = 1
    for o in [o for o in s.objects if o.type == "LIGHT"]: bpy.data.objects.remove(o)
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"
    nt = s.world.node_tree; nt.nodes.clear(); out = nt.nodes.new("ShaderNodeOutputWorld"); lit = nt.nodes.new("ShaderNodeBackground"); see = nt.nodes.new("ShaderNodeBackground"); lit.name, see.name = "lit", "see"; tc = nt.nodes.new("ShaderNodeTexCoord"); sx = nt.nodes.new("ShaderNodeSeparateXYZ"); rp = nt.nodes.new("ShaderNodeValToRGB"); rp.name = "sky"; rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = .02, .34; nt.links.new(tc.outputs["Generated"], sx.inputs[0]); nt.links.new(sx.outputs["Z"], rp.inputs["Fac"]); nt.links.new(rp.outputs["Color"], see.inputs["Color"]); mx = nt.nodes.new("ShaderNodeMixShader"); lp = nt.nodes.new("ShaderNodeLightPath"); mm = nt.nodes.new("ShaderNodeMath"); mm.operation = "MAXIMUM"
    nt.links.new(lp.outputs["Is Camera Ray"], mm.inputs[0]); nt.links.new(lp.outputs["Is Glossy Ray"], mm.inputs[1]); nt.links.new(mm.outputs[0], mx.inputs["Fac"]); nt.links.new(lit.outputs[0], mx.inputs[1]); nt.links.new(see.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs["Surface"])
    d = bpy.data.lights.new("sun", "SUN"); o = bpy.data.objects.new("sun", d); s.collection.objects.link(o)
    cam = s.camera; t, e = rad(v["turn"]), rad(v["up"]); at = Vector((math.sin(t) * math.cos(e), -math.cos(t) * math.cos(e), math.sin(e))) * v["dist"] + Vector(v["look"]); cam.location = at; cam.rotation_euler = (at - Vector(v["look"])).to_track_quat("Z", "Y").to_euler(); cam.data.lens = v["lens"]; cam.data.shift_x, cam.data.shift_y = v["shift"]; cam.data.clip_end = 900; bpy.context.view_layer.update(); return s, cam


def light(view, state):
    """Morning haze until the last permit; then the low sun of the first evening, with the lamps lit."""
    s = bpy.context.scene; eve = state >= 8; day = lambda a, b: b if eve else a; s.view_settings.exposure = day(.42, .42); sky, high = [tuple(x * k for x in lin(q)) for q, k in day((("#9FDABD", 1.75), ("#9FDABD", 1.75)), (("#F4D69A", 2.6), ("#EFDDAE", 2.5)))]; n = s.world.node_tree.nodes
    n["lit"].inputs["Color"].default_value = (*lin(day("#DDEBE8", "#D3DEE6")), 1); n["lit"].inputs["Strength"].default_value = day(1.0, .78); n["sky"].color_ramp.elements[0].color, n["sky"].color_ramp.elements[1].color = (*sky, 1), (*high, 1)
    o = bpy.data.objects["sun"]; d = o.data; d.energy = day(3.5, 2.5); d.angle = rad(day(7, 4)); d.color = day((1, .955, .88), (1, .80, .58)); az, el = day((-38, 47), (-50, 27)); az += VIEWS[view]["turn"]; at = Vector((math.sin(rad(az)) * math.cos(rad(el)), -math.cos(rad(az)) * math.cos(rad(el)), math.sin(rad(el)))); o.rotation_euler = at.to_track_quat("Z", "Y").to_euler()
    for m in bpy.data.materials:
        if m.get("fogged"): m.node_tree.nodes["air"].inputs["Color"].default_value = (*sky, 1)
    for o in bpy.data.objects:
        if o.type == "LIGHT" and "full" in o.data: o.data.energy = o.data["full"] * (1 if eve else (1.15 if o.name.startswith("glow") else .42) if state >= 6 else 0); o.hide_render = state < 6
    _n["silk"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 1.0 if eve else .95
    for o in bpy.data.objects:
        if "slide" in o: o.location.x = o["slide"][0] + (o["slide"][1] if eve else 0)


PEAKS = dict(wide=[(-34, 86, 10, 21, .8), (-17, 98, 9, 16, .9), (-52, 104, 14, 26, .8), (4, 118, 12, 27, .9), (23, 92, 8.5, 18, .8), (38, 108, 13, 24, .9), (-2, 78, 6, 9.5, 1), (54, 90, 9, 14, 1), (-70, 92, 10, 15, .9)],
             tall=[(-26, 90, 9, 20, .9), (-10, 112, 11, 25, .9), (12, 96, 8, 17, .9), (28, 108, 12, 26, .9), (1, 80, 6, 9, 1), (-42, 104, 10, 18, 1), (42, 88, 9, 14, 1)])


def build(view, long, samples):
    """The whole of it, once. What changes from a permit to the next is paint and light."""
    global R
    R = random.Random(7); _n.clear(); OWN.clear(); s, cam = studio2(view, long, samples); water(); peaks(view)
    for k, fn, a in ((0, island, (0,)), (0, base, (0,)), (1, shelves, (1,)), (2, gate, (2,)), (3, kitchen, (3,)), (4, frame, (4,)), (4, walls, (4,)), (4, roof, (4,)), (6, sign, (6,)), (0, rocks, (0,)), (7, garden, (7,)), (7, room, ())): part(k, fn, *a); print(f"{time.time() - T0:.1f}s", fn.__name__, len(bpy.data.objects), flush=True)
    [part(5, lantern, x, -.42, 2.56, 5) for x in (-2.77, 2.77)]; at = stones(cam, VIEWS[view]["stones"]); fog_all(33, 150, .86); return s, cam, at


def probe(s, cam, view, at):
    """Where things are in the picture, from its top left corner, for what the page lays over it."""
    uv = lambda p: [round(q, 5) for q in (lambda c: (c.x, 1 - c.y))(world_to_camera_view(s, cam, Vector(p)))]
    return dict(view=view, stones=[uv(p) for p in at], kettle=uv((-2.55, .95, 2.06)), lanterns=[uv((x, -.42, 2.56)) for x in (-2.77, 2.77)], door=uv((0, -.45, FLOOR)), gate=uv((0, .4, GZ)))


if __name__ == "__main__":
    out, view, long, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); rest = sys.argv[5:]; states = [int(x) for x in rest if x.isdigit()]; os.makedirs(out, exist_ok=True); T0 = time.time(); s, cam, at = build(view, long, samples)
    print("PROBE", json.dumps(probe(s, cam, view, at)))
    for st in states:
        t = time.time(); dress(st); light(view, st); s.render.filepath = os.path.join(out, f"{view}-{st}.png"); bpy.ops.render.render(write_still=True); print("done", view, st, f"{time.time() - t:.1f}s", flush=True)
