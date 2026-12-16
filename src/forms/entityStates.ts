// Every state's company formation and foreign qualification rows, in the order they were always read: the priority
// states (entity-data.ts), the rest alphabetically to Kansas (entity-data-2.ts), Kentucky onward (entity-data-3.ts).
// Joined here, not inside the tables, so each table imports nothing at run time and the server build packs it as data
// (scripts/build-agent.mjs, MUST_PACK): a table that imported the next one was built as code.
import type { StateData } from "./entities";
import { FIRST_STATES } from "./entity-data";
import { MORE_STATES } from "./entity-data-2";
import { LATER_STATES } from "./entity-data-3";

export const ENTITY_STATES: StateData[] = [...FIRST_STATES, ...MORE_STATES, ...LATER_STATES];
