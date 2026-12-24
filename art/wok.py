import sys; sys.path.insert(0, '/home/claude/art')
from food import *
from dump import dumpling
rnd = random.Random(11)
def flame(parent, x, y, z, s, lean, c0='#ff4a12', c1='#ffb300', c2='#fff0a8'):
    def one(k, col, dy, em, dz=0):
        N, R = 40, 26; v, f = [], []
        for i in range(R + 1):
            t = i / R; r = k * .62 * (math.sin(math.pi * min(1, t * 1.02) ** .62)) ** .9 * (1 - .25 * t); zz = k * (2.35 * t - .6); bend = lean * t ** 2 * 1.1 + .13 * math.sin(t * 5 + x * 3) * t
            for j in range(N): q = 2 * math.pi * j / N; v.append((r * math.cos(q) + bend * k, .7 * r * math.sin(q), zz))
        for i in range(R):
            for j in range(N): n = (j + 1) % N; f.append((i * N + j, i * N + n, (i + 1) * N + n, (i + 1) * N + j))
        o = put(mesh('fl', v, f), mat(col, col, .3, .1, .45, emit=em)); o.scale = (s, s, s); o.location = (x, y + dy * s, z + dz * s); o.parent = parent
    one(1, c0, 0, .22); one(.66, c1, -.34, .3, -.02); one(.36, c2, -.6, .35, -.06)
def shrimp(p, loc, rot, s=1):
    e = empty(loc, rot, s); e.parent = p; pale, deep = mat('shr1', '#ffb48a', .24, .3, .7), mat('shr0', '#ff6a33', .22, .2, .7); R = .5; A = lambda t: -.55 + 3.75 * t; P = lambda t: (R * math.cos(A(t)), 0, R * math.sin(A(t))); W = lambda t: (.25 - .125 * t ** 1.5) * min(1, .55 + 4 * t)
    n = 15; tube([P(i / n) for i in range(n + 1)], 1, pale, e, [W(i / n) for i in range(n + 1)], 6, order=3); ball(W(0) * 1.02, P(0), (1, 1, 1), pale, e, 24)
    for k in range(6):
        t = .1 + k * .15; r = W(t) * 1.015; a = A(t); q = [(math.cos(a) * (R + r * math.cos(u)), r * math.sin(u), math.sin(a) * (R + r * math.cos(u))) for u in [2 * math.pi * j / 14 for j in range(14)]]; tube(q, .05 * (1 - .06 * k), deep, e, None, 5, True)
    c = P(1.0); t0 = A(1.0) + math.pi / 2
    for d in (-.62, 0, .62): u = (math.cos(t0 + d), math.sin(t0 + d)); ball(.17, (c[0] + .17 * u[0], (.03 if d else -.03), c[2] + .17 * u[1]), (.5, .38, 1.3), deep, e, 24, rot=(0, math.atan2(u[0], u[1]), 0))
    ball(W(1.0) * 1.05, c, (1, 1, 1), deep, e, 20)
def scallion(p, loc, rot, s=1, dark=False):
    c = '#2fa84a' if dark else '#8fd45a'; o = lathe([(.17, -.16), (.25, -.16), (.27, -.12), (.27, .12), (.25, .16), (.17, .16), (.15, .12), (.15, -.12), (.17, -.16)], mat(c, c, .3, .15, .5), p, 32, loc, rot); o.scale = (s,) * 3
def tofu(p, loc, rot, s=1): o = box(.5, .5, .5, mat('tofu', '#fff3d6', .45, .35, .2), p, loc, rot, .1); o.scale = (s,) * 3
def carrot(p, loc, rot, s=1): o = lathe([(0, -.08), (.27, -.08), (.31, -.04), (.31, .04), (.27, .08), (0, .08)], mat('carrot', '#ff8a1e', .3, .15, .5), p, 32, loc, rot); o.scale = (s,) * 3; ball(.1, (0, 0, 0), (1, 1, .9), mat('core', '#ffb055', .3), o, 16)
def pepper(p, loc, rot, s=1, col='#ee2f24'):
    v, f = [], []; n = 14
    for i in range(n + 1): a = -.75 + 1.5 * i / n; [v.append(((.62 + d) * math.cos(a) - .62, h, (.62 + d) * math.sin(a))) for d, h in ((0, -.13), (.09, -.13), (.09, .13), (0, .13))]
    for i in range(n): [f.append((i * 4 + k, i * 4 + (k + 1) % 4, i * 4 + 4 + (k + 1) % 4, i * 4 + 4 + k)) for k in range(4)]
    f += [(3, 2, 1, 0), (n * 4, n * 4 + 1, n * 4 + 2, n * 4 + 3)]; o = mesh('pep', v, f); bevel(o, .035, 3); put(o, mat(col, col, .16, .05, .9), p); o.location = loc; o.rotation_euler = rot; o.scale = (s,) * 3
def pea(p, loc, s=1): ball(.15 * s, loc, (1, 1, 1), mat('pea', '#6cc531', .25, .15, .6), p, 20)
def mush(p, loc, rot, s=1):
    e = empty(loc, rot, s); e.parent = p; lathe([(0, .3), (.2, .28), (.38, .16), (.45, 0), (.42, -.07), (.3, -.06), (0, -.05)], mat('cap', '#a5673f', .35, .1, .5), e, 40); lathe([(0, -.42), (.13, -.42), (.16, -.36), (.13, -.1), (.14, 0)], mat('stm', '#f6e6cb', .5, .3, .2), e, 24)
