# ──── Base ──────────────────────────────────
FROM oven/bun:1.4.5 AS base

WORKDIR /app

# Dependency layer: only the manifests, so a source change does not reinstall
# every package.
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# ──── Dev ──────────────────────────────────
FROM base AS development

# Pass your own ids so files the container writes into the mounted project
# belong to you. `id -u` and `id -g` print them.
ARG HOST_UID=1000
ARG HOST_GID=1000
RUN groupmod -o -g $HOST_GID bun \
    && usermod -o -u $HOST_UID -g $HOST_GID bun
USER bun

EXPOSE 3000

CMD ["sh", "-c", "bun install --frozen-lockfile && bun --bun vite dev --host 0.0.0.0 --port 3000"]

# ──── Releaser ──────────────────────────────────
# GoReleaser with everything it calls, for a machine that has only Docker.
FROM development AS releaser

USER root
RUN apt-get update \
    && apt-get install -y --no-install-recommends git ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY --from=goreleaser/goreleaser:v2.20.5 /usr/bin/goreleaser /usr/local/bin/goreleaser
COPY --from=docker:29-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker:29-cli /usr/local/libexec/docker/cli-plugins/docker-buildx /usr/local/libexec/docker/cli-plugins/docker-buildx
USER bun

ENTRYPOINT ["goreleaser"]
CMD ["release", "--snapshot", "--clean"]

# ──── Builder ──────────────────────────────────
FROM base AS builder

COPY . .

RUN bun run build \
    && bun build --compile --asset=dist/client --outfile /out/smart-app-web standalone/main.ts

# ──── Runtime ──────────────────────────────────
# No RUN step here, so GoReleaser can build this stage for arm64 on an x64
# machine without an emulator.
FROM debian:bookworm-slim AS runtime

ENV HOME=/app
ENV PORT=3000

USER 1000:1000

# WORKDIR creates a folder owned by the user above. A data volume mounted here
# takes that owner, so the app can write its database.
WORKDIR /app/data
WORKDIR /app

VOLUME /app/data
EXPOSE 3000

CMD ["smart-app-web"]

# ──── Prod ──────────────────────────────────
FROM runtime AS production

COPY --from=builder /out/smart-app-web /usr/local/bin/smart-app-web

# ──── Release ──────────────────────────────────
# GoReleaser builds this stage from the executables it already compiled.
FROM runtime AS release

ARG TARGETPLATFORM

COPY $TARGETPLATFORM/smart-app-web /usr/local/bin/smart-app-web
