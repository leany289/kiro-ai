import { SlashCommandBuilder, PermissionFlagsBits } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import type { Db } from "../../../infrastructure/database/prisma.js";

/**
 * Automation builder entrypoint. Triggers and actions are stored as JSON so
 * the runner can evolve without schema migrations. The full visual builder
 * lives in the dashboard; this command exposes inspection + toggling.
 */
const automate: Command = {
  category: "automation",
  guildOnly: true,
  defaultMemberPermissions: PermissionFlagsBits.ManageGuild,
  data: new SlashCommandBuilder()
    .setName("automate")
    .setDescription("List automations configured on this server.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute({ interaction, container }) {
    const db = container.resolve<Db>(Tokens.Prisma);
    const rows = await db.automation.findMany({
      where: { guildId: interaction.guildId! },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    const desc = rows.length
      ? rows.map((r) => `${r.enabled ? "🟢" : "⚪"} **${r.name}**`).join("\n")
      : "_no automations defined_";
    await interaction.reply({ embeds: [embed.info("Automations", desc)], ephemeral: true });
  },
};

export default automate;
