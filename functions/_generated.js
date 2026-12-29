// Written by scripts/cloudflare-pages.mjs from vercel.json. Do not edit.
export const PROXIES = [
  [
    "/i18n-api",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/i18n"
  ],
  [
    "/mcp",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/mcp"
  ],
  [
    "/mcp/:path*",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/mcp/:path*"
  ],
  [
    "/.well-known/oauth-protected-resource",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/mcp/.well-known/oauth-protected-resource"
  ],
  [
    "/.well-known/oauth-protected-resource/mcp",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/mcp/.well-known/oauth-protected-resource"
  ],
  [
    "/.well-known/oauth-protected-resource/mcp/chatgpt",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/mcp/chatgpt/.well-known/oauth-protected-resource"
  ],
  [
    "/.well-known/oauth-authorization-server",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/mcp/.well-known/oauth-authorization-server"
  ],
  [
    "/.well-known/oauth-authorization-server/mcp",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/mcp/.well-known/oauth-authorization-server"
  ],
  [
    "/.well-known/openid-configuration/mcp",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/mcp/.well-known/openid-configuration"
  ],
  [
    "/calendar-feed",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/calendar-feed"
  ],
  [
    "/chat-events",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/chat-events"
  ],
  [
    "/chat-events/:path*",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/chat-events/:path*"
  ],
  [
    "/proof",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/proof"
  ],
  [
    "/opening-orders/go",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/opening-orders"
  ],
  [
    "/scim/:path*",
    "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/scim/:path*"
  ]
];
export const COMMON_HEADERS = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "microphone=(self), camera=(), geolocation=(), payment=(self \"https://js.stripe.com\")",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups"
};
export const APP_CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com https://cdn.plaid.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https://upload.wikimedia.org https://thumb.wikimedia.org https://imagery.nationalmap.gov; media-src 'self' data: blob:; connect-src 'self' https://en.wikipedia.org https://esquxzcfsylffuijvzec.supabase.co wss://esquxzcfsylffuijvzec.supabase.co https://production.plaid.com https://sandbox.plaid.com https://huggingface.co https://*.hf.co; worker-src 'self' blob:; frame-src https://challenges.cloudflare.com https://cdn.plaid.com https://*.steel.dev https://*.browserbase.com https://placetta-filer.onrender.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";
export const APP_HEADERS = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com https://cdn.plaid.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https://upload.wikimedia.org https://thumb.wikimedia.org https://imagery.nationalmap.gov; media-src 'self' data: blob:; connect-src 'self' https://en.wikipedia.org https://esquxzcfsylffuijvzec.supabase.co wss://esquxzcfsylffuijvzec.supabase.co https://production.plaid.com https://sandbox.plaid.com https://huggingface.co https://*.hf.co; worker-src 'self' blob:; frame-src https://challenges.cloudflare.com https://cdn.plaid.com https://*.steel.dev https://*.browserbase.com https://placetta-filer.onrender.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests"
};
export const SITE_CSP = "default-src 'self'; script-src 'self' 'inline-speculation-rules' https://js.stripe.com https://*.js.stripe.com https://www.googletagmanager.com https://www.clarity.ms https://scripts.clarity.ms https://hm.baidu.com https://mc.yandex.ru https://analytics.ahrefs.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://*.clarity.ms https://c.bing.com https://hm.baidu.com https://mc.yandex.ru https://mc.yandex.com; media-src 'self' blob:; connect-src 'self' https://api.stripe.com https://esquxzcfsylffuijvzec.supabase.co https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.clarity.ms https://hm.baidu.com https://mc.yandex.ru https://mc.yandex.com https://analytics.ahrefs.com https://cloudflareinsights.com; frame-src https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";
