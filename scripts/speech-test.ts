// npm run test:speech: what talking to Odelia leaves in the message box, and what it costs.
//   1. cleanSpeech takes out um, uh, 嗯 and 呃 and a word said twice, and leaves every other word as said
//   2. the voice-note path (Whisper on Groq) stays far under the founder's $1 a store a month for voice, at heavy use
import { EARS as SERVER_EAR_NAMES } from "../supabase/functions/_shared/dictation";
import { fbank, lfr, cmvn } from "../src/ear/fbank";
import { greedy, metaOf, readTokens, spell } from "../src/ear/ctc";
import { EAR_MODELS, earMegabytes, earModelFor, senseLang } from "../src/ear/models";
import { joinPhrases } from "../src/ear/join";
import { Phraser } from "../src/ear/phrases";
import { applyFixes, appleEar, autoLang, cleanSpeech, corrections, dictationRoute, dictationWords, fixHints, fixWords, hantFor, hearsHere, inScript, learnFixes, readFixes, SERVER_EARS, joinHeard, lastReply, newTerms, pickHeard, readResults, snapWords, typedTerms, recognizerTag, sttCost, STT_DAILY_SECONDS, STT_USD_PER_HOUR, VOICE_LANGS, wantsWav, wavBytes, type Ear, type VoiceLang } from "../src/speech";

let failed = 0, passed = 0;
const eq = (got: string, want: string, what: string) => { if (got === want) passed++; else { failed++; console.error(`  FAIL ${what}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`); } };
const ok = (c: boolean, what: string) => { if (c) passed++; else { failed++; console.error("  FAIL " + what); } };

console.log("1. cleanup");
eq(cleanSpeech("um so I need the uh health permit for my shop", "en"), "So I need the health permit for my shop", "um and uh go, the rest stays");
eq(cleanSpeech("file the the sign permit", "en"), "File the sign permit", "a word said twice");
eq(cleanSpeech("I had had enough of that that is true", "en"), "I had had enough of that that is true", "had had and that that are real English");
eq(cleanSpeech("Uh, what's due this week?", "en"), "What's due this week?", "a leading uh and its comma");
eq(cleanSpeech("  hmm   i think   we open in march ", "en"), "I think we open in march", "spaces, a capital, I");
eq(cleanSpeech("I like the plan", "en"), "I like the plan", "\"like\" as a word stays");
eq(cleanSpeech("嗯，我要在法拉盛开一家奶茶店", "zh"), "我要在法拉盛开一家奶茶店", "a leading 嗯");
eq(cleanSpeech("呃 帮我查一下卫生许可。嗯，什么时候到期", "zh"), "帮我查一下卫生许可。什么时候到期", "呃 and 嗯 between sentences");
eq(cleanSpeech("那个营业执照就是下个月到期", "zh"), "那个营业执照就是下个月到期", "那个 and 就是 carry meaning and stay");
eq(cleanSpeech("", "en"), "", "nothing said");
eq(cleanSpeech("um uh", "en"), "", "only filler");
eq(cleanSpeech("renew the l l c", "en"), "Renew the l l c", "letters spelled out are never a word said twice");
eq(cleanSpeech("call 5 5 5 1 2 1 2", "en"), "Call 5 5 5 1 2 1 2", "digits said one by one are never a word said twice");
eq(cleanSpeech("I I think so", "en"), "I think so", "a stammered I is");
eq(cleanSpeech("whats due and dont forget the sign", "en"), "What's due and don't forget the sign", "a contraction's lost apostrophe is put back");
eq(cleanSpeech("its fine were ready lets go", "en"), "Its fine were ready lets go", "never where the word without one is a word");
eq(cleanSpeech("send the IM log", "en"), "Send the IM log", "never an acronym");

