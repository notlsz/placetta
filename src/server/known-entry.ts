/* What every start of the server's copy would work out again from the same lists, worked out once by its build
   (scripts/build-agent.mjs writes the answers in): the countries' names in three languages, and which towns' names hold
   another place's. Never shipped itself. */
import { countryNames } from "../geo/allCountries";
import { townsHeld } from "../forms/world";

export const known = (): Record<string, string> => { const t = townsHeld(); return { __COUNTRY_NAMES__: countryNames(), __TOWNS_INSIDE__: t.inside, __TOWNS_HOLDING__: t.holding }; };
