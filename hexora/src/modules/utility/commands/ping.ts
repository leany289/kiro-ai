import { SlashCommandBuilder } from "discord.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";

const ping: Command = {
  category: "utility",
  data: new SlashCommandBuilder().setName("ping").setDescription("Check HEXORA latency."),
  async execute({ interaction, t }) {
    const sent = await interaction.reply({
      embeds: [embed.info(t("ping.title"), "...")],
      withResponse: true,
    });
    const reply = sent.resource?.message;
    const api = reply ? reply.createdTimestamp - interaction.createdTimestamp : 0;
    const ws = interaction.client.ws.ping;
    await interaction.editReply({
      embeds: [embed.info(t("ping.title"), t("ping.body", { ws: Math.round(ws), api }))],
    });
  },
};

export default ping;
