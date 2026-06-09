import { Client, Events, GatewayIntentBits, MessageFlags } from "discord.js";
import { config, hasSupabase } from "./config";
import { commandMap } from "./commands";
import { rconManager } from "./rcon-manager";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once(Events.ClientReady, (c) => {
  console.log(`🦀 RustForge online as ${c.user.tag}`);
  console.log(`   Supabase: ${hasSupabase ? "connected" : "not configured (degraded mode)"}`);
  c.user.setActivity("Rust Console servers", { type: 3 }); // Watching
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = commandMap.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (err) {
    console.error(`Error in /${interaction.commandName}:`, err);
    const payload = { content: "Something went wrong running that command.", flags: MessageFlags.Ephemeral } as const;
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(payload).catch(() => {});
    } else {
      await interaction.reply(payload).catch(() => {});
    }
  }
});

async function shutdown() {
  console.log("Shutting down…");
  rconManager.closeAll();
  await client.destroy();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

client.login(config.discordToken);
