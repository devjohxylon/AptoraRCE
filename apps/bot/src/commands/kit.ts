import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import { STARTER_KITS, getItem, kitGrantCommands } from "@rustforge/shared";
import type { Command } from "../command";

export const kit: Command = {
  data: new SlashCommandBuilder()
    .setName("kit")
    .setDescription("View and redeem kits")
    .addSubcommand((s) => s.setName("list").setDescription("List available kits"))
    .addSubcommand((s) =>
      s
        .setName("preview")
        .setDescription("Preview the RCON grant commands for a starter kit")
        .addStringOption((o) =>
          o
            .setName("name")
            .setDescription("Kit")
            .setRequired(true)
            .addChoices(...STARTER_KITS.map((k) => ({ name: k.name, value: k.name }))),
        )
        .addStringOption((o) =>
          o.setName("player").setDescription("Player gamertag").setRequired(true),
        ),
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();

    if (sub === "list") {
      const embed = new EmbedBuilder()
        .setColor(0x7cff6b)
        .setTitle("🎁 Kits")
        .setDescription(
          STARTER_KITS.map((k) => {
            const tier = k.vipTier > 0 ? `VIP ${k.vipTier}` : "Public";
            const items = k.items
              .map((i) => `${getItem(i.shortname)?.name ?? i.shortname} ×${i.amount}`)
              .join(", ");
            return `**${k.name}** (${tier})\n${k.description}\n_${items}_`;
          }).join("\n\n"),
        );
      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      return;
    }

    const name = interaction.options.getString("name", true);
    const player = interaction.options.getString("player", true);
    const found = STARTER_KITS.find((k) => k.name === name);
    if (!found) {
      await interaction.reply({ content: "Unknown kit.", flags: MessageFlags.Ephemeral });
      return;
    }

    const cmds = kitGrantCommands({ items: found.items }, player).join("\n");
    const embed = new EmbedBuilder()
      .setColor(0xbd6435)
      .setTitle(`${found.name} → ${player}`)
      .setDescription("```\n" + cmds.slice(0, 1500) + "\n```");

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
