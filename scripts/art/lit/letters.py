# The page's two words as a sign maker would build them, photographed from where the film's camera stood, by the light of their own lamps:
#   python3 scripts/art/lit/letters.py <out folder> [samples] [text] [font.ttf]        (pip install bpy fonttools; 3 to 6 minutes)
# Letters 11.5 cm deep, 5 cm off the wall, on a front 6.37 m wide: a lit acrylic face, dark metal sides, lamps at the back that throw light on
# the wall. Blender follows the light from lamp to lens, so nothing in it is drawn by eye. It writes one picture for each kind of light, so
# compare.py can add them up: bare (the wall alone), off (the letters, unlit), face, back, and id and foot (which dots are what).
import json, math, os, sys, numpy as np, bpy; from fontTools.ttLib import TTFont; from fontTools.varLib import instancer; from mathutils import Matrix, Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); HERE = sys.path[0]; out = sys.argv[1]; spp = int(sys.argv[2]) if len(sys.argv) > 2 else 192; text = sys.argv[3] if len(sys.argv) > 3 else "Your brand"; os.makedirs(out, exist_ok=True)
cam = json.load(open(HERE + "/camera.json")); v, F, W = np.array(cam["wall"]), cam["f"], 6.37; DEEP, OFF, EM, AT, BOX = .115, .05, 96.3, (769.6, 236), (240, 110, 1300, 360)      # metres; dots of the film's frame
font = sys.argv[4] if len(sys.argv) > 4 else out + "/letters.ttf"
if len(sys.argv) < 5: t = TTFont(HERE + "/../../../site/fonts/files/newsreader-latin-opsz-normal.woff2"); t.flavor = None; instancer.instantiateVariableFont(t, {"wght": 500, "opsz": 72}).save(font)
def turn(rx, ry, rz):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz); return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
R = turn(*v[:3]); C = -R.T @ v[3:6] * W; put = lambda p: Vector((p[0], p[2], -p[1]))                          # the wall's own right, down and in, as Blender's right, in and up
def onwall(x, y): d = np.array([(x - 800) / F, (y - 450) / F, 1.]) @ R; return C + d * (-C[2] / d[2])           # the wall's own place under a dot of the frame
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; c = bpy.data.cameras.new("c"); c.lens = F / 1600 * 36; c.sensor_width = 36; c.clip_end = 100; o = bpy.data.objects.new("c", c); sc.collection.objects.link(o); sc.camera = o
X, Y, Z = put(R[0]), -put(R[1]), -put(R[2]); o.matrix_world = Matrix(((X.x, Y.x, Z.x, 0), (X.y, Y.y, Z.y, 0), (X.z, Y.z, Z.z, 0), (0, 0, 0, 1))); o.location = put(C)
def mat(name, base, rough, metal, spec, glow=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    for k, x in (("Base Color", (*base, 1)), ("Roughness", rough), ("Metallic", metal), ("Specular IOR Level", spec), *((("Emission Color", (*glow, 1)),) if glow else ())): b.inputs[k].default_value = x
    return m
mw, mb, mf, mh = mat("wall", [.5] * 3, .42, 0, .4), mat("body", (.035, .028, .024), .38, .7, .5), mat("face", (.75, .72, .66), .28, 0, .5, (1, .86, .62)), mat("back", (.7, .7, .7), .6, 0, .3, (1, .74, .42))
# a lit face isn't one flat white: the lamps behind it stand a hand apart
nt = mf.node_tree; geo, noi, mp, mul = (nt.nodes.new("ShaderNode" + n) for n in ("NewGeometry", "TexNoise", "MapRange", "Math")); noi.inputs["Scale"].default_value = 9; noi.inputs["Detail"].default_value = 1; mul.operation = "MULTIPLY"
for k, x in (("From Min", .3), ("From Max", .7), ("To Min", .93), ("To Max", 1.05)): mp.inputs[k].default_value = x
for a, b in ((geo.outputs["Position"], noi.inputs["Vector"]), (noi.outputs["Fac"], mp.inputs["Value"]), (mp.outputs["Result"], mul.inputs[0]), (mul.outputs[0], nt.nodes["Principled BSDF"].inputs["Emission Strength"])): nt.links.new(a, b)
bpy.ops.mesh.primitive_plane_add(size=1); wl = bpy.context.object; wl.scale = (W * 1.6, W * .9, 1); wl.rotation_euler = (math.pi / 2, 0, 0); wl.data.materials.append(mw)
# the letters, sized by the capital as the page's are
fo = bpy.data.fonts.load(font); cu = bpy.data.curves.new("t", "FONT"); cu.body = text; cu.font = fo; cu.align_x = "CENTER"; cu.extrude = DEEP / 2; cu.bevel_depth = .0016; cu.bevel_resolution = 2; cu.resolution_u = 12; cu.offset = .006; t = bpy.data.objects.new("t", cu); sc.collection.objects.link(t)
pr = bpy.data.curves.new("p", "FONT"); pr.body = "H"; pr.font = fo; pr.size = 1; po = bpy.data.objects.new("p", pr); sc.collection.objects.link(po); bpy.context.view_layer.update(); cap = po.dimensions.y; bpy.data.objects.remove(po)
tf = TTFont(font); of = (getattr(tf["OS/2"], "sCapHeight", 0) or 660) / tf["head"].unitsPerEm; tall = EM * W / 937 * of; cu.size = tall / cap; t.rotation_euler = (math.pi / 2, 0, 0); t.location = put(onwall(*AT)) + Vector((0, -(OFF + DEEP / 2), -tall / 2)); bpy.context.view_layer.update()
bpy.context.view_layer.objects.active = t; t.select_set(True); bpy.ops.object.convert(target="MESH"); t = bpy.context.object; me = t.data; me.materials.clear(); [me.materials.append(m) for m in (mb, mf, mh)]; zs = DEEP / 2
for p in me.polygons: z = p.center.z; p.material_index = 1 if p.normal.z > .95 and z > zs * .98 else 2 if p.normal.z < -.95 and z < -zs * .98 else 0; p.use_smooth = p.material_index == 0
me.set_sharp_from_angle(angle=.7)
# the street's own light, as the film shows it: dim and teal, bluer from the right, a warm lamp to the left
wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes["Background"]; bg.inputs[0].default_value = (.35, .62, .7, 1)
def area(at, to, size, col): l = bpy.data.lights.new("a", "AREA"); l.size = size; l.color = col; o = bpy.data.objects.new("a", l); sc.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); return l
street = [area((-6.5, -4, 1.2), (-1, 0, 0), 4, (1, .62, .3)), area((6, -7, -3.5), (1, 0, 0), 6.4, (.3, .85, 1))]
r = sc.render; r.engine = "CYCLES"; cy = sc.cycles; cy.samples = spp; cy.use_denoising = True; cy.max_bounces = 6; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .01; cy.sample_clamp_indirect = 6; r.resolution_x, r.resolution_y = 2560, 1440; r.use_border = r.use_crop_to_border = True
r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = BOX[0] / 1600, BOX[2] / 1600, 1 - BOX[3] / 900, 1 - BOX[1] / 900; sc.view_settings.view_transform = "Raw"; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "16"
def shot(name, amb, face, back, letters=True):
    bg.inputs[1].default_value = .055 * amb; mul.inputs[1].default_value = face; mh.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = back; t.hide_render = not letters; r.filepath = f"{out}/{name}.exr"
    for l in street: l.energy = 60 * amb
    bpy.ops.render.render(write_still=True)
shot("bare", 1, 0, 0, False); shot("off", 1, 0, 0); shot("face", 0, 1, 0); shot("back", 0, 0, 1)
# which dots are a face (red) and which a side (green), then the letters' shape flat on the wall
wl.hide_render = True
for m, col in ((mb, (0, 1, 0)), (mf, (1, 0, 0)), (mh, (0, 0, 1))): n = m.node_tree; e = n.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = (*col, 1); n.links.new(e.outputs[0], n.nodes["Material Output"].inputs["Surface"])
cy.use_denoising = False; cy.samples = 64; cy.max_bounces = 0; shot("id", 0, 0, 0); t.location.y = -.001; t.scale.z = .0005; shot("foot", 0, 0, 0)
