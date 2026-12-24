"""One clay object per trade: python3 trades.py <samples> <px> <out dir> [names]"""
import sys; sys.path.insert(0, '/home/claude/art')
from cooker import *
def V(*a): return Vector(a)
STEAM = lambda: mat('steam', '#ffffff', .75, .35, .0)
def boba(g):
    tea, film, pearl = mat('tea', '#e2ae78', .16, .12, 1), mat('film', '#fff6e6', .25, .1, .7), mat('pearl', '#3a1d12', .12, .02, 1)
    r = lambda z: .98 + .30 * z / 3.3; lathe([(0, 0), (.9, 0), (.97, .04), (r(.1), .1)] + [(r(z), z) for z in (.8, 1.6, 2.4, 3.2)] + [(r(3.3) + .06, 3.3), (r(3.3) + .09, 3.36), (r(3.3) + .06, 3.42), (1.26, 3.43), (0, 3.45)], tea, g, 96)
    lathe([(1.36, 3.3), (1.4, 3.36), (1.37, 3.44), (1.2, 3.47), (0, 3.48)], film, g, 96); rnd = random.Random(5)
    for row, (z, n) in enumerate(((.24, 13), (.56, 14), (.88, 13), (1.2, 9), (1.5, 5))):
        for k in range(n): a = -math.pi / 2 + (k - (n - 1) / 2) * (.235 if row < 3 else .33) + (.11 if row % 2 else 0) + rnd.uniform(-.04, .04); zz = z + rnd.uniform(-.04, .04); q = r(zz) - .085; ball(.17, (q * math.cos(a), q * math.sin(a), zz), (1, 1, 1), pearl, g, 24)
    tube([(.05, -.1, 1.8), (.25, -.1, 3.3), (.72, -.12, 5.2)], .2, mat('straw', '#0b8049', .22, .03, .9), g, None, 4); lathe([(.12, 0), (.205, .0), (.21, .02), (.12, .021)], mat('hole', '#06422a', .6), g, 32, (.725, -.12, 5.2), (0, .24, 0))
def coffee(g):
    china, cof, crema = mat('china', '#ffffff', .16, .08, 1), mat('coffee', '#5a2e17', .2, .05, .9), mat('crema', '#d08a45', .3, .15, .6)
    lathe([(0, 0), (1.0, 0), (1.05, .05), (1.5, .14), (2.05, .33), (2.12, .39), (2.05, .42), (1.4, .24), (0, .2)], china, g, 96)
    lathe([(0, .22), (.72, .22), (.76, .27), (.86, .33), (1.2, .7), (1.4, 1.25), (1.45, 1.9), (1.44, 1.97), (1.38, 1.98), (1.34, 1.9), (1.3, 1.5)], china, g, 96); lathe([(1.33, 1.66), (1.0, 1.685), (0, 1.69)], cof, g, 96); lathe([(1.18, 1.69), (.95, 1.72), (.5, 1.725), (0, 1.725)], crema, g, 96)
    tube([(1.3, 0, 1.62), (1.75, 0, 1.75), (2.12, 0, 1.45), (1.95, 0, .95), (1.2, 0, .72)], .135, china, g, [1, 1, 1.05, 1, 1], 12)
    s = STEAM(); puff(g, (-.25, 0, 2.7), .27, s, 1); puff(g, (.18, 0, 3.38), .37, s, 2); puff(g, (-.2, .1, 4.2), .46, s, 3); tube([(-2.05, -1.35, .13), (-1.2, -1.75, .13), (.2, -2.05, .13)], .07, mat('spoon', '#cfd4da', .18, 0, .4, .9), g, [1, .8, .8]); ball(.32, (.55, -2.1, .12), (1.35, .85, .32), mat('spoon', '#cfd4da'), g)
