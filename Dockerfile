FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV PORT=3777 DATA_DIR=/data
VOLUME /data
EXPOSE 3777
CMD ["node", "server.js"]
