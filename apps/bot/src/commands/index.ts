import type { Command } from "../command";
import { setup } from "./setup";
import { preset } from "./preset";
import { kit } from "./kit";
import { link } from "./link";
import { pop } from "./pop";
import { wipe } from "./wipe";
import { promo } from "./promo";

export const commands: Command[] = [setup, preset, kit, link, pop, wipe, promo];

export const commandMap = new Map<string, Command>(commands.map((c) => [c.data.name, c]));
