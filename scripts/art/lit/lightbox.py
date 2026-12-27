# The light box by the door, built as one is and photographed from where the film's camera stood: a metal frame a hand deep, a sheet of white
# acrylic in it, lamps behind the sheet. python3 scripts/art/lit/lightbox.py [samples]        (pip install bpy OpenEXR opencv-python-headless)
# Writes ../street/lightbox-on.png and lightbox-off.png: the part of the film from 345, 563 to 537, 844 of 2,560 by 1,440, with how solid it
# is in the last channel. It is a little larger than the box that was filmed (sharp.py paints over that one), so nothing of it looks out.
import json, math, os, sys, tempfile, numpy as np, bpy, cv2, OpenEXR; from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); spp = int(sys.argv[1]) if len(sys.argv) > 1 else 256; cam = json.load(open(HERE + "/camera.json")); v, F, H = np.array(cam["box"]), cam["f"], cam["box"][6]; T = tempfile.mkdtemp()
def turn(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz); return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
R, t = turn(*v[:3]), v[3:6]
def to(p): q = R @ np.asarray(p, float) + t; return Vector((q[0], -q[1], -q[2]))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; c = bpy.data.cameras.new("c"); c.lens = F / 1600 * 36; c.sensor_width = 36; c.clip_end = 100; o = bpy.data.objects.new("c", c); sc.collection.objects.link(o); sc.camera = o
def mat(name, base, rough, metal): m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*base, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; return m
frame, sheet = mat("frame", (.11, .115, .115), .5, .55), mat("sheet", (.74, .72, .66), .22, 0); W2, H2, IN, DEEP = .522, H / 2 + .022, .034, .2
def ring(w, h, r, n=8): return [(x + r * math.cos(math.radians(a0 + 90 * i / n)), y + r * math.sin(math.radians(a0 + 90 * i / n))) for x, y, a0 in ((w - r, h - r, 0), (-w + r, h - r, 90), (-w + r, -h + r, 180), (w - r, -h + r, 270)) for i in range(n + 1)]
def mesh(name, verts, faces, m): me = bpy.data.meshes.new(name); me.from_pydata([to(p) for p in verts], [], faces); me.materials.append(m); me.update(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); return ob
# the frame: its outside, its front with a rounded lip, its inside down to the sheet (how far in from the edge, how far back)
prof = [(0, DEEP), (0, .004), (.0012, .0012), (.004, 0), (IN - .004, 0), (IN - .0012, .0012), (IN, .004), (IN, .016)]; vs, fs, k = [], [], 36
for inset, z in prof: vs += [(x, y, z) for x, y in ring(W2 - inset, H2 - inset, max(.004, .03 - inset * .6))]
for a in range(len(prof) - 1): fs += [(a * k + i, a * k + (i + 1) % k, (a + 1) * k + (i + 1) % k, (a + 1) * k + i) for i in range(k)]
fr = mesh("frame", vs, fs, frame); bpy.context.view_layer.objects.active = fr; fr.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode="OBJECT")
p = ring(W2 - IN, H2 - IN, .01); sh = mesh("sheet", [(x, y, .015) for x, y in p], [tuple(range(len(p)))[::-1]], sheet); uv = sh.data.uv_layers.new(name="u")
for l in sh.data.loops: x, y = p[l.vertex_index]; uv.data[l.index].uv = (x / (W2 - IN), y / (H2 - IN))
# the sheet's light: even in the middle, going off towards the frame
nt = sheet.node_tree; b = nt.nodes["Principled BSDF"]; u = nt.nodes.new("ShaderNodeUVMap"); u.uv_map = "u"; sep = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(u.outputs[0], sep.inputs[0])
def m(op, *a):
    n = nt.nodes.new("ShaderNodeMath"); n.operation = op
    for i, x in enumerate(a):
        if hasattr(x, "links"): nt.links.new(x, n.inputs[i])
        else: n.inputs[i].default_value = x
    return n.outputs[0]
lit = m("MULTIPLY", m("SUBTRACT", m("SUBTRACT", 1., m("MULTIPLY", m("POWER", m("ABSOLUTE", sep.outputs[0]), 5.), .3)), m("MULTIPLY", m("POWER", m("ABSOLUTE", sep.outputs[1]), 9.), .26)), 1.); nt.links.new(lit, b.inputs["Emission Strength"]); knob = lit.node.inputs[1]; b.inputs["Emission Color"].default_value = (1.12, 1.0, .76, 1)
wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.3, .6, .68, 1); bg.inputs[1].default_value = .07
def area(at, look, size, col, e): l = bpy.data.lights.new("a", "AREA"); l.size = size; l.color = col; l.energy = e; ob = bpy.data.objects.new("a", l); sc.collection.objects.link(ob); ob.location = at; ob.rotation_euler = (Vector(look) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); return l
mid = to((0, 0, 0)); area(mid + Vector((-6, 2.5, 5)), mid, 3, (.75, .85, .8), 150); above = area(to((-.2, -H2 - .5, -.25)), mid, .3, (1, .7, .4), 2.2)      # the street, and the lamp under the canopy
r = sc.render; r.engine = "CYCLES"; sc.cycles.samples = spp; sc.cycles.use_denoising = True; r.film_transparent = True; r.resolution_x, r.resolution_y = 2560, 1440; r.use_border = r.use_crop_to_border = True; B = (216, 352, 336, 528)
r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = B[0] / 1600, B[2] / 1600, 1 - B[3] / 900, 1 - B[1] / 900; sc.view_settings.view_transform = "Raw"; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_mode = "RGBA"
tone = lambda x, k=.62: np.clip(np.where(x < k, x, k + (1 - k) * (1 - np.exp(-(x - k) / (1 - k)))), 0, 1); enc = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)      # as the film's own camera
for name, e in (("on", 1.), ("off", 0.)):
    knob.default_value = e; above.energy = 2.2 * e; r.filepath = f"{T}/{name}.exr"; bpy.ops.render.render(write_still=True)
    x = list(OpenEXR.File(f"{T}/{name}.exr").channels().values())[0].pixels.astype(np.float32); a = np.clip(x[:, :, 3:], 0, 1); cv2.imwrite(f"{HERE}/../street/lightbox-{name}.png", (np.dstack([enc(tone(x[:, :, 2::-1] / np.maximum(a, 1e-3))) * 255, a * 255]) + .5).clip(0, 255).astype(np.uint8)); print(name, x.shape)
