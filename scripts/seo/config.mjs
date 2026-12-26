/* The one place the site's public address and the company's identity live, for every canonical tag, sitemap URL,
   JSON-LD block, llms.txt and IndexNow ping (scripts/build-guides.mts and scripts/seo/build.mjs both read it).

   ORIGIN: www.placetta.com is Vercel's primary domain (the apex 308-redirects to it), so every indexed URL names www and
   none goes through a redirect. To make the apex primary: flip it in Vercel, change this one line to
   "https://placetta.com" (or set SITE_ORIGIN), run `npm run seo:all` and commit. npm run test:seo fails while any page
   still names the old host.

   Only facts already published on placetta.com go here (privacy.html and legal.js carry the legal name and address).
   SAME_AS lists the company's own profiles elsewhere, and only ones that exist: add each URL when the profile is live. */
export const ORIGIN = (process.env.SITE_ORIGIN || "https://www.placetta.com").replace(/\/$/, "");
export const HOST = new URL(ORIGIN).host;

/* The address a page answers at, without ".html". Cloudflare Pages (the host since 2026-12-12) answers /about.html with a
   308 to /about, and /x/index.html with one to /x/; vercel.json's cleanUrls does the same on Vercel. A canonical, an
   hreflang, an og:url or a sitemap entry that names the .html address points at a redirect, and Google reads that as
   two signals that disagree: it keeps whichever it likes and drops hreflang that doesn't land (docs/LESSONS.md,
   2026-12-18). So every absolute address on the site names the page itself. The links inside a page keep their .html:
   each is one hop for a click, and the local servers the tests run serve files by name. */
