import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import type { Db } from "../../../infrastructure/database/prisma.js";

const warn: Command = {
  category: "moderation",
  guildOnly: true,
  cooldownMs: 1000,
  defaultMemberPermissions: PermissionFlagsBits.ModerateMembers,
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Warn a member (escalates after thresholds).")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((o) => o.setName("user").setDescription("Target").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason").setRequired(true)),
  async execute({ interaction, container, t }) {
    if (!interaction.inCachedGuild()) return;
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason", true);
    const db = container.resolve<Db>(Tokens.Prisma);
    await db.modAction.create({
      data: {
        guildId: interaction.guildId,
        userId: target.id,
        moderatorId: interaction.user.id,
        kind: "WARN",
        reason,
      },
    });
    const count = await db.modAction.count({
      where: { guildId: interaction.guildId, userId: target.id, kind: "WARN" },
    });
    await interaction.reply({
      embeds: [
        embed
          .warn(t("moderation.warned", { user: target.tag, reason }))
          .addFields({ name: "Total warnings", value: String(count), inline: true }),
      ],
    });
  },
};

export default warn;
