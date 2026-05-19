/**
 * HEXORA — main entrypoint.
 * Bootstraps the DI container, infrastructure, modules, then logs in.
 */
import "reflect-metadata";

import { container, Tokens } from "./core/container/container.js";
import { env } from "./config/env.js";
import { logger } from "./core/logger/logger.js";

import { prisma } from "./infrastructure/database/prisma.js";
import { redis } from "./infrastructure/redis/redis.js";
import { createDiscordClient } from "./infrastructure/discord/client.js";
import { wireEvents } from "./infrastructure/discord/event-handlers.js";

import { I18n } from "./core/i18n/i18n.js";
import { CacheLayer } from "./core/cache/cache.js";
import { EventBus } from "./core/events/event-bus.js";
import { QueueManager } from "./core/queue/queue-manager.js";
import { WebSocketGateway } from "./core/websocket/ws-gateway.js";
import { CommandRegistry } from "./core/command/command-registry.js";
import { ModuleLoader } from "./core/module/module-loader.js";
import { AIService } from "./modules/ai/ai-service.js";
import { BackupService } from "./modules/backup/backup-service.js";

async function main() {
  // ─── Infrastructure ──────────────────────────────────────
  container.registerInstance(Tokens.Logger, logger);
  container.registerInstance(Tokens.Prisma, prisma);
  container.registerInstance(Tokens.Redis, redis);

  // ─── Core services ───────────────────────────────────────
  container.registerSingleton(Tokens.Cache, CacheLayer);
  container.registerSingleton(Tokens.EventBus, EventBus);
  container.registerSingleton(Tokens.QueueManager, QueueManager);
  container.registerSingleton(Tokens.WebSocketGateway, WebSocketGateway);
  container.registerSingleton(Tokens.I18n, I18n);
  container.registerSingleton(Tokens.CommandRegistry, CommandRegistry);
  container.registerSingleton(Tokens.ModuleLoader, ModuleLoader);
  container.registerSingleton(Tokens.AIService, AIService);

  // ─── Discord client ──────────────────────────────────────
  const client = createDiscordClient();
  container.registerInstance(Tokens.DiscordClient, client);

  // BackupService depends on the Discord client → register after it
  container.registerSingleton(Tokens.BackupService, BackupService);

  // Load i18n + modules
  const i18n = container.resolve<I18n>(Tokens.I18n);
  await i18n.load();

  const registry = container.resolve<CommandRegistry>(Tokens.CommandRegistry);
  const loader = container.resolve<ModuleLoader>(Tokens.ModuleLoader);
  await loader.loadAll(registry);

  // Wire Discord events
  wireEvents(client, container);

  // Start gateways
  container.resolve<WebSocketGateway>(Tokens.WebSocketGateway).start();

  // Schedule backups
  const backups = container.resolve<BackupService>(Tokens.BackupService);
  backups.schedule();

  // ─── Login ───────────────────────────────────────────────
  await client.login(env.DISCORD_TOKEN);
  logger.info(
    { commands: registry.list().length, modules: loader.list().length },
    "HEXORA online",
  );

  // ─── Graceful shutdown ───────────────────────────────────
  const shutdown = async (signal: string) => {
    logger.info({ signal }, "shutting down");
    try {
      await Promise.allSettled([
        client.destroy(),
        container.resolve<QueueManager>(Tokens.QueueManager).shutdown(),
        container.resolve<WebSocketGateway>(Tokens.WebSocketGateway).stop(),
        prisma.$disconnect(),
        redis.quit(),
      ]);
    } finally {
      process.exit(0);
    }
  };
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

main().catch((err) => {
  logger.fatal({ err }, "boot failed");
  process.exit(1);
});
