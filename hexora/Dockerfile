# syntax=docker/dockerfile:1.7
###############################################
# HEXORA — Multi-stage production image
###############################################

FROM node:20-bookworm-slim AS base
WORKDIR /app
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates dumb-init \
 && rm -rf /var/lib/apt/lists/*

# ─── deps ─────────────────────────────────────
FROM base AS deps
COPY package.json package-lock.json* ./
COPY prisma ./prisma
RUN --mount=type=cache,target=/root/.npm \
    npm install --no-audit --no-fund

# ─── build ────────────────────────────────────
FROM deps AS build
COPY tsconfig.json ./
COPY src ./src
COPY locales ./locales
RUN npx prisma generate \
 && npm run build

# ─── runner ───────────────────────────────────
FROM base AS runner
ENV NODE_ENV=production
COPY --from=deps  /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/locales ./locales
COPY package.json ./

USER node
EXPOSE 8080 8787
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "--enable-source-maps", "dist/index.js"]
