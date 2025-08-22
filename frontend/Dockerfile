FROM node:18-alpine

WORKDIR /app
COPY package.json vite.config.ts index.html package-lock.json* tsconfig.json ./
COPY src ./src

RUN npm install
RUN npm run build

ENV NODE_ENV=production
EXPOSE 4173

CMD ["npm", "run", "production"]
