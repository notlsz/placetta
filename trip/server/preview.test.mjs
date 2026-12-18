/* ==========================================================================
   preview.test.mjs — the public preview build, and the surface rules.

   A build for a static host must be one a stranger can open safely: marked
   as a preview, with no inline script for strict hosts, and with a checkout
   that is a door, not a form. The surface rules DESIGN.md names are checked
   from the source, because nothing else would notice them slipping back.
   ========================================================================== */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const g = (name) => console.log(`\n${name}`);
const ok = (name, cond) => { if (cond) { pass++; console.log(`  ok  ${name}`); } else { fail++; console.log(`  FAIL  ${name}`); } };
const eq = (name, got, want) => ok(`${name}${got === want ? '' : ` (got ${JSON.stringify(got)}, want ${JSON.stringify(want)})`}`, got === want);
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const build = (dir, ...flags) => execFileSync(process.execPath, [path.join(ROOT, 'build-standalone.mjs'), path.join(dir, 'index.html'), ...flags], { stdio: 'pipe' });

g('a preview build for a strict static host');
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tbt-preview-'));
  build(dir, '--preview', '--split', '--no-webfonts', '--host-name=A "host"', '--host-href=/');
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  ok('the page is marked as a preview', /^<!DOCTYPE html>\n<html [^>]*\bdata-preview\b/.test(html));
  ok('it names the site it sits in, escaped', html.includes('data-host-name="A &quot;host&quot;"') && html.includes('data-host-href="/"'));
  ok('search engines are asked not to index samples', /<meta name="robots" content="noindex"/.test(html));
  ok('no inline script', !/<script(?![^>]*\bsrc=)[^>]*>/.test(html));
  ok('no inline styles block', !/<style[\s>]/.test(html));
  ok('no outside fonts', !/fonts\.(googleapis|gstatic)\.com/.test(html));
  ok('the page loads app.js and app.css from beside itself', html.includes('<script src="app.js"></script>') && html.includes('<link rel="stylesheet" href="app.css" />'));
  const js = fs.readFileSync(path.join(dir, 'app.js'), 'utf8');
  let parses = true; try { new vm.Script(js); } catch { parses = false; }
  ok('app.js is one script that parses', parses);
  ok('app.css carries the tokens', fs.readFileSync(path.join(dir, 'app.css'), 'utf8').includes('--bg:'));
  ok('the bundle holds the preview module', js.includes('core/preview.js'));
  fs.rmSync(dir, { recursive: true, force: true });
}

g('the ordinary build is unchanged by the flags');
{
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tbt-std-'));
  build(dir);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  ok('not marked as a preview', /^<!DOCTYPE html>\n<html lang="en">/.test(html));
  ok('one self-contained file: script and styles inline', /<script>/.test(html) && /<style>/.test(html));
  ok('nothing written beside it', !fs.existsSync(path.join(dir, 'app.js')));
  fs.rmSync(dir, { recursive: true, force: true });
}

g('the preview closes what a stranger must not meet');
{
  const main = read('assets', 'js', 'main.js');
  ok('checkout is the preview door in a preview', /route\('\/checkout', isPreview\(\) \? renderPreviewGate : renderCheckout\)/.test(main));
  ok('the network is sealed before anything renders', main.indexOf('sealNetwork();') > 0 && main.indexOf('sealNetwork();') < main.indexOf("route('/'"));
  const prev = read('assets', 'js', 'core', 'preview.js');
  const door = prev.slice(prev.indexOf('export function renderPreviewGate'));
  ok('the door is there', door.length > 200);
  ok('the door has no input of any kind', !/<input|<select|<textarea/.test(door));
  ok('the door claims no booking', !/You're booked|confirmation is on its way/i.test(door));
  ok('a preview reads the catalogue, not the server', /isPreview\(\) \? 'generated'/.test(read('assets', 'js', 'data', 'providers.js')));
  ok('the strip is in the header on every page', read('assets', 'js', 'ui', 'header.js').includes('${previewStripHTML()}<header'));
}

g('surface rules (DESIGN.md)');
{
  const files = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.js')) files.push(p); } })(path.join(ROOT, 'assets', 'js'));
  const code = (src) => src.split('\n').filter((l) => !/^\s*(\/\*|\*|\/\/)/.test(l)).join('\n');
  const dotted = files.filter((p) => code(fs.readFileSync(p, 'utf8')).includes('\u00b7')).map((p) => path.relative(ROOT, p));
  eq('no dot separators in anything the traveller reads', dotted.join(', '), '');
  const all = files.map((p) => fs.readFileSync(p, 'utf8')).join('\n');
  ok('the catalogue shows no scarcity (its counts are seeded)', !/!hotel\.live && left <=/.test(all) && !/\$\{left <= 4 \?/.test(all) && !/only \$\{fa\.left\} left/.test(all));
  ok('no photograph behind the search', !/class="hero-bg" style="background-image/.test(all) && !/hero-bg sky/.test(all));
  ok('no payment network on the card we drew', !/#eb001b/i.test(read('assets', 'js', 'core', 'img.js')));
  const css = read('assets', 'css', 'tokens.css');
  ok('the page is paper', /--bg:\s+#faf9f5/.test(css) && /background: var\(--bg\)/.test(css));
  ok('the dark panel is one colour', /--grad-brand: linear-gradient\(var\(--navy\), var\(--navy\)\)/.test(css));
}

g('the nine product icons are fixed');
{
  const icons = read('assets', 'js', 'core', 'icons.js').split('\n');
  const from = icons.findIndex((l) => l.startsWith("const B1 = '#1668e3'"));
  const to = icons.findIndex((l, i) => i > from && l.startsWith('export function tabIcon('));
  const end = icons.findIndex((l, i) => i > to && l === '}');
  const block = icons.slice(from, end + 1).join('\n') + '\n';
  eq('their art, palette and frame hash to what the founder approved', crypto.createHash('sha256').update(block).digest('hex'), '300776eb8999cad580b3f0118c9dec9c52ddce8b2bc02a483e96bd966b8fb7dd');
  const pages = read('assets', 'css', 'pages.css');
  ok('and they are drawn at the same size', pages.includes('.sw-tab svg { width: 30px; height: 30px; }'));
  ok('with the same shadow', read('assets', 'css', 'components.css').includes('.duo-icon { filter: var(--sh-icon); }') && read('assets', 'css', 'tokens.css').includes('--sh-icon: drop-shadow(0 1px 1px rgba(10, 47, 110, .25)) drop-shadow(0 2px 4px rgba(10, 47, 110, .12));'));
}

console.log(`\n${pass} passed${fail ? `, ${fail} FAILED` : ''}`);
if (fail) process.exit(1);
