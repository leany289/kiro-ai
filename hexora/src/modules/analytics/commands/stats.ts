import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import { AnalyticsService } from "../analytics-service.js";

const stats: Command = {
  category: "analytics",
  guildOnly: true,
  defaultMemberPermissions: PermissionFlagsBits.ManageGuild,
  data: new SlashCommandBuilder()
    .setName("stats")
    .setDescription("Show 7-day usage analytics for this server.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute({ interaction, container }) {
    const svc = container.resolve(AnalyticsService);
    const groups = await svc.commandUsage(interaction.guildId!, 7);
    const lines = groups
      .sort((a, b) => b._count._all - a._count._all)
      .slice(0, 20)
      .map((g) => `\`${g.kind}\` — **${g._count._all}**`)
      .join("\n");
    await interaction.reply({
      embeds: [embed.info("Server analytics — 7 days", lines || "_no data yet_")],
      ephemeral: true,
    });
  },
};

export default stats;
