# ── Stage 1: Build frontend ──
FROM node:22-alpine AS builder
WORKDIR /app

# Copiar dependencias raíz
COPY package.json package-lock.json ./
RUN npm ci

# Copiar fuentes (sin dist/ ni node_modules gracias a .dockerignore)
COPY . .

# Build del frontend (usa .env.production si existe, o variables de entorno del sistema)
RUN npm run build

# ── Stage 2: Production runner ──
FROM node:22-alpine AS runner
WORKDIR /app

# Instalar nginx y supervisord para correr nginx + node juntos
RUN apk add --no-cache nginx supervisor

ENV NODE_ENV=production
ENV PORT=3001

# Copiar el frontend compilado a donde nginx lo servirá
COPY --from=builder /app/dist /usr/share/nginx/html

# Configuración de nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar dependencias de la API
COPY api/package.json api/package-lock.json ./
RUN npm ci --omit=dev

# Copiar servidor de la API
COPY api/server.js .

# Configuración de supervisord para correr nginx + node
RUN mkdir -p /etc/supervisor.d && \
    printf '[supervisord]\nnodaemon=true\nlogfile=/dev/null\nlogfile_maxbytes=0\n\n[program:nginx]\ncommand=nginx -g "daemon off;"\nautorestart=true\nstdout_logfile=/dev/stdout\nstdout_logfile_maxbytes=0\nstderr_logfile=/dev/stderr\nstderr_logfile_maxbytes=0\n\n[program:api]\ncommand=node server.js\nautorestart=true\nstdout_logfile=/dev/stdout\nstdout_logfile_maxbytes=0\nstderr_logfile=/dev/stderr\nstderr_logfile_maxbytes=0\n' > /etc/supervisord.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:80/ || exit 1

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]
