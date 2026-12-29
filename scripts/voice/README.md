# The voice

What Placetta says aloud on its website, in one kind of voice: a young woman of twenty, a student in California, quick, clear and lively, talking to one person. The founder,
2026-12-27: "make the voice sound more human. Like a college girl. Not a robot. Natural", and of the first one: "more like a 20 year old college student, young, lively, smart. Not an old lady."

She is nobody. The voice was made from a description in words by Qwen3-TTS (12 Hz, 1.7B, VoiceDesign and Base; Apache-2.0) and imitates no person and
no recording. Never ask it for somebody's voice, and never give `keep.py` a recording of a person.

| File | What it does |
|---|---|
| `takes.json` | The description, the words, the seeds, and where each phrase is cut out of what came back |
| `speak.py` | Makes a voice from a description, with the maker's own package and model (VoiceDesign). Two cores and 5 GB of memory do a second of sound in about ten |
| `keep.py` | Says every other line in that same voice, one at a time, from ten seconds of the take that made it (the same maker's Base model). English and Chinese are one person |
| `phone.py` | The lines the phone says to an inspector (`src/door`), one file: `site/say/phone-<mark>.mp3`, `src/door/said.ts` |
| `film.py` | Lays a narration over the film's own music (`site/media/odelia-launch.*`, on /more) |

**When a line the phone says changes** (`say` in `src/door/data.ts`), `npm run test:sign` fails until it is spoken again. Add it to `said`,
have `keep.py` say it, find where its sound starts and ends, run `phone.py`. The 911 lines are recorded without an address and with the sample shop's; any other address is
said by the phone's own voice, whole, because two voices in one sentence are harder to follow.

**What makes a take good.** Nobody who works in this repo can hear it, so it is measured and then a person listens:

- a speech recognizer writes down every word that was asked for, also over the music, and the name comes back as "Placetta" (spell it so; "Pla-setta" is
  read as "play");
- the middle of the pitch is about 235 to 285 Hz in English, line by line, and it moves by 3.5 semitones or more. Under 210 she is no longer twenty, over 320 she is a child;
- **age is in the grain, not in the pitch.** "Mid to low, a little husky, with a touch of vocal fry" made an old woman of a twenty-two-year-old at 233 Hz; "bright, light, high, silvery" made a child at 350. What
  works: "mid to low, relaxed, clear and smooth, unmistakably young", with "not husky, not raspy, no vocal fry" and "never high-pitched or childish" both said;
- a take climbs as it goes on, sooner when it is full of questions and greetings: no more than four or five lines in one, after a first line that is always the same and is cut off;
- statements fall and questions rise: look at the pitch every tenth of a second;
- audition first: `"steps": 75` is six seconds of the very take that the same seed, words and description will give in full;
- one take, many lines, was how the first voice was kept the same, and it never was: each take is another person by a little. Choose one take by ear, then let `keep.py` say all the rest.
