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
// for one kind of business only (a bakery, a siu mei shop, a restricted food permit, a karaoke permit) are
// `reference`: in the library, the answers and the guides, and Odelia can take each one as a job, but no plan lists
// them unasked. A licensed trade's licence (a pharmacy, a clinic, a massage establishment, a hotel, a travel agent, an
// estate agency, an employment agency, a child care centre, a care home, a pawnbroker, a security company) is asked for
// by the trade's need instead, which its line sets (src/forms/trades.ts, Dec 9, 2026: no plan listed them). Macau's company registration, business tax (Form M/1) and food and beverage licence are in
// src/forms/macau.ts; Macau's code is MAC there and here, since MO is Missouri's.
// The entries are data (src/forms/hkmo.json, one per line), as the states' are: the agent's server copy carries JSON
// gzipped (scripts/build-agent.mjs), which keeps it under its size budget.
import type { OfficialForm } from "./registry";
import { E, type EuEntry } from "./euEntry";
import ENTRIES from "./hkmo.json";

export const READ_HKMO = "2026-12-03";
const H = (o: EuEntry): OfficialForm => { const f = E(o); if (f.proof) f.proof.checked = READ_HKMO; return f; };

// The employer's first steps (MPF enrolment, employees' compensation insurance, Macau's Social Security Fund
// registration), written on main the same day; this branch's own copies of the three were dropped in their favour.
// Their sentences were read on 2026-12-03 with curl and matched by scripts/eval/proof-read.py.
const HK_MPF = "https://www.mpfa.org.hk/en/mpf-system/enrolment-and-termination/employers-enrolment-for-employees";
const HK_EC = "https://www.labour.gov.hk/eng/public/ecd/pco360.pdf";
const MAC_FSS = "https://www.fss.gov.mo/en/social/social-contribut";

const EMPLOYER: OfficialForm[] = [
  H({ id: "hk-mpf-enrol", where: "HK", level: "federal", needs: { employees: true }, method: "online", order: 40, cur: "HKD",
    form: "Enrolment of employees in an MPF scheme (employer)", title: ["MPF enrolment for employees (employer)", "为雇员登记参加强积金计划（雇主）"],
    agency: ["Mandatory Provident Fund Schemes Authority (MPFA)", "强制性公积金计划管理局（积金局）"],
    how: ["The employer picks an MPF scheme and enrols each full-time and part-time employee aged 18 to 64 who has worked 60 days or more, within the first 60 days of employment.", "雇主选定强积金计划，为每名年满 18 至 64 岁、受雇满 60 日的全职及兼职雇员，在受雇首 60 日内办理登记。"],
    url: HK_MPF, plain: ["Every employer does this for its staff; it is separate from the business registration.", "每个雇主都要为雇员办理；与商业登记是两回事。"],
    proof: [HK_MPF, "employers are required to enrol both their full-time and part-time employees"] }),
  H({ id: "hk-ec-insurance", where: "HK", level: "federal", needs: { employees: true }, method: "in_person", order: 41, cur: "HKD",
    form: "Employees' compensation insurance policy (employer)", title: ["Employees' compensation insurance (employer)", "雇员补偿保险（雇主）"],
    agency: ["Labour Department, Hong Kong SAR (Employees' Compensation Ordinance)", "香港特别行政区劳工处（《雇员补偿条例》）"],
    how: ["Before anyone starts work the employer takes out an employees' compensation policy with an insurer, covering every employee, full-time or part-time.", "任何雇员开始工作前，雇主须向保险公司投保雇员补偿保险，涵盖所有全职及兼职雇员。"],
    url: HK_EC, plain: ["Bought from an insurer, not filed with the government; an inspector can ask to see the policy.", "向保险公司购买，无须向政府递交；劳工督察可要求查阅保单。"],
    proof: [HK_EC, "unless there is in force a policy of insurance to cover his liabilities"] }),
  H({ id: "mac-fss-employer", where: "MAC", level: "federal", needs: { employees: true }, method: "in_person", order: 40, cur: "MOP",
    form: "Employer registration with the Social Security Fund", title: ["Employer registration with the Social Security Fund", "社会保障基金雇主登录"],
    agency: ["Social Security Fund (FSS), Macao SAR", "澳门特别行政区社会保障基金"],
    how: ["An employer registers with the Social Security Fund in the contribution month after its first employment relationship begins.", "雇主须在首次建立劳动关系后的下一个供款月份内，向社会保障基金办理雇主登录。"],
    url: MAC_FSS, plain: ["Done once, when the first employee is hired; contributions follow from it.", "聘用首名雇员时办理一次，其后据此供款。"],
    proof: [MAC_FSS, "All employers who establish an employment relationship with another person must register"] }),
];

export const HKMO_FORMS: OfficialForm[] = [...EMPLOYER, ...(ENTRIES as unknown as EuEntry[]).map(H)];
