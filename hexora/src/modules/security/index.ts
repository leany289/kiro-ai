import { container } from "../../core/container/container.js";
import type { HexoraModule } from "../../core/module/module-loader.js";
import { SecurityService } from "./security-service.js";
import securityScore from "./commands/security-score.js";

const securityModule: HexoraModule = {
  name: "security",
  description: "VPN/alt detection, raid prediction, security score, captcha, encrypted backups.",
  commands: [securityScore],
  async onLoad() {
    container.registerSingleton(SecurityService);
  },
};

export default securityModule;
