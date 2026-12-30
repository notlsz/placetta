"""Odelia on skis, for the snow on the landing (site/snow.js): every pose she takes on a run, photographed once by a light
simulator (Blender's Cycles, as a Python module) and packed into one picture. Run: python3 ski.py <out folder> [pose ...]"""
import bpy, math, sys, os
from mathutils import Vector, Euler
D = math.radians
OUT = sys.argv[1]; ONLY = sys.argv[2:]
CELL, UNITS, SAMPLES = int(os.environ.get("CELL", 320)), 3.9, int(os.environ.get("SAMPLES", 64))

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = "CYCLES"; C = S.cycles
C.samples = SAMPLES; C.use_denoising = True; C.max_bounces = 6; C.device = "CPU"; C.use_adaptive_sampling = True
S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = CELL; S.render.resolution_percentage = 100
S.view_settings.view_transform = "Standard"; S.view_settings.look = "None"
S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA"

def lin(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def mat(name, col, rough=.55, sheen=0, bump=0, scale=30, coat=0, sub=0, metal=0, col2=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(col); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if sheen: b.inputs["Sheen Weight"].default_value = sheen; b.inputs["Sheen Roughness"].default_value = .4; b.inputs["Sheen Tint"].default_value = [1, 1, 1, 1]
    if coat: b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .12
    if sub: b.inputs["Subsurface Weight"].default_value = sub; b.inputs["Subsurface Radius"].default_value = (.18, .2, .24); b.inputs["Subsurface Scale"].default_value = .35
    if bump:
        t = n.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = 6; k = n.new("ShaderNodeBump"); k.inputs["Strength"].default_value = bump; k.inputs["Distance"].default_value = .03
        l.new(t.outputs["Fac"], k.inputs["Height"]); l.new(k.outputs["Normal"], b.inputs["Normal"])
        r = n.new("ShaderNodeMix"); r.data_type = "RGBA"; r.inputs["A"].default_value = lin(col2 or col); r.inputs["B"].default_value = lin(col); l.new(t.outputs["Fac"], r.inputs["Factor"]); l.new(r.outputs["Result"], b.inputs["Base Color"])
    return m
CLOUD = mat("cloud", "#B9D9F0", .9, .55, .22, 58, col2="#9CC5E4"); NAVY = mat("navy", "#10254C", .18, coat=.6); PINK = mat("pink", "#F2A3CF", .8, .3)
RED = mat("red", "#96203B", .85, .55, .25, 60, col2="#78162E"); CREAM = mat("cream", "#FFF8EA", .95, .7, .6, 34, col2="#F0E4CC"); SKI = mat("ski", "#1E49B8", .22, coat=.8); STRIPE = mat("stripe", "#F6F1E6", .3, coat=.5)
BOOT = mat("boot", "#23324F", .45, coat=.3); STEEL = mat("steel", "#C9D3DE", .3, metal=.7); DARK = mat("dark", "#1B2536", .4); TONGUE = mat("tongue", "#F28C9E", .5)

def link(o, m=None, parent=None):
    if o.name not in S.collection.objects: S.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if parent: o.parent = parent
    return o
def empty(name, parent=None, at=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); S.collection.objects.link(e); e.parent = parent; e.location = at; return e
def ball(r, at, m, parent, scale=(1, 1, 1), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=(0, 0, 0)); o = bpy.context.object; bpy.ops.object.shade_smooth()
    o.data.materials.append(m); o.parent = parent; o.location = at; o.scale = scale; return o
def tube(pts, r, m, parent, taper=None, cyclic=False):
    c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 8; c.resolution_u = 16; c.use_fill_caps = True
    s = c.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = cyclic
    for i, (p, q) in enumerate(zip(s.bezier_points, pts)): p.co = q; p.handle_left_type = p.handle_right_type = "AUTO"; p.radius = taper[i] if taper else 1
    o = bpy.data.objects.new("t", c); return link(o, m, parent)
def blob(parts, m, parent, voxel=.028, smooth=10):
    objs = []
    for (x, y, z, r, sy) in parts: bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=(x, y, z)); o = bpy.context.object; o.scale = (1, sy, 1); objs.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.object.join(); o = bpy.context.object
    a = o.modifiers.new("r", "REMESH"); a.mode = "VOXEL"; a.voxel_size = voxel; b = o.modifiers.new("s", "SMOOTH"); b.factor = .6; b.iterations = smooth
    for q in ("r", "s"): bpy.ops.object.modifier_apply(modifier=q)
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.parent = parent; return o

# ---- her: heading is +X, the camera looks along +Y. She is built facing the camera (-Y) and turned to her heading.
root = empty("root")                # the point on the snow under her: flips and leans turn about it or about her middle
flip = empty("flip", root, (0, 0, 1.12)); base = empty("base", flip, (0, 0, -1.12))
skis = empty("skis", base); body = empty("body", base, (0, 0, .42))
def ski(side):
    e = empty("ski" + str(side), skis, (0, side * .30, 0)); w, n, L = .125, 40, 2.75
    vs, fs = [], []
    for i in range(n + 1):
        u = i / n; x = -1.22 + L * u; tip = max(0, (u - .80) / .20); tail = max(0, (.06 - u) / .06); z = .035 + .42 * tip ** 2.1 + .05 * tail; ww = w * (1 - .55 * tip ** 3) * (1 - .12 * math.sin(math.pi * u)); th = .036 * (1 - .4 * tip)
        vs += [(x, -ww, z - th), (x, ww, z - th), (x, ww, z + th), (x, -ww, z + th)]
        if i: a = 4 * (i - 1); b = 4 * i; fs += [(a + j, a + (j + 1) % 4, b + (j + 1) % 4, b + j) for j in range(4)]
    fs += [(3, 2, 1, 0), tuple(4 * n + j for j in range(4))]
    me = bpy.data.meshes.new("ski"); me.from_pydata(vs, [], fs); me.update(); o = link(bpy.data.objects.new("ski", me), SKI, e); b = o.modifiers.new("b", "BEVEL"); b.width = .02; b.segments = 3; me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    for x0, x1 in ((.55, .80), (.90, .98)):
        me2 = bpy.data.meshes.new("st"); me2.from_pydata([(x0, -w * .96, .0745), (x1, -w * .96, .0745), (x1, w * .96, .0745), (x0, w * .96, .0745)], [], [(0, 1, 2, 3)]); link(bpy.data.objects.new("st", me2), STRIPE, e)
    ball(.15, (.05, 0, .17), RED, e, (1.45, .8, .72)); ball(.125, (-.03, 0, .30), RED, e, (1, .92, 1.25)); return e
SK = [ski(-1), ski(1)]

turn = empty("turn", body)          # turned to her heading
cloud = blob([(-.13, 0, 1.02, .54, .92), (.40, 0, .88, .45, .92), (-.56, 0, .50, .37, .95), (0, 0, .42, .43, 1.0), (.56, 0, .47, .36, .95), (0, 0, .66, .56, .86)], CLOUD, turn)
face = empty("face", turn)
def front(x, z):                     # the cloud's surface towards her front, found by a ray
    ok, p, nrm, _ = cloud.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0))); return p.y if ok else -.5
