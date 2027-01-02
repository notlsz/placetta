# Trip by Tor — Design Language System

Binding on every UI change (enforced by CLAUDE.md). The verbatim founding
brief lives in [docs/design-philosophy.md](docs/design-philosophy.md). Sources: Airbnb DLS
(incl. live production tokens, read 2026-08-31), Apple HIG (incl. Liquid
Glass era), Expedia EGDS, Booking.com BUI + the CMA/EU rulings that reshaped
it, and the Jobs/Chesky tenets that frame all of it. Amended 2026-12-17 (the
founder: "make the design look like airbnb.com and anthropic.com"): the
surface moved from Expedia's white-and-cobalt to paper and ink. What changed
is marked *(amended)* where it sits; the rules it replaced are gone, not
kept beside it.

The rule behind every rule: **simplicity is understanding, not absence.**
Strip what does not matter; give what remains a physical presence. And
simplicity is never minimalism-that-hides-facts: fare rules, fees, and
refundability get communicated, not designed away *(Apple 2026)*.

## Voice

Confident, warm, concrete. Controls name their action; errors name the
problem and the recovery. Honesty is a design feature: indicative prices,
missing ratings, and supplier failures say so plainly.

## Surface — paper and ink *(amended)*

- The page is warm paper (`--bg`). Cards, fields and popovers are white
  (`--surface`) on it; washes are `--surface-2/3`; there is one warm panel
  tint, `--oat`, for a promo or a callout. Every neutral leans warm, so
  nothing reads as a grey box on a cream page.
- **No photograph behind the search.** A hero is a serif headline in ink on
  paper, and the product starts directly under it. Imagery belongs to the
  listings.
- **Solid colours, no two-colour washes.** The one dark ground is the ink
  panel (`--grad-brand`, a single colour; `--navy` is ink). The primary
  button's top light stays: it is a highlight in its own hue, not a wash.
- Facts on one line are separated by a comma or by space. Never a dot
  glyph, never a bullet.
- Our artwork carries our marks only. No payment network on a card we
  drew, no partner's logo we have not been given.

## Typography — two faces, one gate

- **Source Serif 4 is display-only**: ≥24px, for page titles, heroes, and
  destination names. Never for UI chrome, labels, or body.
- **System sans stack** for everything else. Weights **400/500/600/700
  only** — nothing lighter, ever *(Apple: avoid sub-Regular; Airbnb ships
  book400→bold700 in product)*.
- Hero headline: serif, `clamp(34px, 5vw, 58px)` on 1.06, in ink. Section
  headings on browse pages: serif 28/34 *(amended: Anthropic sets its large
  lines in serif; the sans carries everything you operate)*.
- Fixed ramp (size/line): 34/41 serif title · 28/34 serif hero · 22/28
  heading (tracking −0.44px) · 20/25 subsection (−0.18px) · 16/24 body ·
  16/20 body-medium · 14/20 small · 14/600 label · 12/16 meta · 11/600
  badge floor. **Nothing below 11px** *(Apple floor; Airbnb badge tokens)*.
- Tracking follows size: about −0.026em at 16px, 0 at 12–13px; serif
  display eases toward 0 as size grows *(Apple SF tracking model)*.
- Money and dates: `tabular-nums`. Headings: `text-wrap: balance`.
- Size in rem; the search form, calendar, and checkout must survive 200%
  browser zoom by stacking, never truncating *(Apple Dynamic Type)*.

## Color — one blue that means something

- `--blue #1668e3` owns **the action and nothing else**: the one primary
  CTA, links in running text, focus, checked controls, selected days, Tor,
  and the product icons. Blue = do this.
- **Ink owns selection and the quiet controls** *(amended)*: the selected
  tab is ink with an ink underline (the icon above it already carries the
  blue, as on Airbnb), secondary buttons are white with an ink label, the
  dark button and the footer links are ink.
- Monochrome chrome carries the rest: ink text, muted `--muted`, hairlines
  `--line`, paper + white + `--surface-*` washes. Photography/artwork
  carries the color richness *(Airbnb: chrome stays monochrome so listings
  pop)*.
- Status: semantic green/red only, always ≥4.5:1, always paired with an
  icon or word — **color is never the only signal** *(Apple)*.
- Three-layer tokens: raw scale → semantic alias → component. **No
  hard-coded hex, radius, or spacing inside components** *(Airbnb)*.

## Spacing & layout

- 4px base. Micro scale inside components: 2/4/8/12/16/24/32. Macro scale
  between sections: 16/24/32/40/48/64/80 *(Airbnb production tokens)*.
- Breakpoints ~744/1128/1440; content max ~1280px (grids), ~1080px
  (detail pages). Results run 1→2→3 columns.
