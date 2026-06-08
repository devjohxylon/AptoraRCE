import "server-only";
import type { Kit, PlayerLink, RustServer } from "@rustforge/shared";
import { isSupabaseConfigured } from "./supabase/env";
import { createClient } from "./supabase/server";
import {
  DEMO_KITS,
  DEMO_PLAYERS,
  DEMO_SERVER,
  demoPopulation,
  demoRetention,
} from "./mock";

/**
 * Read helpers used by dashboard server components. They transparently use
 * Supabase when configured, and fall back to rich demo data otherwise so the
 * UI is always explorable.
 */

export async function getServers(): Promise<RustServer[]> {
  if (!isSupabaseConfigured()) return [DEMO_SERVER];
  const supabase = await createClient();
  const { data } = await supabase.from("servers").select("*").order("created_at");
  if (!data?.length) return [DEMO_SERVER];
  return data.map(mapServer);
}

export async function getActiveServer(): Promise<RustServer> {
  const servers = await getServers();
  return servers[0];
}

export async function getKits(serverId: string): Promise<Kit[]> {
  if (!isSupabaseConfigured()) return DEMO_KITS;
  const supabase = await createClient();
  const { data } = await supabase.from("kits").select("*").eq("server_id", serverId);
  if (!data?.length) return DEMO_KITS;
  return data.map(mapKit);
}

export async function getPlayers(serverId: string): Promise<PlayerLink[]> {
  if (!isSupabaseConfigured()) return DEMO_PLAYERS;
  const supabase = await createClient();
  const { data } = await supabase.from("player_links").select("*").eq("server_id", serverId);
  return data?.length ? data.map(mapPlayer) : DEMO_PLAYERS;
}

export function getPopulationSeries() {
  return demoPopulation().map((p) => ({
    label: `${String(new Date(p.timestamp).getUTCHours()).padStart(2, "0")}:00`,
    players: p.players,
  }));
}

export function getRetentionSeries() {
  return demoRetention();
}

// ---- mappers (snake_case rows -> domain camelCase) ----
function mapServer(r: Record<string, unknown>): RustServer {
  return {
    id: r.id as string,
    ownerId: r.owner_id as string,
    name: r.name as string,
    rconHost: r.rcon_host as string,
    rconPort: (r.rcon_port as number) ?? 28016,
    host: (r.host_label as string) ?? null,
    region: (r.region as string) ?? null,
    maxPlayers: (r.max_players as number) ?? 100,
    status: (r.status as RustServer["status"]) ?? "unknown",
    currentPlayers: (r.current_players as number) ?? 0,
    wipeSchedule: (r.wipe_schedule as RustServer["wipeSchedule"]) ?? "weekly",
    nextWipeAt: (r.next_wipe_at as string) ?? null,
    discordGuildId: (r.discord_guild_id as string) ?? null,
    killfeedChannelId: (r.killfeed_channel as string) ?? null,
    chatRelayChannelId: (r.chat_relay_channel as string) ?? null,
    alertsChannelId: (r.alerts_channel as string) ?? null,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  };
}

function mapKit(r: Record<string, unknown>): Kit {
  return {
    id: r.id as string,
    serverId: r.server_id as string,
    name: r.name as string,
    description: (r.description as string) ?? null,
    items: (r.items as Kit["items"]) ?? [],
    cooldown: (r.cooldown as number) ?? 24,
    cooldownUnit: (r.cooldown_unit as Kit["cooldownUnit"]) ?? "hours",
    requiredRoleId: (r.required_role_id as string) ?? null,
    maxUsesPerWipe: (r.max_uses_per_wipe as number) ?? 0,
    vipTier: (r.vip_tier as number) ?? 0,
    enabled: (r.enabled as boolean) ?? true,
    createdAt: r.created_at as string,
  };
}

function mapPlayer(r: Record<string, unknown>): PlayerLink {
  return {
    id: r.id as string,
    serverId: r.server_id as string,
    discordId: r.discord_id as string,
    gamertag: r.gamertag as string,
    playerId: (r.player_id as string) ?? null,
    verified: (r.verified as boolean) ?? false,
    linkedAt: r.linked_at as string,
  };
}
