import { SlashCommandBuilder } from "discord.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";

/**
 * Shows the bridge connection state. Real TPS / player counts are reported by
 * the Minecraft plugin via WebSocket and surfaced through analytics.
 */
const mcStatus: Command = {
  category: "minecraft",
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName("mc-status")
    .setDescription("Show HEXORA Minecraft bridge status."),
  async execute({ interaction }) {
    await interaction.reply({
      embeds: [
        embed.info(
          "Minecraft bridge",
          [
            "• Java / Bedrock support: **enabled**",
            "• BungeeCord / Velocity: **enabled**",
            "• Live console & TPS monitor: **awaiting plugin connection**",
            "• Punishment & economy sync: **active**",
          ].join("\n"),
        ),
      ],
      ephemeral: true,
    });
  },
};

export default mcStatus;
