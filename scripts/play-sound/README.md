# The music

**Off since 2026-12-31** (`MUSIC` in `scripts/seo/ask-page.mjs` and `demo/src/main.ts`). The founder asked for a violin: Mendelssohn's concerto in E minor, Op. 64, by Soojin Han, Seokwon Hong and the Hankyung Arte Philharmonic
(Seoul, September 23, 2022), CC BY 3.0 on Wikimedia Commons, first and last movements. `src/site/ask-sound.ts` is written for it; what's missing is the recording, which couldn't be fetched that night, and its map
(`ask-sound.json`: where every note is). When it's in: the file, the map, both credits, both switches. What follows is how the track before it was made; its file is no longer served.

**"Vanguard" by Scott Buckley, released under CC-BY 4.0. www.scottbuckley.com.au.** It is what `/ask`, `/demo` and both films play. We shorten it, play it 81/80 as
fast (a fifth of a semitone up, so its bar is 32 twelfths of a second and falls on the films' frames), and cut it on its bar lines. Nothing else is done to it.

The licence lets anybody use it, for business too, as long as he is credited, and his own page says where (https://www.scottbuckley.com.au/library/using-this-music/):

- **A video** (YouTube, LinkedIn, X, an email): this line goes in the description or the post, not on the screen: `'Vanguard' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au`.
  Without it YouTube will claim the video for him. The films carry the line inside the file as well.
- **A page**: `/ask` says it at the foot, `/demo` on its first screen. Whoever takes those lines away takes the music away too.
- An advertisement or anything else that can't carry the credit needs a licence bought from him. The track is never given out by itself, and never sent to a service that claims music.

| File | What it makes |
| --- | --- |
| `loops.py <play.mp3> <ask-sound.json>` | Four stretches of the track that go round, each louder than the last, one heard at a time; and what each thing on the screen sounds like, in the same key (B minor) |
| `films.py <plan.json> <out.wav>` | A film's music, from its plan: `scripts/ask-film/plan.py`, `demo/film/plan.py` |
| `track.py` | Where its bars are, and the three ways it is cut: `lay` some bars, `ring` out where it stops, `blow` one of its great blows alone |
| `players.py`, `kit.py` | Single notes for the lights (a piano string, a harp's, a drum), and the desk |

    curl -o /tmp/Vanguard.mp3 https://www.scottbuckley.com.au/library/wp-content/uploads/2023/07/Vanguard.mp3    # 9.4 MB; track.py knows its SHA-256
    npm i --prefix /tmp/orchestra --ignore-scripts @minicut/music-samples-2@1.0.0 tiny-orchestra@0.2.0
    export TRACK=/tmp/Vanguard.mp3 SOUND_ORCHESTRA=/tmp/orchestra/node_modules    # and python3 with numpy, scipy, numba, and ffmpeg
    python3 scripts/play-sound/loops.py site/media/ask/play.mp3 src/site/ask-sound.json

The page reads the beat from `ask-sound.json`: 8/27 of a second, three to a strong one, nine to a bar, thirty-six to a loop. All four loops are Bm, D, E, F sharp, a bar each, so any beat is a place to change.

**Why it isn't ours.** Three tracks of our own were written and played here, with better instruments each time, by somebody who can measure sound and not hear it. Each measured well. The founder called each one bad, and he was right
(docs/LESSONS.md, 2026-12-31). A change to the music starts from a recording a person already loves, and ends with a person listening.

The single notes are from **Versilian Studios Chamber Orchestra 2, Community Edition** (Sam Gossner), CC0, by way of the npm packages `@minicut/music-samples-2` 1.0.0 and `tiny-orchestra` 0.2.0 (Marian Becher), both CC0.