console.log("2. cost");
const perMinute = sttCost(60);
ok(Math.abs(perMinute - STT_USD_PER_HOUR / 60) < 1e-9, `a minute costs $${perMinute.toFixed(5)}`);
// heavy use, all on the paid path (no browser speech recognition at all): 10 voice notes a day of 30 seconds, every
// day of the month, each billed at least 10 seconds
const heavy = 30 * 10 * sttCost(30);
ok(heavy < 1, `heavy voice notes, a store a month: $${heavy.toFixed(3)} (under $1)`);
// absurd use: talking all day; the day's voice budget stops the server's ear at STT_DAILY_SECONDS, then the browser hears
const absurd = 30 * sttCost(STT_DAILY_SECONDS);
ok(absurd < 50 * 0.05, `at the daily cap every day, a store a month: $${absurd.toFixed(2)} (under 5% of the $50 ceiling)`);
ok(STT_DAILY_SECONDS >= 15 * 60, `the cap leaves at least 15 minutes of server hearing a day (${STT_DAILY_SECONDS} seconds)`);
console.log(`   a minute $${perMinute.toFixed(5)}, heavy month $${heavy.toFixed(3)}, at the daily cap $${absurd.toFixed(2)}`);

console.log("3. Wispr Flow's way: the language heard, the business's words, words learned, WAV for Wispr's API");
eq(recognizerTag("yue", "zh", false), "yue-Hant-HK", "Cantonese live in Chrome and Edge");
eq(recognizerTag("yue", "en", true), "zh-HK", "Cantonese live in Safari and on an iPhone (Apple's name for it)");
eq(recognizerTag("auto", "zh", false), "zh-CN", "auto live falls back to the page's language");
eq(recognizerTag("en", "zh", true), "en-US", "English chosen on a Chinese page");
// Shanghainese (the founder, Dec 6: "also allow 上海language"): Apple's recognizer lists wuu-CN; Chrome's has no Wu
eq(recognizerTag("wuu", "en", true), "wuu-CN", "Shanghainese live in Safari and on an iPhone");
eq(recognizerTag("wuu", "zh", false), "zh-CN", "Shanghainese in Chrome: Mandarin, the nearest it hears");
ok(!hearsHere("wuu", false) && hearsHere("wuu", true) && hearsHere("yue", false) && hearsHere("zh", false), "only Shanghainese is a language a browser may not hear, and Apple's does");
const wuu = VOICE_LANGS.find(v => v.k === "wuu");
ok(wuu?.en === "Shanghainese" && wuu?.zh === "上海话" && wuu?.native === "上海闲话", "the menu names it in English, in Chinese, and as Shanghai says it");
eq(dictationRoute({ server: true, ear: "azure", lang: "wuu", live: true }), "server", "Shanghainese goes to Azure's wuu-CN when the server has it");
eq(dictationRoute({ server: true, ear: null, lang: "wuu", live: true }), "browser", "and to the browser when it hasn't");
ok(SERVER_EAR_NAMES.every(e => (SERVER_EARS as readonly string[]).includes(e)), "the app knows every ear the server can name (an unknown one would be read as none)");
ok(wantsWav("alibaba") && wantsWav("azure") && wantsWav("wispr") && !wantsWav("openai"), "Fun-ASR gets 16 kHz WAV, as it asks");
eq(dictationRoute({ server: true, ear: "alibaba", lang: "en", live: true }), "server", "English goes to Fun-ASR when the server has it");
ok(appleEar("Apple Computer, Inc.") && !appleEar("Google Inc.") && !appleEar(""), "Apple's recognizer is told by navigator.vendor");
// where a dictation is heard: never sent to a server with no ear (production had none on Dec 5: every clip failed)
const route = (server: boolean, ear: Ear | null, lang: VoiceLang, live: boolean) => dictationRoute({ server, ear, lang, live });
eq(route(true, "none", "auto", true), "browser", "a server with no ear: auto is heard live by the browser");
eq(route(true, "none", "yue", true), "browser", "a server with no ear: Cantonese is heard live by the browser");
eq(route(true, null, "auto", true), "browser", "an ear not yet known counts as none");
eq(route(true, "none", "en", false), "none", "no recognizer and no ear: nothing can hear, said at once");
eq(route(true, "whisper", "auto", true), "server", "Whisper on: auto (mixed Chinese and English) goes to the server");
eq(route(true, "azure", "yue", true), "server", "an ear for Cantonese: Cantonese goes to the server");
eq(route(true, "openai", "en", true), "server", "an ear that hears English better than the browser: English goes to it (Dec 6)");
eq(route(true, null, "en", true), "browser", "no ear listed for the language: the browser hears it live");
eq(route(true, "whisper", "zh", false), "server", "no recognizer: the server hears the clip");
eq(dictationRoute({ server: true, ear: null, any: "whisper", lang: "yue", live: false }), "server", "no recognizer and no ear for the language: any ear the server has");
eq(dictationRoute({ server: true, ear: null, any: "whisper", lang: "yue", live: true }), "browser", "a browser that hears takes a language the server's ears don't hear better");
eq(route(false, "openai", "auto", true), "browser", "the sample and the preview never send a clip");
const EARS: (Ear | null)[] = ["wispr", "openai", "azure", "whisper", "none", null];
for (const s of [true, false]) for (const e of EARS) for (const a of EARS) for (const l of ["auto", "en", "zh", "yue"] as VoiceLang[]) for (const live of [true, false]) {
  const r = dictationRoute({ server: s, ear: e, any: a, lang: l, live });
  const real = (x: Ear | null) => !!x && x !== "none";
  ok(r !== "server" || (s && (real(e) || real(a))), `never the server without an ear (${s} ${e} ${a} ${l} ${live})`);
  ok(r !== "none" || !live, `a live recognizer is used when the server has no ear (${s} ${e} ${l})`);
  ok(r !== "browser" || !(s && real(e)), `an ear for the language is always used over the browser (${e} ${l})`);
}
ok(wantsWav("wispr") && wantsWav("azure") && !wantsWav("openai") && !wantsWav("whisper") && !wantsWav(null), "WAV for Wispr Flow and Azure, the recording as it is for the rest");
// the device ear (Dec 7: SenseVoice and Fun-ASR on this device, free): after a paid server ear, before a free one
eq(dictationRoute({ server: true, ear: "alibaba", lang: "yue", live: true, device: true }), "server", "a paid ear the founder turned on still hears first");
eq(dictationRoute({ server: true, ear: "azure", lang: "wuu", live: true, device: true }), "device", "the device ear before Azure's free hours");
eq(dictationRoute({ server: true, ear: "whisper", lang: "auto", live: true, device: true }), "device", "and before Groq's Whisper");
eq(dictationRoute({ server: false, ear: null, lang: "zh", live: true, device: true }), "device", "in the sample too: nothing leaves the device");
eq(dictationRoute({ server: true, ear: null, lang: "en", live: true, device: true }), "browser", "English stays with a browser that hears it live");
eq(dictationRoute({ server: true, ear: null, lang: "en", live: false, device: true }), "device", "and goes to the device where the browser can't hear (Firefox)");
eq(dictationRoute({ server: true, ear: "azure", lang: "wuu", live: true, device: false }), "server", "no model on the device: as before");
for (const s of [true, false]) for (const e of EARS) for (const l of ["auto", "en", "zh", "yue", "wuu"] as VoiceLang[]) for (const live of [true, false]) {
  const r = dictationRoute({ server: s, ear: e, lang: l, live, device: true });
  ok(r !== "none", `with the device ear something always hears (${s} ${e} ${l} ${live})`);
  ok(r !== "browser" || (l === "en" && live), `the browser only for English it hears live (${s} ${e} ${l} ${live})`);
}

