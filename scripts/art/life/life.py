"""The eight objects of "From the first permit to the last day" (site/index.html, #life): one job of Odelia's each, soft,
chunky and solid-colored, the way Airbnb draws its categories, photographed by a light simulator (Blender's Cycles).
Run: python3 life.py <out folder> [name ...]"""
import bpy, math, sys, os
from mathutils import Vector
D = math.radians; OUT = sys.argv[1]; ONLY = sys.argv[2:]; PX, SAMPLES = int(os.environ.get("PX", 480)), int(os.environ.get("SAMPLES", 96))
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True; S.cycles.device = "CPU"; S.cycles.max_bounces = 6
S.render.film_transparent = True; S.render.resolution_x = S.render.resolution_y = PX; S.view_settings.view_transform = "Standard"; S.render.image_settings.color_mode = "RGBA"
def lin(h): h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]
def mat(col, rough=.42, coat=.25, metal=0):
    m = bpy.data.materials.new("m"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = lin(col); b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = .25; b.inputs["Metallic"].default_value = metal; b.inputs["Subsurface Weight"].default_value = .06; b.inputs["Subsurface Radius"].default_value = (.1, .1, .1); return m
CREAM, WHITE, BLUE, NAVY, CORAL, RED, GREEN, AMBER, TAN, WOOD, INK, SKY, GREY = (mat(c) for c in ("#F1E6CF", "#F8F6F1", "#5C9BE6", "#1F4C97", "#F07A52", "#DC4B3E", "#43A67F", "#F5B23A", "#E9C28A", "#C98C4E", "#23262E", "#BFE0F7", "#C9D0D8")); STEEL = mat("#D4DBE3", .22, .4, .55); GLASS = mat("#CDE8FA", .12, .8)
root = None
def new():
    global root
    for o in list(S.collection.objects):
        if o.type in ("MESH", "CURVE", "EMPTY", "FONT"): bpy.data.objects.remove(o, do_unlink=True)
    root = bpy.data.objects.new("root", None); S.collection.objects.link(root)
def fin(o, m, par=None, bevel=0, smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    o.parent = par or root
    if bevel: b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = 6; b.limit_method = "ANGLE"
    if smooth and o.type == "MESH": o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
    return o
def box(size, at, m, bevel=.06, rot=(0, 0, 0), par=None):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(scale=True); o.location = at; o.rotation_euler = [D(r) for r in rot]; return fin(o, m, par, min(bevel, min(size) * .49))
def cyl(r, h, at, m, rot=(0, 0, 0), bevel=.03, par=None, n=96, r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=n)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, vertices=n)
    o = bpy.context.object; o.location = at; o.rotation_euler = [D(q) for q in rot]; return fin(o, m, par, bevel)
def ball(r, at, m, sc=(1, 1, 1), par=None): bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=64, ring_count=32); o = bpy.context.object; o.location = at; o.scale = sc; return fin(o, m, par)
def ring(R, r, at, m, rot=(0, 0, 0), par=None): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=96, minor_segments=32); o = bpy.context.object; o.location = at; o.rotation_euler = [D(q) for q in rot]; return fin(o, m, par)
def tube(pts, r, m, par=None, cyc=False, kind="AUTO"):
    c = bpy.data.curves.new("t", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 10; c.use_fill_caps = True; c.resolution_u = 24; s = c.splines.new("BEZIER"); s.bezier_points.add(len(pts) - 1); s.use_cyclic_u = cyc
    for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = kind
    o = bpy.data.objects.new("t", c); S.collection.objects.link(o); o.data.materials.append(m); o.parent = par or root; return o
def slab(pts, depth, at, m, bevel=.03, rot=(90, 0, 0), par=None):      # a flat shape with thickness, drawn in x and z
    me = bpy.data.meshes.new("s"); n = len(pts); me.from_pydata([(x, y, 0) for x, y in pts] + [(x, y, -depth) for x, y in pts], [], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [((i + 1) % n, i, n + i, n + (i + 1) % n) for i in range(n)]); me.update(); o = bpy.data.objects.new("s", me); S.collection.objects.link(o); o.location = at; o.rotation_euler = [D(q) for q in rot]; bpy.context.view_layer.objects.active = o; return fin(o, m, par, bevel, smooth=False)
def rounded(w, h, r, n=10): return [(cx + r * math.cos(a), cy + r * math.sin(a)) for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)) for a in [D(a0 + 90 * i / n) for i in range(n + 1)]]
def tick(at, s, m, r=.05, par=None): return tube([(at[0] - .5 * s, at[1], at[2]), (at[0] - .12 * s, at[1], at[2] - .38 * s), (at[0] + .55 * s, at[1], at[2] + .42 * s)], r, m, par, kind="VECTOR")
def light(at, size, power, col): l = bpy.data.lights.new("a", "AREA"); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new("a", l); S.collection.objects.link(o); o.location = at; o.rotation_euler = (-Vector(at)).to_track_quat("-Z", "Y").to_euler()
light((-3.4, -4.4, 5.4), 3.4, 430, (1, .97, .93)); light((4.4, -2.4, 1.6), 3, 120, (.86, .93, 1)); light((2.4, 4, 4), 2.4, 260, (1, 1, 1))
W = bpy.data.worlds.new("w"); S.world = W; W.use_nodes = True; W.node_tree.nodes["Background"].inputs[0].default_value = (.94, .96, 1, 1); W.node_tree.nodes["Background"].inputs[1].default_value = .66
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); S.collection.objects.link(cam); S.camera = cam; cam.data.lens = 95
def open_():                                                   # a shop, its door open
    box((2.5, 1.5, .12), (0, 0, .06), TAN, .05); box((2.2, 1.2, 1.5), (0, .02, .86), CREAM, .06); box((2.34, 1.32, .16), (0, .02, 1.66), WOOD, .06)
    box((.62, .1, 1.02), (.62, -.57, .64), INK, .03); box((.6, .07, 1.0), (1.06, -.77, .64), BLUE, .03, (0, 0, -38)); ball(.05, (1.22, -.97, .62), AMBER)
    box((1.02, .1, .74), (-.42, -.58, .82), GLASS, .04); box((1.14, .08, .08), (-.42, -.6, .42), WOOD, .03)
    for k in range(3): cyl(.09, .2, (-.72 + .3 * k, -.55, .60), (CORAL, AMBER, GREEN)[k], bevel=.02)
    for k in range(7):                                         # the awning: seven stripes, each with its round hem
        x = -1.08 + .36 * k; m = CORAL if k % 2 == 0 else WHITE; box((.36, .62, .1), (x, -.80, 1.42), m, .03, (28, 0, 0)); cyl(.18, .1, (x, -1.075, 1.27), m, (90, 0, 0), .03)
    box((.86, .1, .3), (-.2, -.62, 1.86), GREEN, .06); tick((-.2, -.69, 1.87), .22, WHITE, .035)
