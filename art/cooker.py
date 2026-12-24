import sys; sys.path.insert(0, '/home/claude/art')
from kit import *
def floor(z=0): o = mesh('floor', [(-40, -40, z), (40, -40, z), (40, 40, z), (-40, 40, z)], [(0, 1, 2, 3)]); put(o, mat('wall', '#ffffff', .9, coat=0), smooth=False); o.is_shadow_catcher = True; return o
def day(k=1):                                                              # key from the upper left, soft fill, a rim from behind
    light((-6, -7, 9), 4.2, 1050 * k, (0, 0, 1)); light((7, -8, 3), 6, 190 * k, (0, 0, 1)); light((3, 7, 7), 5, 260 * k, (0, 0, 1))
def round3(t, n): return math.copysign(abs(t) ** (2 / n), t)
def pad(w, h, n, d, R, m, parent, z=0, lift=.0, ang=0, N=96, K=18):
    """a soft-cornered pad bent around a round body of radius R: w, h half sizes, d how far it stands out"""
    v, f = [], []
    for i in range(K + 1):
        t = (i / K) ** .7
        for j in range(N):
            a = 2 * math.pi * j / N; x, y = t * w * round3(math.cos(a), n), t * h * round3(math.sin(a), n); out = R + lift + d * (1 - t ** 9) ** (1 / 3); th = x / R + ang; v.append((out * math.sin(th), -out * math.cos(th), z + y))
    for i in range(K):
        for j in range(N): q = (j + 1) % N; f.append((i * N + j, i * N + q, (i + 1) * N + q, (i + 1) * N + j))
    return put(mesh('pad', v, f), m, parent)
def shell(R, H, n, z0, z1, m, parent, k=60, close=False):
    """a slice of a round, soft-cornered body between two heights (-H..H)"""
    prof = []
    for i in range(k + 1): z = z0 + (z1 - z0) * (.5 - .5 * math.cos(math.pi * i / k)); prof.append((R * max(0, 1 - abs(z / H) ** n) ** (1 / n), z))
    if close: prof = [(0, z0)] + prof
    return lathe(prof, m, parent, 128)
def puff(parent, c, s, m, seed):
    r = random.Random(seed)
    for dx, dz, q in ((0, 0, 1), (-.72, -.12, .72), (.74, -.08, .7), (-.3, .46, .74), (.36, .5, .66), (.05, -.3, .8)): ball(s * q, (c[0] + dx * s, c[1] + r.uniform(-.1, .1) * s, c[2] + dz * s), (1, .8, .92), m, parent, 48)
def cooker(parent):
    white, dark, steel = mat('enamel', '#fffaf1', .2, .06, .9), mat('dark', '#202125', .22, 0, .9), mat('trim', '#c9ced4', .24, 0, .5, .85)
    R, H, n = 1.86, 1.3, 3.3; b = empty((0, 0, H + .1)); b.parent = parent
    shell(R, H, n, -H, .5, white, b, close=True); shell(R, H, n, .56, H, white, b); shell(R * .985, H, n, .48, .58, steel, b, 6)
    lathe([(0, -H - .1), (1.02, -H - .1), (1.1, -H - .06), (1.12, -H + .08), (0, -H + .1)], dark, b, 72)
    lathe([(0, .0), (.44, .0), (.5, .03), (.5, .1), (.44, .15), (.2, .16), (0, .155)], dark, b, 48, (.52, .1, H - .02)); lathe([(.12, .16), (.2, .165), (.22, .19), (.2, .21), (.12, .2)], steel, b, 32, (.52, .1, H - .02))
    pad(.44, .13, 4, .1, R * .955, mat('push', '#0b8049', .2, .05, .9), b, .82, -.02)
    A = [math.pi * t / 14 for t in range(15)]; tube([(1.98 * math.cos(a), .42 - .1 * math.sin(a), .42 + 1.42 * math.sin(a) ** .8) for a in A], .115, white, b, None, 10)
    for s in (-1, 1): lathe([(0, .16), (.2, .15), (.25, .1), (.25, 0), (0, 0)], steel, b, 40, (s * 1.8, .42, .42), (0, s * math.pi / 2, 0))
    pad(1.0, .52, 5, .1, R, dark, b, -.36, -.01); pad(.74, .27, 5, .05, R + .085, mat('glass', '#0b0c0e', .08, 0, 1), b, -.24, -.005)
    ball(.085, (R + .1) and ((R + .115) * math.sin(-.27), -(R + .115) * math.cos(-.27), -.71), (1, .5, 1), mat('lamp', '#ff5a00', .3, 0, .6, emit=.9), b, 24)
    ball(.085, ((R + .115) * math.sin(.27), -(R + .115) * math.cos(.27), -.71), (1, .5, 1), mat('lamp0', '#54575e', .35, 0, .6), b, 24)
    return b
def bowl(parent, loc, s=1):
    e = empty(loc, (0, 0, 0), s); e.parent = parent; china, blue = mat('china', '#ffffff', .16, .08, 1), mat('blue', '#2b62d9', .18, .02, 1)
    o = [(0, 0), (.4, 0), (.42, .03), (.42, .14), (.5, .17), (.78, .38), (.96, .66), (1.02, .95)]; i = [(.985, .955), (.92, .68), (.74, .43), (.45, .25), (0, .21)]
    lathe(o + [(1.03, .985), (1.0, .99)] + i, china, e, 96); lathe([(1.012, .84), (1.028, .85), (1.036, .9), (1.03, .91), (1.012, .9)], blue, e, 96); lathe([(.985, .75), (1.0, .755), (1.004, .775), (.99, .785)], blue, e, 96)
    red = mat('stick', '#c4552b', .3, .02, .6)
    for dy, r in ((-.15, .05), (.12, -.04)): tube([(-1.3, dy - .52, 1.05), (-.45, dy - .18, 1.05), (.45, dy + .16, 1.05), (1.3, dy + .5 + r, 1.05)], .062, red, e, [.62, .8, 1, 1.1], 8)
if __name__ == '__main__':
    n, w, h, p = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    reset(w, h, n); day(); floor(); camera(-.3, 2.62, 22, 6.9, up=3.9); g = empty(); cooker(g).location.x = -.3; bowl(g, (-2.15, -2.35, 0), .84)
    st = mat('steam', '#ffffff', .75, .35, .0); puff(g, (.32, .1, 3.62), .27, st, 1); puff(g, (.68, .15, 4.28), .37, st, 2); puff(g, (.22, .2, 5.08), .47, st, 3)
    shoot(p)
