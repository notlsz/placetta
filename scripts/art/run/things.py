"""What a shop sells, and what runs it: the emoji of /run, in the same studio as all the others (../emoji/kit.py).
python3 things.py <folder> [size] [samples] [names…], then python3 ../emoji/pack.py <folder> site/img/run 320"""
import os, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "emoji"))
from kit import *
import things as E
from things import gloss, steel, gold, card, heart
T = {}
def thing(name, view=(-28, 20), fill=.88): return lambda f: T.setdefault(name, (f, view, fill))
crust = lambda c="#D98F3E", r=.36: mat(c, r, coat=.5)
def sugar(pts, c="#FFFDF6", r=.018): [ball(r * random.uniform(.7, 1.3), p, mat(c, .5), rot=(random.uniform(0, 90), 0, 0)) for p in pts]


# ---------------------------------------------------------------- a bakery
@thing("roll", (-24, 30))
def roll():
    random.seed(3)
    def one():
        # sheets of pastry wound round a long middle: each turn lies over the last, so it reads as a spiral
        for i, x in enumerate([-.92 + .2 * k for k in range(10)]):
            k = math.sqrt(max(.1, 1 - (x / 1.16) ** 2)); ball(.40, (x, 0, .40), crust("#E0A04A" if i % 2 else "#D48B38"), (.62, .98 * k + .02, .98 * k + .02), (0, 0, 24))
            ball(.40, (x + .05, 0, .405), crust("#F0C070"), (.30, .985 * k + .02, .985 * k + .02), (0, 0, 24))
        for d in (-1, 1): ball(.19, (d * 1.0, 0, .40), mat("#FFF4DC", .5), (.5, 1, 1))
        sugar([(math.cos(a) * 0 + x, math.cos(a) * .36 * k, .40 + math.sin(a) * .395 * k) for x, a in [(random.uniform(-.8, .8), random.uniform(.5, 2.6)) for _ in range(70)] for k in (math.sqrt(1 - (x / 1.16) ** 2) + .03,)])
    group(one, (-.10, .42, 0), (0, 0, 20)); group(one, (.16, -.38, 0), (0, 0, 14))


@thing("guava", (-26, 34))
def guava():
    # two sheets with the red between them: it shows along the sides and through the cuts on top
    random.seed(5); plate(rrect(1.95, 1.2, .12), .15, (0, 0, .09), crust("#C97F33"), .05, (0, 0, 0)); plate(rrect(1.98, 1.22, .12), .20, (0, 0, .25), mat("#C01F2E", .1, coat=1), .08, (0, 0, 0))
    plate([(-.97, -.60, .12), (.97, -.60, .12), (.97, .60, .12), (-.97, .60, .12)], .15, (0, 0, .42), crust("#E2A149"), .06, (0, 0, 0), holes=[[(x - .085 + .10, -.38), (x + .085 + .10, -.38), (x + .085 - .10, .38), (x - .085 - .10, .38)] for x in (-.57, -.19, .19, .57)])
    plate(rrect(1.5, .8, .06), .16, (0, 0, .36), mat("#D02636", .08, coat=1), .05, (0, 0, 0)); [ball(.13, (x, 0, .47), crust("#EDBB68"), (.62, 3.9, .42), (0, 0, 14)) for x in (-.38, 0, .38, -.78, .78)]
    sugar([(random.choice((-.38, 0, .38, -.78, .78)) + random.uniform(-.08, .08), random.uniform(-.42, .42), .525) for _ in range(46)], r=.02)


