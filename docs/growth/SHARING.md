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

## Someday (2026-12-27)

The second thing made to be sent: the stage on the home page and /someday. The founder: "figure out the best terms, phrases for each culture
depending on whether or not they like sharing stuff, under different social contexts", "look into past examples duolingo", "build each as if
you were a local resident who was born there grew up there understands the culture".

**Why it is passed on.** It isn't about whoever sends it. Everybody knows somebody who says they'll quit and open a little place, and the message
says: I was listening, here it is. So it can be sent where showing off can't.

**What is said is the country's own daydream, not a translation of ours.** The shop somebody says they'll open is different everywhere, and in some
places it is a proverb:

- Poland says "drop everything and go to the Bieszczady" so often that [a university has studied the phrase](https://dlibra.umcs.lublin.pl/Content/49817/download)
  as a piece of Internet folklore. So Poland's shop is a guesthouse there, and no café.
- Italy's is a beach bar: "Mollo tutto e apro un chiringuito" is what [everybody has thought once](https://siviaggia.it/luoghi-da-film/mollo-tutto-e-apro-un-chiringuito-le-location-del-film-milanese-imbruttito/353411/), and since 2021
  the name of a comedy too. We use the saying, and nothing of the film.
- Japan has a word for it, 脱サラ (leaving the salary), and [a ramen counter or a café](https://financial-field.com/career/entry-245213) is what it leads to.
- France's goats on the Larzac, China's guesthouse in Dali, Taiwan's fried chicken, Quebec's sugar shack, South Africa's padstal and Nigeria's buka
  are written from what people there are known to say; a search that day found no page to stand behind them. They are the first to be read by somebody born there.

**What was copied from those who did this well.**

- Duolingo [found](https://blog.duolingo.com/lessons-from-asia-turning-local-research-into-global-experiments) that in Japan "take a placement test" kept people away and "check your English level" doubled how many took it: the same
  thing, named the way a place would name it. So nothing here is called a demo, a game or a simulation anywhere. It is a friend's shop.
- They also found in Japan fewer said yes to a notification, and moved the question to the moment it made sense. We ask for nothing: no email, no permission, no account.
- BeReal's second market is [Japan](https://gigazine.net/gsc_news/en/20250313-bereal-japanese-active-users), where it is used among friends, not in public. So the first way out in Japan is LINE to one person, and no wording
  there says "share".

**Who it goes to, and how it is said.** The button is "Send it to Ken", with the name, in every language: a verb for one person, never "Share".
The message gives the friend's own sentence back to them, with the tease that goes with it there: when they say it. Every Monday in Italy,
Spain and Mexico, after every meeting in France, every spring in Quebec, every winter in Switzerland and Austria, every autumn in Sweden and Norway, every
summer in Finland, for years in Germany, the Netherlands, Britain and Ireland.

| Where | How it is said | First way out on a computer |
| --- | --- | --- |
| Japan | "The shop you always talk about: I've opened it for you." Soft, no dare | LINE |
| Korea | 반말, as only a close friend would: it is sent to one person, not to a group with elders in it. The page it opens is polite | X, Facebook, or the line copied for KakaoTalk, which can't be opened from a web page |
| China | 你不是老说…？给你开好了: teasing, and a favor done | The line copied, for WeChat |
| Hong Kong, Taiwan | Written Cantonese in one (唔撈, 撳入去睇), Taiwan's own words in the other | WhatsApp; LINE |
| France, Québec | "Tu" to the friend, "vous" on the page; Québec's "Ben là, c'est ouvert" | WhatsApp; Facebook |
| Germany, Switzerland, the Netherlands, the Nordics | The fact, and nothing after it: "Jetzt ist es auf." | WhatsApp; Facebook in the Nordics |
| Brazil, Italy, Spain, Latin America | Warm and spoken; Colombia says "usted" even to a friend, Argentina "vos" | WhatsApp |
| India, Bangladesh, Indonesia, Malaysia, the Philippines, Vietnam, Thailand | As said across a table, with nothing a parent couldn't read | WhatsApp; Facebook in the Philippines and Vietnam; LINE in Thailand |
| Saudi Arabia, the Emirates, Egypt | Each in its own spoken Arabic; Egypt's isn't the Gulf's | WhatsApp |
| The English-speaking eight | Each in its own: "You've been threatening to open a tea room for years", "Quit lah", "I don tire", and Canada's "Sorry." | X in the United States; WhatsApp elsewhere |

**A link shows whose it is before it is opened.** Twenty places have an address of their own (`/someday/jp#けん`): the chat shows a lit ramen shop and
あなたのお店、開けておきました。, not an English title. The name stays after the #, which no server is sent. The other 24 share /someday's own picture; the
site is near its host's limit of 20,000 files, and each address is two.

**What has not been checked.** No native speaker has read the 44 sentences, the 32 languages of the stage or the 21 of the page around it. Before a place
is advertised in, one does. Most likely to be off: Swiss German, Cantonese, Egyptian and Gulf Arabic, Filipino, Bengali, Hebrew.

**What to watch.** `someday_start`, `someday_named`, `someday_yes`, `someday_end`, `someday_send` (with how), `someday_place`, `someday_picture`,
`someday_film` (both kept by the sender), `someday_watch` (our film), `someday_street`, `someday_plan`, each with the place. Sends for each finished shop is the number. A place under a third of the average needs
another sentence, not a bigger button.
