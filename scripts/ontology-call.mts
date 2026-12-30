// What Placetta's MCP server answers for one permit of the plan /permission-ontology opens on (scripts/seo/ontology-call.json). The page
// prints it, so it is the server's own answer and never a drawing of one. `npm run test:ontology` checks it;
// `npm run ontology:call` writes it again when the server's answer has changed.
import { readFileSync, writeFileSync } from "node:fs";
import { runMcpTool } from "../src/mcpServer.ts";

const FILE = "scripts/seo/ontology-call.json", args = { business: "restaurant", place: "Los Angeles, CA" };
type Permit = { name: string; agency: string; level: string; fees: { label: string; usd: number | null }[]; typical_time: string; source: { url: string; quote: string } };
export function call() {
  const x = runMcpTool("plan_preview", args, { workspace: { name: "", state: null }, filings: [], today: new Date().toISOString().slice(0, 10) }) as { permits: Permit[] };
  const p = x.permits.find((y) => /Public Health/i.test(y.agency) && /health permit/i.test(y.name)); if (!p) throw new Error("plan_preview no longer lists the county's health permit for a restaurant in Los Angeles");
  return { args, permit: { name: p.name, agency: p.agency, level: p.level, source: { quote: p.source.quote, url: p.source.url } } };
}
if (process.argv.includes("--write") && /ontology-call/.test(process.argv[1])) { writeFileSync(FILE, JSON.stringify(call(), null, 1) + "\n"); console.log(readFileSync(FILE, "utf8")); }