EY = []
for x in (-.235, .285): y = front(x, .74); EY.append(ball(.1, (x, y - .005, .74), NAVY, face, (.92, .42, 1.18)))
GL = [ball(.028, (x - .03, front(x, .74) - .048, .79), STRIPE, face, (1, .5, 1)) for x in (-.235, .285)]
for x in (-.46, .51): ball(.1, (x, front(x, .56) + .02, .56), PINK, face, (1.15, .35, .72))
mx, mz = .025, .575
SM = tube([(mx + a, front(mx + a, mz + .0) - .012, mz + .085 * (abs(a) / .13) ** 2 - .035) for a in (-.13, -.07, 0, .07, .13)], .022, NAVY, face)
def smile_open():                     # a wide open smile: flat on top, round below, laid on her front
    top = [(-.155 + .31 * i / 12, .012 - .03 * (1 - (2 * i / 12 - 1) ** 2)) for i in range(13)]; low = [(.155 * math.cos(math.pi * i / 16), -.165 * math.sin(math.pi * i / 16) ** .8) for i in range(1, 16)]
    ring = [(mx + x, mz + .02 + z) for x, z in top + low]; n = len(ring); y0 = [front(x, z) for x, z in ring]
    vs = [(x, y - .022, z) for (x, z), y in zip(ring, y0)] + [(x, y + .05, z) for (x, z), y in zip(ring, y0)]
    me = bpy.data.meshes.new("m"); me.from_pydata(vs, [], [tuple(range(n))[::-1]] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); me.update(); o = link(bpy.data.objects.new("m", me), NAVY, face); b = o.modifiers.new("b", "BEVEL"); b.width = .012; b.segments = 3; return o
