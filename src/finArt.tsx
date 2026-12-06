/* Finances' own drawings: one family of icons and illustrations made for this page, in the manner of Claude's
   finances (a quiet line, rounded ends, one weight everywhere) and never anyone's logo. Each linked app shows what it
   does (books, a register, an online shop, a bank), not its maker's mark: the name beside it says whose it is.
   Every stroke keeps 1.6px at any size (vector-effect, src/fine.css .fi), so a 16px chip and a 30px card match. */
import type { IntegrationKind } from "./cloud/api";

type P = { size?: number; className?: string };
const svg = (size: number, view: number, className: string | undefined, kids: React.ReactNode) => (
  <svg className={"fi" + (className ? " " + className : "")} width={size} height={size} viewBox={`0 0 ${view} ${view}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kids}</svg>
);

/** A drawing moved by (dx, dy) in its own grid, so what it draws sits on its frame's center, not only its box (Dec 5,
 *  the founder: "make sure they are centered"). The amounts were measured from each drawing's bounding box in the
 *  browser; scripts/fit-check.mjs --align checks them (a Finances drawing more than 1px off its frame's center). */
const at = (dx: number, dy: number, kids: React.ReactNode) => <g transform={`translate(${dx} ${dy})`}>{kids}</g>;

export type GoalId = "accounts" | "where" | "recurring" | "bills" | "budget" | "opening" | "cushion" | "uneven" | "tax" | "licenses" | "payroll" | "margin";

/** What each goal is about, drawn on a 32 grid. */
const GOAL: Record<GoalId, React.ReactNode> = {
  // a bank: every account in one place
  accounts: at(0, -1, <><path d="M5 12.5 16 6l11 6.5Z" /><path d="M6.5 14.5h19M9 16v7M14 16v7M18 16v7M23 16v7M6 25.5h20M4.5 28h23" /></>),
  // three bars: where the money goes
  where: at(0, -2.25, <><rect x="6.5" y="16" width="5" height="10" rx="1.5" /><rect x="13.5" y="8.5" width="5" height="17.5" rx="1.5" /><rect x="20.5" y="12.5" width="5" height="13.5" rx="1.5" /><path d="M4.5 28h23" /></>),
  // round and round, with a coin in the middle: what repeats
  recurring: at(0, 0.98, <><path d="M25.5 16a9.5 9.5 0 1 1-2.8-6.7" /><path d="M23.5 4.5v5.2h-5.2" /><circle cx="16" cy="16" r="3" /></>),
  // a calendar with its days marked
  bills: at(0, 0.25, <><rect x="5.5" y="7.5" width="21" height="19" rx="3" /><path d="M5.5 12.5h21M11 5v5M21 5v5M10 17h3.5M18.5 17H22M10 21.5h3.5" /></>),
  // a pie with a slice lifted: what each part may spend
  budget: at(-0.25, 0.25, <><path d="M15 17V7a10 10 0 1 0 10 10Z" /><path d="M17.5 14.5v-10a10 10 0 0 1 10 10Z" /></>),
  // a shop with its awning: what a new store costs
  opening: <><path d="M6 11.5 8.5 6h15l2.5 5.5" /><path d="M6 11.5c0 2.6 5 2.6 5 0c0 2.6 5 2.6 5 0c0 2.6 5 2.6 5 0c0 2.6 5 2.6 5 0" /><path d="M8 14.5V26h16V14.5M13.5 26v-6h5v6" /></>,
  // a shield: money kept back for a bad month
  cushion: at(0, 0.25, <><path d="M16 4.5 25 8v7.5c0 5.5-3.8 9.5-9 11.5-5.2-2-9-6-9-11.5V8Z" /><path d="m12 16 3 3 5.5-6" /></>),
  // a line that rises and falls: sales that come unevenly
  uneven: <><path d="M5 5v22h22" /><path d="m8.5 20.5 4.5-6 4 3.5 5-8.5 3.5 4.5" /></>,
  // a list with two done: tax time
  tax: at(0.25, -0.25, <><path d="M13.5 9H26M13.5 16H26M13.5 23H22" /><path d="m5.5 9 1.8 1.8 3.2-3.6M5.5 16l1.8 1.8 3.2-3.6" /><circle cx="8" cy="23" r="2.3" /></>),
  // a certificate with its seal: what licenses cost
  licenses: at(0, -1, <><rect x="5" y="6" width="22" height="15.5" rx="2" /><path d="M9 11h14M9 15h7" /><circle cx="21" cy="21" r="3.5" /><path d="m19 24 -1 4 3-1.5 3 1.5-1-4" /></>),
  // two people: payroll and staff
  payroll: at(-0.25, -0.7, <><circle cx="12" cy="11" r="3.6" /><path d="M5.5 26c0-4.6 2.9-7.6 6.5-7.6s6.5 3 6.5 7.6" /><circle cx="21.5" cy="12.5" r="3" /><path d="M20.2 18.6c3.5-.6 6.8 1.9 6.8 6.4" /></>),
  // a gauge: how much of each sale is kept
  margin: at(0, -1.1, <><path d="M5.5 22a10.5 10.5 0 0 1 21 0" /><path d="M16 22 21.5 15M8.6 14.5l1.4 1.2M16 10.8v1.8M23.4 14.5 22 15.7" /><circle cx="16" cy="22" r="1.4" /></>),
};
export const GoalIcon = ({ id, size = 30, className }: P & { id: GoalId }) => svg(size, 32, className, GOAL[id]);

/** The three promises on the link page: read only, signed in on their page, unlink and she stops. */
const PROMISE = {
  read: <><path d="M2.5 12C5 7.6 8.4 5.5 12 5.5s7 2.1 9.5 6.5C19 16.4 15.6 18.5 12 18.5S5 16.4 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>,
  lock: at(0, -0.25, <><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" /></>),
  // two links of a chain, pulled apart: unlink and she stops reading
  unlink: <><rect x="2.4" y="14.3" width="10" height="5.4" rx="2.7" transform="rotate(-45 7.4 17)" /><rect x="11.6" y="4.3" width="10" height="5.4" rx="2.7" transform="rotate(-45 16.6 7)" /><path d="M10.2 10.2 8.7 8.7M13.8 13.8l1.5 1.5" /></>,
};
export const PromiseIcon = ({ kind, size = 24, className }: P & { kind: keyof typeof PROMISE }) => svg(size, 24, className, PROMISE[kind]);

/** What each app does, never its maker's mark: a ledger, an invoice, a card reader, a receipt with a clock (sales and
 *  hours), a shop window with a price tag, a register on its stand, a bank. */
type AppKind = IntegrationKind | "bank";
const APP: Partial<Record<AppKind, { cat: "books" | "till" | "web" | "bank"; d: React.ReactNode }>> = {
  quickbooks: { cat: "books", d: at(0, -0.31, <><path d="M12 6.5C9.5 5 6.5 4.8 4 5.5v13c2.5-.7 5.5-.5 8 1 2.5-1.5 5.5-1.7 8-1v-13c-2.5-.7-5.5-.5-8 1Z" /><path d="M12 6.5v13M6.5 9h3M6.5 12h3M14.5 9h3M14.5 12h3" /></>) },
  xero: { cat: "books", d: at(-0.75, 0, <><path d="M7 3.5h7.5l4 4v13H7Z" /><path d="M14.5 3.5v4h4M9.5 11h6M9.5 14h6M9.5 17H13" /></>) },
  square: { cat: "till", d: <><rect x="6" y="3.5" width="12" height="17" rx="2.5" /><rect x="8.5" y="6" width="7" height="4.5" rx="1" /><path d="M9.5 14h.01M12 14h.01M14.5 14h.01M9.5 17h.01M12 17h.01M14.5 17h.01" /></> },
  toast: { cat: "till", d: at(-0.75, 0, <><path d="M4 3.5h8.5v17l-1.4-1-1.4 1-1.4-1-1.4 1-1.4-1-1.5 1Z" /><path d="M6.5 8h3.5M6.5 11.5h3.5" /><circle cx="17.5" cy="15.5" r="4" /><path d="M17.5 13.5v2l1.3 1" /></>) },
  shopify: { cat: "web", d: at(0, 0.5, <><rect x="3.5" y="4.5" width="17" height="14" rx="2.5" /><path d="M3.5 8.5h17" /><path d="M9 12h4.2l1.8 1.8-1.8 1.8H9Z" /></>) },
  clover: { cat: "till", d: at(0, 0.5, <><rect x="4" y="3.5" width="16" height="11.5" rx="2" /><path d="M7.5 7.5h5M7.5 10.5h3M9.5 15l-1 4.5h7l-1-4.5M6.5 19.5h11" /></>) },
  bank: { cat: "bank", d: at(0, -0.25, <><path d="M4 9.5 12 5l8 4.5Z" /><path d="M5 11h14M7 12.5v5M10.3 12.5v5M13.7 12.5v5M17 12.5v5M5 19.5h14" /></>) },
};
/** An app's tile: its job drawn on a soft square in its kind's color (books, tills, online, banks). */
export function AppMark({ kind, size = 36 }: { kind: AppKind; size?: number }) {
  const a = APP[kind] ?? APP.bank!;
  return <span className={"fi-tile c-" + a.cat} style={{ width: size, height: size }}>{svg(Math.round(size * 0.58), 24, undefined, a.d)}</span>;
}

/** The pictures over each step, drawn by hand in the same line: an open ledger with its coins (what to work on) and a
 *  safe (linking, read only). */
export function Illustration({ kind }: { kind: "goals" | "link" }) {
  return kind === "goals" ? (
    <svg className="fi-art" width="128" height="96" viewBox="0 0 128 96" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><g transform="translate(-2.5 -5.65)">
      <path d="M14 28c12.5-6 26-6.4 40-.4v46c-14-6-27.5-5.6-40 .3Z" />
      <path d="M54 27.6c14-6 27.4-5.6 40 .4v45.9c-12.5-5.9-26-6.3-40-.3" />
      <path d="M22 38.5c8.5-2.6 17-2.8 25-.6M22 47c8.5-2.6 17-2.8 25-.6M22 55.5c5.5-1.6 11-1.8 16.5-.6" />
      <path d="m62.5 57.5 7.5-7.8 6.2 4.6 10.3-12.6" /><path d="M81.4 41.6h5.1v5" />
      <ellipse cx="108" cy="80" rx="11" ry="4" /><path d="M97 80v-6.4M119 80v-6.4" /><ellipse cx="108" cy="73.6" rx="11" ry="4" />
      <path d="M97 73.6v-6.4M119 73.6v-6.4" /><ellipse cx="108" cy="67.2" rx="11" ry="4" />
      <path d="M104.5 66.6c1.9-.9 5.1-.9 7 0" />
    </g></svg>
  ) : (
    <svg className="fi-art" width="128" height="96" viewBox="0 0 128 96" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><g transform="translate(-0.1 -0.56)">
      <path d="M30.5 14.5c22-1.2 45-1.2 67 .2 1.6 18 1.8 40.5.3 61.6-22 1.3-45 1.2-67.3-.2-1.5-20.3-1.5-41.3 0-61.6Z" />
      <path d="M38.5 22.5c17-.8 34-.8 51 .1 1 14.5 1.1 31.8.1 46.3-17 .9-34 .8-51.2-.1-.9-15.3-.9-31.3.1-46.3Z" />
      <circle cx="64" cy="45.5" r="12.5" /><circle cx="64" cy="45.5" r="3" />
      <path d="M64 30.5v2.5M64 58v2.5M49 45.5h2.5M76.5 45.5H79M66.2 43.3l5.6-5.6" />
      <path d="M86 38v15" /><path d="M38 77v6.5M90 77v6.5" />
    </g></svg>
  );
}

/** A bank's mark on the intro's illustration cards. Made-up banks with made-up marks. */
export function MadeUpBank({ n }: { n: 1 | 2 | 3 }) {
  const d = n === 1 ? <path d="M6 18V10a6 6 0 0 1 12 0v8M10 18v-6a2 2 0 0 1 4 0v6" />
    : n === 2 ? <path d="M5 9c2.3-2 4.7-2 7 0s4.7 2 7 0M5 13.5c2.3-2 4.7-2 7 0s4.7 2 7 0M5 18c2.3-2 4.7-2 7 0s4.7 2 7 0" />
    : <path d="M12 19.5c-4.5-2.2-6.5-6-5-11.5 5.5-.5 9.5 1.5 11 6.3-1.6 3.3-3.6 4.6-6 5.2ZM12 19.5c-.3-3.6.8-6.7 3.4-9.4" />;
  const nudge: Record<1 | 2 | 3, [number, number]> = { 1: [0, 1], 2: [0, -1.5], 3: [-0.25, -1.71] };
  return <span className={"fi-bank b" + n}>{svg(20, 24, undefined, at(...nudge[n], d))}</span>;
}
