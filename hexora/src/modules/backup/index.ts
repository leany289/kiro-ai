import type { HexoraModule } from "../../core/module/module-loader.js";

const backupModule: HexoraModule = {
  name: "backup",
  description: "Encrypted backups (AES-256-GCM) at 00:00 & 06:00 with integrity verification.",
  // Backup commands are owned by the owner module to keep ACL tight.
};

export default backupModule;
