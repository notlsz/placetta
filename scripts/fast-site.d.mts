/** scripts/fast-site.mjs, for vite.config.ts (`tsc -b` reads the build's own config). */
export function fastSite(root: string): { pages: number; inlined: number; split: number; first: number };
