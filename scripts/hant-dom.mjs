/* site/hant.js run on a small page in node, with the real dictionary (site/vendor/opencc-cn2t.js), for
   test:lessons: prints what each node and attribute reads after 繁 is chosen. No browser needed: the page is the
   handful of DOM calls hant.js makes. Usage: node scripts/hant-dom.mjs */
import { readFileSync } from "node:fs";
import vm from "node:vm";

class Node_ {
  constructor(type, name) { this.nodeType = type; this.nodeName = name; this.parentNode = null; this.childNodes = []; this.attributes = new Map(); this.nodeValue = null; this.isContentEditable = false; }
  appendChild(c) { c.parentNode = this; this.childNodes.push(c); return c; }
  insertBefore(c, ref) { c.parentNode = this; const i = ref ? this.childNodes.indexOf(ref) : -1; if (i < 0) this.childNodes.push(c); else this.childNodes.splice(i, 0, c); return c; }
  getAttribute(k) { return this.attributes.has(k) ? this.attributes.get(k) : null; }
  setAttribute(k, v) { this.attributes.set(k, String(v)); }
  hasAttribute(k) { return this.attributes.has(k); }
  removeAttribute(k) { this.attributes.delete(k); }
  get textContent() { return this.nodeType === 3 ? this.nodeValue : this.childNodes.map(c => c.textContent).join(""); }
}
const el = (name, attrs = {}, kids = []) => { const n = new Node_(1, name); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); for (const k of kids) n.appendChild(typeof k === "string" ? txt(k) : k); return n; };
const txt = (v) => { const n = new Node_(3, "#text"); n.nodeValue = v; return n; };
const all = (n) => [n, ...n.childNodes.flatMap(all)];

// the page: what the app draws (an HTML element's name is upper case, an SVG one's as written)
const svgTitle = el("title", {}, ["美国"]), svgText = el("text", {}, ["开业执照"]), tspan = el("tspan", {}, ["卫生许可"]);
const svg = el("svg", { "aria-label": "门店地图" }, [el("path", {}, [svgTitle]), svgText, el("g", {}, [tspan])]);
const slider = el("INPUT", { type: "range", "aria-label": "拖动查看每个时刻", "aria-valuetext": "提交营业执照" });
const role = el("DIV", { "aria-roledescription": "可拖动的卡片" }, ["门店"]);
const opt = el("OPTION", { label: "营业执照" }, ["营业执照"]);
const box = el("TEXTAREA", { placeholder: "这里写" }, ["我们的门店"]);
const style = el("style", {}, [".a::after{content:'这里'}"]);
const svg2 = el("svg", {}, [style]);
const code = el("CODE", {}, ["这里"]);
const due = el("SPAN", {}, ["5 天后到期。"]), tinHau = el("SPAN", {}, ["天后站"]);
// Dec 9, bug hunt: the first fix read only an ASCII digit before 天后, and none before 元后 (an empress, to OpenCC)
const today = el("SPAN", {}, ["今天后到期"]), tens = el("SPAN", {}, ["几十天后"]), wide = el("SPAN", {}, ["１０天后"]),
  wage = el("SPAN", {}, ["支付工资超过 100 美元后 15 天内"]), temple = el("SPAN", {}, ["天后宫"]);
const body = el("BODY", {}, [el("P", {}, ["这里"]), svg, slider, role, el("SELECT", {}, [opt]), box, svg2, code, due, tinHau, today, tens, wide, wage, temple]);
const html = el("HTML", { lang: "zh-CN" }, [el("HEAD"), body]);
const head = html.childNodes[0];
html.lang = "zh-CN";

const observers = [];
const document = {
  documentElement: html, body, head, title: "执照", readyState: "complete",
  querySelector: () => null, querySelectorAll: () => [],
  createElement: (n) => el(n.toUpperCase()),
  addEventListener() {},
  createTreeWalker(root) { const list = all(root).slice(1); let i = -1; return { nextNode: () => list[++i] ?? null }; },
};
const sandbox = {
  document, NodeFilter: { SHOW_TEXT: 4, SHOW_ELEMENT: 1 },
  MutationObserver: class { constructor(f) { this.f = f; observers.push(this); } observe() {} disconnect() {} },
  localStorage: { getItem: (k) => (k === "placetta-zh-script" ? "hant" : null), setItem() {} },
  location: { search: "", pathname: "/", hash: "", reload() {} }, history: { state: null, replaceState() {} },
  URLSearchParams, console, setTimeout, Promise,
};
sandbox.window = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(readFileSync("site/vendor/opencc-cn2t.js", "utf8"), sandbox);
if (!sandbox.OpenCC && sandbox.module?.exports) sandbox.OpenCC = sandbox.module.exports;
vm.runInContext(readFileSync("site/hant.js", "utf8"), sandbox);
await new Promise((ok) => setTimeout(ok, 20));

console.log(JSON.stringify({
  p: body.childNodes[0].textContent,
  svgTitle: svgTitle.textContent, svgText: svgText.textContent, tspan: tspan.textContent, svgLabel: svg.getAttribute("aria-label"),
  valuetext: slider.getAttribute("aria-valuetext"), roledescription: role.getAttribute("aria-roledescription"), optionLabel: opt.getAttribute("label"),
  typed: box.textContent, placeholder: box.getAttribute("placeholder"), svgStyle: style.textContent, code: code.textContent,
  due: due.textContent, tinHau: tinHau.textContent, today: today.textContent, tens: tens.textContent, wide: wide.textContent,
  wage: wage.textContent, temple: temple.textContent,
}));
