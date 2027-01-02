"""The ones who wait outside before a store opens (src/site/line.ts): ten small animals, each photographed twice in the light of
the front they stand before (plan.sh, shop-shut): in line, looking to the door, and turned round to wave.

   python3 line.py <folder with dikhololo_night_1k.hdr> <out folder> [--draft] [name ...]     then --sheet makes site/media/plan/line.webp

They are modeled here, out of soft shapes that run into each other, and are nobody's characters. Metres: x right, y up, z to the
street; the camera is the one front.ts works from, 14 metres off, so a picture of one can stand anywhere along the front."""
import math, os, sys, numpy as np
arg = [a for a in sys.argv[1:] if not a.startswith("--")]; folder, out = arg[:2]; want = arg[2:]; draft = "--draft" in sys.argv; os.makedirs(out, exist_ok=True)
HIGH = 1600 * (1 if draft else 2); F = 800 / math.tan(math.radians(19.1)); M = F / (14 - 1.15) * HIGH / 1600   # pixels a metre, where they stand
CW, CH, DROP = 1.06, 1.74, .15   # a cell, in metres, and how much of it is pavement

lin = lambda s: np.array([(int(s[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)], np.float32)
norm = lambda q: np.sqrt(np.einsum("...i,...i->...", q, q))
def ell(c, r, tip=(0, 0, 0)):
    c, r = np.array(c, np.float32), np.array(r, np.float32); a, b, g = (math.radians(t) for t in tip)
    Rx = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); Ry = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]]); Rz = np.array([[math.cos(g), -math.sin(g), 0], [math.sin(g), math.cos(g), 0], [0, 0, 1]]); R = (Rz @ Ry @ Rx).astype(np.float32)
    def f(p): q = (p - c) @ R; k0 = norm(q / r); return k0 * (k0 - 1) / np.maximum(norm(q / (r * r)), 1e-5)
    return f
def cap(a, b, r1, r2=None):
    a, b = np.array(a, np.float32), np.array(b, np.float32); r2 = r1 if r2 is None else r2; d = b - a; L = float(d @ d)
    def f(p): h = np.clip(((p - a) @ d) / L, 0, 1); return norm(p - a - h[..., None] * d) - (r1 + (r2 - r1) * h)
    return f
def ring(c, R, r, squash=1.0, lean=0.0):
    c = np.array(c, np.float32)
    def f(p): q = p - c; y = q[..., 1] - lean * q[..., 2]; return np.sqrt((np.hypot(q[..., 0], q[..., 2]) - R) ** 2 + (y * squash) ** 2) - r
    return f
both = lambda make, *c: [make(s, *c) for s in (-1, 1)]

class One:
    def __init__(s): s.parts, s.paint, s.eyes, s.dark = [], [], [], []
    def add(s, f, color, k=.02, worn=False): s.parts.append((f, lin(color), k, worn)); return s
    def on(s, f, color, soft=.004): s.paint.append((f, lin(color), soft)); return s
    def eye(s, x, y, z, r=(.021, .030, .016)): s.eyes += [((-x, y, z), r), ((x, y, z), r)]; return s

def body(a, fur, coat=None, hello=False, belly=None, legs=None, wide=1.0, hands=None, arms=True, head=(.262, .228, .225), hy=.93):
    """What they all have: feet, legs, a pear of a body that a coat can go over, arms, and a head a good third of the whole."""
    legs = legs or fur; hands = hands or fur; top = coat or fur
    for s in (-1, 1): a.add(cap((s * .098, .075, 0), (s * .095, .30, 0), .066, .072), legs, .03).add(ell((s * .105, .047, .042), (.074, .047, .112)), legs, .03)
    a.add(ell((0, .45, 0), (.222 * wide, .25, .192 * wide)), top, .035).add(ell((0, .60, 0), (.165 * wide, .17, .15 * wide)), top, .05)
    if coat: a.add(ring((0, .315, 0), .168 * wide, .034, 1.1), coat, .03)
    if belly: a.on(ell((0, .46, .21), (.145 * wide, .19, .12)), belly)
    if arms:
        up = hello
        a.add(cap((-.165, .655, 0), (-.262, .40, .045), .058, .05), top, .03).add(ell((-.268, .372, .05), (.05, .055, .052)), hands, .012)
        if up: a.add(cap((.165, .655, .01), (.372, .80, .07), .058, .048), top, .03).add(ell((.400, .832, .08), (.055, .062, .052)), hands, .012)
        else: a.add(cap((.165, .655, 0), (.262, .40, .045), .058, .05), top, .03).add(ell((.268, .372, .05), (.05, .055, .052)), hands, .012)
    a.add(ell((0, hy, .005), head), fur, .035)
    return a
