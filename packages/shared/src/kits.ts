import type { Kit, KitItem, RustItem } from "./types";

/**
 * A curated subset of Rust Console Edition items for the drag-and-drop kit
 * builder. Shortnames match Rust's item identifiers so kits can be issued via
 * RCON `inventory.giveto`. (Full catalog can be synced later from the game's
 * item dump.)
 */
export const ITEM_CATALOG: RustItem[] = [
  // weapons
  { shortname: "rifle.ak", name: "Assault Rifle", category: "weapon", maxStack: 1 },
  { shortname: "rifle.lr300", name: "LR-300", category: "weapon", maxStack: 1 },
  { shortname: "smg.thompson", name: "Thompson", category: "weapon", maxStack: 1 },
  { shortname: "smg.mp5", name: "MP5A4", category: "weapon", maxStack: 1 },
  { shortname: "pistol.semiauto", name: "Semi-Auto Pistol", category: "weapon", maxStack: 1 },
  { shortname: "pistol.python", name: "Python Revolver", category: "weapon", maxStack: 1 },
  { shortname: "shotgun.pump", name: "Pump Shotgun", category: "weapon", maxStack: 1 },
  { shortname: "bow.hunting", name: "Hunting Bow", category: "weapon", maxStack: 1 },
  { shortname: "rifle.bolt", name: "Bolt Action Rifle", category: "weapon", maxStack: 1 },

  // ammo
  { shortname: "ammo.rifle", name: "5.56 Rifle Ammo", category: "ammo", maxStack: 128 },
  { shortname: "ammo.pistol", name: "Pistol Ammo", category: "ammo", maxStack: 128 },
  { shortname: "ammo.shotgun", name: "12 Gauge Buckshot", category: "ammo", maxStack: 64 },
  { shortname: "arrow.wooden", name: "Wooden Arrow", category: "ammo", maxStack: 64 },
  { shortname: "ammo.rocket.basic", name: "Rocket", category: "ammo", maxStack: 3 },

  // tools
  { shortname: "hatchet", name: "Hatchet", category: "tool", maxStack: 1 },
  { shortname: "pickaxe", name: "Pickaxe", category: "tool", maxStack: 1 },
  { shortname: "stonehatchet", name: "Stone Hatchet", category: "tool", maxStack: 1 },
  { shortname: "stone.pickaxe", name: "Stone Pickaxe", category: "tool", maxStack: 1 },
  { shortname: "torch", name: "Torch", category: "tool", maxStack: 1 },
  { shortname: "tool.camera", name: "Camera", category: "tool", maxStack: 1 },
  { shortname: "explosive.timed", name: "Timed Explosive (C4)", category: "tool", maxStack: 1 },
  { shortname: "explosive.satchel", name: "Satchel Charge", category: "tool", maxStack: 1 },

  // resources
  { shortname: "wood", name: "Wood", category: "resource", maxStack: 1000 },
  { shortname: "stones", name: "Stone", category: "resource", maxStack: 1000 },
  { shortname: "metal.fragments", name: "Metal Fragments", category: "resource", maxStack: 1000 },
  { shortname: "metal.refined", name: "High Quality Metal", category: "resource", maxStack: 100 },
  { shortname: "sulfur", name: "Sulfur", category: "resource", maxStack: 1000 },
  { shortname: "charcoal", name: "Charcoal", category: "resource", maxStack: 1000 },
  { shortname: "lowgradefuel", name: "Low Grade Fuel", category: "resource", maxStack: 500 },
  { shortname: "cloth", name: "Cloth", category: "resource", maxStack: 1000 },
  { shortname: "scrap", name: "Scrap", category: "resource", maxStack: 1000 },

  // components
  { shortname: "metalpipe", name: "Metal Pipe", category: "component", maxStack: 20 },
  { shortname: "gears", name: "Gears", category: "component", maxStack: 20 },
  { shortname: "techparts", name: "Tech Trash", category: "component", maxStack: 20 },
  { shortname: "riflebody", name: "Rifle Body", category: "component", maxStack: 20 },
  { shortname: "metalspring", name: "Metal Spring", category: "component", maxStack: 20 },

  // medical
  { shortname: "syringe.medical", name: "Medical Syringe", category: "medical", maxStack: 10 },
  { shortname: "bandage", name: "Bandage", category: "medical", maxStack: 12 },
  { shortname: "largemedkit", name: "Large Medkit", category: "medical", maxStack: 5 },

  // armor / clothing
  { shortname: "metal.facemask", name: "Metal Facemask", category: "armor", maxStack: 1 },
  { shortname: "metal.plate.torso", name: "Metal Chest Plate", category: "armor", maxStack: 1 },
  { shortname: "roadsign.kilt", name: "Road Sign Kilt", category: "armor", maxStack: 1 },
  { shortname: "coffeecan.helmet", name: "Coffee Can Helmet", category: "armor", maxStack: 1 },
  { shortname: "hoodie", name: "Hoodie", category: "clothing", maxStack: 1 },
  { shortname: "pants", name: "Pants", category: "clothing", maxStack: 1 },
  { shortname: "shoes.boots", name: "Boots", category: "clothing", maxStack: 1 },

  // food / construction
  { shortname: "apple", name: "Apple", category: "food", maxStack: 10 },
  { shortname: "blueberries", name: "Blueberries", category: "food", maxStack: 20 },
  { shortname: "building.planner", name: "Building Plan", category: "construction", maxStack: 1 },
  { shortname: "hammer", name: "Hammer", category: "construction", maxStack: 1 },
  { shortname: "toolcupboard", name: "Tool Cupboard", category: "construction", maxStack: 1 },
  { shortname: "lock.code", name: "Code Lock", category: "construction", maxStack: 1 },
  { shortname: "box.wooden.large", name: "Large Wood Box", category: "construction", maxStack: 1 },
];

