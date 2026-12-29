"""Odelia as she crosses the water to the tea house: her own model (scripts/art/ski/ski.py) without the skis, in the tea house's light.
python3 odelia.py <site/img/tea>   writes odelia.webp and odelia-open.webp (she laughs when the door opens)"""
import sys, runpy, os
out = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); sys.argv = ["ski.py", "/tmp/none", "none"]; os.environ["CELL"] = "432"; os.environ["SAMPLES"] = "40"
g = runpy.run_path(os.path.join(here, "../ski/ski.py"), run_name="kit"); globals().update({k: g[k] for k in ("bpy", "S", "D", "Vector", "pose", "skis", "hat", "AR", "AL", "body", "cloud", "cam", "W", "HAT", "flip", "root")})
from PIL import Image, ImageDraw, ImageFilter


def hide(e):
    for c in [e, *e.children_recursive]: c.hide_render = True


for name, mouth in (("odelia", 0), ("odelia-open", 1)):
    pose(yaw=0, face_=76, crouch=0, mouth=mouth); [hide(e) for e in (skis, hat, AR[0], AL[0])]; bpy.context.view_layer.update()
    for o in [o for o in S.objects if o.type == "LIGHT"]: bpy.data.objects.remove(o)
    W.node_tree.nodes["Background"].inputs[0].default_value = (.78, .92, .86, 1); W.node_tree.nodes["Background"].inputs[1].default_value = .52
    for at, size, power, col in (((-3.6, -3.4, 5.0), 2.2, 300, (1, .96, .89)), ((3.6, 2.6, 3.0), 2.4, 120, (.80, .92, 1)), ((2.6, -4, .8), 3, 36, (1, .92, .84))):
        l = bpy.data.lights.new("a", "AREA"); l.size = size; l.energy = power; l.color = col; o = bpy.data.objects.new("a", l); S.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector((0, 0, .8)) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    low = min((cloud.matrix_world @ v.co).z for v in cloud.data.vertices)
    cam.data.lens = 120 * 1.62; mid = Vector((0, 0, low + .80)); d = (cam.location - mid).normalized(); cam.location = mid + d * 13; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    f = f"/tmp/{name}.png"; S.render.filepath = f; bpy.ops.render.render(write_still=True); im = Image.open(f).convert("RGBA"); b = im.getbbox(); print(name, im.size, b)
    # what she stands on is the photograph's own stone: only the shade under her is laid here
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); q = ImageDraw.Draw(sh); c = (b[0] + b[2]) / 2; w = b[2] - b[0]; q.ellipse((c - w * .34, b[3] - w * .055, c + w * .34, b[3] + w * .055), fill=(22, 44, 40, 120)); sh = sh.filter(ImageFilter.GaussianBlur(9)); sh.alpha_composite(im); im = sh; im.resize((216, 216), Image.LANCZOS).save(f"{out}/{name}.webp", quality=86, method=6, alpha_quality=90)
