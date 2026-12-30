// The proposal room's models, answered on this machine (scripts/e2e/signin.ts, mode "rfp"). By default each tool gets a plain
// answer worked out from the prompt itself, so the walk tests the room and not a model. With RFP_QUEUE=<folder> every prompt
// is written there as <n>-<tool>.json and the answer is read from <n>-<tool>.answer.json, put there by whoever is standing in
// for the model: how the drafts in docs/RFP-ROOM.md were made and marked.
type Call = { system?: unknown; messages: { content: unknown }[]; tools?: { name?: string; input_schema?: unknown }[]; tool_choice?: { name?: string } };
const words = (x: unknown): string => typeof x === "string" ? x : Array.isArray(x) ? x.map((b) => words((b as { text?: unknown }).text ?? "")).join("\n") : "";
const dir = Deno.env.get("RFP_QUEUE"); let n = 0;
const answer = (name: string, input: unknown) => Response.json({ id: "msg_local", type: "message", role: "assistant", model: "local", stop_reason: "tool_use", content: [{ type: "tool_use", id: "toolu_local", name, input }], usage: { input_tokens: 1000, output_tokens: 100 } });

export async function models(b: Call): Promise<Response> {
  const name = b.tool_choice?.name ?? b.tools?.at(-1)?.name ?? "", tool = b.tools?.find((t) => t.name === name), system = words(b.system), user = b.messages.map((m) => words(m.content)).join("\n");
  if (dir) {
    const at = `${dir}/${String(++n).padStart(3, "0")}-${name}`;
    await Deno.writeTextFile(`${at}.json.tmp`, JSON.stringify({ system, user, answer_shape: tool?.input_schema }, null, 1)); await Deno.rename(`${at}.json.tmp`, `${at}.json`);
    for (;; await new Promise((r) => setTimeout(r, 500))) { const t = await Deno.readTextFile(`${at}.answer.json`).catch(() => ""); if (t) try { return answer(name, JSON.parse(t)); } catch { /* still being written */ } }
  }
  return answer(name, CANNED[name]?.(user) ?? {});
}

const numbered = (user: string, re: RegExp) => [...new Set([...user.matchAll(re)].map((m) => Number(m[1])))];
const CANNED: Record<string, (user: string) => unknown> = {
  note: (u) => ({ items: u.split("\n").filter((l) => /\b(must|shall|points|due|limit)\b/i.test(l)).map((l) => ({ page: 1, quote: l.trim(), say: l.trim(), kind: /points/i.test(l) ? "score" : /due/i.test(l) ? "date" : /limit/i.test(l) ? "format" : /insur|licen/i.test(l) ? "eligibility" : "deliver", must: /must|shall/i.test(l), ours: true })) }),
  sort: (u) => ({ items: [], none: numbered(u, /^(\d+)\. \(p\./gm) }),
  shape: () => ({ nature: "bid", title: "Permit tracking software", buyer: "City of Exampleton", number: "RFP 27-004", buying: "Software that tracks permit applications for its staff.", due: new Date(Date.now() + 20 * 864e5).toISOString(), due_words: "In twenty days, 5:00 PM", questions_due: "", submit_how: "By email to the city clerk.", page_limit: 10, limit_words: "10 pages", format: ["PDF"],
    criteria: [{ name: "Approach", points: 60, pass_fail: false, looks_for: "A clear plan.", page: "A p. 1" }, { name: "Experience", points: 40, pass_fail: false, looks_for: "Similar work.", page: "A p. 1" }], order: [], term: "One year", budget: "", clashes: [], repeats: [], wrong: [] }),
  call: (u) => ({ gates: numbered(u, /^(\d+)\. \(eligibility/gm).map((item) => ({ item, met: "unknown", facts: [], why: "Nothing on file says so.", knocks_out: true })), verdict: "go", why: "The work fits what Placetta does. Insurance has to be settled first.", by: [{ name: "Approach", of: 60, low: 35, high: 45, why: "The product fits.", raise: "A dated plan." }, { name: "Experience", of: 40, low: 2, high: 8, why: "No reference is on file.", raise: "Two references." }],
    themes: [{ say: "It already works across every state.", facts: numbered(u, /\[F(\d+)\]/g).slice(0, 2), criterion: "Approach" }], partner: "", ask_buyer: [{ q: "Does the page limit include resumes?", page: "A p. 1" }] }),
  outline: (u) => { const items = numbered(u, /^(\d+)\. \((?!date|format)/gm), half = Math.ceil(items.length / 2); return { agreed: ["The project lead reports to the city."], parts: [{ heading: "Approach", kind: "answer", items: items.slice(0, half), criteria: ["Approach"], words: 500, message: "It is ready to use.", facts: [], note: "" }, { heading: "Experience", kind: "people", items: items.slice(half), criteria: ["Experience"], words: 300, message: "Named people do the work.", facts: [], note: "" }] }; },
  section: (u) => { const s = /^Section (\d+)/m.exec(u)?.[1]; return { body: `### How it works\n\nStaff see every application on one page, with its next step and its date. We will train your staff before the start.\n\n| Step | Who |\n| --- | --- |\n| Set up | Placetta |\n| Review | The city |\n\nWe have served 412 cities.\n\n[[NEED: ${s === "1" ? "the name of the person who runs the project" : "two references, each with a name and a phone number"}]]`, promises: ["We will train your staff before the start."], answers: [] }; },
  marks: (u) => ({ items: numbered(u, /^(\d+)\. \((?:deliver|submit|form|eligibility)/gm).map((item, i) => ({ item, answered: i % 3 ? "yes" : "partly", why: i % 3 ? "" : "No date is given." })), unsupported: [], pct: 70, why: "The plan has no dates.", fix: ["Give each step a date."] }),
  panel: () => ({ by: [{ name: "Approach", of: 60, now: 40, filled: 48, why: "Clear, and short on dates.", raise: "A dated plan." }, { name: "Experience", of: 40, now: 4, filled: 24, why: "No references yet.", raise: "Two references." }], clashes: ["Approach says the city hears weekly, while Experience says monthly."] }),
  facts: (u) => ({ facts: u.split("\n").slice(2).filter((l) => l.trim().length > 20).slice(0, 5).map((l) => ({ kind: "company", say: l.trim(), where: l.trim() })) }),
};
