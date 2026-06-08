import { SlashCommandBuilder, EmbedBuilder } from "discord.js";
import { nextWipeDate, timeUntilWipe } from "@rustforge/shared";
import type { Command } from "../command";

export const wipe: Command = {
  data: new SlashCommandBuilder()
    .setName("wipe")
    .setDescription("Show the countdown to the next wipe")
    .addStringOption((o) =>
      o
        .setName("schedule")
        .setDescription("Wipe cadence")
        .addChoices(
          { name: "Weekly (Thursdays)", value: "weekly" },
          { name: "Bi-weekly", value: "biweekly" },
          { name: "Monthly", value: "monthly" },
          { name: "Force wipe", value: "forced" },
        ),
    ),

  async execute(interaction) {
    const schedule = (interaction.options.getString("schedule") ?? "weekly") as
      | "weekly"
      | "biweekly"
      | "monthly"
      | "forced";

    const next = nextWipeDate(schedule);
    const remaining = timeUntilWipe(next);

    const embed = new EmbedBuilder()
      .setColor(0xbd6435)
      .setTitle("🗓️ Next wipe")
      .setDescription(
        `**${remaining.days}d ${remaining.hours}h ${remaining.minutes}m** remaining\n` +
          `<t:${Math.floor(next.getTime() / 1000)}:F>`,
      )
      .setFooter({ text: `${schedule} schedule` });

    await interaction.reply({ embeds: [embed] });
  },
};
