import { createContext, useContext, type ReactNode } from "react";
import type { Bi } from "./bi";
import { useApp } from "./ctx";
import { I } from "./uiBase";

/* What a settings page is made of: a group of rows, its button, its switch, and the PIN that can stand before them. On their own so
   what borrows one of them (src/OdeliaNetwork.tsx, Growth, InviteGift) doesn't bring the whole of Settings with it. */

/** place: the spot Odelia points at when she brings someone here (src/appPlaces.ts, data-place) */
export type Row = { label: Bi; sub?: ReactNode; right?: ReactNode; pick?: () => void; place?: string };
export function Group({ id, title, note, rows, children, hidden }: { id: string; title: Bi; note?: Bi; rows?: Row[]; children?: ReactNode; hidden?: boolean }) {
  const { b } = useApp();
  if (hidden) return null;
  return (
    <section className="sg" id={"set-" + id}>
      <h2>{b(title)}</h2>
      {note && <p className="sg-note">{b(note)}</p>}
      {rows && rows.length > 0 && (
        <ul className="sg-list">
          {rows.map((r, i) => (
            <li key={i} className={"sg-row" + (r.pick ? " pick" : "")} onClick={r.pick} data-place={r.place}>
              <span className="sg-tx"><b>{b(r.label)}</b>{r.sub && <small>{r.sub}</small>}</span>
              {r.right && <span className="sg-r">{r.right}</span>}
            </li>
          ))}
        </ul>
      )}
      {children}
    </section>
  );
}

/* The settings PIN: when it's on and not unlocked, sensitive controls ask for it first. */
export type PinCtx = { locked: boolean; guard: (fn: () => void) => void };
export const PinLock = createContext<PinCtx>({ locked: false, guard: fn => fn() });
export const usePin = () => useContext(PinLock);

/** A settings button: quiet is a text button, line and ink are the app's pills, warm is a quiet one for what removes
 *  or ends something (Disconnect, Delete my account), never red. */
export const Btn = ({ children, onClick, kind = "quiet", disabled, guard }: { children: ReactNode; onClick: () => void; kind?: "quiet" | "ink" | "line" | "warm"; disabled?: boolean; guard?: boolean }) => {
  const pin = usePin();
  const locked = guard && pin.locked;
  return <button type="button" className={"sbtn " + (kind === "warm" ? "quiet warm" : kind) + (locked ? " pinned" : "")} onClick={() => (guard ? pin.guard(onClick) : onClick())} disabled={disabled}>{locked && <I.lock />}{children}</button>;
};

export function Toggle({ on, set, label, disabled }: { on: boolean; set: (v: boolean) => void; label: string; disabled?: boolean }) {
  return <label className="switch" onClick={e => e.stopPropagation()}><input type="checkbox" checked={on} disabled={disabled} onChange={e => set(e.target.checked)} aria-label={label} /><i /></label>;
}