@thing("potato", (-30, 18))
def potato():
    random.seed(8); C = [mat(c, .75, "matte") for c in ("#C98236", "#B86F28", "#DD9C4C")]
    def crumb(at, r, cut=False):
        ball(r, at, mat("#C67F34", .7, "matte"))
        for i in range(330):
            z = 1 - 2 * (i + .5) / 330; q = math.sqrt(1 - z * z); a = i * 2.39996; p = (math.cos(a) * q, math.sin(a) * q, z)
            if cut and p[1] < -.15: continue
            ball(random.uniform(.028, .055), tuple(at[k] + p[k] * r * 1.005 for k in range(3)), C[i % 3], (1, .8, .6), (random.uniform(0, 180), random.uniform(0, 180), 0))
    crumb((-.42, .28, .70), .70)
    def half():
        ball(.66, (0, 0, 0), mat("#C67F34", .7, "matte"), (1, .5, 1)); ball(.60, (0, -.10, 0), mat("#F6DC9A", .6), (1, .42, 1)); [ball(r, (x, -.27, z), mat(c, .7, "matte"), (1.2, .45, .9), (0, a_ * 40, 0)) for a_, (r, x, z, c) in enumerate(((.17, -.14, .10, "#8C4526"), (.19, .10, .14, "#9A4E2C"), (.16, .20, -.06, "#7C3B20"), (.20, -.02, -.10, "#8C4526"), (.13, -.24, -.12, "#9A4E2C"), (.11, .06, -.26, "#7C3B20")))]; [ball(.055, (x, -.345, z), mat(c, .5)) for x, z, c in ((-.18, .16, "#C9402F"), (.12, .22, "#6E9A45"), (.02, .02, "#C9402F"), (.24, .02, "#B8623A"), (-.2, -.06, "#6E9A45"), (.05, -.18, "#B8623A"), (-.08, -.22, "#C9402F"))]
        for i in range(190):
            a = i * 2.39996; y = random.uniform(.0, .33); q = math.sqrt(max(0, 1 - (y / .33) ** 2)) * .66; ball(random.uniform(.028, .05), (math.cos(a) * q, y, math.sin(a) * q), C[i % 3], (1, .8, .7))
    group(half, (.58, -.52, .64), (8, 0, 16))


@thing("cake", (-34, 22))
def cake():
    L = [(0, 0), (1.75, -.52), (1.75, .52)]; z = .05; cyl(1.12, .05, (1.05, 0, .025), gloss("white", .2), .02)
    for h, c, k in ((.30, "#F1C982", "matte"), (.10, "#FFF8EA", "paint"), (.30, "#F1C982", "matte"), (.10, "#FFF8EA", "paint"), (.30, "#F1C982", "matte"), (.16, "#FFFDF6", "paint")): plate([(*p, .04) for p in L], h * 1.02, (0, 0, z + h / 2), mat(c, .6, k), .018, (0, 0, 0)); z += h
    [ball(.05, (x, y, q), mat("#D43A3F", .3)) for q in (.40, .80) for x, y in ((.55, -.155), (.95, -.275), (1.35, -.395))]; plate([(1.70, -.53), (1.80, -.53), (1.80, .53), (1.70, .53)], z - .06, (0, 0, z / 2 + .03), mat("#FFFDF6", .5), .03, (0, 0, 0))
    for x, y in ((1.42, -.26), (1.42, .26), (1.05, 0)): lathe([(0, 0), (.15, .01), (.17, .06), (.12, .13), (.07, .2), (0, .25)], (x, y, z - .01), mat("#FFFDF6", .45), 32)
    ball(.21, (.72, 0, z + .14), mat("#D9303A", .22, coat=.9), (1, 1, 1.18)); [ball(.014, (.72 + math.cos(a) * .2 * math.cos(b), math.sin(a) * .2 * math.cos(b), z + .14 + .24 * math.sin(b)), "#F8D98A") for a in range(0, 7) for b in (-.3, .3, .8)]; [plate([(0, 0), (.06, .09), (0, .2), (-.06, .09)], .02, (.72 + math.cos(rad(a)) * .03, math.sin(rad(a)) * .03, z + .37), mat("#4E9B52", .5), .006, (64, 0, a + 90)) for a in range(0, 360, 72)]


@thing("sandwich", (-28, 17))
def sandwich():
    def half():
        def bread(z, t, top): plate([(-.95, -.46, .1), (.95, -.46, .1), (.95, .46, .24), (-.95, .46, .24)], t, (0, 0, z), crust("#D69A4E" if top else "#C98B42", .5), .07, (0, 0, 0)); plate([(-.92, -.47), (.92, -.47), (.92, -.44), (-.92, -.44)], t * .78, (0, 0, z), mat("#F7E2B6", .8, "matte"), .01, (0, 0, 0))
        bread(.16, .30, 0); z = .33
        for c, h, w in (("#F0B7A0", .09, .98), ("#B86A4B", .12, .95), ("#F4D25A", .06, 1.0), ("#6FA04A", .05, .92)): plate([(-w, -.50, .05), (w, -.50, .05), (w, .42, .1), (-w, .42, .1)], h, (0, 0, z + h / 2), mat(c, .45, coat=.3), .025, (0, 0, 0)); z += h
        bread(z + .17, .32, 1); [box((1.5, .035, .02), (0, y, z + .335), mat("#8F5522", .6, "matte"), .008) for y in (-.28, -.02, .24)]
    group(half, (-.12, .42, 0), (0, 0, 10)); group(half, (.10, -.46, 0), (0, 0, -8))


