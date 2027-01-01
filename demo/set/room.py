"""The shop of scripts/store-photo, at night, with every light in a layer of its own.
   python3 room.py <set: lamps|day|cars> <view> <w> <h> <samples> <out.exr> [--key=value ...]
   The fine picture is one render with every lamp on: room.py lamps whole 3840 2160 20 <out.exr> --fov=50 --once"""
import os; REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")); WORK = os.environ.get("DEMO_WORK", "/tmp/film")   # the repo, and the folder the pictures are made in
import sys, os, json, math, numpy as np
KIND, VIEW, W_, H_, SPP, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
OPT = {a[2:].split("=")[0]: (a.split("=")[1] if "=" in a else True) for a in sys.argv[7:]}
SRC = REPO + "/scripts/store-photo/photo.py"; src = open(SRC).read()
src = src.split("# the photographer: eye height")[0].replace("os.path.dirname(os.path.abspath(__file__))", repr(os.path.dirname(SRC)))
# what glows comes out of the store's one mesh, piece by piece, so each can have its own layer
hook = "real = {PART[\"shell\"], PART[\"door\"]}; today"
assert hook in src
src = src.replace(hook, "EMIT = ((mat[:, 0] == spec['materials']['glow']) | (mat[:, 0] == spec['materials']['screen']) | ((mat[:, 0] == spec['materials']['label']) & (mat[:, 1] == 2))); EMIT[solid:] = False\n" + hook)
src = src.replace("full & (part == q) &", "full & ~EMIT & (part == q) &").replace("things[q] = thing(f\"part{q}\", full &", "things[q] = thing(f\"part{q}\", full &")
assert "~EMIT" in src
argv = sys.argv; sys.argv = ["photo.py", WORK + "/set", OUT, VIEW, str(W_), str(H_), str(SPP), "--day=opening"] + [f"--{k}={v}" if v is not True else f"--{k}" for k, v in OPT.items()]
exec(compile(src, SRC, "exec"), globals()); sys.argv = argv

L = scene.view_layers[0]
def group(o, name):
    if "once" in OPT: return   # every lamp in one picture: what detail.py compares with
    if name not in [g.name for g in L.lightgroups]: L.lightgroups.add(name=name)
    o.lightgroup = name
tri = pos.reshape(-1, 3, 3); mid = tri.mean(1); lit = np.nonzero(EMIT)[0]
def glow(name, at, r, strength=1.0):
    """The glowing piece nearest to a place, as its own thing in the light called name."""
    keep = np.zeros(len(part), dtype=bool); keep[lit[np.linalg.norm(mid[lit] - np.array(at), axis=1) < r]] = True
    o = thing("glow-" + name, keep, IDX, mats); assert o, name; group(o, name); return o
