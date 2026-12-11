/** scripts/minify-site.mjs, for vite.config.ts (`tsc -b` reads the build's own config). */
export function minifySite(root: string): { before: number; after: number; kept: number };