# ---------------------------------------------------------------- a tea shop
def cup(tea, top, foam=None, bits=None, straw="leaf", seed=4, band=None):
    lathe([(0, 0), (.62, 0), (.66, .04), (.905, 1.70)], m=mat(tea, .16, coat=1)); lathe([(.905, 1.70), (.915, 1.78), (.90, 1.80), (0, 1.80)], m=mat(top, .3, coat=.6))
    if foam: lathe([(.84, 1.28), (.912, 1.70), (.918, 1.80), (0, 1.84)], m=mat(foam, .4)) 
    if band: [tube([(.0 + (.66 + q * .145) * 1.006 * math.cos(a + .22 * math.sin(q * 3 + a * 2)), (.66 + q * .145) * 1.006 * math.sin(a + .22 * math.sin(q * 3 + a * 2)), .04 + q) for q in [k * .2 for k in range(9)]], .05, mat(band, .2)) for a in (-2.6, -1.9, -1.2, -.5, .3)]
    lathe([(.905, 1.70), (.935, 1.96)], m=mat("#F2F7FA", kind="clear", a=.35)); r = random.Random(seed); (bits or (lambda r: None))(r)
    lathe([(.98, 1.96)] + curve([(.93, 2.05), (.82, 2.34), (.5, 2.52), (.2, 2.57)]) + [(0, 2.58)], m=mat("#F2F7FA", kind="clear", a=.26)); ring(.95, .055, (0, 0, 1.98), gloss("white", .2)); rod((.1, 0, 1.7), (.44, .06, 3.25), .105, gloss(straw, .25))
def pearls(r, c="#3A2118"):
    for i in range(44): a, z = i * 2.399, .12 + (i % 4) * .125 + r.random() * .05; R = .605 + z * .15; ball(.105, (math.cos(a) * R, math.sin(a) * R, z), gloss(c, .08))
@thing("matcha", (-26, 15))
def matcha(): cup("#8DB562", "#FFFDF6", foam="#FFF9EC", straw="white")
@thing("peach", (-26, 15))
def peach():
    def bits(r):
        for a, z in ((-2.2, .5), (-1.35, .95), (-.6, .55), (-1.9, 1.3), (-.75, 1.28)): cyl(.26, .05, (math.cos(a) * (.60 + z * .145), math.sin(a) * (.60 + z * .145), z), mat("#F6A33C", .3, coat=.8), .02, (90, 0, 90 + math.degrees(a))); cyl(.20, .06, (math.cos(a) * (.605 + z * .145), math.sin(a) * (.605 + z * .145), z), mat("#FFCF7A", .3, coat=.8), .02, (90, 0, 90 + math.degrees(a)))
    cup("#F28A5B", "#F7A272", bits=bits, straw="red")
@thing("sugarmilk", (-26, 15))
def sugarmilk(): cup("#F3DFC3", "#F8EBD6", bits=pearls, band="#8A4B22", straw="ink")
@thing("taro", (-26, 15))
def taro(): cup("#B79AD6", "#D9C7EC", bits=lambda r: pearls(r, "#5B3F8C"), straw="plum")
@thing("waffle", (-30, 30))
def waffle():
    C = crust("#E9B455", .4); plate(round_poly(40, 1.18), .16, (0, 0, .12), crust("#D99C3C", .45), .07, (0, 0, 0))
    for i in range(-3, 4):
        for j in range(-4, 5):
            x, y = (i + (j % 2) * .5) * .40, j * .345
            if x * x + y * y < 1.12: ball(.185, (x, y, .18), C, (1, 1, .82))


# ---------------------------------------------------------------- a noodle house
@thing("bao", (-26, 24))
def bao():
    B = mat("#D8A968", .6, "wood"); lathe([(1.18, 0), (1.22, .02), (1.22, .62), (1.14, .62), (1.14, .08), (0, .08)], m=mat("#D9AC6C", .55)); [ring(1.225, .035, (0, 0, z), mat("#B98345", .5)) for z in (.07, .32, .58)]
    for x, y in ((-.50, -.34), (.50, -.34), (0, .52)):
        ball(.50, (x, y, .58), mat("#FFF9EE", .55, "matte"), (1, 1, .76))
        for i in range(11): a = i * 2 * math.pi / 11; tube([(x + math.cos(a + .5 * k) * (.06 + .11 * k), y + math.sin(a + .5 * k) * (.06 + .11 * k), .97 - .05 * k * k) for k in range(4)], .032, mat("#FBF0DD", .6, "matte"))
        ball(.065, (x, y, .965), mat("#F3E3C7", .6, "matte"))