def lampof(i): return bpy.data.objects[f"l{i}"]
def spot(name, at, to, watts, size=.05, cone=36, kelvin=3000):
    d = bpy.data.lights.new(name, "SPOT"); d.energy = watts; d.color = warm(kelvin); d.shadow_soft_size = size; d.spot_size = math.radians(cone); d.spot_blend = .9
    o = bpy.data.objects.new(name, d); scene.collection.objects.link(o); o.location = P(at); o.rotation_euler = (P(to) - P(at)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = False; group(o, name); return o
def dot(name, at, r, watts, kelvin):
    d = bpy.data.lights.new(name, "POINT"); d.energy = watts; d.color = warm(kelvin); d.shadow_soft_size = r; o = bpy.data.objects.new(name, d); scene.collection.objects.link(o); o.location = P(at); o.visible_camera = False; o.visible_glossy = False; group(o, name); return o

LAMPS = KIND in ("lamps", "all")
TRACK = {6: ("frame1", (-1.80, 3.19, -.97)), 7: ("bench1", (-1.76, 3.17, -1.96)), 8: ("frame2", (-1.80, 3.19, -2.95)), 9: ("bench2", (-1.76, 3.17, -3.95)), 10: ("frame3", (-1.80, 3.19, -4.94)), 11: ("art", (1.60, 3.19, -.97)), 12: ("stools", (1.57, 3.18, -1.96)), 13: ("floor", (1.53, 3.17, -2.95)), 14: ("counter", (1.54, 3.19, -3.99)), 15: ("till", (1.50, 3.19, -4.97))}
BALL = {3: ("pend1", (-.78, 2.1, -5.88)), 4: ("pend2", (.5, 2.1, -5.88)), 5: ("pend3", (1.78, 2.1, -5.88))}; BOARD = {0: ("board1", (-.42, 2.52, -7.62)), 1: ("board2", (.76, 2.52, -7.62)), 2: ("board3", (1.94, 2.52, -7.62))}
for o in list(scene.objects):
    if o.name.startswith("eve"): bpy.data.objects.remove(o)
if LAMPS:
    for i, (n, at) in {**TRACK, **BALL, **BOARD}.items(): group(lampof(i), n); glow(n, at, .2 if i in TRACK else .16 if i in BALL else .5)
    group(lampof(16), "shelf"); glow("shelf", (-.62, 1.36, -7.53), .7); group(lampof(17), "kitchen"); glow("kitchen", (.9, 3.38, -9.2), 1.3)
    for at in ((-.92, 1.14, -5.89), (-.64, .97, -5.81), (-.61, .97, -5.8)): glow("till", at, .13)
    glow("exit", (-2.45, 2.52, -10.54), .3); glow("rota", (-3.14, 1.61, -9.11), .2); glow("serve", (.62, 1.28, -7.24), .2)
    spot("aprons", (-1.9, 3.1, -6.3), (-3.1, 1.5, -6.7), 24, cone=44); spot("rota", (-1.9, 3.1, -7.9), (-3.15, 1.6, -8.6), 24, cone=46); spot("serve", (.62, 2.0, -6.9), (.5, .95, -5.9), 7, cone=70, kelvin=2900); spot("exit", (-2.2, 3.1, -9.6), (-2.6, 1.2, -10.5), 9, cone=60, kelvin=3300)
    dot("paper", (.15, 1.62, -3.3), .55, 30, 5600)
else:
    for i in range(len(spec["lamps"])): bpy.data.objects.remove(lampof(i))
    for n in ("glow",):   # the lamps are there, unlit
        dark = plain((.75, .73, .7), .35, "unlit"); off = plain((.012, .013, .016), .16, "off"); keep = EMIT.copy(); isglow = mat[:, 0] == spec["materials"]["glow"]; o = thing("unlit", keep, np.where(isglow, 0, 1), [dark, off])
so = bpy.data.objects["sun"]
SUNS = [(62, 9), (47, 21), (31, 32), (12, 40), (-10, 40), (-30, 32), (-46, 21), (-62, 9)]
if KIND == "day":
    bpy.data.objects.remove(so); W.lightgroup = "sky"; L.lightgroups.add(name="sky"); W.lightgroup = "sky"
    for i, (az_, al_) in enumerate(SUNS):
        d = bpy.data.lights.new(f"sun{i}", "SUN"); d.energy = 5; d.angle = math.radians(.8); o = bpy.data.objects.new(f"sun{i}", d); scene.collection.objects.link(o); v = Vector((-math.sin(math.radians(az_)) * math.cos(math.radians(al_)), math.cos(math.radians(az_)) * math.cos(math.radians(al_)), -math.sin(math.radians(al_)))); o.rotation_euler = v.to_track_quat("-Z", "Y").to_euler(); group(o, f"sun{i}")
else:
    bpy.data.objects.remove(so); bg.inputs[1].default_value = 0.0
if KIND == "cars":
    N = 12
    for i in range(N):   # a car passes: two lamps, low, from the left of the street to the right
        x = -7.5 + 15 * i / (N - 1)
        d = bpy.data.lights.new(f"car{i}", "SPOT"); d.energy = 900; d.color = (1, .95, .86); d.shadow_soft_size = .09; d.spot_size = math.radians(150); d.spot_blend = 1; o = bpy.data.objects.new(f"car{i}", d); scene.collection.objects.link(o); at = (x, .72, 6.4); o.location = P(at); o.rotation_euler = (P((x * .35, 1.5, -5)) - P(at)).to_track_quat("-Z", "Y").to_euler(); group(o, f"car{i}")
    d = bpy.data.lights.new("street", "AREA"); d.shape = "DISK"; d.size = .5; d.energy = 2600; d.color = warm(2500); o = bpy.data.objects.new("street", d); scene.collection.objects.link(o); at = (-3.4, 5.2, 5.4); o.location = P(at); o.rotation_euler = (P((.2, .2, -3.5)) - P(at)).to_track_quat("-Z", "Y").to_euler(); group(o, "street")

# the photographer
s = VIEWS[VIEW]; e_ = OPT.get("eye"); eye = [float(x) for x in e_.split(",")] if e_ else [float(x) for x in s["eye"]]; l_ = OPT.get("look"); look = [float(x) for x in l_.split(",")] if l_ else [float(x) for x in s["look"]]; fov = float(OPT.get("fov", s["fov"]))
cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", cam); scene.collection.objects.link(o); scene.camera = o; o.location = P(eye); d = P(look) - P(eye); flat = Vector((d.x, d.y, 0)); o.rotation_euler = flat.to_track_quat("-Z", "Y").to_euler()
cam.sensor_fit = "VERTICAL"; cam.angle_y = math.radians(fov); cam.shift_y = d.z / flat.length / (2 * math.tan(math.radians(fov) / 2)); cam.clip_start = .02; cam.dof.use_dof = "sharp" not in OPT; cam.dof.focus_distance = float(OPT.get("focus", d.length)); cam.dof.aperture_fstop = float(OPT.get("f", 5.6)); cam.dof.aperture_blades = 9
r = scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W_, H_, 100; r.film_transparent = True; r.filter_size = 1.3; r.threads_mode = "FIXED"; r.threads = int(OPT.get("threads", 2))
r.image_settings.media_type = "MULTI_LAYER_IMAGE" if hasattr(r.image_settings, "media_type") else None; r.image_settings.file_format = "OPEN_EXR_MULTILAYER"; r.image_settings.color_depth = "16"; r.image_settings.exr_codec = "ZIP"
cy.device = "CPU"; cy.samples = SPP; cy.use_adaptive_sampling = False; cy.use_denoising = False; cy.max_bounces = 8; cy.diffuse_bounces = 4; cy.glossy_bounces = 4; cy.transparent_max_bounces = 12; cy.transmission_bounces = 5; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6; cy.use_light_tree = True
L.use_pass_combined = True; L.use_pass_z = True; L.cycles.denoising_store_passes = True
r.filepath = OUT; bpy.ops.render.render(write_still=True); print("done", OUT, flush=True)
