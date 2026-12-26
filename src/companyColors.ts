/** One solid color per company, the business's own first: each other company takes the next color in the order it
 *  first appears, so no two companies on one map share a color until there are more than eight. */
export const COMPANY_COLORS = ["#6A9BCC", "#D97757", "#8A9A5B", "#C9A15B", "#9A6B8E", "#5B8F8A", "#B5785A", "#7A8494"];
export function companyColors(own: string, others: string[]): Map<string, string> {
  const out = new Map<string, string>([[own, COMPANY_COLORS[0]]]);
  for (const name of others) if (!out.has(name)) out.set(name, COMPANY_COLORS[1 + ((out.size - 1) % (COMPANY_COLORS.length - 1))]);
  return out;
}
