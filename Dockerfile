# BALTORO production image (for a VPS). See docs/DEPLOY.md.
# Build:  DOCKER_BUILDKIT=1 docker build --secret id=env,src=.env -t baltoro .
# The .env file is mounted only while building (pages are pre-rendered from the
# database) and is never stored in the image.

FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_OUTPUT=standalone
RUN --mount=type=secret,id=env,target=/app/.env npm run build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Fonts used by the Gem Passport and price-list PDFs
COPY --from=builder --chown=nextjs:nodejs /app/src/assets/fonts ./src/assets/fonts
# Only used if the R2 private bucket is not configured (use R2 in production)
RUN mkdir -p private-uploads && chown nextjs:nodejs private-uploads
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]
