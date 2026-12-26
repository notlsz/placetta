/* Every bug fixed in the git history whose rule can be checked on generated inputs, as a property: the rule the fix
   made, checked on many inputs instead of the one that broke (the agent's tools run with a scripted model and no
   network). scripts/lessons-properties.ts does the same for the production lessons in docs/LESSONS.md; this file
   covers the rest of the history, commit by commit.

   npm run test:fixes               every property, three times: UTC, New York and Shanghai clocks
   PROP_SEED=7 PROP_N=5000 ...      another seed, more cases

   docs/FIXES-TESTS.md lists every fixed bug the history holds (one row each), the property here that holds it, the
   lesson property that already did, or why no property can. Each property here failed on its fix's parent commit,
   unless that row says why the check wasn't possible. A failure prints the property, the seed, the case number and
   the input, so it replays exactly. */
import "./fixes/s00";
import "./fixes/s01";
import "./fixes/s02";
import "./fixes/s03";
import "./fixes/s04";
import "./fixes/s05";
import "./fixes/s06";
import "./fixes/s07";
import "./fixes/s08";
import "./fixes/s09";
import "./fixes/s10";
import { report } from "./fixes/prop";

report("test:fixes");
