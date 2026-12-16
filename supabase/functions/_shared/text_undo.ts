// Undo by text, on the server (odelia-sms): an owner's "undo", "撤销" or "undo the seller's permit" from their verified
// number, while a send waits out its undo window. The words and what to say are src/textUndo.ts (the voice undo's own,
// src/voiceUndo.ts); this reads what is held in every workspace they're on, takes one back with the Undo button's own
// step (undo_held_filing: under the row lock, so an undo and the send can never both happen), only for an owner of that
// workspace, and opens its card again on the stored workspace as the app's Undo does (src/takenBack.ts). Here and not in
// agent-run, which has no room for it (scripts/function-size.mjs).
import type { SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";
import { textUndo, type HeldRow } from "../../../src/textUndo.ts";
import { takenBack } from "../../../src/takenBack.ts";
import { workspacesOf } from "./odelia_db.ts";

type Bi = { en: string; zh: string };
const list = (v: unknown) => (Array.isArray(v) ? v : []);

/** What to text back, or null when the text isn't an undo now (it goes to Odelia as a message). */
export async function undoByText(admin: SupabaseClient, userId: string, text: string): Promise<{ say: Bi; workspace_id?: string } | null> {
  const mine = await workspacesOf(admin, userId);
  if (!mine.length) return null;
  const owner = new Set(mine.filter((m) => m.role === "owner").map((m) => m.id));
  let touched: string | undefined;
  const say = await textUndo(text, {
    async held() {
      const { data, error } = await admin.from("filings").select("id, workspace_id, app_id, title, approved_at, send_after")
        .in("workspace_id", mine.map((m) => m.id)).eq("agent_state", "held").is("submit_clicked_at", null).order("approved_at", { ascending: false }).limit(20);
      if (error) throw new Error("held filings: " + (error.code ?? "error"));
      return (data ?? []) as HeldRow[];
    },
    async undo(r) {
      if (!owner.has(r.workspace_id)) return "owner";
      const { error } = await admin.rpc("undo_held_filing", { p_id: r.id, p_by: `text:${userId}` });
      if (error) return /too_late/.test(error.message ?? "") ? "gone" : "failed";
      touched = r.workspace_id;
      await reopen(admin, r.workspace_id, r.app_id).catch((e) => console.error("text undo card", String(e).slice(0, 120)));
      return "back";
    },
  });
  return say ? { say, workspace_id: touched } : null;
}

/** The card open again on the stored workspace, as the app's Undo leaves it; re-read and tried again on a clash. */
export async function reopen(admin: SupabaseClient, ws: string, appId: string): Promise<boolean> {
  for (let i = 0; i < 3; i++) {
    const { data, error } = await admin.from("workspaces").select("state, updated_at").eq("id", ws).maybeSingle();
    if (error || !data?.updated_at) return false;
    const st = (data.state ?? {}) as Record<string, unknown>;
    const shape = { ...st, apps: list(st.apps), approvals: list(st.approvals), closed: list(st.closed) };
    if (!shape.apps.some((a: { id?: string }) => a?.id === appId)) return false;
    const next = takenBack(appId, "undo")(shape);
    const { data: saved, error: e } = await admin.from("workspaces").update({ state: next, updated_at: new Date().toISOString() }).eq("id", ws).eq("updated_at", data.updated_at).select("id");
    if (e) return false;
    if (saved?.length) return true;
  }
  return false;
}
