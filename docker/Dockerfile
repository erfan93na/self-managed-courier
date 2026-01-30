# 1) Build stage
FROM node:18-alpine AS builder

LABEL maintainer="Mahdi Nazari"

WORKDIR /app

# Copy package files
COPY ../package.json ../package-lock.json ./

RUN npm ci

# Copy source and build
COPY ../ ./

RUN npm run generate-openapi
RUN npx expo export --platform web

# 2) Final stage: serve via nginx
FROM nginx:alpine

# Static output into NGINX html
COPY --from=builder /app/dist /usr/share/nginx/html

# Your custom NGINX config (optional SPA support)
COPY configs/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
