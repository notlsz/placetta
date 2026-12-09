/* A run that needs a model key and has none (the live evaluation, the prompt optimizer) says so where a CI run is read,
   not only in its log: the summary and a warning on the run. The skipped evaluation passed as a green check on every
   pull request while no live run had ever happened (docs/LESSONS.md, 2026-12-09). */
import { writeFileSync } from "node:fs";

export function skipped(what: string, said: string, env: Record<string, string | undefined> = process.env) {
  console.log(said);
  const add = "Add one model key as a repository secret (Settings, Secrets and variables, Actions: ANTHROPIC_API_KEY, or GEMINI_API_KEY with the variable GEMINI_PAID set to 1) and it runs.";
  if (env.GITHUB_ACTIONS === "true") console.log(`::warning title=${what} skipped::${said} ${add}`);
  if (env.GITHUB_STEP_SUMMARY) writeFileSync(env.GITHUB_STEP_SUMMARY, `## ${what}: skipped\n\n${said} Odelia was not run on a real model. ${add}\n`, { flag: "a" });
}
