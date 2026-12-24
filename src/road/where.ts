import type { Store } from "../model";
import { hasStreet, isPlace, madeUp, type Place } from "./place";
import { seedOf } from "./mesh";

/* The place a store's street is drawn from. A sample store's ships with the app; a customer's is read once by the server
   from the open map (supabase/functions/street) and kept there, so the browser never asks a map service anything. With
   no address yet, or one the map doesn't know, the street is a made-up one and says so. */
const SAMPLES: Record<string, () => Promise<{ default: unknown }>> = { flushing: () => import("./samples/flushing.json"), sanjose: () => import("./samples/san-jose.json") };
const kept = new Map<string, Promise<Place>>();

export function placeOf(store: Pick<Store, "id" | "address">, ask?: (address: string) => Promise<unknown>): Promise<Place> {
  const a = (store.address ?? "").trim(), key = `${store.id}|${a}`, had = kept.get(key); if (had) return had;
  const none = () => madeUp(seedOf(store.id)), sample = /\((sample|示例)\)/.test(a) ? SAMPLES[store.id] : undefined;
  const got = (sample ? sample().then(m => m.default as Place) : ask && a && hasStreet(a) ? ask(a).then(p => (isPlace(p) ? p : none())) : Promise.resolve(none())).catch(none); kept.set(key, got); return got;
}
