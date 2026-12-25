"""Twelve small things, one for each business the plan page offers first, in the house's clay (site/img/services). python3 icons.py <out folder> [name ...]"""
import bpy, math, sys, os
from mathutils import Vector, Matrix
OUT = sys.argv[1]; WANT = sys.argv[2:]; SIZE = 432
C = dict(blue="#6FA9E0", deep="#2F5E9E", red="#E2694A", cream="#F4EDDF", sand="#EBC48F", brown="#8A5A3C", dark="#26262A", green="#62A987", yellow="#F2B84B", white="#FBF9F4", pink="#F0A28E", soup="#D9552F", broth="#F0D9A6", tea="#C98F62", crust="#D9994F", steel="#C9D2DA")
lin = lambda h: tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5))
def new():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = 48; s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"; s.render.resolution_x = s.render.resolution_y = SIZE; s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Standard"; s.view_settings.look = "None"; w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, .985, .96, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .62
    for at, e, size, col in (((-3.2, -3.6, 5.2), 330, 3.2, (1, .97, .92)), ((4.4, -2.0, 2.6), 95, 3.5, (.93, .97, 1)), ((.5, 4.5, 3.5), 120, 3, (1, 1, 1))):
        d = bpy.data.lights.new("l", "AREA"); d.energy = e; d.size = size; d.color = col; o = bpy.data.objects.new("l", d); s.collection.objects.link(o); o.location = at; o.rotation_euler = (-Vector(at)).to_track_quat("-Z", "Y").to_euler()
    c = bpy.data.cameras.new("c"); c.lens = 85; o = bpy.data.objects.new("c", c); s.collection.objects.link(o); s.camera = o; o.location = (2.35, -6.6, 3.5); o.rotation_euler = (Vector((0, 0, .02)) - o.location).to_track_quat("-Z", "Y").to_euler()
M = {}
def clay(k, rough=.5, coat=0.0):
    key = (k, rough, coat)
    if key in M and M[key].name in bpy.data.materials: return M[key]
    m = bpy.data.materials.new(k); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*lin(C.get(k, k)), 1); b.inputs["Roughness"].default_value = rough; b.inputs["Subsurface Weight"].default_value = .12; b.inputs["Subsurface Radius"].default_value = (.12, .07, .05); b.inputs["Coat Weight"].default_value = coat; b.inputs["Specular IOR Level"].default_value = .38; M[key] = m; return m
def done(o, k, r=0.0, seg=5, smooth=True, **kw):
    o.data.materials.clear(); o.data.materials.append(clay(k, **kw))
    if r: b = o.modifiers.new("b", "BEVEL"); b.width = r; b.segments = seg; b.limit_method = "ANGLE"; b.angle_limit = math.radians(40)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        n = o.modifiers.new("n", "WEIGHTED_NORMAL"); n.keep_sharp = True
    return o
def box(at, size, k, r=.05, rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return done(o, k, r, **kw)
def cyl(at, rad, h, k, r=.03, rot=(0, 0, 0), top=None, n=72, **kw):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=rad, radius2=rad if top is None else top, depth=h, location=at, rotation=rot); return done(bpy.context.object, k, r, **kw)
def ball(at, rad, k, scale=(1, 1, 1), rot=(0, 0, 0), **kw):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=rad, location=at, rotation=rot); o = bpy.context.object; o.scale = scale; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return done(o, k, **kw)
def ring(at, R, r, k, rot=(0, 0, 0), **kw): bpy.ops.mesh.primitive_torus_add(major_segments=72, minor_segments=24, major_radius=R, minor_radius=r, location=at, rotation=rot); return done(bpy.context.object, k, **kw)
def rod(a, b, rad, k, **kw): a, b = Vector(a), Vector(b); d = b - a; return cyl((a + b) / 2, rad, d.length, k, min(rad * .6, .03), d.to_track_quat("Z", "Y").to_euler(), n=40, **kw)
def round_(p, by=8):   # a line through the points instead of corners at them
    q = [p[0], *p, p[-1]]; out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        for j in range(by): t = j / by; out.append(tuple(.5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t * t + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * t ** 3) for z in (0, 1)))
    return [(max(0, x), z) for x, z in out] + [p[-1]]
