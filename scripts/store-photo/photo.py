"""The store's photographs, taken once with a light simulator (Blender's Cycles, as a Python module: pip install bpy).

   python3 photo.py <folder with export.ts's files> <out.png> <view> [w h samples] [--day=today|opening] [--ev=.5 and any other setting in views.json]

A visitor gets pictures: nothing is worked out on their phone. The store's own axes are x right, y up, z to the street;
Blender's are x right, y away, z up."""
import bpy, json, math, os, sys, numpy as np
from mathutils import Vector
arg = [a for a in sys.argv[1:] if not a.startswith("--")]; opt = {a[2:].split("=")[0]: a.split("=")[1] if "=" in a else True for a in sys.argv[1:] if a.startswith("--")}
folder, out, view = arg[:3]; VIEWS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "views.json")))   # where the photographer stands
for k, v in {**VIEWS["light"], **VIEWS[view].get("light", {}), **(VIEWS["bare"] if opt.get("day") == "today" else {}), **(VIEWS[view].get("bare", {}) if opt.get("day") == "today" else {})}.items(): opt.setdefault(k, v)   # the hour and the exposure each is taken at
w, h, samples = (int(v) for v in (arg[3:6] or (820, 540, 48)))
spec = json.load(open(f"{folder}/store.json")); load = lambda n, t, k: np.fromfile(f"{folder}/{n}.bin", dtype=t).reshape(-1, k)
pos, nor, uv, mat, part = load("pos", np.float32, 3), load("nor", np.float32, 3), load("uv", np.float32, 2), load("mat", np.uint8, 6), np.fromfile(f"{folder}/part.bin", dtype=np.uint8)
turn = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1); P = lambda p: Vector((p[0], -p[2], p[1])); linear = lambda c: float((c / 255) ** 2.2); hexa = lambda s: tuple(linear(int(s[i:i + 2], 16)) for i in (1, 3, 5))
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene; scene.render.engine = "CYCLES"; cy = scene.cycles; NAME = {v: k for k, v in spec["materials"].items()}
words = bpy.data.images.load(f"{folder}/sheet.png"); words.colorspace_settings.name = "Non-Color"; boards = bpy.data.images.load(f"{folder}/boards.png") if os.path.exists(f"{folder}/boards.png") else words   # what the screens over the counter show: pictures taken on this same set

class Paint:
    """A material put together from a few words."""
    def __init__(s, title): s.m = bpy.data.materials.new(title); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.end = s.n("OutputMaterial")
    def n(s, kind, props=None, **ins):
        x = s.t.nodes.new("ShaderNode" + kind)
        for k, v in (props or {}).items(): setattr(x, k, v)
        for k, v in ins.items(): s.to(x, k, v)
        return x
    def to(s, x, k, v):
        q = x.inputs[int(k[1:])] if k[0] == "i" and k[1:].isdigit() else x.inputs[k.replace("_", " ")]
        if isinstance(v, bpy.types.Node): v = v.outputs[0]
        if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, q)
        elif q.type == "RGBA": q.default_value = (*v, 1)[:4] if isinstance(v, tuple) else (v, v, v, 1)
        else: q.default_value = v
    def math(s, op, a, b=0.0, c=0.0): return s.n("Math", {"operation": op}, i0=a, i1=b, i2=c)
    def ramp(s, f, *stops, hard=False):
        r = s.n("ValToRGB", i0=f); e = r.color_ramp.elements; r.color_ramp.interpolation = "CONSTANT" if hard else "EASE"
        while len(e) < len(stops): e.new(.5)
        for q, (at, c) in zip(e, stops): q.position = at; q.color = (*c, 1) if isinstance(c, tuple) else (c, c, c, 1)
        return r
    def mix(s, f, a, b, how="MIX"): x = s.n("MixRGB", {"blend_type": how}, i0=f, i1=a, i2=b); return x
    def here(s, sx=1, sy=1, sz=1, of="Object"): c = s.n("TexCoord").outputs[of]; m = s.n("Mapping", i0=c); m.inputs[3].default_value = (sx, sy, sz); return m
    def grain(s, x=1, y=1): return s.here(x, y, 1, "UV")
    def noise(s, v, scale, detail=3.0, rough=.55, twist=0.0): return s.n("TexNoise", Vector=v, Scale=scale, Detail=detail, Roughness=rough, Distortion=twist)
    def bump(s, f, k, d, then=None):
        b = s.n("Bump", Strength=k, Distance=d, Height=f)
        if then: s.to(b, "Normal", then)
        return b
    def body(s, **ins): b = s.n("BsdfPrincipled", **ins); s.t.links.new(b.outputs[0], s.end.inputs[0]); return b
    def out(s, x): s.t.links.new(x.outputs[0], s.end.inputs[0])

shade = lambda c, k: tuple(min(1.0, q * k) for q in c)
def oak(p, c, v):
    g = p.grain(); warp = p.noise(p.grain(.55, 1.6), 1.0, 4); m = p.n("Mapping", i0=g); m.inputs[3].default_value = (.32, 1, 1)
    ring = p.n("TexWave", {"wave_type": "BANDS", "bands_direction": "Y", "wave_profile": "SAW"}, Vector=m, Scale=7.5, Distortion=5.2, Detail=3.0); p.to(ring, "Detail Scale", 1.3)
    fine = p.noise(p.grain(5, 330), 1.0, 5, .62); pore = p.noise(p.grain(16, 720), 1.0, 2, .5); broad = p.noise(p.grain(.8, 5.5), 1.0, 3)
    a = p.mix(ring, shade(c, 1.12), shade(c, .74)); a = p.mix(p.math("MULTIPLY", fine, .55), a, shade(c, .52)); a = p.mix(p.math("MULTIPLY", broad, .5), a, shade(c, 1.28)); dark = p.ramp(pore, (.60, 0.0), (.70, 1.0)); a = p.mix(p.math("MULTIPLY", dark, .42), a, shade(c, .3))
    r = p.math("ADD", p.math("MULTIPLY", fine, .22), .30); p.body(Base_Color=a, Roughness=r, Normal=p.bump(p.math("SUBTRACT", fine, p.math("MULTIPLY", dark, .6)), .22, .0005))
def chips(p, base, sizes, co):
    a = base; bent = p.n("VectorMath", {"operation": "ADD"}, i0=co, i1=p.n("VectorMath", {"operation": "SCALE"}, i0=p.noise(co, 60, 2).outputs[1], Scale=.012).outputs[0])
    for scale, keep in sizes:
        who = p.n("TexVoronoi", Vector=bent, Scale=scale).outputs["Color"]; far = p.n("TexVoronoi", {"feature": "DISTANCE_TO_EDGE"}, Vector=bent, Scale=scale); q = p.n("SeparateColor", i0=who)
        tone = p.ramp(q.outputs[1], (0, hexa("#CFC6B6")), (.3, hexa("#A59B8C")), (.52, hexa("#B58E63")), (.68, hexa("#7F766B")), (.84, hexa("#54483E")), (.95, hexa("#2F2F31")), hard=True)
        on = p.math("MULTIPLY", p.ramp(far, (.05, 0.0), (.085, 1.0)), p.math("LESS_THAN", q.outputs[0], keep)); a = p.mix(on, a, tone)
    return a
