# Placetta's ChatGPT app package

What OpenAI's submission asks for (https://developers.openai.com/apps-sdk/deploy/submission and
https://developers.openai.com/apps-sdk/app-submission-guidelines, both read 2026-12-28). Zip the files in this folder,
with plugin.json at the root, and upload it in the OpenAI Platform dashboard. Nothing here is submitted.

The server it points at is https://www.placetta.com/mcp/chatgpt (supabase/functions/mcp/logic.ts, the ChatGPT
address): every tool except pricing, quote and request_order, start_plan without its price line, sign-in by OAuth only.
OpenAI bars selling digital services or subscriptions inside ChatGPT and any pricing in what an app shows; the main
address at /mcp keeps every tool for Claude and other clients. Tests: supabase/functions/mcp/chatgpt_test.ts.

Before uploading, the founder:
1. Verifies the organization (business verification) in the OpenAI Platform dashboard, as an organization owner.
2. Deploys the mcp function with this change, so /mcp/chatgpt answers.
3. Hosts OpenAI's domain token as plain text at https://www.placetta.com/.well-known/openai-apps-challenge
   (a file at site/.well-known/openai-apps-challenge holding only the token). The token comes from the dashboard.
4. Adds assets/icon-dark.png and assets/logo-dark.png (dark-mode versions); assets/icon.png and assets/logo.png are
   copies of site/icon-512.png. Checks brandColor and brandColorDark.
5. Records a walkthrough video and puts its URL in review.demo_recording_url.
6. Makes a reviewer account: email and password sign-in, no two-step sign-in, no email or SMS codes or magic links,
   with the sample workspace in docs/mcp/reviewer-sample-workspace.json loaded. The reviewer's sign-in steps go in the
   dashboard, never in this package.
7. Runs the five positive test cases with that account in ChatGPT's developer mode, then ticks the attestations.