const CATALOG_INDEX = new Map(ITEM_CATALOG.map((i) => [i.shortname, i]));

export function getItem(shortname: string): RustItem | undefined {
  return CATALOG_INDEX.get(shortname);
}

export function itemsByCategory(category: RustItem["category"]): RustItem[] {
  return ITEM_CATALOG.filter((i) => i.category === category);
}

/** Validate a kit's items against the catalog and stack limits. */
export function validateKitItems(items: KitItem[]): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  for (const item of items) {
    const def = getItem(item.shortname);
    if (!def) {
      errors.push(`Unknown item: ${item.shortname}`);
      continue;
    }
    if (item.amount < 1) errors.push(`${def.name}: amount must be at least 1`);
    if (item.amount > def.maxStack * 100) {
      errors.push(`${def.name}: amount ${item.amount} is unrealistically large`);
    }
  }
  return { ok: errors.length === 0, errors };
}

export const COOLDOWN_SECONDS: Record<Kit["cooldownUnit"], number> = {
  minutes: 60,
  hours: 3600,
  days: 86_400,
};

export function cooldownToSeconds(kit: Pick<Kit, "cooldown" | "cooldownUnit">): number {
  return kit.cooldown * COOLDOWN_SECONDS[kit.cooldownUnit];
}

/**
 * Build the RCON commands that grant a kit to a player. Splits oversized
 * amounts into multiple `inventory.giveto` calls respecting stack limits.
 */
export function kitGrantCommands(kit: Pick<Kit, "items">, playerIdentifier: string): string[] {
  const cmds: string[] = [];
  for (const item of kit.items) {
    const def = getItem(item.shortname);
    const stack = def?.maxStack ?? item.amount;
    let remaining = item.amount;
    while (remaining > 0) {
      const give = Math.min(remaining, stack);
      cmds.push(`inventory.giveto "${playerIdentifier}" ${item.shortname} ${give}`);
      remaining -= give;
    }
  }
  return cmds;
}

/** Starter kit templates surfaced in the kit builder. */
export const STARTER_KITS: Array<Pick<Kit, "name" | "description" | "items" | "vipTier">> = [
  {
    name: "Fresh Spawn+",
    description: "A gentle leg-up for newcomers on low-pop servers.",
    vipTier: 0,
    items: [
      { shortname: "stonehatchet", amount: 1 },
      { shortname: "stone.pickaxe", amount: 1 },
      { shortname: "bow.hunting", amount: 1 },
      { shortname: "arrow.wooden", amount: 32 },
      { shortname: "bandage", amount: 4 },
      { shortname: "apple", amount: 5 },
    ],
  },
  {
    name: "VIP Starter",
    description: "Role-gated boost for supporters — tools, meds, and building basics.",
    vipTier: 1,
    items: [
      { shortname: "hatchet", amount: 1 },
      { shortname: "pickaxe", amount: 1 },
      { shortname: "pistol.semiauto", amount: 1 },
      { shortname: "ammo.pistol", amount: 64 },
      { shortname: "syringe.medical", amount: 4 },
      { shortname: "toolcupboard", amount: 1 },
      { shortname: "lock.code", amount: 1 },
      { shortname: "wood", amount: 1000 },
      { shortname: "stones", amount: 1000 },
    ],
  },
  {
    name: "PvP Loadout",
    description: "Geared and ready — top-tier VIP / battle-pass reward.",
    vipTier: 2,
    items: [
      { shortname: "rifle.ak", amount: 1 },
      { shortname: "ammo.rifle", amount: 128 },
      { shortname: "metal.facemask", amount: 1 },
      { shortname: "metal.plate.torso", amount: 1 },
      { shortname: "roadsign.kilt", amount: 1 },
      { shortname: "largemedkit", amount: 3 },
      { shortname: "syringe.medical", amount: 6 },
    ],
  },
];
