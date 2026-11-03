FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY atlas.mjs servidor.mjs ./
ENV PORT=8080
EXPOSE 8080
CMD ["node", "servidor.mjs"]