def bread(g):
    tin, crust, top = mat('tin', '#3a3f47', .3, 0, .6, .5), mat('crust', '#c9752c', .34, .12, .45), mat('top', '#e59a45', .32, .18, .5)
    v = [(-1.95, -.95, 0), (1.95, -.95, 0), (1.95, .95, 0), (-1.95, .95, 0), (-2.2, -1.2, 1.55), (2.2, -1.2, 1.55), (2.2, 1.2, 1.55), (-2.2, 1.2, 1.55)]; o = mesh('tin', v, [(0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]); bevel(o, .16, 6); put(o, tin, g)
    q = [(-2.26, -1.26), (2.26, -1.26), (2.26, 1.26), (-2.26, 1.26)]; tube([(x, y, 1.55) for x, y in ((-2.2, -1.2), (0, -1.22), (2.2, -1.2), (2.24, 0), (2.2, 1.2), (0, 1.22), (-2.2, 1.2), (-2.24, 0))], .09, tin, g, None, 10, True, 2)
    for x, s in ((-1.38, 1), (0, 1.06), (1.38, 1)): ball(1.13, (x, 0, 1.85), (.86 * s, 1.02, .98 * s), top, g, 64)
    ball(1, (0, 0, 1.55), (2.1, 1.12, .55), crust, g); s = STEAM(); puff(g, (-.6, 0, 3.75), .28, s, 1); puff(g, (-.1, 0, 4.5), .4, s, 2)
def polish(g):
    pink, cap, gl = mat('lacquer', '#ff2e63', .06, .04, 1), mat('cap', '#1b1c20', .16, 0, 1), mat('neck', '#ffe3ea', .1, .1, 1); N, K = 96, 40
    e = empty((-.95, -.1, 0)); e.parent = g; v, f = [], []
    for i in range(K + 1):
        z = 2.1 * i / K; k = min(1, (z / .22) ** .5 if z < .22 else 1) if i else .0; top = max(0, (z - 1.45) / .65); w = 1.22 * (.86 + .14 * k) * (1 - .62 * top ** 2.2) if i else 0
        for j in range(N): a = 2 * math.pi * j / N; v.append((w * round3(math.cos(a), 4.2 - 2.2 * top), .82 * w * round3(math.sin(a), 4.2 - 2.2 * top), z))
    for i in range(K): f += [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for j in range(N)]
    put(mesh('bottle', v, f), pink, e); lathe([(0, 2.05), (.4, 2.05), (.42, 2.1), (.42, 2.42), (.38, 2.46), (.3, 2.46), (.3, 2.3), (0, 2.3)], gl, e, 64)
    b = empty((1.35, -.5, 2.55), (0, .5, 0)); b.parent = g; lathe([(0, .5), (.36, .5), (.42, .56), (.37, 2.3), (.33, 2.42), (.2, 2.46), (0, 2.46)], cap, b, 72); lathe([(0, .5), (.07, .5), (.07, -1.2), (0, -1.2)], mat('stem2', '#e9ecef', .2, 0, .5), b, 24); lathe([(0, -1.95), (.12, -1.9), (.17, -1.6), (.12, -1.2), (.07, -1.1), (0, -1.1)], pink, b, 32)
    ball(.17, (.33, -.5, .32), (1, 1, 1.18), pink, g, 32); ball(.5, (.36, -.52, .03), (1.35, .95, .09), pink, g)
def dryer(g):
    c, d, st = mat('mint', '#12b886', .2, .05, .9), mat('dark', '#202125'), mat('trim', '#c9ced4', .24, 0, .5, .85); e = empty((.55, 0, 2.95), (0, -.16, .16), .9); e.parent = g
    lathe([(0, -1.55), (.5, -1.52), (.92, -1.3), (1.12, -.85), (1.16, -.3), (1.05, .35), (.86, .95), (.8, 1.35), (.8, 1.5), (.7, 1.5), (.68, 1.2), (0, 1.1)], c, e, 96, (0, 0, 0), (0, -math.pi / 2, 0)); lathe([(.84, 1.42), (.9, 1.45), (.9, 1.62), (.76, 2.15), (.68, 2.15), (.7, 1.7), (.7, 1.45)], d, e, 96, (0, 0, 0), (0, -math.pi / 2, 0))
    for k in range(4): lathe([(.17 + .19 * k, -1.61 + .035 * k * k), (.25 + .19 * k, -1.61 + .035 * k * k), (.25 + .19 * k, -1.5), (.17 + .19 * k, -1.5)], d, e, 64, (0, 0, 0), (0, -math.pi / 2, 0))
    tube([(.25, 0, -.8), (.32, 0, -1.4), (.5, 0, -2.1), (.62, 0, -2.75)], .43, c, e, [1.12, 1, .92, .95], 12); box(.16, .3, .5, d, e, (-.12, 0, -1.55), (0, .2, 0), .06); tube([(.66, 0, -2.85), (.8, .1, -3.15), (1.6, .5, -3.0), (2.0, 1.2, -2.95)], .09, d, e)
    for z, l in ((.5, 1.0), (0, 1.35), (-.5, 1.0)): tube([(-2.45, 0, z), (-2.45 - l * .33, 0, z + .13), (-2.45 - l * .66, 0, z - .13), (-2.45 - l, 0, z)], .075, STEAM(), e, [.5, 1, 1, .4], 10)
def concrete(g):
    b, c, st, w = mat('pail', '#2b62d9', .22, .03, .9), mat('cement', '#a9adb3', .7, .05, .05), mat('trim', '#c9ced4', .24, 0, .5, .85), mat('wood', '#c97b3a', .4, 0, .4)
    lathe([(0, 0), (1.25, 0), (1.32, .06), (1.75, 2.5), (1.86, 2.52), (1.88, 2.62), (1.84, 2.72), (1.7, 2.72), (1.66, 2.6)], b, g, 96); lathe([(1.46, 1.05), (1.5, 1.05), (1.555, 1.35), (1.515, 1.35)], b, g, 96)
    v, f = [], []; N, K = 96, 24
    for i in range(K + 1):
        for j in range(N): a = 2 * math.pi * j / N; r = 1.69 * i / K; v.append((r * math.cos(a), r * math.sin(a), 2.5 + (1 - (i / K) ** 3) * (.17 * math.sin(3 * a + 2.2 * i / K * 3) * (i / K) + .22 * noise.noise((r * math.cos(a) * 1.3, r * math.sin(a) * 1.3, 4)) + .14)))
    for i in range(K): f += [(i * N + j, (i + 1) * N + j, (i + 1) * N + (j + 1) % N, i * N + (j + 1) % N) for j in range(N)]
    put(mesh('cem', v, f), c, g); e = empty((.35, -.1, 2.62), (0, .42, .3)); e.parent = g
    o = mesh('blade', [(-.62, 0, .55), (.62, 0, .55), (.0, 0, -1.2), (-.62, .07, .55), (.62, .07, .55), (0, .07, -1.2)], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); bevel(o, .025, 3); put(o, st, e); tube([(0, .04, .4), (0, .04, .8), (0, -.25, 1.05), (0, -.25, 1.4)], .085, st, e); lathe([(0, 1.35), (.17, 1.36), (.21, 1.5), (.2, 2.0), (.24, 2.6), (.2, 2.78), (0, 2.82)], w, e, 48, (0, -.25, 0))
    A = [math.pi * t / 14 for t in range(15)]; tube([(1.9 * math.cos(a), -.55 * math.sin(a) - .1, 2.55 - .95 * math.sin(a)) for a in A], .05, st, g, None, 10); ball(.5, (-1.7, -1.35, .05), (1.2, .9, .2), c, g); ball(.25, (1.75, -1.3, .04), (1.2, .9, .25), c, g)
def oil(g):
    r, d, am, w = mat('can', '#e8261c', .18, .04, .95), mat('dark', '#202125'), mat('amber', '#ff9d00', .08, .15, 1), mat('label', '#fffaf1', .35, .05, .4)
    e = empty((-.2, 0, 0), (0, 0, .2)); e.parent = g; box(2.7, 1.5, 3.2, r, e, (0, 0, 1.6), (0, 0, 0), .34); box(1.95, .08, 1.7, w, e, (0, -.76, 1.35), (0, 0, 0), .04); lathe([(0, .62), (.05, .52), (.16, .3), (.33, .02), (.37, -.18), (.3, -.38), (.16, -.5), (0, -.54)], am, e, 64, (0, -.84, 1.3), (0, 0, 0)).scale = (1, .3, 1)
    lathe([(0, 0), (.42, 0), (.44, .06), (.44, .32), (0, .33)], r, e, 64, (-.75, 0, 3.12), (0, -.0, 0)); lathe([(0, .3), (.5, .3), (.53, .36), (.5, .84), (.44, .9), (0, .9)], d, e, 40, (-.75, 0, 3.12)); tube([(.02, 0, 3.1), (.1, 0, 3.75), (.75, 0, 3.85), (1.12, 0, 3.6), (1.12, 0, 3.05)], .17, r, e, None, 12)
    ball(.85, (1.75, -1.35, .03), (1.35, .8, .08), am, g); ball(.22, (.72, -1.75, .03), (1.35, .9, .16), am, g)
def washer(g):
    w, st, d, gl = mat('enamel', '#fffaf1', .2, .06, .9), mat('trim', '#c9ced4', .24, 0, .5, .85), mat('dark', '#202125'), mat('drum', '#1f4fb8', .1, .05, 1)
    e = empty((0, 0, 0), (0, 0, .22)); e.parent = g; box(3.5, 2.6, 3.9, w, e, (0, 0, 2.0), (0, 0, 0), .24); box(3.5, 2.62, .05, st, e, (0, 0, 3.15), (0, 0, 0), .02)
    f = lambda pr, m, z=1.62: lathe(pr, m, e, 96, (0, -1.3, z), (math.pi / 2, 0, 0)); f([(1.02, 0), (1.28, 0), (1.32, .08), (1.26, .2), (1.1, .25), (.98, .18), (.96, .05)], st); f([(0, .02), (.98, .02), (.98, .06), (0, .06)], gl)
    rnd = random.Random(3)
    for c, r0, a0, wd in (('#ff2e63', .62, .3, .2), ('#ffc62b', .58, 2.2, .19), ('#12b886', .62, 4.1, .2), ('#ffffff', .26, 1.2, .2)): tube([(r0 * math.cos(a0 + .42 * k), -1.42 - .03 * k, 1.62 + r0 * math.sin(a0 + .42 * k)) for k in range(5)], wd, mat('cl' + c, c, .5, .1, .2), e, [.5, 1, 1.1, .9, .35], 10)
    for k in range(9): a = rnd.uniform(0, 6.28); q = rnd.uniform(.2, .85); ball(rnd.uniform(.07, .13), (q * math.cos(a), -1.52, 1.62 + q * math.sin(a)), (1, .6, 1), mat('suds', '#ffffff', .2, .2, .9), e, 20)
    lathe([(0, .22), (.24, .2), (.28, .02), (0, 0)], st, e, 48, (1.2, -1.3, 3.55), (math.pi / 2, 0, 0)); box(.95, .06, .34, d, e, (-1.1, -1.31, 3.55), (0, 0, 0), .05)
    for x in (.05, .4): ball(.09, (x, -1.32, 3.55), (1, .4, 1), mat('push', '#0b8049'), e, 20)
def mop(g):
    b, st, w, y = mat('teal', '#0fa3a3', .2, .04, .95), mat('trim', '#c9ced4', .24, 0, .5, .85), mat('suds', '#ffffff', .2, .2, .9), mat('wood', '#c97b3a', .4, 0, .4)
    lathe([(0, 0), (1.4, 0), (1.47, .06), (1.8, 2.1), (1.92, 2.12), (1.95, 2.22), (1.9, 2.32), (1.76, 2.32), (1.72, 2.2)], b, g, 96); rnd = random.Random(8)
    for k in range(46): a, r = rnd.uniform(0, 6.28), 1.55 * rnd.random() ** .5; ball(rnd.uniform(.2, .42), (r * math.cos(a), r * math.sin(a), 2.22 + .28 * (1 - r / 1.6) + rnd.uniform(-.06, .1)), (1, 1, 1), w, g, 24)
    for a, z in ((-1.9, 1.75), (-1.35, 1.95), (-1.1, 1.5)): ball(.24, (1.84 * math.cos(a), 1.84 * math.sin(a), z), (1, .8, 1.2), w, g, 24)
    tube([(.25, .1, 1.6), (.6, .15, 3.2), (1.05, .2, 5.5)], .12, y, g); tube([(1.02, .2, 5.3), (1.08, .2, 5.62)], .15, mat('red2', '#e8261c', .2, 0, .8), g); ball(.4, (.47, .12, 2.62), (1.25, 1, .42), mat('red2', '#e8261c'), g)
    A = [math.pi * t / 14 for t in range(15)]; tube([(1.95 * math.cos(a), -.5 * math.sin(a) - .1, 2.2 - .9 * math.sin(a)) for a in A], .05, st, g, None, 10)
    for x, yy, r in ((-2.05, -1.4, .3), (-1.6, -1.75, .18), (2.0, -1.45, .24)): ball(r, (x, yy, r * .8), (1, 1, 1), mat('bubble', '#d8f6ff', .05, .1, 1), g, 32)
def cone(g):
    waf, cr, st = mat('waffle', '#e39a45', .4, .12, .35), mat('soft', '#fff3dd', .28, .3, .6), mat('berry', '#ff2e63', .1, .06, 1); e = empty((0, 0, 0), (0, .1, 0), .9); e.parent = g
    lathe([(0, .1), (.1, .12), (.95, 2.55), (.98, 2.62), (0, 2.7)], waf, e, 72)
    for s in (-1, 1):
        for k in range(9): tube([((.1 + .85 * t / 12 + .015) * math.cos(k * .698 + s * t / 12 * 1.9), (.1 + .85 * t / 12 + .015) * math.sin(k * .698 + s * t / 12 * 1.9), .14 + 2.4 * t / 12) for t in range(13)], .032, mat('waffle2', '#b86a22', .5), e, None, 4)
    lathe([(.9, 2.45), (1.12, 2.5), (1.16, 2.72), (1.1, 2.8), (.9, 2.8)], waf, e, 72); T = 4.2; n = 110
    tube([(max(.02, 1.02 * (1 - (t / n)) ** .8) * math.cos(2 * math.pi * T * t / n), max(.02, 1.02 * (1 - (t / n)) ** .8) * math.sin(2 * math.pi * T * t / n), 2.95 + 2.25 * (t / n) ** .92) for t in range(n + 1)], .42, cr, e, [1.08 - .72 * (t / n) ** 1.4 for t in range(n + 1)], 4); ball(1.0, (0, 0, 3.1), (1.05, 1.05, .55), cr, e)
    for x, z, l in ((-.55, 2.75, .75), (.3, 2.72, 1.05)): y = -math.sqrt(max(0, 1.14 ** 2 - x * x)); tube([(x, y + .1, z + .35), (x, y - .06, z), (x * .93, y * .93 - .08, z - l)], .14, cr, e, [1, 1, 1.25]); ball(.18, (x * .93, y * .93 - .08, z - l), (1, 1, 1.1), cr, e, 24)
    ball(.33, (.05, 0, 5.42), (1, 1, 1), st, e, 40); tube([(.05, 0, 5.7), (.12, 0, 5.95), (.35, 0, 6.15)], .04, mat('stem', '#3f9b2f', .4, 0, .3), e)
def blocks(g):
    F = bpy.data.fonts.load('/home/claude/pnf/engine/fonts/BigShoulders.ttf') if __import__('os').path.exists('/home/claude/pnf/engine/fonts/BigShoulders.ttf') else None
    def one(ch, col, loc, rz):
        e = empty(loc, (0, 0, rz)); e.parent = g; box(1.75, 1.75, 1.75, mat(col, col, .24, .05, .7), e, (0, 0, .875), (0, 0, 0), .2); c = bpy.data.curves.new(ch, 'FONT'); c.body = ch; c.size = 1.55; c.extrude = .05; c.bevel_depth = .02; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = F or c.font; t = link(ch, c); t.location = (0, -.9, .88); t.rotation_euler = (math.pi / 2, 0, 0); t.parent = e; t.data.materials.append(mat('label', '#fffaf1', .35, .05, .4))
    one('A', '#e8261c', (-1.05, -.1, 0), .16); one('B', '#2b62d9', (1.0, -.2, 0), -.2); one('C', '#0b8049', (-.05, 0, 1.76), .1)
def tooth(g):
    m = bpy.data.metaballs.new('t'); o = link('t', m); m.resolution = .07; m.render_resolution = .05; m.threshold = .6
    for x, y, z, r in ((-.72, -.35, 3.0, 1.35), (.72, -.35, 3.0, 1.35), (-.72, .45, 3.0, 1.3), (.72, .45, 3.0, 1.3), (0, 0, 2.6, 1.7), (0, 0, 2.1, 1.5), (-.7, 0, 1.55, 1.05), (.7, 0, 1.55, 1.05), (-.82, 0, 1.0, .82), (.82, 0, 1.0, .82), (-.86, 0, .52, .62), (.86, 0, .52, .62)): el = m.elements.new(); el.co = (x, y, z); el.radius = r
    o.data.materials.append(mat('tooth', '#ffffff', .12, .15, 1)); o.parent = g; o.location = (0, 0, .15); y = None
    for x, z, s in ((1.95, 3.9, .55), (2.45, 2.9, .3), (-2.0, 3.6, .36)): p = [(0, s), (s * .2, s * .2), (s, 0), (s * .2, -s * .2), (0, -s), (-s * .2, -s * .2), (-s, 0), (-s * .2, s * .2)]; q = mesh('st', [(x + a, -.6, z + b) for a, b in p] + [(x + a, -.45, z + b) for a, b in p], [tuple(range(8)), tuple(range(15, 7, -1))] + [(k, (k + 1) % 8, 8 + (k + 1) % 8, 8 + k) for k in range(8)]); bevel(q, .03, 3); put(q, mat('gleam', '#ffffff', .3, .1, .4), g)
ALL = dict(boba=boba, coffee=coffee, bread=bread, polish=polish, dryer=dryer, concrete=concrete, oil=oil, washer=washer, mop=mop, cone=cone, blocks=blocks, tooth=tooth)
if __name__ == '__main__':
    n, px, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    for k in sys.argv[4:] or ALL: reset(px, px, n); day(); floor(); camera(0, 2.62, 22, 7.2, up=3.6); ALL[k](empty()); shoot(f'{out}/{k}.png'); print('did', k, flush=True)
