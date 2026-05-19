import { SlashCommandBuilder } from "discord.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import { LevelingService } from "../leveling-service.js";

const level: Command = {
  category: "leveling",
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName("level")
    .setDescription("Show your or someone else's level.")
    .addUserOption((o) => o.setName("user").setDescription("Member")),
  async execute({ interaction, container, t }) {
    const target = interaction.options.getUser("user") ?? interaction.user;
    const svc = container.resolve(LevelingService);
    const p = await svc.profile(interaction.guildId!, target.id);
    await interaction.reply({
      embeds: [embed.info(`${target.username}`, t("level.you_are", { level: p.level, xp: p.xp }))],
    });
  },
};

export default level;