- Control heights: primary buttons 44–48px, inputs ≥44px, icon buttons
  40px with **44×44 minimum hit regions** — pad past the glyph where the
  visual is smaller; calendars and steppers are where travel UIs fail this
  *(Apple 44pt; Airbnb 48px)*.
- The page body never scrolls horizontally; labels retire before layouts
  bend. Chip rails hide scrollbars and fade at the clipped edge.

## Depth & dimensionality — millimetres, not chrome

- **Elevation ladder, no freelance shadows** *(Airbnb doctrine)*:
  - Resting cards: **hairline ring or nothing — no ambient shadow.** The
    grid gap does the separation.
  - Hover/raised: `--sh-1`/`--sh-2` (offset + soft blur; a glow is not
    depth). Floating chrome (popovers, sheets, sticky bars): `--sh-2/3`.
- **Buttons are physical**: primary is lit from above (subtle top gradient
  + 1px inner highlight), rests on a soft colored shadow, and *sinks* on
  press (inset shadow + 0.5px travel). Every control compresses on
  `:active` *(Chesky dimensionality; Apple press states)*.
- Concentric radii: inner = outer − padding. Cards 12–16px, sheets 16px,
  chips/search 999px, avatars 50% *(Apple WWDC25; Airbnb ramp)*.
- Blur belongs to **chrome only** — at most the sticky header; content
  surfaces (results, tables, checkout) stay opaque *(Apple two-layer
  model)*. Text over imagery uses a ~35% dark scrim, never text-shadow.

## Motion — feedback, never decoration

- One structural ease `--ease`; durations: opacity ~150ms, shadow ~200ms,
  transform ~250ms, color ~300ms *(Airbnb motion tokens)*.
- One authored moment per surface (results rise-in, staggered ≤320ms);
  everything else is micro-feedback answering input: hover lift, press
  scale ~0.98, no autoplaying loops, no parallax, overshoot ≤~4%.
- `prefers-reduced-motion`: transforms become crossfades; nothing
  oscillates; nothing animates through blur *(Apple contract)*.

## Components — one system, universal

- Exactly **one accent-filled CTA per view**; all other buttons are quiet.
  Two blue buttons means the hierarchy is broken — fix the hierarchy.
- Result card: 12–16px radius, art with bottom scrim for dots, ink title
  (never link-blue), meta in muted, total price with fees adjacent to the
  nightly figure, save-heart ≥40px hit size.
- Search is the product's device: the segmented pill with one blue action.
  The product tabs stand on the page above it; segments are divided by one
  hairline that steps aside for the segment in use; stacked on a phone the
  pill becomes a card of soft cells *(amended)*. Bars may condense on
  scroll-down and restore on scroll-up.
- The nine product icons (hotels, homes, flights, cars, packages, things to
  do, trains, airport taxis, cruises) are fixed: same art, same size, same
  shadow. A restyle works around them.
- Atoms (button, input, chip, badge) vs patterns (search pill, result
  card, itinerary row, price summary); data attaches only to patterns
  *(EGDS)*. New reusable values get promoted to tokens in the same change.
- Sheets/modals: 16px radius, elevation-3; popovers anchor to their
  trigger. A modal only where interruption is the point.

## Density & hierarchy

- Roomy ramp on funnel and detail pages; comparison surfaces (fare tables,
  matrices) may drop to 13–14px with tightened leading — by switching the
  density token set, never by inventing sizes.
- Four text levels mapped to booking content: price/destination = ink;
  routes/dates = muted; fare rules/amenities = tertiary; legalese =
  quaternary — consistently, everywhere.
- Progressive disclosure is the density valve: partial next card hints
  scrollability; panels drop before results shrink.

## Conversion — honest only (the Booking.com lesson)

- **Headline price = total price.** Every unavoidable fee is in the first
  price shown. Price growth between card and checkout is a bug class
  *(Airbnb 2023 total-price; Booking.com CMA 2019 commitments)*.
- Scarcity only when literally true from live inventory, stated calmly in
  muted ink ("2 rooms at this price") — never red, never animated, never
  viewer counts *(CMA enforcement)*. The generated catalogue shows none:
  its counts are seeded, not stock.
- One trust badge computed from real outcome data beats a wall of badges
  *(Airbnb Guest Favorites)*.
