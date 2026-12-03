// Hong Kong and Macau, the employer's steps (2026-12-03). The registry had a company, a business registration and a
// food licence for each, and nothing for the day the first employee starts: docs/COVERAGE.md listed Hong Kong's
// "employer registration (missing)" and src/forms/macau.ts says of Macau's "Not read, so not here".
// Each sentence below was read on 2026-12-03 with curl on the page named and matched by scripts/eval/proof-read.py:
// the MPF Schemes Authority's page for employers, the Labour Department's guide to the Employees' Compensation
// Ordinance, and the Social Security Fund's page on contributions.
//
// Not read, so not here: Hong Kong's signboard and building works steps, its liquor licence, and what Macau's Lands
// and Urban Construction Bureau asks before a fit-out. A plan names what is here and nothing more.
import type { OfficialForm } from "./registry";
import { E, type EuEntry } from "./europe";

export const READ_HKMO = "2026-12-03";
const H = (o: EuEntry): OfficialForm => { const f = E(o); if (f.proof) f.proof.checked = READ_HKMO; return f; };

const HK_MPF = "https://www.mpfa.org.hk/en/mpf-system/enrolment-and-termination/employers-enrolment-for-employees";
const HK_EC = "https://www.labour.gov.hk/eng/public/ecd/pco360.pdf";
const MAC_FSS = "https://www.fss.gov.mo/en/social/social-contribut";

export const HKMO_FORMS: OfficialForm[] = [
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
