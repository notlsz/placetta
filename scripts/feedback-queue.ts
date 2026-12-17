/* The builder's list of what owners asked Odelia to improve, heaviest first (src/feedback.ts queue; docs/AUTONOMY.md,
   "What owners asked for"). Read-only: it takes the rows of one query, saved as JSON, and prints the list.

     select w.id as workspace_id, f.item
       from public.workspaces w
       cross join lateral jsonb_array_elements(coalesce(w.state->'feedback', '[]'::jsonb)) as f(item)
      where (f.item->>'core')::boolean;

     FEEDBACK_ROWS=rows.json npm run -s feedback:queue

   The rows hold customers' own words. They are read here and never written anywhere in the repo, which is public: a
   shipped item is recorded in src/feedbackShipped.ts by its key and a note in the builder's words. */
import { readFileSync } from "node:fs";
import { queue, type Feedback } from "../src/feedback";

const file = process.env.FEEDBACK_ROWS;
if (!file) { console.error("Set FEEDBACK_ROWS to the JSON file the query above returned."); process.exit(2); }
const rows = JSON.parse(readFileSync(file, "utf8")) as { workspace_id: string; item: Feedback }[];
const by = new Map<string, Feedback[]>();
for (const r of rows) if (r?.item?.key && r.workspace_id) by.set(r.workspace_id, [...(by.get(r.workspace_id) ?? []), r.item]);
const q = queue([...by].map(([ws, items]) => ({ ws, items })));
if (!q.length) console.log("Nothing open: every ask that is Odelia's job has shipped, or none has been sent.");
q.forEach((r, i) => console.log(`${i + 1}. [${r.route}] ${r.key}\n   ${r.businesses} business${r.businesses === 1 ? "" : "es"}, ${r.asks} ask${r.asks === 1 ? "" : "s"}, heaviest: ${r.weight}, first ${r.first.slice(0, 10)}\n   was:  ${r.was}\n   want: ${r.want}`));
