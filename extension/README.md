# Spectre: Odelia in Chrome

Spectre is the name of this extension (the founder, 2026-12-16), Placetta's answer to OpenAI's Skydive for one job: Odelia
works the official form on the agency's own site while the owner watches. Odelia is still the one working: her cursor
and her line on the page carry her name.

Odelia works on the page the owner has open, in their own Chrome: an agency portal, a form, a renewal. The toolbar
button opens a side panel; the owner signs in with the code Placetta emails, says the task, and watches each step.

How a look runs: the panel reads the tab (`content.js`: what can be clicked, typed or chosen, never the value of a
password, code, card or ID box) and sends it with the task to `supabase/functions/browser-step`, which holds Odelia's
instructions and the business's own facts, asks the model what to do on this page, and passes every step through the
hard rules in `policy.ts`. The panel then does the steps in the tab (`background.js`). Nothing of Odelia's
instructions, and no key, ships in the extension.

## Live (2026-12-15)

Copied from OpenAI's Skydive ("previous computer use: screenshots and actions happen one step at a time"), for an
agent that reads the page's own structure rather than a picture of it:

- One look, many steps. The model answers with a run: every box it can fill, every option, every tick, then the one
  click that moves on. Steps that stay on the page are done back to back; the run ends at the first step that needs
  the owner or that can change the page. The same twelve-box form is 14 looks one step at a time and 2 with runs
  (`npm run test:extension` walks both, through `policy.ts` itself, with a scripted stand-in for the model). Each look
  is one answer from the model, which is where the seconds go.
- Watch it happen. Her cursor with her name, a frame on the box she is on, and one line at the foot of the page that
  says the step in the owner's language, with Stop.
- The owner comes first. A click, a key, a scroll or a touch on the page ends the run at once and hands the page back
  until they tap Resume; a moving mouse makes her wait until it rests; Esc twice stops the task. A plan made before the
  owner touched the page is thrown away and the page is read again.
- She presses what was judged. Before each step the element must still be the one the server read (same tag, type,
  words and address): a "Next" that has become "Pay now" is not pressed.
