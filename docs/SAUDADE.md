# Saudade: Odelia in the owner's own Chrome, the whole page at once

The founder, 2026-12-16: "for our own version of Skydive name it Saudade ... make it instant", with Odelia far faster
than OpenAI's Skydive and Wispr Flow, and "capable of 30,000+ clicks per minute". Not to compete with Skydive, but to
take what it does best into what Placetta is great at: forms, filings and the rules around them. Why this wins, and
what each rival does better and worse: [WIN.md](WIN.md).

## What it is

Saudade is the foreground mode of Odelia in Chrome (`extension/`). The owner has an agency's form open. Saudade has
already read it and planned every box by the time they ask, so "Do it", or saying "fill it", only has to type. The
whole page is filled in one pass, every value visible. Nothing that files, pays or sends happens without their click on
Approve.

| | Skydive (OpenAI, 2026-12-14) | Saudade |
|---|---|---|
| What it sees | The whole Mac screen, as live video sent to the model | The page's own structure (labels, names, types, hints, options), read in the browser; nothing streamed |
| Per action | The model decides each action, streaming | No model for a form with a kept map; one model call for a new form's whole page, from labels and field names only |
| Speed | Their claim: 17x faster than OpenAI's earlier computer use, 26x on Fastest | Measured below: a whole form filled in about a millisecond once planned |
| Talking | Voice as native audio tokens; the open mic counts toward usage while silent | A command acts on the words heard so far; nothing billed for listening |
| Stopping | Moving the mouse "can pause Skydive, but some actions may continue" | The owner's key or click stops Odelia before her next box; Esc twice stops her |
| Admin | No workspace switch or admin log described | Off for the workspace (Settings) or a site (panel); every action in the audit trail, never a value |
| Who | Mac, Pro and Business Premium; not Pro in the EEA, UK or Switzerland | Any Chrome 116+, any Placetta plan |

