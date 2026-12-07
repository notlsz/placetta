// deno test -A supabase/functions/_shared/mcp_resolve_test.ts
// A name a person typed is looked up before Placetta connects to it, even where the runtime can't look names up
// (DNS-over-HTTPS), and a public-looking name that points inside a private network is refused (Muse's SSRF rule).
import { deepStrictEqual as assertEquals, ok as assert, rejects } from "node:assert";
import { assertPublicHost, dohResolve, guardUrl, McpError, type Net } from "./mcp.ts";

/** A DNS-over-HTTPS server that answers from a table: name -> A and AAAA records (a CNAME first when given). */
function doh(table: Record<string, { a?: string[]; aaaa?: string[]; cname?: string; nx?: boolean }>, o: { down?: string[] } = {}): typeof fetch {
  return (async (input: string | URL | Request) => {
    const u = new URL(String(input));
    if ((o.down ?? []).some((d) => u.hostname === d)) return new Response("busy", { status: 503 });
    const name = u.searchParams.get("name") ?? "", type = u.searchParams.get("type");
    const row = table[name];
    if (!row || row.nx) return Response.json({ Status: 3 });
    const code = type === "A" ? 1 : 28;
    const addrs = (type === "A" ? row.a : row.aaaa) ?? [];
    return Response.json({ Status: 0, Answer: [...(row.cname ? [{ type: 5, data: row.cname }] : []), ...addrs.map((data) => ({ type: code, data }))] });
  }) as typeof fetch;
}

Deno.test("DNS-over-HTTPS gives the addresses at the end of a CNAME chain, A and AAAA", async () => {
  const f = doh({ "mcp.example.com": { cname: "edge.cdn.example.net.", a: ["93.184.216.34"], aaaa: ["2606:2800:220:1:248:1893:25c8:1946"] } });
  assertEquals(await dohResolve("mcp.example.com", f), ["93.184.216.34", "2606:2800:220:1:248:1893:25c8:1946"]);
  assertEquals(await dohResolve("missing.example.com", f), []);
});

Deno.test("when Cloudflare is down Google answers; when both are, nothing is let through on its spelling", async () => {
  const table = { "mcp.example.com": { a: ["93.184.216.34"] } };
  assertEquals(await dohResolve("mcp.example.com", doh(table, { down: ["cloudflare-dns.com"] })), ["93.184.216.34"]);
  assertEquals(await dohResolve("mcp.example.com", doh(table, { down: ["cloudflare-dns.com", "dns.google"] })), null);
});

Deno.test("a public-looking name that points inside a private network is refused", async () => {
  const at = (addrs: string[]) => async () => addrs;
  for (const inside of [["10.0.0.5"], ["169.254.169.254"], ["127.0.0.1"], ["192.168.1.1"], ["172.16.4.4"], ["100.64.0.1"], ["::1"], ["fd00::1"], ["::ffff:10.0.0.1"], ["64:ff9b::a00:1"], ["2002:a00:1::"], ["93.184.216.34", "10.0.0.5"]]) {
    await rejects(assertPublicHost("innocent.example.com", at(inside)), (e: unknown) => e instanceof McpError && e.code === "private_address", inside.join(","));
  }
  await assertPublicHost("imap.example.com", at(["93.184.216.34"]));
  await rejects(assertPublicHost("nowhere.example.com", at([])), (e: unknown) => e instanceof McpError && e.code === "unreachable");
});

Deno.test("a typed address or a local name is refused before any lookup", async () => {
  let looked = 0;
  const count = async () => { looked++; return ["93.184.216.34"]; };
  for (const h of ["127.0.0.1", "10.1.2.3", "[::1]", "localhost", "mail.internal", "printer.local", "intranet"]) {
    await rejects(assertPublicHost(h, count), (e: unknown) => e instanceof McpError && e.code === "private_address", h);
  }
  assertEquals(looked, 0);
  await assertPublicHost("93.184.216.34", count);
});

Deno.test("a connected app's server: the guard refuses the private address the name resolves to", async () => {
  const net: Net = { fetch, resolve: async (h) => (h === "evil.example.com" ? ["169.254.169.254"] : ["93.184.216.34"]) };
  await rejects(guardUrl(net, "https://evil.example.com/mcp"), (e: unknown) => e instanceof McpError && e.code === "private_address");
  assert((await guardUrl(net, "https://good.example.com/mcp")).hostname === "good.example.com");
});
