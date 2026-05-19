import { Events, type Client } from "discord.js";
import { Tokens, type Container } from "../../core/container/container.js";
import { childLogger } from "../../core/logger/logger.js";
import type { CommandRegistry } from "../../core/command/command-registry.js";
import type { EventBus } from "../../core/events/event-bus.js";
import { LevelingService } from "../../modules/leveling/leveling-service.js";

const log = childLogger("discord");

export function wireEvents(client: Client, container: Container): void {
  const registry = container.resolve<CommandRegistry>(Tokens.CommandRegistry);
  const bus = container.resolve<EventBus>(Tokens.EventBus);

  client.once(Events.ClientReady, (c) => {
    log.info({ tag: c.user.tag, guilds: c.guilds.cache.size }, "discord ready");
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    await registry.dispatch(interaction, container);
  });

  client.on(Events.GuildCreate, (guild) => {
    bus.emit("guild.joined", { guildId: guild.id, ownerId: guild.ownerId });
  });

  client.on(Events.GuildDelete, (guild) => {
    bus.emit("guild.removed", { guildId: guild.id });
  });

  // Passive XP from messages (anti-spam: simple debounce window in cache).
  client.on(Events.MessageCreate, async (msg) => {
    if (msg.author.bot || !msg.inGuild()) return;
    try {
      if (container.isRegistered(LevelingService)) {
        const leveling = container.resolve(LevelingService);
        await leveling.addMessageXp(msg.guildId, msg.author.id);
      }
    } catch (err) {
      log.debug({ err }, "leveling xp handler skipped");
    }
  });

  client.on(Events.Error, (err) => log.error({ err }, "discord client error"));
  client.on(Events.Warn, (msg) => log.warn({ msg }, "discord client warn"));
}
