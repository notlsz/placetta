/**
 * build-standalone.mjs
 * Bundles the whole app into one self-contained .html file.
 *
 * The output contains a single CLASSIC <script> — no ES modules, no blob: or
 * data: URLs, no fetches. That matters because browsers restrict module
 * loading on file:// pages, and the point of this build is that you can
 * double-click the .html and have it work.
 *
 * Each module is wrapped in a factory and registered by path; imports become
 * calls into a tiny synchronous registry. The source is regular enough for
 * this to be exact: every import is `import { ... } from './rel.js'`, and the
 * only export forms are `export function`, `export async function` and
 * `export const`.
 *
 * Flags, for putting the build on a public static host:
 *   --preview            mark the page <html data-preview> (assets/js/core/preview.js):
 *                        sample listings labelled on every page, no /api calls,
 *                        no checkout. Also asks search engines not to index it.
 *   --host-name=NAME --host-href=URL
 *                        the site the preview sits inside; the strip links back to it.
 *   --live=URL           mark the page <html data-live="URL"> (assets/js/core/live.js): a build
 *                        that really books, with the server at that address behind it. Its entry
 *                        is js/live/main.js, and only what that reaches is bundled, so none of the
 *                        generated hotels, prices or reviews is in the file. Not with --preview.
 *   --split              write the script and the styles beside the page as app.js and
 *                        app.css instead of inlining them, for hosts whose
 *                        Content-Security-Policy refuses inline script.
 *   --no-webfonts        leave out the Google Fonts links (same hosts); the type
 *                        falls back along the stacks in tokens.css.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const JS_DIR = path.join(ROOT, 'assets', 'js');
const ARGS = process.argv.slice(2);
const FLAG = (name) => ARGS.includes(`--${name}`);
const OPT = (name) => (ARGS.find((a) => a.startsWith(`--${name}=`)) || '').slice(name.length + 3);
const OUT = ARGS.find((a) => !a.startsWith('--')) || path.join(ROOT, '..', 'trip-by-tor-standalone.html');
const PREVIEW = FLAG('preview');
const LIVE = OPT('live');
if (LIVE && PREVIEW) throw new Error('--live and --preview are two different builds');
if (LIVE && !/^https?:\/\//.test(LIVE)) throw new Error('--live wants the address of the server behind it');
const ENTRY = LIVE ? 'live/main.js' : 'main.js';
const SPLIT = FLAG('split');
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const HTML_ATTRS = [
  'lang="en"',
  PREVIEW ? 'data-preview' : '',
  LIVE ? `data-live="${attr(LIVE)}"` : '',
  (PREVIEW || LIVE) && OPT('host-name') && OPT('host-href') ? `data-host-name="${attr(OPT('host-name'))}" data-host-href="${attr(OPT('host-href'))}"` : '',
].filter(Boolean).join(' ');
const FONTS = FLAG('no-webfonts') ? '' : `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500;8..60,600&display=swap" rel="stylesheet" />`;

/* ------------------------------------------------------------- collect */
function walk(dir, base = '') {
  const out = {};
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) Object.assign(out, walk(path.join(dir, entry.name), rel));
    else if (entry.name.endsWith('.js')) out[rel] = fs.readFileSync(path.join(dir, entry.name), 'utf8');
  }
  return out;
}

const modules = walk(JS_DIR);
const css = ['tokens.css', 'components.css', 'pages.css', ...(LIVE ? ['live.css'] : [])]
  .map((f) => fs.readFileSync(path.join(ROOT, 'assets', 'css', f), 'utf8'))
  .join('\n\n');

/* ------------------------------------------------------------- resolve */
function resolveSpec(from, spec) {
  const parts = from.split('/').slice(0, -1);
  for (const p of spec.split('/')) {
    if (p === '.' || p === '') continue;
    else if (p === '..') parts.pop();
    else parts.push(p);
  }
  return parts.join('/');
}

/* ----------------------------------------------------------- transform */
const IMPORT_RE = /^import\s*\{([\s\S]*?)\}\s*from\s*['"]([^'"]+)['"];?[ \t]*$/gm;

let importCount = 0;

