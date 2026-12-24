/* Reads the real place around the two sample stores from the open map, once, into src/road/samples/. Run by hand
   (`npm run road:places`); what it writes is committed, so neither a build nor a visitor asks the map for anything. */
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fromTiles, tilesFor } from "../src/road/place.ts";

const SAMPLES: Record<string, [number, number]> = { flushing: [40.76138, -73.83089], "san-jose": [37.33693, -121.89098] };
const base = (await (await fetch("https://tiles.openfreemap.org/planet")).json() as { tiles: string[] }).tiles[0];
mkdirSync(new URL("../src/road/samples/", import.meta.url), { recursive: true });
for (const [name, [lat, lon]] of Object.entries(SAMPLES)) {
  const tiles = await Promise.all(tilesFor(lat, lon).map(async t => ({ ...t, bytes: new Uint8Array(await (await fetch(base.replace("{z}", String(t.z)).replace("{x}", String(t.x)).replace("{y}", String(t.y)))).arrayBuffer()) })));
  const p = fromTiles(tiles, lat, lon); if (!p) throw new Error(`no street at ${name}`);
  const s = JSON.stringify(p); writeFileSync(new URL(`../src/road/samples/${name}.json`, import.meta.url), s + "\n");
  console.log(name, tiles.length, "squares,", p.b.length, "buildings,", p.r.length, "streets,", p.k.length, "things,", p.g.length, "greens, on", p.street, p.say, (s.length / 1024).toFixed(0), "KB,", (gzipSync(s).length / 1024).toFixed(0), "KB sent");
}
