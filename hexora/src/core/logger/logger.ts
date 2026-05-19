import pino from "pino";
import { env } from "../../config/env.js";

const isDev = env.NODE_ENV === "development";

export const logger = pino({
  level: env.LOG_LEVEL,
  base: { service: "hexora" },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      "DISCORD_TOKEN",
      "AI_API_KEY",
      "BACKUP_ENCRYPTION_KEY",
      "WS_AUTH_TOKEN",
      "*.token",
      "*.apiKey",
      "*.password",
      "headers.authorization",
    ],
    censor: "[REDACTED]",
  },
  transport: isDev
    ? {
        target: "pino-pretty",
        options: { colorize: true, translateTime: "HH:MM:ss.l", ignore: "pid,hostname,service" },
      }
    : undefined,
});

export type Logger = typeof logger;

export const childLogger = (scope: string) => logger.child({ scope });
