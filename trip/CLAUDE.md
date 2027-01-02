# Trip by Tor — rules for every edit

## Design is law here

**Read `DESIGN.md` before any UI change, and conform to it.** It is the
project's Design Language System — binding, not advisory. If a requested
change conflicts with it, say so and propose the DESIGN.md amendment rather
than silently diverging. When you invent a genuinely reusable pattern,
promote it into DESIGN.md in the same change.

The philosophy underneath it, in one breath: **simplicity is understanding,
not absence** (strip what does not matter — Jobs); **aesthetics mean nothing
if the flow doesn't work** (function first); **surfaces feel physical** —
lit from above, resting on soft shadow, sinking when pressed (dimensionality
in millimetres, not chrome — Chesky); **choices arrive as pillars, not
walls of options**; **one system, universal components** — a button looks
identical on every page (DLS); **AI works quietly and surfaces breadcrumbs
and bookable artifacts, never walls of prose** (beyond the chat box);
**care for the unseen** — the code, states, and edge cases nobody screenshots.

Concrete non-negotiables (full detail in DESIGN.md):
- Two typefaces only: Source Serif 4 (display) + the system sans stack.
- One blue (`--blue #1668e3` family) meaning action-or-Tor; semantic
  green/red; no other UI chrome hues.
- Tokens only: radius 8/12/16/pill, shadows `--sh-1/2/3`, ease `--ease`.
  Never a hard-coded shadow, radius, or hue in component CSS.
- Money and dates: `tabular-nums`. Headings: `text-wrap: balance`.
- Every control: hover, focus-visible, active (press), disabled, loading.
- The page body never scrolls horizontally; labels retire before layouts bend.
- Honesty is a design feature: indicative prices, missing ratings, and
  supplier failures say so, in the UI, plainly. No fake urgency, ever.
- Paper and ink: the page is `--bg`, cards are white on it, selection and
  quiet controls are ink, no photo behind the search, no dot separators.
  The nine product tab icons are fixed; never edit their art or size.

## Engineering rules

- **Zero dependencies.** No package.json, no npm. Server is plain Node
  `.mjs` with raw `fetch`; client is vanilla ES modules bundled by
  `build-standalone.mjs`. Do not add a framework, a build tool, or an SDK.
- After client changes: `node build-standalone.mjs`. After server changes:
  restart the dev server (`preview_start` name `trip-by-tor`).
- Tests are load-bearing; run the suites you touched:
  `node server/{normalise,bestrate,payments,fulfillment,ai,planner,guardian,claims,mandate,solver,photos,revenue,preview}.test.mjs`.
  New adapters and parsers get fixture tests in the same change.
- Suppliers fail soft: any provider error degrades to the generated
  catalogue with an honest notice, never a broken page.
- Supplier bookings only ever happen server-side after the Stripe webhook
  proves payment (`server/fulfillment.mjs`); refund automatically when the
  supplier fails. Never let the client price anything a supplier prices.
- Tor spends only under a mandate with a ceiling, and only into inventory
  that is free to cancel for 12+ more hours (`server/mandate.mjs`). No free-
  look window means it asks instead of acting. See DESIGN.md, the mandate rule.
- `node server/livecheck.mjs` proves supplier integrations against the real
  network; `node server/aicheck.mjs` proves the AI backend can tool-call.
- `node server/setup.mjs` (in a real terminal) is the go-live path: it asks
  for the Stripe and LiteAPI keys, validates each against the supplier's real
  API, and writes only keys that authenticated into `.env`.
- A build for a public static host is always
  `node build-standalone.mjs out/index.html --preview` (add `--split
  --no-webfonts` when the host's Content-Security-Policy refuses inline
  script or outside fonts). Preview labels the samples, never calls `/api`
  and closes checkout (`assets/js/core/preview.js`). Without Stripe the
  ordinary checkout simulates payment, so a build without `--preview` goes
  public only when payments and suppliers are live.
- A build that really books is `node build-standalone.mjs out/index.html
  --live=https://the/server --split --no-webfonts`. Its entry is
  `assets/js/live/main.js`; only what that reaches is bundled, so never
  import the sample catalogue (`data/hotels.js`, `data/flights.js`,
  `data/cruises.js`, `ui/components.js`) from anything under `live/` or from
  the search bar. `node server/live.test.mjs` holds its links and words.
- Windows quirk: the Bash tool mangles backslashes and some quoting in
  heredocs — write patch scripts to files with the Write tool and run
  `python file.py`, or use the Edit tool, for anything non-trivial.
