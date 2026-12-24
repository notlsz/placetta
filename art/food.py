from kit import *
def egg(parent):
    rnd = random.Random(4); v, f = [], []; N, R = 96, 14
    for i in range(R + 1):
        for j in range(N):
            a = 2 * math.pi * j / N; e = 1 + .13 * math.sin(3 * a + .6) + .07 * math.sin(5 * a + 2) ; t = i / R; r = e * t; h = .17 * (1 - t ** 6) ** .5 + .05 * math.exp(-((t - .82) / .14) ** 2); v.append((r * math.cos(a), -h, r * math.sin(a)))
    for i in range(R):
        for j in range(N): k = (j + 1) % N; f.append((i * N + j, (i + 1) * N + j, (i + 1) * N + k, i * N + k))
    o = put(mesh('white', v, f), mat('eggwhite', '#fffdf8', .3, .35, .5), parent); 
    ball(.44, (.05, -.12, .03), (1, .62, 1), mat('yolk', '#ffb000', .16, .2, .9), parent)
def lime(parent):
    lathe([(0, -.13), (.93, -.13), (1.0, -.09), (1.02, 0), (1.0, .09), (.93, .13), (0, .13)], mat('rind', '#5fb82f', .3, 0, .6), parent, rot=(math.pi / 2, 0, 0))
    lathe([(0, .135), (.88, .135), (.9, .12)], mat('pith', '#f3fbdc', .45, .2, .3), parent, rot=(math.pi / 2, 0, 0))
    for i in range(8):
        a0, a1 = 2 * math.pi * i / 8 + .075, 2 * math.pi * (i + 1) / 8 - .075; pts = [(.13, (a0 + a1) / 2)] + [(.8, a0 + (a1 - a0) * t / 8) for t in range(9)]; v = [(r * math.cos(a), -.12, r * math.sin(a)) for r, a in pts] + [(r * math.cos(a), -.185, r * math.sin(a)) for r, a in pts]; n = len(pts)
        o = mesh('seg', v, [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)]); bevel(o, .035, 4); put(o, mat('lime', '#b7e24a', .2, .3, .8), parent)
def chili(parent):
    red = mat('chili', '#e8261c', .16, .05, .9); P = [(-1.15, -.2, .5), (-.75, -.2, .42), (-.2, -.2, .1), (.35, -.2, -.42), (.85, -.2, -.72), (1.25, -.2, -.72), (1.42, -.2, -.6)]
    tube(P, .3, red, parent, [.78, 1.0, .95, .74, .48, .2, .02], 16); ball(.235, (-1.13, -.2, .495), (1, 1, 1), red, parent)
    g = mat('stem', '#3f9b2f', .4, 0, .3); ball(.25, (-1.2, -.2, .53), (.62, 1.0, 1.0), g, parent, rot=(0, .3, 0)); tube([(-1.25, -.2, .55), (-1.5, -.2, .66), (-1.7, -.22, .92)], .075, g, parent, [1.2, .9, 1.15])
def dumpling_old(parent):
    v, f = [], []; N, R = 120, 26                                       # a folded half moon: belly below, pleated seam on the arc
    for i in range(R + 1):
        t = i / R
        for j in range(N + 1):
            a = math.pi * j / N; pl = math.sin(a) ** .5 if 0 < j < N else 0; wave = .5 + .5 * math.cos(a * 22); rim = max(0, (t - .74) / .26)
            r = 1.18 * t * (1 + .035 * wave * rim); belly = .52 * (1 - t ** 2.3) ** .62 if t < 1 else 0; y = -(belly * (.35 + .65 * math.sin(a) ** .6 if 0 < j < N else .35 * belly) + .075 + .085 * rim * wave * pl); v.append((r * math.cos(a), y, r * math.sin(a) * .92 - .42))
    W = N + 1
    for i in range(R):
        for j in range(N): f.append((i * W + j, (i + 1) * W + j, (i + 1) * W + j + 1, i * W + j + 1))
    o = mesh('dump', v, f); m = o.modifiers.new('so', 'SOLIDIFY'); m.thickness = .1; m.offset = -1; subsurf(o, 1); put(o, mat('dough', '#ffe9bd', .42, .5, .25), parent)
    b = ball(1, (0, -.17, -.44), (1.1, .2, .17), mat('dough', '#ffe9bd'), parent)
