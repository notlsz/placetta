// On its own, so the app can tell a status page from its address without loading what the page shows (src/trust.ts).
/** The token in this page's address, if it's a status page; "sample" opens the sample workspace's page. */
export function tokenFromPath(path: string): string | null {
  // a sample link carries its own choices after a dot (src/sampleTrust.ts)
  const m = /\/trust\/([0-9a-f]{48}|sample(?:-[a-z0-9-]{1,40})?(?:\.[A-Za-z0-9_-]{1,400})?)\/?$/.exec(path);
  return m ? m[1] : null;
}
