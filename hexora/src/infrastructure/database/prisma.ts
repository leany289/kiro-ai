import { PrismaClient } from "@prisma/client";
import { childLogger } from "../../core/logger/logger.js";

const log = childLogger("prisma");

export const prisma = new PrismaClient({
  log: [
    { level: "warn", emit: "event" },
    { level: "error", emit: "event" },
  ],
});

// @ts-expect-error — Prisma event types vary by version
prisma.$on("warn", (e) => log.warn({ msg: e.message }, "prisma warn"));
// @ts-expect-error
prisma.$on("error", (e) => log.error({ msg: e.message }, "prisma error"));

export type Db = typeof prisma;
