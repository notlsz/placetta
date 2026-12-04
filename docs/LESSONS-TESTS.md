# Every lesson and the test that holds it

One row for each entry in [LESSONS.md](LESSONS.md), in the same order. A lesson is held by one of:

- **Property**: `npm run test:lessons` (`scripts/lessons-properties.ts`). The rule the fix made, checked on generated
  inputs from a seed (searched) or on every member of a finite domain (proved for that domain).
- **Detector**: `npm run test:edges` (`scripts/edge-finder.ts`). The same mistake looked for everywhere it could
  happen: every form, every migration, every stylesheet, every script.
- **Suite**: a named check in another CI test.
- **Browser**: a check that needs a real page (`npm run test:crash`, `node scripts/fit-check.mjs --align`).
- **None**: the lesson is about how work is done, not about code. Listed with the reason, so it isn't mistaken for a gap.

When you add a lesson, add its row here in the same commit.

| Lesson | Held by | Where |
|---|---|---|
| 2026-10: a turn of the bot's head took the app to a white page | Property, Suite, Browser | 5 properties "bot:" (any float, not-a-number and infinity included, through a full turn); `test:bot`; `test:crash` |
| 2026-10: payments were on with no way for a payment to reach the app | Property, Suite | "stripe: a signed event passes; any changed byte, wrong secret, old stamp or second stamp fails"; `stripe-webhook/handler_test.ts` |
| 2026-10: the sample contradicted itself and cited the wrong agencies | Property, Detector, Suite | "standing: the greeting's count is the to-do list's count"; detectors `cross-city-link`, `other-agency-link`; `scripts/review-fixes-test.ts` |
| 2026-10: two portal rehearsals stopped on guards written against the guide's words | Property, Suite | 5 properties "filer:" (the EIN line, script links); `worker/filer/test/guards.test.ts` |
| 2026-10: the first-run tour came back after Skip | None | The tour now opens only from Settings, so nothing reads the "seen" mark any more. `tourSeen` in `src/Walkthrough.tsx` is kept for the day the tour opens on its own again; test it then with `Storage.prototype.setItem` throwing |
| Everything on a line shares one center | Browser | `node scripts/fit-check.mjs --align` |
| 2026-10: twelve pushes went out on a red CI | None | A rule about checking CI after a push. The two causes are in CI now: the filer's type check and `test:seo` |
| 2026-10: the daily production probe failed for a week and nobody read it | Detector, Suite | detector `compound-line`; `test:forms`; reading the probe is a working rule |
| 2026-10: a screenshot script "broke" the app by deleting a node React owned | None | A rule for test scripts |
| 2026-10: the probe's last 18 stops | Property, Detector, Suite | 3 properties "check:" (a street number and a ZIP are never an SSN); detector `compound-line`; `test:flow` twin labels; `test:agent` "Done." |
| 2026-10: probe run 6 | Suite | `test:agent` "A run never ends on no words" (every stop reason: sent back once, and never a bare "Done."). The retry of a save that times out has no test: it needs a database that times out |
| 2026-10: a stylesheet edit deleted six unrelated blocks | Detector | `scripts/css-order.mjs --apply` removes a declaration by its own position; the rule itself is a working rule |
| 2026-10: probe run 7: an account number reached Odelia as "[hidden]" | Property | 9 properties "redact:", "scrub:", "calls:" |
| 2026-10: probe runs 8 and 9: forms that wouldn't take a right answer | Detector, Suite | detector `stray-line` (label starts); `test:flow`, `test:forms` |
| 2026-10: every silent run had spent its turn thinking | Suite | `test:agent` "A run never ends on no words", on all five ways a turn can end. Added 2026-12-01: until then nothing tested it |
| 2026-10: Odelia now learns from her own slips | Suite | `npm run test:learn` |
| 2026-10-30: a pattern lesson split into one copy per answer | Property, Suite | "lessons: a refusal about printed choices makes one pattern, whatever answer it took"; `test:learn` |
| 2026-10-30: the probe starved production | None | Capacity rules for the probe (`scripts/probe/run.ts`) |
| 2026-10-30: copying Muse, and what not to copy | Property, Suite | "ideas: a business with no records gets no offers, and offers never repeat"; `test:ideas` |
| 2026-10-30: a tilted stamp broke the one-axis rule | Browser | `fit-check --align` |
| 2026-10-30 (evening): the database stayed slow for hours | Detector | `sub-hourly-cron` |
| 2026-10-31: a layout choice flip-flopped between review rounds | None | A rule for how a layout choice is settled |
| 2026-10-31: the free database ran out of CPU | Detector | `sub-hourly-cron`; `.github/workflows/heartbeat.yml` |
| 2026-10-31: a label that matched no line became a stray line | Detector, Suite | `stray-line` (2,073 labels across 211 forms); `test:flow` "place:" |
| 2026-10-31: an agency's forms load by script | None | A research rule |
| 2026-10-31: new research was silently overwritten by older batches | Detector | `text-sorted-batches`, `research-lost`, `research-orphan` |
| 2026-10-31: the edge case finder, and a lesson nothing checks | This file | Every lesson has a row here |
| 2026-10-31: flags passed through npm never reached the program | Detector | `lost-flags` |
| 2026-11-01: a desktop rule that lost to the base rule written after it | Detector | `override-before-base`, in every stylesheet. Found 102 on 2026-12-01; all removed |
| 2026-11-01: landing photos that looked AI-made and all alike | None | A rule for choosing photos |
| 2026-11-01: two functions named sendLead | Detector | `twin-function`, read with a parser in every site script |
| 2026-11-01: Odelia asked for the city and the business right after being told both | Property, Suite | 3 properties "intake:" (every city and every kind of business the first screen offers); `test:flow` "named:" |
| 2026-11-02: a line under the phone top bar | None | Seen only by eye, zoomed in at 375 |
| 2026-11-02: Odelia's replies read like a log | Property | 4 properties "status list:" (src/statusList.ts: three or more status lines are one list; one or two, a sentence or a web address stay prose; each state its color; the instant "what's left" answer draws as a list) |
| 2026-11-02: the Chinese agency name ran out of the win's stamp | Property | "stamp: an agency name that carries its acronym is stamped with it" (all 1,562 agency names, both languages) |
| 2026-11-02: "ready to file" opened as High risk, and a test broke on the 1st | Property, Suite | "dates:" (every day for eight years, on three clocks); `test:flow` "ready means ready" |
| 2026-12-01: invited people couldn't get in | Property | 5 properties "link:" (src/cloud/link.ts: our invite link, Supabase's own, a used or expired one, an address with no link; a token never stays in the address). The sign-in itself in a browser that isn't signed in, and in one signed in as someone else: `npm run test:invite` (`scripts/invite-link-check.mjs`, 24 checks against the built app). The email, its one-time link and the join on the server: `npm run test:e2e`, g3 |
| 2026-12-01: the testimonial logos were cut off | Browser | `fit-check --align` |
| 2026-12-01: CI was red for a month | Suite | `supabase/tests/text_start.sql` (the forgery always differs); runners pinned in every workflow |
| 2026-12-01: a lookup question cost a 36,000-token model call | Property, Suite | 6 properties "instant:"; `test:agent` "The instant lane" |
| 2026-12-01: a card beside other digits was never hidden | Property | "redact: a card followed by its expiry, its code, a ZIP, a phone or another card never survives"; "calls: a card never survives in a transcript" |
| 2026-12-01: 102 phone and desktop rules that never applied | Detector | `override-before-base` |
| 2026-12-01: half the repository was things the build makes | Suite | CI builds the guides on the pinned day and fails if `scripts/guides-dates.json` is stale; `test:seo` reads the built pages |
| 2026-12-01: one failed download turned CI red and held back the server | Detector | `npm run test:invariants`: "every download the end-to-end setup makes retries on any error"; reading the failed job's log first is a working rule |
| 2026-12-01: "what's left" took 20 seconds and a model call | Property, Suite | 4 properties "status:" (every city and kind of business a new account can start with); `test:agent` "The instant lane" |
| 2026-12-01: the nightly check of the agencies' pages was red for 39 nights | Property, Suite | 5 properties "sweep:" (a fee in words, as two amounts, with a note; a sentence re-punctuated or re-encoded; a page drawn by script); the workflow opens the "Quality sweep" issue |
| 2026-12-01: the re-read dropped 12 rules over a bot wall | Property | "re-read: a bot wall or an empty page is unreadable today, and a real page is read" (asks scripts/eval/proof-read.py itself) |
| 2026-12-01: the sample plan was restyled three times and still read as a dashboard | None | A rule for how a rejected design is redone. The cleanup half is checked when it is done: no page or script names a removed class, and computed styles outside the section are compared before and after (34,364 elements at eight sizes, no change) |
| 2026-12-01: Traditional Chinese read as a different translation | Property | "script: Traditional says what Simplified says, in the other characters" (the shipped converter, in the mode site/hant.js names, on 19 words the regions say differently) |
| 2026-12-01: Düsseldorf was planned as a US address, and 都柏林 as Berlin | Property | 2 properties "place:" (all 698 names of the 205 cities read as their own city; a name typed without its accents too) |
| 2026-12-01: a third more guide pages and the leak test ran out of memory | Suite | `npm run test:leak` itself, which CI runs on the built site: it now reads the pages one at a time |
| 2026-12-02: Brazil's law was "not on the page" because the page was read in the wrong alphabet | Property | "re-read: a page keeps its accents in Windows-1252 with none declared, in UTF-8, and in a declared character set" (asks scripts/eval/proof-read.py itself); the visa properties need Brazil's and Argentina's sentences on record as seen |
| 2026-12-02: a visa reading moved the date the site gives for its forms, and CI went red | Suite | `test:seo` "every page is in sync with npm run seo" (it caught this one); the date now reads only license facts (`lastFormRead` in scripts/seo/build.mjs) |
| 2026-12-03 (night): a site's own "not found" or "moved" page, answered with 200, is the page not being read, in both readers | Property | "re-read: a site's own not-found page is unreadable today in both readers, and a real page that mentions 404 or a move is read" (asks scripts/eval/proof-read.py and src/qa/sweep.ts the same seven pages: Texas's redirect page, Thailand's 404, Form 404's own instructions, an Atlanta phone number) |
| 2026-12-03 (night): the Texas filings cite the Secretary of State's new site, each sentence read there | Suite | `npm run test:accuracy` and `npm run test:eval` (every proof is in the read log, found, from the address the registry cites); `deno test supabase/functions/file/moved_test.ts` (each route cites the agency's page, checked this round); the nightly re-read itself |
| 2026-12-03 (night): what a test writes is never tracked (`__pycache__/`) | `npm run test:lessons` ("repo: nothing a test writes is tracked") | It reads what git tracks; `.gitignore` alone could be undone by one `git add -f` |
| 2026-12-03: nobody could start an account in Hong Kong, and Macau was Missouri | Property, Suite | 3 properties "sign-up abroad:" (each of the four as a place and in a line, in English, Simplified and Traditional; every licence its own place's; a cuisine or a US town is not one of them) and `npm run test:sectors` (an account in each, made from its line, to the decision) |
| 2026-12-03: a 火鍋店 had no food licence, because it was written in Traditional characters | Property | "sign-up abroad: a business written in Traditional characters is the same business as in Simplified", and the Traditional lines in the two properties above |
| 2026-12-03: a licence handed in at a counter was put up as "Approve & file" | Suite | `npm run test:sectors`: "the owner's own step was put up for filing" fails the account (Hong Kong's restaurant licence and Macau's company registration and Form M/1 are the in-person forms in the walk) |
| 2026-12-03: "it works" in four places, and nobody had typed a line into the first screen | Browser | `npm run test:abroad` (nightly, `.github/workflows/flows-nightly.yml`): 24 sign-ups in the preview build; fails on a state box, a US filing, the place said twice, a workspace named with the whole line, or a first application that is handed in in person |
| 2026-12-03: a restaurant in Reykjavik was given an IRS employer number | Property, Suite, Browser | 6 properties "world:" over all 203 countries (reads in English and Chinese; no US filing; a country not held claims nothing; a visa is its own routes or a research job; a licence is a research job naming the place; a name inside a name, a cuisine and a US town are not the country); `npm run test:sectors` (Wuhan, Iceland, South Korea); `npm run test:abroad` (36 sign-ups; a plan with nothing confirmed states no opening date) |
| 2026-12-03 (late): "it works" in five places, checked row by row, was wrong in six ways | Browser, Property, Suite | `npm run test:abroad` (38 sign-ups: every licence's drawer opens, links a government page, asks for no US line and never says Odelia files it; a Hong Kong bakery gets the bakery licence and not the restaurant licence, a bar the liquor licence); property "world: a government's own namespace counts as the agency's site, anywhere; a visa service, a law firm and a wiki never do"; the proof re-read holds the three new sentences |

## Invariants nothing said out loud

Rules the code leaned on with no test. Each is now in `test:lessons`, proved on its whole domain or searched.

| Invariant | Result |
|---|---|
| A text message can approve a filing's own card and nothing else (never a payment, a send or a change) | Proved on all 128 combinations of the fields the rule reads |
| Adding n days and counting the days between gives n back | Proved for every day from 2024 through 2031 and 15 offsets |
| "In n days" is n days from today, across both clock changes | Proved for 1,601 offsets on UTC, New York and Shanghai clocks |
| A plan's charge is a whole number of cents and never falls as stores are added | Proved for 0 to 2,000 stores, monthly and yearly |
| Paying by the year never costs more than twelve months | Proved for 8 store counts |
| Only the free tier is free; a complex license never costs less than a plain one | Proved for every tier |
| A model call's cost is never negative and never falls when a token count grows | Searched, 600 cases; junk in the usage never gives a negative or missing cost |
| Hiding secrets twice changes nothing more | Was false. Fixed (see the last lesson). Searched, 4,000 cases on 13 seeds |
| A real card number never survives hiding, whatever stands beside it | Was false. Fixed. Searched |
| Two phone numbers or two EINs side by side are left as written | Was false one time in ten. Fixed. Searched |
| Every form has both languages, unique ids, unique line ids, and no choice listed twice | Proved on every form in the library |
| Every form's address is https | False for 4 forms (`lac-plan-check`, `lac-health-permit`, `nv-esd`, `jc-co`). Named in the test so a fifth can't join them; each needs checking in a browser before it is switched |
| A media query's rule comes after its base rule | Was false 102 times. All removed; no computed style changed on 42,780 elements at eight screen sizes |
| One function name per scope in a site script | True today. Now a detector |
| On Home, a row's button is on the row's first line and inside the screen at 375, 768 and 1280 | Measured Dec 2 (icon, title and button centers within 1px; right edges equal). `scripts/fit-check.mjs` flags a control past the screen's edge; no detector yet for "on the first line" |
| A visa question in the sample is answered from the visa library, or asks which country | Proved for every verified country, work and visit, and for the four job prompts (`visa: the sample's scripted agent...`) |
| Every page fits its screen at 375, 414, 768, 1024 and 1280 | `scripts/fit-check.mjs`: 0 findings on the partner page, Odelia's pages and the drawer after the Dec 2 fixes (they held 42). The whole run takes about 20 minutes and is not in CI |
| The specialists' queue is in due-time order | `supabase/tests/specialist.sql`: checks every neighbouring pair, and that the request is in the queue; no longer which tied row is first |
| Ink logos keep their inner details through `brightness(0)` (cut out, not white) | Checked by eye at 375, 768 and 1280 on Dec 2 for the trust row; no detector yet: it would need to rasterise each logo through the filter and compare |
| A run's record counts the web searches inside a model call | `npm run test:agent`: a call with 4 searches and none of our tools shows 4 searches, 0 tools; no searches records nothing |
| A library entry answers when asked by its own name, in its own place | `npm run test:lessons`: "major license: every one is stated by a sentence seen at its source, in both languages, in its own place" asks each of the 35 entries by its short name |
| A country's bare gov domain counts, and every library source is an agency host | `npm run test:lessons`: "agency hosts: every page the licence and visa libraries cite counts as an agency's" and "a country's bare gov, gob or gouv domain counts, with or without www" |
| A researched licence comes back, and a mistake becomes a rule every run reads | `npm run test:agent`: "She learns": a licence saved with its government source returns from license_rules next time; a rule needs its mistake, is refused if it reads like instructions, and is in every later prompt |
| A Zhejiang question says its local portal wasn't read; a Wuhan one gets Wuhan's services | `npm run test:lessons`: "major license: a Zhejiang question says its local portal wasn't read; a Wuhan one gets Wuhan's services" |
| A sentence only a browser can read is flagged three weeks before it lapses | `npm run test:agent` (edge tests): an unreachable page last seen 82 days ago is a medium finding naming the days left; a fresh one stays low |
| Permissions, budgets, payments and tool registries hold over every tool, role, taint and budget state | `npm run test:invariants` (scripts/invariants.ts): checked over the whole finite domain, 8,500+ cases, in CI |
| Nothing in the landing hero sits under the header, at laptop heights, in English and Chinese | `npm run test:hero` (`scripts/hero-check.mjs`, a browser check, with `site/` served on 8765): the hero's first line starts at least 12px below the header at ten screen sizes on `/index.html` and `/zh.html`, and the brand row stays inside the hero. Neither a property nor an edge detector: only a laid-out page can show it |
| A CI job that loads the server functions builds them first | `npm run test:invariants`: "every CI job that runs the server functions builds their server copy first" (fails on the workflow from before the fix) |
| Every click on the landing threw (a handler for a menu that is only on the more page) | None yet: found by a browser run with page errors captured; the fix guards the element. A landing click smoke is the detector to add |
| The end-to-end run stays green: a header check asks for its value among several, and every outside host has a stand-in | `npm run test:e2e` itself (410 checks): "a. app chat: the model was offered the workspace tools and research" now looks for web fetch among the header's values and prints what it saw; `scripts/e2e/stubs.ts` answers the Federal Register with an empty feed, and any other outside host still fails the run. Neither a property nor an edge detector: it is the run's own check |
| An address shown to people opens in a browser with a page, not a blank screen | None in CI (it needs the live site): checked by hand with a browser Accept header on www.placetta.com/mcp after each change to vercel.json rewrites |
| A resent invite gets its full 14 days again, and a lapsed invite says so | `npm run test:e2e`, g3: "and the invite is good for 14 more days, so opening it next week still joins them" (fails on the function from before the fix). `npm run test:invite`: "they're told the invite lapsed and what to do" |
| Production returns people to placetta.com, whatever the old origin setting says | Property in `supabase/functions/_shared/public_url_test.ts` (deno tests, CI); on the live site by hand: a bad-state `oauth-callback` must redirect to www.placetta.com |
| Function tests are run the way CI runs them, type check included | `npm run test:functions` (`deno test -A supabase/functions`, CI's own command). No detector for "ran it with another flag": the rule is the script, and a skipped deploy in the run list is the signal |
| A line that changes on a timer never moves what is under it | None in CI (it needs a browser and 20 seconds): measured by hand over 4 turns at 375, 768 and 1280 when HomeNow or its styles change. The states themselves are properties in `scripts/now-test.ts` (`npm run test:home`, in CI) |
| People's photos on the landing and customers pages cannot be saved, dragged or opened in a tab | `npm run test:seo` ("people's photos can't be saved or opened"): no person's photo is an `<img>`, and each page stops the menu and the drag. In a browser by hand: right click, drag and copy on every photo at 1280 and 390 |
| CI on main is never cancelled by a newer push (a cancelled run is a skipped deploy) | `npm run test:invariants`: "CI never cancels a run on the branch that deploys" reads `.github/workflows/ci.yml` |
| A named country the library doesn't hold is never answered from another country's law; New Mexico is not Mexico | Properties in `npm run test:lessons` ("a place that is named and not held", "New Mexico is a US state") |
| A trademark question gets the trademark entry alone; a company question never gets one | Property in `npm run test:lessons` ("a trademark question is answered by the trademark entry alone") |
| Each stated line has the sentence that states it | None: a person reads the quote against the line when an entry is added. The nightly re-read checks only that the quote is still on its page |
| Every licence in the library runs from the question to the renewal date, with its own place's lines | `npm run test:agent`, "Every licence in the library, start to end" (every entry, eight stages) |
| A whole plan made by sign-up reaches approval and the decision for every licence Odelia can take; what she fills passes her own check | `npm run test:sectors` (ten accounts, one per sector, in CI) and the zip cases in `npm run test:smart` |
| An approved licence that renews always has a renewal on Deadlines or an ask for the date on it | `npm run test:sectors` ("it renews and nothing watches its expiry" fails the account) |
| A download button gives a file a reader can open: the report as a PDF with real text, links and Chinese, and as an .xlsx with numbers, dates and links | `npm run test:documents` ("License report: PDF", "License report: spreadsheet", "PDF engine") |
| Signing Autopilot writes a sealed record nobody can change, that outlives the workspace and the account, and is emailed to the signer and every owner | `supabase/tests/signing_records.sql` (47 checks, in CI's database tests), `npm run test:e2e` scenario g5, `_shared/signing_receipt_test.ts`, and `npm run test:documents` ("Signing record": the words shown are the words kept) |
| The type check that decides a push is CI's own (`npx tsc -b`) | None beyond CI's "Types" step: it is the detector. The rule is about which command is run before pushing |
| Under the bar with the gaps named: fix them in the same pass, don't ask | None: about how work is done. The home and licenses checks it led to are in `npm run test:home` ("one step on screen", "your turn first") |
| "Who may represent" is not "who may file": quote the agency on self-filing | None: about how a claim is checked. The visa desk it unblocked is held by `npm run test:home` (every Job says what waits for a yes) |
| A renewal rule read on an agency's page carries the sentence that states it, and stays only while that sentence is seen there | `npm run test:lessons`: "renewal rule: one read on the agency's page carries its sentence, seen at its source within the proof window, and can be watched"; the nightly re-read (`renews:` rows) |
| A component's stylesheet never lays out a bare class that styles.css already lays out | `npm run test:home` ("no component sheet lays out a bare class styles.css lays out"; it failed on `.ck`, `.ts-qr`, `.ts-form` and `.q-row` before the fix) |
| A redesign changes composition before paint, and is scored from the screenshot | `npm run test:home` ("greeting, then the one step, then what she is on", "one filled button on Home") holds Home's order; the rest is how the work is judged |
| One push to `main` per pass; read Vercel's status after | None: about how work is shipped. CI cannot see Vercel's build count |
| A push to a side branch costs no Vercel build: only `main` is built | `npm run test:seo` ("only main is built by Vercel") |
| A named country is understood as itself, never as the business's own; an uncovered one still gets a case | `npm run test:lessons` ("visa: every country a person can name is understood as itself", "a country with no verified route still gets a case", "Hong Kong, Macau and Taiwan residents in the mainland are not sent to the foreigners' work permit") |
| The landing keeps its hero video, brand marquee and partners section, and the sample plan follows the hero | `npm run test:seo` ("the landing keeps its video hero, brand marquee and partners section") |
| The sample plan's window never covers the hero's form, notes or brand row, tablets included | `node scripts/hero-check.mjs` (the "sample plan covers" failure) |
| The landing answers on the page: the plan window, the ready plans and the commitments are there, and every city's plan file is whole in both languages | `npm run test:seo` ("the landing answers on the page, from the guides' own files") |
| A PDF dropped on Business facts is read, Chinese included, in a real browser | `npm run test:crash` ("Business facts reads a PDF") |
| A file's name never reaches a storage key as anything but ASCII; no upload has a key rule of its own; a refused upload is told in plain words | `npm run test:documents` ("uploads: a file's name never reaches the storage key...") and the e2e bucket's key rule (`scripts/e2e/gateway.ts`) |
| The reader closes a PDF the way this pdf.js closes one, and the build ships the character maps | `npm run test:documents` ("uploads: a Chinese PDF that names a standard character map is read") |
| A form cites the page its sentence was read on; a proof is under 25 words; every address is https where the agency serves it | `npm run test:invariants` (the library block, 2026-12-03: all three were false somewhere when first run) |
| The sample's answers carry their sources; "stale" is measured from the last re-read, not a fixed day | `npm run test:accuracy` (the FDA renewal check; the three "120 days on" checks) |
| A lead is a business with its source; a private person or household is never a row, a real business that sounds like one is | `npm run test:leads` ("refused: private person or household" for the founder's own phrasing; "Chen Family Dental is a business"), `npm run test:agent` ("two businesses saved; the list of home buyers refused") |
| A lead counts as contacted only once the owner approved the message; one who says stop is never drafted to again | `npm run test:leads` ("she can't mark it contacted before the owner approves", "once the owner approves, the lead is contacted", "no message is drafted to them again") |
| An id looked up across the adjacent-business map is one entry | `npm run test:leads` ("an id shared by two trades is the same entry") |
| New files show in `git status` before the next step | None: about how work is done. CI fails on a missing import, which is the late version of this check |
| The server bundle reports the room left under its budget, and data lives in `.json` so the build packs it | `npm run build:agent` (fails over 4 MB, warns over 3.9 MB with the KB left); CI runs it before the deno tests |
| A generated data file is changed at its source: `lines.json` is what `research/lines` makes | CI: `python3 scripts/build-lines.py --check` (it failed on tx-205, tx-304 and tx-503 before the research was brought up to the committed data) |
| A start is a pick, not a prompt: a visa, a trademark or a renewal becomes an application on the agency's own form, filled from the records with no model call, estimates marked to confirm, identity numbers by hand | `npm run test:start` (89 checks, in CI) |
| One refused file never stops the others; each file has its own card, a reason that can be acted on, and Try again only when it can work | `npm run test:documents` ("uploads: any file a person picks") and `npm run test:crash` ("Documents takes any file and renames it": the refused file goes first) |
| The app's list of kinds and its size limit are the bucket's; a file with no type is stored as what its extension says | `npm run test:documents` ("the app's list of kinds is the bucket's list") |
| A file is renamed in any language; only its name changes; only a member, only the business's own upload; each rename is in the audit trail | `bash scripts/test-db.sh` (`supabase/tests/rename_document.sql`), `npm run test:documents` ("documents: a file is renamed"), `npm run test:crash` |
| Business facts reads a line by its label in English and Chinese, shows a file as its name, and saves the file as the fact's source | `npm run test:home` ("Business facts: a line that names what it holds") and `npm run test:crash` ("Business facts reads a PDF") |
| A file added to Documents is handed to Odelia to read; what a document states about the business comes back with its words | `npm run test:documents` ("a file added to Documents is handed to Odelia") and `npm run test:agent` (review_documents, "what a document states about the business") |
| A bug report is the first wall: walk the screen with ten inputs after the fix | None: about how a fix is checked. The browser checks above are the walk for these two screens |
| A phone's hero is one centred column on its own even scrim, and the box is the brightest thing on the first screen | `node scripts/hero-check.mjs` (fails on an off-centre line and on a box that is not a white field with a dark 44px button: 12 of 12 sizes failed on the old stylesheet); `npm run test:seo` ("the hero's box is the brightest thing on the first screen, with ready plans one tap away") |
| Nothing on the license report is ruled or boxed, on screen, in the PDF or in print; its one progress bar is there and adds up; the badge and the line with it sit in place on every license; the four numbers are one size | `npm run test:crash` ("The license report: nothing ruled or boxed, everything in place", 1280, 768 and 375, in English, Chinese and both) and `npm run test:documents` ("License report: the bare minimum") |
| The screen and the PDF lead with the same four numbers, and the sentence under them repeats none | `npm run test:documents` ("the screen and the PDF lead with the same four numbers") |
| A keep stays where it is: the landing's video is inside the hero. The land13 layer (Harvey's page, Abridge's hero and proof) keeps near-black ink and draws no horizontal rule | `npm run test:seo` (the video inside the hero section, the hv class and proof eyebrow on both pages, no blue and no rule in the layer); `npm run test:hero` (a browser scan of both pages at 1280 and 390 for any rule, menu and questions open; needs a browser, so it runs before a push, not in CI) |
| A conversation sent to the model never has a tool call without its result, or a result without its call | `npm run test:agent` (the four `pairServerTools` checks on the agent's own tools; in CI) |
| The sales playbook quotes the prices the code charges | `npm run test:lessons` ("sales playbook": 9 prices present, 5 old ones gone; in CI) |
| A re-sourced proof takes its gold cases with it | `npm run test:accuracy` and `npm run test:registry`. Neither is in CI: the nightly walk should run them (open work in docs/FLOW-RUNS.md) |
| A control shown in the sample works there: status pages make a link and QR code that open behind a password, take a request, follow a change and stop when revoked | `npm run test:crash` ("Status pages work in the sample") and `npm run test:documents` ("status pages: the sample's links work the way an account's do") |
| The landing is one dark ground with no blank box: the product window is full from its first paint, no white card returns, no rule is drawn | `npm run test:seo` ("the landing is Grok Bot's: one dark ground, no blank box, and the hero sells the dream") and `node scripts/hero-check.mjs` (no horizontal rule) |
| The hero's headline is where the brand ends up, and promises no date or count | `npm run test:seo` ("the dream promises no date and no count") |
| A re-sourced proof takes its gold cases with it | `npm run test:accuracy` and `npm run test:registry`, in the nightly walk since 2026-12-03 |
| A product screen shown for a language is in that language, and both sets exist | `npm run test:seo` (the product section on both pages, eight files, each named for its language); which set a page shows is looked at in a browser, since a file name can't say what a picture says |
| A claim on the landing comes from the PROOF switchboard and hides with its flag; the security section says plainly what Placetta does not hold | `npm run test:seo` (the customer figure carries `data-flag="stats31000"` and the script hides it when the flag is off; six controls, the "no certification of its own yet" line and the Trust Center link on both pages). No test can stop a copy key being defined twice in one object literal, so that one is a search before writing |
| The landing stands on white (the founder, Dec 4 00:13); the only dark containers are the hero and a partner's card | `npm run test:seo` (group "the landing stands on white": the light tokens on the page, no dark scheme or near-black ground after land14, the window and the customer cells white); `npm run test:hero` for the rules scan and the product window's clearance under the brands |
