"""The kitchen of "You're the inspector" (/inspect): one restaurant kitchen as an architect's model, with nothing wrong in it, and
sixteen things that can be. Each is photographed where it is and kept as a patch over the clean picture, so any seven of them make a
kitchen nobody has seen: 16 choose 7 is 11,440 days of it. What is written in the room is left blank for the page to write in the
visitor's own words: the restaurant's name over the wall, the word over the way out, and the degrees on the refrigerator, which is the
sixteenth thing and needs no photograph.

python3 kitchen.py <folder> [wide] [samples] [names…]   "clean" is the kitchen itself; no names: all of them
python3 kitchen.py <folder> pack <site/img/inspect>     cuts each patch out by what changed, and writes where it is (scripts/seo/inspect-kitchen.json)

Every one of the sixteen is a rule in the FDA's Food Code or OSHA's (RULES in scripts/seo/inspect-page.mjs names the section); nothing is
drawn as wrong that isn't. What is small is a little larger than life: it has to be found on a phone. Nothing in the clean kitchen breaks one: that is checked by eye against the same list."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import model as M
from model import *   # the studio, the shapes, the people

TILE, STEEL, WALL = "#E9E3D8", "#C9CDD2", "#F3EFE7"
steel_ = lambda r=.34: mat(STEEL, r, "metal", r=r)
dark = lambda: pl(INK, .6)
W, D, H = 6.6, 4.8, 2.75   # the room, in meters: its floor and its walls
XL, XR, YB = -W / 2, W / 2, D / 2
FX, FY = 1.74, YB - .35   # the refrigerator: beside the range, facing the room


def toque(k):
    """A cook's hat."""
    w = pl("#FFFFFF", .8); cyl(.108 * k, .10 * k, (0, -.012 * k, 1.735 * k), w, .006); lathe(curve([(0, 1.775 * k), (.112 * k, 1.78 * k), (.150 * k, 1.86 * k), (.135 * k, 1.95 * k), (.07 * k, 1.985 * k), (0, 1.99 * k)]), (0, -.012 * k, 0), w, n=48)


def apron(k): plate([(-.155 * k, .56 * k, .02), (.155 * k, .56 * k, .02), (.150 * k, 1.03 * k, .01), (.095 * k, 1.30 * k, .01), (-.095 * k, 1.30 * k, .01), (-.150 * k, 1.03 * k, .01)], .016, (0, -.142 * k, 0), pl("#2E4468", .8), .004)


def hair(k):
    """What a hat would have covered."""
    m = pl("#4A3224", .9); ball(.112 * k, (0, .012 * k, 1.665 * k), m, (.92, 1.02, .98)); [ball(r * k, (x * k, y * k, z * k), m) for r, x, y, z in ((.045, -.06, -.055, 1.735), (.05, .02, -.05, 1.755), (.042, .075, -.03, 1.725), (.04, -.02, .06, 1.765))]


def cook(at, turn, hat=True, arm=None, more=None, h=1.70, wood="#D0A272"):
    """In white, with gloves on: what is eaten raw isn't touched with a bare hand."""
    figure(at, turn, h, c="#F6F3EB", legs="#3B414D", head=wood, gloves="#5C8FD8", arm=arm, hold=lambda k: (apron(k), toque(k) if hat else hair(k), more and more(k)))


def pot(x, y, z, r=.15, h=.20, c=None, lid=False):
    m = c or steel_(); lathe([(0, 0), (r, 0), (r, h), (r + .012, h), (r + .012, h + .012), (r - .012, h + .012), (r - .014, .02), (0, .02)], (x, y, z), m, n=56); [tube([(x + s * r, y - .035, z + h * .74), (x + s * (r + .05), y, z + h * .76), (x + s * r, y + .035, z + h * .74)], .009, m) for s in (-1, 1)]
    if lid: lathe([(0, .045), (r * .5, .035), (r + .01, 0), (r + .01, -.008), (0, -.004)], (x, y, z + h + .02), m, n=56); ball(.022, (x, y, z + h + .085), dark())


def chicken(x, y, z, s=1, turn=0):
    """A raw one, plucked."""
    m = mat("#EDB9A2", .38, "matte")
    def f(): ball(.115, (0, 0, .085), m, (1.25, .92, .74)); [(ball(.055, (.085, k * .085, .075), m, (1.35, .8, .8)), tube([(.11, k * .09, .08), (.18, k * .055, .095), (.215, k * .03, .10)], .017, m), ball(.019, (.222, k * .028, .10), pl("#F7EBDD"))) for k in (-1, 1)]; [ball(.042, (-.055, k * .108, .085), m, (1.3, .6, .8)) for k in (-1, 1)]; ball(.028, (-.135, 0, .10), m, (1.3, .9, .8))
    group(f, (x, y, z), (0, 0, turn), s)


def lettuce(x, y, z, r=.085):
    for i in range(3): foam(r * (1 - i * .16), (x + (.03, -.035, .01)[i], y + (0, .02, -.035)[i], z + r * .72 + i * .018), ("#7FAF5A", "#93BE68", "#A9CC7C")[i], i + int(x * 50))


def tomato(x, y, z, r=.042): ball(r, (x, y, z + r * .86), mat("#C9412C", .32, "paint"), (1, 1, .86)); cyl(.012, .006, (x, y, z + r * 1.70), pl("#5E8C4A"), .001)


def bowl(x, y, z, r=.13, fill=None):
    lathe([(0, 0), (r * .5, 0), (r * .85, .045), (r, .10), (r - .012, .10), (r * .8, .05), (0, .018)], (x, y, z), steel_(), n=56)
    if fill == "salad": [lettuce(x + dx, y + dy, z + .035, r * .42) for dx, dy in ((-.04, .02), (.045, .01), (0, -.045))]; tomato(x + .03, y - .06, z + .085, .026); tomato(x - .055, y - .03, z + .085, .026)


