import { inject, injectable } from "tsyringe";
import { Collection, MessageFlags, type ChatInputCommandInteraction } from "discord.js";
import { Tokens, type Container } from "../container/container.js";
import { childLogger } from "../logger/logger.js";
import type { I18n } from "../i18n/i18n.js";
import type { Command } from "./command.js";
import { CooldownStore } from "./cooldown.js";
import { COOLDOWNS } from "../../config/constants.js";
import { env } from "../../config/env.js";
import { Redis } from "ioredis";

const log = childLogger("command-registry");

@injectable()
export class CommandRegistry {
  private readonly commands = new Collection<string, Command>();
  private readonly cooldowns: CooldownStore;

  constructor(
    @inject(Tokens.I18n) private readonly i18n: I18n,
    @inject(Tokens.Redis) redis: Redis,
  ) {
    this.cooldowns = new CooldownStore(redis);
  }

  register(cmd: Command): void {
    const name = cmd.data.name;
    if (this.commands.has(name)) {
      log.warn({ name }, "duplicate command, overwriting");
    }
    this.commands.set(name, cmd);
  }

  list(): Command[] {
    return Array.from(this.commands.values());
  }

  toJSON() {
    return this.list().map((c) => c.data.toJSON());
  }

  async dispatch(interaction: ChatInputCommandInteraction, container: Container): Promise<void> {
    const cmd = this.commands.get(interaction.commandName);
    if (!cmd) return;

    const locale = this.i18n.resolveLocale(interaction.guildLocale ?? interaction.locale);
    const t = (key: string, vars?: Record<string, string | number>) =>
      this.i18n.t(locale, key, vars);

    // Owner-only gate
    if (cmd.ownerOnly && !env.DISCORD_OWNER_IDS.includes(interaction.user.id)) {
      await interaction.reply({ content: t("common.no_permission"), flags: MessageFlags.Ephemeral });
      return;
    }

    // Guild-only gate
    if (cmd.guildOnly && !interaction.inGuild()) {
      await interaction.reply({ content: t("common.no_permission"), flags: MessageFlags.Ephemeral });
      return;
    }

    // Cooldown
    const cooldownMs = cmd.cooldownMs ?? COOLDOWNS.default;
    const cdKey = `cd:${interaction.user.id}:${cmd.data.name}`;
    const remaining = await this.cooldowns.hit(cdKey, cooldownMs);
    if (remaining > 0) {
      await interaction.reply({
        content: t("common.cooldown", { seconds: Math.ceil(remaining / 1000) }),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    try {
      await cmd.execute({ interaction, container, locale, t });
    } catch (err) {
      log.error({ err, command: cmd.data.name }, "command execution failed");
      const payload = { content: t("common.error"), flags: MessageFlags.Ephemeral as const };
      if (interaction.deferred || interaction.replied) {
        await interaction.followUp(payload).catch(() => undefined);
      } else {
        await interaction.reply(payload).catch(() => undefined);
      }
    }
  }
}
