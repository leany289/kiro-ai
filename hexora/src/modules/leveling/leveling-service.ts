import { inject, injectable } from "tsyringe";
import { Tokens } from "../../core/container/container.js";
import type { Db } from "../../infrastructure/database/prisma.js";

const xpForLevel = (level: number) => 5 * level * level + 50 * level + 100;

@injectable()
export class LevelingService {
  constructor(@inject(Tokens.Prisma) private readonly db: Db) {}

  async addMessageXp(guildId: string, userId: string): Promise<{ leveledUp: boolean; level: number }> {
    const xpGain = 10 + Math.floor(Math.random() * 10);
    const row = await this.db.userLevel.upsert({
      where: { guildId_userId: { guildId, userId } },
      create: { guildId, userId, xp: xpGain, level: 0 },
      update: { xp: { increment: xpGain } },
    });
    let level = row.level;
    let xp = row.xp;
    let leveledUp = false;
    while (xp >= xpForLevel(level)) {
      xp -= xpForLevel(level);
      level += 1;
      leveledUp = true;
    }
    if (leveledUp) {
      await this.db.userLevel.update({
        where: { guildId_userId: { guildId, userId } },
        data: { level, xp },
      });
    }
    return { leveledUp, level };
  }

  async profile(guildId: string, userId: string) {
    return (
      (await this.db.userLevel.findUnique({ where: { guildId_userId: { guildId, userId } } })) ?? {
        guildId,
        userId,
        xp: 0,
        level: 0,
        voiceMs: 0n,
      }
    );
  }
}