@thing("dumplings", (-26, 30))
def dumplings():
    lathe([(0, 0), (.9, 0), (.95, .03)] + curve([(1.0, .05), (1.3, .14), (1.52, .25)])[1:] + [(1.5, .29), (1.2, .2), (0, .13)], m=gloss("white", .15)); ring(1.42, .02, (0, 0, .255), gloss("blue"))
    D = mat("#FBEFD6", .42, coat=.4)
    for i in range(5):
        a = rad(-90 + (i - 2) * 66); x, y = math.cos(a) * .72, math.sin(a) * .66
        def one():
            ball(.34, (0, 0, .22), D, (1.25, .68, .86)); [ball(.075, (.40 * math.cos(rad(t)), 0, .20 + .36 * math.sin(rad(t))), D, (.9, 1.5, 1.0), (0, 90 - t, 0)) for t in range(12, 170, 17)]; ball(.20, (0, -.10, .08), mat("#E0A24A", .5), (1.4, .8, .4))
        group(one, (x, y, .16), (0, 0, math.degrees(a) + 90))
    lathe([(0, 0), (.24, 0), (.32, .16), (.29, .16), (0, .1)], (0, 0, .14), gloss("white", .15)); cyl(.28, .02, (0, 0, .28), mat("#4A2114", .08, coat=1), .005); [ball(.03, (x, y, .30), mat("#D6402B", .3)) for x, y in ((.05, .05), (-.1, -.03), (.0, -.12), (.14, -.05))]


# ---------------------------------------------------------------- what runs it
@thing("sun", (-18, 10))
def sun():
    ball(.82, (0, 0, 1.3), mat("#FFC531", .34, coat=.5)); [group(lambda: plate([(-.16, 0, .05), (.16, 0, .05), (0, .40, .07)], .2, m=mat("#FFB020", .34, coat=.5), bevel=.06), (math.sin(rad(a)) * 1.0, 0, 1.3 + math.cos(rad(a)) * 1.0), (0, a, 0)) for a in range(0, 360, 36)]
@thing("rain", (-18, 10))
def rain():
    blob([(.62, (-.55, 0, 1.75)), (.80, (.12, 0, 1.98)), (.58, (.82, 0, 1.72)), (.5, (.1, 0, 1.55), (1.9, .9, .8))], mat("#F4F7FB", .5, "matte"), .05, 10)
    for x, z in ((-.62, .72), (-.14, .42), (.34, .74), (.82, .44)): lathe([(0, 0), (.09, .03), (.13, .12), (.10, .24), (0, .44)], (x, 0, z), mat("#3E8FE0", .1, coat=1), 40)
@thing("snowy", (-18, 10))
def snowy():
    blob([(.62, (-.55, 0, 1.75)), (.80, (.12, 0, 1.98)), (.58, (.82, 0, 1.72)), (.5, (.1, 0, 1.55), (1.9, .9, .8))], mat("#F4F7FB", .5, "matte"), .05, 10)
    for x, z in ((-.58, .72), (.10, .42), (.74, .74)): [rod((x - .2 * math.cos(rad(a)), 0, z - .2 * math.sin(rad(a))), (x + .2 * math.cos(rad(a)), 0, z + .2 * math.sin(rad(a))), .035, mat("#BFE0F8", .3)) for a in (0, 60, 120)]
@thing("cloudy", (-18, 10))
def cloudy():
    ball(.62, (.62, .5, 2.15), mat("#FFC531", .34, coat=.5)); blob([(.62, (-.55, 0, 1.35)), (.80, (.12, 0, 1.58)), (.58, (.82, 0, 1.32)), (.5, (.1, 0, 1.15), (1.9, .9, .8))], mat("#F4F7FB", .5, "matte"), .05, 10)
