# Release checklist

Every release to placetta.com, in order. A box that can't be ticked stops the release, or the release says which box
it ships without and why. From the Placetta prevention plan (2026-12-04), which grouped the 26 issues of the
December 3 and 4 QA by root cause; each automated line below names the check that holds it.

## Automated (CI on every pull request)

1. `npm run test:prevention` passes: the release eval (scripts/prevention-test.ts). The public sample, the model
   search, the place and business readers, the landing form and these workflows, each held to the country a place is
   in. Any gap it allows is listed in scripts/prevention/known-gaps.json with its reason.
2. The rest of CI passes (`.github/workflows/ci.yml`), the lessons suite included (`npm run test:lessons`,
   `npm run test:edges`).
3. The live evaluation ran on real models for any change in its scope (`.github/workflows/eval.yml`). A run that
   says "Live evaluation skipped: no model key" means the release was not evaluated: say so in the release notes.

## By a person, before the release

4. The nightly flow walk (`.github/workflows/flows-nightly.yml`, `npm run test:abroad` among it) passed on the last
   night before the release, or each failure in its "Nightly flow walk failing" issue is fixed or accepted in writing.
5. The public sample searched for one place abroad (Hong Kong), one US city outside the worked examples (Houston, TX)
   and San Jose: no US body abroad, the US first pass says it's a first pass, San Jose shows its worked example.
6. The landing form opened from a market button reads "Step 1 of 2", and its preview names nothing US-only.
7. Every new number or claim on the landing page or in the sample comes from the product (a list's length, the forms
   library), not typed by hand.
8. Any copy in Traditional Chinese was read by someone who reads it, for the market it's shown in.
9. A lesson for anything that broke since the last release is in docs/LESSONS.md with its row in
   docs/LESSONS-TESTS.md.
10. The repository's visibility and secrets are what the founder chose (docs/SECURITY.md).
