FROM node:22-alpine AS build
WORKDIR /app
RUN apk add --no-cache openssl && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
RUN pnpm --filter api install --frozen-lockfile
COPY apps/api apps/api
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build pnpm --filter api build \
    && test -f apps/api/dist/main.js
# Prisma CLI también se necesita al arrancar para aplicar las migraciones.
RUN node -e 'const fs = require("node:fs"); const path = "apps/api/package.json"; const pkg = JSON.parse(fs.readFileSync(path)); pkg.dependencies.prisma = pkg.devDependencies.prisma; delete pkg.devDependencies.prisma; fs.writeFileSync(path, JSON.stringify(pkg));' \
    && pnpm install --lockfile-only --ignore-scripts \
    && pnpm --filter api deploy --prod /runtime

FROM node:22-alpine AS runtime
RUN apk add --no-cache openssl
ENV NODE_ENV=production
WORKDIR /app/apps/api
COPY --from=build --chown=node:node /runtime/node_modules ./node_modules
COPY --from=build --chown=node:node /runtime/package.json ./package.json
COPY --from=build --chown=node:node /app/apps/api/dist ./dist
COPY --from=build --chown=node:node /app/apps/api/prisma ./prisma
COPY --from=build --chown=node:node /app/apps/api/prisma.config.ts ./prisma.config.ts
USER node
EXPOSE 3000
CMD ["sh", "-c", "node node_modules/prisma/build/index.js migrate deploy && exec node dist/main.js"]
