/* Which answer goes on which line of which form (facts.ts has the answers). Read against each form's own printed words, one
   line at a time, on 2026-12-25; `npm run test:once` fills every form and holds each line to the choices the form prints,
   to a box on its PDF, and to what the product itself writes there (src/plan/prefill.ts).
   A line that isn't here is the form's own question, or what the product already settles from the kind of business.
   What the law asks somebody to swear to ("Does the applicant owe DC $100 or more?") is never answered for them. */
import { all, Facts, HAND, LATER, PRO, usual, type Answers, type Ask, type Kind, type Line, type Place } from "./facts.ts";
import { yearNeeded } from "./year.ts";

type Say = (f: Facts) => Line;
const is = (v: string): Say => () => v, may = (v: string): Say => () => usual(v);

/* the answers, by the short names used below */
const co: Say = (f) => f.co, brand: Say = (f) => f.brand, dba: Say = (f) => f.dba, who: Say = (f) => f.who, title: Say = (f) => f.title, signs: Say = (f) => f.signs, lives: Say = (f) => f.lives, share: Say = (f) => f.share;
const at: Say = (f) => f.at, street: Say = (f) => f.street, cityLine: Say = (f) => f.cityLine, unit: Say = (f) => f.unit, zip: Say = (f) => f.zip, county: Say = (f) => f.county, phone: Say = (f) => f.phone, email: Say = (f) => f.email;
const open: Say = (f) => f.open, sqft: Say = (f) => f.sqft, seats: Say = (f) => f.seats, week: Say = (f) => f.daysHours, people: Say = (f) => f.people, pay: Say = (f) => f.pay, what: Say = (f) => f.what, today: Say = (f) => f.today;
const agent: Say = (f) => f.agent, agentAt: Say = (f) => f.agentAt, since: Say = (f) => f.since, incState: Say = (f) => f.incState, incSt: Say = (f) => f.incSt, entity: Say = (f) => f.entity;
const ein: Say = () => LATER.ein, tax: Say = () => LATER.tax, hand: Say = () => HAND, pro: Say = () => PRO, no: Say = () => null, own: Say = () => undefined, None = is("None"), Same = is("Same");
const two: Say = (f) => f.nth(2), three: Say = (f) => f.nth(3), four: Say = (f) => f.nth(4);
/** About whoever had the business before: nobody, unless they're buying it. */
const before: Say = (f) => f.room(null, null, undefined);
/** What only a remodel is asked. */
const remodel: Say = (f) => f.room(null, undefined, undefined);
const hired: Say = (f) => f.staff("Yes", "No"), bought: Say = (f) => f.room("No", "No", "Yes");
const by = (llc: Line, corp: Line, sole: Line, part: Line): Say => (f) => f.by(llc, corp, sole, part);
const room = (fresh: Line, was: Line, buy: Line): Say => (f) => f.room(fresh, was, buy);
const run = (owners: Line, manager: Line): Say => (f) => f.run(owners, manager);
/** An LLC by its owners, as the IRS takes one that hasn't chosen otherwise: one is disregarded, more are a partnership. */
const taxed = (one: Line, more: Line, corp: Line, sole: Line, part: Line): Say => (f) => (f.llc ? f.own(one, more) : f.by(null, corp, sole, part));
/** Not somebody's home: a place customers walk into. */
const walkIn: Say = (f) => (f.shop && !f.is("food-truck") ? "No" : undefined);
const sells: Say = (f) => f.kind.sells || undefined;
const goods: Say = (f) => (f.shop ? "Yes" : undefined), foods: Say = (f) => (f.kind.food ? "Yes" : "No");
/** Joined answers: the line waits until each is there. */
const and = (...s: Say[]): Say => (f) => all(s.map((x) => x(f))), rows = (...s: Say[]): Say => (f) => all(s.map((x) => x(f)), "\n"), semi = (...s: Say[]): Say => (f) => all(s.map((x) => x(f)), "; ");
/** One time when they're open every day; else a line for each day, Monday first, with the days they're closed. */
const week7 = (s: Say): Say => (f) => { const t = s(f); return !t || f.daily ? t : [1, 2, 3, 4, 5, 6, 0].map((d) => (f.on(d) ? t : "Closed")).join("\n"); };
/** "10 AM - 9 PM": where a form reads a colon as the end of the opening time. A half hour is left for them to write. */
const short = (h: string): Line => (/:(?!00)/.test(h) ? undefined : h.replace(/:00/g, ""));
/** Only with one owner; with more, each of them is that form's question. */
const alone = (s: Say): Say => (f) => { const o = f.own(true, false); return o === "" ? "" : o ? s(f) : undefined; };
const shopsOnly = (s: Say): Say => (f) => (f.shop ? s(f) : undefined);
/** Seven days, Sunday first. */
const each = (by: string): Say => (f) => (f.hours ? [0, 1, 2, 3, 4, 5, 6].map((d) => f.day(d)).join(by) : ""), day = (n: number): Say => (f) => f.day(n);
const quarter: Say = (f) => { const p = f.pay; if (!p) return p; const m = +p.slice(0, 2); return usual(`${p.slice(6)} Q${Math.ceil(m / 3)}`); };
const size = (steps: [number, string][]): Say => (f) => (!f.sqft ? "" : f.feet < 25 ? undefined : steps.find(([n]) => f.feet <= n)?.[1]);

const NV_TAX: Record<string, Say> = {
  purpose: room("New Business", "New Business", "Change in Ownership/Entity/Officers"), entity_type: by("Limited Liability Company", "Corporation", "Sole Proprietor", "Partnership"), nv_business_id: entity, fein: ein, incorporated: and(incState, since), entity_name: co, dba: brand, entity_address: at, entity_phone: phone, email,
  location: at, location_phone: phone, fax: no, mailing: at, records: at, owner1: (f) => f.lastFirst, owner1_percent: share, owner1_dob: hand, owner1_title: title, owner1_address: lives, owner1_phone: phone, owner2: two, owner2_percent: two, owner2_dob: two, owner2_title: two, owner2_address: two, owner2_phone: two,
  started: open, location_opened: open, employees: people, ui_number: no, activities: (f) => (f.shop && !f.kind.prepares ? "Retail Sales - New" : undefined), language: may("English"), locations: may("1"), tangible: goods, signer: signs,
};
const SNHD: Record<string, Say> = {
  application_type: room("New Permit", "New Permit", "Change of Permit Holder"), ownership: by("LLC", "Corporation", "Sole Proprietorship", "Partnership"), open_operating: room("No", "No", undefined), owner_name: who, entity_name: (f) => (f.sole ? null : f.co), owner_mailing: at, owner_suite: unit, owner_phone: phone, owner_alt_phone: no, owner_email: email, plan_contact: and(who, phone, email),
  dba: brand, business_address: at, business_suite: unit, apn: no, business_phone: phone, business_email: email, mail_to: may("Business Address"), opening_date: open, hours: week, permit_type: (f) => (f.kind.prepares ? "Food / Drink" : undefined), signer: signs, total_sq_ft: sqft, seats_inside: seats,
  grease_interceptor: pro, floor_materials: pro, wall_materials: pro, ceiling_materials: pro, backflow_mop: pro, backflow_hose: pro, backflow_soda: pro, water_heater_capacity: pro, water_heater_type: pro, water_heater_recovery: pro, grease_present: pro, food_area_size: pro, staff_restrooms: pro, customer_restrooms: pro,
};

