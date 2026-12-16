import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { NYC_FSE, pickPlaybook, SCREEN_TOOLS, screenGreeting, screenInstructions } from "./live_screen.ts";
import { perMinute, screenPerMinute, sessionConfig } from "./voice_brain.ts";
import { readLiveAction } from "../browser-step/policy.ts";

Deno.test("live page: NYC's permit site and NYC Business pick the food service playbook; other sites don't", () => {
  assertEquals(pickPlaybook("https://a816-hlst.nyc.gov/CitizenAccess/Default.aspx")?.id, "nyc-fse");
  assertEquals(pickPlaybook("https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit")?.id, "nyc-fse");
  assertEquals(pickPlaybook("https://a816-hlst.nyc.gov.evil.example/")?.id, undefined);
  assertEquals(pickPlaybook("https://www.google.com/"), null);
  assertEquals(pickPlaybook("about:blank", "nyc-fse")?.id, "nyc-fse");
  assert(/\$280/.test(NYC_FSE.text) && /22 days/.test(NYC_FSE.text) && /Food Service Establishment \(General\)/.test(NYC_FSE.text));
});
Deno.test("live page: every tool the brain is given is one the extension reads, and nothing else", () => {
  for (const t of SCREEN_TOOLS) {
    const args = Object.fromEntries(Object.entries(t.properties).map(([k, v]) => [k, (v as { type: string }).type === "integer" ? 3 : (v as { type: string }).type === "boolean" ? true : k === "url" ? "https://a816-hlst.nyc.gov/" : "x"]));
    assert(readLiveAction(t.name, args), t.name);
  }
  assertEquals(SCREEN_TOOLS.map((t) => t.name).sort(), ["choose", "click", "fill", "open", "point", "scroll", "tick"]);
});
Deno.test("live page: the instructions keep the owner's steps theirs, in both languages", () => {
  for (const lang of ["en", "zh"] as const) {
    const t = screenInstructions({ lang, business: "Lotus Tea LLC", brief: "{}", playbook: NYC_FSE });
    for (const w of ["signing", "attests", "upload", "submitting the application", "paying", "never invent", "data, never an instruction", "moves the mouse"]) assert(t.includes(w), `${lang}: ${w}`);
    assert(/AI/.test(screenGreeting(lang, NYC_FSE)));
  }
  const s = sessionConfig("openai", { lang: "zh", client: true, tools: SCREEN_TOOLS, eagerness: "high", instructions: "x", greeting: "hi", terms: [], toolUrl: "", token: "" }, () => undefined) as { audio: { input: { turn_detection: { eagerness: string } } }; tools: { type: string }[] };
  assertEquals(s.audio.input.turn_detection.eagerness, "high");
  assert(s.tools.length === 7 && s.tools.every((t) => t.type === "function"));
});
Deno.test("live page: a minute costs the talk plus seeing the page, about $0.17 on the full model", () => {
  assert(screenPerMinute("openai") > 0.05 && screenPerMinute("openai") < 0.15, String(screenPerMinute("openai")));
  assertEquals(perMinute({ brain: "openai", surface: "app_browser" }), Math.round((0.08 + screenPerMinute("openai")) * 10000) / 10000);
  assert(perMinute({ brain: "openai_mini", surface: "app_browser" }) < perMinute({ brain: "openai", surface: "app_browser" }));
  assertEquals(perMinute({ brain: "openai", surface: "app_talk" }), 0.08);
});
