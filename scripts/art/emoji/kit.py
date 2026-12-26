"""Placetta's own 3D emoji: the studio they are photographed in and the shapes they are made of.

Every one is built here from numbers, by us (things.py), and photographed by a light simulator (Blender's Cycles, as a
Python module). One light, one camera and one box of paints, so any two of them can stand side by side on a page.
"""
import math, os, random
import bpy
from mathutils import Vector, Euler, Matrix
from bpy_extras.object_utils import world_to_camera_view

# the box of paints: solid, warm, none of them neon
PAL = dict(red="#D6402B", brick="#C2573B", orange="#EF8A35", sun="#F4B52C", gold="#E3A22A", butter="#FBE3A2", cream="#F8EEDC", white="#FCFAF5", paper="#FFFDF8", sand="#E8CFA6", wood="#B97F4C", walnut="#7B4A2C",
           leaf="#3F9A5C", grass="#7CBF6B", mint="#A9DCC0", sky="#5CA9E6", ice="#CBE6F7", navy="#1F3C72", blue="#2E6FC4", plum="#7D63C9", pink="#F39BB2", blush="#F9CBD0", skin="#E9B48E", cocoa="#5A3827", ink="#26272C", slate="#59606B", steel="#C6CCD4", ash="#E6E8EA", tar="#3A3C42")
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
rad = math.radians
_m = {}


def mat(c="white", rough=.45, kind="paint", **kw):
    """A material: paint, matte (clay, card), metal, glass, clear (thin plastic or glass, seen through), cloth, wood, glow, rubber."""
    key = (c, rough, kind, tuple(sorted(kw.items())))
    if key in _m: return _m[key]
    m = bpy.data.materials.new(f"{kind}-{c}"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]; I = b.inputs; col = (*lin(PAL.get(c, c)), 1)
    I["Base Color"].default_value = col; I["Roughness"].default_value = rough
    if kind == "paint": I["Coat Weight"].default_value = kw.get("coat", .35); I["Coat Roughness"].default_value = .12; I["Subsurface Weight"].default_value = .05; I["Subsurface Radius"].default_value = (.08, .05, .04)
    if kind == "matte": I["Roughness"].default_value = max(rough, .62); I["Specular IOR Level"].default_value = .32; I["Subsurface Weight"].default_value = .08; I["Subsurface Radius"].default_value = (.06, .04, .03)
    if kind == "metal": I["Metallic"].default_value = 1; I["Roughness"].default_value = kw.get("r", .24)
    if kind == "glass": I["Transmission Weight"].default_value = kw.get("t", 1); I["Roughness"].default_value = kw.get("r", .03); I["IOR"].default_value = kw.get("ior", 1.45)
    if kind == "clear": I["Alpha"].default_value = kw.get("a", .2); I["Roughness"].default_value = .03; I["Coat Weight"].default_value = 1; I["Coat Roughness"].default_value = .02
    if kind == "cloth":
        I["Roughness"].default_value = .88; I["Sheen Weight"].default_value = .55; I["Sheen Roughness"].default_value = .4; I["Specular IOR Level"].default_value = .18
        t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = 95; bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .12; bp.inputs["Distance"].default_value = .02; nt.links.new(t.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], I["Normal"])
    if kind == "wood":
        tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = kw.get("scale", (1.2, 9, 1.2)); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 2.6; n.inputs["Detail"].default_value = 6; n.inputs["Distortion"].default_value = .7
        r = nt.nodes.new("ShaderNodeValToRGB"); a = lin(PAL.get(c, c)); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[0].color = (*[v * .66 for v in a], 1); r.color_ramp.elements[1].position = .68; r.color_ramp.elements[1].color = (*[min(1, v * 1.12) for v in a], 1)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], n.inputs["Vector"]); nt.links.new(n.outputs["Fac"], r.inputs["Fac"]); nt.links.new(r.outputs["Color"], I["Base Color"]); I["Coat Weight"].default_value = .25; I["Coat Roughness"].default_value = .25; I["Roughness"].default_value = .5
    if kind == "glow": I["Emission Color"].default_value = col; I["Emission Strength"].default_value = kw.get("e", 1.2)
    if kind == "rubber": I["Roughness"].default_value = .7; I["Specular IOR Level"].default_value = .4
    _m[key] = m; return m


