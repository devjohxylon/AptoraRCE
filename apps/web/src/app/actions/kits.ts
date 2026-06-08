"use server";

import { revalidatePath } from "next/cache";
import { validateKitItems, type KitItem } from "@rustforge/shared";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type KitInput = {
  id?: string;
  name: string;
  description: string | null;
  items: KitItem[];
  cooldown: number;
  cooldownUnit: "minutes" | "hours" | "days";
  requiredRoleId: string | null;
  maxUsesPerWipe: number;
  vipTier: number;
  enabled: boolean;
};

export type SaveKitResult = { ok: boolean; message: string };

export async function saveKit(serverId: string, kit: KitInput): Promise<SaveKitResult> {
  if (!kit.name.trim()) return { ok: false, message: "Give your kit a name." };
  if (kit.items.length === 0) return { ok: false, message: "Add at least one item." };

  const validation = validateKitItems(kit.items);
  if (!validation.ok) return { ok: false, message: validation.errors[0] };

  if (!isSupabaseConfigured() || serverId.startsWith("demo")) {
    return { ok: true, message: `Kit “${kit.name}” saved (demo mode).` };
  }

  const supabase = await createClient();
  const row = {
    server_id: serverId,
    name: kit.name,
    description: kit.description,
    items: kit.items,
    cooldown: kit.cooldown,
    cooldown_unit: kit.cooldownUnit,
    required_role_id: kit.requiredRoleId,
    max_uses_per_wipe: kit.maxUsesPerWipe,
    vip_tier: kit.vipTier,
    enabled: kit.enabled,
  };

  const { error } = kit.id
    ? await supabase.from("kits").update(row).eq("id", kit.id)
    : await supabase.from("kits").insert(row);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/dashboard/kits");
  return { ok: true, message: `Kit “${kit.name}” saved.` };
}

export async function deleteKit(kitId: string): Promise<SaveKitResult> {
  if (!isSupabaseConfigured() || kitId.startsWith("k")) {
    return { ok: true, message: "Kit deleted (demo mode)." };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("kits").delete().eq("id", kitId);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/dashboard/kits");
  return { ok: true, message: "Kit deleted." };
}
