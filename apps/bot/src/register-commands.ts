import { REST, Routes } from "discord.js";
import { config } from "./config";
import { commands } from "./commands";

/**
 * Registers slash commands with Discord. With DISCORD_DEV_GUILD_ID set, commands
 * register to that guild instantly (great for development). Otherwise they
 * register globally (can take up to an hour to propagate).
 */
async function main() {
  const rest = new REST({ version: "10" }).setToken(config.discordToken);
  const body = commands.map((c) => c.data.toJSON());

  if (config.devGuildId) {
    await rest.put(
      Routes.applicationGuildCommands(config.discordClientId, config.devGuildId),
      { body },
    );
    console.log(`Registered ${body.length} guild commands to ${config.devGuildId}`);
  } else {
    await rest.put(Routes.applicationCommands(config.discordClientId), { body });
    console.log(`Registered ${body.length} global commands`);
  }
}

main().catch((err) => {
  console.error("Failed to register commands:", err);
  process.exit(1);
});
