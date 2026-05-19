import { EventEmitter } from "node:events";
import { injectable } from "tsyringe";
import { childLogger } from "../logger/logger.js";

const log = childLogger("event-bus");

/**
 * Strongly-typed internal event map. Add events here so cross-module
 * publishers/subscribers stay type-safe and discoverable.
 */
export interface HexoraEventMap {
  "guild.joined": { guildId: string; ownerId: string };
  "guild.removed": { guildId: string };
  "moderation.action": {
    guildId: string;
    userId: string;
    moderatorId: string;
    action: "ban" | "kick" | "warn" | "timeout" | "softban" | "jail";
    reason?: string;
  };
  "ai.completion": { guildId: string; userId: string; latencyMs: number; tokens?: number };
  "economy.tx": { guildId: string; userId: string; delta: number; reason: string };
  "security.alert": { guildId: string; level: "low" | "medium" | "high" | "critical"; kind: string };
  "backup.completed": { sizeBytes: number; ok: boolean; durationMs: number };
  "minecraft.event": { server: string; kind: string; payload: unknown };
}

type Handler<K extends keyof HexoraEventMap> = (payload: HexoraEventMap[K]) => void | Promise<void>;

@injectable()
export class EventBus {
  private readonly emitter = new EventEmitter({ captureRejections: true });

  constructor() {
    this.emitter.setMaxListeners(0);
    this.emitter.on("error", (err) => log.error({ err }, "event-bus error"));
  }

  on<K extends keyof HexoraEventMap>(event: K, handler: Handler<K>): this {
    this.emitter.on(event as string, handler as never);
    return this;
  }

  once<K extends keyof HexoraEventMap>(event: K, handler: Handler<K>): this {
    this.emitter.once(event as string, handler as never);
    return this;
  }

  off<K extends keyof HexoraEventMap>(event: K, handler: Handler<K>): this {
    this.emitter.off(event as string, handler as never);
    return this;
  }

  emit<K extends keyof HexoraEventMap>(event: K, payload: HexoraEventMap[K]): boolean {
    return this.emitter.emit(event as string, payload);
  }
}
