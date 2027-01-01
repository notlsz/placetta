# Voice: how Placetta hears each language

The founder, 2026-12-06: "make each language 9.5, look for the best open source repository, SDK and APIs for each,
the simplest yet highest accuracy, find heuristics for each, build a general intelligence that improves each language's
accuracy." Then, the same evening: "I dont want to pay money for these languages." So voice is free by default, and
the paid ears hear only when he turns paying on (`VOICE_PAID=1`). This is what was chosen, why, what it measures, and
what is still missing. Code: `supabase/functions/_shared/dictation.ts` (the ears, the editor), `_shared/wordsnap.ts`,
`_shared/phonetic.ts`, `_shared/soundalike.ts`, `_shared/dialect.ts`, `src/speech.ts`, `src/hooks.ts`,
`src/Composer.tsx`.

## The pipeline, for every language

1. The ear. The server's ear for the language where it has one that hears better than the browser (`earsFor`), else
   the browser's own recognizer, told the business's words where it can be (Chrome 140+ `phrases`), its best guess for
   them taken (`pickHeard`).
2. The business's words put back before any model, also where they were heard as sound-alikes (`snapWords`,
   `snapSoundAlikes`), each language written as its people write it (`writeWu`, `traditional`).
3. The person's own corrections, learned on their device and made again (`learnFixes`, `applyFixes`).
4. The editor (Claude's fast model): filler, self-corrections, punctuation, numbers as typed, with Odelia's last
   message, the box's text, the browser's other guesses and the corrections as context.

## On the device: the free ear for Chinese, Cantonese and Shanghainese (Dec 7)

The founder, 2026-12-07: "especially for the speaking in english, cantonese, and chinese make accuracy and speed 100x
better ... as great as Wispr Flow", with his research: run SenseVoice for Chinese and Cantonese inside the app, keep
Whisper or the browser for English. Open models were measured first, as the browser runs them (`src/ear`:
onnxruntime-web 1.30, WebAssembly, one thread, the same filterbank as kaldi-native-fbank to 0.01), lower is better:

| Model (int8) | English, FLEURS | Mandarin, FLEURS | Cantonese, FLEURS | Shanghainese, WenetSpeech-Wu | Download |
|---|---|---|---|---|---|
| SenseVoice-Small (Alibaba, FunASR model licence) | 5.5% | 3.4% | 9.2% | 51.5% | 240 MB |
| SenseVoice-Small tuned on WenetSpeech-Yue (ASLP-lab) | 30.6% | 7.5% | 9.4% | 47.1% | 237 MB |
| Fun-ASR-Nano-2512, its CTC head (Alibaba, Apache 2.0) | 12.0% | 8.2% | 13.6% | 31.9% | 264 MB |

FLEURS dev, 40 clips a language (people reading aloud; English counts word errors, so "40" for "forty" is one);
WenetSpeech-Wu, 60 clips of real Shanghainese conversation (yuekai/WenetSpeech-Wu-ASR-Bench). The browser runtime gives
the same numbers as sherpa-onnx's native build (Mandarin 3.8%, Cantonese 9.1% there). Speed: 0.16 seconds of work a
second of speech on this two-core Xeon, one thread; a recent laptop is faster.

### Accents and mixed speech (Dec 7)

The same way (sherpa-onnx's native build, which gives the browser's numbers), on speech nearer the people who use
Placetta, against five more open models that could run on a device; lower is better:

| Model (int8) | Mandarin, 8 regional accents (KeSpeech) | Mandarin and English in one sentence (ASCEND) | English read by Mandarin speakers (speechocean762) | Mandarin, FLEURS | Cantonese, FLEURS | Shanghainese | Download | Work a second of speech (native, one thread) |
|---|---|---|---|---|---|---|---|---|
| SenseVoice-Small (the device ear) | 19.6% | 17.1% | 11.9% | 3.8% | 9.1% | 51.5% | 240 MB | 0.05 s |
| FireRedASR2, its CTC head (Xiaohongshu) | 14.7% | 20.4% | 32.6% | 9.0% | 11.3% | 18.0% | 776 MB | 0.44 s |
| Dolphin small (DataoceanAI, Apache 2.0) | 22.0% | 36.7% | 72.1% | 9.4% | 21.2% | 48.0% | 250 MB | 0.08 s |
| Dolphin base | 27.9% | 33.8% | 83.6% | 12.2% | 19.6% | 41.3% | 104 MB | 0.04 s |
| TeleSpeech (China Telecom) | 25.2% | 45.6% | 138% | 18.0% | 59.0% | 74.7% | 341 MB | 0.06 s |
| Omnilingual ASR 300M (Meta) | not run | not run | not run | 17.4% | 29.8% | not run | 365 MB | 0.37 s |
| Whisper large-v3 (the free Groq ear's model; sherpa-onnx's int8 export, greedy) | not run | not run | 17.4% | not run | not run | not run | server | 3 s (two threads) |

KeSpeech test, 80 clips spread over its nine groups; ASCEND test, 80 clips marked mixed, Hong Kong speakers in
conversation; speechocean762 test, 80 sentences read by adults whose first language is Mandarin. SenseVoice by region:
standard Mandarin 4.8%, Northeastern 4.4%, Jiao-Liao 14%, Lan-Yin 15%, Ji-Lu 19%, Southwestern 23%, Jiang-Huai 28%,
Zhongyuan 29%, Beijing 36%. On FLEURS Cantonese sentences without a number it misses 4.9% of characters: most of its
9.1% is 四十 written where the reference has 40. English read by Mandarin speakers is heard better on the device than
by Whisper large-v3 (11.9% against 17.4%; part of Whisper's is "I am" for "I'm", and Groq runs the full model, so its
number may be lower). English still goes to Chrome and Safari live, which can't be measured here, and to the device
where a browser can't hear.

FireRedASR2 hears the strongest accents and Shanghainese far better (Zhongyuan 7%, Ji-Lu 6%, Shanghainese 18% against
Fun-ASR-Nano's 32%), but it is three times the download and nine times the work: in a browser's one WebAssembly thread
(SenseVoice runs 3.4 times slower there than natively) a five-second phrase would take about seven seconds, so the take
would fall behind the speaker. The device ear
stays SenseVoice, with Fun-ASR-Nano for Shanghainese; FireRedASR2 on a server of our own is the way to those accents,
at a server's cost (the founder's call: voice is free today).

So the app runs SenseVoice for Mandarin, Cantonese and Auto (Chinese and English mixed) and Fun-ASR-Nano for
Shanghainese (the only free model that hears Wu, about as well as Azure's wuu-CN does on GigaSpeechBench's Wu set),
once the person downloads it: an offer on the listening screen, one line with its size (`src/EarOffer.tsx`). English
stays with Chrome and Safari, which hear it live with the business's words; the device hears English only where the
browser can't (Firefox). A paid server ear the founder turns on still hears first (`dictationRoute`).

- Speed. The take is cut at each pause (`src/ear/capture.ts`, an AudioWorklet on the audio thread; where the cuts go is
  `src/ear/phrases.ts`), and each phrase is heard while the next is spoken, so Done waits only for the last phrase. Only
  speech is heard: a phrase starts 0.4 s before its first sound (60 ms or more above the room), and what's left at Done
  is heard only if someone spoke in it. On the live check's sentence that halved what the model hears (24.7 s of a 22 s
  take, its quiet included, became 11.6 s) and the words land 0.5 s after Done instead of 3.5 s, on this two-core
  machine. Every dictation, on every ear, lands in the box as soon as it is heard; the editor's version replaces it
  about a second later, only if the box still ends with it.
