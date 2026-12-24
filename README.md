# Post No Fines (上墙)

Every worker in California must get the state's rights notice by February 1, every year and on the first day at a new job; the fine is up to $500 for each
one missed, and the employer has to keep proof for three years. An owner types a name and texts one link to the crew: free, no card, no account. Each person reads
the notice in their language and taps "I got it", and the owner watches the list turn green. Keeping it costs $29: the proof file, calendar reminders, new hires all
year. A free list is erased after 60 days. A place that serves food pays $49 and its 2027 staff wall comes with it: every state, federal and city notice on one
3 by 4 foot poster for each language the crew reads, with the restaurant's name, paydays and emergency numbers across the top and a code anyone can scan to see
whether the wall is still current. $29 for each restaurant after the first. It spreads by itself: a worker who has tapped can send it to their other boss.
No stock, no shipping, no AI cost per order: the buyer's own browser builds the print files from the agencies' free PDFs, and a print shop has them the same day.

| Part | Where | What it does |
| --- | --- | --- |
| The list | `engine/signs.py`, `engine/places.py` | Every notice, who must hang it, the law, the official file in each language. 40 cities and counties with their own wage |
| The library | `engine/library.py`, `engine/slim.py` | Fetches 201 official files every morning. Tells a real change from a file that was only saved again. Watches UC Berkeley's list of local wages for rates that are about to change |
| Our own signs | `engine/own.py` | The small ones no agency prints, in seven languages (needs `npm ci` in `engine/` and Chrome) |
| The rulebook | `site/rules.js` | Which notices one restaurant needs, what is new since a day, and the answers inside a poster's code. The shop, the buyer's page, the scan page, the checkout and the tests all use this one file |
| The poster | `site/sheet.js`, `site/head.js`, `site/live.js`, `site/pack.js` | Lays the notices out like photographs in an album, never under 6.8 point; draws it on the page and builds the print file from the same plan |
| The free start | `engine/free.py`, `site/start.js` | One page for each of 13 trades in six languages (restaurants are the home page): a name, how many people, one button. The secret made on the owner's device is the only key to the list. A link can carry a name: `#n=Golden%20Wok&s=12` |
| The city pages | `engine/words.py`, `engine/shop.mjs`, `site/shop.*` | 40 cities and counties in four languages: the official wage poster free, and the whole wall straight away for $49. A link can carry a restaurant: `#n=Golden%20Wok&c=oakland&s=12&w=es.zh` |
| The scan page | `site/ok.js` | What a poster's code opens: current or not, and every notice in every language. No account, no server |
| The crew's link | `site/crew.js`, `site/lock.js` | What a worker's phone opens: this year's notices in seven languages (the state's own pages as pictures, `site/page/`), one tap, an optional emergency contact, and a button that tells their other boss. Nothing for sale on it. Names are scrambled on the phone; the key travels after the `#` of the link |
| The owner's list | `site/list.js` | The message to send, who tapped and when, who's missing, paper copies ticked by hand, and the proof file |
| The owner's page | `site/wall.js` | Free: the list, and what keeping it costs. Paid: checks the payment, shows the same list first, prints the last blanks on the posters, builds posters, small signs, crew notices, and just the new ones when a notice changes |
| The checkout | `server/post-no-fines/` | Free lists (30 an hour from one address, erased after 60 days), Stripe, corrected answers, the $29 restaurant. Placetta's server has no mailbox, so nothing here depends on one: Stripe's own receipt carries the page's link and goes out again when someone loses their page, and the reminders are a calendar file (January 25 and 31, July 1 for a wall). Every ten minutes it looks for anyone who paid and closed the tab. Set `RESEND_API_KEY` (or `POSTMARK_SERVER_TOKEN`) and `MAIL_FROM`, and it writes its own letters as well: the first one, one when a buyer's notice changes, one on January 25 and 31 while someone hasn't tapped. Stripe keeps the order; two small tables (`table.sql`) keep the crew's times and scrambled names |
| The pictures | `engine/build.py`, `engine/seals.py`, `engine/share.py`, `engine/pay.py` (what Stripe's page shows) | Small pictures of every notice with the government seals covered, and a share picture for every start page, taken from its own first screen. The clay things are drawn in `art/` with Blender |
| The day | `daily.sh` | Everything above, once a day, by itself |

Test: `npm test` (rules, poster layout, checkout), `python3 tests/seals.py` (no government seal on a picture we sell from), `python3 tests/pack.py` (five
restaurants' files, every notice compared with the agency's page, every code scanned), `python3 tests/stranger.py` (starts free like a stranger in six
languages, on laptops and phones, taps as eighteen workers, pays to keep it, under Placetta's own page rules), `python3 tests/fit.py` (nothing runs off the screen and the
button is on the first screen, for any trade or city at any width).

`python3 tests/live.py` plays the three real addresses on this machine and walks the finished pages through them; run it before every push of this branch.

## Where it runs

- **Pages and files**: this branch of `notlsz/placetta`, built by Cloudflare at `https://post-no-fines.placetta.pages.dev`. It shares no history with main; never merge it. A push here is
  live a minute or two later.
- **The address people see**: `https://www.placetta.com/postnofines/`. Placetta's site passes that path through to this branch (`tools/wire.py` put the few lines there) and holds none of its
  files, because its host refuses a site over 20,000 files. Pictures, letters, scripts and official files load straight from the branch, so a visit is one pass-through.
  Those share the host's free 100,000 a day with Placetta's app: past about 50,000 page views a day, give this shop its own project on the host.
- **The checkout**: the Supabase function `post-no-fines`, JWT checking off. Its deployed `index.ts` is one line that imports `server/post-no-fines/index.ts` from this repository at a fixed
  commit, so what runs is what was tested; to change it, push here and deploy again with the new commit. `table.sql` was run once. The pages call it straight.
- **The day**: `.github/workflows/post-no-fines.yml` on main (a copy of `tools/daily.yml`).

To close the shop: build without an address for the checkout (`node engine/shop.mjs`) and push. Keep the function up: buyers' pages need it through 2027, and their crews' lists through 2030.
