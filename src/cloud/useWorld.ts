/* What the government of the place being typed says today (src/world/facts.ts), asked for once a country while the plan
   is on screen. The number changes when the answer has arrived, so the plan that reads it is drawn again with it. The
   place is only ever turned into its country's code: nothing typed is sent. */
import { useEffect, useState } from "react";
import * as api from "./api";
import { worldPlaces } from "../forms/world";
import { knowsWorld, learnWorld, worldCode } from "../world/facts";

const asked = new Set<string>();
export function useWorld(place: string): number {
  const cc = worldCode(place.trim() ? worldPlaces(place).country?.code : undefined), [n, set] = useState(0);
  useEffect(() => {
    if (!cc || api.PREVIEW || knowsWorld(cc) || asked.has(cc)) return;
    let live = true; asked.add(cc);
    api.worldFacts(cc).then(rows => { learnWorld(cc, rows); if (live) set(x => x + 1); }, () => { asked.delete(cc); });   // no answer: the facts that came with the app stand
    return () => { live = false; };
  }, [cc]);
  return n;
}
