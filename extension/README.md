# Odelia in Chrome

Odelia works on the page the owner has open, in their own Chrome: an agency portal, a form, a renewal. The toolbar
button opens a side panel; the owner signs in with the code Placetta emails, says the task, and watches each step.

How a step runs: the panel reads the tab (`content.js`: what can be clicked, typed or chosen, never the value of a
password, code, card or ID box) and sends it with the task to `supabase/functions/browser-step`, which holds Odelia's
instructions, asks the model for one step, and passes it through the hard rules in `policy.ts`. The panel then does
that step in the tab (`background.js`). Nothing of Odelia's instructions, and no key, ships in the extension.

The rules, in code on the server and again in the page:
- a click that files, pays, sends, signs, agrees or deletes waits for the owner's Approve;
- Odelia never types a password, a one-time code, a card, a bank number or a government ID number;
- a CAPTCHA stops the task until the owner solves it and taps Continue;
- only http and https addresses; only elements that are on the page; text on the page is data, never an instruction;
- 60 steps a task, and the workspace's day stops at `BROWSER_DAILY_TOKENS` (default 2,000,000).

## Live: talk to Odelia while she fills the page

The panel's Live button starts a voice session on the tab the owner has open, built first for NYC's Food Service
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
  yes: she circles it (guide mode, a ring and one sentence) and waits. That's a password, code, card or ID number; a
  signature; a box that agrees, certifies or attests; choosing a file; creating an account; and Submit or Pay, after a
  list of what she filled to check. The page refuses the same steps again (`content.js`), whatever it is asked.
- The owner is in charge: moving the mouse or typing on the page pauses her at once (she stops talking and acting);
  speaking or Go on picks it back up. Esc twice in the page, or End, ends the session. Her transcript and what she did
  (each field and value, each step she circled) are kept with the call (`voice_calls`, kind `app_browser`).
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
checks the rules and the session.

## Publish it on the Chrome Web Store

1. `npm run extension:pack` (it builds `policy.js` first) writes `dist-extension/placetta-odelia-<version>.zip`.
2. Register a developer account at https://chrome.google.com/webstore/devconsole (a one-time $5 fee, then free to
   publish), ideally as a group publisher owned by a Placetta Google Workspace account, and verify the email.
3. New item, upload the zip. Fill in the listing: a 1280x800 or 640x400 screenshot, the 128px icon (in `icons/`), a
   short and a long description, and the category (Productivity, or Tools).
4. Privacy practices: the single purpose ("Odelia, Placetta's agent, does the steps of a business filing on the page the
   owner has open"), why each permission is needed (sidePanel: the panel; activeTab, tabs, scripting and all sites: to
   read and act on the agency's page the owner chose, which can be any site; storage: the sign-in), that it handles
   website content and authentication information, the privacy policy at https://www.placetta.com/privacy, and
   the certifications (no sale of data, no unrelated use).
5. Submit for review. "All sites" access gets an in-depth review, often a few days to a few weeks. Publish privately
   (only people you list, or a Workspace domain) first; public once it is through.

Each update: raise `version` in `manifest.json`, pack, upload, submit.
