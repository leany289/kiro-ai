import { container } from "../../core/container/container.js";
import type { HexoraModule } from "../../core/module/module-loader.js";
import { AnalyticsService } from "./analytics-service.js";
import stats from "./commands/stats.js";

const analyticsModule: HexoraModule = {
  name: "analytics",
  description: "Real-time analytics, growth, engagement, AI usage, predictive reports.",
  commands: [stats],
  async onLoad() {
    container.registerSingleton(AnalyticsService);
    container.resolve(AnalyticsService).init();
  },
};

export default analyticsModule;
