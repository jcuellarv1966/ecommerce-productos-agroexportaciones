# ── Stage 1: Build frontend ──
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ── Stage 2: Production runner ──
FROM node:22-alpine AS runner
WORKDIR /app

RUN apk add --no-cache nginx supervisor

ENV NODE_ENV=production
ENV PORT=3001

# Frontend compilado → nginx lo sirve
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuración de nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Quitar el default.conf de nginx que podría interferir
RUN rm -f /etc/nginx/http.d/default.conf

# Dependencias de la API
COPY api/package.json api/package-lock.json ./
RUN npm ci --omit=dev

# Código de la API
COPY api/server.js .

# Supervisord config
COPY supervisord.conf /etc/supervisord.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=5 \
  CMD wget -qO- http://localhost:80/ || exit 1

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]
