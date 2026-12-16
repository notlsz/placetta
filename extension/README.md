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

## Saudade: the whole page at once

Saudade (the founder, 2026-12-16) is Odelia's foreground mode, Placetta's answer to OpenAI's Skydive. The panel reads
the page when it loads (`content.js` scan: every box's label, name, type, hint and options) and plans it in the browser
(`src/plan.ts`, built to `rules.js`: the cloud filer's own value rules and the server's hard rules, compiled from the
same files). "Do it", or saying "fill it", fills every box the plan is sure of in one pass; "Show me" draws each value
beside its box and types nothing; "Undo" puts everything back; "Next page" presses the form's own Continue, never its
submit; "Review and submit" lists what was filled and presses submit only after the owner's Approve. A box no rule
places goes to `browser-step` once for the whole page (mode "map": labels and field names, never a value). Once the
owner moves on or approves, the page's map (box to field, never a value) is kept in this browser, and the form fills
with no model from then on.

The owner always wins: a box they typed in is never filled; their key or click stops Odelia before her next box; Esc
twice stops her; "Off on this site" in the panel, or Odelia in Chrome off in Settings for the whole workspace. Every
fill, map, undo, next, approval and takeover goes in the audit trail (`browser-step` mode "log"), with no value in it.
Voice uses Chrome's speech engine, which Google runs: where it can't be reached (mainland China), the buttons and the
task box do the same. Ctrl or Command + Shift + Space opens the panel and listens. Design and numbers: docs/SAUDADE.md.

## Try it

`npm run extension:build` (writes `rules.js`), then `chrome://extensions`, Developer mode on, Load unpacked, pick this
folder. `npm run test:extension` checks it in Chromium; `npm run bench:saudade` measures it on the held-out forms; `deno test -A supabase/functions/browser-step` checks the rules.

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