def renew():                                                   # a license and the arrow that brings it round again
    c = bpy.data.objects.new("c", None); S.collection.objects.link(c); c.parent = root; c.location = (-.18, .1, 1.08); c.rotation_euler = (0, D(-7), 0)
    slab(rounded(1.7, 2.1, .16), .14, (0, 0, 0), CREAM, .04, par=c); slab(rounded(1.34, .34, .08), .05, (0, -.05, .68), BLUE, .02, par=c)
    for z, w in ((.28, 1.2), (.06, 1.2), (-.16, .8)): slab(rounded(w, .1, .05), .05, (-.6 + w / 2, -.05, z), GREY, .015, par=c)
    cyl(.25, .07, (-.40, -.06, -.62), AMBER, (90, 0, 0), .03, c)
    for a in (-24, 24): slab([(-.08, 0), (.08, 0), (.08, -.34), (0, -.27), (-.08, -.34)], .04, (-.40 + .09 * math.copysign(1, a), .0, -.76), CORAL, .012, (90, a, 0), c)
    b = bpy.data.objects.new("b", None); S.collection.objects.link(b); b.parent = root; b.location = (.72, -.42, .62); cyl(.56, .2, (0, 0, 0), GREEN, (90, 0, 0), .07, b)
    for s in (0, 180):
        pts = [(.31 * math.cos(D(a + s)), -.13, .31 * math.sin(D(a + s))) for a in range(20, 150, 16)]; tube(pts, .052, WHITE, b); a = D(20 + s); o = slab([(-.15, -.03), (.15, -.03), (0, .21)], .1, (.31 * math.cos(a), -.185, .31 * math.sin(a)), WHITE, .02, par=b); o.rotation_euler = (D(90), math.atan2(math.sin(a), -math.cos(a)), 0)
