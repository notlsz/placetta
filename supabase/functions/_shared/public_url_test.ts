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

Deno.test("the app's origins: production puts Placetta's own first whatever the old setting says; other projects read it as written", async () => {
  const { appOriginsSetting } = await import("./public_url.ts");
  const env = (o: Record<string, string>) => (k: string) => o[k];
  const prod = "https://esquxzcfsylffuijvzec.supabase.co";
  // what production held on Dec 2: a return from www.placetta.com was refused and the person landed on the homepage
  const was = appOriginsSetting(env({ SUPABASE_URL: prod, APP_ORIGINS: "https://placetta.vercel.app/" })).split(",");
  if (was[0] !== "https://www.placetta.com" || !was.includes("https://placetta.com") || !was.includes("https://placetta.vercel.app")) throw new Error(`production: ${was}`);
  // unset in production: still the site, never an empty origin (an empty one made the consent address "/app/")
  if (appOriginsSetting(env({ SUPABASE_URL: prod })) !== "https://www.placetta.com,https://placetta.com") throw new Error("unset");
  // the setting names one of ours first: its order is kept, nothing listed twice
  const kept = appOriginsSetting(env({ SUPABASE_URL: prod, APP_ORIGINS: "https://placetta.com, https://www.placetta.com, https://x.example" }));
  if (kept !== "https://placetta.com,https://www.placetta.com,https://x.example") throw new Error(`kept: ${kept}`);
  // a test, a preview or a copy: exactly what it was given, and nothing of production's
  const other = appOriginsSetting(env({ SUPABASE_URL: "https://abcd.supabase.co", APP_ORIGINS: "http://localhost:5173/ , https://preview.example" }));
  if (other !== "http://localhost:5173,https://preview.example") throw new Error(`other: ${other}`);
  if (appOriginsSetting(env({})) !== "") throw new Error("empty");
});
