/* Saudade's bench (docs/SAUDADE.md): how fast Odelia in Chrome fills real government forms, and how right.

   The boxes are the held-out sets (worker/filer/test/fixtures/heldout-*.json): labels, hints and options copied from
   official forms of 60+ countries, each with the values that are right for it. Each set becomes one page; the real
   extension is loaded in Chromium, and the page is read (content.js scan), planned (extension/src/plan.ts, built to
   rules.js) and filled in one pass (content.js burst), the way the side panel does it. Three runs a set:
     first visit   no map, no model: the rules fill only what they are sure of
     kept map      the map the owner keeps after one approved visit (box to field, never a value): every mapped box
     fleet         every set's page in its own tab at once, filled together
   Nothing leaves this machine: the pages are served on 127.0.0.1 and no model is called.
   node scripts/saudade-bench.mjs [--json] */
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const ROOT = resolve(new URL("..", import.meta.url).pathname), EXT = join(ROOT, "extension"), FIX = join(ROOT, "worker/filer/test/fixtures");
execFileSync("node", [join(ROOT, "scripts/extension-build.mjs")], { stdio: "inherit" });
await import(pathToFileURL(join(EXT, "rules.js")).href);
const SD = globalThis.Saudade;
const { chromium } = await import(process.env.PLAYWRIGHT || "playwright").catch(() => import(join(ROOT, "worker/filer/node_modules/playwright-core/index.mjs")));

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const sets = readdirSync(FIX).filter((f) => /^heldout-.*\.json$/.test(f)).sort().map((f) => ({ name: f.slice(8, -5), ...JSON.parse(readFileSync(join(FIX, f), "utf8")) }));
/* one page a form: the boxes a set took from one official form (its source), with that form's other boxes around them
   as the form prints them (empty, not scored), planned as if on the agency's own site (its address decides the country) */
const forms = [];
for (const set of sets) {
  const by = new Map();
  for (const it of set.items.filter((x) => !x.synthetic)) { const k = it.source || set.name; if (!by.has(k)) by.set(k, []); by.get(k).push(it); }
  for (const [source, items] of by) forms.push({ set: set.name, source, items, approved: set.approved, slug: `${set.name}-${forms.length}` });
}
function pageOf(form) {
  const rows = [], seen = new Set();
  const box = (c, id, n) => {
    if (c.type === "radio") return `<fieldset${n != null ? ` data-item="${n}"` : ""}><legend>${esc(c.label)}</legend>${(c.options || []).map((o, k) => `<label><input type="radio" name="${id}" value="${k}"> ${esc(o)}</label>`).join("")}</fieldset>`;
    const el = c.tag === "select"
      ? `<select id="${id}" name="${esc(c.name || id)}">${(c.options || []).map((o) => `<option>${esc(o)}</option>`).join("")}</select>`
      : `<input id="${id}" name="${esc(c.name || id)}" type="${c.type === "tel" || c.type === "email" ? c.type : "text"}"${c.hint ? ` placeholder="${esc(c.hint)}"` : ""}${c.max ? ` maxlength="${c.max}"` : ""}>`;
    return `<div${n != null ? ` data-item="${n}"` : ""}><label for="${id}">${esc(c.label)}</label>${el}</div>`;
  };
  form.items.forEach((it, n) => {
    for (const r of it.page || []) {
      if (r.self) { rows.push(box(it.control, `b${n}`, n)); seen.add(`self${n}`); continue; }
      const k = JSON.stringify(r);
      if (seen.has(k)) continue;
      seen.add(k); rows.push(box({ type: "text", tag: "input", ...r }, `s${seen.size}`, null));
    }
    if (!seen.has(`self${n}`)) { rows.push(box(it.control, `b${n}`, n)); seen.add(`self${n}`); }
  });
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(form.source)}</title></head><body><form>${rows.join("\n")}</form></body></html>`;
}
const pages = new Map(forms.map((f) => [f.slug, pageOf(f)]));
const server = createServer((q, r) => { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(pages.get(decodeURIComponent(q.url.slice(1))) ?? ""); }).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

const ctx = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), "saudade-bench-")), { headless: true, channel: "chromium", args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`] });
let [sw] = ctx.serviceWorkers(); sw ??= await ctx.waitForEvent("serviceworker", { timeout: 10000 });
const on = (url, name, args) => sw.evaluate(async ([url, name, args]) => {
  const [tab] = await chrome.tabs.query({ url });
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
  const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: (n, a) => window.__odelia[n](a), args: [name, args ?? null] });
  return r.result;
}, [url, name, args]);