def noodle(p, pts, r=.062):
    for q, w in ((pts[0], .9), (pts[-1], .75)): ball(r * w * .985, q, (1, 1, 1), mat('noodle', '#ffcf5c', .25, .25, .6), p, 12)
    tube(pts, r, mat('noodle', '#ffcf5c', .25, .25, .6), p, [.9] + [1] * (len(pts) - 2) + [.75], 10)
def rr(a=1): return tuple(rnd.uniform(-math.pi, math.pi) * a for _ in range(3))
def scene(samples, w, h, path, bgwall=False):
    reset(w, h, samples); studio(1.0); camera(.62, .62, 22, 8.9)
    k = empty((0, 0, -.55), (.50, .17, 0)); steel, inner = mat('steel', '#26282c', .34, 0, .5, .35), mat('inner', '#3a3d43', .3, 0, .6, .5)
    th = [i / 22 for i in range(23)]; outp = [(2.3 * math.sin(t * 1.36) / math.sin(1.36), -1.18 * math.cos(t * 1.36) / 1 + .25) for t in th]; lathe(outp + [(2.42, .06), (2.45, .1), (2.42, .15), (2.32, .13)] + [(r * .965, z + .07) for r, z in reversed(outp)], steel, k, 120)
    lathe([(r * .955, z + .085) for r, z in outp], inner, k, 120)
    e = empty((2.3, 0, .05), (0, -.42, 0)); e.parent = k; tube([(0, 0, 0), (.45, 0, 0), (.9, 0, 0)], .15, steel, e); w1 = mat('wood', '#c97b3a', .4, 0, .4); tube([(.8, 0, 0), (1.1, 0, 0), (1.9, 0, 0), (2.7, 0, 0), (2.95, 0, 0)], .235, w1, e, [.95, 1, 1.08, 1.12, .95]); ball(.225, (2.95, 0, 0), (1, 1, 1), w1, e, 24)
    ball(1, (0, 0, -.42), (1.75, 1.75, .3), mat('noodle', '#ffcf5c', .25, .25, .6), k)
    for i in range(84):                                                  # a nest of noodles
        a, r = rnd.uniform(0, 6.28), rnd.uniform(.2, 1.62); c = Vector((r * math.cos(a), r * math.sin(a), .0 + .28 * (1 - (r / 1.75) ** 2))); q = rnd.uniform(0, 6.28); R = rnd.uniform(.35, .75); pts = [c + Vector((R * math.cos(q + t * .8), R * math.sin(q + t * .8), .06 * math.sin(t * 2 + q))) for t in range(6)]; noodle(k, pts, .068)
    for loc, s in (((-1.15, -.75, .32), 1.0), ((.75, -1.05, .3), 1.05), ((.1, .3, .52), .95)): shrimp(k, loc, (1.35 + rnd.uniform(-.2, .2), rnd.uniform(-.4, .4), rnd.uniform(0, 6)), s)
    for loc in ((-.35, -1.2, .33), (1.45, -.2, .33), (-1.5, .25, .32), (.5, .95, .4)): pepper(k, loc, rr(), .95)
    for i in range(12): a, r = rnd.uniform(0, 6.28), rnd.uniform(.3, 1.6); scallion(k, (r * math.cos(a), r * math.sin(a), .33 + .12 * (1 - r / 1.6)), rr(), .85, i % 3 == 0)
    for i in range(9): a, r = rnd.uniform(0, 6.28), rnd.uniform(.2, 1.65); pea(k, (r * math.cos(a), r * math.sin(a), .38))
    for loc in ((1.05, .6, .42), (-.7, .75, .42), (-.55, -.35, .5)): tofu(k, loc, rr(), .8)
    carrot(k, (.55, -.35, .55), (.7, .3, 0), .95); carrot(k, (-1.0, -.1, .45), (1.1, -.5, 0), .9); mush(k, (.0, -.75, .5), (.6, .2, 0), .85)
    air = empty((-.2, -.3, 0)); arc = lambda t, d=0, z=0: Vector((-2.35 + 4.3 * t + d, rnd.uniform(-.25, .25), 1.35 + 1.95 * math.sin(math.pi * (.1 + .8 * t)) + z))
    shrimp(air, arc(.06, 0, .1), (.15, .5, .3), 1.12); pepper(air, arc(.26, 0, .28), (.3, .3, 1.0), 1.3); shrimp(air, arc(.47, 0, .12), (-.15, 2.5, .2), 1.16); mush(air, arc(.7, 0, .25), (.55, .45, .2), 1.15); carrot(air, arc(.93, .05, .05), (1.2, .5, .3), 1.2)
    tofu(air, arc(.2, 0, -.62), (.5, .4, .3), 1.1); scallion(air, arc(.36, .02, -.7), (.9, .4, .2), 1.15); carrot(air, arc(.6, 0, -.72), (1.0, -.5, .2), 1.05); scallion(air, arc(.8, .02, -.6), (.6, -.7, .4), 1.1)
    for t, d, z in ((.14, -.1, .75), (.36, .0, .72), (.6, .05, .8), (.86, .1, .62), (.02, -.3, -.75), (.5, .2, -.2)): pea(air, arc(t, d, z), 1.15)
    scallion(air, arc(-.04, -.15, -.3), (.8, .9, .1), 1.0, True)
    for i in range(6):                                                   # noodles on their way up
        t0 = .14 + i * .145; top = arc(t0, 0, -.35); x0 = -1.05 + i * .42; pts = [Vector((x0 * (1 - j / 7) + top.x * (j / 7) + .2 * math.sin(j * 1.15 + i * 1.7), .35, .1 + (top.z - .1) * j / 7)) for j in range(8)]; noodle(air, pts, .078)
    if bgwall: catcher(3)
    shoot(path)
if __name__ == '__main__':
    n, w, h, p = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; scene(n, w, h, p)