const words = dictationWords({ business: { en: "Moonleaf Tea", zh: "月叶茶" }, stores: [{ name: { en: "Flushing" }, address: "136-20 38th Ave, Flushing, NY 11354" }],
  apps: [{ name: { en: "H-1B visa petition (Form I-129)" }, agency: { en: "U.S. Citizenship and Immigration Services (USCIS)", zh: "美国公民及移民服务局" } }, { name: { en: "Seller's permit" }, agency: { en: "California Department of Tax and Fee Administration (CDTFA)" } }] });
for (const w of ["Moonleaf Tea", "月叶茶", "Flushing", "I-129", "USCIS", "CDTFA", "Seller's permit"]) ok(words.includes(w), `the business's words include ${w}`);
ok(words.length <= 80 && new Set(words.map(w => w.toLowerCase())).size === words.length, "at most 80, no two alike");
eq(JSON.stringify(newTerms("send this to page", "Send this to Paige")), JSON.stringify(["Paige"]), "a name typed over what was heard is learned");
eq(JSON.stringify(newTerms("file the i one twenty nine", "File the I-129")), JSON.stringify(["I-129"]), "a form number typed over the words is learned");
eq(JSON.stringify(newTerms("请联系旧金山的门店", "请联系三藩市的门店")), JSON.stringify(["三藩市"]), "a Chinese name retyped is learned as typed");
eq(JSON.stringify(newTerms("Open billing", "Open billing")), "[]", "nothing changed, nothing learned");
eq(JSON.stringify(newTerms("can you file it", "Can you file it? Thanks")), "[]", "capitals at a sentence's start aren't names");
const wav = new Uint8Array(wavBytes(new Float32Array([0, 0.5, -0.5, 1, -1]), 16000));
const head = (o: number, n: number) => String.fromCharCode(...wav.slice(o, o + n));
const v = new DataView(wav.buffer);
ok(head(0, 4) === "RIFF" && head(8, 4) === "WAVE" && v.getUint32(24, true) === 16000 && v.getUint16(22, true) === 1 && v.getUint16(34, true) === 16, "a 16 kHz mono 16-bit WAV header");
ok(wav.length === 44 + 5 * 2 && v.getInt16(44 + 3 * 2, true) === 0x7fff && v.getInt16(44 + 4 * 2, true) === -0x8000, "samples clipped to 16 bits");


