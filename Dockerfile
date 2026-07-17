# ── Stage 1: Build frontend ──
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# .env.production está en git, Vite lo usa durante el build
RUN npm run build

# ── Stage 2: Production runner ──
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Frontend compilado — Express lo sirve como archivos estáticos
COPY --from=builder /app/dist ./dist

# Dependencias de la API
COPY api/package.json api/package-lock.json ./
RUN npm ci --omit=dev

# Servidor Express (sirve API + archivos estáticos + proxy supabase)
COPY api/server.js .

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3001/ || exit 1

CMD ["node", "server.js"]
