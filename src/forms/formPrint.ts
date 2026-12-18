/* Small enough for Odelia's server to carry itself (src/forms/newForm.ts runs in the forms function). */
/** An agency PDF's fingerprint: the hash of its box names, the same for every business's copy of the same form. */
export async function formPrint(names: string[]): Promise<string> {
  const data = new TextEncoder().encode([...new Set(names)].sort().join("\n"));
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))].map(b => b.toString(16).padStart(2, "0")).join("");
}
