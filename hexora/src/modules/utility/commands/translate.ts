import { SlashCommandBuilder } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import type { AIService } from "../../ai/ai-service.js";

const translate: Command = {
  category: "utility",
  cooldownMs: 4000,
  data: new SlashCommandBuilder()
    .setName("translate")
    .setDescription("Translate text into another language using HEXORA AI.")
    .addStringOption((o) => o.setName("text").setDescription("Text to translate").setRequired(true))
    .addStringOption((o) =>
      o.setName("to").setDescription("Target language (e.g. en, id, ja)").setRequired(true),
    ),
  async execute({ interaction, container, locale }) {
    await interaction.deferReply();
    const ai = container.resolve<AIService>(Tokens.AIService);
    const text = interaction.options.getString("text", true);
    const to = interaction.options.getString("to", true);
    const out = await ai.chat({
      guildId: interaction.guildId ?? "dm",
      userId: interaction.user.id,
      locale,
      message: `Translate the following text into ${to}. Only return the translation, no commentary:\n\n${text}`,
      withMemory: false,
    });
    await interaction.editReply({ embeds: [embed.info(`→ ${to}`, out)] });
  },
};

export default translate;
