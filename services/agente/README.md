# services/agente — laço do chat do painel A2A

Serviço TypeScript (Node 24, SDK oficial do Claude) que roda no Fly ao lado da `painel-api`. Detalhes de uso, variáveis, eventos SSE e rotas esperadas: `docs/integracoes/agente.md`. Contratos: `painel/contratos/06`, `07`, `08`, `04`.

## Arquivos
| Caminho | Para quê |
|---|---|
| `package.json`, `package-lock.json` | dependências fixas (`@anthropic-ai/sdk` 0.133.0, `zod` 4.6.7; dev: `typescript`, `@types/node`) e scripts |
| `tsconfig.json`, `tsconfig.build.json` | TypeScript estrito (typecheck inclui `src`, `test`, `scripts`; build emite só `src` em `dist/`) |
| `Dockerfile`, `Dockerfile.dockerignore` | imagem de produção; **contexto de build = raiz do repositório** |
| `.env.example` | só nomes de variáveis |
| `.gitignore` | `node_modules/`, `dist/`, e a BASE gerada (`base/BASE.txt`, `base/BASE.meta.json`) |
| `src/` | código do serviço (ver `src/README.md`) |
| `scripts/` | scripts de build e medição (ver `scripts/README.md`) |
| `test/` | testes de unidade, apoio e teste vivo (ver `test/README.md`) |
| `instrucoes/` | MDs de instrução que entram na BASE (hoje: `GUIA_DO_BANCO.md`; ver `instrucoes/README.md`) |
| `base/` | saída do `base:build` (a BASE cacheável; não versionada) |

## Conexões
- Lê (só no build): `CLAUDE.md`, `processo/01–03`, `contexto/MESTRE_CONTEXTO_SINTETICA.md`, `painel/contratos/07_…` da raiz e `instrucoes/GUIA_DO_BANCO.md` (como o agente lê e preenche o banco); no teste, também `painel/contratos/04_task_packet.schema.json`.
- Fala com: API do Claude (SDK), `painel-api` (`/v1/interno/*`).
- É chamado por: `painel-api` (`POST /v1/chat/turn`), que repassa o SSE ao navegador pelo BFF da Vercel.
- Referência (não editar): `a2a/api-claude/`.
