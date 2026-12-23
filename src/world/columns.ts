/** A row of the function world_says (migration 20261223150000_world_facts.sql): one standing fact of world_facts, as anyone
 *  may read it (src/world/facts.ts). Apart from the facts themselves, so the app's first load asks for them without
 *  carrying them. */
export interface WorldRow { cc: string; topic: string; kind?: string; say_en: string; say_zh: string; quote: string; url: string; agency_en: string; agency_zh: string; read_at: string }