Sources for Skydive: [MacRumors](https://www.macrumors.com/2026/12/14/openai-skydive-real-time-mac-control/),
[SiliconANGLE](https://siliconangle.com/2026/12/14/openai-launches-skydive-a-faster-real-time-way-for-chatgpt-to-operate-a-mac/),
[Captain Compliance](https://captaincompliance.com/news/openai-skydive-voice-computer-use-agent/).

## Why it is fast: what was deleted

Computer use was slow because every action was a round trip: a picture of the screen, a model call, one click, a new
picture. Skydive made that loop continuous. Saudade takes it off the path the owner waits on:

1. **No pictures.** The page's structure is exact and a few kilobytes; a screenshot is neither.
2. **No model call a click.** A page is planned whole. A form someone in the workspace has filled before has a kept map
   (box to field name, never a value) and needs no model at all; a new form needs one call for the whole page.
3. **No network while filling.** The planner runs in the browser: `extension/src/plan.ts`, built into `rules.js` with
   the cloud filer's own value rules (`worker/filer/src/derive.ts`, `guards.ts`) and the server's hard rules
   (`supabase/functions/browser-step/policy.ts`), compiled from the same files so they never drift apart.
4. **Planned before asked.** The page is read and planned when it loads and when it grows new boxes, so the wait after
   "fill it" is the typing.
5. **No waiting for the end of the sentence.** "Fill it", "show me", "undo", "next", "stop" act on Chrome's partial
   transcript.

## How a page is planned (extension/src/plan.ts)

Three sources, strongest first; every value then passes the filer's last gate (`fieldFor`, `optionFor`):

- **Kept map.** Once the owner moves on from a filled page or approves it, the page's map is kept (in this browser for
  now): which approved field went in which box. The next visit fills from it with no model.
- **The model's map.** For a form no one has mapped, the panel sends the page's boxes once to `browser-step` (mode
  "map", the fast model): labels, names, hints, options and the approved fields' names. The model never sees a value,
  and never a password, code, card or ID box. Where its map disagrees with a box the rules already filled, its value
  goes in, never over the owner's own typing.
- **The rules alone.** A box the filer's rules read for exactly one approved value, and whose kind its own words and
  type pin down (`safeSure`), is filled at once; everything else is shown as Odelia's guess and waits for the map.

What only the owner types (a password, a one-time code, a card, a bank account, a person's government ID) is never
planned: those fields are dropped from what Saudade may type (`cleanPayload`), and the box is refused in the planner,
in the page and on the server.

## Measured

`npm run bench:saudade`, 2026-12-16, headless Chromium with the real extension, on this container. The boxes are the
held-out sets: 1,147 scored boxes from 455 official forms in 60+ countries (worker/filer/test/fixtures), each form
on its own page with the boxes it prints around them, planned as if on the agency's own site. No model was called.

| | Boxes filled | Right | Time |
|---|---:|---:|---|
| First visit, no map, no model | 41 | 38 (93%) | planning 3.3 ms a box (median); the rest wait for the model's one map |
| After one approved visit (kept map) | 465 of 466 mapped | 460 (98.9%) | median form (6 boxes): read 0.5 ms, plan 21 ms, fill 0.9 ms |
| 24 forms in 24 tabs at once | 151 | | 117 ms for all of them: about 77,000 boxes a minute in one browser |

On the extension's own test form (a US license application, 12 boxes), one pass filled the 10 it should in 1.9 to
3.3 ms, an SSN and a box nothing answers left empty: 180,000 to 280,000 boxes a minute while the boxes are there.

With the right map, the rules write the right value in 571 of 572 boxes (the held-out sets, with each form's own
context); the model's job is only which field goes where, which is what it is good at, and the rules write the value
in the form's own format (a date as the box asks for it, an address split into its boxes).

**Against the old loop.** Odelia in Chrome asked a model for every single action: about 2.2 s at the median for a
model-backed run (docs/eval-speed.json). Saudade fills a box in 0.25 to 0.7 ms (the test form, the bench's small forms),
so each action is about 3,000 to 9,000 times faster. A 6-box form that took about 13 s and six model calls is read,
planned and filled in 23 ms with none: about 570 times faster end to end, planning included, and the planning happens
before the owner asks.

**What is not measured yet.** The model's map on live portals (time and accuracy) once `browser-step` is deployed;
how long Chrome's speech engine takes to hear a word (outside our code; the command itself is matched in microseconds).

## 30,000 a minute, and 100,000x

- One tab fills far more than 30,000 boxes a minute while the boxes are on the page (above). A real portal is bounded
  by its page loads and by its rules on robots, and Odelia paces herself per agency so she never trips them: speed on
  an agency's site is counted in filings finished, not clicks.
- Per action against the old loop the gain is in the thousands, not 100,000x, and this file says so. 100,000x faster
  than Wispr Flow's 700 ms target would be 7 microseconds, shorter than one syllable: what Saudade does instead is not
  wait for the sentence to end.

## The rules don't change

- Filing, paying, sending, signing and agreeing: only the owner's click on Approve, after a list of every value filled.
  No word said out loud approves anything.
- Never a password, a one-time code, a card, a bank number or a government ID; a CAPTCHA stops Odelia.
- A box the owner typed in is theirs. Their key or click stops Odelia before her next box; Esc twice stops her.
- Off for the whole workspace (Settings, Data controls, Odelia in Chrome; the server refuses every mode) or on one site
  (the panel; the server also reads `chromeSites` from the workspace).
- Every fill, map, undo, next page, approval, takeover and stop goes in the workspace's audit trail: the site, the
  fields' names, how many boxes, how long, how many model calls. Never a value.

## Not done yet

- Kept maps live in one browser. Sharing them across the workspace and with the cloud filer (`agent_skills`) is next,
  so one owner's approved visit makes the form instant for everyone.
- The step-by-step task loop below Saudade still asks the model once a step.
- Voice uses Chrome's speech engine, which Google runs, so it doesn't work in mainland China; there the buttons and the
  task box do the same. The on-device ear (VOICE.md) isn't in the extension yet.
- The Chrome Web Store listing (version 0.2.0 is packed by `npm run extension:pack`, not yet submitted).
- An admin list of blocked sites in Settings (the server already honours it).

## Files

`extension/src/plan.ts` (the planner), `extension/src/rules.ts` and `scripts/extension-build.mjs` (rules.js),
`extension/content.js` (scan, burst, undo, guide, watch, takeover), `extension/sidepanel.*` (the panel, voice, kept
maps, activity), `extension/mic.*` (the microphone, asked once), `supabase/functions/browser-step` (map, log, the off
switch), `scripts/saudade-bench.mjs`, `scripts/extension-test.mjs`.