export const LINES: Record<string, Record<string, Say>> = {
  "irs-ss4": {
    l1: co, l2: (f) => { const d = f.dba; return d === null ? "N/A" : d; }, l4a: street, l4b: cityLine, l5a: is("N/A"), l5b: is("N/A"), l6: and(county, (f) => f.st), l7a: who, l7b: (f) => (f.get("abroad") === "yes" ? usual("Foreign") : HAND), l8a: by("Yes", "No", "No", "No"), l8b: (f) => (f.llc ? f.count : "N/A"), l8c: (f) => (f.llc ? "Yes" : "N/A"),
    // the IRS's instructions for the form (Rev. December 2026): one owner is a disregarded entity unless it chose otherwise, two or more a partnership (src/plain.ts, follows)
    l9a: (f) => (f.llc ? f.own(f.get("abroad") === "yes" ? "Other: Foreign-owned U.S. disregarded entity" : f.get("abroad") === "no" ? "Other: Disregarded entity" : "", "Partnership") : f.by(null, "Corporation (form 1120)", "Sole proprietor", "Partnership")),
    l9b: (f) => (f.sole ? "N/A" : f.incState), l11: open, l12: (f) => f.year, l13: people, l15: (f) => (f.people && f.none ? "N/A" : f.pay), l18: (f) => (f.made || f.sole ? undefined : "No"), sign: signs, phone,
  },
  "cbp-5106": {
    c1a: co, c1b: is("IRS Employer Identification Number (EIN)"), c1bn: ein, c1d: dba, c1g: by("LLC", "Corporation", "Sole Proprietorship", "Partnership"), c2a1: (f) => (f.street.length > 32 ? undefined : f.street), c2acity: (f) => f.street && f.city, c2ast: (f) => f.street && f.st, c2azip: zip, c2aiso: (f) => f.street && "US",
    c2atype: (f) => (f.shop ? "Retail Location" : f.is("warehouse-3pl") ? "Warehouse" : undefined), c2c: phone, c2e: email, c2f: own, c3e: (f) => { const s = f.since; return s && /\d{4}$/.test(s) ? s.slice(-4) : s; }, c3jpos: title, c3jlast: (f) => (f.last.length > 25 ? undefined : f.last), c3jfirst: (f) => (f.first.length > 25 ? undefined : f.first), c3jphone: phone, c3jmail: email,
  },
  "ca-llc-1": {
    contact: who, contact_phone: phone, contact_email: email, entity_name: co, designated_office_ca: at, initial_mailing_address: Same, agent_for_service: (f) => (f.firm ? all([f.agent && `Corporation: ${f.agent}`]) : f.agent), agent_address: (f) => (f.firm ? "None" : f.agentAt),
    management_structure: run("All LLC Member(s)", "One Manager"), organizer: who,
  },
  "ca-llc-12": {
    contact: who, contact_phone: phone, contact_email: email, name: co, entity_number: entity, jurisdiction: (f) => (f.local ? "None" : f.incState), principal: at, mailing: None, ca_office: None, manager: alone((f) => f.run(f.who, undefined)), manager_address: alone((f) => f.run(f.at, undefined)),
    agent, agent_address: (f) => (f.firm ? "None" : f.agentAt), ceo: may("None"), ceo_address: may("None"), email, signer: who, signer_title: title,
  },
  "ca-edd-de1": {
    request_type: is("Register for a New Employer Account Number"), employer_type: is("COMMERCIAL"), taxpayer_type: by("Limited Liability Company (LLC)", "Corporation", "Individual Owner", "General Partnership"), first_payroll_date: pay, e1_individual_family: (f) => (f.sole ? undefined : null), e2_coowner_children: no, e3_partnership_parents: (f) => (f.part ? undefined : null), employees_in_ca: hired,
    // the Social Security number beside the name is written by hand
    owner_info: (f) => (f.sole ? f.signs : null), officer_member_info: (f) => (f.sole ? null : alone(signs)(f)), legal_name: co, dba, fein: ein, ownership_began: (f) => (f.sole ? f.open : f.since), state_of_incorporation: incState, sos_entity_number: entity,
    physical_location: rows(at, phone), mailing_address: is("Same as above"), email, products_services: what, contact_person: and(who, phone, email, title), declarant: and(who, title, phone),
  },
  "ca-ftb-3522": { llc_name: co, sos_file_number: entity, dba, fein: ein, address: at, city: (f) => f.street && f.city, state: (f) => f.street && f.st, zip, telephone: phone, amount: is("800") },
  "tx-205": {
    name: co, agent, agent_address: agentAt, management: run("Managed by members", "Has managers"), governing_persons: alone((f) => f.run(all([f.who, f.at]) as string, undefined)), mailing: at, organizer: and(who, at), effectiveness: is("When filed"),
  },
  "tx-503": { assumed_name: brand, legal_name: co, entity_type: by("Limited Liability Company", "For-profit Corporation", undefined, undefined), file_number: entity, jurisdiction: incState, principal_office: at, duration: may("10 years"), counties: may("All counties") },
  "tx-ap201": {
    org_type: by("Limited Liability Company", undefined, null, "General Partnership"), legal_name: co, fein: ein, tx_taxpayer_number: (f) => (f.made ? undefined : null), tx_vendor_number: (f) => (f.made ? undefined : null), formation: and(incState, since), home_file_number: entity, tx_sos_number: (f) => (f.local ? null : undefined), merger: (f) => (f.corp ? undefined : null),
    officer1: who, officer1_position: (f) => f.by(f.run("Managing Member", undefined), "Officer/Director", null, "General Partner"), officer1_phone: phone, officer1_address: lives, officer1_ein: no, officer1_percent: share, officer2: two, officer2_position: two, officer2_phone: two, officer2_address: two, officer2_ein: two, officer2_percent: two, officer2_county: two,
    sole_proprietor: (f) => (f.sole ? f.who : null), mailing: at, mailing_county: county, phone, fax: no, mobile: phone, records_contact: who, records_email: email, records_phone: phone, alt_contact: no, alt_email: no, alt_phone: no, dba: brand, location: at, location_phone: phone, directions: no, location_county: county,
    home_based: walkIn, other_locations: may("No"), agents: may("No"), sells_tangible: goods, temporary: may("No"), franchisee: may("No"), related_seller: may("No"), related_promoter: may("No"), marketplace: may("No"), health_spa: may("No"), fireworks: may("No"), diesel: may("No"), prepaid_wireless: may("No"), interest_earned: may("No"), start_date: open, all_year: may("Yes"), activity: what,
    prev_dba: before, prev_legal_name: before, prev_address: before, purchased_items: before, purchase_price: before, purchase_date: before, signer1: signs, signer1_license: hand, signer2: two, signer2_license: two, signer2_adult: two, signer3: three, signer3_license: three, signer3_adult: three,
  },
  "lac-plan-check": {
    request_date: today, contact: who, contact_title: title, contact_phone: phone, contact_email: email, site: and(brand, at), facility_phone: phone, facility_email: email, owner: co, owner_phone: phone, owner_address: at, owner_email: email, scope: room("Review of NEW construction plans for a food facility", undefined, "Existing food facility, new owner"), php_number: remodel, remodel_operation: remodel, remodel_scope: remodel,
    square_footage: (f) => (!f.serves && !f.is("grocery-store") ? undefined : f.room((f.serves ? size([[500, "Restaurant/Caterer - NEW: 500 Sq. Ft. or less - $1,044.00"], [1999, "Restaurant/Caterer - NEW: 501 - 1,999 Sq. Ft. - $1,530.00"], [3999, "Restaurant/Caterer - NEW: 2,000 - 3,999 Sq. Ft. - $1,865.00"], [9999, "Restaurant/Caterer - NEW: 4,000 - 9,999 Sq. Ft. - $2,276.00"], [1e9, "Restaurant/Caterer - NEW: 10,000 Sq. Ft. or more - $2,723.00"]])
      : size([[50, "Food Market - NEW: 25 - 50 Sq. Ft. - $858.00"], [1999, "Food Market - NEW: 51 - 1,999 Sq. Ft. - $1,119.00"], [5999, "Food Market - NEW: 2,000 - 5,999 Sq. Ft. - $1,232.00"]]))(f), undefined, undefined)),
  },
  "lac-health-permit": {
    application_date: today, first_operation_date: open, application_type: room("New Business", "New Business", "Change of Ownership"), business_name: brand, business_address: at, business_phone: phone, business_email: email, open_time: week7((f) => f.from), close_time: week7((f) => f.to), ownership_type: by("LLC", "Corporation", "Individual/Sole Proprietorship", "Partnership"), owner1: co, owner1_phone: phone, owner1_email: email,
    owner2: (f) => (f.llc || f.corp ? null : f.nth(2)), emergency_contact: (f) => (f.who ? usual(f.who) : ""), emergency_phone: (f) => (f.phone ? usual(f.phone) : ""), emergency_email: (f) => (f.email ? usual(f.email) : ""), billing_address: is("Same as the business address"), print_name: who, signer_title: title,
  },
  "fl-sunbiz": {
    name: co, principal_office: at, mailing: at, agent_name: agent, agent_address: agentAt, managers: alone((f) => f.run(all(["AMBR", f.who, f.at]) as string, undefined)), effective_date: no, other_provisions: no, signer: who, correspondence: and(who, co, at), email, phone_contact: and(who, phone), fee: may("$125.00 filing fee"),
  },
  "fl-dor": {
    fein: ein, first_activity: open, legal_name: co, dba: (f) => f.dba, location: at, county, phone, fax: no, mail_to: co, mailing_address: None, mailing_city: None, seasonal: may("No"), ownership: taxed("LLC, single member, disregarded", "LLC, multi-member, partnership", undefined, "Sole proprietor", undefined), incorporated: since, fiscal_year_end: (f) => f.yearEnd,
    officer1: signs, officer1_address: lives, officer1_phone: phone, officer2: two, officer2_address: two, officer2_phone: two, description: what, activities: (f) => (f.kind.prepares ? "Sell, serve or prepare food or drinks" : f.shop ? "Sell products at retail" : undefined), email_ok: may("Yes"), contact: who, contact_phone: phone, contact_email: email, authorized_by: who, signer: who, signer_title: title,
  },
  "fl-dbpr-plan": {
    license_type: (f) => f.sit("Seating", "No Seats"), seats: (f) => f.sit(f.seats, "None"), review_type: room("New", undefined, "Change of ownership"), previous_license: before, previous_name: before, business_type: by("Corporation or LLC", "Corporation or LLC", "Individual (sole proprietor)", "Partnership, LP, LLP or LLLP"), owner_name: co, main_routing: None, main_address: at, main_county: county, main_phone: phone, dba: brand, location: at, location_county: county, location_phone: phone,
    mailing: at, lodging: may("No"), construction_start: pro, construction_end: pro, exits: pro, square_feet: sqft, dishwashing: pro, sanitization: pro, hand_sinks: pro, prep_sinks: pro, mop_sinks: pro, public_restrooms: pro, employee_restrooms: pro, unisex_restrooms: pro, total_restrooms: pro, mop_sink_location: pro, water_heater_location: pro, food_prep: pro, food_storage: pro, dish_area: pro, bathrooms: pro, dry_storage: pro, bar: pro, extinguishers: pro, hood_suppression: pro, sprinklers: pro, applicant: who,
  },
  "fl-dbpr": {
    license_type: (f) => f.sit("Seating", "No Seats"), seats: (f) => f.sit(f.seats, "None"), application_type: room("New establishment", "New establishment", "Change of ownership"), previous_license: before, previous_name: before, fein: ein, sales_tax: tax, open_date: open, business_type: by("Corporation or LLC", "Corporation or LLC", "Individual (sole proprietor)", "Partnership, LP, LLP or LLLP"), entity_name: (f) => (f.sole ? "None" : f.co),
    owners: alone(who), owner_addresses: alone(lives), owner_percentages: share, officers: may("None"), officer_addresses: may("None"), officer_titles: may("None"), main_routing: None, main_address: at, main_email: email, main_phone: phone, dba: brand, location: at, location_county: county, location_phone: phone, mailing: at, lodging: may("No"), applicant: who, applicant_title: title,
  },
  "nj-formation": {
    name: co, entity_type: is("DLC - Domestic Limited Liability Company"), purpose: what, foreign_state: None, foreign_date: None, agent, agent_office: agentAt, main_address: at, directors: None, incorporators: None, signer: signs, signer2: None,
  },
  "nj-reg": {
    reason: is("Original application for a new business"), fein: ein, name: co, trade_name: (f) => (f.dba === null ? "None" : f.dba), location: at, mailing_name: None, mailing: at, begin_date: open, ownership: (f) => (f.llc ? f.own("LLC (Single Member)", "LLC (1065 Filer)") : f.by(null, f.home === "NJ" ? "NJ Corporation" : "Out-of-State Corporation", "Sole Proprietor", "Partnership")), county, seasonal: may("No"), incorporated: since, inc_state: incSt, fiscal_month: (f) => f.yearNo, subsidiary: may("No"),
    owner1: alone((f) => all([f.who, f.title, "100%"])), owner1_address: lives, owner2: two, owner2_address: two, owner3: three, owner3_address: three, owner4: four, owner4_address: four, wages: (f) => { const p = f.pay; return p === null ? "No" : p && `Yes, ${p}`; }, business_type: (f) => (f.shop ? "Retail" : undefined), activity: what, principal_product: sells, sales_tax: shopsOnly((f) => f.open && `Yes, ${f.open}`),
    contact: who, contact_title: title, contact_email: email, signer_title: title,
  },
  "wa-sos": {
    expedite: may("No"), ubi: None, name: co, reservation: None, duration: is("Perpetual"), effective: is("Date of filing"), commercial_agent: (f) => (f.firm ? f.agent : f.agent && "None"), agent: (f) => (f.firm ? "None" : f.agent), agent_email: (f) => (f.firm ? "None" : f.agent && f.email), agent_phone: (f) => (f.firm ? "None" : f.agent && f.phone), agent_address: (f) => (f.firm ? "None" : f.agentAt), agent_mailing: (f) => (f.firm ? "None" : f.agent && "Same"), agent_signer: (f) => (f.firm ? undefined : f.agent && f.signs),
    office: at, office_country: is("United States"), office_mailing: Same, office_email: email, office_phone: phone, return_to: semi(who, email, at), executor1: semi(who, at, is("United States"), signs), executor2: None,
  },
  "wa-bls": {
    legal_name: co, ubi: entity, purpose: is("Open or reopen a business"), employees: hired, trade_name: brand, fein: ein, entity_type: by("Limited liability company", "Corporation", "Sole proprietorship", "Partnership"), entity_name: (f) => (f.sole ? null : f.co), formed: (f) => { const s = f.since; return f.sole ? null : s && /\d{4}$/.test(s) ? `${f.incState}, ${s.slice(-4)}` : s; }, open_date: open, business_name: brand, mailing: at, location: at, phone, email,
    person1: who, person1_title: title, person1_dob: hand, person1_address: lives, person1_percent: share, person1_phone: phone, person1_email: email, person2: two, person2_title: two, person2_dob: two, person2_address: two, person2_percent: two, person2_phone: two, person2_email: two, person2_married: two, description: what, activities: (f) => (f.shop ? "Retail" : undefined), acquired: room("None", "None", undefined), first_wages: pay, employee_count: people,
    risk_class: (f) => (f.kind.prepares ? "(14) Food services, chore, assisted living, janitorial" : f.shop ? "(13) Retail/Wholesale: stores and warehousing" : undefined), positions: (f) => f.staff(undefined, null), officer_ui: (f) => (f.corp ? undefined : null), preparer: who, preparer_title: title, preparer_phone: phone, language: may("No"),
  },
  "kc-plan-review": { facility_name: brand, applicant: who, q2_nsf: pro, q3_ceilings: pro, finish_kitchen: pro, finish_storage: pro, finish_bar: pro, finish_front: pro, finish_bathrooms: pro, finish_other: pro, q21_open_during_remodel: room("NA", undefined, undefined), q15_dfdo: is("No"), q14_commissary: is("No") },
  "ma-sos": {
    ein, name: co, records_office: at, character: what, dissolution: None, agent, agent_address: agentAt, managers: run("None", undefined), authorized: alone(and(who, at)), real_property: may("None"), additional: may("None"), contact: rows(who, street, cityLine), contact_phone: phone, contact_email: email,
  },
  "ga-dol": {
    business_name_address: rows(co, at), gdol_account: no, org_type: by("Limited Liability CO. (LLC)", "Corporation", "Individual", "Partnership"), trade_name: dba, location: at, county, phone, first_employed: pay, first_payroll: pay, fein: ein, acquired: bought, merged: may("No"), other_change: may("No"), other_change_explain: no, date_acquired: before, predecessor_account: before, portion: room("None", "None", undefined), former_owner_employees: room("None", "None", undefined), predecessor_name: before, predecessor_address: before,
    domestic: may("No"), domestic_date: no, ag_workers: may("No"), ag_workers_date: no, ag_payroll: may("No"), ag_payroll_date: no, nonprofit_workers: may("None"), nonprofit_date: no, employees: people, owner_name: who, owner_address: lives, owner_phone: phone, records_name: who, records_address: at, records_phone: phone, signer_title: title, locations: may("1"), products: (f) => (f.kind.sells ? usual(`${f.kind.sells}: 100`) : undefined), product_kind: (f) => (f.shop ? usual("Sold") : undefined), support_services: may("None"),
  },
  "nv-tax": NV_TAX, "snhd-plan-review": SNHD,
  "va-vec": {
    vec_account: no, fein: ein, org_type: by("LLC", "Corporation", "Sole Proprietor", "General Partnership"), state_formed: incSt, peo: may("No"), employer_name: co, dba, attention: who, mailing: at, county, phone, fax: no, location_type: (f) => (f.shop ? "Physical Location" : undefined), location: at, locality: county, based_elsewhere: may("No"), description: what, first_employees: pay, employees: people, futa: may("No"), liable_1500: may("No"), liable_20_weeks: may("No"), acquired: bought,
    responsible: who, responsible_title: title, responsible_email: email, responsible_address: lives, responsible_phone: phone, contact: and(who, title, phone), contact_email: email,
  },
  "ny-dol-100": {
    type: is("Business"), entity: by("LLC", "Corporation", "Sole proprietorship", "Partnership"), fein: ein, phone, fax: no, legal_name: co, trade_name: brand, email, first_ops: open, first_payroll: pay, ui_quarter: quarter, covered_employees: people, withholding_only: may("No"), acquired: room("No", "No", undefined), entity_change: may("No"), mailing_address: at, physical_address: at, records_location: rows(at, who, phone), agent_address: no, owners: alone((f) => all([f.who, f.title, all([f.lives, f.phone])])), location_address: at, location_employees: people,
    establishment: (f) => (f.kind.sells ? usual(`${f.kind.name}, ${f.kind.sells}, 100%`) : undefined), signer: and(title, phone, email),
  },
  "la-btrc": {
    business_type: by("LLC", "Corporation", "Individual", "Partnership"), legal_name: co, start_date: open, address: at, address_residential: walkIn, mailing: at, mailing_residential: walkIn, care_of: None, dba, sellers_permit: tax, description: what, contact: who, contact_title: title, contact_email: email, contact_phone: phone, receipts_2023: room("None", "None", undefined), receipts_2024: room("None", "None", undefined), receipts_2025: room("None", "None", undefined), signer: who, signer_title: title, signer_email: email, signer_phone: phone,
  },
  "hou-co": { date: today, business_name_on_certificate: brand, business_address: at, building_space_no: unit, zip_code: zip, total_floors: pro, apartment_buildings_units: no, cell_number: phone, total_square_feet: sqft, applicant_full_name: who, applicant_home_address: (f) => f.get("hs"), applicant_home_city_state_zip: (f) => f.get("hc"), applicant_email: email },
  "hou-food-dealer": {
    application_type: room("New Application/Preopening", "New Application/Preopening", "Change of Ownership"), business_name_dba: brand, business_address_zip: at, mailing_address_zip: at, business_phone_alt: phone, business_email: email, tax_id: tax, hours_of_operation: week, business_entity_owner: co, org_type: by("LLC", "Corporation", "Proprietorship", "Partnership"), owner_contact_phone_email: and(phone, email),
    responsible_party: no, responsible_party_dob: no, responsible_party_phone_email: no, responsible_party_mailing_address: no, responsible_party_drivers_license: no, proposed_start_date: open, project_number: no, previous_owner: before, previous_account_number: before,
  },
  "hou-sign": {
    permit_category: pro, contractor_license: pro, applicant_emails: pro, office_phone: pro, applicant_company_name: pro, contacts: pro, office_address: pro, office_city_st_zip: pro, cell_phones: pro, sign_schedule_new_electrical: pro, sign_schedule_type: pro, sign_schedule_dimensions: pro, sign_schedule_pn: pro, sign_messages: pro, lead_project: pro, sign_company_rep_printed_name: pro, cms_ack_printed_name_phone: pro,
    advertising_business_name: brand, sign_address: street, sign_city_st_zip: cityLine, billing_address: street, billing_city_st_zip: cityLine, billing_email: email, billing_phone: phone, owner_name: who, owner_phone: phone, owner_cell: phone, owner_manager_printed_name: who,
  },
  "sf-formula-retail": { project_address: at, proposed_business_name: brand, business_description: what, affiant_name: who, affiant_date: today, relationship_to_project: title, affiant_phone: phone, affiant_email: email },
  "sf-dph-plan-check": {
    business_address: at, business_name: brand, applicant_name: who, applicant_title: is("Business owner"), email, phone, plan_review_service: room("New Construction", undefined, undefined), food_facility_type: (f) => (f.is("milk-tea-shop", "coffee-shop") ? "Coffee/Tea Shop" : f.is("restaurant", "hot-pot-restaurant") ? "Restaurant" : f.is("grocery-store") ? "Market" : undefined), food_facility_type_other: no, prepackaged_only: (f) => (f.kind.prepares ? "No" : undefined), non_food_facility_type: (f) => (f.kind.food ? "Not applicable" : undefined),
  },
  "il-sos": {
    name: co, principal_address: at, effective: is("Filing date"), agent, agent_office: agentAt, purposes: may("None"), dissolution: may("None"), other_provisions: may("None"), managers: alone((f) => f.run(all([f.who, f.at]) as string, undefined)), organizer: and(who, is("Organizer")), organizer_company: no, organizer_address: at, organizer2: no, organizer2_company: no, organizer2_address: no,
  },
  "il-tax": {
    fein: ein, legal_name: co, dba, location: at, mail_care_of: no, mailing: at, org_type: taxed("Single-member LLC", "LLC taxed as a partnership", undefined, "Proprietorship", "Partnership"), unitary: may("No"), contact: who, contact_title: title, contact_phone: phone, contact_fax: no, contact_email: email, owner1: who, owner1_title: title, owner1_address: lives, owner1_dob: hand, owner1_phone: phone, owner1_percent: share, owner2: two, owner2_title: two, owner2_address: two, owner2_dob: two, owner2_phone: two, owner2_percent: two,
    employees: hired, first_payroll: pay, merchandise: (f) => (f.shop ? "Retail" : undefined), signer: who, signer_title: title, signer_address: at, signer_phone: phone,
  },
  "il-ides": {
    business_name: co, dba, primary_address: at, secondary_address: no, phone, email, fein: ein, ides_account: no, org_type: taxed("LLC-Single Member", "LLC-Partnership", undefined, "Sole Proprietor", "Partnership"), settlement_fund: may("No"), activity: what, product: sells, top_products: no, corp_incorporated: (f) => (f.corp ? all([f.since, f.incState]) : null), corp_officers_paid: (f) => (f.corp ? undefined : null), llc_workers: (f) => (f.llc ? f.staff("Yes", "No") : null),
    llc_tax_treatment: (f) => (f.llc ? f.own("Sole Proprietor", "Partner") : null), llc_corp_organized: no, partnership_workers: (f) => (f.part ? f.staff("Yes", "No") : null), sole_prop_workers: (f) => (f.sole ? undefined : null), first_employed: pay, first_payroll: pay, acquired: bought, signer: who, signer_title: title,
  },
  "sea-business-license": {
    ubi: entity, contractor_no: no, email, registered_before: may("No"), entity_type: by("LLC", "Corporation", "Sole Proprietor", "Partnership"), nonprofit: is("No"), legal_name: (f) => (f.sole ? f.lastFirst : f.co), trade_name: brand, start_date: open, location: at, branch_only: may("No"), license_mailing: at, tax_mailing: at, business_phone: phone, cell_phone: phone, fax: no, branches: no, nature: (f) => (f.shop ? "Retail" : undefined), products: what, owner_1: alone(rows(signs, lives, phone)), owner_2: two, owner_3: three, owner_4: four, purchased: room("Not purchased", "Not purchased", undefined), former_owner: before, signer: who, signer_title: title,
  },
  "bos-cert": { filing_type: is("New Filing"), business_name: brand, business_address: at, owners: (f) => (f.sole ? all([f.who, f.lives]) : all([f.co, f.at])), phone, email },
  "bos-plan-review": { name: brand, address: at, type: (f) => f.kind.name, owner: co, owner_home: lives, owner_phone: phone, new_or_remodeled: room("New", undefined, undefined), seating: seats, hours: week, opening_date: open, signer: signs },
  "bos-cv": {
    entity_name: co, dba: brand, address: at, phone, ein, email, manager: (f) => f.run(f.who, undefined), manager_phone: (f) => f.run(f.phone, undefined), opening_date: open, square_feet: sqft, egresses: pro, takeout_only: (f) => f.sit("No", "Yes"), seating: seats, hours: week, attorney: no, attorney_phone: no, attorney_address: no, attorney_email: no, officers: alone((f) => all([f.who, f.title, "100%"])),
    applicant: who, applicant_home: lives, applicant_email: email, applicant_work_phone: phone, applicant_cell: phone, applicant_dob: hand, applicant_title: title, applicant_interest: alone(is("100% owner")), business_name_wage: brand, signer_wage: who,
  },
  "bos-site": { business_name: brand, business_phone: phone, business_address: at, email, owner_name: who, owner_phone: phone, owner_address: at, property_type: (f) => (f.kind.food ? "Food/Beverage" : "Other Commercial Use"), cleaner: (f) => (f.who ? usual(f.who) : "") },
  "bos-food-permit": {
    business_name: brand, address: at, mailing: no, phone, applicant: signs, applicant_address: lives, applicant_phone: phone, applicant_email: email, officers: alone((f) => all([f.who, f.title, f.lives], " / ")), owner: co, owner_address: at, daily_manager: (f) => f.run(f.signs as string, undefined), daily_address: (f) => f.run(f.lives as string, undefined), daily_phone: (f) => f.run(f.phone, undefined), emergency_phone: (f) => (f.phone ? usual(f.phone) : ""), supervisor: no, supervisor_address: no, supervisor_phone: no,
    hours: each("; "), food_employees: people, anti_choking: (f) => (!f.seats ? "" : +f.seats < 25 ? null : undefined), seats, retail_sq_ft: (f) => (f.kind.prepares ? null : f.sqft), ein, wc_business_name: co, wc_address: at, wc_phone: phone, wc_employer_type: (f) => f.staff("Employer with employees", f.sole || f.part ? "Sole proprietor or partnership with no employees" : undefined), wc_employees: people, wc_business_type: (f) => (f.serves ? "Restaurant/Bar/Eating Establishment" : f.shop && !f.kind.prepares ? "Retail" : undefined),
    wc_insurer: (f) => f.staff(undefined, null), wc_insurer_address: (f) => f.staff(undefined, null), wc_policy: (f) => f.staff(undefined, null),
  },
  "dal-co": { luq_business_owner_dba: brand, luq_physical_address: at, luq_operations_description: (f) => { const h = f.daysHours; return h && `${f.what}. Open ${h.charAt(0).toLowerCase() === "d" ? "daily" + h.slice(5) : h}`; }, luq_restaurant_use: (f) => (f.serves ? f.sit("Tables/Seating", "Take-out only") : undefined), luq_additional_services: may("None") },
  "dal-food-permit": {
    permit_requested_320_jefferson: room("New Suite Finish Out/ New Construction", undefined, null), permit_requested_7901_goforth: room(null, null, "Change of Ownership of Existing Food Facility"), prior_food_business_name: room(null, undefined, undefined), previous_owner_name: before, type_of_operation: (f) => (f.shop ? "Retail" : undefined), job_contractor_name: pro, job_contractor_address: pro, job_business_phone: pro, inspection_contact_person: who, local_phone: phone, approx_job_cost: pro, start_date: pro, finish_date: pro, total_square_feet: sqft, days_hours_operation: week,
    establishment_name: brand, establishment_address: at, establishment_suite: unit, establishment_zip: zip, establishment_phone: phone, legal_owner: co, ownership_type: by(undefined, "Corporation", "Sole Owner", undefined), owner_mailing_address: at, tx_sales_use_tax_permit_no: tax, owner_bus_phone: phone, owner_phone: phone, signer_printed_name: who, signer_title: title, signer_drivers_license: hand, signer_dob: hand,
  },
  "aus-food-plan-review": {
    name: brand, address: at, service_type: (f) => (f.serves ? f.sit("Seated", "Carry Out") : undefined), seating: seats, owner: and(co, email, phone), applicant: and(who, email, phone), dates: own, designer: pro, grease_trap: pro, review_type: room("New", undefined, undefined), sqft_total: sqft, sqft_remodel: room(null, undefined, undefined), food_permit: room(null, undefined, undefined), storage: pro, storage_units: pro, hot_water: pro, mop_sink: pro, finishes: pro, finish_bar: pro, finish_food_storage: pro, finish_other_storage: pro, finish_toilets: pro, finish_dressing: pro, finish_garbage: pro, finish_mop: pro, finish_warewashing: pro, finish_walkin: pro,
  },
  "aus-food-preopening": { name: brand, address: at, type: (f) => (f.shop && f.kind.food ? "Retail Food" : undefined), opening: open, previously_permitted: room("No", "Yes", "Yes"), new_owner: room("No", undefined, "Yes"), building_permit: pro, onsite_contact: and(who, phone, email) },
  "aus-food-permit": { name: brand, address: at, mailing: at, hours: week, business_entity: co, org_type: by("LLC", "Corporation", "Proprietorship", "Partnership"), owner_contact: and(phone, email), responsible: own, responsible_id: hand, responsible_contact: and(phone, email) },
  "dc-dlcp": {
    signer: who, license_type: (f) => (f.kind.prepares ? "Food Services" : f.is("nail-salon", "hair-salon") ? "Beauty & Grooming" : undefined), seats: (f) => (f.serves ? f.sit(f.seats, "None") : "None"), applicant_type: by("Limited Liability Co.", "Corporation (For-Profit)", "Sole Proprietor", "Partnership"), owner_name: co, trade_name: (f) => (f.dba === null ? "None" : f.dba), address: at, phone, email, billing: Same, agent, agent_address: agentAt, agent_phone: (f) => (f.firm ? undefined : f.agent && f.phone), agent_email: (f) => (f.firm ? undefined : f.agent && f.email),
  },
  "fulton-plan-review": {
    est_name: brand, est_address: at, est_phone: phone, est_fax: no, est_email: email, est_type: (f) => (f.is("food-truck") ? undefined : "Fixed"), owner: signs, owner_address: at, owner_phone: phone, owner_fax: no, owner_email: email, applicant: who, applicant_address: at, applicant_work: phone, applicant_cell: phone, applicant_email: email, applicant_fax: no, contractor: pro, contractor_address: pro, contractor_phone: pro, contractor_fax: pro, contractor_email: pro, signer: who, signer_title: title,
  },
  "pa-dos": {
    name: co, registered_office: (f) => (f.firm ? "None" : f.agent && all([f.at, f.county])), cro: (f) => (f.firm ? undefined : f.agent && "None"), organizers: who, effective: is("Upon filing"), veteran: may("No"), return_to: semi(who, street, cityLine), return_email: email,
  },
  "phl-plan-review": {
    est_name: brand, address: at, phone, email, square_feet: sqft, occupancy: pro, hours: week, licensee: and(co, who), licensee_mailing: no, licensee_phone: phone, licensee_email: email, contact: who, contact_role: is("Owner"), contact_phone: phone, contact_email: email, cal_number: tax, modifications: remodel, hood: pro, dish_machine: pro, signer: who, signer_title: title,
    finish_kitchen: pro, finish_dry_storage: pro, finish_warewashing: pro, finish_serving: pro, finish_toilet: pro, finish_janitor: pro, finish_dining: pro, finish_other: pro, equipment_1: pro, equipment_2: pro, equipment_3: pro,
  },
  "sat-co": {
    business_name: brand, business_address: at, suite: unit, owner: co, applicant: who, phone, email, description: what, additional_info: no, in_operation: room("No", "No", "Yes"), industrial: (f) => (f.is("warehouse-3pl", "light-manufacturing", "auto-repair-shop", "furniture-maker") ? "Yes" : f.shop || f.is("nail-salon", "hair-salon", "tech-office", "game-studio") ? "No" : undefined), food_drink: foods, childcare: is("No"), bnb: is("No"), headshop: is("No"), transitional: is("No"), sob: is("No"), boarding: is("No"), auto_repair: (f) => (f.is("auto-repair-shop") ? "Yes" : "No"), salvage: is("No"),
    nightclub_sq_ft: no, bar_no_cover: is("No"), bar_cover: is("No"), nightclub_no_cover: is("No"), nightclub_cover: is("No"), live_no_cover: may("No"), live_cover: may("No"), food_no_cover: (f) => (f.serves ? undefined : "No"), food_cover: may("No"), signer: who,
  },
  "oc-plan-check": { facility_name: brand, facility_address: at, owner_name: who, owner_email: email },
  "oc-health-permit": {
    application_type: room("New Facility (requires plan submittal)", undefined, "Change of Ownership"), business_name: brand, business_phone: phone, business_address: at, business_email: email, seating_capacity: (f) => f.sit(f.seats, "N/A"), square_footage: sqft, days: (f) => f.hours && f.days, open_time: (f) => f.from, close_time: (f) => f.to, first_operation_date: open, ownership_type: by("LLC", "Corporation", "Individual/Sole Proprietorship", "Partnership"), owner: co, owner_phone: phone, owner_address: lives, drivers_license: (f) => (f.sole || f.part ? HAND : "N/A"), owner_email: email,
    emergency_contact: (f) => (f.who ? usual(f.who) : ""), emergency_phone: (f) => (f.phone ? usual(f.phone) : ""), billing_contact: who, billing_phone: phone, billing_address: at, print_name: who, signer_title: title,
  },
  "ftw-co": {
    project_address: at, suite: unit, business_name: brand, proposed_use: (f) => f.kind.name, lnc: no, annexation: may("No"), mobile_vendor: (f) => (f.is("food-truck") ? undefined : "No"), site_contact: who, site_phone: phone, site_email: email, cost_total: pro, cost_no_mep: pro, tabs: pro, contractor_reg: pro, contractor: pro, plans_contact: and(who, phone, email), applicant: and(who, phone, email), company: co, letter_uses: what, letter_storage: no, employees: people, hours: (f) => short(f.from && f.to && `${f.from} - ${f.to}`),
  },
  "az-llc": {
    entity_type: is("Limited Liability Company"), name: co, professional_services: no, agent, agent_address: agentAt, agent_mailing: (f) => (f.firm ? undefined : f.agent && "Same as street address"), principal_same: (f) => (f.firm ? "No" : f.agent && "Yes"), principal_address: (f) => (f.firm ? f.at : f.agent && null), management: run("Member-managed LLC", "Manager-managed LLC"), signer: who,
  },
  "az-tpt": {
    license_types: shopsOnly((f) => f.staff("TPT, Withholding/Unemployment Tax", "TPT")), org_type: by("Limited Liability Company", undefined, "Individual/Sole Proprietorship", "Partnership"), inc_state: incState, inc_date: since, legal_name: co, mailing: at, phone, email, fax: no, description: what, acquired: bought, contractor: is("No"), withholding_location: (f) => f.staff(f.at, "None"), owner1: alone((f) => all([f.who, f.title, "100%"])), owner1_address: lives, owner1_phone: phone, owner2: two, owner2_address: two, owner2_phone: two,
    started_az: open, sales_began: open, tires: (f) => (f.is("auto-repair-shop") ? undefined : "No"), records_location: at, contact: who, contact_phone: phone, dba: brand, location_phone: phone, location: at, location_county: county, reporting_city: None, first_hired: pay, signer: who, signer_title: title,
  },
  "phx-co": {
    project_address: at, suite: unit, building_area: pro, valuation: pro, construction_type: pro, occupancy_type: pro, applicant: who, applicant_phone: phone, applicant_email: email, contact_role: is("Owner"), owner_block: rows(brand, at, who, phone, None, email), contractor_block: pro, roc_license: pro, field_contact: and(who, phone), developer_block: no, buildings: no,
  },
  "sac-bot": {
    business_name: brand, start_date: open, phone, phone2: no, email, business_address: at, home_address: walkIn, employees: people, ownership: by("LLC", "Corporation", "Sole", "Partnership"), description: what, mailing: at, owners: alone(signs),
  },
  "sacc-plan-review": {
    facility_name: brand, facility_phone: phone, facility_address: at, facility_type: (f) => f.kind.name, square_feet: sqft, billing_name: who, billing_phone: phone, billing_address: at, billing_email: email, billing_fax: no, plans_contact: who, plans_phone: phone, plans_email: email, plans_fax: no, scope: room("New Construction", undefined, undefined),
    fee_category: (f) => f.room(f.is("grocery-store") ? "PE 1710 New Construction Retail Market" : f.serves ? size([[1999, "PE 1711 New Construction < 2000 Sq.Ft."], [6000, "PE 1712 New Construction 2000-6000 Sq.Ft."], [1e9, "PE 1713 New Construction > 6000 Sq.Ft."]])(f) : undefined, undefined, undefined),
  },
  "or-payroll": {
    legal_name: co, fein: ein, phone, dba, email, entity_type: taxed("LLC-Disregarded entity", "LLC-Partnership", undefined, "Sole proprietorship (individual)", "Partnership-general"), mailing: at, physical: at, home_address: walkIn, responsible1: who, responsible1_ein: no, responsible1_address: lives, responsible2: two, responsible2_ein: two, responsible2_address: two, responsible2_duties: two, special_employees: may("No"), domestic_withholding: may("No"), llc_members: (f) => (f.llc ? f.count : null), owners_officers: (f) => f.count, employees: people, first_paid: pay, first_hired: pay,
    workers_comp: (f) => f.staff("Yes", undefined), payroll_service: no, payroll_contact: no, payroll_address: no, payroll_forms: no, payroll_bills: no, contact: who, contact_title: title, contact_phone: phone, contact_email: email, signer: who, signer_title: title, signer_phone: phone,
  },
  "mult-plan-review": {
    facility_name: brand, facility_address: at, owner_individuals: who, corporation: (f) => (f.sole ? null : f.co), owner_address: at, owner_email: email, owner_phone: phone, owner_cell: phone, owner_fax: no, contact: who, contact_address: at, contact_phone: phone, contact_cell: phone, contact_email: email, approval_to: is("Owner"), completion_date: pro, construction_type: room("New Construction", undefined, undefined), open_during: room("Closed", undefined, undefined), refrigerators: pro, freezers: pro, walkin_refrigerator: pro, walkin_freezer: pro, other_cold: pro, stove_burners: pro,
  },
  "mult-food-license": {
    facility_number: no, facility_name: brand, new_facility: room("Yes", undefined, "No"), new_owner_opening: (f) => f.room(null, null, f.open), previously_licensed: room("No", "Yes", "Yes"), previous_last_date: before, former_name: room(null, undefined, undefined), facility_address: at, owner_individuals: who, corporation: (f) => (f.sole ? null : f.co), billing_name: co, billing_address: at, owner_home: lives, owner_home_phone: phone, facility_phone: phone, owner_office_phone: phone, facility_fax: no, owner_cell: phone, email,
  },
  "pla-food-permit": {
    application_type: room("New Establishment", "New Establishment", "Change of Ownership"), opening_date: open, business_name: brand, store_number: no, business_address: at, business_phone: phone, business_email: email, owner_name: co, owner_address: at, owner_phone: phone, owner_email: email, email_correspondence: may("Yes"), opt_out_email: may("No"), mail_to: no, trap_size: pro, sample_port: pro, trap_shared: pro, trap_location: pro, hours_monday: day(1), hours_tuesday: day(2), hours_wednesday: day(3), hours_thursday: day(4), hours_friday: day(5), hours_saturday: day(6), hours_sunday: day(0),
    grocery: (f) => (f.is("grocery-store") ? "Yes" : "No"), grocery_areas: (f) => (f.is("grocery-store") ? undefined : null), children_elderly: may("No"), applicant_name: who, applicant_phone: phone, applicant_email: email,
  },
  "edi-food-license": { application: is("New application"), license: (f) => (f.serves ? "Restaurant (Chart A)" : f.is("grocery-store") ? "Retail food (Chart B)" : undefined), seats: (f) => (f.serves ? f.seats : null), square_feet: (f) => (f.serves ? null : f.sqft), business_name: brand, business_location: at, business_phone: phone, business_fax: no, email, owner: who, home_address: lives, home_phone: phone },
  "den-zoning": {
    property_address: at, new_business_name: brand, applicant: (f) => all([f.brand, all([f.last, f.first], " ")]), applicant_phone: phone, applicant_address: at, applicant_email: email, agent: no, agent_phone: no, agent_address: no, agent_email: no, zpin_zpse: may("Neither"), zone_lot_size: pro, structures: pro, height: pro, transparency: pro, parking: pro, parking_provided: pro, current_floor_area: pro, uses_to_remain: pro, legal_description: pro, zone_district: pro, signer: who,
  },
  "den-plan-review": {
    project_address: at, establishment: brand, establishment_phone: phone, establishment_email: email, establishment_cell: phone, owner: co, owner_phone: phone, owner_email: email, owner_cell: phone, owner_mailing: at, contact: and(who, co), contact_phone: phone, contact_cell: phone, contact_email: email, contact_mailing: at, architect: pro, architect_phone: pro, architect_cell: pro, architect_email: pro, architect_mailing: pro, contractor: pro, contractor_license: pro, contractor_phone: pro, contractor_cell: pro, contractor_email: pro, contractor_mailing: pro,
    setting: (f) => (f.shop ? "Retail setting" : undefined), establishment_type: (f) => (f.is("bakery") ? "Bakery" : f.is("grocery-store") ? "Market (Grocery)" : undefined), scope: room("None", undefined, undefined), process_water: (f) => (f.shop ? "N/A" : undefined), main_ingredients: (f) => (f.shop ? "N/A" : undefined), seasonal: may("No"), cooking_equipment: pro, cooking_equipment_2: pro, kitchen_fixtures: pro, bar_fixtures: pro, hours: (f) => short(f.hours && [0, 1, 2, 3, 4, 5, 6].map((d) => f.day(d).replace(" to ", " - ")).join("\n")), indoor_seats: seats, total_sq_ft: sqft, dining_sq_ft: pro, mip: is("No"), extractions: is("No"), oil_wholesale: is("No"), trim_edibles: is("No"), mj_refrigeration: no,
    plumbing: pro, shower: pro, clothes_washer: pro, garbage_disposal: pro, prep_sinks: pro, ware_sinks: pro, dish_machines: pro, water_heater_count: pro, tank_heaters: pro, tankless_heaters: pro,
  },
  "mpls-plan-review": { legal_name: co, dba: brand, jobsite: at, applicant: who, applicant_email: email, cell: phone, mailing: at, uploader_email: email, category: room("New business/construction, new food truck/cart", undefined, undefined), square_feet: sqft, floors: may("1"), start_date: pro, completion_date: pro },
  "mpls-food-license": {
    legal_name: co, dba: brand, applicant: (f) => f.lastFirst, applicant_role: is("Owner"), business_address: at, suite: unit, mailing: no, email, cell: phone, business_phone: phone, mn_tax_id: tax, ownership: by("LLC", "Corporation", "Sole proprietor", "Partnership"), incorporated: (f) => (f.sole ? null : all([f.since, f.incState])), publicly_traded: is("No"), opening_date: open, license_type: (f) => (!f.seats ? "" : +f.seats > 12 ? "Restaurant - 13 or more seats" : "Food Manufacturer - 12 or less seats"), adding_license: no, taking_over: before, changes: pro,
    owner_1: rows((f) => f.lastFirst, phone, lives, title, share), owner_2: two, owner_3: three, owner_4: four, description: what, foods: sells, entertainment: may("None"), hours: week, patio: may("None"), sidewalk: may("None"), licenses_held: may("None"), workers_comp: (f) => f.staff(undefined, usual("Only worker")), signer_title: title,
  },
  "cmh-plan-review": {
    facility_name: brand, facility_address: at, facility_email: email, facility_phone: phone, owner: co, owner_email: email, owner_phone: phone, owner_mailing: no, owner_ein: ein, contact: who, contact_email: email, contact_phone: phone, project: room("New Establishment", undefined, "Change of Ownership"), remodel_details: remodel, construction_start: pro, opening_date: open, facility_type: (f) => (f.is("restaurant", "hot-pot-restaurant") ? "Restaurant or Diner" : f.is("bakery") ? "Bakery" : f.is("coffee-shop") ? "Coffee Shop" : f.is("grocery-store") ? "Grocery Store" : undefined), square_feet: sqft, water: may("City"), finish_schedule: pro,
  },
  "smo-license": {
    name: brand, address: at, phone, mailing: None, email, owners: alone(signs), owner_addresses: alone(lives), owner_phones: alone(phone), activity: what, sellers_permit: tax, employees: people, start: open, square_feet: sqft, signer: signs,
  },
  "md-llc": { name: co, purpose: what, address: at, agent, agent_address: agentAt, return_to: semi(who, street, cityLine) },
  "md-cra": {
    fein: ein, sdat_id: entity, legal_name: (f) => (f.sole ? f.first : f.co), owner_last_name: (f) => (f.sole ? f.last : null), trade_name: dba, address: at, county, phone, email, mailing: at, sales_tax: goods, withholding: hired, ownership: (f) => f.by("Limited liability company", f.home === "MD" ? "Maryland corporation" : "Non-Maryland corporation", "Sole proprietorship", "Partnership"), first_sales: open, first_wages: pay, pays_wages: hired, wages_date: pay, employees: people, activity: (f) => f.kind.name, one_location: may("Yes"), sales_location: (f) => (f.shop ? usual("Physical location only (no online sales to Maryland customers)") : undefined),
    owners: alone((f) => all([f.last, f.first, f.title])), owner_addresses: alone(lives), owner_phones: alone(phone), officers_paid: (f) => (f.corp ? undefined : null), acquired: bought, llc_employees: (f) => (f.llc ? f.staff("Yes", "No") : null), llc_8832: (f) => (f.llc ? usual("No") : null), alcohol_wholesale: is("No"), fuels: is("No"), signer: signs, poa: may("No"), preparer: None,
  },
  "moco-food-license": {
    purpose: room("New", "New", "Change of Owner"), mail_to: may("Facility"), seats, facility_name: brand, facility_address: at, facility_suite: (f) => (f.unit === null ? "None" : f.unit), former_name: room(null, undefined, undefined), owner_name: who, phone, fein: ein, email, hours: (f) => f.hours && (f.daily ? `${f.from}; ${f.to}` : "Varies"), corp_name: co, corp_address: at, corp_suite: (f) => (f.unit === null ? "None" : f.unit), comp_insurer: (f) => f.staff(undefined, f.sole ? "None" : undefined), comp_policy: (f) => f.staff(undefined, f.sole ? "None" : undefined), sole_proprietor: (f) => (f.sole ? f.staff("No", "Yes") : "No"), signer: signs,
  },
};