def face(a, y=.95, x=.098, z=.212, snout=None, sy=.885, sr=(.098, .07, .075), nose="#2A2320", nr=(.034, .024, .022), nz=None, cheeks=None):
    if snout: a.add(ell((0, sy, .19), sr), snout, .02)
    a.eye(x, y, z); nz = (.19 + sr[2] if snout else .228) if nz is None else nz
    if nose: a.dark.append(((0, sy + sr[1] * .52, nz - .006), nr, nose))
    if cheeks: [a.on(ell((s * .165, .885, .17), (.042, .03, .06)), cheeks, .014) for s in (-1, 1)]
def scarf(a, c, side=1): a.add(ring((0, .715, .0), .142, .047, .92), c, .012, True).add(cap((side * .085, .70, .135), (side * .105, .50, .205), .036, .047), c, .014, True)
def beanie(a, c, rim, y=1.0, bob=True):
    a.add(ell((0, y + .028, -.012), (.236, .185, .207)), c, .006, True).add(ring((0, y + .035, -.006), .214, .036, 1.0, .05), rim, .006, True)
    if bob: a.add(ell((0, y + .228, -.012), (.052, .05, .052)), rim, .008, True)
def ears_round(a, c, inner, x=.185, y=1.115, r=.082, z=-.02):
    for s in (-1, 1): a.add(ell((s * x, y, z), (r, r, r * .62)), c, .022).on(ell((s * x, y, z + r * .62), (r * .58, r * .58, r * .42)), inner)
def ears_point(a, c, inner, x=.155, y=1.09, tall=.16, out_=.05, tip=None):
    for s in (-1, 1):
        a.add(cap((s * x, y, -.01), (s * (x + out_), y + tall, -.015), .072, .013), c, .022).on(cap((s * (x + .004), y + .035, .06), (s * (x + out_), y + tall * .80, .034), .036, .008), inner)
        if tip: a.on(ell((s * (x + out_), y + tall, -.015), (.06, .062, .06)), tip, .008)

def bear(h):
    a = body(One(), "#9B6440", belly="#D9B084", hello=h); ears_round(a, "#9B6440", "#D9B084"); face(a, snout="#E3C29A"); scarf(a, "#D4502F"); a.add(ell((0, .36, -.20), (.05, .05, .05)), "#9B6440"); return a
def rabbit(h):
    a = body(One(), "#B98F6E", coat="#8878B8", belly=None, hello=h); face(a, snout="#F3E4D2", sr=(.084, .056, .055), nose="#8A4F4A", nr=(.022, .016, .016))
    a.add(cap((-.085, 1.10, -.02), (-.118, 1.37, -.035), .054, .046), "#B98F6E", .02).on(cap((-.087, 1.15, .035), (-.118, 1.36, .018), .026, .024), "#E9C3AE")
    a.add(cap((.085, 1.10, -.02), (.125, 1.285, -.03), .054, .052), "#B98F6E", .02).add(cap((.125, 1.285, -.03), (.262, 1.215, .045), .052, .044), "#B98F6E", .012)   # one ear up, one over
    for y in (.60, .48, .36): a.dark.append(((0, y, .158 + (.60 - y) * .17), (.015, .015, .010), "#F4EBD8"))
    a.add(ring((0, .728, .0), .136, .042, .9), "#F4EBD8", .01, True).add(ell((0, .34, -.205), (.06, .06, .05)), "#F3E4D2"); return a
