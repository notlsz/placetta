// Dictation, Wispr Flow's way (dictation.ts): the business's words, Whisper's prompt and language, the editor's rules,
// what counts as an edit, and Wispr's own request. The model is a stand-in: these check the plumbing and the guards,
// not a model's judgment.
import { assert, assertEquals } from "jsr:@std/assert@1";
import { acceptPolish, alibabaBody, alibabaSttUrl, alibabaText, altsOf, anyEars, contextFor, contextLine, snapWords, azureDefinition, azurePlainDefinition, azureSttUrl, azureText, clipSeconds, dictLang, earConfig, earsFor, isWav16k, openaiFields, openaiLanguages, openaiPlainFields, openaiText, polishDictation, polishSystem, STT_CHARS_PER_SECOND, whisperLanguage, whisperPrompt, wisprBody, wordsOf, type EarName } from "./dictation.ts";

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

Deno.test("each language goes to the ear that hears it best, of those the server has (Dec 6)", () => {
  const only = (...xs: EarName[]) => (e: EarName) => xs.includes(e);
  assertEquals(earsFor("yue", only("openai", "azure", "whisper")), ["azure", "openai"], "Cantonese: Azure's zh-HK first, never Whisper (39.8 CER on real Cantonese)");
  assertEquals(earsFor("yue", only("wispr")), [], "Wispr's API doesn't take Cantonese: the browser hears it");
  assertEquals(earsFor("en", only("whisper")), [], "Whisper alone doesn't beat a browser at one language: the browser hears it live");
  assertEquals(earsFor("auto", only("whisper")), ["whisper"], "mixed speech: even Whisper beats a browser, which hears one language at a time");
  assertEquals(earsFor("zh", only("openai", "wispr")), ["wispr", "openai"], "Wispr Flow first where it hears the language");
  assertEquals(anyEars("yue", only("whisper")), ["whisper"], "a browser that can't hear: any ear the server has");
  const none = earConfig(() => false);
  assertEquals(none, { stt: "none", ears: { auto: null, en: null, zh: null, yue: null, wuu: null }, any: null }, "no key: no ear anywhere");
  const openai = earConfig(only("openai"));
  assertEquals(openai.ears, { auto: "openai", en: "openai", zh: "openai", yue: "openai", wuu: null }, "gpt-transcribe takes no Wu");
  assertEquals(earConfig(only("openai", "azure")).ears.yue, "azure");
  assertEquals(earConfig(only("whisper")), { stt: "whisper", ears: { auto: "whisper", en: null, zh: null, yue: null, wuu: null }, any: "whisper" });
});

Deno.test("the simplest highest-accuracy ear first for every language: Alibaba's Fun-ASR, then the rest (Dec 6)", () => {
  const all = () => true;
  for (const l of ["en", "zh", "yue", "wuu", "auto"] as const) assertEquals(earsFor(l, all)[0], "alibaba", `${l}: Fun-ASR first`);
  assertEquals(earsFor("yue", all), ["alibaba", "azure", "openai"], "Cantonese: then Azure's zh-HK, then gpt-transcribe");
  const only = earConfig((e: EarName) => e === "alibaba");
  assertEquals(only, { stt: "alibaba", ears: { auto: "alibaba", en: "alibaba", zh: "alibaba", yue: "alibaba", wuu: "alibaba" }, any: "alibaba" }, "one key hears every language");
  assertEquals(alibabaSttUrl("ws-12ab"), "https://ws-12ab.ap-southeast-1.maas.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation", "the Singapore workspace endpoint");
  assertEquals(alibabaSttUrl("ws-12ab", "cn-beijing").includes(".cn-beijing.maas.aliyuncs.com/"), true);
  const b = alibabaBody("QUJD", "yue", ["Moonleaf Tea", "南記粉麵"], "邊間舖？") as { model: string; input: { messages: { role: string; content: Record<string, unknown>[] }[] }; parameters: Record<string, unknown> };
  assertEquals(b.model, "fun-asr-flash-2026-06-15");
  const [ctx, odelia, audio] = b.input.messages;
  assertEquals([ctx.role, odelia.role, audio.role], ["user", "assistant", "user"], "context turns first, the audio last, as the API asks");
  assertEquals(ctx.content[0].type, "input_text");
  assert(String(ctx.content[0].text).includes("Moonleaf Tea") && String(ctx.content[0].text).includes("南記粉麵") && String(ctx.content[0].text).includes("Odelia"), "the business's words and Odelia's name as context");
  assert(String(ctx.content[0].text).length <= 400, "400 characters a turn at most");
  assertEquals(odelia.content[0], { type: "text", text: "邊間舖？" }, "what Odelia just asked, as her turn");
  assertEquals(audio.content[0], { type: "input_audio", input_audio: { data: "data:audio/wav;base64,QUJD" } });
  assertEquals(b.parameters, { format: "wav", sample_rate: "16000" }, "Cantonese isn't hinted: it detects it itself");
  assertEquals((alibabaBody("", "zh", []) as { parameters: Record<string, unknown> }).parameters.language_hints, ["zh"]);
  assertEquals((alibabaBody("", "en", []) as { parameters: Record<string, unknown> }).parameters.language_hints, ["en"]);
  assertEquals((alibabaBody("", "wuu", []) as { parameters: Record<string, unknown> }).parameters.language_hints, undefined, "nor is Shanghainese");
  assertEquals(((alibabaBody("", "en", []) as { input: { messages: { content: { text?: string }[] }[] } }).input.messages[1].content[0].text), "OK.", "no question: a plain turn");
  const long = alibabaBody("", "en", Array.from({ length: 80 }, (_, i) => `Business word number ${i}`)) as { input: { messages: { content: { text?: string }[] }[] } };
  assert((long.input.messages[0].content[0].text ?? "").length <= 400, "many words: still 400 characters");
  assertEquals(alibabaText({ output: { text: " 帮我续期牌照 " } }), "帮我续期牌照");
  assertEquals(alibabaText({}), "");
});