@thing("pastrybox", (-32, 27))
def pastrybox():
    K, I = mat("#FFFDF8", .6, "matte"), mat("#EFE6D6", .7, "matte"); w, d, h = 2.2, 1.6, .72; box((w, d, .05), (0, 0, .025), K, .01); [box((w, .05, h), (0, s * d / 2, h / 2), K, .012) for s in (-1, 1)]; [box((.05, d, h), (s * w / 2, 0, h / 2), K, .012) for s in (-1, 1)]; box((w - .1, d - .1, .02), (0, 0, .06), I, .001)
    group(lambda: (box((w + .06, d + .04, .05), (0, d / 2, 0), K, .012), box((w + .06, .05, .20), (0, d, -.08), K, .012)), (0, d / 2 + .02, h), (68, 0, 0))
    for i in range(3):
        for j in range(4):
            x, y = -.78 + j * .52, -.48 + i * .48
            for k, q in enumerate((-.14, -.05, .04, .13)): ball(.15, (x + q, y, .33), crust("#E0A04A" if k % 2 else "#EDB862"), (.66, 1, 1), (0, 0, 22))
@thing("tray", (-30, 32))
def tray():
    M = steel(.3); plate(rrect(3.0, 2.0, .16), .05, (0, 0, .05), M, .02, (0, 0, 0)); [box((3.0, .06, .16), (0, s * 1.0, .11), M, .02) for s in (-1, 1)]; [box((.06, 2.0, .16), (s * 1.5, 0, .11), M, .02) for s in (-1, 1)]; plate(rrect(2.8, 1.82, .05), .02, (0, 0, .09), mat("#F3E7D0", .8, "matte"), .004, (0, 0, 0))
    for i in range(3):
        for j in range(5):
            x, y = -1.1 + j * .55, -.58 + i * .58
            for k, q in enumerate((-.17, -.06, .05, .16)): ball(.18, (x + q, y, .25), crust("#D48B38" if k % 2 else "#EDB862"), (.66, 1, .95), (0, 0, 22))
@thing("probe", (-26, 16))
def probe():
    def all():
        box((.95, .34, 1.5), (0, 0, 2.1), gloss("red", .25), .14); box((.70, .05, .52), (0, -.165, 2.38), mat("#D9EBD0", .2, coat=.8), .03); [cyl(.085, .05, (x, -.18, 1.78), "white", .02, (90, 0, 0)) for x in (-.2, .2)]; rod((0, 0, 1.4), (0, 0, .05), .05, steel(.16)); lathe([(0, 0), (.045, .16)], (0, 0, -.1), steel(.16), 32)
        # 41, in bars: what cold food has to stay at or under
        for x, z, w, h in ((-.24, 2.44, .05, .19), (-.14, 2.37, .24, .05), (-.05, 2.37, .05, .36), (.17, 2.37, .05, .36)): box((w, .02, h), (x, -.20, z), "ink", .003)
    group(all, (0, 0, .2), (0, -18, 0))
@thing("eye", (-24, 8))
def eye():
    # a phone on an arm over a door, looking down
    W = gloss("white", .3); box((2.6, .5, .26), (0, .45, 2.9), W, .05); [box((.24, .46, 2.9), (x, .45, 1.45), W, .05) for x in (-1.18, 1.18)]; box((2.12, .06, 2.76), (0, .5, 1.38), mat("#2E6FC4", .3, coat=.6), .02); box((.72, .05, 1.1), (0, .45, 1.9), mat("#BFE4F5", .05, coat=1), .02); ball(.07, (.8, .38, 1.3), gold())
    tube([(0, .2, 2.92), (0, -.25, 3.02), (0, -.62, 2.86)], .06, "ink"); group(lambda: (box((.62, .09, 1.06), (0, 0, 0), "ink", .05), box((.55, .02, .98), (0, -.045, 0), mat("#DDE8F2", .1, coat=1), .03), cyl(.06, .03, (.18, .055, .38), mat("#7C8894", .1, coat=1), .01, (90, 0, 0))), (0, -.72, 2.66), (-62, 0, 0))
    M = mat("#FFC531", .5, "clear", a=.24); lathe([(.06, 0), (.95, -2.3)], (0, -.8, 2.5), M, 64)
@thing("trophy", (-20, 12))
def trophy():
    G = gold(.2); lathe([(0, 0), (.52, 0), (.52, .2), (.44, .24), (.44, .36), (.14, .44), (.10, .8)] + curve([(.10, .8), (.3, 1.02), (.72, 1.3), (.82, 2.1)])[1:] + [(.76, 2.1), (.66, 1.4), (0, 1.1)], m=G); [tube([(s * .78, 0, 1.95), (s * 1.18, 0, 1.9), (s * 1.12, 0, 1.45), (s * .60, 0, 1.22)], .07, G) for s in (-1, 1)]; group(lambda: plate(heart(.26), .05, m=gloss("red", .3), bevel=.02), (0, -.80, 1.72), (6, 0, 0))
