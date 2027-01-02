# The line outside

Before a store opens there is paper on its glass and nothing for anyone who walks by to do. Its owner starts a line in the app, tapes
one code to the window, and whoever scans it has a place outside with one tap: a small animal hops in from the street to the end of the
line, turns round and waves, with this phone's number over its head. Asked for by the founder on 2026-12-31 ("make people come back",
"make people tell all their friends and strangers because its so good").

| Where | What |
|---|---|
| `site/line.html`, `line.css`, `src/site/line.ts` | The page the code opens: `placetta.com/line?s=<code>`, in English, both Chineses and Spanish by the phone's own language. `?s=sample` is a line nobody is in, and says so |
| `src/line/crowd.ts` | Who stands where. Who somebody is comes from their number alone, so every phone and the owner see the same line |
| `src/line/words.ts` | Every word of that page |
| `site/media/plan/line.webp` | The ten animals, each twice, in the light of the front they stand before. Modeled and photographed by `scripts/store-photo/line.py`; nobody's characters |
| `src/line/OwnerLine.tsx`, `owner.ts` | The owner's half, on Home: how many wait, the panel, what a passer-by may know |
| `src/line/print.ts` | The sign for the window, a PDF: Letter in North America, A4 elsewhere, in both languages where the brand has both names |
| `supabase/functions/line` | The public side: `see`, `join`, and a calendar other calendars follow |
| `supabase/migrations/20261231233000_door_lines.sql` | `door_lines`, `door_places`, and the owner's two functions |
| `scripts/line-test.mjs`, `supabase/functions/line/run_test.ts`, `supabase/tests/door_lines.sql` | What holds it: `npm run test:line`, `deno test`, `scripts/test-db.sh` |

## Rules

- Nobody is asked who they are. A phone makes up a word and keeps its number; the server has that word's hash and the hour it came. No
  name, email, phone number or address, so there is no list to sell, leak or write to. What reaches them again is their own calendar,
  which follows ours: the owner moves the day and everybody's moves.
- Every number on it is counted. A line with nobody in it says so. No number is started higher, and nobody in the picture is there who
  isn't in the line.
- A passer-by may know the store's name, its city, the month (the day, once its owner picks one), how much of the paper is off the
  window, and what the owner wrote. Never the address, a license, or how many are missing.
- The month is the permits' own estimate. It is never a promise: the words are "opens in April", and the owner's page says what it
  hangs on.
- Only an owner's own tap starts one. After that the page outside follows the licenses by itself, and the panel says so.
- An address may join 30 times an hour and a line takes 3,000 a day. The address is never kept: a part of its hash is, for an hour.

## What to look at once it is live

How many owners start one; how many of those print the sign (`line_print`); how many get in line per sign; how many came by a friend's
link (`brought_by`); and how many of them press "See every license it takes" (`line_plan`), which is the only way it brings us anyone.
