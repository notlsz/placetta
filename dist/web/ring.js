import { app, html, set, useApp, useEffect, useState } from './lib.js';
/** The door to the fight. What is behind it is fetched when somebody is about to open it. */
let got = null; const get = () => got ??= import('./fight.js');
export const soon = () => get().then(m => m.ready()).catch(() => {});
/** what: { photo }, { paper }, { big } or { friend }. */
export const ring = (what, more) => get().then(m => m.fight(what, more));
export function RingHost(more) { useApp(); const [M, setM] = useState(null); useEffect(() => { if (app.ring && !M) get().then(m => setM(m)); }, [app.ring]); return app.ring && M ? html`<${M.RingHost} ...${more} />` : null; }
export const close = () => set({ ring: null });
