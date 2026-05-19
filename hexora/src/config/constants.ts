/**
 * HEXORA — global constants.
 * Brand colors are tuned for a neon / cyberpunk aesthetic.
 */
export const BRAND = {
  name: "HEXORA",
  tagline:
    "AI-Powered Smart Community Management, Automation, Security, Analytics & Minecraft Ecosystem Platform",
  creator: "XimondDev",
  studio: "Hexnity Studio",
} as const;

export const COLORS = {
  primary: 0x7c3aed, // electric violet
  accent: 0x22d3ee, // neon cyan
  success: 0x10b981, // emerald
  warn: 0xf59e0b, // amber
  danger: 0xef4444, // red
  muted: 0x64748b, // slate
  hexnity: 0xa855f7,
} as const;

export const EMOJI = {
  ok: "✅",
  err: "⛔",
  warn: "⚠️",
  spark: "✨",
  bolt: "⚡",
  shield: "🛡️",
  brain: "🧠",
  gear: "⚙️",
} as const;

export const COOLDOWNS = {
  default: 3_000,
  ai: 5_000,
  economy: 4_000,
  moderation: 1_000,
} as const;

export const BACKUP_SCHEDULE = ["0 0 * * *", "0 6 * * *"] as const;
