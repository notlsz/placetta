// Every proof the plans can show: the library's forms (src/forms/proof.ts and src/forms/beachhead.ts), the generic
// rows' sources (src/plan/preview.ts) and the work visa routes (src/visas/routes.ts). `npm run proof:read` dumps them and re-reads each page (scripts/eval/proof-read.py).
import { FORMS } from "../../src/forms/registry";
import { GENERIC_SOURCES } from "../../src/plan/preview";
import { STATE_SOURCES } from "../../src/plan/ask";
import { KIND_FACTS } from "../../src/forms/kinds";
import { LIFECYCLE_SOURCES } from "../../src/forms/lifecycle";
import { speedSources } from "../../src/forms/speed";
import { FEES } from "../../src/forms/fees";
import { VISA_SOURCES } from "../../src/visas/routes";
import { MAJOR_SOURCES } from "../../src/licenses/major";
import { HELD_SOURCES } from "../../src/ask/held";
import { DECLARES, SILENT } from "../../src/forms/esign";
import { BILLED_LATER } from "../../src/forms/billLater";
import { lineReadSources } from "../../src/forms/lineReads";
import { HIRE_REPORT, SOONER } from "../../src/newHireReport";
import { ACCOUNT_READS, NJ_FORMATION_OPEN } from "../../supabase/functions/file/accounts";
const out: { id: string; read: string; quote: string; lacks?: string }[] = [];
for (const f of FORMS) if (f.proof) out.push({ id: f.id, read: f.proof.read, quote: f.proof.quote });
// a renewal rule read on the agency's own page (OfficialForm.renewsProof)
for (const f of FORMS) if (f.renewsProof) out.push({ id: `renews:${f.id}`, read: f.renewsProof.read, quote: f.renewsProof.quote });
// what a filing costs, read on the agency's own page or schedule (src/forms/fees.ts)
for (const [id, x] of Object.entries(FEES)) out.push({ id: `fee:${id}`, read: x.read, quote: x.quote });
// what a filing with no signature line still declares, and that it renews on the same form (src/forms/esign.ts DECLARES)
for (const [id, d] of Object.entries(DECLARES)) out.push({ id: `declares:${id}`, read: d.says.read, quote: d.says.quote }, ...(d.renews ? [{ id: `renews-on:${id}`, read: d.renews.read, quote: d.renews.quote }] : []));
// and the ones that state nothing: found only while the page still holds none of `lacks` (SILENT)
for (const [id, d] of Object.entries(SILENT)) out.push({ id: `silent:${id}`, read: d.says.read, quote: d.says.quote, lacks: d.lacks });
// that sending one pays nothing: the agency bills its fee afterwards (src/forms/billLater.ts)
for (const [id, d] of Object.entries(BILLED_LATER)) out.push({ id: `billed-later:${id}`, read: d.read, quote: d.quote });
// what each part of a line is, in the agency's own instructions (src/forms/lineReads.ts)
out.push(...lineReadSources());
// each state's count for a new hire's report, and why no other state gets the federal one (src/newHireReport.ts)
for (const [st, d] of Object.entries(HIRE_REPORT)) out.push({ id: `new-hire:${st}`, read: d.read, quote: d.quote });
out.push({ id: "new-hire:sooner", read: SOONER.read, quote: SOONER.quote });
// who makes a portal's account, or that it files without one (supabase/functions/file/accounts.ts)
for (const [k, d] of Object.entries({ ...ACCOUNT_READS, "nj-formation-open": NJ_FORMATION_OPEN })) out.push({ id: `account:${k}`, read: d.read, quote: d.quote });
// the company filings' processing times, expedite tiers, agent rules and reports (src/forms/entities.ts)
out.push(...speedSources(FORMS));
// what differs by kind of food business (src/forms/kinds.ts)
for (const k of KIND_FACTS) out.push({ id: `kind:${k.id}`, read: k.proof.read, quote: k.proof.quote });
// the lifecycle's own sources (src/forms/lifecycle.ts): labels, workplace rules, what an agency decides
out.push(...LIFECYCLE_SOURCES);
// work visa routes and who may advise on them (src/visas/routes.ts)
out.push(...VISA_SOURCES);
out.push(...MAJOR_SOURCES);
// what /ask says for itself, beside the library: a passport, a marriage, a rocket (src/ask/held.ts). It stops saying a fee 90 days after its page was read
out.push(...HELD_SOURCES);
for (const s of [...GENERIC_SOURCES, ...STATE_SOURCES]) out.push({ id: `generic:${s.label}:${s.url}`, read: s.url, quote: s.quote });
console.log(JSON.stringify(out, null, 1));
