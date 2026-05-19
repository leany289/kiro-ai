import { WebSocketServer, type WebSocket } from "ws";
import { inject, injectable } from "tsyringe";
import { env } from "../../config/env.js";
import { Tokens } from "../container/container.js";
import { childLogger } from "../logger/logger.js";
import type { EventBus } from "../events/event-bus.js";

const log = childLogger("ws-gateway");

interface InboundMessage {
  op: "auth" | "subscribe" | "publish" | "ping";
  topic?: string;
  payload?: unknown;
  token?: string;
}

/**
 * External-facing WebSocket gateway for trusted clients (dashboards,
 * Minecraft plugin, internal services). Authenticated by static token
 * + topic ACL. Messages are routed through the internal EventBus.
 */
@injectable()
export class WebSocketGateway {
  private wss?: WebSocketServer;
  private readonly clients = new Map<WebSocket, { authed: boolean; topics: Set<string> }>();

  constructor(@inject(Tokens.EventBus) private readonly bus: EventBus) {}

  start(): void {
    this.wss = new WebSocketServer({ port: env.WS_PORT });
    log.info({ port: env.WS_PORT }, "websocket gateway started");

    this.wss.on("connection", (socket) => {
      this.clients.set(socket, { authed: !env.WS_AUTH_TOKEN, topics: new Set() });

      socket.on("message", (raw) => {
        let msg: InboundMessage;
        try {
          msg = JSON.parse(raw.toString()) as InboundMessage;
        } catch {
          socket.close(1003, "invalid json");
          return;
        }
        this.handle(socket, msg);
      });

      socket.on("close", () => this.clients.delete(socket));
      socket.on("error", (err) => log.warn({ err }, "ws socket error"));
    });
  }

  private handle(socket: WebSocket, msg: InboundMessage): void {
    const ctx = this.clients.get(socket);
    if (!ctx) return;

    switch (msg.op) {
      case "auth":
        if (env.WS_AUTH_TOKEN && msg.token === env.WS_AUTH_TOKEN) {
          ctx.authed = true;
          socket.send(JSON.stringify({ op: "auth", ok: true }));
        } else {
          socket.close(4401, "unauthorized");
        }
        return;

      case "ping":
        socket.send(JSON.stringify({ op: "pong", t: Date.now() }));
        return;

      case "subscribe":
        if (!ctx.authed) return socket.close(4401, "unauthorized");
        if (msg.topic) ctx.topics.add(msg.topic);
        return;

      case "publish":
        if (!ctx.authed) return socket.close(4401, "unauthorized");
        // External clients can emit minecraft.event etc.
        if (msg.topic === "minecraft.event") {
          this.bus.emit("minecraft.event", msg.payload as never);
        }
        return;
    }
  }

  broadcast(topic: string, payload: unknown): void {
    const data = JSON.stringify({ op: "event", topic, payload });
    for (const [socket, ctx] of this.clients) {
      if (ctx.authed && ctx.topics.has(topic) && socket.readyState === socket.OPEN) {
        socket.send(data);
      }
    }
  }

  async stop(): Promise<void> {
    await new Promise<void>((resolve) => this.wss?.close(() => resolve()));
  }
}
