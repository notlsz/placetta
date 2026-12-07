# Voice: how Placetta hears each language

The founder, 2026-12-06: "make each language 9.5, look for the best open source repository, SDK and APIs for each,
the simplest yet highest accuracy, find heuristics for each, build a general intelligence that improves each language's
accuracy." This is what was chosen, why, what it measures, and what is still missing. Code:
`supabase/functions/_shared/dictation.ts` (the ears, the editor), `_shared/wordsnap.ts`, `_shared/phonetic.ts`,
`_shared/soundalike.ts`, `_shared/dialect.ts`, `src/speech.ts`, `src/hooks.ts`, `src/Composer.tsx`.

## The pipeline, for every language

1. The ear. The server's best ear for the language when it has a key for one (`earsFor`), else the browser's own
   recognizer, told the business's words where it can be (Chrome 140+ `phrases`), its best guess for them taken
   (`pickHeard`).
2. The business's words put back before any model, also where they were heard as sound-alikes (`snapWords`,
   `snapSoundAlikes`), each language written as its people write it (`writeWu`, `traditional`).
3. The person's own corrections, learned on their device and made again (`learnFixes`, `applyFixes`).
4. The editor (Claude's fast model): filler, self-corrections, punctuation, numbers as typed, with Odelia's last
   message, the box's text, the browser's other guesses and the corrections as context.

## The ear for each language (one key for all: Alibaba's Fun-ASR)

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

The Privacy Policy's "Who processes it" (`src/legal.ts`) and the trust page must name each company that hears voice:
Alibaba Cloud (Singapore) for Fun-ASR, and voice for the ones already listed for something else (Microsoft Azure Speech,
OpenAI, Groq) and Wispr Flow. A change to the policy is the founder's (it asks everyone to accept the terms again).
List the provider on `AI_ZDR_PROVIDERS` too when zero retention is required (`alibaba`).

## Sources

- GigaSpeechBench (arXiv 2606.28884), Table 5 and Table 6.
- Qwen3-ASR Technical Report (arXiv 2601.21337); Qwen-Audio-3.1-ASR Technical Report (arXiv 2610.28711), Table 2.
- WenetSpeech-Wu (arXiv 2601.11027), Table 4.
- Alibaba Model Studio: Fun-ASR-Flash HTTP API and model page; Qwen-ASR API reference (read 2026-12-06).
- Open ASR Leaderboard (Hugging Face, arXiv 2510.06961).
