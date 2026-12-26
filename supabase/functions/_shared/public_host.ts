// Is an address on the public internet? The one test every way out of Placetta uses: a connected app's server and a
// mailbox (_shared/mcp.ts), a page Odelia reads (functions/browse) and her own browser (worker/filer/src/web.ts). An
// address that can't be read is never trusted. No imports, so Deno and Node share it. Tests: mcp_resolve_test.ts,
// mcp_test.ts.

export const ipv4 = (s: string): number[] | null => {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s);
  if (!m) return null;
  const p = m.slice(1).map(Number);
  return p.every((n) => n <= 255) ? p : null;
};

/** A v4 address in a range that isn't the public internet: this host, private networks, shared address space,
 *  link-local (cloud metadata lives at 169.254.169.254), documentation and benchmark ranges, multicast, reserved. */
function privateV4([a, b, c]: number[]): boolean {
  return a === 0 || a === 10 || a === 127 || a >= 224
    || (a === 100 && b >= 64 && b <= 127)
    || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168)
    || (a === 192 && b === 0 && (c === 0 || c === 2))
    || (a === 192 && b === 88 && c === 99)
    || (a === 198 && (b === 18 || b === 19))
    || (a === 198 && b === 51 && c === 100)
    || (a === 203 && b === 0 && c === 113);
}

/** The eight 16-bit groups of a v6 address (with any v4 tail turned into two groups), or null when it isn't one. */
function ipv6(s: string): number[] | null {
  let t = s.toLowerCase().replace(/^\[|\]$/g, "").replace(/%.*$/, "");
  const tail = /(\d{1,3}(?:\.\d{1,3}){3})$/.exec(t);
  if (tail) {
    const v4 = ipv4(tail[1]);
    if (!v4) return null;
    t = t.slice(0, -tail[1].length) + `${((v4[0] << 8) | v4[1]).toString(16)}:${((v4[2] << 8) | v4[3]).toString(16)}`;
  }
  if (!/^[0-9a-f:]+$/.test(t) || (t.match(/::/g) ?? []).length > 1) return null;
  const [head, rest] = t.includes("::") ? t.split("::") : [t, null];
  const left = head ? head.split(":") : [], right = rest ? rest.split(":") : [];
  const fill = rest === null ? 0 : 8 - left.length - right.length;
  if (fill < 0 || (rest === null && left.length !== 8)) return null;
  const groups = [...left, ...Array(fill).fill("0"), ...right];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
  return groups.map((g) => parseInt(g, 16));
}

/** True for any address that isn't somewhere on the public internet (v4 or v6, including v4 tucked inside v6). */
export function privateIp(addr: string): boolean {
  const v4 = ipv4(addr);
  if (v4) return privateV4(v4);
  const g = ipv6(addr);
  if (!g) return true;   // not an address we can read: never trust it
  const v4in = (hi: number, lo: number) => privateV4([hi >> 8, hi & 255, lo >> 8, lo & 255]);
  if (g.slice(0, 7).every((x) => x === 0)) return true;                                   // :: and ::1
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) return v4in(g[6], g[7]);    // ::ffff:a.b.c.d
  if (g.slice(0, 6).every((x) => x === 0)) return v4in(g[6], g[7]);                       // ::a.b.c.d (old form)
  if (g[0] === 0x64 && g[1] === 0xff9b) return v4in(g[6], g[7]);                          // NAT64
  if (g[0] === 0x2002) return v4in(g[1], g[2]);                                           // 6to4
  if (g[0] === 0x2001 && g[1] === 0) return true;                                         // Teredo
  if (g[0] === 0x2001 && g[1] === 0xdb8) return true;                                     // documentation
  if (g[0] === 0x100 && g[1] === 0 && g[2] === 0 && g[3] === 0) return true;              // discard
  if ((g[0] & 0xfe00) === 0xfc00) return true;                                            // unique local
  if ((g[0] & 0xffc0) === 0xfe80 || (g[0] & 0xffc0) === 0xfec0) return true;              // link-local, site-local
  if ((g[0] & 0xff00) === 0xff00) return true;                                            // multicast
  return false;
}

/** Names that only mean something inside a network. */
export const LOCAL_NAMES = /(^|\.)(localhost|local|localdomain|internal|intranet|lan|home|corp|home\.arpa|in-addr\.arpa|ip6\.arpa)$/i;

/** What a host is, from its spelling and the addresses its name points to right now (looked up by whoever asks). */
export async function hostIs(host: string, lookup: (h: string) => Promise<string[]>): Promise<"ok" | "private" | "unreachable"> {
  const h = String(host ?? "").trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (ipv4(h) || h.includes(":")) return privateIp(h) ? "private" : "ok";
  if (!h.includes(".") || LOCAL_NAMES.test(h)) return "private";
  let addrs: string[]; try { addrs = await lookup(h); } catch { return "unreachable"; }
  return !addrs.length ? "unreachable" : addrs.some(privateIp) ? "private" : "ok";
}
