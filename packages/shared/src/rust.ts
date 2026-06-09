import type {
  GeneratedCommand,
  Preset,
  RustServerSettings,
} from "./types";

/**
 * DISCLAIMER: RustForge is an unofficial community tool. It is not affiliated
 * with, endorsed by, or sponsored by Facepunch Studios or Microsoft. "Rust" is
 * a trademark of Facepunch Studios. Some convars / settings below are exposed
 * differently per host (G-Portal control panel vs WebRCON) and per Rust Console
 * Edition version. Always verify against your host's panel and the game's ToS
 * before applying. Use at your own risk.
 */
export const TRADEMARK_DISCLAIMER =
  "RustForge is an unofficial community tool, not affiliated with Facepunch Studios or Microsoft. Verify all settings against your host panel and the game ToS before applying.";

/** Vanilla (1x) baseline settings used as the reference point for every preset. */
export const VANILLA_SETTINGS: RustServerSettings = {
  gatherRate: 1,
  craftingSpeed: 1,
  smeltingSpeed: 1,
  stackSize: 1,
  componentRate: 1,
  scrapRate: 1,
  recyclerSpeed: 1,
  dayTimeMinutes: 45,
  nightTimeMinutes: 15,
  decayScale: 1,
  upkeepScale: 1,
  instantCraft: false,
  blueprintsWipe: false,
  maxPlayers: 100,
};

/**
 * Length of one full day/night cycle in real minutes.
 * Rust Console panels expose daytime + nighttime durations separately.
 */
export function fullCycleMinutes(settings: RustServerSettings): number {
  return settings.dayTimeMinutes + settings.nightTimeMinutes;
}

/** Fraction of the cycle that is night (0..1). Useful for "fast night" presets. */
export function nightFraction(settings: RustServerSettings): number {
  const total = fullCycleMinutes(settings);
  return total === 0 ? 0 : settings.nightTimeMinutes / total;
}

/**
 * Rust uses env.daylength = total real minutes for a 24h in-game cycle, and
 * env.daylightlength to control how much of that is daytime. We convert the
 * panel-style day/night minutes into those convars.
 */
export function dayNightConvars(settings: RustServerSettings): string[] {
  const total = fullCycleMinutes(settings);
  const dayShare = total === 0 ? 0.75 : settings.dayTimeMinutes / total;
  return [
    `env.daylength ${total}`,
    `env.daylightlength ${(dayShare * 24).toFixed(2)}`,
  ];
}

/**
 * Effective time (in real seconds) to gather a target amount of a resource,
 * given a per-hit yield at 1x and a hit interval. Helps preview gather presets.
 */
export function gatherTimeSeconds(params: {
  targetAmount: number;
  yieldPerHit: number;
  secondsPerHit: number;
  gatherRate: number;
}): number {
  const { targetAmount, yieldPerHit, secondsPerHit, gatherRate } = params;
  const effectiveYield = yieldPerHit * Math.max(gatherRate, 0.0001);
  const hits = Math.ceil(targetAmount / effectiveYield);
  return Math.round(hits * secondsPerHit);
}

/** Smelt time for a given count at a smelting speed multiplier (sulfur ore ~5s/ea at 1x). */
export function smeltTimeSeconds(params: {
  oreCount: number;
  secondsPerOreAtVanilla?: number;
  smeltingSpeed: number;
}): number {
  const { oreCount, secondsPerOreAtVanilla = 5, smeltingSpeed } = params;
  return Math.round((oreCount * secondsPerOreAtVanilla) / Math.max(smeltingSpeed, 0.0001));
}

/** Days/hours/minutes until the next wipe from `from` (defaults to now). */
export function timeUntilWipe(nextWipeAt: string | Date, from: Date = new Date()) {
  const target = typeof nextWipeAt === "string" ? new Date(nextWipeAt) : nextWipeAt;
  const ms = target.getTime() - from.getTime();
  const clamped = Math.max(ms, 0);
  const days = Math.floor(clamped / 86_400_000);
  const hours = Math.floor((clamped % 86_400_000) / 3_600_000);
  const minutes = Math.floor((clamped % 3_600_000) / 60_000);
  return { ms: clamped, days, hours, minutes, isPast: ms <= 0 };
}

/**
 * Compute the next wipe date for a recurring schedule. Rust's "forced wipe" is
 * the first Thursday of each month (blueprint wipe). Weekly servers commonly
 * wipe Thursdays to align with patch day.
 */
