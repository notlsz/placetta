"""The light in the store, worked out once by a light simulator (Blender's Cycles, as a Python module: pip install bpy).

   python3 light.py <folder with export.ts's files> bake <out> [samples]     the four light pictures: the lamps' and the sky's, finished and bare
   python3 light.py <folder> look <out.png> "ex,ey,ez" "tx,ty,tz" fov [w h samples night]   a photograph, to compare with

The store's own axes are x right, y up, z to the street; Blender's are x right, y away, z up."""
import bpy, json, math, os, sys, numpy as np
folder, mode, out = sys.argv[1:4]
spec = json.load(open(f"{folder}/store.json")); load = lambda n, t: np.fromfile(f"{folder}/{n}.bin", dtype=t)
pos, nor, uv = load("pos", np.float32).reshape(-1, 3), load("nor", np.float32).reshape(-1, 3), load("uv", np.float32).reshape(-1, 2); mat = load("mat", np.uint8).reshape(-1, 6)
turn = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1); P = lambda p: (p[0], -p[2], p[1]); linear = lambda c: float((c / 255) ** 2.2)
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene; scene.render.engine = "CYCLES"; cy = scene.cycles; S = spec["materials"]; name = {v: k for k, v in S.items()}

keys, which = np.unique(mat, axis=0, return_inverse=True); materials = []
def solid(title, keep):  # the triangles kept, as one thing
    v = np.repeat(keep, 3); n = int(keep.sum()); mesh = bpy.data.meshes.new(title); mesh.vertices.add(3 * n); mesh.vertices.foreach_set("co", turn(pos[v]).ravel()); mesh.loops.add(3 * n); mesh.loops.foreach_set("vertex_index", np.arange(3 * n, dtype=np.int32)); mesh.polygons.add(n); mesh.polygons.foreach_set("loop_start", np.arange(0, 3 * n, 3, dtype=np.int32)); mesh.polygons.foreach_set("material_index", which.ravel()[keep].astype(np.int32)); mesh.polygons.foreach_set("use_smooth", np.ones(n, dtype=bool)); mesh.uv_layers.new(name="light").data.foreach_set("uv", uv[v].ravel()); mesh.update(calc_edges=True); mesh.normals_split_custom_set(turn(nor[v]).tolist())
    for x in materials: mesh.materials.append(x)
    o = bpy.data.objects.new(title, mesh); scene.collection.objects.link(o); return o
for m, v, outside, r, g, b in keys:
    x = bpy.data.materials.new(f"{name[int(m)]}-{v}-{r}{g}{b}"); x.use_nodes = True; t = x.node_tree; t.nodes.clear(); o = t.nodes.new("ShaderNodeOutputMaterial"); kind = name[int(m)]; c = (linear(r), linear(g), linear(b), 1)
    if mode == "bake" or kind not in ("steel", "brass", "glow", "screen"):
        s = t.nodes.new("ShaderNodeBsdfDiffuse" if mode == "bake" else "ShaderNodeBsdfPrincipled"); s.inputs[0].default_value = tuple(min(.86, q) for q in c[:3]) + (1,)
        if mode != "bake": s.inputs["Roughness"].default_value = {"floor": .22, "stone": .18, "tile": .14, "oak": .45, "leaf": .35, "plastic": .4, "iron": .5}.get(kind, .75)
    elif kind in ("steel", "brass"): s = t.nodes.new("ShaderNodeBsdfPrincipled"); s.inputs[0].default_value = c; s.inputs["Metallic"].default_value = 1; s.inputs["Roughness"].default_value = .28
    else: s = t.nodes.new("ShaderNodeEmission"); s.inputs[0].default_value = c; s.inputs[1].default_value = 6 if kind == "glow" else 1.2
    t.links.new(s.outputs[0], o.inputs[0]); materials.append(x)

def warm(k):  # the color of a lamp by its warmth, brightest channel 1
    t = k / 100; r = 255 if t <= 66 else 329.7 * (t - 60) ** -.1332; g = 99.47 * math.log(t) - 161.12 if t <= 66 else 288.12 * (t - 60) ** -.0755; b = 255 if t >= 66 else 0 if t <= 19 else 138.52 * math.log(t - 10) - 305.04; q = [linear(max(0, min(255, v))) for v in (r, g, b)]; m = max(q); return [v / m for v in q]
def lamps(on=True):
    from mathutils import Vector
    for i, l in enumerate(spec["lamps"]):
        d = bpy.data.lights.new(f"lamp{i}", {"ball": "POINT", "spot": "SPOT", "area": "AREA"}[l["kind"]]); d.energy = l["watts"] * (1 if on else 0); d.color = warm(l["warm"]); o = bpy.data.objects.new(d.name, d); scene.collection.objects.link(o); o.location = P(l["at"])
        if l["kind"] == "ball": d.shadow_soft_size = l["size"][0] + .004
        if l["kind"] == "spot": d.shadow_soft_size = l["size"][0]; d.spot_size = l["size"][1] * 2; d.spot_blend = .85
        if l["kind"] == "area": d.shape = "RECTANGLE"; d.size, d.size_y = l["size"]
        if l.get("to"): o.rotation_euler = (Vector(P(l["to"])) - Vector(P(l["at"]))).to_track_quat("-Z", "Y").to_euler()
