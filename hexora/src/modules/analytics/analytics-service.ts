import { inject, injectable } from "tsyringe";
import { Tokens } from "../../core/container/container.js";
import type { Db } from "../../infrastructure/database/prisma.js";
import type { EventBus } from "../../core/events/event-bus.js";

/**
 * Bridges the in-process EventBus into persistent analytics storage.
 * One row per event keeps it future-proof for downstream OLAP/AI reports.
 */
@injectable()
export class AnalyticsService {
  constructor(
    @inject(Tokens.Prisma) private readonly db: Db,
    @inject(Tokens.EventBus) private readonly bus: EventBus,
  ) {}

  init(): void {
    this.bus.on("moderation.action", async (e) => {
      await this.db.analyticsEvent.create({
        data: { guildId: e.guildId, userId: e.userId, kind: `mod.${e.action}`, payload: { reason: e.reason ?? null } },
      });
    });
    this.bus.on("ai.completion", async (e) => {
      await this.db.analyticsEvent.create({
        data: { guildId: e.guildId, userId: e.userId, kind: "ai.completion", payload: { latencyMs: e.latencyMs, tokens: e.tokens ?? null } },
      });
    });
    this.bus.on("economy.tx", async (e) => {
      await this.db.analyticsEvent.create({
        data: { guildId: e.guildId, userId: e.userId, kind: "eco.tx", payload: { delta: e.delta, reason: e.reason } },
      });
    });
  }

  async commandUsage(guildId: string, days = 7) {
    const since = new Date(Date.now() - days * 86_400_000);
    return this.db.analyticsEvent.groupBy({
      by: ["kind"],
      where: { guildId, createdAt: { gte: since } },
      _count: { _all: true },
    });
  }
}
