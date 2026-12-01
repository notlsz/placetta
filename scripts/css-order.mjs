// Media-query declarations that can never apply: the same selector sets the same property later in the same file,
// outside any query, so the later base rule wins on equal specificity (docs/LESSONS.md, 2026-11-01: a desktop rule that
// lost to the base rule written after it). On 2026-12-01 there were 102 of them; removing them changed no computed
// style on any element at eight screen sizes. scripts/edge-finder.ts fails CI on a new one.
//   node scripts/css-order.mjs site/landing.css src/*.css           list them
//   node scripts/css-order.mjs --apply <files>                      remove them, each by its own position
// To make a query's value win instead, move its rule after the base rule.
import { readFileSync, writeFileSync } from "node:fs";
export function deadOverrides(src) {
  const css = src.replace(/\/\*[\s\S]*?\*\//g, m => " ".repeat(m.length));
  const rules = [], stack = []; let selStart = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === "{") {
      const head = css.slice(selStart, i).trim(); stack.push(head);
      if (!head.startsWith("@")) {
        const end = css.indexOf("}", i), decls = []; let p = i + 1;
        for (const d of css.slice(i + 1, end).split(";")) { const at = p; p += d.length + 1; const c2 = d.indexOf(":"); if (c2 > 0) decls.push({ prop: d.slice(0, c2).trim(), val: d.slice(c2 + 1).trim(), from: at, to: at + d.length }); }
        const ctx = stack.slice(0, -1);
        rules.push({ sels: head.replace(/\s+/g, " ").split(",").map(x => x.trim()), decls, ctx, media: ctx.filter(h => /^@media/.test(h)).join(" "), selStart, open: i, end });
      }
      selStart = i + 1;
    } else if (c === "}") { stack.pop(); selStart = i + 1; }
  }
  const dead = [];
  rules.forEach((r, k) => {
    if (!r.media || r.ctx.some(h => !/^@media/.test(h)) || !/(min|max)-(width|height)/.test(r.media)) return;
    for (const d of r.decls) {
      if (/!important/.test(d.val) || d.prop.startsWith("--")) continue;
      // dead only when every selector of the rule loses: a later rule with no query sets the same property on it
      const loses = r.sels.every(s => rules.some((b, j) => j > k && !b.ctx.length && b.sels.includes(s) && b.decls.some(x => x.prop === d.prop)));
      if (loses) dead.push({ rule: k, sel: r.sels.join(","), media: r.media, prop: d.prop, val: d.val, from: d.from, to: d.to, line: css.slice(0, d.from).split("\n").length });
    }
  });
  return { rules, dead };
}
if (process.argv[1].endsWith("css-order.mjs")) for (const f of process.argv.slice(2).filter(a => !a.startsWith("--"))) {
  let src = readFileSync(f, "utf8"); const { rules, dead } = deadOverrides(src);
  console.log(f, rules.length, "rules,", dead.length, "dead declarations");
  for (const d of dead) console.log(`  line ${d.line}: ${d.sel}{${d.prop}:${d.val}} in ${d.media.slice(0, 70)}`);
  if (process.argv.includes("--apply")) {
    for (const d of [...dead].sort((a, b) => b.from - a.from)) { let to = d.to; if (src[to] === ";") to++; src = src.slice(0, d.from) + src.slice(to); }
    src = src.replace(/(^|[}{])([^{}@]+)\{\s*\}/g, (m, a) => a);   // rules left empty
    writeFileSync(f, src);
  }
}
