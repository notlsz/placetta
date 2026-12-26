"""Small people for the places (scenes.py): a round head, a soft body, a face. They face -y."""
from things import *

SKIN = dict(a="#F2C6A0", b="#D99C6C", c="#8D5A3A", d="#F6D3B3", e="#B97A4E"); HAIR = dict(ink="#2B2220", brown="#6B3F26", gold="#D9A04A", gray="#B9B6B0", red="#B4552D")


def person(at=(0, 0, 0), turn=0, s=1, skin="a", hair="ink", do="short", top="sky", legs="navy", shoe="white", arms=((.34, -.02, .58), (-.34, -.02, .58)), hold=None, apron=None, hat=None, pack=None, run=0, long=False, smile=1, stripe=None, skirt=None, lean=0):
    """arms: where the two hands are, (left of the picture's right…): each (x, y, z). hold: a function that draws what is in the hands."""
    K, C = mat(SKIN[skin], .6, "matte"), mat(top, .85, "cloth"); L = mat(legs, .85, "cloth"); Hm = mat(HAIR.get(hair, hair), .7, "matte")
    def all():
        for i, d in enumerate((-1, 1)):
            f = run * d * .2; hip, knee, foot = (d * .105, .0, .50), (d * .115, -f * .9, .30), (d * .12, -f * 1.5 + abs(f) * .1, .08 + (.14 if run and d < 0 else 0)); tube([hip, knee, foot], .092, K if skirt else L); ball(.11, (foot[0], foot[1] - .05, foot[2] - .015), gloss(shoe, .5), (.92, 1.5, .68))
        if skirt: lathe(curve([(0, .44), (.33, .42), (.27, .62), (.2, .8)]), m=mat(skirt, .85, "cloth"))
        lathe(curve([(0, .42), (.2, .42), (.255, .46), (.262, .60), (.235, .82), (.20, .97), (.12, 1.06), (0, 1.09)]), m=C)
        if stripe: [ring(r + .003, .022, (0, 0, z), mat(stripe, .85, "cloth")) for r, z in ((.258, .62), (.243, .76))]
        for d, h in ((1, arms[0]), (-1, arms[1])): sh = (d * .19, 0, .97); m = ((sh[0] + h[0]) / 2 + d * .07, (sh[1] + h[1]) / 2 + .03, (sh[2] + h[2]) / 2 - .05); tube([sh, m, h], .072, C); ball(.0735, sh, C); ball(.082, h, K)
        if apron: plate([(-.17, .98, .04), (.17, .98, .04), (.25, .80, .05), (.27, .45, .05), (-.27, .45, .05), (-.25, .80, .05)], .05, (0, -.235, 0), mat(apron, .85, "cloth"), .018); [tube([(d * .15, -.24, .96), (d * .13, -.16, 1.06), (d * .1, .02, 1.10)], .016, mat(apron, .85, "cloth")) for d in (-1, 1)]
        if pack: box((.36, .2, .46), (0, .27, .82), mat(pack, .8, "cloth"), .08); box((.27, .1, .2), (0, .39, .72), mat(pack, .8, "cloth"), .04); [tube([(d * .14, .18, 1.0), (d * .17, -.05, 1.04), (d * .18, -.21, .88), (d * .17, -.24, .7)], .028, mat(pack, .8, "cloth")) for d in (-1, 1)]
        ball(.1, (0, 0, 1.09), K); ball(.30, (0, 0, 1.36), K, (1.03, .97, 1.0)); [ball(.055, (d * .305, .02, 1.34), K, (.6, 1, 1.15)) for d in (-1, 1)]
        for d in (-1, 1): ball(.036, (d * .108, -.272, 1.375), gloss("#1E1A1A", .1), (.85, .6, 1.2)); ball(.011, (d * .108 - .012, -.297, 1.392), mat("white", .2, "glow", e=1)); ball(.05, (d * .185, -.225, 1.29), mat("#F09A8C", .8, "matte"), (1.0, .4, .62)); tube([(d * .15, -.262, 1.455), (d * .105, -.278, 1.468), (d * .065, -.284, 1.46)], .009, Hm)
        ball(.03, (0, -.30, 1.325), K, (1, .8, .85)); tube([(x * .075, -.283 + abs(x) * .012, 1.262 + .022 * smile * (x * x)) for x in (-1, -.5, 0, .5, 1)], .011, "#9C4A3C")
        if hat == "hard": lathe([(.345, 1.47), (.37, 1.455), (.36, 1.49)] + curve([(.315, 1.50), (.30, 1.60), (.2, 1.71), (0, 1.75)]), m=gloss("sun", .25)); plate([(-.24, 0), (.24, 0), (.2, -.14, .06), (-.2, -.14, .06)], .03, (0, -.29, 1.475), gloss("sun", .25), .01, (8, 0, 0)); tube([(0, y, 1.50 + .27 * (1 - (y / .31) ** 2) ** .5) for y in [i * .06 for i in range(-5, 6)]], .03, gloss("sun", .25))
        elif hat == "chef": lathe([(.27, 1.52), (.27, 1.68)] + curve([(.27, 1.68), (.36, 1.80), (.34, 1.92), (.2, 1.98), (0, 1.99)])[1:], m=mat("white", .8, "cloth"))
        elif hat: lathe(curve([(.318, 1.44), (.31, 1.56), (.2, 1.68), (0, 1.71)]), m=mat(hat, .8, "cloth")); plate([(.25 * math.cos(rad(a)), .25 * math.sin(rad(a)) * .9) for a in range(200, 341, 10)] + [(.2, -.10), (-.2, -.10)], .03, (0, -.21, 1.465), mat(hat, .8, "cloth"), .01, (8, 0, 0))
        if do != "none":
            if hat not in ("hard", "chef") and not hat: ball(.318, (0, .045, 1.415), Hm, (1.02, .97, .95)); ball(.15, (-.1, -.13, 1.60), Hm, (1.25, .9, .5), (28, -12, 0)); ball(.14, (.12, -.12, 1.605), Hm, (1.1, .9, .5), (28, 14, 0))
            else: ball(.31, (0, .06, 1.38), Hm, (1.02, .92, .84))
            if do == "bun": ball(.14, (0, .1, 1.76), Hm); ring(.075, .022, (0, .09, 1.655), "red")
            if do in ("long", "bob"): z = 1.02 if do == "long" else 1.16; blob([(.17, (d * .2, .12, 1.38)) for d in (-1, 1)] + [(.16, (d * .21, .13, (1.38 + z) / 2)) for d in (-1, 1)] + [(.14, (d * .2, .13, z)) for d in (-1, 1)] + [(.19, (0, .19, 1.35)), (.18, (0, .2, (1.35 + z) / 2)), (.16, (0, .19, z))], Hm, .03, 4)
            if do == "curly": [ball(.125, (math.cos(rad(a)) * r, .05 + math.sin(rad(a)) * r, z), Hm) for a, r, z in [(a, .27, 1.46) for a in (-10, 20, 55, 90, 125, 160, 190)] + [(a, .2, 1.62) for a in range(0, 360, 60)] + [(0, 0, 1.7)] + [(a, .28, 1.3) for a in (5, 45, 90, 135, 175)]]
            if do == "tail": blob([(.11, (0, .33, 1.5)), (.1, (0, .43, 1.38)), (.08, (0, .45, 1.24)), (.05, (0, .43, 1.12))], Hm, .025, 3); ring(.07, .025, (0, .29, 1.52), "sun", (60, 0, 0))
        if hold: hold()
    return group(all, at, (lean, 0, turn), s)