def cat(h):
    a = body(One(), "#EBA23E", coat="#2C6249", hello=h); ears_point(a, "#EBA23E", "#F6C9A8"); face(a, snout="#FCF1DD", sr=(.082, .052, .05), nose="#C96A64", nr=(.02, .015, .014))
    for x in (-.062, 0, .062): a.on(cap((x, 1.165, .10), (x * .8, 1.055, .24), .017, .010), "#C27621")
    a.add(cap((.05, .34, -.17), (.20, .36, -.30), .036), "#EBA23E", .02).add(cap((.20, .36, -.30), (.27, .58, -.30), .036, .033), "#EBA23E", .02); a.add(ring((0, .728, .004), .128, .034, .9), "#3A7A5C", .008); return a
def fox(h):
    a = body(One(), "#DF6B2B", belly="#FBEBD8", legs="#3A2A26", hands="#3A2A26", hello=h); ears_point(a, "#DF6B2B", "#FBEBD8", tall=.19, tip="#3A2A26")
    a.on(ell((0, .80, .17), (.235, .125, .20)), "#FFF6EA"); face(a, snout="#FFF6EA", sy=.875, sr=(.062, .046, .105), nr=(.026, .021, .02)); scarf(a, "#24415F", -1)
    a.add(cap((-.04, .32, -.18), (-.27, .46, -.30), .055, .088), "#DF6B2B", .03).add(cap((-.27, .46, -.30), (-.33, .66, -.27), .088, .03), "#DF6B2B", .03).on(ell((-.335, .655, -.27), (.10, .10, .10)), "#FFF6EA", .012); return a
def frog(h):
    a = body(One(), "#57B45C", coat="#F2C14B", hello=h, head=(.272, .195, .23), hy=.915)
    a.on(ell((0, .79, .15), (.25, .105, .22)), "#D9E7A0", .01)
    for s in (-1, 1): a.add(ell((s * .135, 1.085, .04), (.086, .086, .082)), "#57B45C", .022); a.dark.append(((s * .137, 1.092, .088), (.058, .060, .045), "#FFFDF3")); a.dark.append(((s * .139, 1.094, .122), (.030, .034, .018), "#17130F"))
    a.on(cap((-.13, .895, .25), (0, .868, .25), .0085), "#2E6B3A", .003).on(cap((0, .868, .25), (.13, .895, .25), .0085), "#2E6B3A", .003)
    a.add(ring((0, .735, -.01), .138, .04, .85), "#E3A92F", .01)
    for y in (.58, .46): a.dark.append(((0, y, .160 + (.58 - y) * .2), (.017, .017, .010), "#8A5E16"))
    return a
def penguin(h):
    a = One(); ink, white = "#2C3350", "#F7F4EE"
    for s in (-1, 1): a.add(ell((s * .105, .038, .07), (.08, .038, .12)), "#EE8A2C", .01)
    a.add(ell((0, .42, 0), (.262, .385, .235)), ink, .04).add(ell((0, .86, 0), (.232, .235, .212)), ink, .09)
    a.on(ell((0, .39, .20), (.195, .30, .16)), white, .006); [a.on(ell((s * .083, .862, .19), (.098, .115, .11)), white, .006) for s in (-1, 1)]
    a.add(cap((-.225, .66, 0), (-.325, .36, .03), .046, .03), ink, .03); a.add(cap((.225, .66, 0), (.425, .84, .05), .046, .03) if h else cap((.225, .66, 0), (.325, .36, .03), .046, .03), ink, .03)
    a.eye(.083, .90, .192); a.add(cap((0, .845, .195), (0, .832, .268), .040, .012), "#EE8A2C", .006); beanie(a, "#D4502F", "#F4EBD8", .955); return a
