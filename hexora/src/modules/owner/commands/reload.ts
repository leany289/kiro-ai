import { SlashCommandBuilder } from "discord.js";
import { Tokens } from "../../../core/container/container.js";
import type { Command } from "../../../core/command/command.js";
import type { ModuleLoader } from "../../../core/module/module-loader.js";
import type { CommandRegistry } from "../../../core/command/command-registry.js";
import { embed } from "../../../shared/embeds/embed.js";

const reload: Command = {
  category: "owner",
  ownerOnly: true,
  data: new SlashCommandBuilder().setName("reload").setDescription("Hot-reload all HEXORA modules."),
  async execute({ interaction, container }) {
    const loader = container.resolve<ModuleLoader>(Tokens.ModuleLoader);
    const registry = container.resolve<CommandRegistry>(Tokens.CommandRegistry);
    await loader.unloadAll();
    await loader.loadAll(registry);
    await interaction.reply({
      embeds: [embed.ok("Modules reloaded", `Loaded **${loader.list().length}** modules.`)],
      ephemeral: true,
    });
  },
};

export default reload;
