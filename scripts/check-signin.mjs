#!/usr/bin/env node
/* npm run check:signin: which ways to sign in are on in the live project, and whether Google and Microsoft take them.
   Reads the public settings and follows the app's own first step to each provider's page. Signs no one in, sends no text. */
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("./launch.mjs", import.meta.url), "utf8");
const URL_ = `https://${/const REF = "([a-z]+)"/.exec(src)[1]}.supabase.co/auth/v1`, KEY = /const PUBLISHABLE = "([^"]+)"/.exec(src)[1];
const APP = process.env.APP_URL || "https://www.placetta.com/app/";
let bad = 0; const say = (ok, t) => { if (!ok) bad++; console.log(`${ok ? "ok  " : "TODO"}  ${t}`); };
const s = await (await fetch(`${URL_}/settings`, { headers: { apikey: KEY } })).json();
say(!s.mailer_autoconfirm, s.mailer_autoconfirm ? "Email: Confirm email is off, so an address is never proven" : "Email: addresses are confirmed");
for (const [id, name] of [["google", "Google"], ["azure", "Microsoft"]]) {
  if (!s.external?.[id]) { say(false, `${name}: off in Supabase`); continue; }
  const r = await fetch(`${URL_}/authorize?${new URLSearchParams({ provider: id, redirect_to: APP, scopes: "email openid profile" })}`, { redirect: "manual" });
  const to = r.headers.get("location") ?? "";
  if (!/^https:\/\/(accounts\.google\.com|login\.microsoftonline\.com)\//.test(to)) { say(false, `${name}: on, but Supabase sends people to ${to || r.status}`); continue; }
  const page = await (await fetch(to, { headers: { "user-agent": "Mozilla/5.0" } })).text().catch(() => "");
  const no = /invalid_client|redirect_uri_mismatch|AADSTS\d+|OAuth client was not found|Access blocked/.exec(page)?.[0];
  say(!no, no ? `${name}: on, but refused (${no}): check the client ID and the redirect address ${URL_}/callback` : `${name}: on, and its sign-in page opens`);
}
say(s.external?.phone === true, s.external?.phone ? `Phone: on, through ${s.sms_provider}` : "Phone: off in Supabase");
process.exitCode = bad ? 1 : 0;