console.log("4. the browser's take, kept whole, and Auto in the language they write in");
const rr = readResults([{ isFinal: true, alts: ["file my sellers permit", "file my seller's permit", "file my cellar permit"] }, { isFinal: true, alts: [" for Moonleaf", " for moon leaf"] }, { isFinal: false, alts: [" T"] }]);
eq(rr.final, "file my sellers permit for Moonleaf", "settled phrases are kept, in order");
eq(rr.interim, " T", "what's still being heard is apart");
eq(rr.alts.join(" | "), "file my seller's permit | file my cellar permit | for moon leaf", "the other guesses for settled phrases go to the editor");
const W = ["Moonleaf Tea", "Seller's permit", "陈品村"];
eq(readResults([{ isFinal: true, alts: ["file my cellar permit", "file my seller's permit"] }], W).final, "file my seller's permit", "the guess holding the business's word is taken");
eq(readResults([{ isFinal: true, alts: ["file my cellar permit", "file my seller's permit"] }], W).alts.join(" | "), "file my cellar permit", "and the browser's first goes to the editor");
eq(pickHeard(["open moon leaf tea", "open moon leaf t"], W), 0, "a tie keeps the browser's first");
eq(pickHeard(["帮我查陈频村", "帮我查陈品村"], W), 1, "a Chinese name too");
eq(pickHeard(["file it"], W), 0, "one guess: nothing to choose");
eq(readResults([{ isFinal: false, alts: ["file my cellar", "file my seller's permit"] }], W).interim, "file my cellar", "what's still being heard isn't chosen for");
eq(joinHeard("file my permit", "and the sign"), "file my permit and the sign", "two sessions in English: a space between");
eq(joinHeard("帮我申请", "营业执照"), "帮我申请营业执照", "two sessions in Chinese: none between");
eq(joinHeard("", "  start"), "start", "the first session");
eq(autoLang(["帮我查一下卫生许可", "什么时候到期"], "en"), "zh", "an English page, a person who writes Mandarin: Auto hears Mandarin");
eq(autoLang(["幫我睇下個牌照幾時到期", "唔該，係咪要續期"], "en"), "yue", "written Cantonese: Auto hears Cantonese");
eq(autoLang(["what's due this week", "file the health permit"], "zh"), "en", "a Chinese page, a person who writes English: English");
eq(autoLang([], "zh"), "zh", "nothing written yet: the page's language");
eq(autoLang(["ok"], "en"), "en", "too little to tell: the page's language");
eq(autoLang(["Please file the EIN for 陈品村 LLC today"], "en"), "en", "English with a Chinese name: English");

console.log("5. more of the business's own words, and what Odelia just asked");
const typed = typedTerms(["Can you file the DBA for Golden Dragon Tea LLC", "send DE 1 and I-129 to my accountant", "我们在法拉盛开店", "OK thanks"]);
for (const w of ["Golden Dragon Tea LLC", "DBA", "DE 1", "I-129"]) ok(typed.includes(w), `typed: ${w} is learned from what they wrote`);
ok(!typed.includes("Can") && !typed.includes("OK"), "a sentence's first word and OK aren't names");
const rich = dictationWords({ business: { en: "Moonleaf Tea" }, entities: [{ name: "Moonleaf Tea Holdings LLC" }], stores: [{ name: { en: "Flushing" }, address: "136-20 38th Ave, Flushing, NY 11354" }],
  facts: [{ label: { en: "Owner" }, value: { en: "Mei Chen" } }, { label: { en: "EIN" }, value: { en: "12-3456789" } }, { label: { en: "Legal name" }, value: { en: "Moonleaf Tea Holdings LLC" } }] }, ["Golden Dragon Tea LLC"]);
