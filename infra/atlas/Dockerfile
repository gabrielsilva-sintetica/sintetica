# Atlas (camada 1) no Fly: o agente do painel (services/agente) servido por MCP. CONTEXTO DE BUILD = RAIZ DO REPOSITÓRIO:
#   flyctl deploy --config infra/atlas/fly.toml --dockerfile infra/atlas/Dockerfile --remote-only --ha=false
# Mesmo estágio do agente que infra/Dockerfile (mesma BASE congelada), sem a painel-api: o Atlas fala com a painel-api da VPS.
FROM node:24-bookworm-slim AS agente
WORKDIR /repo
COPY CLAUDE.md ./CLAUDE.md
COPY processo/*.md ./processo/
COPY contexto/MESTRE_CONTEXTO_SINTETICA.md ./contexto/
COPY a2a/00_LEIA_PRIMEIRO.md ./a2a/
COPY painel/00_PLANO_MESTRE.md ./painel/
COPY painel/contratos/*.md ./painel/contratos/
COPY docs/integracoes/*.md ./docs/integracoes/
COPY docs/ambiente/*.md ./docs/ambiente/
COPY services/agente/instrucoes ./services/agente/instrucoes
COPY agentes/distilla ./agentes/distilla
COPY package.json package-lock.json ./
COPY apps/painel/package.json ./apps/painel/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/ui/package.json ./packages/ui/
COPY services/agente/package.json ./services/agente/
RUN npm ci --workspace=services/agente
WORKDIR /repo/services/agente
COPY services/agente/tsconfig.json services/agente/tsconfig.build.json ./
COPY services/agente/src ./src
COPY services/agente/scripts ./scripts
COPY services/agente/propostas ./propostas
COPY services/agente/base ./base
RUN npm run build && npm run base:build -- --manter-congelada && node scripts/montar-base-atlas.ts

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
# o terminal do agente usa git, rg, psql e jq como no Fly do painel
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates git curl jq python3 ripgrep postgresql-client unzip procps && rm -rf /var/lib/apt/lists/* && mkdir -p /work
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/painel/package.json ./apps/painel/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/ui/package.json ./packages/ui/
COPY services/agente/package.json ./services/agente/
RUN npm ci --omit=dev --workspace=services/agente && npm cache clean --force
COPY --from=agente /repo/services/agente/dist ./services/agente/dist
COPY services/agente/propostas ./services/agente/propostas
COPY --from=agente /repo/services/agente/base/BASE.txt /repo/services/agente/base/ATLAS_BASE.txt ./services/agente/base/
COPY --from=agente /repo/services/agente/base/DISTILLA_BASE.txt /repo/services/agente/base/DISTILLA_CONHECIMENTO.json ./services/agente/base/
COPY agentes/grokbot/cli /opt/a2a
RUN cd /opt/a2a && npm ci --omit=dev && chmod +x bin/a2a.js && ln -s /opt/a2a/bin/a2a.js /usr/local/bin/a2a
WORKDIR /app/services/agente
EXPOSE 8080
CMD ["node", "dist/atlas/main.js"]
