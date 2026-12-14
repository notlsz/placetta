import { BY_HAND } from "../guard";
import type { Application, Field } from "../model";

/* What goes on an agency's form, and its fingerprint, with nothing of the fill itself (no PDFs, no form maps): the
   server's sweeps (src/sentinel.ts in supabase/functions/_shared/opening.js) compare a filled copy with its answers
   without bundling the forms. ./fill.ts and ./versions.ts re-export these. */

const MASKED = /[•●*]{2,}/;
/** The answers by line id, as the fill reads them (nothing written by hand, nothing masked). */
export const valuesOf = (fields: Field[]) => Object.fromEntries(fields.filter(f => f.value && !BY_HAND.test(f.value.trim()) && !MASKED.test(f.value)).map(f => [f.id, f.value]));
/** What goes on the form: the answers by line id, as the fill reads them (nothing written by hand, nothing masked). */
export const answersOf = (a: Pick<Application, "fields">) => valuesOf(a.fields);
/** A short fingerprint of a set of answers: two copies filled from the same answers share it. */
export function hashOf(answers: Record<string, string>): string {
  const s = JSON.stringify(Object.keys(answers).sort().map(k => [k, answers[k].trim()]));
  let h1 = 0x811c9dc5, h2 = 0x9747b28c;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0; h2 = (h2 ^ (h2 >>> 15)) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}
export const answersHash = (a: Pick<Application, "fields">) => hashOf(answersOf(a));
