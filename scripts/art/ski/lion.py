"""The snow lion on the landing's card. In the Song dynasty people built lions out of snow, not snowmen; a pair of stone
ones stands at a Chinese shop's door. Run: python3 lion.py <out.png>"""
import sys, runpy, os, math, random
out = sys.argv[1]; sys.argv = ["ski.py", "/tmp/none", "none"]; g = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ski.py"), run_name="kit"); globals().update({k: g[k] for k in ("bpy", "S", "mat", "ball", "tube", "blob", "empty", "link", "D", "Vector", "root", "front")})
for o in list(S.collection.objects):
    if o.type in ("MESH", "CURVE", "EMPTY"): bpy.data.objects.remove(o, do_unlink=True)
SNOW = mat("snow", "#EEF4FA", .85, .15, .45, 26, sub=.18, col2="#DBE6F1"); COAL = mat("coal", "#1B2536", .35, coat=.4); BOW = mat("bow", "#B3203F", .6, .4); GOLD = mat("gold", "#E8AF3A", .25, metal=.75); BLUSH = mat("blush", "#F3B2BE", .9)
R = empty("lion"); random.seed(7)
# seated: a round body, two front paws, a big head turned a little to the street
blob([(0, .10, .62, .62, 1), (0, -.02, .36, .60, 1), (-.34, .30, .30, .34, 1), (.34, .30, .30, .34, 1)], SNOW, R, .03, 6)
for x in (-.25, .25): blob([(x, -.42, .62, .17, 1), (x, -.48, .40, .17, 1), (x, -.55, .17, .21, 1.15)], SNOW, R, .022, 5)
for x in (-.25, .25):
    for k in (-1, 0, 1): ball(.055, (x + k * .085, -.755 + abs(k) * .02, .13), SNOW, R)
H = empty("head", R, (0, -.10, 1.36)); H.rotation_euler = (0, 0, D(0))
blob([(0, 0, 0, .52, .95), (0, -.30, -.10, .32, .9), (-.21, -.38, -.12, .215, .9), (.21, -.38, -.12, .215, .9), (0, -.33, -.27, .20, .9)], SNOW, H, .024, 4)
# the mane: curls in rows, the way the stone ones are cut
for ring, (rad, n, r, y) in enumerate(((.56, 15, .165, .02), (.60, 15, .17, .24), (.42, 11, .17, .44))):
    for k in range(n):
        a = 2 * math.pi * (k + .5 * (ring % 2)) / n + math.pi / 2
        if ring == 0 and math.sin(a) < -.86: continue
        ball(r * (1 + .1 * random.random()), (rad * math.cos(a), y, rad * math.sin(a) + .02), SNOW, H, (1, .8, 1), 24)
for x in (-1, 1): ball(.15, (x * .37, -.16, .42), SNOW, H, (1, .6, 1.05), 24); ball(.075, (x * .37, -.255, .42), BLUSH, H, (1, .4, 1.05), 24)
WHITE = mat("white", "#FFFFFF", .3)
for x in (-.225, .225): ball(.088, (x, -.455, .165), COAL, H, (1, .55, 1.12), 24); ball(.03, (x - .025, -.505, .205), WHITE, H, (1, .6, 1), 12); ball(.105, (x * 1.12, -.40, .345), SNOW, H, (1.3, .6, .5), 20)
ball(.105, (0, -.635, .045), COAL, H, (1.4, .7, .8), 24)
tube([(-.30, -.565, -.10), (-.20, -.625, -.20), (-.08, -.65, -.20), (0, -.645, -.13), (.08, -.65, -.20), (.20, -.625, -.20), (.30, -.565, -.10)], .022, COAL, H)
TNG = mat("tng", "#E5566B", .5); ball(.075, (0, -.60, -.245), TNG, H, (1.1, .5, .75), 24)
for x in (-.40, .40): ball(.075, (x, -.40, -.06), BLUSH, H, (1.1, .35, .7), 24)
# a red ribbon and a gold bell, as at New Year
bpy.ops.mesh.primitive_torus_add(major_radius=.46, minor_radius=.07, major_segments=64, minor_segments=20, location=(0, 0, 0)); t = bpy.context.object; bpy.ops.object.shade_smooth(); t.data.materials.append(BOW); t.parent = R; t.location = (0, -.10, .90); t.rotation_euler = (D(16), 0, 0); t.scale = (1.05, 1.02, 1)
ball(.125, (0, -.60, .72), GOLD, R, (1, 1, 1), 32); ball(.03, (0, -.71, .675), COAL, R, (1, 1, 1), 16)
# the tail, a curl of three
for (x, y, z, r) in ((.52, .34, .60, .17), (.62, .36, .82, .16), (.52, .36, 1.02, .13)): ball(r, (x, y, z), SNOW, R, (1, .9, 1), 24)
R.rotation_euler = (0, 0, D(-20)); R.scale = (1.18,) * 3; R.location = (0, 0, -.02)
for l in [q for q in S.collection.objects if q.type == "LIGHT"]: l.data.energy *= .68
S.world.node_tree.nodes["Background"].inputs[1].default_value = .42
S.render.filepath = out; bpy.ops.render.render(write_still=True)
