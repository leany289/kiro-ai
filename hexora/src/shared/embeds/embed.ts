import { EmbedBuilder } from "discord.js";
import { BRAND, COLORS } from "../../config/constants.js";

/**
 * HEXORA branded embed factory. Keeps a consistent neon look across the bot.
 */
export const embed = {
  base(): EmbedBuilder {
    return new EmbedBuilder()
      .setColor(COLORS.primary)
      .setFooter({ text: `${BRAND.name} · ${BRAND.studio}` })
      .setTimestamp();
  },
  ok(title: string, description?: string): EmbedBuilder {
    return embed.base().setColor(COLORS.success).setTitle(`✦ ${title}`).setDescription(description ?? null);
  },
  err(title: string, description?: string): EmbedBuilder {
    return embed.base().setColor(COLORS.danger).setTitle(`⛔ ${title}`).setDescription(description ?? null);
  },
  warn(title: string, description?: string): EmbedBuilder {
    return embed.base().setColor(COLORS.warn).setTitle(`⚠ ${title}`).setDescription(description ?? null);
  },
  info(title: string, description?: string): EmbedBuilder {
    return embed.base().setColor(COLORS.accent).setTitle(`✶ ${title}`).setDescription(description ?? null);
  },
};