OPEN = smile_open(); TG = ball(.078, (mx, front(mx, mz - .09) - .012, mz - .098), TONGUE, face, (1.05, .28, .5))
# the hat: a soft cone that trails behind her, its band and its pompom
hat = empty("hat", turn, (-.10, .0, 1.245)); hat.rotation_euler = (D(5), D(-11), 0)
bpy.ops.mesh.primitive_torus_add(major_radius=.425, minor_radius=.12, major_segments=64, minor_segments=24); bd = bpy.context.object; bpy.ops.object.shade_smooth(); bd.data.materials.append(CREAM); bd.parent = hat; bd.scale = (1.06, 1, 1.05)
HAT = {"cone": None, "pom": ball(.145, (0, 0, 0), CREAM, hat)}
def hat_shape(sweep, lift):          # sweep: how far the tail streams back; lift: how high it stands
    if HAT["cone"]: bpy.data.objects.remove(HAT["cone"], do_unlink=True)
    pts = [(0, 0, .02), (-.03, 0, .26), (-.13 - .08 * sweep, 0, .46 + .05 * lift), (-.34 - .22 * sweep, 0, .56 + .16 * lift), (-.52 - .42 * sweep, 0, .46 + .34 * lift)]
    HAT["cone"] = tube(pts, .40, RED, hat, [1.06, .92, .64, .38, .17]); HAT["pom"].location = Vector(pts[-1]) + Vector((-.06, 0, -.03 + .04 * lift))
# arms: a mitten each and a pole in it
def arm(side):
    e = empty("arm", turn, (side * .74, -.40, .60)); m = ball(.155, (0, 0, 0), RED, e, (1, .95, 1.08)); ball(.07, (-side * .09, -.10, .05), RED, e)
    p = empty("pole", e); tube([(0, 0, .16), (0, 0, -1.02)], .021, STEEL, p); tube([(0, 0, .19), (0, 0, -.02)], .038, DARK, p)
    bpy.ops.mesh.primitive_torus_add(major_radius=.085, minor_radius=.014, location=(0, 0, 0)); t = bpy.context.object; t.data.materials.append(SKI); t.parent = p; t.location = (0, 0, -.90); return e, p
AR, AL = arm(1), arm(-1)

# ---- light: a warm key from the shop's side, a cool sky, a rim from behind
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = (.62, .74, 1, 1); W.node_tree.nodes["Background"].inputs[1].default_value = .62
def area(at, size, power, col, to=(0, 0, .8)):
    l = bpy.data.lights.new("a", "AREA"); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new("a", l); S.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
area((-3.2, -4.2, 5.2), 3, 520, (1, .95, .88)); area((3.8, 3.4, 3.4), 2.4, 420, (.68, .82, 1)); area((3, -4, .4), 3, 90, (1, .82, .62))
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); S.collection.objects.link(cam); S.camera = cam; cam.data.type = "PERSP"; cam.data.lens = 120; cam.data.sensor_width = 36
dist = UNITS / 2 / math.tan(cam.data.angle / 2); el = D(9); MID = 1.22
cam.location = (0, -dist * math.cos(el), MID + dist * math.sin(el)); cam.rotation_euler = (Vector((0, 0, MID)) - cam.location).to_track_quat("-Z", "Y").to_euler()

def pose(yaw=0, roll=0, pitch=0, crouch=.25, flipa=0, arms=(20, -10, 20, -10), mouth=0, blink=0, wedge=0, hat_=(1, .4), face_=0, up=0, part=0):
    """yaw: her skis' heading, 0 is +X, 90 points at the camera; face_: how far her face turns from the skis' heading to the camera."""
    root.rotation_euler = (0, 0, D(-yaw)); flip.rotation_euler = (0, D(-flipa), 0); base.location = (0, 0, -1.12); root.location = (0, 0, up)
    skis.rotation_euler = (D(roll), D(pitch), 0); body.rotation_euler = (D(roll * 1.0), D(pitch + 7 * crouch), 0)
    body.location = (.04 + .10 * crouch, 0, .40 - .17 * crouch); body.scale = (1 + .07 * crouch, 1 + .07 * crouch, 1 - .15 * crouch)
    turn.rotation_euler = (0, 0, D(90 - face_))      # built facing -Y; +90 turns her to +X
    for s, e in zip((-1, 1), SK): e.rotation_euler = (0, 0, D(-s * wedge)); e.location = (s * part * .28, s * .30, 0)
    for (e, p), (f, o), side in ((AR, arms[:2], 1), (AL, arms[2:], -1)):
        p.rotation_euler = (D(-f), D(o * side), 0); e.location = (side * (.74 + .10 * min(1, abs(o) / 50)), -.40 + .12 * min(1, max(0, -f) / 40) - .10 * max(0, math.sin(D(min(f, 90)))), .60 + .0036 * max(0, f - 30))
    for g in GL: g.hide_render = blink > .5
    for e in EY: e.scale = (.92, .42, .16 if blink > .5 else 1.18)
    SM.hide_render = mouth > .5; OPEN.hide_render = TG.hide_render = mouth <= .5
    hat_shape(*hat_)

