"""Small clay-and-gloss kit for Blender: materials, soft studio light, a wall that only catches shadows."""
import bpy, math, random
from mathutils import Vector, Matrix, noise
def hexc(h): h = h.lstrip('#'); f = lambda c: ((c / 255 + .055) / 1.055) ** 2.4 if c / 255 > .04045 else c / 255 / 12.92; return tuple(f(int(h[i:i + 2], 16)) for i in (0, 2, 4)) + (1,)
def reset(w, h, samples=48, exposure=0, look='None'):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.cycles.use_adaptive_sampling = True
    s.render.film_transparent = True; s.render.resolution_x = w; s.render.resolution_y = h; s.view_settings.view_transform = 'Standard'; s.view_settings.exposure = exposure; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '8'; s.render.threads_mode = 'AUTO'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .42; return s
def mat(name, color, rough=.38, sub=.0, coat=.25, metal=0, emit=0, subc=None):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; c = hexc(color); b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Subsurface Weight'].default_value = sub; b.inputs['Subsurface Radius'].default_value = (.12, .06, .04); b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    if emit: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emit
    return m
def put(o, m=None, parent=None, smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
    if parent: o.parent = parent
    return o
def link(name, data): o = bpy.data.objects.new(name, data); bpy.context.collection.objects.link(o); return o
def empty(loc=(0, 0, 0), rot=(0, 0, 0), scale=1): o = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = (scale,) * 3; return o
def mesh(name, v, f): me = bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in v], [], f); me.update(); return link(name, me)
def subsurf(o, n=2): m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = n; return o
def bevel(o, w=.05, n=4): m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = n; m.limit_method = 'ANGLE'; return o
def ball(r=1, loc=(0, 0, 0), sc=(1, 1, 1), m=None, parent=None, seg=40, rot=(0, 0, 0)):
    v, f = [], []; R = seg // 2
    for i in range(R + 1):
        for j in range(seg): t, p = math.pi * i / R, 2 * math.pi * j / seg; v.append((r * math.sin(t) * math.cos(p), r * math.sin(t) * math.sin(p), r * math.cos(t)))
    for i in range(R):
        for j in range(seg): f.append((i * seg + j, (i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg, i * seg + (j + 1) % seg))
    o = mesh('ball', v, f); o.scale = sc; o.location = loc; o.rotation_euler = rot; return put(o, m, parent)
def lathe(profile, m=None, parent=None, seg=72, loc=(0, 0, 0), rot=(0, 0, 0)):
    """profile: [(radius, z)...] turned around z"""
    v, f = [], []; n = len(profile)
    for j in range(seg): a = 2 * math.pi * j / seg; v += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for j in range(seg):
        for i in range(n - 1): k = (j + 1) % seg; f.append((j * n + i, k * n + i, k * n + i + 1, j * n + i + 1))
    o = mesh('lathe', v, f); o.location = loc; o.rotation_euler = rot; return put(o, m, parent)
def tube(pts, r, m=None, parent=None, taper=None, res=10, cyc=False, order=4):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = res; c.use_fill_caps = True; s = c.splines.new('NURBS'); s.points.add(len(pts) - 1); s.order_u = min(order, len(pts)); s.use_endpoint_u = not cyc; s.use_cyclic_u = cyc
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = taper[i] if taper else 1
    o = link('tube', c); o.data.materials.append(m) if m else None
    if parent: o.parent = parent
    return o
def box(sx, sy, sz, m=None, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), bev=.08):
    x, y, z = sx / 2, sy / 2, sz / 2; o = mesh('box', [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); o.location = loc; o.rotation_euler = rot; bevel(o, bev, 5); return put(o, m, parent)
def light(loc, size, energy, target=(0, 0, 0), color='#ffffff'):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = energy; l.size = size; l.color = hexc(color)[:3]; o = link('l', l); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def studio(k=1):
    """the wall is the x-z plane at y=0 and the camera looks along +y; key light from the upper left"""
    light((-4.5, -6, 6.5), 3.6, 640 * k); light((6, -7, 2), 6, 120 * k); light((0, -5, -5), 6, 50 * k)
def camera(x=0, z=0, dist=16, width=6, ortho=False, y=0, up=0):
    c = bpy.data.cameras.new('c'); o = link('c', c); s = bpy.context.scene; s.camera = o; o.location = (x, y - dist, z + up); o.rotation_euler = (math.pi / 2 - math.atan2(up, dist), 0, 0); r = s.render.resolution_x / s.render.resolution_y
    if ortho: c.type = 'ORTHO'; c.ortho_scale = width if r >= 1 else width / r
    else: c.sensor_fit = 'HORIZONTAL'; c.sensor_width = 36; c.lens = 36 * dist / width
    return o
def catcher(y=0): o = mesh('wall', [(-40, y, -40), (40, y, -40), (40, y, 40), (-40, y, 40)], [(0, 1, 2, 3)]); put(o, mat('wall', '#ffffff', .9, coat=0), smooth=False); o.is_shadow_catcher = True; return o
def shoot(path): bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