/* Filings made on an agency's own site, whose paper, if there is one, isn't here to fill: what's asked, as the library has it, on a sheet of
   our own (scripts/once/sheet.ts), each answer ready to copy across. A number only they may see is typed there by them. */
/** What the person behind the counter would call the books: theirs, at the store, unless they say somebody else's. */
const books: Say = (f) => { const v = all([f.who, f.at, f.phone]); return v ? usual(v) : v; };
/** Both of its names on one line, when it has two. */
const names: Say = (f) => { const d = f.dba; return f.co && (d ? `${f.co}, DBA ${d}` : f.co); };
const FORMED_ONLINE: Record<string, Say> = { name: co, address: at, agent, agent_address: agentAt, management: run("Member-managed", "Manager-managed"), organizer: (f) => f.who && `${f.who}, Organizer`, email };
Object.assign(LINES, {
  "ca-cdtfa": { identification: hand, ssn_itin: hand, email, supplier: own, personal_references: own, bookkeeper: own, fein: ein, sos_entity_number: entity, officers: alone(and(who, title, lives)), agency_name: no, books_contact: books, projected_monthly_sales: own, projected_monthly_taxable_sales: own, products_sold: sells },
  "tx-twc": { ownership: (f) => (f.sole ? f.signs : all([f.co, f.own(f.signs, undefined)])), payroll: (f) => (f.none ? null : f.pay && f.people && `First wages ${f.pay}, ${f.people} employee${f.people === "1" ? "" : "s"}`) },
  "ny-dos-1336": { name: co, county, process: at, agent: (f) => (f.firm ? (f.agent ? undefined : "") : f.agent && usual("None")), organizer: who },
  "ny-dtf-17": {
    status: room("New business", "New business", "Purchasing an existing business"), legal_name: co, dba, ein, physical: at, mailing: at, email, entity: by("Limited liability company (LLC)", "Corporation", "Sole proprietor", "Partnership"), begin: open, locations: may("No"), activities: what, bulk_sale: room("No", "No", "Yes"), home: walkIn, bank: own, franchise: may("No"), parent: may("No"), alcohol: own, tobacco: own,
    // the Social Security number each of them gives beside it is typed on the state's site
    responsible: alone(and(who, title, lives)),
  },
  "nyc-fse": { legal: names, addr: at, owner: alone(signs), fpc: own, seats: (f) => (f.seats && f.daysHours ? `${f.sit(`${f.seats} seats`, "Takeout only, no seats")}, ${f.daysHours}` : "") },
  "va-llc": FORMED_ONLINE, "ut-llc": FORMED_ONLINE,
  "va-tax": {
    legal_name: co, fein: ein, entity_type: taxed("Sole proprietor (or single-member LLC taxed as an individual)", "LLC electing to file as a pass-through entity", undefined, "Sole proprietor (or single-member LLC taxed as an individual)", "General Partnership"), dba: brand, activity: what, tobacco: own, retail_food: own, business_address: at, mailing_address: no, contact: who, contact_title: title, contact_phone: phone,
    responsible1: alone(who), responsible1_title: alone(title), responsible1_since: (f) => (f.sole ? f.open : f.since), responsible1_phone: alone(phone), responsible1_address: alone(lives), responsible2: two, responsible2_title: two, responsible2_since: two, responsible2_phone: two, responsible2_address: two,
    corp_liable_date: (f) => (f.corp ? undefined : null), corp_formation: (f) => (f.corp ? all([f.since, f.incState]) : null), corp_tax_year: (f) => (f.corp ? (f.year === "December" ? "Calendar year" : "Fiscal year") : null), pte_liable_date: taxed(null, undefined, null, null, undefined), pte_formation: (f) => (f.part || (f.llc && f.own(false, true)) ? all([f.since, f.incState]) : f.llc && !f.owners ? "" : null), pte_tax_year: (f) => (f.part || (f.llc && f.own(false, true)) ? (f.year === "December" ? "Calendar year" : "Fiscal year") : f.llc && !f.owners ? "" : null),
    wh_start_date: pay, wh_frequency: (f) => f.staff(undefined, null), wh_season: (f) => f.staff(usual("All year"), null), sales_start_date: shopsOnly(open), sales_filing: may("One location"), sales_season: may("All year"), specialty_dealer: may("No"), location_opened: open, location_name: brand, location_address: at, signer: who, signer_title: title, signer_phone: phone,
  },
  "ut-tax": { legal_name: co, fein: ein, location: at, mailing: at, first_sales: shopsOnly(open), tax_types: (f) => (f.shop ? f.staff("Sales and use tax, withholding", "Sales and use tax") : undefined), owners: alone(signs) },
  "ut-ui": { legal_name: co, fein: ein, address: at, first_wages: pay, employees: people, owners: alone(signs) },
  "sf-business-registration": {
    organization_type: by("Limited Liability Company", undefined, "Sole Proprietorship", "General Partnership"), nonprofit: may("No"), business_name: co, business_tax_id: (f) => (f.sole ? HAND : LATER.ein), sf_start_date: open, telephone: phone, business_email: email, mailing_address: at, city_vendor: may("No"), supplier_bidder_id: no, correspondence_id: no, change_of_ownership: room("No", "No", "Yes - Change in Entity's Ownership"), previous_ban: before, previous_business_name: before,
    owner_name: alone(who), owner_tax_id: hand, owner_email: alone(email), owner_phone: alone(phone), owner_mailing_address: alone(lives), all_activities_in_sf: may("Yes"), avg_employees: people, sf_payroll: own, sf_gross_receipts: own, business_personal_property: own, residential_rental_4plus: may("No"), cannabis_tax: may("No"), fee_exempt: may("No"), ownership_taxes_fees: own, prior_year_receipts_payroll: before,
    business_activities: (f) => (f.kind.prepares ? "Food Services" : undefined), fyf_commercial_location: (f) => (f.shop && !f.is("food-truck") ? "Yes" : undefined), fyf_participate: own, fyf_15m_acknowledgment: own, fyf_data_sharing: own, location_taxes_fees: own, location_dba: brand, location_start_date: open, location_address: at, signer_name_title: signs,
  },
  "sj-business-tax": { start_date: open, tax_id: (f) => (f.sole ? HAND : LATER.ein), owner_dl: hand, phone, owners: alone(and(who, lives)), locations: at, email, contractor: no, sellers_permit: shopsOnly(tax), health_permit: (f) => (f.kind.food ? undefined : null) },
  "fre-business-tax": {
    application_type: room("New Business", "New Business", "Change of Owner"), business_tax_no: no, business_name: brand, corporation_name: (f) => (f.sole ? null : f.co), mailing_address: at, business_location: at, ownership: by("LLC", "Corporation", "Sole Proprietor", "Partnership"), state_license: own, sellers_permit: shopsOnly(tax), federal_tax_id: ein, state_tax_id: own, start_date: open, contact_channels: and(email, phone), owner1: alone(and(who, title, lives, phone)), owner2: two,
    contact: and(who, at, phone), emergency_contact: (f) => { const v = all([f.who, f.phone]); return v ? usual(v) : v; }, activity_description: what, internet_catalog: own, activity_percent: (f) => (f.shop && !f.kind.prepares ? "Retail Sales" : undefined), employees: own, square_footage: sqft, shared_occupancy: may("No"), other_locations: may("None"), opt_out_lists: own, officers: alone(signs), printed_name_date_phone: and(who, today, phone), p2_business_location: and(brand, at),
  },
  "cup-license": { legal_name: names, location: at, activity: what, start: open, square_feet: sqft, owners: alone(signs), fein: ein, sellers_permit: shopsOnly(tax) },
  "lv-license": {
    business_type: room("New Business", "New Business", "Change of Ownership"), dba: brand, business_phone: phone, opening_date: open, hours: week, fax: no, home_based: walkIn, mobile: phone, physical_address: at, mailing_address: at, email, legal_name: co, corporate_phone: phone, website: own, type_of_business: what, activity_description: sells, nv_business_reg: entity, nv_occupational: own, nv_tax_id: tax, activities: own, units: own, entity_type: by("Corp/LLC", "Corp/LLC", "Sole Proprietor", undefined),
    owner_name: alone((f) => f.lastFirst), owner_home_address: alone(lives), owner_title: alone(title), owner_percent: share, owner_dob: hand, owner_phones: alone(phone), owner_email: alone(email), previous_business: before, acknowledgements: own, agent: no,
  },
  "chi-license": { business_ownership: and(names, alone(signs)), business_address: at, square_footage: sqft, activity_description: what, applicant_id: hand, il_file_number: entity, idor_account: tax, fein: ein },
  "chi-limited": { business_ownership: and(names, alone(signs)), business_address: at, square_footage: sqft, activity_description: (f) => (f.is("nail-salon") ? "Nail Salon" : f.is("hair-salon") ? "Salon/Spa Services" : f.shop ? "General Retail Sales and Services" : undefined), applicant_id: hand, il_file_number: entity, idor_account: tax, fein: ein },
  "arc-license": {
    location: is("Inside"), business_type: what, zoning_review_type: (f) => (f.shop && !f.is("food-truck") ? "Commercial" : undefined), bus_name: co, bus_address: at, mail_address: at, description: what, ownership_type: by("Ltd Liability Co", "Corporation", "Sole Proprietorship", "Partnership"), employee_count: people, start_date: open, contact_phones: and(phone, email), tax_ids: ein, contact_preference: own, state_license: own, dba: brand, prior_license: may("No"), npdes: may("No"), owner_drivers_license: hand,
  },
  "alh-license": {
    application_type: (f) => (f.shop ? "In City License" : undefined), business_name: brand, attention: who, business_address: at, mailing_address: at, business_phone_email: and(phone, email), start_date: open, description: what, organization: by("L-LLC", undefined, "S-Sole Proprietor", "P-Partnership"), owners: alone(and(title, who, lives, phone)), business_types: own, gross_receipts: own, sales_tax_number: shopsOnly(tax), fein: ein, contractor_license: no, type_of_business: (f) => (f.shop && !f.kind.prepares ? "Retail" : undefined), executed_by: who, signer_phone: phone,
  },
} satisfies Record<string, Record<string, Say>>);
/** Those filings, and the lines of them that aren't asked there: a signature, or a reason to send the paper instead. */
export const SITES = new Set(["ca-cdtfa", "tx-twc", "ny-dos-1336", "ny-dtf-17", "nyc-fse", "va-llc", "ut-llc", "va-tax", "ut-tax", "ut-ui", "sf-business-registration", "sj-business-tax", "fre-business-tax", "cup-license", "lv-license", "chi-license", "chi-limited", "arc-license", "alh-license"]);
export const NOT_ASKED = new Set(["va-tax.paper_reason", "lv-license.signature", "alh-license.declaration", "alh-license.signature"]);