def lathe(prof, k, at=(0, 0, 0), n=96, **kw):
    v, f = [], []; m = len(prof)
    for j in range(n):
        t = j / n * 2 * math.pi
        for r_, z in prof: v.append((at[0] + math.cos(t) * r_, at[1] + math.sin(t) * r_, at[2] + z))
    for j in range(n):
        for i in range(m - 1): a, b = j * m + i, ((j + 1) % n) * m + i; f.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new("lathe"); me.from_pydata(v, [], f); me.validate(); o = bpy.data.objects.new("lathe", me); bpy.context.scene.collection.objects.link(o); done(o, k, **kw); me.set_sharp_from_angle(angle=math.radians(50)); return o
def curve(pts, rad, k, closed=False, **kw):
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = rad; c.bevel_resolution = 8; c.use_fill_caps = True; s = c.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = closed
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = "AUTO"
    c.resolution_u = 24; o = bpy.data.objects.new("c", c); bpy.context.scene.collection.objects.link(o); c.materials.append(clay(k, **kw)); return o
def milktea():
    lathe([(0, -.98), (.50, -.98), (.55, -.94), (.72, .52), (.70, .54), (0, .54)], "tea"); lathe([(.725, .56), (.775, .56), (.79, .60), (.79, .68), (.76, .72), (.0, .72)], "white"); ring((0, 0, .60), .765, .045, "white")
    for i in range(26):
        t = i * 2.399; z = -.86 + (i % 4) * .125; r = .50 + (z + .98) * .115 + .012; ball((math.cos(t) * r, math.sin(t) * r, z), .088, "dark", rough=.28)
    rod((.05, .02, .2), (.30, .10, 1.42), .085, "red")
def restaurant():
    lathe([(0, -.62), (.95, -.62), (1.12, -.55), (1.16, -.50), (1.12, -.47), (.9, -.53), (0, -.53)], "cream"); lathe(round_([(.872, -.50), (.868, -.12), (.76, .20), (.55, .42), (.28, .55), (0, .59)]), "blue", rough=.3, coat=.25); ring((0, 0, -.475), .868, .05, "deep"); ball((0, 0, .68), .13, "yellow", rough=.35)
def coffee():
    lathe([(0, -.74), (.7, -.74), (1.0, -.62), (1.06, -.57), (1.0, -.56), (.66, -.66), (0, -.66)], "cream"); lathe([(0, -.64), (.40, -.64), (.50, -.58), (.66, -.30), (.72, .10), (.73, .34), (.70, .37), (.66, .34), (.64, .12), (.60, .10), (0, .10)], "blue"); lathe([(0, .235), (.652, .235)], "brown", rough=.35); curve([(.68, 0, .18), (1.00, 0, .20), (1.03, 0, -.12), (.62, 0, -.30)], .075, "blue")
    curve([(-.18, 0, .52), (-.28, 0, .70), (-.12, 0, .88), (-.22, 0, 1.06)], .045, "white"); curve([(.16, 0, .56), (.06, 0, .74), (.22, 0, .92), (.12, 0, 1.10)], .045, "white")
def bag():
    box((0, 0, -.22), (1.28, .62, 1.36), "blue", .07); box((0, -.3135, -.20), (.52, .02, .52), "cream", .09); curve([(-.30, -.20, .44), (-.29, -.20, .84), (0, -.20, 1.00), (.29, -.20, .84), (.30, -.20, .44)], .05, "red"); curve([(-.30, .20, .44), (-.29, .20, .84), (0, .20, 1.00), (.29, .20, .84), (.30, .20, .44)], .05, "red")
def polish():
    box((0, 0, -.42), (.98, .72, 1.02), "red", .17, seg=8, rough=.22, coat=.5); cyl((0, 0, .13), .22, .14, "cream", .02); lathe([(0, .19), (.27, .19), (.29, .22), (.225, 1.10), (.20, 1.14), (0, 1.14)], "dark", rough=.3); box((0, -.365, -.44), (.46, .02, .34), "white", .06)