def make(kind, v, c, outside):
    p = Paint(f"{kind}-{v}"); co = p.here()
    if kind == "paint" and v != 2:
        big = p.noise(co, .9, 5, .6); a = p.mix(big, shade(c, .965), shade(c, 1.015)); roll = p.noise(co, 240, 3, .6); p.body(Base_Color=a, Roughness=.62, Normal=p.bump(p.math("ADD", p.math("MULTIPLY", roll, .5), p.noise(co, 7, 3)), .10, .0035))
    elif kind == "paint": b = p.body(Base_Color=p.mix(p.noise(co, 2, 4), shade(c, .94), shade(c, 1.05)), Roughness=.34, Normal=p.bump(p.noise(co, 420, 2), .05, .0006))
    elif kind == "floor":
        a = chips(p, p.mix(p.noise(co, 2.2, 5), shade(c, .93), shade(c, 1.04)), ((210, .5), (92, .42), (46, .17)), co); xyz = p.n("SeparateXYZ", i0=co)
        far = lambda q, off: p.math("ABSOLUTE", p.math("SUBTRACT", p.math("FRACT", p.math("ADD", p.math("DIVIDE", q, 1.6), off)), .5)); near = p.math("MINIMUM", far(xyz.outputs[0], 0.0), far(xyz.outputs[1], .375)); strip = p.math("LESS_THAN", near, .0014)
        smear = p.noise(co, 1.7, 6, .65); worn = p.noise(co, 28, 4); r = p.math("ADD", p.math("MULTIPLY", smear, .16), p.math("ADD", p.math("MULTIPLY", worn, .05), .06))
        p.body(Base_Color=p.mix(strip, a, hexa("#B98B46")), Metallic=strip, Roughness=p.mix(strip, r, .3), Normal=p.bump(p.noise(co, 3.2, 2), .03, .003))
    elif kind == "oak": oak(p, c, v)
    elif kind == "stone" and v == 1: p.body(Base_Color=chips(p, c, ((150, .5), (64, .3)), co), Roughness=.2)
    elif kind == "stone":
        cloud = p.noise(co, 1.8, 6, .6, 1.2); vein = p.math("ABSOLUTE", p.math("SUBTRACT", p.noise(co, 1.1, 5, .55, 2.6), .5)); a = p.mix(cloud, shade(c, .95), shade(c, 1.03)); a = p.mix(p.math("MULTIPLY", p.ramp(vein, (0, 1.0), (.018, 0.0)), .34), a, hexa("#8F887D")); fleck = p.ramp(p.noise(co, 640, 2), (.66, 0.0), (.72, 1.0))
        p.body(Base_Color=p.mix(p.math("MULTIPLY", fleck, .25), a, hexa("#7C766C")), Roughness=p.math("ADD", p.math("MULTIPLY", p.noise(co, 5, 4), .12), .09))
    elif kind == "tile":
        z = (.1, .1) if v == 1 else (.066, .2); g = p.grain(1 / z[0], 1 / z[1]); cell = p.n("VectorMath", {"operation": "FLOOR"}, i0=g).outputs[0]; rnd = p.n("TexWhiteNoise", {"noise_dimensions": "3D"}, i0=cell); f = p.n("SeparateXYZ", i0=p.n("VectorMath", {"operation": "FRACTION"}, i0=g).outputs[0]); edge = lambda q, k: p.math("MULTIPLY", p.math("MINIMUM", q, p.math("SUBTRACT", 1.0, q)), k); e = p.math("MINIMUM", edge(f.outputs[0], z[0]), edge(f.outputs[1], z[1]))
        face = p.ramp(p.math("MULTIPLY", e, 100.0), (.10, 0.0), (.19, 1.0)); roll = p.ramp(p.math("MULTIPLY", e, 100.0), (.08, 0.0), (.7, 1.0)); a = p.mix(rnd.outputs[0], shade(c, .80 if v == 0 else .94), shade(c, 1.08)); a = p.mix(p.noise(co, 30, 3), a, shade(c, .9)); tilt = p.n("VectorMath", {"operation": "SCALE"}, i0=p.n("VectorMath", {"operation": "SUBTRACT"}, i0=rnd.outputs[1], i1=(.5, .5, .5)).outputs[0], Scale=.035 if v == 0 else .012)
        n = p.n("VectorMath", {"operation": "NORMALIZE"}, i0=p.n("VectorMath", {"operation": "ADD"}, i0=p.n("NewGeometry").outputs["Normal"], i1=tilt.outputs[0]).outputs[0]).outputs[0]
        b = p.bump(p.math("ADD", roll, p.math("MULTIPLY", p.noise(co, 16, 2), .22)), .55, .0022); p.to(b, "Normal", n); p.body(Base_Color=p.mix(face, hexa("#B9B4AA"), a), Roughness=p.mix(face, .8, .055), Normal=b)
    elif kind in ("steel", "brass"):
        k = p.noise(p.grain(1.4, 420), 1.0, 3, .5); smear = p.noise(co, 6, 5, .6); a = shade(c, .86) if kind == "steel" else hexa("#C79A55"); r = .24 if kind == "steel" else .2; p.body(Base_Color=p.mix(smear, shade(a, .94), shade(a, 1.03)), Metallic=1.0, Roughness=p.math("ADD", p.math("MULTIPLY", smear, .16), p.math("ADD", p.math("MULTIPLY", k, .08), r - .08)), Normal=p.bump(k, .05, .0005))
    elif kind == "iron": p.body(Base_Color=shade(c, 1.15), Roughness=p.math("ADD", p.math("MULTIPLY", p.noise(co, 12, 4), .14), .34), Normal=p.bump(p.noise(co, 1100, 2), .08, .0004))
    elif kind == "cloth":
        g = p.grain(); weave = p.math("MULTIPLY", p.n("TexWave", {"bands_direction": "X"}, Vector=g, Scale=230.0, Distortion=.6), p.n("TexWave", {"bands_direction": "Y"}, Vector=g, Scale=230.0, Distortion=.6)); mot = p.noise(p.grain(90, 90), 1.0, 4, .7); a = p.mix(p.math("ADD", p.math("MULTIPLY", weave, .5), p.math("MULTIPLY", mot, .5)), shade(c, .72), shade(c, 1.3))
        p.body(Base_Color=a, Roughness=.88, Sheen_Weight=.32, Sheen_Roughness=.45, Normal=p.bump(p.math("ADD", weave, p.math("MULTIPLY", p.noise(co, 14, 3), 1.6)), .28, .0016))
    elif kind == "leaf":
        rnd = p.noise(co, 9, 2); a = p.mix(rnd, shade(c, .7), shade(c, 1.35)); b = p.n("BsdfPrincipled", Base_Color=a, Roughness=.46, Specular_IOR_Level=.3, Normal=p.bump(p.noise(p.grain(60, 240), 1.0, 3), .16, .0009)); tr = p.n("BsdfTranslucent", i0=p.mix(.5, a, hexa("#9DBB4E"))); p.out(p.n("MixShader", i0=.26, i1=b, i2=tr))
    elif kind == "clay": spot = p.ramp(p.noise(co, 420, 3), (.62, 0.0), (.70, 1.0)); p.body(Base_Color=p.mix(p.math("MULTIPLY", spot, .4), p.mix(p.noise(co, 12, 4), shade(c, .93), shade(c, 1.04)), shade(c, .45)), Roughness=.24, Coat_Weight=.3, Coat_Roughness=.1, Normal=p.bump(p.noise(co, 22, 3), .1, .002))
    elif kind == "plastic": p.body(Base_Color=c, Roughness=.16 if v == 1 else .36, Normal=p.bump(p.noise(co, 700, 2), .03, .0004))
    elif kind == "screen":
        ink = p.n("TexImage", {"image": words}, Vector=p.n("TexCoord").outputs["UV"]).outputs[0]
        lit = p.n("TexImage", {"image": boards}, Vector=p.n("TexCoord").outputs["UV"]).outputs[0] if v < 3 else p.mix(ink, shade(c, .8), (.05, .1, .2)) if v == 8 else c; e = p.n("Emission", i0=lit, i1=1.5 if v < 3 else .8); g = p.n("BsdfGlossy", i0=(1, 1, 1), i1=.12); f = p.n("Fresnel", i0=1.45); mx = p.n("AddShader", i0=e, i1=p.n("MixShader", i0=f, i1=p.n("BsdfTransparent", i0=(0, 0, 0)), i2=g)); p.out(mx)
    elif kind == "glow": e = p.n("Emission", i0=c, i1={0: 13.0, 1: 40.0, 2: 9.0, 3: 7.0}.get(v, 6.0)); p.out(e)
    elif kind == "paper": p.body(Base_Color=shade(c, .97), Roughness=.6, Subsurface_Weight=.12)
    elif kind == "soil": p.body(Base_Color=p.mix(p.noise(co, 90, 4), shade(c, .4), shade(c, 1.5)), Roughness=.95, Normal=p.bump(p.noise(co, 130, 4), .9, .01))
    elif kind == "food":
        big = p.noise(co, 55, 4); top = p.n("SeparateXYZ", i0=p.n("NewGeometry").outputs["Normal"]).outputs[2]; crust = p.mix(p.ramp(top, (.1, 0.0), (.95, 1.0)), shade(c, 1.15), shade(c, .52)) if v == 1 else p.mix(big, shade(c, .8), shade(c, 1.15)); p.body(Base_Color=p.mix(p.math("MULTIPLY", big, .4), crust, shade(c, .8)), Roughness=.3 if v in (1, 3) else .7, Subsurface_Weight=.2, Subsurface_Scale=.01, Normal=p.bump(p.noise(co, 160 if v != 3 else 420, 3), .35, .003 if v != 3 else .0012))
    elif kind == "label":
        ink = p.n("TexImage", {"image": words}, Vector=p.n("TexCoord").outputs["UV"]).outputs[0]
        if v == 2: p.out(p.n("Emission", i0=p.mix(ink, (.75, .72, .7), shade(c, .8)), i1=1.6))
        elif v == 7:
            q = p.n("SeparateXYZ", i0=p.n("TexCoord").outputs["UV"]); x, y = q.outputs[0], q.outputs[1]; hill = lambda b, a, k, f: p.math("LESS_THAN", y, p.math("ADD", b, p.math("MULTIPLY", a, p.math("SINE", p.math("ADD", p.math("MULTIPLY", x, k), f))))); d = p.math("SQRT", p.math("ADD", p.math("POWER", p.math("MULTIPLY", p.math("SUBTRACT", x, .64), 1.5), 2.0), p.math("POWER", p.math("SUBTRACT", y, .6), 2.0)))
            a = p.mix(p.math("LESS_THAN", d, .17), hexa("#D9CFBB"), hexa("#C9704A")); a = p.mix(hill(.36, .09, 4.2, .6), a, shade(c, .8)); a = p.mix(hill(.24, .07, 5.1, 2.4), a, shade(c, .4)); a = p.mix(hill(.13, .05, 3.3, 4.4), a, hexa("#2C3A40")); e = p.math("MINIMUM", p.math("MULTIPLY", p.math("MINIMUM", x, p.math("SUBTRACT", 1.0, x)), 1.47), p.math("MINIMUM", y, p.math("SUBTRACT", 1.0, y))); a = p.mix(p.math("LESS_THAN", e, .045), a, hexa("#E9E4D8")); p.body(Base_Color=p.mix(p.math("MULTIPLY", p.noise(co, 300, 3), .12), a, (.8, .78, .72)), Roughness=.75)
        elif v == 4: p.out(p.n("BsdfTransparent"))
        else: a = p.mix(ink, c, (.05, .052, .06) if v == 0 else (.8, .78, .74)); p.body(Base_Color=a, Roughness=.7 if v == 0 else .45)
    elif kind == "rubber": k = p.n("TexWave", {"bands_direction": "Y"}, Vector=co, Scale=14.0); p.body(Base_Color=shade(c, .8), Roughness=.92, Normal=p.bump(p.math("ADD", k, p.noise(co, 500, 2)), .6, .004))
    else: p.body(Base_Color=c, Roughness=.6)
    return p.m

