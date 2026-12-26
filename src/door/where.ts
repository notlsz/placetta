import { countryOf } from "../geo/relevant";
import type { Store, Workspace } from "../model";

/* Where the sign works: stores in the United States. Every step in it is an American agency's, and it says 911. A store
   in another country is never offered it; one whose country can't be told from its address is taken as American, which is
   where nearly all of ours are, and the address is on the screen to see. */
export const inUs = (address: string): boolean => { const c = countryOf(address); return c === null || c === "US"; };
const at = (ws: Workspace): { address: string; s?: Store }[] => (ws.stores?.length ? ws.stores.map(s => ({ address: s.address, s })) : ws.locations.slice(0, 1).map(l => ({ address: `${l.name.en}, ${l.county?.en ?? ""}` })));
/** Whether this business has a place the sign is for. */
export const doorHere = (ws: Workspace): boolean => { const l = at(ws); return !l.length || l.some(x => inUs(x.address)); };
/** A store that is open, in the United States, with no sign printed yet: what Home offers when nothing else waits. */
export const signDue = (ws: Workspace): boolean => at(ws).some(x => inUs(x.address) && (x.s ? x.s.stage === "open" && !x.s.door?.printed : !ws.door?.printed && ws.apps.some(a => a.status === "approved")));
