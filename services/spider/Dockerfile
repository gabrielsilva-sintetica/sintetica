# Spider em contêiner (alternativa ao systemd). Sem dependências: só Node. Uso: docker compose up -d --build
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY bin ./bin
COPY src ./src
COPY prompts ./prompts
COPY checagens ./checagens
ENV SPIDER_PASTA=/data
VOLUME /data
USER node
CMD ["node", "bin/spider.mjs", "rodar"]