# every material, and the store as one thing a part: some of it is a drawing today
solid = spec["solid"]; keys, which = np.unique(mat[:solid], axis=0, return_inverse=True); which = which.ravel(); mats = [make(NAME[int(m)], int(v), (linear(r), linear(g), linear(b)), int(o)) for m, v, o, r, g, b in keys]
def thing(title, keep, idx, paints, smooth=True):
    t = np.nonzero(keep)[0]; n = len(t)
    if not n: return None
    v = (t[:, None] * 3 + np.arange(3)).ravel(); m = bpy.data.meshes.new(title); m.vertices.add(3 * n); m.vertices.foreach_set("co", turn(pos[v]).ravel()); m.loops.add(3 * n); m.loops.foreach_set("vertex_index", np.arange(3 * n)); m.polygons.add(n); m.polygons.foreach_set("loop_start", np.arange(0, 3 * n, 3)); m.polygons.foreach_set("loop_total", np.full(n, 3))
    m.uv_layers.new(name="uv").data.foreach_set("uv", uv[v].ravel()); used, slot = np.unique(idx[t], return_inverse=True); m.polygons.foreach_set("material_index", slot.ravel().astype(np.int32))
    for u in used: m.materials.append(paints[u])
    m.update(); m.validate(clean_customdata=False)
    if smooth: m.polygons.foreach_set("use_smooth", np.ones(n, dtype=bool)); m.normals_split_custom_set(turn(nor[v]).tolist())
    o = bpy.data.objects.new(title, m); scene.collection.objects.link(o); return o
full = np.zeros(len(part), dtype=bool); full[:solid] = True; IDX = np.concatenate([which, np.zeros(len(part) - solid, dtype=which.dtype)]); PART = spec["parts"]; hide = {PART[k] for k in ("patio", "bar", "scale", "music", "bins", "board")} | set(range(PART["binder"], PART["binder"] + 8)); hide -= {PART[k] for k in str(opt.get("with", "")).split(",") if k in PART}
real = {PART["shell"], PART["door"]}; today = opt.get("day") == "today"; things = {}
for q in sorted(set(part[:solid].tolist())):
    if q in hide or (today and q not in real) or (view == "garage" and q != PART["sign"]): continue
    things[q] = thing(f"part{q}", full & (part == q) & (pos.reshape(-1, 3, 3)[:, :, 2].mean(1) < .19 if view in ("poster", "garage") and q == PART["sign"] else True), IDX, mats)
# glass: what it reflects over what is behind it, so the street can be put behind it later
def clear(kind):   # as much light back as glass gives, from either side of it
    p = Paint(f"glass{kind}"); edge = p.math("POWER", p.n("LayerWeight", i0=.5).outputs["Facing"], 5.0); f = p.math("ADD", .07 if kind == 0 else .06, p.math("MULTIPLY", edge, .9)); g = p.n("BsdfGlossy", i0=(1, 1, 1), i1=.0 if kind == 0 else .015); tint = (.97, .985, .975) if kind == 0 else (.95, .965, .96); p.out(p.n("MixShader", i0=f, i1=p.n("BsdfTransparent", i0=tint), i2=g)); return p.m
panes = [clear(0), clear(1), clear(2)]; GL = np.zeros(len(part), dtype=np.int64); GL[solid:] = np.minimum(2, mat[solid:, 1]); glass = ~full
outdoors = view in ("front", "poster", "garage")
for q in sorted(set(part[solid:].tolist())):
    if view == "garage" or q in hide or (today and q not in real) or (not outdoors and q in (PART["shell"], PART["door"])): continue
    things[1000 + q] = thing(f"glass{q}", glass & (part == q), GL, panes)


