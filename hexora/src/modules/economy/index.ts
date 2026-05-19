import { container } from "../../core/container/container.js";
import type { HexoraModule } from "../../core/module/module-loader.js";
import { EconomyService } from "./economy-service.js";
import balance from "./commands/balance.js";
import daily from "./commands/daily.js";

const economyModule: HexoraModule = {
  name: "economy",
  description: "Wallet, bank, daily, work, mining, marketplace, auction, trading, taxes.",
  commands: [balance, daily],
  async onLoad() {
    container.registerSingleton(EconomyService);
  },
};

export default economyModule;
