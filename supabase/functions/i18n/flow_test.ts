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
      const lang = url.searchParams.get("lang")!.replace("eq.", ""), asks = url.searchParams.getAll("key").map(q => q.split(/\.(.*)/s)), most = Number(url.searchParams.get("limit") ?? 1000);
      // as the database answers: the keys named, or those between two, in order when one is asked for
      const fits = (k: string) => asks.every(([how, v]) => how === "in" ? v.slice(1, -1).split(",").includes(k) : how === "gt" ? k > v : how === "lt" ? k < v : false), found = [...rows.values()].filter(r => r.lang === lang && fits(r.key));
      if (url.searchParams.get("order") === "key.asc") found.sort((a, b) => a.key < b.key ? -1 : 1);
      return json(found.slice(0, most).map(({ key, text, model }) => ({ key, text, model })));
    }
    if (url.host === "api.anthropic.com") {
      const b = JSON.parse(body), system = JSON.stringify(b.system), user = typeof b.messages[0].content === "string" ? b.messages[0].content : b.messages[0].content.map((x: { text?: string }) => x.text ?? "").join(""), second = system.includes("native Japanese editor");
      // each line has a number, and an answer gives back the first words of its English
      const lines = Object.entries(JSON.parse(user.split("\n\nWhere they stand")[0]) as Record<string, string | { en: string }>).map(([n, l]) => ({ n, en: typeof l === "string" ? l : l.en, k: keyOf(typeof l === "string" ? l : l.en) })), first = (en: string) => en.split(" ").slice(0, 3).join(" ");
      asked.push({ model: b.model, kind: second ? "proof" : "draft", keys: lines.map(l => l.k), user });
      const answer = Object.fromEntries(second ? lines.filter(l => proof[l.k]).map(l => [l.n, [first(l.en), proof[l.k]]]) : lines.map(l => [l.n, [first(l.en), draft(l.k, l.en)]]));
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
    const where = JSON.parse(asked[0].user.split("(not to be translated):\n")[1]), n = asked[0].keys.indexOf(not) + 1;
    assertEquals([where.beside[n].before, where.notes[n], Object.values(where.pages)[0]], ["The inspector is here.", C.notes[not], "/, read by owners and brands opening stores in the United States"]);
    assertEquals(rows.get(`${lang}|${not}`)!.model.endsWith("+1"), true);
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
    assertEquals(rows.get(`${lang}|${not}`)!.model.endsWith("+3"), true);
    // in the order they stand on the page, whatever order they were asked in
    const order = Object.keys(C.at); assertEquals(asked[0].keys, [...asked[0].keys].sort((a, b) => order.indexOf(a) - order.indexOf(b)));

    // and then nothing is left to do
    asked.length = 0; await ask({ lang, keys: [not, call, save, from], proof: true }); assertEquals(asked.length, 0);

    // a line whose words go better with the one beside it is made once more, read again beside the English, and never a third time
    asked.length = 0; proof = {}; r = await ask({ lang, keys: [not, save], proof: true, again: true });
    assertEquals([asked.map(a => a.kind).sort(), asked.every(a => a.keys.length === 1)], [["draft", "draft", "proof", "proof"], true]);      // each away from the other
    assertEquals([r.left, rows.get(`${lang}|${not}`)!.model.slice(-2), rows.get(`${lang}|${save}`)!.model.slice(-2)], [[], "+4", "+4"]);
    asked.length = 0; await ask({ lang, keys: [not, save], proof: true, again: true }); await ask({ lang, keys: [not, save], again: true }); assertEquals(asked.length, 0);
    assertEquals((await (await handler(new Request(`http://i18n.test/?lang=${lang}&old=1`))).json()).last.sort(), [not, save].sort());

    // what a browser is given leaves out a line kept before the rules, and ?old=1 says what was read once
    rows.set(`${lang}|${call}`, { lang, key: call, src: "Call 911 now.", text: "今すぐ119番に通報してください。", model: "old" });
    rows.set(`${lang}|${not}`, { lang, key: not, src: "You're not.", text: "いいえ、違います。", model: "old" });
    const all = await (await handler(new Request(`http://i18n.test/?lang=${lang}`))).json(), old = await (await handler(new Request(`http://i18n.test/?lang=${lang}&old=1`))).json();
    assertEquals([call in all.t, not in all.t, "old" in all], [false, true, false]);
    assertEquals([old.old, old.v, "v" in all], [[not], "+3", false]);      // and which request this function makes (scripts/i18n-warm.mjs fills nothing with another)
  } finally { globalThis.fetch = real; }
});

Deno.test("i18n: the fill is told which lines the function has never heard of, and a visitor isn't", async () => {
  stand();
  try {
    await import("./index.ts");
    const lang = "de-DE", not = keyOf("You're not."), a = "aaaaaaaaaaaa", b = "bbbbbbbbbbbb"; draft = (_k, en) => `(de) ${en}`; asked.length = 0;
    // a page newer than the function: none of its lines is in the catalog, and nothing is asked of a model; what isn't a key at all is given back to nobody
    let r = await ask({ lang, keys: [a, b, a, "<b>anything else</b>"], proof: true });
    assertEquals([r.t, r.unknown, asked.length], [{}, [a, b], 0]);
    // some of them known: those are translated as ever, and the rest are named
    r = await ask({ lang, keys: [not, a], proof: true });
    assertEquals([Object.keys(r.t), r.unknown], [[not], [a]]);
    // a visitor's own question says nothing about it
    assertEquals("unknown" in await ask({ lang, keys: [not, a] }), false); assertEquals("unknown" in await ask({ lang, keys: [a] }), false);
  } finally { globalThis.fetch = real; }
});
