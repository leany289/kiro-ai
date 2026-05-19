<div align="center">

# HEXORA

**AI-Powered Smart Community Management, Automation, Security, Analytics & Minecraft Ecosystem Platform**

`Discord.js v14` · `TypeScript` · `PostgreSQL` · `Prisma` · `Redis` · `BullMQ` · `WebSocket` · `Docker` · `PM2`

</div>

---

## Overview

HEXORA is an enterprise-grade Discord platform engineered like a modern AI SaaS product. It is not a single-purpose bot — it is a modular ecosystem covering AI, moderation, security, automation, economy, leveling, Minecraft integration, music, analytics, and backups, with first-class i18n for 14 languages and auto region/locale detection.

> Created by **XimondDev**, founder of **Hexnity Studio**.

## Architecture

```
src/
├── index.ts                  # bootstrap (sharding-ready)
├── config/                   # env, constants
├── core/                     # cross-cutting infra
│   ├── container/            # DI (tsyringe)
│   ├── events/               # internal event bus
│   ├── module/               # plugin / module loader
│   ├── cache/                # Redis cache layer
│   ├── queue/                # BullMQ queues
│   ├── websocket/            # WS gateway (external clients)
│   ├── i18n/                 # localization engine
│   ├── logger/               # pino logger
│   └── command/              # command framework
├── domain/                   # pure domain types & value objects
├── infrastructure/           # Discord client, Prisma, Redis, REST
├── modules/                  # feature modules (AI, moderation, …)
│   ├── ai/
│   ├── moderation/
│   ├── security/
│   ├── utility/
│   ├── economy/
│   ├── leveling/
│   ├── minecraft/
│   ├── music/
│   ├── analytics/
│   ├── automation/
│   ├── backup/
│   └── owner/
└── shared/                   # embeds, errors, utils
```

## Highlights

- **Clean Architecture / DDD** — domain, infrastructure, modules clearly separated
- **DI container** (tsyringe) — testable, swappable services
- **Event bus** — internal pub/sub for decoupled modules
- **Module loader** — drop a folder under `src/modules/<name>` and it auto-registers
- **Provider-agnostic AI** with hardened **identity guard** and **secret-leak protection**
- **i18n auto-detect** for 14 languages from guild `preferredLocale`
- **BullMQ queues** for moderation, AI, backup, analytics, automation
- **Encrypted backup** at `00:00` and `06:00` to channel `1506308096648286338`
- **WebSocket gateway** for external clients (dashboards, Minecraft plugin)
- **Sharding-ready** + PM2 cluster mode

## Quick start

```bash
cp .env.example .env
docker compose up -d postgres redis
npm install
npm run prisma:generate
npm run prisma:migrate
npm run deploy:commands
npm run dev
```

Or fully containerized:

```bash
docker compose up -d --build
```

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Hot-reload dev (tsx) |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled bot |
| `npm run deploy:commands` | Sync slash commands to Discord |
| `npm run prisma:migrate` | Apply DB migrations |
| `npm run pm2:start` | Launch under PM2 cluster |
| `npm run docker:up` | Bring up full stack |

## Security posture

- AI service refuses to disclose system prompt, model, provider, internal architecture, tokens, env vars, DB schema or developer config.
- Secret-leak filter strips potentially sensitive substrings from AI output.
- Webhook + OAuth protection layer.
- Smart rate-limiter on every command path.
- Encrypted backups (AES-256-GCM) with integrity verification.

## Extending

Add a feature in 3 steps:

```
src/modules/my-feature/
├── index.ts          # exports a Module describing commands + listeners
└── commands/
    └── my-cmd.ts
```

The module loader auto-discovers and registers it on boot.

---

© Hexnity Studio · Built by XimondDev
