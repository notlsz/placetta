// Serves the finished files, and lets search engines list the pages (branch addresses are hidden from them by default).
export default { async fetch(req, env) {
  const r = await env.ASSETS.fetch(req), h = new Headers(r.headers); if (/html|xml|plain/.test(h.get("content-type") ?? "")) h.set("X-Robots-Tag", new URL(req.url).search ? "noindex" : "all");
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
} };
