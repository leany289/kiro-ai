import "dotenv/config";
import { z } from "zod";

/**
 * Centralized, validated environment access.
 * Fails fast on boot if anything required is missing.
 */
const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("production"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),

  DISCORD_TOKEN: z.string().min(20, "DISCORD_TOKEN is required"),
  DISCORD_CLIENT_ID: z.string().min(5),
  DISCORD_PUBLIC_KEY: z.string().optional(),
  DISCORD_OWNER_IDS: z
    .string()
    .default("")
    .transform((v) => v.split(",").map((s) => s.trim()).filter(Boolean)),
  DISCORD_DEV_GUILD_ID: z.string().optional(),

  BACKUP_CHANNEL_ID: z.string().default("1506308096648286338"),
  BACKUP_ENCRYPTION_KEY: z.string().min(32, "BACKUP_ENCRYPTION_KEY must be >= 32 chars"),

  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),

  AI_PROVIDER: z.enum(["openai", "azure", "compatible"]).default("openai"),
  AI_API_KEY: z.string().optional(),
  AI_MODEL: z.string().default("gpt-4o-mini"),
  AI_BASE_URL: z.string().url().default("https://api.openai.com/v1"),

  WS_PORT: z.coerce.number().int().positive().default(8787),
  WS_AUTH_TOKEN: z.string().optional(),
  HTTP_PORT: z.coerce.number().int().positive().default(8080),

  SHARD_COUNT: z.string().default("auto"),
  DEFAULT_LOCALE: z.string().default("en"),
});

export type Env = z.infer<typeof schema>;

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error("❌ Invalid environment configuration:");
  // eslint-disable-next-line no-console
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env: Env = parsed.data;