Deno.test("OpenAI's gpt-transcribe: the languages hinted, the business's words as keywords, a line of context", () => {
  const f = openaiFields("auto", ["Moonleaf Tea", "CDTFA"]);
  const all = (k: string) => f.filter(([n]) => n === k).map(([, v]) => v);
  assertEquals(all("model"), ["gpt-transcribe"]);
  assertEquals(all("languages[]"), ["en", "zh"], "mixed speech: both hinted");
  assert(all("keywords[]").includes("Moonleaf Tea") && all("keywords[]").includes("CDTFA") && all("keywords[]").includes("Odelia"), "the business's words and Odelia's name");
  assertEquals(all("language"), [], "never the singular language with gpt-transcribe");
  assertEquals(openaiLanguages("yue"), ["yue"]);
  assert(/廣東話/.test(all("prompt").join("") + openaiFields("yue", []).filter(([n]) => n === "prompt").map(([, v]) => v).join("")), "Cantonese gets its context in Cantonese");
  assert(all("keywords[]").length <= 50);
  const plain = openaiPlainFields(openaiFields("yue", ["Moonleaf Tea"]));
  assertEquals(plain.map(([k]) => k), ["model", "prompt"], "a refused request goes again with the model and the context alone");
  assertEquals(openaiText({ text: "  File the seller's permit.  " }), "File the seller's permit.");
  assertEquals(openaiText(null), "");
});

Deno.test("Azure fast transcription: the locales expected, the business's words as a phrase list, the text back", () => {
  assertEquals(azureDefinition("yue", []).locales, ["zh-HK"], "Cantonese is zh-HK");
  assertEquals(azureDefinition("auto", []).locales, ["zh-CN", "en-US", "zh-HK"], "mixed: it identifies which");
  assertEquals((azureDefinition("en", ["Moonleaf Tea"]).phraseList as { phrases: string[] }).phrases.slice(0, 2), ["Moonleaf Tea", "Odelia"]);
  assert(azureSttUrl("eastus").startsWith("https://eastus.api.cognitive.microsoft.com/speechtotext/transcriptions:transcribe?api-version="));
  assert(!azureSttUrl("east us/../x").includes(" ") && !azureSttUrl("east us/../x").includes("/../"), "a region is a host name, never a path");
  assertEquals(azureText({ combinedPhrases: [{ text: "幫我續牌照。" }, { text: "唔該。" }] }), "幫我續牌照。 唔該。");
  assertEquals(azureText({}), "");
  assertEquals(azurePlainDefinition("yue"), { locales: ["zh-HK"] }, "a refused request goes again without the phrase list");
  assertEquals(azurePlainDefinition("auto"), null, "mixed speech isn't forced into one locale: the next ear takes it");
});

