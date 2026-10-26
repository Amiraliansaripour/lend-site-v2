# syntax=docker.arvancloud.ir/docker/dockerfile:1

FROM docker.arvancloud.ir/node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY package.json .npmrc ./
# package-lock.json is generated on Windows and only records Windows optional
# natives. Installing from package.json on Alpine so Linux/musl packages
# (lightningcss, @parcel/watcher, @swc/core, @next/swc, …) are resolved here.
# .npmrc points npm at registry.npmmirror.com (registry.npmjs.org often times out).
RUN npm install --ignore-scripts \
 && node -e "require('@parcel/watcher'); require('lightningcss')"

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/package-lock.json ./package-lock.json
COPY . .
RUN mkdir -p public

ARG NEXT_PUBLIC_API_BASE_URL=https://lendapitest.persiansys.ir/api/v1
ARG NEXT_PUBLIC_API_REPORT_URL=https://lendreporttest.persiansys.ir/api/v1
ARG NEXT_PUBLIC_AUTH_API_URL=
ARG NEXT_PUBLIC_QUERY_GC_TIME=0
ARG NEXT_PUBLIC_QUERY_STALE_TIME=0
ARG NEXT_PUBLIC_QUERY_RETRY=1
ARG NEXT_PUBLIC_SENTRY_DSN=
ARG NEXT_PUBLIC_SENTRY_ENVIRONMENT=

ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_API_REPORT_URL=$NEXT_PUBLIC_API_REPORT_URL \
    NEXT_PUBLIC_AUTH_API_URL=$NEXT_PUBLIC_AUTH_API_URL \
    NEXT_PUBLIC_QUERY_GC_TIME=$NEXT_PUBLIC_QUERY_GC_TIME \
    NEXT_PUBLIC_QUERY_STALE_TIME=$NEXT_PUBLIC_QUERY_STALE_TIME \
    NEXT_PUBLIC_QUERY_RETRY=$NEXT_PUBLIC_QUERY_RETRY \
    NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN \
    NEXT_PUBLIC_SENTRY_ENVIRONMENT=$NEXT_PUBLIC_SENTRY_ENVIRONMENT

RUN npm run build

FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/ || exit 1

CMD ["node", "server.js"]