def panda(h):
    a = body(One(), "#F6F3EC", legs="#2B2B31", hands="#2B2B31", hello=h); ears_round(a, "#2B2B31", "#3B3B43")
    a.on(ell((0, .655, 0), (.40, .088, .40)), "#2B2B31", .006); [a.on(cap((s * .17, .64, 0), (s * .45, .30 if not (h and s > 0) else .95, .08), .10), "#2B2B31", .006) for s in (-1, 1)]
    for s in (-1, 1): a.on(ell((s * .106, .94, .20), (.052, .066, .09), (0, 0, s * 24)), "#2B2B31", .004)
    face(a, snout="#FFFDF8", sr=(.075, .05, .05), nr=(.027, .019, .018)); a.eyes = [(c, (.015, .018, .012)) for c, _ in a.eyes]; a.shine = True; scarf(a, "#2F9C8F"); return a
def koala(h):
    a = body(One(), "#98A2B3", coat="#C9643F", hello=h)
    for s in (-1, 1): a.add(ell((s * .262, 1.055, -.02), (.122, .118, .07)), "#98A2B3", .022).on(ell((s * .266, 1.052, .05), (.078, .074, .05)), "#E9DDE0")
    a.eye(.108, .965, .20); a.dark.append(((0, .915, .222), (.044, .064, .034), "#3A3A46")); a.add(ring((0, .728, .0), .134, .04, .9), "#F4EBD8", .01); return a
def pig(h):
    a = body(One(), "#F2A3AE", coat="#3B6AA0", hello=h)
    for s in (-1, 1): a.add(cap((s * .15, 1.10, .02), (s * .215, 1.155, .085), .062, .02), "#EC8F9D", .018)
    a.add(ell((0, .895, .215), (.078, .058, .05)), "#E88696", .012); [a.dark.append(((s * .026, .898, .262), (.011, .017, .008), "#9C4A5A")) for s in (-1, 1)]; a.eye(.115, .965, .20); [a.on(ell((s * .175, .875, .16), (.044, .03, .06)), "#F47F90", .016) for s in (-1, 1)]
    a.on(ell((0, .66, 0), (.5, .075, .5)), "#F4EBD8", .005); [a.on(cap((s * .09, .55, .3), (s * .10, .74, .1), .024), "#3B6AA0", .004) for s in (-1, 1)]; [a.dark.append(((s * .088, .59, .163), (.016, .016, .010), "#F2C14B")) for s in (-1, 1)]; return a
def chick(h):
    a = One(); y = "#F6C843"
    for s in (-1, 1): a.add(ell((s * .085, .03, .06), (.07, .03, .10)), "#EE8A2C", .01).add(cap((s * .085, .04, .01), (s * .085, .16, 0), .024), "#EE8A2C", .01)
    a.add(ell((0, .34, 0), (.235, .225, .215)), y, .04).add(ell((0, .68, .01), (.225, .205, .205)), y, .05); a.add(cap((-.205, .42, .01), (-.300, .27, .03), .06, .035), "#EDB52E", .025); a.add(cap((.205, .42, .01), (.345, .585, .06), .06, .035) if h else cap((.205, .42, .01), (.300, .27, .03), .06, .035), "#EDB52E", .025)
    for x, t in ((-.035, -.06), (0, 0), (.04, .07)): a.add(cap((x, .865, 0), (x + t, .965, -.01), .022, .010), y, .015)
    a.eye(.092, .71, .190); a.add(cap((0, .665, .20), (0, .655, .258), .034, .010), "#EE8A2C", .006); [a.on(ell((s * .15, .645, .16), (.036, .026, .06)), "#F2995B", .016) for s in (-1, 1)]; a.add(ring((0, .505, .0), .158, .042, .95), "#B8432F", .010, True).add(cap((-.10, .49, .14), (-.125, .34, .215), .032, .040), "#B8432F", .012, True); return a
ALL = [bear, rabbit, cat, fox, frog, penguin, panda, koala, pig, chick]

