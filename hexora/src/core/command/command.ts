import type {
  ChatInputCommandInteraction,
  PermissionResolvable,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandsOnlyBuilder,
} from "discord.js";
import type { Container } from "../container/container.js";

export type CommandCategory =
  | "ai" | "moderation" | "security" | "utility" | "economy"
  | "leveling" | "minecraft" | "music" | "analytics"
  | "automation" | "backup" | "fun" | "owner" | "developer";

export interface CommandContext {
  interaction: ChatInputCommandInteraction;
  container: Container;
  /** Resolved HEXORA locale code for this interaction. */
  locale: string;
  /** Convenience translator scoped to the current locale. */
  t: (key: string, vars?: Record<string, string | number>) => string;
}

export type SlashBuilder =
  | SlashCommandBuilder
  | SlashCommandOptionsOnlyBuilder
  | SlashCommandSubcommandsOnlyBuilder;

export interface Command {
  data: SlashBuilder;
  category: CommandCategory;
  cooldownMs?: number;
  ownerOnly?: boolean;
  guildOnly?: boolean;
  defaultMemberPermissions?: PermissionResolvable;
  execute(ctx: CommandContext): Promise<void>;
}
