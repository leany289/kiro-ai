import { inject, injectable } from "tsyringe";
import { Tokens } from "../../core/container/container.js";
import type { Db } from "../../infrastructure/database/prisma.js";
import type { EventBus } from "../../core/events/event-bus.js";

export type AlertLevel = "low" | "medium" | "high" | "critical";

/**
 * Security domain service. Records alerts, computes a guild-level risk score
 * and exposes hooks the moderation pipeline can call (anti-raid, anti-spam,
 * suspicious-link detection, etc.).
 */
@injectable()
export class SecurityService {
  constructor(
    @inject(Tokens.Prisma) private readonly db: Db,
    @inject(Tokens.EventBus) private readonly bus: EventBus,
  ) {}

  async alert(guildId: string, level: AlertLevel, kind: string, payload: object = {}): Promise<void> {
    await this.db.securityAlert.create({ data: { guildId, level, kind, payload } });
    this.bus.emit("security.alert", { guildId, level, kind });
  }

  async riskScore(guildId: string): Promise<number> {
    const since = new Date(Date.now() - 7 * 86_400_000);
    const rows = await this.db.securityAlert.findMany({
      where: { guildId, createdAt: { gte: since } },
      select: { level: true },
    });
    const weight: Record<AlertLevel, number> = { low: 1, medium: 3, high: 7, critical: 15 };
    return rows.reduce((s, r) => s + (weight[r.level as AlertLevel] ?? 1), 0);
  }
}
