// npm run test:links: every link on the built site names the page itself (scripts/clean-links.mjs; docs/LESSONS.md, 2026-12-23)
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os"; import { dirname, join } from "node:path";
import { cleanLinks, linker, movedIn, SECTIONS } from "./clean-links.mjs";
let bad = 0; const is = (n, a, b) => { const ok = a === b; if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"}  ${n}${ok ? "" : `: ${a}, not ${b}`}`); };
const files = new Set(["/index.html", "/pricing.html", "/visas.html", "/sponsor.html", "/zh.html", "/zh-hant.html", "/zh/pricing.html", "/zh-hant/pricing.html", "/zh/only.html", "/guides/index.html", "/guides/austin/index.html", "/guides/austin/bakery.html",
  "/guides/zh/austin/bakery.html", "/guides/zh-hant/austin/bakery.html", "/guides/forms/new.html", "/help/index.html", "/help/team/invite/index.html", "/media/a.pdf"]);
const l = linker(files, movedIn({ redirects: [{ source: "/guides/forms/old.html", destination: "/guides/forms/new.html" }, { source: "/(.*)", has: [], destination: "/x" }] })), at = "/guides/zh/austin/bakery";
is("a page's file", l("/pricing.html", "/"), "/pricing"); is("beside the page", l("bakery.html#fees", "/guides/austin/"), "/guides/austin/bakery#fees");
is("a folder's file", l("/guides/index.html", "/"), "/guides/"); is("a folder without its slash", l("/help/team/invite", "/help/"), "/help/team/invite/");
is("home", l("/index.html", "/pricing"), "/"); is("already right", l("/pricing", "/"), "/pricing"); is("moved for good", l("/guides/forms/old.html", "/"), "/guides/forms/new");
is("our own full address", l("https://www.placetta.com/pricing.html", "/"), "https://www.placetta.com/pricing"); is("another site", l("https://sba.gov/a.html", "/"), "https://sba.gov/a.html");
is("an email", l("mailto:a@b.co?subject=x.html", "/"), "mailto:a@b.co?subject=x.html"); is("the app", l("/app/settings.html", "/"), "/app/settings.html"); is("a file", l("/media/a.pdf", "/"), "/media/a.pdf"); is("nothing there", l("/nope.html", "/"), "/nope.html");
is("a menu link to a home section", l("/faq", "/pricing"), "/#faq"); { const home = readFileSync(new URL("../site/index.html", import.meta.url), "utf8"); for (const [p, id] of Object.entries(SECTIONS)) is(`${p} is on the home page`, home.includes(`id="${id}"`), true); }
is("a query a page reads stays", l("/sponsor.html?lang=zh", "/"), "/sponsor?lang=zh"); is("a trip goes after the #", l("/visas.html?to=al&amp;from=cn", "/"), "/visas#to=al&amp;from=cn");
is("简体 on its own page", l("?script=hans", at), "#script=hans"); is("繁體 goes to the page published in it", l("?script=hant", at), "/guides/zh-hant/austin/bakery#script=hant");
is("简体 from there comes back", l("/guides/zh/austin/bakery.html?script=hans", "/guides/zh-hant/austin/bakery", true), "/guides/zh/austin/bakery#script=hans");
is("a Traditional page links Traditional", l("/zh/pricing.html", "/zh-hant", true), "/zh-hant/pricing"); is("where there is one", l("/zh/only.html", "/zh-hant", true), "/zh/only");
const D = mkdtempSync(join(tmpdir(), "links-")), put = (f, s) => { mkdirSync(dirname(join(D, f)), { recursive: true }); writeFileSync(join(D, f), s); };
put("pricing.html", "x"); put("guides/a/b.html", "x"); put("landing.js", 'x=`<a href="/guides/${c}/b.html" data-x>`;y="<a href=\\"pricing.html\\" data-legal=\\"pricing.html\\">";z="https://gov/a.html";w=`<a href="/guides/${i ? "zh/" : ""}${r[0]}/${r[1]}.html" data-k>`');
put("index.html", '<html lang="en"><a class="q" href="/pricing.html" data-legal="pricing.html">P</a><script>var s=\'<a href="/pricing.html">\'</script><noscript><a href="/pricing.html">P</a></noscript>'); cleanLinks(D, {});
is("the page and what it shows without scripts, and not its script", readFileSync(join(D, "index.html"), "utf8"), '<html lang="en"><a class="q" href="/pricing" data-legal="pricing">P</a><script>var s=\'<a href="/pricing.html">\'</script><noscript><a href="/pricing">P</a></noscript>');
is("links a script writes", readFileSync(join(D, "landing.js"), "utf8"), 'x=`<a href="/guides/${c}/b" data-x>`;y="<a href=\\"pricing\\" data-legal=\\"pricing\\">";z="https://gov/a.html";w=`<a href="/guides/${i ? "zh/" : ""}${r[0]}/${r[1]}" data-k>`');
rmSync(D, { recursive: true }); const cfg = readFileSync(new URL("../vite.config.ts", import.meta.url), "utf8"); is("the build runs it last", /fastSite\("dist"\); cleanLinks\("dist"\); \}/.test(cfg), true);
console.log(bad ? `${bad} failed` : "every link names the page itself"); process.exit(bad ? 1 : 0);
