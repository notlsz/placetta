/* What owners tell Odelia to improve (src/feedback.ts, src/Improve.tsx). What must hold: a vague line never gets
   sent and is told what to add; an exact one does; every kind of feedback is checked the moment it is sent (her job
   or not), and an idea outside licenses and filings is kept, never queued; the same ask is one item however it is
   worded around the same form; a release that names a key turns every matching item to Shipped, and only items sent
   before it; the builder's list puts a stopped filing above niceties and counts each business once. Run inside
   npm run test:home, which also renders the screen in both languages. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AppCtx } from "../src/ctx";
import { SAMPLE_WS } from "../src/sample";
import { ABOUTS, WEIGHTS, exact, keyOf, queue, send, stateOf, storyParts, triage, wheres, type Feedback, type FbWhere } from "../src/feedback";
import { SHIPPED } from "../src/feedbackShipped";
import { ImproveBody } from "../src/Improve";
import { SETTINGS_CATS } from "../src/settingsSections";
import { normalizeState, stripState } from "../src/core";
import type { Workspace } from "../src/model";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
const noop = () => undefined;
const filing: FbWhere = { kind: "filing", id: "a1", label: "Health permit", form: "ny-health-permit" };

function render(ws: Workspace, lang: "en" | "zh"): string {
  const ctx = new Proxy({ lang, ws, me: "you", editWs: noop, b: (x: { en: string; zh: string }) => x[lang], t: (k: string) => k }, { get: (t, k) => (k in t ? (t as Record<string | symbol, unknown>)[k] : noop) });
  return renderToStaticMarkup(createElement(AppCtx.Provider, { value: ctx as never }, createElement(ImproveBody)));
}

export function feedbackTests(ok: Ok) {
  // ---- exact enough to act on
  for (const v of ["make it better", "fix it", "it's slow", "Odelia is confusing", "please improve", "everything is broken", "更好一点", "太慢了", "不好用"])
    ok(!exact("idea", v, "").ok && exact("idea", v, "").score === 0 && exact("idea", v, "").hint, `"${v}" is told it can't be acted on`, exact("idea", v, ""));
  ok(exact("wrong", "", "").hint === null && !exact("wrong", "", "").ok, "an empty first line shows no scolding, and can't be sent");
  ok(exact("wrong", "She was not right about the thing here", "").score === 1, "words with nothing findable in them ask for the thing itself");
  const half = exact("wrong", "She put the health permit fee at $250", "");
  ok(!half.ok && half.score === 1 && /second blank/.test(half.hint?.en ?? ""), "the first blank alone asks for the second", half);
  ok(exact("wrong", "She put the health permit fee at $250", "It should be right").score === 2, "a second line that names nothing is held");
  ok(!exact("wrong", "She put the health permit fee at $250", "The fee is higher than that now").ok, "a wrong fact with no source is asked where it says so");
  ok(exact("wrong", "She put the health permit fee at $250", "It is $310, on the county's fee schedule page").ok, "the fee, the right fee and where it says so: sent");
  ok(exact("asked", "She asked for our EIN again", "It is on the SS-4 letter I uploaded in October").ok, "a repeated question with where the answer was: sent");
  ok(exact("missing", "A sidewalk cafe permit in Jersey City", "jerseycitynj.gov, the Division of Commerce page").ok, "a missing license with the agency's page: sent");
  ok(exact("wrong", "她把卫生许可的费用填成了 250 美元", "应为 310 美元，见县政府的收费表页面").ok, "the same in Chinese: sent");
  for (const a of ABOUTS) ok(exact(a.id, a.was.en, a.want.en).ok && exact(a.id, a.was.zh, a.want.zh).ok, `the words shown in the blanks for "${a.id}" pass their own check, in both languages`, [exact(a.id, a.was.en, a.want.en), exact(a.id, a.was.zh, a.want.zh)]);

  // ---- is it her job
  for (const a of ABOUTS.filter(x => x.id !== "idea")) { const v = triage(a.id, filing, a.was.en, a.want.en); ok(v.core && v.state === "queued" && v.why.zh && v.next.zh, `"${a.id}" is her job and goes on her list`, v); }
  const off = triage("idea", { kind: "none" }, "Add a dark mode with purple and a music player", "It would look cooler at night");
  ok(!off.core && off.state === "kept" && /won't be built/.test(off.next.en), "an idea outside licenses and filings is kept, and says it won't be built", off);
  ok(triage("idea", { kind: "none" }, "Text the store manager the day before an inspection", "A failed inspection").core, "an idea about an inspection is her job");
  ok(triage("idea", { kind: "none" }, "检查前一天给店长发短信", "一次不合格的检查").core, "the same idea in Chinese is her job");
  ok(triage("wrong", filing, "x", "y").route === "library" && triage("asked", filing, "x", "y").route === "touchpoint" && triage("slow", filing, "x", "y").route === "touchpoint" && triage("missing", { kind: "place", label: "Jersey City" }, "x", "y").route === "coverage" && triage("screen", { kind: "screen", id: "permits", label: "Licenses" }, "x", "y").route === "screen", "each kind goes to its own upgrade");

  // ---- one ask, one key
  ok(keyOf("wrong", filing, "She put the fee at $250") === keyOf("wrong", { ...filing, id: "other-business", label: "卫生许可" }, "The fee was wrong, she said 250"), "a wrong fact on one form is one ask across businesses and wordings");
  ok(keyOf("wrong", filing, "x") !== keyOf("asked", filing, "x") && keyOf("wrong", filing, "x") !== keyOf("wrong", { ...filing, form: "ca-seller-permit" }, "x"), "another kind, or another form, is another ask");
  ok(!/a1|other-business/.test(keyOf("wrong", filing, "x")), "a key never carries a business's own filing id");
  ok(keyOf("missing", { kind: "place", label: "Jersey City, New Jersey" }, "A sidewalk cafe permit") === "missing:place:jersey-city-new-jersey:a-sidewalk-cafe-permit", "a missing license is keyed by its place and what it is", keyOf("missing", { kind: "place", label: "Jersey City, New Jersey" }, "A sidewalk cafe permit"));

  // ---- sending, and sending the same again
  const base = { ...SAMPLE_WS, feedback: undefined } as Workspace;
  const one = send(base, { about: "wrong", where: filing, was: "She put the health permit fee at $250", want: "It is $310, on the county's fee schedule page", weight: "cost", by: "you", at: "2026-12-16T10:00:00.000Z" });
  ok(one.ws.feedback?.length === 1 && one.item.core && one.item.route === "library" && !one.again && base.feedback === undefined, "sending keeps it on the workspace, checked and keyed, without touching the old one");
  const two = send(one.ws, { about: "wrong", where: filing, was: "The fee is still $250 on the form", want: "It is $310 on the county's page", weight: "blocked", at: "2026-12-17T10:00:00.000Z" });
  ok(two.again && two.ws.feedback?.length === 1 && two.item.more === 1 && two.item.weight === "blocked", "the same ask again adds weight to the first, and takes the heavier weight", two.item);
  ok(normalizeState("Moonleaf Tea", stripState(two.ws)).feedback?.[0]?.key === one.item.key, "what was sent is still there after the workspace is saved and loaded");
  const long = send(base, { about: "idea", where: { kind: "none" }, was: "permit ".repeat(200), want: "fee ".repeat(200), weight: "nice", at: "2026-12-16T10:00:00.000Z" });
  ok(long.item.was.length <= 400 && long.item.want.length <= 400, "a line is kept to 400 characters");

  // ---- shipped: the release is the reply
  ok(Array.isArray(SHIPPED) && SHIPPED.every(s => /^\d{4}-\d\d-\d\d$/.test(s.on) && s.key && s.note.en && s.note.zh), "every shipped line has its key, its day and what changed in both languages");
  ok(stateOf(one.item).state === "queued" && stateOf(long.item).state === (long.item.core ? "queued" : "kept"), "nothing is called shipped before a release names it");
  SHIPPED.push({ key: one.item.key, on: "2026-12-20", note: { en: "The fee now reads $310, from the county's schedule.", zh: "费用现为 310 美元，取自县政府收费表。" } });
  try {
    ok(stateOf(one.item).state === "shipped" && stateOf(one.item).shipped?.on === "2026-12-20", "a release that names the key turns the item to Shipped");
    ok(stateOf({ ...one.item, at: "2026-12-25T00:00:00.000Z" }).state === "queued", "the same ask sent after that release is open again");
    const again = send(one.ws, { about: "wrong", where: filing, was: "The fee is wrong again, it says $310", want: "It is $325 on the county's page since January", weight: "cost", at: "2026-12-26T00:00:00.000Z" });
    ok(!again.again && again.ws.feedback?.length === 2, "and is a new item, not weight on the shipped one");
    ok(queue([{ ws: "w1", items: [one.item] }]).length === 0, "a shipped item leaves the builder's list");
    const html = render({ ...base, feedback: [one.item] }, "en");
    ok(html.includes("Shipped") && html.includes("The fee now reads $310"), "the person who asked sees Shipped and what changed");
  } finally { SHIPPED.pop(); }

  // ---- the builder's list
  const f = (key: string, weight: Feedback["weight"], core = true, at = "2026-12-16T00:00:00.000Z", more?: number): Feedback => ({ id: key + at, at, about: "wrong", where: filing, was: "the fee was $250", want: "it is $310 on the page", weight, key, core, route: "library", more });
  const q = queue([
    { ws: "w1", items: [f("nice-thing", "nice"), f("stopped", "blocked", true, "2026-12-16T00:00:00.000Z"), f("not-core", "blocked", false)] },
    { ws: "w2", items: [f("nice-thing", "nice", true, "2026-12-10T00:00:00.000Z", 4), f("cost-thing", "cost")] },
    { ws: "w3", items: [f("nice-thing", "nice")] },
  ]);
  ok(q.map(r => r.key).join() === "stopped,nice-thing,cost-thing", "a stopped filing leads, then three businesses' nicety, then one business's lost time", q.map(r => r.key));
  ok(!q.some(r => r.key === "not-core"), "what isn't her job never reaches the builder");
  const n = q.find(r => r.key === "nice-thing")!;
  ok(n.businesses === 3 && n.asks === 7 && n.first === "2026-12-10T00:00:00.000Z", "a business counts once however often it asks; the asks and the first day are kept", n);

  // ---- where it can have happened, and the screen
  ok(wheres(SAMPLE_WS, "wrong", "en").some(x => x.w.kind === "filing" && x.sub) && wheres(SAMPLE_WS, "wrong", "en").every(x => x.w.kind === "filing" || x.w.kind === "store"), "a wrong fact is pinned to one of their own filings or stores, each with its agency or county");
  ok(wheres(SAMPLE_WS, "wrong", "en").length <= 10, "never more than ten places to pick from");
  ok(wheres(SAMPLE_WS, "screen", "zh").every(x => x.w.kind === "screen") && wheres(SAMPLE_WS, "screen", "zh").length >= 5 && wheres(SAMPLE_WS, "idea", "en").length === 0, "a confusing screen picks a screen; an idea asks for no place");
  ok(SETTINGS_CATS.some(c => c.id === "improve" && c.items.includes("improve")), "Settings has the Improve Odelia category");
  // ---- the page: one sentence with blanks, in both languages
  for (const lang of ["en", "zh"] as const) {
    for (const a of ABOUTS) {
      const blanks = storyParts(a.id, lang).flatMap(x => ("blank" in x ? [x.blank] : []));
      const want = a.where.length ? ["want", "was", "weight", "where"] : ["want", "was", "weight"];
      ok([...blanks].sort().join() === want.join(), `the sentence for "${a.id}" holds each of its blanks once, ${lang}`, blanks);
      ok(storyParts(a.id, lang).some(x => "text" in x && x.text.trim().length > 3), `and has words between them, ${lang}`);
    }
    const html = render(base, lang);
    ok(ABOUTS.every(a => html.includes(a.title[lang].replace(/'/g, "&#x27;"))), `six pictures, each with its title, ${lang}`);
    ok((html.match(/class="imp-kind( on)?"/g) ?? []).length === 6 && (html.match(/aria-pressed="true"/g) ?? []).length === 1, `six choices, one chosen, ${lang}`);
    ok((html.match(/role="textbox"/g) ?? []).length === 2 && (html.match(/<select/g) ?? []).length === 2, `the first sentence is on the page: two blanks to type, two to pick, ${lang}`);
    ok(/<button[^>]*disabled[^>]*>(Send to Odelia|发给 Odelia)/.test(html), `Send waits until the blanks are exact, ${lang}`);
    ok(!/[•·—]/.test(html) && !html.includes("imp-sent"), `no bullet, middle dot or em dash, and no empty list before anything is sent, ${lang}`);
  }
  ok(WEIGHTS.length === 3 && ABOUTS.length === 6, "six things it can be about, three weights");
  const text = JSON.stringify([ABOUTS, WEIGHTS]);
  ok(!/[•·—]/.test(text), "no bullet, middle dot or em dash in any of its words");
}
