// The two tables in memory, with the same rules as table.sql: one crew per code, one number per person, nothing readable that wasn't meant to be.
export function fakedb(now = () => Date.now()) {
  const crews = new Map(), people = new Map(); const uid = () => globalThis.crypto.randomUUID();
  return { crews, all: people,
    crew: async (code) => crews.get(code) ?? null, open: async (row) => { crews.set(row.code, { shop: "", l: 0, city: "", a: {}, paid: null, made: new Date(now()).toISOString(), ...(crews.get(row.code) ?? {}), ...structuredClone(row) }); if (!people.has(row.code)) people.set(row.code, []); },
    clear: async (before) => { for (const [k, c] of crews) if (!c.paid && c.made < before) { crews.delete(k); people.delete(k); } },
    flood: async (after) => [...crews.values()].filter((c) => !c.paid && c.made > after).length > 1500 || [...people.values()].flat().filter((p) => p.made > after).length > 20000,
    people: async (code) => structuredClone(people.get(code) ?? []).sort((a, b) => a.n - b.n),
    add: async (rows) => rows.map((r) => { const l = people.get(r.code); if (!l) throw new Error("db 409 no such crew"); if (l.some((p) => p.n === r.n)) throw new Error("db 409 duplicate key"); if (r.who.length > 400) throw new Error("db 400"); const p = { id: uid(), lang: null, how: null, at: null, what: null, contact: null, gone: false, made: new Date(now()).toISOString(), ...r }; l.push(p); return structuredClone(p); }),
    change: async (code, id, patch) => { const p = (people.get(code) ?? []).find((q) => q.id === id); return p ? structuredClone(Object.assign(p, patch)) : null; } };
}