def mesh(a, step):
    from skimage.measure import marching_cubes
    lo, hi = np.array([-.62, -.03, -.46]), np.array([.62, 1.56, .46]); n = np.ceil((hi - lo) / step).astype(int); ax = [lo[i] + step * np.arange(n[i]) for i in range(3)]; d = None; slabs = []
    for x in np.array_split(ax[0], 6):   # a slab at a time, so it fits in little memory
        p = np.stack(np.meshgrid(x, ax[1], ax[2], indexing="ij"), -1).astype(np.float32); d = None
        for f, _, k, _ in a.parts: q = f(p); h = np.clip(.5 + .5 * (d - q) / k, 0, 1) if d is not None else None; d = q if d is None else d * (1 - h) + q * h - k * h * (1 - h)
        slabs.append(d.astype(np.float32))
    v, t, _, _ = marching_cubes(np.concatenate(slabs), 0, spacing=(step,) * 3); v = (v + lo).astype(np.float32)
    ds = np.stack([f(v) for f, *_ in a.parts], 1); w = np.exp(-(ds - ds.min(1, keepdims=True)) / .0035); col = (w @ np.stack([c for _, c, *_ in a.parts])) / w.sum(1, keepdims=True); bare = 1 - (w @ np.array([float(q[3]) for q in a.parts], np.float32)) / w.sum(1)
    for f, c, soft in a.paint: m = np.clip(.5 - f(v) / (2 * soft), 0, 1); m = (m * m * (3 - 2 * m) * bare)[:, None]; col = col * (1 - m) + c * m
    return v, t, col

def shoot(a, name, yaw):
    import bpy; from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = "CYCLES"; cy = sc.cycles; P = lambda p: (float(p[0]), -float(p[2]), float(p[1]))
    c_, s_ = math.cos(math.radians(yaw)), math.sin(math.radians(yaw)); AT = (0, 0, 1.15); place = lambda p: (p[..., 0] * c_ + p[..., 2] * s_ + AT[0], p[..., 1], -p[..., 0] * s_ + p[..., 2] * c_ + AT[2])
    def paint(title, base=None, rough=.6, attr=False, coat=0.0, soft=.0):
        m = bpy.data.materials.new(title); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat; b.inputs["Sheen Weight"].default_value = .25 if attr else 0; b.inputs["Sheen Roughness"].default_value = .5
        if soft: b.inputs["Subsurface Weight"].default_value = soft; b.inputs["Subsurface Radius"].default_value = (.03, .018, .012); b.inputs["Subsurface Scale"].default_value = 1.0
        if attr: q = m.node_tree.nodes.new("ShaderNodeAttribute"); q.attribute_name = "col"; m.node_tree.links.new(q.outputs[0], b.inputs["Base Color"])
        else: b.inputs["Base Color"].default_value = (*[float(x) for x in base], 1)
        return m
    v, t, col = mesh(a, .009 if draft else .0052); x, y, z = place(v); m = bpy.data.meshes.new("one"); m.from_pydata(np.stack([x, -z, y], 1).tolist(), [], t[:, ::-1].tolist()); m.polygons.foreach_set("use_smooth", np.ones(len(t), bool)); q = m.color_attributes.new("col", "FLOAT_COLOR", "POINT"); q.data.foreach_set("color", np.concatenate([col, np.ones((len(col), 1))], 1).astype(np.float32).ravel()); m.materials.append(paint("fur", rough=.66, attr=True, soft=.10)); o = bpy.data.objects.new("one", m); sc.collection.objects.link(o)
    def bead(c, r, color, rough, coat):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=1); b = bpy.context.object; X, Y, Z = place(np.array(c, np.float32)); b.location = (float(X), -float(Z), float(Y)); b.scale = (r[0], r[2], r[1]); b.rotation_euler = (0, 0, math.radians(yaw)); bpy.ops.object.shade_smooth(); b.data.materials.append(paint("bead", lin(color), rough, coat=coat))
    for c, r in a.eyes: bead(c, r, "#F4F1EA" if getattr(a, "shine", False) else "#15110E", .16, 1.0)
    for c, r, color in a.dark: bead(c, r, color, .34, .5)
    def slab(corners, color, catch=False, seen=True, glow=None):
        m = bpy.data.meshes.new("s"); m.from_pydata([P(p) for p in corners], [], [(0, 1, 2, 3)]); mt = paint("slab", color, .8)
        if glow: mt.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (*glow[0], 1); mt.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = glow[1]
        m.materials.append(mt); o = bpy.data.objects.new("s", m); sc.collection.objects.link(o); o.is_shadow_catcher = catch; o.visible_camera = seen; return o
    slab([(-9, 0, .5), (9, 0, .5), (9, 0, 12), (-9, 0, 12)], (.20, .22, .25), catch=True)
    slab([(-9, 0, -.3), (9, 0, -.3), (9, 9, -.3), (-9, 9, -.3)], (.22, .27, .34), seen=False); slab([(-3, .4, -.13), (3, .4, -.13), (3, 2.88, -.13), (-3, 2.88, -.13)], (.7, .6, .5), seen=False, glow=((1.0, .56, .30), 3.6))
    W = bpy.data.worlds.new("w"); sc.world = W; W.use_nodes = True; T = W.node_tree; env = T.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(os.path.join(os.path.abspath(folder), "dikhololo_night_1k.hdr")); tc = T.nodes.new("ShaderNodeTexCoord"); mp = T.nodes.new("ShaderNodeMapping"); mp.inputs[2].default_value = (0, 0, math.radians(40)); T.links.new(tc.outputs[0], mp.inputs[0]); T.links.new(mp.outputs[0], env.inputs[0]); T.links.new(env.outputs[0], T.nodes["Background"].inputs[0]); T.nodes["Background"].inputs[1].default_value = 6.5
    def lamp(at, size, watts, color): d = bpy.data.lights.new("l", "AREA"); d.size = size; d.energy = watts; d.color = color; o = bpy.data.objects.new("l", d); sc.collection.objects.link(o); o.location = P(at); o.rotation_euler = (Vector(P((0, .7, 1.15))) - Vector(P(at))).to_track_quat("-Z", "Y").to_euler()
    lamp((-3.4, 4.6, 7.0), 2.6, 400, (1.0, .86, .70))
    cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", cam); sc.collection.objects.link(o); sc.camera = o; o.location = P((0, 1.62, 14)); o.rotation_euler = (math.pi / 2, 0, 0); cam.sensor_fit = "VERTICAL"; cam.angle_y = 2 * math.atan(CH / 2 / 12.85); cam.shift_y = ((CH / 2 - DROP) - 1.62) / CH; w, h = round(CW * M), round(CH * M)
    r = sc.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.film_transparent = True; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; cy.device = "CPU"; cy.samples = 24 if draft else 128; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 6; cy.use_light_tree = True
    vs = sc.view_settings; vs.view_transform = "AgX"; vs.look = "AgX - High Contrast"; vs.exposure = .55; vs.use_white_balance = True; vs.white_balance_temperature = 3900; vs.white_balance_tint = 6; r.filepath = os.path.join(os.path.abspath(out), name + ".png"); bpy.ops.render.render(write_still=True)

