import type { HexoraModule } from "../../core/module/module-loader.js";
import automate from "./commands/automate.js";

const automationModule: HexoraModule = {
  name: "automation",
  description: "Workflow automation, triggers, schedulers, conditional logic, AI actions.",
  commands: [automate],
};

export default automationModule;
