# How a game is made here

Somebody typed a name, made a face by tapping, and wrote a line or two about a person, a dog or a cat they love. They paid for one thing: that person opens a link, sees themselves, and laughs. Everything below serves that.

## Before you draw anything

1. Read what they wrote three times. Find the one habit in it that only this person has. "Always right about dumplings" is a game. "Kind and funny" is not, so go by the rest of the sentence, and if there is only that, by something everybody's dad (or dog) does.
2. Turn that habit into one verb a thumb can do: catch him cheating, get the sock out of the house, fold before she tuts. One verb, no instructions longer than a line, understood in three seconds.
3. Decide who the player is. Usually it is whoever opens the link, playing with or against the person in the game, and the person in it is the star.
4. Write their lines. Three to eight short things they would say, in their voice and in the buyer's language, that come up when something happens. This is what makes people send it on.
5. Play `dist/practice/dad.html`, `biscuit.html` and `grandma.html` in a browser. They came from one line each. That is the floor. Don't reuse their verb, their scene or their colors: nobody should get the neighbor's game.

## What it is

- One minute: 40 to 60 seconds of play, getting faster, that always ends by itself, then a last screen with one funny line about how it went, in their world. Then play again.
- One HTML file, everything inside it: drawings, fonts, sounds. It asks the internet for nothing. Under 1.5 MB, usually under 300 KB.
- It opens on a start screen with the name big in it, the way a game's title is, and the face. One big button.
- The face is theirs. `node making/face.mjs <code> face.svg` prints it in words, writes it as a drawing, 400 by 400, and lists the code of every expression, so the same face can grin, wink or sulk. Use that drawing for the head, not a face like it. Build the body, the hands and the room around it in the same style: flat shapes, simple solid colors, no two-color gradients.
- The person moves. They breathe, blink, look at the thing the player is about to touch, and react within a tenth of a second to everything the player does.
- Sounds are made in the file with Web Audio, start only after the first touch, and there is a button to turn them off.
- Kind in tone. They are loved, and the joke is one they would tell about themselves. Nothing about looks, age, weight, health or money, unless the buyer made that joke and it stays warm. No price, no word about who paid.
- Words people read are plain and short, in the buyer's language, with no em dashes, no dots or bullets between words, and no emoji as decoration.

## How it talks to the page around it

It runs in a sandboxed frame under a 70-pixel bar. Storage, cookies and calls to the site throw there, so keep everything in variables.

```js
const tell = m => { try { if (parent !== self) parent.postMessage({ game: m }, "*"); } catch (_) {} };
tell({ ready: true });               // once, when it can be played
tell({ started: true });             // every time a round starts
tell({ score: 12 });                 // every time a round ends: a number
addEventListener("message", e => { const m = e.source === parent && parent !== self && e.data?.game; if (m?.go) start(); });   // the page's "play again"
```

About six seconds after the score, the page slides a box over the lower half of a phone's screen. So the last screen says its best line in the upper half.

It has to work at 320 wide, on a phone held sideways, on a tablet, and on a laptop with a mouse or the space bar. Nothing scrolls. Put `touch-action: none` on what the thumb plays with. `prefers-reduced-motion` stops what moves only for decoration.

Fonts: `npm pack @fontsource/<name>`, then `pyftsubset` (pip install fonttools brotli) down to the letters it uses, and in as data. For Chinese, subset to the characters you wrote plus the name. Pick one whose character suits this person, not the ones the three samples use.

## Is it good

1. `python3 making/check.py game.html "Dad"` plays it at six sizes in two browsers. Fix everything it says no to.
2. Look at every picture it leaves. Overlaps, words over faces, empty halves, things cut off: fix them.
3. Give it a point for each of these. I know who it is with the name covered up. I understood it in three seconds. It made me smile before I touched it. Losing is funny too. The line at the end could only be about them. The second round is harder than I hoped. It has its own look. The face is the buyer's face, exactly. Nothing in it is unkind, or made up and told as fact. I would send it to their friends. Below 9.5, fix the weakest and count again.

## Handing it in

`making/handin.py` says how. The key it makes works once, for one order.
