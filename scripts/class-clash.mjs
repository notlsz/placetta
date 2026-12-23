/* Two blocks, one name (docs/LESSONS.md, 2026-12-23: "two blocks took the same class name, twice in a day"). A block here
   is a class with parts named after it: .webl with .webl-view, .webl-t. When two components each style a block under one
   name, the later stylesheet lands on both, and nothing fails: the page is only wrong to look at.
     clashes(css: {name: text}, tsx: {file: text}) → [{ name, a, b, sheets }]
   A name is two blocks when it has its own rule in two stylesheets, two components use it, and the parts each component
   uses are entirely different ones. A shared block (.pill, .m-h) has the same parts everywhere, or none. */
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, "");
export function classesIn(tsx) {
  const out = new Set();
  for (const m of tsx.matchAll(/className=(?:"([^"]*)"|\{((?:[^{}]|\{[^{}]*\})*)\})/g)) {
    const t = m[1] ?? [...(m[2] ?? "").matchAll(/["'`]([^"'`]*)["'`]/g)].map(x => x[1]).join(" ");
    for (const c of t.split(/[^\w-]+/)) if (/^[a-z][\w-]*$/.test(c)) out.add(c);
  }
  return out;
}
export function clashes(css, tsx) {
  const own = new Map();     // class → the stylesheets with a rule for it alone
  for (const [f, s] of Object.entries(css)) for (const m of strip(s).matchAll(/(?:^|[{}])\s*\.([a-z][\w-]*)\s*\{/g)) own.set(m[1], (own.get(m[1]) ?? new Set()).add(f));
  const use = Object.entries(tsx).map(([f, s]) => [f, classesIn(s)]), out = [];
  for (const [name, sheets] of own) {
    if (sheets.size < 2) continue;
    const who = use.filter(([, c]) => c.has(name)).map(([f, c]) => [f, [...c].filter(x => x.startsWith(name + "-"))]).filter(([, p]) => p.length);
    for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) if (!who[i][1].some(p => who[j][1].includes(p))) out.push({ name, a: who[i][0], b: who[j][0], sheets: [...sheets] });
  }
  return out;
}
