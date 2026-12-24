// Serves the shop you're walking around in, out of your own browser. Its files came with your secret link and were never put anywhere public.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || !u.pathname.startsWith("/in/")) return;
  e.respondWith((async () => { const c = await caches.open("in"), p = u.pathname.endsWith("/") ? u.pathname + "index.html" : u.pathname; return (await c.match(p)) ?? (await c.match(p + ".html")) ?? new Response("Not in this shop", { status: 404 }); })());
});