for (const w of ["Moonleaf Tea Holdings LLC", "Mei Chen", "136-20 38th Ave", "Golden Dragon Tea LLC"]) ok(rich.includes(w), `the words include ${w}`);
ok(!rich.includes("12-3456789"), "an ID number is never a word to listen for");
eq(lastReply([{ kind: "user" }, { kind: "turn", reply: { text: [{ en: "What's the legal name?", zh: "公司的法定名称是什么？" }] } }, { kind: "user" }], false), "What's the legal name?", "what Odelia said last");
eq(lastReply([{ kind: "turn", reply: { text: [{ en: "Which store?", zh: "哪家门店？" }] } }], true), "哪家门店？", "in the page's language");
eq(lastReply([], false), "", "nothing said yet");
eq(snapWords("file for moon leaf tea", ["Moonleaf Tea"]).text, "file for Moonleaf Tea", "the browser's take gets the business's words back before anything else");

console.log("6. every correction makes the next dictation right (Dec 6: the founder's \"general intelligence\")");
const pairs = (a: { from: string; to: string }[]) => a.map(p => `${p.from}→${p.to}`).join(" | ");
eq(pairs(corrections("file my cellar permit for moon lead tea", "File my seller's permit for Moonleaf Tea.")), "cellar→seller's | moon lead→Moonleaf", "each span heard wrong, with what stands for it");
eq(pairs(corrections("帮我查一下陈频村的执照", "帮我查一下陈品村的执照")), "陈频村→陈品村", "one character of a Chinese name is learned as the name");
eq(pairs(corrections("藍記粉麵嘅牌幾時到期", "南記粉麵嘅牌幾時到期")), "藍記→南記", "Cantonese the same way, at the start of a sentence with what follows");
eq(pairs(corrections("can you file it for me", "Never mind, I'll call the county myself tomorrow")), "", "a message mostly rewritten teaches nothing");
eq(pairs(corrections("send it to paige", "Send it to Paige.")), "", "case and punctuation are the editor's");
eq(pairs(corrections("file the permit", "file the permit today")), "", "an addition isn't a mishearing");
eq(pairs(corrections("um file the permit", "file the permit")), "", "nor is a deletion");
eq(pairs(corrections("file a permit", "file the permit")), "", "a little word for another is grammar");
eq(pairs(corrections("我的执照", "我得执照")), "", "a little character for another (的 for 得) is grammar");
eq(pairs(corrections("周五去交材料", "周一去交材料")), "", "a date changed is a change of mind, never learned");
eq(pairs(corrections("the fee is fifteen dollars", "the fee is fifty dollars")), "", "so is a number");
// bug hunt, Dec 7: a day or a time changed is a change of plan, never learned, however often it repeats
eq(pairs(corrections("我们明天去交材料", "我们后天去交材料")), "", "明天 to 后天 is a change of plan");
eq(pairs(corrections("听日交表", "後日交表")), "", "Cantonese 听日 to 後日 the same");
eq(pairs(corrections("file it on monday please", "file it on sunday please")), "", "Monday to Sunday is a change of plan");
eq(pairs(corrections("周日去交材料", "周末去交材料")), "", "周日 to 周末 the same");
eq(pairs(corrections("call me tonight about it", "call me tomorrow about it")), "", "tonight to tomorrow the same");
eq(pairs(corrections("帮我查一下陈月村的执照", "帮我查一下陈悦村的执照")), "陈月村→陈悦村", "a name with 月 in it is still learned");
eq(applyFixes("我们明天去", [{ from: "明天去", to: "后天去", n: 9, at: 0 }]).text, "我们明天去", "a stored day change is never made, however often seen");
eq(fixHints([{ from: "monday", to: "sunday", n: 4, at: 0 }]).length, 0, "nor given to the editor as a hint");
eq(pairs(corrections("file the health permit today", "file the sign permit today")), "", "a different word, not one that sounds like it, is a change of mind");
eq(pairs(corrections("send it to page now", "send it to Paige now")), "page→Paige", "a word that sounds like the one meant is a mishearing");
const F = (from: string, to: string, n: number) => ({ from, to, n, at: 0 });
eq(applyFixes("file for moon lead tea", [F("moon lead", "Moonleaf", 2)]).text, "file for Moonleaf tea", "seen twice: made again");
eq(applyFixes("file for moon lead tea", [F("moon lead", "Moonleaf", 1)]).text, "file for moon lead tea", "seen once: only a hint");
eq(applyFixes("Moon Lead and moon leader", [F("moon lead", "Moonleaf", 2)]).text, "Moonleaf and moon leader", "whole words, whatever their case; never inside another");
eq(applyFixes("turn to the next page", [F("page", "Paige", 5)]).text, "turn to the next page", "one English word for another stays a hint, however often: the editor judges it");
eq(applyFixes("帮我查一下陈频村的发票", [F("陈频村", "陈品村", 3)]).text, "帮我查一下陈品村的发票", "Chinese where the same characters are");
eq(applyFixes("ask oh delia", [F("oh delia", "Odelia", 2), F("delia", "Delia", 2)]).text, "ask Odelia", "the longest first");
eq(fixWords([F("cellar", "seller's", 1), F("moon lead", "Moonleaf", 2)]).join(", "), "seller's, Moonleaf", "what each was corrected to is a word to expect");
eq(fixHints([F("a", "b", 1)]).length, 1);
// learned on this device, counted: the same correction twice is made on its own the third time
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
learnFixes("file for chen pin soon", "file for Chenpincun", 1);
eq(applyFixes("file for chen pin soon", readFixes()).text, "file for chen pin soon", "once: not yet");
learnFixes("send chen pin soon the form", "send Chenpincun the form", 2);
eq(readFixes()[0].n, 2, "the same correction twice counts twice");
eq(applyFixes("is chen pin soon open", readFixes()).text, "is Chenpincun open", "twice: made on its own the next time");
delete (globalThis as unknown as { localStorage?: unknown }).localStorage;