@thing("gift", (-30, 22))
def gift():
    R, Y = gloss("#E85B7C", .35), gloss("#FFD04A", .3); box((1.7, 1.7, 1.3), (0, 0, .65), R, .06); box((1.86, 1.86, .36), (0, 0, 1.42), R, .06); [box((.34, 1.89, 1.64) if k else (1.89, .34, 1.64), (0, 0, .82), Y, .03) for k in (0, 1)]
    for s in (-1, 1): group(lambda: tube([(0, 0, 0), (s * .34, -.06, .42), (s * .78, 0, .40), (s * .62, .06, .06), (0, 0, 0)], .11, Y), (0, 0, 1.64), (0, 0, 18))
    ball(.18, (0, 0, 1.70), Y)
@thing("oven", (-28, 15))
def oven():
    S = steel(.34); box((2.2, 1.5, 2.3), (0, 0, 1.25), S, .08); box((1.8, .06, 1.15), (-.0, -.75, 1.35), mat("#2B2F36", .25, coat=.8), .04); box((1.5, .05, .86), (0, -.775, 1.35), mat("#FFB65C", .5, "glow", e=1.1), .03); [box((1.44, .02, .03), (0, -.80, z), steel(.2), .004) for z in (1.16, 1.50)]
    [ball(.13, (-.55 + i * .275, -.79, z + .1), crust("#D48B38"), (1, .3, .8)) for i in range(5) for z in (1.18, 1.52)]; rod((-.8, -.92, 2.06), (.8, -.92, 2.06), .05, steel(.16)); [cyl(.1, .07, (x, -.77, 2.27), "ink", .02, (90, 0, 0)) for x in (-.7, -.35)]; box((.6, .03, .16), (.55, -.76, 2.27), mat("#D6402B", .4, "glow", e=1.2), .01); [cyl(.1, .14, (x, y, .06), "ink", .02) for x in (-.9, .9) for y in (-.55, .55)]
@thing("wallpad", (-24, 11))
def wallpad():
    box((2.5, .12, 1.75), (0, 0, 1.5), "ink", .08); box((2.3, .03, 1.55), (0, -.06, 1.5), mat("#FFFDF8", .3, coat=.6), .03); box((2.3, .01, .42), (0, -.08, 2.065), mat("#F39BB2", .4), .01); [box((w, .01, .42), (x, -.086, 2.065), mat(c, .4), .001) for x, w, c in ((-.98, .2, "#C8342E"), (-.80, .14, "#F4B63F"), (-.62, .2, "#FFF6E4"), (-.46, .1, "#3F9A7A"), (-.33, .15, "#2E6FC4"))]
    box((1.5, .012, .26), (-.3, -.08, 1.55), "ink", .02); box((1.1, .012, .12), (-.5, -.08, 1.27), mat("#B9BEC6", .5), .02); box((1.0, .02, .32), (-.55, -.08, .97), mat("#2E6FC4", .3, coat=.6), .06); box((.5, .3, .3), (0, .2, 1.5), steel(.3), .05)
@thing("scalepan", (-28, 20))
def scalepan():
    box((1.5, 1.3, .7), (0, 0, .35), gloss("sky", .3), .12); box((.9, .04, .34), (0, -.655, .36), mat("#1E2A22", .2, coat=.8), .03); [box((.1, .02, .2), (x, -.68, .36), mat("#9DF0A6", .5, "glow", e=1.6), .01) for x in (-.24, -.04, .16)]; cyl(.12, .2, (0, 0, .78), steel(.2), .02); lathe([(0, 0), (.9, .0), (1.02, .12), (1.0, .14), (.88, .03), (0, .03)], (0, 0, .88), steel(.18))
    [ball(.25, (x, y, 1.1), crust("#E0A04A" if i % 2 else "#EDB862"), (1, .8, .7), (0, 0, i * 30)) for i, (x, y) in enumerate(((-.35, -.2), (.3, -.28), (.02, .25), (.45, .2), (-.42, .3)))]


if __name__ == "__main__":
    out, size, n, names = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 224, int(sys.argv[3]) if len(sys.argv) > 3 else 20, sys.argv[4:]; os.makedirs(out, exist_ok=True)
    for k in names or T:
        f, view, fill = T[k]; t = time.time()
        try: studio(size, n); random.seed(1); f(); shoot(f"{out}/{k}.png", fill, view); print(k, round(time.time() - t, 1), flush=True)
        except Exception as e: import traceback; print("BAD", k, repr(e), traceback.format_exc().splitlines()[-4:], flush=True)