function transform(file, src) {
  const exported = new Set();

  // import { a, b as c } from './x.js'  ->  const { a, b: c } = __req('x.js');
  let code = src.replace(IMPORT_RE, (_m, names, spec) => {
    const dep = resolveSpec(file, spec);
    if (!(dep in modules)) throw new Error(`Unresolved import "${spec}" in ${file} -> ${dep}`);
    importCount++;
    const bindings = names
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean)
      .map((n) => {
        const m = n.match(/^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/);
        return m ? `${m[1]}: ${m[2]}` : n;
      })
      .join(', ');
    return `const { ${bindings} } = __req(${JSON.stringify(dep)});`;
  });

  // strip the export keyword, remembering what each module exposes
  code = code.replace(/^export\s+async\s+function\s+([A-Za-z_$][\w$]*)/gm, (_m, n) => {
    exported.add(n); return `async function ${n}`;
  });
  code = code.replace(/^export\s+function\s+([A-Za-z_$][\w$]*)/gm, (_m, n) => {
    exported.add(n); return `function ${n}`;
  });
  code = code.replace(/^export\s+const\s+([A-Za-z_$][\w$]*)/gm, (_m, n) => {
    exported.add(n); return `const ${n}`;
  });

  const leftover = code.match(/^(import|export)\b.*$/m);
  if (leftover) throw new Error(`Untransformed module syntax in ${file}: ${leftover[0].slice(0, 90)}`);

  const returns = [...exported].map((n) => `${n}: ${n}`).join(', ');
  return `__def(${JSON.stringify(file)}, function (__req) {\n${code}\nreturn { ${returns} };\n});`;
}

if (!(ENTRY in modules)) throw new Error(`${ENTRY} is missing`);

/* What the entry reaches. The sample build keeps every module but the live ones. */
function reached(from) {
  const seen = new Set(), todo = [from];
  while (todo.length) {
    const file = todo.pop();
    if (seen.has(file)) continue;
    if (!(file in modules)) throw new Error(`Unresolved import -> ${file}`);
    seen.add(file);
    for (const [, , spec] of modules[file].matchAll(IMPORT_RE)) todo.push(resolveSpec(file, spec));
  }
  return seen;
}
const wanted = LIVE ? reached(ENTRY) : new Set(Object.keys(modules).filter((f) => !f.startsWith('live/')));
const bundled = Object.entries(modules)
  .filter(([file]) => wanted.has(file))
  .map(([file, src]) => transform(file, src))
  .join('\n\n');

/* ---------------------------------------------------------------- emit */
const runtime = `
(function () {
  var __factories = {};
  var __cache = {};
  function __def(name, factory) { __factories[name] = factory; }
  function __req(name) {
    if (Object.prototype.hasOwnProperty.call(__cache, name)) return __cache[name];
    var factory = __factories[name];
    if (!factory) throw new Error('Module not found: ' + name);
    var exports = {};
    __cache[name] = exports;              // seeded first so cycles resolve
    var produced = factory(__req) || {};
    for (var k in produced) if (Object.prototype.hasOwnProperty.call(produced, k)) exports[k] = produced[k];
    return exports;
  }

${bundled}

  try {
    __req(${JSON.stringify(ENTRY)});
  } catch (err) {
    var el = document.getElementById('main');
    if (el) {
      el.innerHTML = '<div style="padding:60px;text-align:center;font-family:system-ui,sans-serif">' +
        '<h2>Could not start the app</h2><p style="color:#666">' +
        String((err && err.message) || err).replace(/</g, '&lt;') + '</p></div>';
    }
    throw err;
  }
})();`;

const html = `<!DOCTYPE html>
<html ${HTML_ATTRS}>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>Trip by Tor | Hotels, Flights, Cars, Packages &amp; Things to do</title>
<meta name="description" content="Trip by Tor — the one place you go to go places. Book hotels, flights, car rentals, vacation packages, activities and cruises." />
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23CBE4F9'/%3E%3Cpath d='M27.3 5.2 4.9 15.1l8.1 3.6z' fill='%23fff'/%3E%3Cpath d='M27.3 5.2 13 18.7l3.5 8.2z' fill='%23fff' fill-opacity='.62'/%3E%3C/svg%3E" />
${PREVIEW ? '<meta name="robots" content="noindex" />\n' : ''}${FONTS}
${SPLIT ? '<link rel="stylesheet" href="app.css" />' : `<style>\n${css}\n</style>`}
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <div id="header-root"></div>
  <main id="main" tabindex="-1"></main>
  <div id="footer-root"></div>

  <div id="modal-root" class="modal-root" hidden></div>
  <div id="toast-root" class="toast-root" aria-live="polite" aria-atomic="true"></div>
  <div id="pop-root" class="pop-root"></div>

  <noscript><p style="padding:40px;text-align:center;font-family:sans-serif">
    Trip by Tor is a JavaScript application. Please enable JavaScript to continue.</p></noscript>

  ${SPLIT ? '<script src="app.js"></script>' : `<script>${runtime.replace(/<\/script/gi, '<\\/script')}</script>`}
</body>
</html>
`;

fs.writeFileSync(OUT, html, 'utf8');
if (SPLIT) {
  fs.writeFileSync(path.join(path.dirname(OUT), 'app.js'), runtime, 'utf8');
  fs.writeFileSync(path.join(path.dirname(OUT), 'app.css'), css, 'utf8');
}
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(0);
console.log(`Bundled ${wanted.size} modules (${importCount} imports rewritten) -> ${path.resolve(OUT)} (${kb} KB)`);
