import { SlashCommandBuilder, MessageFlags } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import { embed } from "../../../shared/embeds/embed.js";
import type { AIService } from "../ai-service.js";

const ask: Command = {
  category: "ai",
  cooldownMs: 5000,
  data: new SlashCommandBuilder()
    .setName("ask")
    .setDescription("Ask HEXORA AI anything.")
    .addStringOption((o) =>
      o.setName("prompt").setDescription("Your question").setRequired(true).setMaxLength(1500),
    )
    .addBooleanOption((o) =>
      o.setName("memory").setDescription("Use long-term memory & context").setRequired(false),
    ),

  async execute({ interaction, container, locale }) {
    await interaction.deferReply();
    const ai = container.resolve<AIService>(Tokens.AIService);
    const prompt = interaction.options.getString("prompt", true);
    const withMemory = interaction.options.getBoolean("memory") ?? true;

    const reply = await ai.chat({
      guildId: interaction.guildId ?? "dm",
      userId: interaction.user.id,
      locale,
      message: prompt,
      withMemory,
    });

    await interaction.editReply({
      embeds: [embed.info("HEXORA AI", reply.slice(0, 4000))],
    });

    if (reply.length > 4000) {
      await interaction.followUp({ content: reply.slice(4000, 8000), flags: MessageFlags.Ephemeral });
    }
  },
};

export default ask;
