// A business account for the company, opened through a partner that opens accounts by API, after the company exists
// (the founder, 2026-12-04: "can apply for corporate checking accounts for customers too fully automated").
//
// What it copies: Stripe Atlas and Firstbase hand a new company to a bank partner with its papers filled in; Mercury and
// Relay open from an online form; Stripe's Financial Accounts for platforms (US, FDIC-insured through its partner
// banks) and Airwallex's connected accounts (Hong Kong and its other markets) open by API. Here Odelia fills in the
// company from what Placetta already holds (the formation filing, the EIN letter, the address), opens the application
// with the partner, and hands the owner one link for the part only they can do: each owner's identity, and accepting
// the account's terms. She never types a Social Security or passport number, never holds a card or account number,
// and never moves money.
//
// Which way a company goes (bankRoute):
//   stripe       a US company with its EIN and formation papers, while Stripe's Financial Accounts are on for
//                Placetta (BANK_PARTNERS lists "stripe", and Stripe has approved the platform for the treasury
//                capability): opened by API, the owner verifies on Stripe's own page.
//   airwallex    a company in a market Airwallex opens connected accounts in (AIRWALLEX_MARKETS: Hong Kong first),
//                while BANK_PARTNERS lists "airwallex": the account is created by API with the company filled in, and
//                the owner verifies on Airwallex's hosted flow (its docs: "redirects account holders from your platform
//                to an Airwallex-hosted form"; "This method supports business accounts only").
//   packet       anywhere else, or before a partner is on: Odelia assembles the bank's file (formation papers, EIN or
//                registration certificate, the owners, the address) and the owner applies at the bank they choose;
//                a traditional bank's own application is the owner's (banks identify each owner in person or by video).
// Pure: the server's bank function (supabase/functions/bank) does the I/O. Tested in scripts/banking-test.ts.

export type BankProvider = "stripe" | "airwallex" | "packet";
export type Bi = { en: string; zh: string };
const B = (en: string, zh: string): Bi => ({ en, zh });

/** Airwallex's connected-account markets this module may open in (its site lists them; the partner confirms per account). */
export const AIRWALLEX_MARKETS = ["HK", "SG", "AU", "NZ", "GB", "CA", "JP", "MY", "IL", "NL", "FR", "DE", "ES", "IE", "IT", "BE", "AT", "FI", "LU", "PT", "SE", "DK"];

export type Entity = "llc" | "corp" | "nonprofit" | "lp" | "llp" | "pllc" | "pc" | "benefit" | "sole" | "other";
export type Company = {
  name: string; country: string; region?: string | null; entity: Entity; members?: number | null;
  /** the business's own tax number (US EIN, HK BR number): the company's, never an owner's */
  taxId?: string | null; formedOn?: string | null;
  address?: { line1: string; line2?: string | null; city: string; region?: string | null; postal?: string | null; country: string } | null;
  phone?: string | null; website?: string | null; email?: string | null; segment?: string | null; description?: string | null;
  /** the documents Placetta holds for it (documents.kind) */
  docs: string[];
};

export type Missing = "name" | "address" | "tax_id" | "formation_doc" | "ein_doc" | "description";
/** What the partner needs that Placetta doesn't hold yet, so Odelia asks once, before anything is sent. */
export function missingFor(c: Company, p: BankProvider): Missing[] {
  const out: Missing[] = [];
  if (!c.name.trim()) out.push("name");
  if (!c.address?.line1 || !c.address.city) out.push("address");
  if (p === "packet") { if (!c.docs.includes("formation")) out.push("formation_doc"); return out; }
  if (!c.taxId?.trim()) out.push("tax_id");
  if (!c.docs.includes("formation")) out.push("formation_doc");
  if (p === "stripe" && !c.docs.includes("ein")) out.push("ein_doc");
  // Airwallex's hosted flow asks the owner for the registration number itself
  if (p === "airwallex") return out.filter((m) => m !== "tax_id");
  if (!(c.description ?? c.segment)) out.push("description");
  return out;
}

