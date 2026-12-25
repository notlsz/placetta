/* The agency's own form as the page arrives with it: drawn here with the page's own code (site/landing.js PAPER_DRAW), from
   the picture and the answers `npm run seo:papers` took from the product, so the first screen shows the work without a
   script, and the script finds the sheet it would have drawn. */
import { readFileSync } from "node:fs";
import { cutDecl } from "./extract.mjs";

const JS = readFileSync("site/landing.js", "utf8"), read = name => new Function("return (" + cutDecl(JS, name).code + ")")();
export const PAPERS = read("PAPERS"), DRAW = read("PAPER_DRAW"), PAPER = "lac-health-permit";
export const paperData = id => JSON.parse(readFileSync(`site/img/paper/${id}.json`, "utf8"));
const put = (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s);

/** i: 0 English, 1 Chinese. get: the page's words. */
export function paperFigure(i, get, { id = PAPER, attrs = 'id="pap"' } = {}) {
  const j = paperData(id), name = PAPERS[id][i];
  return `<figure class="pap" ${attrs} data-id="${id}"><figcaption><span>${put(get("pap.n"), { f: DRAW.esc(name) })}</span><small hidden>${DRAW.esc(get("pap.light"))}</small></figcaption><div class="pap-w" style="${DRAW.size(j)}"><div class="pap-s">${DRAW.sheet(id, j, null, { alt: put(get("pap.alt"), { f: name }), sign: get("pap.sign"), name: get("pap.name") })}</div></div></figure>`;
}
