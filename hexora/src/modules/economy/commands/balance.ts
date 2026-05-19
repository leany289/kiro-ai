import { SlashCommandBuilder } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import { EconomyService } from "../economy-service.js";

const balance: Command = {
  category: "economy",
  guildOnly: true,
  cooldownMs: 3000,
  data: new SlashCommandBuilder()
    .setName("balance")
    .setDescription("Show your or another member's wallet & bank.")
    .addUserOption((o) => o.setName("user").setDescription("Member")),
  async execute({ interaction, container, t }) {
    const target = interaction.options.getUser("user") ?? interaction.user;
    const eco = container.resolve(EconomyService);
    const { wallet, bank } = await eco.balance(interaction.guildId!, target.id);
    await interaction.reply({
      embeds: [
        embed.info(`${target.username}'s balance`, t("economy.balance", { wallet, bank })),
      ],
    });
  },
};

export default balance;
