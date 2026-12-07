import { FORMS } from "../forms/registry";
import { MAJOR } from "../licenses/major";
import { VISA_SOURCES } from "../visas/routes";

/* ------------------------------------------------------------------ *
 * The official agency registry, as hosts: where a filing, a message to an
 * agency or a link in a reply may point. A host is official when it's a
 * government's own (.gov, .mil, .us, gov.xx and the like) or when it's
 * the host of a form in Placetta's forms library (src/forms/registry.ts),
 * whose every link was copied from the agency's own page. The server's
 * filing destinations (supabase/functions/file/destinations.ts) hold the
 * same line for what is actually sent.
 * ------------------------------------------------------------------ */

export const hostOf = (url: string): string => {
  try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(url) ? url : "https://" + url); return /^https?:$/.test(u.protocol) ? u.hostname.toLowerCase().replace(/^www\./, "").replace(/\.$/, "") : ""; } catch { return ""; }
};

/** A government's own host: .gov, .mil, .us, a country's gov or gob or gouv second level, a city or county domain
 *  Placetta knows is the agency's own. */
/** .us alone isn't a government's: anyone can register one. Only the locality names under a state's code are
 *  (ci.sanjose.ca.us, co.santa-clara.ca.us, state.ca.us). */
/** Government namespaces that aren't "gov.xx": each is reserved to that government, so any host under it is its own.
 *  Austria's gv.at, Switzerland's admin.ch, Uruguay's gub.uy, Belgium's fgov.be, Germany's bund.de, Scotland's and
 *  Wales's gov.scot and gov.wales, Québec's gouv.qc.ca and the other provinces' gov.xx.ca. (2026-12-03: a research job
 *  in a country not verified could not save what it read on oesterreich.gv.at or gub.uy: "not a government host".)
 *  A government with no namespace of its own (Iceland's utl.is, Liechtenstein's llv.li) is not here: its hosts join
 *  the registry one at a time, each from a page that is already official (docs/WORLD.md). */
const GOV_NAMESPACE = /(^|\.)(gv\.at|admin\.ch|gub\.uy|fgov\.be|bund\.de|gov\.scot|gov\.wales|gouv\.qc\.ca|gov\.[a-z]{2}\.ca)$/i;
export const governmentHost = (h: string) => /\.(gov|mil)$/i.test(h) || /\.[a-z]{2}\.us$/i.test(h) || /(^|\.)(gov|gob|gouv|govt|go|gc)\.[a-z]{2}$/i.test(h) || /(^|\.)(gov\.uk|gov\.cn|gc\.ca|canada\.ca|europa\.eu)$/i.test(h) || GOV_NAMESPACE.test(h)
  || /(^|\.)(sccgov\.org|acgov\.org|sfgov\.org|nyc\.gov|lacounty\.gov|houstontx\.gov|sanjoseca\.gov)$/i.test(h);

let HOSTS: Set<string> | null = null;
/** Every host the forms library links to (the agencies' portals, PDFs and pages). */
export function agencyHosts(): Set<string> {
  if (HOSTS) return HOSTS;
  const out = new Set<string>();
  for (const f of FORMS) for (const u of [f.url, f.info, (f as { pdf?: string }).pdf]) { const h = u ? hostOf(u) : ""; if (h) out.add(h); }
  // the licence and visa libraries' sources: regulators and ministries whose domains no pattern knows (sfc.hk, bamf.de)
  for (const u of [...MAJOR.flatMap(m => [m.url, m.proof.read, ...(m.more ?? []).map(x => x.proof.read)]), ...VISA_SOURCES.map(v => v.read)]) { const h = hostOf(u); if (h) out.add(h); }
  return (HOSTS = out);
}

/** On the registry: the host, or a parent of it, is an agency's (a portal's subdomain counts as the portal). */
export function registeredHost(h: string): boolean {
  if (!h) return false;
  const all = agencyHosts();
  for (let x = h; x.includes("."); x = x.slice(x.indexOf(".") + 1)) if (all.has(x)) return true;
  return false;
}

/** Where a filing or an agency's address may point: a government host or one in the registry. */
export const agencyHostOk = (h: string) => !!h && (governmentHost(h) || registeredHost(h));
export const agencyUrlOk = (url: string) => agencyHostOk(hostOf(url));
/** An email address at an agency: its domain is a government host or a registry host. */
export const agencyEmail = (email: string) => agencyHostOk(String(email ?? "").toLowerCase().split("@")[1] ?? "");

/** Placetta's own hosts. */
export const placettaHost = (h: string) => /(^|\.)placetta\.(com|ai|app)$/i.test(h);

// a bare name counts as a site only with a top-level domain people use for sites, so "lease.pdf" or "v2.3" isn't one
const BARE_HOST = /(?<![@\w.-])((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:com|net|org|io|co|ai|app|dev|info|biz|us|cn|hk|mo|tw|uk|ca|au|nz|de|fr|es|it|nl|jp|kr|sg|my|in|me|xyz|site|online|shop|store|link|page|example|gov|edu|mil))(?![\w-])/gi;
/** Every site a piece of text names: the hosts of its links and its bare names ("pay-ca-permits.com/fees"). The
 *  domains of email addresses aren't sites here; emailsIn finds those. */
export function hostsIn(text: string): string[] {
  const t = String(text ?? ""), out = new Set<string>();
  for (const m of t.matchAll(/\bhttps?:\/\/[^\s<>"'`)\]}]+/gi)) { const h = hostOf(m[0]); if (h) out.add(h); }
  for (const m of t.replace(/\bhttps?:\/\/[^\s<>"'`)\]}]+/gi, " ").matchAll(BARE_HOST)) out.add(m[1].toLowerCase().replace(/^www\./, ""));
  return [...out];
}
