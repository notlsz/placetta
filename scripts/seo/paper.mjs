/* The agency's own form as the page arrives with it: drawn here with the page's own code (site/landing.js PAPER_DRAW), from
   the picture and the answers `npm run seo:papers` took from the product, so the first screen shows the work without a
   script, and the script finds the sheet it would have drawn. */
import { readFileSync } from "node:fs";
import { cutDecl } from "./extract.mjs";

const JS = readFileSync("site/landing.js", "utf8"), read = name => new Function("return (" + cutDecl(JS, name).code + ")")();
export const PAPERS = read("PAPERS"), DRAW = read("PAPER_DRAW"), PAPER = "lac-health-permit";
export const paperData = id => JSON.parse(readFileSync(`site/img/paper/${id}.json`, "utf8"));
const put = (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s);

/** The same drawing for the free plan's page (/plan, src/site/plan.ts), which loads these two when a row that has a form is
 *  opened: the code as it stands in landing.js, and the styles between its paper:css marks. */
export const paperFiles = () => { const css = readFileSync("site/landing.css", "utf8"), a = css.indexOf("/* paper:css"), z = css.indexOf("/* /paper:css */"); if (a < 0 || z < a) throw new Error("paper: landing.css lost its paper:css marks");
  const made = "/* Written by scripts/seo/build.mjs from site/landing."; return { js: `${made}js, PAPER_DRAW: change it there. */\nself.placettaPaper = ${cutDecl(JS, "PAPER_DRAW").code};\n`, css: `${made}css, paper:css: change it there. */\n${css.slice(a, z)}/* /paper:css */\n` }; };

/** i: 0 English, 1 Chinese. get: the page's words. */
export function paperFigure(i, get, { id = PAPER, attrs = 'id="pap"' } = {}) {
  const j = paperData(id), name = PAPERS[id][i];
  return `<figure class="pap" ${attrs} data-id="${id}"><figcaption><span>${put(get("pap.n"), { f: DRAW.esc(name) })}</span><small hidden>${DRAW.esc(get("pap.light"))}</small></figcaption><div class="pap-w" style="${DRAW.size(j)}"><div class="pap-s">${DRAW.sheet(id, j, null, { alt: put(get("pap.alt"), { f: name }), sign: get("pap.sign"), name: get("pap.name") })}</div></div></figure>`;
}