export const prettyPath = p => p.replace(/\/index\.html(?=$|[#?])/, "/").replace(/\.html(?=$|[#?])/, "");
const SAME_HTML = new RegExp(`${ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(/[^"'<>\\s()#?&]*?)\\.html(?=[#?"'<>\\s)\\]&,;:.]|$)`, "gm");
/** Every address on the origin in a page, sitemap, feed or text file, as the page answers at it (a .gov page's .html
 *  is someone else's address and stays as it is). */
export const prettyUrls = s => s.replace(SAME_HTML, (_, p) => ORIGIN + (p === "/index" || p.endsWith("/index") ? p.slice(0, -5) : p));

export const SAME_AS = [
  "https://www.producthunt.com/products/placetta",
  "https://www.g2.com/products/placetta/reviews",
  // "https://www.crunchbase.com/organization/…", "https://www.wikidata.org/wiki/Q…"
];

/* Search engine ownership tags. PLACEHOLDERS: paste the code each console gives (the content="" value only, from Google
   Search Console, Bing Webmaster Tools and Baidu Ziyuan) here or in the matching env var, then run npm run seo. An empty
   value writes no tag; never put a made-up token here. */
export const VERIFY = {
  google: process.env.GOOGLE_SITE_VERIFICATION || "",
  bing: process.env.BING_SITE_VERIFICATION || "",
  baidu: process.env.BAIDU_SITE_VERIFICATION || "",
};

/* Google Analytics 4 (the founder chose it, 2026-12-18). Empty writes nothing: no tag, no /ga.js, nothing loads from Google.
   Paste the property's measurement ID ("G-" and ten characters, from GA4: Admin, Data streams, the web stream) here or in
   GA4_MEASUREMENT_ID, then run npm run seo. Turning it on makes the privacy policy's "no third-party trackers or cookies"
   untrue, so the policy changes in the same push (legal/privacy.md). */
export const GA4_ID = process.env.GA4_MEASUREMENT_ID || "";
/* Microsoft Clarity (asked for 2026-12-19): heatmaps and session recordings, and AI-assistant referrals. Empty writes
   nothing. Paste the project ID (Clarity: Settings, Overview, the ten-character ID) here or in CLARITY_PROJECT_ID. It
   records sessions, so the privacy policy names it in the same push, and its "masking" setting stays on Strict. */
/* Before this is turned on: the home page's sign holds a visitor's own name and logo, and the page's word is that they stay on
   their machine. `data-clarity-mask` is on it (#sgN); watch one recording and see neither, or leave Clarity off that page. */
export const CLARITY_ID = process.env.CLARITY_PROJECT_ID || "";
/* Three more site analytics, each off until its ID is set (asked for 2026-12-19). Each sets the privacy policy's terms
   apart, so the policy names it in the same push. Baidu Tongji and Yandex Metrica set cookies; Ahrefs Web Analytics doesn't.
   Baidu Tongji (百度统计): the 32-character code after "hm.js?" in its install snippet. Shows Baidu's view of search visits.
   Yandex Metrica: the counter number. Shows Yandex visits; Webvisor (session recording) stays off.
   Ahrefs Web Analytics: the data-key from its install snippet. Cloudflare Web Analytics needs no ID here: turn it on in
   Cloudflare (Pages project, Metrics); the site's content policy already lets its beacon load. */
export const BAIDU_TONGJI_ID = process.env.BAIDU_TONGJI_ID || "";
export const YANDEX_METRICA_ID = process.env.YANDEX_METRICA_ID || "";
export const AHREFS_ANALYTICS_KEY = process.env.AHREFS_ANALYTICS_KEY || "";

export const ORG_ID = ORIGIN + "/#organization";
export const SITE_ID = ORIGIN + "/#website";
// the founder approved this wording on 2026-12-19 ("Put both live"): it sells what an owner gets, and every claim is on the site
export const DESCRIPTION = "Open your next store without the permit maze. Placetta finds every license your address needs, files the official forms on your OK and keeps them renewed.";
export const DESCRIPTION_ZH = "出海开店，不再被执照和许可困住。快哉按门店地址梳理每一项执照和许可，用您的资料填好政府官方表格，经您确认后提交，并持续续期。";

export function orgLd() {
  return {
    "@context": "https://schema.org", "@type": "Organization", "@id": ORG_ID,
    name: "Placetta", alternateName: "快哉", legalName: "Placetta Inc.", url: ORIGIN + "/",
    logo: { "@type": "ImageObject", url: ORIGIN + "/icon-512.png", width: 512, height: 512 },
    image: ORIGIN + "/icon-512.png",
    description: DESCRIPTION,
    email: "support@placetta.com",
    foundingDate: "2016",
    address: [
      { "@type": "PostalAddress", streetAddress: "1881 Page Mill Rd", addressLocality: "Palo Alto", addressRegion: "CA", postalCode: "94304", addressCountry: "US" },
      { "@type": "PostalAddress", streetAddress: "9 W 57th St, Fl 48", addressLocality: "New York", addressRegion: "NY", postalCode: "10019", addressCountry: "US" },
    ],
    contactPoint: [{ "@type": "ContactPoint", contactType: "customer support", email: "support@placetta.com", availableLanguage: ["English", "Chinese"] }],
    knowsLanguage: ["en", "zh-CN"],
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
  };
}

export function websiteLd(searchPath) {
  return {
    "@context": "https://schema.org", "@type": "WebSite", "@id": SITE_ID, name: "Placetta", alternateName: "快哉", url: ORIGIN + "/",
    inLanguage: ["en", "zh-CN"], publisher: { "@id": ORG_ID },
    ...(searchPath ? { potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: ORIGIN + searchPath + "{search_term_string}" }, "query-input": "required name=search_term_string" } } : {}),
  };
}

/* The guides hub has a search box that reads ?q= (scripts/guides.js), so the WebSite carries a SearchAction to it. */
export const SEARCH_PATH = "/guides/?q=";

/** JSON for a <script type="application/ld+json"> block: "<" escaped so no string can close the tag. */
export const ldJson = x => JSON.stringify(x).replace(/</g, "\\u003c");
export const ldTag = x => `<script type="application/ld+json">${ldJson(x)}</script>`;

/** Ownership meta tags for the codes that are set. */
export function verifyTags() {
  return [
    VERIFY.google && `<meta name="google-site-verification" content="${VERIFY.google}">`,
    VERIFY.bing && `<meta name="msvalidate.01" content="${VERIFY.bing}">`,
    VERIFY.baidu && `<meta name="baidu-site-verification" content="${VERIFY.baidu}">`,
  ].filter(Boolean).join("\n");
}

/* Baidu reads these on Chinese pages: no transcoding into its mobile proxy, one URL for desktop and phone. */
export const BAIDU_META = `<meta http-equiv="Cache-Control" content="no-transform">
<meta http-equiv="Cache-Control" content="no-siteapp">
<meta name="applicable-device" content="pc,mobile">`;
