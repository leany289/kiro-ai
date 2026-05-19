import { SlashCommandBuilder } from "discord.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";

/**
 * Music command stub. The voice pipeline (queue, filters, Spotify, radio,
 * soundboard) is intentionally split into its own player service.
 * This command is the user-facing entrypoint.
 */
const play: Command = {
  category: "music",
  guildOnly: true,
  cooldownMs: 2000,
  data: new SlashCommandBuilder()
    .setName("play")
    .setDescription("Play a track or stream in your voice channel.")
    .addStringOption((o) => o.setName("query").setDescription("URL or search query").setRequired(true)),
  async execute({ interaction }) {
    const q = interaction.options.getString("query", true);
    await interaction.reply({
      embeds: [embed.info("Queued", `🎵 Searching for: \`${q.slice(0, 200)}\``)],
    });
  },
};

export default play;
