/** zlib's packing as the runtime has it, where there is one that answers at once: null in a browser. Odelia's server copy
 *  gets the real one, written in at build time (scripts/build-agent.mjs, "native-zip"). */
export const nativeDeflate: ((b: Uint8Array) => Uint8Array) | null = null;
