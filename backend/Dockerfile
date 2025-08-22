FROM node:18-alpine

WORKDIR /app
COPY package.json package-lock.json* tsconfig.json .env ./
COPY src ./src

RUN npm install
RUN npm run build

ENV NODE_ENV=production
EXPOSE 4000

CMD ["node", "dist/server.js"]
