// Types for plan.js (bundled from src/plan/preview.ts by scripts/build-agent.mjs). Kept by hand: what partner-api uses.
type Bi = { en: string; zh: string };
export type PreviewApp = { id: string; name: Bi; agency: Bi; level: "federal" | "state" | "county" | "city"; fees: { label: Bi; amount: number; tbd?: boolean }[]; est?: Bi; source: { label: string; url: string } };
export declare function previewPlan(what: string, where: string, opening?: string, o?: { entity?: string; buildout?: boolean; today?: string }): { apps: PreviewApp[]; fees: number; varies: number };
export declare function stateOf(where: string): string | undefined;
/** Loads the open places database from the site (src/geo/gazetteer.ts); false when it can't be fetched in time. */
export declare function preloadGazetteer(url?: string, ms?: number): Promise<boolean>;
/** src/agentQuote.ts: a priced quote for an agent's buyer, and an order (a plan_requests row and the agent's answer). */
export declare class QuoteError extends Error { code: string }
export declare function agentQuote(input: Record<string, unknown>, today: string): Record<string, unknown>;
export declare function agentOrder(input: Record<string, unknown>, o: { today: string; ref: string; clientId: string; via: "mcp" | "api"; userAgent?: string }): { row: Record<string, unknown>; answer: Record<string, unknown> };
export declare function orderRef(bytes: Uint8Array): string;
/** src/agentSetup.ts: the intake questions an agent asks, and the account it sets up (pending until the owner approves). */
export declare function agentSetupQuestions(input: Record<string, unknown>): Record<string, unknown>;
export declare function agentSetup(input: Record<string, unknown>, today: string): { row: Record<string, unknown>; answer: Record<string, unknown> };