/** The papers that form a company, and the ones only an LLC files: not for a business that has its company already, or none. */
const FORMS_IT = new Set(["ny-dos-1336", "va-llc", "ut-llc", "ca-llc-1", "tx-205", "fl-sunbiz", "nj-formation", "wa-sos", "ma-sos", "il-sos", "az-llc", "pa-dos", "md-llc"]), LLC_ONLY = new Set(["ca-llc-12", "ca-ftb-3522"]);
/** The paper that forms a company in a state, where we have it: nothing else is filed in the company's name before that one. */
export const formsIt = (st: string): string => (st ? [...FORMS_IT].find((id) => id.startsWith(`${st.toLowerCase()}-`)) ?? "" : "");
/** Why a form on the plan isn't for them, or nothing when it is. */
export type Why = "" | "made" | "sole" | "type" | "soon" | "past";
/** ...the last two for a paper that is one year's (`year`, printed on it): the one they need isn't out yet, or it's another year's than theirs. */
export const notFor = (id: string, f: Facts, year = 0): Why => (FORMS_IT.has(id) && (f.made || f.sole) ? (f.made ? "made" : "sole") : LLC_ONLY.has(id) && !f.llc ? (f.sole ? "sole" : "type") : year ? late(needs(id, f), year) : "");
const late = (need: number, year: number): Why => (!need || need === year ? "" : need > year ? "soon" : "past");
/** The year of the paper they need, by their own day (year.ts). */
export const needs = (id: string, f: Facts): number => yearNeeded(id, f.now, { made: f.get("made"), since: f.get("since"), open: f.get("open") });

