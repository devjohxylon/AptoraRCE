import type { Preset } from "./types";
import { VANILLA_SETTINGS } from "./rust";

/**
 * Curated, one-click preset library tuned for Rust Console Edition.
 * Multipliers are chosen to match common community server configs. The flagship
 * "APOTRA Low-Pop Growth" preset is engineered to make small servers feel
 * lively: faster progression and short nights reduce friction so a handful of
 * players still get satisfying sessions without empty-server grind fatigue.
 */
export const PRESETS: Preset[] = [
  {
    slug: "apotra-low-pop-growth",
    name: "APOTRA Low-Pop Growth",
    category: "growth",
    tagline: "Built for 2–20 player community servers that want to grow.",
    description:
      "A retention-first config: 2x gather, fast smelting and crafting, short nights and softened decay so casual players keep their bases between sessions. Forgiving enough to attract newcomers, structured enough to keep PvP meaningful.",
    recommendedPop: { min: 2, max: 25 },
    settings: {
      ...VANILLA_SETTINGS,
      gatherRate: 2,
      craftingSpeed: 2,
      smeltingSpeed: 3,
      stackSize: 2,
      componentRate: 2,
      scrapRate: 1.5,
      recyclerSpeed: 2,
      dayTimeMinutes: 45,
      nightTimeMinutes: 10,
      decayScale: 0.5,
      upkeepScale: 0.5,
      instantCraft: false,
      blueprintsWipe: false,
      maxPlayers: 50,
    },
    extraConvars: [
      "server.description \"Low-pop friendly | 2x | short nights | active admins\"",
      "halloween.enabled false",
    ],
    author: "RustForge",
  },
  {
    slug: "vanilla-plus",
    name: "Vanilla+",
    category: "vanilla-plus",
    tagline: "The vanilla experience with a few quality-of-life nudges.",
    description:
      "Keeps the 1x grind intact but trims the worst friction: slightly faster smelting, 2x stacks for cleaner bases, and softer decay so solos don't lose everything to a missed login.",
    recommendedPop: { min: 10, max: 80 },
    settings: {
      ...VANILLA_SETTINGS,
      smeltingSpeed: 1.5,
      stackSize: 2,
      decayScale: 0.75,
      upkeepScale: 0.75,
      maxPlayers: 100,
    },
    author: "RustForge",
  },
  {
    slug: "2x-boost",
    name: "2x Boost",
    category: "boosted",
    tagline: "The community favorite — twice the loot, twice the action.",
    description:
      "A balanced 2x across the board. Fast enough to reach end-game gear in a session, slow enough that progression still matters. The default sweet spot for mid-size servers.",
    recommendedPop: { min: 15, max: 120 },
    settings: {
      ...VANILLA_SETTINGS,
      gatherRate: 2,
      craftingSpeed: 2,
      smeltingSpeed: 2,
      stackSize: 2,
      componentRate: 2,
      scrapRate: 2,
      recyclerSpeed: 2,
      maxPlayers: 150,
    },
    author: "RustForge",
  },
  {
    slug: "5x-resources",
    name: "5x Resources",
    category: "boosted",
    tagline: "Skip the grind. Straight to the raids.",
    description:
      "High-octane 5x gather and crafting with 5x stacks and fast smelting. Designed for chaotic, raid-heavy weekends where everyone is geared in minutes.",
    recommendedPop: { min: 20, max: 150 },
    settings: {
      ...VANILLA_SETTINGS,
      gatherRate: 5,
      craftingSpeed: 5,
      smeltingSpeed: 5,
      stackSize: 5,
      componentRate: 5,
      scrapRate: 3,
      recyclerSpeed: 4,
      nightTimeMinutes: 10,
      maxPlayers: 200,
    },
    proOnly: true,
    author: "RustForge",
  },
  {
    slug: "hardcore-solo-duo",
    name: "Hardcore Solo/Duo",
    category: "hardcore",
    tagline: "Vanilla rates, brutal nights, real stakes.",
    description:
      "Strict 1x rates with long, dark nights and full decay. Group limits are enforced via the bot's clan tooling. For players who want Rust the way it bites.",
    recommendedPop: { min: 20, max: 100 },
    settings: {
      ...VANILLA_SETTINGS,
      gatherRate: 1,
      craftingSpeed: 1,
      smeltingSpeed: 1,
      stackSize: 1,
      dayTimeMinutes: 40,
      nightTimeMinutes: 20,
      decayScale: 1,
      upkeepScale: 1,
      maxPlayers: 100,
    },
    extraConvars: ["server.description \"Hardcore Solo/Duo | 1x | group limit enforced\""],
    author: "RustForge",
  },
  {
    slug: "weekend-warrior",
    name: "Weekend Warrior",
    category: "event",
    tagline: "A spicy 3x event config for Friday-night wipes.",
    description:
      "3x gather and crafting, fast nights, double scrap and a faster recycler so the whole server can gear up and clash before Sunday. Pair with RustForge's event scheduler for timed loot drops.",
    recommendedPop: { min: 15, max: 150 },
    settings: {
      ...VANILLA_SETTINGS,
      gatherRate: 3,
      craftingSpeed: 3,
      smeltingSpeed: 3,
      stackSize: 3,
      componentRate: 2,
      scrapRate: 2,
      recyclerSpeed: 3,
      dayTimeMinutes: 50,
      nightTimeMinutes: 10,
      decayScale: 0.5,
      upkeepScale: 0.5,
      maxPlayers: 150,
    },
    author: "RustForge",
  },
];

export function getPreset(slug: string): Preset | undefined {
  return PRESETS.find((p) => p.slug === slug);
}

export function presetsByCategory(category: Preset["category"]): Preset[] {
  return PRESETS.filter((p) => p.category === category);
}

/**
 * Heuristic AI-style recommender used by the dashboard's
 * "Suggest settings for low pop this wipe" feature. Picks a preset and a short
 * rationale based on current/peak population. Deterministic so it can run
 * client-side without an API key, with an LLM upgrade path on the server.
 */
export function suggestPreset(input: {
  currentPlayers: number;
  peakPlayers: number;
  daysSinceWipe: number;
}): { preset: Preset; rationale: string } {
  const { currentPlayers, peakPlayers, daysSinceWipe } = input;
  const pop = Math.max(currentPlayers, peakPlayers);

  if (pop <= 25) {
    return {
      preset: getPreset("apotra-low-pop-growth")!,
      rationale:
        `With a peak around ${pop} players, grind fatigue is your biggest churn risk. ` +
        "The Low-Pop Growth preset (2x, short nights, softened decay) keeps short sessions rewarding and protects offline bases so casuals come back.",
    };
  }
  if (pop <= 80 && daysSinceWipe <= 2) {
    return {
      preset: getPreset("2x-boost")!,
      rationale:
        "Fresh wipe with a healthy mid-size pop — 2x Boost gets everyone geared fast for early-wipe clashes without trivializing progression.",
    };
  }
  if (pop <= 80) {
    return {
      preset: getPreset("vanilla-plus")!,
      rationale:
        "Stable mid-size population mid-wipe — Vanilla+ keeps the grind meaningful while trimming the friction that drives solos away.",
    };
  }
  return {
    preset: getPreset("weekend-warrior")!,
    rationale:
      "You have the population to sustain chaos — Weekend Warrior's 3x rates and fast nights maximize action and PvP density at peak.",
  };
}