console.log("7. the device ear (Dec 7): Kaldi's filterbank, the models' scores read as text, a take joined phrase by phrase");
{
  // a 440 Hz and a 1,500 Hz tone, 50 ms: kaldi-native-fbank gives these (bins 0, 5, 10, 20, 40, 79 of each frame)
  const KNF = [[10.631, 11.398, 11.768, 14.428, 14.614, 12.078], [13.307, 13.043, 13.283, 13.766, 14.476, 11.38], [13.326, 12.949, 12.962, 13.468, 14.585, 11.821]];
  const x = Float32Array.from({ length: 800 }, (_, n) => 0.3 * Math.sin((2 * Math.PI * 440 * n) / 16000) + 0.1 * Math.sin((2 * Math.PI * 1500 * n) / 16000));
  const f = fbank(x);
  eq(f.frames, 3, "50 ms is three 25 ms frames every 10 ms, none past the end");
  const worst = Math.max(...KNF.flatMap((row, i) => row.map((v, j) => Math.abs(f.feats[i * 80 + [0, 5, 10, 20, 40, 79][j]] - v))));
  ok(worst < 0.01, `the filterbank matches kaldi-native-fbank to ${worst.toFixed(4)} (SenseVoice and Fun-ASR were trained on it)`);
  const l = lfr(new Float32Array(20 * 80).map((_, i) => i), 20, 7, 6);
  ok(l.frames === 3 && l.feats.length === 3 * 560 && l.feats[560] === 6 * 80, "seven frames side by side, every sixth (sherpa-onnx's low frame rate)");
  const c = cmvn(Float32Array.of(1, 2, 3, 4), Float32Array.of(-1, -2), Float32Array.of(2, 0.5));
  ok(c[0] === 0 && c[1] === 0 && c[2] === 4 && c[3] === 1, "the model's own normalization, number by number");
  const meta = metaOf({ lang_zh: "3", lang_auto: "0", with_itn: "14", without_itn: "15", lfr_window_size: "7", lfr_window_shift: "6", neg_mean: "1,2", inv_stddev: "3,4" });
  ok(meta.kind === "sense_voice" && meta.blank === 0 && meta.langIds?.zh === 3 && meta.negMean?.length === 2, "SenseVoice's metadata: its blank, languages and normalization");
  ok(metaOf({ blank_id: "60514", lfr_window_size: "7", lfr_window_shift: "6" }).kind === "fun_asr_nano", "Fun-ASR's: its blank is its last token");
  // the best token a frame, repeats merged, blanks dropped
  const lg = (rows: number[]) => { const v = 5, o = new Float32Array(rows.length * v); rows.forEach((r, t) => { o[t * v + r] = 1; }); return o; };
  eq(greedy(lg([0, 2, 2, 0, 2, 3, 3, 1]), 8, 5, 0).join(","), "2,2,3,1", "CTC: a repeat counts once unless a blank comes between");
  const toks = readTokens("<unk> 0\n<|zh|> 1\n<|NEUTRAL|> 2\n<|Speech|> 3\n<|withitn|> 4\n▁file 5\n▁my 6\n▁permit 7\n许 8\n可 9");
  eq(spell([1, 2, 3, 4, 5, 6, 7], toks, "sense_voice").text, "file my permit", "SentencePiece: ▁ starts a word");
  eq(spell([1, 2, 3, 4, 8, 9], toks, "sense_voice").lang, "zh", "the language it heard is its first token");
  eq(spell([0, 1], ["6K4=", "uOWPrw=="], "fun_asr_nano").text, "许可", "Fun-ASR: bytes in base64, read as UTF-8 together, a character split across tokens included");
  eq(joinPhrases(["我们明天去。", "办营业执照。"]), "我们明天去。办营业执照。", "phrases in Chinese join without a space");
  eq(joinPhrases(["File my seller's permit.", "For Moonleaf Tea."]), "File my seller's permit. For Moonleaf Tea.", "and with one in English");
  eq(joinPhrases(["走向混乱。", "。", " "]), "走向混乱。", "a phrase that heard only a stop adds nothing (CI's take ended 混乱。。)");
  eq(earModelFor("wuu"), "funasr-nano", "Shanghainese is Fun-ASR's (the one free model that hears Wu)");
  ok((["auto", "en", "zh", "yue"] as VoiceLang[]).every((v) => earModelFor(v) === "sensevoice"), "every other language SenseVoice's");
  eq([senseLang("zh"), senseLang("yue"), senseLang("en"), senseLang("auto"), senseLang("wuu")].join(","), "zh,yue,en,auto,auto", "SenseVoice is told the language chosen, or finds it");
  ok(earMegabytes("sensevoice") === 240 && earMegabytes("funasr-nano") === 264, "the offer says the download's real size");
  for (const m of Object.values(EAR_MODELS)) for (const f of [m.model, m.tokens]) ok(/^https:\/\/huggingface\.co\/csukuangfj\/[\w.-]+\/resolve\/[0-9a-f]{40}\//.test(f.url) && /^[0-9a-f]{64}$/.test(f.sha256) && f.bytes > 0, `pinned to a commit and checked: ${f.url.split("/").slice(-1)[0]}`);
}

console.log("8. the device ear hears only speech (Dec 7: on the live site Done waited 3.5 s for the quiet after the last word)");
{
  const RATE = 48000;
  let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648) * 2 - 1;
  const zeros = (s: number) => new Float32Array(Math.round(s * RATE));
  // the room: a hiss around -60 dB; a click is 20 ms as loud as speech
  const hiss = (s: number, clicksAt: number[] = []) => {
    const x = Float32Array.from({ length: Math.round(s * RATE) }, () => 0.0017 * rnd());
    for (const c of clicksAt) for (let k = Math.round(c * RATE); k < Math.round((c + 0.02) * RATE) && k < x.length; k++) x[k] = 0.1 * Math.sin(k);
    return x;
  };
  // speech-shaped: syllables of 200 ms with a 60 ms dip between them
  const speech = (s: number) => Float32Array.from({ length: Math.round(s * RATE) }, (_, n) => ((n / RATE) % 0.26 < 0.2 ? 0.1 : 0.003) * Math.sin((2 * Math.PI * 200 * n) / RATE));
  const run = (pieces: Float32Array[]) => {
    const out: number[] = [], p = new Phraser(RATE, (pcm) => out.push(pcm.length / RATE));
    const all = new Float32Array(pieces.reduce((n, x) => n + x.length, 0)); let at = 0; for (const x of pieces) { all.set(x, at); at += x.length; }
    for (let i = 0; i < all.length; i += 4096) p.push(all.slice(i, i + 4096));   // as the worklet hands it over
    return { phrases: out, rest: p.end().length / RATE };
  };
  const near = (a: number, b: number, d = 0.1) => Math.abs(a - b) <= d;
  // the live check's take: quiet, the room, a phrase, a pause, a phrase, then the room with a click or two until Done
  const a = run([zeros(1), hiss(2), speech(1.5), hiss(0.8), speech(1.2), hiss(3, [0.5, 1.2, 2])]);
  ok(a.phrases.length === 2, `two phrases, one a pause (got ${a.phrases.length})`);
  ok(near(a.phrases[0], 0.4 + 1.5 + 0.26), `the first starts 0.4 s before its first word, not with the 3 s of quiet before it (${a.phrases[0]?.toFixed(2)} s)`);
  ok(near(a.phrases[1], 0.4 + 1.2 + 0.26), `the second the same (${a.phrases[1]?.toFixed(2)} s)`);
  ok(a.rest === 0, `the quiet after the last word, clicks and all, isn't heard: Done lands at once (${a.rest.toFixed(2)} s left)`);
  // Done pressed as the last word ends: that phrase is heard, with 0.4 s either side
  const b = run([zeros(0.5), speech(2)]);
  ok(b.phrases.length === 0 && near(b.rest, 0.4 + 2), `Done right after speaking: the phrase, trimmed (${b.rest.toFixed(2)} s)`);
  // no one spoke: nothing
  const c = run([hiss(3, [0.3, 1.1, 2.4])]);
  ok(c.phrases.length === 0 && c.rest === 0, "the room and its clicks alone are never heard");
  // thirty seconds without a pause: cut at 25 at most, nothing lost
  const d = run([zeros(0.2), speech(30)]);
  const total = d.phrases.reduce((n, s) => n + s, 0) + d.rest;
  ok(d.phrases.length === 1 && d.phrases[0] <= 25 && d.phrases[0] > 20 && near(total, 30.2, 0.3), `a long phrase is cut under 25 s, and every word is kept (${d.phrases.map((s) => s.toFixed(1)).join(" + ")} + ${d.rest.toFixed(1)} s)`);
}

