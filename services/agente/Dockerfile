# Serviço do agente do chat. CONTEXTO DE BUILD = RAIZ DO REPOSITÓRIO (o build lê os MDs da BASE):
#   docker build -f services/agente/Dockerfile -t sintetica-agente .
# O arquivo services/agente/Dockerfile.dockerignore limita o que entra no contexto.

FROM node:24-slim AS build
WORKDIR /repo
# MDs que formam a BASE cacheável (ordem e lista fixas em src/base-build.ts)
COPY CLAUDE.md ./CLAUDE.md
COPY processo/01_REGRAS_DE_EXECUCAO.md processo/02_EFFICIENCY_RULES.md processo/03_BRANCHES_E_COMMITS.md ./processo/
COPY contexto/MESTRE_CONTEXTO_SINTETICA.md ./contexto/
COPY painel/contratos/07_agente_do_chat_ferramentas_e_roteamento.md ./painel/contratos/
COPY services/agente/instrucoes/GUIA_DO_BANCO.md ./services/agente/instrucoes/
WORKDIR /repo/services/agente
COPY services/agente/package.json services/agente/package-lock.json ./
RUN npm ci
COPY services/agente/tsconfig.json services/agente/tsconfig.build.json ./
COPY services/agente/src ./src
COPY services/agente/scripts ./scripts
RUN npm run build && npm run base:build

FROM node:24-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY services/agente/package.json services/agente/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /repo/services/agente/dist ./dist
COPY --from=build /repo/services/agente/base/BASE.txt ./base/BASE.txt
# Segredos (ANTHROPIC_API_KEY, PAINEL_INTERNAL_KEY) entram só por `fly secrets`; nada é gravado na imagem.
USER node
EXPOSE 8081
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.AGENTE_PORT||8081)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]
