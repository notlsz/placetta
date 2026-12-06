# Bug hunt

The hourly bug hunt (a routine in the founder's Claude Duet channel): it checks every push to main since its last line
here for regressions the suites don't catch, then takes one fixed bug from docs/LESSONS.md or git history, states the
mistake behind it generally, looks for the same mistake elsewhere, writes a test that fails on each new bug and fixes
the cause. Routine runs can't push: each run's commits go to the "Streamline Placetta filing flows" thread as one git
bundle (or a patch page), and that thread ships them through CI. One dated line per run that found something.

| Date (UTC) | Pushes checked | Seed bug | Found | Fixed |
|---|---|---|---|---|
| 2026-12-06 14:00 to 21:00 | the day's pushes to 5a7c5a440 | the date part bug ("Year" boxes) | a fiscal year's end, a day care's licence and a tag's expiry read as one part of a date; month-and-day boxes; Arabic, Hebrew and Persian date boxes | yes, shipped as b1982d6a3 |
| 2026-12-07 00:00 | b1982d6a3 to e857156c7 (live form bench, CI runs every filer test, fill_page): no regression found; fill_page carries each item through exec and its guards as a single fill or select does | "\w stopped at 'ä', so 'Lagerfläche' named no storage room" (an ASCII-only word edge) | 11 patterns with a word beside a `\b` that never matches: the signer-question ID guard missed 身份证号 and 护照号; bands "über", "até", "jusqu'à" refused; "Autorité émettrice du passeport" read as the number line; a 门店 header read as a store; Chinese asks, "café", entities formed in 中国, and "有限公司" lead names | yes, all, with the `dead-boundary` detector in `npm run test:edges`. The filer's browser suites weren't run here (no Chromium in the routine's sandbox); its other suites, the app's tsc, test:edges, test:lessons, test:plan, test:leads, test:start, test:agent, test:smart and test:extreme pass |