def inspect_():                                                # the agency's checklist, every line ticked, under a glass
    slab(rounded(1.7, 2.2, .16), .16, (-.15, .1, 1.12), WOOD, .05); slab(rounded(1.46, 1.88, .08), .05, (-.15, -.06, 1.06), WHITE, .015); box((.7, .2, .22), (-.15, -.04, 2.14), STEEL, .07); ball(.09, (-.15, -.14, 2.16), INK)
    for k, z in enumerate((1.62, 1.24, .86, .48)): slab(rounded(.24, .24, .06), .05, (-.62, -.10, z), GREEN, .02); tick((-.62, -.15, z), .15, WHITE, .024); slab(rounded((.72, .6, .72, .48)[k], .1, .05), .04, (-.4 + (.72, .6, .72, .48)[k] / 2, -.09, z), GREY, .012)
    g = bpy.data.objects.new("g", None); S.collection.objects.link(g); g.parent = root; g.location = (.66, -.62, .80); g.rotation_euler = (0, D(-42), 0); ring(.46, .09, (0, 0, 0), INK, (90, 0, 0), g); cyl(.42, .05, (0, 0, 0), GLASS, (90, 0, 0), .02, g); cyl(.1, .66, (0, 0, -.86), CORAL, bevel=.05, par=g); cyl(.07, .16, (0, 0, -.56), STEEL, bevel=.02, par=g)
def lease():                                                   # the key to the door, and its tag
    k = bpy.data.objects.new("k", None); S.collection.objects.link(k); k.parent = root; k.location = (-.02, 0, 1.72); k.rotation_euler = (0, D(-34), 0)
    ring(.40, .16, (0, 0, 0), AMBER, (90, 0, 0), k); cyl(.21, .14, (0, 0, -.56), AMBER, bevel=.05, par=k); cyl(.135, 1.5, (0, 0, -1.22), AMBER, bevel=.06, par=k); box((.40, .22, .19), (.25, 0, -1.80), AMBER, .055, par=k); box((.30, .22, .19), (.20, 0, -1.46), AMBER, .055, par=k)
    ring(.27, .036, (-.40, -.10, 1.52), STEEL, (80, 0, 38))
    t = bpy.data.objects.new("t", None); S.collection.objects.link(t); t.parent = root; t.location = (-.86, -.34, .74); t.rotation_euler = (0, D(12), 0)
    slab([(-.52, -.66), (.52, -.66), (.52, .28), (0, .78), (-.52, .28)], .18, (0, 0, 0), BLUE, .07, par=t); cyl(.095, .22, (0, -.08, .45), CREAM, (90, 0, 0), .02, t); slab([(-.28, -.44), (.28, -.44), (.28, -.04), (0, .2), (-.28, -.04)], .06, (0, -.17, 0), WHITE, .02, par=t); box((.16, .05, .25), (0, -.25, -.31), NAVY, .02, par=t)
