// The model production runs sits the held-back exam: every form's question (src/forms/boxReader.ts) goes to it once, and its
// answers replace the stand-in's in scripts/learn/exam.json.gz, so `npm run learn:exam` scores what customers would get. It
// costs under a dollar in model calls, and is run by a person, never on a schedule.
//   ANTHROPIC_API_KEY=... npm run learn:live
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { readPrompt } from "../../src/forms/boxReader";
import type { BoxSeen } from "../../src/forms/meaning";
import { callModel } from "../../supabase/functions/_shared/llm";
import { ANTHROPIC_MODELS } from "../../supabase/functions/_shared/llm";

const FILE = "scripts/learn/exam.json.gz";
type Form = { id: string; boxes: BoxSeen[]; key: (string | null)[]; said: unknown[] };
const forms = JSON.parse(gunzipSync(readFileSync(FILE)).toString()) as Form[];
const asks = forms.flatMap(f => Array.from({ length: Math.ceil(f.boxes.length / 150) }, (_, k) => ({ f, k })));
let tokens = 0, unread = 0;
const queue = [...asks];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let a = queue.shift(); a; a = queue.shift()) {
    const r = await callModel(k => process.env[k], { payload: { model: ANTHROPIC_MODELS.plan, max_tokens: 4000, messages: [{ role: "user", content: readPrompt(a.f.id, a.f.boxes.slice(a.k * 150, a.k * 150 + 150)) }] }, role: "draft", research: false, beta: null, publicOnly: true } as never, ANTHROPIC_MODELS.plan, null);
    const data = r.data as { content?: { text?: string }[]; usage?: { input_tokens: number; output_tokens: number } } | undefined;
    tokens += (data?.usage?.input_tokens ?? 0) + (data?.usage?.output_tokens ?? 0);
    const text = (data?.content ?? []).map(c => c.text ?? "").join("");
    try { a.f.said[a.k] = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch { a.f.said[a.k] = null; unread++; }
  }
}));
if (unread === asks.length) { console.error("no answer could be read: nothing was changed"); process.exit(1); }
writeFileSync(FILE, gzipSync(JSON.stringify(forms), { level: 9 }));
console.log(`${asks.length} questions answered by the model production runs, ${unread} unreadable, ${tokens} tokens: npm run learn:exam`);
