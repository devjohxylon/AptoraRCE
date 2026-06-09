"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type LinkResult = { ok: boolean; message: string };

export async function linkPlayer(
  serverId: string,
  formData: FormData,
): Promise<LinkResult> {
  const gamertag = String(formData.get("gamertag") ?? "").trim();
  const discordId = String(formData.get("discord_id") ?? "").trim();
  if (!gamertag || !discordId) return { ok: false, message: "Gamertag and Discord ID required." };

  if (!isSupabaseConfigured() || serverId.startsWith("demo")) {
    return { ok: true, message: `Linked ${gamertag} ↔ ${discordId} (demo mode).` };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("player_links")
    .upsert({ server_id: serverId, discord_id: discordId, gamertag }, { onConflict: "server_id,discord_id" });

  if (error) return { ok: false, message: error.message };
  revalidatePath("/dashboard/players");
  return { ok: true, message: `Linked ${gamertag}.` };
}
