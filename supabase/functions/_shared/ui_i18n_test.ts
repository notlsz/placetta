import { assertEquals } from "jsr:@std/assert@1";
import { acceptable, readAnswer, translateRequest, UI_LANGS } from "./ui_i18n.ts";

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
