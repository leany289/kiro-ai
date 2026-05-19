import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { injectable } from "tsyringe";
import { env } from "../../config/env.js";
import { childLogger } from "../logger/logger.js";

const log = childLogger("i18n");

export type LocaleCode =
  | "en" | "id" | "ar" | "ja" | "ko" | "zh" | "ru"
  | "fr" | "de" | "es" | "tr" | "hi" | "th" | "vi";

const SUPPORTED: LocaleCode[] = [
  "en", "id", "ar", "ja", "ko", "zh", "ru",
  "fr", "de", "es", "tr", "hi", "th", "vi",
];

/**
 * Discord locale codes → HEXORA locale codes.
 * Used to auto-pick a language from a guild's preferred locale.
 */
const DISCORD_LOCALE_MAP: Record<string, LocaleCode> = {
  "en-US": "en", "en-GB": "en",
  "id":    "id",
  "ar":    "ar",
  "ja":    "ja",
  "ko":    "ko",
  "zh-CN": "zh", "zh-TW": "zh",
  "ru":    "ru",
  "fr":    "fr",
  "de":    "de",
  "es-ES": "es", "es-419": "es",
  "tr":    "tr",
  "hi":    "hi",
  "th":    "th",
  "vi":    "vi",
};

@injectable()
export class I18n {
  private readonly bundles = new Map<LocaleCode, Record<string, string>>();
  private fallback: Record<string, string> = {};

  async load(): Promise<void> {
    const here = dirname(fileURLToPath(import.meta.url));
    const dir = join(here, "..", "..", "..", "locales");

    let files: string[];
    try {
      files = await readdir(dir);
    } catch (err) {
      log.error({ err, dir }, "locales directory not found");
      return;
    }

    for (const file of files) {
      if (!file.endsWith(".json")) continue;
      const code = file.replace(".json", "") as LocaleCode;
      if (!SUPPORTED.includes(code)) continue;
      try {
        const raw = await readFile(join(dir, file), "utf8");
        this.bundles.set(code, JSON.parse(raw) as Record<string, string>);
      } catch (err) {
        log.warn({ err, file }, "failed to parse locale file");
      }
    }

    this.fallback = this.bundles.get(env.DEFAULT_LOCALE as LocaleCode) ?? this.bundles.get("en") ?? {};
    log.info({ loaded: Array.from(this.bundles.keys()) }, "i18n bundles loaded");
  }

  /**
   * Resolve a Discord guild locale into a HEXORA locale code.
   */
  resolveLocale(input: string | null | undefined): LocaleCode {
    if (!input) return (env.DEFAULT_LOCALE as LocaleCode) ?? "en";
    const direct = DISCORD_LOCALE_MAP[input];
    if (direct) return direct;
    // Fallback: take prefix
    const prefix = input.split("-")[0] as LocaleCode | undefined;
    if (prefix && SUPPORTED.includes(prefix)) return prefix;
    return "en";
  }

  t(locale: LocaleCode | string | null | undefined, key: string, vars: Record<string, string | number> = {}): string {
    const code = this.resolveLocale(locale);
    const bundle = this.bundles.get(code) ?? this.fallback;
    const template = bundle[key] ?? this.fallback[key] ?? key;
    return template.replace(/\{(\w+)\}/g, (_, k: string) =>
      vars[k] !== undefined ? String(vars[k]) : `{${k}}`,
    );
  }
}
