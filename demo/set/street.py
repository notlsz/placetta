"""The same shop from the street, at night after rain. One spot of the way out through the window.
   python3 street.py <s from 0 to 1> <w> <h> <samples> <out.exr> [--key=value]"""
import os; REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../..")); WORK = os.environ.get("DEMO_WORK", "/tmp/film")   # the repo, and the folder the pictures are made in
import sys, os, json, math, numpy as np
S_, W_, H_, SPP, OUT = float(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
OPT = {a[2:].split("=")[0]: (a.split("=")[1] if "=" in a else True) for a in sys.argv[6:]}
SRC = REPO + "/scripts/store-photo/photo.py"; src = open(SRC).read().split("# the photographer: eye height")[0].replace("os.path.dirname(os.path.abspath(__file__))", repr(os.path.dirname(SRC)))
hook = "real = {PART[\"shell\"], PART[\"door\"]}; today"
src = src.replace(hook, "EMIT = ((mat[:, 0] == spec['materials']['glow']) | (mat[:, 0] == spec['materials']['screen']) | ((mat[:, 0] == spec['materials']['label']) & (mat[:, 1] == 2))); EMIT[solid:] = False\n" + hook)
# the ground after rain: puddles lie flat and shine, the rest is dark and damp
a = src.index("def asphalt(p, co):"); b = src.index("\n", a)
src = src[:a] + '''def asphalt(p, co):
    big = p.noise(co, .42, 4, .5, .4); pool = p.ramp(big, (.47, 0.0), (.60, 1.0)); grit = p.noise(co, 210, 3, .75); worn = p.noise(co, .9, 6, .6); c = p.mix(worn, (.014, .015, .017), (.034, .034, .036)); c = p.mix(p.math("MULTIPLY", grit, .35), c, (.07, .068, .066)); c = p.mix(pool, c, (.006, .0065, .008))
    rough = p.mix(pool, p.math("ADD", p.math("MULTIPLY", worn, .22), .20), .022); h = p.math("MULTIPLY", grit, p.math("SUBTRACT", 1.0, pool)); ripple = p.math("MULTIPLY", p.noise(co, 7, 3), p.math("MULTIPLY", pool, .05))
    p.body(Base_Color=c, Roughness=rough, Normal=p.bump(p.math("ADD", h, ripple), .55, .005), Specular_IOR_Level=.6)''' + src[b:]
src = src.replace("p.body(Base_Color=a, Roughness=p.math(\"ADD\", p.math(\"MULTIPLY\", stain, .15), .68),", "p.body(Base_Color=shade(a, .5) if isinstance(a, tuple) else p.mix(.5, a, (.0, .0, .0)), Roughness=p.math(\"ADD\", p.math(\"MULTIPLY\", stain, .5), .06),")
# old brick, painted dark
src = src.replace("c = (.62, .59, .53); rain", "c = (.085, .092, .105); rain").replace("a, (.33, .31, .27)); a = p.mix(p.math(\"MULTIPLY\", mortar, .35)", "a, (.04, .043, .05)); a = p.mix(p.math(\"MULTIPLY\", mortar, .35)").replace("a, (.24, .225, .2)); chip", "a, (.03, .03, .033)); chip")
argv = sys.argv; sys.argv = ["photo.py", WORK + "/set", OUT, "poster", str(W_), str(H_), str(SPP), "--day=opening", "--open", "--hdr=../ph/cobblestone_street_night.hdr"]
exec(compile(src, SRC, "exec"), globals()); sys.argv = argv
L = scene.view_layers[0]
def group(o, name):
    if name not in [g.name for g in L.lightgroups]: L.lightgroups.add(name=name)
    o.lightgroup = name
for g in () if "once" in OPT else ("lamps", "sign", "amb"): L.lightgroups.add(name=g)   # --once: all of them in one picture, for detail.py
for o in list(scene.objects):
    if o.name.startswith("eve") or o.name.startswith("tree"): bpy.data.objects.remove(o)
bpy.data.objects.remove(bpy.data.objects["sun"]); W.lightgroup = "amb"; bg.inputs[1].default_value = float(OPT.get("sky", .22))
for o in scene.objects: 
    if o.type == "MESH": o.lightgroup = "lamps"      # whatever glows in the shop
    elif o.type == "LIGHT": o.lightgroup = "lamps"
# the lamps as the room's own pictures have them (room.py), so the way out starts from the same light
def spot(at, to, watts, size=.05, cone=36, kelvin=3000):
    d = bpy.data.lights.new("s", "SPOT"); d.energy = watts; d.color = warm(kelvin); d.shadow_soft_size = size; d.spot_size = math.radians(cone); d.spot_blend = .9; o = bpy.data.objects.new("s", d); scene.collection.objects.link(o); o.location = P(at); o.rotation_euler = (P(to) - P(at)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = False; o.lightgroup = "lamps"; return o
spot((-1.9, 3.1, -6.3), (-3.1, 1.5, -6.7), 24, cone=44); spot((-1.9, 3.1, -7.9), (-3.15, 1.6, -8.6), 24, cone=46); spot((.62, 2.0, -6.9), (.5, .95, -5.9), 7, cone=70, kelvin=2900); spot((-2.2, 3.1, -9.6), (-2.6, 1.2, -10.5), 9, cone=60, kelvin=3300)
for sx in (-1, 1): spot((sx * 1.95, 3.30, .62), (sx * 1.95, 0, .9), 16, .04, 95, 2900)   # two downlights under the canopy, on the pots and the pavement
# the sign: a dark board; its letters are laid on later, their light is here
bpy.data.materials["signwhite"].node_tree.nodes  # (there)
sm = plain((.010, .016, .026), .42, "signdark")
for o in scene.objects:
    if o.type == "MESH":
        for i, m in enumerate(o.data.materials):
            if m and m.name.startswith("signwhite"): o.data.materials[i] = sm
fc = bpy.data.curves.new("name", "FONT"); fc.body = "Moonleaf"; fc.size = .62; fc.align_x = "CENTER"; fc.align_y = "CENTER"; fo = bpy.data.objects.new("name", fc); scene.collection.objects.link(fo); SX, SY, SZ = 0, 3.40, .19; fo.location = P((SX, SY, SZ)); fo.rotation_euler = (math.radians(90), 0, 0)
em = Paint("letters"); em.out(em.n("Emission", i0=(1.0, .80, .56), i1=float(OPT.get("letters", 34)))); fc.materials.append(em.m); fo.visible_camera = "seen" in OPT; fo.lightgroup = "sign"
halo = bpy.data.lights.new("halo", "AREA"); halo.shape = "RECTANGLE"; halo.size, halo.size_y = 3.0, .3; halo.energy = 5; halo.color = (1, .8, .56); ho = bpy.data.objects.new("halo", halo); scene.collection.objects.link(ho); ho.location = P((0, SY, .22)); ho.rotation_euler = (P((0, SY, 0)) - P((0, SY, .22))).to_track_quat("-Z", "Y").to_euler(); ho.visible_camera = False; ho.visible_glossy = False; ho.lightgroup = "sign"
nc = bpy.data.curves.new("open", "FONT"); nc.body = "OPEN"; nc.size = .30; nc.align_x = "CENTER"; nc.align_y = "CENTER"; nc.offset = -.008; no = bpy.data.objects.new("open", nc); scene.collection.objects.link(no); no.location = P((-1.78, 1.98, -.20)); no.rotation_euler = (math.radians(90), 0, 0); en = Paint("neon"); en.out(en.n("Emission", i0=(1.0, .16, .06), i1=9.0)); nc.materials.append(en.m); no.lightgroup = "sign"
# the street: a lamp far off to the left, a hydrant, somebody's car under its cover
d = bpy.data.lights.new("far", "AREA"); d.shape = "DISK"; d.size = .6; d.energy = float(OPT.get("far", 420)); d.color = warm(2400); o = bpy.data.objects.new("far", d); scene.collection.objects.link(o); at = (-9.5, 5.6, 5.2); o.location = P(at); o.rotation_euler = (P((-7.5, 0, 3.5)) - P(at)).to_track_quat("-Z", "Y").to_euler(); o.lightgroup = "amb"
d = bpy.data.lights.new("moon", "SUN"); d.energy = float(OPT.get("moon", .05)); d.angle = math.radians(4); d.color = (.55, .70, 1.0); o = bpy.data.objects.new("moon", d); scene.collection.objects.link(o); o.rotation_euler = Vector((-.45, .62, -.65)).to_track_quat("-Z", "Y").to_euler(); o.lightgroup = "amb"
def prop(name, at, yaw=0.0, scale=1.0, only=None):
    before = set(scene.objects); bpy.ops.import_scene.gltf(filepath=f"{WORK}/ph/{name}/{name}.gltf"); new = [o for o in scene.objects if o not in before]; root = bpy.data.objects.new(name, None); scene.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
        if o.type == "MESH": o.lightgroup = "amb"
    if only:
        k = 0
        for o in new:
            if o.type == "MESH":
                k += 1
                if k > only: bpy.data.objects.remove(o)
    root.location = P(at); root.rotation_euler = (0, 0, yaw); root.scale = (scale,) * 3; return root
if "bare" not in OPT:
    prop("fire_hydrant", (-3.72, -.02, 3.55), .6, only=1); prop("covered_car", (5.15, -.15, 5.75), math.pi / 2); prop("street_lamp_01", (-4.55, -.02, 3.95), 0); prop("water_manhole_cover", (-1.6, -.148, 6.3), .3)
# the way out: back from where the room's pictures were taken, through the glass, to the middle of the street
def bez(p, s): a_, b_, c_, d_ = p; u = 1 - s; return tuple(u ** 3 * a_[i] + 3 * u * u * s * b_[i] + 3 * u * s * s * c_[i] + s ** 3 * d_[i] for i in range(len(a_)))
EYE = [(2.35, 1.5, -.85), (1.95, 1.5, .9), (0, 1.5, 3.9), (0, 1.42, 9.2)]; LOOK = [(-1.35, 1.28, -6.1), (-1.2, 1.35, -5.6), (0, 1.6, -3.0), (0, 1.52, -2.0)]; FOV = (50, 42)
def view(s): return bez(EYE, s), bez(LOOK, s), FOV[0] + (FOV[1] - FOV[0]) * s
eye, look, fov = view(S_)
cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", cam); scene.collection.objects.link(o); scene.camera = o; o.location = P(eye); d = P(look) - P(eye); flat = Vector((d.x, d.y, 0)); o.rotation_euler = flat.to_track_quat("-Z", "Y").to_euler()
cam.sensor_fit = "VERTICAL"; cam.angle_y = math.radians(fov); cam.shift_y = d.z / flat.length / (2 * math.tan(math.radians(fov) / 2)); cam.clip_start = .02; cam.dof.use_dof = False
r = scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W_, H_, 100; r.film_transparent = True; r.filter_size = 1.3; r.threads_mode = "FIXED"; r.threads = int(OPT.get("threads", 2))
r.image_settings.media_type = "MULTI_LAYER_IMAGE"; r.image_settings.file_format = "OPEN_EXR_MULTILAYER"; r.image_settings.color_depth = "16"; r.image_settings.exr_codec = "ZIP"
cy.device = "CPU"; cy.samples = SPP; cy.use_adaptive_sampling = False; cy.use_denoising = False; cy.max_bounces = 7; cy.diffuse_bounces = 3; cy.glossy_bounces = 4; cy.transparent_max_bounces = 12; cy.transmission_bounces = 4; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 5; cy.use_light_tree = True
L.use_pass_combined = True; L.use_pass_z = True; L.cycles.denoising_store_passes = True
json.dump({"s": S_, "eye": eye, "look": look, "fov": fov}, open(OUT + ".json", "w")); r.filepath = OUT; bpy.ops.render.render(write_still=True); print("done", OUT, flush=True)
