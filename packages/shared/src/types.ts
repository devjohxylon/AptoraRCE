/**
 * Core domain types shared between the RustForge web dashboard and the Discord bot.
 * These mirror the Supabase schema (see supabase/migrations) and the preset/kit
 * model used across the app.
 */

export type SubscriptionTier = "free" | "pro" | "elite";

export type ServerStatus = "online" | "offline" | "restarting" | "unknown";

export type WipeSchedule = "weekly" | "biweekly" | "monthly" | "forced" | "custom";

/** A monitored Rust Console Edition server connected via RCON. */
export interface RustServer {
  id: string;
  ownerId: string;
  name: string;
  /** RCON host/IP. Stored encrypted server-side; never expose password to client. */
  rconHost: string;
  rconPort: number;
  /** Optional human label for the host (e.g. "G-Portal EU"). */
  host: string | null;
  region: string | null;
  maxPlayers: number;
  status: ServerStatus;
  currentPlayers: number;
  wipeSchedule: WipeSchedule;
  /** ISO timestamp of next planned wipe. */
  nextWipeAt: string | null;
  discordGuildId: string | null;
  killfeedChannelId: string | null;
  chatRelayChannelId: string | null;
  alertsChannelId: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * The full set of tunable Rust Console Edition server multipliers / world knobs.
 * Values reflect common G-Portal control-panel options; exact availability
 * depends on host + RCE version (see DISCLAIMER in rust.ts).
 */
export interface RustServerSettings {
  /** Resource gather rate multiplier (1 = vanilla). */
  gatherRate: number;
  /** Crafting speed multiplier (1 = vanilla). */
  craftingSpeed: number;
  /** Smelting / furnace speed multiplier (1 = vanilla). */
  smeltingSpeed: number;
  /** Item stack size multiplier (1 = vanilla). */
  stackSize: number;
  /** Recyclable component yield multiplier. */
  componentRate: number;
  /** Scrap drop/recycle multiplier. */
  scrapRate: number;
  /** Recycler processing speed multiplier (1 = vanilla). */
  recyclerSpeed: number;
  /** Daytime length in minutes of a full cycle. */
  dayTimeMinutes: number;
  /** Nighttime length in minutes of a full cycle. */
  nightTimeMinutes: number;
  /** Building decay scale (1 = vanilla, 0 = no decay). */
  decayScale: number;
  /** Upkeep cost scale (1 = vanilla, 0 = free upkeep). */
  upkeepScale: number;
  /** Whether crafting is instant. */
  instantCraft: boolean;
  /** Whether the blueprint/tech tree is wiped on map wipe. */
  blueprintsWipe: boolean;
  /** Max players cap. */
  maxPlayers: number;
}

export type PresetCategory = "growth" | "vanilla-plus" | "boosted" | "hardcore" | "event";

/** A reusable, one-click server configuration bundle. */
export interface Preset {
  slug: string;
  name: string;
  category: PresetCategory;
  tagline: string;
  description: string;
  /** Best suited for this many concurrent players. */
  recommendedPop: { min: number; max: number };
  settings: RustServerSettings;
  /** Curated convars beyond the standard multipliers. */
  extraConvars?: string[];
  /** Pro-only preset. */
  proOnly?: boolean;
  /** Author credit (community-built presets). */
  author?: string;
}

export type ItemCategory =
  | "weapon"
  | "ammo"
  | "tool"
  | "resource"
  | "component"
  | "medical"
  | "armor"
  | "clothing"
  | "food"
  | "construction";

/** A Rust item that can be placed into a kit. */
export interface RustItem {
  shortname: string;
  name: string;
  category: ItemCategory;
  maxStack: number;
}

export interface KitItem {
  shortname: string;
  amount: number;
  /** Optional skin id for the item. */
  skinId?: number;
}

export type KitCooldownUnit = "minutes" | "hours" | "days";

/** A kit (loadout) that players can redeem, optionally gated behind a role/VIP. */
export interface Kit {
  id: string;
  serverId: string;
  name: string;
  description: string | null;
  items: KitItem[];
  cooldown: number;
  cooldownUnit: KitCooldownUnit;
  /** Discord role id required to redeem (null = everyone). */
  requiredRoleId: string | null;
  /** Max redemptions per wipe (0 = unlimited). */
  maxUsesPerWipe: number;
  /** VIP / battle-pass tier this kit belongs to (0 = base). */
  vipTier: number;
  enabled: boolean;
  createdAt: string;
}

/** Player identity linking Discord accounts to in-game profiles. */
export interface PlayerLink {
  id: string;
  serverId: string;
  discordId: string;
  /** Platform gamertag / PSN id. */
  gamertag: string;
  /** Rust/console player id if resolvable. */
  playerId: string | null;
  verified: boolean;
  linkedAt: string;
}

/** Point-in-time population sample used for analytics. */
export interface PopulationSample {
  serverId: string;
  timestamp: string;
  players: number;
  queued: number;
  joining: number;
}

export type RetentionBucket = "d1" | "d3" | "d7" | "d14" | "d30";

export interface RetentionStat {
  bucket: RetentionBucket;
  rate: number;
}

/** Profile row, tied to Supabase auth.users. */
export interface UserProfile {
  id: string;
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  tier: SubscriptionTier;
  discordId: string | null;
  createdAt: string;
}

export type RconCommandTarget = "rcon" | "gportal" | "webrcon";

export interface GeneratedCommand {
  target: RconCommandTarget;
  label: string;
  command: string;
  note?: string;
}
