import { assertEquals } from "jsr:@std/assert@1";
import { acceptable, batchesOf, readAnswer, translateRequest, UI_LANGS } from "./ui_i18n.ts";

Deno.test("ui_i18n: 32 languages, none of them English or Chinese", () => {
  assertEquals(Object.keys(UI_LANGS).length, 32);
  assertEquals(Object.keys(UI_LANGS).some(k => /^(en|zh)/.test(k)), false);
});

Deno.test("ui_i18n: a translation keeps every placeholder, once", () => {
  assertEquals(acceptable("{0} of {1} approved", "{0} de {1} aprobados"), true);
  assertEquals(acceptable("{0} of {1} approved", "{1} 件中 {0} 件承認済み"), true);
  assertEquals(acceptable("{0} of {1} approved", "{0} aprobados"), false);
  assertEquals(acceptable("{0} of {1} approved", "{0} de {0} aprobados"), false);
  assertEquals(acceptable("Save", ""), false);
  assertEquals(acceptable("Save", "<b>Guardar</b>"), false);
  assertEquals(acceptable("Save", '"Guardar"'), false);
  assertEquals(acceptable("Save", "Guardar".repeat(30)), false);
});

Deno.test("ui_i18n: the answer is read as JSON, each value checked, the rest dropped", () => {
  const batch: [string, string][] = [["a1", "Save"], ["b2", "{0} more"], ["c3", "Close"]];
  const got = readAnswer('Here you go:\n{"a1": "Guardar", "b2": "más", "c3": "Cerrar", "zz": "x"}', batch);
  assertEquals(got, { a1: "Guardar", c3: "Cerrar" });
  assertEquals(readAnswer("no json", batch), {});
});

Deno.test("ui_i18n: the request names the language's variant and sends keys, not anything a customer wrote", () => {
  const r = translateRequest("es-419", [["a1", "Save"]]);
  assertEquals(r.system.includes("Latin American Spanish"), true);
  assertEquals(JSON.parse(r.user), { a1: "Save" });
});

Deno.test("ui_i18n: a translation is in the language's own script (57 Arabic ones came back in Chinese)", () => {
  assertEquals(acceptable("Wuhan", "武汉", "ar"), false);
  assertEquals(acceptable("Cash grant", "现金补助", "ar"), false);
  assertEquals(acceptable("Cash grant", "现金补助", "es-419"), false);
  assertEquals(acceptable("Cash grant", "Cash grant", "es-419"), true);
  assertEquals(acceptable("Wuhan", "ووهان", "ar"), true);
  assertEquals(acceptable("Placetta", "Placetta", "ar"), true);
  assertEquals(acceptable("Cash grant", "Cash grant subsidy", "ar"), false);
  assertEquals(acceptable("Cash grant", "Денежный грант", "ko-KR"), false);
  assertEquals(acceptable("Wuhan", "武漢", "ja-JP"), true);
  assertEquals(acceptable("{0} days", "{0} يوم", "ar"), true);
  assertEquals(acceptable("{0}", "{0}", "ar"), true);
  assertEquals(readAnswer('{"a": "武汉", "b": "ووهان"}', [["a", "Wuhan"], ["b", "Wuhan"]], "ar"), { b: "ووهان" });
});
Deno.test("ui_i18n: the request says to write place names in the language, never in Chinese characters", () => {
  const { system } = translateRequest("ar", [["k", "Wuhan"]]);
  assertEquals(system.includes("never in Chinese characters"), true);
});
Deno.test("ui_i18n: a batch is held to a length of English, tighter for a language in its own script", () => {
  const long: [string, string][] = Array.from({ length: 20 }, (_, i) => [`k${i}`, "x".repeat(400)]);
  const short: [string, string][] = Array.from({ length: 130 }, (_, i) => [`s${i}`, "Save"]);
  assertEquals(batchesOf("am", long).every(b => b.reduce((n, [, e]) => n + e.length, 0) <= 2500), true);
  assertEquals(batchesOf("es-419", long).every(b => b.reduce((n, [, e]) => n + e.length, 0) <= 6000), true);
  assertEquals(batchesOf("am", short).map(b => b.length), [60, 60, 10]);
  assertEquals(batchesOf("am", [["a", "y".repeat(5000)]]).length, 1);
  assertEquals(batchesOf("am", [...long, ...short]).flat().length, 150);
});
