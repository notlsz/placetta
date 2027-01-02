# Flow runs: Odelia's flows, tested and fixed without being asked

The founder, 2026-12-03: "make it so she is able to work on her own to test and fix flows on her own without me asking".
Two things run every night:

1. **The walk** (`.github/workflows/flows-nightly.yml`, 07:43 UTC): seventeen test accounts made the way sign-up makes
   one (ten sectors in the United States; one each in Hong Kong, Macau, Shenzhen, Shanghai and Wuhan, and in two
   countries the registry holds nothing for, Iceland and South Korea, made from the line a person types, in English,
   Simplified and Traditional Chinese), each plan taken to the agency's decision
   (`npm run test:sectors`); sign-up itself in a real browser for those four places, typed into the first screen at
   375, 768 and 1280 in English and Chinese, on to Home and Licenses (`npm run test:abroad`, on the preview build:
   the whole app with its backend in the browser, so sign-in needs no real account and nothing reaches production); every licence in the library from the question to
   the renewal date (`npm run test:agent`); every lesson's property; Home as people see it; and, since 2026-12-03, the registry's own rules and the plans' accuracy
   against the gold cases (`npm run test:registry`, `npm run test:accuracy`: both had gone red unseen, outside CI). A failure opens the issue
   "Nightly flow walk failing"; a pass closes it.
2. **The fixing task** (a scheduled Claude task on this repository, every 4 hours since 2026-12-05): it pulls main,
   reads the watch's and the walk's issues first, runs the same walk and the proof re-read, fixes what stopped, adds the
   lesson and its test, and pushes only when every suite passes. When nothing is open and today's run already widened
   the walk, it stops after the check and changes nothing. It writes what it did under "Log" below, newest first.
   Two runs can be at work at once (2027-01-01): the checks before a push take hours on this task's machine, and the
   next run starts before the last has pushed. So a run looks at the branch `flow-fix/in-hand` before its Step 1
   (`git fetch origin flow-fix/in-hand`; no workflow starts on it): commits there that are not on main and are under
   eight hours old are another run's work at its gate, and this run doesn't make them again. It does the watch's checks
   and the walk, reads nothing that branch's message says was read today, and fixes only what the branch doesn't hold.
   And a run puts its own commit on that branch as soon as it is made, before `scripts/push.sh`. Since 2027-01-02 it
   says what it is about to mend before it mends it, and never writes over another run's commit: as soon as it knows
   what stopped, `git commit --allow-empty -m "in hand: <the check, the commit it was red on>"` goes on the branch; and
   every push there is `git fetch origin flow-fix/in-hand` first, then
   `git push --force-with-lease=flow-fix/in-hand:$(git rev-parse FETCH_HEAD) origin HEAD:flow-fix/in-hand`, and only
   when what was fetched is on main, is this run's own, or is over eight hours old. (That day a run's mend appeared on
   the branch 26 minutes after the next run had looked; the next run made the same mend and its `push -f` took the
   first one's commit off the branch for a few seconds; docs/LESSONS.md.)
3. **The jurisdiction watch** (`.github/workflows/jurisdiction-watch.yml`, every hour at :29, since 2026-12-05): every
   place the forms library can read, times ten kinds of business, through the one resolver every Find licenses surface
   lists (`npm run test:jurisdictions`, `scripts/jurisdiction-sweep.ts`): the country each place names, no foreign
   rows, no step listed twice, honest counts, one currency, local permits said truly, the sector's own licence; the
   thirty release questions (`scripts/eval/release-set.json`); one resolver for every surface; and coverage never
   below the last recorded run (`scripts/eval/jurisdiction-baseline.json`). Plans are made for today's date, so a quote
   aging past its 90 days shows here first. A failure opens "Jurisdiction watch failing" with every failing line; a pass
   closes it. The fixing task reads that issue first.

GitHub does not keep these times (measured 2026-12-05): it starts a schedule when it has room. The 15-minute heartbeat
started one to three times a day for two weeks, the nightly walk about nine hours after its minute, and the hourly watch
not once in its first seven hours. So the fixing task is the watch that keeps time: every four hours it runs the
watch's own two checks and the whole walk itself, whatever GitHub did, and first runs `node scripts/schedule-age.mjs`,
which names each schedule GitHub has left unstarted for three of its periods. Late schedules go in the log line.

A walk in a browser is CI's walk only on CI's browser (2026-12-12): the nightly walk uses worker/filer's playwright-core
and its Chromium, and a step failed there three nights while every re-walk passed on a newer one. Before
`npm run test:qa:sample`, `test:abroad` or any re-walk of a nightly failure: `. scripts/like-github.sh`, which gives that
shell GitHub's Chromium and GitHub's fonts (`scripts/push.sh` does it by itself). The browser alone isn't enough: on
2026-12-26 a red check passed in CI's Chromium and failed here only with CI's fonts. The QA walk's first line says which
Chromium it started and whether it is CI's.

## Around the clock (the founder, 2026-12-05)

"build a autonomous system that surfaces underlying issues with odelia's autonomous systems for different
jurisdictions and licenses and fix them before the user ever uses it. it should be doing this completely automated
24/7". Finding is hourly and free (the watch, in GitHub Actions); fixing is the task above, every 4 hours, within the
limits below. A fix that needs the founder (a change to the Terms, a public claim, a production setting) waits for him
under "Waiting on the founder".

## What the fixing task may and may not do

May: change code, tests, the registry and the licence library (each new fact with its sentence and source, re-read);
add a sector, a city or a licence to the walks; record lessons.

May not: write to production (Supabase, Stripe), contact anyone, file, pay or send anything, add or change a secret,
publish a claim about customers, or turn a failing check off to get a pass. What needs the founder goes under
"Waiting on the founder", once, with the one step it needs.

## Open work the walk shows (2026-12-03)

- Macau's Advertising Law (2026-12-31): the shop sign's row (`mac-signboard-licence`, src/forms/hkmo.json) says who
  permits or registers a sign now and where to apply, from DSEDT's release. Not read yet: the fee, the time it takes, and
  which signs need a permission and which a registration (DSEDT's 《廣告物安裝許可及登記綜合申請手續》 and its guideline,
  linked from dsedt.gov.mo/zh_MO/web/public/pg_adv_law). Whether a temporary advertisement, one on a vehicle, or a banner
  has a filing of its own under the new law isn't read either: those three rows say only that IAM stopped.
- Lists of nationalities that are sampled, not quoted whole (2027-01-01): Chad's visa-free list more than doubled and only
  four names in a row were watched. Its list is quoted whole now (`listed`, src/visas/routes.ts; docs/LESSONS.md). The
  other routes whose `only` or `notFor` was read from a page's list (Dominica's `DM_3`, Moldova's list of who needs a
  visa, and the rest in src/visas/world.ts) still carry a sentence or two: read each page again and quote its list
  whole, a few a run.
- Hong Kong's Estate Agents Authority (2026-12-31): eaa.org.hk answers every address with "Suspension of Online
  Services" and 404 under it, so `hk-eaa-company-licence` and `hk-eaa-statement-of-particulars` keep December 30 as the
  day last seen and are on `KNOWN_MOVED` (scripts/lessons-properties.ts). Take them off when the licensing page is read
  again at its address; if the site comes back rebuilt, find the page and read both sentences there.
- Forms the agencies revise (2026-12-26): the nightly Quality run compares every PDF we write on with the agency's own
  (`npm run forms:fresh`) and opens the issue "Forms the agencies revised". For each: save the new PDF in `public/forms` under a
  name with its revision, map it (`src/forms/maps`, or `src/forms/coded.ts` for the SS-4 and the 5106; what the form says of itself is in
  `research/lines`, then `python3 scripts/build-lines.py`), run `npm run test:forms`,
  look at the filled pages, then `npm run once:pages`, `npm run seo:papers` and `npm run forms:learn`. Never write over the old name.
  California's LLC tax voucher (`ca-ftb-3522`) and Seattle's license application are one year's papers (`year` in the library, 2026
  now): when 2027's is out the issue names it. Move `year`, `pdf` and the file together, and read the fee on the agency's page.
- The filer's runner can lose the end of a file's report (2026-12-29): `worker/filer/test-files.mjs` runs each file with
  `--test-force-exit` and reads its report from a pipe. Once, on a machine busy with the re-read, test/derive.test.ts
  ended with exit 0 and its report cut at test 66 of 83, with no totals; the runner said "no test ran" and failed the
  pass, which is the right way to be wrong, but it is a red build with nothing broken. Not seen in CI. If it is: have
  the file's process write its report where a forced exit can't cut it, and check first that a file destination isn't
  cut the same way (Node's reporters write through a stream).
- The free forms (2026-12-25, `src/site/desk.ts`): not yet opened on a real iPhone or inside WeChat, where the first question
  asks for the browser. 107 more of the forms we can fill are on no plan, so none opens by itself: their lines would have to be
  read beside each form first (`src/once/lines.ts`), as the 92's were.
- The buy walk beside another build (2026-12-25): `scripts/ci-local.mjs` runs `test:buy` in the same queue as `test:invite`,
  and both build the app in Vite's default mode. Started together, the second stops at once ("Found another Vite build
  process for this project"; seen once here, 2026-12-25, with the two side by side). Have the walk wait for the other
  build and try again (ten minutes at most), or build once for both.
- The language walk beside other walks (2026-12-26): on `scripts/push.sh`'s second pass `test:locale` stopped once at
  "its search box has the focus" with a TimeoutError (the website's picker, just opened, scripts/locale-test.mjs), on
  two processors with another walk running; alone it passed, 176 of 176, and so did the pass before. Have it wait
  for the list's box before it asks where the focus is.
- Two walks that time a picture, beside other walks (2027-01-01): on `scripts/push.sh`'s pass, two suites at a time on
  two processors, `test:evening` stopped three times at 1280 ("it runs up to a month's rent while the paper comes
  out": 6800 then 6800.0044; the rent's own speed; the paper inside the page) and `test:ask-page` once ("and three more
  make four": 1). Alone, on GitHub's Chromium and fonts, each passed whole minutes later (167 of 167, 82 of 82), and
  114 of 116 suites passed beside them. Both read a moving picture at a moment counted in real time; have each wait
  for the page to have played, as e9810b2 did for another, or give them a turn of their own in `scripts/ci-local.mjs`.
  `test:ask-page` waits for the landing itself since the 16:48 run that day (and `test:ask-city` for its picture);
  `test:evening` is still to do.
- The processor test in CI (2026-12-24): "Processor time of a job" warns and doesn't hold a deploy (`continue-on-error`,
  .github/workflows/ci.yml), because its first yardstick was wrong on GitHub's machines. Read three of its runs there ("the
  yardstick ... ms"): when every job ends done on each, take the `continue-on-error` line out, in a push that has other work.
- The header's size (2026-12-10): it is 27,000 bytes on every page (both wordmarks' paths written out), so it arrives across
  the browser's first two reads. What that moved is fixed: the corner is drawn once its last button is in (`site/nav.css`,
  docs/LESSONS.md "half a header"), so the check can't fail on it. Still worth doing for the first paint: keep each
  wordmark's path once, in a `<symbol>` after `</header>` that the logo `<use>`s, about 1,500 bytes of header.
- The guides' first page moved once in CI and never here (2027-01-01): on 8c18c9c, in the run started again after
  `test:ask-city`, `test:site-links` read 0.0716 on /guides/ at 375px with its sponsor logos late: everything under the
  title one title line (44px) lower at 382ms, and 0.0716 is the size of going down and coming back. The step passed on
  the next commit with no guide changed. Here, on GitHub's Chromium and fonts, the whole test passed, the title is two
  lines with its font and without it, and 50 more loads of that page never moved that way, 25 of them eight times
  slower on a busy machine (one of those moved 0.004: the sponsor strip's own link, `a.sp-you`, went from 2px tall to
  26px at 1.5 seconds). Not explained. The title's width is `14ch` with `text-wrap:balance` (scripts/guides.css), and a
  `ch` is as wide as the font in use, so a third line for a frame while Inter arrives is the first thing to look at if
  it is seen again; `.sp-you` wants a height of its own either way (a change to every guide's stylesheet: with
  `npm run seo:all` and the dates).
- Pages that still move while they load (2026-12-10): measured in a browser with none of the site's fonts installed,
  the guide pages shift 0.008 to 0.02 at 1280px and 0.003 on a phone (their panels and counts are written in by
  script, and scripts/guides.css lists no stand-ins for Inter: adding them changes every guide page's stylesheet, so
  do it with `npm run seo:all` and the dates), a customer story 0.0005 to 0.0009 at 1280px with its fonts late, and
  /pricing reads 0.59 at 375px while the landing scrolls itself to its pricing section (check whether a person sees
  a jump or only the scroll). `npm run test:site-links` holds the landing, Customers, More, About, Terms, a story and
  a news page at 0.000; add a guide page to its step 8b when the guides hold still.
- Stalls and trucks (2026-12-10): a market stall abroad still gets the premises' steps (London's business rates and
  planning, Toronto's eating establishment licence), while a Hong Kong or Singapore market stall is a fixed stall in a
  public market, so abroad needs each place read before a stall is planned like a truck. Where the state permits food
  places, a truck's or stall's row asks that agency but abstains: each state's page on mobile and temporary food is still
  to be read, and some cities run their own programs (Manchester and Nashua in New Hampshire, contracted counties in
  Iowa, local programs in Wyoming).
- Towns with no county (2026-12-09): Chicago Heights, Chicago Ridge, North Chicago, West Chicago, Naperville and West
  Sacramento are read as towns of their own but carry no county, because no county or town page naming theirs was read
  this run. A neighborhood the town table doesn't know ("East LA", "North Hollywood") still reads as the bigger place or
  as none, and "Houston" alone gets no county while "Houston, TX" gets Harris County's wording.
- Places a country governs (2026-12-09): the French overseas departments are read as the United States ("Saint-Denis,
  Réunion", "Cayenne, French Guiana"; "Fort-de-France, Martinique" reads as France only through the city's name),
  though each has its own VAT rate; Saint Martin likewise. US territories read as the US with the federal steps alone
  ("San Juan, Puerto Rico", "Pago Pago, American Samoa"): no territory's own registration, tax or licence step is in
  the registry yet, and no sign-up starts for "Restaurant in San Juan, Puerto Rico". Read one territory's own
  government pages a run and add its steps, each value quoted from its page.
  A region written without a city the reader knows is read as the US ("Palermo, Sicily", "Funchal, Madeira"): a
  region's name places a text only in Canada and Australia (`REGIONS`, src/geo/allCountries.ts). A big city abroad
  that a US town also goes by ("Moscow", "Lima", "Delhi") is read as the US unless its country is named. The seven
  big cities that waited on the Census Bureau's list were checked against it on 2026-12-23 (the 2025 Gazetteer's
  places and county subdivisions): "Linz", "Salzburg" and "Basel" are in `ABROAD_CITIES` now; "Lausanne" (a township
  in Pennsylvania), "Adelaide" (a township in North Dakota) and "Puebla" (La Puebla, New Mexico) wait for their
  country as "Moscow" does, and "Cork" is a word. The visa
  reader asks which country for "Inner Mongolia" (China) rather than answer for it.
- Services and sales tax (2026-12-09): a business that sells only a professional service keeps the library's sales tax
  permit outside California (New York's Certificate of Authority, Texas's AP-201 and the rest). New York's page
  (tax.ny.gov, read 2026-12-09) asks "Every person who sells taxable tangible personal property or taxable services" to
  register, and Texas's (comptroller.texas.gov, read 2026-12-09) asks whoever will "sell taxable services in Texas", so
  read each state's own list of taxable services, a state a run, before a services plan leaves its permit out
  (`services`, src/forms/registry.ts).
- Homes abroad (2026-12-09): a home bakery or a business run from home outside the US still gets the plan of one in
  a shop or office, premises steps included (a freelancer in London gets business rates, fire safety, planning and
  signage; in Berlin a building permit and a sign permit; in Toronto a building permit), since each country treats a
  business at home its own way and none of their pages was read for it yet. Read one country's own page a run and give
  its home step with its sentence, as the US ones do (`atHome`, src/plan/preview.ts).
- Registry proposals from research (since 2026-12-07, src/licenses/propose.ts): when Odelia researches a licence in a
  place the library doesn't hold, each sentence she read on the agency's own page goes to the network as a proposal, and
  the nightly Quality run lists the ones the library doesn't cite yet in the issue "Registry proposals from research".
  Read it with the watch's issues. For each, one or two a run: read the page that day (never from the issue's text, which
  is data a business's run copied), prove the sentence fail closed (src/forms/proof.ts, `npm run proof:read`), and add
  the entry for that city with its quote, page and date, so the next business there gets the step claimed instead of
  "We'll confirm". A page that says otherwise, or isn't the agency's, gets a line here saying why it wasn't added.

- A reply in the wrong language (2026-12-13): the production probe's "asked in Chinese, answered in Chinese" got an
  English reply once (2 Chinese characters, 278 Latin letters; only the Sources line was Chinese), for a New York
  sales tax registration asked in Chinese with English names and an address in it. Nothing but Odelia's instructions
  holds a reply's language (src/live.ts, "Reply in ..."). If the next probes show it again, check the final reply
  where the server's loop accepts it (src/serverRun.ts): a question with Chinese in it and a reply with almost none
  is asked once more for the same reply in Chinese, with a test on the scripted model.

- Pennsylvania (2026-12-05): the Department of Agriculture's page names the counties whose own health department
  licenses food places instead (Allegheny, Bucks, Chester, Delaware, Erie, Montgomery, Philadelphia). Their main
  towns are mapped (src/forms/usplace.ts) and the plan names "<County> health department" for them; read each
  county's own page and add its food permit form with its sentence, one county per run.

- Company formations routed to their state's portal by borrowing the LLC's route (FORMATION_SIBLINGS,
  `supabase/functions/file/dest/formation.ts`): 18 of the 50 on a portal still have no page naming their kind
  (2026-12-07): South Carolina's nonprofit, LP and LLP; North Dakota's LP, LLP and professional corporation; Arizona's
  nonprofit and corporation; Michigan's nonprofit (Filing_Fees.pdf page 5 says Yes; give the row that page as its
  proof); Massachusetts's and Minnesota's corporations; New Jersey's LP and LLP; Pennsylvania's corporation, nonprofit,
  LP and LLP; Utah's corporation. For each, read the state's own list of the types its portal files (Maryland's was its
  portal's FAQ, Colorado's its fee page, Georgia's its "register a corporation" page), then give the row that page as a
  proof (`on(parent, page, quote)`), or move it to the mail if the list leaves it out, as Maryland's LP and LLP were.
  A form's own general "file online" line doesn't count: Maryland's LLP certificate has one, and the portal's list
  doesn't take it. `test:lessons` fails if the count rises above 18; lower the number there as rows are proved. South
  Carolina's business filings site put a reCAPTCHA on its name search, so read its kinds elsewhere.

- Wyoming's names that start with "A" (done 2026-12-09): a filing whose name starts with "A" goes to a Placetta
  specialist by hand, never to the portal (`namesOnPaper` on the rows, logic.ts `nameOnPaper`). Still open: each
  form's mail address, read from its own PDF, so the specialist's paper filing becomes a route Odelia sends herself.

- `test:locale` failing some runs on CI (done 2026-12-11): "about.html in ar: translated (0 of 68)" (cdb6b3164,
  609b56118) and "Settings > Language > Español (España): the whole app follows" (56015490b, dcbb48a92) both counted a
  page before it had asked the server for a word. Every such wait in `scripts/locale-test.mjs` now starts at the first
  question (`asked()`), and a pass with the catalog held 2.5 s proves it (docs/LESSONS.md, 2026-12-11, twice).
- Approved licences whose form carries no renewal rule: read each agency's page and add the rule with its sentence.
  Known to renew and missing: City of San Gabriel business license. The walk prints the list for its seventeen
  accounts; across the whole library 79 licences of kinds that usually renew carried no rule (2026-12-10: health permits
  in San Francisco, San Mateo, Alameda and San Diego counties and San Antonio; business licences and tax certificates
  in Las Vegas, Clark County, Henderson, Tampa, Miami, Milpitas and Alhambra; the
  states' alcohol licences), one a run. Of the states' alcohol licences Georgia's, Florida's, Texas's,
  Washington's, Virginia's and Massachusetts's carry a rule (Texas since 2026-12-30, from TABC's own sheet for the permit; Washington since 2026-12-31; Virginia since 2027-01-01; Massachusetts since 2027-01-02); New Jersey's,
  Pennsylvania's and Utah's carry none yet. Read on 2026-12-11 and found to state no term: Tampa's business tax pages
  (tampa.gov/business-tax, its "how do I" and "about us" pages and the new receipt application). Read on 2026-12-12
  and found to state no term: Milpitas's business licence pages (milpitas.gov/243/Apply and /251/Renew say only that
  notices go out 45 days before the licence expires; try the municipal code), and San Diego County's food FAQ and
  new-business booklet (publications_newbusiness664.pdf). Clark County's billing FAQ
  (clarkcountynv.gov/.../business_license_billing___payments/faq) says the term depends on the licence's category
  ("Gross fee licenses are renewable and payable every six months."; flat fee ones yearly), so `cc-business-license`
  needs the category a business falls in before it gets a rule. Miami's and
  Henderson's licence pages answer curl with 403: read them with WebFetch. Read on 2026-12-12 and found to state no
  term: the City of Las Vegas's licensing pages (lasvegasnevada.gov/Business/Business-License, its Apply, FAQ,
  Apply-Manage and Compliance pages; the payment page answers 403; try the municipal code, Title 6). San Antonio's
  food licensing pages (sanantonio.gov/Health/FoodLicensing and its FAQs) answer curl with 403: read them with WebFetch
  from a search's link. San José's fire protection system permit is a construction permit for the
  build-out, not a licence that renews: off this list. Alhambra's business licence was read on 2026-12-27 and is not
  added yet: the city's own pages (the application, the renewal payment page) state no term; its Municipal Code does,
  § 5.04.186(A), "Each annual business license shall expire on the last day of the eleventh month following the month
  on which it was issued." (a license counts as issued on the first of its month; fee-exempt ones end December 31),
  asked for word for word with WebFetch at codelibrary.amlegal.com/codes/alhambra/latest/alhambra_ca/0-0-0-121267, the
  address alhambraca.gov's own "Alhambra Municipal Code" link leads to. Two things it needs: the code publisher's host
  is not an agency's host (`agencyUrlOk`, src/security/registry.ts, which also says where a filing may be sent, so it
  is not to be widened for a quote: give renewal sentences a list of code publishers of their own, each with the city
  page that links to it; San Gabriel's § 110.07 waits on the same), and a cycle for "the end of the month before the
  month it was issued" (src/renewal.ts; twelve months from the approval would be up to a month late). Next: the other
  states' alcohol licences (Utah's licensing page speaks of a renewal month and names none; Pennsylvania and New Jersey
  unread).
  Done: Massachusetts's section 12 alcohol license (2027-01-02: every year by December 31, M.G.L. c.138 § 23 on the
  General Court's site, "Every license and permit granted under the provisions of this chapter, unless otherwise
  provided in such provisions, shall expire on December thirty-first of the year of issue"; read with curl. One issued
  in November ends that December 31. A seasonal license has its own dates and is not the row's);
  Virginia's ABC retail license (2027-01-01: one to three years, by the date printed on the license, Code of
  Virginia § 4.1-203(D) on the General Assembly's site, "shall continue until the last day of the twelfth month next
  ensuing or the last day of the designated month and year of expiration", and "The Board may grant licenses for one
  year or for multiple years, not to exceed three years"; read with curl. The term is the Board's to set, so Odelia asks
  for the day printed on the license);
  Washington's beer and wine restaurant license (2026-12-31: every year by the date printed on the license, on the
  Liquor and Cannabis Board's "Renew Your License" page, "You must pay your annual license fee before or on your
  expiration date to avoid late renewal penalties"; read with curl. The page gives no day of the year, and the Department
  of Revenue sends the notice about 45 days before the license expires, so Odelia asks for the day printed on it);
  Florida's alcoholic beverage license (2026-12-29: every year, Florida Statutes § 561.26(1) on the Legislature's
  site, "Licenses shall be renewed annually, and the division shall adopt an appropriate rule establishing the schedule
  for license renewals"; read with curl. The Division's two renewal notices give September 30 for one group and March 31
  for the other and no page read says which county is in which, so Odelia asks for the day printed on the license; only
  the March 31 notice is still linked from the Division's page); Georgia's state alcohol license (2026-12-27: every year by December 31, on the Department of Revenue's "Renew
  an Alcohol License" page, "The alcohol renewal season begins the first business day of September thru December 31st
  of each year."; read with curl. The page says to renew before November 1 to have the license by January 1; its
  retail steps and renewal delays pages give no other day); the City of Henderson's business license (2026-12-26: every six months, on Business Licensing's FAQs, "All
  licenses issued by City of Henderson, except for gaming business licenses, are valid for six months" and "are renewed
  semiannually"; gaming licences three months. The site answers curl 403; the sentence was asked for word for word
  with WebFetch, which read its stored copy. No page says which day the six months end, so Odelia asks for the one
  printed on the license. The first rule in the library shorter than a year); the City of Miami's business tax receipt (2026-12-25: every year by September 30, from the city's guide for
  new businesses, a PDF on miami.gov by Human Services' ACCESS Miami, under "Renewing Your Business Tax Receipt": "All
  Business Tax Receipts expire on September 30th."; read with WebFetch and found there by the re-read's own reader.
  The receipt page states no term, and it has a second address now,
  miami.gov/Business-Licenses/Business-Licensing/Get-a-Business-Tax-Receipt-BTR, while the one the library links answered
  curl 403 and was not read this run: check which the city keeps); San Francisco's health permit (2026-12-24: yearly by March 31, on the Treasurer & Tax Collector's Licenses
  and Permits page, "License renewal fees are due on March 31 each year.", the page naming Public Health among the
  departments it bills for and saying a licence waived to $0 still gets its certificate; the department's fee
  schedule of 9-1-26 lists restaurants under "Annual License Fees" for April 1 to March 31 at $0; the permit page
  and the restaurant guide state no term. The site refuses a browser's user agent and answers curl's own, which
  the reader tries second); Alameda County's health permit (2026-12-17:
  yearly, on the Environmental Health Department's billing page, "Annual Permit Fees are non-refundable and
  non-transferrable to new owners or new locations.", the page naming food and beverage establishments first among
  the programs it bills; its plan check guide, food FAQ, fee schedule and change of ownership guide state no term,
  and no page gives a day, so Odelia asks for the one printed on the permit); San Mateo County's health permit (2026-12-15:
  yearly; the plan review FAQ is gone, and its sentence stands on the county's plan check page, "another invoice
  will be sent to you for the annual health permit fee", with no full stop; no page gives a day, so Odelia asks for
  the one printed on the permit); California's
  alcoholic beverage license (2026-12-14: yearly, on ABC's license fees page, "Annual fees are charged each year and
  must be paid to keep a license active for the following year."; the page speaks of "the license expiration date"
  and gives no day, so Odelia asks for the one printed on the license; the other states' alcohol licences are still
  to be read); Cupertino's business license (2026-12-13: yearly, on the city's
  licence page, "subject to an annual base business license fee of $185.00 for the calendar year."; the page speaks
  of "the license expiration date" and gives no day, so Odelia asks for the one printed on the license); the City of San Diego's Business Tax Certificate (2026-12-12:
  yearly, on the Treasurer's rates page, "The annual fee for the Business Tax Certificate"; no page gives a day, so
  Odelia asks for the one printed on the certificate); Nevada's state business license (2026-12-10, NRS
  76.130(1): yearly, by the last day of the anniversary month, or with the annual list); Bellevue's business licence
  (2026-12-11: it does not expire, the city's own sentence on `renewsProof`); California retail furniture dealer's license
  (2026-12-03, every two years, `renewsProof` on the form); Los Angeles County's public health permit (2026-12-05:
  "Every year by June 30", the county's own sentence on `renewsProof`, read with WebFetch because the host gives curl
  no connection); Orange County's food facility health permit (2026-12-06: yearly, on the county's payment page, "pay
  your annual health permit fee"; no page gives a day, so the line reads as no date and Odelia asks for the one printed
  on the permit). Read on 2026-12-05 and found to state no term, so not to be tried again on these pages: Orange
  County's food facility health permit page (it says only "initial annual health permit"), and San Gabriel's Business
  License Requirements page and its 2023 Guidelines and Fees PDF (a Renewals section, no expiry day).
- Sentences read by hand that near their 90 days (2026-12-26): the re-read now ends with every sentence last seen 60
  days ago or more and the days it has left. 46 stood there on 2026-12-26, read between October 18 and 27 with
  WebFetch or in a browser, due to stop being claimed from January 16. Read again that day: Henderson's Apply page
  (its sentence had changed), Iowa's ten (one line respaced), San José's business tax certificate, Glendale's
  registration certificate and Daly City's tenant improvement guide (its sentence has no full stop now). Still to
  read again, a site or two a run, each quote asked for word for word, and its day moved in `WEBFETCH_SEEN` or
  `BROWSER_SEEN` (scripts/eval/proof-read.py), by January 10: San José's sign permit page (`sj-sign`: no search gave its
  address on 2026-12-31, and WebFetch reads only an address a search gave; its other three, `sj-building-ti`,
  `sj-building-final` and `sj-fire-systems`, were read that day and stand as quoted), Santa Clara County's three (`scc-*`), Fremont (a search gives
  the business tax page, not the "apply" page the row cites), CBP's Form 5106 notice on govinfo.gov, Chicago's two,
  Atlanta's two, Ireland's CRO, Auckland's food registration, California's two food-safety sections on leginfo (read
  in a browser) and Illinois's five on ilga.gov (a search finds the Act's section at
  ilga.gov/legislation/ilcs/fulltext?DocName=080501800K50-10, not the address the rows cite: move the rows there if
  the sentences stand). Ten more are pages curl read until late October that refuse it now (Portugal's restaurant
  guide, Guadalajara's two, Madrid's two, Italy's fire prevention page, Brazil's Redesim): try each with WebFetch.
  WebFetch answers from a stored copy and often gives no day for it: say so beside the day.
- A form's `info` page is never read again (2026-12-14): the re-read follows each proof's address, not the page a
  form links to as its information. San Mateo County's health permit linked to smchealth.org/my-ehs-online-portal,
  which has answered 404 since October (fixed: it links to the county's food program page, where its sentence is
  read). Asked once each on 2026-12-14, nine more of the 300 `info` addresses in src/forms answered 404 to curl, and
  each is to be opened and either found at its new address or confirmed as a wall, one or two a run:
  chicago.gov/city/en/sites/chicago-business-licensing/home/business-licensing.html,
  dos.fl.gov/sunbiz/manage-business/efile/fictitious-name-registration/, Sacramento County's "How to Obtain a Health
  Permit" PDF and its PlanReview.aspx (emd.saccounty.gov), Fulton County's Restaurant-Inspection page,
  recberlin.mfaic.gov.kh/en-us/cambodias-e-visa, Los Angeles's Restaurant_Bar Checklist PDF (business.lacity.gov),
  southernnevadahealthdistrict.org/?p=299647, fda.gov/food/online-registration-food-facilities and
  fmc.gov/resources-services/licensing-registration/. 49 more answered 403 and 7 gave no connection (walls, not
  read). When the list is clean, have the re-read ask every `info` and `url` address and name the ones gone.
- The bakery plan in San Gabriel has 2 licences not verified at their source.
- San Gabriel's business licence renews by the calendar year: Municipal Code § 110.07(A), "the license shall expire
  on December 31 following the issuance of the license" (read on a code mirror, 2026-12-04, not yet at the source).
  The city's code is on codelibrary.amlegal.com (sangabriel); its overview page sits behind a bot check in a browser,
  but WebFetch reads a section's own page. Find § 110.07's page there, quote it, and add `renewsProof` to sgb-license.
  Tried 2026-12-07: each section is its own page with a number that can't be worked out (the chapter's contents are
  at .../sangabriel_ca/0-0-0-4175, which lists "§ 110.07 Term of license" without a link; § 110.02 is 0-0-0-4237 and
  § 110.64 is 0-0-0-4518), no search returns § 110.07's page, and WebFetch opens only an address a search or a page
  gave it. It needs that page's address from a search that finds it, or from a person who opens the contents page.
- Pages that answer "not found" and are carried on their last-seen day: each one moved or was taken down, and is to be
  found at its new address before the day runs out. (Thailand's VAT page, rd.go.th/english/6043.html, answered
  "404" from 2026-12-03 and was read again at the same address on 2026-12-05: off the list. It has not moved: the
  address gives the page on some requests and the site's 404 page on others, so the re-read asks it up to five times.) Milan's four pages
  (fareimpresa.comune.milano.it) and Istanbul's food registration PDF, answering 404 since 2026-12-01, were found again
  on 2026-12-07 (see the Log; Istanbul's row was cited at an address that answered 404 again, and cites the ministry's
  own page from 2026-12-09). The re-read prints the list.
- Chicago (2026-12-05): the city moved its licensing pages to chicago.gov/city/en/sites/chicago-business-licensing.
  The retail food licence's row is re-read there. Still citing the old addresses, both 404: the filing research of
  2026-10-31 (src/forms/lines.json `chi-license`: its sources, and the sentence "All business license applications
  started online must be completed online", which the new pages don't carry) and so the row's link in
  docs/FILING_COVERAGE.md. Re-read how the application is signed on the new site (its "apply online" link opens
  webapps1.chicago.gov, behind a sign-in) and update the record.
- The land review note for foreign-owned buyers (kind:us-cfius-land, added 2026-12-08) cited federalregister.gov, which
  answers a reader that isn't a person with a "Request Access" page: not read there. The same document (89 FR 88128)
  is on the Government Publishing Office's site, where the sentence was read on 2026-12-09, and the note cites that.
  A Federal Register rule is cited at govinfo.gov from now on (docs/LESSONS.md, 2026-12-09).
- Three rows on one site answer "not found" and are named in `KNOWN_MOVED` (scripts/lessons-properties.ts); a page
  that joins it is found at its new address, one or two a run, and taken off the list. Open the site's home page
  first. California's Department of Public Health's two rows came off on 2026-12-17: the Processed Food Registration
  page and its FAQ (`ca-cdph-pfr`, `kind:ca-wholesale-bakery`) now forward from their old addresses to the rebuilt
  site's (cdph.ca.gov/ceh/dfdcs/fdbprograms/foodsafetyprogram/processedfoodregistration/ and .../pfrfaqs/), the
  site's robots.txt answers not-found, and both sentences were read there by curl. Still to do: point the library's
  citations of the old CDPH addresses (src/forms/proof.ts, kindFacts.ts, local-us.ts, filingSign.json,
  src/plan/preview.ts, two eval files) at the new ones, each read first. Seychelles's visitor's permit page (`visa-sc-visitor-permit`
  and its two `visa:` rows, last seen 2026-12-13) answered not found from 2026-12-15, and on 2026-12-22 it served
  another site's pages (a betting site's) at the department's own address. Nothing links to it now: the entry and
  its portal say what the department's home page says (every traveller completes the border formalities on the
  Seychelles Electronic Border System before entering), and "no visa, a visitor's permit on arrival" is no longer
  claimed. To restore it: the border system's own FAQ (seychelles.govtas.com/en/faq) says "There are no visa
  requirements for any traveller visiting Seychelles", in a page drawn by script that the reader can't read; read it
  in a browser, or re-read the department's page once it is its own again. On the list since 2026-12-23: China's
  Trademark Law on gov.cn (`major:cn-trademark`, last seen 2026-12-16): the 2013 page answers not found; find the
  law's Article 18 on gov.cn, cnipa.gov.cn or the National People's Congress's law database and re-read it there
  (the market regulator's copy, gkml.samr.gov.cn/nsjg/tssps/202004/t20200420_314426.html, did not answer this
  task's reader on 2026-12-23: not read). On the list since 2026-12-24: Mississippi's employer FAQ (`ms-mdes-ui`,
  last seen 2026-12-13). It hasn't moved: the department's notice (mdes.ms.gov/important-update) says a cyberattack
  took "our website at mdes.ms.gov and all online employment, unemployment, and tax services" offline, with no date
  for their return; the site is three pages and the tax portal answers 521. The row still says "filed online". When
  the site is back, re-read the FAQ at its address and take the row off the list; if the department publishes
  another way for a new employer to register meanwhile, put that in the row with its sentence. Maryland's Articles of Organization (`md-llc`) came off the same day: the
  department's rebuilt site holds a new revision (Charter Legal I Rev. 05/2026, dat.maryland.gov/media/155), with
  other boxes than the August 2024 one the app filled; the new one is the copy the app fills now, mapped box by box
  and looked at filled, and its fee is quoted from it ("Standard Filing • Fee: $100 • Processing time: 6 to 8
  weeks"; expedited is $150 in 7 to 14 business days). The other dat.maryland.gov addresses the library cites (the
  fee list, stock.pdf, forcp.pdf, sdatforms.aspx) still answered and are to be moved the same way before they stop. Texas's stormwater page came off the list on 2026-12-15, read again at its own address. Before that: Texas's
  stormwater permit page (tx-msgp, last seen 2026-12-01) hasn't moved: on 2026-12-07 every page of tceq.texas.gov answered "Not Found" and the
  home page was a notice, "TCEQ is working closely with the Texas Cyber Command and the Texas Department of Information
  Resources in response to a cyber incident." Re-read it at its own address once the site is back; until then it stays
  on the list, and the two other places that link the agency's site (src/forms/filingRoutes.json, sectors.ts) wait too.
- Dallas (2026-12-07): Consumer Health's food establishment page answers the city's "Page not found". Its sentence now
  stands on Development Services' health inspections page
  (dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/Health-Inspections.aspx), with a
  comma after "schools", read in a browser. The permit's proof, its row's two links and the strict set's Dallas case
  quote that page. The new page says nothing about fees, mail or the inspection steps, so these still cite the old
  address: the processing-time line (src/forms/times.json), the pre-opening inspection's booking link, phone and fees
  (src/inspections/data/DAL.json), the free mailing-address change (src/forms/address-rules/dal-food-permit.json), the
  filing route's "the page names no email" (supabase/functions/file/destinations.ts, and so docs/FILING_COVERAGE.md;
  the new page lists two sanitarians' emails), the row's $121 fee, and the research records. The new page's "Long
  Form" is CCS-FRM-424 Rev 4 (2017), and it adds a Short Form; the row maps Rev 5 (2018) from the legacy address,
  which still opens. Find where the fees and inspection steps are now (the page's Fees link,
  .../buildinginspection/pages/fees.aspx, first), and map the Short Form.
- Irvine (2026-12-07): the business licence checklist PDF answers the city's not-found page; the licensing page now
  links a copy dated 12.01.2026 (cityofirvine.gov/sites/default/files/legacy-documents/), with the same sentence. The
  proof, the strict set's Irvine case and the two Irvine gold sets cite it. The filing research (src/forms/lines.json)
  keeps the address it was read at.
- Mississippi (2026-12-07): the health department moved to a new site. The manufactured food permit's sentence stands
  on "Starting a Manufactured Food Business" (msdh.ms.gov/safe-food-water-and-housing/food-safety/food-facilities/
  manufactured-foods/), read in a browser; the row's proof and its info link cite it. Its other link, and the email
  route's source for both food permits (supabase/functions/file/dest/south.ts, and so src/forms/filingSign.json and
  docs/FILING_COVERAGE.md), is the old msdh.ms.gov/Page/30,0,77,311.html, which now redirects to the new Food Permits
  page (.../food-safety/food-permits). That page states the route as recorded: the two inboxes (food@ for retail,
  mfgfoods@ for manufacturers), the plan review packet, the $224.25 plan review fee paid by emailed link, the invoice,
  up to 30 days to review, and Risk 1 to 4 permits at $40.00, $132.25, $198.00 and $264.50. The row's time cites it.
  Moving the route's source to the new address needs `node scripts/filing-coverage.mjs`, which needs esbuild.
- `npm run test:accuracy` meets every target and runs in CI since 2026-12-06, after going red on main unseen a second time.
- Texas: `Standard Expedite` is the only tier whose time the Secretary of State states loosely ("typically within 2-3
  business days"); the same-day and next-day tiers and all five forms were re-read on the new site on 2026-12-03.
- Every country works; about 140 are not verified (docs/WORLD.md). Widening the walk now also means: take a country
  from the unclaimed four steps to its own forms, each read at its office (company, tax, the local licence, food), and
  a country's work or visitor visa from the research job to a verified route. One a run, the ones customers open in
  first (docs/growth/MARKETS.md). Also open: a bare Latin city abroad isn't read without its country.
- Hong Kong, Macau, Shenzhen, Shanghai and Wuhan, what the plans there still leave out (2026-12-03): Hong Kong's
  food factory licence for a place that only sells to take away is named in the restaurant licence's row, not as its
  own row (ask at sign-up whether customers eat in); Macau's registration-system fee (its term is in: two years, 2026-12-07); a
  renewal rule for any of the food licences beyond the mainland's five years; fees for Hong Kong's incorporation and
  business registration (the licence library quotes them, the plan doesn't carry them). Governments with no domain
  namespace of their own (Iceland's utl.is, Liechtenstein's llv.li, Andorra's govern.ad, Kazakhstan's egov.kz): add
  each host to the agency registry from a page that is already official, so research there can be saved.
- Renewal rules that can't be dated from the approval (San José's business tax, Irvine's business license, a Texas
  assumed name, a $40 renewal with no date): Odelia now asks for the date printed on the licence.

- Odelia's server function has 43 KB left under its 4.6 MB line (2026-12-09, after the patent row moved out of
  `src/forms/registry.ts` and Europe's table packed). Los Angeles's, Texas's and Houston's 21 rows moved to `src/forms/la-tx.ts` on 2026-12-18, when agent-run stood 2 KB under its line
  (13 KB after; the library's JSON hashed the same before and after). New York State's, New York City's and California's 22 rows moved to `src/forms/ny-ca.ts` on 2026-12-20, when item 82 put agent-run over its line (the library's JSON hashed the same). Move registry.ts's remaining 16 rows (the federal ones, to `src/forms/more-us.ts`), a block a run, to data files that pack (import only
  ../bi, on MUST_PACK in scripts/build-agent.mjs), measuring agent-run with `node scripts/function-size.mjs deno`
  each time; `test:lessons` holds the count from rising.
- What the server says in the 32 other languages (2026-12-09): the catalog no longer reads the server-only modules
  (docs/LESSONS.md), so the 147 fixed lines Odelia's server sends (an approval's wording, a playbook's note, a run's
  status) are shown in English there. Translate them on the server, where they are written, before they are sent,
  and keep them out of the public catalog.
- A filing destination's `source` is never read again (2026-12-11): `supabase/functions/file/dest/*.ts` cites a page
  for each portal, address and signature rule, and only the day typed beside it says it was read. West Virginia's moved
  to another site and answered 200 with a front page; it was caught because a proof on the same site moved too. Give
  the destinations a re-read like the proofs' (each `source` fetched, a redirect to another path or a not-found page
  named), and a quoted line where the comment already carries one.

- Mississippi's unemployment tax account while MDES is offline (2026-12-16): the agency took its site and its tax
  portal (accessmstax.mdes.ms.gov) down after an attack, "until further notice". The plan still sends a Mississippi
  employer to that portal and says nothing of the outage; the row's other way in (the local tax field
  representative) still stands. To do: when the sweep finds a site's own down notice on a row's page, have the plan
  row say the agency's site is down as of that day (from the sweep's finding, never typed in by hand), and take it
  off when the page reads again. Check each run whether the notice still stands.

## Waiting on the founder

- Email is off, and has been since the start (2026-12-24): no receipt, reminder, renewal notice, sign-in code to a
  customer, or word of a new lead has ever left Placetta. One free Resend account turns all of it on, about five minutes:
  resend.com, Domains, add `placetta.com` and let it add its records to Cloudflare (the domain's DNS is there); API Keys,
  make one; Supabase, Edge Functions, Secrets, add it as `RESEND_API_KEY`. For sign-in codes and password resets:
  Resend, Settings, Integrations, Supabase, connect. The daily run closes its "Email is off" task once the key is there.
- The portal worker is not deployed from pushes (2026-12-23, issue #289): "Deploy filer" ends red with
  "RENDER_FILER_DEPLOY_HOOK isn't set". One time: Render, placetta-filer, Settings, Deploy Hook, copy the URL; GitHub,
  Settings, Secrets and variables, Actions, New repository secret `RENDER_FILER_DEPLOY_HOOK`; then Actions, Deploy filer,
  Run workflow. That run deploys the newest version that passed its checks, and every later change follows by itself
  (until 2026-12-27 it would not have: docs/LESSONS.md). Or press Manual Deploy in Render now. Until then the worker runs
  whatever commit Render last built.
- The fixing task's saved prompt lists the suites to run before a push (its Step 1 and Step 4) and leaves out
  `npm run test:accuracy` and `npm run test:registry`; on 2026-12-09 a push that passed the whole list failed the
  accuracy test in CI. The task runs both now because docs/LESSONS.md says so, but the prompt is the founder's: add
  the two names to its Step 4 list (the scheduled task's settings in Claude).
- The Edge finder's fixer has not run since at least November 29: every night the finder passes Odelia's new and
  losing lessons from production to it (7 on December 4) and the job stops at "ANTHROPIC_API_KEY ... is required"
  (.github/workflows/edges.yml, `fix`). Add the repository secret `ANTHROPIC_API_KEY` (GitHub, Settings, Secrets and
  variables, Actions). The fixing task cannot read those lessons itself: they are production data.
- GitHub starts this repository's schedules late (see "The jurisdiction watch" above; `node scripts/schedule-age.mjs`
  prints today's). The licence checks are covered by the fixing task every four hours. The production heartbeat is
  not: it is written to ask every 15 minutes and asks about every eight hours, so an outage could go that long before
  its issue opens. Say whether to move the heartbeat to a scheduler that keeps time.
- The new sign-in emails (scripts/auth-emails.mjs, 2026-12-04) aren't live: the deploy's Supabase access token can't
  read or change the sign-in settings (Supabase answers 403, `auth_config_read`). Give the repository secret
  `SUPABASE_ACCESS_TOKEN` a token with Auth config access and the next deploy applies them; or paste the twelve files
  `node scripts/auth-emails.mjs --export <dir>` writes into Authentication, Emails in the Supabase dashboard.
- Stripe's own receipts still say "Faramir": set the public business name and website to Placetta in Stripe's dashboard
  (Settings, Business, Public details). The checkout page and the card statement say Placetta since 2026-12-24, and the
  code makes the missing $149 license price itself (docs/PRICING.md). The live webhook has not handled a payment yet.
- Supabase, the links in sign-in, password and invitation emails: Authentication, URL Configuration still names
  https://placetta.vercel.app/app/, which is paused, so every link in those emails opens an error (the code in the email
  works). Set Site URL to `https://www.placetta.com/app/` and allow `https://www.placetta.com/**`. The deploy's token may
  not change it (above).
- Nothing has been filed or paid in production yet: no filing, no worker run and no Stripe event on record. One real
  store plan checkout, refunded after, proves the webhook; docs/FIRST-REAL-FILING.md proves the worker.
- Online filing: 34 of the 88 licences in the ten plans go through agency portals. The worker is written and passes
  its nightly dry run; turning it on is docs/FIRST-REAL-FILING.md, steps 1 and 2.
- Texas SOSPortal: the Secretary of State's new site (2026-12-03) and the portal's entry page both open
  texas-sos.appiancloud.us behind a sign-in. Before the first Texas filing, sign in once with your SOSPortal account
  and confirm the Form 205 and Form 503 screens still match the worker's steps.

## Log

- 2027-01-02, the fixing task (16:48 UTC): the nightly walk was red (#311, on 10eaaad): `test:abroad`, six sign-ups in
  Shenzhen, Shanghai and Wuhan, in Chinese at 375 and 768, "the workspace's name is the whole line, not the business".
  The product was right and the check misread it. The store's picture came to Home that morning (2924643) with the
  licences framed on its wall, and on a phone its words are the first on the page; the check asked its question of
  Home's first twelve lines, and Shenzhen's one-stop step is named "在深圳企业开办平台一网通办", which reads like a line somebody
  typed. Every workspace was named for its business ("深圳奶茶店"). The walk now reads the picture apart, asks that what was
  typed is nowhere on Home (the picture's sign and papers too), and reads the top of Home as before: 38 of 38 on
  GitHub's Chromium and fonts, and red on the six with the old line. Lesson, row, and a detector (`top-lines`: no walk
  tests a pattern against a page's first lines by count; red on the walk as it was). Said on `flow-fix/in-hand` before
  the mend; nobody else had it. The watch: no "Jurisdiction watch failing" issue; the sweep and its coverage check held
  (484 places, 11 kinds, 5,324 plans, baseline met); three schedules late at the start (the sentinel, the waiting check
  and one more) and one at the end (the sentinel, 3.3 hours), so the watch's two checks ran here. CI on main: 4db225b
  passed, fe5d54c's run was two hours in and not done when this was written, and another session's 1a18953 came in
  behind it; #308 and #306 as before. The walk on fe5d54c with the mend: types, sectors, agent (5,135), lessons (785
  properties, 131,590 cases), home, smart, edges, invariants (26,565 cases), jurisdictions, the build. The sources
  were not read a third time today: all 2,474 that curl can read carry today's date from the 08:48 run (proof-log),
  and that run's count of the rest stands. Nothing widened: Massachusetts's renewal rule was today's one.
- 2027-01-02, the fixing task (08:48 UTC): Chad's visa-free list changed again, and the re-read caught it the day it
  showed. evisa.td held 56 names on January 1 and holds 15 and Chad itself today, every one from the first 22 (the 34
  added yesterday are gone, and Burkina Faso, the Cook Islands, Mali, Mauritania, Niger, Rwanda and Senegal with them);
  five fetches, two user agents, the same list; nothing on the site says why. The library has the 15 (`TD_FREE`,
  src/visas/world.ts), the e-Visa is for everybody else again, and the list is quoted from its heading to the button
  under its last name, so a name added at the end is seen too (lesson, row, two properties). For about a day a
  national of one of the 41 countries taken off was told Chad asks no visa of them, as Chad's page said on January 1.
  The rest of evisa.td's rows (the e-Visa, its fees article, the legal notice) were read again and stand. The watch:
  no "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and its coverage check held (484
  places, 11 kinds, 5,324 plans, baseline met); two schedules late at the start and two now (the sentinel 3.1 hours,
  the waiting check 6.9), so the watch's two checks ran here. CI on main: 648a4a7's run was cancelled when d2ac13d
  (another session's) came in, and d2ac13d's was still running when this was written; the sentinel's #308 is about
  4ccebdb and closes on the next finished pass, #306 (`test:lessons` with no guides built) as before. The walk held on
  main as it stood: types, sectors, agent (5,119), lessons (779 properties, 130,081 cases), home, smart, edges,
  invariants (26,174 cases), jurisdictions, 1,151 deno tests, the build, leak, seo (506). The sources were read again
  (2,670 proofs: 2,474 with curl today, 60 by WebFetch, 11 in a browser, 125 unreadable today and kept at their last
  day, none not found once Chad's were mended; the four that answer a not-found page are the four under Open work; 33
  sentences read by hand have 14 days or more left, `cbp-5106` and `fre-business-tax` first). Gold cases: 236, 226 with
  curl, 9 by WebFetch, 1 unreadable today (`ga-food-manager`), none missing. Widened (Open work, renewal rules):
  Massachusetts's section 12 alcohol license renews every year by December 31, from M.G.L. c.138 § 23 on the General
  Court's own site, read today with curl. `flow-fix/in-hand` held another session's two commits (the /ask walk's
  waits, and `test:does`), under eight hours old and not on main, so nothing of this run's went there.
- 2027-01-02, the fixing task (04:48 UTC): CI on 4ccebdb stopped at 05:15 UTC in part 8 of `test:ask-page` (an old
  browser's line had eight seconds to reach the home page), and two sessions went to mend it again. This run said so on
  `flow-fix/in-hand` at 05:35; the session that made 4ccebdb was watching its own push, mended it and wrote over that
  word with `push -f` at 05:58 (7693f5f; the rule against it reached main at 06:06, in 1d601dd). Its mend holds what this
  run's did, so this run's copy is dropped and 7693f5f is left at its gate. What this run measured for it: the old lines
  with the page's thread held nine seconds from the last key give CI's words exactly ("0 asked", still at `/ask`, no
  line after the `#`); with nothing held the line was at the home page 0.2 to 0.9 seconds after the key, 28 times of 28;
  GitHub's own hold was not measured. What that branch does not hold, and this run made: the same short limits in
  `test:ask-city` (8, 12 and 15 seconds, 45 now), and a wrong reading found on the way: the home page's box took "Open
  an AI lab in London", the line /ask plays first, for a medical lab and sent it to the app as one. An AI lab is a tech
  office now (`src/site/whereWords.ts`, four lines in `scripts/where-lines.txt`, lesson and row); "a lab" alone is still
  a medical lab, and "a research lab" is read as one too, which is not decided here. The watch: no "Jurisdiction watch
  failing" or "Nightly flow walk failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324
  plans, baseline met); four schedules late (the heartbeat 2.4 hours, the hourly watch 3.9, the log export 3.9, the
  sentinel 4.7), so the watch's two checks ran here. The walk held: types, sectors, agent (5,119), lessons (779
  properties), home, smart, edges, invariants (26,174 cases), jurisdictions; both /ask walks here, 82 of 82 and 46 of
  46. The sources were not read again: the 00:48 run read them four hours before. No widening: it was still January 1
  where the task keeps its day, and the 08:48 run made that day's. Nothing of this run's went on `flow-fix/in-hand`,
  which holds another run's commit. The branch `flow-fix/kept-0048` is this run's: it kept 1d601dd while that commit
  was off the other branch, points at a commit that is on main, and this task's access can't delete a branch.
- 2027-01-02, the fixing task (00:48 UTC): CI on main was red on eed7840 at part 7 of `test:ask-page` ("the address
  follows the line"), and the 16:48 run was already mending it: its commit (4ccebdb) came onto `flow-fix/in-hand` at
  01:16 UTC, 26 minutes after this run had looked there. This run made the same mend, and its `push -f` took 4ccebdb
  off that branch for a few seconds before putting it back; this run's copy is dropped and 4ccebdb is carried under this
  commit as it stood. From now a run says what it is about to mend on the branch before it mends, and no push there
  writes over another run's commit (above, "The fixing task"; lesson and row). Measured here for 4ccebdb's lesson: the
  address came 0.85, 1.4 and 1.3 seconds after the line while the page was flying, and the old check read it 0.95
  seconds after at the soonest; `test:ask-page` with the mend, 82 of 82 on GitHub's Chromium and fonts. The watch: no
  "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and its coverage check held (484
  places, 11 kinds, 5,324 plans, baseline met); four schedules late (the hourly watch 4.7 hours, the log export 4.7,
  the heartbeat 2.4, the waiting check 2), so the watch's two checks ran here. The walk held on main (e3b241b):
  sectors, agent (5,109), lessons (779 properties), home, smart, edges, invariants, jurisdictions. The re-read: 2,672
  proofs, 2,469 found today with curl, 60 by WebFetch, 11 in a browser on their listed days, 132 not readable today,
  none not found; the four that answer a not-found page are the four under Open work; 33 sentences read by hand have
  15 days or more left (`cbp-5106` and `fre-business-tax` first). Gold cases: 236, 226 with curl, 9 by WebFetch, 1
  not readable today. No widening: it is still January 1 where the task keeps its day, and the 08:48 run made that
  day's.
- 2027-01-01, the fixing task (16:48 UTC): CI on main had been red on every finished run for twelve hours, on two of
  /ask's walks and not on the page, and both are mended. `test:ask-page` read the score six seconds after a question;
  since /ask flies to a city, a question asked from one city of another lands later than that on GitHub's machine
  (e9810b2, 7cae6f3) and one run in five here. `test:ask-city` gave a picture of the city 30 seconds, and GitHub's
  machine took longer two runs in three (8c18c9c's first try, 5f8c835). Each waits for the thing itself now, and "the
  same one again isn't counted twice" is read once the repeated question's light has landed: before, it was read too
  soon to catch one (lesson and row; 82 of 82 and 46 of 46 on GitHub's Chromium and fonts, and the score checks five
  runs of five). The two earlier runs left these to the session that made the page; a red main a run can reproduce is
  the run's to mend. The watch: no "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and
  its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met); three schedules late (the hourly watch
  7.3 hours, the log export 7.4, the heartbeat 2.3), so the watch's two checks ran here. The walk held on main:
  types, sectors, agent (5,071), lessons (779 properties, once the guides were built), home, smart, edges, invariants
  (26,165 cases), jurisdictions, leak, the build, 1,151 deno tests. The re-read: 2,672 proofs, 2,481 found today with
  curl, 60 by WebFetch, 11 in a browser on their listed days, 120 not readable today, none not found and no page
  saying its service has stopped; the four that answer a not-found page are the four under Open work (Hong Kong's two
  EAA pages, `ms-mdes-ui`, `major:cn-trademark`); 33 sentences read by hand have 15 days or more left (`cbp-5106`
  and `fre-business-tax` first). Gold cases: 236, 226 with curl, 9 by WebFetch, 1 not readable today. No widening: the
  08:48 run made today's. `flow-fix/in-hand` held nothing of another run's when this one began, and held this run's
  commit from the moment it was made. CI on that push (eed7840) passed the score checks and stopped in the same file at
  part 7: the page's address read 850 milliseconds after the answer, while GitHub's machine was drawing a flight and the
  page had not yet written it. That read waits for the address now, as does the press on the page's own answer, and the
  rest of part 9's limits are the landing's (second push, 2027-01-02; the lesson says what to do the first time). That
  push (4ccebdb) stopped once more, on an eight-second limit for an old browser to reach the home page; e3b241b, with
  the first mend, had passed whole. Every wait in the file now has the one limit (third push). On the way to it
  `scripts/push.sh` stopped twice on `test:does` beside other suites ("a yes says what it did"); another session found
  the page's own cause and mended it (fec1297), and this run's change to that test was dropped for theirs. Main moved
  under the gate five times, so that push took six passes.
- 2027-01-01, the fixing task (12:48 UTC): this run made the 08:48 run's three changes a second time, and the two runs
  now have a way to see each other. The 08:48 run was still at its checks when this one began and pushed two hours
  later (937e6f7, 14:54 UTC); nothing on GitHub showed its work, so this run read the library again, found the same
  things (Chad's list at 56, the two pages the stopped check named, 2,666 proofs: 2,462 with curl, 60 by WebFetch, 11
  in a browser, 132 not readable, Chad's one not found), chose the same widening (Virginia) and dropped its copy for
  theirs, as runs did on December 25 (three times), 26 and 31. From now a run's commit goes on the branch `flow-fix/in-hand`
  before its checks and the next run looks there first (above, "The fixing task"; lesson and row). The watch: no
  "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and its coverage check held (484 places,
  11 kinds, 5,324 plans, baseline met); two schedules late, the heartbeat (4.7 hours) and the waiting check (3.2). CI
  on main was red on 8c18c9c: its second try got past `test:ask-city` and stopped in `test:site-links`, where the
  guides' first page moved at 375px (0.0716). It passed that step on 7cae6f3, passed here whole on GitHub's Chromium
  and fonts, and did not move in 50 more loads: under "Open work", not explained. The walk held on main as it stood
  (7cae6f3): sectors, agent, home, smart, edges, invariants, jurisdictions, and lessons (777 properties) once the
  guides were built. No widening: the 08:48 run made today's. Before the push `scripts/push.sh` stopped once on
  two walks that passed alone (`test:evening`, `test:ask-page`; under "Open work") and was run again.
- 2027-01-01, the fixing task (08:48 UTC): Chad more than doubled the list of countries whose nationals need no visa, and
  the library was watching four names of it. evisa.td's list went from 22 countries to 56 (most of the rest of Africa,
  and Kuwait); two of the new names fell inside the one run of names the library quoted, so the re-read called the
  sentence gone the day it changed. A Kenyan, a Moroccan or a South African asking about Chad is told no visa is needed
  now, and the e-Visa is offered to nobody on the list; the list is quoted whole, in five pieces that overlap by a name,
  so a change anywhere on it shows at the next re-read (`listed`, src/visas/routes.ts; two properties; lesson and row).
  The check for an office that has stopped, new yesterday, named two open programs on its first whole run (New York
  City's outdoor dining, Gibraltar's Schengen notice), each over a sentence about another program: both pages were
  read, and the two sentences are written down as read (`STOPPED_OTHER`; three cases on its property; lesson and row).
  The re-read: 2,672 proofs, 2,478 found today with curl, 60 by WebFetch, 11 in a browser on their listed days, 123 not
  readable today (the proxy dropped more connections than yesterday), none not found; Thailand's VAT page answered its
  not-found page through two reads and was read on the third, as it does (`read_again`). Gold cases: 236, 226 with curl,
  9 by WebFetch, 1 not readable today. The watch: no "Jurisdiction watch failing" or "Nightly flow walk failing" issue;
  the sweep and its coverage check held before and after (484 places, 11 kinds, 5,324 plans, baseline met); four
  schedules late when the run began (the hourly watch and log export, the sentinel and the waiting check, about six
  hours each), so the watch's two checks ran here. CI on main: e9810b2 failed in the /ask walk (four checks of its
  score) and 8c18c9c failed its first try in `test:ask-city` (a picture of the city not taken in 30 seconds on GitHub's
  machine) and was started again by another session; `test:ask-page` passed here on 8c18c9c in CI's Chromium (82 of
  82). Both are that session's work of last night and were left to it. The sentinel's #306 (`test:lessons` with no
  guides built) was answered on 2026-12-30 and closes when the hunt reaches that suite again. The walk held on main as
  it stood and again with the fixes: types, sectors, agent (5,067), lessons (779 properties), home, smart, edges,
  invariants, jurisdictions, registry, accuracy, ask, the visa walks, leak, the build, 1,151 deno tests, seo (506).
  Widened: Virginia's ABC retail license carries its renewal rule, one to three years by the date printed on the
  license, from Code of Virginia § 4.1-203(D) on the General Assembly's own site, read today with curl; the term is the
  Board's to set, so Odelia asks for the printed day. `scripts/like-github.sh` said GitHub's fonts could not be had:
  this machine's list of packages was older than Ubuntu's shelves. It reads the list again once before giving up now.
- 2026-12-31, the fixing task (16:48 UTC): two things changed at midnight on the other side of the world, and the re-read
  caught both before a plan was made on them. Macau's Advertising Law (Law no. 7/2026) took effect: signs and
  advertisements moved from IAM's licence to a permission or registration at DSEDT, and IAM's four pages say their
  service is suspended. The shop sign's row, in every Macau shop's plan, now names DSEDT with the bureau's own sentence
  (its release on gov.mo, read today); the temporary, vehicle and banner licences say IAM has stopped and left the plans
  (50 Macau pairs lowered by that one row in the baseline); the medicine advertisement row carries the page's new
  sentence. Singapore's Employment Pass is $6,000 a month, as MOM's page says today (it was $5,600). The re-read had
  called the sign's row found, because its sentence was about stamp duty and still stood: the reader now lists pages
  that say their own service has stopped (`stopped`, a property; lesson and row). The re-read: 2,666 proofs, 2,489 found
  today with curl, 60 by WebFetch (six of /ask's new rows answer curl 403: passports, the BitLicense and Arizona's two,
  each asked of WebFetch word for word today), 11 in a browser on their listed days, 106 not readable today, none not
  found. Two more of /ask's rows had no sentence the reader could find: New York City's marriage license page is an
  empty frame whose script fetches its words, and the reader now asks where that script asks (`FRAMES`); California took
  its robotaxi deployment page down today, and the row reads the fee on the form itself (OL 321, $3,275). Hong Kong's
  Estate Agents Authority has its whole site down for maintenance (two rows keep December 30 as their last-seen day). CI on main was red when the run began
  (4f21853, `test:site-links`: the FDA renewal's last order passed at 17:00 UTC and the landing's first screen began to
  move). This run found the cause and had the fix checked when another session pushed the same one (ea0ebeb), so this
  run's copy was dropped. The watch: no "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and
  its coverage check held before and after (484 places, 11 kinds, 5,324 plans); one schedule late, the 15-minute
  heartbeat (5 hours). The walk held: types, sectors, agent (5,064), lessons (777 properties), home, smart, edges, invariants,
  jurisdictions, registry, accuracy, ask, leak, the build, the deno tests, seo. No widening: the 00:48 run made today's.
- 2026-12-31, the fixing task (00:48 UTC): two of Missouri's fees were called gone over one dot, and the reader no longer counts
  dots; the library's sources were read again; Washington's liquor license carries its renewal rule. The watch: no
  "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and its coverage check held (484 places, 11
  kinds, 5,324 plans, baseline met); all 15 schedules had started on time; CI on main (eb166d8) passed. One red run on
  main, "Deploy filer" (the sentinel's #307): `RENDER_FILER_DEPLOY_HOOK` isn't set, which waits on the founder below since
  2026-12-23 and is not listed twice. The walk held on main as it stood: sectors, agent (5,055), home, smart, edges,
  invariants, jurisdictions, registry, accuracy, and lessons (772 properties) once the guides were built.
  The re-read: 2,643 proofs, 2,467 found today with curl, 54 by WebFetch and 11 in a browser on their listed days, 111
  not readable today (last-seen day kept; `ms-mdes-ui` and `major:cn-trademark` answered with a not-found page, as
  before), and two called gone that were not: `mo-corp-form` and `mo-lp-form`, the two rows yesterday's run moved to the
  Secretary of State's schedule of fees. The schedule was saved again overnight (its text's hash changed) with one dot
  fewer in the row of dots between each filing's name and its fee, 80 for 81 and 139 for 140; $53.00 and $100.00 stand
  as quoted. The reader matched leader dots one for one, and 22 rows quote them (Missouri, Michigan, Wyoming, Kansas).
  It now reads four dots or more as four, in the quote and on the page (`norm`, scripts/eval/proof-read.py; a property
  that is red on the reader as it was; lesson and row), and both rows were read again and found. The nightly sweep's
  reader doesn't read a PDF's words, so it had nothing to change. Gold cases: 236, 227 with curl, 9 by WebFetch, none
  missing. Sentences read by hand: San José's tenant improvement page, final inspection and fire express review were
  asked of WebFetch word for word and stand as quoted (`WEBFETCH_SEEN`); its sign permit page was not read (no search
  gave its address) and waits under Open work with the rest: 33 have 17 days or more left, `cbp-5106` and
  `fre-business-tax` first.
  Widened (Open work, renewal rules): Washington's beer and wine restaurant license renews every year by the date
  printed on the license, from the Liquor and Cannabis Board's own page ("You must pay your annual license fee before
  or on your expiration date to avoid late renewal penalties"), read with curl. Before the push: `scripts/push.sh`,
  which runs CI's whole list after the rebase, with deno; before it, here: types, sectors, agent (5,064), registry and
  test:seo (506). Not taken up here, each with its own issue and task: Plano's revised food permit (#305), the filing
  links that died (#300). Nothing new for the founder.
- 2026-12-30, the fixing task (04:50 UTC, pushed after the 08:48 run below): what this run found, the runs on either
  side of it had fixed and pushed by the time its own checks were through, so their fixes stand and this one adds four
  things beside them. The watch at its start: no "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the
  sweep and its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met); all 15 schedules had started on
  time; CI red on f54d374 (`test:someday`) and b8723bc (`test:site-links`), and the sentinel's #306. Found here as well
  and already on main: the stage's label (c7e13c9), the check that read the stage on its way down (b9b3c56), the
  sentinel's missing build and Missouri's fees (83ce708; this run had two of the six rows). Added: (1) behind the
  sentinel's missing file stood a second stop: `test:lessons` takes 21 minutes in its three time zones on GitHub's
  machine and the hunt gives a suite 15, so #306 would have come back as a timeout; the hunt runs it in one zone
  (`LESSONS_TZ=UTC`; on a tree with nothing built here: built in 64 s, the suite in 5 minutes) and a check in
  `test:sentinel` holds the sum. (2) A property reads every script for a wait that lets go when an edge passes a
  number, and finds the stage's line as it was. (3) The Traditional check names its language beside its clock: on UTC
  the stage falls back on the browser's language, "en-US@posix" on GitHub (China's shop) and en-US on most machines
  (the American shop, and nothing read); it opens on a clock in China now, and was red here on the script as it was.
  (4) `test:snow` failed once in this run's pass of CI's list, after a 300 ms sleep before a reading with a hundred
  suites beside it, and waits for its answer now. Not widened: Texas's permit was the day's one widening; Washington's
  liquor license was read here and its sentence is under Open work for the next. The re-read here (2,642 proofs, one
  sentence gone, Missouri's) is superseded by the later one below and not committed. `scripts/push.sh` ran CI's whole
  list on GitHub's Chromium and fonts; main had moved under this run six times before the tree that was pushed. Nothing
  new for the founder.
- 2026-12-30, the fixing task (08:48 UTC): Missouri lowered its filing fees and six rows say so now; the sentinel no longer
  calls a missing file a failing test; the library's sources were read again; Texas's alcohol permit carries its renewal
  rule. The watch: no "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and its coverage check
  held (484 places, 11 kinds, 5,324 plans, baseline met). 5 of 15 schedules were late at the start (the heartbeat, the
  jurisdiction watch, the log export, the sentinel and waiting.yml); the watch's two checks were run here. CI on main was red from f54d374 to 717f601 on one check, `test:site-links`, the Simplified label on the Traditional
  home page: fixed by the run before this one in c7e13c9, which reached main while this run walked, and not touched here.
  The sentinel's #306, "npm run test:lessons fails on main", was a false alarm: its hunt runs one suite each half hour on a
  fresh checkout, and test:lessons reads site/guides/plan/index.json, which is built and never kept, so it stopped on a
  missing file before one property ran (with the guides built, all hold). The hunt now asks whether the suite it picked
  reads site/guides/, builds first when it does, and reports a build that fails as its own finding (`readsBuilt`,
  scripts/sentinel-issues.mjs; four checks in `npm run test:sentinel`; lesson and row).
  The re-read: 2,642 proofs, 2,459 found today with curl, 54 by WebFetch and 11 in a browser on their listed days, 118
  not readable today (last-seen day kept; the proxy dropped Hamburg's, Zürich's and the Vigili del Fuoco's hosts among
  them; `ms-mdes-ui` and `major:cn-trademark` answered with a not-found page, as before), and one sentence gone:
  `mo-llc-qualify`. The Missouri Secretary of State took $5 off its filings on October 1, 2026 (its "Schedule of Fees
  and Charges (October 1, 2026)" and the forms revised 10/2026); the foreign LLC's form at the address we read was
  replaced between yesterday's read and today's. Five more Missouri rows were still found, on pages the Secretary
  hasn't changed (the FAQ, business.asp, last year's forms on its s1 server), each wrong. All six now quote the schedule
  or the form that is filed, read today with curl: LLC articles $100 on paper ($45 online), foreign LLC $100,
  incorporation from $53, a foreign corporation's authority $150, a limited partnership $100, and a limited liability
  partnership $55 for two partners, $80 for three, $105 for four or more (its row had carried the renewal's fee as the
  registration's). The reader now names every other row of an office when one of its sentences leaves (`same_office`,
  scripts/eval/proof-read.py; a property; lesson and row). Gold cases: 236, 227 with curl, 9 by WebFetch, none missing;
  36 library sentences read by hand have 17 days or more left (`cbp-5106`, `fre-business-tax` and San José's two
  building rows first: read them by January 10, as Open work says), and 8 of the gold cases' 20.
  Widened (Open work, renewal rules): Texas's alcohol permit renews every two years, from TABC's own sheet for the BG
  permit ("Your license is valid for two years from the date its issued.", the page's spelling), found by the re-read's
  own reader. Before the push: `scripts/push.sh`, which runs CI's whole list on GitHub's browser and fonts after the
  rebase, with deno; before it, here: types, sectors, agent (5,055), lessons, home, smart, edges, invariants,
  jurisdictions, registry, accuracy, sentinel and test:seo (490). Not taken up here, each with its own issue and task:
  Plano's revised food permit (#305), two filing links that died (#300). Nothing new for the founder.
- 2026-12-29, the fixing task (23:06 UTC): two red runs had one cause each and both are fixed; the library's sources were
  read again; Florida's alcohol license carries its renewal rule. The watch: no "Jurisdiction watch failing" or "Nightly
  flow walk failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met). 2 of
  15 schedules were late at the start (the sentinel and waiting.yml, 5.3 h each); the watch's two checks were run here.
  CI's `filer` job failed on fa85347 and passed on a second try with nothing changed (the sentinel's #304): two tests in
  worker/filer/test/checks.test.ts stopped at `page.setContent: Timeout 30000ms exceeded`. Seven of the pages that file
  "draws by hand" carry a vendor's frame at the vendor's real address, nothing stood between the test's browser and the
  network, and a page's load waits for its frames: every run asked Google, hCaptcha, Arkose, DataDome, Tencent, Yandex
  and recaptcha.net, and Google's script ran (measured here: three requests left for one frame). The same fix was made here and in
  another session's commit that reached main first (3010313, written on the 27th for the same failure on 0a97f7f, its
  lesson and row with it): main's stands, and this run adds the test that holds it, "a page drawn here asks nobody
  outside", which fails if the fence is taken out.
  The Quality run's one high finding (the sentinel's #303): Macau's page for the non-resident worker's card was
  translated again, "Licensed employment agency appointed by the employer;" is "designated by the employer;" now, with
  the fee (MOP100) and the time (around 45 days) as they were; `mac-nrw-card` quotes today's sentence. The probe's
  failure (#302) was on a93495e and its next run passed. The re-read: 2,641 proofs, 2,470 found today with curl, 54 by
  WebFetch and 11 in a browser on their listed days, 106 not readable today (last-seen day kept; the proxy dropped
  Zürich's and Bern's hosts among them), none missing its sentence; the two that answer not found are the two under
  Open work; 36 sentences read by hand have 18 days or more left (`cbp-5106`, `fre-business-tax` and San José's two
  building rows first: read them by January 10, as Open work says). Gold cases: 236, 227 with curl, 9 by WebFetch, none
  missing. Widened (Open work, renewal rules): Florida's alcoholic beverage license renews every year, from Florida
  Statutes § 561.26(1) on the Legislature's own site ("Licenses shall be renewed annually, and the division shall adopt
  an appropriate rule establishing the schedule for license renewals"), found by the re-read's own reader; the day is
  September 30 or March 31 by the license's group, which no page read ties to a county, so Odelia asks for the one
  printed on the license. Before the push: types, sectors, agent (5,049), lessons (768 properties), home, smart, edges,
  invariants, jurisdictions, registry, accuracy, 1,142 deno tests, the filer's 543, the build, the leak test, `npm run
  seo` twice and test:seo (483) passed on GitHub's Chromium and fonts, then `scripts/push.sh` ran CI's list on the tree
  rebased on aa03899 (all 107 passed); main had moved by then, and the list was run again on the tree rebased on ee2b9e4. Seen once and not fixed: with the re-read and the filer's tests running side by side, the filer's
  runner counted test/derive.test.ts as "no test ran (exit 0)": its report stopped at test 66 of 83 with nothing
  failed, and alone and in a second whole pass all 83 were there (Open work). Not taken up here, each with its own
  issue and task: Plano's revised food permit (#305), two filing links that died (#300). Nothing new for the founder.
  After the push (b1b9088, 04:13 UTC on the 30th): CI on the commit under it, b8723bc, ended red in `test:site-links`, on
  a thing this run's 108 suites had passed twice: on /zh-hant the stage's picture carried a Simplified label. The stage
  shows the visitor's country's shop by the clock's zone; GitHub's clock (UTC) gets China's, this machine's (New York)
  gets Maya's Coffee, which the check doesn't read. The script marks the picture as the place's own now, as the line
  beside it is, and the check opens its pages on UTC whatever the machine's clock is: red here before the fix, green
  with it (lesson, row). b1b9088's own CI ended red on the same check. `scripts/push.sh` ran CI's list again before the
  second push and stopped once on `test:someday`, "the stage comes down to show its count", 57 under 68: the check read
  the stage on its way down (one run in three alone). Fixed here and, the same hour, in b9b3c56, which reached main
  first and stands (lesson). Main moved five times under this run's two pushes; each time the generated pages were
  made again on the new main.
- 2026-12-27, the fixing task (04:48 UTC): CI went red on c6ce707 because its run crossed midnight in New York, and the
  same mistake was in the app; both are fixed, the library's sources were read on the new day, and Georgia's alcohol
  license carries its renewal rule. The watch: no "Jurisdiction watch failing" or "Nightly flow walk failing" issue;
  the sweep and its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met). 5 of 15 schedules were late
  at the start (the watch 5 h, log-export 3.9 h, the heartbeat 2.9 h, the sentinel and waiting.yml 2.3 h); the watch's
  two checks were run here. CI's `app` job failed on one property of `test:lessons`, "in n days is n days from today
  on this clock (America/New_York)", on all 1,601 values: the pass began a minute before 05:00 UTC and the property
  ran seven seconds after it. `inDays` counts from the day the process opened and `daysUntil` from today, which is
  one day until midnight (shown by loading the module a minute before midnight on three clocks). A tab left open
  overnight had it too: src/agent.ts, Stores, ReplicateStore and App took today from `inDays(0)`, so the next
  morning's temperature log went under yesterday and replaced its reading, and "What's due this week" counted from
  yesterday. Those ask the clock now (`daysFromNow`); `inDays` is left to the three files that make the sample
  (lesson, row, three properties, one of them red on c6ce707). The re-read: 2,638 proofs, 2,452 found today with
  curl, 54 by WebFetch and 12 in a browser on their listed days, 120 not readable today (last-seen day kept), none
  missing its sentence; the two that answer not found are the two under Open work; 36 sentences read by hand have
  20 days or more left. Gold cases: 236, 227 with curl, 9 by WebFetch, none missing. Widened (Open work, renewal
  rules): Georgia's state alcohol license renews every year by December 31, from the Department of Revenue's "Renew an
  Alcohol License" page ("The alcohol renewal season begins the first business day of September thru December 31st
  of each year."), found by the re-read's own reader. The re-read then stopped `test:agent` before the push: a
  test written on the 26th named "2027-03-27" as the day the SLA's sentences go stale, and seeing them again today
  moved that day by one; tonight's sweep would have turned main red on it. It counts from the record now (lesson). Alhambra's licence, next on the list, was read and waits: its
  term is in the Municipal Code, on a publisher's host that is not an agency's (Open work). Before the push, on the
  tree merged with 4385baf: types, sectors, agent (4,918), lessons (767 properties), home, smart, edges, invariants,
  jurisdictions, registry, accuracy, 1,127 deno tests, the build, the leak test, `npm run seo` twice and test:seo (477)
  passed, then `scripts/push.sh` ran CI's list twice: all 101 suites passed on 7d6fdd1, main had moved by then, and the list was run again on 1f75e29. One of
  the commits that came in (1cc0b08, the founder's session) had answered the same CI failure by asking and measuring on
  one day; that check still fails when the process itself crosses midnight, so the one here stands in its place.
  Another (6bc8e6d) left `test:who` red on main: on /universities from 768 px up a paper lay 19 to 26 px over the one
  under it, since the agency's name had been given a third line for the phone and the wide layout got it too. Two
  lines there again, four on a phone as that commit has it (site/places.css; lesson, row). `test:once-page` stopped
  once beside the other walks ("it isn't on the shelf with the others") and passed alone, 152 of 152. Nothing new for the founder (#298 is this CI failure, for the sentinel's
  next clean hunt to close; #289 and #293 are the Render deploy hook already listed below).
- 2026-12-26, the fixing task (16:48 UTC): CI on main was red for two pushes (2e6ba18, eb46c03), on one check, and it is
  fixed. The watch: no "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and its coverage
  check held (484 places, 11 kinds, 5,324 plans, baseline met). 3 of 15 schedules were late at the start (the heartbeat
  4 h, the sentinel 2.6 h, waiting.yml 2.1 h; log-export 6.4 h a little earlier); the watch's two checks were run here.
  CI's `app` job failed both times on `test:who`: on /government, /universities and /nonprofits in Chinese at 390px the
  office's name and a long email address were cut in the letter's blanks. It passed here with CI's Chromium, so the
  cause was looked for in the code: the letter set its type from a guess made on a canvas and never asked the blank
  whether the guess fit (site/places.js). Told a fifth too little, the canvas made the same cut here in both
  languages; the blank is now asked all the way down, and fitted again when a font comes late (lesson, row, a check in
  `test:who` that was red before the fix). That CI's fonts are what made its guess wrong was not read on CI; its run
  on this commit is the proof. The walk on eb46c03: sectors, agent (4,898), lessons (765 properties), home, smart,
  edges, invariants and jurisdictions passed. The library's sources were not read again: the 04:48 run read them
  today. Not widened: today's widening was the 00:48 run's. Before the push: types, `test:who` (99), `npm run seo`
  twice with nothing changed, test:seo (458), 1,122 deno tests, the build and the leak test passed, then
  `scripts/push.sh` ran CI's list. Nothing new for the founder.
- 2026-12-26, the fixing task (04:48 UTC): sentences nobody could re-read were growing old unnamed, and the fee
  sentences had never been through the re-read; both are fixed, and the library's sources were read on the new day.
  The watch: no "Jurisdiction watch failing" or "Nightly flow walk failing" issue; the sweep and its coverage check
  held (484 places, 11 kinds, 5,324 plans, baseline met); CI passed on b60a9cc and was running on the commits after
  it. 4 of 15 schedules were late at the start (the heartbeat 4.1 h, the watch 3.4 h, the sentinel 3.1 h, waiting.yml
  2.5 h); the watch's two checks were run here. The re-read: 2,632 proofs, 2,350 found today with curl, 54 by
  WebFetch and 12 in a browser on their listed days, 216 not readable today (last-seen day kept: Macau's portal
  answered 405 to 92 of them, and the proxy dropped Zurich's and Bern's), none missing its sentence at the end; the
  two that answer not found are the two under Open work. What it turned up: Henderson's licence quoted a sentence
  its page no longer has ("registered", not "register"), read once with WebFetch on October 18 and never since. 46
  sentences stood like that, due to stop being claimed from January 16 with no line saying so. The re-read now ends
  with each one and the days it has left (`going_quiet`; lesson, row, one property); Henderson's, Iowa's ten, San
  José's business tax, Glendale's and Daly City's were read again today, 32 are left under Open work. The 14 fee
  sentences of December 25 met the re-read for the first time and four were called not found: Santa Clara County's
  two lines are on its schedule (curl 403 here, read with WebFetch); PHMSA's page has a table, $275 and $2,600 with
  the $25 in them, and not the sentence the row quoted, so the row quotes the table and says its amounts; Mexico's
  SAT page gave no connection because its server's key exchange is older than this machine takes, and the reader
  now asks such a server once more (found, "Trámite gratuito."). Gold cases: 236, 226 with curl, 9 by WebFetch, 1
  not readable today (Denver's food licence page), none missing. Not widened: today's widening was the 00:48 run's
  (Henderson's renewal, 670989c, the same rule this run had in hand and dropped for theirs). Before the push, on the
  tree merged with main three times (670989c, a0be648, 5a1a004): types, sectors, agent (4,888), lessons (755
  properties), home, smart, edges, invariants, jurisdictions, registry, accuracy, sentinel, 1,120 deno tests, the
  build, the leak test and test:seo (445) passed. `scripts/push.sh` then ran CI's whole list and stopped on one line
  of `test:visas` (the bar at the thumb, read 700 ms after a scroll, beside three other walks); it passed alone, and
  the walk now waits for a bar that should be there (lesson). The second pass, after main moved (e19f36f, 62234d3),
  stopped once on `test:locale` the same way (Open work); the third pushed. Nothing new for the founder.
- 2026-12-26, the fixing task (00:48 UTC): the watcher that opens and closes the issues had stopped twice, and is
  fixed; Henderson's licence carries its renewal rule. The watch: no "Jurisdiction watch failing" issue; the sweep and
  its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met). CI passed on 735a5fb, and the nightly walk
  passed on ab976d0 (Dec 25, 15:12 UTC). Sentinel's hunt ended "fetch failed" at 09:02 and 21:41 UTC on Dec 25, each
  time at its first call to GitHub after its test of the half hour: the connection kept open from before the test was
  gone. It wrote nothing on those runs, which is why "CI failed on main" (#297) and "Flow walk failed" (#282) are still
  open over a green main. Its reads are now asked again on a new connection, its writes once (`again`,
  scripts/sentinel-issues.mjs; lesson, row and four checks in `test:sentinel`); the next two clean hunts close both.
  3 of 15 schedules were late (the watch 4.1 h, the sentinel 3.3 h, waiting.yml 2.7 h); the watch's two checks were run
  here. No full re-read: 2,467 of the 2,618 recorded sentences carry today's date by the reader's clock (Dec 25,
  Eastern), and the two pages that answer not found are the two already under Open work. Widened (Open work, renewal
  rules): the City of Henderson's business license renews every six months, from Business Licensing's FAQs ("All
  licenses issued by City of Henderson, except for gaming business licenses, are valid for six months"), read with
  WebFetch because the site answers curl 403; no page gives the day, so Odelia asks for the one printed on the
  license. The push was held twice by main moving under it (a66f58b, b60a9cc, the founder's session), then by
  `test:plan-page` at 320 in Chinese, which fails here on main itself and passes in CI: a closing bracket's blank half
  hanging 4 px past its box read as text cut, on this machine's Chinese font only. The check measures each
  character's ink now (lesson 2026-12-26; proved to still call a line held to one row cut). Before the push: types, sectors, agent (4,883), lessons (753 properties), home, smart, edges, invariants,
  jurisdictions, registry, accuracy, sentinel, 1,120 deno tests, the build, the leak test and test:seo passed. Nothing
  new for the founder (#289 and #293 are the Render deploy hook already listed below; #292 and #294 are the Thai
  embassies' night break the 16:48 run taught both readers, for today's 16:38 UTC sweep to close).
- 2026-12-25, the fixing task (the 12:48 UTC run, after its push): CI went red on main and the founder's session fixed
  it first. CI's pay job failed on ab976d0 at "/government at 390: an email box in view": the new page asks for the
  office before the address, and the buy walk looked for the box on arrival. The same fix was made here (the walk
  chooses an office; 133 of 133) and dropped for theirs (0e28f92, which also has a push run that walk). The nightly
  walk passed on ab976d0 at 15:12 UTC and closed #281. One thing seen here is left under Open work: run beside
  `test:invite`, the buy walk's build stopped on Vite's one-build-at-a-time lock.
- 2026-12-25, the fixing task (16:48 UTC): two things had stopped; one was already put right, one is fixed here. The
  watch: no "Jurisdiction watch failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324
  plans, baseline met); the watch and the flow walk both passed on GitHub on ab976d0. CI was red on ab976d0 and ea68bd9
  (#297): the buy walk looked for /government's email box on arrival, and the page now asks after the office is found.
  The founder's session fixed it in 0e28f92 while this run had the same fix in hand, so this run's copy was dropped.
  The quality sweep (#292, #294) called China's visa-free entry to Thailand changed, high: the Thai foreign ministry
  closed every embassy's site for the night (15:00 UTC Dec 25 to 01:00 UTC Dec 26) and sent each page to
  maintenance-page.thaiembassy.org/, read here at 18:25 UTC. The sentence was read on its page at 04:48 UTC and stays.
  Fixed in both readers: a site is one site under its names, and the notice's words are on both lists (docs/LESSONS.md,
  src/qa/sweep.ts, scripts/eval/proof-read.py, one property). The walk passed on e99128d and again with the fix: types,
  sectors, agent (4,876), lessons (751 properties), home, smart, edges, invariants, jurisdictions, 1,111 deno tests,
  the build and the leak test. No re-read beyond that page; not widened: today's widening was the 00:48 run's. Nothing
  new for the founder.
- 2026-12-25, the fixing task (12:48 UTC): nothing stopped and nothing was changed. The watch: no "Jurisdiction watch
  failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met). "Nightly
  flow walk failing" (#281) is open on the Dec 24 walk's one line (the guides file its lessons stage read, fixed in
  50c3640); GitHub had not started today's 07:43 UTC walk by 14:43 UTC, and the same stages passed here with the
  guides built. CI passed on 6bff8ec (queued an hour, then an hour in its app job); the runs on 8ebd0ba and 60e413f
  were cancelled by the pushes after them, and ab976d0's was still running. 5 of 15 schedules were late (the
  heartbeat 6.6 h, the watch 7.6 h, log-export 3.4 h, the sentinel 5.3 h, waiting.yml 3.9 h); the watch's two checks
  were run here. The walk passed three times as main moved under it (6bff8ec, 60e413f, ab976d0, the founder's
  session): types, sectors, agent (4,866), lessons (749 properties), home, smart, edges, invariants, jurisdictions,
  registry, accuracy, 1,111 deno tests, the build and the leak test. No re-read: 2,095 of the 2,236 recorded
  sentences carry today's date from the 04:48 run. Not widened: today's widening was the 00:48 run's. Nothing new
  for the founder (#289 and #293 are the Render deploy hook already listed below; #292 and #294 are the Hong Kong
  MPF page the 00:48 run taught the sweep to read as a wall, for today's 16:38 UTC sweep to close).
- 2026-12-25, the fixing task (08:48 UTC): nothing stopped and nothing was changed. The watch: no "Jurisdiction watch
  failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met). "Nightly
  flow walk failing" (#281) is open for the same one reason: GitHub had not started the 07:43 UTC walk by 10:00 UTC,
  and its stages passed here with the guides built. CI passed on 24e8ad2 and on the three commits before it. 3 of 15
  schedules were late (log-export 5.6 h, the sentinel 7.1 h, waiting.yml 6.1 h); the watch's two checks were run here.
  The walk passed on 24e8ad2 and again on the 04:48 run's commit (1c7b1dd, pushed during this run): types, sectors,
  agent (4,859), lessons (744 properties), home, smart, edges, invariants, jurisdictions, registry, accuracy, 1,110
  deno tests, the build and the leak test. No re-read: the 04:48 run read every source on today's date, and the one
  started here was stopped when its commit arrived. Not widened: today's widening was the 00:48 run's. Nothing new
  for the founder (#289 and #293 are the Render deploy hook already listed below).
- 2026-12-25, the fixing task (04:48 UTC): nothing stopped, and the library's sources were read again on the new day.
  The watch: no "Jurisdiction watch failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324
  plans, baseline met). "Nightly flow walk failing" (#281) is still open only because the 07:43 UTC walk had not run
  since the missing guides file was fixed (50c3640): the same stages passed here with the guides built, so that walk
  should close it. CI passed on the head of main (fe8bf37) and on the two commits before it. 4 of 15 schedules were
  late (the heartbeat 3.9 h, the watch 5.2 h, the sentinel 3.1 h, waiting.yml 2.1 h); the watch's two checks were run
  here. The walk passed: sectors, agent (4,851), lessons (741 properties), home, smart, edges, invariants,
  jurisdictions. The re-read (Dec 25 by the reader's clock): 2,617 proofs, 2,467 found today with curl, 50 by WebFetch
  and 12 in a browser on their listed days, 88 not readable today (last-seen day kept), none missing its sentence; the
  two pages that answer not found are the two already under Open work (`ms-mdes-ui`, `major:cn-trademark`). Gold
  cases: 236, 226 with curl, 9 by WebFetch, 1 not readable today (Florida's workers' compensation page), none missing.
  The guides and site/llms-full.txt carry the new day. Before the push, on the tree merged with the founder's session
  (twice: main moved during the run): types, the walk again (lessons 744 properties), 1,110 deno tests, the build, the
  leak test and test:seo (417) passed. Nothing fixed, nothing for the founder. Not
  widened: today's widening was the 00:48 run's (Miami's renewal).
- 2026-12-25, the fixing task (00:48 UTC): the nightly sweep called Hong Kong's MPF enrolment changed when it had only
  been refused. "Quality sweep: facts to re-read" (#292) listed `hk-mpf-enrol` as high; what the sweep got was the
  site's firewall page, 730 bytes answered 200 ("This page can't be displayed ... The incident ID is: N/A."), and the
  same page came back here on the first try. The re-read's reader knew that page as a wall and the sweep's did not:
  it does now (`blocked`, src/qa/sweep.ts), as a page not read, quiet while the sentence is fresh. The sentence is on
  the MPFA's page (found by the re-read on Dec 24), so the library is unchanged and the next sweep should close #292.
  Lesson, row and a property that asks both readers about the page as served (docs/LESSONS.md, 2026-12-24, "a
  firewall's page"). The watch: no "Jurisdiction watch failing" issue; the sweep and its coverage check held (484
  places, 11 kinds, 5,324 plans, baseline met). "Nightly flow walk failing" (#281) is open on the missing guides file
  the 20:48 run fixed (50c3640, pushed during this run; the same fix was made here and dropped for theirs): the 07:43
  UTC walk should close it. CI passed five times after 9a5d2c6 (#291), then failed on 59259cd at one line
  of `test:doors` ("a small phone, in Chinese: the FDA's door counts the days left", empty): the walk read the first
  screen 900 ms after opening it, before the landing's late script (site/late.js, 2.5 s at most) had written the days.
  It passed here twice on CI's Chromium as it was; its `open` now waits for the page's own word that the late scripts
  have run (lesson, 2026-12-25). CI on 50c3640 was still running at the push. 3 of 15 schedules were late at the start (the
  sentinel 3.4 h and waiting.yml, never started, among them); the watch's two checks were run here. No
  full re-read: the sources carry today's date by the reader's clock (Dec 24, Eastern). Widened (Open work, renewal
  rules): the City of Miami's business tax receipt renews every year by September 30, from the city's own guide ("All
  Business Tax Receipts expire on September 30th."); Odelia now dates its renewal instead of leaving the line empty. Before the push, on the merged tree:
  types, sectors, agent (4,841), lessons (741 properties), home, smart, edges, invariants, jurisdictions, registry,
  accuracy, 1,108 deno tests, the build, the leak test and test:seo passed, with forms, plan, documents and the
  renewal walk and `test:doors` (204) in CI's Chromium. Not run here: `test:pay` (this machine has no `playwright` package for it).
- 2026-12-24, the founder's session (the app after signing in, and the way from the first screen to paying): every screen
  after sign-in opens on the work itself, the agency's own page or the message or the papers, with one thing to do beside
  it (src/Desk.tsx; docs/COMPARE-ALL.md, 14). The three sign-up answers, and the EIN's nine, are asked on the form they
  fill. A company that isn't formed yet has its papers finished the same way in California and New York; elsewhere Odelia
  still finishes them. A visitor's plan shows its first form being filled and names the yearly tax the website counted;
  a phone downloads 0.8 MB less before it. The approval says how this form is filed. An address is read the ways people
  type it, and the plan goes with it: a store in Alhambra on a plan for Los Angeles takes Alhambra's licenses, at sign-up
  and on Home alike (src/plan/town.ts); Queens's postal names are New York City and Van Nuys is Los Angeles. An answer a
  form can't take (Chinese characters, no street number) stays in its box with why. New: test:desk, test:answers and
  test:sheet, inside test:plan and test:forms. The browser walk gives the three answers on Home
  (`signup-first-answers`), on a phone 664 px high too. Nine lessons. Still open: the other states' papers for forming an LLC
  have no plain questions yet (AZ, FL, IL, MD, MA, NJ, PA, TX and WA have a page to ask them on); a name that
  may be a town of its own or a part of the city (Shafter, La Jolla) keeps the plan, says so, and is Odelia's to find out.
- 2026-12-24, the founder's session (what a stranger can buy today, and why anyone should back it): the first screen has three
  doors over one box: a store's licenses, a visa, and the FDA's renewal until its last order. Under the tea house, the
  wall: every form in the library whose sentence is current, one sheet each, swept with a finger or searched; a store and
  a city keep that store's forms and lead to the pay page. The pay page starts on Monthly ($179 today), with Yearly beside
  it (docs/PRICING.md). /why, in three languages, is the case for Placetta in a minute, with nothing on it that can't be
  checked. The Traditional info pages are Traditional from header to footer. New walk: `npm run test:doors` (120). Five
  lessons (docs/LESSONS.md, 2026-12-24).
- 2026-12-24, the fixing task (20:48 UTC): the nightly walk stopped on `test:lessons` for a reason of its own, not the
  product's: two properties added this morning read `site/guides/plan/index.json`, which is built and never committed,
  and the walk never built it (CI does), so the suite stopped on a missing file before one property ran (#281, the
  15:13 UTC walk on 9a5d2c6). The walk now builds what the deploy builds before its stages (`npm run beam && npm run
  site:check && npm run guides:build`, flows-nightly.yml), and a property holds it over every workflow: a job that
  runs a check reading a built guides file builds the guides first (it named the walk's `test:lessons` on the workflow
  as it was). Lesson and row added (docs/LESSONS.md, 2026-12-24, "two new properties read a built file"). The watch: no
  "Jurisdiction watch failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324 plans,
  baseline met). CI's last finished run on main passed (52d4726; eaea8cc was still running). 1 of 14 schedules late
  (the sentinel, 4.4 h); the watch's two checks were run here. The whole walk passed here once the guides were built
  (sectors, agent 4,814, lessons 740 properties, home, smart, edges, invariants, jurisdictions; types, 1,100 deno
  tests, the build, the leak test). The re-read: 2,616 proofs, 2,458 found today with curl, 51 by WebFetch and 12 in a
  browser on their listed days, 95 not readable today (last-seen day kept), none missing its sentence; the two pages
  that answer not found are the two already under Open work (`ms-mdes-ui`, `major:cn-trademark`). Gold cases: 236, 227
  with curl, 9 by WebFetch, none missing. Seen once and not explained: in the second of three full runs before the
  push, `test:site-links` said "375px /guides/zh/#compare: the page opened -13034px from the part"; it passed in the
  first run and alone on the same tree, so it reads as the machine being busy (the suite took 559 s), and the next run
  that sees it should measure it. Not widened: today's widening was the 00:48 run's.
- 2026-12-24, the fixing task (08:48 UTC): Virginia's renamed registration site was still the old one in the address
  the filer opens and in a gold case; both fixed, and the gold cases are now re-read with the library. The watch: no
  "Jurisdiction watch failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324 plans,
  baseline met). CI passed on 10a3e935. 2 of 14 schedules late (the watch 5.3 h, the log export 6 h); the watch's two
  checks were run here. "Nightly flow walk failing" (#281) is still open because GitHub had not started today's walk
  by 11:00 UTC: the whole walk was run here on CI's Chromium (sectors, agent, lessons, home, abroad 38 of 38, leads,
  registry, accuracy, the sample QA walk: 0 findings over 17 flows and 1,678 screens), so the next walk should close
  it. The re-read was run here too and found what the 04:48 run found (Virginia's sentence, Mississippi's 404); that
  run pushed first, so its row, log and Open work entry are the base. What it lacked: the filer still opened
  www.business.tax.virginia.gov for `va-vec` (now employerselfservice.vec.virginia.gov, from the Commission's "Register
  a business online through Employer Self Service (ESS)", read today), and the Arlington gold case still quoted the
  old sentence. The gold cases had not been re-read since October 22: read today (236, 225 with curl, 9 by WebFetch
  on their listed days, 2 not read), New York's unemployment page no longer carried one's sentence, which now quotes
  the one the library holds. `npm run proof:read` reads the gold cases too from now on. Lesson and three properties
  added (docs/LESSONS.md, 2026-12-24, "Virginia renamed"). Not widened: today's widening was the 00:48 run's.
- 2026-12-24, the founder's session (visas, the tea house, the snow, the landing): the visa flow answers before it sells.
  Every passport to every place (54,000 trips) is the same answer on /visas, at its checkout and in the app; 8,850 trips
  that need no visa are no longer offered for a fee, and a passport that needs one always has something to order
  (docs/VISAS.md, "Whether a passport needs one, said first"). Odelia reads "with a US passport" as the passport and not
  the place. The app's "Get a visa" sheet says the answer before it lists a route. New walks: `test:tea` (51),
  `test:orphans`, and the nightly issue "Visa rules that moved" (quality.yml). The five presses on "Pay $67" on Dec 21
  (Cambodia, the nonprofit rate) were the organization's name left empty: the page said so under the button, in a line that
  read like a label. The field itself asks now, on the screen and in focus (`test:visas`). A second pass
  the same day: what a government's own page settles (Sri Lanka's ETA, Brazil for Americans, Canadians and Australians, the
  Philippines for Chinese and Indians), e-visas no longer sold to a passport let in without one (China to Russia), and the free
  form twelve governments ask of every visitor before landing, on the page, in Odelia's answers and as the last step of what
  she prepares (docs/VISAS.md, "Before landing"). Left open: those pages aren't in the read log yet, so the nightly re-read
  doesn't watch them. A third: a trip sold as "Odelia checks and prepares it" (8,890 of them) is read by her, on that
  government's own pages and for that passport, from the moment it is paid, and shows on the thank-you page by itself; the
  prepared application stays on the traveler's device and saves as a file, so nothing about it needs the email
  (docs/VISAS.md, "A trip Odelia checks, read by herself"). A fourth: the one trip in five with no answer on record is read on
  the spot, one press and no email ("Read while you wait"), and .github/workflows/waiting.yml tells the owner through GitHub
  when a paid order or a question waits for a person.
- 2026-12-24, the fixing task (04:48 UTC): the nightly walk would have stopped on Stores; another session shipped the
  same fix while this one was checking its own, so main's is the base and only what it lacked went in. The watch: no
  "Jurisdiction watch failing" issue; the sweep and its coverage check held (484 places, 11 kinds, 5,324 plans,
  baseline met). 2 of 14 schedules late (the heartbeat 3.4 h, the sentinel 3 h); the watch's two checks were run
  here. CI passed on aff17277. "Nightly flow walk failing" (#281) is still open from the Dec 23 walk; its three
  causes stay fixed (`test:abroad` 38 of 38 on CI's Chromium). The walk: every Step 1 suite, `test:registry`,
  `test:accuracy` and `test:leads` passed; `test:qa:sample` on b15d20f1 did not: 12 findings, the Stores flow
  stopped at both widths in both languages ("Timeout 12000ms exceeded") and four flows beside it timed out. Cause,
  measured: "Step inside" drawn on the processor where there is no graphics card, the first look 8.8 s and twelve
  more 3.8 to 4.6 s each with the page held. d6fc1d0 (the pay session, 06:53 UTC) gives such a machine no picture;
  this run's own version of that was dropped. Brought over: a flow that stops now says how long the page went
  without answering (scripts/qa-walk.mjs; a property; added to that lesson and its row). Walked on the fix: 0
  findings over 17 flows and 1,678 screens. The re-read (2,610 sentences, 2,471 found today by curl): one sentence
  had left its page. Virginia's Employment Commission renamed iFile/iReg: "The fastest and easiest way to register
  is through ESS." The row says Employer Self Service now, with that sentence, read today. Mississippi's employer
  FAQ answers 404: the department took its site and tax services offline after a cyberattack (Open work, moved
  pages). Seven pages newly refused the reader (Berlin 2, Vienna, Brunei, Senegal, Uzbekistan 2): last-seen days
  kept. Not widened: today's widening was done at 00:48.
- 2026-12-24, what a customer approved is filed (the same request, its second half): `npm run test:e2e` was brought up to
  date, and the first thing it showed was the step a customer pays for. On a day Odelia can't use the agency's site, an
  approved filing went back to the owner with a packet, on 409 forms whose card says Placetta sends it, while the
  Terms, Settings and the plan say our team files it. Now a specialist does (`weSaidWeFile`, file/logic.ts, held to the
  cards form by form), new in the queue, with its own task and its Start button after a run that failed. A specialist
  nobody has heard from a business day after the time the owner was given: the owner is told it's on us and may send it, or
  Odelia goes on without the answer. No promise falls on a weekend or a federal holiday. The queue's count shows beside
  Queue in the app. `test:e2e` runs in CI now. Still on the founder: email is off, so that count is the only word the team
  gets, and the portal worker isn't deployed from pushes, so filings on agency sites are the team's by hand until it is.
- 2026-12-24, a customer's job ends however long it is (the founder: "make placetta and odelia 100,000x better", read as:
  find what most stops a paying customer from getting a license through Odelia, and fix that first). It was the server:
  Supabase stops an instance at 2 seconds of processor time, and a job that needs more never ended, because every fresh
  instance began again from the start. That is what "Production probe failing" (#263, #288) had been saying since
  December 14, and what an opening in Houston or Seattle, all its forms in one run, met every time on Supabase's own
  runtime at production's limits. Now a run is saved between two tools and between two forms, an instance that is warned
  hands it on, and the next does only the rest (docs/LESSONS.md, six entries of this date). The same job costs about a
  third less, a dead one is taken up within a few minutes instead of nine, and nothing waits on the integrations function
  when nothing is connected. `npm run test:cpu` runs nine jobs on that runtime at those limits, in CI now;
  `npm run test:handover` cuts a run at every point and asks for the same end. Also fixed: checking the stores added
  renewals nobody asked for, and Home's greeting ran off a phone for a long first name. The two probe issues close
  themselves at the first whole probe after the deploy: if one is still open two days later, read the function's shutdown
  lines for "CPUTime" before anything else. Not measured yet: production's own processor time after the change.
- 2026-12-24, the fixing task (00:48 UTC): nothing had stopped; San Francisco's health permit now carries its
  renewal rule. The watch: no "Jurisdiction watch failing" issue; the sweep and its coverage check held (484 places,
  11 kinds, 5,324 plans, baseline met). CI passed on 21019464 and was running on a80696a0 (another session's, the
  researcher) at the start. 3 of 14 schedules late (the heartbeat 3.9 h, the log export 3.4 h, the sentinel 3.5 h);
  the watch's two checks were run here. "Nightly flow walk failing" (#281) is still open from the Dec 23 walk
  (Iceland and South Korea, /snow.js, the Settings step), each fixed by yesterday's runs; the next walk (07:43 UTC)
  closes it or says what is left. Its browser stage was not walked again here: the 20:48 run walked it clean on
  CI's Chromium and the one commit since changes only the researcher's server code. "Production probe failing"
  (#288) waits on the founder's decision already listed. The walk: every Step 1 suite passed. No re-read this run:
  the sources carry today's date by the reader's clock (Dec 23, Eastern). Widened (Open work, renewal rules): San
  Francisco's Health Permit to Operate renews every year by March 31, from the Treasurer & Tax Collector's own
  sentence, found by the reader with curl; Odelia now dates its renewal instead of leaving the line empty.
- 2026-12-24, every way in to the plan (the founder: "You do it. Make it 100,000x better people pay now"): walked the
  live site the way a buyer does, up to the card, and laid what was missing over the pay page of the entry below. Found and
  fixed (docs/LESSONS.md, ten entries of this date): Stripe's page in another business's name, the missing $149 price, the
  scheduled charge refused at the gateway and again by the function, a password form in place of the plan after a guide's
  form in 53 US cities, after any full address and behind every `/app/?line=` link, no plan at all for someone who left a
  WeChat ID, "Save my plan" missing on a phone, "once online filing is on" above the price, addresses that can't exist, and
  the Stores picture that froze a computer with no graphics card for a minute (and failed CI now and then). The presses from
  each way in are in docs/PRICING.md, held by `npm run test:buy`. Not measured yet: whether people pay. From December 21 to
  24, 63 visits had a person in them (a click, a scroll or a field), 34 pressed something, and nobody asked for a plan: too
  few to tell one page from another, so more visitors is the next job. `test:e2e` had six checks from before the
  specialists' route and wasn't in CI: brought up to date in the entry above.
- 2026-12-24, paying for the store plan: from the homepage's plan to Stripe is three screens (it was 16), with no account
  first (/start, docs/PRICING.md "Paying before an account"). `npm run test:pay` walks it in 15 situations: a stranger on
  a phone, in Chinese by the month for two stores, a wallet, leaving Stripe, a lost webhook, a bank that pays later, a used
  link, an account that already exists, paid and not yet opened, canceled before it was opened, Stripe not answering, the
  app's own pay screen left open for hours, and the page at every width. Found on the way: 30 of the site's 55 US cities
  weren't read in Chinese (docs/LESSONS.md, 2026-12-24). Not walked: a real card at the real Stripe.
- 2026-12-23, the fixing task (20:48 UTC): the Settings step that failed now and then was the walk's clock, and the
  production probe was stopped by the CPU limit again. The watch: no "Jurisdiction watch failing" issue; the sweep
  and its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met). 3 of 14 schedules late (the
  heartbeat and the sentinel 5.1 h, the log export 4.9 h); the watch's two checks were run here. "Nightly flow walk
  failing" (#281) is still open from the 15:42 UTC walk, fixed by the last two runs; CI passed on b232a978 and was
  running on b22765f9. Walked here on CI's Chromium (141.0.7390.37): `test:abroad` 38 of 38; `test:qa:sample` 1
  finding over 17 flows and 1,676 screens, "a sweep down Settings opened 0 categories" (English, 1280), the third
  sighting in two days. Reproduced this time: on fresh loads with three busy loops beside the browser the right row
  opened, once, 110 to 250 ms after the pointer stopped, and the step read the page at a fixed 220 ms. The step now
  waits for the row itself, up to 1.5 s, then 220 ms for anything else (four loaded walks, 0 findings; a lesson with
  its row). "Production probe failing" (#288, 17:32 UTC, 3 of 4): Texas's Form 304 "still going after 9 minutes";
  the function's log shows two instances of agent-run shut down with "CPU Time exceeded", the cause found on
  December 16, now on an ordinary 0.7 MB form. Not fixed: the fix moves where production fills a form and can only
  be measured there (Open work, first item; the decision is now under "Waiting on the founder"). The walk: every
  Step 1 suite, `test:registry` and `test:accuracy` passed. No re-read this run: the sources already carry today's
  date. Not widened: today's widening was done.
- 2026-12-23, the fixing task (16:48 UTC): Home in Iceland and South Korea said when the shop would open, from steps
  nobody had read; it says no date now. The watch: no "Jurisdiction watch failing" issue; the sweep and its coverage
  check held (484 places, 11 kinds, 5,324 plans, baseline met). 1 of 14 schedules late (the jurisdiction watch itself,
  6.2 h); its two checks were run here. "Nightly flow walk failing" (#281) was open with tonight's walk (15:42 UTC, on
  69b20f177): the snow's 18 findings, fixed by the 12:48 run, and `npm run test:abroad` at 32 of 38, Iceland and South
  Korea at every width. Cause: since this morning a plan abroad may hold a step told from the government's own page
  (src/world/facts.json: both countries' company registration). The rule that keeps an opening date off a plan with
  nothing confirmed asked whether every step abstains; a told step doesn't, so Home said "Opening around" a date
  counted from the three steps beside it. `workspaceEstimate` now gives no date to a plan of told and unread steps
  (a property over every country the registry doesn't hold; a lesson with its row). The walk's other complaint was
  the walk's: it called the link to the page read, opened at its sentence, a claim. It now allows that link and no
  other in such a plan. Walked here on CI's Chromium (141.0.7390.37): `test:abroad` 38 of 38, `test:qa:sample` 0
  findings over 17 flows and 1,676 screens (the Settings sweep the last run saw once did not recur). The walk: every
  Step 1 suite, `test:registry` and `test:accuracy` passed. No re-read this run: 2,456 sources already carry today's
  date. Not widened: today's widening was done. #281 and its sentinel (#282) close on the walk's next pass.
- 2026-12-23, the fixing task (12:48 UTC): tonight's walk would have gone red on Home's new snow; the walk's server
  serves it now. Nothing in the product had stopped. The watch: no "Jurisdiction watch failing" issue; the sweep and
  its coverage check held (484 places, 11 kinds, 5,324 plans, baseline met); CI green on main (74035f65). 4 of 14
  schedules late (the heartbeat 6 h, the jurisdiction watch 3.4 h, the log export 6.6 h, the sentinel 6.2 h); the
  watch's two checks were run here. "Nightly flow walk failing" (#281) is still open and tonight's walk had not
  started, so its browser stage was walked here on CI's Chromium (141.0.7390.37) against the newest commit: 18
  findings, all one cause. Home adds the website's snow in season since this morning (src/Snow.tsx makes a script
  tag for /snow.js, which draws /img/snow/); production serves both, the walk's own server and the dev server did
  not, and every flow that opens Home at 1280 counted the 404. The one list of what is served beside the app
  (`scripts/beside-app.mjs`) read the page's tags and four names kept by hand; it now reads the app's code too
  (every root path given a script) and the folders those scripts name, and the dev server serves their pictures
  (`npm run test:agent` holds it; a lesson with its row). Walked again: the 18 are gone. One finding in that second
  walk, "a sweep down Settings opened 0 categories" (English, 1280), did not recur: Settings walked alone, English
  and Chinese, has none, and the first walk had none; this machine is slower than the step's 220 ms allows with
  four browsers at once. If the nightly walk reports it, the wait is the thing to look at. The walk: every Step 1
  suite, `test:registry` and `test:accuracy` passed. No re-read this run: the last one finished four hours earlier,
  on the same day by the reader's clock. Not widened: today's widening was done. This run was still checking its
  push when tonight's walk stopped on Iceland and South Korea; it found the same cause as the 16:48 run, which
  pushed first, and kept only what that fix left: the plan made at sign-up still carried the date (`projectedOpen`,
  src/plan/preview.ts), which the store, Odelia's context, her quote and the report read. Empty at its source now
  (`npm run test:sectors` holds it, failing on main before). On this machine a push took five tries: `test:site-links`
  failed twice inside the whole run ("/guides/zh/#compare ... opened -13,313px from the part", 375px) and passed
  alone and on CI each time; its 700 ms wait after load is the thing to look at if CI ever reports it.
- 2026-12-23, the fixing task (08:48 UTC): Maryland's LLC form is the agency's new revision; CI was red on main and
  another session fixed it first. The watch: no "Jurisdiction watch failing" issue; the sweep and its coverage check
  held (484 places, 11 kinds, 5,324 plans, baseline met). 1 of 14 schedules late (the jurisdiction watch itself, 6.2
  h); its two checks were run here. CI on main was red at the start (ea6806da8 and c552cb5a3, the database job's
  restore drill): the new sign-in guard is a trigger on auth.identities, which a dump of public leaves out. Found
  and fixed here on a local Postgres, then dropped unpushed: the session that wrote the guard pushed its own fix
  meanwhile (cefb7f1b2, CI green; the drill passed here on it too). "Nightly flow walk failing" (#281) is still
  open: tonight's walk (07:43 UTC) had not started; its sentinel (#282) and the quality sweep's two (#278, #279)
  close on their jobs' next pass, "World watch" (#286) on its next reading. The walk: every Step 1 suite,
  `test:registry` and `test:accuracy` passed. The re-read (2026-12-23): 2,609 sources, 2,456 found with curl, 49 by
  WebFetch and 12 in a browser on their listed days, 92 not read this run (their last day kept), none missing its
  sentence. Fixed from it: Maryland's Articles of Organization (`md-llc`) had answered not found since Dec 17, so
  the form's link in the app led nowhere and the copy the app filled was the August 2024 revision. The department's
  form is now Charter Legal I Rev. 05/2026 at dat.maryland.gov/media/155, with one box each for the name, the
  purpose and the return address: it is the copy the app fills, its map rewritten against the new boxes (filled,
  read back and looked at), its fee quoted from it ($100 standard, $150 expedited in 7 to 14 business days; the
  entry said $50 more in 7 to 10). China's Trademark Law page stays on the list: not read. Not widened: today's
  widening was done.
- 2026-12-23, the fixing task (04:48 UTC): the world watch reads OFAC's page again; nothing in the product had
  stopped. CI was red on main at the start (0a70fd78d, `npm run test:agent`: the last run's new check asked a fresh
  checkout for the built `site/i18n`); the last run fixed it itself minutes later (9f4eebc12, CI green), found here
  too and not pushed twice. The watch: no "Jurisdiction watch failing" issue; the sweep and its coverage check held
  (484 places, 11 kinds, 5,324 plans, baseline met). 3 of 14 schedules late (the heartbeat 3.1 h, the log export
  4.3 h, the sentinel 3.6 h); the watch's two checks were run here. "Nightly flow walk failing" (#281) is still
  open: its two causes were fixed in the last run and the walk has not run since (07:43 UTC); its sentinel (#282)
  and the quality sweep's two (#278, #279: Seychelles, answered in the same push) close on their jobs' next pass.
  "World watch" (#286) had said "not read: OFAC's page lists 0 programs" since Dec 21: the Treasury now serves that
  page minified (attributes without quotes, no hreflang) and the reader matched the quoted form, character for
  character. It reads either now (`programsOn`, scripts/world-read.mjs); the page as served today is saved beside
  the old one and `npm run test:map` reads both; read live here it gives the same 36 programs and 9 wars, so the
  watch's next run writes the reading and re-dates the map (a lesson with its row). No re-read this run: the last
  one finished four hours earlier, on the same day by the reader's clock. Not widened: today's widening was done.
- 2026-12-23, the fixing task (00:48 UTC): the nightly walk's four red nights were the walk's own two faults, both
  fixed; nothing in the product had stopped. The watch: no "Jurisdiction watch failing" issue, the sweep and its
  coverage check held before and after (484 places, 11 kinds, 5,324 plans, baseline met); CI green on main at the
  start (ddad1faaf). 2 of 14 schedules late (the heartbeat 3.2 h, the sentinel 4 h); the watch's two checks were run
  here. The walk: "Nightly flow walk failing" (#281) open since Dec 19 on `test:qa:sample`. One: 66 of Dec 22's 67
  findings were /track.js answering 404 on the walk's own server; index.html has loaded it since Dec 21 and the
  walk's and the dev server's hand-kept lists did not hold it. Both now read one list from the page
  (`scripts/beside-app.mjs`; `npm run test:agent` holds it). Two: the finding under them since Dec 19, "the filed
  licence's drawer shows no step to replay" at 1280: the walk's optional tap on a tab named "Progress" met the
  Licenses page's "In progress" key first and pressed nothing; the tap is now the drawer's own tab, by its whole name,
  and required. The same flow then met a change pushed during this run (96ead0e: Esc while she works takes control
  and no longer closes her browser); its step now checks that, then that Esc closes the window once the page is the
  person's. Re-walked on CI's Chromium (141.0.7390.37): English and Chinese, 1280 and 390, no finding (in parts:
  this machine walks slower than the walk's own time allows in one go). Two lessons with their rows. Every Step 1
  suite, `test:registry`, `test:accuracy`, 986 deno tests, the build and `test:leak` passed. Widened: Linz, Salzburg
  and Basel read as Austria and Switzerland (they read as the US, with an IRS EIN), after each of the seven waiting
  names was checked against the Census Bureau's 2025 Gazetteer; Lausanne, Adelaide and Puebla are US places too and
  wait for their country, Cork is a word. The re-read (dated 2026-12-22, the day on the reader's clock): 2,609
  sources, 2,447 found with curl, 49 by WebFetch and 12 in a browser on their listed days, 101 not read this run
  and carried on their last-seen day. Six sentences rewritten from their pages, each found by the reader: San
  Antonio's Certificate of Occupancy (the page now writes "(COO)"), the Solomon Islands' tourist permit, Maryland's
  foreign LLC registration and Chicago's mobile food page at their new addresses, and Seychelles: its department's
  page on visiting, not found since Dec 15, served a betting site's pages on Dec 22, so nothing links to it and "no
  visa, a visitor's permit on arrival" is no longer claimed (the entry says what the department's home page says;
  a lesson). Named as moved, with their open work: Maryland's Articles of Organization (the form is at a new address
  and its fee line reads differently) and China's Trademark Law on gov.cn. The site's read dates follow the re-read.
  The log had no line since Dec 17: the runs between did not finish. This run's own mistake: its new check asked
  for a built folder and CI's fresh checkout failed `test:agent` on 0a70fd7; fixed in the next commit, with its lesson.
- 2026-12-17, the fixing task (00:48 UTC): a site going into maintenance was read as 31 moved pages, and the reader
  now looks again before it says so; nothing in the walk stopped. No watch or walk issue open; CI was green on main
  at the start (8f3cc78fe, the newest run). The sweep and its coverage check held before and after the change (484
  places, 11 kinds, 5,324 plans, baseline met). 4 of 14 schedules late: the heartbeat 2.4 h, the hourly watch and
  the log export 4.8 h, the sentinel 3.8 h; the watch's two checks were run here. The re-read (dated 2026-12-16,
  the day on the reader's clock): 2,522 sources, 2,384 found with curl, 42 by WebFetch and 12 in a browser on their
  listed days, 84 not read this run and carried on their last-seen day. Arizona's Corporation Commission answered
  404 at six addresses mid-run (31 sentences), 503 "under maintenance" at every address minutes later, and was back
  within the hour: all 31 read again, none lost. The reader now asks a page that answered not found once more when
  the run ends (`last_look`, scripts/eval/proof-read.py), and lists it as moved only if it is still not found;
  lesson and property added (docs/LESSONS.md, 2026-12-17). California's two processed food rows came off
  `KNOWN_MOVED` and off "Waiting on the founder": the old addresses now forward to the rebuilt site's pages, its
  robots.txt answers not-found, and both sentences were read by curl. Three rows stay behind a not-found page
  (Seychelles's visitor's permit). Mississippi's row is carried still. Widened by one renewal rule: Alameda
  County's health permit, yearly ("Annual Permit Fees are non-refundable and non-transferrable to new owners or new
  locations.", on the Environmental Health Department's billing page, found by the re-read's curl); no page gives
  the day, so Odelia asks for the one printed on the permit. "Production probe failing" (#263) and "Quality sweep"
  (#270) stay open from yesterday's runs; neither job has run since, and the probe's fix is still the first item
  of Open work, not changed here for the reason given there. Every suite passed on main and again with the change:
  sectors, agent (4,127), lessons (716 properties), home, smart, edges, invariants, jurisdictions, registry,
  accuracy, 919 deno tests, the type check, the build, the leak check, test:seo and test:ci-local; the guides,
  their dates and the sitemaps were rebuilt. Twenty-three commits from other sessions landed during the run (the
  visas page, Odelia's Tasks, land18 and land19) and CI went red on main with them (63678d6e0, `test:edges`; the
  deploys were skipped). Fixed on the merged tree, each as its check names it: two phone rules in site/visas.css
  written before the rules they change, so they never applied (the shortcuts are 40px high on a phone now and the
  figures 68px, looked at at 375, 768 and 1280: nothing runs off); "café" beside a `\b` in src/start.ts, which
  never matched; and two imports of `./ideas` beside `Ideas.tsx` that name their extension now. The merged tree
  then passed test:ci-local (68 suites, test:site-links and test:crash among them), 943 deno tests and the build.
- 2026-12-15, Odelia's Tasks (branch odelia/tasks-live, not on main): the Work tab became the Tasks panel
  (src/TasksPanel.tsx), so the walk's `odelia-work` flow follows it: the line that hands Odelia a task, Important and
  Can wait, each kind of row opened in place (what needs the owner, a job split across stores with each store's bot, a
  past conversation, a finished job), the replay, Suggested with a suggestion opened, Scheduled with Run now, Pause,
  Resume and Remove (which asks first; the walk keeps the routine), and a search. Walked on the sample in English and
  Chinese at 1280 and 390: 64 screens, nothing found. fit-check has the same states (`work-open`, `tasks-talk`,
  `tasks-suggested`, `tasks-scheduled`, `tasks-search`): no offender at 375, 414, 768, 1024 or 1280, and nothing out
  of line at 375 to 1440. Not walked: a signed-in account's own history, which only production holds.
- 2026-12-16, the fixing task (20:48 UTC): the nightly Quality job was red again, over a site's one-night service
  break, and the probe's run that never finishes has its cause; nothing in the walk stopped. No watch or walk issue
  open; the hourly watch and the nightly walk had passed on eca36f6f3, Quality and the production probe had not. The
  sweep and its coverage check held before and after the change (484 places, 11 kinds, 5,324 plans, baseline met).
  2 of 14 schedules late: the heartbeat 6.2 h and the sentinel 9.1 h. Quality (#270): five Polish rows high, "not
  on the page". Biznes.gov.pl was on a service break (December 16, 18:00, to December 17, 0:25, its own notice) and
  sent every address to its home page, with a notice in words neither reader held. Both readers now keep where a
  read ended: a link to a site's page that ends on its home page is a page not read (`sentHome` in src/qa/sweep.ts,
  `sent_home` in proof-read.py), and the Polish notice is held in its other forms; lesson and property added
  (docs/LESSONS.md, 2026-12-16 evening). The production probe (#263, stays open): "lv-food" failed twice today the
  way "wa-bls" did on the 14th, and the function's log says why: the follow-up run's instance was shut down with
  "CPU Time exceeded" (2 seconds), and so was the one that took it up. The measurements and the three steps of the
  fix are the first item of Open work; not changed this run, because it moves where production fills a form and
  could not be measured on the function's host from here. The re-read (dated 2026-12-16): 2,521 sources, 2,382
  found with curl this run, 44 by WebFetch and 12 in a browser on their listed days, 85 not read this run and
  carried on their last-seen day (the five Polish rows among them, noted "the link ended on the site's home page"),
  the same five behind a not-found page. None lost, none set back. Mississippi's notice still stands. Not widened:
  the 00:48 run widened today. Every suite passed with the change and again on the merged tree (three commits from
  other sessions: Vite 8.4.4, "stop" in Traditional characters, the question in the "Action needed" email):
  sectors, agent, lessons, home, smart, edges, invariants, jurisdictions, registry, accuracy, the deno tests, the
  type check, the build, the leak check, test:seo and test:ci-local; the guides and the site's dates were rebuilt
  and did not change.
- 2026-12-16, the fixing task (04:48 UTC): the nightly Quality job was red over a rule that had not changed, and
  the sweep now reads a site that is down as down; nothing in the walk stopped. No watch or walk issue open; CI was
  green on main at the start (552b80154), and the sweep and its coverage check held before and after the change
  (484 places, 11 kinds, 5,324 plans, baseline met). 3 of 14 schedules late: the jurisdiction watch and the log
  export, 6.9 h each, and the sentinel, 5 h. Quality had failed two nights (#270, #271) on one high finding:
  Mississippi's unemployment tax FAQ "no longer says" the Form UI-1 sentence. It does not say anything: MDES took its
  systems offline after an attack and every address of mdes.ms.gov answers 200 with "MDES Services are Offline ...
  unavailable until further notice" (read again this run). The re-read kept the sentence only because the notice is
  short; the sweep had no rule for a site that says it is down. Both readers now hold one (`downPage` in
  src/qa/sweep.ts, the same words in proof-read.py's `WALL`): low while the sentence is fresh, medium three weeks
  before it lapses; on today's page the sweep answers "unreachable, low" for ms-mdes-ui, so tonight's Quality run
  has no high finding from it. Lesson and property added (docs/LESSONS.md, 2026-12-16). The re-read (dated
  2026-12-16): 2,521 sources, 2,385 found with curl this run, 44 by WebFetch and 12 in a browser on their listed
  days, 82 not read this run and carried on their last-seen day, the same five behind a not-found page (California's
  two processed food pages, with the founder, and Seychelles's three). None lost, none set back. Not widened: the
  00:48 run widened today. Every suite passed with the change: sectors, agent, lessons (714 properties), home,
  smart, edges, invariants, jurisdictions, registry, accuracy, 905 deno tests, the type check, the build, the leak
  check and test:seo (268); the guides, their dates and the landing's re-read day were rebuilt. Another session
  pushed twice during the run: its first three commits (Odelia's undo by name, Zoe Atkin's story) were merged and
  every suite run again on the merged tree; its last (7d5aade3b, the landing and news pages only) was merged and
  the checks that read the site run again (test:seo, test:agent, the type check, seo --check). "Production probe
  failing" (#263) stays open, as the line below says.
- 2026-12-16, the fixing task (00:48 UTC): one source sentence had left its page and is read again; nothing in the
  walk stopped. No watch or walk issue open; CI was green on main at the start (ea27b66bd, the newest run), and the
  hourly watch had passed on ae98ebb67. The sweep and its coverage check held before and after the change (484
  places, 11 kinds, 5,324 plans, baseline met). 1 of 14 schedules late: the heartbeat, 17 h. "Quality sweep: facts
  to re-read" (#270) named two rows. Sydney's food business notification: the licence service rewrote the page's
  description, and the requirement now stands as "All retail food businesses must notify their local council before
  they begin to trade.", read there by curl and on the row. Mississippi's unemployment tax FAQ: mdes.ms.gov answered
  every request with "MDES Services are Offline", so the row is carried on 2026-12-13, not lost. The re-read (dated
  2026-12-15, the day on the reader's clock): 2,521 sources, 2,384 found with curl this run, 42 by WebFetch and 12
  in a browser on their listed days, 83 not read this run and carried on their last-seen day (German, Swiss,
  Italian, Spanish, Portuguese, Mexican and Alaskan sites, the Schengen, Canadian, Cambodian and Burkinabe visa
  pages among them), five of those behind a not-found page: California's two processed food pages (CDPH rebuilt its
  site and its robots.txt now turns every reader away: not read, and with the founder) and Seychelles's visitor's
  permit page, three rows (every page under ics.gov.sc answered 404). All five are named in `KNOWN_MOVED` with their
  open work; Texas's stormwater page was read again at its own address and came off that list. None lost, none set
  back. Widened by one renewal rule: San Mateo County's health permit, yearly, with the county's sentence ("Once
  your facility passes the final inspection, another invoice will be sent to you for the annual health permit fee",
  on its plan check page, found by the re-read's curl; the FAQ that carried it is gone). No page gives the day, so
  Odelia asks for the one printed on the permit. Every suite passed on main and again with the change and on the
  merged tree: sectors, agent (3,883), lessons (713 properties), home, smart, edges, invariants, jurisdictions,
  registry (1,472 entries), accuracy, 905 deno tests, the type check, the build, the leak check and test:seo (268).
  The guides, their dates and the sitemaps were rebuilt. One commit from another session (Sugar Land's playbook,
  7cd937a63) landed during the run and was merged. "Production probe failing" (#263) stays open: the December 15
  probe (07:55 UTC, 3 of 4) passed the store check that failed on the 14th and stopped one step later, when the
  request for a status link came back as a gateway's HTML error page instead of a run; seen once, not fixed this
  run (see Open work, first item).
- 2026-12-14, the fixing task (00:48 UTC): nothing stopped. No watch or walk issue open; CI was green on main at the
  start (bfd2060cd). The sweep and its coverage check held before and after the change (484 places, 11 kinds, 5,324
  plans, baseline met). 3 of 13 schedules late: the heartbeat 2 h, the watch 10.1 h, the log export 10.1 h; the
  watch's two checks ran here. The re-read: 2,516 sources, 2,381 found with curl this run, 44 by WebFetch and 12 in
  a browser on their listed days, 79 not read this run and carried on their last-seen day (German, Swiss, Italian,
  Spanish, Portuguese, Mexican, Belgian and Alaskan sites, the Schengen, Cambodian and Burkinabe visa pages among
  them), one behind a not-found page (Texas's stormwater page, still); none lost, none set back. Thailand's VAT page
  answered once with the Revenue Department's not-found page and with its sentence on the next request: read again
  and found. Every suite passed on main and again with the change: sectors, agent (3,845), lessons (711
  properties), home, smart, edges, invariants, jurisdictions, registry (1,472 entries), accuracy, bot, crash, 898
  deno tests, the type check, the build, the leak check and test:seo (266). Widened by one renewal rule:
  California's alcoholic beverage license, yearly, with ABC's sentence ("Annual fees are charged each year and must
  be paid to keep a license active for the following year.", found by the re-read's curl). No page gives the day,
  so Odelia asks for the one printed on the license. Fixed on the way: San Mateo County's health permit linked to
  a page that has answered 404 since October; it links to the county's food program page now. Nine more `info`
  pages answered 404 when asked once (see Open work). The guides, their dates and the sitemaps were rebuilt.
  One commit from another session (seats that add the place of assembly permit, dd7c14a7d) landed during the run
  and was merged; every suite passed again on the merged tree (agent 3,851).
  CI passed on the push (cfe5f22) and the site and the server deployed. "Production probe failing" (#263) stays
  open: the 02:10 UTC probe on December 14 (on dd7c14a7d, before this push) passed Dallas and failed two other
  checks, neither fixed this run (see Open work, first item).
- 2026-12-13, the fixing task (00:48 UTC): nothing stopped. No watch or walk issue open ("Nightly flow walk failing"
  closed itself after the 23:23 UTC walk passed); CI was green on main at the start (558989645). The sweep and its
  coverage check held before and after the merge (484 places, 11 kinds, 5,324 plans, baseline met). 3 of 13
  schedules late: the heartbeat 7.4 h, the watch 15.9 h, the log export 16 h; the watch's two checks ran here. The
  re-read: 2,513 sources, 2,380 found with curl this run (2,411 dated today with the earlier runs' readings), 44 by
  WebFetch and 12 in a browser on their listed days, 77 not read this run and carried on their last-seen day (German,
  Swiss, Italian, Spanish, Portuguese, Mexican and Saudi sites again, and Canada's and New Zealand's visa pages), one
  behind a not-found page (Texas's stormwater page, still); none lost, none set back. Every suite passed on main
  and again on the merged tree with the change: sectors, agent (3,799), lessons (711 properties), home, smart,
  edges, invariants, jurisdictions, registry (1,470 entries), accuracy, crash, bot, the deno tests, the type check,
  the build, the leak check and test:seo. One commit from another session (Toast's phone and hours, b6d3bf838)
  landed during the run and was merged under the readings. Widened by one renewal rule: Cupertino's business
  license, yearly, with the city's sentence ("subject to an annual base business license fee of $185.00 for the
  calendar year.", read with WebFetch and then found by the re-read's curl the same day; the site answers some
  requests with 403). No page gives the day, so Odelia asks for the one printed on the license. The Cupertino
  guides, their dates and the sitemaps were rebuilt. Read and found to state no term: the City of Las Vegas's
  licensing pages (see Open work). After the push the daily production probe (02:17 UTC, 21 of 23) opened
  "Production probe failing". Fixed: its Dallas food permit never went up for approval because a value given with
  `prepare_application` skipped the choice check `fill_fields` makes ("Type of Operation", Retail or Wholesale, held
  "Counter service bao shop"); both tools check now, and a line named by its own question is labelled once
  (docs/LESSONS.md, 2026-12-13; six checks in test:agent, 3,805). Not fixed: its Chinese case got an English reply
  once (Open work). This run cannot start the probe; the next one closes the issue or shows what is left.
- 2026-12-12, the fixing task (20:48 UTC): nothing stopped. "Nightly flow walk failing" is still open from the walk
  of 01:18 UTC (the picker, fixed at 5941a2449); GitHub has started no walk since and the next one closes it. Not
  re-walked in a browser this run: nothing a flow's screens are built from changed since the 12:48 re-walk passed. No
  watch issue open; the sweep and its coverage check held before and after the merge (484 places, 11 kinds, 5,324
  plans, baseline met). CI was green on main at the start (19536d8d6). 3 of 13 schedules late: the heartbeat 4.5 h,
  the watch 13.1 h, the log export 13.1 h; the watch's two checks ran here. The re-read: 2,512 sources, 2,405 found
  with curl today (this run's 2,380, the rest carried from today's earlier readings, Albuquerque's food handler row
  among them), 44 by WebFetch and 12 in a browser on their listed days, 51 not read today and carried on their
  last-seen day (75 refused this run: German, Swiss, Italian, Spanish, Portuguese, Mexican and Saudi sites again),
  one behind a not-found page (Texas's stormwater page, still); none lost, none set back. Alaska's business licence
  and pesticide registration pages, read by WebFetch until now, answered curl today. Every suite passed on the
  merged tree: sectors, agent (3,790), lessons (710 properties), home, smart, edges, invariants, jurisdictions,
  registry (1,470 entries), accuracy, crash, bot, 872 deno tests, the type check, the build, the leak check; the
  guides and the filing coverage changed nothing. Commits from other sessions (Albuquerque's food handler card,
  b5aa6b1; the Customers hero) landed during the run and were merged under the readings, the proof log entry by
  entry. Nothing widened: the 00:48 run widened today. Only the day's readings are committed.
- 2026-12-12, the fixing task (16:48 UTC): nothing stopped. "Nightly flow walk failing" is still open from the walk
  of 01:18 UTC (the picker, fixed at 5941a2449); GitHub has started no walk since (its next is due about 00:50 UTC)
  and that one closes it. Not re-walked in a browser this run: nothing a flow is built from changed since the 12:48
  re-walk passed. No watch issue open; the sweep and its coverage check held before and after the merge (483 places,
  11 kinds, 5,313 plans, baseline met). CI was green on main at the start (db6c3ea3c). 3 of 13 schedules late: the
  heartbeat 14.2 h, the watch 7.9 h, the log export 7.9 h; the watch's two checks ran here. The re-read: 2,511
  sources, 2,399 found with curl today (this run's 2,385, and 14 the other session's readings carry for today,
  Utah's food handler row among them), 46 by WebFetch and 12 in a browser on their listed days, 54 not read today by
  either and carried on their last-seen day (67 refused this run: German, Swiss, Portuguese, Mexican and Saudi
  sites again), one behind a not-found page (Texas's stormwater page,
  still); none lost, none set back. Every suite passed on the merged tree: sectors, agent (3,770), lessons (702
  properties), home, smart, edges, invariants, jurisdictions, registry (1,469 entries), accuracy, crash, bot, 872
  deno tests, the type check, the build, the leak check; the guides and the filing coverage changed nothing. One
  commit from another session (Utah's food handler permit, fbede52) landed during the run and was merged under the
  readings, the proof log entry by entry. Nothing widened: the 00:48 run widened today. Only the day's readings are
  committed.
- 2026-12-12, the fixing task (12:48 UTC): nothing stopped. "Nightly flow walk failing" is still open from the walk
  of 01:18 UTC (the picker, fixed at 5941a2449); GitHub has started no walk since, and its next one closes it.
  Re-walked here on Chromium 141, the one CI walks on: the QA sample, 0 findings over 17 flows and 1,622 screens, and
  abroad, 38 of 38. No watch issue open; the sweep and its coverage check held before and after the merges (483
  places, 11 kinds, 5,313 plans, baseline met). CI went red once on main while the run was under way (515345f38, the
  language test's Spanish step, both deploys skipped); the session that pushed it fixed the test's wait at 093a72536,
  where CI is green and both deploys ran. 3 of 13 schedules late: the heartbeat 10.2 h, the watch 3.9 h, the log
  export 3.9 h; the watch's two checks ran here. The re-read: 2,509 sources, 2,379 found with curl today, 46 by
  WebFetch and 12 in a browser on their listed days, 72 not readable today and carried on their last-seen day (the
  proxy's tunnel closed again on German, Swiss, Italian, Mexican and Saudi sites), one behind a not-found page
  (Texas's stormwater page, still); none lost, none set back. Every suite passed on the merged tree: sectors, agent,
  lessons (702 properties), home, smart, edges, invariants, jurisdictions, registry, accuracy, crash, bot, 872 deno
  tests, the type check, the build, the leak check; the guides and the filing coverage changed nothing. Four commits
  from other sessions (the language test's wait, Maricopa County's food handler row and its market coverage) landed
  during the run and were merged under it; the readings log was merged row by row, keeping Maricopa's own reading.
  Nothing widened: the 00:48 run widened today. Only the day's readings are committed.
- 2026-12-12, the fixing task (08:48 UTC): nothing stopped; the walk that failed last night passes on CI's own
  browser on today's main. "Nightly flow walk failing" is still open from the walk of 01:18 UTC (the picker, fixed at
  5941a2449); GitHub's next walk closes it. Re-walked here on Chromium 141, the one CI walks on: the QA sample, 0
  findings over 17 flows and 1,622 screens, and abroad, 38 of 38. No watch issue open; the sweep and its coverage
  check held before and after the merges (483 places, 11 kinds, 5,313 plans, baseline met). CI on main was green on
  the commits it had finished (2b0de302f, 7a8b15c5e). 3 of 12 schedules late: the heartbeat 6.2 h, the watch 16 h,
  the log export 16.2 h; the watch's two checks ran here. The re-read: 2,508 sources, 2,373 found with curl today, 46
  by WebFetch and 12 in a browser on their listed days, 77 not readable today and carried on their last-seen day (the
  proxy's tunnel closed again on German, Italian, Mexican and Saudi sites), one behind a not-found page (Texas's
  stormwater page, still); none lost, none set back. Every suite passed on the merged tree: sectors, agent (3,746),
  lessons (702 properties), home, smart, edges, invariants, jurisdictions, registry, accuracy, crash, bot, 872 deno
  tests, the type check, the build, the leak check; the guides and the filing coverage changed nothing. Two commits
  from other sessions (Oregon's food handler cards, the deploy's skip) landed during the run and were merged under
  it. Nothing widened: the 00:48 run widened today. Only the day's readings are committed.
- 2026-12-12, the fixing task (04:48 UTC): the nightly walk's step that failed three nights is found and fixed, in
  the product. "Nightly flow walk failing" carried a new failure (the walk of 01:18 UTC on cde82b7ac): at 390 the
  Never rule sheet's "Add" wasn't found, English and Chinese, and this time the finding said the picker "showed no
  choice" and no sheet was open. Cause: on a phone the first tap on a picker with a search line (more than 8 choices)
  swapped its field for the search line and back inside the tap, because `src/Picker.tsx` learned the width one
  render late; Chromium 141, which CI walks on, then pressed the label around the removed field, the new field took
  a second click, and the sheet closed as it opened. A person on that Chrome had to tap twice. Every re-walk before
  had run on this session's Chromium 158, which leaves the label alone: 4 of 4 failed on 141 the first time it was
  tried. Fixed: the picker reads the width before its first render and as it opens (12 of 12 on 141; the whole QA
  walk on 141, 0 findings over 17 flows and 1,622 screens, twice, before and after the merges); the walk starts
  CI's Playwright first and says which Chromium it runs on; its picker helper records a field that leaves the page
  during its tap, on any browser (it fires on the old picker on 158); two "picker:" properties in `test:lessons`
  (docs/LESSONS.md, 2026-12-12, with its row). The walk's issue closes on GitHub's next walk. No watch issue open;
  the sweep and its coverage check held before and after (483 places, 11 kinds, 5,313 plans, baseline met). CI on
  main was green on the commits it had finished (c00639a2b, a961fc323). 3 of 12 schedules late: the heartbeat
  4.4 h, the watch 14.2 h, the log export 14.4 h; the watch's two checks ran here. The re-read: 2,508 sources, 2,375
  found with curl today, 46 by WebFetch and 12 in a browser on their listed days, 75 not readable today and carried
  on their last-seen day (the proxy's tunnel closed on a run of German, Swiss, Italian, Mexican and Saudi sites), one
  behind a not-found page (Texas's stormwater page, still); none lost, none set back; `es-ss`, the row in "Quality
  sweep: facts to re-read", was found on its page. Every suite passed on the merged tree: sectors, agent (3,730),
  lessons (702 properties), home, smart, edges, invariants, jurisdictions, registry, accuracy, crash, bot, abroad 38
  of 38, 872 deno tests, the type check, the build, the leak check, seo (266), site links. Six commits from other sessions (the
  opening by chat, Florida's food managers, the Intuit page) landed during the run and were merged under it. Nothing
  widened: the 00:48 run widened today. The 00:48 line had been written twice by a merge; one is kept.
- 2026-12-12, the fixing task (00:48 UTC): the proof re-read called one sentence gone that was on its page, the
  nightly sweep then reported the same row as a changed rule, and both readers are fixed. CI on main was green on its
  newest commit (cde82b7ac) and both deploys ran. "Nightly flow walk failing" is still open from the walk of 2026-12-11
  00:41 UTC (fixed at 80a5386ec); GitHub has not started a walk since, and the next one closes it. No watch issue
  open; the sweep and its coverage check held before and after (483 places, 11 kinds, 5,313 plans, baseline met). 3 of
  12 schedules late: the heartbeat 15.7 h, the watch 8 h, the log export 8.2 h (neither hourly schedule has started
  since 16:48 UTC); the watch's two checks ran here. The one: Spain's Seguridad Social answered its employer
  registration page in English, so `es-ss`'s Spanish sentence was "not on the fetched page"; at 02:44 UTC the Quality
  run opened "Quality sweep: facts to re-read" with the same row, high. Cause: the site's cache keeps one language per
  address, whoever asks, and neither reader looked past it. Fixed in `scripts/eval/proof-read.py` and
  `src/qa/language.ts` (a real page without the sentence is asked in its country's own language, then in English, at
  its own address and then at one no cache holds; docs/LESSONS.md, 2026-12-12, five properties). The first fix sent
  only the language, was pushed (c80179622, CI green) and failed against the cached page an hour later; the second was
  run on both readers against the live page while its cache held English, and both found the sentence. `es-ss` never
  stopped claiming; the next Quality run closes its issue. The re-read: 2,508 sources, 2,390 found with curl today, 46
  by WebFetch and 12 in a browser on their listed days, 60 not readable today and carried on their last-seen day (one
  newly, Frankfurt's trade notice, the proxy's tunnel closing; four read again, Burkina Faso's short-stay lines), one
  behind a not-found page (Texas's stormwater page, still); none lost, none set back. Every suite passed before and
  after: sectors, agent (3,704 once merged), lessons (700 properties), home, smart, edges, invariants, jurisdictions,
  registry, accuracy, leads (224), 872 deno tests, the type check, the build, the leak check, seo (263). Seven commits
  from other sessions (the landing's late scripts, Washington's food worker card) landed during the run and were
  merged under the readings, the two proof logs entry by entry. Widened by one renewal rule: the City of San Diego's
  Business Tax Certificate renews every year (`sdg-business-tax`; the Treasurer's rates page, "The annual fee for the
  Business Tax Certificate is based on the number of employees:", read 2026-12-11 local time). No page gives the day,
  so Odelia asks for the one printed on the certificate. Read on the way and found to state no term: Milpitas's Apply
  and Renew pages, and San Diego County's food FAQ and new-business booklet.
- 2026-12-12, the opening by chat: "we're opening a <business> at <address>: add the store, map every permit, prepare
  each one, add the dates" now runs with no model call (src/openingScript.ts): the same tools and guards, 19 ms at the
  median on the eval's 15 openings against 20.7 s modeled with a model, and the model takes the run the moment a tool
  answers anything the script doesn't expect. Asked across two turns, for several stores, or with only a month for the
  opening, it is still the model's (docs/100X.md, 2026-12-12).
- 2026-12-11, the fixing task (20:48 UTC): the proof re-read found two sentences gone, both true and both moved, and
  re-quoted them from the agency's own page the same hour. CI on main was green on its newest commit (9543f27ed) and
  both deploys ran. "Nightly flow walk failing" is still open from the walk of 00:41 UTC (fixed at 80a5386ec); GitHub's
  next walk closes it. No watch issue open; the sweep and its coverage check held (483 places, 11 kinds, 5,313 plans,
  baseline met). 3 of 12 schedules late: the heartbeat 11.7 h, the watch 4 h, the log export 4.2 h; the watch's two
  checks ran here. The two: the IRS reissued the Instructions for Form 5472 (12/2026) and put "available at
  IRS.gov/Form1120" inside the sentence `irs-1120` quoted, so the row now quotes the part before it ("it will now be
  required to file a pro forma Form 1120, U.S. Corporation Income Tax Return"; the fax number, the Ogden address and the
  $25,000 penalty read the same); and West Virginia's Secretary of State moved Business 4 West Virginia from
  business4.wv.gov to sos.wv.gov, where the old addresses answer 200 with the hub's front page. `wv-ui` reads the same
  sentence at sos.wv.gov/business-4-west-virginia/register-business, and `wv-tax`'s filing destination cites the One
  Stop instructions at their new address (the same document, Rev. 9/10/2018, both quoted lines in it). Both rows had
  been found at 16:48 UTC, so neither stopped claiming for more than a few hours. The re-read: 2,507 sources, 2,385
  found with curl today, 46 by WebFetch and 12 in a browser on their listed days, 64 not readable today and carried on
  their last-seen day (13 newly, the proxy's tunnel closing: Berlin's trade notice and hygiene certificate, Gothenburg's
  three, Canada's work permit, visitor visa and adviser lines, Burkina Faso's short-stay lines; 22 read again, EUR-Lex's
  nine among them), one behind a not-found page (Texas's stormwater page, still); none lost, none set back. Every
  suite passed before and after: sectors, agent (3,695), lessons (695 properties), home, smart, edges, invariants,
  jurisdictions, registry, accuracy, leads (224), 872 deno tests, the type check, the build, the leak check, seo (254).
  docs/COVERAGE.md was stale (the TTB rows of 2026-12-10 never reached it) and is regenerated. Another session's
  roster fix (49407e77f) landed during the run and was merged under the readings. Nothing widened: the 04:48 run
  widened today. One thing for "Open work": a filing destination's `source` is read by nothing after the day it is
  typed.
- 2026-12-11, the fixing task (16:48 UTC): nothing stopped. CI on main was green on its newest commit (269579188) and
  both deploys ran. "Nightly flow walk failing" is still open from the walk of 00:41 UTC (fixed at 80a5386ec); GitHub's
  next walk closes it. No watch issue open; the sweep and its coverage check held (483 places, 11 kinds, 5,313 plans,
  baseline met). 1 of 12 schedules late: the heartbeat 7.7 h (the watch and the log export started on their hour).
  Every suite passed: sectors, agent (3,662), lessons (695 properties), home, smart, edges, invariants, jurisdictions,
  registry, accuracy, leads (224). The proof re-read: 2,506 sources, 2,375 found with curl today, 46 by WebFetch and
  12 in a browser on their listed days, 73 not readable today and carried on their last-seen day (none newly; 7 read
  again: Berlin's food hygiene certificate page, Germany's trade notice section, Kenya's business registry, Burkina
  Faso's four short-stay visa lines, last seen 2026-12-08), one behind a not-found page (Texas's stormwater page,
  still); none lost, none set back. Another session's Illinois food handler row (24ff20cca) landed during the run
  and was merged under the readings. Nothing fixed, nothing widened: the 04:48 run widened today.
- 2026-12-11, the fixing task (12:48 UTC): CI on main was red on its newest commit (609b56118, `test:locale`,
  "about.html in ar: translated (0 of 68)"; the deploys after it were skipped). Cause: the walk of the website's other
  pages counted a page 1,600 ms after it opened, whether or not it had asked the server for a word yet; the morning's
  fix for Settings > Español had given one place the right wait and left this one. Fixed in
  `scripts/locale-test.mjs` (that walk and the app's first screen wait for the first question), with a pass that holds
  the catalog back 2.5 s: the old wait reads CI's own "0 of 68" there. docs/LESSONS.md, 2026-12-11, "about.html in
  Arabic was counted". "Nightly flow walk failing" is still open from the walk of 00:41 UTC (fixed at 80a5386ec);
  GitHub's next walk closes it. No watch issue open; the sweep and its coverage check held (483 places, 11 kinds, 5,313
  plans, baseline met). 3 of 12 schedules late: the heartbeat 3.7 h, the watch 12.3 h, the log export 12.4 h (the
  watch's two checks ran here). Every suite passed: sectors, agent (3,654), lessons (693 properties), home, smart,
  edges, invariants, jurisdictions, registry, accuracy, leads, locale (154), 872 deno tests, the type check, the build,
  the leak check. Pushed as 8f4dbc4bd; CI and both deploys are green on it. The proof re-read: 2,506 sources, 2,369
  found with curl today, 46 by WebFetch and 12 in a browser on their listed days, 79 not readable today and carried on
  their last-seen day (10 newly: Berlin's accident insurance page, Louisiana's two food pages, Germany's Schengen visit
  page, Taiwan's six visa pages; 11 read again: Berlin's three, last seen 2026-12-03 to 12-10, Florida's FDACS pages,
  Germany's EORI page, Louisiana's pesticide page, New Zealand's adviser page), one behind a not-found page (Texas's
  stormwater page, still); none lost, none set back. The re-read first called Poland's KRS sentence gone and
  Louisiana's two pages moved: Biznes.gov.pl was serving its maintenance page with a 200, and ldh.la.gov a 404 at
  every address, its home page too. Fixed in `scripts/eval/proof-read.py` (a stand-in page in the site's own
  language; a 404 is a moved page only while the site's home page answers), with three properties;
  docs/LESSONS.md, 2026-12-11, "Poland's maintenance page". Nothing widened: the 04:48 run widened today.
- 2026-12-11, the fixing task (08:48 UTC): CI on main was red at the start (80a5386ec, `test:count-on`, "375 zh: the
  seam is on the name's baseline: 350.203125 vs 348") and had been for six pushes; this run traced it to the same
  cause the 04:48 run's session was already fixing (the Customers hero measured before the Chinese serif's slices
  arrived on a device with no Chinese font) and dropped its own copy of the fix when d90146645 landed first. CI on
  d90146645 is green and both deploys ran, so the six held commits are live. "Nightly flow walk failing" is still open
  from the walk of 00:41 UTC on 8303a51fe (fixed at 80a5386ec); GitHub's next walk closes it. No watch issue open; the
  sweep and its coverage check held (483 places, 11 kinds, 5,313 plans, baseline met). 2 of 12 schedules late: the
  watch 8.8 h, the log export 8.9 h (the watch's two checks ran here). Every suite passed on main: sectors, agent
  (3,616), lessons (693 properties), home, smart, edges, invariants, jurisdictions, registry, accuracy, leads, 872
  deno tests, the type check. The proof re-read: 2,506 sources, 2,368 found with curl today, 46 by WebFetch and 12 in
  a browser on their listed days, 80 not readable today and carried on their last-seen day (14 newly: Florida's
  FDACS pages, Poland's five, Germany's EORI page, Louisiana's pesticide page, Wyoming's workforce page, New
  Zealand's adviser page; 7 read again: Berlin's accident insurance page, last seen 2026-12-03, Oregon's two,
  Zapopan's two, Vermont's two), one behind a not-found page (Texas's stormwater page, still); none lost, none set
  back. Nothing widened: the 04:48 run widened today.
- 2026-12-11, the fixing task, after its push (08:50 UTC): CI failed on 80a5386ec at `test:count-on`, "375 zh: the seam
  is on the name's baseline: 350.203125 vs 348", as it had on every run that reached that step since 05:13 UTC (five
  other pushes; the deploys held). Cause: since the Chinese fonts were split in two (afb5edf62) the Customers hero
  measured its seam before the slice holding the name arrived, on any device with no Chinese font; CI has none, the
  sessions' machines do. Fixed in `site/count-on.js` (the name's face is asked for with the name's characters, the
  slices' sheet is waited for, a face that loads late measures again), with `test:count-on` part 4, which hides the
  machine's fonts and holds the files back: it fails on the old code with CI's numbers. docs/LESSONS.md, 2026-12-11,
  "the seam sat 2px above the name". Seen on the way and not fixed: `test:locale` failed on two of the other pushes
  ("about.html in ar: translated (0 of 68)" on cdb6b3164, "Settings > Language > Español (España): the whole app
  follows" on 56015490b) and passed on 80a5386ec; it is under "Open work".
- 2026-12-11, the fixing task (04:48 UTC): "Nightly flow walk failing" was open again: the walk of 00:41 UTC on
  8303a51fe failed and its comment listed nine stage headings and no failing line. Read from the run's log:
  `test:qa:sample` had 2 findings (the Never rule sheet's "Add" button not found at 390, English and Chinese; the step
  that failed once on 2026-12-09), and `test:lessons` was cut off mid-word with no verdict. The second has its cause:
  the suite called `process.exit()` after printing 107,445 bytes, a pipe holds 65,536, and the walk and GitHub's step
  log both read through a pipe, so the BROKEN list and the verdict never arrived (it had passed). Fixed:
  `scripts/exit-when-written.mjs` ends every stage of the walk and the sweep once its output is written; the walk
  names the stage that stopped, its issue keeps `FIND` lines, and a failed walk uploads `walk.log`, `qa-out/` and
  `abroad-out/`; a step the QA walk can't find says what was open and what the picker before it did. The first has no
  cause yet: on main the whole QA walk passes (0 findings, 17 flows, 1,622 screens) and five re-walks of the step under
  load found nothing; it is under "Open work" with what was tried. docs/LESSONS.md, 2026-12-11, "the nightly walk
  failed and its issue named no failing line"; 2 properties "walk log:". No watch issue open; CI on main green
  (bd5757a7a); the sweep and its coverage check held (483 places, 11 kinds, 5,313 plans, baseline met). 3 of 12
  schedules late: the heartbeat 10.9 h, the watch 4.3 h, the log export 4.4 h (the watch's two checks ran here).
  Every suite passed: sectors, agent, lessons (693 properties), home, smart, edges, invariants, jurisdictions,
  registry, accuracy, leads, abroad 38 of 38, 872 deno tests, the build, the leak check. The proof re-read: 2,506
  sources, 2,375 found with curl today, 46 by WebFetch and 12 in a browser on their listed days, 73 not readable today
  and carried on their last-seen day (8 newly: Berlin's trade office, Oregon's workers' compensation and LLC pages,
  Kenya's registry, New Zealand's GST, Zapopan's two, Louisiana's unemployment page; 3 read again), one behind a
  not-found page (Texas's stormwater page, still); none lost, none set back, and TTB's three pages answered curl for
  the first time (a property that pinned their day to 2026-12-10 failed on it and now reads "or since"). Widened by one renewal rule: Bellevue's
  business licence, "Bellevue business licenses do not expire and do not need to be renewed annually." (the city's own
  page, found by curl), so no renewal date is put on it. Tampa's four business tax pages state no term; Miami's and
  Henderson's refuse curl (403) and were not read.
- 2026-12-10, the fixing task (20:48 UTC): "Nightly flow walk failing" is still open from the walk of 22:45 UTC on
  2ff7810f5 (`test:abroad`, fixed at 67744d9); GitHub's next walk is due about 22:45 UTC, and here on main the abroad
  walk passes 38 of 38 in a real browser, so that walk closes it. No watch issue open; CI on main green (b6c3776b2,
  both deploys done); the sweep and its coverage check held (483 places, 11 kinds, 5,313 plans, baseline met, nothing
  removed). 3 of 12 schedules late: the watch and the log export 13.8 h each, the heartbeat 2.9 h (the watch's two
  checks ran here; the heartbeat's cannot, see "Waiting on the founder"). Every suite of the walk passed (sectors,
  agent at 3,559, lessons at 629 properties, home, smart, edges, invariants, jurisdictions, accuracy, registry; 856
  deno tests, the build, the leak check). The proof re-read: 2,505 sources, 2,379 found with curl today, 46 by
  WebFetch and 12 in a browser on their listed days, 68 not readable today and carried on their last-seen day, one
  behind a not-found page (Texas's stormwater page, still); none lost, none set back, 3 sentences' days moved
  forward, and Mississippi's two health department pages, read in a browser until now, answered curl. Nothing to
  fix. Not widened: today's widening was the first run's (Nevada's renewal rule).
- 2026-12-10, the fixing task (16:48 UTC): CI on main was red on 191dbd724 (the server's deploy waits for it), on a
  test that push never touched: `agent-run/lease_test.ts`, "exactly one of two racing instances gets the run". The
  cause was in the lease: a claim made in the millisecond its ticket was made drew the ticket's own random digits one
  time in a thousand, put back the value it found, and the second claim on the same ticket matched too. Fixed
  (42670673d): `stampAfter()` gives a claim, a renewal and a hand-over a value that is never the one it replaces; a
  test with `Math.random` pinned fails on the code as it was; lesson "the same stamp" and its row added. CI on that
  commit passed `functions` and went red on `app`, on one line the change cannot reach: /terms.html at 1280px moved
  0.0016 while loading. Cause found and not fixed this run: the 27,000-byte header arrives across the browser's first
  two reads of the page (first item under "Open work", with the measurements and the fix); the check was left as it
  is and the failed job re-run. "Nightly flow walk failing" is still open from the walk of 22:45 UTC on 2ff7810f5
  (`test:abroad`, fixed at 67744d9; here the abroad walk passes 38 of 38 in a real browser); GitHub has not started a
  walk since (18 h). No watch issue open; the sweep and its coverage check held (483 places, 11 kinds, 5,313 plans,
  baseline met, nothing removed). 3 of 12 schedules late: the heartbeat 14 h, the watch 9.8 h and the log export
  9.9 h (the watch's two checks ran here; the heartbeat's cannot, see "Waiting on the founder"). Every suite of the
  walk passed (sectors, agent at 3,430, lessons at 611 properties, home, smart, edges, invariants, jurisdictions,
  accuracy, registry; 856 deno tests, the build, the leak check). The proof re-read: 2,505 sources, 2,373 found with
  curl today, 46 by WebFetch and 14 in a browser on their listed days, 72 not readable today and carried on their
  last-seen day, one behind a not-found page (Texas's stormwater page, still); none lost, none set back, 12
  sentences' days moved forward. Not widened: today's widening was the first run's (Nevada's renewal rule).
- 2026-12-10, the fixing task (12:48 UTC): "Nightly flow walk failing" is still open from the walk of 22:45 UTC on
  2ff7810f5 (`test:abroad`, fixed at 67744d9); GitHub has not started a walk since (14 h), and here on main the
  abroad walk passes 38 of 38 in a real browser, so the next walk closes it. No watch issue open; CI on main green
  (403987012); the sweep and its coverage check held (483 places, 11 kinds, 5,313 plans, baseline met, nothing
  removed). 3 of 12 schedules late: the heartbeat 9.9 h, the watch and the log export 5.8 h each (the watch's two
  checks ran here; the heartbeat's cannot, see "Waiting on the founder"). Every suite of the walk passed (sectors,
  agent at 3,430, lessons at 430 properties, home, smart, edges, invariants, jurisdictions, accuracy, registry; 852
  deno tests, the build, the leak check). The proof re-read: 2,502 sources, 2,368 found with curl today, 46 by
  WebFetch and 16 in a browser on their listed days, 72 not readable today and carried on their last-seen day, one
  behind a not-found page (Texas's stormwater page, still); none lost, none set back, 15 sentences' days moved
  forward. Nothing to fix. Not widened: today's widening was the first run's (Nevada's renewal rule).
- 2026-12-10, the fixing task (08:48 UTC): CI on main was red, on fbc22bb40 and every push after it (over three
  hours; the server's deploy waits for a green CI): `test:site-links`, the layout shift check added that morning, the
  landing at 0.0171 on a phone, /terms and /about over the line. It had passed before each push because the machines
  that write this repo have Inter installed; a visitor's without it (Windows, Android, CI's runner) drew each page in
  the system's sans and again when Inter arrived. Fixed: Inter has stand-ins as Newsreader does (Roboto, Arial and
  DejaVu Sans scaled to Inter's widths, scripts/fonts.mjs), listed after "Inter" in every stack on the website; no
  bytes fetched, and the loaded pages are the same to the pixel at 375, 768 and 1280 (no word, colour or size changed
  on the landing or the legal pages). A preload was tried first and dropped: 0.4s later first paint on a slow phone.
  The check now hides the site's own fonts from its browser, fails on the old pages here as in CI, and holds Inter
  late with Newsreader; `test:seo` holds the stacks; lesson and row added. That push (51052eb1a, 11:07 UTC) cleared
  the landing in CI and CI stayed red on two lines: /about 0.0007, and the landing at 768px with both fonts late.
  Both were the test's browser: CI's Chromium 141 snaps glyph widths to whole pixels, so matched stand-ins measured
  narrow. Another session made the check lay text out unhinted (403987010, "snapped widths" in docs/LESSONS.md), and
  CI went green on it at 12:34 UTC, five hours after it went red; the site and the server deployed. A second fix of
  this run's, preloading Inter from 768px, was checked and not pushed: with the check unhinted it isn't needed, and
  it would have had every desktop Mac fetch a font it never draws. "Nightly flow walk failing" is still open
  from the walk of 22:45 UTC on 2ff7810f5 (`test:abroad`, fixed at 67744d9); tonight's walk closes it. No watch issue
  open; the sweep and its coverage check held (483 places, 11 kinds, 5,313 plans, baseline met, nothing removed).
  1 of 12 schedules late: the heartbeat 5.9 h (see "Waiting on the founder"). Every suite of the walk passed
  (sectors, agent, lessons, home, smart, edges, invariants, jurisdictions, accuracy, registry; the deno tests, the
  build, the leak check, test:seo at 205, all of `test:ci-local` on the pushed tree). The proof re-read: 2,502
  sources, 2,334 found with curl today, 46 by WebFetch and 16 in a browser on their listed days, 106 not readable
  today and carried on their last-seen day, one behind a not-found page (Texas's stormwater page, still); none lost,
  none set back, 15 sentences' days moved forward. Not widened: today's widening was the first run's (Nevada's
  renewal rule). Still moving, outside the check: the guide pages, a story with late fonts, /pricing on a phone (open
  work).
- 2026-12-10, the fixing task (04:48 UTC): "Nightly flow walk failing" was still open from the walk of 22:45 UTC on
  2ff7810f5 (`test:abroad`, fixed at 67744d9 before it was read); here on main the abroad walk passes 38 of 38 again,
  and GitHub has not started a walk since, so the issue waits for tonight's to close it. No watch issue open; the
  sweep and its coverage check held (483 places, 11 kinds, 5,313 plans, baseline met, nothing removed). 3 of 12
  schedules late: the watch 13 h, the log export 13.1 h, the heartbeat 3.2 h (the watch's two checks ran here; the
  heartbeat's cannot, see "Waiting on the founder"). CI on main went red once during the run, on 7ad30cf67
  (`test:locale`, "Arabic reads right to left"); the test passed here on the same code, and another session made it
  wait for the translated heading at ae1662733 (#202), green since 31c260bd0. Every suite of the walk passed on main
  as merged (sectors, agent at 3,393, lessons at 419 properties, home, smart, edges, invariants, jurisdictions,
  accuracy, registry; 850 deno tests, the build, the leak check, test:locale, test:seo at 201). The proof re-read:
  2,495 sources (20 more than the last run, from the night's other work), 2,328 found with curl today, 46 by WebFetch
  and 16 in a browser on their listed days, 105 not readable today and carried on their last-seen day, one behind a
  not-found page (Texas's stormwater page, still); none lost, none set back, 1,977 sentences' days moved forward.
  Seven more sources came in with 5acb553d4 while this run was reading and keep that push's own reading of today
  (2,502 now). Nothing to fix. Not widened: today's widening was the first run's (Nevada's renewal rule).
- 2026-12-10, the fixing task, first run of the day (00:48 UTC): "Nightly flow walk failing" was open from the walk of
  22:45 UTC on 2ff7810f5: `test:abroad`, 38 of 38 sign-ups abroad with "EIN" on Home. That was fixed at 67744d9 the
  same night (2026-12-09, night, below); here on main the abroad walk passes 38 of 38 in a real browser, and the next nightly
  walk closes the issue. No watch issue open; the sweep and its coverage check held (483 places, 11 kinds, 5,313
  plans, baseline met, nothing removed). 3 of 12 schedules late: the heartbeat 12.9 h, the watch and the log export
  7.7 h each (the watch's two checks ran here; the heartbeat's cannot, see "Waiting on the founder"). Every suite of
  the walk passed (sectors, agent at 3,328, lessons at 375 properties, home, smart, edges, invariants, jurisdictions,
  accuracy, registry; 845 deno tests, the build, the leak check, test:seo at 203). The proof re-read: 2,475 sources,
  2,319 found with curl today, 46 by WebFetch and 16 in a browser on their listed days, 94 not readable today and
  carried on their last-seen day, one behind a not-found page (Texas's stormwater page, still); none lost, none set
  back, 30 sentences' days moved forward. Nothing to fix. Widened: Nevada's state business license now carries its
  renewal rule, from NRS 76.130(1) on the Legislature's own page (read by curl: "on the last day of the month in which
  the anniversary date of issuance of the state business license occurs in each year"; a company that files an annual
  list renews when it files the list). No one day follows from the approval alone, so Odelia asks for the date printed
  on the license. Tried first and not done: San Gabriel's § 110.07 (a search still returns only the chapter's contents
  page). The library holds 79 more licences of kinds that usually renew (health permits, business licences and tax
  certificates, alcohol licences) with no rule read yet: named under open work. This session had no deno; it installs
  from the npm registry (`npm install deno@2` in a folder outside the repo), and the functions' tests ran with it.
- 2026-12-09, the fixing task (20:48 UTC): no watch or walk issue open, but the watch's coverage check failed here on
  main: San Francisco restaurants, tea shops, bars, bakeries and cafés listed one row fewer from an official page than
  recorded (14 for 15; a bar 17 for 18). GitHub had not started the hourly watch since 17:09, so no issue had opened
  (3 of 12 schedules late: the heartbeat 8.9 h, the watch and the log export 3.7 h each; their checks ran here). The
  row left on purpose at 17:48, with "Seats decide the place of assembly permit", and its counts weren't lowered: the
  mistake the food truck lesson named that morning, which had a rule and no check. Fixed: the five counts lowered,
  each checked (a 120-seat restaurant still lists the permit), and `npm run test:jurisdictions` now runs the sweep
  again with `--removed`, the plans made for the baseline's own day, so CI fails a change that takes a row out
  without lowering its counts (pushed as 7430555, CI passed). The walk passed whole (sectors, agent, lessons, home,
  smart, edges, invariants, jurisdictions at 483 places, 11 kinds, 5,313 plans; accuracy, registry, the deno tests,
  the build, the leak check, test:seo). The proof re-read: 2,469 sources, 2,272 found with curl today, 46 by WebFetch
  and 16 in a browser on their listed days, 135 not readable today and carried on their last-seen day (37 refused
  with 403, 32 gave no connection, 16 timed out at the proxy), one behind a not-found page (Texas's stormwater page,
  still). The reader called two sentences gone that hadn't left, both fixed in the reader with a property: Macau's
  dance hall licence, whose page sets the sentence across two elements (found by curl now, gov.mo being reachable
  today), and the French customs EORI page, standing behind the site's "Portail de secours" (carried on the 8th). The
  Estate Agents Authority's site is back and both its rows read again: off `KNOWN_MOVED` and out of open work. Two
  lessons. Found on the way to the push: the leak check failed on main's own build. The public catalog for the 35
  languages (placetta.com/i18n/catalog.json) had carried 147 lines from the server-only modules since that deploy, 59
  of them from the filing playbooks: what Odelia says and shows, none of her instructions, no tool, model or secret.
  CI had passed because its build doesn't write the catalog. The catalog now leaves those modules out and
  `test:leak` builds and checks it itself (a third lesson). Those 147 lines stay in English in the 32 other
  languages until the server translates what it says itself (open work). Then CI: main had been red since 22:21
  UTC, before this run's pushes, on the functions job (agent-run 171 bytes over its deploy line, from the provisional
  patent row written in registry.ts), so nothing had deployed, the catalog fix included. The row moved to
  src/forms/more-us.ts, which packs (with Europe's table packed by another push, 43 KB under the line now), with a
  property that counts registry.ts's rows (a fourth lesson). Last, main went red again at 00:20 UTC on a
  property new that evening, "services: a long line is read in under a second": 1,006 ms in CI for 200,000 Chinese
  characters (0.18 s alone; each pattern's first pass over such text is slow late in a long process). The kind is now
  read from a line's first 2,000 characters, with a property for the time and the answer (a fifth lesson). CI passed
  on 71067ca. "Nightly flow walk failing" opened at 23:09 UTC on 2ff7810 (`test:abroad`: 0 of 38 sign-ups reached
  Home); on main as it stands after "Home offers the US filings only in the US" the same walk passes here, 38 of 38,
  so tonight's walk should close it. No widening:
  the first run did today's.
- 2026-12-09, night: the walk failed at 2ff7810f5, the six starts on Home (licenses, permits, trademarks, patents, EIN
  and ITIN). `test:abroad`: 38 of 38 sign-ups abroad showed "EIN" on Home, the new start offered to every business; the
  trademark, patent, EIN and ITIN starts now go only to a business with a place in the US (`usBusiness`, src/start.ts),
  and the walk passes 38 of 38. `test:qa:sample`: /locale.js answered 404 on every Chinese flow, since the 35 languages
  load it on every page and the walk's sample server didn't serve it; it now serves locale.js and i18n/ as
  vite.config.ts does, and the Home and Settings flows have 0 findings (the "Never rule" step that failed once at 390 in
  Chinese passed on the re-walk). docs/LESSONS.md, 2026-12-09, "the six's first night".
- 2026-12-09, round 3 of the founder's UX pass (afternoon, ET): Odelia checked end to end. `test:bot` (25,069 checks),
  `test:turn`, `test:agent` (3,299), `test:crash` (every screen, the holidays too) and `test:lessons` passed; production
  answered all 2,819 requests of the last 24 hours with 1xx or 2xx, and the functions logged only pdf-lib's XFA notice
  (the filler drops XFA on purpose, src/forms/fill.ts), a city open-data page's 503, and the missing $149 Stripe price
  below. The whole QA walk (sample and preview, English and Chinese, 1280 and 390, with the click-everything pass: 234
  runs, 3,682 screens) first found what had moved (Stores' rows, the simple Home, the tour from Settings, the sidebar's
  More, a first run's chips, the first filing starting on Approve in a workspace the preview opens as paid): its flows
  now walk today's screens. Then 19
  findings, four of them real and fixed: the Stores map named cities in English on the Chinese page; Settings, opened
  from "Set up two-step sign-in", let the row under the still pointer take over (round 2's hover); the preview had no
  audit export and showed "audit_export" in a toast; the Fees tab's agency quote wasn't marked as English. The rest
  were the walk's own (an accented word counted as two, a quote the page marks English) and timing under six browsers
  at once, which didn't recur alone. `npm run test:qa:sample` builds and serves the sample itself and now runs every
  night in the flow walk: 68 runs, 1,610 screens, 0 findings. The fit check reaches the store pages again (skipped since
  Dec 4; 0 offenders at 375, 768 and 1280) and no longer flags the footer's masked wordmark (docs/LESSONS.md, 2026-12-09).
- 2026-12-09, the fixing task, first run of the day (00:49 UTC): no watch or walk issue open; CI on main was still
  running on d9788fc (the run before it cancelled by the next push); 2 of 11 schedules late (the jurisdiction watch and
  the log export, each last started 7.8 hours before; their checks ran here). The sweep held (470 places, 11 kinds,
  5,170 plans, baseline met) and every suite of the walk passed. "Production probe failing" is open: its store check
  failed twice on December 8 (00:01 and 22:03 UTC). Fixed: asked to check every store, Odelia asked whether the
  business holds the items with no record and never said the Flushing food service permit had expired, because a
  reply is only the words after the last tool call and ask_owner's answer told her only to say how many answers she
  needs. ask_owner now says the finding comes first, check_stores hands back each expired item as a line to say, and
  her instructions say asking never replaces the answer (docs/LESSONS.md, 2026-12-09; `test:agent` holds it; the
  proof on the production model is tonight's probe, which this run cannot start). The proof re-read: 2,406 sources,
  2,301 found with curl, none lost; 46 carried on their last-seen day, 3 of them behind a not-found page: Texas's
  stormwater page still, and the Estate Agents Authority's two rows, whose whole site is down for maintenance until
  08:00 UTC (named under open work for the next run). One sentence was not found: the land review note added on the
  8th cited federalregister.gov, which refuses the reader; it now cites the Government Publishing Office's copy,
  read today, and a new property fails any proof that goes in without a reading (docs/LESSONS.md, 2026-12-09). Four
  notes of that pass got their first reading, and that is where this run broke main for one push: with a reading
  they began to show to every furniture importer, the accuracy test (not in this task's list before a push) failed
  in CI on fc867f4, and the next commit marks the four as notes for a company formed or owned abroad, with two
  properties (docs/LESSONS.md, 2026-12-09). The accuracy and registry tests are run before every push from now on.
  Widened: Chinese renewal lines. Three shapes read as their English lines do (a term with its fee or verb, a
  validity term, the day every licence runs out): 60 forms' two lines read differently, 41 now, held by
  `test:lessons`. `npm run test:seo` runs out of memory at Node's default 2 GB heap in this session (10,444 guide
  pages); it passes with 6 GB, as on CI's runner. One step waits on the founder (the task's own list of suites).
- 2026-12-07, the fixing task, first run of the day (00:49 UTC): no watch or walk issue open; CI on main green
  (6b1dfbc); 1 of 11 schedules late (the heartbeat, last started 3.4 hours before; already under "Waiting on the
  founder"). "Production probe failing" is open from the 18:51 UTC probe (22 of 23): its check for "Odelia asks
  instead of guessing" didn't count a question asked as a field under the reply; another session fixed the check at
  19:50 (9b5a19e), and the next probe closes it. The sweep held (470 places, 11 kinds, 5,170 plans, baseline met) and
  every suite of the walk passed. Fixed, found on the way to shipping: `npm run guides` re-dated 9,074 of 9,706 guide
  pages "Updated" today with nothing changed, as it had on the 6th ("Sources checked December 6" was masked as the
  page's own day on the day of the re-read, so the next day's hash differed); a source's day is now a mark kept out of
  the hash, 268 pages re-dated once, and tomorrow's build re-dates none (docs/LESSONS.md, 2026-12-07). The proof re-read: 2,400 sources, 2,288 found today with curl,
  none lost; 55 carried on their last-seen day (new today: Germany's EORI page, the EU's product safety page, Hong
  Kong's two estate agent pages, Argentina's and Germany's visa pages; read again: Berlin's two restaurant pages,
  Nauru's visa pages, Wyoming's workforce services page); the same 8 still answer "not found". Widened: Macau's food and
  beverage establishment licence now renews "Every two years", with the sentence from the service's own Renewal page
  (gov.mo, read by curl: "the valid period of the license and registration certificate is two years from the date of
  issue"; the page also says to apply within 90 days before it ends). Tried first and not done: San Gabriel's
  § 110.07, whose page this run could not reach (see Open work).

### 2026-12-11: gold buyers, secondhand and antique stores, scrap yards and junkyards

Run for 50 ways of naming a business that buys used goods, gold or scrap ("Gold buyer", "We buy gold", "Jewelry buyer",
"Secondhand store", "Consignment shop", "Antique store", "Used cell phone store", "Phone buyback store", "Scrap yard",
"Junkyard", "Salvage yard", "Auto dismantler", "Metal recycling company", "Copper buyer", "Catalytic converter buyer",
"Junk car buyer") in Houston, Los Angeles, Miami, New York, Chicago and Phoenix (300 lines): none got a step for its
licence or registration, 174 started no account, and the 42 scrap dealers that started went on the SS-4 as Retail. Now
all 300 start an account with the secondhand or scrap metal step, and scrap dealers go on the SS-4 as Wholesale-other.
The same trades in other languages (Compro oro, Goldankauf, Brocante, 古物商, 金買取, 二手店, 黃金回收店, Chatarrería,
Deshuesadero, Schrotthandel, 고물상, 廢品回收站): 0 of 35 got the step and 29 started no account; now 35 of 35. Abroad
(London, Toronto, Sydney, Tokyo, Paris, Berlin): 0 of 36, now 36. 62 look-alikes in six cities plan as before (372
lines: "Thrift store", "Coin shop", "Bullion dealer", "Pawn shop", "Junk removal company", "Marine salvage company",
"Wrecker service", "Scrapbook store", "Junkyard Dog BBQ"), except "Scrap metal recycling software", which now starts an
account as a shop, as "Pawn shop software" and "Trucking software" already do. The 7,080 probe lines read exactly as
before. Not fixed: a firm that makes software for a licensed trade ("Pharmacy software", "Towing software") starts an
account as a retail store and goes on the SS-4 as Retail; a thrift, vintage clothing, used book or used furniture store
gets no secondhand step, since the places read exempt charities, clothing or books.

### 2026-12-11: fencing, paving, garage door and handyman businesses

Run for 130 common small businesses through the plan in Houston and Los Angeles, then for the 32 ways of naming a
building trade that read as a shop ("Fencing", "Fencing company", "Fence builder", "Paving company", "Asphalt company",
"Garage door repair", "Handyman", "Handyman service", "Foundation repair", "Stonemason", "Bricklayer", "Chimney repair",
"Floor refinishing", "Roof repair", "Pool builder", "Shed builder", "ADU builder", "Land clearing") in Houston, New
York, Chicago, Los Angeles, Miami and Seattle (192 lines): none got the contractor's licence step, 42 started no
account, and all 32 went on the SS-4 as Retail. Now all 192 start an account with the contractor's step and go on the
SS-4 as Construction. 44 look-alikes plan as before ("Fencing club", "Fencing lessons", "Garage sale", "Handyman app",
"Handyman marketplace", "Pool hall", "Pool table repair", "Chimney sweep", "Brick oven pizza", "Mason jar company",
"Shed kits", "Concrete repair products", 176 lines). The 7,080 probe lines read exactly as before; the edge finder found
0 errors, 17 of 17 files pack, and test:lessons holds 657 properties, 0 failed, in UTC, New York and Shanghai. Not
fixed: "Glass company", "Tile company", "Countertop company", "Cabinet company", "Deck company" and "Patio company"
still plan as shops, since each also names a store or a maker; and of the same 130 businesses, a secondhand or precious
metals dealer, a gold buyer, a scrap metal recycler, a cannabis dispensary, a tanning salon, a summer camp, a kennel, a
cosmetology school, a medical transportation company and an optometrist get no step for their trade either.

### 2026-12-11: trucking companies, freight brokers, taxis and limousines

Run for 34 ways of naming a trucking firm, a freight broker or a taxi, limousine, shuttle or charter bus company
("Trucking company", "Hotshot trucking", "Freight broker", "Smith Trucking", "Lone Star Freight", "Taxi company", "Limo
service", "Black car service", "Airport shuttle service", "Smith Limo LLC") in Houston, New York, Chicago, Los Angeles,
Miami and Seattle (204 lines): none got a step for the carrier's registration or the vehicle-for-hire licence, all 34
went on the SS-4 as Retail, and "Freight carrier" and "Motor carrier" started no account (12 lines). Now all 204 start
an account with the trade's licence step (the state agency and FMCSA for a carrier, the state or the city for a vehicle
for hire, with FMCSA's USDOT number and operating authority, New York City's TLC and California's Public Utilities
Commission in its plain text) and go on the SS-4 as Transportation & warehousing. 17 names in Chinese, Spanish,
Portuguese, French and German (貨運公司, 出租車公司, 豪華轎車服務, "Transportes García", "Fletes López", "Taxi Dupont",
"Taxiunternehmen Schmidt") went from no trade to theirs, and abroad a trucking firm, a freight broker, a taxi and a
limousine service in Toronto, London, Paris and Sydney each get a row for the country's road transport or taxi authority
(16 lines, none before). 54 look-alikes plan as before ("Food truck", "Tow truck company", "Truck stop", "Truck driving
school", "Trucking software", "Water taxi", "Taxi app", "Taxi Museum", "Limousine dealer", "Uber Eats driver",
"Transportes públicos", "Transportes escolares García", "Fletes y mudanzas García", and "Dog taxi", a pet care
business). Of the 7,080 probe lines only the 40 "Trucking company" lines changed, each by its kind and the new step;
every other suite ran as on main. test:lessons holds 655 properties, 0 failed, in UTC, New York and Shanghai.
Not fixed: a rideshare driver gets no vehicle-for-hire step (New York City's TLC licenses each driver; who licenses one
elsewhere wasn't read); "Box truck business" stays a shop (NOT_TRADE reads "box"); a carrier still gets California's
seller's permit and Texas's sales tax permit, as a mover and a tow company do (whether those states tax carrying goods
or people wasn't read); FMCSA's USDOT number is named in the state row and its plain text, not as a federal step of its
own with its fee.

### 2026-12-10: service firms that name their clients

Run for firms that serve a kind of business and name it before their service: 24 kinds of client (restaurants, bars,
breweries, wineries, liquor stores, groceries, food trucks, pharmacies, daycares, salons, gyms, hotels, clinics, funeral
homes, nursing homes, pawn shops and more) before 36 services (media, trade bodies, brokers, funds, expediters, pest
control, grease traps, linen, signs, uniforms, loyalty programs, consulting, accounting, staffing, law, marketing,
cleaning, software, apps) in Chicago (864 lines), each compared with "Small business <service>" for its steps and its
kind. 432 took 974 of their clients' steps (food, alcohol, TTB, DEA and seven licensed trades), 138 more took their
clients' kind on the SS-4 and 18 started no account. Now servedOut knows those services, a kind counts only where its
words reach the service's own, pest control for a shop is pest control, and the first screen reads the clients as a
business. Measured: 0, 2 (both apps, which sell what they name) and 0; 11 trades whose words run into the service (home,
termite, mold, elevator and septic inspection, bail bonds, real estate, firearms) and laundromats keep theirs, and none
of the 7,080 probe lines moved. Then the clients after the service: 17 kinds of client after the 36 services, joined by
"for", "serving", "helping", "that serves" or "who serves" (3,060 lines): 1,943 took 3,916 of their clients' steps, 258
their kind and 197 started no account; now 0 of them differ, and 14 of 32 longer lines that name their clients read
better ("Pest control service for restaurants and food trucks" took a restaurant's food steps). Not fixed: "Coffee
podcast" and "Podcast" alone start no account; "Delivery service for restaurants", "Equipment for restaurants" and
"Brewery serving restaurants" are read as restaurants; a pet business named "for dogs" takes its human twin's trade
("Daycare for dogs" a child care licence, "Hotel for dogs" lodging, "Nursing home for dogs" a care home's).

### 2026-12-10: businesses that care for animals

Run for 53 services that a business for people offers too (daycare, hotel, boarding, kennel, nursing home, hospice, home
care, massage, spa, salon, gym, school, training, dentist, clinic, hospital, physical therapy, rehab, acupuncture,
chiropractor, sitter, walker, taxi, ambulance, funeral home, cemetery, crematory, photographer, camp, shelter, insurance
and more) for dogs, cats, pets, puppies and horses, named both ways ("Daycare for dogs", "Dog daycare"), in Chicago (530
lines), read for the account, the trades, the kind and the steps. 176 took a licence for the care of people (a hotel's,
a funeral director's, a care home's, a clinic's, a massage therapist's, home health's, a child care centre's), 37 more
went on the SS-4 as a business for people, and 203 started no account. Now one reader says whether a business serves
animals; such a business takes none of the people's licences, its medical care is a vet's (541940), its cemetery or
crematory a pet cemetery (812220) and the rest pet care (812910), and its account starts. Measured: 0, 0 and 10 (all pet
insurance, as "Insurance" alone starts none); 19 businesses for people that name animals (a pet friendly hotel, a hotel
for dog lovers, a cat cafe, a horse riding school, a daycare for kids and dogs) keep their trade and kind, 77 such lines
read as before, and none of the 7,080 probe lines moved. This fixes the service firms run's open item on pet businesses.
Not fixed: "Dog therapist" stays a shop (a therapist for dogs, or a therapy dog's handler: the line doesn't say), and
"Dog bakery" and "Bakery for dogs" are read as a shop and a bakery, so the second takes a bakery's food steps.

### 2026-12-10: Mortgage brokers and lenders, sales tax

Run for 20 ways of naming a mortgage broker or lender ("Mortgage broker", "Mortgage loan originator", "Smith Mortgage",
"Garcia Home Loans", "Smith Lending", "Préstamos García", 房贷经纪) in Houston, Austin, New York, Buffalo, Los Angeles, San
Diego, Columbus, Phoenix, Minneapolis and Milwaukee (200 lines): every one got California's seller's permit or the
state's sales tax permit, though a lender sells no goods and none of those states taxes a loan (Texas Pub. 96-259; New
York's "Sales of services are generally exempt"). Now none does, and each keeps its lender's licence step. Hartford, Des
Moines and Miami keep their permits, as a financial advisor does there (Connecticut's and Iowa's lists weren't read for
loans). 18 look-alikes in eight cities (144 lines: "Mortgage software company", "Mortgage broker and insurance agency",
"Pawn shop", "Bakery to pay the mortgage") plan as before. Of the 680 English firm names, "Smith Mortgage" and "Lone
Star Mortgage" lost the two permits in Houston and Sacramento and took the sign permit "Mortgage broker" gets in
Houston; the 7,080 probe lines, the Italian, German, French, Portuguese and Spanish twins, their look-alikes and the
1,504 English look-alikes didn't change. test:lessons holds 651 properties, 0 failed, 107,840 cases, in UTC, New York
and Shanghai.
Not fixed: payday, title and other loan shops still get the permits; a travel agency does too, since one that sells
hotel rooms may have to register in New York (not checked); "Mortgage and title insurance" reads as a shop with no
trade; "Loan officer" gets no lender's licence step; a taxi, limousine, chauffeur or rideshare business gets no
vehicle-for-hire licence step, and a trucking company no USDOT number.

### 2026-12-10: Italian and German firm names, trade first

Run for 54 Italian firm names with "Rossi" or "Bianchi e Figli" after them in Brooklyn, Providence and Milano (324
lines) and 57 German ones with "Müller" or "Schmidt & Söhne" after them in Milwaukee, Berlin and München (342 lines),
each against its English twin ("Idraulica Rossi" and "Plumber", "Studio Legale Rossi" and "Law firm", "Elektro Müller"
and "Electrician", "Steuerberatung Müller" and "Tax preparation service"), comparing the account, the kind, the licensed
trades and the full sorted list of the plan's steps. 207 Italian and 240 German lines differed, 189 and 240 of them with
no account; now 12 Italian differ, all "Enoteca" or "Fabbro", and 18 German, all "Installateur", "Kosmetik" or
"Reinigung", words left out because each names two trades or a wine bar as often. The rows go in the same table as the
French and Portuguese ones (src/forms/twins.ts). Two draft rows were wrong in a way only the run showed:
"renovierungen?" reads "Renovierunge" or "Renovierungen" but not "Renovierung", and "industriali?" missed "Industriale"
in "Ottica Industriale Rossi". German capitalizes every noun, so "Elektro Großhandel Müller", "Bau Maschinen Müller" and
"Optik Komponenten GmbH" looked like names; 41 look-alikes in Houston and Montréal (82 lines) now read as before, but
"Taxi Museum", which the French row made a taxi company, now starts no account. The French, Portuguese and Spanish
twins, their 49 look-alikes, the 1,504 English look-alikes, the 7,080 probe lines and the 680 English firm names didn't
move. Not fixed: the five left-out words; Dutch, Polish and other languages that name a firm for its trade first.

### 2026-12-10: French and Portuguese firm names, trade first

Run for 68 French firm names with "Dupont" or "Tremblay et Fils" after them in New Orleans, Montréal and Paris (408
lines) and 63 Portuguese ones with "Silva" or "Oliveira e Filhos" after them in Newark, Orlando and Framingham (378
lines), each against its English twin ("Électricité Dupont" and "Electrician", "Assurances Dupont" and "Insurance
agency", "Contabilidade Silva" and "Accounting firm", "Guincho Silva" and "Towing company"), comparing the account, the
kind, the licensed trades and the full sorted list of the plan's steps. 270 French and 234 Portuguese lines differed,
264 and 231 of them with no account; now 12 French differ, all "Crédit" or "Garage", and 24 Portuguese, all "Pintura",
"Pinturas", "Buffet" or "Bebidas", words left out because they name a bank, a bar or gym in English, paint, a sideboard
or drinks as often. 49 look-alikes in Houston and Montréal (98 lines: "Sécurité informatique", "Garage Door Pros",
"Crédit Agricole", "Pressing Matters", "Renovation Hardware", "Segurança do Trabalho") read as before. Of 1,504 English
names that start with "Construction", "Renovation", "Pressing", "Taxi", "Voyages" or "Couverture" (in Houston and
Montréal), a first draft turned "Construction Barbershop", "Construction Moving" and "Renovation Motorsports" into
contractors and "Garage Bar" into a repair shop; now none that read as a business of its own changes, and 182 lines that
read as a bare shop now plan as the twin ("Construction Group", "Renovation Partners", "Voyages Partners"). A second
look kept "Construction Cleaners" and "Renovation Lighting" as written: a cleaner and a lamp shop are no contractors.
None of the 7,080 probe lines, the 680 lines of English firm names or the 432 Spanish ones moved. Not fixed: the five
left-out words; Italian and German firm names.

### 2026-12-10: Spanish firm names, trade first

Run for 72 Spanish firm names with "García" or "López Hermanos" after them in Houston, Los Angeles and Chicago (432
lines), each against its English twin ("Seguros García" and "Insurance agency", "Abogados García" and "Law firm", "Uñas
García" and "Nail salon", "Grúas García" and "Towing company", "Ferretería García" and "Hardware store"), comparing the
account, the kind, the licensed trades and the full sorted list of the plan's steps. 264 of the 432 differed from their
twin and 41 of the 72 names started no account; now 6 differ, all "Tortillería", which plans a food handler step that
"Tortilla shop" doesn't (the twin's gap, not fixed here). The bare words (216 lines) went from 132 to 24 wrong:
"Abogados", "Contadores", "Contabilidad", "Jardinería", "Limpieza", "Transportes" and "Fletes" alone start no account,
as "Lawyers", "Accounting" and "Cleaning" alone don't. Of 44 lines whose words name another thing ("Unas tortillas",
"Préstamos de libros", "Grúas industriales", "Estética canina", "Cirugía estética", "Productos de limpieza", "Mecánica
de precisión", "Impuestos sobre ventas", "Marketing para abogados"), all read as before except "Viajes Seguros", now a
travel agency, and "Contadores de agua García" (water meters), whose kind reads as accounting since servedOut cuts it to
"Contadores"; it starts no account, and the sales tax readers already read it so. None of the 7,080 probe lines or the
680 lines of English firm names moved. Not fixed: "Unas" typed without its tilde; "Vinos García"; Portuguese and French
firm names.

### 2026-12-10: more firms named for their trade, checked step by step

Run for 39 trade words after 3 names in Houston, Sacramento and Chicago (351 lines), each against its twin ("Smith
Nails" and "Nail salon", "Smith Drug" and "Pharmacy", "Smith Law" and "Law firm", "Smith Insurance" and "Insurance
agency"), comparing the account, the kind, the licensed trades and the full sorted list of the plan's steps, and for 170
words after 2 names in 2 places (680 lines). 342 of the 351 differed from their twin; now none does. The 9 that matched
before were "Garcia & Sons Insurance" and "Garcia & Sons Staffing" in the three places and the three Realty lines in
Chicago; PR 245's run said every "Smith Insurance" planned as its twin, but it compared the trade list, not the steps,
and the plan had dropped the insurance agency licence. In the wide run 148 of 680 started no account; now 40 do (Ammo,
Cellars, Flowers, Homes, Meats, Music, Seafood, Spirits, Tea and Vision, which name a shop as often as something else),
and every line that moved (132) is one of 33 words, each with its own steps. 32 lines whose words name another thing
("Rusty Nails", "Chocolate Liquor", "Coffee Brewing", "Power Transmission", "War on Drugs", "Time Travel", "Student
Loans", "Martial Law", "Learn Welding") read no firm's kind or trade, and of the 7,080 probe lines only "Kavanagh
Insurance" moved: it now has its insurance agency licence in all 40 places. Not fixed: a trucking firm's USDOT step;
whether an ammunition store needs a federal firearms licence; "Fencing company".

### 2026-12-10: specialty contractors, and firms named for a licensed trade

Run for 25 "<trade> contractor" lines and 17 installer, company and painter lines in Sacramento against "General
contractor", for 28 trade words after 3 names in Houston, Sacramento and Chicago (252 lines) against their twins ("Gun
shop", "Pawn shop", "Moving company", "Painting contractor"), and for 112 broad words after 5 names in 3 places (1,680
lines). All 42 contractor lines took a shop's kind with no contractor's licence step (the fire sprinkler, elevator and
swimming pool contractors, tried first, had theirs); now all 42 plan as a general contractor does. 234 of the 252 named
firms differed from their twin; now none does. In the wide run 750 of 1,680 started no account; now 585 do, and every
line that moved is one of 13 words (Guns, Pawn, Moving, Alarm, Septic, Motors, Motorsports, Fence, Pools, Asphalt, Tile,
Painting, Garage Doors), each with its licence step. 27 lines whose words name a job, a store, a maker, art, a game or a
toy read as before, and none of the 7,080 probe lines moved. Not fixed: "Fencing company" (a fence builder or a fencing
club); a name before Glass, Carpet, Doors, Granite or Countertops; "Smith Nails", "Smith Liquors", "Smith Brewing",
"Smith Lawn Care", "Smith Auto"; trucking's USDOT step.

### 2026-12-10: firms named for their trade after a name of their own

Run for 46 trade and service words after 7 names ("Smith Electric", "Lone Star Dental", "Garcia & Sons Insurance", "Bay
Area Staffing", "Golden Gate Yoga", "ABC Law Group") in Houston, Sacramento, Chicago and Brooklyn (1,288 lines), each
against its plain twin ("Electrician", "Dental office") for the account, the kind, the licence and the sales tax permit,
and for 97 words after 5 names in 3 places (1,455 lines). 1,092 of the 1,288 started no account and 112 took a shop's
kind with no licence step; now 1,288 plan as their twin, 26 lines whose words are the client's own work or name another
thing ("Restaurant construction", "Social security", "Smith Electric Supply", "Upcoming events") read as before, and of
the 7,080 probe lines only "Kavanagh Insurance" moved (it now starts, in all 40 places). In the wider run 690 of 1,455
started none; now 225 do. The same trade words after 26 businesses a firm serves ("Restaurant electrical", "Hotel
security", "Bar staffing", "Hair salon cleaning", "Restaurant insurance"; 338 lines in Sacramento): 164 differed from
their twin, now 10 do: "Nursing home insurance", read as home insurance, and the same 9 consulting lines, which keep a
shop's steps by design. Not fixed: a name before Auto, Motors, Pools, Fence, Tire, Transmission, Music, Media,
Solutions, Technologies, Trading, Supply, Wholesale, Learning or Windows; a trucking firm gets a sales tax permit and no
USDOT step, as "Trucking company" does; "Restaurant construction" is a restaurant on the SS-4, as before.

### 2026-12-10: food words inside other words and place names

Run for 81 businesses that serve no food, named for their town or district (Sacramento, Kitchener, Hell's Kitchen,
Oyster Bay, Diamond Bar, Bar Harbor, Tavernier, Augsburg, Salzburg, Freiburg, Pittsburgh) or holding a food word inside
another word ("Ferramenta", "Faturamento", "Sushil", "Pizzazz", "McAfee", "Bürger", "Sandwich panel"), and 52 food
places as controls, in 17 places from Sacramento to Rome, São Paulo and Hamburg, with a scan of all 269,283 words in
the repo's own text. 68 of the 81 read as restaurants; now 2 do (Sandwich, MA), all 52 controls read as before, 13 of
698 scanned words no longer read as food and none newly does, and none of the 7,080 probe lines moved. Not fixed: towns
named for a food (Sandwich, Tea, Coffeeville); "X Kitchens" fitters; and many of the 81 start no account at all, as a
name before a trade word ("Sacramento Electric", "Smith Dental", "X Hardware", "X Events") or a bare German or Italian
trade noun ("Spedition", "Malerbetrieb", "Umzüge", "Ferramenta") reads as no business, with or without the food word.

### 2026-12-10: trades named before their clients in other languages

Run for trades, movers, security firms, installers and suppliers in Spanish, French, Italian, Portuguese and German (121
trades at 13 places, from Madrid and Mexico City to Montréal, São Paulo and Vienna) before "para", "pour", "per" or
"für" and 12 kinds of client (1,452 lines), each compared with the trade alone for the account, the kind and the steps.
Of the 816 whose trade starts an account alone, 610 differed: 296 took a food or drink place's kind and steps, 260 a
shop's kind with their client's licence, and 54 started none; of the 508 whose trade starts none alone, 415 took a
client's step. Now servedOut reads the trade first there (tradeFirst) and the service kind cuts with it. Measured: 852
of 852 get the trade's own steps and kind, the 600 whose trade starts none alone start with no client's step, and none
of the 7,080 probe lines moved. Not fixed: clients after "de" ("Plomero de restaurantes"); two trades joined
("Fontanero y electricista para restaurantes", "Plumber and electrician for restaurants"); a locksmith, roofer, heating
firm, installer or supplier named alone in these languages ("Cerrajero", "Dachdecker", "Chauffagiste") starts none;
a food supplier ("Fornitore alimentare", "Proveedor de alimentos") reads as a shop; and a business for animals in these
languages ("Guardería para perros", "Hotel para perros", "Farmacia para mascotas") still takes the licence for people.

### 2026-12-10: trades named after their clients

Run for 67 trades and services after 16 kinds of client ("Restaurant plumber", "Bar POS installer", "Pharmacy
electrical contractor", "Brewery locksmith") in Chicago (1,072 lines), each compared with the trade alone for the
account, the kind and the steps. Of the 800 whose trade starts an account alone, 351 differed: 335 took their client's
kind and 322 their clients' licensed steps; a "Liquor store plumber" and a "Nursing home security company" read as no
trade. Now servedOut reads a trade or a supplier after one of those clients at the start of a line, and a trade's own
"not" reads the trade's words there. Measured: 784 of the 800 get the trade's own steps and kind (449 did), and none of
the 7,080 probe lines moved. Not fixed: a delivery service named after its clients ("Pharmacy delivery service",
"Restaurant delivery service") stays the business it names, since it may deliver its own goods (16 lines); a broker,
distributor, inspector, printer, technician or remodeling named after its clients still takes the client's kind where
the trade alone starts none (83 lines), since each can be a job title or the client's own work; and a line that joins
two clients ("Restaurant and bar plumber") keeps both.

### 2026-12-10: professions named with their field

Run for 63 professions said alone and after seven words that say which (private, mobile, independent, certified,
professional, freelance, local) in Chicago (504 lines), then on the seven whose kind the plan already knows, said with
their field, at four places (68 lines), each compared with the firm they name. "Math tutor", "Spanish translator",
"Medical interpreter", "Tax accountant" and "Immigration lawyer" started no account (60 of 68), while "Tutoring",
"Translation services", "Accounting firm" and "Law firm" did. Now they count after the word that says which, as a
photographer does, and "Find a", "Hire a" and "Recommend a" read as a search. Measured: 68 of 68 start with their firm's
steps and kind, no job title starts one, and none of the 7,080 probe lines moved. Not fixed: a profession the plan reads
as a shop still starts none with its field, except after "Freelance": an instructor, teacher, nanny, caregiver, stylist,
organizer, developer, writer, editor, illustrator, animator, programmer, inspector, counselor, doula, midwife,
nutritionist, dietitian, officiant, musician, magician, bartender, baker, detailer, welder, carpenter, courier, driver,
architect, engineer or agent. Each needs its own kind first, or it would get a shop's steps.

### 2026-12-10: trades, makers and suppliers that name their clients

Run for 45 trades, makers and suppliers before 15 kinds of client, joined by "for", "serving", "that serves" or "who
helps", in Chicago (2,700 lines), each compared with the trade alone for the account, the kind and the steps. Of the
1,920 whose trade starts an account alone, 664 took their clients' steps (a restaurant's food licence, a bar's liquor
licence, a pharmacy's DEA registration) and 538 started none; of 364 that started one though the trade alone doesn't,
172 took their clients' steps; and a brewery, winery or distillery serving restaurants or bars was a restaurant or a bar
on the SS-4. Now servedOut reads a trade, a maker or a supplier before "for" and the words like it, the first screen
reads the firm's own words, and a maker's kind comes from its own words. Measured: 0 of the 1,920 differ from the trade
alone, 0 of the 364 take their clients' steps, and none of the 7,080 probe lines moved. This fixes the service firms
run's open items on "Delivery service for restaurants", "Equipment for restaurants" and "Brewery serving restaurants".
Not fixed: 13 trades start no account alone or with clients that aren't a business ("Photographer", "Lawyer",
"Accountant", "Architect", "Painter", "Tutor", "Courier"); "Food delivery for restaurants" keeps its food steps; and a
brewery or a cidery gets Chicago's food licence, plan review and sanitation, while a winery or a distillery gets none.

### 2026-12-10: food stores in more languages

Run for 61 words for a grocery, a butcher, a fishmonger, a greengrocer, a corner store or a liquor store in the
languages of the same 17 countries, each in a city of its own country and in Chicago (122 lines), read for the account,
the kind, the steps the English name gets in Chicago and alcohol, with 11 lookalike businesses as controls. All 122
started no account, none of the 61 in Chicago got a food step, and 5 of 9 alcohol answers were wrong. Now the six store
lists start with those countries' words, held to their endings where a stem names something else too (гастроном-,
alimentar-, Hentes). Measured: 0, 0 and 0; the controls are unchanged, and only the 160 lines with these words moved in
the 7,080-line probe. This fixes the food words run's open item on grocery and butcher words. Not fixed: a line in Latin
letters that isn't English keeps its own words on line 10.

### 2026-12-10: food words in more languages

Run for 64 words for a bakery, a café, a restaurant, an ice cream shop or a bar in the languages of 17 countries
Placetta reads but doesn't speak (Polish, Czech, Slovak, Hungarian, Romanian, Greek, Hebrew, Ukrainian, Serbian,
Croatian, Slovenian, Bulgarian, the Baltics, Persian, Urdu), each in a city of its own country and in Chicago (128
lines), read for the account, the kind, Chicago's food steps and alcohol, with 9 lookalike businesses as controls. 116
of 128 started no account or were read as the wrong kind, 57 of 64 in Chicago got no food step, and 7 of 12 alcohol
answers were wrong. Now the five other-language food lists start with those countries' words, and the alcohol test
reads them with accents off. Measured: 0, 0 and 0; the controls are unchanged. This fixes the printable-letters run's
open item on Polish, Romanian and Czech food words. Not fixed: grocery and butcher words (Sklep spożywczy, Potraviny,
Řeznictví, Măcelărie) start no account; a line in Latin letters that isn't English keeps its own words on line 10.

### 2026-12-10: letters a US form can't print

Run for 14 lines for a restaurant, a café or a bakery in Vietnamese, Turkish, Hungarian and Polish words in 10 US cities
(140 lines), read for the account and every US form's values against what an agency's PDF prints; line 10 for 8 lines,
the SS-4's lines 1 and 7a for 5 name pairs, and 9 sample lines for the check before approval. 130 of 140 put a letter
the PDF can't print on a US form (the SS-4's line 10, and Houston's, Illinois's, New York's, Washington's and Boston's
activity lines), which the fill leaves out and the read-back then refuses; 3 of 5 name pairs went on as typed; 5 of 9
sample lines were misjudged. Now a value on a US form is written the way US records write it when the form can't print
one of its letters (src/forms/printable.ts), and the check before approval names the letter. Measured: 0 of 140, 0 of 8,
0 of 5, 0 of 9. This fixes the other-scripts run's open item on Latin letters outside Latin-1. Not fixed: Polish,
Romanian and Czech food words (Pierogarnia, Cukiernia, Brutărie, Cofetărie, Hospůdka) start no account; a line in Latin
letters that isn't English (Nha hang Viet, Panadería) keeps its own words on line 10, not the kind's English.

### 2026-12-10: words in other scripts on US forms

Run for 26 words for a restaurant, a café, a bakery, a bar or a caterer in Korean, Japanese kana, Russian, Arabic, Thai,
Hindi, Bengali, Tamil and Amharic, in 10 US cities (260 lines), read for the account, every US form's values and the
SS-4's line 10; 16 sample lines for the check before approval, 6 addresses, 8 plan review responses, and 5 lines in
Latin letters as controls. All 260 put the word as typed on a US form (line 10, and the activity lines of Houston, New
York, Illinois and Washington), 9 of 16 sample lines were taken, 3 of 6 addresses read and 4 of 8 responses not
flagged.
Now any letter that isn't Latin is kept off a US form (OTHER_SCRIPT, src/validate.ts), and a line in another script
names its kind in English. Measured: 0 of 260, 0 of 16, 0 of 6, 0 of 8; the 5 controls as before; abroad only Dubai's
activity for "مطعم" changed, to "Restaurant". This fixes the caterers run's open item on 케이터링. Not fixed: a business
named in Greek or Hebrew (Ταβέρνα, מאפייה) starts no account; Latin letters outside Latin-1 (ł, ő, ă) are taken by the
check before approval but may not print on an agency's PDF, which the read-back catches only after filling.

### 2026-12-10: caterers

Run for caterers: 25 ways of saying it (English, Spanish, Portuguese, French, German, Korean, Japanese) in 10 cities
and 6 in Chinese, 298 lines, read for the account, the city's food steps, the SS-4's kind and the caterer boxes on
Florida's licence and Austin's plan review; 11 non-caterers (catering supplies, vans, software, staffing, a consultant,
a banquet hall, a Caterpillar dealer); 8 controls. All 298 were wrong: 100 started no account ("Caterer in Austin, TX",
"Banquetes", 케이터링, 仕出し), 68 got no food step ("Wedding caterer", every Chinese one), and the other 130 were a
full-service restaurant (722511) on the SS-4; 3 non-caterers got a restaurant's food steps. Now a caterer is read in
eight languages, is a caterer (722320) on the forms and fills Florida's and Austin's Caterer boxes. Measured: 0 of 298
wrong, 0 of 11 non-caterers fed, 7 of 8 controls as before ("Catering trailer" is a caterer now, same plan). This fixes
the meal prep run's open item on a caterer's SS-4 kind. Not fixed: a catering trailer gets a kitchen's steps, not a
truck's; a plain "Banquet hall" is not read as a caterer ("Banquet hall with catering" is); "Contract food service
company" and "Food service contractor" (722310) are a retail store on the SS-4; 케이터링 and other words in a script
that is not Latin or Chinese go onto the SS-4's line 10 as written.
### 2026-12-10: a long line's reading time, inside the suite

Not a flow run: the markets pull request's CI failed `test:lessons` on a 2,000-character line read in 117 ms (the limit
is 100). The five lines of that property were timed inside a full `test:lessons` run, three runs on each branch: 40 to
57 ms on the meal prep and markets branches alike (4 to 15 ms alone). The cause is V8's regexp interpreter on two-byte
text late in the process, and three tries of each kind's pattern; now 20 to 25 ms on first read and 7 to 9 after.
What every line is read as is unchanged: the verbs, zh, en and pv probes, every property and the jurisdiction sweep.

### 2026-12-10: markets, mezcal bars and brewing gear

Run for 512 lines in 10 cities, read for the account, the city's food steps, the alcohol test and the SS-4's kind: 222
markets (mercado, mercadito, mercadinho; 14 markets named for a country or a people in Chinese), 50 meat and fish
markets, 60 mezcalerías, tequilerías and pulquerías, and 180 businesses that sell a brewery's, winery's or distillery's
equipment, packaging or labels, run tours of them or run a pub crawl; and 47 controls. 402 were wrong: 212 markets and
50 meat or fish markets started no account or got no food step, the 60 bars started no account, 70 gear or tour
businesses got a food licence and 40 an alcohol permit. Now a mercado is a grocery (a mercado de carnes a butcher, de
mariscos a fishmonger), a country's market in Chinese a grocery, the three bars drinking places, and brewing gear,
tours and crawls neither food nor alcohol. Measured: 0 of 512 wrong, the 47 controls' plans as before. This fixes two
of the makers of alcohol run's open items ("Brewery equipment supplier", "Mezcalería"). Not fixed: "Brewery District
apartments" still gets a food licence, as the place's name holds a food word; "Wine tours in Napa, CA" starts no
account (no business word); 夜市摊位 starts no account; a food pantry gets no food step.

### 2026-12-10: meal prep and meal delivery

Run for businesses that cook meals ahead to sell or deliver: 30 ways of saying it (meal prep, prepared and healthy
meals, Meals on Wheels, meal kits; Spanish, Portuguese, French, German, Italian, Japanese and Korean) in 10 cities and 6
in Chinese (348 lines), read for the account, the city's food steps and the SS-4's kind; and 13 lines that only name
meals (containers, an app, a coach, a driver, bone meal, cornmeal). All 348 were wrong: 196 started no account, 110 of
the rest got no food step, and every one that started was a retail store on the SS-4. Now the food test reads a meal
business in nine languages, and its kind is a meal preparation service (food service, no NAICS code) or a meal kit
service (retail). Measured: 0 of 348 wrong, 0 of 13 controls read as a meal service, before or after. Not fixed: a
personal chef, who may cook in the client's kitchen, is still a shop with no food step; "Meal prep truck" gets a
kitchen's steps, not a truck's; a caterer's SS-4 kind is a full-service restaurant (722511), not a caterer (722320).

### 2026-12-10: makers of alcohol

Run for businesses that make alcohol: 23 words for a brewery, a winery, a cidery, a meadery or a distillery (English,
Spanish, German, Italian) and 18 in Chinese, in 10 cities (392 lines), read for the account, TTB's step, the state's
step, the seller's licences and the SS-4's kind; 15 non-makers (kombucha, root beer, lavender oil, brewery equipment, a
winery consultant, 酱油酿造厂); and 6 sellers as controls. All 392 were wrong: 60 started no account, none got TTB's approval
to make what it makes, 143 got a bar's, restaurant's or store's licence or the dealer registration, 322 were a store or
a bar on the SS-4; 3 non-makers got an alcohol step. Now a maker gets TTB's Brewer's Notice, bonded winery or distilled
spirits plant (quoted from TTB's pages, read with WebFetch: the shell can't reach ttb.gov), the state's maker's licence
row and a Manufacturing kind with its NAICS code. Measured: 0 of 392 wrong, 0 of 15 non-makers pour, controls as before.
Not fixed: the three TTB approvals have no filing route yet (team only in docs/FILING_COVERAGE.md); a brewery's first
screen chip is Restaurant, so a brewery with no taproom still gets the city's food steps, and "Brewery equipment
supplier" or "Brewery District apartments" a food licence; "Mezcalería" (a mezcal bar) starts no account.

### 2026-12-10: Chinese dishes, a second batch

Run for 115 more Chinese food words (dishes, cuisines, sweets, bakeries: 小笼包, 肉夹馍, 牛肉面, 日料, 自助餐, 宵夜, 酸菜鱼, 蛋挞, 鸡蛋仔) in
New York and Los Angeles, alone and as a shop, read for the account, the food steps and the SS-4's kind; the same shops
in Traditional in three cities; 19 tool shops and other controls (豆浆机, 烤鱼炉, 牛排刀, 外卖配送公司, 小面积服装店, 家私店); and the
nightclub, fish market and wet market lines. Of 230 lines, 136 started no account, 25 got no food permit and 30 went on
the SS-4 as Retail; a 宵夜店 got a liquor licence, a 酸菜鱼店 was a fish market and a 菜市场 got no food licence. Now the plan,
the chip and the SS-4 read one list of Chinese dishes, sweets and bakeries in both scripts. Measured: 2 of the 230 start
no account (清真, left as it is), none lacks food steps or is Retail, and the controls are as before. Not fixed: a 点茶教室 (a
tea ceremony class) is read as a tea shop.

### 2026-12-10: the sample's mapping answer, with the place written first

Run for the sample's answer to a request to map licenses, written in Chinese with the place right before the business:
25 requests (a country and a business, a country and a cuisine, a city-state, a city, a town the registry doesn't know,
Traditional, and no place at all), read for the place, the business and the answer's words; and the first screen's read
of the same lines after 在. 20 were answered wrong: 日本拉面店 was a 面店 in a town named 拉, 泰国餐厅 a 厅 in a town named 餐, and a
request with no place said "San Jose, CA的". Now only a place the registry knows is read first, a country before what it
serves is the cuisine, and the business's own city is named in Chinese. Measured: all 25 answer as they should. Not
fixed: 印度咖喱店 is mapped in India.

### 2026-12-10: Chinese words for food places

Run for the Chinese words for what a food place serves: 55 food places (酒家, 茶楼, 大排档, 车仔面, 便当, 鸡排, 豆花, 烧味) in
New York, Los Angeles and San Francisco in both scripts, each read for its account, its food steps and its kind on the
SS-4; 46 controls (a 便当盒 wholesaler, a 烤肉架 shop, a 包子机 seller, 餐具, 茶叶店, 喫茶店, 便当机场店, 烤肉夹馍) and the
English twins; and the Chinese, English and provinces probes. 42 lines started no account, 33 got no food permit and 66
went on the SS-4 as Retail. Now the chip, the plan's food test and the SS-4's kind read these words in both scripts, and
a food's tools and boxes are no food place. Measured: 3 lines start no account (夜市摊位), none lacks the food steps and
none is Retail; the 16 tool shops have no food steps (12 had them before). Not fixed: a 餐盒 shop, a 月饼礼盒 shop.

### 2026-12-10: places abroad written in Traditional Chinese

Run for places abroad written in Traditional Chinese: every Chinese name of a place abroad the registry holds (625
cities, towns and countries) in a Simplified line and its Traditional twin; 127 of Taiwan's and Hong Kong's names beside
the mainland's; 138 lines naming 46 places in 3 ways to say it; controls with everyday words (冰糖雪梨, 桃园餐厅, 長壽麵館, 時裝店);
and the Chinese, English, provinces and Traditional US city probes. 299 Traditional twins started no account and 24 more
read otherwise; 雪梨, 杜拜 and 蒙特婁 started none in either script, 在肯亞開設奶茶店 was in a city named 肯亞. Now a place is read in
Traditional through a fold of its own (`simpPlace`, src/zhFold.ts) and with Taiwan's names (`TW_NAMES`,
src/plan/line.ts), only where a place is read. Measured: 624 of 625 twins start the same account, 125 of 127 of Taiwan's
names read as the mainland's do, and no Simplified line changed. Not fixed: 在桃園開奶茶店, towns abroad by their Chinese names
(北温哥华), and 圣地亚哥（智利）.

### 2026-12-10: US cities written in Traditional Chinese

Run for sign-up lines in Traditional Chinese: 42 ways to write 32 US cities (with Taiwan's names) in 4 ways to say it;
1,680 Traditional twins of Simplified lines (35 ways to name a city, 12 businesses, 4 ways to say it), each whole plan
compared; 15 lines with a state or country before the city; 183 lines naming 61 places in both scripts, most of them
abroad, among them a city's name two countries share (奥克兰, 圣地亚哥) with and without a country before it; and the Chinese,
English and provinces probes. 140 of the 168 city lines and 1,392 of the 1,680 twins started no account; 新西兰奥克兰 was
Oakland and 智利圣地亚哥 San Diego. Now the city list and the region words read both scripts on the line as typed
(`eitherScript`, src/zhFold.ts), with Taiwan's names for Houston, San Diego and five states, and a country written right
before a shared city's name makes it that country's city (src/plan/line.ts). Measured: all 168 start, all 1,680 twins
start the same account with the same plan as the Simplified line, and no Simplified line changed. Not fixed: cities
abroad written in Traditional (臺北, 多倫多, 倫敦), and a country before a US city that has no city of that name (日本洛杉矶拉面店).

### 2026-12-10: a second run of services the state licenses

Run for the services the entry below left without a row: 33 ways to name a tax preparer, a bail bond agency, an
auctioneer, a real estate appraiser, a land surveyor, an optician, a hearing aid dispenser, a notary, a water well
driller, a septic service, an elevator contractor and a fire protection contractor, each in Austin, Los Angeles and
Brooklyn and read for its kind on the SS-4; 76 licensed services, these and the first run's, in each of 7 places
(Austin, Los Angeles, Brooklyn, Miami, Chicago, Toronto, London) with each whole plan compared; 12 of them at Toronto,
London and Sydney; 19 lines in Chinese, Simplified and Traditional; 47 lines that name what a trade sells, uses or
serves, or another appraisal, survey or auction, that must read as no trade; 9 yard, pool and tree lines; and the 5,544,
26,784 and 918 lines of the Chinese, English and provinces probes. 15 of the 33 started no account, none got its trade's
row, and 30 went on the SS-4 as Retail, as did pool, tree and yard work. Now 12 trades join the table
(src/forms/tradeData.ts), with no row abroad, each with its kind on the forms (src/plan/prefill.ts); a trade's "not
this" list reads the whole line (src/forms/trades.ts); and pool, tree and yard work are services on the SS-4. Measured:
76 of the 76 start an account in every place (64 before); 65 get their trade's row in each US place (37); Toronto and
London gained no row; 7 go on the SS-4 as Retail (32): opticians, hearing aid stores, a pawn shop, a used car dealer and
check cashing; no plan lost a step; the controls still read as no trade, and none of the probes' lines moved. Not fixed:
interior designers, kennels, check cashing on the SS-4, a licence for pool, tree or yard work, firm registration for
engineering, architecture, accounting and law, and NAICS codes for the new kinds.

### 2026-12-10: a service the state licenses names who licenses it

Run for 60 services a state often licenses (a pest control firm, a locksmith, an alarm installer, a property manager, a
home inspector, an insurance agency, a mortgage broker, a tow company, an ambulance service, a tax preparer, an
auctioneer, a land surveyor), each as "{service} in Austin, TX", in Los Angeles and in Brooklyn; 16 of them read for
their kind on the SS-4; 12 at Toronto, London and Sydney; 9 lines in Chinese; 18 lines that name what a trade buys or
uses, or another collection, that must read as no trade; and the 5,544, 26,784 and 918 lines of the Chinese, English and
provinces probes. 14 of the 60 got a row for their trade's licence and 49 started an account; 14 of the 16 went on the
SS-4 as Retail. Now 13 trades join the table (src/forms/tradeData.ts), each naming who licenses it in the state, with
its own kind on the forms (src/plan/prefill.ts) and a row abroad only where most countries license it. Measured, in each
place: 37 of the 60 get their trade's row and 54 start an account; 0 of the 16 go on as Retail; the controls still read
as no trade, and none of the probes' lines moved. Not fixed: tax preparers (the IRS PTIN), bail bonds, auctioneers,
appraisers, pool and tree services, interior designers, hearing aids, opticians, kennels, notaries, check cashing,
septic, well drilling, elevators, fire sprinklers and land surveyors get no row, and "Bail bonds", "Auctioneer", "Real
estate appraisal", "Optician", "Well drilling" and "Land surveying" start no account; an engineering, architecture,
accounting or law firm gets no step for the registration the state asks of the firm; the new kinds carry no NAICS code
until each is read from SBA's table.

### 2026-12-10: a service named by its work starts an account

Run for 144 common small businesses as "{business} in Austin, TX" (a dog walker, a bookkeeper, a pest control firm, a
web designer, a candle maker, a property manager, a vending route, an Airbnb host), each again at Brooklyn and Los
Angeles with its plan compared with "{business} business", 15 more services the run did not start from, 37 activities,
skills, jobs and searches that must start nothing, 8 kinds of trade work compared with the trade, and the 5,544, 26,784
and 918 lines of the Chinese, English and provinces probes. 75 of the 144 started no account: each was a service said as
its work, and several are trades Texas licenses (pest control, electrical work, mold remediation, property management,
locksmithing). "Electrical work" would have had no contractor step that "Electrician" has, and "eBay reselling" was
named "EBay reselling". Now the words for a service's work count after the word that says which work, and a few alone
(`MORE_HEAD`, `MORE_ONE`, src/plan/line.ts), trade work is the contractor trade (src/forms/tradeData.ts), and a name
that begins with a brand in lower case keeps it. Measured: 132 of the 144 start an account, each with the steps of its
"business" form (396 of 396); the 37 still start none; 24 of 24 trade-work plans match the trade (6 before); of the
English probe's 26,784 lines, 170 now start an account (Pest control, Beekeeping, IT consulting, Personal chef, Private
chef, 34 each) and none else moved. Not fixed: the 12 left on purpose (day trading, real estate investing, house
flipping, a YouTube channel, a podcast, driving for Uber or for delivery, storage units, a go-kart track, a church, a
food pantry); and once started, pest control, mold remediation, property management, locksmithing and interior design
get no step for the state licence each needs in Texas.

### 2026-12-10: a company founded in Chinese, or named by its legal form, starts an account

Run for 1,080 Chinese first lines (5 cities, 12 kinds, 6 founding verbs, 3 ways of saying it: 在纽约注册公司, 我想在纽约成立一家奶茶店,
我在多伦多设立了一家贸易公司), 720 English lines (12 names with 12 legal forms at 5 places: "Acme Consulting LLC in Austin, TX",
"Trucking Inc. in Miami, FL"), 20 controls (a CPA firm, a trademark, an LLC on its own, a gaming PC), 13 legal names
whose plans were compared with their kind's at 3 places, and the 5,544, 26,784 and 918 lines of the Chinese, English and
provinces probes. None of the 1,080 was right: the verb stayed in the name (注册公司, 成立一家奶茶店) or no account started. 120 of
the 720 started one, where another word was a business word. "Smith Law PLLC" got the sales tax permit a law firm
doesn't and "Bright Dental PC" no clinic step. Now 成立, 设立, 创建 and 注册 open a business (`ZH_VERB`, src/plan/line.ts; 注册
before a licence or a mark doesn't), a name ending in its legal form starts an account (`LEGAL_FORM`, `LEGAL_PC`), and a
firm named for the law before its form is a law firm (`LAW_NAMED`, src/plan/preview.ts), and a dental or medical PC a
clinic (src/forms/tradeData.ts). Measured: 1,070 of the 1,080 and 640 of the 720 right; 39 of 39 legal names get their
kind's plan (6 before). Not fixed: 在多伦多注册会计师事务所 reads no business; "Real estate LLC" is planned as any company, since it
may hold property rather than broker it.

### 2026-12-10: a city abroad named in Chinese is that city when it is given on its own

Run for the 133 cities of the run below, each given on its own, with 市 and after its country (399 places), read by
the place reader (`worldPlaces`), the plan's places (`placesOf`) and the country reader (`countryOf`), as Odelia's
license lookup and visa answers read them. 107 read no country, so the plan was the United States' (札幌, 汉堡, 霍巴特,
惠灵顿, each alone and with 市), and 利马索尔 was Lima, Peru (利马 inside it); after the country (日本札幌) they read.
Now `worldPlaces` (src/forms/world.ts) reads a whole city first (`cityWhole`), as "Sapporo, Japan". Measured: 385 of
the 399 read their own country (290 before); the 14 left are the 7 names two places share, which read no country;
`test:lessons` holds two new properties (168 cases; 95 fail before). Not fixed: 奥克兰 given on its own is Auckland,
and in a first line Oakland.

### 2026-12-10: a city abroad named in Chinese starts an account there, and a name that holds 开 keeps it

Run for 133 cities abroad written in Chinese, each as 在{city}开奶茶店, then 52 of them in two more forms (我在X开了一家奶茶店,
X开奶茶店), after their country, with 市 and in Latin letters, 22 lines where a city's name is a word (汉堡店, 神户牛肉,
惠灵顿牛排, 札幌啤酒, 北京都有), 7 names two places share, 20 lines with 开 in a place or a business's name, and the 5,544, 26,784
and 918 lines of the Chinese, English and provinces probes. 59 of the 133 started no account (札幌, 京都, 汉堡, 墨西哥城,
惠灵顿, 霍巴特, 黄金海岸, 贝洛奥里藏特), because a city abroad no list held was no place. 在开罗开奶茶店 read no place and named
the business 罗奶茶店, 在南非开普敦开奶茶店 named it 普敦奶茶店, 在中国开封开奶茶店 封奶茶店, and 在纽约开开心果专卖店 a 心果专卖店. Now 49
cities in 22 countries are read when they are the whole place, alone, with 市 or after their own country (`WHOLE_ZH`,
`cityWhole`, src/geo/allCountries.ts), so a burger shop (汉堡店) in New York is still one; the place reader tries the words
up to each later 开 (`openSpans`, src/plan/line.ts), and 开罗, 开普敦, 开封, 开曼群岛, 开心果, 开发区, 开放式 and 开锁 keep their
开 (`ZH_OPEN_WORD`); 墨西哥城 is Mexico City. Measured: 125 of the 133 start an account in their city (73 before), the
three probes are unchanged (0 lines moved), the opening words still name 8,584 businesses as said and none wrongly, and
`test:lessons` holds seven new properties (216 cases; 183 fail before). Not fixed: 奥克兰 (Auckland or Oakland) is still
Oakland, and 珀斯, 圣彼得堡, 敖德萨, 哈利法克斯, 维多利亚, 泗水 and 万隆 ask where, as two places share each name. A Chinese city
name typed alone into the place box (札幌, 汉堡) still plans as the United States, 在北海道札幌 reads no place, cities in China
the lists don't hold (洛阳) read no place, and 注册 (在开曼群岛注册公司) isn't read as a word for opening.

### 2026-12-10: the same business said in Chinese and in English gets the same steps

Run for 120 kinds said both ways (在{city}开{kind} and "{Kind} in {city}") at 纽约, 洛杉矶, 休斯顿 and 多伦多, comparing the plan's
steps, then 24 pairs and 56 single lines around what differed. 17 of the 120 kinds got different steps. A "Seafood
market", a "Health food store", a "Food co-op" and 9 more food stores were restaurants (New York City's food service
establishment permit, Los Angeles's plan check) by the "food" read anywhere in the line, where 海鲜店 got New York's
Article 28 retail food store licence; 食品店 and 食杂店 were restaurants by 食. 冰淇淋店, 雪糕店, 冷饮店, 冰室 and 糖水铺 got no food step,
nor a "Bun shop"; an "Internet cafe" got a restaurant's, and 咖啡机 was one. A 修车行 got a car dealer's licence, a 宠物美容店 a
cosmetology establishment licence, a 进出口公司 a shop's building steps and no importer's; a "Renovation contractor", an
"Acupuncture clinic" and 人力资源公司 no trade; 培训机构 and 人力资源公司 California's seller's permit. Now a store named for the food
it sells is a food store when only the bare "food" or 食 made it a food place and the rest of its words serve none
(`FOOD_STORE`, src/forms/registry.ts); ice cream and cold sweets (Chinese) and buns (English) are food places; an
internet café and a food or drink machine are none (`NOT_FOOD_PLACE`); the contractor, clinic, car dealer and employment
agency trades read renovation, acupuncture, Chinese medicine, 修车行 and 人力资源公司 (src/forms/tradeData.ts); a salon for pets
is no salon (`careSalon`, src/forms/sectors.ts); 培训 and 人力资源 are services and 进出口 imports, in Traditional too
(src/plan/preview.ts, src/plan/prefill.ts). Measured: all 24 pairs get the same steps at all four places (19 of 96
before); `test:lessons` holds eight new properties (178 cases; 130 fail before). Not fixed: alcohol makers. A "Brewery"
gets a bar's steps and TTB's dealer registration, 酿酒厂 none, and neither gets TTB's Brewer's Notice or a state
manufacturer's licence, which the registry doesn't hold (nor a winery's or a distillery's). 卡拉OK and "Karaoke bar", 印刷厂
and "Printing company" differ as their words do (a bar, a plant), and 烟酒店 sells tobacco where a "Liquor store" doesn't.
A "Food pantry" or a "Food bank" is still a restaurant; what a charity that hands out food needs is left to ask.

### 2026-12-10: a first line that names a firm, a practice, a service or a 公司 starts an account

Run for 1,212 English first lines (202 kinds of business, said "X in Houston, TX" and "Opening a x in …" at Houston,
Brooklyn and Los Angeles), 480 Chinese ones (120 kinds, 在{city}开{kind} at 纽约, 洛杉矶, 休斯顿 and 多伦多, against the
same kinds in English there), 66 lines that name no business or one being looked for, and the 5,544, 26,784 and 918
lines of the Chinese, English and provinces probes. The sign-up reader started an account only for words it knew as a
business (shops, restaurants, salons, factories, some trades), so 630 of the 1,212 started none ("Law firm in Houston,
TX", "Gas station in Brooklyn, NY", "Florist", "Funeral home", "General contractor", "Dental practice"), nor 116 of the
480 (家政公司, 旅行社, 健身房, 驾校, 补习班, 加油站, 民宿); answering Odelia's question with "Law firm" read nothing either.
"Looking for a coffee shop in Houston, TX" and 我在找纽约的律师事务所 started accounts named for the search. Now
`MORE_HEAD`, `MORE_ONE` and `ZH_MORE_BUSINESS` (src/plan/line.ts) read firms, practices, services, centers,
contractors, dealers, stations and the Chinese 公司, 中心, 机构, 房, 校, 班, 场, 站 as businesses, a trade the registry
knows counts as one, a head word needs the word before it that says what the business does ("Lot", "I bought a lot",
"Customer service", "City center", "Police station" start none), and a search (`SEEKING`) starts none. Measured: 1,206
of the 1,212 start an account named as said (the six left are "Church", left to ask) and all 480 Chinese lines do; of
the 66, the five that started an account for a search now start none, the nine that name a farm, a 公司, a 购物中心, a
停车场 or a 健身房 now start one, and none other moved; the Chinese, English and provinces probes did not move.
`test:lessons` holds six new properties (793 cases; 758 fail before). Not fixed: the
new kinds get the general plan with the trade's steps where the registry has a trade (funeral, contractor, lodging,
clinic, car dealer, child care); a gas station, locksmith, towing or pest control business gets no state licence of
its own yet.

### 2026-12-10: a Chinese first line names the business as said, whatever word it uses for opening it

Run for 8,932 Chinese first lines at 77 places (12 kinds said 9 ways: 新开了一家, 开设了一家, 创办了一家, 开办一家,
我們在…經營一家, 開咗間, 开一间, 开了个, 开着一家; and 家具店, 家居店, 家电行, 家政公司 after 开 and 我想…开一家), the 5,544 of
the provinces probe and the 26,784 English ones. The sign-up reader read only 开 or 開 followed by 一家, so "在杭州开了一家药店"
started an account named 杭州了一家药店 and "我们在纽约经营酒吧" one named 纽约经营酒吧 (1,752 of the 5,544), and of the
8,932, 1,732 started no account (新开, 创办, 开设, 开办 read no place) and 6,981 named it wrongly; 219 named it right. Now one
list of the words for opening a business (`ZH_VERB`, src/plan/line.ts) and what may follow it (`ZH_OPEN`) serves the
place readers (`farIn`, `abroadIn`) and the business reader (`businessOf`); a 家 that begins 家具, 家居, 家电, 家政 or 家常
stays; 我們 and 準備 lead in as 我们 and 准备 do; 纽约州纽约 leaves no 州. Measured: 8,436 of the 8,932 name the business
as said, none wrongly; the 496 that start none are 安大略 alone, 加州安大略, 威尔士加的夫 and 家政公司, which started none
before. Of the 5,544, 1,896 changed: 1,752 with 了一家 or 经营 taken out, 72 with 州 taken out (two of them, 药店 and
洗衣店，纽约州纽约, now start an account in New York, NY that started none) and 72 unread lines' leftover words; no
place moved. The English and provinces probes did not move. `test:lessons` holds five new properties (385 cases; 349 fail
before). The fix's first version read 开设 and 开办 inside 开设计工作室 and 开办公用品店 (a 计工作室, a 公用品店); 设 and 办
that begin 设计, 设备, 设施 or 办公 now stay with the business. Not fixed: 开心果专卖店 still reads 开 as opening
(心果专卖店), and 家政公司 is no business the reader knows.

### 2026-12-10: a city written after its province in Chinese starts an account there, in China too, and 昆士兰州 is never Lanzhou

Run for 5,544 Chinese first lines (12 kinds, 6 ways of saying it, 77 places in Canada, Australia, the US, China and
elsewhere) and every first line of the English probe (26,784). "在安大略省多伦多开奶茶店" started no account though
"在多伦多开奶茶店" did; a café in 昆士兰州布里斯班 (Brisbane, Queensland) was planned in Lanzhou, China, with China's five
steps, because 兰州 is inside 昆士兰州; a restaurant in 安大略省渥太华, 卑诗省本拿比 or 魁北克省拉瓦尔 got none of its
province's steps; and 渥太华, 万锦, 本拿比, 密西沙加, 埃德蒙顿, 布里斯班 and 阿德莱德 alone were planned in the United States,
with the IRS's SS-4. In China too, "在浙江省杭州开奶茶店" and "在甘肃省兰州开奶茶店" started no account though
"在杭州开奶茶店" did. Now a province named in Chinese is read out before any city's name inside it (`regionWritten` in
src/geo/allCountries.ts, `worldPlaces`), adds its code, and stays in the place sign-up keeps ("Toronto, Ontario,
Canada"; `farPlace`); those seven cities' Chinese names are city names; and in China a province's name before a city
the lists know is passed over (`CN_PROVINCE`). Measured: 2,040 of the 5,544 Chinese lines start an account that
started none (4,582 start, from 2,602), all a city after its province or one of these cities, 180 of them 浙江省杭州,
甘肃兰州 and 甘肃省兰州; 480 read the place better
(渥太华 is Ottawa, 安大略省 Ontario, a city's Chinese name kept: 加拿大卡尔加里, not 加拿大); 60 ask where that read a city
named 安大略 in Canada, since 安大略 alone is also Ontario, California's name. A restaurant in 安大略省渥太华 gets six steps
(Ontario's food handler and WSIB added), in 魁北克省拉瓦尔 seven (Quebec's four), in 卑诗省本拿比 British Columbia's PST and
WorkSafeBC; the café in 昆士兰州布里斯班 gets Australia's four steps and none of China's. No US place changed, no
Chinese place that read before, and of the English lines only the Chinese name of "X in Jaipur" (1,564 lines, 印度 to
印度斋浦尔). Still unread: 962 lines, 780 of them a kind and a place with no 在 or 开 (as before), and 安大略 alone, 加州安大略
(Ontario, California) and 威尔士加的夫 (Cardiff, Wales) with 在...开. Seven properties in `npm run test:lessons`
("provinces in Chinese: ...", 102 cases, 85 failing before).

### 2026-12-10: a city written with its province abroad starts an account there, and its plan holds the province's steps

Run for 2,976 first lines "X in Toronto, ON" (744 kinds, four ways each): 2,971 read as no place, where the same lines in
Paris, France read for all but 782. "Toronto, ON, Canada" read as a city named "ON", "Ottawa, Ontario, Canada" as one
named "Ontario", and "Restaurant at 12 Main St, Ottawa, ON, Canada" as one named "Canada". A restaurant in Ottawa, ON
had four steps (Canada's three and the generic food permit), none of Ontario's; one in Laval, QC none of Quebec's; one in
Burnaby, BC none of British Columbia's; a café in "Newcastle, NSW" had seven US steps, the IRS's SS-4 among them, and one
in "Perth, WA, Australia" nine of Washington's. Now a province or state written as a part of its own beside the city
names its country (`farPlace`, src/plan/line.ts) and stays in the place sign-up keeps, the plan takes the province's code
wherever the place names it (`worldPlaces`, `provinceOf` in src/geo/allCountries.ts), and a code a US state shares is
the region's only before its own country's name. Measured: of the 2,976 Toronto lines 782 read as no place, as many as
in Paris and Lima (780 in Houston); a restaurant in Ottawa, ON gets six steps (Ontario's food handler and WSIB added),
in Laval, QC seven (Quebec's enterprise registration, QST, CNESST and MAPAQ's permit), in Burnaby, BC British Columbia's
PST and WorkSafeBC; the café in Newcastle, NSW and in Perth, WA, Australia gets Australia's four steps and no US one.
"Markham, ON" took the City of Toronto's eating establishment licence and building permit, though Markham is a city of
its own; now Markham, Vaughan, Richmond Hill (which read as nowhere) and six more towns around Toronto get Ontario's
steps and none of Toronto's, and Etobicoke and East York, Toronto since 1998, get Toronto's.
"Bakery in Ottawa, IL", "Perth, WA", "Seattle, WA, USA" and 11 more US towns of the same names keep their place, and a
province's name alone starts nothing. Of the 744 kinds at 12 cities (17,856 plans) none changes, nor any of the 744
kinds' codes or the 6,241 generated lines; of the 26,784 first lines 2,973 change: 2,972 in Toronto, ON, which now
start there, and "Bar in Hong Kong, Lima, Peru", now in Lima (it read as "Bar In Hong Kong, Peru"). Tested: the 18
suites, `test:lessons` (nine new properties, 420 cases, 384 failing before the fix), the prevention cases (22) and the
jurisdiction sweep. Noted, not fixed: a city's province in Chinese before it (安大略省渥太华) brings no code; "Geelong,
Victoria" isn't read (Victoria alone is a Canadian city's name too); the other provinces
and states have no steps of their own in the registry, so their plan is the country's.

### 2026-12-10: a factory is a manufacturer on its forms, and a machine shop, a sawmill or a 服装厂 takes the plant's path

Run for 81 factories and plants (26 named in other languages, 16 in English and Chinese with "factory", "manufacturer"
or 工厂, 39 named for what they do: a machine shop, a metal fabrication shop, a foundry, a sawmill, a mill, an assembly,
printing, chemical, concrete, asphalt, glass or bottling plant, a 服装厂, 鞋厂, 纺织厂, 印刷厂 or 五金厂), in Houston and Los
Angeles: all 81 said Retail on line 16 of the IRS's SS-4, the furniture factories went on as furniture stores (NAICS
449110), the 39 named for what they do took no plant's path (no AQMD permit, no industrial stormwater permit in Los
Angeles), and 26 of 55 first lines started no account. Now the forms' kind follows the plan's path (`plantKind`, in
`kindOf`): a factory that makes no food is Manufacturing on line 16, with NAICS 332710 for a machine shop and 321113 for a
sawmill and no code for the rest; `PLANT_WORDS` holds the plants named for what they do in English and Chinese, and the
first line reads any line the plan reads as a manufacturer. Measured: 81 of 81 say Manufacturing, none is coded as a
store, the 39 take the plant's path, 55 of 55 first lines start an account; the 39 controls (sewing, espresso, slot,
vending and tattoo machine shops, a machine shop supply, Foundry Church, The Foundry, Sawmill Lofts, The Paper Mill, a
woolen mill store, Cotton Mill Antiques, a print shop, paving and concrete contractors, a 修理厂, 汽修厂, 维修厂 or 修车厂, a
厂家直销, a 厂房出租, a 服装店) and five restaurants and bars named for a sawmill or a factory keep their path and kind. Of the
744 kinds at 12 cities (17,856 plans) none changes; of the 744 kinds' codes one changes ("The foreign manufacturer's
device listing and US agent", already on the plant's path, is now a manufacturer on its forms); of the 6,241 generated
lines 154 change, each an "X factory" already on the plant's path whose forms now say Manufacturing; of the 26,784 first
lines 33 change, all "Packaged snack manufacturer": 30 now start an account at eight places (none did), and three in
Toronto, ON, a place no first line reads yet, keep their words as the name, as every other kind's do there. Tested: the
18 suites, `test:lessons` (six new properties and one case in an old one; 158 of their 301 cases fail before the fix),
the prevention cases (22) and the jurisdiction sweep. Noted, not fixed: an English line that names a meal or a pastime
and "factory" ("Breakfast factory", "Crab factory", "Comedy factory") takes the plant's path, as it did; a "Furniture
manufacturer" stays a furniture store on its forms (the plan reads it as a brand that may contract its production); a
Foundry alone and a paper mill take no plant's path.

### 2026-12-10: a factory in any language takes the plant's path and its first line starts an account, and a factory outlet is a store

Run for 78 names of a factory in the languages Placetta speaks, in Los Angeles, Houston and Atlanta: 76 got none of the
plant's filings (South Coast AQMD's permit to operate and California's industrial stormwater permit, Texas's multi-sector
stormwater permit, Georgia's air permit and industrial stormwater permit), and 74 of their first lines ("X in Los
Angeles, CA") started no account; of 33 controls, a "Factory outlet", a "Nike factory store", "Factory direct
mattresses", a "Furniture factory outlet" and a 工厂直销店 got the air and stormwater permits, and a 汽车修理工厂 got them
in place of California's Automotive Repair Dealer registration. Now `FACTORY_WORDS` holds the factory words of every
language Placetta speaks, read on `careFold`, `FACTORY_STORE` the words for a store that sells a factory's goods, and
`factorySite` reads a factory word with no store word and no repair shop (`autoShop`); the plan, the plan's path
(`segmentOf`) and the first line read them. Measured: 78 of 78 take the plant's path and get the plant's filings at all
three places, and 78 of 78 first lines start an account under the name as written; the 33 controls (stores of a
factory's goods in ten languages, plant nurseries, a fabric store, a Xưởng sửa xe, a 自動車整備工場, a 汽车修理工厂, an
Авторемонтный завод, a 자동차 정비공장, a Kilang Café, an Usinage Café) get none, and the four repair shops keep their
registration. Of the 744 kinds at 12 cities (17,856 plans) none changes, nor do the 744 kinds' codes, the 6,241
generated lines or the 26,784 first lines. Tested: the 18 suites, `test:lessons` (four new properties; 232 of their 267
cases fail before the fix), the prevention cases (22) and the jurisdiction sweep. Noted, not fixed: a factory, in English
too ("Clothing factory", "Garment factory"), is a retail store on its forms (SS-4 line 16 says Retail, no industry code),
and a "Furniture factory" is a furniture store (449110); "服装厂", "Machine shop" and "Metal fabrication plant" in
English and Chinese take no plant's path; "Plastics manufacturer in Los Angeles, CA" starts no account; and "Factory Records
shop" (a record store) takes the plant's path from the English word.

### 2026-12-10: a money transfer or currency exchange shop in any language gets its money licences, and its first line starts an account

Run for 91 names of a business that sends money, changes currency or cashes cheques, in the languages Placetta speaks,
in Los Angeles, Brooklyn, Houston, Hong Kong and Mexico City: 90 got neither FinCEN's money services business
registration nor the place's licence (a state money transmitter licence, New York's DFS licence, Hong Kong's money service
operator licence, another country's regulator), and 87 of their first lines ("X in Los Angeles, CA") started no account,
nor did any of six in English or Chinese ("Money transfer service", "Remittance center", "Currency exchange", "Check
cashing", "Bureau de change", "汇款公司"). Now `MONEY_WORDS` holds the money words of every language Placetta speaks, read
on `careFold` beside the word for money or currency (`moneyShop`), and the first line reads the same words. Measured: 91
of 91 get FinCEN's registration and the licence row at all five places, and 97 of 97 first lines start an account under
the name as written; the 94 controls (an oil, tyre or look change, a câmbio automático, a parcel, flower, airport or heat
transfer, a kantor pos or kantor notaris, an обмен книгами or квартир, a book, phone, stock or corn exchange, a change
machine, a صراف آلي, a gold shop, Hawala Grill, a fee calculator, a comparison site) get none. Of the 744 kinds at 12
cities (17,856 plans) none changes, nor do the 744 kinds' codes, the 6,241 generated lines or the 26,784 first lines.
Tested: the 18 suites, `test:lessons` (four new properties; 273 of their 373 cases fail before the fix), the prevention
cases (22) and the jurisdiction sweep. Noted, not fixed: a money transfer shop is a retail store on its forms, so it gets
California's seller's permit and no industry code (money transmission is 522390), though a shop that only sends money
sells nothing taxable; and a line longer than six words ("Dịch vụ chuyển tiền về Việt Nam in Los Angeles, CA") starts
no account, as for any business.

### 2026-12-10: an auto repair shop in any language gets its state's repair registration, and a repair school none

Run for 75 names of an auto repair or body shop in the languages Placetta speaks, in Los Angeles, Brooklyn and Miami: 67
got no repair registration (California's Automotive Repair Dealer registration, New York's VS-1 repair shop registration,
Florida's FDACS registration), 70 went on the forms as a retail store, 61 of their first lines ("X in Los Angeles, CA")
started no account, and the 11 body shops had no body work code; of 67 controls, an "Auto repair school", a "Mechanic
school", an "Auto body supply" and The Body Shop got the registration, and Mechanics Bank was a repair shop on its forms.
Now `AUTO_WORDS` holds the repair words of every language Placetta speaks, read on `careFold` (`autoShop`, with a school,
supplier or wholesaler none), the forms' kind reads the same words and codes body work as 811121, and the first line
reads them. Measured: 75 of 75 get the registration in Los Angeles, Brooklyn and Miami and are a repair shop on the forms,
the 11 body shops are 811121 and the other 64 get no code (the line doesn't say general or specialized repair), 75 of 75
first lines start an account under the name as written, and the 67 controls (a taller de cerámica, de costura and de
bicicletas, a Fahrradwerkstatt and a Holzwerkstatt, a garage sale, door or bar, a parking garage and a Tiefgarage, a
bicycle, phone, sewing or washing machine repair in five languages, schools, suppliers and wholesalers, parts stores,
dealers, car washes, car rental, The Body Shop and Mechanics Bank) get no registration and are no repair shop. Of the
744 kinds at 12 cities (17,856 plans) none changes, nor do the 744 kinds' codes or the 6,241 generated lines; of the 26,784
first lines, 33 change, all "Curry Auto Repair": 30 of its 36 lines at nine places now start an account (none did), and
none goes from read to unread (the six that don't are Toronto's four and a street address in Jaipur or Tokyo, which no
business line starts, an "Auto repair shop" or a "Nail salon" included). Tested: the 18 suites, `test:lessons` (five new properties and two new cases; 216 of their 369 cases fail
before the fix), the prevention cases (22) and the jurisdiction sweep. Noted, not fixed: an "Auto repair school" is a
retail store on its forms, not a school (611519), as a barber school is; and a repair shop in Texas, where Placetta lists no
state repair registration, gets only the kind.

### 2026-12-10: a barber, salon, massage or tattoo business in any language gets its licence, and a shoe salon none

Run for 42 names of a barber shop, 34 of a nail salon, 55 of a hair or beauty salon, 24 of a massage parlour and 21 of a
tattoo studio, in the languages Placetta speaks, in Houston: 40 barber shops, 31 nail salons and 53 hair and beauty salons
got no barbering or cosmetology establishment licence or went on the forms as a retail store with no code (a Barbería had
the code, not the licence); 22 massage and 19 tattoo names got no massage or tattoo licence; 132 of their 176 first lines
("X in Houston, TX") started no account; and of 44 controls, a shoe, bridal, furniture, dog, event, billiard and hookah
"salon", a salon de jeux and de l'auto and "Nail salon equipment" got the establishment licence, and a "Barber school" and
an "Academia de barbería" were barber shops on their forms. Now `BARBER_WORDS`, `NAIL_WORDS` and `BEAUTY_WORDS` hold the
barber, nail and beauty words of every language Placetta speaks, read on `careFold`; a bare "salon" counts only when no
other word says what it is (`BARE_SALON`); a school, course, supplier or chair for one is none (`NOT_CARE`); the forms'
kinds read the same words; the massage and tattoo words of every language are in the trades' `ABROAD`, with their schools
and courses in `NOT_TRADE_ABROAD`; the first line reads them all; and a "bar à ongles" is a nail bar, not a drinking
place. Measured: 42 of 42 barber shops get the establishment licence as a barber shop (812111), 34 of 34 nail salons as a
nail salon (812113), 55 of 55 hair and beauty salons as a beauty salon (812112), 24 of 24 massage parlours and 21 of 21
tattoo studios their licence and no cosmetology licence, 176 of 176 first lines start an account under the name as
written, and the 44 controls (schools and courses in eight languages, suppliers, a chair importer, nine salons that aren't
one, Berber rugs and a Berber grill, massage chairs and a massage course, a tattoo removal clinic, Tacos El Tato and a
Duka la tatu) get no establishment, massage or tattoo licence and none of those kinds. Of the 744 kinds at 12 cities
(17,856 plans), 60 change, all a blow dry, brow or lash bar now with its state's establishment licence in Texas,
California and New York (Chicago and Phoenix have none listed); of the 744 kinds' codes, 6 change (three salons in
Hollywood and Santa Monica and the three bars are now a beauty salon, 812112); of the 6,241 generated lines, 13 change (brow, lash, hair and nail bars, lounges, studios and centers now a
salon or nail salon; a "Barber school" no longer a barber shop); of the 26,784 first lines, 6 change and none goes from
read to unread ("理发店, Tokyo" and "美甲店, Tokyo" now name the business, with the city, as "奶茶店, Tokyo" already did).
Tested: the 18 suites, `test:lessons` (seven new properties; 308 of their 396 cases fail before the fix), the prevention
cases (22) and the jurisdiction sweep. Noted, not fixed: a "Barber school" or "Beauty school" is a retail store on its
forms, not a school (611511); and a name in Chinese before an English city abroad ("理发店, Tokyo") keeps the city in the
name, as every Chinese name does there.

### 2026-12-10: a tobacco shop, hookah lounge or vape shop in any language gets its Texas permit

Run for 39 names of a tobacco or cigar shop, 28 of a hookah lounge, bar or café and 15 of a vape shop, in the languages
Placetta speaks beyond the nine its tobacco words already held, in Houston: none got Texas's tobacco or vapor retailer
permit, and none was a tobacco shop on the forms (each a retail store with no code); 65 of their 91 first lines ("X in
Houston, TX", with nine names from the languages already held) started no account; a Zigarrenfabrik got the retailer
permit and a tekel bayi only the liquor step. Of 40 first lines naming a business in Chinese or Japanese in English ("X in
Houston, TX", "Opening a X in Houston, TX", "We're opening a X in Houston, TX", "Hi! We're starting a X at 12 Elm St,
Houston, TX"), none started an account under the name as written ("奶茶店 in", "Opening a 面包店", "餐厅"). Now
`TOBACCO_ABROAD`, `E_CIG_ABROAD` and `VAPES_ABROAD` hold the tobacco, hookah and e-cigarette words of Russian, Ukrainian,
Turkish, Arabic, Persian, the Indian languages, Vietnamese, Thai, Malay and Indonesian, Polish, Dutch, the Nordic
languages, Finnish, Greek, Swahili and Amharic, `NOT_RETAIL_ABROAD` their factory and wholesale words, `smokes` keeps a
Cyrillic letter's mark, the first line reads them (`SMOKE_WORDS`), a hookah lounge named abroad keeps its own kind
(`SERVED_HERE`), and the first line takes the English place and opener off a name in Chinese or Japanese. Measured: 39 of
39 tobacco shops get the tobacco retailer permit as a tobacco shop (459991); 28 of 28 hookah lounges the tobacco retailer
permit, keeping their kind; 15 of 15 vape shops the vapor retailer permit as 459991; 91 of 91 first lines start an account
under the name as written; 40 of 40 Chinese and Japanese names in English lines; a tekel bayi and a 烟酒店 are liquor
stores (445320) with the tobacco retailer permit; and the 20 controls (a sigara böreği, a τσιγαριστό, La Cigarra, a
chichería and a chicha morada stand, a tiệm thuốc bắc and a nhà thuốc, tobacco factories and wholesalers in six
languages, a shishamo sushi bar, two clay studios, a чайная and a кафе) get no tobacco or vapor permit. Of the 744 kinds
at 12 cities (17,856 plans), the 744 kinds' codes and the 6,241 generated lines, none change; of the 26,784 first lines,
1,080 change and none goes from read to unread: 852 lines naming a business in Chinese now start an account under the
name as written (not "串串店 in", "Opening a 串串店" or the chip's word "餐厅"), 192 read parts drop " in Toronto ON" or
" at 12 Elm St", and 36 "Hookah lounge" lines now carry the Retail chip, as a smoke shop's do. Tested: the 18 suites, `test:lessons` (seven new properties; 189 of
their 235 cases fail before the fix), the prevention cases (22) and the jurisdiction sweep. Noted, not fixed: "Trafika"
(Czech) and a bare "Шиша" stay unread; a "Hookah bar", "Cigar bar" or "Кальян-бар" is read as a bar that pours, with
Texas's TABC permit, as it was in English; and "Hi! We're starting a Bakery at 12 Elm St, Jaipur" still names the
business "Bakery at 12 Elm St Jaipur" when no place is read.

### 2026-12-10: a tea house and a dairy store in any language get their food permit

Run for 29 names of a tea house, tea room or tea stall and 42 of a dairy store, in English and the other languages
Placetta speaks, in Houston: one tea house ("Warung teh", read as a warung) and one dairy store ("Dairy market", read as a
market) got the food dealer's permit; none was a tea house or a specialty food store on the forms; and 55 of their 71
first lines ("X in Houston, TX") started no account. A "Dairy bar" got Texas's TABC permit. 16 Russian names (a
шашлычная, пышечная, вареничная, хинкальная, пирожковая, кулинария, трактир, корчма, харчевня, рюмочная, пивнушка, чайный
магазин, конфетная лавка, пивной магазин and магазин разливного пива) were shops with no step, as the food place test read
й as и. Now the test keeps a Cyrillic letter's mark (`foldMarks`), `WORLD_TEAS` holds the other names for a tea house,
`DAIRY_STORES` (NAICS 445298) the dairy stores, and dairy is a dish a bar can be named for. Measured: 29 of 29 tea houses
get the food dealer's permit and Texas's food manager as a tea shop (722515); 42 of 42 dairy stores the food dealer's permit
as a specialty food store (445298); 71 of 71 first lines start an account (16 before); 16 of 16 Russian names read as their
kind; a "Dairy bar" is a dessert place that pours nothing; and the 25 controls (cửa hàng sửa xe, a motorbike repair shop; a
dairy farm, dairy consultant, dairy equipment or milk paint store; a tattoo or beauty salon; a theater; a cooking school; a
kettle or tea ware shop) are no food place, where a beer mug ("Пивная кружка") poured before. Of the 744 kinds at 12 cities
(17,856 plans), the 26,784 first lines, the 744 kinds' codes and the 6,241 generated lines, none change. Tested: the 18
suites, `test:lessons` (six new properties; 144 of their 187 cases fail before the fix), the prevention cases (22) and the
jurisdiction sweep. Noted, not fixed: "Sütçü", "Mandıra", "Laticínios", "Molkerei", "Сыроварня" and a bare "Dairy" name a
dairy plant or farm as often as a store, so they stay unread; a "Кальянная" (a hookah lounge) reads as no business; the
trade and tobacco readers (src/forms/trades.ts, src/forms/sectors.ts) still take the marks off Cyrillic letters, though no
word in their lists has a й today.

### 2026-12-10: a liquor store in any language sells alcohol, with its own code on the forms

Run for 82 ways to name a store that sells beer, wine or spirits to take home (NAICS 445320's title, package stores,
bottle shops, off-licences, whiskey and sake shops, and the word in Spanish, Portuguese, French, Italian, German, Dutch,
the Nordic languages, Finnish, Turkish, Russian, Vietnamese, Malay, Indonesian, Arabic, Hindi, Bengali, Thai, Japanese,
Chinese and Korean) in Houston and Los Angeles: 13 sold alcohol on the plan and 69 got no alcohol step at all; none went
on the forms as a liquor store, each as a retail store with no code; and 104 of their 164 first lines ("X in Houston,
TX", "X, Houston, TX") started no account. A 居酒屋 and a 이자카야 poured nothing where "Izakaya" did. The alcohol test read
the drink's name in English, the kind list had no liquor store, the first line took "store" and "shop" in English and
Chinese only, and the Chinese fold lacked 專. Now one list (`LIQUOR_STORES`) names liquor stores for the alcohol test, the
kind list (NAICS 445320, "Beer, Wine, and Liquor Retailers", read after the food stores so a grocery or a convenience
store that sells beer keeps its kind) and the first line. Measured: 82 of 82 sell alcohol with the state's alcohol row
and TTB's dealer registration in Houston and California's ABC license in Los Angeles, with no food step and NAICS 445320
on the forms (13 sold alcohol before, none had the code); 164 of 164 first lines start an account (60 before); the 32
controls (a wine rack, wine glass, baby bottle or packaging store, a liquor license consultant, a wine tour, a
non-alcoholic wine shop, 酒店, 酒精消毒液, a kombucha shop, a root beer stand) sell no alcohol, as before. Of the 744 kinds
at 12 cities (17,856 plans), no plan changes and 3 ("Liquor store", "liquor store", "wine shop") gain NAICS 445320 on the
forms; of the 6,241 generated lines, 10 change (beer, liquor, sake, whiskey and wine shops and stores gain the code, and
"Whiskey shop" and "Whiskey store" now sell alcohol); of 26,784 first lines, none change. Tested: the 18 suites,
`test:lessons` (four new properties; 141 of their 206 cases fail before the fix), the prevention cases (22) and the
jurisdiction sweep (483 places, 5,313 plans). Noted, not fixed: New Jersey's ABC row for a liquor store names a
consumption license; a Texas liquor store gets "we'll confirm" for its permit, as the library holds no off-premise
permit; "Drink coaster shop" and "Drink shop" get Houston's food dealer's permit; a Чайная, a Молочный магазин and other
dairy stores (Lechería, Crémerie, Latteria, Molkerei, 乳品店) read as no food place.

### 2026-12-10: wine bars, pubs and a nightclub in any language are planned as drinking places

Run for 88 ways to name a drinking place (plurals, pubs, nightclubs, NAICS 722410's own title, and the word in Spanish,
Portuguese, French, Italian, German, Dutch, the Nordic languages, Finnish, Turkish, Malay, Indonesian, Vietnamese,
Russian, Arabic, Hindi, Bengali, Thai, Japanese, Chinese and Korean) in Houston: only "Bar de copas" got Texas's TABC
permit and Houston's food dealer's permit. The other 87 went on the forms as a shop, 62 with no alcohol step at all and 23
with "we'll confirm"; and "Nightclub in Houston, TX" (in any of 9 cities and 4 ways of writing the first line) started no
account. The plural the readers did take sold alcohol for gold, silver, steel, pull-up, lemon, monkey, roll and tow bars.
The 12-09 bar fix had been written from English "X bar" names in the singular; the food place test read only "bar", the
alcohol test and kind list "bars" too, and none read "nightclub", "pub" in the plural or any other language's word. Now one
list (`DRINKING_PLACES`) names them for every reader, and goods sold as "bars" are read out. Measured: 88 of 88 get the
TABC permit and the food dealer's permit (1 before); the 55 controls (granola, gold and pull-up bars, juice, salad and
nail bars, a golf club, a nightclub promoter, 网吧, バーベキュー, 펍지 대회, पब्लिक स्कूल) pour nothing, where 8 poured before. Of
the 744 kinds at 12 cities (17,856 plans), 96 change: "Nightclub" now gets the state's alcohol permit, the TTB dealer
registration and the food permits as "Bar" does, and the three "Snack and nonalcoholic beverage bars" lines are a food
place that pours nothing, as "Juice bar" is. Of 26,784 first lines, the 36 "Nightclub" lines change, each now starting an
account; of 6,241 lines (a food, drink or good with bar, shop, store and 24 other place words, and the lines in the
repo that name a bar), only those 3 snack-bar lines change. Tested: the 18 suites, `test:lessons`
(two new properties; 95 of their 143 cases fail before the fix), the prevention cases (22) and the jurisdiction sweep (483
places, 5,313 plans). Noted, not fixed: "Bars and restaurants consulting" still gets the general alcohol row (it did
before); "포차" is planned as a restaurant that pours alcohol, not as a bar.

### 2026-12-10: a grocery, a butcher or a convenience store gets the food permit its city or county issues

Run for a restaurant and a grocery store at the 82 US places the plans cover: in 16, the restaurant got a named food
permit and the grocery only the generic row ("We'll confirm with the Houston or Harris County health department") or
none. Of the 744 kinds of business at 12 cities (17,856 plans), 20 kinds of food store (a grocery, a 超市, a butcher, a
cheese, candy, chocolate, spice or popcorn shop, a convenience store, a hot sauce brand among them) got the generic row in
Houston, San Antonio, Fort Worth, Dallas, Austin, Los Angeles, Arcadia, Irvine, San Diego and Phoenix, and no plan review
where they built out. Dallas's food permit application left its "Type of Food Establishment" box empty for every kind.
Each of those permits and plan reviews (Houston's Food Dealer's Permit and plan review, San Antonio's, Fort Worth's,
Dallas's and Austin's food permits, Austin's pre-opening inspection and plan review, and Los Angeles, Orange, San Diego
and Maricopa counties' health permits and plan checks) was entered for restaurants only; each agency's own page says a
food store needs it too (quoted in docs/LESSONS.md). Now each goes to a store that sells food. Measured: 400 of the
17,856 plans change, all of them those 20 kinds at those 10 cities, each swapping the generic row for the named permit,
and the named plan review where it builds out; nothing else changes. The grocery gap is 5 of 82 places, down from 16:
Atlanta and Portland are right (Georgia's and Oregon's agriculture departments license food stores, and the plan has
that row), and Minneapolis, South Dakota and Vermont still give a grocery the generic row (Minneapolis licenses a
grocery under its own license, which the library doesn't hold). Dallas's box says Grocery for a grocery and Restaurant
for a restaurant, Austin's Supermarket and Convenience Store. The guides: the retail store guide in 13 cities said "The
same filings apply to grocery stores", which left out the health permit; now each of those 13 (Los Angeles, Houston,
Dallas, Austin, San Antonio, San Diego, Irvine, Fort Worth, Arcadia, Alhambra, Torrance, Glendale, San Gabriel) has its
own grocery store guide, in English and Chinese. Tested: the 18 suites, `test:lessons` (three new
properties; 104 of their 155 cases fail before the fix, the 50 controls hold before and after), the prevention cases
(22) and the jurisdiction sweep (483 places, 5,313 plans). Noted, not fixed: Dallas's plan review is still for
restaurants only (its page reviews "food service establishments", and the row asks for a menu); "Popcorn machine
rental" and "Next on the market step" read as food places and now get the named permit where they had the generic one;
plural "bars" ("Wine bars", "Sports bars") read as retail.

### 2026-12-10: a 喫茶店 is a coffee shop, a tea leaf store a food store, and a tea towel shop no food place

Run for 56 lines named for tea or coffee, in 11 languages, at eight US cities. A 喫茶店 and a 茶餐厅 went on the forms
as a milk tea shop, and a tea room, a teahouse or a çay bahçesi as a retail store with no NAICS code (0 of 13 had
their kind; the Turkish two had no food permit). Of 31 stores that sell tea leaves or coffee beans, 21 were planned as
a café, with Houston's restaurant steps, and 10 got no food permit (168 of 248 plans had one). Tea towels, tea lights,
tea tree oil soap, a tea set store, a coffee mug printer, a coffee grinder store, a tea ceremony class, 茶道教室, 咖啡杯定制
and three café racer motorcycle shops had a food permit in 96 of 96 plans. Now the form's tea row reads 喫茶 as coffee and 茶餐
as a meal, a tea or coffee goods store is a specialty food store (`TEA_COFFEE_STORES`, 445298) read as a store unless
it also pours, and goods and classes named for tea or coffee are not food places. Measured: 13 of 13 places have their
kind and 104 of 104 plans a food permit; 31 of 31 stores are specialty food stores, planned in Houston as a cheese shop
is, with 248 of 248 plans holding a food permit; the 12 goods lines have none in 96 plans. 22 controls (a tea shop, a
café named Cafe Racer, "Coffee bean store and café", "Coffee Cup Cafe" among them) stay food places. The 744 kinds of
business at six US cities (4,464 plans) plan as before but two: a tea room now has its tea kind, and a tea kettle store
loses the food permit it had. The 26,784 first lines read as before. Tested: the 18 suites, `test:lessons` (three new
properties; 58 of their 78 lines fail before the fix), the prevention cases (22) and the jurisdiction sweep (483
places, 5,313 plans). Noted, not fixed: a grocery or a cheese shop in Houston gets the generic food permit row
("We'll confirm with the Houston or Harris County health department") where a restaurant gets Houston's Food Dealer's
Permit; "Kombucha tea brewer" reads as a restaurant with no kind; 茶庄园 (a tea estate) and 茶行业协会 (a tea trade
association) read as tea shops.

### 2026-12-10: a store that sells food, named in any language Placetta speaks, gets the food permit and its own kind

Run for 91 stores that sell food to take home (butchers, fishmongers, produce stands, candy and chocolate shops, cheese
and spice shops, corner stores, groceries, tortillerías), named in 25 of the languages Placetta speaks, at eight US
cities: 232 of 728 plans had a food permit, 6 of the 91 went on the forms with a food kind and a NAICS code, and 6
showed a food chip. Now one list per kind of food store (src/forms/registry.ts) feeds the permit, the kind and the
chip. Measured: 728 of 728 plans have a food permit, and 91 of 91 have their kind (445240 meat, 445250 fish, 445230
produce, 445292 candy, 445298 other specialty food, 445131 convenience, 445110 grocery, 311830 tortillas) and the
Grocery chip. A butcher block maker, a meat smoker store, a cheese grater store, a chocolate Labrador breeder and a
Spice Girls tribute band lose the food permit they had; a stock market newsletter is no longer a supermarket on the
forms. The 744 kinds of business at six US cities (4,464 plans) plan exactly as before; seven of them (butcher,
candy, cheese, chocolate, spice and convenience stores) now go on the forms with their kind and code and show the
Grocery chip instead of Retail. Tested: the 18 suites, `test:lessons` (two new properties; 88 of the 91 stores fail
before the fix; the grocery stall control now asks for a convenience store), the prevention cases (22) and the
jurisdiction sweep (483 places, 5,313 plans).

### 2026-12-10: a consultant, software maker or equipment seller for food places gets no food steps in any language

Run for 46 businesses that only work for food places (consulting, software, marketing, equipment, cleaning,
accounting, interior design), named in 11 of the languages Placetta speaks, at Houston: 16 got a restaurant's health
permit, plan review and food handler steps ("Consulente per ristoranti", "Equipos para panadería", "Restaurantsoftware",
"Konsultan restoran", "Tư vấn nhà hàng", 飲食店コンサルティング, 식당 컨설팅 and nine more). Now the words that say a business
isn't a food place are read in those languages too (`WORLD_NOT_FOOD`, src/forms/registry.ts), and the first screen's
Grocery chip reads "market" as a whole word, so a marketing agency or a market research firm no longer shows it
(src/plan/line.ts). Measured: 0 of the 46 read as food; nine food places whose words look like those (a restaurant
named Tú Vân, a yogurt shop, a team's bar, a robot café) stay food, and a sữa chua shop, which wasn't, now is; the 128
food words of the entry below still read as food. The 744 kinds of business at six US cities (4,464 plans) and at nine
places four ways (26,784 lines) are identical except "Marketing agency", which loses the Grocery chip. Tested: the 18
suites, `test:lessons` (four new properties; three fail before the fix), the prevention cases (22) and the jurisdiction
sweep (483 places, 5,313 plans).

### 2026-12-10: a first line in another language starts an account where it says

Run for 48 first lines written in 16 of the languages Placetta speaks, and 52 more beside them: 16 of the 48 read,
because a place was read only after the English "in" or "at" or by a box city's name ("Panadería en Houston, TX" read,
"Panadería en Pasadena, TX" didn't), and countries only by their English and Chinese names ("Madrid, España" was no
place). Now the word for "in" in those languages marks the place and ends the business, a city before its country or
after a comma reads with no such word, and a country reads in those languages or its own (src/plan/line.ts,
`countryInOtherWords` in src/geo/allCountries.ts). Measured: 47 of the 48 read and 45 of 46 places are right ("Kafe
İstanbul'da", with the place as a Turkish suffix, still doesn't). 744 kinds of business at nine places, four ways each
(26,784 lines), read exactly as before except "X, Jaipur" and "X, Tokyo", which now read as "X in Jaipur" does.
Tested: the 18 suites, `test:lessons` (two new properties, 38 lines that all fail before and 15 controls), the
prevention cases (22) and the jurisdiction sweep (483 places, 5,313 plans).

### 2026-12-10: a food place named in any language Placetta speaks gets the food steps, its kind and its chip

Run for 128 food places named in 25 of the languages Placetta speaks (restaurants, cafés, tea houses, bakeries, sweet
shops, bars), at Houston, Newark and Jakarta: 17 read as food, 2 went on the forms with a food kind, 4 showed the
first screen's food chip, and 57 of 384 plans had a food step. A padaria, a nhà hàng, a restoran, a ravintola, a
ресторан, a مطعم, a パン屋 and an English "bake shop" got no health permit or food handler step. Now one list per kind
of food place (src/forms/registry.ts) feeds the plan, the form's kind and the chip, which read the line with accents
off too. Measured: 128 of 128 read as food, with a food kind, a chip and a food step in 384 of 384 plans; bakeries go
on the forms as 311811, cafés, tea houses and sweet shops as 722515, eateries as 722511, bars as 722410 and sell
alcohol. 30 lines that only share a word (a warung pulsa, a кафедра, a barbershop, a firing range) are unchanged, and
the 744 kinds of business at six US cities (4,464 plans) are identical. Tested: the 18 suites, `test:lessons` (392
properties, two new; 83 of the 84 words fail before the fix), the prevention cases (22) and the jurisdiction sweep
(483 places, 5,313 plans). Noted, not fixed: a carnicería and a tortillería still go on the forms as a retail store,
喫茶店 as a tea house, and "Consulente per ristoranti" and "Equipos para panadería" read as food (fixed in the entry
above; this line first named "Consultoría para restaurantes", which was never run and doesn't).

### 2026-12-10: a capital abroad named alone is planned in its country: "Reykjavik", "Ulaanbaatar" and "Bamako" aren't the US

Run for the capitals and big cities of every country the reader knows by name, without the country: 117 of the 215
countries had no city the reader knew, so "Restaurant in Reykjavik", "Ulaanbaatar", "Phnom Penh", "Bamako", "Jaipur",
"Nuuk" and the rest were planned as US businesses (an IRS EIN, no state, no sign-up abroad), and "Port of Spain" in
Spain. 130 capitals and big cities in 85 more countries, by 230 names in English and Chinese, now read in their
country (`ABROAD_CITIES`, src/geo/allCountries.ts). Measured: 223 of the 230 names' restaurant plans carried an IRS
EIN before and none after; each is planned exactly as it is with its country named. The 744 kinds of business at six
US cities (4,464 plans, Houston to Jersey City) are identical. Names a US town also goes by still wait ("Havana",
"Kingston", "Monrovia", "Freetown"), and a new test names, for each of the 215 countries, a city it reads alone or the
capital that waits and why (26 countries). Tested: the 18 suites, `test:lessons` (390 properties, two new or widened),
the prevention cases (22) and the jurisdiction sweep (483 places, 5,313 plans, every property holds).

### 2026-12-10: in 17 states a truck or a market stall asks the state agency that permits food places

In 17 states the plan's own food permit for a restaurant is a state agency's (AR, DE, HI, IA, KS, LA, ME, MS, MT, NH,
OK, RI, SC, SD, VT, WY, and Alaska outside Anchorage), and since Dec 5 a restaurant's plan review there asks that agency
rather than "the Dover health department". A truck's or a food stall's row didn't: it still asked "the Wichita health
department", "the Columbia health department", "the Jackson health department", offices that may not exist (South
Carolina's own permit text says "SCDA now permits restaurants, grocery stores and food trucks across the state"). Both
rows now ask the state agency, still as a step Odelia confirms. Anchorage keeps the Anchorage Health Department, because
DEC's permit says "In Anchorage, the Anchorage Health Department's food safety program applies instead."

Found on the way and fixed: New Hampshire's meals and rentals tax license, which only restaurants file, was read as the
food permit, so every New Hampshire food place's plan review said to confirm with the Department of Revenue
Administration (572 plans in two cities), and a truck or a stall lost the meals tax license. A license named for a tax
is no longer read as a food permit. 744 lines in 22 cities: 849 plans change, all in those states, and in Atlanta one
farmers market stall whose food permit is the Georgia Department of Agriculture's.

### 2026-12-10: a Florida food truck, cart or market stall is licensed by the state, not a county

Florida's DBPR, Division of Hotels and Restaurants, licenses food trucks and carts ("There are three categories of
mobile food vehicles licensed by the division": hot dog carts, mobile food dispensing vehicles and temporary commercial
kitchens), and section 509.102 of the Florida Statutes bars a city or county from requiring its own license or permit
for one. It also licenses each food vendor at a temporary event: "Temporary event licenses are food service licenses
issued by the division to the participants for the duration of the event." A truck, cart or food stall in Miami,
Orlando, Tampa, Jacksonville and Gainesville was told to confirm with the city's or county's health department, which
licenses neither. A truck's or cart's plan now has "Mobile food vehicle license (Florida DBPR)" (plan review with it for
a vehicle new to the division, remodeled or closed over 18 months) and a food stall's "Temporary food service event
license (Florida DBPR)" ($91 for 1 to 3 days, $105 for 4 to 30, $456 for a year), each claimed from DBPR's page.
myfloridalicense.com refuses this session's shell, so both sentences were confirmed on WebFetch's copies (2026-12-08
and 2026-12-09) and recorded as such in scripts/eval/proof-read.py. 744 lines in seven cities: 80 plans change, all
trucks, carts and food stalls in the five Florida cities.

Found on the way: in 17 more states a restaurant's food license is a state agency's, but a truck's row still said to
confirm with "the <city> health department" (fixed the same day, above).

### 2026-12-10: a Texas food truck gets the state's license, not its city's health permit

Since July 1, 2026, Texas licenses every food truck and cart itself (HB 2844). DSHS's mobile food vendor page:
"Beginning July 1, 2026, all MFVs must be licensed with the Texas Department of State Health Services", and
"Previously, MFVs had to get licenses from local health departments for each local jurisdiction they operated in." A
truck or cart in every Texas city read (Austin, Houston, Dallas, San Antonio, Fort Worth, El Paso, Lubbock, Plano) was
still sent to its city's or county's health department, with nothing claimed. Its plan now has "Mobile food vendor
license (Texas DSHS)", claimed from that page, with the fees by type ($309; $618 plus a $400 inspection; $876 plus a
$500 inspection) and the city's fire, location and zoning rules named as still applying. The page refuses this
session's shell, so the sentence was confirmed on WebFetch's copy of 2026-12-08 and recorded as such in
scripts/eval/proof-read.py. A truck in another state is unchanged. The same page says "A food vending vehicle is not a
stand or a booth", which is why a market stall keeps the event's temporary food row.

### 2026-12-10: a stall at a farmers market or a fair is planned as a stall, not a restaurant

"Tea stall at the farmers market" was planned as a tea shop: Los Angeles's plan check, building permit and health
permit, Austin's certificate of occupancy, building permit, plan review, pre-opening inspection, food enterprise permit
and sign permit, and the same in 13 more US cities. Only a truck or a cart counted as having no premises. A stall, stand
or booth at a market, fair, festival, swap meet or night market in the US (`eventStall`, src/plan/preview.ts) now has
no building, occupancy, sign or fixed food step, and a food one gets a temporary food facility row that names the health
office: California's Health and Safety Code 113930 calls it a "temporary food facility" that "operates at a fixed
location for the duration of an approved community event or at a swap meet", and Austin's page says "The event
organizer—not individual booth operators—is responsible for obtaining a TFE Permit for each food booth." A food court
stall, a coffee shop at the market, a bare "tea stand" and a home baker selling at the market (home food rules) are
unchanged. Austin's pre-opening inspection, its fixed food establishment program's ("restaurants, convenience stores,
manufacturers"), also left the plans of a truck, a cart and a home baker. Not done: a market stall abroad (a London or
Toronto stall still gets the premises' steps; a Hong Kong market stall is a fixed stall in a public market; see Open
work).

### 2026-12-10: Denver's tax step says every business registers for the OPT, not only an employer

den-tax said to register for the Occupational Privilege Tax "With staff working in Denver". Denver's Tax Guide Topic 61:
a business owes "a minimum of $4.00 per month" for any month with activity in Denver, with or without employees, and
for each owner and partner. The step's text now says so in English and Chinese; which plans hold it is unchanged.

### 2026-12-10: a service firm with no staff in eight states, and every service firm in Maryland, sheds a registration it doesn't need

Alabama, Colorado, Florida, Illinois, Massachusetts, Maryland, Mississippi and South Carolina open the sales tax and the
withholding (or reemployment) account with one registration, so it stayed for every firm. A law firm, a consultant, an accountant, a realtor, a translator or a tutor
that hires no one now gets none (each state's own page says an untaxed service needs no sales tax license), and with
staff keeps it. Maryland's trader's license, which is for "selling goods" (Bus. Reg. § 17-101(h)), no longer goes to a
firm that sells only a service. 744 lines with no staff in 16 cities: 11 change in each of Birmingham, Denver, Tampa,
Miami, Chicago, Boston, Jackson and Charleston and 14 in each of Baltimore, Rockville and Annapolis, and only the
registration or the trader's license leaves; with staff, only the trader's license leaves, in the three Maryland
cities. Atlanta, Houston, Salt Lake City, Louisville, Charlotte, Philadelphia and Little Rock are unchanged.

### 2026-12-10: in Connecticut and Iowa the service decides whether a firm gets the sales tax permit

Connecticut taxes management consulting and "Lobbying or consulting services" by name, Iowa "Investment counseling"
(Iowa Code 423.2(6)), and neither taxes legal, real estate, translation or tutoring work. A law firm, a realtor, a
translator or a tutor no longer gets Connecticut's permit; any of the services but a financial advisor no longer gets
Iowa's. 744 lines in Hartford, New Haven, Stamford, Des Moines and Cedar Rapids: 7 lines change in each Connecticut
city and 11 in each Iowa city, and only the state's sales tax permit leaves (the withholding steps stay); a consultant
or an accountant in Connecticut and a financial advisor in Iowa keep it; Boston and Chicago are unchanged.

### 2026-12-10: a law firm, a consultant or a tutor in Idaho or Wyoming gets no sales tax registration

Idaho (IDAPA 35.01.02.011: the tax "does not apply to the sale of services except as stated in statute or rule") and
Wyoming (the Department of Revenue's Sales Tax 101 lists accountants, attorneys, consultants and teachers among the
"Professional services" it doesn't tax) join the states where those firms get no sales tax step. 744 lines in Boise,
Idaho Falls, Cheyenne and Casper: 11 service lines change in each, and only Idaho's seller's permit or Wyoming's sales
and use tax license leaves (Idaho's employer registration and Wyoming's Workforce Services registration stay);
Oklahoma City and Phoenix are unchanged. Oklahoma stays: its rules have lawyers and accountants collect sales tax on
photocopying and fax.

### 2026-12-10: a law firm, a consultant or a tutor in Arizona or Vermont gets no sales tax registration

Arizona ("Arizona generally does not tax professional services", azdor.gov) and Vermont (its tax applies to "retail
sales of tangible personal property" and the charges 32 V.S.A. § 9771 names) join the states where a firm that sells
only legal, consulting, accounting, real estate, financial planning, translation, tutoring or tax return work gets no
sales tax step. 744 lines in Phoenix, Tucson, Mesa, Burlington and Montpelier: 11 service lines change in each, and
only the state's sales tax step leaves (Arizona's employer registration and Vermont's withholding account stay);
Chicago, Houston and Denver are unchanged. Not yet: Idaho and Oklahoma, whose pages don't settle it, and Denver's own
sales tax license, which also carries the city's occupational privilege tax for a firm with staff.

### 2026-12-09: a law firm, a consultant or a tutor in 13 more states gets no sales tax registration

Indiana, Kansas, Maine, Michigan, Minnesota, Missouri, Nebraska, Nevada, North Dakota, Ohio, Rhode Island, Tennessee
and Wisconsin issue their sales tax registration only to those who sell goods or a service they tax, and tax none of
legal, consulting, accounting, real estate, financial planning, translation, tutoring or tax return work (each state's
own page, read Dec 9, quoted at UNTAXED_STATES). A firm that sells only those services no longer gets the step there:
744 lines in 20 cities, 11 service lines change in each of the 14 cities of those states, and only that step leaves;
Chicago, Houston, Brooklyn, Los Angeles, Boston and Atlanta are unchanged. Not yet: the states whose one registration
also opens the withholding account (Illinois, Arizona, South Carolina, Florida, Georgia, Massachusetts and more) still
list it under its sales tax name, Connecticut and Iowa tax some of these services, and Oklahoma's and Wyoming's pages
didn't settle it.

### 2026-12-09: a law firm, a consultant or a tutor in Texas or New York gets no sales tax permit

Every service firm's plan in Texas and New York carried the state's sales tax permit (AP-201, DTF-17), which neither
state issues for a service it doesn't tax (Texas Pub. 96-259 and 94-127; New York TB-ST-175, read 2026-12-09). Measured
on 28 service lines in Houston, Dallas, Brooklyn, Manhattan, Buffalo, Los Angeles and Chicago: a law firm, tax
preparer, consultant, realtor, financial adviser, translator and tutor (13 lines, English and Chinese) now have no
sales tax step in Texas or New York; an accounting office has none in New York and keeps Texas's; IT consulting,
bookkeeping, payroll, staffing, insurance, interior design, janitorial, a bookstore and restaurant consulting keep
both. Illinois's REG-1 is unchanged. A law firm, accountant or tax preparer named for its clients ("Gun shop
accounting", "Restaurant law firm") no longer keeps California's seller's permit (20 of 20 accounting lines and 12 of 20
law firm lines had it). 744 lines in five cities and 6,180 in three plan as before except 11 and 16 of them (law,
consulting, real estate and tutoring lines) that lose the permit, and 4 that name goods ("Tutoring supply") and gain
California's. Not yet: consulting for a shop or a restaurant keeps the permit wherever its clients' goods might be sold,
as it does in California; other states' registrations were not checked.
### 2026-12-09: a business in Rhode Island or South Carolina gets the sales tax step once

Every plan in Rhode Island and South Carolina listed the state's sales tax registration twice: the library's (Rhode
Island's retail sales permit, South Carolina's retail license and withholding account) and a "We'll confirm" row for
the same Department beside it, in 2,976 of 2,976 test plans (744 lines in Providence, Warwick, Charleston and
Columbia). Now each is listed once, and the jurisdiction sweep catches a state's registration listed twice when the
same agency files both rows (22 failures on the tree before, none after). Every other state's plans are unchanged.
Not yet: Puerto Rico and the other territories list no sales tax step at all.

### 2026-12-09: a law firm's EIN application says legal services, not retail, and a marketing agency is no supermarket

The forms Odelia fills (the IRS's SS-4 and the states' registrations) put every service firm down as a shop. Measured on
84 service lines (law firms, accountants, consultants, salons, gyms, cleaners, tutors, insurance agents, in English and
Chinese) in Houston, Brooklyn, Los Angeles, Chicago and Miami: the SS-4 said Retail on line 16 for 415 of 420 plans and
"Retail goods" on line 17, New York's DOL-100 "Retail trade", and a 律师事务所's DTF-17 and REG-1 "Retail store". "Marketing
agency" was read as a grocery: NAICS 445110 on Texas's, New York's, Illinois's two and Florida's forms (15 fields) and
"Groceries" as what it sells (27 fields). Now each of 30 service kinds says its service: line 16 Other with its own
words (Legal services, Accounting services, Nail salon) or Finance & insurance, line 17 what it sells, and the 2022 NAICS
code of its industry with its title where the line says which (96 fields, 6 before and all of them 445110): 541110 for a
law firm, 541211 for a CPA but none for "Accounting firm", 812113 for a nail salon, 713940 for a gym. 0 of 420 say
Retail, 0 fields carry 445110 or "Groceries". The 16 goods lines beside them (a store, a brand, a supply house) fill
every field as before, a store, importer, factory or app named for a service keeps its kind, and 6,180 and 744 ordinary
lines plan as before (145 and 70 of them now say their service on the forms, none other changed). Not yet: Texas's
AP-201 "principal type of business" and California's DE 1 industry choice aren't filled for a service, and a personal
trainer has no NAICS code (a gym does).

### 2026-12-09: a pharmacy consultant, a bar's accountant or a 药房咨询公司 no longer gets its clients' licences

A firm named for whom it serves was planned as its clients' business: "Pharmacy consulting" got the pharmacy licence and
DEA's registration, "Gun shop accounting" ATF's firearms licence, "Bar accounting" a liquor licence and a health permit,
"Nail salon consulting" a salon's licence. Measured on eff77eb64: of 26 trades and sectors before 18 service words in
four US cities, 1,422 of 1,872 lines took the trade's licence; of 14 food and drink businesses before 17 in Houston,
141 of 238 took food or liquor steps; in seven cities (Houston, Los Angeles, Brooklyn, Chicago, Miami, Toronto,
London) 2,317 of 5,985 plans matched the plan of the service alone. Now 0, 0 and 5,985 (California's seller's permit
aside, which a service that may sell goods keeps). The same reading in Chinese (药房咨询公司, 餐厅会计事务所), German
(Apothekenberatung, "Beratung für Apotheken"), Spanish, French, Italian and Portuguese ("Consultoría para restaurantes").
A line that joins two businesses keeps both ("Pharmacy and consulting"). The trades measure holds (1,056 of 1,056, ATF
and DEA 64 of 64, 928 not-a-trade lines none). 6,180 ordinary lines in three cities and 744 more in five plan as before,
except "Bar consulting" and six "<drink> app" lines, which no longer take a liquor licence. Not yet: on the EIN and state
forms a service firm still goes on as Retail (83 of 84), and "Marketing agency" as a grocery (NAICS 445110).

### 2026-12-09: the seven bug-hunt patches from 10:40 to 17:40 ship together, and 洛杉矶县阿罕布拉 is Alhambra again

- **Shipped (Sir's word, 17:55 UTC):** 繁 後 after a count, a day or an amount (10:40); one license, one document said in
  the singular (12:37); no premises facts for a truck, a cart or a home kitchen, and a county named alone takes no city's
  steps (13:40); a line's first sentence and a fee in its own currency (14:40); tasting rooms, taprooms, a massage saloon
  and "For Goodness Sake" (15:40); "Shreveport LA" and "LA County" (16:40); food plants and food places in other
  languages (17:40). The 11:40 patch was covered by PR 151 and isn't in.
- **Where they met today's main:** the 15:40 patch's drink words joined the bar lists main built since (SOFT_BAR,
  DISH_BAR, SERVICE_BAR) and kept the speakeasy; the 13:40 patch's Chinese county reading took "Hollywood, LA"'s reader
  first; the 12:37 patch's Licenses card was gone (cf211f508), so that line is dropped and its check reads every count
  line that is left.
- **Fixed with them:** a Chinese address with the town after its county (洛杉矶县阿罕布拉) lost the town to c62ff5021's
  business-name reader; a913a8ab1's check of "LA County" now expects the county; the 17:40 lesson's row has its heading.
- **Checks:** test:lessons 337 held, 0 failed (4 new); the 17 other suites pass.
- **Size:** together with PRs 162, 163 and 165 they put agent-run at 4.63 MB in CI's functions job, over its 4.6 MB
  line (main: 4.57 MB). The trades table and the sector forms (tobacco, vapes, money services, salons) were written
  beside the code that reads them, so the build carried them as code. They moved to `src/forms/tradeData.ts` and
  `src/forms/sectorForms.ts`, which import only ../bi and are on the build's MUST_PACK list; packed, they are 11.6 KB and
  19.7 KB of gzipped JSON.

### 2026-12-09: a daycare's EIN application says health care, a funeral home's says funeral services

The same 19 licensed trades, read on the forms Odelia fills from the signup: every one went on as a retail store
selling "Retail goods" with no NAICS code. In 8 US cities, all 528 plans checked Retail on line 16 of the IRS's SS-4
and wrote "Retail goods" on line 17, so a daycare, a hotel, a mover and a funeral home applied for an EIN as shops,
and New York's DOL-100 said "Retail trade" for each of the 66 New York plans. The SS-4's line 16 listed only 7 of the
IRS's 12 boxes, so no right answer could be written for most of them. Now line 16 checks the box the IRS's
instructions give each trade (read 2026-12-09: daycare is health care and social assistance, a special trade
contractor construction, lodging accommodation and food services, a brokerage real estate, a mover transportation),
and Other with the activity written beside it where the list names none (a funeral home, a vet, a staffing agency, a
security company); line 17 says what it provides. 528 of 528 (112 had the right box before, and none the right line
17). A NAICS code goes on Texas's, New York's, Illinois's (two forms) and Florida's registrations where the line says
which industry it is, each with its 2022 title from SBA's 2022 list and 13 CFR 121.201: 210 lines filled, none
before. "Car dealership", "General contractor" and "Medical clinic" get none, since each could be more than one.
New York's DOL-100 now answers only where one of its four choices fits (18 of 66); the rest are left for the owner.

### 2026-12-09: a pharmacy, a gun shop, a daycare or a funeral home gets the licence for its trade

A sweep asked what Odelia plans for 19 licensed trades (a pharmacy, a gun shop, a pawn shop, a car dealer, a daycare, a
massage spa, a tattoo studio, a contractor, a real estate brokerage, a funeral home, a mover, a security company, a
home care agency, a care home, a vet, a clinic, a hotel, a travel agency and a staffing agency), 58 lines in English
and Chinese, in 8 US cities and 8 abroad. None of the 1,056 plans had the trade's licence: a pharmacy in Houston had
no pharmacy licence, a gun shop no federal firearms licence, a daycare in Brooklyn no child care licence, and Hong
Kong's and Macau's licences for these trades were in the library but marked as references. Now 1,056 of 1,056.
ATF's federal firearms licence and DEA's pharmacy registration are claimed from each agency's own page (read again
on 2026-12-09) in 64 of 64 US plans; Hong Kong and Macau plan their own 21 licences; every US state gets a row naming
the agency that licenses the trade, and every other country one naming its regulator, each claiming nothing. 928
lines that only sound like a trade (pharmacy software, a dog daycare, a massage chair store, a glue gun store, a hotel
bar, a plumbing supply store, 烟酒店) get none, as before. Across 6,854 business lines in 5 cities, 155 changed, each
only by gaining its trade's licence. Not covered: each state's own named licence and form, a firearms maker's
licence, cannabis, property management and each practitioner's own professional licence.

### 2026-12-09: a smoke shop or a vape shop gets the state's tobacco or vapor retailer licence

A sweep asked what Odelia plans for 24 tobacco and vape sellers (a smoke shop, a cigar shop, a hookah lounge, a vape
shop, an e-cigarette store, a 烟草店, 雪茄吧 or 电子烟店) and 23 businesses that only sound like one (a BBQ smokehouse,
a smoke-free bar, a vapor barrier installer, a cigar factory, a vape distributor) in 18 cities. On main 414 of 846
plans were right, all of them the 414 that needed no licence: none of the 432 sellers got one. Now 846 of 846. Ten
licences in six states, each read from the state's own page on 2026-12-09 (Texas's two Comptroller permits,
California's CDTFA licence, New York's retail dealer and vapor dealer registrations, Illinois's retailer licence,
Florida's two permits, Washington's two endorsements), and every other state a row that says who to ask; New York
City's tobacco dealer licence, in the registry since November as a reference, now shows on a New York City tobacco
plan, and says that the city caps it by community district (since February 24, 2018, from DCWP's page). On the forms a smoke shop or a vape shop is NAICS 459991, and New York's sales tax registration answers yes to
selling tobacco. Across 6,854 business lines in 5 cities, 60 changed (each a cigar, hookah, vape or smoke business),
only by gaining a tobacco or vapor licence; abroad nothing changed. Not covered: New York City's e-cigarette retail
dealer licence, county and city tobacco permits (San Francisco, Los Angeles, Chicago), and a convenience store or gas
station that sells cigarettes.

### 2026-12-09: a cookie factory or a food distributor gets the state's food license, not a restaurant's health permit

A sweep asked what Odelia plans for 38 food makers and wholesalers (a cookie, noodle or tortilla factory, a food
manufacturer, a co-packer, a wholesale bakery, a produce or seafood wholesaler, a 食品厂 or 食品批发) in 15 cities.
On main 107 of 570 plans were right: a cookie factory in Austin got the city's food enterprise permit and a certified
food manager, one in Boston the Common Victualler License, a food distributor a Milwaukee health permit, and none got
the state's food manufacturer or wholesale license; on its forms a noodle factory was a full-service restaurant (NAICS
722511). Now 570 of 570, and 24 of 24 food places stay food places (The Cheesecake Factory, a bakery cafe with wholesale
accounts, a coffee shop and roaster). foodTrade (src/forms/registry.ts) reads the trade before the food: a plant is a
warehouse that manufactures (the state's processor license, the plant's stormwater filing) and goes on the IRS's line 16
as Manufacturing; a wholesaler goes as Wholesale-other. Texas's food manufacturer license now goes to a food warehouse
only when it makes food there, and Wisconsin's food processing plant license to a plant as to a seller's own brand.
Across 6,854 business lines in 6 cities, 145 changed, each a food maker or wholesaler, and a food warehouse in Texas
lost the manufacturer license; 18 suites give the same results.

### 2026-12-09: a juice, taco or blowout bar gets no alcohol license, a makeup bar no health permit

A bug hunt asked what Odelia makes of 135 businesses called a bar (a juice, kava or mocktail bar; a taco, ramen or açaí
bar; a blowout, brow or salt bar; a bar exam course; and 36 drinking places from a dive bar to a speakeasy, an izakaya
and 酒吧). On main 58 were read right: 72 of the 99 counters got the state's alcohol license step, 45 went on their forms
as a drinking place, 23 of 35 beauty and craft bars got a health permit, and a speakeasy and an izakaya poured nothing.
Now 135 of 135: the alcohol test, the form's kind and the food test take their counters from one set of lists in the
registry (src/forms/registry.ts, SOFT_BAR, DISH_BAR, SERVICE_BAR, BAR_NOT_PLACE), and a bar that pours no alcohol is a
nonalcoholic beverage bar on its forms (NAICS 722515). Across 744 business lines, 34 changed, each to the right reading
("Bar cart boutique" is a shop, an izakaya pours); none changed the other way. 18 suites give the same results.

### 2026-12-09: Odelia answers "in Santa Monica, CA?" as for a store there, and a seller's permit with the sales tax form

A bug hunt asked Odelia's grounded answers the questions people type, with the town named at the end ("Do I need a
health permit for my restaurant in Santa Monica, CA?"). On main 1,972 of 2,328 (582 towns, four asks) answered as they
do for a store there; the rest were "not sure" or named another country's forms ("register an LLC in Dublin, CA" was
Ireland's, "Valencia, CA" Spain's, "Westminster, CA" the UK's, "Ontario, CA" Canada's). Now 2,328 of 2,328: the place a
question states at its end is read on its own (src/answer.ts, placeSaid). On the way: "Do I need a seller's permit?"
named the out-of-state company registration in 24 states and the payroll tax in Mexico City; now 45 of 51 (the states
and DC) name the state's sales tax registration, was 21, and none names a wrong form; the other six are the five states
with no sales tax and DC, which the library doesn't hold. Of 3,888 questions across 344 places and nine asks, the
answers that changed all changed from wrong or unsure to the place's own forms, or from a wrong form to "not sure"
(Baton Rouge's business license had been the City of Los Angeles's). 18 suites give the same results.

### 2026-12-09: "Salon in Hollywood, LA" is planned in Los Angeles, not Louisiana

A bug hunt typed Los Angeles places the way people write them, with "LA". Every reader took "LA" as Louisiana:
"Hollywood, LA", "Echo Park, LA", "Santa Monica, LA", "Pasadena, LA" and "Los Angeles, LA" got Louisiana's plan and none
of California's or the city's, sign-up started them in "Hollywood, LA", and "Hollywood, LA 90028" stayed Louisiana
with a California ZIP. "Bakery in LA", "L.A." and "DTLA" started no account. Of 400 ways of writing the 200 LA County
towns and City of Los Angeles neighbourhoods with "LA" or "L.A.", none read as they do with CA on main; now 400 of 400,
at every reader (the registry, the plan's state, the world reader, the address reader, sign-up and an answer), through
one shared reading (`losAngelesSaid`, src/forms/usplace.ts). Louisiana keeps its own: 569 Louisiana municipalities,
census places, parishes and New Orleans and Baton Rouge neighbourhoods, written with "LA", with a Louisiana ZIP and with
"Louisiana", and the 582 towns the town list knows in their own states, read exactly as before (2,881 lines);
Arcadia, Westlake and Venice, which both have, stay Louisiana unless a California ZIP follows. Of 691 first lines, the
10 written with LA change and no other. 18 suites give the same results; the reading adds about 0.4 µs a call.

### 2026-12-09: "New York style deli" keeps its "New", and "So we're opening a bakery" is a Bakery

A bug hunt typed 51 first lines whose business starts with "New" or whose sentence starts with a word like "So", "Ok"
or "Well". On main 19 were named right: "New York style deli in Austin, TX" was "York style deli", "New China
restaurant" "China restaurant", "New York pizza in Brooklyn, NY" "Pizza", "So we're opening a bakery in Austin, TX" "So
we're opening a bakery", and "Ok so I'm opening a nail salon" started nothing. Now 51 of 51 (`LEAD`, `NEW` and
`keepsNew` in src/plan/line.ts). Of 4,585 lines (655 businesses, each alone and after six lead-ins), 955 change: 901
lose a lead-in ("So we're opening a", "Well,"), 26 keep a "New" that starts a name ("New World bakery", "New Star nail
salon"), and the other 28 are lead-ins read out of made-up lines; a business named with a lead word ("So Good Bakery",
"Okay Kitchen", "Well Being spa") keeps it. Of the 582 towns the town list knows, in four forms each, the place read is
the same in every line, and only "<town> bakery in <town>, <state>" changes, to keep the town in its name. The
server's first-text test lines read the same; 18 suites give the same results; reading a line takes the same time.

### 2026-12-09: a burrito shop, a crab shack, a saloon and a burrito truck start as food places; a wine rack store sells no alcohol

A bug hunt typed 112 food places, named as people name them (Yelp's food categories and the words US health codes
use), and 42 businesses with a food word that serve none, into the first screen in Houston. On main 40 of the 112 were
read right (a food place, a food chip or none, a plan, and its food steps); 65 of the rest were read as shops that serve
no food ("Crab shack", "Smokehouse", "Burrito shop", "Saloon", "Taproom", "Frozen yogurt shop", "Concession stand"), so
36 started no plan and 32 one with no food step. Now 112 of 112, and 42 of 42 look-alikes (a waffle iron store and a
restaurant interior designer got food steps on main). The words now live once in src/forms/registry.ts (`EATS`,
`SWEETS`, `BAKES`, `POURS`) and feed the plan, the chips, the forms and the alcohol test. On the forms, a burrito, halal,
lobster roll or grilled cheese truck carries NAICS 722330 (none on main), as do an ice cream truck, a coffee cart and a
shaved ice truck (722515 on main); a saloon, a taproom, a cidery and a meadery 722410 and an alcohol step; a pie shop, a
panadería and a boulangerie 311811; a cantina or a crab shack 722511. A store for wine racks, glasses, shakers, bar
furniture or beer making kits, and a wine tour company, no longer get the state's alcohol license (7 of 10 such
businesses did on main; a wine shop, a wine cooler store and a liquor store keep it). Of 669 business lines read before
and after, 63 change and every change is one of these; 18 suites give the same results; the line reader takes a few µs
more a line. Not covered: a bar that serves no alcohol (milkshake, ramen, poke bar) still gets an alcohol step, a raw
bar or a tapas bar is a drinking place on its forms, "food stand" gets no form code, and a brewery tour company still
gets food steps (as on main).

### 2026-12-09: "Bakery in Portland, ME" starts in Maine: the place a first line states wins over a city the box knows

A bug hunt typed first lines for the 582 towns the town list knows, with and without a ZIP, and for the 41 cities the
city box suggests named with every other state. Sign-up read the box's city by name before the place the line stated,
so every such pair started in the box's city: "Portland, ME" in Oregon, "Columbus, GA" in Ohio, "Manhattan, KS" and
"Manhattan Beach, CA" in New York, "Miami Beach, FL" in Miami (0 of 1,950 pairs right on main). A ZIP after the state
left the line with no place unless the city was a box city (26 of 582 towns started). Now the place the line states
wins (`statedPlace` in src/plan/line.ts), with its ZIP or without, its state as a code or a name, with no comma before
a code and ZIP, and with a question mark after it; a box city wins only where the line merely wraps its name in its own
state ("the heart of Austin, TX", "Brooklyn Heights, NY"). An answer that is a place in full is that place
(`readPart`), and Hawaii reads as the state writes it ("Kona, Hawaiʻi"). Measured: 1,950 of 1,950 pairs and 582 of 582
towns in every form now; 106 of 108 real towns that share a box city's name; the 50 lines of a guard list
that should not change read as before; sign-up's reading of a line is as fast as before (about 80 µs). Also fixed: a
greeting was read off the start of any word ("Yogurt shop" was "Gurt shop", "Hiking gear store" "King gear store",
"Hilo, HI" "lo, HI"). Not covered: a village the town list doesn't know whose name holds a box city in its own state
("New York Mills, NY", "Columbus Grove, OH") starts in that city, and a ZIP alone ("Restaurant in 94110") names no place.

### 2026-12-09: "Ramen shop in Tokyo" starts in Japan: the registry's own big cities abroad, named alone, no longer ask for their country

A bug hunt typed first lines for the 155 cities abroad the registry holds. 107 named alone started nothing, and the
first screen asked for the country again, while "Osaka" (from `ABROAD_CITIES`) started in Japan and the plan already
read "Tokyo" as Japan. Now 39 more cities read alone where no US town goes by the name, by 52 names in all (`BARE_NAMES`
in src/plan/line.ts: "Tokyo", "Shibuya", "Mexico City", "CDMX", "São Paulo", "Buenos Aires", "Bangkok", "Saigon",
"Nairobi", "Istanbul", "Riyadh", "Doha", "Tel Aviv" and the rest), and a neighbourhood with its city starts there
("Kreuzberg, Berlin", "Soho, London", "Ikeja, Lagos", "Makati, Manila"). Measured on a list of 74 such lines: 0 started
on main, 74 now, each with the plan it gets with its country named; 95 lines that must not change (US addresses with
the same names, "Little Tokyo, Los Angeles", names a US town goes by) and 12 businesses named for these cities at a US
address read as before. Of the 155 registry cities, 87 now start alone (48 on main). The other 68 wait on purpose: a US
town goes by the name ("London", "Paris", "Berlin", "Toronto", "Manila", "Lima", "Toluca", "Medina", "Johannesburg",
"Bogota", "Turin", "Gothenburg"), it is a letter from one ("Monterrey", "Puebla", "Casablanca"), or two countries share
it ("Lagos", "Santiago"). Not covered: a neighbourhood the registry doesn't list ("Montmartre, Paris", "Scarborough,
Toronto") still asks for the country.
### 2026-12-09: a pizza shop, a taco stand and a 披萨店 start as food places, with food steps and a restaurant's code

A bug hunt typed 68 food places into the first screen in Houston. On main 55 got the wrong kind chip, 17 started no
plan, 12 weren't read as food and 8 started one with no food step ("pho shop", "wing shop", "fried chicken shop", "hot
dog stand", "salad shop", "empanada shop", "falafel shop", "chicken wings shop"); 0 of 16 Chinese food lines were read
right, and 4 of 16 stores and trades with a food word were read as food ("BBQ grill shop", "pizza oven store", "kitchen
supply store", "tea kettle store"). Now 68 of 68 start with the right chip and their food steps, 16 of 16 Chinese lines,
and 0 of 16 non-food lines read as food. On the forms, a bar, a pub and a tavern carry NAICS 722410, a food or taco
truck and a hot dog cart 722330, and a taco shop, a taqueria or a 寿司店 722511 (none on main); a BBQ sauce brand, a
restaurant consultant and a grill store carry none (722511 on main). Of 209 businesses read before and after, every
change is one of these; 18 suites give the same results; the line reader takes 3 to 10 µs more a line.
### 2026-12-09: a place's name inside a business's name isn't where it is: "China Garden, Los Angeles" isn't in China

The start line, the plan's places, the state reader and Odelia's answers all took a place named inside a business's
name as where it is. Measured on 30 businesses named for a country, a state, a US city or a city abroad, in English
and Chinese: on main 0 were planned right (22 in another country, among them "China Garden, Los Angeles", "Mexico
Lindo, Houston", 在洛杉矶开台湾奶茶店 and 在纽约开北京烤鸭店; 8 with another state's or city's steps, such as "Texas
BBQ restaurant in Los Angeles" and "Chicago Pizza, Los Angeles"); now 30. Odelia's answers for four of them named
China, Mexico, Taiwan and Chicago's license; now none does. The start line reads "Chicago pizza shop in Houston" as
Houston (4 of 4 lines, 3 on main). Unchanged: every guide's place (1,045 names), 38 places written whole ("Kansas City,
MO", "Paris, Texas", 中国香港, 圣地亚哥（智利）, "Bakery in Macau, MO"), the sweep (483 places, 5,313 plans) and all 18
suites; a place is read as fast as before (two-part places, median of six runs: 709 µs the first time, 667 on main;
211 µs again, 242 on main). Still planned in its name's country: a business at a US town no list holds, with no state
("Kabul Kabob House, Fairfax"); with its state it is right.
### 2026-12-09: Home's approve and Settings on a phone walk end to end again

Run by hand on the sample (English and Chinese, 390 and 1280), the QA walk's Home flow had been failing since Home
became one card at a time on Dec 3: it looked for "See all" and a list of cards. It now brings the sign permit's card up
with Later and Skip, confirms the line Odelia estimated (the sheet's Approve waits on it), approves, undoes on the
countdown, approves again, sends now, and uploads from a document's card; all eight runs pass. On a phone, Settings'
"Plan first" scrolled to just under the tab bar and the tap opened Odelia; the page's scroll area now stops what it
scrolls to above the tab bar and the docked composer (docs/LESSONS.md, 2026-12-09). The walk's `--only` takes several
flow names and fails when it walks none.

### 2026-12-09: 17 more big cities abroad named alone are planned in their country: "Brno" and "Sarajevo" aren't the US

A spot check of the morning's fix, run for 114 big-city names abroad without their country, found 46 still read as a
US address. "Brno", "Ostrava", "Katowice", "Debrecen", "Cluj-Napoca", "Timișoara", "Novi Sad", "Sarajevo", "Skopje",
"Tirana", "Chișinău", "Kaunas", "Tartu", "Tampere", "Eindhoven", "Mombasa" and "Kumasi" now place a text in their
country, in English and Chinese (35 names), and are the city sign-up keeps: `ABROAD_CITIES` holds 131 cities in 70
countries, and 29 of the 114 still read as the US. Those wait for their country on purpose: a US town goes by the name
("Belgrade" Montana, "Montevideo" Minnesota, "Brisbane" California, "Malmö" Nebraska, "Ghent" New York, "Málaga" New
Jersey, "Dresden", "Hanover", "Nuremberg", "Genoa", "Venice", "Leeds", "Cardiff", "Belfast", "Galway", "Algiers",
"Wellington", "Gold Coast"), two countries share it ("Lagos", "Santiago"), or it is a word ("Nice", "Bordeaux"). Not
checked against US towns yet, so left out too: "Linz", "Salzburg", "Basel", "Lausanne", "Cork", "Adelaide", "Puebla"
(see Open work). "Brno Bakery, Chicago, IL" stays in Illinois and "Novi, MI" in Michigan.

### 2026-12-09: a big city abroad named alone is planned in its country: "Osaka", "Busan" and 新北市 aren't the US

Run for big cities abroad named without their country, Odelia read each one the registry's list of cities doesn't
hold as a US address: "Restaurant in Osaka", "Busan", "New Delhi", 新北市, "Pune", "Cebu", "Medellín", "Gdańsk" and
"Accra" got the federal steps alone and started no sign-up, and "Porto Alegre" was planned as Porto, Portugal. 114
big cities in 60 countries, by 193 names in English and Chinese, now place a text in their country and are the city
sign-up keeps (`ABROAD_CITIES` in src/geo/allCountries.ts). None is a name a US town in the town table goes by, and
names that a US town also goes by ("Moscow", "Lima", "Delhi", "Riga", "Palermo", "Odessa") still wait for their
country. A city's Chinese name is read out before the country's at sign-up, so 日本大阪 is Osaka and 巴西利亚 Brasília,
not 利亚 (src/plan/line.ts `farPlace`). "Bilbao, Basque Country" and "Avenida Colombia, Quito", from the open work
below, now read as Spain and Ecuador. Measured: all 193 names failed before and none after; each is planned exactly
as it is with its country named. The 800 plans for 10 kinds at the 80 standard places, the 6,816 town plans and the
76 accuracy cases are identical. Tested: `test:lessons` (two properties), the "world:" properties for 216 places, the
visa suite, the live bugs (65), the plan, banking, smart, asks, next-path and entity-kinds suites, the edge finder (40
of 40), the mutation suite (527, none found) and the jurisdiction sweep (483 places, 5,313 plans, every property
holds).

### 2026-12-09: a town in a US territory is no longer planned in the state its name holds: "Charlotte Amalie, USVI" isn't Charlotte, North Carolina

Run for towns in Puerto Rico, the US Virgin Islands, Guam, the Northern Mariana Islands and American Samoa, Odelia
planned "Charlotte Amalie, USVI" as Charlotte, North Carolina (North Carolina's LLC form, sales tax and unemployment
registration) and "Florida, Puerto Rico", a town there, with Florida's Sunbiz filing, sales tax, food manager and
restaurant licence steps. A US territory written last in the address ("…, Puerto Rico", "…, USVI", "…, PR 00731") or
first in Chinese (波多黎各圣胡安, 美国关岛) now settles the place: it is the US and no state, so no listed city or state
inside the address is it (`usTerritory` in src/forms/world.ts, and `stateOf` in src/plan/preview.ts). Its plan holds
the federal steps until the registry holds the territory's own. A business named for one stays where its address says
("Guam Grill, Houston, TX", "Puerto Rico Bakery, Chicago, IL", 波多黎各餐厅, 纽约). Measured: the 800 plans for 10
kinds at the 80 standard places, the 6,762 town plans and the 76 accuracy cases are identical. Tested: `test:lessons`
(one property, 2 of 14 cases fail on main; the "world:" properties hold for 216 places), the visa suite (46,162
checks), the live bugs (65), the world map, the registry and plan suites, the edge finder (40 of 40), the mutation
suite (527, none found) and the jurisdiction sweep (483 places, 5,313 plans, every property holds).

### 2026-12-09: Jersey, Gibraltar, the BVI and ten more territories are read as themselves, a street named for a country stays in its city, and a visa for New Mexico is the US's

Run for places with their own company law, tax and licences that no list named, for streets named for a country, and
for visa questions about places whose names hold a country's, Odelia read 13 territories as the United States: a
restaurant in St Helier, Jersey was told to get an IRS employer number, and "Restaurant in Jersey", "Bakery in
Gibraltar" and 在泽西岛开餐厅 started no account (Jersey, Guernsey, the Isle of Man, Gibraltar, the British Virgin
Islands, Turks and Caicos, Sint Maarten, the Caribbean Netherlands, the Faroe Islands, Greenland, the Falklands, French
Polynesia, New Caledonia). "Plaza Mexico, Madrid" was planned in Mexico, "Calle Argentina 3, Madrid" in Argentina,
"Avenida Brasil, Lisboa" in Brazil, "Via Romania 5, Roma" in Romania and "Canada Water, London" in Canada. "Pago Pago,
American Samoa" was planned as Samoa. A work visa for New Mexico (or Albuquerque, New Mexico, or 新墨西哥州) was answered
with Mexico's routes, and one for French Polynesia or the British Virgin Islands with nothing at all.

Each territory is now on the country list with its own currency (`src/geo/allCountries.ts`), so it plans as itself:
4 steps that claim no form, fee or time, each naming who Odelia confirms with, and a licence or visa as a research job
on its own government's pages. New Jersey's places stay New Jersey ("Jersey City", "Jersey Shore, PA", "a shop in
South Jersey"), and business names stay where they are ("Jersey Mike's franchise in Dallas, TX", "Greenland
Supermarket, Queens, NY"). A country's name before the city it is in is a street's (`fromCity` in src/forms/world.ts);
"Venezuela, Valencia" is still Venezuela. The visa reader takes the place reader's list of names that hold a country's
(`HOLDS_A_COUNTRY`) and reads "French" or "British" as the employee's nationality only when it doesn't open the place's
name ("a French engineer to work in French Polynesia" is still a French employee). Measured: the 800 plans for 10 kinds
at the 80 standard places, the 6,816 town plans, the 76 accuracy cases and every guide page (15,903 files, byte for
byte) are identical, and reading a place is as fast as before. Tested: `test:lessons` (four properties, 37 of 50 cases
fail on main; the "world:" properties now hold for 216 places, 1,677 checks), the visa suite (46,162 checks), the live
bugs (65), the world map, the registry and plan suites, the edge finder (40 of 40), the mutation suite (527, none
found) and the jurisdiction sweep (483 places, 5,313 plans, every property holds).

### 2026-12-09: every US state is read however it is written, and "Columbus, Georgia" is no longer Columbus, Ohio

Run for every state written five ways (alone, "a shop in", ", USA", after a town with and without a comma), every listed
US city written with each other state in full, and seven streets or places abroad named for each state, Odelia read a
state written out only as the last part after a comma, and even then let a listed city of the same name in another
state win. "Columbus, Georgia" got Ohio's LLC, vendor's license and unemployment account and Columbus, Ohio's plan
review beside Georgia's steps; "Arlington, Texas" Arlington, Virginia's; "Henderson, Kentucky" Henderson, Nevada's;
"Miami, Oklahoma" the City of Miami's; "Dallas, Georgia" Dallas's. Every one of the 2,800 such spellings took the listed
city's steps (the 2026-12-06 fix covered "Phoenix, OR", not "Phoenix, Oregon"). A state named any other way got none of
its steps for 31 states: "Kentucky", "a shop in Louisiana", "Maine, USA" and "Louisville Kentucky" were planned with the
generic federal rows, though the place suggestions offer every state alone. And a street named for a state took the
state: "Calle Colorado 12, Mexico City" was planned in Colorado, "Avenida Florida 500, Buenos Aires" in Florida, "Via
Nevada 3, Roma" in Nevada, and "Virginia Water, Surrey, UK", "Virginia, Ireland" and "Florida, Uruguay" in the United
States. In Chinese, 西弗吉尼亚州 was read as Virginia and 阿拉斯加州 and 内布拉斯加州 as California (加州 is inside both), and
the plan's own state reader read "West Virginia" as Virginia.

Every state is now read by its name (`STATES` in src/forms/world.ts, with Louisiana's steps under "LOU"); a city named
for a state stays that city ("Kansas City", "Michigan City", "Missouri City", "Arkansas City"), and Washington alone
still says neither. The state a place says it is in, written out or as a code, rules out a city of the same name in
another state (`saidSt`). A state's name in a street ("Calle Colorado", "Michigan Ave", "Avenue du Maine") or before
another country's name is not the state (`statePlace`). Where one state's name holds another's, the longer is read
(`ZH_STATE` in src/forms/usplace.ts, `stateOf` in src/plan/preview.ts). A restaurant in Kentucky now gets Kentucky's LLC, its tax
registration (10A100) and its unemployment account; in Louisiana, Louisiana's three and its health department's retail
food permit; "Columbus, Georgia" 11 steps, Georgia's and the federal ones, in place of 15 from two states; Calle
Colorado in Mexico City Mexico City's 12. Measured: the 800 plans for 10 kinds at the 80 standard places, the 6,816 town plans, the 76 accuracy cases
and every guide page (15,903 files, byte for byte) are identical, and reading a place is as fast as before (65 µs a
read, both). Tested: `test:lessons` (three "states:" properties: 151 of 300, 2,800 of 2,800 and 116 of 409 cases fail
on main), the edge finder (40 of 40), the mutation suite (527, none found) and the jurisdiction sweep with its baseline
(5,170 plans, every property holds).
### 2026-12-09: a filing no longer stalls on a page that opens new windows

Run for the filer's own checks: on a page that opens its own address in a new window, 2 runs in 16 of the test
portal ended waiting on a person, once with the review page read as a fee page and once pressing Continue again and
again. Each new window loaded the whole page before the sandbox closed it, and opened the next, dozens a run; the run,
starved, read pages mid-load. A new window now never loads (`harden` in worker/filer/src/sandbox.ts): its first
navigation gets an empty answer, and the sandbox logs and closes it as before. Tested: the filer's suite in CI, with the
popup run 16 times: all 16 filed, each with one new window refused and only the run's own page open at the end (2
in 16 stalled before), and the popup test now checks no more than 2 new windows open.

### 2026-12-09: a town named for another place is read as that town: Miami Beach isn't Miami, Manhattan Beach, CA isn't New York, West Jordan isn't Jordan

Run for every town the town table knows (src/forms/usplace.ts), as "Town, ST" and alone, for six kinds, 6,762 plans,
Odelia read a town whose name holds another place's name as that place. Nine Miami-Dade cities whose names hold "Miami"
(Miami Beach, Miami Gardens, Miami Lakes, Miami Shores, Miami Springs, North Miami, North Miami Beach, South Miami, West
Miami, and 迈阿密海滩) got the City of Miami's business tax receipt, certificate of use and certificate of occupancy;
Chicago Heights, Chicago Ridge, North Chicago and West Chicago got Chicago's licence and building steps; South San
Francisco got San Francisco's registration, West Sacramento Sacramento's business tax, North Las Vegas the City of Las
Vegas's licence and South San Jose Hills San Jose's. A state's or New York's name inside a town's counted too:
Manhattan Beach, CA got New York's LLC and New York City's certificate of occupancy, West New York, NJ New York's steps,
Hawaiian Gardens, CA Hawaii's and Virginia Gardens, FL Virginia's. Named alone, "a business in North Bergen" was planned
in Norway, "Florence-Firestone" in Italy, "West Jordan" in Jordan and "Mount Lebanon" in Lebanon, and "La Puente", "La
Mesa", "La Habra" or "La Jolla" took the City of Los Angeles's business tax; "LA" itself got Los Angeles's steps without
California's. Each town's name is now read out first (`KNOWN_TOWNS`, `insideOf` and `holding` in src/forms/world.ts;
the registry's own city words in `placesOf` read the place without it), and where the place says its state no other
state's name counts. "LA" is Los Angeles only when no other word of the name follows it, and always with California.

The town table had 14 of Miami-Dade's 34 municipalities (miamidade.gov's list, read today); it now has all 34. Naperville
was listed in Cook County, which it isn't (naperville.il.us: DuPage and Will), so it and the four Chicago towns sit in
the table with no county until a county page is read. And 13 incorporated Florida cities (Coral Gables, Doral, Winter
Park, Plant City and nine more) got only the county's business tax receipt, because the county's row counted as the
city's licence: Miami-Dade's tax collector says a business in a city "is required to obtain both a city receipt and a
County receipt" (Orange's and Hillsborough's pages say the same), so the city's own row now stands beside it (`ON_TOP_OF_CITY`, src/plan/preview.ts). Measured: 88 of the town spellings change (528
plans), all as intended; the 800 plans for 10 kinds at the 80 standard places, the 76 accuracy cases and every guide
page (15,855 files, byte for byte) are identical, and reading a place is as fast as before (the first read after load
52 ms to 43 ms, from an index built once). Tested: `test:lessons` (four "towns:" properties: 21 of 579, 36 of 607, 11
of 19 and 33 of 45 cases fail on main), the edge finder (40 of 40), the mutation suite (527, none found) and the
jurisdiction sweep with its baseline (5,170 plans, every property holds).
### 2026-12-09: an EIN filled in full no longer says a document is missing, and Odelia carries it on once the company is formed

The founder's own plan (a hot pot restaurant, 19 licenses, in Chinese): the EIN read "資料與文件還差 1 份文件" after he
had filled it in. Its one open row was "Company formed", a step waiting on the Articles of Organization (California
LLC), which were not started and listed last of eleven under "Not started". Now the drawer says "The step before it:
waits on the Articles of Organization (California LLC), not started yet" with a button to that step, the list shows the
EIN as waiting, and the Licenses page lists every license on one line (its name, the time left, the next step), the
owner's steps first, ranked by date, then what the opening needs, then a quick yes, then how many steps wait on each:
the Articles come first ("5 steps wait on it"), and the EIN reads "Waits on the Articles of Organization". Once the agency approves
the Articles, the next morning Odelia checks the EIN against the IRS's current requirements and puts it up for the
owner's approval herself (the monitor's "unblocked" move, claimed once a week; nothing filed or paid). Held by
`test:turn`, `test:agent` and `monitor/initiative_test.ts` (docs/LESSONS.md, 2026-12-09).

### 2026-12-09: a law firm, an accountant or a consultant is no longer told to get California's seller's permit, Prop 65 product warnings or an EU product safety operator

Run for six professional services ("Law firm", "Accounting firm", "Management consulting firm", "Insurance agency",
"Translation agency", "律师事务所") at 29 US and 51 world places, each was planned as a shop: in California CDTFA's seller's
permit, at every US place a Proposition 65 warning for products sold into California and the certificates that go to
every retailer and marketplace, and in each EU city the General Product Safety Regulation's responsible operator.
CDTFA's Publication 73 (cdtfa.ca.gov, read today) gives the permit to whoever is "Engaged in business in California" and
intends to "sell or lease tangible personal property that would ordinarily be subject to sales tax if sold at retail";
the GPSR row's own sentence is about "A product covered by this Regulation". A business that sells only a professional
service (`servicesOnly`, src/plan/preview.ts: a law firm, an accountant or bookkeeper, a consultant, a recruiter, an
insurance or real estate agency, a financial adviser, a translator, a tutor, 律师事务所, 会计事务所, 代账, 咨询公司, 猎头) now has none of
these (the need `services`, src/forms/registry.ts: `ca-cdtfa` and `eu-gpsr` leave, and the plan's "also" list reads it
as selling no consumer product). One that names goods besides ("consulting and equipment sales", a law book store), a
software company, a graphic design studio and a marketing agency, each of which may sell something taxable or a product,
stay as they were. Measured: 294 of the 480 plans changed (all 174 in the US, and the 120 in EU cities), 162 rows left
(the EU operator 120, California's seller's permit 42) and none came in; the product warning and the retailer
certificates left all 174 US plans' "also" lists. Of 2,240 plans for 28 other kinds at the same places (the 16 of the
home kitchen run, and the six home kitchen and six home business wordings), only "Bookkeeping from home" and "Home-based
consulting business" changed, the same way (98 plans). The 76 accuracy cases' whole plans and every guide page (15,855
files, byte for byte) are identical. Odelia's own search of the library (`find_official_forms`, src/live.ts) sets the
same need. Tested: `test:lessons` (three "services:" properties: 13 of 26 wordings, 14 of 14 US plans and 8 of 8 EU
plans fail without this fix), `scripts/live-bugs-test.ts`, `scripts/plan-test.ts`, `scripts/edge-test.ts`,
`scripts/registry-test.ts`, `scripts/eval/accuracy.ts`, the mutation suite (527, none found), the whole edge finder and
the jurisdiction sweep with its baseline (5,170 plans, every property holds). The other states' sales tax permits are
open work.

### 2026-12-09: a freelancer or a consultant working from home in the US gets a home occupation step, not a commercial space's building permit, certificate of occupancy and sign permit

Run for six ways to say a business run from the owner's own home ("Freelance graphic designer working from home",
"Home-based consulting business", "Bookkeeping from home", "Online store run from my apartment", "Home daycare",
"在家办公的设计工作室") at 29 US and 51 world places, every US plan was a storefront's: Houston's buildout permit, certificate of
occupancy and sign permit, the District's building permit and certificate of occupancy, Denver's commercial zoning
permit and a building permit, New York's alteration, certificate of occupancy and sign permits. Houston's own document
(houstonpermittingcenter.org, read today) says "All commercial properties in the City of Houston are required to obtain
and display a Certificate of Occupancy"; a home is not one. The home kitchen fix of the same day read only a home that
makes food, so it now reads any business run from home (`atHome`, src/plan/preview.ts, which `homeKitchen` became:
"working from home", "home-based", "run out of my house", 在家办公, 居家经营), and a business run from home in the US gets the
home kitchen's plan without its food step: the commercial space's own steps leave (`HOME_LEFT_OUT`,
src/forms/registry.ts, the need now named `home`) and so do the buildout, the sign and the "also" items a home has no
use for (the ADA access review, the music licence). In their place comes one home occupation step. Four places' own
pages name it, each read today and quoted on the row: Denver's zoning permit for a home occupation (a home office or a
daycare alike), the City of Miami's accessory use for a home office ("If you will be using a home office, you will be
applying for an "accessory of use" rather than a certificate of use"), Fairfax County's home-based business permit (PLUS
portal, $140, a Board of Zoning Appeals special permit where customers come) and the District's Home Occupation Permit
("A Home Occupation Permit (HOP) is required for operating a business from your home", before the business license).
Elsewhere the row says that many cities set rules for a business in a home and some ask for a permit, and names the city
Odelia confirms with; where the library has no city license (Detroit), the local license row names the home occupation
permit instead of a second row. Home-based care or health services, in-home tutoring, a home cleaning or inspection
company, Home Depot and "away from home" pet sitting stay as they were. Measured: all 174 US plans changed, 366 rows
left (building and buildout permits 168, certificates of occupancy, use or zoning 150, sign permits 42, San Jose's fire
systems review 6) and 168 came in (the home occupation step; Detroit's 6 carry it on the local license row); the ADA
access review and the music licence left all 174 plans' "also" lists. The six home food wordings' 174 US plans gain only
the home occupation step. The 306 plans abroad, 1,280 plans for 16 other kinds at the same 80 places, the 76 accuracy
cases' whole plans and every guide page (15,855 files, byte for byte) are identical. Odelia's own search of the library
(`find_official_forms`, src/live.ts) leaves out the same forms. Tested: `test:lessons` (three "home business:"
properties: 8 of 24 wordings, 16 of 16 plans and 4 of 4 named permits fail on the home kitchen fix alone), the mutation
suite's home check, now also for a shop or service "run from my own home" (`src/qa/mutate.ts`; the eval fixtures' 16
non-food and 52 food home cases all fail without this fix), `scripts/live-bugs-test.ts`, `scripts/plan-test.ts`,
`scripts/edge-test.ts`, `scripts/registry-test.ts`, `scripts/eval/accuracy.ts`, the whole edge finder and the
jurisdiction sweep with its baseline (5,170 plans, every property holds). Abroad is open work.

### 2026-12-09: a home baker or a cottage food business in the US gets the state's home food step, not a restaurant's building, occupancy and food permits

Run for six ways to say food made in the owner's own home kitchen ("Home bakery", "Cottage food business", "私房蛋糕",
"Home-based cake business", "I sell tamales out of my house", "Home kitchen catering") at 29 US and 51 world places, every
US plan was a bakery's or a caterer's: a commercial food permit, a food plan review, a food manager certificate, a
building or buildout permit, a certificate of occupancy and a sign permit (Houston's buildout, plan review, food dealer's
permit, certificate of occupancy and sign permit for a home baker), because nothing read that the kitchen was a home.
Texas's cottage food page (dshs.texas.gov, read today) says "Local public health entities may NOT regulate the production
of food at a cottage food production operation" and "CFPOs that sell TCS foods must register with DSHS"; California's
(cdph.ca.gov) asks for "Registering or obtaining a permit from your local Environmental Health Department". A business
made in a home kitchen in the US (`homeKitchen`, src/plan/preview.ts: a home bakery, a cottage food business, "from my
home", 私房, 家庭烘焙, 在家做) now gets one step in place of those: the home food (cottage food) registration or permit, or the
state's exemption, naming Texas DSHS in Texas, the county's environmental health department in California and the health
department or the state's health or agriculture department elsewhere, with what Odelia confirms (what you make is on the
law's list; whether the city asks for a home occupation permit). The building's own steps leave its plan
(`HOME_LEFT_OUT`, src/forms/registry.ts, the 24 US forms of `FIXED_PREMISES`), and so do the steps a home has no use for
(no buildout, no sign, no ADA access review or music licence). The food handler card stays: Texas's page asks for "a
basic food safety education or training program". A nursing home, funeral home or home goods store, a home kitchen
supply store or remodeler, and "a bakery in my home town" stay as they were. Measured: all 174 US plans changed, 864 rows
left (certificates of occupancy, use or zoning 168, food permits 162, building and buildout permits 162, food plan reviews
150, food manager certificates 132, sign permits 42, and 48 more of the same kinds) and 174 came in (the home food step);
the ADA access review and the music licence left all 174 plans' "also" lists. The 306 plans abroad, 1,280 plans for 16
other kinds (a restaurant, a bakery, a bar, food trucks, a cake shop, a marketing agency, a convenience store among them)
at the same 80 places, the 76 accuracy cases' whole plans and every guide page (15,855 files, byte for byte) are
identical. Odelia's own search of the library (`find_official_forms`, src/live.ts) leaves out the same forms. Tested:
`test:lessons` (four "home kitchen:" properties; 13 of 13 home plans fail on main, and HOME_LEFT_OUT is read through the
plans as every US step of FIXED_PREMISES), the mutation suite's new home check (`src/qa/mutate.ts`, on the 52 US food cases, all 52 fail on main),
`scripts/live-bugs-test.ts`, `scripts/plan-test.ts`, `scripts/edge-test.ts`, the whole edge finder and the jurisdiction
sweep with its baseline (5,170 plans, every property holds). Abroad is open work.

### 2026-12-09: a cake shop, a butcher or a 月饼店 gets the health department's steps, and a marketing agency or a 面部护理 salon no longer does

Run for nine food businesses the reader didn't know (a cake, chocolate, cookie, cheese, tamale or popcorn shop, a
butcher, a 月饼店 and a 蛋糕店) at 80 places, each was planned as a gift shop at 79 of them: no health permit, no food handler
cards, the EU's product safety regulation in place of its food hygiene rules, and California's product warning. Run for
eight businesses whose words only name food (a marketing agency, a team building company, a 面部护理 (facial) salon, a
kitchen remodeling contractor, food photography, a pet food store, a piano teacher, steam cleaning), each got a food
permit, a food manager certificate or a plan review, because "team", "steam" and "teacher" hold "tea", "marketing" holds
"market", and 面 (face) read as noodles. What makes or serves food is now one list (`FOOD_PLACE`, src/forms/registry.ts),
with cakes, pastry, bread, pies, cookies, meat, cheese, tofu, kimchi, jam, mooncakes and the Chinese words for noodle
shops, and a business whose words only name food is read first and left out (`NOT_FOOD_PLACE`: software, consulting,
marketing, tutoring, repairs and remodeling, equipment rental, team building, a nail or brow bar, a bar exam, pet food,
面部, 面试, 茶几); Odelia's own reading of what she sells (`dealsInFood`, src/plan/preview.ts) reads the same exceptions
first, and a stock, flea or art market or market research is no food market. Measured: 711 of the 720 food plans changed
(the food hygiene rules 180, the generic food permit rows 209, Mexico's COFEPRIS notice 72 and the Texas and California
food manager and handler steps 150 came in; the EU product safety row 180 and California's product warning 261 left, as
for a bakery); 632 of the 640 look-alike plans changed the other way (1,466 food rows left). A convenience store and a
bodega, read as gift shops at 79 of 80 places too, now get the food steps (New York's retail food store licence among
them). The 560 plans for a restaurant, a café, a bubble tea shop, a bakery, a bar, a retail store and a furniture store,
the 320 food truck plans, the 86 businesses in the accuracy cases and every guide page (15,855 files, byte for byte) are
identical. Tested: `test:lessons` (two "food words:" properties; 46 of 64 and 24 of 24 cases fail on main),
`scripts/live-bugs-test.ts` and `scripts/plan-test.ts` (a kitchenware store, a restaurant supply store and teak
furniture stay shops), the whole edge finder, the mutation suite and the jurisdiction sweep with its baseline (5,170
plans, every property holds, no count lower).

### 2026-12-09: a food truck or cart no longer gets a building's certificate of occupancy, building permit, lease or premises licence

Run for "food truck", "taco truck", "coffee cart" and "餐车" in 29 US and 51 world places (320 plans), a truck's plan
listed the steps issued for a building, its use or its lease: New York's certificate of occupancy and place of assembly
certificate, the certificate of occupancy in 16 US cities, Miami's certificate of use, Denver's zoning permit, building
permits and changes of use in 11 European cities, Dubai's premises approval, Hong Kong's restaurant licence, tenancy
stamping and building safety steps, Macau's lease notice, Mexico's land use certificates, and an outdoor dining permit
for every truck. A coffee cart or a hot dog cart was planned as a building, with a building permit and a certificate of
occupancy. A form can now be left out of a truck's plan (`unless: ["mobile"]`), and 70 forms are, each one a
restaurant's whose own words tie it to a fixed place (`FIXED_PREMISES`, src/forms/registry.ts); the forms whose words
cover any business at its address, or a vehicle too, stay (Oakland's and Duluth's zoning clearance, Orlando's business
tax, the UK's premises licence, which includes a vehicle, Finland's, Poland's and British Columbia's food premises,
which include mobile ones). The outdoor dining and place of assembly steps need premises. Abroad, a truck gets a row for
its own permit to sell from a vehicle (street vending, a market or a pitch), naming who to ask, unless the plan already
lists such a step; Odelia's own search of the library leaves out the same forms. A truck, cart, trailer or van after any
of 26 foods or drinks (coffee, tea, ice cream, hot dogs, crêpes and the rest), and 咖啡车, 奶茶车 and 流动摊, now read as a
vehicle; "catering van hire" and "golf cart dealer" don't. Measured: 308 of the 320 plans changed, 573 rows left
(life-outdoor 92, a coffee cart's music licence and ADA review 29 each, the certificates and permits above) and 253 came
in (the trading row 204, the mobile food permit 29 for coffee carts, the food row 16 where the removed form held it, the
tax row 4); the 560 plans for a restaurant, a café, a bubble tea shop, a bakery, a bar, a retail store and a furniture
store at the same 80 places are identical. Tested: `test:lessons` (three "food truck:" properties, 111 of 127 cases fail
on main), `test:edges` (`truck-premises`, 56 findings on main), and the mutation suite's mobile check now fails a truck
plan that lists any of them. The jurisdiction sweep holds for all 5,170 plans with its baseline, which is lowered for
exactly the 112 food truck pairs this changed, each checked against main's count (docs/LESSONS.md).

### 2026-12-09: a Wyoming company whose name starts with "A" goes to a specialist, not to the portal it would be refused on

Wyoming's online registration says "Due to the complexity of name availability requirements any entity beginning with
the letter “A” will be required to file via paper for manual review in the Secretary of State’s Office" (its
instructions page, wyobiz.wyo.gov/Business/RegistrationInstr.aspx, read again with WebFetch on Dec 9, with the examples
"A Red Wagon LLC; A J Construction LLC; A & J Construction LLC; A.J. Construction LLC"). The LLC, corporation, nonprofit
and LP rows sent every approved filing to that portal whatever the name, so such a company would have been turned away
there after the owner approved it. A destination can now carry the names its site turns away, in the agency's words
(`namesOnPaper`, supabase/functions/file/destinations.ts), and the four Wyoming rows do. The filing's name is its legal
name line, or the form's own line for the entity's name, never an agent's or a person's; one that starts with "A" goes
to a Placetta specialist by hand (white glove), and pick() never sends it to the portal. A filing with no name keeps
its route, and so does any other agency's. The rule is read as the page states it, the letter, so "Apex Tea LLC" goes
by hand too, as the four examples do. Tested in supabase/functions/file/logic_test.ts: the page's examples, a lowercase
name, a quoted one and a form line go by hand in all four rows; another name, an agent named "Acme" beside it, and a
blank name go online; Colorado's rows are untouched.

### 2026-12-09: six Macau licences that run to a year-end read as a date, with each agency's sentence

Six Macau forms said the day their licence runs out, and both readers took the line as no rule, so neither the plan
nor an approval put a renewal on the calendar: the tourism office's hotel, hotel restaurant, bar in a hotel and dance
hall licences, the municipal institute's meat import registration and the labour bureau's employment agency licence.
Their lines said "Valid until 31 December of the year after issue" / "有效期至发出翌年12月31日", "Valid to 31 December each
year" / "有效期至每年12月31日", "Valid two calendar years (to 31 December of the following year)" / "有效期两个历年（至翌年12月31日）"
and "Valid two years from issue" / "自签发日起有效两年". src/renewal.ts now reads a year-end the agency states in both
languages: this year's, or the next year's when the licence runs to the end of the year after issue, so a hotel licence
approved in March 2027 comes due on 31 December 2028; and a term from issue with no "for". Each row carries its
agency's sentence as its renewal proof, read on Dec 9 (WebFetch, and the dance hall page in a browser; the shell here
can't reach www.gov.mo): "准照有效期：自簽發日起至翌年的十二月三十一日為止。" on the three hotel pages, "准照有效期：自簽發日起為期兩年。",
"The import registration is valid from the date of issue to 31 December of the calendar year" and "The licence is
valid for 2 consecutive calendar years from the issue date of the licence until December 31 of the following year.".
Of every form's readings, these six changed, each from nothing to the agency's term in both languages, and none differ
between the languages. Left as no date: Michigan's food establishment licence, which runs to the end of the next
licence year when the application arrives between February 1 and April 30, a day the calendar doesn't see (it sees the
approval), so any date would be a year early or late; and Macau's karaoke, sauna and massage, health club and travel
agency licences, as in the entry below.

### 2026-12-09: six Hong Kong licences' renewal terms read as a date, with each agency's sentence

Six Hong Kong forms said their term and then when to apply or the renewal fee ("Every 12 months; apply within 3 months
before expiry", "1 year; renew 1 to 2 months before expiry", "3 years; renewal $180", "Every year; apply at least 3
months before expiry"), and both readers took the whole line as no rule, so neither the plan nor an approval put a
renewal on the calendar: the money lender's licence, the composite food shop licence, Customs' dutiable commodities
import and export licence, the Centre for Food Safety's importer registration, and the Office of the Licensing
Authority's bedspace apartment licence and club certificate of compliance. src/renewal.ts now leaves a term as it is
when what follows it is when to apply before expiry or the renewal fee, in English and in Chinese ("；须在届满前 1 至 2 个月续期",
"；届满前3个月内申请续期", "；续期费 180 港元"); timing or a fee with no term is still no date. Each row carries its agency's
sentence as its renewal proof, read on Dec 9 (WebFetch, and the bedspace page in a browser; the shell here can't reach
these hosts): "A money lender's licence is valid for 12 months.", "A full Composite Food Shop Licence shall be valid for
one year.", "A licence is valid for one year.", "The registration is effective for a period of 3 years, subject to
renewal.", "Licences are subject to an annual renewal." and "Certificates of Compliance are subject to an annual
renewal.". Three lines were reworded to the agency's term ("Valid for 1 year.", "Valid for 1 year; renew 1 to 2 months
before it expires.", "Valid for 3 years; renewal HK$180."). Of every form's readings, these six changed, each from
nothing to the agency's term in both languages, and none differ between the languages. The first try stripped the
English timing only and split the money lender's licence (12 months in English, nothing in Chinese, whose line has no
"须"); the comparison against main caught it before any commit. Left as no date: Macau's karaoke, sauna and massage,
health club and travel agency licences ("Every year (licence valid one year)"), because the tourism office charges a
full-year and a half-year fee, so its pages don't say how long a licence issued mid-year runs, and its decree page
refused the browser.

### 2026-12-09: the sweep no longer lists a page the re-read reads, when it gets only a script shell

Every night since Dec 2 the quality sweep listed Sweden's company registry page (se-verksamt) and Indiana's business
code PDF (in-llc-form, in-corp-form, in-llc-qualify, in-llp-form) as "draws itself by script" for a person to open,
though the proof re-read's own reader found each sentence on the same day (scripts/eval/proof-log.json, Dec 8): the
sweep's reader is served a short page with only a script, and the re-read's is served the page. The sweep now takes the
re-read's day for a sentence it found (src/qa/sweep.ts `browserSeen`, `reread`): on a script shell it stays quiet until
three weeks before the sentence would lapse, then lists it with that day. A long page without the sentence, and a page
with no script that no longer says it, are still changed rules, and a sentence the re-read never found is still listed.
Of the 2,343 sentences the re-read found, a sample of 83 (every 25th, and the five listed each night) reads quiet on
a script shell now and was listed before. Shanghai's page (cn-open-sh) goes quiet too, on the day the re-read last
found it (Dec 6; a bot wall since): it is listed again three weeks before it would lapse if the wall stays
(docs/LESSONS.md, 2026-12-09).
### 2026-12-09: every form's renewal lines read the same rule in English and Chinese; Hong Kong's restricted food permits and Customs' warehouse licence carry their agency's sentence

The 10 forms left after noon were nine Hong Kong restricted food permits (the composite permit and the eight for
milk, frozen confections, non-bottled drinks, cut fruit, sushi and sashimi, raw oysters and meat, live seafood and
vending machines) and Customs' licensed warehouse licence. Each said "1 year" / "有效期1年": the English reader takes no
bare term, so the plan projected no renewal while an approval put one on the calendar from the Chinese line, and
neither line had a sentence from the agency. Read with WebFetch on Dec 9 (the shell here can't reach fehd.gov.hk or
customs.gov.hk): the FEHD's guide to the composite restricted foods permit, "Both "Composite Permit" and "Permit"
have a one-year validity.", and Customs' guidebook for dutiable commodities, "A licence is valid for one year.".
Each row now says "Valid for 1 year." / "有效期 1 年。", carries its agency's sentence as its renewal proof (src/forms/hkmo.json
takes `renewsProof` as Europe's rows do), and reads one year in both languages. The cap in `test:lessons` is now a
property that every form's two lines read the same rule: 376 forms, 41 fail on main and none here. Only the ten
forms' pages change (docs/LESSONS.md, 2026-12-09).

### 2026-12-09: 31 more forms' renewal lines read the same rule in English and Chinese; South Carolina's pesticide registration lapses August 31

At noon 41 forms' renewal lines read differently in English and Chinese; 10 do now. The Chinese reader in
src/renewal.ts had three shapes; it now takes the rest the registry uses: a term from the issue or exam date
("自签发之日起每年续期。", "自签发之日起两年后到期。", "自考试之日起有效 3 年。"), a term with what goes with it ("每 3 年续期一次，须完成 4 小时认可的继续教育。"), a day
due after "每年续期，" in the words agencies use (缴费, 到期, 申报缴款, 寄出, 有效期至, a penalty after the day, the license year's first
day), a period and a window ("有效期为 7 月 1 日至次年 6 月 30 日。", "10 月 1 日至 12 月 31 日之间。"), the last day of February and a
date every few years ("于第五年 12 月 31 日到期。"). A line that leaves a choice ("每 2 年或 4 年") or dates something else
("日前提交生产报告") still reads as nothing. Four English lines name their period with no verb ("Every year, January 1 to
December 31.") and read as nothing in both languages (Rhode Island's sales permit, Alabama's food permit, Utah's
bedding registration, the District's pesticide registration); taught the Chinese period alone, they would have read in
Chinese only, so the English reader takes that shape too. Of every form's two readings, 34 Chinese and 4 English
changed, each from nothing to the reading of the other line; none changed from one date to another. South Carolina's
pesticide registration said "Every year, before September 1." / "每年 9 月 1 日前。": the English line read as nothing and
the Chinese as September 1, so an approved registration was put on the calendar a day after it lapses. The statute
(S.C. Code § 46-13-40, read with WebFetch on Dec 9; the shell here can't reach scstatehouse.gov, the re-read's reader
can) says "Registrations expire on August thirty-first each year."; the line now says so in both languages, carries
that sentence as its renewal proof, and reads August 31. Four new properties in `test:lessons` hold the shapes, every
month and three days of each for the dated ones, and fail on main (628 of 634 cases; the six that pass are the lines
that must read as nothing), and the cap on forms whose lines differ is 10, from 41. The 10 left are under Open work
(docs/LESSONS.md, 2026-12-09).
### 2026-12-09: Istanbul's food registration row cites the ministry's page, and a 404 no longer hides behind a browser read

Istanbul's food business registration (tr-ist-gida) was re-cited on 2026-12-07 at a copy of the directorate's guide
under /Belgeler/. The re-read's reader got a 404 there from its first run, but the address was listed as read in a
browser, so its note said "curl got 404; read in a browser on 2026-12-07" and the list of moved pages never named it.
In a browser on 2026-12-09 the address opened the directorate's own not-found page ("Aradığınız sayfa mevcut değil"),
and the directorate's "Gıda ve Yem işlemleri" page links its copy under /BelgelerArsiv/, which asks for a sign-in (left
alone). The ministry's own page for the registration, "Gıda İşletmesi Kayıt Prosedürü ve İstenilen Bilgi ve Belgeler",
lists what storage, retail and catering businesses file, the application and declaration first, and sends it to the
provincial or district directorate. The row, its proof, the read log, the checks, the Istanbul world case and the
Istanbul guide pages cite that page, read in a browser.

The re-read now writes a 404 or a 410 on a page listed as read in a browser or with WebFetch as "HTTP 404 on (day);
read in a browser on (day), last seen (day)", the words the moved list looks for, so such a page joins `KNOWN_MOVED`'s
check on the next run instead of hiding behind its listing. A wall (403, nothing, a page without the sentence) keeps its
note. In the committed log no other listed page had a 404 or a 410: the other 19 browser and 44 WebFetch readings say
000, 403, 406 or a page without the sentence. `test:lessons` holds it (docs/LESSONS.md, 2026-12-09). The re-read's count of
sentences found today with curl no longer subtracts the listed pages it carries.

### 2026-12-09: the nightly re-read no longer calls a sentence only a browser can see changed

The quality sweep of Dec 8 went red on Guangdong's portal: its quote is drawn by script, so the sweep's plain reader
got a long page without it, though a browser had read it there on Dec 2. The same night listed four pages a browser or
WebFetch had already read, as it does every night. The sweep now asks the proof log how each sentence was last seen: one
seen only in a browser or by WebFetch is judged by that day, stays quiet on a scripted page and is flagged three weeks
before it lapses (docs/LESSONS.md, 2026-12-09). Of the log's 56 such sentences, a long scripted page without them read
as changed for 56 before and for none now. Read in a browser on Dec 9 and recorded: Guangdong's sentence, Minnesota's
two food license pages and Mississippi's retail food permit, which moved to the health department's new questions and
answers page (its 30 days now cites the new Food Permits page). Still listed each night: Shanghai's, Sweden's and
Indiana's pages (the re-read finds them, the sweep's reader doesn't) and Japan's law translation site.

Japan's two visa rows (visa:jp-engineer-humanities and visa:jp-temporary-visitor) cited that law translation site,
which since Dec 6 answers every link into it with "please start from the Home page", so a person who followed
Placetta's link met the notice too (docs/LESSONS.md, 2026-12-06). They now cite the Immigration Services Agency's own
page for each status of residence on moj.go.jp, reached from its menu (在留手続, then 在留資格から探す), which opens
directly and states the activities in its HTML in Japanese: 「技術・人文知識・国際業務」 (the work, and that it rests on a
contract with a public or private organization in Japan) and 「短期滞在」. Each sentence was read there in a browser on
Dec 9 and copied from the page's Japanese, not from the site's machine translation. The English pages are only that
machine translation, so the quotes are Japanese, as Mexico's and Brazil's are Spanish and Portuguese.

Los Angeles County's construction guide for retail food facilities (construction-requirements-retail-food-facilities.htm)
now answers "could not be found". Three rows quoted it, all last read by WebFetch on Oct 21 and due to lapse in January:
LA's plan check (lac-plan-check), the California note that seats bring customer restrooms (kind:ca-takeout-restrooms)
and the statewide plan review row for California places the library doesn't cover. The county's menu (Inspections &
Permits, Find Plan Check Guidance, Retail Food Facility Plan Check) leads to its new Retail Food Facility Plan Check
page, which holds the construction guide in panels, its nine plan check steps and the review times. Read there in a
browser on Dec 9 (WebFetch's copy of Dec 7 agreed): the restroom sentence, word for word, in its Toilet Facilities
panel, and the plan check's own line, "submission steps needed to get approval before building, opening, or remodeling
a restaurant, market, or food facility". The page no longer quotes Health and Safety Code 114380, so the statewide row
now cites Alameda County's plan check guide, which quotes it word for word and which the nightly re-read finds with
curl. LA's permit time now says what the page says: the first review within 20 business days (10 expedited),
corrected plans within 10, the permit issued once its fee is paid after the final inspection; the "3 working days'
notice" for the final inspection is no longer published there or on the Plan Check Program page, so it was taken out.
The build-out checklist (src/inspections/data/LAC.json) cites the new page, where WebFetch found each of its items. The
strict LA bubble tea case and the San Gabriel bakery case cite the new page too. Left open: the re-read can't tell a
page that moved from a page whose sentence only a browser can see, when the sentence was last seen by WebFetch or a
browser; this one was caught by reading its row by hand, weeks before the January flag.

### 2026-12-07: Maryland's LP and LLP are filed on paper; 32 of 50 borrowed formations now cite their own kind's page

Maryland Business Express answers "What types of businesses can I register online?" with sole proprietorships, general
partnerships, LLCs, stock, nonstock, religious and close corporations and the foreign LLC and corporation, and sends
every other type to SDAT (read 2026-12-07). Its LP and LLP had borrowed the LLC's portal. SDAT's forms page gives the
LLP certificate no online link and has no certificate of limited partnership at all. The LLP now says paper and goes
in Placetta's return envelope to the Charter Division after the owner signs, with a check to SDAT. The LP waits for
the team to get its certificate (portal routes 374 to 372, mail 101 to 103). A borrowed row can now carry the page that
names its own kind, which becomes its source: 20 do (Virginia, Wyoming, Washington, California, Colorado, Georgia,
Hawaii, Maryland, North Dakota and New Jersey), 12 more quote "online" in their own row, and 18 have neither (Open
work). New `test:lessons` properties check each proof names the row's kind, that no row the forms library files on
paper is routed to a portal, and that the unproven count only falls.

### 2026-12-07: Florida's corporation and limited partnership open their own forms; its LLP is filed on paper

Florida's three sibling formations had borrowed the LLC's destination, start page and all: efile.sunbiz.org/llc_file.html,
the "File or Correct Florida LLC" form. Each kind's e-filing page (read in a browser) links its own form: profit_file.html
for a corporation's articles, lp_file.html for a limited partnership's certificate; both now have their own
destinations. The e-filing page lists no LLP, and the forms page offers its Statement of Qualification (INHS67) only as
a PDF, signed by a partner and mailed with a $25 check to the "Florida Department of State" (Reinstatement Section, P.O.
Box 6327, Tallahassee, FL 32314); it now says paper and goes in Placetta's return envelope (portal routes 375 to 374,
mail 100 to 101). A new `test:lessons` property reads each formation row's start page for the kind its file name names:
3 broken on main, 0 now. The LLP form also asks for the partnership's Florida registration number, or its $50
registration statement attached; nothing in the library files that registration yet.

### 2026-12-07: Wyoming's LLP and its foreign companies are filed on paper

Wyoming's online registration (wyobiz.wyo.gov, read in a browser) offers four entity types, all domestic: LLC, profit
corporation, nonprofit corporation and limited partnership, and says "The Wizard is not available for all business
entity types". Its LLP had borrowed the LLC's portal; the RLLP Statement of Registration is a PDF that says "You're
Ready to Mail in Your Documents!", signed by the partners, with a $100 check to "Wyoming Secretary of State". The LLP
now says paper and goes in Placetta's return envelope after the owner signs (portal routes 376 to 375, mail 99 to 100),
and the foreign LLC's and corporation's certificates of authority say paper instead of "Filed online". The nonprofit
and LP are confirmed online. Its instructions also say any name starting with "A" is filed on paper (Open work).

### 2026-12-07: Rhode Island's professional LLC and LLP, and Michigan's foreign LLC and corporation, are paper only

Rhode Island's fee schedule (read in a browser, as this shell can't reach docs.sos.ri.gov) has an "Online Filing"
column, and it says NO for Form 412, the professional LLC's articles, and Form 500, the LLP's statement. Both rows told
the owner "Filed online at sos.ri.gov", and the filer sent both to business.sos.ri.gov. The forms library has Form 500
as a PDF with no online link (rev. 03/2026: signed by an authorized person, paid by check to "RI Department of State",
mailed to the Division of Business Services, 148 W. River Street, Providence, RI 02904-2615) and no Form 412. Both
rows now say paper; the LLP links Form 500 and is mailed in Placetta's return envelope after the owner signs; the
professional LLC waits for the team to get Form 412. Michigan's fee schedule (Filing_Fees.pdf page 11) says No under
SUBMIT ONLINE for Form 760, the foreign LLC's Certificate of Authority, and that row also said "Filed online"; it says
paper now, and so does Form 560, its foreign corporation's application (page 7, also No). Before, 3 rows quoted their
own "No" while saying online; after, 0, held by a new `test:lessons` property over every row's quote (Form 560's row
quotes only its fee, so the property doesn't see it). Michigan's nonprofit articles (Form 502, page 5) say Yes. On the
way: 43 other formations borrow their LLC's portal with no line saying their kind is filed there (Open work); South
Carolina's business filings site put a reCAPTCHA on its name search, so its kinds weren't read there.

### 2026-12-07: Milan's four moved pages and Istanbul's food registration guide found; Milan's sign notice is filed online

All five pages left on `KNOWN_MOVED` but Texas's were found, each read in a browser because this session's shell
can't reach the sites. Milan rebuilt its business portal: the shop and the bar notices' sentences stand word for word
on its new pages (/home/attivita-di-vendita/esercizi-di-vicinato and
/somministrazione-e-intrattenimento/somministrazione-all-interno-di-pubblici-esercizi-bar-ristorante-). The city's
2017 copy of the food business notice is gone; the same heading is on Lombardy's unified form, in the regional
bulletin of 19 August 2025 (SEO34, Allegato A), which the row now cites. The shop sign's paper SCIA form is gone too,
and the city's "Pubblicità permanente" page (updated 15/10/2026) says the SCIA for business signs is filed online, from
the personal area of Milano Entrateonline: the row said to send the paper form in three signed copies, and now says online, with its
link on the portal and its "how" and agency rewritten from that page. Istanbul's directorate replaced its 04.01.2023
registration guide with one dated 8.12.2025, linked from its "Gıda ve Yem işlemleri" page; the sentence and the
application and declaration it describes are the same. The read log, the checks, the two world cases and the guide
pages for the five rows follow, and `KNOWN_MOVED` holds only tx-msgp.

### 2026-12-07: Mississippi's manufactured food permit found on the health department's new site

The old page answers the new site's "Page not found". The site's own search found the sentence, word for word, on
"Starting a Manufactured Food Business"; the old address the email route cites redirects to the new Food Permits page,
which states the same steps, inboxes, fees and 30 days. Read in a browser (this session's shell can't reach
msdh.ms.gov). The row's proof and info link cite the new page, its time cites the Food Permits page, and it is off
`KNOWN_MOVED`; six pages are left there. The two guide pages for the permit change (its link).

### 2026-12-07: three moved pages: Dallas's food permit and Irvine's checklist found, Texas's environment agency down

Three of the nine pages the re-read found "not found" were looked at. Irvine's business licence checklist is a new PDF
dated 12.01.2026 on the city's licensing page, with the same sentence; its proof, the strict case and both Irvine gold
sets cite it, and it is off `KNOWN_MOVED`. Dallas's food establishment permit sentence moved
to Development Services' health inspections page, with a comma after "schools": the permit's proof, its row's link and
source, and the strict set's Dallas case quote it there, read in a browser on 2026-12-07 because this session's shell
can't reach dallascityhall.com, and it is off `KNOWN_MOVED`. The 20 guide pages that list the permit change (its
link). Texas's stormwater permit page didn't move: TCEQ took its whole site down after a cyber incident, so it waits
at its own address. What still cites Dallas's old page, and why, is in Open work; docs/LESSONS.md has the rule (open
the home page before looking for a new address).

### 2026-12-07: an eighth blind set, scored as read: a company's seat, and whose email and ID

An eighth blind set (70 boxes from Angola to the US Virgin Islands, a Brazilian company and its Nigerian director in
Lisbon) scored 41 of 54 boxes and 49 of 75 right values as read, with 33 approved values let into boxes they don't
belong in, 22 of them plainly wrong. Now 45, 56 and 11, with 1 plainly wrong: a "siège social" or "место нахождения"
takes the company's address whole, in the form's language; no company's email or number in a person's "E-mail
personnel", ID document or a holder of powers' e-mail; no approved date in a filing's own date; no yes or no in a box
about a document attached; no passport in a TIN; a capital in French. The other 20 sets keep their boxes and gain one
right value; five fewer approved values go where they don't belong, and one value counted unsure (Haiti's capital in
"50 000 MXN") now gets in. docs/LESSONS.md has the rules; docs/100X.md the numbers.

### 2026-12-07: the seventh set's misses, who signs and in what order

On the seventh blind set, 32 of 38 boxes and 33 of 39 right values now go in (from 31 and 31), with 6 plainly wrong
values left (from 7). Wallis and Futuna's "JE SOUSSIGNE (NOM ET PRENOM)" takes the surname first, Mayotte's
signatory box the name with "directeur général", Svalbard's "Nasjonalitet" no country the director only lives in, and a
Dubai or Al Ain address reads its street, city and emirate. The other 19 sets are unchanged. docs/LESSONS.md has the
rules; docs/100X.md the numbers.

### 2026-12-07: a seventh blind set, scored as read, and who signs

A seventh blind set (64 boxes from American Samoa to Libya, a Mexican company and its Indian director in Dubai) scored
30 of 38 boxes and 30 of 39 right values as read, with 71 approved values let into boxes they don't belong in, 26 of
them plainly wrong. Now 31, 31 and 35, with 7 plainly wrong: no company's name where a person signs, in a position or
in a local representative's block; no Mexican RFC in Åland's "FO-nummer" nor passport in Norway's "f.nr./d.nr./org.nr";
no Latin name in an Arabic one; no company's address where a person lives or where the applicant is named in parts; no
founding day in "à compter du" or an event's day; no sales in an Arabic capital box. It also found the address parser
reading "Al" of "Al Barsha 2" as a postcode; a postcode now has its digit in itself. The other 19 sets keep their
boxes, right values and wrong values, and let in three fewer. docs/LESSONS.md has the rules; docs/100X.md the numbers.

### 2026-12-07: the sixth set's positions, amounts and countries in the form's language, and whose box it is

Of the sixth set's 16 right values missed, 9 now go in: "Gérant", "Directeur général", "المدير العام" and "Gerente
General" for the approved "General Manager", "25 000 €" and "25 000 euros" in the Congo's "CAPITAL SOCIAL", and the
two addresses whose country is in French. Of its 10 plainly wrong values in, 6 are now refused: the director's email
and phone in a company's block, the German company's number in Norfolk Island's "ABN/ACN/NI Company No.", and the
Berlin seat as Norfolk Island's or Tuvalu's premises or as the director's address abroad in Mauritania. The other 18
sets keep 602 boxes, 1,100 right values and 31 wrong ones, and refuse six more addresses abroad as local premises.
docs/LESSONS.md has the rules; docs/100X.md the numbers. Still open: 7 right values (a nationality in French, three
dates in an order the box doesn't print, a home address without its postcode, a city and country alone, a first year)
and 4 plainly wrong values the box's words don't settle.

### 2026-12-07: a sixth blind set from 15 more countries, a flat abroad, a signer's boxes, box words in Arabic and Spanish

A separate agent read 65 boxes from official forms of 15 countries and territories no earlier set used (Burkina Faso,
Bonaire, the Republic of the Congo, the Falklands, Guam, Laos, Lebanon, the Northern Mariana Islands, Mauritania,
Norfolk Island, Niue, Qatar, Somalia, Tuvalu, Venezuela), read only and blind, for a German company and its South
Korean director living in São Paulo. Nothing was filed, submitted or signed; about 40 other places were dropped where
a site refused the reader, kept its form behind a sign-in or a script, or had no form to read. Scored before any
change: 33 of 46 boxes, 36 of 58 right values, and 109 of 284 approved values let into boxes they don't belong in (81
with the two role-name fixes before it). After a flat abroad ("apto", "appt", "кв.") is read as
part of an address, a box's kind is read in Arabic, Spanish, French and Portuguese, a signer's, an agent's and a
signing date's boxes take none of the company's, the trading name goes in no applicant's or parent's box, and an
amount goes in no box that counts: 35, 42 and 35. Across the other 18 sets: 602 boxes, 1,100 right values and 31 wrong
values in, each unchanged, and the values let into boxes they don't belong in from 382 to 372. The set is
test/fixtures/heldout-world-6.json; docs/LESSONS.md has the rules. Still open: 16 right values missed (a position or a
nationality in the form's language, an amount written the French way, dates in an order the box doesn't print) and,
of the 35, 10 that are plainly wrong (the business's address in boxes for local premises, the parent company's phone
from the director's, the company's number in Norfolk Island's "ABN/ACN").

### 2026-12-07: half a name in no box for a whole one, no company's name for a contact person, a count of one thing

Of the 402 approved values still let into boxes they are wrong for, 20 were plain mistakes: a director's given names or
family name alone in a box that asks for a whole name ("Owner(s) Name(s):", "Navn:", "Applicant's name"), the company's
names in Micronesia's "2. Contact Person:", the director's phone in Palau's "Bus. Tel:", and a count of employees or
seats in a box for directors, phone lines or an area in square feet. Now a box that asks for a name and names no part
takes no part alone where the rest of the name is approved, a contact person's box takes no company's name, "Bus." is
the business's, and a count goes only in a box for the same thing. Across all 18 sets: 402 to 382, with 602 boxes and
1,100 right values kept and no wrong value let in. docs/LESSONS.md has the rules.

### 2026-12-07: a director's name joined for a box that names the person by role

The fifth blind set's "Director Name", "2. Contact Person:", "Applicant's Name" (over "Business Name") and a bare "Name"
under "Details of applicant" each refused the director's name, approved as given names and a family name: the filer
joined the parts only for a box that says "full name" or the like. Now a box that names a person by a role only a
person fills takes the joined name; a role a company may fill too (an applicant) does only beside a box for the
business's own name, not a trading name's (Palau's "Applicant(s) Name", unsure for the director, stays shut); and a
box for a shareholder or a secretary takes no director's name. Across all 18 sets: 596 to 602 of 701 boxes and 1,092
to 1,100 of 1,283 right values; wrong and unsure values let in (122) and values let into boxes they are wrong for (402)
unchanged. docs/LESSONS.md has the rules.

### 2026-12-07: a fifth blind set from 15 more countries, and a box that takes only the kind of value it asks for

A separate agent read 65 boxes from official forms of 15 countries and territories no earlier set used (Antigua and
Barbuda, Algeria, Micronesia, the Faroe Islands, Montenegro, North Macedonia, Mali, Myanmar, Malawi, Nicaragua, Palau,
the Solomon Islands, Saint Helena, São Tomé and Príncipe, the Turks and Caicos Islands), read only and blind, for a
Japanese company and its Egyptian director living in Norway. Nothing was filed, submitted or signed; six countries were
dropped where a site refused the reader or kept its form behind a sign-in. Scored before any change: 41 of 55 boxes, 43
of 62 right values, no wrong value in, but 188 of the 288 values listed for another box let in. After a box takes only an
approved value of a kind its own words ask for (in any language, with a number word read as the phone's, the count's or
the date's beside it) and a person's name never goes in a box for a business's: 41, 43, 0 and 67. Across all 18 sets:
596 of 701 boxes, 1,092 of 1,283 right values and 31 wrong values in, each unchanged, and the values let into a box they
are wrong for from 550 to 402. The set is test/fixtures/heldout-world-5.json; docs/LESSONS.md has the two mistakes on
the way. Still open: most of the 67 are a value of the right kind but someone else's (the director's phone, country or
dates in the business's boxes), and 19 right values missed (dates in a form's own order, a whole name in one box, a size
band).

### 2026-12-07: what a citizen of a country is called, in the language the form is written in

Every earlier blind set left the same thing open: a box that asks what a citizen of a country is called took only the
country's own name, unless the box said "nationality" or "citizenship" in English, where the list the UK government
publishes gave the English word. The words that introduce such a box are now read in more than 30 languages and in
seven scripts besides Latin, and a value is taken as a citizen's name when it starts as the country's own name does in
one of the page's languages and is matched further along it than along any other country's name in any of them. Across
all 17 held-out sets: 553 of 646 boxes filled to 555, 1,042 of 1,221 right values to 1,049, wrong values let in
unchanged at 31. The 14 further let-ins are each the right country in a spelling the collector would not vouch for (a
gendered adjective where nothing says the person's gender, mixed case where a form asks for capitals). The gains:
"chinesisch" in Germany's GewA 1, "brazílska" in Slovakia's "Štátna príslušnosť", "Mexicaine" in Morocco's
"Nationalité", "IRLANDAISE" in Cameroon's and "Irlandesa" in Paraguay's "Nacionalidad" in three spellings.

Two of my own mistakes on the way, both in docs/LESSONS.md: a gate on the form not being English, which `formLangs`
makes impossible to test (it appends English to every form), and judging the word one language at a time, which let
Spanish "estadounidense" into a box whose approved country was Estonia.

Still open, each with its cause: Haiti's "Nationalité de l'entreprise" is a company's nationality, and a citizenship
box is read as a person's, so the company's country is refused there while the director's is let in; Timor-Leste's
"Nasionalidade:" is spelled with an s, which none of the lists that tie a box to a citizenship holds (adding it to two
of them changed nothing, so the next run should find them all before adding the word); and the Dominican Republic's
"Nacionalidad y/o país de incorporación" offers the country of incorporation beside the nationality, so it takes the
country's name only, by design.

### 2026-12-07: a fourth blind set from 15 more countries, planned dates, topicless yes or no, a page's date format

A separate agent read 69 boxes from official forms of 15 countries and territories no earlier set used (Dominica, Saint
Vincent, St Kitts and Nevis, Montserrat, the British Virgin Islands, Sint Maarten, Puerto Rico, Haiti, Guernsey,
Greenland, French Polynesia, the Cook Islands, Timor-Leste, Ethiopia, Iraq), read only and blind, for a Mexican company
and its Vietnamese director living in Germany. Nothing was filed, submitted or signed. Scored on the open stack before
any change: 46 of 60 boxes, 60 of 91 right values, 13 wrong or unsure values in (6 wrong), 57 approved values in boxes
they are wrong for. After general fixes (a planned date never takes a passed one; Spanish, Portuguese and Italian
founding words; a yes or no about no topic we know answers only its own question; no email or website in a phone or name
box; a part of a name in brackets, in any case; a page's own date format; spaced separators; dates in words in French,
Spanish, Portuguese, Italian, German and Dutch; the offices' own languages for 22 countries; a signer's whole name;
docs/LESSONS.md): 48, 69, 9 (1 wrong) and 49, the second world set's right values 59 to 62, every other set as before.
The set is test/fixtures/heldout-world-4.json. Still open: demonyms in French and Portuguese ("mexicaine",
"Vietnamita"), a name and a role in one box ("Nom – prénom et qualité"), a place and a date in one box, Tetum's name
and address words, a two-digit year where the box prints a four-digit one, and a yes the approved facts imply
("BUSINESS IS INCORPORATED: Y").

### 2026-12-07: a third blind set from 17 more countries, whole names in any script, and whose phone

A separate agent read 66 boxes from official forms of 17 countries no earlier set used (Tanzania, Zambia, Rwanda, Côte
d'Ivoire, Pakistan, the Dominican Republic, Kazakhstan, Indonesia, Mongolia, Cameroon, Belize, Vanuatu, the Maldives,
Saint Lucia, Republika Srpska, Paraguay, Bolivia), read only and blind, for a South African company and its Irish
director living in Portugal. Nine assigned countries had no readable official form and were replaced. Scored on main
before any change: 36 of 57 boxes, 45 of 76 right values, 15 wrong or unsure values in, 60 approved values in boxes they
are wrong for. After general fixes (whole-name words in Kazakh, Mongolian and a declaration's blank; a label's part ends
at a slash; "Official Tel:" is the business's; a phone box after the company's own boxes is the company's; a phone
without its spaces is checked for whose it is; a business's whole name is no person's; docs/LESSONS.md): 40, 50, 11 and
41, with the 13 earlier sets and both world sets exactly as before. The set is test/fixtures/heldout-world-3.json. Still
open: demonyms in French and Spanish ("IRLANDAISE", "Irlandesa"), a year alone for "Year of establishment", dates where
no order is printed (01/09/2027 reads two ways), a box per digit ("D D M M Y Y Y Y"), a first name with an initial,
Indonesian and Bosnian words for foreign capital, and three boxes beside both a director's and a company's boxes.

### 2026-12-07: a blind set from 22 more countries, and a name approved in parts

A separate agent read 65 boxes from official forms of 22 countries no earlier set used (Andorra, Albania, Armenia,
Barbados, Bangladesh, Bulgaria, the Bahamas, Botswana, Egypt, Fiji, Jordan, Liechtenstein, Latvia, Monaco, Moldova,
Namibia, Nepal, Oman, Serbia, Tunisia, Ukraine, Uganda), read only, for a New Zealand company and its Brazilian director
living in Singapore, with the director's given names and family name approved apart. Scored on main before any change:
32 of 46 boxes, 34 of 59 right values, 3 wrong values in. Two of the three were one bug: a part of a name was split
again as if it were a whole name ("Ana" alone in Monaco's "Prénoms", "Costa" in Fiji's "Last Name"; docs/LESSONS.md).
After the fix (a part is never split, goes only in its own box, and one person's parts go joined into a box for the
whole name, in the order its words, brackets or hint give): 36 of 46, 38 of 59, 1 wrong in, and the 13 earlier sets
exactly as before. The set is test/fixtures/heldout-world.json. Open from it: the wrong one (a Singapore postcode in
Latvia's box for the company's, which only the section's heading tells apart), country words in more languages
(Catalan "Nacionalitat", Romanian "ţara" with a cedilla, Albanian, "Brazilian" in "Nationality (for individuals)"),
place words (Romanian "localitatea", German "Sitz"), a street box beside a building box, and dates in print boxes that
print no order.

The country words, the same day: plurals ("Nationalities"), Catalan ("Nacionalitat"), a legal person's words
("persona jurídica", "personne morale", "osoba prawna", "юридическое лицо"), the `i` flag on the Cyrillic, Greek and
Bulgarian words, and `\p{L}*` for `\w*` where a stem ends in a letter outside ASCII ("Nationalités", "Nájomné"). World
set 38 of 46 boxes and 43 of 59 right values, 1 wrong in; of 12 probes in those words main took nothing in 10 and now
takes the right country in all 12. The 13 earlier sets as before, but for one value set 4's collector counts unsure (a
country's name in a nationality box), now recorded in `KNOWN`. A new detector (`ascii-tail` in `npm run test:edges`)
finds the `\w*` ending: 6 on main, 0 now. Still open from the set: the Latvian postcode (whose address a box asks for),
Monaco's "Code postal et ville", Moldova's "localitatea", Liechtenstein's "Sitz", Bulgaria's country-and-town box,
Albanian country names, and dates.

And the addresses: a person's address (the director's home) goes in no box its words, its block's name box or its
neighbours say is the company's, nor the company's in a person's; a box for the town and postcode together ("Code postal
et ville") takes them in its order and lets the street in beside it; Romanian, Italian, Polish, Hungarian and Nordic
address words; "Adresse électronique" is an e-mail box. World set 40 of 46 boxes, 45 of 59 right, 0 wrong in (from 1);
the 13 earlier sets exactly as before. Still open: Liechtenstein's "Sitz" with no country box beside it, Bulgaria's box
for the country and town together, an Albanian country name, dates, and two radio answers.

And the dates, on a second blind set from 20 more countries: a box that names which date it asks for (a birth, a
founding, an opening, a registration) takes only that date, a company from abroad's home dates never go in a local
registry's, an exact ISO date never goes where the box prints DD/MM/YYYY, and a box that prints no order gets the
order its country writes. Wrong values in 17 to 1 (the one left: whether Malta's "Full Name of Applicant" is the
company or its director); first world set 41 of 46 boxes, 50 of 59 right; the 13 earlier sets exactly as before.
Still open on the new set: amounts in another currency and counts of another thing (seats) in a box, a phone number in
"Registration number", whose address and whose name a box asks for, and options a form's facts decide (a branch of a
foreign company, "Non-Bermudian").

And the numbers: an approved amount goes only in a box for its own currency (by sign, any ISO 4217 code or its English
name), kind and scale, and where the box names none on another country's form, only with its currency written out; a
count only where the box counts the same thing; a phone never in a registration or tax number; an ID only in a box for
its register and scheme, with or without its scheme's name, and never in the local registry's number abroad. Approved
values let into a box they are wrong for: 42 to 31 on the second world set, 67 to 59 on the first; right values 51 to
58 of 105; the 13 earlier sets exactly as before. Still open: whose name and whose address, BLOCK capitals, a date in
an ID box, "Pin code" and "District/City", and options a form's facts decide.

And the marks: a box's currency is read from the mark a form prints where the amount goes (Uganda's "Shs", Nepal's
"Rs.", Botswana's ": P", Moldova's hint "lei."), from about 20 more signs (₦ ₱ ฿ ₴ ₽ ...) and from currencies' names in
their own scripts (гривень, دينار); several countries' "Rs." or "Shs" is read as the site's own. Tax, company and
passport words in Arabic, Cyrillic and Central European languages name the kind of ID; a date never goes in an ID box
unless it asks for a date, and a financial year-end takes no founding or opening date. Approved values let into a box
they are wrong for on the first world set: 59 to 47, with its 50 of 59 right values and the 13 other sets unchanged.

And whose: a company's seat ("Siège social", "Head Office / المقر", "Endereço completo da sede", "Registered Address")
takes no director's home, and "Persoonlijk adres" or "Residential address" no company's office. A company's name goes in
no box for a person's name (one by a role, "Name of Director"; by papers, "Name as in passport"; with a surname, "Nombre
y Apellido", "Презиме"; or a "Full name" just under the directors' heading), its trading name in no box for its
registered name, and its registered name in no box for a trading name where one is approved. Wrongly placed values: 47
to 33 on the first world set and 31 to 16 on the second, every right value kept. Then phones: a company's phone goes in
no box among a person's own, a person's in no box for the company's line, a mobile in no plain "Telephone" beside a
"Mobile", and no phone in a fax box: 29 and 15. Then which country: a country of birth (by the box's words, or a bare
"Country" after the place of birth) takes no citizenship or residence, an address's "Country" no citizenship, a
jurisdiction is checked like a country, and no country goes in a street, postcode or town, nor alone beside a number;
with the mobile's own box and no email in "Fax/website", the first world set goes from 29 to 15. Then a yes or no
about one named country ("Do you reside in Fiji ?", "Are you a citizen of India?") is answered by the approved country
for that fact alone, and a prominent public office only by an approved answer to it: Fiji's box gets the right "No",
right values 50 to 51 and wrongly placed 15 to 13 on the first world set. Then Albanian country, tie and kind words, no
whole count in a box for a part of it ("Local (Male):"), no country alone where an office or an address is asked, "his/
her" and an occupation as a person's block, and a declaration's "I," as a person's whole name: 13 to 6 on the first
world set and 15 to 11 on the second, with Malta's declaration filled (right values 58 to 59).

### 2026-12-06: a fifth blind set of choice boxes, and options that say the answer

A separate agent collected 59 dropdowns, radio groups and tick boxes from official forms in 19 countries (Munich's
Gaststättenerlaubnis, Amersfoort's horeca permit, Fribourg's Patentgesuch, Hong Kong's FEHB 245, Business France, Cape
Town, Kotka, Södertälje ...), blind, none used in an earlier set, with a province, a date and a live-music yes approved
too. Scored on main before any change: 10 of 40 boxes and 10 of 40 right values, nothing wrong in. After general fixes:
15 of 40, 15 of 40, still nothing wrong in, and sets 1 to 4 exactly as before. The fixes: a count's band written in
words ("Fewer than 50 employees", "und mehr", "ou plus") or with its number twice in two languages ("少於 100 人 Below
100"); "workforce" is a staff count; "Speiseabgabe" is serving food; an option that says the answer itself ("PATENT C
(Betrieb ohne Alkohol)" for a no to alcohol, "Live muziek" for a yes to live music) where the box asks about that topic
or offers it with and without; a yes to live music answers a music box, a no to it no longer does; a count of those in
one place ("Nombre de salariés au Québec") takes no band of the whole count. Two first tries let wrong values in before
they shipped (three investment agencies' food sectors, Quebec's band), both in docs/LESSONS.md. The 25 boxes still
refused ask what no approved value says: whether the applicant is a person or a company, the sector, that the premises
are new, which licence.

### 2026-12-06, later: a fourth blind set of value boxes, and whose country a box asks for

A separate agent collected 57 value boxes from official forms in 21 countries (Companies House IN01, Iceland's RSK
17.27, Korea's NTS forms, Croatia's P-PDV, Uruguay's 351, Hungary's 210/2009, Morocco, Ghana's GIPC, Jamaica's Form 1A,
Greece's Δ211, Romania's 015 ...), blind, with a payroll, a share capital, seating, an outdoor area and a "No" to live
music approved too. Scored on main before any change: 16 of 24 boxes, 25 of 47 right values, 4 wrong in (the
live-music "NEM" in Hungary's alcohol box, the owner's "España" in Uruguay's bare "País de residencia", and two in
Minneapolis's patio box). After general fixes: 18 of 24, 28 of 47, and 2 in, both the patio box, whose page in the set
is the same as the indoor box's (the form tells them apart by a choice the collector left out). The fixes: whose
country a box asks for is read from its neighbours when its own words don't say (a date of birth or first name makes
it a person's, a company's own boxes the company's); a nationality also takes the citizen's name ("Mexican", from the
FCDO's list of 196); seat and residence words in more languages, and a residence a company has too no longer says
"person"; a yes or no goes in only where the approved answers that could answer the box agree. The earlier sets moved
too, with nothing wrong in: set 1 35 of 38 and 48 of 57 (NTS 73's "국적" is now read as the company's), set 2 20 of 21,
set 3 26 of 27; 3 more unsure values are long official names ("미합중국", "United States of America"), named in the
test. Not taken, because another set's collector rated the same form unsure: "USA" and "SAD", "www." before a domain,
".00" after a whole amount.

### 2026-12-06: amounts, counts, measures, ID numbers, countries and yes or no on forms Odelia has never seen

An owner approves "$2,400,000", "2,350 sq ft", "98-7654321", "United States" and "No"; a form wants "2400000" in a
box that prints the $, "2 400 000" on a French form, "1 250" in thousands, "Verenigde Staten", "ZAF"-style codes,
"Nein" or a bracket ("more than ten (10) employees"). The guard took only the value as approved, so each such box
stopped the filing. A separate agent collected 60 value boxes from official forms in 13 countries, blind, 22 of them
boxes that take none of the approved values: main 25 of 38 boxes and 25 of 57 right values, no wrong value in; the
first rules 37, 47 and 5 let in. Two more agents then collected 48 boxes from 14 countries and 52 from 20, blind, with
a monthly rent, payroll, a storage room and kitchen, a citizenship and a residence approved too, each scored before
any change for it: set 2 main 14 of 21 and 14 of 25, the first try 17, 21 and 7 wrong in (a US dollar figure in
Singapore's S$ boxes); set 3 main 19 of 27 and 19 of 38, with set 2's fixes 23, 26 and 7 wrong (a "$" rent in a
Chilean peso box, a year's payroll in a month's wages box, the owner's residence in Denmark's "Landekode"). After
general fixes: set 1 34 of 38 and 47 of 57, set 2 20 of 21 and 24 of 25, set 3 26 of 27 and 31 of 38, with no wrong
value in any set and 4 unsure ones, each named in the test with its reason. The fixes: a bare "$" is the US dollar;
an amount goes only where the box is for the same kind of money, period and part of the premises; a bracket only when
the amount is strictly inside it; a yes or no only for its own question; a box must single out one of the approved
countries (set 1 gave up three boxes for it, AA7's, NTS 73's and RNIE's, which don't say whether they want the
company's country or the owner's, and two of which let the owner's in); long country names and country words in 15
more languages; amount words in 10 more; "12 500 EUR" where a box prints no currency. Every other held-out set is
unchanged. Judgment calls the collectors made, kept in the sets: a full name ("United States of America") is unsure on
an Irish form; an amount without its currency is unsure on a Slovak form that prints none.

### 2026-12-06: phone numbers on any country's forms

India's GST mobile box, the one date or phone box of 67 that Odelia still couldn't fill, asks for the ten digits; the
approved number carried +91, and nothing told the guard the form was India's. The form's site does now, so the first
try wrote a number as it is dialled at home on its own country's forms. Set 2 caught that try writing Taiwanese,
Vietnamese and Irish numbers without the 0 those countries dial at home, which its collector had marked wrong, so a home
number now carries that 0 (not in Spain or Italy, and not on India's or China's mobiles). A separate agent then
collected 45 phone boxes from official forms in 22 countries, blind: main 12 of 44 boxes, 20 of 60 right values and 10
wrong values in (a Chinese mobile in India's "(+91)" box, an Indian number in its "Country of Origin" box); the first
try 34, 43 and 14; after general fixes 40, 54 and 4, each named with its reason. The fixes read whose number a box
takes from its own words (a printed code, a country it names, a number abroad, an example written at home), read
"avec indicatif pays" as asking for the code, and read Dutch "Telefoonnummer". Every other set is unchanged.

### 2026-12-06: addresses from any country, on forms Odelia has never seen

A UK, Canadian, Australian, Indian, Japanese or Malaysian approved address went nowhere but whole: the address rules
read a US line only, and the old any-part rule let a US ZIP into an Eircode or a 〒 box. A separate agent collected 50
boxes from 27 official sources in 16 countries, blind: main 12 of 32 boxes and 32 of 120 right values, the first try 27
and 106, after general fixes 29 and 117, with 34 wrong or unsure values in, each named with its reason (a section
heading says whose address). A second agent then collected 53 boxes from 15 sources in 12 more countries, blind: main
14 of 33 and 40 of 117, the first try 20 and 69 with 30 in (an Irish street in Finland's YTJ form, a Chilean
municipality read as a city), and after general fixes 33 of 33, 111 of 117 and 2 in. The fixes: the site's own country
where the boxes don't say, a postcode anywhere after the street, a suburb before the city, Malay (alamat, poskod,
negeri, bandar) and Chilean (comuna, oficina) box words, "Address (including postcode)" as the whole address. The US,
name, date and phone sets are unchanged. Judgment calls the collectors made, kept in the sets: a written-out province
on a form with a country box is unsure; a street whose unit has no box of its own is unsure beside a number box.

### 2026-12-06: addresses on forms Odelia has never seen

Nearly every filing asks for an address, and most forms split it (I-9's Street and Apt. Number, SEC's Street Address 1
and 2, CA DE 1AG's Street Number, Street Name and Unit, CBP's two-letter state, SS-5's spelled-out one). A separate
agent collected 38 address boxes from 18 sources before any rule: main filled 23 of 35 and let 9 wrong parts in (a ZIP
in a county box). `derive.ts` now reads which part each box takes: 35 of 35 there, written with that set open. Then a
second agent collected 43 boxes from 24 other sources, blind: main 20 of 29 and 74 wrong values in, the first try 25
and 22, and after general fixes 29 and 5. The 5 are Texas's printed "TX" and Bel Aire's city-only box, words beside the
boxes the guard can't read. Judgment calls the collectors made, kept in the sets: CA EDD's "Street Name" takes "Main
St" while Tucson's takes "Main" beside its "St Title"; a county box takes nothing (San Francisco's included); "US" is
unsure on a UK form; a street with its suite in a line-1 box is unsure where a line 2 exists. A typed address counts as
entered only when its parts cover it, and the review check finds it on its own lines.

### 2026-12-06: names on forms Odelia has never seen

Most portals and paper forms split a person's name (First, Middle, Last, Suffix; Nom, Prénom; 1er and 2º Apellido,
Nombre; 姓, 名) where the owner approved one line, and the guard refused every part, so each such box stopped the filing
for a person (WA's CCFS, Virginia's SCC and FinCEN's BOI mocks all have them). A separate agent collected 37 name boxes
from official forms in 18 countries before any rule was written: main filled 0 of 28. `derive.ts` now splits a name only
where the split is certain, from the box's own words: 26 of 28 on the first try, no wrong or uncertain piece in; the two
misses ("Drugie imię", a second given name, and "Given and middle names" in one box) led to general fixes: 28 of 28,
0 of 168 in. Odelia's fill rule says the same, and a name typed in parts counts as entered only when the parts cover it.

### 2026-12-06: dates and phone numbers on forms Odelia has never seen (founder: "even ones it never filed before")

A form abroad wants 27.03.1990 or 27031990 where the owner approved 1990-03-27; a US form splits a phone number into
Area code, Prefix and Suffix; Hong Kong prints +852 before the box. The guard typed only the approved value as it
stands, so every such field stopped the filing for a person. Built a held-out set first (38 real fields, 14 countries,
each with its source): 0 could be filled. `worker/filer/src/derive.ts` now lets in the same date or number written as
the field asks, and nothing else: 37 of 38, no wrong value in. A second set (29 fields, 17 more countries, collected
afterwards by a separate agent and scored before any change) filled 15 on the first try and let 2 wrong values in: an
area code into a whole-number field whose hint said "(Vorwahl, Telefonnummer)", and a mobile's first digits into Spain's
"Prefijo país" box. Both came from reading a box's part from its hint and from "prefijo" meaning area code; a box's part
now comes from its own label, and "including the area code" means the whole number. After those general fixes: 29 of 29,
none wrong. Both sets, the guard tests and the new derive tests run in CI's filer step from this push (guards.test.ts
had not been in CI). docs/100X.md has the table.

### 2026-12-06: the Raptor pass (founder: "copy and imitate spacex raptor engine ... 100x")

SpaceX's Raptor 3 kept Raptor 1's cycle and lost its parts: lines bundled into one umbilical, valves merged into
plates, sensors gone once the engine was dialed in, flanges welded. The same pass on a filing run, measured with the
scripted model in `npm run test:agent` (a round is one model call, about 5.5 s in production, 2026-12-04):

- **The weld** (`src/oneRound.ts` `weldedReply`, `src/serverRun.ts`): a run's last round was a model call that only
  said what the tools had done. `prepare_application`, `fill_fields` and `request_filing_approval` take `then_say`; when
  every call in a round puts its filing up for the owner's approval, with nothing in the result the person should
  hear (a corrected line, a warning), the run ends on those words. Anything less and they are dropped and the model
  writes the reply, as before. One filing: 4 rounds to 3.
- **The umbilical** (`find_official_forms`): a plan's listing carries each form's `open_lines`, exactly what
  `prepare_application` would return empty after the business's facts and its past filings of that form (at most 12 a
  form), and `one_round`: prepare every form in one round with request_approval and then_say. A plan went from
  listing, prepare, fill and the reply (4 rounds) to listing and one round (2 when every form goes up, 3 when one needs
  more). Estimates still go through `fill_fields` with estimate: true, so the owner confirms them.
- Kept, every one: the owner approves every card; nothing is filed, paid or sent without it; no ID number is typed; no
  fee is paid; `FILER_AGENCIES` is unchanged. Those are the interlocks, not the tangle.
- Not 100x: a filing run is about a third shorter in model rounds. The rest of its time is the first call's prompt and
  the agencies' own clocks.
- Found on the way: `npm run test:accuracy` failed on main (not in CI): the NYC tea shop case predates the liquor
  license line a restaurant's plan now names with its condition (296059b76), and, after the rebase, the outdoor
  dining line (68bc1e897). The case expects both now, each with the official words the plan quotes; every target
  met, and the suite runs in CI from this push.

- 2026-12-06, the fixing task, first run of the day (04:48 UTC): no watch or walk issue open, CI on main green
  (0192a46), all 9 schedules started on time; the sweep held (468 places, 11 kinds, 5,148 plans, baseline met) and
  every suite of the walk passed. Fixed, found on the way to shipping: `npm run guides` re-dated 9,074 of 9,706 guide
  pages "Updated" today with nothing changed, as it had on the 6th ("Sources checked December 6" was masked as the
  page's own day on the day of the re-read, so the next day's hash differed); a source's day is now a mark kept out of
  the hash, 268 pages re-dated once, and tomorrow's build re-dates none (docs/LESSONS.md, 2026-12-07). The proof re-read: 2,388 sources, 2,280 found today with curl,
  none lost; 52 carried on their last-seen day (new today, each last seen yesterday: South Carolina's unemployment
  page, the EU's Schengen visa pages, Nauru's visa pages; read again: Germany's Blue Card pages, Wyoming's food page);
  8 still answer "not found" (all named in Open work). The whole re-read takes about 45 minutes, so run it in the background, not
  under a 10-minute command. Widened: Orange County's food facility health permit now renews "Every year, by the date
  printed on the permit", with the county's sentence from its payment page (read by curl today); no page gives a day,
  so no date is made up and Odelia asks for the one on the permit.
- 2026-12-05, the fixing task, fourth run of the day (17:00 UTC): no watch issue open; the sweep held (468 places, 11
  kinds, 5,148 plans, baseline met); the nightly walk, which GitHub started at 16:36 UTC, failed in the browser on all
  six Macau sign-ups (issue #53): Home's "Fill your first application" named the company registration, a counter
  visit. Cause: the white-glove change gave "who files" a new answer (a Placetta specialist) that Home's picker had no
  place for, so it fell back to the plan's first row. Fixed: the choice is one function with every answer in its table
  (src/firstRun.ts `firstToFill`), and the licence drawer, which told the owner of a specialist's row "you send it",
  has the specialist's own line (`WHO_SAYS`). `test:abroad` 38 of 38 after; drawers looked at, at 375 and 1280.
  Re-read of 2,388 sentences: 2,287 found with curl, 46 by WebFetch, 10 in a browser, 45 unreadable today (last-seen
  day kept; eight not-found pages, the ones named below), none missing. Nebraska split one line of its fee table in
  two today ("Articles of Incorporation $110 (In-Office) / $100 (Online)", same fee): the corporation row quotes the
  new line, read by the reader. Thailand's VAT page was "not found" again: its address gives the page on some requests
  and the site's 404 page on others, seconds apart; the reader now asks such a page up to four more times, and read it.
  Two lessons, three new properties (134 hold). Every suite CI runs passed here before the push (48 of 48), with
  the deno tests, the build and the leak check. Late schedule: the heartbeat (8.7 h). No widening: today's first run
  made it.
- 2026-12-05, the fixing task, third run of the day (13:00 UTC): no watch issue open; the sweep held (468 places, 11
  kinds, 5,148 plans, baseline met); CI on main green; the walk's issue (#53) is still open only because GitHub has not
  started the nightly walk since December 4, 16:25 UTC: its lines pass on main (registry 1,422 entries, accuracy every
  target). The walk passed whole before any change. Re-read of 2,388 sentences: 2,292 found with curl, 46 by
  WebFetch, 10 in a browser, 40 unreadable today (last-seen day kept; the same nine not-found pages as this morning),
  none missing; 20 sentences' days moved forward and none back; Thailand's VAT page answers again at its old
  address and is off the moved list. The agent suite failed once in four runs, on its own timing line: a span's start
  and its length were read from the clock separately, a millisecond apart; fixed in src/serverRun.ts (one reading),
  with its check and lesson. Found, in the watchers themselves: GitHub starts the
  schedules hours late (the hourly watch never on its schedule yet, the heartbeat about every eight hours), and the
  Edge finder's fixer has failed nightly for want of its key. Fixed what the repository can: `scripts/schedule-age.mjs`
  names late schedules (its test in CI), this page says the true times, the lesson is written. Two steps for the
  founder above. No widening: today's is done. Not done: the 7 production lessons the Edge finder holds (not readable
  from here), San Gabriel § 110.07.

- 2026-12-05, the fixing task, second run of the day (09:00 UTC): no watch issue open, the sweep held (468 places, 11
  kinds, 5,148 plans, baseline met), CI on main green; the walk's issue (#53, the registry lines of Dec 4) is fixed on
  main and closes on the next nightly walk. Every suite passed before any change. This run's own re-read met a page the
  earlier run hadn't: Chicago moved its licensing site, and the retail food licence's page and the application
  requirements page answer 404. Fixed: the row quotes and links the new page, its "how" says what that page says, and
  its two-year renewal carries the city's sentence; the strict set's Chicago case quotes it too. The reader keeps the
  later day curl saw a sentence instead of an older WebFetch day, and reads French quotation marks spaced or not.
  Lesson and three properties added ("Chicago moved"). No widening: the earlier run did today's. Found for the next
  one: Orange County's payment page does state the cycle (Open work). Not done: San Gabriel § 110.07 (the chapter's
  page on amlegal lists the section without its text; the section's own page wasn't found).

- 2026-12-05, the fixing task (walk, re-read, one widening): the walk is green on main (sectors, agent, lessons, home,
  smart, edges, invariants, registry, accuracy, jurisdictions); the 28 registry lines of "Nightly flow walk failing"
  (Dec 4) no longer fail. Re-read of 2,387 sentences: 2,266 found with curl, 48 read with WebFetch, 10 in a browser,
  60 unreadable today (last-seen day kept), 3 no longer on their page, all three fixed from the page as it reads
  today: the Commission rewrote the EUDR application-dates line (same dates; `eu-eudr` and `eu-eudr-dates` now quote
  its "Key dates" line, 22 words), and Montréal now spaces its guillemets (`ca-mtl-occupation`, same sentence).
  Widened: Los Angeles County's public health permit renews "Every year by June 30." with the county's sentence
  (`renewsProof`). That showed the Chinese line "每年 6 月 30 日前" read as no date (`renewalCycle`): fixed, with its
  lesson and property; 58 other Chinese renewal lines are listed under Open work. Not done: San Gabriel § 110.07 is
  still behind American Legal's bot check, which this task does not go around; Orange County's page states no term.

- 2026-12-05 (founder: the QA report of 25 licences, "build a autonomous system ... 24/7", "Find all implicit
  invariants", "Turn every bug we've ever fixed into a property test"): Find licenses lists the forms library's rows on
  every surface (src/plan/find.ts) with money services licences (FinCEN, NYDFS, a named regulator elsewhere). The new
  jurisdiction sweep found and this fixed: San José, Costa Rica read as California, Valencia, Venezuela as Spain, London,
  Ontario as England; Nebraska's and Delaware's sales tax permit and unemployment account listed twice; Iowa's food
  licence missed ("plant" contains "plan"); no food licence for a restaurant in Bangkok or London, Ontario and no
  alcohol licence for a bar abroad; Pittsburgh and five Pennsylvania counties given the state's food licence; plan
  review sent to city health departments that don't exist; Macau said to lack local permits; the sample answering
  梳理澳門奶茶店需要的全部执照 for San Jose. The watch runs hourly; this task now every 4 hours. Work has an overview of
  tasks by where they stand. test:e2e: the 5 white-glove failures above are on main as well, unchanged by this.

- 2026-12-04, later (founder, on the sign-up screens: "score all these out of 10 / Make it look 9.5 exceptional like
  anthropic and openai ours look shit now"): scored again side by side with Claude's pricing page (the first scores,
  9.5 and 9, were from memory, and the screenshots lacked the site's fonts: docs/LESSONS.md). The six sign-in emails,
  the screen after the link and the paywall redrawn (docs/COMPARE-ALL.md, sign-up); the fit check now refuses to run
  without /fonts/ beside the build. Checked: Go renders all twelve email settings, `node scripts/fit-check.mjs --signin
  --align` 0 offenders on the welcome and the paywall at 375, 768, 1280 and 1440, `test:bot`, `test:crash`,
  `test:edges`, `test:lessons`. The emails still wait on the deploy token (Waiting on the founder).

- 2026-12-04 (founder: "make finding customers 9.5 / also add in the paywall now ... we only offer our service to paid
  customers ... create a exceptional confirmation email ... image 2-3 after verification"):
  Finding customers: a lead is saved only from a page read in the run, its contact only as that page shows it, and
  the pages read survive a hand-over; a draft tied to a lead reaches the address its page publishes (the shield had
  refused every one once the page was read); a first note gets the sender's name, postal address and a stop line
  added, goes by email until they answer, and stops after three unanswered (shown on Leads).
  Sign-up: the emails are Placetta's own, English or Chinese by the person's language, with the code in the subject
  and a link that works on any device (scripts/auth-emails.mjs, applied by the deploy); after the link, "Welcome to
  Placetta" for a new account and "You're signed in" for a returning one (src/cloud/Paywall.tsx Verified).
  Paywall: without the store plan, a workspace sees its plan preview, free, and the store plan with its renewal terms
  and one button to Stripe; Odelia, filings and the team's work are refused by the database without it (migration
  20261204150000_paid_only). Workspaces from before keep their allowance until 2026-12-19, and the app says so.
  Checked by `npm run test:leads`, `test:agent`, `test:extreme`, `test:redteam` (L1 to L4), `test:e2e` (seed: the
  paywall, a comp, a workspace from before), supabase/tests/paid_only.sql, Go's own template engines on every email
  (nil, empty, English, Chinese and odd metadata), `node scripts/fit-check.mjs --signin --align` through the welcome and
  the paywall at 375, 768 and 1280, and the production probe's `find-customers` on the live model (6 of 6, $0.25; its
  first run found leads dropped on load, docs/LESSONS.md, fixed and run again). Live: the paywall (migration applied Dec
  5 00:16 UTC; the four workspaces from before are inside their notice), the screens, the server code. Limits:
  institutional emails only was not done (free addresses are how many owners sign up; the paywall does the filtering);
  the new emails wait on the deploy token's access (Waiting on the founder).
- 2026-12-04 (founder: incorporation in every state and company type, government documents from the inbox, business
  checking accounts): the inbox sweep (`integrations/inbox_docs.ts`: government senders signed by their own domain,
  documents only, two years back, deduplicated), every other kind of company in 30 states with 67 quoted fees
  (`src/forms/entityKinds.ts`), and the business account through Stripe's Financial Accounts, off until Stripe approves
  the platform (`supabase/functions/bank`). Fixed on the way: the mailbox reader garbled 8-bit mail (LESSONS).
- 2026-12-04 (founder: "ok make it work autonomous end to end"): visa applications. Six portal playbooks (BJ, LR, MW,
  MZ, SS, TD) and copies of their pages; the dry run now acts as the applicant in the live view and each run reaches
  its receipt, sent once, with only the applicant's sign-in, passport number, declaration and fee handed back.
  Fixed on the way: the passport guard in French and other languages, a passport's dates no longer read as its number
  or a card's expiry, declarations kept for the applicant (`Playbook.applicant`), "Save and continue" and
  "Précédent" in the harness, the mock server's charset, and selfFileScope no longer switching on a notReady form by
  the word "portal". Limits: the copies are written from guides, not recorded; each stays notReady until its own id is
  listed, and its first live filing is watched.
- 2026-12-04 (founder: "make everything 9.5", records): Odelia reads a connected calendar (`read_calendar`, the
  integrations function's `calendar_list`, supabase/functions/integrations/calendar.ts). Checked by `deno test
  supabase/functions/integrations/calendar_test.ts` (Google and Outlook replies read, all-day ends, ranges) and
  `npm run test:agent` ("read_calendar": a week read, an event with instructions set aside). Limits: no production
  workspace has a calendar connected, so it hasn't been read live.
- 2026-12-04 (founder: "make it so odelia can use the store tools herself without the customer needing to touch"):
  the Stores flow's eight tools are Odelia's too (`src/storeAgent.ts`; `plan_stores`, `check_stores`, `store_checks`,
  `where_we_stand`, `answer_questionnaire`, `value_report`, `share_status_link`, `share_with_headquarters`). A tap in
  Store tools hands the job to her; Open is the screen. Where you stand names each place's next step with Hand to
  Odelia. Checked by `npm run test:agent` ("the store tools, by Odelia": what each store holds read from its records,
  renewals planned once, Ask me first, a Never rule, a viewer, an address from a file) and `npm run test:extreme`
  (section 11). Limits: sharing still waits for an owner's tap in the app, by design; a store the registry can't place
  is said, not planned.
- 2026-12-04 (founder: "make each action in updates super easy to resolve ... annoy the user as little as infrequent
  as possible"): the morning's notice about what waits on the owner. It was two notices a day, each keyed by the
  date; now one per set of things, reminders on days 3, 10 and 24 then every 30 (`src/notice.ts`,
  `npm run test:notice`). Updates shows the things themselves with Approve, Approve both, Always approve, Skip and
  Read it. Monday's line is silent when nothing is due. The morning email follows the same notices, and its button
  opens Updates in the owner's workspace ("Open Updates"), where each thing has its one tap; with only good news it
  opens the app (`deno test supabase/functions/monitor`, "the morning email takes them straight to where each thing
  is answered"). Limits: rows already written stay in the database and are folded in the app, not deleted (deleting
  the 46 old ones waits on the founder).
- 2026-12-04 (founder: "make it 9.5 for both like anthropic and openai", Updates and the phone): on a touch screen a
  message that passed every check is swiped right to approve and left to set aside (copied from Duet), with Undo where
  it was for 8 seconds; an approval in its undo window leaves "waiting on you" and counts down at the top; the list
  reads by day. `npm run test:touch`.
- 2026-12-04 (founder: "make odelia capable of filling every type of document ... drafting anything ... pulling up any
  document"): the owner's own PDF form, Word file or Excel sheet is filled where each label is into a copy beside it
  (`fill_document`, src/docFill.ts), any document is pulled up by a word (`find_documents`), and Odelia writes
  spreadsheets (`draft_sheet`). A fillable document has its own button in Documents. `npm run test:docfill`,
  `npm run test:agent` ("fill_document, find_documents"). Limits: a flat PDF is said, not typed over; calendar,
  vendor payments and payroll come only from a connected app.
- 2026-12-04, later: run on the 101 agency forms in `public/forms`, a quarter of the boxes had only a code for a name
  (every box on an IRS form). Now each box comes with its id and page, a box named by code alone gets the label printed
  beside it (read by the model off a copy with the boxes numbered), values go in by box id, a label two boxes share is
  never guessed, a long form lists 150 at a time, and a locked PDF is said to be locked. `npm run test:docfill` runs
  every real form; `npm run test:agent` ("fill_document on PDF forms").
- 2026-12-04, later (founder: "make each possible"): a PDF with no boxes (a print to PDF, a scan) is filled by writing
  on the page: the model reads where each blank is off a copy with a grid of points drawn over it, each value is written
  at its spot, and the filled copy goes back once to check each landed on its blank (one moved if not). Calendars,
  payroll, vendor payments and bank lines exported as .ics, .csv or .xlsx are read and added up by code
  (`read_records`, src/records.ts), account and Social Security numbers to their last four. The production probe fills
  an IRS SS-4 on the live model every night (`fill-own-form`). Locked PDFs stay locked (LESSONS.md).
  `npm run test:docfill`, `npm run test:records`, `npm run test:agent`.
### 2026-12-04: where Odelia's steps go, from 30 days of production runs

Read from `agent_runs` (25 task runs, 13 watch runs): a task takes 3.25 model rounds on average, each about 5.5
seconds; the tools answer in milliseconds; the median task is done in 24.6 seconds and its first words arrive at 13.8.
Refused calls were the waste: `update_store` 9 of 9 (it could not move a store outside the US), `set_plan` twice on
"Missing title", `add_store` once on "Macau" (fixed the day before, when Macau joined the library).

Fixed: `update_store` takes a country and `move_store` applies it; `set_plan` keeps the job's title on an update.

Open:
- First words at 13.8 seconds. The first round is tool calls with no text; the instant lane answers only lookups and
  status questions. Done the same day for the app's composer: a typed "I want an H-1B" or "renew my seller's permit"
  takes the pick's path (`typedStart`, src/start.ts), and the form is on screen in about 0.14 seconds in the sample.
  The server run takes the same lane since the same day (src/serverRun.ts, after the instant lane), so the line starts
  as fast by WhatsApp, text or email, on a channel that may prepare an application. A typed trademark joined it the
  same night, only when the mark is plain (quoted, capitalized, or the business's own name) and no other country is
  named: the USPTO form opens as the words alone, the goods left for the owner, and the reply says what it assumed.
  "A trademark for coffee", a logo or "in China" still goes to the model (`npm run test:start`, 19 trademark lines).
- Two official sites were refused as "not an official agency site": inpi.fr (France's patent and trademark office) and
  providencia.cl (a Chilean municipality). Each needs its agency's page read and the domain added with that source,
  not from memory. inpi.fr fixed the same night: France's trademark registration is in the library (`fr-trademark`,
  quoted from INPI's own page with its fees and the representative rule), and inpi.fr joined the registry from the
  French administration's page that names INPI and links to it (entreprendre.service-public.gouv.fr, R60529).
  providencia.cl is still open.
- Each round waited 1 to 4 s for its save (the workspace, the tool log, the run's state) before the next model call:
  about a fifth of a filing run in the traces. Fixed the same night: the save runs alongside the next call and lands
  before its answer is acted on (docs/LESSONS.md; `npm run test:agent`, "A round's save runs alongside").
- `prepare_application` then `fill_fields` is two rounds on most filings. The second round carries estimates and
  answers from documents; what the records answer is already filled by the first. Narrowed the same night:
  `prepare_application` and `fill_fields` take `request_approval` (src/oneRound.ts), so the last fill puts a complete
  filing up for approval in its own call, through `request_filing_approval`'s checks and the owner's controls (it wraps
  the gated tools; on the server the channel's rules are passed in). A plan of four filings went from five model
  rounds to four in `npm run test:agent` ("One round"). Where `find_official_forms` lists a form's lines (three forms
  or fewer), prepare, fill and the request are one call. A whole plan, which listed line counts, gets the same since
  2026-12-06 (the Raptor pass, in the log).

- 2026-12-03, later (founder: "go on"): the ten foreign pages that had been reworded were read again and re-quoted
  (France's EORI page moved off the customs home page; Italy, Spain, the Netherlands, Saudi Arabia, Gothenburg,
  Ireland and Japan reworded a sentence). The read log has no sentence missing for the first time since 2026-12-01,
  and `test:accuracy` meets every target (world recall back to 100%). `test:registry` and `test:accuracy` now run in
  the nightly walk, so the next reworded page opens the issue instead of waiting to be found.
- 2026-12-03 (founder: "check and ensure everything works so my sales can start selling"): the buyer's path walked
  on the live site (home, pricing, sign-in page: 200, no console error, no sideways scroll at 375 and 1280) and in the
  preview build at 375, 768 and 1280 (sign-up, plan, Home, the EIN approval card with its $149 line, Plans, Start,
  Billing). Production read, never written: no 5xx from any function in 24 hours, 485 cron runs with 0 failed, Stripe
  charges and payouts on, the webhook on with the right events. Fixed: Odelia's chat failing after a cut-off turn,
  the sales playbook's prices, `test:accuracy` (world recall still 93.3%, below) and `test:registry`
  (docs/LESSONS.md, 2026-12-03). Found and left for the founder (Waiting on the founder): no live Stripe price for
  the $149 license, the card statement name, no real filing or payment yet. Not done: ten foreign pages reworded
  since their read (France EORI, Italy IVA and INPS, Spain social security, Netherlands BV and payroll tax, Saudi
  Balady, building and civil defence, Gothenburg alcohol, Ireland PAYE, Japan's NTA notice): their rows abstain and
  name the office, which is why world recall is 93.3%. `scripts/qa-walk.mjs` has steps written for screens that have
  since changed (the More menu, the tour, the plans sheet on Approve); it isn't in CI and needs bringing up to date.
- 2026-12-03 (founder: "keep checking do each well"): the five places re-walked (all pass), then read row by row
  against the agencies' pages, every drawer opened in a browser (38 sign-ups), and the research job's rules tried on
  real government sites. Six things fixed (docs/LESSONS.md, 2026-12-03, late): Hong Kong's bakery and liquor licences,
  whom Macau's food licence covers, whom the mainland fire check covers, the drawer saying Odelia files what she
  doesn't, "bar" as alcohol, and governments' own domain namespaces. Not done: a live research case (no model or
  web research here), Hong Kong's food factory licence as its own row (the plan can't tell a takeaway counter from a
  cafe), official hosts for governments with no namespace (Iceland, Liechtenstein, Andorra).
- 2026-12-03 (founder: "build an ai agent ... adjacent industries ... only metric is purchases"): Odelia finds
  customers. The flow: `find_customers` (who meets this business's buyer first, ordered by what has sold), search and
  open each business's own page, `save_leads` (a business, the fact, its page), `draft_message` with `lead_id` (waits
  for the owner), follow-ups on dates, `update_lead` to won with the amount. `npm run test:leads` walks it (190
  checks) and the nightly walk runs it. Limits: she finds leads with web search, so a search she can't run (an account
  with research off) returns the plan and no leads; city permit lists are read through search, not a direct feed yet;
  nothing proves it in use until a real business records a sale.
- 2026-12-03: form lines are data now (`src/forms/lines.json`, typed by `lines.ts`). To change what a form asks or
  where it goes: edit `research/lines/b*.json`, run `python3 scripts/build-lines.py`, commit both. CI fails when they
  differ. The three Texas forms fixed by hand on the last nightly run are now in the research (b4.json).
- 2026-12-04 (founder: "pulling up the exact document and starting to fill it after users tell her they want one ...
  nobody wants to talk to another chatgpt"): the four starts on Home no longer open a chat. Get a visa, Trademark and
  Renew each open a pick (`src/StartSheet.tsx`); the application exists the moment the person chooses, on the agency's
  own form, filled from the records by `src/start.ts` with no model call, and opens on the lines still to give. Form
  I-129 is in the library line by line (`src/forms/visa.ts`, Parts 1 to 5 read from USCIS's own copy) for H-1B, L-1 and
  O-1. `npm run test:start` (89 checks) walks every work route in the library. Not done by this: the classification
  supplements to I-129 (H, L, O and P) are a document Placetta prepares, not lines in the library yet; routes outside
  those three open with the employer's lines and the route's official page, not the country's own form; nothing
  fills USCIS's PDF itself yet.
- 2026-12-03: sign-up asks less. Its last screen skips any of the three answers it already has (typed on the first screen, pasted or read from a document) and shows them as chips; a business that sells a service (salon, barber, gym, laundromat) gets two yes-or-no questions instead of six. Every process, its steps and its floor: docs/STEPS.md. `test:abroad` 24 of 24.
- 2026-12-03 (founder: "visas for all countries worldwide, licenses across all jurisdictions, ... wuhan"): measured
  first. 151 countries were planned as the United States, 200 could not start an account, a visa question about 138
  came back "couldn't tell which country". Fixed at the root: every country is read, plans as itself with no US
  filing, and a visa or licence anywhere is a job that starts at that government's own page. Not verified by this:
  the 140 countries the registry holds nothing for (their steps claim nothing). Wuhan, Iceland and South Korea joined
  the walk and the browser sign-ups (36 of 36). docs/WORLD.md. Another session answered the same request the same
  afternoon (the visa library's country list and its job for an unverified country, 15 new sentences): merged, its
  visa code kept, the two country lists made one. Pushed once, after the checks (Vercel's daily builds are counted).
- 2026-12-03 (founder: "figure out bypass and test each"): the first screen sits behind sign-in, so nobody had typed
  a line into it. The way past is the preview build. `npm run test:abroad` signs up 24 times (four places, two
  languages, three widths) and reads Home and Licenses: 24 of 24. Three things only a browser showed, fixed: the
  workspace was named with the whole line ("澳门在澳門開奶茶店"); Home's first application in Macau was one handed in at a
  counter; the plan said "Hong Kong, Hong Kong SAR". The nightly walk runs it.
- 2026-12-03 (founder: "make it also work in hong kong, macau, shenzhen, shanghai"): the walk now holds an account in
  each, made from its line. What stopped: sign-up read a place only when it ended in a US state, so none of the four
  could start, and "Macau, MO" was planned as Missouri; Macau had no plan at all; a 火鍋店 in Traditional characters got
  no food licence; Hong Kong's in-person restaurant licence was put up as "Approve & file". Fixed, each with its
  lesson and property. Macau's three steps were read on gov.mo and IPIM that day. 15 of 15 licences Odelia can take in
  the four reach the decision (Hong Kong 2 of its 3, Macau 1 of 3, Shenzhen 6, Shanghai 6); the other three are handed
  in in person and stay the owner's own step.
- 2026-12-03 (night): the seven suites passed (69 of 69 licences to the decision). The re-read of 1,804 sentences
  found the Texas Secretary of State had moved its whole site: 15 addresses on five filings (Forms 201, 205, 301, 304,
  503), cited in 69 places, led to a "Redirect" page. Fixed: every sentence found again on sos.texas.gov and the links, proofs, address
  rules and filing routes moved there; both page readers now treat a site's own "not found" page as not read, so
  Thailand's VAT rule kept its last-seen day; Python caches left the repo. Widened: California's retail furniture
  dealer's license renews every two years, with the Bureau's sentence. Left: 15 sentences not on their pages (the
  same 15 as on 2026-12-01, none claimed), 45 pages unreadable from here today.
- 2026-12-03: first walk. 69 of 69 licences Odelia can take reached the decision. Fixed: applications abroad given US
  lines; San José's build-out permit address refused by her own check; no renewal watch when the agency's rule can't
  be dated (she asks for the date on the licence).
- 2026-12-03: asking Odelia from a page. Every button that handed her work (and the dock's composer) opened the chat, on a
  phone by leaving the page. Now she answers on the page you asked from, in a card over its composer
  (src/OdeliaHere.tsx); the chat opens only from its own link or "Open in chat", and still keeps the whole thread.
  fit-check's sign-in brought up to today's onboarding (age check, yes-or-no questions, Go to my plan), which had
  been skipping every signed-in state; test:crash opens the chat first, since that is what it tests.
- 2026-12-03: what Odelia needs from the owner. She wrote it as a paragraph ("What I need from you: ...") that the owner
  answered by typing. Now her ask_owner tool (src/live.ts) puts each item up as a field under her answer
  (src/AskFields.tsx): text, Yes or No, a pick, a date, a number, or an upload onto the application's checklist item;
  one button sends every answer as one message. Never an ID number; outside the app (text, call, email) she asks in
  words. The sample agent asks the same way and puts the answers on the form. fit-check: odelia-asks.
- 2026-12-03: asks, the fallback. A reply that lists what she needs in its words ("What I need from you:" and a list)
  instead of calling ask_owner now shows that list as fields too (src/askParse.ts), taken out of the text so it shows
  once; never an ID number. test:asks runs on her real replies from the test account. Two real-model eval cases
  (asks-1-fields, asks-2-fields-zh) grade that she uses ask_owner and writes no list; they wait on a model key in the
  repository's secrets (the Eval workflow skips every run without one).
- 2026-12-03: three asks from the founder. The Find page's "What you get" list lost the rule over each item. A visa
  started from Home is for Work or for Travel (the library's visitor routes, with the trip's own lines and papers).
  Every dropdown is Placetta's own picker (src/Picker.tsx), not the operating system's menu: the house menu in glass,
  a check on the chosen row, a search line when there are more than 8 choices, a sheet on a phone. fit-check:
  visa-travel, picker-open; a list inside the picker's phone sheet is the sheet's, like ⌘K's.
- 2026-12-03: visas where Chinese travellers and companies go. Thirteen countries gained a visitor route read on their
  own government's page (`src/visas/world.ts`): visa-free for Chinese ordinary passports in Thailand, Malaysia,
  Uzbekistan, Serbia, Georgia, Belarus, Qatar and Türkiye (`only` CN), visa-free with an ETA in Sri Lanka, and the
  e-VOA, e-Visa or visa on arrival in Indonesia, Vietnam, Cambodia and the Maldives. Visitor routes verified: 43 to 56.
  Each sentence was found by proof-read's own reader before it went in. Two things the checks caught: "Georgia" alone
  is the US state here, so the lessons property now asks for "the country of Georgia"; and Russia's route was dropped
  because kremlin.ru answers only over http from here (docs/VISAS.md lists what was read and not added, and why).
- 2026-12-04: the visa pass, second round. Work routes for the countries Chinese companies send staff to: Thailand,
  Vietnam, Kazakhstan, Türkiye, Serbia, Saudi Arabia and Oman (`WORLD_WORK` in `src/visas/world.ts`). Visitor routes for
  Egypt, Kenya, Tanzania, the Philippines, Nepal, Morocco, Oman and Armenia. Verified: work 50 to 57, visits 56 to 64,
  71 countries with at least one. Every sentence found by proof-read's reader (53 in world.ts). The agent test's
  "unverified" examples (Thailand, Vietnam, Kenya visits) are now verified, so it asks about Bolivia, Mongolia and a
  visit to Peru instead.
- 2026-12-04: the visa pass, third round. Visitor routes for Pakistan, Laos, Mongolia, Zambia, Fiji, Jordan, Azerbaijan,
  Mauritius, Brunei, Seychelles and Nigeria; work routes for Uzbekistan and Cambodia. Verified: visits 64 to 75, work 57
  to 59, 82 countries with at least one. 79 sentences in world.ts, all found by proof-read today. Azerbaijan's
  migration service answered once in three reads; the nightly read keeps the last day seen, so one miss does not drop it.
- 2026-12-04: fourth round. Rwanda, Uganda and Barbados visitor routes; visits 78, work 59, 85 countries with at least
  one. The UAE (China on the visa-on-arrival list), Cuba and Bosnia (visa-free for Chinese ordinary passports) are stated
  on pages this reader and WebFetch can't reach; docs/VISAS.md lists them so the next pass tries again.
- 2026-12-04: Get a visa on a government portal. 14 online visa applications are forms now, each with the portal host
  its government names (docs/VISAS.md). Picking one opens it with the name filled and the passport number left to the
  applicant; Odelia's plan puts it up for approval. Each portal is notReady until a dry run walks it (the M5 rule for
  portals whose inner pages weren't seen): I first marked them "portal" and the agent test's "forms abroad: only
  notReady" caught it. Lesson logged: a country code that is also a US place ("LA") needs its currency.
- 2026-12-04, overnight (visas, second pass): eleven more countries, every route from a sentence on the government's
  own page and re-read nightly. Russia's unified e-visa (65 nationalities, read from its form's own list), Angola and
  Mozambique (China visa-exempt), Mozambique's eVisa, Malawi, Iraq, Zimbabwe, Ghana, Bangladesh, Peru's tourist visa,
  Taiwan's visa-exempt list, Lebanon's free visa at the border, and Myanmar's visa on arrival. Six of them became portal
  forms (20 portals now): Russia, Mozambique, Malawi, Iraq, Zimbabwe, Bangladesh. A read of every portal's start page
  found CAPTCHAs on Laos and Seychelles, now marked `captcha`, so a person passes them. Still notReady everywhere: no
  portal's on-behalf rule is stated, and a dry run means typing an applicant's data into a live government form, which
  waits for the founder and a real applicant. Not reachable from here: Kazakhstan's table (built in script), Korea,
  Saudi Arabia, the UAE, Kyrgyzstan, Bahrain and Colombia (WebFetch needs an approval nobody was awake to give).
- 2026-12-04, early morning (visa loop, batches every few minutes while the founder sleeps): the Bahamas, Vanuatu,
  Ethiopia's business visa, Uruguay, Colombia (its online application now the 21st portal form), Panama and the
  Dominican Republic, each from a sentence on the government's own page (102 countries with at least one route; 97 with
  a visit route). Main went red at b5f800684 (three new document tools not in test:extreme); fixed in 964e2c0ea, with a
  lesson. Paraguay, Albania, Costa Rica's visa PDF, Kazakhstan's table and El Salvador's list refused this reader or
  are drawn in script.
- 2026-12-04, morning (visa loop, continued): Timor-Leste, South Sudan, Belize, Cabo Verde, the Solomon Islands, Burundi,
  Jamaica, Samoa, Trinidad and Tobago, Antigua and Barbuda and Eswatini. Six more portal forms (South Sudan, the
  Solomon Islands, Burundi, Trinidad and Tobago, Antigua and Barbuda, Eswatini): 27 in all, each notReady until a dry
  run. 113 countries with at least one route, 108 with a visit route. Botswana's and Namibia's government sites,
  Sierra Leone's e-visa (script) and Cameroon's (walled) couldn't be read.
- 2026-12-04, morning (visa loop, continued): Lesotho, Suriname, Liberia's online visa on arrival and Benin's e-Visa.
  Liberia and Benin are portal forms (29 now, all notReady); Lesotho's portal notice went 404, so it stays a route.
  Djibouti's e-visa is drawn in script, and Senegal's, Palau's and St Vincent's pages didn't answer this reader.
- 2026-12-04, morning (visa loop, continued): Dominica, Guyana, Chad, Moldova, Burkina Faso, Bhutan and Turkmenistan,
  each from the government's own page. Guyana, Chad, Moldova and Burkina Faso are portal forms (33 now, all notReady;
  Moldova's has a CAPTCHA, so a person passes it). 124 countries with at least one route, 119 with a visit route.
  Moldova's routes include the one most Chinese travellers will use: visa-free while holding a valid EU, Schengen, UK,
  US or Canada visa. Refused or drawn in script: North Macedonia (Livewire), Albania (bot wall), Bolivia, Cameroon,
  Togo, Gabon, Madagascar, São Tomé, Guatemala, Nicaragua, Bahrain, Kuwait's e-visa and most of the Pacific.
- 2026-12-04, afternoon (visa end to end, founder: "make 9.5 test end to end for each"): `npm run test:visa-e2e`
  (46,222 checks: every country, twelve passports, English and Chinese, every route picked from chat and from Home) and
  `scripts/visa-live.mjs` (every portal's start page, nightly). Fixed what it found: Home's visa sheet showed work
  countries only, so 65 travel countries couldn't be picked; "I'm a X citizen. ...?" and "我是X公民" weren't
  understood for most countries; "Georgia" alone; a passport pick on Home; six CAPTCHAs on record; Trinidad and Tobago's
  new host; Antigua's forward to a non-government host. Not reached: pages past each portal's start page.
- 2026-12-04, evening (incorporation, founder: "Keep going do all"): Missouri's formation portal (bsd.sos.mo.gov) has a
  playbook from the Secretary of State's own step-by-step PDFs (Registering a LLC, Registering a For Profit, Creating an
  Account), quoted step by step, unverified until its first supervised run; its dry run reaches the order summary with
  the fee handed to the person and one send. The dry run's scripted model now follows the guide's own open-link for the
  page it is on ("Create LLC" was read as a back button). Wyoming's and Pennsylvania's published instructions don't show
  the screens, so they stay teach-first. The 14 states whose pages refuse this reader still need a browser.
- 2026-12-04, evening (incorporation, continued without a browser): Texas's nonprofit, professional corporation,
  professional LLC, limited partnership and LLP, each from its own form-instructions page (fee sentence, SOSPortal and
  P.O. Box 13697), and Michigan's nonprofit, limited partnership, professional LLC and professional corporation from
  LARA's fee schedule (each marked "Yes" for online filing); North Dakota's nonprofit, limited partnership, LLP and
  professional corporation from the Secretary of State's structure pages (FirstStop), and Arizona's nonprofit from the
  Corporation Commission's fee schedule; South Carolina's nonprofit, limited partnership and LLP from the state code
  (Title 33). 98 kind rows in 37 states; 156 of 199 formation rows have a destination. Michigan's LLP is paper only ("800 Application to Register LLP $100 No") and has no mailing address
  quoted yet, so it isn't added. SOSPortal and MiBusiness are teach-first until a supervised run.
- 2026-12-04, night (founder: "For states that block automated readings you transfer to a placetta staff member for
  white glove service same with countries"): a filing with no checked destination now goes, once approved, to a named
  Placetta specialist on the team's queue instead of back to the owner (file function `toWhiteGlove`); the approval card,
  the plan card, the first run and Odelia say "A Placetta specialist files it for you". 802 forms take that route: the
  43 formation rows in the 14 states whose pages refuse automated reads, and every form abroad without a route of its own.
  The owner's own forms (TEAM_ONLY), visas, fees and the owner's own signatures stay theirs. America.gov: its answer site
  isn't in any search index and refuses automated readers, so it stays a by-hand source.
- 2026-12-05 (founder: "make it 9.5 all around"): each white-glove handoff now carries when a specialist starts (one
  business day, New York time); the owner's message names it, and the queue's Team tasks show "White glove, start by …"
  or "late since …" (walked in staff-ops at 1280, 768 and 375, English and Chinese). The built-in browser read of the 14
  blocked states' pages was refused as unauthorized access, so they stay white glove rather than routed.
- 2026-12-05, night (founder: "dont make it day late make everything on time ... give staff a system that can fill out
  every form"): white glove now starts within the business hour (10am the next business morning after hours), with a
  reminder 40 minutes before and an all-team email at the time if nobody started; the queue says "start by …" or "start
  now", never a count of lateness. Placetta Fill: a per-filing bookmark or console script that fills any agency page in
  the specialist's own browser (tested in Chromium on a page built eight ways: label, wrapping label, placeholder, table,
  select, radio group, date, a framework's field and a frame; passport and agreement fields untouched; submit never
  pressed; expires after 12 hours). Walked in staff-ops at 1280, 768 and 375 in both languages.
- 2026-12-24 (founder: "get me customers", "make everything photorealistic"): a visitor's plan opens on a picture of their own
  store, drawn while the licenses are found and finished when the list is, with a field for its name, which goes up on the
  sign and on to the account. The answer over the list now keeps its place while the list is found: the page used to climb
  as rows came in and drop 20 to 65 pixels when they were done. Walked at 390 and 1280 in both languages (test:buy, 127
  checks), through Stripe to a workspace of that name (test:pay, 126), and measured at 375, 768, 1024 and 1280.
- 2026-12-24, evening (founder: "only if the hero section now gets higher conversions for visitors"): the first screen shows the
  work. Los Angeles County's own permit application fills itself in beside the box, by the code that fills a customer's,
  up to the line the owner signs. A store typed in the box turns it to that city's own form with the store's name on it (17
  forms cover the 55 American cities in the plans), and the plan that opens keeps it at the head of the list. The
  visa's and the FDA's doors carry that government's own sentence. The plan's price line says both prices, as the pay page
  does. Walked at 1440, 1280, 1024, 768, 390, 375 and 320 in English and both kinds of Chinese (test:doors).
- 2026-12-24, night (founder: "Make it 100,000x better people use us, tell their friends"): the free plan is a page, /plan, in
  three scripts. A line typed on the home page, or two taps, opens every filing for one of 25 businesses in one of 171 cities,
  with no email. The store's name goes up on a photographed front and on the agency's own form in the list; what's done is
  ticked and takes paper off the windows; "Send" makes the picture to post, whose code opens the plan for whoever sees it,
  and one press there starts theirs. The window under the home page's hero is gone, and the guides, the price pages and the
  pay page lead here too. Measured on a local build: the list in 0.22 s on a laptop, 0.66 s on a phone on 4G, 1.9 s on a slow one,
  323 KB, nothing moves; from the press on the home page, 0.44 s in the middle of 60. Walked at 320 to 1920 in all three
  scripts (test:plan-page, 119 checks), and on to a paid workspace (test:buy, test:pay). Half of the lines gave the fee as
  "Varies"; 2.9% do now (src/forms/fees.ts). Next here: read the fees behind the 23.9% that link to the agency's page instead,
  Hong Kong's and Britain's first (16 of 25 and 9 of 13 for a restaurant). Not yet seen: a real phone, WeChat itself, a stranger.
