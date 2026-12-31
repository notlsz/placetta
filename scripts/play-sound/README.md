# The music

One piece in D minor, on a clock. Low strings that never stop, leaning three, three and two; war drums that fall where they lean; a church organ;
brass that swells out of nothing and is cut; one long tune; and silence right before everything comes in. A bar is sixteen twelfths of a second, and a
twelfth is 4,000 samples and five frames of a film, so whatever happens on the screen happens on one.

It is written in the manner of big film music and quotes none of it: every chord, stroke and note of the tune is in `score.py`.

| File | What it makes |
| --- | --- |
| `loops.py <play.mp3> <ask-sound.json>` | The four layers of `/ask` and `/demo` that go round together (8 bars), and what each thing on the screen sounds like |
| `films.py <plan.json> <out.wav>` | A film's track, from its plan: `scripts/ask-film/plan.py`, `demo/film/plan.py` |
| `score.py` | The harmony, the tune, who plays what in a bar, and the desk they're mixed on |
| `players.py` | The players: recorded one note at a time, and the two that are made here, a pipe organ and a clock |
| `kit.py`, `orch.py` | Filters, rooms, a limiter that sees ahead; a list of notes played through a sound font |

    apt-get install fluidsynth musescore-general-soundfont   # and python3 with numpy, scipy, numba
    npm i --prefix /tmp/orchestra --ignore-scripts @minicut/music-samples-1@1.0.0 @minicut/music-samples-2@1.0.0 tiny-orchestra@0.2.0
    export SOUND_ORCHESTRA=/tmp/orchestra/node_modules
    python3 scripts/play-sound/loops.py site/media/ask/play.mp3 src/site/ask-sound.json

The page reads the tempo from `ask-sound.json`; nothing else in it says how long a beat is.

## Before it's handed over

Whoever changes this may only be able to measure it. Say so, and have a person listen: the track before this one measured well and the founder called it
bad (docs/LESSONS.md, 2026-12-31). What measuring is good for:

- `HEAR=<file.npy>` prints how loud each player is, by octave, and keeps the sound to be drawn. Look at the picture: the quiet, the climbs, the silences.
- Each player alone, given to a program that names sounds (Google's YAMNet; an npm package carries the model). It called our first war drums "basketball
  bounce" and "arrow": too much filter and noise. Recorded skins left nearly alone are "timpani, drum, percussion". It names the horns, the strings, the choir and the organ rightly.
- The strongest notes heard in each bar against the chord written there. The great drums rang a semitone off the chord until each was tuned to it (`_near`).
- How much a great stroke lifts the level (about three decibels when everybody plays), on small speakers too. Only the low notes make room for a drum: when
  everything did, the stroke was heard as a hole.

## Whose recordings these are

Anybody may use them, for anything, sold or not. Nothing here is a loop or a piece of somebody's song: single notes, played by `score.py`.

- **Versilian Studios Chamber Orchestra 2, Community Edition** (Sam Gossner), CC0: violins, violas, cellos, basses, horn, trombone, tuba, trumpet, harp, piano, bass
  drum, kettledrums, cymbals. From the npm packages `@minicut/music-samples-1` and `-2` 1.0.0, and `tiny-orchestra` 0.2.0 (Marian Becher), all CC0.
- **MuseScore General** (`musescore-general-soundfont` 0.2.1): the choir, some of the great drums, and the toms. MIT, with parts in the public domain or CC0.
  Copyright © 2018-2021 S. Christian Collins; Fluid (R3) Mono © 2014-2017 Michael Cowgill; Fluid (R3) © 2000-2002, 2008 Frank Wen; Temple Blocks © 2002 Ethan Winer;
  Drumline Cymbals © 2016 Michael Schorsch.

The MIT licence of MuseScore General, kept with the sounds made from it:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the
> Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software,
> and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be
> included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
> LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
> CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
> DEALINGS IN THE SOFTWARE.