def sheet(at, rot=(-20, 0, 0), ok=True, s=1):
    def p(): box((.34, .02, .44), (0, 0, 0), card(), .004); lines([(-.11, .13, .2), (-.11, .07, .16)], -.012, "slate", .02, .008); (tick((.02, -.018, -.08), .55, .02) if ok else None)
    return group(p, at, rot, s)


if __name__ == "__main__":
    import sys
    studio(900, 40)
    person((-1.6, 0, 0), 0, apron="leaf", top="white", do="bun", hold=lambda: sheet((0, -.36, .82)), arms=((.16, -.32, .78), (-.16, -.32, .78)))
    person((-.7, 0, 0), 0, skin="c", do="curly", top="orange", pack="sun", arms=((.42, -.1, 1.36), (-.34, 0, .58)))
    person((.2, 0, 0), 0, skin="d", hat="hard", top="#F07A2A", hair="brown", legs="slate", arms=((.3, -.2, .8), (-.34, 0, .58)), hold=lambda: rod((.3, -.45, .95), (.3, .2, .75), .06, "ice"))
    person((1.1, 0, 0), 0, skin="b", do="long", top="pink", skirt="plum")
    person((2.0, 0, 0), 0, skin="e", run=1, top="red", stripe="white", hair="ink", arms=((.3, -.3, .88), (-.3, .25, .75)))
    person((-1.6, 1.1, 0), 0, do="bob", hair="red", top="leaf"); person((.2, 1.1, 0), 0, do="tail", hair="gold", top="blue"); person((1.1, 1.1, 0), 0, hat="chef", top="white", hair="ink"); person((2.0, 1.1, 0), 0, hair="gray", hat="navy", top="#3C5C8C", skin="a")
    shoot(sys.argv[1], .95, (-22, 14))
