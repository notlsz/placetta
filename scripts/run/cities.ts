/* What a store takes with it to another city, and what that city asks for: worked out by the same code the app copies a store with
   (src/replicate.ts), for a food store in San Jose, and kept as a small file so that placetta.com/run needn't carry the registry.
   Write it again after the registry changes:  npm run run:cities   (npm run test:run fails until then) */
import { writeFileSync } from "node:fs";
import { daysSay, feesSay, replicate } from "../../src/replicate";
import { SAMPLE_WS } from "../../src/sample";

export const PLACES = ["San Diego, CA", "Las Vegas, NV", "Dallas, TX", "New York, NY", "Miami, FL", "Toronto, Canada"];
export function cities(today: string) {
  return replicate(SAMPLE_WS, "sanjose", PLACES, { today })!.targets.map(t => { if (t.coverage !== "full") throw new Error(`${t.place}: ${t.coverage}`); const of = (k: string) => t.rows.filter(r => r.kind === k), d = daysSay(t); return { place: t.place, name: t.label ?? { en: t.place, zh: t.place }, keeps: of("same").length + of("covered").length, asks: of("new").length, drops: of("not_needed").length, fees: feesSay(t.fees), days: d, first: of("new").slice(0, 4).map(r => ({ en: r.name.en.split(/[:(]/)[0].trim(), zh: r.name.zh.split(/[：（(]/)[0].trim(), fee: r.fee, cur: r.currency })) }; });
}
if (process.argv.includes("--write")) { writeFileSync("src/run/cities.json", JSON.stringify(cities(new Date().toISOString().slice(0, 10)), null, 1) + "\n"); console.log("src/run/cities.json"); }
