import { container } from "../../core/container/container.js";
import type { HexoraModule } from "../../core/module/module-loader.js";
import { MinecraftBridge } from "./minecraft-bridge.js";
import mcStatus from "./commands/mc-status.js";

const minecraftModule: HexoraModule = {
  name: "minecraft",
  description: "Java/Bedrock bridge, TPS monitor, plugin sync, AI lag analyzer.",
  commands: [mcStatus],
  async onLoad() {
    container.registerSingleton(MinecraftBridge);
    const bridge = container.resolve(MinecraftBridge);
    bridge.init();
  },
};

export default minecraftModule;
