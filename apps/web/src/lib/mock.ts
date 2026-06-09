import type { Kit, PlayerLink, PopulationSample, RustServer } from "@rustforge/shared";

/**
 * Demo data powering the public preview and the dashboard when no Supabase
 * project is connected. Numbers model a realistic low-pop community server.
 */

export const DEMO_SERVER: RustServer = {
  id: "demo-1",
  ownerId: "demo",
  name: "APOTRA | 2x | Low-Pop Friendly",
  rconHost: "203.0.113.42",
  rconPort: 28016,
  host: "G-Portal EU",
  region: "EU",
  maxPlayers: 50,
  status: "online",
  currentPlayers: 14,
  wipeSchedule: "weekly",
  nextWipeAt: new Date(Date.now() + 3 * 86_400_000 + 5 * 3_600_000).toISOString(),
  discordGuildId: "demo-guild",
  killfeedChannelId: "killfeed",
  chatRelayChannelId: "chat",
  alertsChannelId: "alerts",
  createdAt: new Date(Date.now() - 30 * 86_400_000).toISOString(),
  updatedAt: new Date().toISOString(),
};

/** 24h population curve with a believable evening peak (UTC hours). */
export function demoPopulation(): PopulationSample[] {
  const base = [3, 2, 2, 1, 1, 1, 2, 4, 6, 7, 8, 9, 11, 12, 13, 15, 18, 24, 31, 28, 22, 16, 9, 5];
  const now = new Date();
  return base.map((players, i) => {
    const ts = new Date(now);
    ts.setUTCHours(i, 0, 0, 0);
    return {
      serverId: DEMO_SERVER.id,
      timestamp: ts.toISOString(),
      players,
      queued: players > 28 ? players - 28 : 0,
      joining: players > 10 ? 1 : 0,
    };
  });
}

/** 14-day retention-style new vs returning players. */
export function demoRetention() {
  return Array.from({ length: 14 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (13 - i));
    const newPlayers = Math.round(6 + Math.sin(i / 2) * 4 + (i % 7 === 5 ? 8 : 0));
    const returning = Math.round(8 + i * 0.8 + Math.cos(i / 3) * 3);
    return {
      date: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      new: Math.max(newPlayers, 0),
      returning: Math.max(returning, 0),
    };
  });
}

export const DEMO_RETENTION_RATES = [
  { bucket: "D1", rate: 42 },
  { bucket: "D3", rate: 28 },
  { bucket: "D7", rate: 19 },
  { bucket: "D14", rate: 12 },
  { bucket: "D30", rate: 7 },
];

export const DEMO_KITS: Kit[] = [
  {
    id: "k1",
    serverId: DEMO_SERVER.id,
    name: "Fresh Spawn+",
    description: "Newcomer leg-up",
    items: [
      { shortname: "stonehatchet", amount: 1 },
      { shortname: "stone.pickaxe", amount: 1 },
      { shortname: "bow.hunting", amount: 1 },
      { shortname: "arrow.wooden", amount: 32 },
    ],
    cooldown: 6,
    cooldownUnit: "hours",
    requiredRoleId: null,
    maxUsesPerWipe: 0,
    vipTier: 0,
    enabled: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: "k2",
    serverId: DEMO_SERVER.id,
    name: "VIP Starter",
    description: "Supporter perk",
    items: [
      { shortname: "pistol.semiauto", amount: 1 },
      { shortname: "ammo.pistol", amount: 64 },
      { shortname: "toolcupboard", amount: 1 },
      { shortname: "wood", amount: 1000 },
    ],
    cooldown: 1,
    cooldownUnit: "days",
    requiredRoleId: "vip-role",
    maxUsesPerWipe: 1,
    vipTier: 1,
    enabled: true,
    createdAt: new Date().toISOString(),
  },
];

export const DEMO_PLAYERS: PlayerLink[] = [
  {
    id: "p1",
    serverId: DEMO_SERVER.id,
    discordId: "1",
    gamertag: "ToxicTuna",
    playerId: null,
    verified: true,
    linkedAt: new Date().toISOString(),
  },
  {
    id: "p2",
    serverId: DEMO_SERVER.id,
    discordId: "2",
    gamertag: "RustBucket99",
    playerId: null,
    verified: true,
    linkedAt: new Date().toISOString(),
  },
  {
    id: "p3",
    serverId: DEMO_SERVER.id,
    discordId: "3",
    gamertag: "SaltyRaider",
    playerId: null,
    verified: false,
    linkedAt: new Date().toISOString(),
  },
];
