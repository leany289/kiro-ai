import "reflect-metadata";
import { container, type DependencyContainer } from "tsyringe";

/**
 * Global DI container. We use tsyringe for lightweight constructor injection
 * and explicit token-based service registration.
 */
export const Tokens = {
  Logger: Symbol("Logger"),
  Prisma: Symbol("Prisma"),
  Redis: Symbol("Redis"),
  Cache: Symbol("Cache"),
  EventBus: Symbol("EventBus"),
  QueueManager: Symbol("QueueManager"),
  WebSocketGateway: Symbol("WebSocketGateway"),
  I18n: Symbol("I18n"),
  CommandRegistry: Symbol("CommandRegistry"),
  ModuleLoader: Symbol("ModuleLoader"),
  AIService: Symbol("AIService"),
  BackupService: Symbol("BackupService"),
  DiscordClient: Symbol("DiscordClient"),
} as const;

export type Container = DependencyContainer;

export { container };
