"""The studio the dream shops are built in: light shapes (a phone draws them), an oak board to stand them on, and the two lights they
are kept in, day and night. Everything here is made from numbers, by us.

A material is a color and a kind: "clay" (the default), "lamp" (shines at night), "win" (a lit pane), "water", "crowd" (comes when the
shop opens), "sign" (the board the name is written on). bake() lays every face flat, photographs the light on it twice, and writes one
file: where each point is, its color, its place in the two light pictures, and what a page needs to know (the sign's corners, the door)."""
import math, os, random, sys, json, struct, time, zlib
import bpy, numpy as np
from mathutils import Vector, Matrix, noise

rad = math.radians
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
KINDS = dict(clay=0, lamp=1, win=2, water=3, crowd=4, sign=5, base=6, flag=7)
_m = {}
OAK, PLASTER, INK, BRASS, CREAM = "#C9A47A", "#F1EDE4", "#34363C", "#B8925A", "#F6EFE0"


def M(c="#F1EDE4", kind="clay", e=0., glow=None):
    key = (c, kind, e, glow)
    if key in _m: return _m[key]
    m = bpy.data.materials.new(f"{kind}{c}"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin(c), 1); b.inputs["Roughness"].default_value = .85; b.inputs["Specular IOR Level"].default_value = 0
    m["c"], m["kind"], m["e"], m["glow"] = c, kind, e, glow or c; _m[key] = m; return m


lamp = lambda c="#FFE2B0", e=6.: M(c, "lamp", e)
win = lambda c="#FFC87A", e=1.6: M("#8FA3B0", "win", e, c)
_ = lambda m: M(m) if isinstance(m, str) else m


