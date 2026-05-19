import { Redis } from "ioredis";
import { env } from "../../config/env.js";
import { childLogger } from "../../core/logger/logger.js";

const log = childLogger("redis");

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  lazyConnect: false,
});

redis.on("error", (err) => log.error({ err }, "redis error"));
redis.on("connect", () => log.info("redis connected"));
redis.on("reconnecting", (ms: number) => log.warn({ ms }, "redis reconnecting"));
