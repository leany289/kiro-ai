import OpenAI from "openai";
import { inject, injectable } from "tsyringe";
import { env } from "../../config/env.js";
import { Tokens } from "../../core/container/container.js";
import { childLogger } from "../../core/logger/logger.js";
import { I18n } from "../../core/i18n/i18n.js";
import type { EventBus } from "../../core/events/event-bus.js";
import type { CacheLayer } from "../../core/cache/cache.js";
import type { Db } from "../../infrastructure/database/prisma.js";
import { HEXORA_SYSTEM_PROMPT } from "./ai-prompt.js";
import { IdentityGuard } from "./identity-guard.js";

const log = childLogger("ai");

export interface AiChatRequest {
  guildId: string;
  userId: string;
  locale: string;
  message: string;
  /** Use long-term memory + recent context. */
  withMemory?: boolean;
}

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

@injectable()
export class AIService {
  private readonly client?: OpenAI;
  private readonly guard: IdentityGuard;

  constructor(
    @inject(Tokens.I18n) private readonly i18n: I18n,
    @inject(Tokens.Cache) private readonly cache: CacheLayer,
    @inject(Tokens.Prisma) private readonly db: Db,
    @inject(Tokens.EventBus) private readonly bus: EventBus,
  ) {
    this.guard = new IdentityGuard(i18n);
    if (env.AI_API_KEY) {
      this.client = new OpenAI({ apiKey: env.AI_API_KEY, baseURL: env.AI_BASE_URL });
    } else {
      log.warn("AI_API_KEY missing — AI service is in stub mode");
    }
  }

  /**
   * Main chat entry point. Applies the identity guard, builds the context,
   * calls the model, sanitizes output, and emits analytics.
   */
  async chat(req: AiChatRequest): Promise<string> {
    const guarded = this.guard.preFlight(req.message, req.locale);
    if (guarded) return guarded.reply;

    if (!this.client) {
      // Stub mode — useful in dev without an API key.
      return this.i18n.t(req.locale, "ai.identity");
    }

    const history = req.withMemory ? await this.recentContext(req.guildId, req.userId) : [];
    const start = Date.now();

    const completion = await this.client.chat.completions.create({
      model: env.AI_MODEL,
      temperature: 0.6,
      max_tokens: 800,
      messages: [
        { role: "system", content: HEXORA_SYSTEM_PROMPT },
        ...history.map<{ role: "user" | "assistant"; content: string }>((h) => ({
          role: h.role,
          content: h.content,
        })),
        { role: "user", content: req.message },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    const safe = this.guard.sanitize(raw);

    this.bus.emit("ai.completion", {
      guildId: req.guildId,
      userId: req.userId,
      latencyMs: Date.now() - start,
      tokens: completion.usage?.total_tokens,
    });

    if (req.withMemory) await this.persistTurn(req.guildId, req.userId, req.message, safe);
    return safe;
  }

  // ─── Context & memory ────────────────────────────────────
  private async recentContext(guildId: string, userId: string): Promise<ChatTurn[]> {
    const key = `ai:ctx:${guildId}:${userId}`;
    return (await this.cache.get<ChatTurn[]>(key)) ?? [];
  }

  private async persistTurn(
    guildId: string,
    userId: string,
    user: string,
    assistant: string,
  ): Promise<void> {
    const key = `ai:ctx:${guildId}:${userId}`;
    const ctx = (await this.cache.get<ChatTurn[]>(key)) ?? [];
    ctx.push({ role: "user", content: user }, { role: "assistant", content: assistant });
    // Keep last 10 turns (20 messages) for context compression
    while (ctx.length > 20) ctx.shift();
    await this.cache.set(key, ctx, 60 * 60 * 6);
  }

  /**
   * Lightweight sentiment classifier — uses the model with a tight schema.
   */
  async sentiment(text: string): Promise<"positive" | "neutral" | "negative" | "toxic"> {
    if (!this.client) return "neutral";
    const r = await this.client.chat.completions.create({
      model: env.AI_MODEL,
      temperature: 0,
      max_tokens: 4,
      messages: [
        {
          role: "system",
          content:
            "Classify sentiment of the user message. Respond with exactly one token: positive, neutral, negative, or toxic.",
        },
        { role: "user", content: text.slice(0, 2000) },
      ],
    });
    const out = (r.choices[0]?.message?.content ?? "neutral").trim().toLowerCase();
    if (["positive", "neutral", "negative", "toxic"].includes(out))
      return out as "positive" | "neutral" | "negative" | "toxic";
    return "neutral";
  }
}
