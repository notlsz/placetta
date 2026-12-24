"""Letterforms. Latin and Vietnamese: Big Shoulders Display, Big Shoulders Stencil and Hanken Grotesk. Chinese headings: Noto Sans Black, one small file with the glyphs the
pages use, and the rest in slices a browser fetches only when a visitor types a name that needs them. All under the SIL Open Font License.
  python3 engine/fonts.py <folder with node_modules/@fontsource and @fontsource-variable> <BlackHanSans-Regular.ttf>     needs fonttools, brotli and the Noto CJK fonts on this machine"""
import json, re, shutil, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; F = ROOT / "site" / "fonts"; N = Path(sys.argv[1]) / "node_modules"; W = json.loads((ROOT / "out/words.json").read_text())
for fam, subs in (("big-shoulders-display", ("latin", "latin-ext", "vietnamese")), ("hanken-grotesk", ("latin", "latin-ext", "vietnamese"))):
    for s in subs: shutil.copy(N / "@fontsource-variable" / fam / "files" / f"{fam}-{s}-wght-normal.woff2", F)
flat = lambda x: x if isinstance(x, str) else "".join(flat(v) for v in (x.values() if isinstance(x, dict) else x))
def said(i):                                                                # everything the pages say in language i
    return "".join(flat(v[i]) for part in ("W", "B", "O", "F") for v in W[part].values() if isinstance(v, list) and len(v) in (4, 6) and i < len(v)) + flat([W["QA"][i], W["QW"][i], W["QO"][i]]) + "".join(t[4][i] + t[5][i] for t in W["TRADES"]) + "".join(flat(v[SEVEN[i]]) for v in W["C"].values() if len(v) == 7)
SEVEN = [0, 2, 3, 1, 4, 5]                                                   # where each language sits in LANGS7
for code, i, dir_, pkg, num in (("zh", 1, "sc", "noto-sans-sc", 2), ("hant", 2, "tc", "noto-sans-tc", 3)):
    text = said(i) + "上墙上牆年员工告示員工告示发薪日發薪日紧急情况緊急情況"
    glyphs = sorted({c for c in text if ord(c) > 0x2e7f}); (F / dir_).mkdir(exist_ok=True)
    subprocess.run(["pyftsubset", "/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc", f"--font-number={num}", "--text=" + "".join(glyphs), "--flavor=woff2", "--layout-features=", f"--output-file={F / (code + '-head.woff2')}"], check=True)
    css = (N / "@fontsource" / pkg / "900.css").read_text(); out = []
    for n, r in re.findall(r"files/([\w-]+-900-normal\.woff2)\).*?unicode-range: ([^;]+);", css, re.S):
        if re.search(r"-(latin|latin-ext|cyrillic|vietnamese)-900", n): continue
        shutil.copy(N / "@fontsource" / pkg / "files" / n, F / dir_ / n.replace("-900-normal", "")); out.append(f'@font-face{{font-family:"Noto Black";font-weight:900;font-display:swap;src:url({dir_}/{n.replace("-900-normal", "")}) format("woff2");unicode-range:{r}}}')
    out.append(f'@font-face{{font-family:"Noto Black";font-weight:900;font-display:swap;src:url({code}-head.woff2) format("woff2");unicode-range:{",".join(f"U+{ord(g):x}" for g in glyphs)}}}')
    (F / f"{code}.css").write_text("\n".join(out) + "\n"); print(code, len(glyphs), "glyphs", (F / f"{code}-head.woff2").stat().st_size, "bytes,", len(out) - 1, "slices")
# Korean headings: Black Han Sans, the glyphs the pages use (its full file from github.com/google/fonts, ofl/blackhansans). A name it lacks falls back to the phone's own font.
ko = Path(sys.argv[2]) if len(sys.argv) > 2 else None
if ko:
    glyphs = sorted({c for c in said(5) + "서울집사장님직원안내문" if ord(c) > 0x2e7f}); subprocess.run(["pyftsubset", str(ko), "--text=" + "".join(glyphs), "--flavor=woff2", "--layout-features=", f"--output-file={F / 'ko-head.woff2'}"], check=True)
    (F / "ko.css").write_text(f'@font-face{{font-family:"Noto Black";font-weight:900;font-display:swap;src:url(ko-head.woff2) format("woff2");unicode-range:{",".join(f"U+{ord(g):x}" for g in glyphs)}}}\n'); print("ko", len(glyphs), "glyphs", (F / "ko-head.woff2").stat().st_size, "bytes")