def _obj(name, verts, faces, m, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.validate(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(_(m))
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o


def _turn(o, at, rot): o.location = at; o.rotation_euler = [rad(a) for a in rot]; return o


def box(size, at=(0, 0, 0), m=PLASTER, bevel=.012, rot=(0, 0, 0)):
    """A box whose edges are cut once: enough for the light to find them."""
    x, y, z = (s / 2 for s in size); b = min(bevel, min(size) * .3)
    if b < .004: v = [(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]; f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; return _turn(_obj("b", v, f, m), at, rot)
    v, idx = [], {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1):
                for ax in range(3): p = [sx * x, sy * y, sz * z]; [p.__setitem__(k, p[k] - (sx, sy, sz)[k] * b) for k in range(3) if k != ax]; idx[(sx, sy, sz, ax)] = len(v); v.append(p)
    f = []; q = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for ax in range(3):
        for s in (-1, 1):
            c = []
            for a, d in q: t = [0, 0, 0]; t[ax] = s; t[(ax + 1) % 3] = a; t[(ax + 2) % 3] = d; c.append(idx[(*t, ax)])
            f.append(tuple(c if s > 0 else c[::-1]))
    for ax in range(3):   # the twelve cut edges
        u, w = (ax + 1) % 3, (ax + 2) % 3
        for su in (-1, 1):
            for sw in (-1, 1):
                t0, t1 = [0, 0, 0], [0, 0, 0]; t0[ax], t1[ax] = -1, 1; t0[u] = t1[u] = su; t0[w] = t1[w] = sw; r = (idx[(*t0, u)], idx[(*t1, u)], idx[(*t1, w)], idx[(*t0, w)]); f.append(r if su * sw > 0 else r[::-1])
    for sx in (-1, 1):
        for sy in (-1, 1):
            for sz in (-1, 1): r = tuple(idx[(sx, sy, sz, a)] for a in range(3)); f.append(r if sx * sy * sz > 0 else r[::-1])
    return _turn(_obj("b", v, f, m), at, rot)


def lathe(prof, at=(0, 0, 0), m=PLASTER, n=22, rot=(0, 0, 0), sq=(1, 1)):
    v, f, k = [], [], len(prof)
    for j in range(n):
        t = j / n * 2 * math.pi
        for r, z in prof: v.append((math.cos(t) * r * sq[0], math.sin(t) * r * sq[1], z))
    for j in range(n):
        for i in range(k - 1):
            a, b = j * k + i, (j + 1) % n * k + i; q = [a, b, b + 1, a + 1]
            if prof[i][0] < 1e-6: q = [a, b + 1, a + 1]
            elif prof[i + 1][0] < 1e-6: q = [a, b, a + 1]
            f.append(tuple(q))
    if sum(prof[i][0] * prof[(i + 1) % k][1] - prof[(i + 1) % k][0] * prof[i][1] for i in range(k)) < 0: f = [q[::-1] for q in f]   # drawn from the top down: the same shape, its outside still outside
    o = _obj("l", v, f, m, True); w = o.modifiers.new("w", "WELD"); w.merge_threshold = .0004; return _turn(o, at, rot)


def cyl(r, h, at=(0, 0, 0), m=PLASTER, rot=(0, 0, 0), top=None, n=18, bevel=.012):
    t = r if top is None else top; b = min(bevel, h * .3, max(r, t) * .3); return lathe([(0, -h / 2), (max(0, r - b), -h / 2), (r, -h / 2 + b), (t, h / 2 - b), (max(0, t - b), h / 2), (0, h / 2)] if b > .003 else [(0, -h / 2), (r, -h / 2), (t, h / 2), (0, h / 2)], at, m, n, rot)


def ball(r, at=(0, 0, 0), m=PLASTER, scale=(1, 1, 1), n=14, rot=(0, 0, 0)):
    k = max(5, n // 2); o = lathe([(math.sin(math.pi * i / k) * r if 0 < i < k else 0, -math.cos(math.pi * i / k) * r) for i in range(k + 1)], at, m, n, rot); o.scale = scale; return o


def rod(a, b, r, m=INK, n=8, top=None):
    a, b = Vector(a), Vector(b); d = b - a; o = lathe([(0, 0), (r, 0), (r if top is None else top, d.length), (0, d.length)], a, m, n); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return o


def tube(pts, r, m=INK, n=6, by=5, closed=False):
    """A line with a thickness, through its points."""
    P = [Vector(p) for p in pts]
    if len(P) > 2 and by > 1:
        q = ([P[-1]] + P + P[:2]) if closed else ([P[0]] + P + [P[-1]]); out = []
        for i in range(1, len(q) - 2):
            a, b, c, d = q[i - 1:i + 3]
            for j in range(by): t = j / by; out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        P = out if closed else out + [P[-1]]
    v, f, up = [], [], Vector((0, 0, 1)); L = len(P)
    for i, p in enumerate(P):
        t = (P[(i + 1) % L] - P[i - 1]) if closed else (P[min(i + 1, L - 1)] - P[max(i - 1, 0)]); t.normalize(); a = t.cross(up if abs(t.z) < .95 else Vector((1, 0, 0))); a.normalize(); b = t.cross(a); R = r[i * (len(r) - 1) // max(1, L - 1)] if isinstance(r, (list, tuple)) else r
        for j in range(n): w = 2 * math.pi * j / n; v.append(p + (a * math.cos(w) + b * math.sin(w)) * R)
    for i in range(L if closed else L - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; c, d = (i + 1) % L * n + (j + 1) % n, (i + 1) % L * n + j; f.append((a, b, c, d))
    if not closed: f += [tuple(range(n))[::-1], tuple(range((L - 1) * n, L * n))]
    return _obj("t", v, f, m, True)


def plate(pts, depth, at=(0, 0, 0), m=PLASTER, rot=(90, 0, 0), bevel=0):
    """A flat shape cut out, with a thickness: (x, y) turned to stand up, or rot (0,0,0) to lie."""
    from mathutils.geometry import tessellate_polygon
    P = [Vector((p[0], p[1], 0)) for p in pts]; n = len(P); area = sum(P[i].x * P[(i + 1) % n].y - P[(i + 1) % n].x * P[i].y for i in range(n))
    if area < 0: P.reverse()
    tri = tessellate_polygon([P]); v = [(p.x, p.y, depth / 2) for p in P] + [(p.x, p.y, -depth / 2) for p in P]; f = []
    for a, b, c in tri: s = (P[b] - P[a]).cross(P[c] - P[a]).z; t = (a, b, c) if s > 0 else (a, c, b); f += [t, tuple(x + n for x in t[::-1])]
    f += [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]; return _turn(_obj("p", v, f, m), at, rot)


def rrect(w, h, r=.1, k=5):
    out = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)): out += [(cx + r * math.cos(rad(a0 + 90 * i / k)), cy + r * math.sin(rad(a0 + 90 * i / k))) for i in range(k + 1)]
    return out


def group(fn, at=(0, 0, 0), turn=0, scale=1, rot=None):
    have = set(bpy.data.objects); fn(); e = bpy.data.objects.new("g", None); bpy.context.scene.collection.objects.link(e)
    for o in [x for x in bpy.data.objects if x not in have and x is not e and x.parent is None]: o.parent = e
    e.location = at; e.rotation_euler = [rad(a) for a in (rot or (0, 0, turn))]; e.scale = (scale,) * 3; return e


def ground(fn, w, d, at=(0, 0), step=.22, m="#E6D3A8", edge=None, skirt=.0):
    """Ground that isn't flat: fn(x, y) is how high it is. Sand, a hill, the sea's edge."""
    nx, ny = max(2, round(w / step)), max(2, round(d / step)); v = [(at[0] - w / 2 + w * i / nx, at[1] - d / 2 + d * j / ny, fn(at[0] - w / 2 + w * i / nx, at[1] - d / 2 + d * j / ny)) for j in range(ny + 1) for i in range(nx + 1)]; k = nx + 1
    f = [(j * k + i, j * k + i + 1, (j + 1) * k + i + 1, (j + 1) * k + i) for j in range(ny) for i in range(nx)]; return _obj("ground", v, f, m, True)


def anchor(name, pts):
    for i, p in enumerate(pts): e = bpy.data.objects.new(f"@{name}{i}", None); bpy.context.scene.collection.objects.link(e); e.location = p


def bulb(at, e=30, c="#FFC98A", r=.06):
    """A light that is only on at night, where a lamp is."""
    d = bpy.data.lights.new("bulb", "POINT"); d.energy = e; d.color = lin(c); d.shadow_soft_size = r; o = bpy.data.objects.new("bulb", d); bpy.context.scene.collection.objects.link(o); o.location = at; return o


# ------------------------------------------------------------------ what most of them share
W, D = 7.6, 6.4
def plinth(top="#EFE9DC", w=W, d=D, t=.07):
    plate(rrect(w, d, .22), .34, (0, 0, -.24), M(OAK, "base"), (0, 0, 0)); plate(rrect(w - .12, d - .12, .17), t, (0, 0, -.035), M(top), (0, 0, 0))


def foam(r, at, c="#8FB07A", seed=0, squash=1., n=3):
    """A tree's crown as models have them: a ball of foam, its surface broken."""
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=1); s = Vector((seed * 3.1, seed * 1.7, 0))
    for v in bm.verts: k = 1 + .16 * noise.noise(v.co * 2.1 + s) + .10 * noise.noise(v.co * 5.3 + s); v.co *= k * r; v.co.z *= squash
    me = bpy.data.meshes.new("foam"); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new("foam", me); bpy.context.scene.collection.objects.link(o); me.materials.append(_(c)); o.location = at
    for p in me.polygons: p.use_smooth = True
    return o


def tree(x, y, s=1., c="#8FB07A", seed=0, z=0, trunk="#8A6B4C"):
    r = random.Random(seed + int(x * 13 + y * 7)); rod((x, y, z), (x, y, z + .95 * s), .05 * s, trunk, 7, .035 * s); foam(.54 * s, (x, y, z + 1.32 * s), c, seed, .95); foam(.34 * s, (x + (.25 + r.random() * .08) * s, y - .12 * s, z + 1.05 * s), c, seed + 1, n=2); foam(.30 * s, (x - .28 * s, y - .05 * s, z + 1.12 * s), c, seed + 2, n=2)


def pine(x, y, s=1., c="#4F7A5B", z=0, snow=0, tiers=4):
    rod((x, y, z), (x, y, z + .4 * s), .05 * s, "#6B4B35", 7)
    for i in range(tiers):
        k = 1 - i / (tiers + .6); h = z + (.28 + i * .36) * s; o = lathe([(0, .0), (.46 * k * s, .02), (.40 * k * s, .08 * s), (.05 * s, .55 * s), (0, .58 * s)], (x, y, h), c, 11)
        if snow: lathe([(.34 * k * s, .15 * s), (.05 * s, .57 * s), (0, .60 * s)], (x, y, h + .01), "#F7FAFC", 11)


def palm(x, y, s=1., lean=(.35, 0), c="#5E9A5B", z=0, n=9, nuts=True):
    top = Vector((x + lean[0] * s, y + lean[1] * s, z + 2.35 * s)); tube([(x, y, z), (x + lean[0] * .25 * s, y + lean[1] * .25 * s, z + .8 * s), (x + lean[0] * .65 * s, y + lean[1] * .65 * s, z + 1.65 * s), top], [.085 * s, .065 * s, .055 * s, .05 * s], "#A98A63", 7, 4)
    for i in range(n):
        a = 2 * math.pi * i / n + .3; L = (1.05 + .18 * math.sin(i * 2.3)) * s; d = Vector((math.cos(a), math.sin(a), 0)); side = Vector((-d.y, d.x, 0)); v, f, K = [], [], 6
        for j in range(K + 1): t = j / K; p = top + d * (L * t) + Vector((0, 0, (.42 * t - .98 * t * t) * s)); w = .16 * s * math.sin(math.pi * min(1, t * .92 + .1)) ** .8 + .004; v += [p + side * w - Vector((0, 0, .06 * s * (w / .16))), p + Vector((0, 0, .03 * s)), p - side * w - Vector((0, 0, .06 * s * (w / .16)))]
        for j in range(K): q = j * 3; f += [(q, q + 1, q + 4, q + 3), (q + 1, q + 2, q + 5, q + 4)]
        o = _obj("frond", v, f, c, True); o.modifiers.new("s", "SOLIDIFY").thickness = .012
    if nuts: [ball(.075 * s, top + Vector((math.cos(a) * .1 * s, math.sin(a) * .1 * s, -.09 * s)), "#7A5638", n=9) for a in (.4, 2.4, 4.4)]


def figure(at, turn=0, h=.78, c=INK, walk=0, arm=None, skin="#D8A47F", hair=None, legs=None, kind="clay", hold=None, skirt=False, hat=None):
    """Somebody, seven heads tall, with no face. They come when the shop opens (kind crowd), but whoever works there is there from the start."""
    k = h / 1.72; m, ms, ml = M(c, kind), M(skin, kind), M(legs or c, kind)
    def f():
        for s in (-1, 1): foot = (s * .085 * k, s * walk * k - .02 * k, .05 * k); tube([(s * .075 * k, 0, .90 * k), (s * .088 * k, s * walk * .35 * k - .035 * k * bool(walk), .48 * k), foot], .062 * k, ml, 6, 2); box((.10 * k, .22 * k, .07 * k), (foot[0], foot[1] - .05 * k, .035 * k), M(INK, kind), .02 * k)
        lathe([(0, (.60 if skirt else .84) * k), ((.24 if skirt else .15) * k, (.60 if skirt else .84) * k), (.150 * k, 1.05 * k), (.168 * k, 1.27 * k), (.145 * k, 1.42 * k), (.05 * k, 1.47 * k), (.045 * k, 1.52 * k), (0, 1.52 * k)], m=m, n=12, sq=(1.12, .74)); ball(.108 * k, (0, -.012 * k, 1.62 * k), ms, (.88, 1, 1.12), 12)
        if hair: ball(.116 * k, (0, .014 * k, 1.65 * k), M(hair, kind), (.92, .98, 1.02), 12)
        if hat: hat(k)
        for s, p in zip((1, -1), arm or ((.23 * k, .03 * k - walk * .45 * k, .84 * k), (-.23 * k, .03 * k + walk * .45 * k, .84 * k))): a = Vector((s * .178 * k, 0, 1.38 * k)); p = Vector(p); tube([tuple(a), tuple((a + p) / 2 + Vector((s * .05 * k, .05 * k, 0))), tuple(p)], .045 * k, m, 6, 2); ball(.05 * k, tuple(p), ms, n=7)
        if hold: hold(k)
    return group(f, at, turn)


def awning(w, d, at, c, c2="#F7F2E7", n=9, drop=.32, hem=.13, turn=0, scallop=False):
    """Striped cloth over a front: at is the middle of its top edge."""
    def f():
        u = w / n; a = math.degrees(math.atan2(drop, d)); L = math.hypot(d, drop)
        for i in range(n): x = -w / 2 + u * (i + .5); m = c if i % 2 == 0 else c2; box((u, L, .02), (x, -d / 2, -drop / 2), m, 0, (a, 0, 0)); (plate([(-u / 2, 0), (u / 2, 0)] + [(math.cos(math.pi * j / 6) * u / 2, -hem * .55 - math.sin(math.pi * j / 6) * hem * .45) for j in range(7)], .014, (x, -d, -drop), m) if scallop else box((u, .014, hem), (x, -d, -drop - hem / 2), m, 0))
    group(f, at, turn)


def board(w, h, at, c="#17325C", edge=None, turn=0, tilt=0, t=.07, post=0):
    """The board the name goes on. Its face looks along -y, turned by turn."""
    def f():
        if edge: box((w + .09, t * .8, h + .09), (0, .012, 0), edge, .008)
        box((w, t, h), (0, 0, 0), M(c, "sign"), .006); anchor("sign", [(dx * (w / 2 - .05), -t / 2 - .010, dz * (h / 2 - .04)) for dx, dz in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
        for dx in ([-1, 1] if post else []): rod((dx * (w / 2 - .12), .03, -h / 2 - post), (dx * (w / 2 - .12), .03, h / 2), .035, "#6B4B35", 7)
    group(f, at, rot=(tilt, 0, turn))


def window(x, y, z, w, h, turn=0, frame="#F7F2E7", lit=True, bars=(1, 1), sill=True, arch=False, shutters=None, t=.05):
    """A window in a wall whose face is at y and looks along -y."""
    def f():
        pane = win() if lit else M("#8FA3B0")
        if arch: r = w / 2; plate([(-r, -h / 2), (r, -h / 2)] + [(math.cos(math.pi * i / 9) * r, h / 2 - r + math.sin(math.pi * i / 9) * r) for i in range(10)], .03, (0, -.012, 0), pane); plate([(-r - .05, -h / 2 - .03), (r + .05, -h / 2 - .03)] + [(math.cos(math.pi * i / 9) * (r + .05), h / 2 - r + math.sin(math.pi * i / 9) * (r + .05)) for i in range(10)], .02, (0, -.002, 0), frame)
        else: box((w, .03, h), (0, -.012, 0), pane, 0); [box((t, .06, h + t * 2), (s * (w / 2 + t / 2), -.02, 0), frame, .006) for s in (-1, 1)]; [box((w, .06, t), (0, -.02, s * (h / 2 + t / 2)), frame, .006) for s in (-1, 1)]
        for i in range(bars[0]): box((.022, .03, h), (w * (i + 1) / (bars[0] + 1) - w / 2, -.035, 0), frame, 0)
        for i in range(bars[1]): box((w, .03, .022), (0, -.035, h * (i + 1) / (bars[1] + 1) - h / 2), frame, 0)
        if sill: box((w + .2, .12, .04), (0, -.05, -h / 2 - t - .02), frame, .008)
        if shutters: [box((w / 2, .035, h + .04), (s * (w * .75 + t), -.03, 0), shutters, .008) for s in (-1, 1)]; [box((w / 2 - .06, .012, .016), (s * (w * .75 + t), -.052, -h / 2 + h * (i + .5) / 8), shutters, 0) for s in (-1, 1) for i in range(8)]
    group(f, (x, y, z), turn)


def pendant(x, y, z, top, c="#34363C", r=.13, e=26, bulbs=True): rod((x, y, z + .1), (x, y, top), .008, INK, 5); lathe([(.025, .14), (.04, .13), (r, .01), (r + .004, 0), (r - .012, .008), (.03, .115)], (x, y, z), c, 14); ball(.045, (x, y, z + .02), lamp(), n=9); bulbs and bulb((x, y, z - .05), e)


def string(a, b, n=9, sag=.35, c="#FFE2B0", r=.032, e=5., every=1):
    """Lights on a wire between two places."""
    a, b = Vector(a), Vector(b); P = [a.lerp(b, i / 12) - Vector((0, 0, sag * 4 * (i / 12) * (1 - i / 12))) for i in range(13)]; tube(P, .006, INK, 4, 1)
    for i in range(n):
        t = (i + .5) / n; p = a.lerp(b, t) - Vector((0, 0, sag * 4 * t * (1 - t) + .035)); ball(r, p, lamp(c if isinstance(c, str) else c[i % len(c)], e), n=7)
        if i % 3 == 1: bulb(p - Vector((0, 0, .06)), 5.5, c if isinstance(c, str) else c[i % len(c)], .05)


def pot(x, y, s=1., c="#C26B45", leaf="#6FA06A", z=0, bloom=None, seed=1):
    lathe([(0, 0), (.10 * s, 0), (.14 * s, .20 * s), (.155 * s, .20 * s), (.155 * s, .235 * s), (.12 * s, .235 * s), (.11 * s, .20 * s), (0, .20 * s)], (x, y, z), c, 12); foam(.19 * s, (x, y, z + .36 * s), leaf, seed, n=2)
    if bloom: r = random.Random(seed); [ball(.034 * s, (x + math.cos(a) * .15 * s, y + math.sin(a) * .15 * s, z + (.33 + r.random() * .18) * s), bloom, n=6) for a in [2 * math.pi * i / 9 for i in range(9)]]


def table(x, y, s=1., top="#F7F2E7", leg=INK, z=0, chairs=2, chair="#B8604A", turn=0, cup=True):
    def f():
        cyl(.27, .03, (0, 0, .52), top, n=16); rod((0, 0, 0), (0, 0, .52), .022, leg, 7); cyl(.15, .02, (0, 0, .012), leg, n=14); cup and cyl(.035, .06, (.07, -.05, .565), "#FFFFFF", n=9)
        for i in range(chairs): group(lambda: (cyl(.13, .025, (0, 0, .32), chair, n=12), [rod((dx, dy, 0), (dx * .85, dy * .85, .32), .012, leg, 5) for dx in (-.09, .09) for dy in (-.09, .09)], tube([(-.10, .10, .32), (-.10, .13, .58), (0, .14, .64), (.10, .13, .58), (.10, .10, .32)], .012, chair, 5, 3)), (math.sin(2 * math.pi * i / chairs + .5) * .44, -math.cos(2 * math.pi * i / chairs + .5) * .44, 0), math.degrees(2 * math.pi * i / chairs + .5) + 180)
    group(f, (x, y, z), turn, s)


def wall(size, at, m=PLASTER, holes=(), t=.12, turn=0, bevel=.006):
    """A wall facing -y with openings cut in it: holes are (x, z, w, h) from its lower left corner."""
    def f():
        w, h = size; xs = sorted({0, w, *[a for x, z, q, r in holes for a in (x, x + q)]}); zs = sorted({0, h, *[a for x, z, q, r in holes for a in (z, z + r)]})
        for i in range(len(xs) - 1):
            run = None
            for j in range(len(zs)):
                solid = j < len(zs) - 1 and not any(x < (xs[i] + xs[i + 1]) / 2 < x + q and z < (zs[j] + zs[j + 1]) / 2 < z + r for x, z, q, r in holes)
                if solid and run is None: run = zs[j]
                if not solid and run is not None: box((xs[i + 1] - xs[i], t, zs[j] - run), ((xs[i] + xs[i + 1]) / 2, 0, (run + zs[j]) / 2), m, 0); run = None
    group(f, at, turn)


def gable(w, d, h, at, c="#B5543C", over=.18, turn=0, t=.07, wallm=None, tiles=0, ridge=None):
    """Two slopes, ridge along x."""
    def f():
        a = math.degrees(math.atan2(h, d / 2)); L = math.hypot(d / 2 + over, h * (d / 2 + over) / (d / 2))
        for k in (-1, 1):
            box((w + over * 2, L, t), (0, k * (d / 2 + over) / 2, h - h * (d / 2 + over) / d), c, .008, (-k * a, 0, 0))
            for i in range(tiles): u = (i + .5) / tiles; box((w + over * 2 + .012, .02, t + .03), (0, k * (d / 2 + over) * u, h - h * (d / 2 + over) * u / (d / 2)), c, 0, (-k * a, 0, 0))
        box((w + over * 2, .12, .07), (0, 0, h + .04), ridge or c, .01)
        if wallm: [plate([(-d / 2, 0), (d / 2, 0), (0, h - .03)], .10, (k * (w / 2 - .05), 0, 0), wallm, (90, 0, 90)) for k in (-1, 1)]
    group(f, at, turn)


def hip(w, d, h, at, c="#5A6470", over=.22, t=.06, turn=0, flat=.0):
    """A roof with four slopes; flat is how much of its ridge is left."""
    W2, D2 = w / 2 + over, d / 2 + over; R = max(0, w / 2 - d / 2) + flat; v = [(-W2, -D2, 0), (W2, -D2, 0), (W2, D2, 0), (-W2, D2, 0), (-R, 0, h), (R, 0, h)]; f = [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (0, 3, 2, 1)]
    if R < .01: v = v[:4] + [(0, 0, h)]; f = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)]
    group(lambda: (_obj("hip", v, f, c), box((W2 * 2, D2 * 2, t), (0, 0, -t / 2), c, .01)), at, turn)


def shelf(w, at, n=8, cols=("#C2573B", "#F4B52C", "#3F9A5C", "#2E6FC4", "#F6EFE0"), seed=0, m="#8A6B4C", kind="bottle", turn=0, d=.16):
    """A shelf and what stands on it: bottles, jars, books, loaves."""
    r = random.Random(seed)
    def f():
        box((w, d, .025), (0, 0, 0), m, 0)
        for i in range(n):
            x = -w / 2 + w * (i + .5) / n; c = cols[r.randrange(len(cols))]
            if kind == "bottle": lathe([(0, .012), (.028, .012), (.028, .12), (.010, .16), (.010, .20), (0, .20)], (x, 0, 0), c, 8)
            if kind == "jar": cyl(.04, .09 + r.random() * .03, (x, 0, .06), c, n=9)
            if kind == "book": h = .15 + r.random() * .06; box((w / n * .82, d * .8, h), (x, 0, .012 + h / 2), c, 0, (0, r.random() * 8 - 4 if r.random() < .2 else 0, 0))
            if kind == "loaf": ball(.06, (x, 0, .05), c, (1.1, .8, .7), 9)
            if kind == "cheese": cyl(.065, .06, (x, 0, .045), c, n=12)
    group(f, at, turn)


# ------------------------------------------------------------------ from shapes to the page's file
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear(); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 4; s.cycles.use_denoising = False; w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True


def one():
    """Everything built, as one mesh of triangles in the world's own measures; what the page needs of each corner beside it."""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); V, F, C, K = [], [], [], []; mats, order = {}, []; n = 0
    for o in list(bpy.context.scene.objects):
        if o.type != "MESH": continue
        ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); mw = ev.matrix_world; flip = mw.determinant() < 0; m = o.data.materials[0]
        if m.name not in mats: mats[m.name] = len(order); order.append(m)
        co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3) @ np.array(mw.to_3x3()).T + np.array(mw.translation); tri = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get("vertices", tri); tri = tri.reshape(-1, 3)
        V.append(co); F.append((tri[:, ::-1] if flip else tri) + n); K.append(np.full(len(tri), mats[m.name])); n += len(co); ev.to_mesh_clear()
    return np.concatenate(V), np.concatenate(F), np.concatenate(K), order


