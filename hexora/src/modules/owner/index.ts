import type { HexoraModule } from "../../core/module/module-loader.js";
import reload from "./commands/reload.js";
import backupNow from "./commands/backup-now.js";

const ownerModule: HexoraModule = {
  name: "owner",
  description: "Owner-only operational commands (reload, backup, debug).",
  commands: [reload, backupNow],
};

export default ownerModule;
