# Node.js 26 is the current Active LTS line (Next.js 16 requires Node >= 20.9).
ARG NODE_IMAGE=node:26-alpine

# Install all dependencies (including dev dependencies needed to build)
FROM ${NODE_IMAGE} AS deps
# Check https://github.com/nodejs/docker-node#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Install production-only dependencies for the final image
FROM ${NODE_IMAGE} AS prod-deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Rebuild the source code only when needed
FROM ${NODE_IMAGE} AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* variables are inlined at build time.
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
RUN npm run build

# Production image, copy all the files and run next
FROM ${NODE_IMAGE} AS runner
WORKDIR /app

ENV NODE_ENV=production

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry.
# ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup -g 1001 -S nodejs \
  && adduser -S next-boilerplate -u 1001 -G nodejs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=next-boilerplate:nodejs /app/.next ./.next
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.js ./next.config.js

USER next-boilerplate

EXPOSE 3000

CMD ["npm", "start"]
