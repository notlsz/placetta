/* Small enough for Odelia's server to carry itself (src/forms/newForm.ts runs in the forms function). */
type Printed = { where: string; page?: number; at?: number[] };
/** An agency PDF's fingerprint: the hash of its box names and of where each sits on its page, the same for every
    business's copy of the same form. An agency that moves a line in a new edition and keeps the boxes' names (f1_5)
    gets a new fingerprint: what the old edition's boxes meant is never taken for the new one's. */
export async function formPrint(spots: Printed[]): Promise<string> {
  const lines = spots.map(s => `${s.where}|${s.page ?? ""}|${(s.at ?? []).map(n => Math.round(n)).join(",")}`);
  const data = new TextEncoder().encode([...new Set(lines)].sort().join("\n"));
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", data))].map(b => b.toString(16).padStart(2, "0")).join("");
}
/** A PDF with no boxes: the file's own hash. An agency's flat form is the same file for everybody who gets it from there. */
export async function filePrint(bytes: Uint8Array): Promise<string> {
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as BufferSource))].map(b => b.toString(16).padStart(2, "0")).join("");
}