def clean(a):
    """The grain of a light picture taken off, by the simulator's own denoiser."""
    n = a.shape[0]; q = np.ones((n, n, 4), np.float32); q[..., :3] = a; p = f"/dev/shm/dn-{os.getpid()}"; i = bpy.data.images.new("x", n, n, float_buffer=True, alpha=False); i.pixels.foreach_set(q.ravel()); i.update(); i.filepath_raw = p + "a.exr"; i.file_format = "OPEN_EXR"; i.save(); im = bpy.data.images.load(p + "a.exr")
    s = bpy.data.scenes.new("dn"); g = bpy.data.node_groups.new("c", "CompositorNodeTree"); s.compositing_node_group = g; s.render.use_compositing = True; x = g.nodes.new("CompositorNodeImage"); x.image = im; d = g.nodes.new("CompositorNodeDenoise"); o = g.nodes.new("NodeGroupOutput"); g.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor"); g.links.new(x.outputs[0], d.inputs[0]); g.links.new(d.outputs[0], o.inputs[0])
    c = bpy.data.objects.new("c", bpy.data.cameras.new("c")); s.collection.objects.link(c); s.camera = c; s.render.engine = "CYCLES"; s.cycles.samples = 1; s.render.resolution_x = s.render.resolution_y = n; s.render.image_settings.file_format = "OPEN_EXR"; s.render.image_settings.color_depth = "16"; s.render.filepath = p + "b.exr"; bpy.ops.render.render(scene="dn", write_still=True)
    r = bpy.data.images.load(p + "b.exr"); b = np.empty(n * n * 4, np.float32); r.pixels.foreach_get(b); [os.remove(p + k) for k in ("a.exr", "b.exr")]; bpy.data.scenes.remove(s); return b.reshape(n, n, 4)[..., :3]


