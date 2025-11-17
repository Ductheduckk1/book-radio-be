# Base
FROM node:18-alpine as base

WORKDIR /app

COPY package*.json .

RUN npm install --omit=dev

# Build
FROM node:18-alpine as build

WORKDIR /app

COPY --from=base /app/node_modules ./node_modules

COPY . .

RUN npm run build


# Dev
FROM node:18-alpine as dev

WORKDIR /app

ENV NODE_ENV=dev

COPY --from=build /app/dist ./dist

COPY --from=base /app/node_modules ./node_modules

EXPOSE 3000

CMD ["node", "dist/main.js"]

# Prod
FROM node:18-alpine as prd

WORKDIR /app

ENV NODE_ENV=prod

COPY --from=build /app/dist ./dist

COPY --from=base /app/node_modules ./node_modules

EXPOSE 3000

CMD ["node", "dist/main.js"]