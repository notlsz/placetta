/* Pull List inside Placetta: placetta.com/pull-list/ (December 2026). A California store drops in its item file, or an
   online store types its address, and it sees every product whose last label lists one of the four food additives the state bans from January 1, 2027 (Health and
   Safety Code 109025). The check is free; the full list for one store is $99, paid on Stripe's page.

   pull-list/ is the finished shop, built in notlsz/giftbox on the branch pull-list (its README has the whole flow). To
   change it, change it there, run `python3 site/make.py out/pull-list --at /pull-list/ --api <the function's address>`
   and copy the result here. It fits this site's rules as it is: script and styles are files beside the page, the fonts are
   its own, no code of ours runs on a visit, and a store's list never leaves the store's device.

     its payment server     the Edge Function pull-list on Supabase: opens Stripe's page, and says whether one was paid
     its camera             to scan a shelf (vercel.json's /pull-list/ rule; /run and the app may ask for one too, to count a door)
     its reach              the only pages here whose browser may read other sites (connect-src https:), so a visitor can type
                            an online store's address and have its public catalog checked. It goes from that store straight to
                            the visitor's browser; nothing passes through Placetta. The same rule, in vercel.json
     its sitemap            pull-list/sitemap.xml, added to the built sitemap index here, since its pages aren't in site/

   `npm run build` runs this right after Vite. Usage: node scripts/pull-list-site.mjs [outDir = dist/pull-list] */
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"; // readdirSync({ recursive }) needs Node 20
import { join, resolve } from "node:path";

const root = new URL("..", import.meta.url).pathname, from = join(root, "pull-list"), out = resolve(process.argv[2] || join(root, "dist", "pull-list"));
cpSync(from, out, { recursive: true });
for (const f of readdirSync(from, { recursive: true }).map(String).filter((f) => f.endsWith(".html"))) {
  const h = readFileSync(join(out, f), "utf8"); // the site's CSP runs scripts from files only, so an inline one would silently do nothing
  if (/<script(?![^>]*\bsrc=)(?![^>]*json)[^>]*>\s*\S/i.test(h) || /<[a-z][^>]*\son[a-z]+\s*=/i.test(h)) throw new Error(`pull-list/${f}: an inline script, which the site's CSP blocks`);
}
const index = join(out, "..", "sitemap.xml"), mine = "https://www.placetta.com/pull-list/sitemap.xml";
if (existsSync(index)) {
  const x = readFileSync(index, "utf8"), day = /<lastmod>([^<]+)/.exec(readFileSync(join(from, "sitemap.xml"), "utf8"))[1];
  if (!x.includes(mine)) writeFileSync(index, x.replace("</sitemapindex>", `<sitemap><loc>${mine}</loc><lastmod>${day}</lastmod></sitemap>\n</sitemapindex>`));
}
console.log(`pull-list: ${out}`);
