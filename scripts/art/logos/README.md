# The companies on the walls

`site/logos/companies.svg` is one file with one `<symbol>` for each company on the walls of /customers and /partners. The page
asks for it once, when a wall comes near, and draws each mark in its own ink, or in the company's colour when it is pointed at
or its kind is picked. `scripts/seo/companies.mjs` is the list, the walls' markup and their style.

To add a company, or change its mark:

1. Get its current file: the company's own brand page first; if this machine can't reach it, a collection kept up to date
   (simple-icons, @lobehub/icons-static-svg, @thesvg/icons, pheralb/svgl, gilbarbara/logos) or a repository of its own.
2. In a scratch folder: `npm i paper-jsdom@0.12.18 svgpath svgo`, then
   `NODE_PATH=<that folder>/node_modules CHROMIUM_PATH=<chrome> node scripts/art/logos/ink.cjs <id> <file.svg>`.
3. Put the row it prints into `COMPANIES`, with the name, the kind (`ai`, `software`, `shops`, `telecom`, `banks`) and the colour.
4. Add its row to docs/BRAND-LOGOS.md ("The wall of companies"), then `npm run seo`, `npm run test:logos`, `npm run test:seo`.
5. Look at both walls at 390, 768 and 1440. Keep the count such that eight, six and three to a row all come out full with the
   reader's own place at the end (two places on a laptop, a row of its own below that): 78 does; the test says when it doesn't.

What the walls say is a fact about us, not about them: "Built for companies like these". A company that has signed goes on the
walls that say so (`PT_WITH` in scripts/seo/build.mjs, `WHO` in scripts/seo/company.mjs), with the date and who said it.