def loaf():
    A, B_, K, Z = 1.18, .62, .60, -.18; y_ = math.radians(-14); ball((0, 0, Z), 1.0, "crust", (A, B_, K), (0, 0, 0)); bpy.context.object.rotation_euler = (0, 0, y_)
    for x0 in (-.66, -.06, .54):
        pts = []
        for i in range(9): t = i / 8 * 2 - 1; x, y = x0 + .15 * t, .40 * t - .06; z = K * math.sqrt(max(0, 1 - (x / A) ** 2 - (y / B_) ** 2)) + Z + .012; pts.append((x * math.cos(y_) - y * math.sin(y_), x * math.sin(y_) + y * math.cos(y_), z))
        curve(pts, .05, "cream")
def hotpot():
    lathe([(0, -.70), (.70, -.70), (.92, -.56), (1.00, -.20), (1.02, .10), (1.06, .13), (1.06, .19), (.98, .20), (.95, .14), (.94, .0), (0, .0)], "dark", rough=.35); 
    import bmesh
    def half(k, s):
        n = 60; R = .945; v = [(0, 0, .085)]; pts = [(R * math.cos(math.pi / 2 + s * math.pi * i / n), R * math.sin(math.pi / 2 + s * math.pi * i / n)) for i in range(n + 1)]; pts += [((R / 2) * -math.sin(math.pi * i / 30) * (1 if True else 1), -R / 2 + (R / 2) * -math.cos(math.pi * i / 30)) for i in range(1, 31)][:0]
        edge = []
        for i in range(n + 1): t = i / n; edge.append((.34 * math.sin(2 * math.pi * t) * 1.0, -R + 2 * R * t))
        ring_ = pts + edge[1:-1]; me = bpy.data.meshes.new("soup"); me.from_pydata([(x, y, .10) for x, y in ring_], [], [tuple(range(len(ring_)))] if s > 0 else [tuple(reversed(range(len(ring_))))]); ob = bpy.data.objects.new("soup", me); bpy.context.scene.collection.objects.link(ob); done(ob, k, rough=.25, coat=.3, smooth=False)
    half("soup", 1); half("broth", -1); curve([(.34 * math.sin(2 * math.pi * t / 24), -.945 + 1.89 * t / 24, .12) for t in range(25)], .035, "steel")
    for s in (-1, 1): curve([(s * .98, -.24, -.02), (s * 1.24, -.18, .0), (s * 1.24, .18, .0), (s * .98, .24, -.02)], .065, "dark")
    for x, y, k in ((-.45, .30, "red"), (-.55, -.28, "yellow"), (-.30, -.02, "green"), (.45, -.28, "red"), (.55, .22, "green"), (.35, .52, "white")): ball((x, y, .13), .12, k, (1, 1, .55))
def apple():
    lathe(round_([(0, .28), (.10, .36), (.30, .52), (.56, .53), (.80, .36), (.92, .02), (.86, -.36), (.66, -.70), (.42, -.86), (.22, -.86), (.08, -.78), (0, -.76)]), "red", rough=.3, coat=.35); curve([(0, 0, .30), (.02, 0, .62), (.10, 0, .86)], .055, "brown"); o = ball((.36, .0, .82), .30, "green", (1, .26, .46), (0, math.radians(-24), math.radians(10)))
def pole():
    for z in (-.98, .98): lathe([(0, -.10), (.40, -.10), (.43, -.07), (.43, .07), (.40, .10), (0, .10)], "steel", (0, 0, z), rough=.3)
    ball((0, 0, 1.16), .25, "steel", rough=.3); cyl((0, 0, 0), .33, 1.80, "white", 0)
    n = 90
    for s, k in ((0, "red"), (1, "deep")):
        v, f = [], []
        for i in range(n + 1):
            t = i / n; a = t * math.pi * 2 * 1.75 + s * math.pi
            for w_ in range(9): b = a + (w_ - 4) / 8 * .82; z = -.88 + 1.76 * t; v.append((.338 * math.cos(b), .338 * math.sin(b), z))
        for i in range(n):
            for w_ in range(8): q = i * 9 + w_; f.append((q, q + 1, q + 10, q + 9))
        me = bpy.data.meshes.new("stripe"); me.from_pydata(v, [], f); o = bpy.data.objects.new("stripe", me); bpy.context.scene.collection.objects.link(o); done(o, k)