export function nextWipeDate(
  schedule: "weekly" | "biweekly" | "monthly" | "forced",
  from: Date = new Date(),
  wipeDay = 4, // Thursday
  wipeHourUtc = 19, // ~2pm ET patch time
): Date {
  const d = new Date(from);
  if (schedule === "forced") {
    // first `wipeDay` of next month
    const candidate = firstWeekdayOfMonth(d.getUTCFullYear(), d.getUTCMonth(), wipeDay, wipeHourUtc);
    if (candidate.getTime() > from.getTime()) return candidate;
    return firstWeekdayOfMonth(d.getUTCFullYear(), d.getUTCMonth() + 1, wipeDay, wipeHourUtc);
  }
  const step = schedule === "weekly" ? 7 : schedule === "biweekly" ? 14 : 28;
  const next = new Date(d);
  const delta = (wipeDay - next.getUTCDay() + 7) % 7;
  next.setUTCDate(next.getUTCDate() + delta);
  next.setUTCHours(wipeHourUtc, 0, 0, 0);
  if (next.getTime() <= from.getTime()) next.setUTCDate(next.getUTCDate() + step);
  return next;
}

function firstWeekdayOfMonth(year: number, month: number, weekday: number, hourUtc: number): Date {
  const first = new Date(Date.UTC(year, month, 1, hourUtc, 0, 0, 0));
  const delta = (weekday - first.getUTCDay() + 7) % 7;
  first.setUTCDate(1 + delta);
  return first;
}

/**
 * Translate a preset's settings into copy-pasteable commands for the chosen
 * target. RCON/WebRCON use convars; G-Portal output maps to its panel fields.
 */
export function generateCommands(
  preset: Preset,
  target: "rcon" | "gportal" | "webrcon" = "rcon",
): GeneratedCommand[] {
  const s = preset.settings;
  if (target === "gportal") {
    return [
      panel("Gather Rate Multiplier", `${s.gatherRate}x`),
      panel("Crafting Speed", `${s.craftingSpeed}x`),
      panel("Smelting Speed", `${s.smeltingSpeed}x`),
      panel("Stack Size Multiplier", `${s.stackSize}x`),
      panel("Component Rate", `${s.componentRate}x`),
      panel("Scrap Rate", `${s.scrapRate}x`),
      panel("Recycler Speed", `${s.recyclerSpeed}x`),
      panel("Daytime (minutes)", `${s.dayTimeMinutes}`),
      panel("Nighttime (minutes)", `${s.nightTimeMinutes}`),
      panel("Decay Scale", `${s.decayScale}`),
      panel("Upkeep Scale", `${s.upkeepScale}`),
      panel("Max Players", `${s.maxPlayers}`),
    ];
  }

  const convars: GeneratedCommand[] = [
    cmd(target, "Crafting speed", `craft.instant ${s.instantCraft ? "true" : "false"}`),
    ...dayNightConvars(s).map((c) => cmd(target, "Day / night cycle", c)),
    cmd(target, "Decay scale", `decay.scale ${s.decayScale}`),
    cmd(target, "Upkeep scale", `upkeep.scale ${s.upkeepScale}`),
    cmd(target, "Max players", `server.maxplayers ${s.maxPlayers}`),
  ];

  if (preset.extraConvars?.length) {
    for (const c of preset.extraConvars) convars.push(cmd(target, "Preset convar", c));
  }

  convars.push({
    target,
    label: "Note",
    command: "# gather/stack/smelt multipliers are host-side on Rust Console (set via G-Portal panel)",
    note: "Switch the target to G-Portal for the panel values.",
  });

  return convars;
}

function cmd(target: "rcon" | "webrcon", label: string, command: string): GeneratedCommand {
  return { target, label, command };
}

function panel(label: string, command: string): GeneratedCommand {
  return { target: "gportal", label, command, note: "Set this field in the G-Portal control panel." };
}

/** Quick "settings diff vs vanilla" for UI badges. */
export function diffFromVanilla(settings: RustServerSettings): string[] {
  const out: string[] = [];
  const v = VANILLA_SETTINGS;
  if (settings.gatherRate !== v.gatherRate) out.push(`${settings.gatherRate}x gather`);
  if (settings.craftingSpeed !== v.craftingSpeed) out.push(`${settings.craftingSpeed}x craft`);
  if (settings.smeltingSpeed !== v.smeltingSpeed) out.push(`${settings.smeltingSpeed}x smelt`);
  if (settings.stackSize !== v.stackSize) out.push(`${settings.stackSize}x stacks`);
  if (settings.scrapRate !== v.scrapRate) out.push(`${settings.scrapRate}x scrap`);
  if (settings.decayScale !== v.decayScale) out.push(`decay ${settings.decayScale}`);
  if (settings.upkeepScale !== v.upkeepScale) out.push(`upkeep ${settings.upkeepScale}`);
  if (nightFraction(settings) < nightFraction(v)) out.push("fast night");
  return out;
}
