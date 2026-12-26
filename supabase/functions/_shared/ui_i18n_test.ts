import { assertEquals } from "jsr:@std/assert@1";
import { acceptable, batchesOf, proofRequest, readAnswer, sameNumbers, translateRequest, UI_LANGS } from "./ui_i18n.ts";

Deno.test("ui_i18n: 33 languages, none of them English or Chinese", () => {
  assertEquals(Object.keys(UI_LANGS).length, 33);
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

/** The same cases as scripts/locale-parts-test.mjs puts to the browser's copy of the rule. */
const NUMBERS: [string, string, boolean][] = JSON.parse(await Deno.readTextFile(new URL("../../../scripts/i18n-numbers.json", import.meta.url)));
Deno.test("ui_i18n: every number of the English is in the translation (911 came back as 119, $378 as 508,000 won)", () => {
  for (const [src, t, want] of NUMBERS) assertEquals([src, t, sameNumbers(src, t)], [src, t, want]);
  assertEquals(acceptable("Call 911 now.", "今すぐ119番に通報してください。", "ja-JP"), false);
  assertEquals(acceptable("Call 911 now.", "今すぐ911に電話してください。", "ja-JP"), true);
});
Deno.test("ui_i18n: a price that names no month or year names none in the translation", () => {
  assertEquals(acceptable("From $29", "月額29ドルから", "ja-JP"), false);
  assertEquals(acceptable("From $29", "29ドルから", "ja-JP"), true);
  assertEquals(acceptable("From $29", "Ab 29 $ pro Monat", "de-DE"), false);
  assertEquals(acceptable("From $149 a store a month.", "Ab 149 $ pro Filiale und Monat.", "de-DE"), true);
  assertEquals(acceptable("1 store × $149 × 12 months", "1 Filiale × 149 $ × 12 Monate", "de-DE"), true);
  assertEquals(acceptable("a $32,000 container that lands before Jan 10", "1월 10일 전에 도착하는 32,000달러 컨테이너", "ko-KR"), true);
});
Deno.test("ui_i18n: where a line stands goes with it, and what it means when it reads two ways", () => {
  const about = (k: string) => k === "b" ? { on: "/door", before: "The inspector is here.", note: "The owner is away." } : undefined;
  const r = translateRequest("ja-JP", [["a", "Save"], ["b", "You're not."]], about), [lines, where] = r.user.split("\n\nWhere they stand (not to be translated):\n");
  assertEquals(JSON.parse(lines), { a: "Save", b: "You're not." });
  assertEquals(JSON.parse(where), { b: { on: "/door", before: "The inspector is here.", note: "The owner is away." } });
  assertEquals(r.system.includes("911 is the emergency number in the United States"), true);
  assertEquals(translateRequest("ja-JP", [["a", "Save"]], about).user, '{"a":"Save"}');
});
Deno.test("ui_i18n: the second reading gets each line that came back beside its English, and answers with changes only", () => {
  const batch: [string, string][] = [["a", "Save"], ["b", "You're not."], ["c", "Close"]];
  const r = proofRequest("ja-JP", batch, { a: "保存", b: "いいえ、違います。" }, k => k === "b" ? { before: "The inspector is here." } : undefined);
  assertEquals(JSON.parse(r.user), { a: { en: "Save", tr: "保存" }, b: { en: "You're not.", tr: "いいえ、違います。", before: "The inspector is here." } });
  assertEquals(r.system.includes("answer {}"), true);
  assertEquals({ ...{ a: "保存", b: "いいえ、違います。" }, ...readAnswer('{"b": "あなたは、いません。"}', batch, "ja-JP") }, { a: "保存", b: "あなたは、いません。" });
});
