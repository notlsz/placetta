# How people pass things on, place by place

Written with "You're the inspector" (/inspect, 2026-12-26), the first thing Placetta made to be sent rather than bought. The founder:
"figure out the best terms, phrases for each culture depending on whether or not they like sharing stuff, under different social contexts".

## What the game does with it

The kitchen is the same everywhere. What changes is what a person there would say about it, and to whom.

1. **The restaurant's name is the local excuse.** Every country has a phrase for "good enough" that everybody uses and nobody defends:
   差不多, ま、いっか, 대충, chalta hai, that'll do, she'll be right, wird schon, ça passe, jakoś to będzie, bahala na, يمشي الحال. Seeing your own on
   the sign is the joke; seeing the others is the reason to look at a second one. The list is `scripts/seo/inspect-places.mjs`.
2. **Losing is the better story.** "I gave it an A. There was a rat." costs nobody any face, because the sender is the fool. That matters most
   where boasting is bad manners (Japan, the Nordics, Germany, the Netherlands), and it is why the losing line exists in every language.
3. **The line is written the way that place asks.** The same three facts (closed in t seconds; found n of 7; passed it, and there was a rat):

| Where | How it asks | Why |
| --- | --- | --- |
| United States, Brazil, Mexico, Philippines, Nigeria | A dare: "Your turn, inspector." | Open challenge between friends is friendly |
| Japan | "The next inspector is you." and "can you tell which are left?" No score is boasted of | Telling people you won is awkward; asking for help isn't |
| Korea | "It's your turn now." Polite ending, playful content | A dare in plain speech to an elder is rude, and links go to group chats with elders |
| Germany, Switzerland, Austria | The facts, then two words: "Jetzt du." | Enthusiasm reads as advertising |
| Canada | "Sorry. Your turn." | The joke is the apology |
| Singapore, Malaysia | "You can or not?" | How a friend actually asks |
| Hong Kong | 到你喇，阿Sir | Written Cantonese, not standard Chinese: the difference between a friend and a notice |
| Taiwan | 換你稽查了 | 稽查 is what the news there calls a health inspection |
| India | "इंस्पेक्टर साहब" | The title everybody uses, half respect and half teasing |
| Egypt | Egyptian, and it ends in معلش | The Gulf's sentence would sound like the news |
| Nordics, Netherlands | The number, and "you?" | Understatement |

4. **A second way out goes to an owner.** Everybody who plays it thinks of a kitchen they know. The last panel says so ("Not yours? Send it to
   whoever you just thought of.") and sends the question with no score on it, because a score is for a friend and a question is for the person
   who runs the place (`inspect_owner`). This is the line that can bring a customer; the one above it brings players.
5. **The way out is the one people use there.** On a phone it is the phone's own share sheet, with the picture attached where it is taken. On a
   computer: LINE first in Japan, Taiwan and Thailand; Facebook first in Vietnam, the Philippines and Bangladesh; X and WhatsApp in the United
   States; WhatsApp first nearly everywhere else. In China none of those open, so the button copies the line for WeChat. KakaoTalk and Zalo
   can't be opened from a web page without their own code on ours, so Korea and Vietnam rely on the share sheet and on Copy.

## What it borrows, and from whom

- Wordle: one a day, the same for everybody, and a row of squares that shows how you did without giving anything away.
- Gas and tbh: the thing that is sent is about the person who receives it. "Your turn, inspector."
- BeReal: a minute, and then it's over.
- Duolingo: the streak, kept on the person's own phone, and a joke at its own expense.

## The trailers

Sixteen seconds, upright, one for each place it launches in: the United States, China, Japan, Hong Kong, France, the United Kingdom, Germany, Spain
and Italy. The restaurant, the way out, the grade and every word are that place's (`scripts/art/mines/short.html?place=jp`, README there). First
to the people who work in kitchens, wherever they already talk to each other: they get every joke in it, and their boss is who we sell to.

## What has not been checked

Every line was written here and read once. **Before a place is advertised in, somebody born there reads its three lines and its sign.** The
ones most likely to be a little off, because they are dialect or slang: Swiss German, Cantonese, Egyptian Arabic, Quebec French, Filipino,
Bengali, Hebrew. A line that is corrected is corrected in `scripts/seo/inspect-places.mjs`, and noted in the market's own file here.

Nothing is known yet about whether people share it. The page counts starts, ends, sends, copies and pictures by place
(`inspect_start`, `inspect_end`, `inspect_send`, `inspect_copy`, `inspect_picture`, `inspect_owner`; `inspect_plan` is a press on "See what yours needs, free", which opens the free plan with one question left, the city): sends per finished game is the number to watch, and a
place under a third of the average needs a different line, not a bigger button.

## In whose words (2026-12-26)

The game opens by itself in the language of whoever opens it. In 21 languages its words are written, not translated by the page
(`scripts/i18n-own/<language>.json`, 187 lines each: the game, the home page's first screen, prices, 911): Arabic, Bangla, Danish, Dutch,
Filipino, Finnish, French, German, Hindi, Indonesian, Italian, Japanese, Korean, Norwegian, Portuguese (Brazil), Spanish (Spain and Latin
America), Swedish, Thai, Turkish and Vietnamese. **No native speaker has read them.** Before a country's trailer is paid for or sent to a
newspaper, one does, and what they change goes in that file. The other languages wait until nine lines in ten are translated, and are in
English until then.
