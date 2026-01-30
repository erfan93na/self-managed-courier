FROM node:18-alpine AS build

WORKDIR /app

COPY ../package.json ../package-lock.json ./

RUN npm ci


COPY ../ ./

RUN npm run generate-openapi
RUN npx expo export --platform web
