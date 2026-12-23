#!/usr/bin/env node
/* The facts read by hand (src/world/facts.json), looked for again on their pages.
     node --experimental-strip-types scripts/world-facts.mjs            every fact; exits 1 when one has gone
     node --experimental-strip-types scripts/world-facts.mjs GH KR      these countries
   The table world_facts looks after itself: the researcher (supabase/functions/research) reads each page again every two
   weeks and drops a sentence that has left it. This is for the file the app carries, before it is changed or shipped.
   One plain request a page, two at a time a site, robots.txt respected (supabase/functions/_shared/web). A PDF needs
   unpdf (a dev dependency). Behind a proxy: NODE_USE_ENV_PROXY=1 and NODE_EXTRA_CA_CERTS. */
import { lookup } from "node:dns/promises";
import { readFileSync } from "node:fs";
import { getDocumentProxy } from "unpdf";
import { pdfLines, Reader } from "../supabase/functions/_shared/web/open.ts";
import { quoteOn } from "../supabase/functions/_shared/web/read.ts";
import { privateIp } from "../supabase/functions/_shared/public_host.ts";
import { numbersStand } from "../supabase/functions/research/logic.ts";

const only = new Set(process.argv.slice(2)), rows = JSON.parse(readFileSync(new URL("../src/world/facts.json", import.meta.url), "utf8")).filter(r => !only.size || only.has(r[0]));
const net = {
  fetch,
  // behind a proxy this machine may have no names of its own to look up: the proxy decides then
  guard: async h => { if (process.env.HTTPS_PROXY) return "ok"; try { return (await lookup(h, { all: true })).some(a => privateIp(a.address)) ? "private" : "ok"; } catch { return "unreachable"; } },
  async pdf(b) { const d = await getDocumentProxy(b), out = []; for (let i = 1; i <= Math.min(d.numPages, 80); i++) { const c = await (await d.getPage(i)).getTextContent(); out.push(pdfLines(c.items.filter(x => typeof x.str === "string").map(x => ({ str: x.str, x: x.transform[4], y: x.transform[5], w: x.width, h: x.height || Math.abs(x.transform[3]) })))); } return { text: out.join("\n"), pages: d.numPages }; },
};
const by = new Map(); for (const r of rows) by.set(r[5], [...(by.get(r[5]) ?? []), r]);
const r = new Reader(net, { perSite: 2, ms: 25_000 }), urls = [...by.keys()], gone = [], unread = [], wrong = []; let at = 0, stood = 0;
for (const x of rows) if (!numbersStand(x[2], x[4]) || !numbersStand(x[3], x[4])) wrong.push(x);
await Promise.all(Array.from({ length: 6 }, async () => { while (at < urls.length) { const u = urls[at++], p = await r.open(u).catch(e => ({ status: String(e).slice(0, 60) })), text = p.doc ? `${p.doc.text}\n${p.doc.folded ?? ""}` : "";
  for (const x of by.get(u)) if (p.status !== "ok" || text.length < 80) unread.push([x, `${p.status}${p.http ? " " + p.http : ""}`]); else if (quoteOn(text, x[4])) stood++; else gone.push([x]); } }));
const say = ([x, why]) => `  ${x[0]} ${x[1]}: ${x[2]}${why ? ` (${why})` : ""}\n    ${x[5]}`;
console.log(`world facts: ${stood} of ${rows.length} stand on their pages, ${urls.length} pages, ${new Set(rows.map(x => x[0])).size} countries`);
if (unread.length) console.log(`not readable today (${unread.length}):\n${unread.map(say).join("\n")}`);
if (gone.length) console.log(`GONE from their page (${gone.length}):\n${gone.map(say).join("\n")}`);
if (wrong.length) console.log(`a number of ours isn't in the sentence (${wrong.length}):\n${wrong.map(x => say([x])).join("\n")}`);
process.exit(gone.length || wrong.length ? 1 : 0);