- Script. SenseVoice writes Cantonese in Simplified characters; the box gets Hong Kong's Traditional (傷員送往醫院後),
  as Chrome's yue-Hant-HK writes it, and any Chinese in Traditional for someone reading the app in 繁, on every route
  (`hantFor`, `inScript` in `src/speech.ts`, the 繁 button's own dictionary through `src/hantText.ts`). The business's
  names keep the characters they typed. The scorer below folds the two scripts together, so its numbers can't show this;
  `npm run test:ear` takes Cantonese and fails on a Simplified character in the box.
- Privacy. The audio never leaves the device; the text goes to the editor as before. The model comes from Hugging Face
  at a pinned commit, checked against its size and SHA-256 (Hugging Face sees the device's address, nothing else), and
  stays in the browser's cache. The app's CSP allows WebAssembly (`'wasm-unsafe-eval'`) and `huggingface.co` for this.
- Licences. SenseVoice's asks that its name and maker stay with it: the listening screen says "Heard on this device by
  Alibaba's open SenseVoice". Its licence also calls the model "for reference and learning purposes" in its
  disclaimer; Fun-ASR-Nano is Apache 2.0. onnxruntime-web is MIT.
- Checked by `npm run test:speech` sections 7 and 8 (the filterbank against kaldi-native-fbank, CTC, the tokens of both
  models, the pinned files; where phrases are cut, on made-up sound) and `npm run test:ear` (a real browser under
  production's CSP: the download, real Mandarin from a fake microphone heard a phrase at a time, the words in the box
  within 1.5 s of Done, the clip's quiet never given to the model). A fake microphone stutters when the machine is
  short of CPU, so that check asks for most of the sentence, not all of it.

## On the device: the ear that hears a place, not words (Dec 31)

On `/ask`, "Let it listen" opens the microphone and turns what a place sounds like into what it has to ask for: a dog and its
license, a crowd and the permit for where people gather, fireworks, a kitchen, a song and the society it's paid to. It hears
nothing that is said, keeps nothing and sends nothing; the model is fetched only after the press.

- The model: CED-tiny (Xiaomi, [RicherMans/CED](https://github.com/RicherMans/CED), Apache 2.0), as sherpa-onnx packs it, 6.1 MB, run by
  onnxruntime-web (MIT). `site/media/ask/ear.onnx`; both licenses lie beside it in `ear-licenses.txt`. It knows AudioSet's 527 sounds.
- The code: `src/site/ask-ear.ts` (the picture of the sound and the model, in a thread of its own), `src/site/askEar.ts` (the microphone),
  `src/ask/heard.ts` (26 sounds, how sure the model has to be of each, and which of the place's own permissions it means). The row
  comes from the same engine that answers a typed line, for the same city; where that city's list has none, it says "to confirm".
- Measured on the same machine as everything else here (two cores, no GPU): two and a half seconds of sound are heard in about 30 ms.
  The numbers are the original's to about 0.01.
- On recordings (an open sound pack, not kept here), how sure it was: a dog .81 to .84, typing .89, bees .64 to .96, a cat's purr
  .96, fireworks .62 to .89, a full bar .53 to .70, a siren .61. Not good enough, and said so: building work in 8 of 24 tries, a washing
  machine once as a boat (that sound now needs .72), footsteps as hooves (those classes are out).
- Not tested: a real phone's microphone in a real street. The tests play recordings and made-up sounds into a browser.
- Checked by `npm run test:ask-ear` (the model, the picture, a microphone's own rate, twelve cities) and `npm run test:ask-city` (the page).

## Free: what hears each language (the default)

Nothing in the pipeline below the ear costs anything: the business's words, the sound-alikes, the corrections learned
and the Shanghainese writer run in code. The editor is Claude's fast model on the account Odelia already runs on, about
$0.0001 a voice note (some 700 tokens in and 100 out at Haiku 5.5's $0.10 and $0.50 a million, `_shared/ai_cost.ts`).
The ears:

| Language | Free, nothing downloaded | With the device ear (above) | The two free accounts below add |
|---|---|---|---|
| English | the browser, live (Chrome, Edge, Safari), told the business's words (Chrome 140+) | the same; SenseVoice where the browser can't hear | Whisper where the browser can't hear |
| Mandarin | the browser, live | SenseVoice, 3.4% | nothing more |
| Cantonese | the browser, live (Chrome's yue-Hant-HK, Apple's zh-HK) | SenseVoice, 9.2% | nothing more |
| Shanghainese | Safari and iPhones (Apple's wuu-CN); Chrome hears Mandarin and says so | Fun-ASR-Nano, 31.9% | Azure's wuu-CN, 5 hours a month |
| Auto (Chinese and English mixed) | the browser, in the language they write to Odelia in | SenseVoice when they write Chinese, a phrase at a time | Whisper large v3 |

The two free accounts, each a key the founder adds to the Edge Function secrets:

- **Groq, free plan** (`GROQ_API_KEY`): sign-up takes no card; a card is asked for only to move to the paid Developer
  tier (console.groq.com, billing FAQs). Whisper large v3, about 2,000 clips and 8 hours of audio a day (its rate limits
  page as read 2026-12-06). Past a limit it answers 429 and the browser hears. The same key serves Odelia's model
  fallback (`_shared/llm.ts`).
- **Azure AI Speech, free tier F0** (`AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`): 5 hours of speech to text and 500,000
  characters of reading aloud a month, one clip at a time, never billed (azure.microsoft.com, Speech pricing). Fast
  transcription isn't offered on F0, so the free key hears through the REST API for short audio (60 seconds a request:
  longer clips go in pieces cut at a pause, `wavPieces`). Azure's sign-up asks for a card to check identity and, after
  30 days, a move to pay-as-you-go to keep the account (Azure free account FAQ): the F0 resource stays free, but other
  resources on that subscription could bill. Its five hours are kept for Shanghainese, the one language the browser
  can't hear (Cantonese stays with the browser).

Free holds while those accounts stay on their free plans: the code can't see a plan. An ear that refuses (a limit, a
month's hours used up) rests in the worker that heard the refusal, and the app hands the rest of that visit to the
browser, saying so, so no second take is lost the same way. A key set for something else never turns on an ear that
only comes paid (`usableEar`, `PAID_EARS`).

## With paying on (`VOICE_PAID=1`): the most accurate ear for each language

Independent measurements, real speech, lower is better (CER for Chinese, WER for English):

| | Fun-ASR (Alibaba) | Qwen3-ASR | Azure | GPT-4o Transcribe | Whisper large v3 |
|---|---|---|---|---|---|
| Cantonese, GigaSpeechBench | **6.13** (realtime) | 11.63 (Flash), 7.13 (1.7B open) | 11.77 | 19.29 | 39.75 |
| Wu (Shanghainese), GigaSpeechBench | **16.96** (realtime) | 31.93 (Flash), 24.20 (1.7B open) | 33.70 | 74.59 | 73.32 |
| Chinese-accented English, GigaSpeechBench | 13.27 (realtime) | 16.67 (Flash) | 17.35 | 66.12 | 17.28 |
| Mandarin, AISHELL-2 (Qwen-Audio-3.1-ASR report) | **1.93** (Flash) | 2.71 (1.7B) | 2.82 | 4.47 | |
| English, LibriSpeech clean / other (same report) | 1.35 / 2.51 (Flash) | 1.63 / 3.38 (1.7B) | 1.68 / 3.13 | 1.58 / 3.87 | |

Fun-ASR-Flash (`fun-asr-flash-2026-06-15`) is first for every language: one synchronous POST, base64 16 kHz WAV, the
business's words and Odelia's question as context turns, $0.000035 a second (Singapore), five minutes a clip at most,
Mandarin, Wu, Yue and 30 languages. Then Wispr Flow's API, OpenAI's gpt-transcribe, Azure (Cantonese zh-HK,
Shanghainese wuu-CN), Whisper on Groq, each where it hears the language. Newer and not wired: Alibaba's
Qwen-Audio-3.1-ASR (its own report: dialects 4.55% macro CER, person-name hotword recall 99.43%; the API reference
didn't document a synchronous call when read).

Open source, for a GPU host Placetta doesn't have yet: Qwen3-ASR-1.7B (Apache 2.0, 30 languages and 22 Chinese
dialects, context biasing; 7.13 Cantonese and 24.20 Wu on GigaSpeechBench), FireRedASR (Apache 2.0, Mandarin),
WenetSpeech-Wu's Step-Audio2-Wu-ASR (12.85 CER on WS-Wu-Bench, the best released Wu model), NVIDIA's Canary and
Parakeet for English. None runs in a Supabase function (no GPU, 256 MB); each needs its own host.

## Heuristics, by language (each measured, each run over right text)

- English: Metaphone's consonant keys put a name back when the words heard can't be anything else ("moon leave tea",
  "cellar permit", "oh delia"); spelled-out filing letters (LLC, EIN); contractions' lost apostrophes; a plural said is
  a plural kept.
- Mandarin: the fuzzy pinyin of accents (z/zh, c/ch, s/sh, n/l, r/l, hu/f, an/ang, en/eng, in/ing).
- Cantonese: Hong Kong's lazy sounds (n/l, ng-, gw/kw before o, -ng/-n, -k/-t), jyutping readings, traditional
  characters where an ear wrote simplified.
- Shanghainese: Shanghai's own words in standard Chinese (阿拉 我们, 侬 你, 明朝 明天, 啥辰光 什么时候), names and
  Mandarin words that look alike left alone (阿拉伯, 砍伐), Mandarin's fuzzy pinyin for the accent.
- All: letters and digits are never "a word said twice"; the browser's guess holding the business's words.

`scripts/eval/dictation-safe.ts` runs every FLEURS dev and test sentence (1,486 in three languages) through all of it:
none may change.

## The learning loop

What someone changes in the box after dictating is what the ear got wrong for them. `corrections` finds each short
span changed in a message mostly kept, `learnFixes` counts it on the device, and the same correction seen twice is made
on its own the next time (`applyFixes`), before any model. Seen once, it is a hint to the editor, and what it was
corrected to is a word the ear is told to expect. Never learned: a message rewritten, an addition or a deletion, case,
spacing or punctuation, a little word for another (a, the, 的), a number or a date (a change of mind), an English word
for one that doesn't sound like it. One English word for another ("page" for Paige) stays a hint however often, since
the same word can be meant elsewhere.

## Measured (scripts/eval/dictation-edit.ts, no model; the cases are written, not recorded)

| | As the browser wrote it | Without a model |
|---|---|---|
| Everyday, 22 cases | 16.9% | 5.8% (all of it self-corrections, the editor's) |
| Accents and sound-alikes, 11 cases | 16.4% | 0.0% |
| Shanghainese, 3 cases | 30.8% | 2.6% |

Not measured yet: any ear on real speech (`scripts/eval/dictation-ears.ts`, FLEURS; no ear key is a repository
secret), the editor (no model key is a repository secret), Shanghainese on real speech (FLEURS has no Wu).

## Before a speech key is set

The Privacy Policy's "Who processes it" (`src/legal.ts`) and the trust page must name each company that hears voice.
Free: Groq and Microsoft Azure Speech, both listed already for something else (models, reading aloud), not yet for
voice. Paid: Alibaba Cloud (Singapore) for Fun-ASR, OpenAI, and Wispr Flow. A change to the policy is the founder's (it
asks everyone to accept the terms again). List the provider on `AI_ZDR_PROVIDERS` too when zero retention is required
(`groq`, `azure_speech`, `alibaba`).

## Sources

- GigaSpeechBench (arXiv 2606.28884), Table 5 and Table 6.
- Qwen3-ASR Technical Report (arXiv 2601.21337); Qwen-Audio-3.1-ASR Technical Report (arXiv 2610.28711), Table 2.
- WenetSpeech-Wu (arXiv 2601.11027), Table 4.
- Alibaba Model Studio: Fun-ASR-Flash HTTP API and model page; Qwen-ASR API reference (read 2026-12-06).
- Azure AI Speech: pricing (F0: 5 audio hours a month of real-time speech to text), Speech service quotas and limits
  (fast transcription "Not applicable" to F0; one request at a time), Speech to text REST API for short audio,
  language support (wuu-CN, zh-HK real-time), Azure free account FAQ (read 2026-12-06).
- Groq: rate limits and billing FAQs (console.groq.com, read 2026-12-06).
- The device ear's models: FunAudioLLM/SenseVoiceSmall and FunAudioLLM/Fun-ASR-Nano-2512 (Hugging Face model cards),
  sherpa-onnx's int8 exports (csukuangfj on Hugging Face, the commits pinned in `src/ear/models.ts`), the FunASR model
  licence (github.com/modelscope/FunASR, MODEL_LICENSE), ASLP-lab/WSYue-ASR, FLEURS (google/fleurs, CC BY 4.0),
  WenetSpeech-Wu-ASR-Bench (read 2026-12-07).
- Open ASR Leaderboard (Hugging Face, arXiv 2510.06961).