Deno.test("a clip counts its seconds against the day's voice budget: the longer of what the app says and what its size allows", () => {
  assertEquals(clipSeconds(32000 * 10 + 44, "audio/wav", "3"), 10, "a WAV clip's size says 10 seconds, the app said 3");
  assertEquals(clipSeconds(3000 * 20, "audio/webm", "25"), 25, "the app's 25 seconds, longer than the size says");
  assertEquals(clipSeconds(10, "audio/webm", "x"), 1, "at least a second");
  assertEquals(clipSeconds(4 * 1024 * 1024, "audio/webm", "9999"), 120, "two minutes at most");
  assertEquals(Math.floor(20000 / STT_CHARS_PER_SECOND), 1000, "the day's 20,000 hold 1,000 seconds of server hearing");
});

Deno.test("the browser's other guesses reach the editor: short, different from what was heard, at most eight", async () => {
  assertEquals(altsOf(["file my sellers permit", "file my seller's permit", "file my seller's permit", "  "], "file my sellers permit"), ["file my seller's permit"]);
  assertEquals(altsOf("nope", "x"), []);
  assertEquals(altsOf(Array.from({ length: 20 }, (_, i) => `guess ${i}`), "x").length, 8);
  let seen = "";
  await polishDictation(async (payload) => { seen = JSON.stringify(payload.messages); return { ok: true, data: { content: [{ type: "text", text: "File my seller's permit." }] } }; }, "file my sellers permit", "en", [], "", ["file my seller's permit"]);
  assert(seen.includes("other guesses") && seen.includes("file my seller's permit"), "the guesses are in the message, marked as guesses");
  let plain = "";
  await polishDictation(async (payload) => { plain = JSON.stringify(payload.messages); return { ok: true, data: { content: [{ type: "text", text: "Open billing." }] } }; }, "open billing", "en", []);
  assert(!plain.includes("other guesses"), "no guesses, no line about them");
});

Deno.test("the business's words put back where they were heard apart, before any model, and nothing else touched", () => {
  const W = ["Moonleaf Tea", "Seller's permit", "CDTFA", "EIN", "LLC", "Odelia", "Statement of Information", "Paige"];
  const snap = (t: string) => snapWords(t, W).text;
  assertEquals(snap("um can you file the sellers permit for moon leaf tea in flushing"), "um can you file the Seller's permit for Moonleaf Tea in flushing");
  assertEquals(snap("whats due for the c d t f a account"), "whats due for the CDTFA account", "letters spelled out, run together");
  assertEquals(snap("send the e i n letter"), "send the EIN letter");
  assertEquals(snap("an ein number"), "an EIN number", "an acronym said as a word");
  assertEquals(snap("renew the l l c statement of information"), "renew the LLC Statement of Information");
  assertEquals(snap("tell o delia to call"), "tell Odelia to call", "Odelia's name split");
  assertEquals(snap("send it to paige"), "send it to paige", "one word that only differs in case is the editor's to judge");
  assertEquals(snap("I like the plan"), "I like the plan", "nothing of the business's: nothing changes");
  assertEquals(snap("Moonleaf Tea is open"), "Moonleaf Tea is open", "already right: nothing changes");
  assertEquals(snap("帮我file一下sellers permit"), "帮我file一下Seller's permit", "inside Chinese too");
  assertEquals(snapWords("moon, leaf tea", W).fixed, [], "words a comma keeps apart aren't run together");
  assertEquals(snapWords("moon leaf tea", W).fixed, [{ from: "moon leaf tea", to: "Moonleaf Tea" }]);
});

