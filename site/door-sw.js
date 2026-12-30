/* The sign's page without a signal (site/d.html, src/site/door.ts). A back kitchen or a basement has none, and that is
   where the page is needed. After the first scan the phone keeps these files; from then on it asks the network first, so
   a correction reaches every shop, and falls back to its own copy at once without one, or after a second and a half on a
   bad one. It answers for the sign's own files and nothing else on the site. The shop's details are never in here: they
   are in the address, after the #. */
const KEPT = "placetta-door-3", SAID = "/say/phone-0a1ea7f1.mp3", MINE = ["/d", "/door.js", "/door.css", "/img/3d/who.webp", "/fonts/fonts.css", "/fonts/files/inter-latin-wght-normal.woff2", "/fonts/files/newsreader-latin-opsz-normal.woff2", SAID];
self.addEventListener("install", e => e.waitUntil(caches.open(KEPT).then(c => c.addAll(MINE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("placetta-door-") && k !== KEPT).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method === "GET" && u.origin === location.origin && MINE.includes(u.pathname)) e.respondWith(answer(e.request, u.pathname));
});
async function answer(req, path) {
  const c = await caches.open(KEPT), had = await c.match(path);
  if (had && path === SAID) return had;      // the voice: its name changes when it does
  const net = fetch(req).then(r => { if (r.ok && !r.redirected) c.put(path, r.clone()); return r; });
  if (!had) return net;
  return Promise.race([net.then(r => (r.ok ? r : had), () => had), new Promise(ok => setTimeout(() => ok(had), 1500))]);
}