if view in ("poster", "garage"):   # the shop front straight on: a white sign to be tinted later, the door shut, paper on the windows until it opens
    white = Paint("signwhite"); co = white.here(); white.body(Base_Color=white.mix(white.noise(co, 1.2, 5), (.80, .80, .79), (.88, .88, .87)), Roughness=.42, Normal=white.bump(white.noise(co, 160, 3), .05, .0012))
    o = things.get(PART["sign"])
    if o:
        for i, m in enumerate(o.data.materials):
            if not m.name.startswith("iron"): o.data.materials[i] = white.m
    if "open" not in opt and view == "poster":
        from mathutils import Matrix
        hinge = P((-.555, 0, -.11)); R = Matrix.Translation(hinge) @ Matrix.Rotation(float(opt.get("shut", -1.36)), 4, "Z") @ Matrix.Translation(-hinge)
        for q in (PART["door"], 1000 + PART["door"]):
            if things.get(q): things[q].matrix_world = R @ things[q].matrix_world
    if "paper" in opt and view == "poster":
        import random as _r; _r.seed(5)
        tone = hexa(str(opt.get("tone", "#C79A67")) if str(opt.get("tone", "")).startswith("#") else "#C79A67")
        def sheet(x0, x1, y0, y1, z, tilt=0.0):
            nx, ny = 26, 40; v = []; f = []
            for j in range(ny + 1):
                for i in range(nx + 1):
                    a, b = i / nx, j / ny; x = x0 + (x1 - x0) * a + tilt * (b - .5); y = y0 + (y1 - y0) * b + (.006 * math.sin(a * 9 + x0 * 7) if j == 0 else 0)
                    v.append(P((x, y, z - .006 * math.sin(a * 5.1 + b * 3.7 + x0 * 3) - .004 * math.sin(b * 11 + a * 2))))
            for j in range(ny):
                for i in range(nx): k = j * (nx + 1) + i; f.append((k, k + 1, k + nx + 2, k + nx + 1))
            m = bpy.data.meshes.new("sheet"); m.from_pydata(v, [], f); m.polygons.foreach_set("use_smooth", np.ones(len(m.polygons), dtype=bool)); p = Paint("kraft"); co = p.here()
            fib = p.noise(co, 420, 4, .7); big = p.noise(co, 1.7, 3, .5); long = p.noise(p.here(6.5, 1, .75), 1.0, 2, .45, .5); fine = p.noise(p.here(21, 1, 2.6), 1.0, 3, .5, .8)
            up = p.n("SeparateXYZ", i0=co).outputs[2]; wob = p.math("MULTIPLY", p.math("SUBTRACT", p.noise(co, 3.0, 2), .5), .012); fold = 0.0
            for q in (y0 + (y1 - y0) * (.335 + _r.uniform(-.012, .012)), y0 + (y1 - y0) * (.668 + _r.uniform(-.012, .012))): fold = p.math("MAXIMUM", fold, p.ramp(p.math("ABSOLUTE", p.math("SUBTRACT", p.math("ADD", up, wob), q)), (.0, 1.0), (.011, 0.0)))
            wave = p.math("ADD", p.math("MULTIPLY", long, .7), p.math("MULTIPLY", fine, .3)); lit = p.ramp(wave, (.33, 0.0), (.68, 1.0))
            a = p.mix(big, shade(tone, .92), shade(tone, 1.06)); a = p.mix(p.math("MULTIPLY", fib, .3), a, shade(tone, .7)); nrm = p.bump(p.math("ADD", wave, p.math("MULTIPLY", fold, .06)), .55, .035)
            glow = p.mix(lit, shade(tone, .93), shade(tone, 1.32)); glow = p.mix(p.math("MULTIPLY", fold, .34), glow, shade(tone, .6)); glow = p.mix(p.math("MULTIPLY", fib, .16), glow, shade(tone, .62))
            d = p.n("BsdfDiffuse", i0=a, Normal=nrm); t = p.n("BsdfTranslucent", i0=glow, Normal=nrm); p.out(p.n("MixShader", i0=float(opt.get("thin", .42)), i1=d, i2=t)); m.materials.append(p.m); o = bpy.data.objects.new("sheet", m); scene.collection.objects.link(o)
        for x0, x1 in ((-2.93, -.635), (.635, 2.93)):
            n = 3; w_ = (x1 - x0) / n
            for i in range(n): sheet(x0 + i * w_ - .03, x0 + (i + 1) * w_ + .035, .40, 2.36, -.135 - .006 * (i % 2), .03 * _r.uniform(-1, 1))
            sheet(x0 - .02, x1 + .02, 2.34, 2.92, -.15)
        sheet(-.6, .6, 2.34, 2.92, -.15); sheet(-.58, .58, -.02, 2.36, -.185)
        # what holds it up: strips of paper tape over the seams and the corners, on the glass side
        tp = Paint("tape"); co = tp.here(); tb = tp.mix(tp.noise(co, 60, 4), (.66, .60, .47), (.80, .74, .60)); tp.out(tp.n("MixShader", i0=.22, i1=tp.n("BsdfDiffuse", i0=tb), i2=tp.n("BsdfTranslucent", i0=tb)))
        def tape(x, y, w_, h_, a_):
            c_, s_ = math.cos(a_), math.sin(a_); q = [(x + c_ * u - s_ * v, y + s_ * u + c_ * v, -.127) for u, v in ((-w_ / 2, -h_ / 2), (w_ / 2, -h_ / 2), (w_ / 2, h_ / 2), (-w_ / 2, h_ / 2))]
            m = bpy.data.meshes.new("tape"); m.from_pydata([P(k) for k in q], [], [(0, 1, 2, 3)]); m.materials.append(tp.m); scene.collection.objects.link(bpy.data.objects.new("tape", m))
        for x0, x1 in ((-2.93, -.635), (.635, 2.93)):
            w_ = (x1 - x0) / 3
            for i in (1, 2):
                for y in (2.16, 1.36, .62): tape(x0 + i * w_ + _r.uniform(-.012, .012), y + _r.uniform(-.09, .09), .17, .05, _r.uniform(-.12, .12))
            for x, a_ in ((x0 + .05, .75), (x1 - .05, -.75)): tape(x, 2.27, .17, .05, a_)

def warm(k):
    t = k / 100; r = 255 if t <= 66 else 329.7 * (t - 60) ** -.1332; g = 99.47 * math.log(t) - 161.12 if t <= 66 else 288.12 * (t - 60) ** -.0755; b = 255 if t >= 66 else 0 if t <= 19 else 138.52 * math.log(t - 10) - 305.04; q = [linear(max(0, min(255, x))) for x in (r, g, b)]; return [x / max(q) for x in q]