def put(o, m, bevel=0, seg=4, smooth=True, angle=35):
    if isinstance(m, str): m = mat(m)
    o.data.materials.clear(); o.data.materials.append(m)
    if bevel: b = o.modifiers.new("bevel", "BEVEL"); b.width = bevel; b.segments = seg; b.limit_method = "ANGLE"; b.angle_limit = rad(angle); b.harden_normals = False
    if smooth and hasattr(o.data, "polygons"):
        for p in o.data.polygons: p.use_smooth = True
        n = o.modifiers.new("wn", "WEIGHTED_NORMAL"); n.keep_sharp = True
    return o


def _link(name, me): o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def box(size, at=(0, 0, 0), m="white", bevel=.04, rot=(0, 0, 0), seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=[rad(a) for a in rot]); o = bpy.context.object; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return put(o, m, min(bevel, min(size) * .48), seg)


def cyl(r, h, at=(0, 0, 0), m="white", bevel=.03, rot=(0, 0, 0), top=None, n=72):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if top is None else top, depth=h, location=at, rotation=[rad(a) for a in rot]); return put(bpy.context.object, m, min(bevel, h * .45), 4)


def ball(r, at=(0, 0, 0), m="white", scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=r, location=at, rotation=[rad(a) for a in rot]); o = bpy.context.object; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); return put(o, m)


def ring(R, r, at=(0, 0, 0), m="white", rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=96, minor_segments=24, major_radius=R, minor_radius=r, location=at, rotation=[rad(a) for a in rot]); return put(bpy.context.object, m)


def rod(a, b, r, m="ink", bevel=.02):
    a, b = Vector(a), Vector(b); d = b - a; e = d.to_track_quat("Z", "Y").to_euler(); return cyl(r, d.length, (a + b) / 2, m, min(bevel, r * .6), [math.degrees(v) for v in e], n=40)


def lathe(prof, at=(0, 0, 0), m="white", n=112, sub=0, rot=(0, 0, 0)):
    """A profile of (radius, height) turned round, as a potter would."""
    v, f, k = [], [], len(prof)
    for j in range(n):
        t = j / n * 2 * math.pi; v += [(math.cos(t) * r, math.sin(t) * r, z) for r, z in prof]
    for j in range(n):
        for i in range(k - 1): a, b = j * k + i, (j + 1) % n * k + i; f.append((a, b, b + 1, a + 1))
    me = bpy.data.meshes.new("lathe"); me.from_pydata(v, [], f); me.validate(); o = _link("lathe", me); o.location = at; o.rotation_euler = [rad(a) for a in rot]
    w = o.modifiers.new("w", "WELD"); w.merge_threshold = .0005
    for p in me.polygons: p.use_smooth = True
    put(o, m, smooth=False); me.set_sharp_from_angle(angle=rad(42))
    if sub: s = o.modifiers.new("s", "SUBSURF"); s.levels = s.render_levels = sub
    return o


def curve(pts, by=10):
    """The points of a profile, with a smooth line through them (Catmull-Rom)."""
    q = [pts[0], *pts, pts[-1]]; out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        for j in range(by): t = j / by; out.append(tuple(.5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t * t + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * t ** 3) for z in range(len(b))))
    return out + [tuple(pts[-1])]


