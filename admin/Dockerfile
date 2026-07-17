# ── Stage 1: Build admin SPA ──
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Variables de entorno embebidas por Vite en el build.
# Se reciben como BUILD ARGS desde Dokploy (Build Args) y se vuelcan a .env.
# Si no se pasan, usa valores por defecto (proxy relativo /supabase).
ARG VITE_SUPABASE_URL=/supabase
ARG VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3ODEwMzU3ODEsImV4cCI6MTg5MzQ1NjAwMCwicm9sZSI6ImFub24iLCJpc3MiOiJzdXBhYmFzZSJ9.PYfXmIKg2PNnzckhc5vM8GvQhUK4T5o2Cahv7WmtBDo
ARG VITE_CLOUDINARY_CLOUD_NAME=dejvjkhtf
ARG VITE_CLOUDINARY_UPLOAD_PRESET=ecommerce-productos-agropecuarios

RUN printf 'VITE_SUPABASE_URL=%s\nVITE_SUPABASE_ANON_KEY=%s\nVITE_CLOUDINARY_CLOUD_NAME=%s\nVITE_CLOUDINARY_UPLOAD_PRESET=%s\n' \
    "$VITE_SUPABASE_URL" "$VITE_SUPABASE_ANON_KEY" "$VITE_CLOUDINARY_CLOUD_NAME" "$VITE_CLOUDINARY_UPLOAD_PRESET" > .env

COPY . .
RUN npm run build

# ── Stage 2: Serve estáticos con nginx + proxy /supabase/ ──
FROM nginx:1.27-alpine AS runner

# Configuración de nginx con proxy a Supabase
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Frontend compilado
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
