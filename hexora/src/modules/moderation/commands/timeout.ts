import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import type { Db } from "../../../infrastructure/database/prisma.js";

const UNITS: Record<string, number> = {
  s: 1_000,
  m: 60_000,
  h: 3_600_000,
  d: 86_400_000,
};

function parseDuration(input: string): number | null {
  const m = input.match(/^(\d+)\s*([smhd])$/i);
  if (!m) return null;
  const [, n, u] = m;
  if (!n || !u) return null;
  const unit = UNITS[u.toLowerCase()];
  if (!unit) return null;
  const ms = Number(n) * unit;
  return ms > 0 && ms <= 28 * UNITS.d! ? ms : null;
}

const timeout: Command = {
  category: "moderation",
  guildOnly: true,
  cooldownMs: 1000,
  defaultMemberPermissions: PermissionFlagsBits.ModerateMembers,
  data: new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Timeout a member (e.g. 10m, 2h, 1d).")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((o) => o.setName("user").setDescription("Target").setRequired(true))
    .addStringOption((o) => o.setName("duration").setDescription("e.g. 10m, 2h, 1d").setRequired(true))
    .addStringOption((o) => o.setName("reason").setDescription("Reason")),
  async execute({ interaction, container, t }) {
    if (!interaction.inCachedGuild()) return;
    const target = interaction.options.getUser("user", true);
    const dur = interaction.options.getString("duration", true);
    const reason = interaction.options.getString("reason") ?? "No reason provided";
    const ms = parseDuration(dur);
    if (!ms) {
      await interaction.reply({ embeds: [embed.err("Invalid duration", "Use formats like `10m`, `2h`, `1d`.")], ephemeral: true });
      return;
    }
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);
    if (!member || !member.moderatable) {
      await interaction.reply({ embeds: [embed.err(t("common.no_permission"))], ephemeral: true });
      return;
    }
    await member.timeout(ms, `[${interaction.user.tag}] ${reason}`);
    const db = container.resolve<Db>(Tokens.Prisma);
    await db.modAction.create({
      data: {
        guildId: interaction.guildId,
        userId: target.id,
        moderatorId: interaction.user.id,
        kind: "TIMEOUT",
        reason,
        expiresAt: new Date(Date.now() + ms),
      },
    });
    await interaction.reply({
      embeds: [embed.ok(t("moderation.timeout", { user: target.tag, duration: dur, reason }))],
    });
  },
};

export default timeout;
