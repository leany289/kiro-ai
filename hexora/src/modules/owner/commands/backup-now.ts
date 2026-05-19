import { SlashCommandBuilder } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import type { BackupService } from "../../backup/backup-service.js";
import { embed } from "../../../shared/embeds/embed.js";

const backupNow: Command = {
  category: "owner",
  ownerOnly: true,
  data: new SlashCommandBuilder().setName("backup-now").setDescription("Trigger an encrypted backup immediately."),
  async execute({ interaction, container }) {
    await interaction.deferReply({ ephemeral: true });
    const svc = container.resolve<BackupService>(Tokens.BackupService);
    const r = await svc.runOnce("manual");
    await interaction.editReply({
      embeds: [
        embed.ok(
          "Backup triggered",
          `size **${r.sizeBytes}B** · sha256 \`${r.checksumSha256.slice(0, 12)}…\` · ${r.durationMs}ms`,
        ),
      ],
    });
  },
};

export default backupNow;