def bottle(x, y, z, c="#2F6BE0", s=1):
    """A spray bottle: what cleans is kept away from what is eaten."""
    b = mat(c, .3, "paint", coat=.6); w = pl("#FFFFFF", .5); lathe([(0, 0), (.046 * s, 0), (.050 * s, .01 * s), (.050 * s, .13 * s), (.024 * s, .175 * s), (.018 * s, .20 * s), (0, .20 * s)], (x, y, z), b, n=48); box((.034 * s, .07 * s, .040 * s), (x, y - .012 * s, z + .222 * s), w, .006); rod((x, y - .045 * s, z + .228 * s), (x, y - .078 * s, z + .228 * s), .010 * s, mat("#D6402B", .4), .002); tube([(x, y - .034 * s, z + .205 * s), (x, y - .050 * s, z + .185 * s), (x, y - .040 * s, z + .165 * s)], .005 * s, w); box((.062 * s, .004, .058 * s), (x, y - .0495 * s, z + .075 * s), w, .001)


def sack(x, y, z, turn=0, c="#D9C9A3", s=1):
    """Fifty pounds of rice, tied."""
    m = pl(c, .92)
    def f(): blob([(.17, (-.13, 0, .15)), (.18, (.03, .01, .155)), (.165, (.17, 0, .145)), (.10, (-.27, 0, .13)), (.10, (.31, 0, .12))], m, .022, 7); box((.20, .012, .13), (.02, -.165, .17), pl("#B8432F", .8), .004, (8, 0, 0)); ball(.045, (.41, 0, .115), m, (1.4, 1, .9)); cyl(.030, .02, (.365, 0, .115), pl("#8A6A48"), .003, (0, 90, 0))
    group(f, (x, y, z), (0, 0, turn), s)


def rat(x, y, z, turn=0, s=1):
    m = pl("#6E665E", .85); p = pl("#D9A08E", .7)
    def f():
        blob([(.075, (0, .05, .070)), (.080, (0, -.03, .074)), (.060, (0, -.12, .066)), (.040, (0, -.175, .056)), (.020, (0, -.215, .046))], m, .010, 6); [(ball(.028, (k * .036, -.130, .118), m, (1, .35, 1)), ball(.019, (k * .036, -.138, .118), p, (1, .3, 1)), ball(.0075, (k * .026, -.190, .073), mat("#0B0B0C", .15)), ball(.018, (k * .045, -.100, .014), p, (.8, 1.5, .6)), ball(.020, (k * .055, .060, .014), p, (.8, 1.7, .6))) for k in (-1, 1)]
        ball(.009, (0, -.236, .045), p); tube([(0, .11, .055), (.05, .21, .025), (-.03, .32, .018), (.05, .43, .016), (.13, .47, .016)], .0095, p); [tube([(k * .012, -.222, .045), (k * .055, -.232, .052 + j * .010)], .0016, pl("#F3EFE6")) for k in (-1, 1) for j in (-1, 1)]
    group(f, (x, y, z), (0, 0, turn), s)


def cat(x, y, z, turn=0, s=1, c="#C98A3A"):
    """She isn't allowed in here, and she knows it."""
    m = pl(c, .88); w = pl("#F7F1E6", .88); d = pl("#A66E28", .88)
    def f():
        blob([(.115, (0, .07, .11)), (.105, (0, .02, .20)), (.085, (0, -.02, .29)), (.070, (0, -.035, .36))], m, .014, 7); ball(.060, (0, -.085, .24), w, (.72, .62, 1.35)); [(tube([(k * .045, -.06, .24), (k * .048, -.11, .12), (k * .048, -.125, .022)], .024, m), ball(.028, (k * .048, -.138, .018), w, (.9, 1.35, .62)), ball(.060, (k * .088, .02, .065), m, (.7, 1.25, 1))) for k in (-1, 1)]
        ball(.082, (0, -.06, .450), m, (1.08, .94, .92)); ball(.040, (0, -.122, .425), w, (1.15, .7, .78)); ball(.009, (0, -.152, .438), pl("#D9A08E")); [(plate([(-.034, 0), (.034, 0), (.004, .066)], .022, (k * .048, -.055, .505), m, .005, (90, k * 16, 0)), ball(.0105, (k * .032, -.133, .462), mat("#2B3A1E", .12), (1, .5, 1.25)), [tube([(k * .030, -.148, .425 + j * .008), (k * .110, -.140, .428 + j * .020)], .0016, w) for j in (-1, 0, 1)]) for k in (-1, 1)]
        tube([(0, .16, .06), (.12, .20, .035), (.20, .08, .032), (.17, -.06, .034), (.08, -.115, .040)], .024, m); [box((.05 - i * .006, .02, .010), (0, -.060 + i * .014, .528 - i * .001), d, .003) for i in range(2)]; [ring(.026, .0035, (.17 - i * .05, -.03 - i * .035, .035), d, (90, 0, 60 - i * 20)) for i in range(2)]
    group(f, (x, y, z), (0, 0, turn), s)


def frame_(x, z, full=True):
    """What hangs by the sink: a permit in its frame, or the paler wall where it was and the nail it hung from."""
    y = YB - .012
    if full: box((.40, .030, .30), (x, y - .015, z), mat("#3A3630", .5, "wood"), .005); box((.35, .034, .25), (x, y - .018, z), pl("#FFFFFF", .5), .002); box((.20, .038, .026), (x, y - .018, z + .078), pl("#1F3C72", .6), .001); [box((w, .038, .011), (x, y - .018, z + .030 - i * .030), pl("#A9A79F", .8), .0008) for i, w in enumerate((.26, .28, .22, .25))]; cyl(.024, .008, (x + .115, y - .037, z - .080), mat("#C98A3A", .4), .002, (90, 0, 0))
    else: box((.40, .006, .30), (x, y, z), pl("#FFFFFF", .95), .001); rod((x, y - .03, z + .15), (x, y, z + .145), .006, steel_(), .001)


