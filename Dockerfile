# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS base
WORKDIR /app
ARG NPM_MIRROR=https://registry.npmjs.org
ENV npm_config_registry=${NPM_MIRROR}
RUN npm install --global pnpm@12.23.0

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/web/package.json ./apps/web/package.json
COPY apps/ai-service/package.json ./apps/ai-service/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/physics-core/package.json ./packages/physics-core/package.json
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm check

FROM node:22-bookworm-slim AS api
WORKDIR /app
ENV NODE_ENV=production PORT=8787
# 当前后端使用 tsx 直接执行 TypeScript，因此保留锁定安装的运行工具。
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/packages ./packages
COPY --from=build --chown=node:node /app/apps/ai-service ./apps/ai-service
COPY --from=build --chown=node:node /app/package.json ./package.json
USER node
WORKDIR /app/apps/ai-service
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8787/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"
CMD ["node", "--import", "tsx", "src/index.ts"]

FROM nginx:1.28-alpine AS web
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
