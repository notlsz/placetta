// Hong Kong and Macau (Macau's ids start mac-: Missouri's are mo-): every licence, permit, registration and recurring government filing a shop or restaurant
// business meets there, each quoted from the government's own page (Dec 3, 2026, the founder's ask: "for hk and macau
// make it work for every license/permit/gov filing and agency"). Read 2026-12-03 and checked with curl
// (scripts/eval/proof-read.py): every quote was found word for word on its page that day. The Travel Industry
// Authority's pages build their text in script, so they were rendered in a headless browser (BROWSER_SEEN there). The
// Trade and Industry Department's own site walls off automated readers: its strategic commodities licence is quoted
// from Customs' page; its textiles, origin and rice registrations, the Insurance Authority's licences (Cloudflare) and
// Macau's work-accident insurance (the law's page didn't answer) were left out rather than stated.
//
// Second pass the same day, for every agency a business meets: EMSD, EPD, FSD, the Labour Department, the Pharmacy and
// Poisons Board, the Chinese Medicine Council, the Department of Health, SWD, EDB, AFCD, the Estate Agents Authority,
// the Travel Industry Authority, the Communications Authority, Transport, Marine, Police, Customs and the Office of the
// Licensing Authority in Hong Kong; IAM, DSEDT, DST, DSF, ISAF, SSM, AMCM, Customs, DSAL, CPSP, DSEDJ, IAS, CB, DSPDP,
// CTT, DSSCU, DSPA and the registry in Macau (many Macau services are published only in Chinese: their quotes carry an
// English translation). A filing a change sets off (a new director, a move, a branch, closing) is `reference` too:
// Odelia takes it as a job when it happens.
//
// What a plan gets: the filings every such business makes (company, business registration, tax returns, employer
// filings) and the ones its facts call for (food, alcohol, imports, signage, a fit-out, outdoor seating). The licences
// for one kind of business only (a bakery, a siu mei shop, a restricted food permit, a karaoke permit, a pharmacy) are
// `reference`: in the library, the answers and the guides, and Odelia can take each one as a job, but no plan lists
// them unasked. Macau's company registration, business tax (Form M/1) and food and beverage licence are in
// src/forms/macau.ts; Macau's code is MAC there and here, since MO is Missouri's.
// The entries are data (src/forms/hkmo.json, one per line), as the states' are: the agent's server copy carries JSON
// gzipped (scripts/build-agent.mjs), which keeps it under its size budget.
import type { OfficialForm } from "./registry";
import { E, type EuEntry } from "./europe";
import ENTRIES from "./hkmo.json";

export const READ_HKMO = "2026-12-03";
const H = (o: EuEntry): OfficialForm => { const f = E(o); if (f.proof) f.proof.checked = READ_HKMO; return f; };

export const HKMO_FORMS: OfficialForm[] = (ENTRIES as unknown as EuEntry[]).map(H);
