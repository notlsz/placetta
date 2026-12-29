// visa: paid visa orders from /visas, followed to the end. The work is in handler.ts (run whole by scripts/visa-through.ts);
// this file only wires it to the database and Stripe.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { configStore } from "../_shared/stripe_db.ts";
import { handle, type VisaDeps } from "./handler.ts";

const env = (k: string) => Deno.env.get(k);
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
Deno.serve((req) => handle(req, { db: admin as unknown as VisaDeps["db"], env, store: configStore(admin), site: env("SITE_ORIGIN") ?? "https://www.placetta.com" }));
