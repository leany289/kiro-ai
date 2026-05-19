import { Queue, Worker, type JobsOptions, type Processor } from "bullmq";
import { Redis } from "ioredis";
import { inject, injectable } from "tsyringe";
import { Tokens } from "../container/container.js";
import { childLogger } from "../logger/logger.js";

const log = childLogger("queue");

export type QueueName =
  | "ai"
  | "moderation"
  | "backup"
  | "analytics"
  | "automation"
  | "minecraft"
  | "notifications";

@injectable()
export class QueueManager {
  private readonly queues = new Map<QueueName, Queue>();
  private readonly workers = new Map<QueueName, Worker>();

  constructor(@inject(Tokens.Redis) private readonly redis: Redis) {}

  queue<T = unknown>(name: QueueName): Queue<T> {
    let q = this.queues.get(name) as Queue<T> | undefined;
    if (!q) {
      q = new Queue<T>(name, {
        connection: this.redis,
        defaultJobOptions: {
          removeOnComplete: { count: 1000, age: 60 * 60 },
          removeOnFail: { count: 5000, age: 24 * 60 * 60 },
          attempts: 3,
          backoff: { type: "exponential", delay: 5_000 },
        },
      });
      this.queues.set(name, q as Queue);
    }
    return q;
  }

  async enqueue<T>(name: QueueName, jobName: string, data: T, opts?: JobsOptions): Promise<void> {
    await this.queue<T>(name).add(jobName, data, opts);
  }

  registerWorker<T>(name: QueueName, processor: Processor<T>): Worker<T> {
    if (this.workers.has(name)) return this.workers.get(name) as Worker<T>;
    const worker = new Worker<T>(name, processor, {
      connection: this.redis,
      concurrency: 8,
    });
    worker.on("failed", (job, err) =>
      log.error({ err, queue: name, jobId: job?.id }, "queue job failed"),
    );
    worker.on("error", (err) => log.error({ err, queue: name }, "queue worker error"));
    this.workers.set(name, worker as Worker);
    return worker;
  }

  async shutdown(): Promise<void> {
    await Promise.allSettled([
      ...Array.from(this.workers.values()).map((w) => w.close()),
      ...Array.from(this.queues.values()).map((q) => q.close()),
    ]);
  }
}
