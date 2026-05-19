import { Client, GatewayIntentBits, Options, Partials } from "discord.js";

/**
 * Discord client tuned for an enterprise multi-purpose bot:
 * - Only the intents we actually need (privacy + lower bandwidth)
 * - Aggressive sweepers for memory-pressure resilience
 * - Sharding handled externally by the Discord.js sharding manager / PM2
 */
export function createDiscordClient(): Client {
  return new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildVoiceStates,
      GatewayIntentBits.GuildModeration,
      GatewayIntentBits.GuildPresences,
      GatewayIntentBits.GuildInvites,
      GatewayIntentBits.DirectMessages,
    ],
    partials: [Partials.Channel, Partials.Message, Partials.User, Partials.GuildMember],
    allowedMentions: { parse: ["users", "roles"], repliedUser: false },
    sweepers: {
      ...Options.DefaultSweeperSettings,
      messages: { interval: 300, lifetime: 1800 },
    },
    makeCache: Options.cacheWithLimits({
      ...Options.DefaultMakeCacheSettings,
      MessageManager: 100,
      PresenceManager: 0,
    }),
  });
}
