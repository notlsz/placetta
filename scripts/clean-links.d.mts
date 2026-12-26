/** scripts/clean-links.mjs, for vite.config.ts (`tsc -b` reads the build's own config). */
export function cleanLinks(root: string, config?: unknown): { changed: number; pages: number };
