import { container } from "../../core/container/container.js";
import type { HexoraModule } from "../../core/module/module-loader.js";
import { LevelingService } from "./leveling-service.js";
import level from "./commands/level.js";

const levelingModule: HexoraModule = {
  name: "leveling",
  description: "XP, prestige, achievements, quests, leaderboards, profile cards.",
  commands: [level],
  async onLoad() {
    container.registerSingleton(LevelingService);
  },
};

export default levelingModule;
