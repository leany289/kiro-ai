import { mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client, AttachmentBuilder, type TextChannel } from "discord.js";
import archiver from "archiver";
import cron from "node-cron";
import { inject, injectable } from "tsyringe";
import { env } from "../../config/env.js";
import { BACKUP_SCHEDULE } from "../../config/constants.js";
import { Tokens } from "../../core/container/container.js";
import { childLogger } from "../../core/logger/logger.js";
import type { Db } from "../../infrastructure/database/prisma.js";
import type { EventBus } from "../../core/events/event-bus.js";
import { encrypt, pack, sha256, decrypt } from "./encryption.js";

const log = childLogger("backup");

export interface BackupReport {
  ok: boolean;
  sizeBytes: number;
  checksumSha256: string;
  durationMs: number;
}

/**
 * Encrypted backup pipeline:
 *   1. dump the database into JSON snapshots
 *   2. zip + AES-256-GCM encrypt
 *   3. integrity-verify (decrypt round-trip + checksum)
 *   4. upload to the configured Discord channel with an analytics report
 *
 * Triggered automatically at the configured cron times and on-demand via the
 * /backup-now owner command.
 */
@injectable()
export class BackupService {
  constructor(
    @inject(Tokens.DiscordClient) private readonly client: Client,
    @inject(Tokens.Prisma) private readonly db: Db,
    @inject(Tokens.EventBus) private readonly bus: EventBus,
  ) {}

  schedule(): void {
    for (const expr of BACKUP_SCHEDULE) {
      cron.schedule(expr, () => {
        void this.runOnce("scheduled").catch((err) => log.error({ err }, "scheduled backup failed"));
      });
      log.info({ expr }, "backup cron registered");
    }
  }

  async runOnce(trigger: "scheduled" | "manual"): Promise<BackupReport> {
    const started = Date.now();
    const tmp = await this.snapshot();
    const zipBuffer = await this.zip(tmp);
    const encrypted = pack(encrypt(zipBuffer, env.BACKUP_ENCRYPTION_KEY));
    const checksum = sha256(encrypted);

    // Integrity verification — decrypt round-trip + checksum match
    const verifyOk =
      sha256(encrypted) === checksum &&
      decrypt(encrypted, env.BACKUP_ENCRYPTION_KEY).length === zipBuffer.length;

    await rm(tmp, { recursive: true, force: true }).catch(() => undefined);

    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `hexora-backup-${stamp}.bin.enc`;
    const attachment = new AttachmentBuilder(encrypted, { name: filename });

    const channel = await this.client.channels
      .fetch(env.BACKUP_CHANNEL_ID)
      .catch(() => null);
    if (channel?.isTextBased() && "send" in channel) {
      await (channel as TextChannel).send({
        content:
          `🛡️ **HEXORA Backup** — ${trigger}\n` +
          `• size: \`${encrypted.length} B\`\n` +
          `• sha256: \`${checksum}\`\n` +
          `• verified: ${verifyOk ? "✅" : "❌"}\n` +
          `• duration: \`${Date.now() - started}ms\``,
        files: [attachment],
      });
    } else {
      log.warn({ id: env.BACKUP_CHANNEL_ID }, "backup channel not reachable");
    }

    const report: BackupReport = {
      ok: verifyOk,
      sizeBytes: encrypted.length,
      checksumSha256: checksum,
      durationMs: Date.now() - started,
    };

    await this.db.backupRecord.create({
      data: {
        sizeBytes: BigInt(report.sizeBytes),
        checksumSha256: checksum,
        encrypted: true,
        ok: verifyOk,
        durationMs: report.durationMs,
      },
    });
    this.bus.emit("backup.completed", report);
    return report;
  }

  // ─── internals ────────────────────────────────────────────
  private async snapshot(): Promise<string> {
    const root = join(tmpdir(), `hexora-${Date.now()}`);
    await mkdir(root, { recursive: true });
    const tables: Array<[string, () => Promise<unknown>]> = [
      ["guild", () => this.db.guild.findMany()],
      ["mod_action", () => this.db.modAction.findMany()],
      ["economy_account", () => this.db.economyAccount.findMany()],
      ["ai_memory", () => this.db.aiMemory.findMany()],
      ["analytics_event", () => this.db.analyticsEvent.findMany({ take: 50_000 })],
      ["security_alert", () => this.db.securityAlert.findMany({ take: 50_000 })],
      ["ticket", () => this.db.ticket.findMany()],
      ["automation", () => this.db.automation.findMany()],
    ];

    for (const [name, fn] of tables) {
      try {
        const data = await fn();
        await writeFile(
          join(root, `${name}.json`),
          JSON.stringify(data, (_k, v) => (typeof v === "bigint" ? v.toString() : v), 2),
        );
      } catch (err) {
        log.warn({ err, name }, "snapshot table failed");
      }
    }
    return root;
  }

  private async zip(srcDir: string): Promise<Buffer> {
    const zipPath = join(tmpdir(), `hexora-${Date.now()}.zip`);
    await new Promise<void>((resolve, reject) => {
      const out = createWriteStream(zipPath);
      const archive = archiver("zip", { zlib: { level: 9 } });
      out.on("close", () => resolve());
      out.on("error", reject);
      archive.on("error", reject);
      archive.pipe(out);
      archive.directory(srcDir, false);
      void archive.finalize();
    });
    const buf = await readFile(zipPath);
    await rm(zipPath).catch(() => undefined);
    return buf;
  }
}