export const MISSING_LABEL: Record<Missing, Bi> = {
  name: B("the company's legal name", "公司法定名称"), address: B("the company's business address", "公司营业地址"),
  tax_id: B("the company's tax number (the EIN in the US)", "公司税号（美国为 EIN）"), formation_doc: B("the formation papers (articles or certificate)", "公司设立文件（章程或证书）"),
  ein_doc: B("the IRS letter with the EIN (CP 575 or 147C)", "国税局 EIN 确认函（CP 575 或 147C）"), description: B("one line on what the business sells", "一句话说明经营内容"),
};

/** Which partner opens this company's account, given which partners are switched on (BANK_PARTNERS). */
export function bankRoute(c: Pick<Company, "country" | "entity">, on: string[]): BankProvider {
  const live = new Set(on.map((x) => x.trim().toLowerCase()));
  // Stripe's Financial Accounts are for US businesses, not people: a sole proprietor's account is theirs to open
  if (c.country === "US" && c.entity !== "sole" && live.has("stripe")) return "stripe";
  if (AIRWALLEX_MARKETS.includes(c.country) && c.entity !== "sole" && live.has("airwallex")) return "airwallex";
  return "packet";
}

/** Stripe's company.structure for the entity (Stripe's own values). */
export function stripeStructure(e: Entity, members?: number | null): string | null {
  switch (e) {
    case "llc": case "pllc": return members === 1 ? "single_member_llc" : "multi_member_llc";
    case "corp": case "pc": case "benefit": return "private_corporation";
    case "nonprofit": return "incorporated_non_profit";
    case "lp": return "limited_partnership";
    case "llp": return "limited_liability_partnership";
    default: return null;
  }
}

/** The merchant category Stripe asks for, from the business's segment. */
export const MCC: Record<string, string> = { restaurant: "5812", retail: "5999", seller: "5999", warehouse: "4225", services: "7399" };

/** The connected account Stripe opens (POST /v1/accounts, form-encoded): the company only. Each owner's identity, the
 *  account's terms and anything Stripe asks for after are collected on Stripe's own page (account link), by the owner. */
export function stripeAccountParams(c: Company, o: { workspace: string }): Record<string, string> {
  const p: Record<string, string> = {
    "country": "US",
    // the platform collects requirements and carries losses, no Stripe dashboard: what Financial Accounts for platforms
    // supports (Stripe: "connected accounts that don't use a Stripe-hosted dashboard")
    "controller[requirement_collection]": "application", "controller[losses][payments]": "application",
    "controller[fees][payer]": "application", "controller[stripe_dashboard][type]": "none",
    "capabilities[transfers][requested]": "true", "capabilities[treasury][requested]": "true",
    "business_type": c.entity === "nonprofit" ? "non_profit" : "company",
    "company[name]": c.name.trim(),
    "business_profile[mcc]": MCC[c.segment ?? ""] ?? "7399",
    "business_profile[product_description]": (c.description ?? c.segment ?? "").slice(0, 500),
    "metadata[workspace]": o.workspace, "metadata[placetta]": "bank",
  };
  const st = stripeStructure(c.entity, c.members);
  if (st) p["company[structure]"] = st;
  if (c.taxId) p["company[tax_id]"] = c.taxId.replace(/\D/g, "");
  if (c.phone) p["company[phone]"] = c.phone;
  if (c.website) p["business_profile[url]"] = c.website;
  if (c.email) p["email"] = c.email;
  if (c.address) {
    p["company[address][line1]"] = c.address.line1; if (c.address.line2) p["company[address][line2]"] = c.address.line2;
    p["company[address][city]"] = c.address.city; if (c.address.region) p["company[address][state]"] = c.address.region;
    if (c.address.postal) p["company[address][postal_code]"] = c.address.postal; p["company[address][country]"] = "US";
  }
  return p;
}

/** The financial account Stripe opens once the treasury capability is active: US dollars, an ABA routing and account
 *  number to receive into, and transfers out. */
