import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import { TRADEMARK_DISCLAIMER } from "@rustforge/shared";
import type { Command } from "../command";
import { RconClient } from "../rcon";
import { db } from "../supabase";

export const setup: Command = {
  data: new SlashCommandBuilder()
    .setName("setup")
    .setDescription("Connect this Discord to your Rust Console server via RCON")
    .addStringOption((o) => o.setName("ip").setDescription("RCON host / IP").setRequired(true))
    .addIntegerOption((o) => o.setName("port").setDescription("RCON port (e.g. 28016)").setRequired(true))
    .addStringOption((o) =>
      o.setName("password").setDescription("RCON password (stored encrypted)").setRequired(true),
    )
    .addStringOption((o) => o.setName("name").setDescription("A label for this server")),

  async execute(interaction) {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const ip = interaction.options.getString("ip", true);
    const port = interaction.options.getInteger("port", true);
    const password = interaction.options.getString("password", true);
    const name = interaction.options.getString("name") ?? `${ip}:${port}`;

    // Test the connection before saving.
    const client = new RconClient({ host: ip, port, password, timeout: 6000 });
    let online = false;
    try {
      await client.connect();
      const info = await client.serverInfo();
      online = info !== null;
      client.close();
    } catch {
      online = false;
    }

    const supabase = db();
    if (supabase && interaction.guildId) {
      await supabase.from("servers").upsert(
        {
          name,
          rcon_host: ip,
          rcon_port: port,
          discord_guild_id: interaction.guildId,
          status: online ? "online" : "unknown",
        },
        { onConflict: "discord_guild_id" },
      );
    }

    const embed = new EmbedBuilder()
      .setColor(online ? 0x7cff6b : 0xbd6435)
      .setTitle(online ? "✅ Server connected" : "⚠️ Saved, but couldn't reach RCON")
      .setDescription(
        online
          ? `**${name}** is connected. Killfeed, presets, and kits are ready to roll.`
          : `Saved **${name}**, but the RCON test failed. Double-check the host, port, and password in your G-Portal panel.`,
      )
      .addFields(
        { name: "Host", value: `${ip}:${port}`, inline: true },
        { name: "Status", value: online ? "Online" : "Unverified", inline: true },
      )
      .setFooter({ text: TRADEMARK_DISCLAIMER });

    await interaction.editReply({ embeds: [embed] });
  },
};
