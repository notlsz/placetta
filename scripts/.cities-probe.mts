import { CITIES } from "../src/forms/world.ts";
import { FORMS, formsFor } from "../src/forms/registry.ts";
const NEEDS = { employees: true, buildout: true, signage: true, food: true } as any;
for (const name of process.argv.slice(2)) { const c = CITIES.find(x => x.en === name)!; const where = c.aliases[0] + (c.state ? `, ${c.state}` : "");
  const forms = [...new Map((["restaurant", "retail"] as any[]).flatMap(seg => formsFor({ segment: seg, where, needs: { ...NEEDS, ...(c.country !== "US" ? { foreignEntity: true } : {}) } })).map(f => [f.id, f])).values()] as any[];
  console.log(`\n== ${name} (${c.code}) where="${where}"`); for (const f of forms) console.log(`  ${f.id} [${f.level}/${f.where}] ${f.title.en} | ${f.agency.en} | ${f.url} | fee ${f.fee} | proof ${f.proof ? "yes" : "NO"}`); }
