import type { HexoraModule } from "../../core/module/module-loader.js";
import ping from "./commands/ping.js";
import help from "./commands/help.js";
import translate from "./commands/translate.js";

const utilityModule: HexoraModule = {
  name: "utility",
  description: "Reminders, polls, translate, ping, help, embed builder, etc.",
  commands: [ping, help, translate],
};

export default utilityModule;