def tube(pts, r, m="ink", closed=False, smooth=True):
    c = bpy.data.curves.new("tube", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True; c.resolution_u = 20
    s = c.splines.new("BEZIER" if smooth else "POLY")
    if smooth:
        s.bezier_points.add(len(pts) - 1)
        for p, q in zip(s.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = "AUTO"
    else:
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = closed; o = bpy.data.objects.new("tube", c); bpy.context.scene.collection.objects.link(o); c.materials.append(mat(m) if isinstance(m, str) else m); return o


def plate(pts, depth, at=(0, 0, 0), m="white", bevel=.03, rot=(90, 0, 0), smooth=False, holes=(), res=16):
    """A flat shape cut out, with a thickness and soft edges. pts: (x, y), or (x, y, r) to round that corner by r."""
    def rounded(p):
        if smooth: return p
        out, n = [], len(p)
        for i in range(n):
            a, b, c = Vector(p[i - 1][:2]), Vector(p[i][:2]), Vector(p[(i + 1) % n][:2]); r = p[i][2] if len(p[i]) > 2 else 0
            if not r: out.append(tuple(b)); continue
            u, v = (a - b), (c - b); lu, lv = u.length, v.length; u.normalize(); v.normalize(); d = min(r, lu * .49, lv * .49); s, e = b + u * d, b + v * d
            for k in range(9): t = k / 8; out.append(tuple(s * (1 - t) ** 2 + b * 2 * t * (1 - t) + e * t * t))
        return out
    c = bpy.data.curves.new("plate", "CURVE"); c.dimensions = "2D"; c.fill_mode = "BOTH"; c.extrude = max(0, depth / 2 - bevel); c.bevel_depth = bevel; c.bevel_resolution = 5; c.resolution_u = res
    for loop in (pts, *holes):
        p = rounded(loop); s = c.splines.new("BEZIER" if smooth else "POLY")
        if smooth:
            s.bezier_points.add(len(p) - 1)
            for q, xy in zip(s.bezier_points, p): q.co = (xy[0], xy[1], 0); q.handle_left_type = q.handle_right_type = "AUTO"
        else:
            s.points.add(len(p) - 1)
            for q, xy in zip(s.points, p): q.co = (xy[0], xy[1], 0, 1)
        s.use_cyclic_u = True
    o = bpy.data.objects.new("plate", c); bpy.context.scene.collection.objects.link(o); o.location = at; o.rotation_euler = [rad(a) for a in rot]; c.materials.append(mat(m) if isinstance(m, str) else m); return o


def rrect(w, h, r=.1): return [(-w / 2, -h / 2, r), (w / 2, -h / 2, r), (w / 2, h / 2, r), (-w / 2, h / 2, r)]


def round_poly(n, r, a0=0): return [(r * math.cos(2 * math.pi * i / n + a0), r * math.sin(2 * math.pi * i / n + a0)) for i in range(n)]


def blob(parts, m="skin", voxel=.03, smooth=8, at=(0, 0, 0)):
    """Balls run together into one body, as wax does: (r, (x, y, z)) or (r, (x, y, z), (sx, sy, sz))."""
    obs = []
    for p in parts: o = ball(p[0], p[1], m, p[2] if len(p) > 2 else (1, 1, 1), p[3] if len(p) > 3 else (0, 0, 0)); o.modifiers.clear(); obs.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; r = o.modifiers.new("r", "REMESH"); r.mode = "VOXEL"; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new("s", "SMOOTH"); s.factor = .6; s.iterations = smooth; o.location = Vector(o.location) + Vector(at); return o


def group(fn, at=(0, 0, 0), rot=(0, 0, 0), scale=1):
    """What fn builds, moved and turned as one."""
    have = set(bpy.data.objects); fn(); e = bpy.data.objects.new("group", None); bpy.context.scene.collection.objects.link(e)
    for o in [x for x in bpy.data.objects if x not in have and x is not e and x.parent is None]: o.parent = e
    e.location = at; e.rotation_euler = [rad(a) for a in rot]; e.scale = (scale,) * 3; bpy.context.view_layer.update(); return e


def studio(size=640, samples=96, shadow=.42):
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear(); s = bpy.context.scene; r = s.render; r.engine = "CYCLES"; c = s.cycles; c.samples = samples; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 8; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False
    r.resolution_x = r.resolution_y = size; r.film_transparent = True; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; s.view_settings.view_transform = "Khronos PBR Neutral"; s.view_settings.look = "None"; s.view_settings.exposure = .16
    w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]; tc = nt.nodes.new("ShaderNodeTexCoord"); sp = nt.nodes.new("ShaderNodeSeparateXYZ"); rp = nt.nodes.new("ShaderNodeValToRGB"); mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -1
    rp.color_ramp.elements[0].color = (.42, .38, .34, 1); rp.color_ramp.elements[1].color = (1, 1, 1, 1); rp.color_ramp.elements[0].position = .3; rp.color_ramp.elements[1].position = .85
    nt.links.new(tc.outputs["Generated"], sp.inputs[0]); nt.links.new(sp.outputs["Z"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], rp.inputs["Fac"]); nt.links.new(rp.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = .62
    for at, e, sz, col in (((-4.2, -4.4, 6.4), 560, 3.4, (1, .965, .91)), ((5.2, -3.2, 3.2), 120, 4.2, (.90, .95, 1)), ((1.4, 5.4, 4.6), 260, 3.0, (1, .98, .95))):
        d = bpy.data.lights.new("l", "AREA"); d.energy = e; d.size = sz; d.color = col; o = bpy.data.objects.new("l", d); s.collection.objects.link(o); o.location = at; o.rotation_euler = (-Vector(at)).to_track_quat("-Z", "Y").to_euler()
    cd = bpy.data.cameras.new("c"); cd.lens = 110; cd.sensor_width = 36; o = bpy.data.objects.new("c", cd); s.collection.objects.link(o); s.camera = o; s["shadow"] = shadow; return s


def shoot(path, fill=.86, view=(28, 24), dist=15, floor=True, up=None):
    """Point the camera, fill the frame with whatever was built, lay its shadow, and take the picture. view: (turn, height) in degrees."""
    s = bpy.context.scene; cam = s.camera; a, e = rad(view[0]), rad(view[1]); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for o in s.objects:
        if o.type not in ("MESH", "CURVE", "FONT") or o.hide_render: continue
        ev = o.evaluated_get(dg); me = ev.to_mesh()
        if me: n = max(1, len(me.vertices) // 1500); pts += [ev.matrix_world @ v.co for v in list(me.vertices)[::n]]; ev.to_mesh_clear()
    lo, hi = Vector([min(p[i] for p in pts) for i in range(3)]), Vector([max(p[i] for p in pts) for i in range(3)]); mid = (lo + hi) / 2
    cam.location = mid + d * dist; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler(); cam.data.shift_x = cam.data.shift_y = 0
    for _ in range(4):
        bpy.context.view_layer.update(); uv = [world_to_camera_view(s, cam, p) for p in pts]; x0, x1, y0, y1 = min(p.x for p in uv), max(p.x for p in uv), min(p.y for p in uv), max(p.y for p in uv)
        k = fill / max(x1 - x0, y1 - y0); cam.data.lens *= k; cam.data.shift_x = (cam.data.shift_x + (x0 + x1) / 2 - .5) * k; cam.data.shift_y = (cam.data.shift_y + ((y0 + y1) / 2 - .5) * s.render.resolution_y / s.render.resolution_x) * k
    if floor:
        # the floor sees one wide lamp from straight above and nothing else: a soft shadow under the thing, never a long one
        bpy.ops.mesh.primitive_plane_add(size=60, location=(mid.x, mid.y, lo.z - .002)); p = bpy.context.object; p.is_shadow_catcher = True; p.visible_glossy = p.visible_diffuse = p.visible_transmission = False
        wide = max(hi.x - lo.x, hi.y - lo.y); d = bpy.data.lights.new("under", "AREA"); d.energy = 260 * (wide / 2.4) ** 2; d.shape = "DISK"; d.size = wide * 1.5; u = bpy.data.objects.new("under", d); s.collection.objects.link(u); u.location = (mid.x, mid.y, lo.z + wide * 3.1)
        ground, rest = bpy.data.collections.new("ground"), bpy.data.collections.new("rest"); ground.objects.link(p); [rest.objects.link(o) for o in s.objects if o.type in ("MESH", "CURVE", "FONT") and o is not p]
        for l in [o for o in s.objects if o.type == "LIGHT"]: l.light_linking.receiver_collection = ground if l is u else rest
    s.render.filepath = path; bpy.ops.render.render(write_still=True)
    return path
