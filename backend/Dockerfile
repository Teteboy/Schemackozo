FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN chmod +x /app/docker-entrypoint.sh && chmod +x /app/node_modules/.bin/tsx
EXPOSE 7000
ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD [ "npx", "tsx", "src/server.ts" ]