def repairs():                                                 # a toolbox and what stands in it
    box((2.2, 1.05, .82), (0, 0, .46), CORAL, .1); box((2.3, 1.13, .2), (0, 0, .92), RED, .07); box((.36, .1, .3), (-.55, -.58, .82), STEEL, .04); box((.36, .1, .3), (.55, -.58, .82), STEEL, .04); tube([(-.62, 0, .98), (-.62, 0, 1.38), (-.5, 0, 1.5), (.5, 0, 1.5), (.62, 0, 1.38), (.62, 0, .98)], .075, INK)
    w = bpy.data.objects.new("w", None); S.collection.objects.link(w); w.parent = root; w.location = (.92, .16, 1.46); w.rotation_euler = (0, D(20), 0); box((.2, .12, 1.1), (0, 0, 0), STEEL, .05, par=w)
    out = [(.36 * math.cos(D(a)), .36 * math.sin(D(a))) for a in range(128, 413, 12)] + [(.16, .12), (0, -.02), (-.16, .12)]; slab(out, .16, (0, .08, .74), STEEL, .04, par=w)
    s = bpy.data.objects.new("s", None); S.collection.objects.link(s); s.parent = root; s.location = (-.90, .16, 1.38); s.rotation_euler = (0, D(-14), 0); cyl(.14, .62, (0, 0, .34), AMBER, bevel=.06, par=s); cyl(.05, .8, (0, 0, -.3), STEEL, bevel=.01, par=s)
def rent():                                                    # the month, the day that is due, and the money for it
    slab(rounded(2.0, 1.9, .2), .26, (-.12, .13, 1.0), WHITE, .06); slab(rounded(2.0, .52, .16), .29, (-.12, .115, 1.70), CORAL, .05)
    for x in (-.66, .42): cyl(.07, .42, (x, -.12, 2.0), INK, bevel=.03)
    for r in range(3):
        for c in range(4):
            d = r == 1 and c == 2; slab(rounded(.3, .28, .07), .05, (-.78 + .44 * c, -.12, 1.14 - .38 * r), AMBER if d else GREY if (r, c) != (2, 3) else SKY, .02)
    tick((.10, -.19, .76), .17, WHITE, .026)
    for k in range(3): cyl(.42, .13, (.92 + (.03, -.02, .02)[k], -.62, .10 + .14 * k), AMBER, bevel=.035); ring(.3, .02, (.92 + (.03, -.02, .02)[k], -.62, .165 + .14 * k), mat("#D8922A"))
    c = cyl(.42, .13, (.42, -.86, .44), AMBER, (90, 0, 0), .035); ring(.31, .025, (.42, -.93, .44), mat("#D8922A"), (90, 0, 0)); tube([(.53, -.95, .55), (.42, -.95, .60), (.32, -.95, .52), (.42, -.95, .44), (.52, -.95, .35), (.42, -.95, .27), (.31, -.95, .33)], .026, WHITE); cyl(.024, .46, (.42, -.95, .435), WHITE, bevel=.005)
def books():                                                   # the ledger, its ribbon and a pencil
    b = bpy.data.objects.new("b", None); S.collection.objects.link(b); b.parent = root; b.location = (-.1, .1, 1.1); b.rotation_euler = (0, D(-6), 0)
    box((1.62, .1, 2.12), (0, -.24, 0), GREEN, .05, par=b); box((1.62, .1, 2.12), (0, .24, 0), GREEN, .05, par=b); box((.18, .56, 2.12), (-.78, 0, 0), GREEN, .07, par=b); box((1.46, .38, 1.96), (.02, 0, 0), WHITE, .02, par=b)
    slab(rounded(.96, .62, .08), .05, (.06, -.28, .48), CREAM, .02, par=b)
    for k, (h, m) in enumerate(((.18, BLUE), (.30, AMBER), (.42, CORAL))): box((.16, .06, h), (-.18 + .24 * k, -.36, .25 + h / 2), m, .02, par=b)
    box((.16, .03, .66), (.42, -.05, -1.24), CORAL, .01, par=b)
    p = bpy.data.objects.new("p", None); S.collection.objects.link(p); p.parent = root; p.location = (.86, -.52, .96); p.rotation_euler = (0, D(24), 0); cyl(.12, 1.3, (0, 0, .1), AMBER, bevel=.01, par=p, n=6); cyl(.12, .3, (0, 0, -.70), CREAM, (180, 0, 0), .0, p, 48, .035); cyl(.045, .12, (0, 0, -.86), INK, (180, 0, 0), 0, p, 32, .004); cyl(.125, .14, (0, 0, .80), STEEL, bevel=.02, par=p); cyl(.12, .2, (0, 0, .94), CORAL, bevel=.05, par=p)
