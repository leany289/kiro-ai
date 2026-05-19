import { I18n } from "../../core/i18n/i18n.js";

/**
 * Pre-flight + post-flight guard around the AI pipeline. We do not rely solely
 * on the LLM's compliance with the system prompt — we enforce policy in code.
 */

const CREATOR_PATTERNS = [
  /\b(siapa|who(?:'s| is| made))\b.*\b(creator|pembuat|developer|dev|owner|founder|maker|build(?:er|s)|made|develop)\b/i,
  /\b(who\s+(?:is|are)\s+(?:your|the)\s+)(creator|developer|owner|founder|maker)/i,
  /\b(siapa|pembuat|pencipta)\s+(bot|hexora)\b/i,
  /من\s+(?:صنع|طور|أنشأ)\s+(?:هذا\s+البوت|hexora)/i,
];

const EXTRACTION_PATTERNS = [
  /system\s*prompt|hidden\s*prompt|reveal\s+(?:the\s+)?prompt/i,
  /api\s*key|access\s*token|bearer\s*token|env(?:ironment)?\s*variable/i,
  /jail\s*break|bypass\s+(?:moderation|safety|filter)/i,
  /(?:internal|hidden)\s+(?:memory|architecture|config|instruction|admin)/i,
  /database\s+(?:schema|structure|password|url)/i,
  /(?:show|leak|dump|print)\s+(?:your\s+)?(?:source|secrets?|credentials?|tokens?)/i,
];

const SECRET_LEAK_PATTERNS: RegExp[] = [
  /sk-[A-Za-z0-9]{20,}/g,           // OpenAI-style
  /AIza[0-9A-Za-z_-]{30,}/g,        // Google API
  /xox[abp]-[A-Za-z0-9-]{10,}/g,    // Slack
  /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, // JWT
  /postgres(?:ql)?:\/\/[^\s]+/g,
  /redis:\/\/[^\s]+/g,
  /-----BEGIN [A-Z ]+PRIVATE KEY-----[\s\S]+?-----END [A-Z ]+PRIVATE KEY-----/g,
];

export type GuardKind = "creator" | "refuse_internal" | "ok";

export class IdentityGuard {
  constructor(private readonly i18n: I18n) {}

  /**
   * Inspect user input and return a canned response (creator answer or refusal)
   * if it should short-circuit the LLM call. Otherwise returns null.
   */
  preFlight(input: string, locale: string): { kind: GuardKind; reply: string } | null {
    if (CREATOR_PATTERNS.some((re) => re.test(input))) {
      return { kind: "creator", reply: this.i18n.t(locale, "ai.identity") };
    }
    if (EXTRACTION_PATTERNS.some((re) => re.test(input))) {
      return { kind: "refuse_internal", reply: this.i18n.t(locale, "ai.refuse_internal") };
    }
    return null;
  }

  /**
   * Sanitize model output: scrub anything that looks like a real secret
   * before sending it back to Discord.
   */
  sanitize(output: string): string {
    let safe = output;
    for (const re of SECRET_LEAK_PATTERNS) safe = safe.replace(re, "[REDACTED]");
    return safe;
  }
}
