import { currencyOf, money, places } from './money.js';
/**
 * What a company needs on top of what a person needs: a second pair of eyes above an amount, sites that are in and sites that are out,
 * an end to how long things are kept, a cap for every person, and a log that somebody else can read. Nothing here can make a rule of
 * the person looser. It can only be stricter.
 */
export const KEEPS = [0, 30, 90, 180, 365, 730, 2555], TWICE = ['buy', 'send', 'delete', 'secret', 'install'];
const list = v => [...new Set((Array.isArray(v) ? v : String(v ?? '').split(/[\s,;]+/)).map(x => String(x).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^\*\.|^www\./, '').replace(/[/:].*$/, '')).filter(x => /^[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)+$|^localhost$/u.test(x)))].slice(0, 2000);
/** What somebody typed, made safe. Anything that is not a setting is dropped. */
export function company(o = {}) {
  const t = o.two ?? {}, s = o.sites ?? {}, f = o.forward ?? {}, i = o.sso ?? {}, url = v => /^https:\/\/[^\s]+$|^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/[^\s]*)?$/.test(v ?? '') ? String(v).replace(/\/+$/, '') : '';
  return { on: !!o.on, name: String(o.name ?? '').slice(0, 80), two: { on: !!t.on, from: Math.max(0, Math.round(+t.from || 0)), currency: /^[A-Z]{3}$/.test(t.currency ?? '') ? t.currency : null, risks: (t.risks ?? ['buy']).filter(r => TWICE.includes(r)) }, sites: { only: list(s.only), never: list(s.never) }, keep: KEEPS.includes(+o.keep) ? +o.keep : 0, forward: { url: url(f.url), kind: f.kind === 'otel' ? 'otel' : 'lines' }, sso: { issuer: url(i.issuer), client: String(i.client ?? '').slice(0, 300), domains: list(i.domains), roles: Object.fromEntries(Object.entries(i.roles ?? {}).filter(([k, v]) => k && ['manager', 'member', 'auditor'].includes(v)).slice(0, 50)), hours: Math.min(720, Math.max(1, +i.hours || 12)) } };
}
/** The largest amount in what is about to happen, as whole cents, in the money of the place. An order says it itself. Everything else is read the way the person reads it. */
export function amountOf(a, region = 'US') {
  const o = a.order?.total ?? a.input?.total; if (Number.isInteger(o?.minor)) return { minor: o.minor, currency: o.currency ?? currencyOf(region) }; const text = [a.title, a.body, ...(a.lines ?? []).map(l => l.v), typeof o === 'string' ? o : ''].filter(Boolean).join('\n'), hits = text.match(/(?:[€£$¥￥₩₹₺₪₱฿₫৳]|\b(?:[A-Z]{3}|Rs|RM|Rp|kr|zł|lei|CHF|TL)\b)\s?\d[\d.,' \u00a0\u202f]*\d|\d[\d.,' \u00a0\u202f]*\d\s?(?:[€£$¥₩₹₺₪₱฿₫৳]|円|원|元|\b(?:[A-Z]{3}|kr|zł|lei|CHF|TL|Kč)\b)|[€£$¥]\d/g) ?? [];
  return hits.map(h => money(h, region)).filter(Boolean).sort((x, y) => y.minor / 10 ** places(y.currency) - x.minor / 10 ** places(x.currency))[0] ?? null;
}
/** How many people have to say yes. Two when it is one of the kinds the company named, from the amount it named. An amount in other money counts by its number, and one that cannot be read counts as large. */
export function yeses(a, co, region = 'US') { const t = co?.on && co.two; if (!t?.on || !t.risks.includes(a.risk)) return 1; if (!t.from) return 2; const m = amountOf(a, region); if (!m) return a.risk === 'buy' ? 2 : 1; return m.minor / 10 ** places(m.currency) >= t.from ? 2 : 1; }
/** Why this person's yes does not count here, or null. Where two are needed, whoever asked for it is not one of them. */
export function mayNot(a, by, co) { if ((a.needs ?? 1) < 2) return null; if ((a.yes ?? []).some(y => y.id === by.id)) return 'twice'; if (a.asker && a.asker === by.id) return 'own'; return null; }
/** Whether a page may be opened. Under a named site everything below it counts as well. */
export function siteOk(url, co) { if (!co?.on || !co.sites) return true; let h; try { const u = new URL(url); if (!/^https?:$/.test(u.protocol)) return true; h = u.hostname.toLowerCase().replace(/^www\./, ''); } catch { return true; } const under = l => l.some(s => h === s || h.endsWith(`.${s}`)); if (under(co.sites.never)) return false; return !co.sites.only.length || under(co.sites.only); }

/* ───────────── the log, for somebody else to read */
const HEAD = ['n', 'time', 'who', 'asked_by', 'did', 'what', 'target', 'risk', 'answer', 'yes_from', 'ok', 'hash', 'before'];
/** One line of the log in plain words: who did what, who asked for it and who said yes. */
export const entry = (l, name = x => x) => ({ n: l.n, time: new Date(l.at).toISOString(), who: name(l.handId) ?? '', asked_by: l.asker ? name(l.asker) : '', did: l.tool ?? '', what: l.what ?? '', target: l.target ?? '', risk: l.risk ?? '', answer: l.verdict ?? '', yes_from: (l.by ?? []).map(name).join(', '), ok: l.ok !== false, hash: l.hash, before: l.prev });
const cell = v => { const s = String(v ?? ''), t = /^[=+@\t\r-]/.test(s) ? `'${s}` : s; return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
export function logAs(kind, rows, name) { const l = rows.map(r => entry(r, name)); if (kind === 'csv') return [HEAD.join(','), ...l.map(e => HEAD.map(k => cell(e[k])).join(','))].join('\n') + '\n'; if (kind === 'otel') return JSON.stringify(otel(l)); return l.map(e => JSON.stringify(e)).join('\n') + (l.length ? '\n' : ''); }
/** The same in the shape OpenTelemetry collectors take: Datadog, Grafana, Splunk, Elastic, Sentinel. */
export const otel = l => ({ resourceLogs: [{ resource: { attributes: [{ key: 'service.name', value: { stringValue: 'meg' } }] }, scopeLogs: [{ scope: { name: 'meg.log' }, logRecords: l.map(e => ({ timeUnixNano: `${Date.parse(e.time)}000000`, severityNumber: e.answer === 'never' || !e.ok ? 13 : 9, severityText: e.answer === 'never' || !e.ok ? 'WARN' : 'INFO', body: { stringValue: `${e.who}: ${e.what}` }, attributes: Object.entries(e).map(([key, v]) => ({ key: `meg.${key}`, value: typeof v === 'boolean' ? { boolValue: v } : typeof v === 'number' ? { intValue: String(v) } : { stringValue: String(v) } })) })) }] }] });
