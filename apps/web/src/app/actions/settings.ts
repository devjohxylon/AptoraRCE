"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type SettingsResult = { ok: boolean; message: string };

/**
 * Persists RCON connection + Discord channel config. The RCON password is never
 * stored in plaintext columns — production wires it through Supabase Vault and
 * stores only the secret id. In demo mode we no-op.
 */
export async function saveServerConnection(
  serverId: string,
  formData: FormData,
): Promise<SettingsResult> {
  const name = String(formData.get("name") ?? "").trim();
  const rconHost = String(formData.get("rcon_host") ?? "").trim();
  const rconPort = Number(formData.get("rcon_port") ?? 28016);
  const wipeSchedule = String(formData.get("wipe_schedule") ?? "weekly");
  const killfeed = String(formData.get("killfeed_channel") ?? "").trim() || null;
  const chat = String(formData.get("chat_relay_channel") ?? "").trim() || null;
  const alerts = String(formData.get("alerts_channel") ?? "").trim() || null;

  if (!name || !rconHost) return { ok: false, message: "Server name and RCON host are required." };

  if (!isSupabaseConfigured() || serverId.startsWith("demo")) {
    return { ok: true, message: "Connection saved (demo mode — connect Supabase to persist)." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("servers")
    .update({
      name,
      rcon_host: rconHost,
      rcon_port: rconPort,
      wipe_schedule: wipeSchedule,
      killfeed_channel: killfeed,
      chat_relay_channel: chat,
      alerts_channel: alerts,
    })
    .eq("id", serverId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/dashboard/settings");
  return { ok: true, message: "Connection saved." };
}
