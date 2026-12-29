import type { HqRow } from "../hq";
import * as api from "./api";

/* Opening a workspace asks the server about fifteen things. They used to go one after another, each waiting for the last:
   ten trips there and back, three to four seconds on a good line before anything was drawn (docs/LESSONS.md, 2026-12-27).
   Here they leave together, and src/cloud/Root.tsx reads the answers in the order it always did, so what is asked first
   (a second step, a company's sign-in, 18 or older) still decides first. The server decides either way: until a gate is
   passed it refuses the rest, and an answer that was refused is never looked at. */

/** Nobody may get to read this answer, because a gate stands before it: that isn't an error. */
const quiet = <T,>(p: Promise<T>): Promise<T> => { p.catch(() => undefined); return p; };

/** One workspace: whether its plan is paid, and what stands in it. */
export const room = (id: string) => ({
  id,
  pay: quiet(api.paywallStatus(id)),
  all: quiet(Promise.all([api.listAudit(id), api.getBilling(id), api.listFilings(id), api.listDocs(id), api.listIntegrations(id), api.listLogins(id), api.termsStatus().catch(() => null)])),
});
export type Room = ReturnType<typeof room>;

/** Everything the first screen needs. `last` is the workspace a link names, or the one open here before: its own part
 *  leaves with the rest. */
export const askAll = (email: string, last: string) => ({
  rule: quiet(email ? api.ssoForEmail(email) : Promise.resolve(null)), age: quiet(api.ageStatus()),
  me: quiet(api.whoami()), rows: quiet(api.myWorkspaces()), hq: quiet(api.hqStores().catch(() => [] as HqRow[])),
  room: last ? room(last) : null,
});
