/**
 * Sync slash commands to Discord. Run once after adding/changing commands:
 *   npm run deploy:commands
 *
 * Uses the dev-guild ID when provided (instant updates) and falls back to
 * global registration for production.
 */
import "reflect-metadata";
import { REST, Routes } from "discord.js";
import { container, Tokens } from "../core/container/container.js";
import { env } from "../config/env.js";
import { I18n } from "../core/i18n/i18n.js";
import { CommandRegistry } from "../core/command/command-registry.js";
import { ModuleLoader } from "../core/module/module-loader.js";
import { redis } from "../infrastructure/redis/redis.js";
import { logger } from "../core/logger/logger.js";

async function main() {
  container.registerInstance(Tokens.Redis, redis);
  container.registerSingleton(Tokens.I18n, I18n);
  container.registerSingleton(Tokens.CommandRegistry, CommandRegistry);
  container.registerSingleton(Tokens.ModuleLoader, ModuleLoader);

  const i18n = container.resolve<I18n>(Tokens.I18n);
  await i18n.load();

  const registry = container.resolve<CommandRegistry>(Tokens.CommandRegistry);
  const loader = container.resolve<ModuleLoader>(Tokens.ModuleLoader);
  await loader.loadAll(registry);

  const body = registry.toJSON();
  const rest = new REST({ version: "10" }).setToken(env.DISCORD_TOKEN);

  if (env.DISCORD_DEV_GUILD_ID) {
    await rest.put(
      Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, env.DISCORD_DEV_GUILD_ID),
      { body },
    );
    logger.info({ count: body.length, guildId: env.DISCORD_DEV_GUILD_ID }, "guild commands synced");
  } else {
    await rest.put(Routes.applicationCommands(env.DISCORD_CLIENT_ID), { body });
    logger.info({ count: body.length }, "global commands synced");
  }

  await redis.quit();
}

main().catch((err) => {
  logger.error({ err }, "deploy-commands failed");
  process.exit(1);
});
