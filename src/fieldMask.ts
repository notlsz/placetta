// What the filing card shows of an answer: the whole of it, unless its question names a secret (an SSN, an EIN, an
// account, a card, a password), and then its last four. Held by test:lessons ("filing card: an answer is hidden only
// when its question names a secret").
// "ein", never "e?in": that also read the word "in", so "Do you have employees working in California?" showed "••••"
const SECRET = /\b(ssn|social security|itin|ein|fein|tax ?id|tin|account|routing|card|password|license (no|number))\b/i;
/** Numbers that identify a person or an account show only their last four, wherever this view shows them. */
export function masked(label: string, value: string): string {
  if (!SECRET.test(label) || value.includes("•")) return value;
  const d = value.replace(/\D/g, "");
  return d.length >= 4 ? "•••" + d.slice(-4) : "••••";
}
