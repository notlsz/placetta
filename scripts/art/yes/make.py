"""The pictures of the wall under the home page's first screen: the photographs in a phone's size, and the agencies' own forms as sheets of paper.
python3 scripts/art/yes/make.py     (Pillow with AVIF; writes site/img/yes)

A photograph: site/img/stories/<name>.webp, 900 x 1200, made for the founder (docs/LANDING-PHOTOS.md). Here also at 540 x 720.
A sheet: site/img/paper/<form>.webp, the agency's own page, blank, its seals left off (scripts/seo/papers.mjs). Cut to the wall's
3 to 4, put on warm white paper that was once folded in three, and lit from above as the photographs' wall is."""
import os, numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../..")); OUT = ROOT + "/site/img/yes"; os.makedirs(OUT, exist_ok=True)
PHOTOS = "harvest manufacturing factory family mining datacenter energy defense first-shift open-night grid wind reopen".split()
FORMS = "lac-health-permit irs-ss4 bos-food-permit ny-dol-100 snhd-plan-review tx-ap201 il-tax nj-reg oc-health-permit hou-food-dealer wa-bls az-tpt".split()
SIZE = {}


def save(im, name, avif, webp):
    """Both sizes as AVIF; for a browser that has none, one WebP: the photograph's large one, the sheet's small one."""
    for ext, q in (("avif", avif), ("webp", webp)):
        if ext == "webp" and name.endswith("-l") != name.startswith("p-"): continue
        f = f"{OUT}/{name}.{ext}"; im.save(f, quality=q, **({"speed": 2} if ext == "avif" else {"method": 6})); SIZE[ext] = SIZE.get(ext, 0) + os.path.getsize(f)


def sheet(im, w, seed):
    """Paper: never quite white, a grain finer than the print, and two folds, each a crest that catches the light over a valley that doesn't."""
    h = w * 4 // 3; W, H = im.size; a = np.asarray(im.crop((0, 0, W, min(H, W * 4 // 3))), np.float32); need = W * 4 // 3
    if len(a) < need: a = np.pad(a, ((0, need - len(a)), (0, 0), (0, 0)), constant_values=255)
    ink = np.asarray(Image.fromarray(a.astype(np.uint8)).resize((w, h), Image.LANCZOS), np.float32) / 255; ink = .09 + .91 * ink   # printed black is a dark grey
    y = np.arange(h)[:, None] / h; x = np.arange(w)[None] / w; r = np.random.default_rng(seed); light = 1 - .035 * y + .012 * (1 - x)
    for f in (1 / 3 + r.uniform(-.008, .008), 2 / 3 + r.uniform(-.008, .008)):
        d = (y - f + .0025 * np.sin(x * 7 + seed)) * h / (w / 480); s = 1 if f < .5 else -1; light = light + s * (.030 * np.exp(-(d + 3) ** 2 / 60) - .050 * np.exp(-(d - 2.4) ** 2 / 26)) + s * .010 * np.tanh(d / 40)
    grain = Image.fromarray((r.standard_normal((h, w)) * 24 + 128).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)); g = 1 + (np.asarray(grain, np.float32) - 128) / 128 * .022
    return Image.fromarray((ink * (light * g)[..., None] * np.array([252, 250, 244], np.float32)).clip(0, 255).astype(np.uint8))


for n in PHOTOS:
    im = Image.open(f"{ROOT}/site/img/stories/{n}.webp").convert("RGB"); save(im.resize((540, 720), Image.LANCZOS), f"p-{n}", 52, 72); save(im, f"p-{n}-l", 50, 74)
for i, n in enumerate(FORMS):
    im = Image.open(f"{ROOT}/site/img/paper/{n}.webp").convert("RGB")
    for w, k, q in ((480, "", 28), (720, "-l", 30)): save(sheet(im, w, i + 3), f"f-{n}{k}", q, 58)   # a dozen of them are on the screen together
# five thousand: the crew waving their caps, cut above the truck's badge, which is somebody's trademark
im = Image.open(f"{ROOT}/site/img/stories/manufacturing.webp").convert("RGB").crop((0, 14, 900, 446)); im = im.resize((1440, 691), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 60, 2)); im.save(f"{OUT}/scale.webp", quality=72, method=6); print("scale", os.path.getsize(f"{OUT}/scale.webp") // 1024, "KB")
print({k: f"{v // 1024} KB" for k, v in SIZE.items()}, len(os.listdir(OUT)), "files")
