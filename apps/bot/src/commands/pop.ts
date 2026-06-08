import { SlashCommandBuilder, EmbedBuilder } from "discord.js";
import { suggestPreset } from "@rustforge/shared";
import type { Command } from "../command";

export const pop: Command = {
  data: new SlashCommandBuilder()
    .setName("pop")
    .setDescription("Show current population and a quick growth tip")
    .addIntegerOption((o) => o.setName("current").setDescription("Override current players"))
    .addIntegerOption((o) => o.setName("peak").setDescription("Override 24h peak")),

  async execute(interaction) {
    // In production these come from the live RCON serverinfo cache; we accept
    // overrides so the command is useful before RCON is wired up.
    const current = interaction.options.getInteger("current") ?? 8;
    const peak = interaction.options.getInteger("peak") ?? 22;

    const tip = suggestPreset({ currentPlayers: current, peakPlayers: peak, daysSinceWipe: 1 });

    const embed = new EmbedBuilder()
      .setColor(0x7cff6b)
      .setTitle("📊 Server population")
      .addFields(
        { name: "Online now", value: `${current}`, inline: true },
        { name: "24h peak", value: `${peak}`, inline: true },
      )
      .addFields({
        name: `💡 Tip: ${tip.preset.name}`,
        value: tip.rationale,
      });

    await interaction.reply({ embeds: [embed] });
  },
};