def extinguisher(x, z, there=True):
    y = YB - .02; r = mat("#C9281B", .3, "paint", coat=.7); w = pl("#FFFFFF", .5); box((.24, .012, .24), (x, y, z + .58), r, .004); box((.056, .010, .120), (x - .012, y - .008, z + .555), w, .010); box((.022, .010, .030), (x - .012, y - .008, z + .635), w, .001); box((.070, .010, .014), (x + .008, y - .008, z + .652), w, .001); rod((x + .040, y - .012, z + .650), (x + .062, y - .012, z + .600), .005, w, .001); box((.07, .05, .05), (x, y - .02, z + .30), steel_(), .004)
    if there: cyl(.072, .40, (x, y - .085, z + .06), r, .02); ball(.071, (x, y - .085, z + .255), r, (1, 1, .55)); cyl(.022, .06, (x, y - .085, z + .315), dark(), .004); box((.10, .03, .022), (x + .02, y - .085, z + .355), dark(), .004); tube([(x + .02, y - .10, z + .325), (x + .105, y - .115, z + .22), (x + .085, y - .115, z - .02)], .011, dark()); box((.09, .004, .13), (x, y - .1565, z + .08), pl("#FFFFFF", .6), .001)


def shelf(x, y, z, w, d, m=None): box((w, d, .028), (x, y, z), m or steel_(), .004)


def tin(x, y, z, c, r=.055, h=.13): cyl(r, h, (x, y, z + h / 2), pl(c, .6), .006); cyl(r + .002, .020, (x, y, z + h), steel_(), .003); box((r * 1.1, .004, h * .42), (x, y - r - .001, z + h * .45), pl("#FFFFFF", .7), .001)


