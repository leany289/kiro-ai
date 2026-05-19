import type { HexoraModule } from "../../core/module/module-loader.js";
import ask from "./commands/ask.js";

const aiModule: HexoraModule = {
  name: "ai",
  description: "AI assistant, memory, sentiment, smart moderation hooks.",
  commands: [ask],
};

export default aiModule;
