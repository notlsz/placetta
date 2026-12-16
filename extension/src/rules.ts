// The bundle the side panel loads as rules.js (npm run extension:build): Saudade's planner and the rules it shares with
// the cloud filer and the server, compiled from the same files so the three never drift apart.
import { boxKey, cleanPayload, commandOf, commitButton, namesAgree, nextButton, planPage, readMap, recipeOf, secretBox } from "./plan.ts";
(globalThis as unknown as { Saudade: unknown }).Saudade = { boxKey, cleanPayload, commandOf, commitButton, namesAgree, nextButton, planPage, readMap, recipeOf, secretBox };
