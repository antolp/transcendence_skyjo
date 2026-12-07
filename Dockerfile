# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS workspace
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/contracts/package.json packages/contracts/package.json
COPY apps/server/package.json apps/server/package.json
COPY apps/web/package.json apps/web/package.json

FROM workspace AS build
RUN npm ci
COPY tsconfig.base.json ./
COPY packages/contracts packages/contracts
COPY apps/server apps/server
COPY apps/web apps/web
ARG VITE_ENABLE_OLDFRONT=0
RUN npm run build

FROM workspace AS server
ENV NODE_ENV=production SERVER_HOST=0.0.0.0 SERVER_PORT=3001
RUN npm ci --omit=dev --workspace=@ft/server --workspace=@ft/contracts \
    && mkdir -p /app/.skyjo && chown node:node /app/.skyjo
COPY --from=build /app/node_modules/.prisma/client node_modules/.prisma/client
COPY --from=build /app/node_modules/@prisma/engines node_modules/@prisma/engines
COPY --from=build /app/apps/server/prisma apps/server/prisma
COPY --from=build /app/apps/server/prisma.config.ts apps/server/prisma.config.ts
COPY --from=build /app/apps/server/dist apps/server/dist
COPY --from=build /app/packages/contracts/dist packages/contracts/dist
USER node
EXPOSE 3001
CMD ["sh", "-c", "npm run db:migrate && exec node apps/server/dist/index.js"]

FROM nginx:stable-alpine AS web
RUN apk add --no-cache openssl
ENV TLS_DIR=/etc/nginx/tls
COPY --chmod=755 docker/ensure-tls.sh /docker-entrypoint.d/15-ensure-tls.sh
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 443
