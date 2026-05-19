import { inject, injectable } from "tsyringe";
import { Tokens } from "../../core/container/container.js";
import type { Db } from "../../infrastructure/database/prisma.js";
import type { EventBus } from "../../core/events/event-bus.js";

/**
 * Domain service for the economy. Concentrates all balance mutations so we can
 * enforce invariants (no negative wallet, bank cap) and emit analytics events
 * from one place.
 */
@injectable()
export class EconomyService {
  constructor(
    @inject(Tokens.Prisma) private readonly db: Db,
    @inject(Tokens.EventBus) private readonly bus: EventBus,
  ) {}

  async ensureAccount(guildId: string, userId: string) {
    return this.db.economyAccount.upsert({
      where: { guildId_userId: { guildId, userId } },
      create: { guildId, userId },
      update: {},
    });
  }

  async balance(guildId: string, userId: string) {
    const acc = await this.ensureAccount(guildId, userId);
    return { wallet: Number(acc.wallet), bank: Number(acc.bank), bankCap: Number(acc.bankCap) };
  }

  async credit(guildId: string, userId: string, amount: number, reason: string): Promise<void> {
    if (amount <= 0) throw new Error("amount must be > 0");
    await this.ensureAccount(guildId, userId);
    await this.db.$transaction([
      this.db.economyAccount.update({
        where: { guildId_userId: { guildId, userId } },
        data: { wallet: { increment: BigInt(amount) } },
      }),
      this.db.economyTransaction.create({
        data: { guildId, userId, delta: BigInt(amount), reason },
      }),
    ]);
    this.bus.emit("economy.tx", { guildId, userId, delta: amount, reason });
  }

  /**
   * Daily reward with 24h cooldown. Returns the granted amount or null when
   * the user must wait, along with the next-claim timestamp.
   */
  async claimDaily(
    guildId: string,
    userId: string,
  ): Promise<{ granted: number } | { waitMs: number }> {
    const acc = await this.ensureAccount(guildId, userId);
    const now = Date.now();
    if (acc.lastDaily && now - acc.lastDaily.getTime() < 24 * 3_600_000) {
      return { waitMs: 24 * 3_600_000 - (now - acc.lastDaily.getTime()) };
    }
    const amount = 250 + Math.floor(Math.random() * 250); // 250..500
    await this.db.$transaction([
      this.db.economyAccount.update({
        where: { guildId_userId: { guildId, userId } },
        data: { wallet: { increment: BigInt(amount) }, lastDaily: new Date(now) },
      }),
      this.db.economyTransaction.create({
        data: { guildId, userId, delta: BigInt(amount), reason: "daily" },
      }),
    ]);
    this.bus.emit("economy.tx", { guildId, userId, delta: amount, reason: "daily" });
    return { granted: amount };
  }
}