def move():                                                    # a box packed for the next shop
    box((2.0, 1.4, 1.2), (0, 0, .62), TAN, .05); box((.34, 1.42, .03), (0, 0, 1.215), CREAM, .01); box((.34, .03, .5), (0, -.705, .98), CREAM, .01)
    for s, a in ((-1, 26), (1, -26)): box((.98, 1.36, .05), (s * 1.38, 0, 1.36), TAN, .02, (0, a, 0))
    slab(rounded(.62, .36, .05), .03, (.56, -.74, .42), WHITE, .01); tube([(.40, -.76, .42), (.70, -.76, .42)], .022, INK, kind="VECTOR"); tube([(.60, -.76, .50), (.71, -.76, .42), (.60, -.76, .34)], .022, INK, kind="VECTOR")
    cyl(.27, .42, (-.48, .06, 1.42), CORAL, bevel=.04, r2=.33)
    for a, l, t in ((0, .62, 0), (72, .5, 26), (144, .52, 24), (216, .5, 26), (288, .54, 24)): o = ball(.16, (-.48 + .17 * math.cos(D(a)) * (t > 0), .06 + .17 * math.sin(D(a)) * (t > 0), 1.62 + l * .8), GREEN, (.62, .62, l * 3.4)); o.rotation_euler = (D(-t) * math.sin(D(a)), D(t) * math.cos(D(a)), 0)
    cyl(.05, .74, (.46, .1, 1.56), INK, bevel=.01); cyl(.40, .40, (.46, .1, 2.02), AMBER, bevel=.03, r2=.22); ball(.05, (.46, .1, 2.25), INK)
ALL = [("open", open_, -28), ("renew", renew, -20), ("inspections", inspect_, -20), ("lease", lease, -12), ("repairs", repairs, -26), ("rent", rent, -20), ("books", books, -30), ("move", move, -30)]
os.makedirs(OUT, exist_ok=True)
for name, f, yaw in ALL:
    if ONLY and name not in ONLY: continue
    new(); f(); root.rotation_euler = (0, 0, D(yaw)); bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); P = [o.evaluated_get(dg).matrix_world @ Vector(c) for o in S.collection.objects if o.type in ("MESH", "CURVE") for c in o.evaluated_get(dg).bound_box]
    # every object fills the same share of its square: the camera looks at its middle and stands as far as its size asks
    mid = (Vector([min(p[i] for p in P) for i in range(3)]) + Vector([max(p[i] for p in P) for i in range(3)])) / 2; el = D(16); d = Vector((0, -math.cos(el), math.sin(el))); r = Vector((1, 0, 0)); u = d.cross(r); lo = [min((p - mid).dot(a) for p in P) for a in (r, u)]; hi = [max((p - mid).dot(a) for p in P) for a in (r, u)]
    mid = mid + r * (lo[0] + hi[0]) / 2 + u * (lo[1] + hi[1]) / 2; half = max(hi[0] - lo[0], hi[1] - lo[1]) / 2 * 1.06; cam.location = mid + d * half / math.tan(cam.data.angle / 2) ; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    S.render.filepath = f"{OUT}/{name}.png"; bpy.ops.render.render(write_still=True)
