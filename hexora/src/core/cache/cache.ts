import { Redis } from "ioredis";
import { inject, injectable } from "tsyringe";
import { Tokens } from "../container/container.js";
import { childLogger } from "../logger/logger.js";

const log = childLogger("cache");

/**
 * Layered cache: in-memory L1 (LRU-ish via Map + TTL) + Redis L2.
 * Reads probe L1 first; writes go to both layers. This drastically
 * reduces Redis QPS for hot keys while staying horizontally consistent.
 */
@injectable()
export class CacheLayer {
  private readonly l1 = new Map<string, { value: unknown; expireAt: number }>();
  private readonly l1MaxEntries = 5_000;

  constructor(@inject(Tokens.Redis) private readonly redis: Redis) {}

  private setL1(key: string, value: unknown, ttlMs: number): void {
    if (this.l1.size >= this.l1MaxEntries) {
      // Evict oldest (Map preserves insertion order)
      const firstKey = this.l1.keys().next().value;
      if (firstKey !== undefined) this.l1.delete(firstKey);
    }
    this.l1.set(key, { value, expireAt: Date.now() + ttlMs });
  }

  private getL1<T>(key: string): T | null {
    const hit = this.l1.get(key);
    if (!hit) return null;
    if (hit.expireAt < Date.now()) {
      this.l1.delete(key);
      return null;
    }
    return hit.value as T;
  }

  async get<T>(key: string): Promise<T | null> {
    const local = this.getL1<T>(key);
    if (local !== null) return local;
    try {
      const raw = await this.redis.get(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as T;
      this.setL1(key, parsed, 30_000);
      return parsed;
    } catch (err) {
      log.warn({ err, key }, "cache get failed");
      return null;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds = 60): Promise<void> {
    this.setL1(key, value, ttlSeconds * 1000);
    try {
      await this.redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
    } catch (err) {
      log.warn({ err, key }, "cache set failed");
    }
  }

  async del(key: string): Promise<void> {
    this.l1.delete(key);
    await this.redis.del(key).catch(() => undefined);
  }

  async wrap<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const value = await loader();
    await this.set(key, value, ttlSeconds);
    return value;
  }
}
