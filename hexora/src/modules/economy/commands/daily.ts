import { SlashCommandBuilder } from "discord.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import { EconomyService } from "../economy-service.js";

function humanDuration(ms: number): string {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${h}h ${m}m`;
}

const daily: Command = {
  category: "economy",
  guildOnly: true,
  cooldownMs: 4000,
  data: new SlashCommandBuilder().setName("daily").setDescription("Claim your daily reward."),
  async execute({ interaction, container, t }) {
    const eco = container.resolve(EconomyService);
    const result = await eco.claimDaily(interaction.guildId!, interaction.user.id);
    if ("waitMs" in result) {
      await interaction.reply({
        embeds: [embed.warn(t("economy.daily_wait", { time: humanDuration(result.waitMs) }))],
        ephemeral: true,
      });
      return;
    }
    await interaction.reply({
      embeds: [embed.ok(t("economy.daily_claimed", { amount: result.granted }))],
    });
  },
};

export default daily;
