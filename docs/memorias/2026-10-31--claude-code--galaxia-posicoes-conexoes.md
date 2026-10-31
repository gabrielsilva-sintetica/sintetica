# Galáxia: estações de serviço com conexão real e remedição no celular — memória do agente

- **Data:** 2026-10-31 · **Agente:** claude-code · **Projeto/branch:** `claude/galaxia-posicoes-56cfa1` (publicada na main em `1c293af`, Vercel `dpl_9rfQun8453w95bMoW3TUvNpMyGMb` READY em produção)

## 1. Estado em uma tela
- Em volta da sede, no anel de fora, as 5 estações dos serviços reais (Supabase, Fly.io, Vercel, GitHub, Google Drive), paradas no lugar (`posicaoDosServicos` em `features/agentes/frota/galaxia.ts`), cada uma com a doca de onde sai a nave até a doca da sede.
- O estado vem de `GET connections` (hook `useConexoesDosServicos`, revisão a cada 60 s): nave só com conexão verificada e não caída; ciclo = 7 s + latência da última verificação; degradada ou caída = doca vermelha; sem verificação = porta fechada. O `<title>` diz o estado e a latência.
- Portos: um por planeta com tráfego, do lado médio de onde vêm as naves (`montarRotas` devolve `{ rotas, portos }`); emissor sem rota mostra a doca de repouso.
- Estouro horizontal remedido em 375 e 768 na galáxia, no mapa do Spider, no núcleo do Vega e no mapa A2A: zero (quadro em `docs/diario/execucoes/mobile-visualizacoes--MD_EXECUCAO.md`).

## 2. Decisões e o porquê
- Cada nave de serviço tem porquê de dado (conexão e latência reais), seguindo `frota/POSICOES.md`.
- Conferência com dado real no build de produção da VPS, não no computador do Gabriel (ordem de 31/10).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- O repositório usa **npm** (`package-lock.json`), não pnpm: na VPS, `npm ci` na raiz e `npm run typecheck` / `npx vitest run` / `npx next build` em `apps/painel`.
- Clone próprio na VPS para não brigar com o `~/build/sintetica` do `construir-app`: `~/build/galaxia-posicoes` (raso; atualizar com `git fetch --depth 1 origin <branch> && git reset --hard FETCH_HEAD`, `git pull` falha em clone raso).
- Conferir com dado real sem login de produção: espelho só-leitura no computador (`api-espelho.mjs`, lê `PAINEL_INTERNAL_KEY` de `~/.sintetica/painel-prod.env`, porta 19400) + `next start` na VPS com `PAINEL_API_URL=http://127.0.0.1:19400` e `ssh -L 3150:127.0.0.1:3150 -R 19400:127.0.0.1:19400`; login de teste local em `http://localhost:3150` (o espelho aceita). A chave não sai do computador.
- Deploy pela API da Vercel: `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_ORG_ID` em `painel-prod.env`; `GET /v6/deployments?projectId=…&teamId=…` e `GET /v13/deployments/<uid>`.
- Template literal com quebra de linha dentro de aspas simples no JSX quebra o tsc (TS1002): usar `\n`.

## 4. Como continuar (próximos passos exatos)
1. Nada pendente nesta frente. Para nova conferência: refazer o espelho + `next start` da seção 3.

## 5. Pendências e riscos
- A tela de produção em si não foi aberta pelo agente (pede login); a mesma versão foi conferida em 1440, 768 e 375 no build de produção da VPS com dado real.
- O cartão de instalação (APK/Windows) abre por cima da galáxia no celular e no tablet até ser fechado: frente dos cascos Android/Windows.

## 6. Ligações
`[[galaxia-posicoes-com-porque]]`, `[[visualizacoes-no-mobile]]`, `docs/diario/execucoes/galaxia-posicoes--MD_EXECUCAO.md`, `docs/diario/execucoes/mobile-visualizacoes--MD_EXECUCAO.md`, `apps/painel/features/agentes/frota/POSICOES.md`.
