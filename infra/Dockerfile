# Imagem única do painel no Fly: a API Rust e o agente do chat (Node) na mesma máquina, falando por 127.0.0.1.
# CONTEXTO DE BUILD = RAIZ DO REPOSITÓRIO:  flyctl deploy --config infra/fly.toml --dockerfile infra/Dockerfile
# O que entra no contexto está em /.dockerignore (lista branca).

FROM rust:1-slim-bookworm AS api
WORKDIR /src
COPY Cargo.toml Cargo.lock ./
COPY painel/contratos ./painel/contratos
COPY crates ./crates
COPY services/painel-api ./services/painel-api
RUN cargo build --release -p painel-api --bins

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
# D3: o Distilla (BASE e índice saem dos MDs de agentes/distilla no base:build)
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
# C4: o gerador dos documentos comerciais e importado por src/tools/propostas.ts (tipos e compilacao)
COPY services/agente/propostas ./propostas
# BASEs congeladas (versionadas): o deploy não remonta o prefixo em cache, só o índice do Distilla
COPY services/agente/base ./base
RUN npm run build && npm run base:build -- --manter-congelada

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
# Terminal do agente (ferramenta `terminal`): git, curl, jq, python3, ripgrep, psql e o básico de shell.
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates git curl jq python3 ripgrep postgresql-client unzip procps openssh-client less nano && rm -rf /var/lib/apt/lists/* \n  && mkdir -p /work
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/painel/package.json ./apps/painel/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/ui/package.json ./packages/ui/
COPY services/agente/package.json ./services/agente/
RUN npm ci --omit=dev --workspace=services/agente && npm cache clean --force
COPY --from=agente /repo/services/agente/dist ./services/agente/dist
# C4: gerador dos documentos comerciais (modelos, imagens da marca e fontes OFL) usado por gerar_proposta
COPY services/agente/propostas ./services/agente/propostas
COPY --from=agente /repo/services/agente/base/BASE.txt ./services/agente/base/BASE.txt
COPY --from=agente /repo/services/agente/base/DISTILLA_BASE.txt /repo/services/agente/base/DISTILLA_CONHECIMENTO.json ./services/agente/base/
COPY --from=api /src/target/release/painel-api /usr/local/bin/painel-api
COPY --from=api /src/target/release/criar-usuario /usr/local/bin/criar-usuario
# flyctl dentro da máquina: o agente publica o próprio painel (FLY_API_TOKEN vem dos segredos).
RUN curl -fsSL https://fly.io/install.sh | FLYCTL_INSTALL=/usr/local sh && flyctl version
# CLI `a2a` (a mesma do Grok) dentro da máquina: o agente conversa com o Supabase por ela.
COPY agentes/grokbot/cli /opt/a2a
RUN cd /opt/a2a && npm ci --omit=dev && chmod +x bin/a2a.js && ln -s /opt/a2a/bin/a2a.js /usr/local/bin/a2a
# ids e versoes esperadas dos agentes gerenciados (conexao claude-platform; PAINEL_CAMADAS_ESTADO em fly.toml)
COPY agentes/camadas-piloto/estado.json /app/camadas-estado.json
COPY infra/start.sh /usr/local/bin/start-painel
RUN sed -i 's/\r$//' /usr/local/bin/start-painel && chmod +x /usr/local/bin/start-painel
EXPOSE 8080
CMD ["start-painel"]
