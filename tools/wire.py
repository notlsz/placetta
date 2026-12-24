"""python3 tools/wire.py <placetta checkout>  -> Post No Fines answers at www.placetta.com/postnofines/.

Not one file is copied: Placetta's host refuses a site over 20,000 files and it stands near 19,700. The pages stay on this branch (post-no-fines.placetta.pages.dev)
and Placetta's site passes /postnofines/* through to it, the way it already passes /mcp and /proof through. Everything a page loads (pictures, letters, scripts,
official files) comes straight from the branch, and the checkout is called on Supabase, so a visit runs one pass-through and nothing else. A change on this branch
is live by itself. Adds: the pass-through and the slash redirect (vercel.json, functions/), the sitemap line at build time, the daily workflow. Safe to run again. Pushes nothing."""
import json, re, sys
from pathlib import Path
R = Path(sys.argv[1]); ROOT = Path(__file__).resolve().parent.parent; TO = "https://post-no-fines.placetta.pages.dev/:path*"
def put(path, has, find, new):
    f = R / path; t = f.read_text(encoding="utf8")
    if has in t: return print("already in", path)
    assert t.count(find) == 1, f"{path}: can't find the place for it ({t.count(find)})"; t = t.replace(find, new)
    if path.endswith(".json"): json.loads(t)
    f.write_text(t, encoding="utf8"); print("added to", path)
v = (R / "vercel.json").read_text(encoding="utf8"); at = re.search(r'    \{\n      "source": "/opening-orders/go",\n      "destination": "[^"]+"\n    \},\n', v).group(0)
put("vercel.json", '"/postnofines/:path*"', at, at + f'    {{\n      "source": "/postnofines/:path*",\n      "destination": "{TO}"\n    }},\n')
at = re.search(r'    \{\n      "source": "/privacy",\n      "destination": "/privacy.html",\n      "permanent": true\n    \},\n', v).group(0)
put("vercel.json", '"destination": "/postnofines/"', at, at + '    {\n      "source": "/postnofines",\n      "destination": "/postnofines/",\n      "permanent": false\n    },\n')
g = (R / "functions/_generated.js").read_text(encoding="utf8"); at = re.search(r'  \[\n    "/opening-orders/go",\n    "[^"]+"\n  \],\n', g).group(0)
put("functions/_generated.js", '"/postnofines/:path*"', at, at + f'  [\n    "/postnofines/:path*",\n    "{TO}"\n  ],\n')
put("functions/[[path]].js", "postnofines", "      const res = await fetch(new Request(target, init));\n      return new Response(res.body, res);\n", """      const res = await fetch(new Request(target, init));
      const out = new Response(res.body, res);
      // Post No Fines lives on its own branch (post-no-fines). Cloudflare marks every branch address noindex; here its pages may be
      // found, except the owner's, the crew's and the scan page. Its own redirects stay under this path.
      if (path.startsWith("/postnofines/")) {
        if (!/^\\/postnofines\\/(wall|crew|ok)\\//.test(path)) out.headers.delete("X-Robots-Tag");
        const next = out.headers.get("Location");
        if (next?.startsWith("/")) out.headers.set("Location", "/postnofines" + next);
      }
      return out;
""")
s = R / "scripts/postnofines-site.mjs"; s.write_text("""/* Post No Fines at placetta.com/postnofines/ (December 2026): California's yearly worker notice as one text to the crew, free; $49 or $29
   keeps the proof. Its pages, server function and tests live on the branch post-no-fines of this repository (its README has the whole
   flow; change it there), and this site only passes /postnofines/* through (vercel.json, functions/[[path]].js). So nothing of it is
   in dist: the host takes 20,000 files. What the build adds is one line, its sitemap, in the built index. Usage: node scripts/postnofines-site.mjs */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const index = new URL("../dist/sitemap.xml", import.meta.url), mine = "https://www.placetta.com/postnofines/sitemap.xml";
if (existsSync(index)) {
  const x = readFileSync(index, "utf8");
  if (!x.includes(mine)) writeFileSync(index, x.replace("</sitemapindex>", `<sitemap><loc>${mine}</loc></sitemap>\\n</sitemapindex>`));
  console.log("post no fines: its sitemap is in the index");
}
"""); print("wrote", s.relative_to(R))
put("package.json", "postnofines-site.mjs", " && node scripts/pull-list-site.mjs", " && node scripts/pull-list-site.mjs && node scripts/postnofines-site.mjs")
w = R / ".github/workflows/post-no-fines.yml"; w.write_text((ROOT / "tools/daily.yml").read_text()); print("wrote", w.relative_to(R))
