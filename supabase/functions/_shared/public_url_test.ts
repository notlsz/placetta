import { deepStrictEqual as assertEquals } from "node:assert";
import { publicFunctionsUrl } from "./public_url.ts";

const env = (o: Record<string, string>) => (k: string) => o[k];

Deno.test("public address: production shows placetta.com, never the server's own address", () => {
  assertEquals(publicFunctionsUrl(env({ SUPABASE_URL: "https://esquxzcfsylffuijvzec.supabase.co" })), "https://www.placetta.com");
});
Deno.test("public address: another project uses its own functions address", () => {
  assertEquals(publicFunctionsUrl(env({ SUPABASE_URL: "http://127.0.0.1:54321/" })), "http://127.0.0.1:54321/functions/v1");
  assertEquals(publicFunctionsUrl(env({ SUPABASE_URL: "https://abcd.supabase.co" })), "https://abcd.supabase.co/functions/v1");
});
Deno.test("public address: PUBLIC_FUNCTIONS_URL wins, without a trailing slash", () => {
  assertEquals(publicFunctionsUrl(env({ SUPABASE_URL: "https://esquxzcfsylffuijvzec.supabase.co", PUBLIC_FUNCTIONS_URL: "https://app.example.com/" })), "https://app.example.com");
});