def street():  # what stands outside: the pavement, the road, the houses over the way; and its own front above and beside
    def slab(q, c):
        m = bpy.data.meshes.new("s"); m.from_pydata([P(p) for p in q], [], [(0, 1, 2, 3)]); x = bpy.data.materials.new("s"); x.use_nodes = True; x.node_tree.nodes["Principled BSDF"].inputs[0].default_value = (c, c, c * .97, 1); x.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1; m.materials.append(x); scene.collection.objects.link(bpy.data.objects.new("s", m))
    slab([(-40, -.02, .02), (-40, -.02, 4.4), (40, -.02, 4.4), (40, -.02, .02)], .3); slab([(-40, -.15, 4.4), (-40, -.15, 60), (40, -.15, 60), (40, -.15, 4.4)], .09); slab([(-40, 0, 21), (40, 0, 21), (40, 11, 21), (-40, 11, 21)], .34)
    for a, b in ((-40, -3.2), (3.2, 40)): slab([(a, 0, .0), (b, 0, .0), (b, 11, .0), (a, 11, .0)], .3)
    slab([(-3.2, 3.42, .0), (3.2, 3.42, .0), (3.2, 11, .0), (-3.2, 11, .0)], .3); H = spec["room"]
    # nothing gets in through the plaster
    for q in ([(-3.23, -.1, 0), (-3.23, -.1, -10.7), (-3.23, 3.5, -10.7), (-3.23, 3.5, 0)], [(3.23, -.1, 0), (3.23, -.1, -10.7), (3.23, 3.5, -10.7), (3.23, 3.5, 0)], [(-3.3, 3.43, 0), (3.3, 3.43, 0), (3.3, 3.43, -10.7), (-3.3, 3.43, -10.7)], [(-3.3, -.03, 0), (3.3, -.03, 0), (3.3, -.03, -10.7), (-3.3, -.03, -10.7)], [(-3.3, -.1, -10.64), (3.3, -.1, -10.64), (3.3, 3.5, -10.64), (-3.3, 3.5, -10.64)]): slab(q, .5)
def sky(k, c=(1, 1, 1)): w = bpy.data.worlds.new("sky"); scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*c, 1); w.node_tree.nodes["Background"].inputs[1].default_value = k
cy.device = "CPU"; cy.use_adaptive_sampling = True; cy.max_bounces = 7; cy.diffuse_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False; scene.view_settings.view_transform = "Standard"

if mode == "look":
    eye, to = [[float(v) for v in a.split(",")] for a in sys.argv[4:6]]; fov = float(sys.argv[6]); w, h, samples = (int(v) for v in (sys.argv[7:10] or (960, 540, 48))); night = len(sys.argv) > 10 and sys.argv[10] == "night"
    from mathutils import Vector
    solid("store", np.ones(len(mat), dtype=bool)); lamps(); street(); sky(.02 if night else 3.2, (.75, .87, 1)); cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", cam); scene.collection.objects.link(o); scene.camera = o; o.location = P(eye); cam.sensor_fit = "VERTICAL"; cam.angle = math.radians(fov)
    # a photographer keeps the walls upright: look level, and shift the lens instead
    d = Vector(P(to)) - Vector(P(eye)); flat = Vector((d.x, d.y, 0)); o.rotation_euler = flat.to_track_quat("-Z", "Y").to_euler(); cam.shift_y = d.z / flat.length / (2 * math.tan(math.radians(fov) / 2)) * 1.0
    scene.render.resolution_x, scene.render.resolution_y = w, h; cy.samples = samples; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "AgX - Medium High Contrast"; scene.view_settings.exposure = -.2; scene.render.filepath = out; bpy.ops.render.render(write_still=True)

if mode == "bake":
    samples = int(sys.argv[4]) if len(sys.argv) > 4 else 64; w, h = spec["size"]; part = load("part", np.uint8)
    # three lots: what is there from the first day (the walls, the door, the frames); what comes with the build-out; and what
    # only some stores have (a liquor shelf, a scale, a file), which is lit but throws no shade on the rest
    first = np.isin(part, [0, 2] + list(range(32, 48))); some = np.isin(part, [1, 10, 11, 12, 13, 15, 16] + list(range(48, 56))); lots = [solid("first", first), solid("then", ~first & ~some), solid("some", some)]
    lots[2].visible_shadow = lots[2].visible_diffuse = lots[2].visible_glossy = lots[2].visible_transmission = False
    street(); lamps(); cy.samples = samples; cy.adaptive_threshold = .004; b = scene.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 3; b.margin_type = "EXTEND"
    for stage in ("full", "bare"):  # the store finished; and the room before anything is built, for the days it is still a drawing
        for o in lots[1:]: o.hide_render = stage == "bare"
        for group in ("lamps", "sky"):
            if os.path.exists(f"{out}-{stage}-{group}.npy"): continue   # done before it was interrupted
            for l in [o for o in scene.objects if o.type == "LIGHT"]: l.hide_render = group == "sky"
            sky(0 if group == "lamps" else 1); img = bpy.data.images.new(stage + group, w, h, alpha=False, float_buffer=True); img.colorspace_settings.name = "Non-Color"
            for m in materials: t = m.node_tree; q = t.nodes.get("to") or t.nodes.new("ShaderNodeTexImage"); q.name = "to"; q.image = img; t.nodes.active = q; q.select = True
            for i, o in enumerate(lots if stage == "full" else lots[:1]):
                for e in lots: e.select_set(e is o)
                bpy.context.view_layer.objects.active = o; b.use_clear = i == 0; bpy.ops.object.bake(type="DIFFUSE")
            a = np.empty(w * h * 4, dtype=np.float32); img.pixels.foreach_get(a); np.save(f"{out}-{stage}-{group}.npy", a.reshape(h, w, 4)[::-1, :, :3].astype(np.float32)); print(stage, group, "done", flush=True)
