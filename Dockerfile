FROM node:26.13.0 AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build


FROM node:26.13.0 AS production-deps

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev


FROM node:26.13.0 AS production

WORKDIR /app

ENV NODE_ENV=production

COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package*.json ./

EXPOSE 8080

CMD ["node", "dist/main.js"]
