import { SlashCommandBuilder } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command, CommandCategory } from "../../../core/command/command.js";
import type { CommandRegistry } from "../../../core/command/command-registry.js";
import { embed } from "../../../shared/embeds/embed.js";

const help: Command = {
  category: "utility",
  data: new SlashCommandBuilder().setName("help").setDescription("Show the HEXORA command index."),
  async execute({ interaction, container, t }) {
    const registry = container.resolve<CommandRegistry>(Tokens.CommandRegistry);
    const grouped = new Map<CommandCategory, string[]>();
    for (const c of registry.list()) {
      const list = grouped.get(c.category) ?? [];
      list.push(`\`/${c.data.name}\``);
      grouped.set(c.category, list);
    }
    const e = embed.info(t("help.title"));
    for (const [cat, names] of grouped) {
      e.addFields({ name: cat.toUpperCase(), value: names.sort().join(" · "), inline: false });
    }
    await interaction.reply({ embeds: [e], ephemeral: true });
  },
};

export default help;