export const STRIPE_FA_PARAMS: Record<string, string> = {
  "supported_currencies[]": "usd",
  "features[financial_addresses][aba][requested]": "true",
  "features[inbound_transfers][ach][requested]": "true",
  "features[outbound_payments][ach][requested]": "true", "features[outbound_payments][us_domestic_wire][requested]": "true",
  "features[outbound_transfers][ach][requested]": "true", "features[intra_stripe_flows][requested]": "true",
};

export type BankStatus = "draft" | "identity" | "review" | "open" | "refused" | "packet" | "error";
/** Where an application stands, from the partner's own answer: the treasury capability and what is still due. */
export function stripeStatus(cap: { status?: string; requirements?: { currently_due?: string[]; past_due?: string[]; disabled_reason?: string | null } } | null, fa: { status?: string } | null): BankStatus {
  if (fa?.status === "open") return "open";
  if (!cap) return "error";
  if (cap.status === "active") return "review";   // active: the financial account is opened next (status moves to open)
  if (cap.requirements?.disabled_reason && /rejected/.test(cap.requirements.disabled_reason)) return "refused";
  if ((cap.requirements?.currently_due?.length ?? 0) + (cap.requirements?.past_due?.length ?? 0) > 0) return "identity";
  return "review";
}

export const STATUS_LABEL: Record<BankStatus, Bi> = {
  draft: B("Ready to apply", "可以申请"),
  identity: B("Waiting on you: verify each owner on the partner's page", "等待您：在合作方页面核实每位所有人的身份"),
  review: B("The partner is reviewing the company", "合作方正在审核公司"),
  open: B("Open", "已开户"),
  refused: B("The partner declined the account", "合作方拒绝开户"),
  packet: B("Bank file ready: apply at the bank you choose", "银行开户材料已备好：请到您选择的银行申请"),
  error: B("Couldn't reach the partner. Odelia tries again.", "暂时无法联系合作方，Odelia 会重试。"),
};

/** The bank's file when the owner applies themselves: what every bank asks a company for, from what Placetta holds. */
export function packetFor(c: Company): { have: Bi[]; bring: Bi[] } {
  const have: Bi[] = [], bring: Bi[] = [];
  (c.docs.includes("formation") ? have : bring).push(c.country === "US" ? B("Articles or certificate of formation", "公司章程或设立证书") : c.country === "HK" ? B("Certificate of Incorporation and Business Registration Certificate", "公司注册证明书和商业登记证") : c.country === "CN" ? B("Business license (营业执照)", "营业执照") : B("The company's registration certificate", "公司注册证明"));
  if (c.country === "US") (c.docs.includes("ein") ? have : bring).push(B("The IRS EIN letter (CP 575 or 147C)", "国税局 EIN 确认函（CP 575 或 147C）"));
  bring.push(B("Each owner's government ID, in person or by the bank's video check", "每位所有人的政府签发身份证件（到场或通过银行视频核验）"));
  if (c.entity === "llc" || c.entity === "pllc") bring.push(B("The operating agreement, if the bank asks", "运营协议（如银行要求）"));
  if (c.entity === "corp" || c.entity === "pc" || c.entity === "benefit") bring.push(B("A board resolution naming who may sign on the account", "董事会决议，指定账户签字人"));
  return { have, bring };
}

/* ------------------------------ the company, from what the workspace holds ------------------------------ */

type FactLite = { id?: string; label?: { en?: string }; value?: { en?: string } };
/** The entity from how it's written ("California limited liability company", "Delaware C corporation", "有限公司"). */
export function entityOf(t: string): Entity {
  const s = t.toLowerCase();
  if (/professional limited liability|\bpllc\b/.test(s)) return "pllc";
  if (/limited liability partnership|\bllp\b/.test(s)) return "llp";
  if (/limited liability|\bllc\b|\bl\.l\.c\b|有限责任公司|有限責任公司/.test(s)) return "llc";
  if (/limited partnership|\blp\b/.test(s)) return "lp";
  if (/non-?profit|nonstock|not-for-profit|非营利|非牟利/.test(s)) return "nonprofit";
  if (/benefit corporation|public benefit/.test(s)) return "benefit";
  if (/professional corporation|\bp\.?c\.?\b/.test(s)) return "pc";
  if (/corporation|\binc\b|\bcorp\b|\bltd\b|limited|股份|有限公司/.test(s)) return "corp";
  if (/sole proprietor|个体/.test(s)) return "sole";
  return "other";
}

