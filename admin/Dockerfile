# ── Stage 1: Build admin SPA ──
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Variables de entorno embebidas por Vite en el build (VITE_* se inyectan en build time)
COPY .env ./
COPY . .
RUN npm run build

# ── Stage 2: Serve estáticos con nginx + proxy /supabase/ ──
FROM nginx:1.27-alpine AS runner

# Configuración de nginx con proxy a Supabase
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Frontend compilado
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
