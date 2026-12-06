// OAuth state (shared.ts): signed with OAUTH_STATE_SECRET when it's set, otherwise with a key derived from the service
// role key, so the sign-in connections work on a project where nobody set the secret (production until Dec 6 2026).
import { assert, assertEquals } from "jsr:@std/assert@1";
Deno.env.set("SUPABASE_URL", "https://example.supabase.co");
Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "service-role-key-for-tests-0123456789abcdef");
Deno.env.delete("OAUTH_STATE_SECRET");
const { signState, stateReady, verifyState } = await import("./shared.ts");
const st = { ws: "11111111-1111-1111-1111-111111111111", uid: "22222222-2222-2222-2222-222222222222", kind: "notion", ret: "https://www.placetta.com/app/settings/connections" };

Deno.test("no secret set: a key derived from the service role key signs state, and checks it", async () => {
  assert(stateReady());
  const s = await signState(st);
  const back = await verifyState(s);
  assert(typeof back !== "string", `refused: ${back}`);
  assertEquals(back.kind, "notion");
  const [payload, sig] = s.split(".");
  const other = sig.slice(0, 4) + (sig[4] === "A" ? "B" : "A") + sig.slice(5);
  assertEquals(await verifyState(`${payload}.${other}`), "invalid_state", "a changed signature is refused");
});

Deno.test("a secret that's set wins over the derived key", async () => {
  const before = await signState(st);
  Deno.env.set("OAUTH_STATE_SECRET", "a-real-secret-0123456789abcdef");
  try {
    assertEquals(await verifyState(before), "invalid_state", "state signed with the derived key no longer checks");
    const after = await signState(st);
    assert(typeof (await verifyState(after)) !== "string");
  } finally {
    Deno.env.delete("OAUTH_STATE_SECRET");
  }
});
