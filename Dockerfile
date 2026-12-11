# Runtime image for portfolio-app.
# Dependencies, lint and tests run before this build. This file only packages the service.

FROM node:26-alpine

WORKDIR /app

ENV NODE_ENV=production \
    PORT=3000

# Install production dependencies only, from the lockfile.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Application code and data.
COPY src ./src
COPY data ./data

# Build metadata: commit hash passed at build time, build date taken now.
ARG COMMIT=unknown
RUN printf '{"commit":"%s","builtAt":"%s"}\n' "$COMMIT" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > build-info.json

# Run as a non-root user.
USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
