import { SlashCommandBuilder, EmbedBuilder, MessageFlags } from "discord.js";
import { getPreset } from "@rustforge/shared";
import type { Command } from "../command";

/** Growth tool: generate a ready-to-paste promo post for server-listing sites. */
export const promo: Command = {
  data: new SlashCommandBuilder()
    .setName("promo")
    .setDescription("Generate a promo post for your server")
    .addStringOption((o) => o.setName("name").setDescription("Server name").setRequired(true))
    .addStringOption((o) =>
      o
        .setName("preset")
        .setDescription("Highlight a preset's rates")
        .addChoices(
          { name: "Low-Pop Growth", value: "apotra-low-pop-growth" },
          { name: "2x Boost", value: "2x-boost" },
          { name: "Vanilla+", value: "vanilla-plus" },
          { name: "Weekend Warrior", value: "weekend-warrior" },
        ),
    ),

  async execute(interaction) {
    const name = interaction.options.getString("name", true);
    const presetSlug = interaction.options.getString("preset") ?? "apotra-low-pop-growth";
    const p = getPreset(presetSlug);

    const rates = p
      ? `${p.settings.gatherRate}x gather · ${p.settings.craftingSpeed}x craft · ${p.settings.stackSize}x stacks`
      : "balanced rates";

    const post =
      `🦀 **${name}** — now wiping!\n\n` +
      `🔥 ${rates}\n` +
      `🌙 Short nights, active admins, zero lag\n` +
      `🎁 Free kits + VIP perks · 🛡️ Fair & moderated\n` +
      `📈 Low-pop friendly — perfect for solos & small crews\n\n` +
      `👉 Join the Discord and drop in. New players welcome!`;

    const embed = new EmbedBuilder()
      .setColor(0x7cff6b)
      .setTitle("📣 Promo post (copy below)")
      .setDescription("```\n" + post + "\n```");

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  },
};
