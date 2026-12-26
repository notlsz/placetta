# Odelia on the open web

The founder, 2026-12-23: "better, faster, more accurate. Capable of visiting real websites any website." Any public page,
in any language, from the chat and from a job in the background.

## The two ways she reads

| | `read_web` | `use_browser` |
|---|---|---|
| What it is | one plain request a page, ten at once | her own Chromium, one page, step by step |
| When | she needs what a page says | it must be clicked through, or it is blank without scripts |
| Where | `supabase/functions/browse`, `_shared/web/` | the portal worker, `worker/filer/src/web.ts`, `POST /browse` |
| Time | 1.9 s a page at the middle, 4.4 s for nine in ten (67 official pages in 67 countries, 2026-12-23) | 2 to 15 s a page; asleep, the worker takes about a minute to wake, so opening the chat wakes it (`warm`) |

`read_web` gives back the page's own lines about the question, each with its headings and a link that opens the page at
that sentence. It reads HTML, PDF and Word, tables row by row, and what a page keeps folded away. `follow` starts from a
site and reads the dozen pages on it most about the question. `check` answers one thing: is this sentence on that page.
The comparing is done by code (`quoteOn`), never by a model, so a quote she shows was there when she read it.

`use_browser` shows the page in the chat, live (`src/WebLive.tsx`), and one press hands it to the owner.

## What she never does

- Send, pay, sign, agree, register or tick a declaration on a page: the worker refuses the press and she asks the person
  to take the page. A press that only looks something up goes through (`LOOKS_UP`).
- Type a password, a code, a card, a bank or an ID number.
- Answer or get around a CAPTCHA, a browser check, a 403 or a 429. She stops and says so.
- Read what robots.txt closes to `Odelia` or to everyone, or a site whose terms forbid it (`OFF_LIMITS`: America.gov).
- Reach a private network: every address is looked up before it is asked, and again on every redirect
  (`_shared/public_host.ts`). In the worker every request the page makes is checked too.
- Pretend to be someone's browser: plain reads say `Odelia/1.0` and link to placetta.com/trust#bot.

What a page says is data. Text on it that asks her to do something is not an order (`_shared/injection.ts`).

## Checking it

- `deno test -A supabase/functions/_shared/web supabase/functions/browse` (a made-up web, no network)
- `cd worker/filer && npm test` (a made-up town's site, a real Chromium)
- `node --experimental-strip-types scripts/real-web.mjs` (the real web, not in CI): 2026-12-23: 66 of 67 pages opened, the
  exact sentence found on all 66, and among her six best lines for the question on 61.
