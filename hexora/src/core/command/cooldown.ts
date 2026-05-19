import type { Redis } from "ioredis";

/**
 * Distributed cooldown using Redis SETNX with TTL. Falls back to in-memory
 * if Redis is unavailable. Returns remaining ms when the user is on cooldown,
 * or 0 when the action is allowed.
 */
export class CooldownStore {
  private readonly local = new Map<string, number>();
  constructor(private readonly redis: Redis) {}

  async hit(key: string, windowMs: number): Promise<number> {
    try {
      const ok = await this.redis.set(key, "1", "PX", windowMs, "NX");
      if (ok) return 0;
      const ttl = await this.redis.pttl(key);
      return Math.max(0, ttl);
    } catch {
      const expireAt = this.local.get(key) ?? 0;
      const now = Date.now();
      if (expireAt > now) return expireAt - now;
      this.local.set(key, now + windowMs);
      return 0;
    }
  }
}
