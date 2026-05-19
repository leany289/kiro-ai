import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import { SecurityService } from "../security-service.js";

const securityScore: Command = {
  category: "security",
  guildOnly: true,
  defaultMemberPermissions: PermissionFlagsBits.ManageGuild,
  data: new SlashCommandBuilder()
    .setName("security-score")
    .setDescription("Show this server's 7-day security risk score.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute({ interaction, container }) {
    const svc = container.resolve(SecurityService);
    const score = await svc.riskScore(interaction.guildId!);
    const verdict = score < 5 ? "Safe" : score < 20 ? "Watch" : score < 50 ? "Elevated" : "Critical";
    await interaction.reply({
      embeds: [embed.info("Security score (7d)", `**${score}** — ${verdict}`)],
      ephemeral: true,
    });
  },
};

export default securityScore;
