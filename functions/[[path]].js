// Cloudflare Pages function. Runs only on the paths in dist/_routes.json (scripts/cloudflare-pages.mjs); every other
// page is a static file. It does what Vercel did with middleware.js and vercel.json's rewrites:
//   /app/region.json   the visitor's country and state (Cloudflare's request.cf), nothing finer
//   Supabase routes    passed through to the Supabase functions, streaming
//   /mcp in a browser  the page about assistants
//   /app/*, /help/*    the file if it exists, else the app's or the help center's page
import { PROXIES, COMMON_HEADERS, APP_CSP, SITE_CSP } from "./_generated.js";
import { regionOf } from "../middleware.js";

// Vercel pattern ("/mcp/:path*", "/proof") to a matcher returning the destination, or null
const routes = PROXIES.map(([src, dst]) => {
  const m = src.match(/^(.*?)\/:([A-Za-z]\w*)\*$/);
  if (m) return (p) => (p === m[1] ? dst.replace(/\/:[A-Za-z]\w*\*$/, "") : p.startsWith(m[1] + "/") ? dst.replace(`:${m[2]}*`, p.slice(m[1].length + 1)) : null);
  return (p) => (p === src ? dst : null);
});

const withHeaders = (res, extra) => {
  const r = new Response(res.body, res);
  for (const [k, val] of Object.entries({ ...COMMON_HEADERS, ...extra })) r.headers.set(k, val);
  return r;
};

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/app/region.json") {
    const cf = request.cf ?? {};
    const h = new Headers({ "x-vercel-ip-country": cf.country ?? "", "x-vercel-ip-country-region": cf.regionCode ?? "" });
    return new Response(JSON.stringify(regionOf(h)), {
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, private", "X-Content-Type-Options": "nosniff" },
    });
  }

  if (path === "/mcp" && (request.headers.get("accept") ?? "").includes("text/html")) {
    return withHeaders(await env.ASSETS.fetch(new URL("/assistants", url)));
  }

  for (const route of routes) {
    const to = route(path);
    if (to) {
      const target = new URL(to);
      target.search = url.search;
      const init = { method: request.method, headers: request.headers, redirect: "manual" };
      if (!["GET", "HEAD"].includes(request.method)) init.body = request.body;
      const res = await fetch(new Request(target, init));
      return new Response(res.body, res);
    }
  }

  // Yandex's verification file, at its exact .html address (Pages would redirect it to the address without .html)
  if (/^\/yandex_[0-9a-f]+\.html$/.test(path)) {
    const file = await env.ASSETS.fetch(new URL(path.slice(0, -5), url));
    if (file.ok) return new Response(file.body, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
  }

  // Yandex's and Naver's verification files, at their exact .html address (Pages would redirect a .html address to the
  // address without it, and both search engines read the file only at the address they gave). Keep this: Yandex and
  // Naver recheck ownership from time to time.
  if (/^\/(yandex_[0-9a-f]+|naver[0-9a-f]+)\.html$/.test(path)) {
    const file = await env.ASSETS.fetch(new URL(path.slice(0, -5), url));
    if (file.ok) return new Response(file.body, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
  }

  const isApp = path.startsWith("/app/");
  const appHeaders = { "Content-Security-Policy": isApp ? APP_CSP : SITE_CSP };
  let res = await env.ASSETS.fetch(request);
  if (res.status === 404 && (isApp || path.startsWith("/help/"))) {
    res = await env.ASSETS.fetch(new URL(isApp ? "/app/" : "/help/", url));
  }
  if (path === "/app/") appHeaders["Cache-Control"] = "no-cache";
  return withHeaders(res, appHeaders);
}
