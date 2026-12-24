// Serves /api only (_routes.json); every other path is a file. Settings are passed on by name: TOR_X becomes X, and
// nothing else on this host is readable by Tor's code. If the runtime can't load the handlers, the page gets a plain
// "unavailable" answer it already knows how to show.
const NAMES = new Set(["agent", "deal", "fun", "hooks", "network", "oauth", "page", "people", "rate", "verify"]);
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const name = /^\/api\/([a-z]+)\/?$/.exec(url.pathname)?.[1];
    if (!name) return env.ASSETS.fetch(request);
    if (!NAMES.has(name)) return Response.json({ error: "not_found" }, { status: 404 });
    const own = (globalThis.TOR_ENV ??= {});
    for (const k in env) if (k.startsWith("TOR_") && typeof env[k] === "string") own[k.slice(4)] = env[k];
    try { return await (await import("./api.js")).handle(name, request, ctx); }
    catch (e) { console.error(name, e?.message); return Response.json({ error: "unavailable" }, { status: 503 }); }
  },
};
