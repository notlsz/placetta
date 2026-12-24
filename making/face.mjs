// node making/face.mjs <code> [out.svg]: the face a buyer made, in words on the screen and as SVG in a file.
import { readFileSync, writeFileSync } from "node:fs"; import vm from "node:vm";
const here = new URL(".", import.meta.url), src = [new URL("../dist/face.js", here), new URL("../site/face.js", here)].map(u => { try { return readFileSync(u, "utf8"); } catch { return ""; } }).find(Boolean); vm.runInThisContext(src);
const [code = "p-0-0-0-0-0-0-0-0-0", out = "face.svg"] = process.argv.slice(2); writeFileSync(out, globalThis.FACE.svg(code)); console.log(globalThis.FACE.words(code)); console.log("SVG written to " + out);
