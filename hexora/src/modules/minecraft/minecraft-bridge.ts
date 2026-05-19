import { inject, injectable } from "tsyringe";
import { Tokens } from "../../core/container/container.js";
import type { EventBus } from "../../core/events/event-bus.js";
import type { WebSocketGateway } from "../../core/websocket/ws-gateway.js";

/**
 * Bridge between Discord and a Minecraft server via the WS gateway.
 * The companion Minecraft plugin connects, authenticates and pushes events
 * (chat, join/leave, TPS, console). HEXORA forwards moderation/economy
 * actions back over the same channel.
 */
@injectable()
export class MinecraftBridge {
  constructor(
    @inject(Tokens.EventBus) private readonly bus: EventBus,
    @inject(Tokens.WebSocketGateway) private readonly ws: WebSocketGateway,
  ) {}

  init(): void {
    this.bus.on("minecraft.event", (e) => {
      // analytics, chat sync, lag analyzer, etc. would tap in here
      this.ws.broadcast("minecraft.event", e);
    });
  }

  syncPunishment(server: string, payload: object): void {
    this.ws.broadcast(`mc.punishment:${server}`, payload);
  }
}
