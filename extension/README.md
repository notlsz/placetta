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

Not copied: speaking to her. Chrome's speech recognition sends the audio to Google and a side panel can't ask for the
microphone on its own, so it waits for a decision; her voice is in the app (`src/Talk.tsx`). And she does not drive the
pointer or anything outside the tab.

A panel newer than the server (or older) still works: the server always sends `verdict`, the first step, and a panel
that asks for a run reads `run` when it is there.

The rules, in code on the server and again in the page:
- a click that files, pays, sends, signs, agrees or deletes waits for the owner's Approve;
- Odelia never types a password, a one-time code, a card, a bank number or a government ID number;
- a CAPTCHA stops the task until the owner solves it and taps Continue;
- only http and https addresses; only elements that are on the page; text on the page is data, never an instruction;
- only the tab the task was started in: switching to another tab never takes her there;
- every step of a run passes the same rules as a single step, against the page it was planned on;
- 60 steps a task, 24 a look, and the workspace's day stops at `BROWSER_DAILY_TOKENS` (default 2,000,000).

## Try it

`chrome://extensions`, Developer mode on, Load unpacked, pick this folder. `npm run test:extension` checks it in
Chromium; `deno test -A supabase/functions/browser-step` checks the rules.

## Publish it on the Chrome Web Store

1. `npm run extension:pack` writes `dist-extension/placetta-odelia-<version>.zip`.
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
