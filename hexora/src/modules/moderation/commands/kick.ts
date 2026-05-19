import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import type { Db } from "../../../infrastructure/database/prisma.js";

const kick: Command = {
  category: "moderation",
  guildOnly: true,
  cooldownMs: 1000,
  defaultMemberPermissions: PermissionFlagsBits.KickMembers,
  data: new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption((o) => o.setName("user").setDescription("Target").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason")),
  async execute({ interaction, container, t }) {
    if (!interaction.inCachedGuild()) return;
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member || !member.kickable) {
      await interaction.reply({ embeds: [embed.err(t("common.no_permission"))], ephemeral: true });
      return;
    }
    await member.kick(`[${interaction.user.tag}] ${reason}`);
    const db = container.resolve<Db>(Tokens.Prisma);
    await db.modAction.create({
      data: {
        guildId: interaction.guildId,
        userId: target.id,
        moderatorId: interaction.user.id,
        kind: "KICK",
        reason,
      },
    });
    await interaction.reply({ embeds: [embed.ok(t("moderation.kicked", { user: target.tag, reason }))] });
  },
};

export default kick;
