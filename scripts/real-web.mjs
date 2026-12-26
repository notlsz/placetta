#!/usr/bin/env node
/* Odelia's reader on the real web: official pages in many countries, each with a sentence known to be there, read the
   way she reads them (supabase/functions/_shared/web: one plain request that says who asks, robots.txt respected).
     node --experimental-strip-types scripts/real-web.mjs            the pages of src/world/facts.json, one per country
     node --experimental-strip-types scripts/real-web.mjs 20         the first twenty
   Prints how many opened, how many gave the exact sentence back, how long each took, and why the rest didn't. Not part
   of CI: other people's sites have bad days. Run it after changing the reader, and compare. */
import { lookup } from "node:dns/promises";
import { readFileSync } from "node:fs";
import { getDocumentProxy } from "unpdf";
import { bestLines, pdfLines, Reader } from "../supabase/functions/_shared/web/open.ts";
import { quoteOn } from "../supabase/functions/_shared/web/read.ts";
import { privateIp } from "../supabase/functions/_shared/public_host.ts";
import { ASK } from "../supabase/functions/research/logic.ts";

const n = Number(process.argv[2]) || 1000, seen = new Set(), rows = JSON.parse(readFileSync(new URL("../src/world/facts.json", import.meta.url), "utf8")).filter(r => !seen.has(r[0]) && seen.add(r[0])).slice(0, n);
const net = {
  fetch,
  guard: async h => { if (process.env.HTTPS_PROXY) return "ok"; try { return (await lookup(h, { all: true })).some(a => privateIp(a.address)) ? "private" : "ok"; } catch { return "unreachable"; } },
  async pdf(b) { const d = await getDocumentProxy(b), out = []; for (let i = 1; i <= Math.min(d.numPages, 80); i++) { const c = await (await d.getPage(i)).getTextContent(); out.push(pdfLines(c.items.filter(x => typeof x.str === "string").map(x => ({ str: x.str, x: x.transform[4], y: x.transform[5], w: x.width, h: x.height || Math.abs(x.transform[3]) })))); } return { text: out.join("\n"), pages: d.numPages }; },
};
const t0 = Date.now(), took = [], why = {}; let open = 0, exact = 0, top = 0, langs = new Set(), at = 0;
await Promise.all(Array.from({ length: 10 }, async () => { while (at < rows.length) {
  const [cc, topic, , , quote, url] = rows[at++], r = new Reader(net, { perSite: 2, ms: 25_000 }), t = Date.now(), p = await r.open(url).catch(e => ({ status: String(e).slice(0, 40) })), ms = Date.now() - t;
  if (p.status !== "ok" || !p.doc) { (why[p.status] ??= []).push(cc); continue; }
  open++; took.push(ms); if (p.doc.lang) langs.add(p.doc.lang.slice(0, 2));
  if (quoteOn(`${p.doc.text}\n${p.doc.folded ?? ""}`, quote)) exact++; else (why["opened, sentence not found"] ??= []).push(cc);
  // does she find it by asking, not by being told where to look?
  if (bestLines([p], ASK[topic].find, 6, 6).some(l => quoteOn(l.text, quote))) top++;
} }));
took.sort((a, b) => a - b); const q = k => (took[Math.min(took.length - 1, Math.floor(took.length * k))] / 1000).toFixed(1);
console.log(`${rows.length} official pages in ${rows.length} countries, ${langs.size} languages, all in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
console.log(`opened ${open}, the exact sentence found on ${exact}, among her six best lines for the question on ${top}`);
console.log(`a page takes ${q(.5)} s (half), ${q(.9)} s (nine in ten)`);
for (const [k, v] of Object.entries(why)) console.log(`  ${k}: ${v.join(" ")}`);
process.exit(0);
