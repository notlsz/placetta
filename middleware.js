// /app/region.json: the country and state the request comes from (Vercel's x-vercel-ip-country and
// x-vercel-ip-country-region), nothing finer. The app sends it to the database (note_my_region) for the recording rules
// (20261105090600_privacy_recording_age.sql): someone opening the app in California isn't recorded without their OK.
// Matched to /app/region.json only (2026-12-12): matching every page ran this function on ~94% of all requests and
// used up the Hobby plan's 4h of Fluid Active CPU, pausing the site. The apex-to-www redirect now lives in vercel.json.
export const config = { matcher: ["/app/region.json"] };

/** The country and state from Vercel's geolocation headers, checked to their shapes; null when absent. Exported for tests. */
export function regionOf(headers) {
  const c = String(headers.get("x-vercel-ip-country") ?? "").trim().toUpperCase();
  const r = String(headers.get("x-vercel-ip-country-region") ?? "").trim().toUpperCase();
  const country = /^[A-Z]{2}$/.test(c) ? c : null;
  const region = country && /^[A-Z0-9]{1,3}$/.test(r) ? r : null;
  return { country, region };
}

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === "/app/region.json") {
    return new Response(JSON.stringify(regionOf(request.headers)), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, private", "X-Content-Type-Options": "nosniff" },
    });
  }
}
