import { readdir } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { injectable } from "tsyringe";
import { childLogger } from "../logger/logger.js";
import type { CommandRegistry } from "../command/command-registry.js";
import type { Command } from "../command/command.js";

const log = childLogger("module-loader");

/**
 * A HEXORA module is a self-contained feature unit. Drop a folder into
 * `src/modules/<name>` exporting a default `HexoraModule` and it will be
 * auto-registered on boot.
 */
export interface HexoraModule {
  name: string;
  description?: string;
  commands?: Command[];
  onLoad?: () => Promise<void> | void;
  onUnload?: () => Promise<void> | void;
}

@injectable()
export class ModuleLoader {
  private readonly loaded = new Map<string, HexoraModule>();

  async loadAll(registry: CommandRegistry): Promise<void> {
    const here = dirname(fileURLToPath(import.meta.url));
    const modulesDir = join(here, "..", "..", "modules");

    let entries: string[];
    try {
      entries = await readdir(modulesDir);
    } catch (err) {
      log.warn({ err }, "no modules directory found");
      return;
    }

    for (const entry of entries) {
      try {
        const url = pathToFileURL(join(modulesDir, entry, "index.js")).href;
        const mod = (await import(url)) as { default?: HexoraModule };
        if (!mod.default || !mod.default.name) {
          log.warn({ entry }, "module has no default export, skipping");
          continue;
        }
        const m = mod.default;
        await m.onLoad?.();
        for (const cmd of m.commands ?? []) registry.register(cmd);
        this.loaded.set(m.name, m);
        log.info({ module: m.name, commands: m.commands?.length ?? 0 }, "module loaded");
      } catch (err) {
        log.error({ err, entry }, "failed to load module");
      }
    }
  }

  list(): HexoraModule[] {
    return Array.from(this.loaded.values());
  }

  async unloadAll(): Promise<void> {
    for (const m of this.loaded.values()) {
      try {
        await m.onUnload?.();
      } catch (err) {
        log.error({ err, module: m.name }, "module unload error");
      }
    }
    this.loaded.clear();
  }
}