def bake(name, out, size=1024, spp=48, day=True, look=False):
    t0 = time.time(); V, F, K, order = one(); bulbs = [(o.location.copy(), o.data.energy, tuple(o.data.color), o.data.shadow_soft_size) for o in bpy.context.scene.objects if o.type == "LIGHT" and o.name.startswith("bulb")]
    bpy.context.view_layer.update(); bulbs = [(o.matrix_world.translation.copy(), o.data.energy, tuple(o.data.color), o.data.shadow_soft_size) for o in bpy.context.scene.objects if o.type == "LIGHT" and o.name.startswith("bulb")]
    marks = {}
    for o in bpy.context.scene.objects:
        if o.type == "EMPTY" and o.name.startswith("@"): marks[o.name[1:]] = [round(v, 4) for v in o.matrix_world.translation]
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    me = bpy.data.meshes.new("all"); me.from_pydata(V.tolist(), [], F.tolist()); o = bpy.data.objects.new("all", me); s = bpy.context.scene; s.collection.objects.link(o); [me.materials.append(m) for m in order]; me.polygons.foreach_set("material_index", K.astype(np.int32)); me.update()
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=.0002) if False else None
    bpy.ops.uv.smart_project(angle_limit=rad(58), island_margin=1.6 / size, area_weight=.2, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode="OBJECT"); t1 = time.time()
    dg = bpy.context.evaluated_depsgraph_get(); eyes = [Vector((math.sin(rad(yw)) * math.cos(rad(pt)), -math.cos(rad(yw)) * math.cos(rad(pt)), math.sin(rad(pt)))) for yw in (-44, -29, -12) for pt in (12, 22)]
    seen = [sum(not s.ray_cast(dg, at + e * .16, e, distance=40)[0] for e in eyes) / len(eyes) for at, *_ in bulbs]
    img = bpy.data.images.new("lm", size, size, float_buffer=True, alpha=False)
    for m in order:
        nt = m.node_tree; t = nt.nodes.new("ShaderNodeTexImage"); t.image = img; nt.nodes.active = t
    s.render.bake.use_pass_direct = s.render.bake.use_pass_indirect = True; s.render.bake.use_pass_color = False; s.render.bake.margin = 4; bg = s.world.node_tree.nodes["Background"]; got = {}
    def light(kind, at, e, sz, col):
        l = bpy.data.lights.new("l", kind); l.energy = e; l.color = col
        if kind == "SUN": l.angle = rad(sz)
        elif kind == "AREA": l.size = sz
        else: l.shadow_soft_size = sz
        q = bpy.data.objects.new("l", l); s.collection.objects.link(q); q.location = at; q.rotation_euler = (Vector((0, 0, 1)) - Vector(at)).to_track_quat("-Z", "Y").to_euler() if kind != "POINT" else (0, 0, 0); return q
    for when in ("day", "night"):
        [bpy.data.objects.remove(q) for q in list(s.objects) if q.type == "LIGHT"]
        if when == "day": bg.inputs["Color"].default_value = (.80, .88, 1, 1); bg.inputs["Strength"].default_value = .62; light("SUN", (-6.4, -6.2, 7.6), 2.5, 3.5, (1, .93, .83)); light("AREA", (12, -9, 7), 420, 9, (.92, .96, 1))
        else:
            bg.inputs["Color"].default_value = (.17, .25, .55, 1); bg.inputs["Strength"].default_value = .30; light("SUN", (5.5, -4.5, 8), .34, 6, (.52, .66, 1)); [light("POINT", at, e, r, c) for at, e, c, r in bulbs]
            for m in order:
                if m["kind"] == "win": b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Emission Color"].default_value = (*lin(m["glow"]), 1); b.inputs["Emission Strength"].default_value = m["e"]
        s.cycles.samples = spp if when == "day" else spp * 2; bpy.ops.object.bake(type="DIFFUSE"); a = np.empty(size * size * 4, np.float32); img.pixels.foreach_get(a); got[when] = a.reshape(size, size, 4)[..., :3].copy()
    got = {k: clean(v) for k, v in got.items()}; t2 = time.time(); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get("uv", uv); uv = uv.reshape(-1, 2); li = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", li)
    tri = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get("loop_start", tri); pm = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get("material_index", pm)
    np.savez_compressed(f"{out}/{name}.npz", V=np.array([v.co for v in me.vertices], np.float32), uv=uv, li=li, ls=tri, pm=pm, day=got["day"].astype(np.float16), night=got["night"].astype(np.float16), cols=np.array([[*lin(m["c"]), KINDS[m["kind"]]] for m in order], np.float32), glow=np.array([[*lin(m["glow"]), m["e"]] for m in order], np.float32), marks=json.dumps(marks), bulbs=np.array([[*at, *c, e * (.25 + .75 * v)] for (at, e, c, r), v in zip(bulbs, seen) if v > .3] or np.zeros((0, 7)), np.float32))
    print(name, "tris", len(me.polygons), "verts", len(me.vertices), "build+uv", round(t1 - t0, 1), "bake", round(t2 - t1, 1), flush=True)
