import { assertEquals } from "jsr:@std/assert@1";
import { acceptable, apart, batchesOf, everyRow, proofRequest, readAnswer, sameNames, sameNumbers, sameSize, translateRequest, UI_LANGS } from "./ui_i18n.ts";
import { inTongue, sameForm, SPEAK } from "./tongues.ts";

Deno.test("ui_i18n: lines asked for again are asked twelve at a time at most, and never beside a line that stood beside them", () => {
  for (const n of [1, 3, 5, 12, 13, 48, 60, 240]) {
    const items = Array.from({ length: n }, (_, i) => [String(i), `Line ${i}`] as [string, string]), out = apart(items);
    assertEquals([out.flat().length, new Set(out.flat().map(x => x[0])).size, out.every(b => b.length > 0 && b.length <= 12)], [n, n, true]);
    assertEquals([out.every(b => b.every((x, i) => !i || Number(x[0]) - Number(b[i - 1][0]) >= 4)), n > 60 || out.length <= 5], [true, true]);
  }
});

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
  const got = readAnswer('Here you go:\n{"1": ["Save", "Guardar"], "2": ["{0} more", "más"], "3": ["Close", "Cerrar"], "9": ["x", "x"]}', batch);
  assertEquals(got, { a1: "Guardar", c3: "Cerrar" });
  assertEquals(readAnswer('{"1": "Guardar"}', batch), { a1: "Guardar" });            // a model that leaves the first words out: the other checks hold it
  assertEquals(readAnswer("no json", batch), {});
});

