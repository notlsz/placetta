/* The workspace's own stores as Run has them. The page and Odelia both build them here, so the two can't say different numbers. */
import { inUs } from "../door/where";
import { countryNamed } from "../geo/allCountries";
import type { Workspace } from "../model";
import { type Kept, ownChain, type Setup, type Skies } from "./own";
import type { Chain } from "./sample";

const isoOf = (a: string): string | undefined => (inUs(a) ? "us" : countryNamed(a)?.code.toLowerCase());
export const chainOf = (ws: Pick<Workspace, "stores" | "run" | "meta" | "business">, rows: Kept[], sky: Record<string, Skies | null>, today: string, name = ws.business.en): Chain => ownChain({ name, what: `${ws.meta?.what ?? ""} ${name}`, stores: (ws.stores ?? []).map(s => ({ id: s.id, name: s.name, iso: isoOf(s.address) })), rows, setup: (ws.run ?? {}) as Setup, today, sky });