lamp = float(opt.get("lamps", 1)) * (0 if today and "lit" not in opt else 1)
for i, l in enumerate(spec["lamps"]):
    if not lamp or view == "garage": break
    if l["kind"] == "ball": d = bpy.data.lights.new(f"l{i}", "POINT"); d.shadow_soft_size = l["size"][0] + .004
    elif l["kind"] == "spot": d = bpy.data.lights.new(f"l{i}", "SPOT"); d.shadow_soft_size = l["size"][0]; d.spot_size = l["size"][1] * 2; d.spot_blend = .8
    else: d = bpy.data.lights.new(f"l{i}", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = l["size"]
    d.energy = l["watts"] * lamp * float(opt.get(l["kind"], 1)); d.color = warm(l["warm"] * float(opt.get("lampk", 1))); o = bpy.data.objects.new(d.name, d); scene.collection.objects.link(o); o.location = P(l["at"]); o.visible_camera = False
    if l.get("to"): o.rotation_euler = (P(l["to"]) - P(l["at"])).to_track_quat("-Z", "Y").to_euler()


def area(at, to, size, watts, kelvin, spread=180):
    d = bpy.data.lights.new("eve", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = watts; d.color = warm(kelvin); d.spread = math.radians(spread); o = bpy.data.objects.new("eve", d); scene.collection.objects.link(o); o.location = P(at); o.rotation_euler = (P(to) - P(at)).to_track_quat("-Z", "Y").to_euler(); o.visible_camera = False; o.visible_glossy = False; return o
if view in ("poster", "garage"):
    g = float(opt.get("glow", 0))
    if g and view == "poster":
        for x, y, w_, k_ in ((-2.35, 1.75, .5, .9), (-1.2, 1.35, .5, 1.05), (0, 1.6, .5, .8), (1.15, 1.75, .5, 1.05), (2.3, 1.3, .5, .85)): area((x, y, -1.15), (x, y - .05, 0), (w_, .7), g * k_, float(opt.get("glowk", 2900)))
    sl = float(opt.get("signlight", 0))
    if sl: area((0, 3.712, .148), (0, 3.1, .118), (6.2, .02), sl, float(opt.get("signk", 3800)), 150)
# outside: a real sky over a real city square, the sun where it's told to be, pavement and road, and the store's own wall
hour = opt.get("hour", "day"); W = bpy.data.worlds.new("w"); scene.world = W; W.use_nodes = True; t = W.node_tree; env = t.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(os.path.join(folder, str(opt.get("hdr", "sky.hdr")))); tc = t.nodes.new("ShaderNodeTexCoord"); mp = t.nodes.new("ShaderNodeMapping"); mp.inputs[2].default_value = (0, 0, math.radians(float(opt.get("turn", 40)))); t.links.new(tc.outputs[0], mp.inputs[0]); t.links.new(mp.outputs[0], env.inputs[0]); bg = t.nodes["Background"]; t.links.new(env.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = float(opt.get("sky", 1.0))
sun = bpy.data.lights.new("sun", "SUN"); sun.energy = float(opt.get("sun", 5.0)); sun.angle = math.radians(.6); sun.color = tuple(float(q) for q in str(opt.get("suncolor", "1,.93,.83")).split(",")); so = bpy.data.objects.new("sun", sun); scene.collection.objects.link(so); az, al = float(opt.get("az", 42)), float(opt.get("alt", 37)); d = Vector((-math.sin(math.radians(az)) * math.cos(math.radians(al)), math.cos(math.radians(az)) * math.cos(math.radians(al)), -math.sin(math.radians(al)))); so.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
def slab(q, c, r=.8, how=None):
    m = bpy.data.meshes.new("s"); m.from_pydata([P(p) for p in q], [], [(0, 1, 2, 3)]); p = Paint("slab"); co = p.here(); (how or (lambda p, co: p.body(Base_Color=p.mix(p.noise(co, 1.6, 6), shade(c, .82), shade(c, 1.15)), Roughness=r, Normal=p.bump(p.noise(co, 180, 4), .3, .003))))(p, co); m.materials.append(p.m); o = bpy.data.objects.new("s", m); scene.collection.objects.link(o); o.visible_camera = outdoors; return o
def paving(p, co):   # poured concrete, scored in squares, walked on for years
    xyz = p.n("SeparateXYZ", i0=co); far = lambda q, z, off: p.math("ABSOLUTE", p.math("SUBTRACT", p.math("FRACT", p.math("ADD", p.math("DIVIDE", q, z), off)), .5)); cut = p.math("MINIMUM", p.math("MULTIPLY", far(xyz.outputs[0], 1.25, .02), 1.25), p.math("MULTIPLY", far(xyz.outputs[1], 1.25, .31), 1.25)); joint = p.ramp(p.math("MULTIPLY", cut, 100.0), (.35, 1.0), (.9, 0.0)); cell = p.n("TexWhiteNoise", {"noise_dimensions": "2D"}, i0=p.n("VectorMath", {"operation": "FLOOR"}, i0=p.n("VectorMath", {"operation": "ADD"}, i0=p.n("VectorMath", {"operation": "DIVIDE"}, i0=co, i1=(1.25, 1.25, 1.25)).outputs[0], i1=(.52, .81, 0)).outputs[0]).outputs[0])
    stain = p.noise(co, .85, 8, .68, .6); sand = p.noise(co, 420, 3, .7); gum = p.ramp(p.n("TexVoronoi", Vector=co, Scale=2.3), (.030, 1.0), (.042, 0.0)); crack = p.ramp(p.n("TexVoronoi", {"feature": "DISTANCE_TO_EDGE"}, Vector=p.n("VectorMath", {"operation": "ADD"}, i0=co, i1=p.n("VectorMath", {"operation": "SCALE"}, i0=p.noise(co, 5, 5).outputs[1], Scale=.22).outputs[0]), Scale=.16), (.0, 1.0), (.0016, 0.0))
    a = p.mix(stain, (.23, .222, .205), (.46, .45, .425)); a = p.mix(p.math("MULTIPLY", cell, .22), a, (.36, .345, .32)); a = p.mix(p.math("MULTIPLY", sand, .3), a, (.3, .29, .27)); a = p.mix(p.math("MULTIPLY", gum, .55), a, (.09, .088, .085)); a = p.mix(p.math("MULTIPLY", crack, .6), a, (.1, .097, .09)); a = p.mix(joint, a, (.085, .082, .076))
    p.body(Base_Color=a, Roughness=p.math("ADD", p.math("MULTIPLY", stain, .15), .68), Normal=p.bump(p.math("SUBTRACT", p.math("ADD", p.math("MULTIPLY", sand, .3), p.math("MULTIPLY", p.noise(co, 14, 4), .4)), p.math("ADD", joint, p.math("MULTIPLY", crack, .5))), .5, .006))
def asphalt(p, co): g = p.noise(co, 260, 3, .7); b = p.noise(co, .5, 7, .65); a = p.mix(b, (.045, .045, .047), (.10, .098, .095)); p.body(Base_Color=p.mix(p.math("MULTIPLY", g, .5), a, (.16, .155, .15)), Roughness=.82, Normal=p.bump(g, .7, .006))
def brickwork(p, co):   # brick under many coats of warm white paint
    xyz = p.n("SeparateXYZ", i0=co); g = p.n("CombineXYZ", i0=xyz.outputs[0], i1=xyz.outputs[2]); wob = p.n("VectorMath", {"operation": "ADD"}, i0=g, i1=p.n("VectorMath", {"operation": "SCALE"}, i0=p.noise(co, 9, 4).outputs[1], Scale=.006).outputs[0]).outputs[0]
    b = p.n("TexBrick", {"offset": .5, "squash": 1.0}, Vector=wob, Scale=1.0); [p.to(b, k, v) for k, v in {"Color1": (.0, .0, .0), "Color2": (1.0, 1.0, 1.0), "Mortar": (.5, .5, .5), "Mortar Size": .0055, "Mortar Smooth": .55, "Bias": 0.0, "Brick Width": .213, "Row Height": .071}.items()]; mortar = b.outputs["Fac"] if "Fac" in b.outputs else b.outputs[1]; who = b.outputs[0]
    c = (.62, .59, .53); rain = p.noise(p.n("Mapping", i0=co), 1.0, 5); rain.inputs[0].links[0].from_node.inputs[3].default_value = (3.2, 3.2, .22); a = p.mix(p.math("MULTIPLY", who, .5), shade(c, .93), shade(c, 1.08)); a = p.mix(p.math("MULTIPLY", p.ramp(rain, (.5, 0.0), (.8, 1.0)), .35), a, (.33, .31, .27)); a = p.mix(p.math("MULTIPLY", mortar, .35), a, shade(c, .72)); low = p.ramp(p.math("ADD", xyz.outputs[2], p.math("MULTIPLY", p.noise(co, 3, 4), .4)), (.15, 1.0), (.75, 0.0)); a = p.mix(p.math("MULTIPLY", low, .4), a, (.24, .225, .2)); chip = p.ramp(p.noise(co, 26, 5, .7), (.70, 0.0), (.73, 1.0)); a = p.mix(p.math("MULTIPLY", chip, .8), a, (.3, .13, .085))
    p.body(Base_Color=a, Roughness=.62, Normal=p.bump(p.math("ADD", p.math("SUBTRACT", p.math("MULTIPLY", who, .18), p.math("MULTIPLY", mortar, 1.0)), p.math("ADD", p.math("MULTIPLY", p.noise(co, 70, 4), .22), p.math("MULTIPLY", chip, -.12))), .85, .007))
slab([(-40, -.02, .02), (-40, -.02, 4.4), (40, -.02, 4.4), (40, -.02, .02)], (.42, .41, .39), how=paving); slab([(-40, -.15, 4.55), (-40, -.15, 60), (40, -.15, 60), (40, -.15, 4.55)], (.075, .075, .078), how=asphalt); slab([(-40, -.02, 4.4), (-40, -.02, 4.55), (40, -.02, 4.55), (40, -.02, 4.4)], (.4, .39, .37)); slab([(-40, -.15, 4.55), (40, -.15, 4.55), (40, -.02, 4.55), (-40, -.02, 4.55)], (.36, .35, .33))
for a, b in ((-40, -3.2), (3.2, 40)): slab([(a, -.02, .0), (b, -.02, .0), (b, 12, .0), (a, 12, .0)], (.55, .52, .47), how=brickwork)
slab([(-3.2, 3.42, .0), (3.2, 3.42, .0), (3.2, 12, .0), (-3.2, 12, .0)], (.55, .52, .47), how=brickwork); X = 3.23
if view != "garage":
    for q in ([(-X, -.1, 0), (-X, -.1, -10.7), (-X, 3.5, -10.7), (-X, 3.5, 0)], [(X, -.1, 0), (X, -.1, -10.7), (X, 3.5, -10.7), (X, 3.5, 0)], [(-X, 3.43, 0), (X, 3.43, 0), (X, 3.43, -10.7), (-X, 3.43, -10.7)], [(-X, -.1, -10.7), (X, -.1, -10.7), (X, 3.5, -10.7), (-X, 3.5, -10.7)], [(-X, -.03, 0), (X, -.03, 0), (X, -.03, -10.7), (-X, -.03, -10.7)]): slab(q, (.4, .4, .4)).visible_camera = False
if view == "poster":
    slab([(-3.21, .016, .03), (3.21, .016, .03), (3.21, .016, -.2), (-3.21, .016, -.2)], (.10, .10, .105)); slab([(-3.21, -.03, .03), (3.21, -.03, .03), (3.21, .016, .03), (-3.21, .016, .03)], (.10, .10, .105))
rnd = np.random.default_rng(7)
if outdoors:   # a street tree out of the picture, for its shade on the front
    n = 15000; reach = 11.5; sx, sz, sy = math.sin(math.radians(az)) * math.cos(math.radians(al)), math.cos(math.radians(az)) * math.cos(math.radians(al)), math.sin(math.radians(al)); hub = rnd.integers(0, 26, n); tr = [float(q) for q in str(opt.get('tree', '-3.3,1.5,3.6,.95')).split(',')]; hubs = np.stack([rnd.normal(tr[0], tr[1], 26), rnd.normal(tr[2], tr[3], 26), rnd.normal(0, .8, 26)], 1); c = hubs[hub] + rnd.normal(0, .36, (n, 3)) + np.array([-sx * reach, sy * reach, sz * reach]); u = rnd.normal(size=(n, 3)); u /= np.linalg.norm(u, axis=1)[:, None]; v = np.cross(u, rnd.normal(size=(n, 3))); v /= np.linalg.norm(v, axis=1)[:, None]; k = rnd.uniform(.05, .095, n)[:, None]
    q = np.stack([c - u * k, c + v * k * .55, c + u * k, c - v * k * .55], 1).reshape(-1, 3); m = bpy.data.meshes.new("tree"); m.from_pydata([P(x) for x in q], [], [(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i in range(n)]); p = Paint("treeleaf"); p.out(p.n("MixShader", i0=.4, i1=p.n("BsdfDiffuse", i0=(.09, .15, .03)), i2=p.n("BsdfTranslucent", i0=(.2, .32, .05)))); m.materials.append(p.m); o = bpy.data.objects.new("tree", m); scene.collection.objects.link(o); o.visible_camera = False; o.visible_glossy = False

# ---------------------------------------------------------------- what a shop collects in its first week, on top of what the licenses put there
def lathe(prof, n=72, at=(0, 0, 0), title="lathe"):
    v, f = [], []; k = len(prof)
    for j in range(n):
        t = j / n * 2 * math.pi
        for r_, y in prof: v.append(P((at[0] + math.cos(t) * r_, at[1] + y, at[2] + math.sin(t) * r_)))
    for j in range(n):
        for i in range(k - 1): a, b = j * k + i, ((j + 1) % n) * k + i; f.append((a, b, b + 1, a + 1))
    m = bpy.data.meshes.new(title); m.from_pydata(v, [], f); m.validate(); m.polygons.foreach_set("use_smooth", np.ones(len(m.polygons), dtype=bool)); m.set_sharp_from_angle(angle=math.radians(38)); o = bpy.data.objects.new(title, m); scene.collection.objects.link(o); return o
def stick(a, b, r_, n=14, title="stick"):
    a, b = P(a), P(b); d = b - a; bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r_, depth=d.length, location=(a + b) / 2, rotation=d.to_track_quat("Z", "Y").to_euler()); o = bpy.context.object; o.name = title; o.data.polygons.foreach_set("use_smooth", [len(p.vertices) == 4 for p in o.data.polygons]); return o
def block(c, size, r_=.004, yaw=0.0, tip=(0, 0), title="block"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=P(c), rotation=(tip[0], tip[1], yaw)); o = bpy.context.object; o.name = title; o.scale = (size[0], size[2], size[1]); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); b = o.modifiers.new("b", "BEVEL"); b.width = r_; b.segments = 4; o.data.polygons.foreach_set("use_smooth", np.ones(len(o.data.polygons), dtype=bool)); w_ = o.modifiers.new("w", "WEIGHTED_NORMAL"); w_.keep_sharp = True; return o
def wet(c, ior, rough=0.0, title="wet"):   # real glass or water; its shadow lets the light through
    p = Paint(title); g = p.n("BsdfPrincipled", Base_Color=c, Roughness=rough, IOR=ior, Transmission_Weight=1.0); p.out(p.n("MixShader", i0=p.n("LightPath").outputs["Is Shadow Ray"], i1=g, i2=p.n("BsdfTransparent", i0=tuple(.35 + .6 * q for q in c)))); return p.m
def frozen(): p = Paint("ice"); p.out(p.n("MixShader", i0=.3, i1=p.n("BsdfTransparent", i0=(.96, .97, .98)), i2=p.n("BsdfPrincipled", Base_Color=(.86, .9, .92), Roughness=.12))); return p.m   # glass in glass in glass goes black before light finds its way out
def plain(c, r_=.5, title="plain", **k): p = Paint(title); p.body(Base_Color=c, Roughness=r_, **k); return p.m
def P_back(o): bpy.context.view_layer.update(); c = sum((o.matrix_world @ Vector(b) for b in o.bound_box), Vector()) / 8; return (c.x, c.z, -c.y)
def wear(o, m): o.data.materials.clear(); o.data.materials.append(m); return o
EXTRA = {"tables": [], "serve": []}
if not today:
    before = set(o.name for o in scene.objects)
    GLASS, TEA, MILK, ICE, PAPER, KRAFT, STEEL = wet((.985, .995, .99), 1.47, title="tumbler"), wet((.80, .33, .06), 1.33, title="tea"), plain((.60, .36, .2), .25, "milktea", Subsurface_Weight=.4, Subsurface_Scale=.01), frozen(), plain((.86, .85, .82), .8, "napkin"), plain((.42, .27, .15), .85, "kraft"), plain((.62, .63, .64), .28, "chrome", Metallic=1.0)
    def tumbler(x, y, z, fill=.108, what=None, straw=True):
        wear(lathe([(0, 0), (.029, 0), (.0325, .003), (.0385, .136), (.0378, .1385), (.0366, .137), (.0308, .011), (0, .009)], at=(x, y, z), title="tumbler"), GLASS); wear(lathe([(0, .0095), (.0300, .0115), (.0303 + fill * .0415, fill), (0, fill)], at=(x, y, z), title="tea"), what or TEA)
        for i in range(5): t = i * 2.4 + x * 9; q = .013 + .004 * (i % 2); wear(block((x + math.cos(t) * q, y + fill - .012 + .006 * (i % 3), z + math.sin(t) * q), (.021, .02, .021), .003, t, (.5 * math.sin(t), .4 * math.cos(t)), "ice"), ICE)
        if straw: wear(stick((x - .008, y + .02, z + .004), (x + .034, y + .205, z - .012), .0031, title="straw"), plain((.03, .032, .035), .4, "straw"))
    tumbler(-2.18, .7405, -4.42); tumbler(-2.46, .7405, -4.2, .07); tumbler(-2.2, .7405, -1.78, .118, MILK); tumbler(.86, .9405, -5.78, .12, MILK); tumbler(2.98, 1.0605, -1.62, .1)
    # napkins in a steel box, straws in a jar, a tip jar, paper bags, a cloth over the edge
    wear(block((.2, .985, -5.8), (.12, .09, .095), .006, .1, title="napkins"), STEEL); wear(block((.2, 1.0, -5.756), (.085, .05, .012), .002, .1, title="napkin"), PAPER)
    wear(lathe([(0, 0), (.036, 0), (.0385, .003), (.0385, .118), (.037, .12), (.0355, .118), (.0355, .006), (0, .006)], at=(1.18, .9405, -5.82), title="jar"), GLASS)
    for i in range(22): t = i * 2.4; q = .026 * math.sqrt((i + .5) / 22); wear(stick((1.18 + math.cos(t) * q, .948, -5.82 + math.sin(t) * q), (1.18 + math.cos(t) * (q + .013), 1.145 + .008 * math.sin(i * 3.1), -5.82 + math.sin(t) * (q + .013)), .0031, 10, "straws"), plain([(.72, .7, .66), (.05, .052, .055), (.72, .7, .66)][i % 3], .5, "straws"))
    for i in range(6): wear(block((2.3 + .004 * (i % 2), .905 + .012 * i, -7.33), (.27, .011, .2), .002, .02 * (i % 3), title="bags"), KRAFT)
    # books and a card on the sill, a tote on the hook by the aprons, a jumper over a chair would be somebody's
    for i, c in enumerate([(.32, .09, .06), (.75, .72, .64), (.06, .12, .16)]): wear(block((-1.95 + .008 * i, .4645 + .013 + .0262 * i, -.105), (.21, .0255, .145), .0015, .12 - .1 * i, title="books"), plain(c, .6, "book"))
    for o in scene.objects:
        if o.name not in before: EXTRA["tables" if P_back(o)[2] > -5.2 else "serve"].append(o)
if "props" in opt:   # their shapes, for the marks (marks.py)
    dg = bpy.context.evaluated_depsgraph_get(); tri, ids = [], []
    for k, l in EXTRA.items():
        for o in l:
            e = o.evaluated_get(dg); m = e.to_mesh(); m.calc_loop_triangles(); v = np.empty(len(m.vertices) * 3); m.vertices.foreach_get("co", v); v = v.reshape(-1, 3) @ np.array(o.matrix_world)[:3, :3].T + np.array(o.matrix_world)[:3, 3]; q = np.empty(len(m.loop_triangles) * 3, dtype=np.int32); m.loop_triangles.foreach_get("vertices", q); tri.append(np.stack([v[q][:, 0], v[q][:, 2], -v[q][:, 1]], 1)); ids.append(np.full(len(m.loop_triangles), PART[k], dtype=np.uint8))
    np.concatenate(tri).astype(np.float32).tofile(f"{folder}/props-pos.bin"); np.concatenate(ids).tofile(f"{folder}/props-part.bin"); print(sum(len(i) for i in ids), "triangles of extras"); sys.exit()

if view == "garage":   # a workshop's front on the same wall: a steel door in eight ribs, and behind it a room of cartons
    for l_ in EXTRA.values():
        for o in l_: o.hide_render = True
    slab([(-2.26, .012, .05), (2.26, .012, .05), (2.26, .012, -.1), (-2.26, .012, -.1)], (.12, .12, .125)); slab([(-2.26, -.03, .05), (2.26, -.03, .05), (2.26, .012, .05), (-2.26, .012, .05)], (.12, .12, .125))
    slab([(-3.2, -.03, .03), (-2.2, -.03, .03), (-2.2, .01, .03), (-3.2, .01, .03)], (.30, .28, .26)); slab([(2.2, -.03, .03), (3.2, -.03, .03), (3.2, .01, .03), (2.2, .01, .03)], (.30, .28, .26))
    rg = np.random.default_rng(11); G = 2.2; HI = 2.75; opened = "open" in opt
    for a, b, y0, y1 in ((-3.2, -G, -.02, 3.42), (G, 3.2, -.02, 3.42), (-G, G, HI, 3.42)): slab([(a, y0, 0), (b, y0, 0), (b, y1, 0), (a, y1, 0)], (.55, .52, .47), how=brickwork)
    IRON = plain((.035, .037, .042), .45, "frame"); STEELY = plain((.30, .33, .36), .38, "track", Metallic=.6)
    for sx in (-1, 1): wear(block((sx * (G + .03), HI / 2, .012), (.075, HI + .06, .09), .006, title="jamb"), IRON)
    wear(block((0, HI + .03, .012), (G * 2 + .14, .075, .09), .006, title="lintel"), IRON)
    # the walls' thickness, the floor, the room
    white_ = lambda p, co: p.body(Base_Color=p.mix(p.noise(co, 1.4, 5), (.70, .68, .63), (.80, .78, .73)), Roughness=.7, Normal=p.bump(p.noise(co, 30, 3), .12, .004))
    def poured(p, co): b = p.noise(co, .7, 7, .62); a = p.mix(b, (.30, .29, .275), (.47, .455, .43)); p.body(Base_Color=p.mix(p.math("MULTIPLY", p.noise(co, 300, 3), .2), a, (.36, .35, .33)), Roughness=p.math("ADD", p.math("MULTIPLY", b, .22), .22), Normal=p.bump(p.noise(co, 9, 4), .08, .003))
    R0, DP, TP = 3.05, 8.2, 3.2
    slab([(-R0, 0, .0), (R0, 0, .0), (R0, 0, -DP), (-R0, 0, -DP)], (.4, .4, .4), how=poured)
    slab([(-R0, 0, -.12), (-R0, TP, -.12), (-R0, TP, -DP), (-R0, 0, -DP)], (.7, .7, .7), how=white_); slab([(R0, 0, -.12), (R0, TP, -.12), (R0, TP, -DP), (R0, 0, -DP)], (.7, .7, .7), how=white_)
    slab([(-R0, 0, -DP), (R0, 0, -DP), (R0, TP, -DP), (-R0, TP, -DP)], (.7, .7, .7), how=white_); slab([(-R0, TP, -.12), (R0, TP, -.12), (R0, TP, -DP), (-R0, TP, -DP)], (.6, .6, .6), how=white_)
    slab([(-R0, HI, -.12), (R0, HI, -.12), (R0, TP, -.12), (-R0, TP, -.12)], (.5, .5, .5)); [slab([(sx * G, 0, -.12), (sx * R0, 0, -.12), (sx * R0, TP, -.12), (sx * G, TP, -.12)], (.5, .5, .5)) for sx in (-1, 1)]
    [slab([(sx * G, 0, .0), (sx * G, 0, -.12), (sx * G, HI, -.12), (sx * G, HI, .0)], (.45, .43, .4)) for sx in (-1, 1)]; slab([(-G, HI, .0), (G, HI, .0), (G, HI, -.12), (-G, HI, -.12)], (.45, .43, .4))
    if not opened:
        paintd = Paint("doorpaint"); co = paintd.here(); up = paintd.n("SeparateXYZ", i0=co).outputs[2]; rib = paintd.math("SINE", paintd.math("MULTIPLY", up, 2 * math.pi / .1146)); dirt = paintd.noise(co, 2.1, 6, .62)
        col = hexa(str(opt.get("door", "#5F7385"))); paintd.body(Base_Color=paintd.mix(paintd.math("MULTIPLY", dirt, .5), shade(col, 1.08), shade(col, .74)), Roughness=paintd.math("ADD", paintd.math("MULTIPLY", dirt, .2), .32), Normal=paintd.bump(rib, .5, .010))
        n = 5; hh = (HI - .03) / n; win = Paint("winglow"); co = win.here(); gl = win.noise(co, 1.3, 3); win.out(win.n("AddShader", i0=win.n("Emission", i0=win.mix(gl, (1.0, .30, .055), (1.0, .43, .12)), i1=float(opt.get("winlight", 1.7))), i1=win.n("BsdfGlossy", i0=(.02, .02, .02), i1=.12)))
        for i in range(n):
            y = .035 + hh * i; wear(block((0, y + hh / 2, -.07), (G * 2 - .02, hh - .012, .055), .012, title="section"), paintd.m)
            if i == 3:
                for x in (-1.62, -.54, .54, 1.62): wear(block((x, y + hh / 2, -.041), (.86, .34, .012), .02, title="winframe"), IRON); wear(block((x, y + hh / 2, -.034), (.79, .27, .008), .012, title="window"), win.m)
        wear(block((0, .75, -.03), (.34, .035, .03), .01, title="handle"), STEELY)
        for x in (-1.4, 0, 1.4): area((x, .30, -.8), (x, .02, .6), (1.2, .12), 9, 2700)
    else:
        for sx in (-1, 1): wear(block((sx * (G - .035), HI / 2, -.16), (.05, HI, .07), .006, title="rail"), STEELY)
        wear(block((0, HI - .05, -.24), (G * 2 - .1, .10, .22), .03, title="curl"), plain(hexa(str(opt.get("door", "#5F7385"))), .4, "curlpaint"))
        def cardboard(k):
            p = Paint("carton"); co = p.here(); f = p.noise(co, 260, 4, .7); b = p.noise(co, 5, 4); c = (.47 * k, .305 * k, .165 * k); p.body(Base_Color=p.mix(p.math("MULTIPLY", f, .3), p.mix(b, shade(c, .9), shade(c, 1.1)), shade(c, .7)), Roughness=.78, Normal=p.bump(p.noise(p.here(180, 180, 6), 1.0, 2), .10, .0012)); return p.m
        KR = [cardboard(k) for k in (.92, 1.0, 1.1, 1.22)]; TAPE = plain((.62, .47, .28), .3, "cartontape"); LAB = plain((.84, .83, .80), .6, "label"); WOOD = plain((.42, .30, .19), .7, "pallet"); BEAM = plain(hexa("#D4502F"), .45, "beam"); POST = plain(hexa("#2F4D6B"), .5, "post")
        def carton(x, y, z, w_, h_, d_, yaw=0.0):
            wear(block((x, y + h_ / 2, z), (w_, h_, d_), .006, yaw, title="carton"), KR[int(rg.integers(0, 4))]); fz = z + d_ / 2 * math.cos(yaw); fx = x - d_ / 2 * math.sin(-yaw) * -1
            wear(block((x + math.sin(yaw) * d_ / 2, y + h_ - .045, z + math.cos(yaw) * d_ / 2), (.052, .09, .003), .0006, yaw, title="tape"), TAPE)
            if rg.random() < .6: wear(block((x + math.sin(yaw) * d_ / 2 + w_ * .24 * math.cos(yaw), y + h_ * .45, z + math.cos(yaw) * d_ / 2), (min(.13, w_ * .34), min(.09, h_ * .3), .003), .0006, yaw, title="label"), LAB)
        def shelf(cx, cz, long, deep, yaw, levels, fill=.93):   # long runs across the shelf's own front
            c_, s_ = math.cos(yaw), math.sin(yaw); on = lambda u, v: (cx + c_ * u + s_ * v, cz - s_ * u + c_ * v)
            for u in (-long / 2, long / 2):
                for v in (-deep / 2, deep / 2): x, z = on(u, v); wear(block((x, 1.24, z), (.05, 2.48, .05), .004, yaw, title="post"), POST)
            for y in levels:
                for v in (-deep / 2, deep / 2): x, z = on(0, v); wear(block((x, y - .05, z), (long, .075, .03), .004, yaw, title="beam"), BEAM)
                x, z = on(0, 0); wear(block((x, y - .012, z), (long, .02, deep), .003, yaw, title="deck"), WOOD)
                u = -long / 2 + .06
                while u < long / 2 - .3:
                    w_ = float(rg.uniform(.30, .56)); h_ = float(rg.uniform(.24, .56)); d_ = float(rg.uniform(.34, deep - .06)); w_ = min(w_, long / 2 - .05 - u)
                    if rg.random() < fill:
                        x, z = on(u + w_ / 2, deep / 2 - d_ / 2 - .03 - float(rg.uniform(0, .05))); carton(x, y, z, w_ - .02, h_, d_, yaw + float(rg.uniform(-.03, .03)))
                        if h_ < .36 and rg.random() < .5: carton(x, y + h_, z, w_ * .8, float(rg.uniform(.16, .26)), d_ * .8, yaw + float(rg.uniform(-.08, .08)))
                    u += w_ + float(rg.uniform(.01, .05))
        shelf(-.98, -DP + .5, 1.9, .72, 0, (.14, .92, 1.70, 2.46)); shelf(1.0, -DP + .5, 1.9, .72, 0, (.14, .92, 1.70, 2.46))
        for z in (-2.1, -4.2, -6.3): shelf(-2.62, z, 1.95, .70, math.pi / 2, (.14, .92, 1.70)); shelf(2.62, z, 1.95, .70, -math.pi / 2, (.14, .92, 1.70))
        def pallet(cx, cz, yaw, rows_, n_):
            for k in range(5): wear(block((cx + math.cos(yaw) * (k - 2) * .24, .12, cz - math.sin(yaw) * (k - 2) * .24), (.18, .022, .95), .003, yaw, title="plank"), WOOD)
            for k in (-1, 0, 1): wear(block((cx + math.sin(yaw) * k * .4, .055, cz + math.cos(yaw) * k * .4), (1.15, .09, .09), .003, yaw, title="runner"), WOOD)
            for j in range(rows_):
                for a_ in range(n_):
                    for b_ in range(2):
                        if j == rows_ - 1 and rg.random() < .35: continue
                        u, v = (a_ - (n_ - 1) / 2) * (1.12 / n_), (b_ - .5) * .46; carton(cx + math.cos(yaw) * u + math.sin(yaw) * v, .132 + j * .335, cz - math.sin(yaw) * u + math.cos(yaw) * v, 1.12 / n_ - .012, .33, .45, yaw + float(rg.uniform(-.015, .015)))
        pallet(-1.05, -3.1, .10, 3, 3); pallet(.62, -5.2, -.07, 4, 2)
        # a bench to pack at, a lamp over it, a hand truck, a roll of tape
        wear(block((1.28, .88, -2.5), (1.15, .045, .62), .006, .06, title="bench"), plain((.52, .37, .22), .45, "benchtop"))
        for u in (-.5, .5):
            for v in (-.24, .24): wear(block((1.28 + u, .43, -2.5 + v), (.045, .86, .045), .004, .06, title="leg"), IRON)
        carton(1.05, .9025, -2.52, .42, .26, .34, .2); carton(1.56, .9025, -2.6, .26, .18, .24, -.3)
        wear(stick((-.02, .02, -2.0), (-.16, 1.24, -2.42), .014, title="truck"), BEAM); wear(stick((.32, .02, -2.0), (.18, 1.24, -2.42), .014, title="truck"), BEAM)
        for t_ in (.18, .5, .82): wear(stick((-.02 - .14 * t_, .02 + 1.22 * t_, -2.0 - .42 * t_), (.32 - .14 * t_, .02 + 1.22 * t_, -2.0 - .42 * t_), .010, title="truck"), BEAM)
        wear(block((.15, .03, -1.9), (.38, .012, .2), .002, title="plate"), STEELY)
        for x in (-.02, .32): o_ = stick((x - .02, .1, -2.06), (x + .02, .1, -2.06), .1, 40, "wheel"); wear(o_, plain((.03, .03, .032), .6, "tyre"))
        for x, z in ((-1.25, -1.9), (1.25, -1.9), (-1.25, -5.0), (1.25, -5.0)):
            wear(lathe([(.03, .2), (.05, .19), (.06, .12), (.21, .0), (.205, -.004), (.055, .11)], at=(x, 2.62, z), title="shade"), plain((.05, .055, .06), .4, "shade")); wear(lathe([(0, .0), (.045, .02), (.05, .06), (0, .1)], at=(x, 2.62, z), title="bulb"), make("glow", 1, (1, .72, .42), 0)); wear(stick((x, 2.8, z), (x, 3.2, z), .004, title="cord"), IRON)
            d = bpy.data.lights.new("pend", "SPOT"); d.energy = 210; d.color = warm(3000); d.spot_size = math.radians(140); d.spot_blend = .9; d.shadow_soft_size = .07; o = bpy.data.objects.new("pend", d); scene.collection.objects.link(o); o.location = P((x, 2.58, z)); o.rotation_euler = (0, 0, 0); o.visible_camera = False
        area((0, 3.1, -4), (0, 0, -4), (4.5, 6.5), 120, 3300)
    # a lamp on the brick either side of the door
    for sx in (-1, 1):
        x = sx * 2.74; wear(block((x, 2.44, .03), (.09, .15, .05), .01, title="plate"), IRON); wear(stick((x, 2.47, .05), (x, 2.52, .17), .012, title="arm"), IRON)
        wear(lathe([(.02, .10), (.035, .09), (.045, .06), (.105, -.02), (.10, -.024), (.04, .05)], at=(x, 2.44, .19), title="lampshade"), IRON); wear(lathe([(0, -.02), (.03, .0), (.032, .03), (0, .055)], at=(x, 2.44, .19), title="bulb"), make("glow", 1, (1, .70, .38), 0))
        d = bpy.data.lights.new("bulk", "SPOT"); d.energy = float(opt.get("bulk", 26)); d.color = warm(2800); d.spot_size = math.radians(118); d.spot_blend = .85; d.shadow_soft_size = .03; o = bpy.data.objects.new("bulk", d); scene.collection.objects.link(o); o.location = P((x, 2.42, .19)); o.rotation_euler = (0, 0, 0); o.visible_camera = False

if "paper" in opt:   # what lies on the sill would be in front of the paper
    for o in scene.objects:
        if o.name.startswith("books"): o.hide_render = True

# the photographer: eye height, the walls upright, one thing sharp
s = VIEWS[view]; opt.setdefault("f", s["f"]); eye, look, fov = [float(x) for x in s["eye"]], [float(x) for x in s["look"]], float(opt.get("fov", s["fov"])); cam = bpy.data.cameras.new("c"); o = bpy.data.objects.new("c", cam); scene.collection.objects.link(o); scene.camera = o; o.location = P(eye); d = P(look) - P(eye); flat = Vector((d.x, d.y, 0)); o.rotation_euler = flat.to_track_quat("-Z", "Y").to_euler()
cam.sensor_fit = "VERTICAL"; cam.angle_y = math.radians(fov); cam.shift_y = d.z / flat.length / (2 * math.tan(math.radians(fov) / 2)); cam.clip_start = .02; cam.dof.use_dof = "sharp" not in opt; cam.dof.focus_distance = float(opt.get("focus", d.length)); cam.dof.aperture_fstop = float(opt.get("f", 5.6)); cam.dof.aperture_blades = 9
r = scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100; r.film_transparent = True; r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; r.image_settings.color_depth = "8"; r.filter_size = 1.3; r.threads_mode = "FIXED"; r.threads = int(opt.get("threads", os.cpu_count() or 2))
cy.device = "CPU"; cy.samples = samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .015; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.denoising_input_passes = "RGB_ALBEDO_NORMAL"; cy.denoising_prefilter = "ACCURATE"; cy.max_bounces = 10; cy.diffuse_bounces = 5; cy.glossy_bounces = 5; cy.transparent_max_bounces = 16; cy.transmission_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 6; cy.use_light_tree = True
vs = scene.view_settings; vs.view_transform = "AgX"; vs.look = opt.get("look", "AgX - Medium High Contrast"); vs.exposure = float(opt.get("ev", 0)); vs.gamma = 1.0; vs.use_white_balance = True; vs.white_balance_temperature = float(opt.get("white", 5100)); vs.white_balance_tint = float(opt.get("tint", 6))
r.filepath = out; bpy.ops.render.render(write_still=True); print("done", out, flush=True)