def cartonbox():
    box((0, 0, -.12), (1.46, 1.18, 1.10), "sand", .045); box((0, -.02, .436), (.24, 1.20, .02), "cream", .008); box((0, -.597, .28), (.24, .02, .34), "cream", .008); box((.44, -.597, -.42), (.34, .02, .22), "white", .02); 
def laptop():
    box((0, .02, -.52), (1.86, 1.16, .10), "steel", .045); box((0, -.02, -.462), (1.60, .62, .02), "dark", .03); box((0, -.42, -.462), (.46, .24, .012), "white", .03)
    t = math.radians(-14); box((0, .70, .12), (1.86, .085, 1.24), "steel", .045, (t, 0, 0)); box((0, .652, .13), (1.70, .02, 1.07), "blue", .035, (t, 0, 0)); 
    for x, h_, k in ((-.42, .34, "cream"), (0, .56, "yellow"), (.42, .78, "red")): box((x, .60 + .0 + (h_ / 2 - .39) * .249, .13 - .39 + h_ / 2), (.26, .03, h_), k, .03, (t, 0, 0))
def truck():
    box((-.24, 0, .10), (1.62, .88, 1.10), "cream", .09); box((.80, 0, -.10), (.56, .86, .70), "red", .12); box((.94, 0, .08), (.32, .74, .30), "blue", .05, rough=.25); box((-.24, 0, -.50), (1.66, .84, .12), "dark", .03)
    box((-.30, -.445, .16), (.92, .03, .44), "dark", .03); box((-.30, -.52, -.10), (1.02, .20, .05), "sand", .02)
    for i in range(5): box((-.30 - .432 + i * .216, -.62, .47), (.214, .42, .055), "red" if i % 2 == 0 else "white", .02, (math.radians(-26), 0, 0))
    for x in (-.72, .74):
        for y in (-.40, .40): cyl((x, y, -.60), .24, .18, "dark", .04, (math.pi / 2, 0, 0)); cyl((x, y - .095 if y < 0 else y + .095, -.60), .11, .03, "steel", .01, (math.pi / 2, 0, 0))
ALL = {"milk-tea-shop": milktea, "restaurant": restaurant, "coffee-shop": coffee, "retail-store": bag, "nail-salon": polish, "bakery": loaf, "hot-pot-restaurant": hotpot, "grocery-store": apple, "hair-salon": pole, "warehouse-3pl": cartonbox, "tech-office": laptop, "food-truck": truck}
for name, make in ALL.items():
    if WANT and name not in WANT: continue
    M.clear(); new(); make(); s = bpy.context.scene; bpy.context.view_layer.update()
    # each fills the same square: measured on the picture plane, then the lens is shifted and set to it
    cam = s.camera; inv = cam.matrix_world.inverted(); dg = bpy.context.evaluated_depsgraph_get(); lo, hi = [9, 9], [-9, -9]
    for o in s.objects:
        if o.type not in ("MESH", "CURVE"): continue
        e = o.evaluated_get(dg); me = e.to_mesh()
        for v in me.vertices:
            q = inv @ (o.matrix_world @ v.co); x, y = q.x / -q.z, q.y / -q.z; lo = [min(lo[0], x), min(lo[1], y)]; hi = [max(hi[0], x), max(hi[1], y)]
        e.to_mesh_clear()
    span = max(hi[0] - lo[0], hi[1] - lo[1]) * 1.08; cam.data.sensor_width = 36; cam.data.lens = 36 / span; cam.data.shift_x = (lo[0] + hi[0]) / 2 / span; cam.data.shift_y = (lo[1] + hi[1]) / 2 / span
    s.render.filepath = os.path.join(OUT, name + ".png"); bpy.ops.render.render(write_still=True); print("done", name, flush=True)