E = lambda u: u * u * (3 - 2 * u)     # ease
def frames():
    """(name, pose) of every picture, in the order site/snow.js knows them: carve 16, flip 20, land 4, stop 8, wave 8, go 6, spin 12, fall 6."""
    F = []
    for k in range(16):
        f = 2 * math.pi * k / 16; yaw = 24 * math.cos(f)
        F.append(("carve", dict(yaw=yaw, roll=-15 * math.sin(f), face_=46 - yaw, crouch=.34 + .2 * abs(math.sin(f)), arms=(-14 + 34 * math.cos(f), 16, -14 - 34 * math.cos(f), 16), hat_=(1 + .12 * math.sin(2 * f), .4 + .3 * math.sin(2 * f + 1)))))
    for k in range(20):
        u = k / 19; tuck = math.sin(math.pi * min(1, max(0, (u - .08) / .84))) ** .7
        F.append(("flip", dict(flipa=360 * E(min(1, max(0, (u - .04) / .92))), face_=46, crouch=.15 + .8 * tuck, mouth=1 if .05 < u < .97 else 0, arms=(-10 + 40 * tuck, 20 + 52 * tuck, -10 + 40 * tuck, 20 + 52 * tuck), hat_=(1 - .5 * tuck, .5 + .5 * math.sin(6 * u)))))
    for k, c in enumerate((1.25, .95, .6, .4)): F.append(("land", dict(face_=46, crouch=c, mouth=1, arms=(30 - 16 * k, 66 - 16 * k, 30 - 16 * k, 66 - 16 * k), hat_=(.55 + .15 * k, 1.0 - .2 * k))))
    for k in range(8):
        u = k / 7; yaw = 78 * E(u); net = 44 * (1 - E(u)); F.append(("stop", dict(yaw=yaw, roll=27 * math.sin(math.pi * u) ** .8, face_=90 - net - yaw, crouch=.35 + .5 * math.sin(math.pi * u), arms=(-14 + 40 * u, 16 + 40 * math.sin(math.pi * u), -14 + 30 * u, 16 + 40 * math.sin(math.pi * u)), hat_=(1 - .7 * u, .4 + .5 * math.sin(math.pi * u)))))
    for k in range(8):
        f = 2 * math.pi * k / 8; F.append(("wave", dict(yaw=78, face_=12 + 4 * math.sin(f), crouch=.06 + .07 * (1 - math.cos(f)) / 2, arms=(150 + 6 * math.cos(f), 10 + 20 * math.sin(f), 18, 20), mouth=1, blink=1 if k == 6 else 0, hat_=(.25 + .1 * math.sin(f), -.1 + .12 * math.cos(f)))))
    for k in range(6):
        u = k / 5; yaw = 78 * (1 - E(u)); net = 44 * E(u); F.append(("go", dict(yaw=yaw, face_=90 - net - yaw, crouch=.12 + .5 * math.sin(math.pi * u) + .22 * u, arms=(70 - 120 * E(u), 14, 70 - 120 * E(u), 14), hat_=(.3 + .7 * u, .1 + .3 * u))))
    # a turn about herself, one mitten on the ski: her back goes by, and the tail of the hat streams out behind
    for k in range(12):
        f = 2 * math.pi * k / 12; F.append(("spin", dict(yaw=360 * k / 12, roll=9 * math.sin(f), pitch=-6, face_=0, crouch=.72, up=.06, mouth=1, arms=(-34, 8, 26, 58), hat_=(1.35, .75 + .15 * math.sin(2 * f)))))
    # sat down in the snow, skis in the air and crossed; then she shakes her head and laughs
    for k in range(6):
        w = (0, 1, -1, 1, -1, 0)[k]; F.append(("fall", dict(yaw=30 - 6 * k, roll=0, pitch=(-20, -38, -36, -34, -32, -30)[k], face_=26 + 13 * w, crouch=(.9, 1.35, 1.3, 1.3, 1.25, 1.1)[k], wedge=(8, 24, 26, 26, 24, 18)[k], part=.6, up=(.18, .44, .44, .40, .37, .33)[k], blink=1 if k in (1, 2) else 0, mouth=1 if k > 2 else 0, arms=(-20, 62, -16, 60), hat_=(.2 + .5 * abs(w), .55 - .8 * (k == 1)))))
    return F
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for i, (n, p) in enumerate(frames()):
        if ONLY and n not in ONLY: continue
        pose(**p); S.render.filepath = f"{OUT}/{i:02d}.png"; bpy.ops.render.render(write_still=True)
