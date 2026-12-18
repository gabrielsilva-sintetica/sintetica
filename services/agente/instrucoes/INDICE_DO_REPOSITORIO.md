# Índice do repositório (gerado: não edite à mão)

Repositório `gabrielsilva-sintetica/sintetica` (privado). Gerado por `node services/agente/scripts/gerar-indice.mjs` a partir de `git ls-files`; para ver o estado de agora, use `git ls-files` ou `rg` no terminal (clone em `/work/sintetica`).

Arquivos na raiz: .dockerignore, .editorconfig, .gitattributes, .gitignore, CLAUDE.md, Cargo.lock, Cargo.toml, README.md, openapi.json, package-lock.json, package.json, rust-toolchain.toml

| Pasta | Arquivos | O que é |
|---|---|---|
| `.claude/` | 1 |  |
| `a2a/` | 4 | A2A da Sintetica — o que vamos construir (leitura obrigatória) |
| `a2a/api-claude/` | 7 | api-claude: camadas de modelos com cache de prompt (protótipo de referência) |
| `a2a/referencia/` | 7 | a2a/referencia |
| `agentes/camadas-piloto/` | 23 | Piloto das camadas: VEGA gerenciado (camada 2) + Atlas (camada 1) |
| `agentes/colab/` | 48 | agentes/colab — a VM do Colab como recurso de todos os agentes |
| `agentes/cursor/` | 19 | Módulo de Delegação para o Cursor — Sintetica A2A |
| `agentes/distilla/` | 48 | Aprendizado de Front-End de Sites |
| `agentes/distilla/06_agente/` | 2 | agente/ — especificação do futuro agente de otimização front-end/UX |
| `agentes/distilla/04_recursos/apis/` | 1 | apis/ — APIs abertas úteis para o agente |
| `agentes/distilla/04_recursos/cli/` | 1 | cli/ — linhas de comando úteis para pesquisa e QA de front-end |
| `agentes/distilla/01_metodo/continuidade/` | 6 | continuidade/ — o método inteiro, para outro agente continuar de outro lugar |
| `agentes/distilla/03_conhecimento/copy/` | 37 | copy/ — índice geral de copywriting e conversão |
| `agentes/distilla/03_conhecimento/design/` | 82 | design/ — índice de conceitos (o Pilar 1 do repositório) |
| `agentes/distilla/01_metodo/docs/` | 32 | docs/ — registros de trabalho |
| `agentes/distilla/04_recursos/ferramentas/` | 34 | ferramentas/ |
| `agentes/distilla/01_metodo/instrucoes/` | 6 | instrucoes/ — prompts e briefings para agentes |
| `agentes/distilla/04_recursos/links/` | 13 | links/ — massas de links por tema |
| `agentes/distilla/04_recursos/mcp/` | 3 | mcp/ — servidores MCP testados |
| `agentes/distilla/03_conhecimento/memorias/` | 2 | memorias/ — como o conhecimento do Distilla já foi aplicado |
| `agentes/distilla/05_terceiros/repos_ref/` | 2 | repos_ref/ |
| `agentes/distilla/04_recursos/starter_kit/` | 64 | starter_kit/ — kits de partida testados |
| `agentes/distilla/04_recursos/toolkits/` | 93 | toolkits/ — índice dos kits, scripts e skills do repositório |
| `agentes/distilla/03_conhecimento/topicos/` | 37 | topicos/ — guias práticos (o "como fazer") |
| `agentes/frontend/` | 4 | agentes/frontend — ligação do painel com o repositório de front-end |
| `agentes/geracao/` | 1 | agentes/geracao — geração de imagem e vídeo na A2A (Gemini, GPT e Grok) |
| `agentes/grokbot/` | 6 | Grok Bot Kit — Sintetica A2A |
| `agentes/grokbot/cli/` | 50 | CLI a2a — Grok Bot & Agent Interface |
| `agentes/grokbot/exemplos/` | 31 | Exemplos de Eventos, Comandos e Chamadas cURL |
| `agentes/grokbot/frota/` | 16 | `agentes/grokbot/frota/` — frota do Grok (D1) |
| `agentes/grokbot/rotinas/` | 8 | Rotinas Operacionais do Grok Bot |
| `agentes/grokbot/scripts/` | 3 | Scripts Operacionais — Grok Bot Kit |
| `agentes/painel/` | 2 | agentes/painel — cópia versionada dos agentes cadastrados no painel |
| `agentes/spider/` | 9 | `agentes/spider/` — o Spider (Especialista: teia, debugging e eficiência) |
| `apps/android/` | 33 | `apps/android/` — APK do Painel A2A |
| `apps/desktop/` | 26 | `apps/desktop/` — Painel A2A como programa de Windows |
| `apps/painel/` | 9 | apps/painel — Painel Web A2A Sintetica |
| `apps/painel/app/` | 89 | apps/painel/app |
| `apps/painel/components/` | 1 | `apps/painel/components/` — peças de interface do painel que não são de uma tela só |
| `apps/painel/components/avisos/` | 3 | `components/avisos/` — avisos do painel inteiro |
| `apps/painel/components/frota/` | 3 | components/frota — camadas da frota e Manual de Bordo |
| `apps/painel/components/pecas/` | 6 | `apps/painel/components/pecas/` — peças visuais geradas por IA, prontas para qualquer tela |
| `apps/painel/components/pwa/` | 3 | `components/pwa/` — o painel como aplicativo instalado (PWA) |
| `apps/painel/components/sons/` | 4 | `components/sons/` — som da plataforma |
| `apps/painel/components/spider/` | 10 | `apps/painel/components/spider/` — o Spider na tela (teia, estação, logo animado) |
| `apps/painel/components/vega/` | 9 | apps/painel/components/vega |
| `apps/painel/components/viagem/` | 4 | `components/viagem/` — transição do shell, dobra e HUD |
| `apps/painel/components/voz/` | 4 | `components/voz/` — a voz do Vega |
| `apps/painel/features/` | 1 | Features do Painel A2A |
| `apps/painel/features/agentes/` | 50 | Módulo de Agentes e Contas (`features/agentes`) |
| `apps/painel/features/auditoria/` | 4 | features/auditoria |
| `apps/painel/features/chat/` | 45 | features/chat — chat do painel (B9: ligado à API de verdade) |
| `apps/painel/features/clientes/` | 48 | features/clientes — seção Clientes (Carteira, Cliente, CRM) |
| `apps/painel/features/colab/` | 8 | apps/painel/features/colab |
| `apps/painel/features/comando/` | 13 | Central de Comando (`features/comando`) |
| `apps/painel/features/computacao/` | 2 | apps/painel/features/computacao |
| `apps/painel/features/conexoes/` | 14 | apps/painel/features/conexoes |
| `apps/painel/features/contas/` | 7 | features/contas |
| `apps/painel/features/continuidade/` | 9 | apps/painel/features/continuidade |
| `apps/painel/features/creditos/` | 4 | features/creditos |
| `apps/painel/features/custos/` | 10 | apps/painel/features/custos |
| `apps/painel/features/edwin/` | 8 | features/edwin — o gravador de bordo |
| `apps/painel/features/execucoes/` | 11 | Módulo de Execuções e Eventos (`features/execucoes`) |
| `apps/painel/features/guia/` | 26 | features/guia — o Guia do painel (`/guia`) |
| `apps/painel/features/inicio/` | 4 | `features/inicio/` — página inicial (Galáxia) |
| `apps/painel/features/notificacoes/` | 5 | features/notificacoes |
| `apps/painel/features/projetos/` | 11 | Módulo de Projetos e Demandas (`features/projetos`) |
| `apps/painel/features/spider/` | 39 | `features/spider/` — a página do Spider (`/spider`) |
| `apps/painel/features/tarefas/` | 15 | Módulo de Tarefas e Kanban (`features/tarefas`) |
| `apps/painel/features/universo/` | 5 | `features/universo/` — a página `/universo` |
| `apps/painel/features/vega/` | 4 | apps/painel/features/vega |
| `apps/painel/features/vms/` | 3 | apps/painel/features/vms |
| `apps/painel/features/vps/` | 4 | apps/painel/features/vps |
| `apps/painel/features/workers/` | 3 | apps/painel/features/workers |
| `apps/painel/lib/` | 52 | `apps/painel/lib/` — base compartilhada das telas |
| `apps/painel/public/` | 15 | public/ — Ativos Estáticos do Painel |
| `apps/painel/public/painel/` | 2 | Ativos Visuais do Painel A2A (Sintetica) |
| `apps/painel/public/painel/agent/` | 13 | Núcleo do Agente (Agent Core) |
| `apps/painel/public/painel/app/` | 7 | `public/painel/app/` — downloads do app Android |
| `apps/painel/public/painel/atlas/` | 4 | apps/painel/public/painel/atlas |
| `apps/painel/public/painel/brand/` | 12 | Marca e Compartilhamento |
| `apps/painel/public/painel/clientes/` | 85 | public/painel/clientes — peças da seção Clientes (branch C2d) |
| `apps/painel/public/painel/comercial/` | 40 | public/painel/comercial — peças da carta comercial (Clientes → Comercial) |
| `apps/painel/public/painel/distilla/` | 4 | public/painel/distilla — peças do Distilla (subagente de front-end do Vega) |
| `apps/painel/public/painel/galaxia/` | 221 | Peças da galáxia da frota (D1, D1b, D1c) |
| `apps/painel/public/painel/icons/` | 26 | Ícones SVG da Interface |
| `apps/painel/public/painel/illustrations/` | 9 | Ilustrações de Estados Vazios |
| `apps/painel/public/painel/login/` | 9 | Cena de Entrada (Login) |
| `apps/painel/public/painel/logos/` | 21 | Logos das ferramentas (frota do Grok, D1) |
| `apps/painel/public/painel/projetos/` | 13 | Projetos: logos originais para os planetas próprios |
| `apps/painel/public/painel/som/` | 7 | `public/painel/som/` — trilhas da plataforma |
| `apps/painel/public/painel/spider/` | 27 | `public/painel/spider/` — peças do Spider |
| `apps/painel/public/painel/textures/` | 13 | Texturas e Iluminação |
| `apps/painel/public/painel/universo/` | 5 | `public/painel/universo/` — peças do /universo |
| `apps/painel/public/painel/vega/` | 61 | public/painel/vega/ — imagens e vídeo de ambiente do Vega |
| `apps/painel/public/painel/viagem/` | 5 | apps/painel/public/painel/viagem |
| `apps/painel/scripts/` | 2 | `apps/painel/scripts/` |
| `apps/painel/tests/` | 98 |  |
| `contexto/` | 10 | Contexto da Sintetica |
| `contexto/_insumos/` | 2 | contexto/_insumos |
| `contexto/historico/` | 12 |  |
| `contexto/projetos/` | 44 | contexto/projetos |
| `contexto/site/` | 7 |  |
| `continuidade/grok/` | 1 | `continuidade/grok/` — memórias diárias dos Grok Bots |
| `continuidade/multi_agent_continuity/` | 9 | Compêndio de execução da conta — VELUNA (leia primeiro) |
| `crates/a2a-core/` | 9 | Crate `a2a-core` |
| `crates/conector-drive/` | 24 | conector-drive |
| `docs/` | 1 | docs/ |
| `docs/ambiente/` | 6 | docs/ambiente/ |
| `docs/arquitetura/` | 9 | docs/arquitetura/ |
| `docs/comercial/` | 12 | docs/comercial/ |
| `docs/diario/` | 327 | docs/diario/ |
| `docs/integracoes/` | 50 | docs/integracoes/ |
| `docs/marca/` | 4 | `docs/marca/` — marca do Vega para quem gera peças |
| `docs/memorias/` | 110 | docs/memorias — o que os agentes aprenderam sobre este projeto |
| `infra/` | 7 | infra/ — painel A2A no ar |
| `infra/atlas/` | 3 | infra/atlas |
| `packages/` | 1 | packages/ |
| `packages/contracts/` | 97 | @painel/contracts |
| `packages/ui/` | 3 | @painel/ui — Sistema de Design Sintetica |
| `packages/ui/src/` | 2 | packages/ui/src |
| `packages/ui/src/components/canvas/` | 9 | packages/ui/src/components/canvas |
| `packages/ui/src/components/kit/` | 2 | packages/ui/src/components/kit |
| `packages/ui/src/components/primitives/` | 20 | packages/ui/src/components/primitives |
| `packages/ui/src/components/shell/` | 9 | packages/ui/src/components/shell |
| `packages/ui/src/lib/` | 4 | packages/ui/src/lib |
| `packages/ui/src/styles/` | 3 | packages/ui/src/styles |
| `packages/vega/` | 5 | packages/vega — o agente Vega (`@painel/vega`) |
| `packages/vega/docs/` | 2 | packages/vega/docs |
| `packages/vega/src/` | 34 | packages/vega/src |
| `packages/vega/test/` | 8 | packages/vega/test |
| `painel/` | 2 | painel/ — plano, contratos e prompts de construção do painel A2A |
| `painel/branches/` | 31 | painel/branches/ — prompts por branch |
| `painel/contratos/` | 13 | painel/contratos/ — contratos do painel A2A (fonte canônica) |
| `processo/` | 12 | Processo da Sintetica — índice normativo |
| `processo/base_standard_rituals_v2/` | 61 | Máquina de Softwares — Índice normativo |
| `services/agente/` | 8 | services/agente — laço do chat do painel A2A |
| `services/agente/base/` | 4 | base — BASE cacheável, versionada e congelada |
| `services/agente/instrucoes/` | 7 | services/agente/instrucoes — instruções em MD que entram na BASE do agente |
| `services/agente/propostas/` | 22 | services/agente/propostas/ — gerador dos documentos comerciais |
| `services/agente/scripts/` | 7 | scripts — build e medição |
| `services/agente/src/` | 64 | src — código do serviço do agente |
| `services/agente/test/` | 37 | test — testes do serviço do agente |
| `services/executor-vps/` | 28 | services/executor-vps — executor da fila da VPS |
| `services/maquina-viva/` | 20 | `services/maquina-viva/` — a máquina viva da galáxia (VPS) |
| `services/oficina-gpt/` | 10 | services/oficina-gpt — Oficina GPT da VPS |
| `services/painel-api/` | 6 | Serviço `painel-api` |
| `services/painel-api/src/` | 49 |  |
| `services/painel-api/tests/` | 22 | Testes da `painel-api` |
| `services/spider/` | 48 | `services/spider/` — o Spider como aplicação (VPS, 24 h) |
| `supabase/` | 5 | `supabase/` — banco do painel A2A (Postgres no Supabase da Sintetica) |
| `supabase/migrations/` | 110 | `supabase/migrations/` — migrations do painel |
| `supabase/scripts/` | 4 | `supabase/scripts/` — ferramentas de migration |
| `supabase/tests/` | 18 | `supabase/tests/` — testes do banco do painel |

Onde começar: `CLAUDE.md` → `processo/00_INDICE.md` → `a2a/00_LEIA_PRIMEIRO.md` → `painel/README.md`. Contratos em `painel/contratos/`; integrações em `docs/integracoes/`; infra e chaves (só nomes) em `docs/ambiente/`.
