/* A photo of any city, for the Stores map's city card (the founder, Dec 19: "add photos for different cities too, high
   resolution ones", then "use free copyright free photos online" and "dont add credits"). From Wikipedia's article on
   the city: its lead picture, only when the file on Wikimedia Commons is in the public domain or under CC0, the two
   that ask for no credit, so the card shows none. A photo under CC BY or CC BY-SA would need its author named under it:
   those are passed over, and the city has no photo. No photo is better than a wrong one: the article found must be
   named for the city, and a drawing, a map or a flag (anything that isn't a photograph) is passed over.

   Two calls, both to en.wikipedia.org (the app's connect-src allows it; the picture comes from thumb.wikimedia.org or
   upload.wikimedia.org, which img-src allows), made only when a city's card opens, and kept for the visit. The person's browser makes them,
   so Wikipedia sees that someone looked at that city; no account and nothing of the business goes with it. Where
   Wikipedia can't be reached (in mainland China, for one), the card simply has no photo. */

export type CityPhoto = { src: string; srcSet: string; width: number; height: number; page: string; file: string; artist: string; license: string; licenseUrl?: string };

const API = "https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&";
const cache = new Map<string, Promise<CityPhoto | null>>();
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/g, " ").trim();
const text = (html?: string) => (html ?? "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

async function get(url: string, signal?: AbortSignal): Promise<unknown> {
  const r = await fetch(url, { signal, headers: { "Api-User-Agent": "Placetta/1.0 (https://placetta.com; city photos on the Stores map)" } });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

/** The photo for "Chengdu" in China (in "Sichuan"), or null. */
export function cityPhoto(city: string, country: string, region?: string): Promise<CityPhoto | null> {
  const key = `${city}|${region ?? ""}|${country}`;
  if (!cache.has(key)) cache.set(key, find(city, country, region).catch(() => { cache.delete(key); return null; }));
  return cache.get(key)!;
}

async function find(city: string, country: string, region?: string): Promise<CityPhoto | null> {
  const ac = typeof AbortController !== "undefined" ? new AbortController() : undefined;
  const stop = setTimeout(() => ac?.abort(), 8000);
  try {
    // 1. the city's article and its lead picture, free files only
    const q = [city, region, country].filter(Boolean).join(" ");
    const s = await get(API + new URLSearchParams({ action: "query", generator: "search", gsrsearch: q, gsrlimit: "3", gsrnamespace: "0", prop: "pageimages|info", inprop: "url", piprop: "name", pilicense: "free" }), ac?.signal) as
      { query?: { pages?: { title: string; index?: number; pageimage?: string; fullurl?: string }[] } };
    const want = plain(city);
    const page = (s.query?.pages ?? []).sort((a, b) => (a.index ?? 9) - (b.index ?? 9))
      // the article is about this city: its title begins with the city's name ("Chengdu", "Austin, Texas", "Lyon")
      .find(p => p.pageimage && plain(p.title).startsWith(want));
    if (!page?.pageimage || !/\.(jpe?g|webp|png)$/i.test(page.pageimage)) return null;
    // 2. the file itself: a rendering about 960 pixels wide and its sharper ones for high-density screens (Wikimedia
    //    serves standard widths only, from thumb.wikimedia.org), who made it, and its license
    const f = await get(API + new URLSearchParams({ action: "query", titles: `File:${page.pageimage}`, prop: "imageinfo", iiprop: "url|extmetadata|mime|size", iiurlwidth: "960", iiextmetadatafilter: "Artist|Credit|LicenseShortName|LicenseUrl|Categories" }), ac?.signal) as
      { query?: { pages?: { imagerepository?: string; imageinfo?: { thumburl?: string; thumbwidth?: number; thumbheight?: number; responsiveUrls?: Record<string, string>; descriptionurl?: string; mime?: string; extmetadata?: Record<string, { value?: string }> }[] }[] } };
    const p = f.query?.pages?.[0], ii = p?.imageinfo?.[0], m = ii?.extmetadata ?? {};
    if (!ii?.thumburl || p?.imagerepository !== "shared" || !/^image\/(jpeg|webp|png)$/.test(ii.mime ?? "")) return null;
    const license = text(m.LicenseShortName?.value);
    // free of copyright: the public domain or CC0, which ask for no credit; anything else isn't shown
    if (!/^(public domain|pd\b|pd-|cc0|cc-zero)/i.test(license)) return null;
    if (/\b(maps?|flags?|coats? of arms|logos?|diagrams?|seals?)\b/i.test(text(m.Categories?.value).replace(/\|/g, " ")) && !/photograph/i.test(text(m.Categories?.value))) return null;
    const artist = text(m.Artist?.value) || text(m.Credit?.value) || "Unknown author";
    const r = ii.responsiveUrls ?? {};
    return {
      src: ii.thumburl, srcSet: [`${ii.thumburl} 1x`, r["1.5"] && `${r["1.5"]} 1.5x`, r["2"] && `${r["2"]} 2x`].filter(Boolean).join(", "),
      width: ii.thumbwidth ?? 960, height: ii.thumbheight ?? 540,
      page: page.fullurl ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title)}`, file: ii.descriptionurl ?? "",
      artist: artist.length > 60 ? artist.slice(0, 57) + "..." : artist, license, licenseUrl: text(m.LicenseUrl?.value) || undefined,
    };
  } finally { clearTimeout(stop); }
}
