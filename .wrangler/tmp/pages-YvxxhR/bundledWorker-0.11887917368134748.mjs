// _worker.js/index.js
var NAMES = /* @__PURE__ */ new Set(["agent", "deal", "fun", "hooks", "network", "oauth", "page", "people", "rate", "verify"]);
var index_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const name = /^\/api\/([a-z]+)\/?$/.exec(url.pathname)?.[1];
    if (!name) return env.ASSETS.fetch(request);
    if (!NAMES.has(name)) return Response.json({ error: "not_found" }, { status: 404 });
    const own = globalThis.TOR_ENV ??= {};
    for (const k in env) if (k.startsWith("TOR_") && typeof env[k] === "string") own[k.slice(4)] = env[k];
    try {
      return await (await import("./api.js")).handle(name, request, ctx);
    } catch (e) {
      console.error(name, e?.message);
      return Response.json({ error: "unavailable" }, { status: 503 });
    }
  }
};
export {
  index_default as default
};
//# sourceMappingURL=bundledWorker-0.11887917368134748.mjs.map
