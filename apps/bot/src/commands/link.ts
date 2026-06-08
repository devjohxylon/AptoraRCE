import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import type { Command } from "../command";
import { db } from "../supabase";

export const link: Command = {
  data: new SlashCommandBuilder()
    .setName("link")
    .setDescription("Link your Discord account to your in-game gamertag")
    .addStringOption((o) =>
      o.setName("gamertag").setDescription("Your in-game name / gamertag").setRequired(true),
    ),

  async execute(interaction) {
    const gamertag = interaction.options.getString("gamertag", true);
    const supabase = db();

    if (supabase && interaction.guildId) {
      const { data: server } = await supabase
        .from("servers")
        .select("id")
        .eq("discord_guild_id", interaction.guildId)
        .maybeSingle();

      if (server) {
        await supabase.from("player_links").upsert(
          {
            server_id: server.id,
            discord_id: interaction.user.id,
            gamertag,
            verified: false,
          },
          { onConflict: "server_id,discord_id" },
        );
      }
    }

    const embed = new EmbedBuilder()
      .setColor(0x7cff6b)
      .setTitle("🔗 Account linked")
      .setDescription(
        `Linked **${interaction.user.username}** ↔ **${gamertag}**.\n` +
          "An admin can verify you to unlock VIP kits and roles.",
      );

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