def kitchen(on=()):
    """The room. on: what is wrong in it."""
    P = pl(WALL); on = set(on)
    plate(rrect(W + .34, D + .34, .14), .34, (0, 0, -.225), oak(), .03, (0, 0, 0)); box((W + .16, D + .16, .06), (0, 0, -.034), pl("#CFC6B6"), .006)
    r = random.Random(9); n, m = 17, 12; a, b = W / n, D / m
    [box((a - .012, b - .012, .022), (XL + (i + .5) * a, -D / 2 + (j + .5) * b, .0), mat(("#DDD5C7", "#E4DDD0", "#D7CEBF", "#E0D8CA")[r.randrange(4)], .5, "paint", coat=.12), .003) for i in range(n) for j in range(m)]
    # the walls: tile to the shoulder, plaster over it; a door's place on the left, and the lintel over it
    dl, dr, dh = XL + .22, XL + 1.20, 2.12
    for s, p in (((dl - XL + .12, .14, H), ((XL - .12 + dl) / 2, YB + .07, H / 2)), ((XR + .12 - dr, .14, H), ((dr + XR + .12) / 2, YB + .07, H / 2)), ((dr - dl, .14, H - dh), ((dl + dr) / 2, YB + .07, (H + dh) / 2)), ((.14, D + .10, H), (XR + .07, .05, H / 2))): box(s, p, P, .006)
    box((W + .30, .20, .05), (0.02, YB + .07, H + .02), pl(LIME), .006); box((.20, D + .24, .05), (XR + .07, .05, H + .02), pl(LIME), .006)
    g = mat("#FBF9F4", .25, "paint", coat=.6); q = pl("#D8D1C3", .9)
    box((XR - dr, .016, 1.44), ((dr + XR) / 2, YB - .006, .72), g, .002); box((.016, D, 1.44), (XR - .006, 0, .72), g, .002)
    for i in range(1, 10): z = i * .16; box((XR - dr, .004, .006), ((dr + XR) / 2, YB - .0145, z), q, 0); box((.004, D, .006), (XR - .0145, 0, z), q, 0)
    for i in range(1, 36): x = dr + i * .16; (box((.006, .004, 1.44), (x, YB - .0145, .72), q, 0) if x < XR else None); y = -D / 2 + i * .16; (box((.004, .006, 1.44), (XR - .0145, y, .72), q, 0) if y < YB else None)

    # the back door: shut, unless somebody propped it for the breeze
    f = pl("#3F434B", .6); [box(s, p, f, .004) for s, p in (((.06, .18, dh), (dl, YB + .06, dh / 2)), ((.06, .18, dh), (dr, YB + .06, dh / 2)), ((dr - dl, .18, .06), ((dl + dr) / 2, YB + .06, dh)))]
    def door():
        w = dr - dl - .07; box((w, .05, dh - .05), (w / 2, 0, dh / 2), pl("#8D949C", .55), .006); box((w - .06, .058, .26), (w / 2, 0, .20), steel_(), .003); box((w - .22, .05, .07), (w / 2, -.05, 1.02), steel_(), .01); box((.26, .056, .34), (w / 2, 0, 1.62), glass(), .004)
    group(door, (dl + .035, YB + .05, 0), (0, 0, 74 if "door" in on else 0))
    ex, ez = (dl + dr) / 2, dh + .24; box((.52, .05, .21), (ex, YB - .02, ez), mat("#1D7A4C", .5, "glow", e=.5), .006); corners("exit", [(ex + k * .24, YB - .046, ez + j * .085) for k, j in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
    # the name of the place, on posts over the wall
    nx, nz = .72, H + .56; [box((.05, .05, .40), (nx + k * 1.35, YB + .07, H + .16), dark(), .004) for k in (-1, 1)]; box((3.62, .07, .70), (nx, YB + .07, nz), brass(), .006); box((3.57, .09, .65), (nx, YB + .06, nz), mat(NAVY, .42, "paint", coat=.15), .005); corners("sign", [(nx + k * 1.70, YB + .012, nz + j * .26) for k, j in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
    if "door" in on:   # a brick holds it, and the alley is seen through it: a patch can only cover the shut door with something
        box((.20, .10, .075), (dr - .16, YB + .24, .045), pl("#B5583C", .9), .006, (0, 0, 14)); plate([(XL + .12, YB + .14), (XL + 2.1, YB + .14), (XL + 2.8, YB + 1.3), (XL + .82, YB + 1.3)], .05, (0, 0, -.025), pl("#C9C6BE", .95), .002, (0, 0, 0)); box((1.9, .05, 1.94), (XL + 1.75, YB + 1.30, .95), pl("#D9A98C", .9), .002); [box((1.9, .012, .008), (XL + 1.75, YB + 1.27, .10 + i * .16), pl("#EFE3D6", .9), 0) for i in range(12)]   # leaning the way it is looked at and lower than the wall, so none of it shows past its end or over it
    if "exit" in on: [group(lambda s=s, c=c: (box(s, (0, 0, s[2] / 2), pl(c, .9), .006), box((s[0] * .16, s[1] + .004, s[2] + .004), (0, 0, s[2] / 2), pl("#D8C08F", .8), .001)), at, (0, 0, t)) for s, c, at, t in (((.62, .46, .46), "#C49A62", (dl + .40, YB - .30, .01), 4), ((.50, .42, .40), "#CFA66E", (dl + .36, YB - .31, .47), -8), ((.40, .36, .34), "#C49A62", (dl + .93, YB - .34, .01), 12), ((.36, .30, .26), "#CFA66E", (dl + .42, YB - .30, .87), 9))]

    # the hand sink, what hangs over it, and the two papers on the wall
    sx = dr + .62; box((.50, .40, .17), (sx, YB - .21, .80), pl("#FFFFFF", .3), .03); lathe([(0, .02), (.12, .03), (.17, .10), (.19, .125), (0, .125)][:4], (sx, YB - .23, .765), pl("#D9DEE2", .3), n=48).scale = (1.06, .84, 1); tube([(sx, YB - .05, .88), (sx, YB - .05, 1.10), (sx, YB - .13, 1.16), (sx, YB - .20, 1.10)], .014, steel_()); rod((sx, YB - .05, .30), (sx, YB - .05, .76), .024, steel_(), .002)
    box((.27, .11, .24), (sx + .10, YB - .06, 1.36), pl("#FFFFFF", .4), .012); box((.20, .02, .07), (sx + .10, YB - .085, 1.215), pl("#F4EFE2", .9), .002); box((.09, .09, .17), (sx - .19, YB - .05, 1.33), pl("#FFFFFF", .4), .012); box((.05, .094, .06), (sx - .19, YB - .052, 1.30), mat("#2F6BE0", .4), .004)
    frame_(sx - .25, 1.80, "permit" not in on); frame_(sx + .25, 1.80)
    if "sink" in on: pot(sx - .02, YB - .22, .86, .15, .17, pl("#5A5D66", .5)); tube([(sx + .02, YB - .20, .93), (sx + .14, YB - .27, 1.16), (sx + .20, YB - .30, 1.23)], .010, steel_()); [cyl(.105, .012, (sx - .02 + i * .010, YB - .22, 1.045 + i * .014), pl(("#F7F1E6", "#FFFFFF")[i % 2], .4), .003) for i in range(4)]

    # the range under its hood, and who is at it
    rx = .18; box((1.62, .72, .84), (rx, YB - .39, .45), steel_(.38), .012); box((1.66, .74, .05), (rx, YB - .39, .895), dark(), .006); [box((.62, .02, .40), (rx + dx, YB - .757, .42), pl("#4A4D55", .4), .008) for dx in (-.38, .38)]; [rod((rx + dx - .26, YB - .80, .66), (rx + dx + .26, YB - .80, .66), .013, steel_(), .002) for dx in (-.38, .38)]; [cyl(.026, .03, (rx - .62 + i * .248, YB - .765, .785), dark(), .004, (90, 0, 0)) for i in range(6)]
    [ring(.13, .008, (rx + dx, YB - .39 + dy, .925), pl("#1D1E22", .5)) for dx in (-.52, 0, .52) for dy in (-.16, .18)]; pot(rx - .52, YB - .22, .925, .17, .26, lid=True); pot(rx + .04, YB - .22, .925, .15, .19); cyl(.135, .012, (rx + .04, YB - .22, 1.075), mat("#C9662E", .35, "paint"), .002); lathe([(0, 0), (.13, 0), (.165, .045), (.155, .045), (.12, .012), (0, .012)], (rx + .52, YB - .52, .925), dark(), n=56); rod((rx + .52, YB - .66, .965), (rx + .56, YB - .90, 1.00), .013, dark(), .003)
    plate([(-.92, 0), (.92, 0), (.92, .10), (.55, .58), (-.55, .58), (-.92, .10)], .84, (rx, YB - .42, 1.86), steel_(.36), .010); box((1.60, .60, .02), (rx, YB - .42, 1.862), pl("#8D949C", .5), .002); box((.60, .40, H - 2.42), (rx, YB - .22, 2.42 + (H - 2.42) / 2), steel_(.36), .004)
    cook((-.44, YB - 1.26, .01), 172, wood="#8A5F42", arm=((.24, -.42, 1.10), (-.22, -.40, 1.02)), more=lambda k: rod((.24 * k, -.43 * k, 1.10 * k), (.10 * k, -.72 * k, 1.02 * k), .010, pl("#B97F4C"), .002))
    extinguisher(-.90, .92, "ext" not in on)

    # the counter along the right wall, with what is dry on the shelves over it
    def counter():
        cx, cw, y0 = 0, 1.30, 0; box((cw, .66, .045), (cx, y0 - .35, .905), steel_(), .006); box((cw - .08, .60, .03), (cx, y0 - .35, .22), steel_(), .004); [rod((cx + dx, y0 - .35 + dy, 0), (cx + dx, y0 - .35 + dy, .89), .020, steel_(), .002) for dx in (-cw / 2 + .05, cw / 2 - .05) for dy in (-.28, .28)]
        for z in (1.46, 1.88): shelf(cx, y0 - .16, z, cw, .28); [box((.02, .24, .10), (cx + dx, y0 - .14, z - .06), dark(), .002) for dx in (-.5, .5)]
        [tin(cx - .54 + i * .154, y0 - .17, 1.895, ("#E9E3D6", "#B8604A", "#F7F4EC", "#7A8F6A", "#D9C9A3")[i % 5], .058, .15) for i in range(8)]; [cyl(.110, .012, (cx - .48 + (i // 7) * .26, y0 - .16, 1.482 + (i % 7) * .014), pl("#FFFFFF", .35), .003) for i in range(14)]; [lathe([(0, 0), (.04, 0), (.066, .05), (.060, .05), (.035, .010), (0, .010)], (cx + .10 + i * .15, y0 - .16, 1.476), pl("#FFFFFF", .35), n=40) for i in range(4)]
        box((.30, .26, .05), (cx - .42, y0 - .34, .955), pl("#FFFFFF", .4), .01); box((.24, .20, .012), (cx - .42, y0 - .34, .990), steel_(), .003); box((.12, .012, .04), (cx - .42, y0 - .474, .960), pl("#26272C", .4), .002); [box((.24, .34, .16), (cx + .04 + i * .27, y0 - .33, 1.010), mat(("#F2EBD8", "#E3EAF0")[i], .35, "paint", coat=.3), .012) for i in range(2)]; [box((.25, .35, .018), (cx + .04 + i * .27, y0 - .33, 1.098), pl("#FFFFFF", .5), .004) for i in range(2)]; pot(cx - .35, y0 - .35, .24, .17, .22); pot(cx + .10, y0 - .35, .24, .15, .16); [cyl(.16, .02, (cx + .46, y0 - .35, .25 + i * .022), steel_(), .003) for i in range(6)]
    group(counter, (XR, 1.52, 0), (0, 0, -90))

    # the refrigerator beside the range: its door is glass; the raw meat is at the bottom, where it can drip on nothing
    def fridge():
        fx, fy, fz, fd, fw, fh = 0, 0, .10, .66, .96, 1.98; s_ = steel_(.36)
        box((fd, fw, .10), (fx, fy, .06), dark(), .006); box((fd, fw, .32), (fx, fy, fz + fh - .16), s_, .008); box((.03, fw, fh), (fx + fd / 2 - .02, fy, fz + fh / 2), pl("#F4F6F8"), .002); [box((fd, .035, fh), (fx, fy + k * (fw / 2 - .018), fz + fh / 2), s_, .004) for k in (-1, 1)]
        zs = [fz + .06 + i * .42 for i in range(4)]; [box((fd - .08, fw - .08, .014), (fx, fy, z), mat("#E8ECEF", .3, "metal", r=.4), .002) for z in zs]; box((.012, fw - .10, .012), (fx - fd / 2 + .02, fy, fz + fh - .34), mat("#FFFFFF", .4, "glow", e=2.2), .002)
        tx, tz = fx - fd / 2 - .014, fz + fh - .16; box((.012, .66, .26), (tx + .006, fy, tz), pl("#14161A", .3), .004); corners("temp", [(tx, fy - k * .30, tz + j * .116) for k, j in ((-1, 1), (1, 1), (1, -1), (-1, -1))])
        raw, safe = (3, 0) if "fridge" in on else (0, 3)
        def tray(z): box((.42, .74, .03), (fx - .02, fy, z + .022), steel_(), .008); [chicken(fx - .04, fy + dy, z + .030, .98, 180 + t) for dy, t in ((-.23, 8), (0, -5), (.23, 6))]
        def greens(z): [bowl(fx - .06, fy + dy, z + .008, .135, "salad") for dy in (-.27, 0.0, .27)]
        tray(zs[raw]); greens(zs[safe]); [box((.30, .20, .20), (fx - .04, fy + dy, zs[2] + .108), mat(c, .4, "paint", coat=.3), .01) for dy, c in ((-.29, "#F2EBD8"), (-.05, "#E3EAF0"), (.20, "#F2EBD8"))]; [lathe([(0, 0), (.055, 0), (.055, .16), (.028, .22), (.028, .26), (0, .26)], (fx - .10, fy + dy, zs[1] + .008), pl("#FFFFFF", .35), n=40) for dy in (-.34, -.21, -.08)]; [box((.20, .13, .09), (fx - .08, fy + .10 + i * .16, zs[1] + .054), mat("#F4D58A", .5, "matte"), .008) for i in range(2)]
        if "fridge" in on: [ball(.012, (fx - .20, fy + dy, zs[2] + .245 - i * .004), mat("#C4553F", .2), (1.6, 1.2, .3)) for i, dy in enumerate((-.24, .02))]
        [box((.02, .05, fh - .38), (fx - fd / 2 - .008, fy + k * (fw / 2 - .035), fz + (fh - .34) / 2), s_, .003) for k in (-1, 1)]; rod((fx - fd / 2 - .05, fy + fw / 2 - .06, .72), (fx - fd / 2 - .05, fy + fw / 2 - .06, 1.30), .012, steel_(), .002)
        if "cat" in on: cat(fx - .06, fy + .10, fz + fh, -84, 1.16)
    group(fridge, (FX, FY, 0), (0, 0, 90))

    # dry goods beside it: everything off the floor
    rx2, ry = XR - .27, -.72; [rod((rx2 + dx, ry + dy, 0), (rx2 + dx, ry + dy, 1.86), .014, steel_(), .002) for dx in (-.21, .21) for dy in (-.70, .70)]; [shelf(rx2, ry, z, .46, 1.44) for z in (.20, .78, 1.32, 1.82)]
    sack(rx2, ry - .32, .21, 90); sack(rx2, ry + .34, .21, 90, "#E3D6B8"); [box((.34, .30, .26), (rx2, ry + dy, .925), pl(c, .9), .006) for dy, c in ((-.48, "#C49A62"), (-.12, "#CFA66E"), (.42, "#C49A62"))]; [tin(rx2 - .06, ry - .56 + i * .175, 1.335, ("#B8604A", "#E9E3D6", "#5A7BA6", "#D9C9A3", "#7A8F6A", "#F7F4EC", "#B8604A")[i], .066, .17) for i in range(7)]
    if "sack" in on: sack(.62, -1.62, .012, 16, "#D9C9A3", 1.12)

    # the table in the middle, and who works at it
    ix, iy, iw, id_ = -.12, -.42, 2.70, .80; box((iw, id_, .045), (ix, iy, .895), steel_(), .006); box((iw - .14, id_ - .10, .03), (ix, iy, .28), steel_(), .004); [rod((ix + dx, iy + dy, 0), (ix + dx, iy + dy, .88), .024, steel_(), .002) for dx in (-iw / 2 + .07, iw / 2 - .07) for dy in (-.33, .33)]; z = .918
    pot(ix - .92, iy + .02, .295, .19, .24, lid=True); pot(ix - .40, iy + .04, .295, .16, .18); [bowl(ix + .28 + i * .40, iy, .295, .17) for i in range(3)]
    # rolls in their tray
    box((.44, .32, .04), (ix - .84, iy - .06, z + .02), steel_(), .012); [ball(.058, (ix - .98 + i * .092, iy - .13 + j * .125, z + .062), pl("#C98A4A", .7), (1, 1.05, .72)) for i in range(4) for j in range(2)]
    # the board: what is eaten raw
    box((.52, .34, .030), (ix - .14, iy - .10, z + .015), mat("#D9B27C", .5, "wood"), .012); lettuce(ix - .28, iy - .06, z + .030, .080); [tomato(ix - .16 + i * .080, iy - .02 - (i % 2) * .05, z + .030) for i in range(2)]; box((.17, .030, .004), (ix + .02, iy - .20, z + .034), steel_(.2), .001, (0, 0, 16)); box((.095, .024, .018), (ix + .145, iy - .163, z + .039), dark(), .004, (0, 0, 16))
    if "chicken" in on: chicken(ix + .02, iy - .07, z + .030, 1.16, 150)
    bowl(ix + .42, iy + .16, z, .15, "salad"); [cyl(.115, .012, (ix + 1.10, iy + .12, z + .006 + i * .014), pl("#FFFFFF", .35), .003) for i in range(9)]; [box((.030, .22, .004), (ix + .80 + i * .036, iy + .16, z + .004), steel_(.2), .001) for i in range(4)]
    if "spray" in on: bottle(ix - 1.20, iy - .10, z, "#2F6BE0", 1.62)
    if "drink" in on:
        def cup(): lathe([(0, 0), (.040, 0), (.054, .15), (.050, .15), (.036, .010), (0, .010)], (0, 0, 0), pl("#FFFFFF", .5), n=48); cyl(.049, .004, (0, 0, .128), mat("#7B4A2C", .15, "paint"), .001); box((.080, .004, .055), (0, -.0485, .075), mat("#C9A26B", .8), .001, (4, 0, 0)); rod((.01, 0, .10), (.055, .01, .235), .0065, mat("#D6402B", .4), .001)
        group(cup, (ix + .42, iy - .19, z), (0, 0, 0), 1.6)
    if "smoke" in on:
        def ash():
            lathe([(0, 0), (.066, 0), (.076, .030), (.066, .032), (.050, .012), (0, .010)], (0, 0, 0), mat("#5A5D66", .25, "paint", coat=.8), n=48); cyl(.040, .006, (0, 0, .014), pl("#8E8A82", .95), .001); rod((-.015, -.01, .030), (.085, -.045, .052), .0085, pl("#FFFFFF", .7), .001); rod((-.040, -.001, .0245), (-.015, -.01, .030), .0092, mat("#FF7A2E", .5, "glow", e=2.4), .001); rod((.085, -.045, .052), (.115, -.0555, .0586), .0088, pl("#D9A45C", .8), .001); [rod((dx, dy, .016), (dx + .026, dy + .010, .034), .0088, pl("#D9A45C", .8), .001) for dx, dy in ((.012, .030), (-.030, .024))]
            tube([(-.040, 0, .030), (-.052, .010, .08), (-.034, 0, .13), (-.054, .012, .19)], .0040, mat("#FFFFFF", .9, "clear", a=.34))
        group(ash, (ix + .86, iy - .19, z), (0, 0, 0), 1.7)
    cook((ix - .10, iy + .74, .01), -4, hat="hat" not in on, arm=((.22, -.44, 1.00), (-.20, -.42, .98)))

    # the bin, the mop, and where the cleaning bottles live
    bx, by = 1.62, -1.86; b = pl("#6B6E76", .6); lathe([(0, 0), (.17, 0), (.215, .60), (.225, .60), (.225, .625), (.205, .625), (.165, .03), (0, .03)], (bx, by, .01), b, n=64)
    if "bin" in on:
        [blob([(.10, (bx + dx, by + dy, .66 + dz)), (.07, (bx + dx + .05, by + dy, .72 + dz))], pl(c, .5), .018, 5) for dx, dy, dz, c in ((-.07, .03, 0, "#26272C"), (.08, -.02, .02, "#33353B"), (0, -.08, .07, "#26272C"))]; box((.13, .13, .015), (bx + .05, by - .11, .80), pl("#D8C08F", .8), .002, (24, 18, 30)); lathe([(0, 0), (.028, 0), (.028, .10), (.011, .15), (.011, .19), (0, .19)], (bx - .10, by - .04, .78), mat("#4F8A5B", .15, "paint", coat=.9), n=32, rot=(20, -34, 0)); [tube([(bx - .02, by - .15, .80), (bx - .05, by - .225, .74), (bx - .045 + k * .035, by - .245, .64)], .012, mat("#F2C53D", .5)) for k in (-1, 0, 1)]; lathe([(0, .05), (.10, .045), (.235, .01), (.235, 0), (0, .02)], (bx - .40, by - .10, .235), b, n=64, rot=(0, -78, 14))
    else: lathe([(0, .07), (.06, .068), (.16, .045), (.240, .012), (.240, -.012), (0, -.004)], (bx, by, .65), b, n=64); box((.09, .024, .022), (bx, by, .735), b, .008)
    # the mop hangs to dry, over its bucket: one left standing in it would be a seventeenth thing
    mx, my = XR - .26, -1.98; lathe([(0, 0), (.15, 0), (.185, .26), (.170, .26), (.140, .02), (0, .02)], (mx, my, .03), mat("#E8B93A", .4, "paint", coat=.4), n=56); box((.13, .20, .08), (mx - .11, my, .30), mat("#D6A62E", .4), .012); box((.05, .30, .05), (XR - .035, my, 1.62), steel_(), .006); rod((XR - .10, my, .62), (XR - .10, my, 1.92), .013, pl("#C9AC86"), .002); box((.05, .24, .05), (XR - .10, my, .62), pl("#5B6B86", .5), .012); [tube([(XR - .10, my + (i - 4) * .026, .60), (XR - .105, my + (i - 4) * .030, .44), (XR - .10 + (i % 2) * .012, my + (i - 4) * .028, .35)], .013, pl("#EDE7DA", .95)) for i in range(9)]
    hx, hy = -2.78, .55; box((.34, .62, .03), (hx, hy, .46), steel_(), .004); box((.34, .62, .03), (hx, hy, .10), steel_(), .004); [rod((hx + dx, hy + dy, 0), (hx + dx, hy + dy, .62), .012, steel_(), .002) for dx in (-.15, .15) for dy in (-.29, .29)]; [bottle(hx, hy + dy, .475, c, 1.30) for dy, c in ((-.18, "#2F6BE0"), (.02, "#3F9A5C"), (.21, "#EF8A35"))]; [box((.20, .16, .22), (hx, hy + dy, .225), pl("#FFFFFF", .5), .01) for dy in (-.16, .14)]
    if "rat" in on: rat(-1.98, -1.52, .012, 62, 1.55)


# where each one is: the middle of it and how far it reaches, in the room; what is photographed again is this and its shadow
AT = {"door": ((XL + .70, YB + .30, 1.05), (.75, .75, 1.15)), "exit": ((XL + .80, YB - .30, .55), (.75, .40, .62)), "sink": ((XL + 1.82, YB - .22, 1.05), (.36, .25, .26)), "permit": ((XL + 1.57, YB, 1.80), (.23, .06, .18)), "ext": ((-.90, YB - .08, 1.00), (.17, .14, .34)),
      "spray": ((-1.32, -.52, 1.13), (.17, .19, .28)), "chicken": ((-.10, -.49, 1.03), (.33, .26, .17)), "drink": ((.32, -.61, 1.10), (.17, .17, .26)), "smoke": ((.76, -.61, 1.10), (.28, .22, .32)), "hat": ((-.06, .32, 1.86), (.20, .20, .16)), "rat": ((-1.84, -1.45, .10), (.60, .48, .18)),
      "cat": ((FX - .10, FY - .04, 2.38), (.40, .42, .38)), "bin": ((1.50, -1.90, .52), (.55, .36, .52)), "sack": ((.66, -1.60, .19), (.56, .36, .26)), "fridge": ((FX, FY - .10, .92), (.50, .34, .86))}
FRAME_K = [(x * (W / 2 + .17), y * (D / 2 + .17), z) for x in (-1, 1) for y in (-1, 1) for z in (-.40, 0)] + [(XL - .1, YB + .14, H + .05), (XR + .14, YB + .14, H + .05), (XR + .14, -D / 2, H + .05), (-1.1, YB + .1, H + .92), (2.55, YB + .1, H + .92)]
VIEW, TALL = (-31, 27), 1130


def uv(at, half):
    s, cam = bpy.context.scene, bpy.context.scene.camera; q = [world_to_camera_view(s, cam, Vector([at[i] + k[i] * half[i] for i in range(3)])) for k in [(a, b, c) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]]
    return min(p.x for p in q), max(p.x for p in q), 1 - max(p.y for p in q), 1 - min(p.y for p in q)


def shoot(path, wide, n, on=()):
    """One photograph: the whole room, or only where something is wrong with it."""
    studio(64, n); kitchen(on); real = bpy.ops.render.render
    if on:
        def part(**kw):
            s = bpy.context.scene; b = [uv(*AT[k]) for k in on]; l, r, t, d = min(v[0] for v in b) - .02, max(v[1] for v in b) + .05, min(v[2] for v in b) - .025, max(v[3] for v in b) + .035; s.render.use_border = True; s.render.use_crop_to_border = False
            s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = max(0, l), min(1, r), max(0, 1 - d), min(1, 1 - t); print("PART", "+".join(on), [round(v, 4) for v in (max(0, l), min(1, r), max(0, t), min(1, d))], flush=True); return real(**kw)
        M.bpy = type("B", (), {"__getattr__": lambda _, k: getattr(bpy, k)})(); M.bpy.ops = type("O", (), {"__getattr__": lambda _, k: getattr(bpy.ops, k)})(); M.bpy.ops.render = type("R", (), {"render": staticmethod(part)})()
    M.snap(path, wide, TALL, FRAME_K, VIEW, .012, 26); M.bpy = bpy
    if not on:
        s = bpy.context.scene
        for name in ("sign", "exit", "temp"): q = [world_to_camera_view(s, s.camera, bpy.data.objects[f"{name}{i}"].matrix_world.translation) for i in range(4)]; print("WRITE", name, [[round(v.x * 100, 2), round((1 - v.y) * 100, 2)] for v in q], flush=True)


def pack(src, out):
    """Each patch cut out by what changed, all on one sheet, and where each is, in percents of the picture: scripts/seo/inspect-kitchen.json,
    which the page is built with (it is not in site/: the host takes 20,000 files, and a page never asks for this one)."""
    import json, re
    import numpy as np
    from PIL import Image, ImageFilter
    os.makedirs(out, exist_ok=True); clean = Image.open(f"{src}/clean.png").convert("RGBA"); W_, H_ = clean.size; A = np.asarray(clean).astype(np.int32); flat = lambda a: a[..., :3] * a[..., 3:] // 255 + (255 - a[..., 3:]) * 250 // 255; F = flat(A)
    log = open(f"{src}/log").read(); at = {k: json.loads(v) for k, v in re.findall(r"WRITE (\w+) (\[\[.*?\]\])", log)}; parts = {k: json.loads(v) for k, v in re.findall(r"PART (\w+) (\[.*?\])", log)}; found, cut = {}, {}
    for k in AT:
        if not os.path.exists(f"{src}/{k}.png"): continue
        B = np.asarray(Image.open(f"{src}/{k}.png").convert("RGBA")).astype(np.int32); l, r_, t, d = parts[k]; x0, x1, y0, y1 = round(l * W_) + 3, round(r_ * W_) - 3, round(t * H_) + 3, round(d * H_) - 3; m = np.zeros((H_, W_), np.uint8); G = flat(B)
        m[y0:y1, x0:x1] = (np.abs(G - F).max(2)[y0:y1, x0:x1] > 13) * 255; i = Image.fromarray(m).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)); solid = np.asarray(i.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2.2))).astype(np.int32)
        ys, xs = np.nonzero(solid > 8); a, b, c, e = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; P = B.copy(); P[..., 3] = P[..., 3] * np.minimum(255, solid * 2) // 255; cut[k] = Image.fromarray(P[c:e, a:b].astype(np.uint8), "RGBA")
        gone = ((A[..., 3] > 200) & (B[..., 3] < 200) & (m > 0)).sum(); gone > 40 and print("SEEN THROUGH", k, gone, "pixels: the clean room would show under this patch")
        # what somebody taps is the thing, not its shadow: where the change is strong
        hard = np.zeros((H_, W_), bool); hard[y0:y1, x0:x1] = np.abs(G - F).max(2)[y0:y1, x0:x1] > 46; hy, hx = np.nonzero(np.asarray(Image.fromarray((hard * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)))); hx, hy = (hx, hy) if len(hx) > 60 else (xs, ys); q = lambda v, n: round(float(v) / n * 100, 2)
        found[k] = dict(p=[q(a, W_), q(c, H_), q(b - a, W_), q(e - c, H_)], b=[q(np.percentile(hx, 1), W_), q(np.percentile(hy, 1), H_), q(np.percentile(hx, 99) - np.percentile(hx, 1), W_), q(np.percentile(hy, 99) - np.percentile(hy, 1), H_)])
    # all of them on one sheet, tallest first in rows: one file for the page to fetch, and one of the 20,000 the host takes
    SW, x, y, row = 1200, 0, 0, 0; spot = {}
    for k, i in sorted(cut.items(), key=lambda v: -v[1].height):
        if x + i.width > SW: x, y, row = 0, y + row + 6, 0
        spot[k] = (x, y); x += i.width + 6; row = max(row, i.height)
    sheet = Image.new("RGBA", (SW, y + row)); [(sheet.paste(cut[k], v), found[k].update(s=[*v, *cut[k].size])) for k, v in spot.items()]; sheet.save(f"{out}/wrong.webp", quality=84, alpha_quality=88, method=6)
    t = at["temp"]; found["temp"] = dict(b=[min(p[0] for p in t), min(p[1] for p in t), round(max(p[0] for p in t) - min(p[0] for p in t), 2), round(max(p[1] for p in t) - min(p[1] for p in t), 2)])
    h, w = A.shape[:2]; dark_ = A[..., :3].max(2); al = A[..., 3] / 255; sh = np.clip((90 - dark_) / 40, 0, 1) * np.clip((.995 - al) / .03, 0, 1); yy, xx = np.mgrid[0:h, 0:w]; ed = np.clip(np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]) / w / .05, 0, 1); C = A.astype(np.float32); C[..., 3] = 255 * al * (1 - sh * (1 - .3 * ed * ed * (3 - 2 * ed))); done = Image.fromarray(C.astype(np.uint8), "RGBA"); done.save(f"{out}/clean.webp", quality=84, alpha_quality=92, method=6)
    done.resize((1200, round(h * 1200 / w)), Image.LANCZOS).save(f"{out}/clean-1200.webp", quality=82, alpha_quality=90, method=6)   # what the page opens with on most screens
    json.dump(dict(w=W_, h=H_, sheet=list(sheet.size), write=at, at=found), open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../seo/inspect-kitchen.json"), "w"), separators=(",", ":")); print(len(found), "things,", sum(os.path.getsize(f"{out}/{f}") for f in os.listdir(out)) // 1024, "KB")


if __name__ == "__main__" and len(sys.argv) > 3 and sys.argv[2] == "pack": pack(sys.argv[1], sys.argv[3])
elif __name__ == "__main__" and len(sys.argv) > 2:
    import time
    out, wide, n, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 64, sys.argv[4:] or ["clean", *AT]; os.makedirs(out, exist_ok=True)
    for k in names:
        t = time.time()
        try: shoot(f"{out}/{k}.png", wide, n, () if k == "clean" else tuple(AT) if k == "all" else k.split("+")); print(k, round(time.time() - t, 1), flush=True)
        except Exception as e: import traceback; print("BAD", k, repr(e), traceback.format_exc()[-1200:], flush=True)