def rich(im):
    """The film takes color out of whatever is bright; put back, and a little more, as a toy has."""
    from PIL import Image, ImageEnhance
    a = im.getchannel("A").point(lambda v: max(0, round((v - 9) * 255 / 246))); c = ImageEnhance.Color(im.convert("RGB")).enhance(1.42); c.putalpha(a); return c
if "--sheet" in sys.argv:
    from PIL import Image
    w, h = 380, 624; s = Image.new("RGBA", (w * len(ALL), h * 2))
    for i, f in enumerate(ALL):
        for j, pose in enumerate(("line", "hello")): s.paste(rich(Image.open(os.path.join(out, f"{f.__name__}-{pose}.png")).convert("RGBA")).resize((w, h), Image.LANCZOS), (i * w, j * h))
    s.save("site/media/plan/line.webp", quality=74, alpha_quality=80, method=6); print(s.size, os.path.getsize("site/media/plan/line.webp"))
else:
    for f in ALL:
        if want and f.__name__ not in want: continue
        for pose, yaw in (("line", 52), ("hello", -7)):
            p = os.path.join(out, f"{f.__name__}-{pose}.png")
            if draft or want or not os.path.exists(p): shoot(f(pose == "hello"), f"{f.__name__}-{pose}", yaw); print(p, flush=True)
