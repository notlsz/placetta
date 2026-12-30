# The voice

What Placetta says aloud on its website: a young American woman, quick, warm and lively, talking to one person. The founder, 2026-12-27: "make the voice sound more
human. Like a college girl. Not a robot. Natural"; of the first ones: "young, lively, smart … not a old lady"; and on December 30, twice: "make voice 100,000x better".

Since 2026-12-30 she is **Marlowe**, from the catalog of [Phonon](https://github.com/gradium-ai/xn-ptts) (Gradium; model, runner and voices Apache 2.0 or MIT, for business
use too). It is the smallest model there is of its kind and the one people chose most often in blind pairs among those that are free (its makers' own test: 468 raters). The three
before her were invented from a description by a larger model (Qwen3-TTS): every word was right, and each was a voice nobody has. She speaks no Chinese, so the Chinese film on /more still has
the second of them; the English one is hers.

| File | What it does |
|---|---|
| `phone.json` | The lines the phone says to an inspector (`src/door`), as the page shows them and as she was asked to say them, with the seed of the take that was chosen |
| `phone.py` | Says them all, masters them and writes one file: `site/say/phone-<mark>.mp3`, `src/door/said.ts`, the name in `site/door-sw.js`. 25 seconds of work |
| `first.py` | "Hear it" on the home page: rain, the bell over a door, "Hi, welcome in! You're our first customer, ever!", and her friends (`site/yes-more.js`) |
| `film_en.py`, `film.py`, `takes.json` | The English film on /more (`site/media/odelia-launch.mp4`, `.webm`): her nine lines, laid over the film's own music, the picture copied as it is |
| `speak.py`, `keep.py` | How the Chinese film's voice was made on December 27 (`takes.json`, `film_said`) |

**When a line the phone says changes** (`say` in `src/door/data.ts`), `npm run test:sign` fails until it is spoken again: add it to `phone.json`, try a dozen seeds, keep the best,
run `phone.py`. The 911 lines are recorded without an address and with the sample shop's; any other address is said by the phone's own voice, whole, because two voices in one
sentence are harder to follow.

**What makes it sound like somebody.** Nobody who works in this repo can hear it, so it is measured, and then a person listens:

- **the words, before the voice.** "Hello, welcome. May I see your ID, please?" is how a form speaks. A person at a register says "Hi, welcome in! Can I see your ID, please?" The page shows the same words,
  because the person holding the phone reads along;
- a speech recognizer writes down every word that was asked for. "I can't give permission" came back as "get permission" 24 times out of 24, which says the opposite: it is "give **you** permission" now, and was
  heard right 40 times out of 40;
- twelve takes of each line, and the one whose pitch stands near 235 Hz (260 for a greeting) and moves four semitones or more. A statement read by itself comes out flat and low ("I speak Mandarin." at 156 Hz): she is
  given a "Hi!" to start from, and it is cut off again;
- `duration_delta`, the model's own pace: -0.18 is a fifth quicker, which is how a twenty-year-old talks; -0.06 where no word may be lost;
- the model's voices are soft on top. What is over 2,600 Hz comes up 5 dB and more: there a voice is young and a consonant is clear;
- a hair faster as a tape is (1.05), never a pitch shifter: what comes back from one is 2 to 6 dB rougher, and rough is old;
- a small room round her, and no silence that is quite silent.

Nothing here is a recording of a person, and none may be put in: these programs are never asked for somebody's voice.