console.log("9. Chinese lands in the script its speaker reads (Dec 7: the device ear wrote Cantonese in Simplified)");
{
  eq(String(hantFor("yue", false)), "hk", "Cantonese in Hong Kong's Traditional, as Chrome's yue-Hant-HK writes it");
  eq(String(hantFor("yue", true)), "hk", "also for someone reading in 繁");
  eq(String(hantFor("zh", true)), "tw", "Mandarin in the forms the 繁 app shows");
  eq(String(hantFor("zh", false)), "null", "and as heard for someone reading in 简");
  eq(String(hantFor("en", false)), "null", "English as heard");
  // the site's own dictionary (the 繁 button's): Hong Kong's forms for Cantonese
  const { runInNewContext } = await import("node:vm"), { readFileSync } = await import("node:fs");
  const g: { OpenCC?: { Converter: (o: { from: string; to: string }) => (s: string) => string } } = {};
  runInNewContext(readFileSync("site/vendor/opencc-cn2t.js", "utf8"), { globalThis: g, self: g });
  const hk = g.OpenCC!.Converter({ from: "cn", to: "hk" }), tw = g.OpenCC!.Converter({ from: "cn", to: "tw" });
  eq(inScript("伤员送往医院后，打斗停止", hk, []), "傷員送往醫院後，打鬥停止", "SenseVoice's Simplified Cantonese, in Traditional");
  eq(inScript("我们明天去南记粉面拿牌照", hk, ["南記粉麵"]), "我們明天去南記粉麵拿牌照", "a business's name kept as they typed it (the dictionary writes 麵 as 麪)");
  eq(inScript("帮我查一下这里的面包店", tw, []), "幫我查一下這裡的麵包店", "Mandarin in the 繁 app's forms");
  eq(inScript("把表格交到湾里面馆", hk, ["灣裡麵館"]), "把表格交到灣裡麵館", "a name typed with Taiwan's 裡 stays so where Hong Kong's would be 裏");
  eq(inScript("明天面试", hk, ["麵"]), "明天面試", "a single character is no name: 面试 stays an interview");
  eq(inScript("File my seller's permit", hk, ["Moonleaf Tea"]), "File my seller's permit", "English is untouched");
}

console.log(failed ? `\ntest:speech FAILED: ${failed} of ${passed + failed}` : `\ntest:speech: all ${passed} checks passed`);
process.exit(failed ? 1 : 0);
