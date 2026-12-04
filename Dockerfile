##############################################################################
# Environment-aware SvelteKit frontend build
# 
# Build args:
#   BUILD_ENV=development (default) - Uses http://localhost for API URLs
#   BUILD_ENV=production            - Uses https://yourdomain.com for API URLs
#
# You can also override PUBLIC_API_URL and PUBLIC_WS_URL directly:
#   docker build --build-arg PUBLIC_API_URL=https://example.com .
#
# Usage:
#   Local dev:  docker compose up (uses default development URLs)
#   Production: docker compose -f docker-compose.yml -f docker-compose.prod.yml up
#               OR: docker build --build-arg BUILD_ENV=production .
##############################################################################

# Match the builder libc to the production runtime.
FROM gcr.io/distroless/nodejs22-debian13:nonroot@sha256:c73ddeb03e1dc2d579aa111c83d6699c6b8b487e35c0c631d4a3a20229fc25ee AS runtime

FROM node:22-trixie-slim@sha256:2117f713a417f3aff682ac8f5bc2ebbdf1beed51f36e67ab1e0fd3866b6d2d8f AS builder

# OCI Image Labels for traceability and security compliance
LABEL org.opencontainers.image.title="Chat Frontend" \
      org.opencontainers.image.description="SvelteKit frontend for chat application" \
      org.opencontainers.image.vendor="Chat App" \
      org.opencontainers.image.source="https://github.com/christiantroyandrada/chat-microservices-frontend" \
      org.opencontainers.image.documentation="https://github.com/christiantroyandrada/chat-microservices-frontend/blob/master/README.md" \
      org.opencontainers.image.licenses="MIT" \
      org.opencontainers.image.base.name="gcr.io/distroless/nodejs22-debian13:nonroot"

# Install pnpm (pinned to match pnpm-lock.yaml lockfileVersion 9.0)
RUN npm install -g pnpm@9.11.0 --ignore-scripts

WORKDIR /usr/src/app

# Build environment selector (development or production)
ARG BUILD_ENV=development

# Optional: explicit API URL overrides (takes precedence over BUILD_ENV defaults)
ARG PUBLIC_API_URL
ARG PUBLIC_WS_URL

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
# DSA-6682-1. Remove this overlay when the pinned Distroless runtime includes the fix.
COPY --from=runtime /var/lib/dpkg/status.d/libssl3t64 /tmp/runtime-libssl-status
RUN apt-get update \
	&& apt-get upgrade -y \
	&& mkdir -p /runtime-security/var/lib/dpkg/status.d \
	&& if dpkg --compare-versions "$(sed -n 's/^Version: //p' /tmp/runtime-libssl-status)" lt '3.5.10-1~deb13u1'; then \
		(cd /tmp \
			&& apt-get download libssl3t64 \
			&& dpkg --compare-versions "$(dpkg-deb -f libssl3t64_*.deb Version)" ge '3.5.10-1~deb13u1' \
			&& dpkg-deb -x libssl3t64_*.deb /runtime-security \
			&& dpkg-deb -e libssl3t64_*.deb libssl-control \
			&& cp libssl-control/control /runtime-security/var/lib/dpkg/status.d/libssl3t64 \
			&& cp libssl-control/md5sums /runtime-security/var/lib/dpkg/status.d/libssl3t64.md5sums); \
	fi \
	&& rm -rf /var/lib/apt/lists/* \
	&& pnpm install --frozen-lockfile --ignore-scripts \
	&& pnpm store prune

# Copy source code
COPY . .

RUN pnpm exec svelte-kit sync

# Build with environment-appropriate URLs
# Priority: explicit ARG > BUILD_ENV default > fallback
RUN set -e; \
    if [ -n "$PUBLIC_API_URL" ]; then \
      # Explicit URL provided via build arg
      API_URL="$PUBLIC_API_URL"; \
      WS_URL="${PUBLIC_WS_URL:-$PUBLIC_API_URL}"; \
      echo "📦 Building with CUSTOM URLs"; \
    elif [ "$BUILD_ENV" = "production" ]; then \
      # Production environment defaults
      API_URL="https://yourdomain.com"; \
      WS_URL="https://yourdomain.com"; \
      echo "📦 Building for PRODUCTION environment"; \
    else \
      # Development environment defaults
      API_URL="http://localhost"; \
      WS_URL="http://localhost"; \
      echo "🔧 Building for DEVELOPMENT environment"; \
    fi && \
    echo "   PUBLIC_API_URL=$API_URL" && \
    echo "   PUBLIC_WS_URL=$WS_URL" && \
    export PUBLIC_API_URL="$API_URL" && \
    export PUBLIC_WS_URL="$WS_URL" && \
    pnpm run build && \
    pnpm prune --prod --ignore-scripts && \
    rm -rf /root/.npm /root/.local/share/pnpm /tmp/*

# Production stage - use distroless for security
FROM runtime
COPY --from=builder /runtime-security/ /

WORKDIR /usr/src/app

# Copy built application and production node_modules from builder
COPY --from=builder /usr/src/app/build ./build
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/package.json ./

# SvelteKit with adapter-node runs on port 3000 by default
EXPOSE 3000

# Run the built application
CMD ["build/index.js"]
