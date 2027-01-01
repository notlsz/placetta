export type Airfield = { code: string; city: string; name: string; country: string; zh: string };
export const AIRFIELDS: Airfield[];
export const isoOf: (country: string) => string;
export const airfield: (code?: string | null) => Airfield | null;
export const airfieldLabel: (a: Airfield, zh?: boolean) => string;
export function findAirfields(q: string, limit?: number): Airfield[];
export function airfieldOf(text?: string | null): Airfield | null;
