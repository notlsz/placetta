"""A kitchen's staff wall with nothing on it yet: the page hangs the visitor's own posters there. Seen straight on, so a poster stays a true rectangle.
One unit is one foot; the picture is 14.2 by 6.4 feet, and posters go between x = -6.8 and 3.   python3 room.py samples width out.png"""
import sys; sys.path.insert(0, '/home/claude/art')
from kit import *
from food import *
rnd = random.Random(4)
def fold(u, v, k, ph): return .5 + .5 * math.cos(u * math.pi * k + ph + .5 * math.sin(v * 3))
def cloth(p, half, z0, z1, k, ph, amp, m, y0=-.24, u0=-1, u1=1, v0=0, v1=1, off=0, nu=70, nv=60, thick=.05):
    pt = lambda u, v: (half(v) * u + .05 * math.sin(v * 4 + ph) * v, y0 - off - amp * (.25 + .75 * v) * fold(u, v, k, ph), z0 + (z1 - z0) * v + .03 * math.cos(u * 5 + ph) * v)
    v, f = [], []
    for i in range(nv + 1):
        for j in range(nu + 1): v.append(pt(u0 + (u1 - u0) * j / nu, v0 + (v1 - v0) * i / nv))
    for i in range(nv):
        for j in range(nu): a = i * (nu + 1) + j; f.append((a, a + 1, a + nu + 2, a + nu + 1))
    o = mesh('cloth', v, f); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = thick; q.offset = 0; bevel(o, .02, 3); return put(o, m, p), pt
def apron(x, z, col, k, ph, tie, stripe=None):
    e = empty((x, 0, z)); m = mat(col, col, .62, .12, .06); s = lambda t: max(0, min(1, t)) ** 2 * (3 - 2 * max(0, min(1, t))); half = lambda v: .44 + .1 * v + .34 * s((v - .2) / .16)
    _, pt = cloth(e, half, -.55, -3.35, k, ph, .3, m); dark = mat(stripe or col, stripe or col, .6, .1, .06)
    cloth(e, half, -.55, -3.35, k, ph, .3, dark, u0=-.52, u1=.52, v0=.47, v1=.68, off=.07, nu=40, nv=16)                                     # the pocket
    a, b = pt(-.9, .0), pt(.9, .0); tube([a, (a[0] * .82, a[1], -.2), (-.1, -.3, .04), (0, -.33, .07), (.1, -.3, .04), (b[0] * .82, b[1], -.2), b], .042, dark, e, None, 12)             # neck loop over the peg
    for sgn, uu in ((-1, -.98), (1, .98)): q = pt(uu, .37); tube([q, (q[0] + sgn * .12, q[1], q[2] - .25), (q[0] + sgn * .05, q[1] - .02, q[2] - .75), (q[0] + sgn * .16, q[1], q[2] - tie)], .034, dark, e, None, 10)
    peg = mat('peg', '#1b1b1d', .3, 0, .5); tube([(0, 0, .02), (0, -.25, .02), (0, -.42, .06)], .055, peg, e); ball(.1, (0, -.44, .07), (1, .8, 1), peg, e, 24)
def clock(x, z, r=.78):
    e = empty((x, 0, z)); rim, face, ink = mat('rim', '#17181a', .25, 0, .8), mat('face', '#fffdf7', .4, .05, .5), mat('ink', '#17181a', .45)
    lathe([(0, 0), (r * 1.02, 0), (r * 1.1, .06), (r * 1.12, .16), (r * 1.06, .25), (r * .96, .25), (r * .93, .18)], rim, e, 96, rot=(math.pi / 2, 0, 0)); lathe([(0, .15), (r * .95, .15)], face, e, 96, rot=(math.pi / 2, 0, 0))
    for i in range(12): a = i * math.pi / 6; big = i % 3 == 0; box(.075 if big else .045, .03, .19 if big else .11, ink, e, (r * .77 * math.sin(a), -.165, r * .77 * math.cos(a)), (0, a, 0), .012)
    def hand(deg, L, w, m, y): a = math.radians(deg); box(w, .035, L, m, e, (math.sin(a) * L * .36, y, math.cos(a) * L * .36), (0, a, 0), w * .4)
    hand(305, .47, .085, ink, -.2); hand(62, .66, .06, ink, -.235); hand(172, .68, .026, mat('sec', '#ef2f20', .3), -.265); ball(.075, (0, -.26, 0), (1, .6, 1), mat('sec', '#ef2f20', .3), e, 24)
if __name__ == '__main__':
    n, w, p = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; reset(w, round(w * 6.4 / 14.2), n); bpy.context.scene.render.film_transparent = False
    light((-7, -12, 9.5), 4.6, 1750, (0, 0, .4)); light((9, -10, 3), 9, 420); light((0, -9, -5), 9, 150); camera(0, 0, 30, 14.2)
    o = mesh('wall', [(-9, 0, -6), (9, 0, -6), (9, 0, 6), (-9, 0, 6)], [(0, 1, 2, 3)]); put(o, mat('paint', '#74bfec', .9, 0, 0), smooth=False)
    tile = mat('tile', '#ffffff', .16, .05, .7); grout = mesh('grout', [(-9, -.02, -6), (9, -.02, -6), (9, -.02, -2.1), (-9, -.02, -2.1)], [(0, 1, 2, 3)]); put(grout, mat('grout', '#c9d3d8', .9, 0, 0), smooth=False)
    for r in range(3):
        for c in range(-13, 14): box(.585, .09, .585, tile, None, (c * .62 + .31 * (r % 2), -.05, -2.45 - r * .62), (0, 0, 0), .03)
    box(24, .13, .17, mat('ledge', '#1d1e21', .4, 0, .3), None, (0, -.07, -2.03), (0, 0, 0), .04)
    clock(5.06, 2.05); apron(4.12, .82, '#ffc21f', 3.2, .4, 1.15, '#f2a900'); apron(6.02, .82, '#24262b', 2.7, 2.1, .9, '#3b3f47')
    shoot(p)