- Review before anything leaves. The button that files, pays, sends or agrees is framed on the page ("Waiting for your
  yes") while the panel asks.
- Speed is the owner's: Careful, Normal or Fast. The steps and the rules are the same at every speed.
- Placetta records nothing of the page. No screenshot and no video is taken; the page's words go to the model for
  that look, and Placetta's server keeps only a count of tokens.

## Spectre (2026-12-16)

The rest of what Skydive does that fits one job, the official form on the agency's own site, and the places it goes
further. Each line is held by `npm run test:extension` (144 checks, Chromium, the real panel and page script, a
stand-in for the model and for Placetta's server) or by `deno test -A supabase/functions/browser-step` (27).

- Do it or Show me. Show me is the same plan with the owner's hands: each step is framed on the page with "Your turn"
  and one line that says what to type or press; she waits until they have done it, and "Do it for me" (on the page or
  in the panel) hands that one step back to her. A button that files or pays, and a box only the owner may type, are
  shown and never offered. Their hands on the page are no takeover here, and a step they did while she was reading is
  counted as done.
- Instant fill. The boxes that need no thinking (the legal name, the trade name, the EIN, the business's phone and its
  one address) come back from the server with no model call (`policy.ts` `quickSteps`) and are typed at once, while
  the model plans the rest of the page as it will then read. The plan is used only when every box it assumed was
  filled as assumed; otherwise the page is read again. It fills only what a label leaves no doubt about: never
  "Business name" (the legal name on one form, the trade name on the next), never a kind of box that appears twice,
  never a bare "City" on a page that also asks about a person, never for a task that names a value of its own, and
  never when the owner has a standing instruction. With a stand-in model that takes 2.0 seconds to answer, the first
  box is filled about 0.1 seconds after Start and all eight before the answer arrives; without it, nothing is typed for
  2 seconds. How much sooner the whole form ends depends on how much shorter the model's answer is, which has not been
  measured: the server function is not deployed.
- Never past what she hasn't read. Before the step that moves on, the page's boxes are checked against the ones that
  were read: a box that appeared because of what was just chosen (or a county list that filled in) sends her back for
  another look.
- What she typed is read back. A site that reformats a value is told to the model as it now reads; one that refuses
  it is an error. A list is chosen by its exact words or its exact value, never by a fragment.
- Say something while she works, typed or spoken: whatever she is doing stops there and the page is read again with
  the owner's words. A word instead of Approve is not an approval. Stop in the panel ends a run in the page at once.
- Speaking is the same box. Chrome's own speech recognition, kept on the computer where Chrome has the language there
  and otherwise sent by Chrome to Google's service; the panel says which the first time. Nothing is heard until the
  microphone is tapped, and nothing is sent until the owner sends it. Tested with a stand-in recognizer only: no
  microphone has been tried.
- Every time. What the owner wants on every task ("never tick marketing boxes") is kept in this browser, sent with
  each look, and cleared in one tap. Spectre keeps nothing else between tasks.
- Leaving the site waits for a yes: a link or an address on another site, and a site a button or a redirect brought
  the tab to, once per site per task. The yes says from where to where.
- A site whose terms forbid automated tools is never read or acted on. Today that is America.gov (its terms as read on
  2026-12-02); a site is added only with the day its terms were read.
- The meter: how much of the workspace's day is used, and what a task took (steps, looks, seconds). At the cap she
  says so plainly and stops.
- Keys: one opens Spectre, one stops her from anywhere in Chrome (Alt+Shift+O and Alt+Shift+X unless Chrome or the
  owner gave others; the settings show the real ones).
- Reach: boxes inside web components are read and used (open and closed shadow roots, where Salesforce-built portals
  keep theirs). A form inside a frame can't be read from the page that holds it, so the frame's address goes to the
  model, which opens it as a page of its own.
- When the panel is closed mid-task the page clears what she drew within about half a minute.

Not built, and why: she works in Chrome's tabs, not the desktop; no screen is streamed and none is recorded; a form
inside a frame from another site is opened as its own page instead of being read in place; nothing here has been
walked on a real agency portal, and `supabase/functions/browser-step` is not deployed.

A panel newer than the server (or older) still works: the server always sends `verdict`, the first step, and a panel
that asks for a run reads `run` when it is there.

The rules, in code on the server and again in the page:
- a click that files, pays, sends, signs, agrees or deletes waits for the owner's Approve;
- Odelia never types a password, a one-time code, a card, a bank number or a government ID number;
- a CAPTCHA stops the task until the owner solves it and taps Continue;
- only http and https addresses; only elements that are on the page; text on the page is data, never an instruction;
- only the tab the task was started in: switching to another tab never takes her there;
- only the site the task started on, and the ones the owner has said yes to since;
- never a site whose terms forbid automated tools;
- every step of a run passes the same rules as a single step, against the page it was planned on;
- 60 steps a task, 24 a look, and the workspace's day stops at `BROWSER_DAILY_TOKENS` (default 2,000,000).

## Live by voice (2026-12-17): talk to Odelia while she fills the page

The panel's Live button (or "Talk it through") starts a voice session on the tab the owner has open, the same tab rules as a typed task, built first for NYC's Food Service
Establishment permit (NYC Online Licensing, Accela Citizen Access at a816-hlst.nyc.gov, reached from
nyc.gov/dohmhpermits). The owner talks in English or Chinese; Odelia looks at the page, says what she's doing, and fills
it with her own cursor as they go.

- Voice: OpenAI Realtime (`gpt-realtime-2.1`) over WebRTC, straight from the panel. Placetta's voice function
  (`supabase/functions/voice`, mode `screen`) mints a one-minute secret and sets the session: her instructions, her
  tools (fill, choose, tick, click, scroll, open, point) and the permit's playbook (`_shared/live_screen.ts`). None of
  that ships here.
- Sight: the page as a numbered list of fields (`content.js` read, secret values never read) each time it changes, plus a
  picture of the tab at most every 2 seconds, 1024 px wide, with every secret and file box blurred first. The older page
  is deleted from her context each time, so a minute costs the same on a long form as a short one.
- Rules: every step she asks for passes `judgeLive` from `supabase/functions/browser-step/policy.ts`, bundled into
  `policy.js` (`npm run extension:build`, never committed). A step that is the owner's own is never done, not even on a
  yes: she frames it (Spectre's `hold`, a ring and one sentence) and waits. That's a password, code, card or ID number; a
  signature; a box that agrees, certifies or attests; choosing a file; creating an account; and Submit or Pay, after a
  list of what she filled to check. The page refuses the same steps again (`content.js` act, for a live step), whatever it is asked.
- The owner is in charge, as in a typed task: each step goes through Spectre's `run()` (her cursor, the line at the foot
  of the page, Stop). A mouse that moves makes her wait; a click, a key or a scroll on the page pauses her at once (she
  stops talking and acting); speaking, typing in the panel, Resume or Go on picks it back up. Stop, Esc twice, the stop
  key or End ends the session. Her transcript and what she did (each field and value, each step she circled) are kept
  with the call (`voice_calls`, kind `app_browser`).
- Cost, as priced on 2026-12-16 (`voice_brain.ts`, `SCREEN`): about $0.17 a minute with `gpt-realtime-2.1` ($0.08 the
  voice, $0.09 the page), about $2.50 for a 15-minute application; `gpt-realtime-2.1-mini` is about $0.05 a minute
  (`VOICE_BRAIN_APP_BROWSER_EN=openai_mini`). Gemini 3.1 Flash Live would be about $0.03 a minute but takes no WebRTC
  from a browser and its Mandarin isn't documented, so it isn't wired.
- The microphone: Chrome won't ask from a side panel, so the first Live opens `mic.html` in a tab to ask once.

Not yet checked against the live portal: its field labels (the playbook names the steps from NYC's own pages; she reads
the real labels on the page each time).

## Try it

`npm run extension:build` (writes `policy.js`), then `chrome://extensions`, Developer mode on, Load unpacked, pick this
folder. `npm run test:extension` checks it in Chromium; `npm run test:extension-live` drives a live session with a fake
model on an NYC permit-style page; `deno test -A supabase/functions/browser-step supabase/functions/_shared/live_screen_test.ts`
checks the rules and the session. The panel needs the server function, so
until `browser-step` is deployed a task ends at its first look.

## Publish it on the Chrome Web Store

1. `npm run extension:pack` writes `dist-extension/placetta-odelia-<version>.zip`.
2. Register a developer account at https://chrome.google.com/webstore/devconsole (a one-time $5 fee, then free to
   publish), ideally as a group publisher owned by a Placetta Google Workspace account, and verify the email.
3. New item, upload the zip. Fill in the listing: a 1280x800 or 640x400 screenshot, the 128px icon (in `icons/`), a
   short and a long description, and the category (Productivity, or Tools).
4. Privacy practices: the single purpose ("Odelia, Placetta's agent, does the steps of a business filing on the page the
   owner has open"), why each permission is needed (sidePanel: the panel; activeTab, tabs, scripting and all sites: to
   read and act on the agency's page the owner chose, which can be any site; storage: the sign-in, the speed and what
   the owner wants every time; the two keys under `commands`), that it handles
   website content and authentication information, the privacy policy at https://www.placetta.com/privacy, and
   the certifications (no sale of data, no unrelated use).
5. Submit for review. "All sites" access gets an in-depth review, often a few days to a few weeks. Publish privately
   (only people you list, or a Workspace domain) first; public once it is through.

Each update: raise `version` in `manifest.json`, pack, upload, submit.
