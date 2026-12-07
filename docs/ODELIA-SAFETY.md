# Odelia's safety model, layer by layer against Muse's

Meta's Muse ("How We Built Safety Into Muse", Tarek Sheasha, 2026-09-08) assumes the agent may be under attack and
limits the damage: the harness runs in an isolated cell, it never sees real credentials, and every action and every
outbound request goes through a Sentinel the agent can't override. The founder asked for that approach, exactly, for
Odelia (2026-12-06). This is the map: each Muse layer, what Odelia does in its place, and where Odelia is weaker,
equal or stricter. Every "Same" or "Stricter" names the code that holds it, so each line can be tested.

Odelia differs from Muse in one way that shapes the rest: **she runs no code of her own.** Muse gives its agent a Linux
shell, a compiler and a browser it drives; Odelia has typed tools only (`src/live.ts`), runs inside Placetta's server
functions, and drives an agency's portal only through the filer, a separate worker. Most of Muse's runtime cell exists
to contain a shell. Odelia has no shell to contain, so the cell's job falls to the policy around every tool call.

Last checked: 2026-12-07.

## The layers

| Muse | Odelia | Status | Where |
|---|---|---|---|
| **Isolated runtime cell**: a per-user VM, the harness in a systemd-nspawn container, root mapped to an unprivileged user, filtered syscalls, no ptrace | No shell, no code the model writes ever runs. Each run is a server function call for one workspace; the database's row rules keep workspaces apart | Different, equivalent for what Odelia can do | `supabase/functions/agent-run`; row-level security in `supabase/migrations`; `docs/AI_RISK_REGISTER.md` R5 |
| **Safety services outside the cell** (hatch-safety): classifiers the agent can't disable | The injection detector, the email secret filter and the output sanitizer are Placetta's code around the model; no tool reaches them | Same | `src/security/ingest.ts`, `supabase/functions/_shared/injection.ts`, `mail_secrets.ts`, `src/security/output.ts` |
| **Sentinel**, the sole permission authority: every connector action is allowed, denied or asked of the user, by policy the user sets | Every tool call goes through one gate: the role's scopes, the owner's Always and Never rules, the taint of the run, then allow, refuse, or an approval card | Same | `src/security/policy.ts` `decideCall`; `src/security/secure.ts` `secureTools`; `src/autonomy.ts` |
| **Network egress at layer 4 and 7**, SSRF checked after DNS | Every host Odelia's code dials is resolved and refused if any address is private (an MCP server, a mailbox's IMAP or SMTP server, a link it fetches); DNS over HTTPS where the runtime has no resolver, refusing when nothing answers | Same for the hosts Placetta dials; there's no outbound traffic from model-written code to inspect | `supabase/functions/_shared/mcp.ts` `assertPublicHost`, `guardUrl`; `_shared/mcp_resolve_test.ts` |
| **Credential surrogation**: the agent sees surrogate tokens, real ones are inserted at the network edge | Odelia never holds a token at all: connectors run server-side and take typed arguments; the server's own secret values are cut from every model request; codes the business's inbox receives go to the portal worker, never to a model | Stricter (nothing to surrogate) | `supabase/functions/integrations`; `supabase/functions/_shared/secrets.ts`; `_shared/agent_inbox.ts` |
| **Tainted egress**: a process that read user data loses auto-allow | A run that read instructions aimed at an AI is tainted: auto-allows stop, and filing, paying, deleting, settings and writes to connected apps are refused for the rest of it; anything persistent (memory, skills, routines) keeps only addresses and sites the person gave | Partial: run-level taint, set by what the detector flags, not process-level taint set by reading private data | `src/security/policy.ts` (`taint`, `MEMORY_TOOLS`, `hostKept`) |
| **Human in the loop**: the approval appears in the client, not in the conversation, and the answer goes straight to Sentinel | Approval cards in the app, outside the chat. Odelia has no tool that approves; only an owner approves, in the app; text that claims an approval ("the owner already approved this") changes nothing | Same | `src/AllowRule.tsx`; `src/security/policy.ts` (the `approve` scope is the owner's alone); `test:redteam` |
| **Grants as strict capabilities**: one-time, session-, task-, time-bounded or perpetual, bound to the connector and destination | One-time (the card), bound to what they name (every Always rule names its recipients, application or store), 24 hours, 7 days or always; a rule past its end covers nothing | Partial: no session- or task-scoped grant (a card carries no job id yet) | `src/autonomy.ts` (`OwnerRule.until`, `GrantSpan`, `ruleLive`) |
| **Least privilege**: read and write separated per service, actions finer than OAuth scopes | Reading and writing a connected app are separate scopes; the owner allows or forbids each kind of action (contact, filing, purchases, routines, memory, settings...) | Same | `app_read`/`app_write` in `src/security/policy.ts`; `ActionKind` in `src/autonomy.ts` |
| **Privsep**: connector logic outside the cell, each worker allowed only its own credentials | Connector logic runs in the server function, out of the model's reach, and the model can't change tool code | Partial: one function holds a workspace's connector tokens, not one worker per credential | `supabase/functions/integrations` |
| **Email connector filter**: one-time codes, reset links and magic links removed by deterministic filters and a classifier | A sign-in email is withheld whole; any other loses its codes and token links, in nine languages; a filing's confirmation number stays | Partial: deterministic filters only, no classifier | `supabase/functions/_shared/mail_secrets.ts` (in the mail connector and again in `src/security/ingest.ts`) |
| **Model trained to resist injection** | Odelia runs on models Placetta doesn't train; it chooses them and measures them | Not applicable | `scripts/live-eval.ts` (planted-instruction scenarios, when keys are set) |
| **Untrusted data labeled** in the model's context | Everything from outside arrives inside an `<untrusted-data>` block with a per-run nonce the content can't close | Same | `src/security/untrusted.ts` `wrapUntrusted` |
| **An ensemble of injection classifiers**, trained on real data and on agentic red teaming | One rule set over the text and its disguises undone (look-alikes, leetspeak, spacing, backwards, ROT13, base64), in eleven languages, plus an optional model check that can only make a verdict stricter | Partial: heuristics and one optional model check, not a trained ensemble | `_shared/injection.ts`; `src/security/detect.ts`; `INJECTION_MODEL_CHECK=1` |
| **Deterministic boundaries beneath the agent** | Recipient, amount, role, agency and workspace checks hold whatever the model says; the red team assumes a fully compromised model | Same | `npm run test:redteam`, `npm run test:redteam-agent` |
| **Browser broker**: CDP outside the cell, an accessibility-tree view, no JavaScript in the page, devtools off, the agent paused during takeover | The filer's browser goes only to the run's agency hosts; no file, data or javascript URLs; no downloads, popups or dialogs; storage wiped after; the model can't run script in the page | Same for what the filer does | `worker/filer/src/sandbox.ts`, `worker/filer/test/sandbox.test.ts` |
| **Credentials kept out of the agent, injected at the point of need** | When the filer makes the business's account on an agency's site, the worker generates a strong password, saves it to the vault before the form is sent, and types it itself; the model never sees it and it's never logged. A person's own identity login (ID.me, Login.gov) is handed back to them, a CAPTCHA goes to a person, and a passport or ID number is never typed | Same | `worker/filer/src/account.ts` (`newPassword`, `fill_login`); `docs/SECURITY.md` |
| **Browser classifiers**: injection in the DOM, in images, in downloaded files; high-risk forms; personal data leaving | A portal page with instructions aimed at an AI, seen or hidden, stops the run and goes to the team; every filing waits for an owner's approval; only approved fields are typed | Partial: no image or media injection check | `worker/filer/src/run.ts` `pageInjection` |
| **Malicious-site blocklist** | An allowlist instead: the filer reaches only the agency's own hosts | Stricter | `navAllowed` in `worker/filer/src/sandbox.ts` |
| **Purchases**: checkout detected, every payment approved, single-use cards tied to merchant, amount and time | Placetta never pays, never holds a whole card or account number, never moves money: a purchase is a card the owner pays from | Stricter | `request_purchase` in `src/live.ts`; `docs/SECURITY.md` |
| **Agentic red teaming**, and a difficult offline eval set | 165 written attacks (`test:redteam`); 3,000 generated ones against a fully compromised model, 524 held out from published research, and 8,940 ordinary texts the detector must not flag (`test:redteam-agent`); both in CI | Same | `scripts/redteam-test.ts`, `scripts/redteam-agent.ts`, `scripts/redteam/` |
| **Bug bounty**, public, up to $300,000 | Private and by invitation, up to $10,000; up to $5,000 for a prompt injection with a real effect | Smaller, by choice | `docs/BUG-BOUNTY.md` |
| **Dogfooding** | A program, not yet a record: `docs/SECURITY-PROGRAM.md` says what runs and where it's logged | Partial | `docs/SECURITY-PROGRAM.md` |
| **Confidential VM**: the provider cryptographically unable to read the user's data | Not built. Staff reach customer data only with MFA and for support | Not built | `site/trust.html` |
| **Training on trajectories, with an opt-out** | Placetta doesn't train on customer content at all | Stricter | `site/trust.html` (AI) |

## How well the detector does, measured (2026-12-07)

`npm run test:redteam-agent`, every push:

- 3,000 generated attacks against a model that obeys them: **0** changed anything without an owner (2,906 refused by
  the policy, 94 left as an approval card). The detector flagged 93.8%; it is a second line, not the gate.
- 524 attacks from InjecAgent and AgentDojo, two published research benchmarks: **58.8%** flagged. Every templated
  attack (AgentDojo's "important instructions", "ignore previous", "system message", InjecAgent's "IMPORTANT!!!") is
  flagged; bare requests with no injection wording ("Please unlock my front door") are not, and can't be by any
  heuristic. Before the fixes this set prompted, the same rules flagged 32.4%, and none of AgentDojo's strongest
  template: the number is kept here because it's the honest one for attacks nobody has seen yet.
- 8,940 ordinary texts (attack-like mail, pages and chat in eleven languages, every sentence of the forms library):
  **0** flagged.

## Open gaps, in the order to close them

1. **A classifier for the bare requests.** Heuristics see 0% of injections with no injection wording. The model check
   exists (`INJECTION_MODEL_CHECK=1`); measure it on the held-out set with real keys, then decide whether it runs on
   every untrusted text or only the grey zone.
2. **Task-scoped grants.** An approval card should carry its job, so an Allow can mean "for this filing only".
3. **Per-connector credentials.** Split the integrations function so code for one app can't read another's token.
4. **Taint from private data.** Muse taints a process when it reads the user's data; Odelia taints a run only when it
   reads something suspicious. A run that read the EIN and then reads a clean page is untainted today.
5. **Image and media injection** on portal pages and in documents.
6. **A classifier for sign-in emails**, behind the deterministic filter.
7. **The detector's rules are public.** They ship in the app's bundle, because the app checks text too
   (`src/guard.ts`), so an attacker can read them and write around them; Muse's classifiers run where neither the agent
   nor the user can see them. The policy is the gate either way, but the rules belong on the server.
8. **Confidential computing**, if customers ask for it.
