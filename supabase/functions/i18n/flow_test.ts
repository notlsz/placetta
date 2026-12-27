// The whole of the i18n function, with a table and two models made here: what a visitor asks for, what the fill before
// anyone visits asks for (scripts/i18n-warm.mjs), and what is kept. No network, no database.
import { assertEquals } from "jsr:@std/assert@1";

type Row = { lang: string; key: string; src: string; text: string; model: string };
const rows = new Map<string, Row>(), asked: { model: string; kind: "draft" | "proof"; keys: string[]; user: string }[] = [];
let handler: (req: Request) => Response | Promise<Response> = () => new Response();
let draft = (_k: string, en: string) => `訳：${en}`, proof: Record<string, string> = {};

const C = JSON.parse(await Deno.readTextFile(new URL("./catalog.json", import.meta.url))) as { s: [string, string][]; at: Record<string, [string, string, string]>; notes: Record<string, string> };
const keyOf = (t: string) => C.s.find(x => x[1] === t)![0];

const real = globalThis.fetch;
function stand() {
  Deno.env.set("SUPABASE_URL", "http://db.test"); Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "test"); Deno.env.set("ANTHROPIC_API_KEY", "test");
  // deno-lint-ignore no-explicit-any
  (Deno as any).serve = (h: typeof handler) => { handler = h; return {}; };
  globalThis.fetch = async (input: Request | URL | string, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input)), body = init?.body ? String(init.body) : input instanceof Request ? await input.text() : "", method = init?.method ?? (input instanceof Request ? input.method : "GET");
    const json = (x: unknown, h: Record<string, string> = {}) => new Response(JSON.stringify(x), { status: 200, headers: { "content-type": "application/json", ...h } });
    if (url.host === "db.test") {
      if (method === "POST") { for (const r of JSON.parse(body) as Row[]) rows.set(`${r.lang}|${r.key}`, r); return new Response(null, { status: 201 }); }
      const lang = url.searchParams.get("lang")!.replace("eq.", ""), only = url.searchParams.get("key")?.replace(/^in\.\(|\)$/g, "").split(",");
      return json([...rows.values()].filter(r => r.lang === lang && (!only || only.includes(r.key))).map(({ key, text, model }) => ({ key, text, model })));
    }
    if (url.host === "api.anthropic.com") {
      const b = JSON.parse(body), system = JSON.stringify(b.system), user = typeof b.messages[0].content === "string" ? b.messages[0].content : b.messages[0].content.map((x: { text?: string }) => x.text ?? "").join(""), second = system.includes("native Japanese editor");
      const lines = JSON.parse(user.split("\n\nWhere they stand")[0]) as Record<string, string>; asked.push({ model: b.model, kind: second ? "proof" : "draft", keys: Object.keys(lines), user });
      const answer = second ? Object.fromEntries(Object.keys(lines).filter(k => proof[k]).map(k => [k, proof[k]])) : Object.fromEntries(Object.entries(lines).map(([k, en]) => [k, draft(k, en)]));
      return json({ id: "m", type: "message", role: "assistant", model: b.model, content: [{ type: "text", text: JSON.stringify(answer) }], stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 } });
    }
    throw new Error(`not expected: ${url}`);
  };
}
const ask = async (body: unknown) => await (await handler(new Request("http://i18n.test/", { method: "POST", headers: { "x-forwarded-for": crypto.randomUUID() }, body: JSON.stringify(body) }))).json();

Deno.test("i18n: a visitor's lines are translated once, and the pages people land on are read twice before anyone visits", async () => {
  stand();
  try {
    await import("./index.ts");
    const not = keyOf("You're not."), call = keyOf("Call 911 now."), from = keyOf("From $29"), lang = "ja-JP";
    const save = C.s.find(([k, t]) => !C.at[k] && /^[A-Z][a-z]+ [a-z]+$/.test(t))![0];       // a line of the app, on no page of the website
    assertEquals(C.at[not][0], "/");

    // a visitor: the draft alone, at once, and where the line stands goes with it
    draft = (k, en) => k === not ? "いいえ、違います。" : k === call ? "今すぐ119番に通報してください。" : `訳：${en}`;
    let r = await ask({ lang, keys: [not, call, save, "nothing-we-know"] });
    assertEquals(Object.keys(r.t).sort(), [not, save].sort());                      // 119 for 911 is refused
    assertEquals(asked.map(a => a.kind), ["draft"]);
    const where = JSON.parse(asked[0].user.split("(not to be translated):\n")[1])[not];
    assertEquals([where.on, where.before, where.note], ["/", "The inspector is here.", C.notes[not]]);
    assertEquals(rows.get(`${lang}|${not}`)!.model.endsWith("+2"), false);
    assertEquals(rows.has(`${lang}|${call}`), false);

    // the same again: nothing is asked but the line that has no translation yet
    asked.length = 0; r = await ask({ lang, keys: [not, save] }); assertEquals(asked.length, 0);

    // the fill: the main pages' lines never read twice are made anew, read beside the English, and what the second model
    // changes is kept, unless it breaks a rule itself
    asked.length = 0; draft = (k, en) => k === call ? "今すぐ911に電話してください。" : k === from ? "29ドルから" : k === not ? "いいえ、違います。" : `訳：${en}`;
    proof = { [not]: "でも、留守です。", [from]: "月額29ドルから" };
    r = await ask({ lang, keys: [not, call, save, from], proof: true });
    assertEquals(asked.map(a => a.kind), ["draft", "proof"]);
    assertEquals(asked[0].keys.includes(save), false);                              // the app's line had one, and isn't redone
    assertEquals([r.t[not], r.t[call], r.t[from], r.left], ["でも、留守です。", "今すぐ911に電話してください。", "29ドルから", []]);
    assertEquals(rows.get(`${lang}|${not}`)!.model.endsWith("+2"), true);

    // and then nothing is left to do
    asked.length = 0; await ask({ lang, keys: [not, call, save, from], proof: true }); assertEquals(asked.length, 0);

    // what a browser is given leaves out a line kept before the rules, and ?old=1 says what was read once
    rows.set(`${lang}|${call}`, { lang, key: call, src: "Call 911 now.", text: "今すぐ119番に通報してください。", model: "old" });
    rows.set(`${lang}|${not}`, { lang, key: not, src: "You're not.", text: "いいえ、違います。", model: "old" });
    const all = await (await handler(new Request(`http://i18n.test/?lang=${lang}`))).json(), old = await (await handler(new Request(`http://i18n.test/?lang=${lang}&old=1`))).json();
    assertEquals([call in all.t, not in all.t, "old" in all], [false, true, false]);
    assertEquals(old.old, [not]);
  } finally { globalThis.fetch = real; }
});
