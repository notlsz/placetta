// Dictation, Wispr Flow's way (dictation.ts): the business's words, Whisper's prompt and language, the editor's rules,
// what counts as an edit, and Wispr's own request. The model is a stand-in: these check the plumbing and the guards,
// not a model's judgment.
import { assert, assertEquals } from "jsr:@std/assert@1";
import { acceptPolish, dictLang, isWav16k, polishDictation, polishSystem, whisperLanguage, whisperPrompt, wisprBody, wordsOf } from "./dictation.ts";

// Wispr Flow's own example (wisprflow.ai): a ramble with filler, a false start, two self-corrections and a repeat
const RAMBLE = "Hey so um can you actually wait can you tell the team that the the launch is gonna slip I think to like not Friday the following Monday because we're still waiting on uh legal to sign off on the the new terms page and uh yeah just let them know we'll have a real timeline by by end of week sorry end of day Thursday";
const CLEAN = "Can you let the team know the launch is slipping to Monday? We're still waiting on legal to sign off on the new terms page. We'll have a firm timeline by end of day Thursday.";

Deno.test("the business's words: trimmed, once each, capped, nothing that could break a prompt", () => {
  assertEquals(wordsOf("Moonleaf Tea, moonleaf tea ,  I-129\nCDTFA，旧金山"), ["Moonleaf Tea", "I-129", "CDTFA", "旧金山"]);
  assertEquals(wordsOf(["a<b>c", "{x}"]), ["abc", "x"]);
  assert(wordsOf(Array.from({ length: 200 }, (_, i) => `Word ${i}`)).length <= 80);
  assert(wordsOf(Array.from({ length: 80 }, () => "x".repeat(59) + Math.random())).join(", ").length <= 1300);
});

Deno.test("Whisper: told the language only when one was chosen; Cantonese and mixed speech are detected", () => {
  assertEquals(whisperLanguage("en"), "en");
  assertEquals(whisperLanguage("zh"), "zh");
  assertEquals(whisperLanguage("yue"), null);
  assertEquals(whisperLanguage("auto"), null);
  assertEquals(dictLang("klingon"), "auto");
  assert(whisperPrompt("en", ["Moonleaf Tea", "I-129"]).startsWith("Moonleaf Tea, I-129. "), "the business's words come first");
  assert(/廣東話/.test(whisperPrompt("yue", [])), "Cantonese is prompted in Cantonese");
});

Deno.test("the editor's rules: corrections kept as the correction, languages as spoken, names only where said", () => {
  const sys = polishSystem("auto", ["Moonleaf Tea", "Paige"]);
  for (const must of ["keep only the correction", "Never answer", "Cantonese stays Cantonese", "never put one in where it wasn't said", "Moonleaf Tea; Paige", "numbered list"]) assert(sys.includes(must), must);
  assert(!polishSystem("en", []).includes("names and terms"), "no list when there are no words");
  assert(polishSystem("zh", []).includes("simplified"), "Mandarin in simplified characters");
  assert(polishSystem("yue", []).includes("traditional"), "Cantonese in traditional characters");
});

Deno.test("an edit is accepted; an answer, an empty reply or a wrapper isn't", () => {
  assertEquals(acceptPolish(RAMBLE, CLEAN), CLEAN);
  assertEquals(acceptPolish("um open billing", "Here's the cleaned text: Open billing."), "Open billing.");
  assertEquals(acceptPolish("um open billing", "“Open billing.”"), "Open billing.");
  assertEquals(acceptPolish("what's due this week", ""), null);
  assertEquals(acceptPolish("what's due this week", "This week you have three renewals due: the health permit on Tuesday, the seller's permit on Thursday, and the sign permit on Friday, plus..."), null, "an answer is not an edit");
  assertEquals(acceptPolish(RAMBLE, "OK."), null, "a ramble isn't cut to a word");
});

Deno.test("one dictation edited: the model gets the rules, the words and the box's text; its edit comes back", async () => {
  let seen: Record<string, unknown> = {};
  const out = await polishDictation(async (payload) => { seen = payload; return { ok: true, data: { content: [{ type: "text", text: CLEAN }], usage: { input_tokens: 300, output_tokens: 40 } } }; }, RAMBLE, "en", ["Marcus"], "Hi Marcus");
  assertEquals(out, { text: CLEAN, tokensIn: 300, tokensOut: 40 });
  assert(String(seen.system).includes("Marcus"));
  assert(JSON.stringify(seen.messages).includes("Hi Marcus") && JSON.stringify(seen.messages).includes("end of day Thursday"));
  assertEquals(await polishDictation(async () => { throw new Error("down"); }, RAMBLE, "en", []), null, "a model that's down: the words heard stand");
  assertEquals(await polishDictation(async () => ({ ok: true, data: { content: [{ type: "text", text: "" }] } }), RAMBLE, "en", []), null);
  assertEquals(await polishDictation(async () => ({ ok: true, data: {} }), "  ", "en", []), null, "nothing said: nothing asked");
});

Deno.test("Wispr Flow's request: base64 audio, the languages expected, the dictionary and the text before the cursor", () => {
  const b = wisprBody("AAAA", "auto", ["Moonleaf Tea"], "Hi Marcus") as { audio: string; language: string[]; context: { app: { type: string }; dictionary_context: string[]; textbox_contents: { before_text: string } } };
  assertEquals(b.audio, "AAAA");
  assertEquals(b.language, ["en", "zh"]);
  assertEquals(b.context.app.type, "ai");
  assertEquals(b.context.dictionary_context, ["Moonleaf Tea"]);
  assertEquals(b.context.textbox_contents.before_text, "Hi Marcus");
  assertEquals((wisprBody("A", "zh", [], "") as { language: string[] }).language, ["zh"]);
});

Deno.test("a 16 kHz mono 16-bit WAV is recognized from its header; anything else isn't", () => {
  const wav = (rate: number, channels: number, bits: number) => {
    const v = new DataView(new ArrayBuffer(44)), w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, "RIFF"); v.setUint32(4, 36, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, channels, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * channels * bits / 8, true); v.setUint16(32, channels * bits / 8, true); v.setUint16(34, bits, true); w(36, "data"); v.setUint32(40, 0, true);
    return new Uint8Array(v.buffer);
  };
  assert(isWav16k(wav(16000, 1, 16)));
  assert(!isWav16k(wav(48000, 1, 16)) && !isWav16k(wav(16000, 2, 16)) && !isWav16k(wav(16000, 1, 8)));
  assert(!isWav16k(new TextEncoder().encode("OggS........................................")));
});
