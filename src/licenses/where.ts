/* Which files hold a place's licenses (pages.ts): small enough for a page that may never open one. */
const AU: [string, RegExp][] = [["NSW", /new south wales|\bnsw\b|sydney|newcastle|wollongong|byron/i], ["VIC", /victoria|\bvic\b|melbourne|geelong|ballarat|bendigo/i], ["QLD", /queensland|\bqld\b|brisbane|gold coast|cairns|townsville|sunshine coast/i],
  ["WA", /western australia|\bwa\b|perth|fremantle|bunbury/i], ["SA", /south australia|\bsa\b|adelaide/i], ["TAS", /tasmania|\btas\b|hobart|launceston/i], ["ACT", /australian capital|\bact\b|canberra/i], ["NT", /northern territory|\bnt\b|darwin|alice springs/i]];
const CA: [string, RegExp][] = [["ON", /ontario|\bon\b|toronto|ottawa|mississauga|hamilton|brampton|markham/i], ["BC", /british columbia|\bbc\b|vancouver|victoria|surrey|burnaby|richmond/i], ["AB", /alberta|\bab\b|calgary|edmonton/i], ["QC", /qu[eé]bec|\bqc\b|montr[eé]al|laval|gatineau/i],
  ["MB", /manitoba|\bmb\b|winnipeg/i], ["SK", /saskatchewan|\bsk\b|saskatoon|regina/i], ["NS", /nova scotia|\bns\b|halifax/i], ["NB", /new brunswick|\bnb\b|moncton|fredericton/i]];
/** The files that hold a place's licenses: the state's (or province's), and the whole country's. `have` says which exist. */
export function shardsFor(country: string | undefined, state: string | undefined, place: string, have: readonly string[]): string[] {
  const c = country ?? "US", sub = c === "US" ? state : c === "AU" ? AU.find(([, re]) => re.test(place))?.[0] : c === "CA" ? CA.find(([, re]) => re.test(place))?.[0] : undefined;
  const all = have.filter(s => s === c || s.startsWith(c + "-"));
  // no state said in a country kept by state: its national file, and nobody else's
  return sub ? [`${c}-${sub}`, c].filter(s => all.includes(s)) : all.includes(c) ? [c] : [];
}
