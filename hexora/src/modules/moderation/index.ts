import type { HexoraModule } from "../../core/module/module-loader.js";
import ban from "./commands/ban.js";
import kick from "./commands/kick.js";
import warn from "./commands/warn.js";
import timeout from "./commands/timeout.js";

const moderationModule: HexoraModule = {
  name: "moderation",
  description: "Ban, kick, warn, timeout, jail, softban, anti-raid, anti-spam, AI moderation.",
  commands: [ban, kick, warn, timeout],
};

export default moderationModule;