/** "123 Main St, Suite 4, San Jose, CA 95112" into its parts; null when it can't be read with confidence. */
export function usAddress(t: string): Company["address"] {
  const m = /^\s*(.+?),\s*(?:(.+?),\s*)?([A-Za-z .'-]+),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)\s*(?:,?\s*(?:USA|US|United States))?\s*$/.exec(t);
  if (!m) return null;
  return { line1: m[1].trim(), line2: m[2]?.trim() || null, city: m[3].trim(), region: m[4], postal: m[5], country: "US" };
}

/** The company as Placetta holds it: the business facts (legal name, entity, EIN, address), the workspace's place, and
 *  the kinds of documents on file. A masked or partial number is never sent. */
export function companyFrom(o: { facts: FactLite[]; name?: string | null; country: string; region?: string | null; segment?: string | null; what?: string | null; docs: string[]; email?: string | null }): Company {
  const f = (re: RegExp) => o.facts.find((x) => re.test(x.label?.en ?? "") && (x.value?.en ?? "").trim())?.value?.en?.trim() ?? "";
  const ein = f(/^(ein|federal ein|employer identification)/i);
  const tax = /^\d{2}-?\d{7}$/.test(ein) ? ein : null;
  const addr = f(/^(business address|storefront|address|principal office|mailing address)/i);
  const owners = f(/^owners?$/i);
  return {
    name: f(/^legal name$/i) || (o.name ?? ""), country: o.country, region: o.region ?? null,
    entity: entityOf(f(/^entity/i)), members: /sole member|single member|唯一成员/i.test(owners) ? 1 : null,
    taxId: tax, address: o.country === "US" ? usAddress(addr) : null, segment: o.segment ?? null,
    description: f(/^what you sell$/i) || o.what || null, docs: o.docs, email: o.email ?? null,
  };
}

/* ------------------------------ Airwallex (connected accounts, hosted flow) ------------------------------ */

/** The connected account Airwallex creates (POST /api/v1/accounts/create): the company and the owner's agreement, which
 *  the owner gave in Placetta when they approved the application. Identity is collected on Airwallex's hosted flow. */
// Only the fields Airwallex's onboarding docs show (business_name; an address's address_line1, suburb, state,
// postcode, country_code); the rest the owner gives on Airwallex's page.
export function airwallexAccountBody(c: Company, o: { email: string; workspace: string }) {
  return {
    primary_contact: { email: o.email },
    account_details: { business_details: { business_name: c.name.trim(),
      registration_address: { country_code: c.country, ...(c.address ? { address_line1: c.address.line1, ...(c.address.line2 ? { address_line2: c.address.line2 } : {}), suburb: c.address.city, ...(c.address.region ? { state: c.address.region } : {}), ...(c.address.postal ? { postcode: c.address.postal } : {}) } : {}) } } },
    customer_agreements: { agreed_to_terms_and_conditions: true, agreed_to_data_usage: true },
    metadata: { workspace: o.workspace, placetta: "bank" },
  };
}
/** Where an Airwallex account stands, from its status (its docs: SUBMITTED is pending review; ACTION_REQUIRED is a
 *  request for information; SUSPENDED is final). */
export function airwallexStatus(status: string | null | undefined): BankStatus {
  switch ((status ?? "").toUpperCase()) {
    case "ACTIVE": return "open";
    case "SUBMITTED": return "review";
    case "SUSPENDED": return "refused";
    case "CREATED": case "ACTION_REQUIRED": return "identity";
    default: return "error";
  }
}