Deno.test("ui_i18n: the request names the language's variant and sends keys, not anything a customer wrote", () => {
  const r = translateRequest("es-419", [["a1", "Save"]]);
  assertEquals(r.system.includes("Latin American Spanish"), true);
  assertEquals(JSON.parse(r.user), { 1: "Save" });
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
  assertEquals(readAnswer('{"1": ["Wuhan", "武汉"], "2": ["Wuhan", "ووهان"]}', [["a", "Wuhan"], ["b", "Wuhan"]], "ar"), { b: "ووهان" });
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
Deno.test("ui_i18n: a line is asked for by its number, with its page, a note where it reads two ways, and what is beside it there and not here", () => {
  const at: Record<string, { on: string; before?: string; after?: string; note?: string }> = {
    a: { on: "/", after: "You're not." }, b: { on: "/", before: "The inspector is here.", after: "Make my sign", note: "The owner is away." }, c: { on: "/door", before: "Put one sign by the register.", after: "Try the phone" }, d: { on: "/door" },
  };
  const r = translateRequest("ja-JP", [["a", "The inspector is here."], ["b", "You're not."], ["c", "Make my sign"], ["d", "Whoever's on shift scans it, and their phone tells them what to do."], ["x", "Save"]], k => at[k]), [lines, where] = r.user.split("\n\nWhere they stand (not to be translated):\n");
  assertEquals(JSON.parse(lines), { 1: "The inspector is here.", 2: "You're not.", 3: "Make my sign", 4: "Whoever's on shift scans it, and their phone tells them what to do.", 5: "Save" });
  assertEquals(JSON.parse(where), { pages: { "1-2": "/, read by owners and brands opening stores in the United States", "3-4": "/door, read by the owner of a shop; what the phone says is read by whoever is on shift" }, notes: { 2: "The owner is away." }, beside: { 3: { before: "Put one sign by the register.", after: "Try the phone" } } });
  assertEquals(r.system.includes("911 is the emergency number in the United States"), true);
  assertEquals(translateRequest("ja-JP", [["x", "Save"]], k => at[k]).user, '{"1":"Save"}');
});
Deno.test("ui_i18n: an answer says which English it is of, and one of the line beside it is dropped", () => {
  const batch: [string, string][] = [["a", "Ready before the first sale."], ["b", "Renew"], ["c", "Every expiry date watched."]];
  assertEquals(readAnswer('{"1": ["Ready before the", "Prêt avant la première vente."], "2": ["Every expiry date", "Chaque échéance est suivie."], "3": ["every expiry", "Chaque échéance est suivie."]}', batch, "fr-FR"), { a: "Prêt avant la première vente.", c: "Chaque échéance est suivie." });
  assertEquals(readAnswer('{"1": ["{0} of {1}", "{0} sur {1}"]}', [["n", "{0} of {1} approved"]], "fr-FR"), { n: "{0} sur {1}" });
  // the very same words for two lines that say different things: the one they fit keeps them, and the other is asked for again
  assertEquals(readAnswer('{"1": ["Trusted by teams", "Vertraut von Teams bei"], "2": ["Don\'t just take", "Vertraut von Teams bei"], "3": ["Close", "Schließen"]}', [["a", "Trusted by teams at"], ["b", "Don't just take our word for it."], ["c", "Close"]], "de-DE"), { a: "Vertraut von Teams bei", c: "Schließen" });
  assertEquals(readAnswer('{"1": ["Food service establishment", "飲食店営業許可"], "2": ["Restaurant licence", "飲食店営業許可"]}', [["a", "Food service establishment permit"], ["b", "Restaurant licence"]], "ja-JP"), { b: "飲食店営業許可" });
  assertEquals(readAnswer('{"1": ["Food service establishment", "飲食店営業許可"]}', [["a", "Food service establishment permit"]], "ja-JP"), { a: "飲食店営業許可" });
  assertEquals(readAnswer('{"1": ["Get a visa", "Obtenir un visa"], "2": ["Get a visa.", "Obtenir un visa"]}', [["a", "Get a visa"], ["b", "Get a visa."]], "fr-FR"), { a: "Obtenir un visa", b: "Obtenir un visa" });
});
Deno.test("ui_i18n: the second reading gets each line beside its English, and answers with changes only, each by its first words", () => {
  const batch: [string, string][] = [["a", "Save"], ["b", "You're not."], ["c", "Close"]], got = { a: "保存", b: "いいえ、違います。", c: "閉じる" };
  const r = proofRequest("ja-JP", batch, got, k => k === "b" ? { on: "/", before: "The inspector is here.", note: "The owner is away." } : undefined), [lines, where] = r.user.split("\n\nWhere they stand (not to be translated):\n");
  assertEquals(JSON.parse(lines), { 1: { en: "Save", tr: "保存" }, 2: { en: "You're not.", tr: "いいえ、違います。" }, 3: { en: "Close", tr: "閉じる" } });
  assertEquals(JSON.parse(where), { pages: { 2: "/, read by owners and brands opening stores in the United States" }, notes: { 2: "The owner is away." }, beside: { 2: { before: "The inspector is here." } } });
  assertEquals(r.system.includes("answer {}") && r.system.includes("never move words from one line to another"), true);
  assertEquals({ ...got, ...readAnswer('{"2": ["You\'re not.", "でも、留守です。"], "3": ["Save", "保存する"], "1": "保管"}', batch, "ja-JP", true) }, { a: "保存", b: "でも、留守です。", c: "閉じる" });
});
/** The same cases as scripts/locale-parts-test.mjs puts to the browser's copy of the two rules. */
const STRANGERS: [string, string, string, boolean][] = JSON.parse(await Deno.readTextFile(new URL("../../../scripts/i18n-strangers.json", import.meta.url)));
Deno.test("ui_i18n: a line that got another line's words isn't kept: it lost every name, or is a third as long, or three times", () => {
  for (const [lang, src, t, want] of STRANGERS) assertEquals([lang, src, t, sameNames(src, t, lang) && sameSize(src, t, lang)], [lang, src, t, want]);
  assertEquals(acceptable("Tourist or business, to every country and territory. Odelia prepares it the minute you pay, with no account.", "Obtenir un visa", "fr-FR"), false);
});
/** Real lines of the site on 2026-12-28: the first were shown in the wrong language, and the others an earlier try of the rule refused. */
const TONGUES: [string, string, string, boolean][] = JSON.parse(await Deno.readTextFile(new URL("../../../scripts/i18n-tongues.json", import.meta.url)));
Deno.test("ui_i18n: a line is kept only in the language it was asked in (Danish came back in German and Russian, Swahili in Vietnamese, Bengali in English)", () => {
  for (const [lang, src, t, want] of TONGUES) assertEquals([lang, t, inTongue(src, t, lang)], [lang, t, want]);
  assertEquals([TONGUES.filter(x => x[3]).length > 25, TONGUES.filter(x => !x[3]).length > 20], [true, true]);
  assertEquals(acceptable("Chad e-Visa application", "Solicitud de e-Visa para Chad", "tr"), false);
  assertEquals(acceptable("Chad e-Visa application", "Solicitud de e-Visa para Chad", "es-419"), true);
  assertEquals(readAnswer('{"1": ["Alarm permit", "Kibali cha kengele"], "2": ["Close", "Rufe"]}', [["a", "Alarm permit"], ["b", "Close"]], "ha"), { b: "Rufe" });
});
Deno.test("ui_i18n: a language speaks to its reader in one form, in the request and in what is kept", () => {
  for (const [lang, t, want] of [["de-DE", "Du", false], ["de-DE", "Sie", true], ["de-DE", "An deine Freunde senden", false], ["nl", "Je logo verschijnt op elke pagina.", false], ["nl", "Uw logo verschijnt op elke pagina.", true], ["nl", "Waar niemand van jullie een visum nodig heeft", true],
    ["tr", "Sen", false], ["tr", "Siz", true], ["es-419", "Usted aprueba cada trámite.", false], ["es-419", "Tú apruebas cada trámite.", true], ["es-ES", "Ninguno de ustedes necesita visado", true], ["el", "Βρες την πόλη σου", false], ["el", "Σου Σι, ποιητής", true], ["fr-FR", "Vous", true]] as [string, string, boolean][]) assertEquals([lang, t, sameForm("You", t, lang)], [lang, t, want]);
  assertEquals(sameForm("Je Suis, a café in Lyon", "Je Suis, een café in Lyon", "nl"), true);
  assertEquals([translateRequest("nl", [["a", "Save"]]).system.includes("Speak to the reader as u and uw"), proofRequest("de-DE", [["a", "Save"]], { a: "Speichern" }).system.includes("The reader is spoken to as Sie"), translateRequest("am", [["a", "Save"]]).system.includes("Speak to the reader")], [true, true, false]);
  assertEquals(Object.keys(SPEAK).every(l => l in UI_LANGS), true);
});
Deno.test("ui_i18n: a language is handed out whole, each line once, however many it has (seven languages came out with up to 1,400 lines missing)", async () => {
  for (const n of [0, 1, 999, 7_355, 41_000]) {
    let seed = n + 1; const hex = () => { let s = ""; for (let i = 0; i < 12; i++) { seed = (seed * 48271) % 2147483647; s += (seed % 16).toString(16); } return s; };
    const keys = [...new Set(Array.from({ length: n }, hex))], asked: string[] = [];
    // as the database answers: the rows between two keys, in order, 1,000 at the most
    const got = await everyRow((after, before) => { asked.push(after); return Promise.resolve(keys.filter(k => k > after && k < before).sort().slice(0, 1000).map(key => ({ key }))); });
    assertEquals([got.length, new Set(got.map(r => r.key)).size], [keys.length, keys.length]);
    assertEquals(asked.length <= 16 + Math.ceil(n / 1000) + 16, true);
  }
});
