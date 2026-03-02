# ── Stage 1: Build de React ──────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY public ./public
COPY src ./src
# URL del backend (Service K8S)
ARG REACT_APP_API_URL=/api/v1
ENV REACT_APP_API_URL=$REACT_APP_API_URL
RUN npm run build

# ── Stage 2: Servir con Nginx ────────────────────────────────
FROM nginx:alpine
# Copiar build estático
COPY --from=builder /app/build /usr/share/nginx/html
# Configuración de Nginx (proxy al backend + SPA routing)
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD wget -qO- http://localhost:80/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
