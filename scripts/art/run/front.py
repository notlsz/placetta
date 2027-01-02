"""The front of a shop, to be painted in anybody's colors: python3 front.py <folder> [pixels wide] [samples] [front|awning|all]

There is no wall in it: the page is the wall, in the brand's own color, and this is what hangs on it: a window, a door, an awning, and the
shadow they throw. Two pictures, from one camera:
  front.png    the window, the door, the plant and the pavement, with the awning's shadow on them and on the wall, and no awning
  awning.png   the awning alone, in white: its light and its edge. The page paints the brand's stripes and lays this over them
and front.json: where the awning's corners, the glass and the sign's place fall in the picture, so the page can find them.
"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "emoji"))
from kit import *

OUT, WIDE, N, WHAT = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 720, int(sys.argv[3]) if len(sys.argv) > 3 else 32, sys.argv[4] if len(sys.argv) > 4 else "all"
W, H = 7.0, 4.35                       # meters across and up, at the wall
AW = dict(x=.35, w=5.15, top=2.86, out=1.02, drop=.50, lip=.25)   # the awning: middle, width, height on the wall, how far out, how far down, the valance
WIN = dict(x=1.42, z=1.52, w=2.72, h=1.62)
os.makedirs(OUT, exist_ok=True)


def scene():
    s = studio(64, N); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type == "LIGHT"]
    s.render.resolution_x, s.render.resolution_y = WIDE, round(WIDE * H / W); s.view_settings.exposure = 0
    bg = s.world.node_tree; [bg.links.remove(l) for l in list(bg.links)]; b = bg.nodes["Background"]; o = [n for n in bg.nodes if n.type == "OUTPUT_WORLD"][0]; bg.links.new(b.outputs[0], o.inputs[0]); b.inputs["Color"].default_value = (.93, .96, 1, 1); b.inputs["Strength"].default_value = .74
    for at, e, sz, col, to in (((-5.2, -7.5, 7.6), 900, 1.7, (1, .955, .88), (.6, 0, 1.2)), ((6, -9, 3), 200, 6, (.92, .96, 1), (0, 0, 1.5))):
        d = bpy.data.lights.new("l", "AREA"); d.energy = e; d.size = sz; d.color = col; q = bpy.data.objects.new("l", d); s.collection.objects.link(q); q.location = at; q.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    cam = s.camera; cam.location = (0, -16, 1.62); cam.rotation_euler = (rad(90), 0, 0); cam.data.sensor_width = 36; cam.data.lens = 36 * 16 / W; cam.data.shift_y = (H / 2 - .34 - 1.62) / W; cam.data.clip_end = 60; return s


def front():
    cream, trim, dark = mat("#F4EFE6", .4, coat=.4), mat("#FBF8F2", .36, coat=.5), mat("#2B2F36", .4)
    # the pavement, a step, and a low plinth so the wall stands on something
    box((12, 4.2, .30), (0, -1.9, -.15), mat("#D9D4CC", .85, "matte"), .02); [box((.014, 4.2, .01), (x, -1.9, .001), mat("#B9B3AA", .9, "matte"), .001) for x in (-4.5, -3.0, -1.5, 0, 1.5, 3.0, 4.5)]; box((12, .014, .01), (0, -2.35, .001), mat("#B9B3AA", .9, "matte"), .001)
    # the window: a deep frame, three shelves in warm light, and glass
    x, z, w, h = WIN["x"], WIN["z"], WIN["w"], WIN["h"]; f = .10
    for a in ((w + f * 2, f, x, z + h / 2 + f / 2), (w + f * 2, f, x, z - h / 2 - f / 2)): box((a[0], .20, a[1]), (a[2], -.05, a[3]), trim, .022)
    for a in (x - w / 2 - f / 2, x + w / 2 + f / 2): box((f, .20, h), (a, -.05, z), trim, .022)
    box((w + f * 2 + .14, .34, .075), (x, -.13, z - h / 2 - f - .03), trim, .022)
    back = mat("#F7E3BF", .8, "matte"); box((w, .04, h), (x, .74, z), back, .001); box((w, .80, .03), (x, .36, z - h / 2 - .01), back, .001); box((w, .80, .03), (x, .36, z + h / 2 + .01), back, .001); [box((.03, .80, h), (x + d * (w / 2 + .01), .36, z), back, .001) for d in (-1, 1)]
    for zz in (z + .30, z - .26): box((w - .04, .46, .04), (x, .40, zz), mat("#C9935B", .5, "wood"), .012)
    for zz in (z + h / 2 - .05, z + .27, z - .29):
        d = bpy.data.lights.new("s", "AREA"); d.energy = 13 if zz > z + .5 else 7; d.shape = "RECTANGLE"; d.size = w * .9; d.size_y = .08; d.color = (1, .82, .56); o = bpy.data.objects.new("s", d); bpy.context.scene.collection.objects.link(o); o.location = (x, .22, zz - .02)
    # the door: painted, half glass, a brass handle, a step
    dx, dw, dh = -1.02, .98, 2.20; paint = mat("#F7F3EA", .32, coat=.7); box((dw + .24, .22, .12), (dx, -.05, dh + .08), trim, .022); [box((.12, .22, dh + .04), (dx + d * (dw / 2 + .06), -.05, dh / 2), trim, .022) for d in (-1, 1)]; box((dw + .5, .5, .09), (dx, -.26, .045), mat("#CFC9BF", .8, "matte"), .02)
    box((dw, .07, .74), (dx, 0, .46), paint, .012); box((dw - .30, .03, .44), (dx, -.045, .46), paint, .02); [box((.13, .07, dh - .09), (dx + d * (dw / 2 - .065), 0, dh / 2 + .04), paint, .012) for d in (-1, 1)]; box((dw, .07, .15), (dx, 0, dh - .03), paint, .012); box((dw, .07, .10), (dx, 0, .86), paint, .012)
    box((dw - .1, .9, .02), (dx, .6, .08), mat("#B98A58", .6, "wood"), .001); box((dw + .6, .04, dh), (dx, 1.3, dh / 2), mat("#F3DDB4", .8, "matte"), .001); d = bpy.data.lights.new("d", "AREA"); d.energy = 20; d.size = .7; d.color = (1, .84, .6); o = bpy.data.objects.new("d", d); bpy.context.scene.collection.objects.link(o); o.location = (dx, .6, 2.1)
    rod((dx + .36, -.09, .98), (dx + .36, -.09, 1.30), .018, mat("#D3A04A", kind="metal", r=.22), .004); [rod((dx + .36, -.02, q), (dx + .36, -.09, q), .012, mat("#D3A04A", kind="metal", r=.22), .002) for q in (1.02, 1.26)]
    g = mat("#CFE2EA", .02, "clear", a=.10); box((dw - .26, .012, 1.16), (dx, -.01, 1.50), g, .001); box((w, .012, h), (x, -.06, z), g, .001)
    # a tree in a pot, between the window and the edge
    px = 3.02; lathe([(0, 0), (.17, 0), (.215, .40), (.225, .42), (.19, .42), (.18, .36), (0, .36)], (px, -.44, 0), mat("#F4EFE6", .6, coat=.2)); rod((px, -.44, .3), (px, -.44, .98), .022, mat("#7B5A3C", .8, "matte")); random.seed(4)
    for i in range(64):
        a, b, r = random.uniform(0, 6.28), random.uniform(-1, 1), .27 * random.uniform(.72, 1.0); q = math.sqrt(1 - b * b); ball(random.uniform(.062, .09), (px + math.cos(a) * q * r, -.44 + math.sin(a) * q * r, 1.20 + b * r * 1.02), mat(random.choice(("#5E9A6B", "#6FAA78", "#4F8A5E")), .75, "matte"), (1, 1, .84))
    # two lamps over the sign's place
    for lx in (-1.15, 1.85):
        k = mat("#2B2F36", .35, coat=.6); tube([(lx, 0, 3.66), (lx, -.20, 3.76), (lx, -.36, 3.66)], .013, k); lathe([(0, .09), (.03, .09), (.045, .05), (.105, -.015), (.098, -.02), (.035, .035), (0, .04)], (lx, -.37, 3.59), k, 48); ball(.03, (lx, -.37, 3.595), mat("#FFE7BC", .5, "glow", e=6))


def awning():
    a = AW; white = mat("#FFFFFF", .78, "cloth"); x0, x1, t, o, d, l = a["x"] - a["w"] / 2, a["x"] + a["w"] / 2, a["top"], a["out"], a["drop"], a["lip"]; n = 15; u = a["w"] / n; v, f = [], []
    th = .018; rows = 10
    def sheet(pts, name):
        me = bpy.data.meshes.new(name); k = len(pts); v = [(x, p[0], p[1]) for x in [x0 + (x1 - x0) * i / 60 for i in range(61)] for p in pts]; f = [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(60) for j in range(k - 1)]; me.from_pydata(v, [], f); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); me.materials.append(white); [setattr(p, "use_smooth", True) for p in me.polygons]; s = ob.modifiers.new("s", "SOLIDIFY"); s.thickness = th; return ob
    out = [sheet([(-o * i / rows, t - d * i / rows - .025 * math.sin(math.pi * i / rows)) for i in range(rows + 1)], "slope")]
    # the valance: scallops, one a stripe of the white one; the page's own stripes need not fall on them
    for i in range(n): cx = x0 + u * (i + .5); out.append(plate([(-u / 2, 0), (u / 2, 0), (u / 2, -l + u * .32)] + [(u / 2 * math.cos(rad(k)), -l + u * .32 - u * .32 * math.sin(rad(k))) for k in range(12, 180, 12)] + [(-u / 2, -l + u * .32)], th, (cx, -o - .002, t - d), white, .006))
    # its two cheeks and the bar it hangs from
    for x in (x0 + .006, x1 - .006): me = bpy.data.meshes.new("cheek"); me.from_pydata([(x, 0, t), (x, -o, t - d), (x, 0, t - d)], [], [(0, 1, 2)]); ob = bpy.data.objects.new("cheek", me); bpy.context.scene.collection.objects.link(ob); me.materials.append(white); out.append(ob)
    out.append(box((a["w"] + .04, .07, .07), (a["x"], -.03, t + .02), white, .02)); return out


def wall(z0=0):
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, .02, 10), rotation=(rad(90), 0, 0)); p = bpy.context.object; x, z, w, h = WIN["x"], WIN["z"], WIN["w"], WIN["h"]
    # the wall has holes where the window and the door are: a plane cut round them, seen only by the shadows that fall on it
    bpy.data.objects.remove(p); v, f = [], []; xs = [-20, -1.02 - .49, -1.02 + .49, x - w / 2, x + w / 2, 20]; zs = [-.0, z - h / 2, 2.20, z + h / 2, 20]; zs = sorted(set(zs))
    for i in range(len(xs) - 1):
        for j in range(len(zs) - 1):
            cx, cz = (xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2
            if (abs(cx + 1.02) < .49 and cz < 2.20) or (abs(cx - x) < w / 2 and abs(cz - z) < h / 2): continue
            k = len(v); v += [(xs[i], .02, zs[j]), (xs[i + 1], .02, zs[j]), (xs[i + 1], .02, zs[j + 1]), (xs[i], .02, zs[j + 1])]; f.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new("wall"); me.from_pydata(v, [], f); o = bpy.data.objects.new("wall", me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat("#FFFFFF", .9, "matte")); o.is_shadow_catcher = True; return o


def say(s):
    cam = s.camera; P = lambda x, y, z: [round(v, 5) for v in (lambda q: (q.x, 1 - q.y))(world_to_camera_view(s, cam, Vector((x, y, z))))]; a = AW; x0, x1, t, o, d, l = a["x"] - a["w"] / 2, a["x"] + a["w"] / 2, a["top"], a["out"], a["drop"], a["lip"]; x, z, w, h = WIN["x"], WIN["z"], WIN["w"], WIN["h"]
    json.dump(dict(wide=W, high=H, slope=[P(x0, 0, t), P(x1, 0, t), P(x1, -o, t - d), P(x0, -o, t - d)], lip=[P(x0, -o, t - d), P(x1, -o, t - d), P(x1, -o, t - d - l), P(x0, -o, t - d - l)], glass=[P(x - w / 2, -.06, z + h / 2), P(x + w / 2, -.06, z - h / 2)], shelves=[P(x - w / 2, .2, q) for q in (z - h / 2, z - .24, z + .32)], door=[P(-1.02 - .49, 0, 2.2), P(-1.02 + .49, 0, 0)], sign=[P(x0, 0, 3.52), P(x1, 0, 3.04)], ground=P(0, -.9, 0)[1], metre=round(P(1, -.9, 0)[0] - P(0, -.9, 0)[0], 5)), open(f"{OUT}/front.json", "w"))


for what in (("front", "awning") if WHAT == "all" else (WHAT,)):
    s = scene(); front(); a = awning(); w = wall(); bpy.context.view_layer.update(); say(s)
    if what == "front": [setattr(o, "visible_camera", False) for o in a]
    else:
        for o in s.objects:
            if o.type in ("MESH", "CURVE") and o not in a: o.visible_camera = False
    s.render.filepath = f"{OUT}/{what}.png"; import time; t = time.time(); bpy.ops.render.render(write_still=True); print(what, round(time.time() - t, 1), "s", flush=True)
