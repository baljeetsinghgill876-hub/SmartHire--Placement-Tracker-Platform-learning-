FROM node:20-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev && ls node_modules/mongodb
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]