import fullLamps from "./light/full-lamps.webp";
import fullSky from "./light/full-sky.webp";
import bareLamps from "./light/bare-lamps.webp";
import bareSky from "./light/bare-sky.webp";
import tints from "./light/tint.webp";
import about from "./light/light.json";
import type { Inside } from "./gl";

/* The light in the store, worked out once by a light simulator and kept as five small pictures of our own (scripts/
   store-light says how): how bright the lamps and the sky make every corner, with the store finished and with the room
   still bare, and the color of that light. Asked for only when the store comes into view. */
const read = async (own: string): Promise<TexImageSource> => { const i = new Image(); i.decoding = "async"; i.src = own; await i.decode(); return i; };
const PLAIN = { light: [], tint: null, most: [1, 1, 1, 1] };
/** of: what the light has to have been worked out for (kit.ts, mark). */
export async function storeLight(of: string): Promise<Pick<Inside, "light" | "tint" | "most">> {
  // a picture made for another arrangement of the store would light every corner wrong: better plain light than that
  if (about.of !== of) return PLAIN;
  try { const [tint, ...light] = await Promise.all([tints, fullLamps, fullSky, bareLamps, bareSky].map(read)); return { light, tint, most: about.most }; } catch { return PLAIN; }
}
