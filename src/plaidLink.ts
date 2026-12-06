import { PREVIEW } from "./cloud/api";

/* Plaid's own window (Link), where the owner picks their bank and signs in to it: Placetta never sees the bank password.
   Plaid asks that its script load from its own address, never bundled (plaid.com/docs/link/web), so it is added to the
   page the first time a bank is linked; vercel.json lets cdn.plaid.com run its script and window here. The answer is
   the one-time public token, which the server turns into the access token it keeps in the vault. The preview has no
   Plaid: it answers with Plaid's test bank at once. */

type Handler = { open: () => void; destroy?: () => void };
type PlaidGlobal = { create: (o: {
  token: string;
  onSuccess: (publicToken: string | null) => void;
  onExit: (err: { display_message?: string | null; error_message?: string } | null) => void;
}) => Handler };
declare global { interface Window { Plaid?: PlaidGlobal } }

const SRC = "https://cdn.plaid.com/link/v2/stable/link-initialize.js";
let loading: Promise<PlaidGlobal> | null = null;

function load(): Promise<PlaidGlobal> {
  if (window.Plaid) return Promise.resolve(window.Plaid);
  loading ??= new Promise<PlaidGlobal>((res, rej) => {
    const s = document.createElement("script");
    s.src = SRC; s.async = true;
    s.onload = () => (window.Plaid ? res(window.Plaid) : rej(new Error("Plaid's window didn't load.")));
    s.onerror = () => { loading = null; rej(new Error("Plaid's window didn't load. Check your connection and try again.")); };
    document.head.appendChild(s);
  });
  return loading;
}

/** Open Plaid's window with a link token. The public token when the owner links a bank; null when they close it. */
export async function openPlaid(linkToken: string): Promise<string | null> {
  if (PREVIEW) return "public-sandbox-00000000-0000-0000-0000-000000000000";
  const Plaid = await load();
  return await new Promise<string | null>((res, rej) => {
    const h = Plaid.create({
      token: linkToken,
      onSuccess: t => { h.destroy?.(); res(t); },
      onExit: err => { h.destroy?.(); if (err) rej(new Error(err.display_message || "The bank didn't link. Try again.")); else res(null); },
    });
    h.open();
  });
}
