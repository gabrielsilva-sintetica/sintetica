# Índice do repositório (gerado: não edite à mão)

Repositório `gabrielsilva-sintetica/sintetica` (privado). Gerado por `node services/agente/scripts/gerar-indice.mjs` a partir de `git ls-files`; para ver o estado de agora, use `git ls-files` ou `rg` no terminal (clone em `/work/sintetica`).

Arquivos na raiz: .dockerignore, .editorconfig, .gitattributes, .gitignore, CLAUDE.md, Cargo.lock, Cargo.toml, README.md, openapi.json, package-lock.json, package.json, rust-toolchain.toml

| Pasta | Arquivos | O que é |
|---|---|---|
| `a2a/` | 4 | A2A da Sintetica — o que vamos construir (leitura obrigatória) |
| `a2a/api-claude/` | 7 | api-claude: camadas de modelos com cache de prompt (protótipo de referência) |
| `a2a/referencia/` | 6 |  |
| `agentes/colab/` | 42 | agentes/colab — a VM do Colab como recurso de todos os agentes |
| `agentes/cursor/` | 19 | Módulo de Delegação para o Cursor — Sintetica A2A |
| `agentes/frontend/` | 4 | agentes/frontend — ligação do painel com o repositório de front-end |
| `agentes/geracao/` | 1 | agentes/geracao — geração de imagem e vídeo na A2A (Gemini, GPT e Grok) |
| `agentes/grokbot/` | 66 | Grok Bot Kit — Sintetica A2A |
| `apps/painel/` | 336 | apps/painel — Painel Web A2A Sintetica |
| `contexto/` | 10 | Contexto da Sintetica |
| `contexto/_insumos/` | 1 |  |
| `contexto/historico/` | 12 |  |
| `contexto/projetos/` | 14 |  |
| `contexto/site/` | 7 |  |
| `continuidade/multi_agent_continuity/` | 9 | Compêndio de execução da conta — VELUNA (leia primeiro) |
| `crates/a2a-core/` | 8 | Crate `a2a-core` |
| `crates/conector-drive/` | 21 | conector-drive |
| `docs/` | 1 | docs/ |
| `docs/ambiente/` | 4 | docs/ambiente/ |
| `docs/arquitetura/` | 9 | docs/arquitetura/ |
| `docs/diario/` | 139 | docs/diario/ |
| `docs/integracoes/` | 20 | docs/integracoes/ |
| `infra/` | 7 | infra/ — painel A2A no ar |
| `packages/` | 1 | packages/ |
| `packages/contracts/` | 97 | @painel/contracts |
| `packages/ui/` | 41 | @painel/ui — Sistema de Design Sintetica |
| `packages/vega/` | 37 | packages/vega — o agente Vega (`@painel/vega`) |
| `painel/` | 2 | painel/ — plano, contratos e prompts de construção do painel A2A |
| `painel/branches/` | 31 | painel/branches/ — prompts por branch |
| `painel/contratos/` | 13 | painel/contratos/ — contratos do painel A2A (fonte canônica) |
| `processo/` | 5 | Processo da Sintetica — índice normativo |
| `processo/base_standard_rituals_v2/` | 56 | Máquina de Softwares — Índice normativo |
| `services/agente/` | 57 | services/agente — laço do chat do painel A2A |
| `services/painel-api/` | 41 | Serviço `painel-api` |
| `supabase/` | 5 | `supabase/` — banco do painel A2A (Postgres no Supabase da Sintetica) |
| `supabase/migrations/` | 8 | `supabase/migrations/` — migrations do painel |
| `supabase/scripts/` | 2 | `supabase/scripts/` — ferramentas de migration |
| `supabase/tests/` | 7 | `supabase/tests/` — testes do banco do painel |

Onde começar: `CLAUDE.md` → `processo/00_INDICE.md` → `a2a/00_LEIA_PRIMEIRO.md` → `painel/README.md`. Contratos em `painel/contratos/`; integrações em `docs/integracoes/`; infra e chaves (só nomes) em `docs/ambiente/`.