const rows = [], T = { forms: forms.length, boxes: 0, first: { filled: 0, right: 0, ms: 0, plan: 0 }, kept: { mapped: 0, filled: 0, right: 0, ms: 0, scan: 0, plan: 0, burst: 0 } };
const valuesIn = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-item]")].map((f) => {
  const r = f.querySelector("input[type=radio]:checked"), e = f.querySelector("input:not([type=radio]),select");
  return [f.dataset.item, r ? r.parentElement.textContent.trim() : e ? (e.tagName === "SELECT" ? (e.selectedIndex > 0 ? e.options[e.selectedIndex].text : "") : e.value) : ""];
})));
for (const form of forms) {
  const p = await ctx.newPage(); const url = base + encodeURIComponent(form.slug), site = form.source;
  await p.goto(url);
  const payload = SD.cleanPayload({ fields: form.approved.map(([en, value]) => ({ label: { en, zh: en }, value })) });
  const read = async () => { const pg = await on(url, "scan"); pg.boxes = pg.boxes.map((b) => ({ ...b, key: SD.boxKey(b) })); return pg; };
  const score = async () => { const v = await valuesIn(p); let filled = 0, right = 0; form.items.forEach((it, n) => { const x = (v[n] || "").trim(); if (x) { filled++; if (it.right.includes(x)) right++; } }); return { filled, right }; };
  // first visit: no map, no model
  let pg = await read();
  let plan = SD.planPage(payload, pg.boxes, site);
  let b = await on(url, "burst", plan.entries.filter((e) => e.sure).map(({ i, value }) => ({ i, value })));
  const first = { ...(await score()), ms: pg.ms + plan.ms + b.ms, plan: plan.ms };
  await on(url, "undo");
  // the kept map one approved visit leaves: for each scored box, the approved field whose value is right there
  const items = new Map(form.items.map((it, n) => [`b${n}`, it]));
  const kept = {};
  for (const box of pg.boxes) {
    const it = items.get(box.id) || (box.type === "radio" ? items.get(box.name) : null);
    if (!it || !it.right.length) continue;
    const f = payload.fields.find((x) => SD.planPage(payload, [box], site, { [box.key]: x.label.en }).entries.some((e) => it.right.includes(e.value)));
    if (f) kept[box.key] = f.label.en;
  }
  pg = await read();
  plan = SD.planPage(payload, pg.boxes, site, kept);
  b = await on(url, "burst", plan.entries.filter((e) => e.source === "recipe").map(({ i, value }) => ({ i, value })));
  const second = { mapped: Object.keys(kept).length, ...(await score()), ms: pg.ms + plan.ms + b.ms, scan: pg.ms, plan: plan.ms, burst: b.ms };
  rows.push({ form: form.source, set: form.set, boxes: form.items.length, page_boxes: pg.boxes.length, first, kept: second });
  T.boxes += form.items.length;
  for (const k of ["filled", "right", "ms", "plan"]) T.first[k] += first[k];
  for (const k of ["mapped", "filled", "right", "ms", "scan", "plan", "burst"]) T.kept[k] += second[k];
  await p.close();
}

// the fleet: the largest forms, each in its own tab, all filled at once (one browser; a cloud fleet is many of these)
const FLEET = 24;   // tabs at once in one browser; a cloud fleet is many browsers
const fleetForms = [...forms].sort((a, b) => b.items.length - a.items.length).slice(0, FLEET);
const tabs = [];
for (const form of fleetForms) { const p = await ctx.newPage(); const url = base + encodeURIComponent(form.slug); await p.goto(url, { waitUntil: "domcontentloaded" }); tabs.push({ p, url, form }); }
const plans = await Promise.all(tabs.map(async ({ url, form }) => {
  const pg = await on(url, "scan"); pg.boxes = pg.boxes.map((x) => ({ ...x, key: SD.boxKey(x) }));
  const payload = SD.cleanPayload({ fields: form.approved.map(([en, value]) => ({ label: { en, zh: en }, value })) });
  return { url, entries: SD.planPage(payload, pg.boxes, form.source).entries.map(({ i, value }) => ({ i, value })) };
}));
const f0 = performance.now();
const bursts = await Promise.all(plans.map(({ url, entries }) => on(url, "burst", entries)));
const fleetMs = performance.now() - f0, fleetBoxes = bursts.reduce((n, x) => n + x.done.length, 0);
await ctx.close(); server.close();

const perMin = (n, ms) => Math.round((n / ms) * 60000);
const out = {
  date: new Date().toISOString(), sets: sets.length, forms: forms.length, boxes: T.boxes,
  first_visit: { ...T.first, ms: +T.first.ms.toFixed(1), plan: +T.first.plan.toFixed(1), per_min: perMin(T.first.filled, T.first.ms) },
  kept_map: { ...T.kept, ms: +T.kept.ms.toFixed(1), scan: +T.kept.scan.toFixed(1), plan: +T.kept.plan.toFixed(1), burst: +T.kept.burst.toFixed(1), per_min: perMin(T.kept.filled, T.kept.ms), fill_only_per_min: perMin(T.kept.filled, T.kept.burst) },
  fleet: { tabs: tabs.length, boxes: fleetBoxes, ms: +fleetMs.toFixed(1), per_min: perMin(fleetBoxes, fleetMs) },
  rows,
};
if (process.argv.includes("--json")) console.log(JSON.stringify(out, null, 2));
else {
  console.log(`${out.sets} sets, ${out.forms} official forms, ${out.boxes} scored boxes`);
  console.log(`first visit, no map, no model: ${T.first.filled} filled, ${T.first.right} right, ${out.first_visit.ms} ms (plan ${out.first_visit.plan}) (${out.first_visit.per_min.toLocaleString("en-US")} boxes a minute)`);
  console.log(`kept map: ${T.kept.mapped} mapped, ${T.kept.filled} filled, ${T.kept.right} right, ${out.kept_map.ms} ms in all (scan ${out.kept_map.scan}, plan ${out.kept_map.plan}, fill ${out.kept_map.burst}): ${out.kept_map.per_min.toLocaleString("en-US")} boxes a minute, ${out.kept_map.fill_only_per_min.toLocaleString("en-US")} counting the fill alone`);
  console.log(`fleet: ${out.fleet.tabs} forms in their own tabs at once, ${fleetBoxes} boxes in ${out.fleet.ms} ms: ${out.fleet.per_min.toLocaleString("en-US")} a minute`);
}