Deno.test("words that only sound like the business's are put back when the run can't be anything else (phonetic.ts)", () => {
  const W = ["Moonleaf Tea", "Seller's permit", "health permit", "Marcus", "Flushing", "Chenpincun"];
  const snap = (t: string) => snapWords(t, W).text;
  assertEquals(snap("file my cellar permit for the store"), "file my Seller's permit for the store", "a term with one word heard as a sound-alike");
  assertEquals(snap("open moon leave tea in queens"), "open Moonleaf Tea in queens", "a name heard as other words, the term's own word kept");
  assertEquals(snap("ask oh delia"), "ask Odelia", "Odelia, always known, heard as two words");
  assertEquals(snap("renew the l l c"), "renew the LLC", "letters everyone spells out, always known");
  // what may be what was said stays as said
  assertEquals(snap("the mark is wrong"), "the mark is wrong", "a little word in the run: never a name");
  // found by running every FLEURS sentence through it (Dec 6): the consonants alone matched, the letters didn't
  assertEquals(snap("as Smith et al found"), "as Smith et al found", "et al has Odelia's consonants, not her letters");
  assertEquals(snap("Police said that the body"), "Police said that the body", "police said has Placetta's consonants, not its letters");
  assertEquals(snap("the sign is flashing"), "the sign is flashing", "one word heard as another single word is the editor's to judge");
  assertEquals(snap("renew the health permits"), "renew the health permits", "a plural the term hasn't is kept");
  // the term's own word in another number is what was said, even where its plural sounds like it (license, licenses)
  const terms = ["Business license", "Sales tax", "Health permits", "Seller's permit"];
  assertEquals(snapWords("renew the business licenses", terms).text, "renew the business licenses", "licenses stays plural");
  assertEquals(snapWords("file the sales taxes", terms).text, "file the sales taxes", "taxes stays plural");
  assertEquals(snapWords("renew the health permit", terms).text, "renew the health permit", "permit stays singular");
  assertEquals(snapWords("file the seller permit", terms).text, "file the Seller's permit", "a possessive not heard is still the term");
  assertEquals(snapWords("a business licence", terms).text, "a Business license", "the business's spelling of its own term");
  assertEquals(snap("help permit"), "help permit", "a different consonant is a different word");
  // what was found, for choosing among the browser's guesses (src/speech.ts pickHeard)
  assertEquals(snapWords("file the sellers permit in flushing", W).found, ["Seller's permit", "Flushing"]);
  assertEquals(snapWords("nothing here", W).found, []);
});

Deno.test("what Odelia just asked goes to the ear and the editor as context; numbers are written as typed", async () => {
  assert(contextFor("en", "What's the legal name of the business?").endsWith("Odelia just said: What's the legal name of the business?"));
  assert(contextFor("yue", "公司嘅法定名稱係乜？").includes("Odelia 刚才说：公司嘅法定名稱係乜？"));
  assertEquals(contextFor("en"), contextFor("en", "  "), "nothing asked: the plain context");
  assert(openaiFields("en", [], undefined, undefined, "Which store?").some(([k, v]) => k === "prompt" && v.includes("Which store?")));
  assert(polishSystem("en", []).includes("Numbers as a person types them"));
  let seen = "";
  await polishDictation(async (payload) => { seen = JSON.stringify(payload.messages); return { ok: true, data: { content: [{ type: "text", text: "旺角。" }] } }; }, "望角", "yue", ["旺角"], "", [], { asked: "你嘅新舖喺邊區？", alike: [{ from: "望角", to: "旺角" }] });
  assert(seen.includes("Odelia's last message") && seen.includes("你嘅新舖喺邊區？"), "the question is there, marked as context");
  assert(seen.includes("望角 → 旺角") && seen.includes("sound-alikes"), "a short sound-alike goes to the editor to judge");
});

Deno.test("Shanghainese (Dec 6, the founder: \"also allow 上海language\"): Azure's wuu-CN hears it, written as standard Chinese", () => {
  assertEquals(dictLang("wuu"), "wuu");
  const all = () => true;
  assertEquals(earsFor("wuu", all), ["alibaba", "azure"], "Fun-ASR and Azure's wuu-CN are the ears that take Wu");
  assertEquals(earsFor("wuu", (e: EarName) => e !== "azure" && e !== "alibaba"), [], "neither: no server ear, the browser hears it");
  assertEquals(earConfig(all).ears.wuu, "alibaba");
  assertEquals(earConfig((e: EarName) => e === "azure").ears.wuu, "azure", "Azure alone hears it too");
  assertEquals(earConfig((e: EarName) => e === "openai").ears.wuu, null, "gpt-transcribe never hears Wu as Mandarin");
  assertEquals(azureDefinition("wuu", ["Moonleaf Tea", "陈品村"]), { locales: ["wuu-CN"] }, "wuu-CN takes no phrase list, so none is sent");
  assertEquals(azureDefinition("yue", ["Moonleaf Tea"]).locales, ["zh-HK"], "the others are as they were");
  const rules = polishSystem("wuu", []);
  assert(rules.includes("Shanghainese") && rules.includes("standard written Chinese") && rules.includes("阿拉 我们"), "the editor writes Shanghainese the way Shanghai writes it");
  assert(!polishSystem("yue", []).includes("Shanghainese") && !polishSystem("zh", []).includes("Shanghainese"), "and only for Shanghainese");
  assert(contextLine("wuu").includes("上海话"));
  assert(contextFor("wuu", "哪家门店？").includes("Odelia 刚才说：哪家门店？"));
  assertEquals((wisprBody("", "wuu", [], "") as { language: string[] }).language, ["zh"]);
  assertEquals(openaiLanguages("wuu"), ["zh"]);
});
