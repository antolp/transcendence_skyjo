# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS workspace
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
RUN npm run build

FROM workspace AS server
ENV NODE_ENV=production SERVER_HOST=0.0.0.0 SERVER_PORT=3001
RUN npm ci --omit=dev --workspace=@ft/server --workspace=@ft/contracts \
    && mkdir -p /app/.skyjo && chown node:node /app/.skyjo
COPY --from=build /app/apps/server/dist apps/server/dist
COPY --from=build /app/packages/contracts/dist packages/contracts/dist
USER node
EXPOSE 3001
CMD ["node", "apps/server/dist/index.js"]

FROM nginx:stable-alpine AS web
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
