# The music

One piece, F minor, 180 beats a minute, so a sixteenth is 4,000 samples and five frames of a film. `score.py` holds it: the chords, the tune, the
break, and who plays what in a bar. Everything else is a use of it.

| File | What it makes |
| --- | --- |
| `loops.py <play.mp3> <ask-sound.json>` | The four layers of `/ask` and `/demo` that go round together (8 bars), and what each thing on the screen sounds like |
| `films.py <plan.json> <out.wav>` | A film's track, from its plan: `scripts/ask-film/plan.py`, `demo/film/plan.py` |
| `kit.py`, `orch.py` | The desk (filters, rooms, a limiter), the synthesizers, and the recorded instruments |

    apt-get install fluidsynth musescore-general-soundfont sonic-pi-samples   # and python3 with numpy, scipy, numba
    python3 scripts/play-sound/loops.py site/media/ask/play.mp3 src/site/ask-sound.json

`HEAR=<file.npy>` prints how loud each part is, by octave, and keeps the sound to be drawn. Whoever changes this can measure it (loudness, balance,
whether the kick is on the beat, what one speaker loses) and has not heard it: say so when it's handed over, and have a person listen.

The page reads the tempo from `ask-sound.json`; nothing else in it says how long a beat is.

## Whose recordings these are

Anybody may use them, for anything, sold or not. Nothing here is a loop or a piece of somebody's song: single notes and single drums, played by `score.py`.

- **MuseScore General** (`musescore-general-soundfont` 0.2.1): strings, brass, choir, timpani, drums, celesta. MIT, with parts in the public domain or CC0.
  Copyright © 2018-2021 S. Christian Collins; Fluid (R3) Mono © 2014-2017 Michael Cowgill; Fluid (R3) © 2000-2002, 2008 Frank Wen; Temple Blocks © 2002 Ethan Winer;
  Drumline Cymbals © 2016 Michael Schorsch. Its ensemble strings are from Versilian Studios Chamber Orchestra 2.1.1 Community Edition (CC0).
- **Sonic Pi's samples** (`sonic-pi-samples` 3.2.2), all CC0, from freesound.org: `drum_*` (menegass), `drum_heavy_kick` (Zajo), `bd_tek` (DWSD), `sn_dolf` (Dolfeus),
  `sn_dub` (Adriak909), `misc_cineboom` (Northern_Monkey). Its loops, and the few sounds its own list gives no source for, are not used.

The MIT licence of MuseScore General, kept with the sounds made from it:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the
> Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software,
> and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
> LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
> DEALINGS IN THE SOFTWARE.
