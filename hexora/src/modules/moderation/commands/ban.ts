import {
  SlashCommandBuilder,
  PermissionFlagsBits,
} from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import type { Db } from "../../../infrastructure/database/prisma.js";
import type { EventBus } from "../../../core/events/event-bus.js";

const ban: Command = {
  category: "moderation",
  guildOnly: true,
  cooldownMs: 1000,
  defaultMemberPermissions: PermissionFlagsBits.BanMembers,
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member from this server.")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((o) => o.setName("user").setDescription("Target").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason"))
    .addIntegerOption((o) =>
      o.setName("delete_days").setDescription("Delete recent messages (days)").setMinValue(0).setMaxValue(7),
    ),

  async execute({ interaction, container, t }) {
    if (!interaction.inCachedGuild()) return;
    const target = interaction.options.getUser("user", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";
    const days = interaction.options.getInteger("delete_days") ?? 0;

    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (member && !member.bannable) {
      await interaction.reply({ embeds: [embed.err(t("common.no_permission"))], ephemeral: true });
      return;
    }

    await interaction.guild.members.ban(target.id, {
      reason: `[${interaction.user.tag}] ${reason}`,
      deleteMessageSeconds: days * 86_400,
    });

    const db = container.resolve<Db>(Tokens.Prisma);
    const bus = container.resolve<EventBus>(Tokens.EventBus);
    await db.modAction.create({
      data: {
        guildId: interaction.guildId,
        userId: target.id,
        moderatorId: interaction.user.id,
        kind: "BAN",
        reason,
      },
    });
    bus.emit("moderation.action", {
      guildId: interaction.guildId,
      userId: target.id,
      moderatorId: interaction.user.id,
      action: "ban",
      reason,
    });

    await interaction.reply({
      embeds: [embed.ok(t("moderation.banned", { user: target.tag, reason }))],
    });
  },
};

export default ban;
