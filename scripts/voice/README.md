# The voice

What Placetta says aloud on its website, in one kind of voice: a young woman of twenty, a student in California, quick, clear and lively, talking to one person. The founder,
2026-12-27: "make the voice sound more human. Like a college girl. Not a robot. Natural", and of the first one: "more like a 20 year old college student, young, lively, smart. Not an old lady."
The second, made that same day, was still forty-five by every measure below. The phone has the third, from December 29; the film on /more still has the second.

She is nobody. The voice was made from a description in words by Qwen3-TTS (12 Hz, 1.7B, VoiceDesign and Base; Apache-2.0) and imitates no person and
no recording. Never ask it for somebody's voice, and never give `keep.py` a recording of a person.

| File | What it does |
|---|---|
| `takes.json` | The description, the words, the seeds, and where each phrase is cut out of what came back |
| `speak.py` | Makes a voice from a description, with the maker's own package and model (VoiceDesign). Two cores and 5 GB of memory do a second of sound in about ten |
| `join.py` | Ten seconds of her own steadiest lines, brought to one height: the reference `keep.py` goes on from |
| `keep.py` | Says every other line in that same voice, one at a time, from ten seconds of the take that made it (the same maker's Base model). English and Chinese are one person |
| `phone.py` | The lines the phone says to an inspector (`src/door`), one file: `site/say/phone-<mark>.mp3`, `src/door/said.ts` |
| `film.py` | Lays a narration over the film's own music (`site/media/odelia-launch.*`, on /more) |

**When a line the phone says changes** (`say` in `src/door/data.ts`), `npm run test:sign` fails until it is spoken again. Add it to `said`,
have `keep.py` say it, find where its sound starts and ends, run `phone.py`. The 911 lines are recorded without an address and with the sample shop's; any other address is
said by the phone's own voice, whole, because two voices in one sentence are harder to follow.

**What makes a take good.** Nobody who works in this repo can hear it, so it is measured and then a person listens:

- a speech recognizer writes down every word that was asked for, also over the music, and the name comes back as "Placetta" (spell it so; "Pla-setta" is
  read as "play");
- **her age is asked of the model that made her.** The Base model writes a print of any speaker (`create_voice_clone_prompt(…, x_vector_only_mode=True)`, `ref_spk_embedding`). Have
  `speak.py` say one line as a woman of 70, one of 45 and a girl of 10, twice each, and see whose print a take is nearest to. The voice of December 27 was nearest to the 45s, though its pitch was 254 Hz
  and every word was right. This one is nearest to the twenties;
- age is also in how dark a voice is, how slow and how rough. The one that was 45 had its sound's center at 620 Hz, 18 dB less over 3 kHz than under it, and 4.6 syllables a second. This one: 1,120 Hz, 10 dB, 5.0;
- the middle of the pitch is 235 to 300 Hz in English, line by line, and it moves by 3.5 semitones or more. Under 210 she is no longer twenty, over 320 she is a child;
- words of grain make her old ("husky", "vocal fry"), and words of energy make her a child: "lively", "bubbly", "great mood" came back at 310 to 440 Hz, whatever else the description said. Take the liveliest one that is
  clear, bring it down a semitone, and go on from that;
- one take jumps from a squeal to a murmur (430 Hz, then 190), and the lines said from it jump as well. `join.py`: ten seconds of her own lines that stand between 240 and 290;
- **nothing is taken apart.** A pitch shifter or a time stretcher (rubberband) made every line 2 to 6 dB rougher, and rough is old. `phone.py` plays a line a hair faster or slower, as a tape, and shortens the
  quiet between two sentences to 0.3 seconds. A line that needs more than a semitone is said again with another seed;
- a take climbs as it goes on, sooner when it is full of questions and greetings: one line at a time;
- statements fall and questions rise: look at the pitch every tenth of a second;
- audition first: `"steps": 75` is six seconds of the very take that the same seed, words and description will give in full;
- one take, many lines, was how the first voice was kept the same, and it never was: each take is another person by a little. Choose one take by ear, then let `keep.py` say all the rest.
