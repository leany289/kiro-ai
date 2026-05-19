import type { HexoraModule } from "../../core/module/module-loader.js";
import play from "./commands/play.js";

const musicModule: HexoraModule = {
  name: "music",
  description: "Music player, queue, Spotify, filters, radio, soundboard, voice analytics.",
  commands: [play],
};

export default musicModule;