/** One form's lines for these answers. `fixed` is what the product settles from the kind of business alone (src/plan/prefill.ts,
 *  read when the page is built): the hand-written line above goes first. */
export function linesFor(id: string, f: Facts, ids: readonly string[], fixed: Record<string, string> = {}): Record<string, Line> {
  const say = LINES[id] ?? {}, out: Record<string, Line> = {};
  for (const x of ids) out[x] = say[x] ? say[x](f) : fixed[x];
  return out;
}
/** Every question answered, three ways: what a form says for two kinds of business is compared with these. */
const EVERY: Answers[] = ["no", "yes", "me"].map((made) => ({ made, type: "Corporation", legal: "A Inc", brand: "B", who: "C D", street: "1 E St", town: "F", zip: "90012", phone: "2135550142", email: "a@b.co", open: "2027-03-15", since: "2026-12-01", from: "10:00", to: "21:00", space: "new", sqft: "900", seats: "20", people: "6", pay: "2027-03-26", owners: "1", abroad: "no", run: "owners", hs: "1 G St", hc: "H, CA 90012", agent: "owner" }));
/** Whether a word on a form goes by the kind of business it's for (kinds: each with what the product settles from it alone). By itself, only
 *  such a form asks which (src/site/desk.ts). */
export const byKind = (id: string, kinds: [Kind, Record<string, string>][], place: Place, ids: readonly string[]): boolean => EVERY.some((a) => new Set(kinds.map(([k, fixed]) => JSON.stringify(linesFor(id, new Facts(a, k, place, "01/01/2027"), ids, fixed)))).size > 1);
const WAYS: Answers[] = [{ made: "no", space: "new", people: "3", owners: "1", run: "owners", agent: "owner", seats: "20", from: "10:00", to: "21:00", who: "A B", legal: "C", brand: "D", street: "1 E", zip: "0", open: "2027-01-01", sqft: "900" }, { made: "yes", type: "LLC", since: "2026-01-01", space: "buy", people: "0", owners: "2", run: "manager", agent: "firm", seats: "0" }, { made: "yes", type: "Corporation", since: "2026-01-01", owners: "1", who: "A B" }, { made: "yes", type: "Partnership", since: "2026-01-01", who: "A B" }, { made: "me", people: "1" }];
/** The questions each line of a form reads, found by reading them, whichever way they're answered: what no form reads isn't
 *  asked, and an answer being typed is shown on the line it goes on. */
export function readsOf(id: string, make: (a: Answers) => Facts): Map<string, Set<Ask>> {
  const out = new Map<string, Set<Ask>>(); for (const [line, say] of Object.entries(LINES[id] ?? {})) { const read = reads(say, make); if (read.size) out.set(line, read); } return out;
}
const reads = (say: (f: Facts) => unknown, make: (a: Answers) => Facts): Set<Ask> => { const read = new Set<Ask>(); for (const way of WAYS) say(make(new Proxy(way, { get: (t, k) => { read.add(k as Ask); return t[k as Ask]; } }))); return read; };
/** Every question a form by itself asks: what its lines read, and what says whether it's for them at all (a corporation has no LLC's tax to pay, and
 *  no line of that form would have asked). */
export const needsOf = (id: string, make: (a: Answers) => Facts, year = 0): Set<Ask> => { const out = reads((f) => notFor(id, f, year), make); for (const r of readsOf(id, make).values()) for (const k of r) out.add(k); return out; };