- Forgiveness beats pressure: back never loses form state; holds ("price
  held 20 minutes") instead of countdowns.
- Browse pillars (categories/styles) only where supply is deep — a thin
  shelf reads as an empty store *(Airbnb Categories lesson)*.
- Cross-sell inside the flow (add-ons at checkout, "add a flight"), never
  as interruptions.

## Preview — a public build with nothing behind it

A build anyone can open on a static host is built with `--preview`
(`assets/js/core/preview.js`). It has no server, so:

- one calm strip on every page says the listings, prices and reviews are
  samples and nothing can be booked;
- it never calls `/api`;
- checkout is a door, not a form: no card fields, no simulated payment, no
  "You're booked". Without Stripe the ordinary checkout simulates a payment
  for development; that must never be what a stranger meets.

## Live — a public build that really books *(added 2026-12-31)*

A build with a server behind it is built with `--live=URL` (`assets/js/core/live.js`, `assets/js/live/`). It is a
different entry, so nothing of the sample catalogue is in its file:

- what is on the screen came from a seller: a price asked for that moment, or a link that opens a real seller with the
  search filled in. Every link says which parts it fills in, and never more;
- the headline price is the whole stay, taxes in. What the hotel takes at the desk stands beside it, never inside it and
  never left out. A price that moved is said out loud and has to be accepted;
- a payment that failed, a room that was lost and a supplier that didn't answer each say what happened to the money;
- test prices say they are test prices, on every screen that has one;
- one blue button a screen: the room, the payment, or the first seller.

## Accessibility — graduation criteria, not polish

- Contrast gates: 4.5:1 under 18px, 3:1 at 18px+/bold, on white **and**
  on `--surface` washes.
- Focus is the double ring `0 0 0 2px #fff, 0 0 0 4px var(--blue)` on
  every interactive element — calendar cells and hearts included. Never
  `outline: none` without it.
- Every control: hover, focus-visible, active, disabled, loading.
- A component isn't done until it passes contrast, keyboard, focus, 200%
  zoom, and RTL *(EGDS graduation model)*. Prefer CSS logical properties.

## Tor & AI-in-UI — beyond the chat box

- **No chat pillar.** Tor's chat exists, but AI output lands as *filled
  GUI*: breadcrumb tokens for its searches, bookable cards for its plans,
  deep links into real pages — never walls of prose *(Chesky doctrine;
  Expedia Romie "assistive, not intrusive")*.
- Every AI element is attributed ("Tor's pick"), correctable in place, and
  gated: **AI may prefill anything. It may spend only under a mandate, and
  only where the booking can be undone for free.**
- **The mandate rule (amends the old "never move money" law).** Autonomy is
  earned by reversibility, not by confidence. Tor may execute on its own
  only when all four hold: the traveller has given a mandate with a ceiling;
  the price is under that ceiling; every hard requirement is met; and the
  booking can be cancelled for nothing for at least 12 more hours (US DOT
  24-hour rule on flights booked 7+ days out, or a free-cancel rate). Where
  no free-look window exists, Tor refuses and hands the choice back, saying
  why. Execution is reported as a receipt with an undo attached, never as a
  request for approval: "Done. $3,890. Free to cancel until Thursday."
- AI surfaces share the same components, differentiated only by the blue
  tint — recognizable at a glance, never a fork.
- The flagship AI surfaces to grow toward: side-by-side comparison (3–4
  options, aligned rows) and shareable, collaboratively editable trips.

## Effortless — never make them think

The product thinks so the traveller doesn't. Every screen must pass this
test: *what does the user have to remember, decide, or type here that the
product already knows?* The answer must be nothing.

- **Defaults everywhere**: search is always pre-filled (last search, next
  weekend, 2 travellers); an emptied field falls forward to the best guess,
  never to an error.
- **The answer before the question**: results lead with a named Top pick
  and its one-line why; Tor's plans lead with "Tor's pick".
- **Memory beats forms**: guest details, once typed, are never typed again
  (locally remembered; prefilled on every later checkout).
- **Recovery beats blame**: errors say what happened and what to do;
  back never loses state; nothing dead-ends.
- **One obvious next step per screen** — the single accent CTA is it.

## Refuse

No dark patterns, full stop: countdown price timers, viewer counts,
"booked X times today", inflated strike-throughs. No drip pricing. No
ambient shadows on resting content. No blur in the content layer. No
second accent CTA. No hard-coded values past the token layer. No text
under 11px or weights under 400. No shipping licensed fonts (SF Pro,
Cereal) — system stack + Source Serif 4 only. No chatbot as the primary
booking interface. No dot separators. No photo behind the search. No public
build but `--preview` or `--live`. No
proprietary media gimmicks (Airbnb's Lava is
flagged do-not-copy — steal the look, ship SVG/CSS). No decoration
motion. No category theater without supply. No kickers/eyebrows above
headings. No gradient text. No emoji as icons. No minimalism that hides
the facts.
