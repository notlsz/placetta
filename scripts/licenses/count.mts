// How many licenses can be looked up for each city that has a plan (src/licenses/cityCounts.json): what the plan page says
// before anybody reaches for the box. npm run test:licenses recounts them; node --import tsx scripts/licenses/count.mts writes.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { countFor, type PageShard } from "../../src/licenses/pages.ts";
if (!existsSync("src/licenses/cityCounts.json")) writeFileSync("src/licenses/cityCounts.json", "{}\n");
const { placeOf } = await import("../../src/site/anyPlace.ts");
const files = new Map<string, PageShard>(), file = (f: string) => { if (!files.has(f)) files.set(f, JSON.parse(readFileSync(`site/data/licenses/${f}.json`, "utf8"))); return files.get(f)!; };
export const counted = () => Object.fromEntries((JSON.parse(readFileSync("site/guides/plan/index.json", "utf8")).cities as string[][]).map(c => { const x = placeOf({ city: c[1], country: c[5], state: c[7] }); return [c[0], x.files.length ? countFor(x.files.map(file), x.place) : 0] as [string, number]; }).filter(([, n]) => n > 0));
if (process.argv[1]?.endsWith("count.mts")) { const x = counted(); writeFileSync("src/licenses/cityCounts.json", JSON.stringify(x) + "\n"); console.log(Object.keys(x).length, "cities"); }
