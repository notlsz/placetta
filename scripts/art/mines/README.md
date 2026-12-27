# Two films: Minesweeper read off a screen, and the inspector's trailer

Made on 2026-12-26. The founder: "Create a exceptional demo video of placetta doing tasks like playing a popular video game super well!"

**The Minesweeper run is real, and anybody can make it again.** `game.html` is an expert board (30 by 16, 99 mines) that draws itself and
answers a mouse; nothing in it helps the player. `play.mjs` opens it in a browser, takes a picture of the page, tells each square from its
colors alone (`read`), works out what is certain and what is likeliest (`solve.mjs`), and presses the mouse. It asks the page a question only
when the game is over. On a two-core machine with no graphics card, boards 1 to 120: 69 won, the fastest (112) in 0.64 seconds, 216 presses,
12 looks of about 45 thousandths of a second each. That run's log is `run.json`, and the film plays it back at the times it holds.

```
node scripts/art/mines/play.mjs 1 120 run.json                                             # needs Playwright; times depend on the machine
node scripts/art/mines/render.mjs film.mp4 && python3 scripts/art/mines/sound.py marks.json film.wav
PAGE=short.html W=1080 H=1920 MARKS=m2.json node scripts/art/mines/render.mjs short.mp4 && python3 scripts/art/mines/sound-short.py m2.json short.wav
PAGE="short.html?place=jp" W=1080 H=1920 MARKS=m2.json node scripts/art/mines/render.mjs short-jp.mp4   # us, cn, jp, hk, fr, gb, de, es, it: the sound is the same
ffmpeg -i film.mp4 -i film.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k out.mp4
```

**What may be said about it.** It is a program written for this game. It is not the agent that fills and files forms, and nothing it does was
learned from filing or teaches filing anything. The film says so at its end ("Two programs, one way of working"). What both do is look,
decide, act and look again. Don't say that Odelia learned Minesweeper, or that games made her better at permits: nothing here shows it. No time by
a person is given, because the sources we read didn't agree on the record.

The forms in the film are the home page's own demonstration (`site/fill.js`). `short.html` is the upright trailer for /inspect; its seven things
are no day's own but the rat. Its words in each
language are in the file, and no native has read them yet.
