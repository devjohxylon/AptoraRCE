"use server";

import { revalidatePath } from "next/cache";
import { getPreset, type RustServerSettings } from "@rustforge/shared";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: boolean; message: string };

export async function applyPreset(serverId: string, slug: string): Promise<ActionResult> {
  const preset = getPreset(slug);
  if (!preset) return { ok: false, message: "Unknown preset." };

  if (!isSupabaseConfigured() || serverId.startsWith("demo")) {
    return {
      ok: true,
      message: `“${preset.name}” staged for this server (demo mode — connect Supabase + RCON to push live).`,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("servers")
    .update({ applied_preset: slug, settings: preset.settings })
    .eq("id", serverId);

  if (error) return { ok: false, message: error.message };

  await supabase.from("activity_log").insert({
    server_id: serverId,
    action: "preset.apply",
    detail: { slug, name: preset.name },
  });

  revalidatePath("/dashboard");
  return { ok: true, message: `Applied “${preset.name}”. Commands are queued for RCON.` };
}

export async function saveServerSettings(
  serverId: string,
  settings: Partial<RustServerSettings>,
): Promise<ActionResult> {
  if (!isSupabaseConfigured() || serverId.startsWith("demo")) {
    return { ok: true, message: "Settings saved (demo mode)." };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("servers").update({ settings }).eq("id", serverId);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/dashboard/settings");
  return { ok: true, message: "Settings saved." };
}
