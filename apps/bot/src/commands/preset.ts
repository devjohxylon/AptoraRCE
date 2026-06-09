import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import {
  PRESETS,
  diffFromVanilla,
  generateCommands,
  getPreset,
  type RconCommandTarget,
} from "@rustforge/shared";
import type { Command } from "../command";

export const preset: Command = {
  data: new SlashCommandBuilder()
    .setName("preset")
    .setDescription("Browse and generate one-click server presets")
    .addSubcommand((s) => s.setName("list").setDescription("List all available presets"))
    .addSubcommand((s) =>
      s
        .setName("show")
        .setDescription("Show a preset and generate its commands")
        .addStringOption((o) =>
          o
            .setName("name")
            .setDescription("Preset")
            .setRequired(true)
            .addChoices(...PRESETS.map((p) => ({ name: p.name, value: p.slug }))),
        )
        .addStringOption((o) =>
          o
            .setName("target")
            .setDescription("Output format")
            .addChoices(
              { name: "RCON", value: "rcon" },
              { name: "WebRCON", value: "webrcon" },
              { name: "G-Portal panel", value: "gportal" },
            ),
        ),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === "list") {
      const embed = new EmbedBuilder()
        .setColor(0x7cff6b)
        .setTitle("🛠️ RustForge presets")
        .setDescription(
          PRESETS.map(
            (p) =>
              `**${p.name}** ${p.proOnly ? "🔒" : ""}\n` +
              `${p.tagline}\n` +
              `\`${diffFromVanilla(p.settings).join(" · ") || "vanilla"}\` — ${p.recommendedPop.min}-${p.recommendedPop.max} players`,
          ).join("\n\n"),
        );
      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      return;
    }

    const slug = interaction.options.getString("name", true);
    const target = (interaction.options.getString("target") ?? "rcon") as RconCommandTarget;
    const found = getPreset(slug);
    if (!found) {
      await interaction.reply({ content: "Unknown preset.", flags: MessageFlags.Ephemeral });
      return;
    }

    const commands = generateCommands(found, target)
      .filter((c) => !c.command.startsWith("#"))
      .map((c) => c.command)
      .join("\n");

    const embed = new EmbedBuilder()
      .setColor(0xbd6435)
      .setTitle(`${found.name} — ${target.toUpperCase()}`)
      .setDescription(found.description)
      .addFields({ name: "Commands", value: "```\n" + commands.slice(0, 1000) + "\n```" });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
