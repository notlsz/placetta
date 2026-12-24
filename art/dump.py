from kit import *
def dumpling(parent, tone='#ffe7b8'):
    N, R = 168, 30; v, f = [], []
    def edge(a):                                                         # half moon with soft corners
        x, z = 1.25 * math.cos(a), math.sin(a); z = 1.02 * z if z > 0 else .34 * -(-z) ** .8; n = 1 if z <= 0 else 1; return x * (1 - .05 * max(0, -math.sin(a))), z
    for i in range(R + 1):
        t = i / R
        for j in range(N):
            a = 2 * math.pi * j / N; x, z = edge(a); top = max(0, math.sin(a)) ** .5; w = .5 + .5 * math.cos((a - math.pi / 2) * 15); q = max(0, (t - .5) / .5)
            r = t * (1 + .045 * top * (w - .4) * q); h = .62 * (1 - t ** 2.6) ** .62; crease = top * q ** 1.15 * (.13 * w - .02) ; lip = .11 * top * math.exp(-((t - .93) / .075) ** 2); v.append((x * r, -(h + crease + lip + .05), z * r + .1 * (1 - t)))
    for i in range(R):
        for j in range(N): k = (j + 1) % N; f.append((i * N + j, (i + 1) * N + j, (i + 1) * N + k, i * N + k))
    o = mesh('dump', v, f); m = o.modifiers.new('so', 'SOLIDIFY'); m.thickness = .08; m.offset = -1; put(o, mat('dough', tone, .36, .35, .35), parent); return o
