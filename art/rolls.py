import sys; sys.path.insert(0, '/home/claude/art')
from kit import *
def roll(parent, L=5.2, r0=.24, turns=4.2, m=None, seedlift=.1):
    n = int(turns * 40); v, f = [], []
    for i in range(n + 1):
        a = 2 * math.pi * turns * i / n; r = r0 + .034 * a / (2 * math.pi) * 1.55 + (seedlift * max(0, i / n - .93) / .07) ** 1.6 * .5
        for s in (-1, 1): v.append((s * L / 2, r * math.cos(a - 1.1), r * math.sin(a - 1.1)))
    for i in range(n): f.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    o = mesh('roll', v, f); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .022; q.offset = 0; put(o, m or mat('paper', '#ffffff', .55, .1, .05), parent); return r0 + .034 * turns * 1.55
def band(parent, x, r, col='#ef2f20'): pts = [(x + .03 * math.sin(3 * a), (r + .02) * math.cos(a), (r + .02) * math.sin(a)) for a in [2 * math.pi * k / 24 for k in range(24)]]; tube(pts, .055, mat('band', col, .35, .1, .5), parent, None, 6, True)
def pin(parent, loc, rot, col):
    e = empty(loc, rot); e.parent = parent; lathe([(0, .62), (.2, .61), (.27, .56), (.27, .5), (.2, .45), (.13, .36), (.12, .16), (.2, .08), (.33, .04), (.35, 0), (.33, -.05), (0, -.06)], mat(col, col, .2, .12, .9), e, 48); tube([(0, 0, -.04), (0, 0, -.3), (0, 0, -.62)], .028, mat('needle', '#c9ced6', .2, 0, .2, 1), e, [1, .9, .1])
if __name__ == '__main__':
    n, w, h, p = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    reset(w, h, n); studio(.92); camera(0, .12, 20, 7.5); catcher(.62); g = empty((0, 0, 0))
    a = empty((-.1, -.35, .58), (.0, -.26, -.42)); a.parent = g; r = roll(a); band(a, -.7, r); b = empty((.2, -1.05, -.62), (0, -.14, -.36)); b.parent = g; r = roll(b, 5.2, .26, 4.4); band(b, .75, r, '#16a765')
    pin(g, (1.0, -.1, 1.75), (.5, .55, 0), '#ef2f20'); pin(g, (-2.35, -.1, -1.45), (.35, -.7, 0), '#ffb700'); pin(g, (-1.5, -.1, 1.45), (.4, -.35, 0), '#16a765')
    shoot(p)
