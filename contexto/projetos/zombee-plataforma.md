# Zombee-Plataforma — CRM próprio do Zombee

> CRM minimalista em Next.js, repositório independente, ligado ao agente conversacional Zombee por API (ingestão de eventos, webhook de WhatsApp, Kanban com trava humana).

Atualizado em 2026-10-20. Fonte: README, `_referencia`, `seed/crm`, `src/` e `git log` (somente leitura).

## Resumo

- Plataforma que **recebe o que o agente Zombee faz** (cada turno de conversa, atribuição de anúncio, decisões) e mostra para a equipe: lista de **contatos**, **ficha 360° com chat embutido** e **Kanban de negócios** por estágio.
- Implementa o plano `PLANOS/EXECUTIVO_crm_plataforma.md` do método Zombee (schema de 4 tabelas de telemetria + 8 entidades `crm_*`, motor de regras determinístico `R-001` a `R-010`).
- **Repositório próprio**, nascido de uma correção de arquitetura: o código tinha sido construído dentro do repositório da Máquina de Vendas (duas vezes) e foi extraído em 2026-09-28; a Máquina de Vendas foi revertida ao estado original.
- Princípio herdado: **nenhuma regra move um negócio para "ganho" ou "perdido" sem confirmação humana** (HTTP 403 `DEAL_STAGE_REQUIRES_HUMAN`). Cor: **roxo = ação automática da máquina; branco = ação humana**.
- **Dados 100% em memória** (seed sintético): ainda não há banco real nem login.

## Status

- **FEITO (5 commits, todos em 2026-09-28; branch `main`; `git status` limpo):**
  - Fundação: schema/tipos/store em memória, `schema.sql` (DDL PostgreSQL/Supabase), fixtures determinísticas.
  - Motor de regras e ingestão: `POST /api/v1/crm/ingest-event` (idempotência por `event_id`) e `POST /api/v1/crm/conversion`.
  - Painel `/configuracoes` (escolhe Periskope ou UAZAPI, guarda credenciais dos dois, mostra a URL de webhook, cadastra fluxos do Sim Studio).
  - Webhook receptor real `POST /api/v1/webhook/mensageria/:tenant_id` (normaliza Periskope e UAZAPI, triagem determinística, abre card).
  - Contatos, ficha com chat (lê/envia pelo mesmo adaptador do agente), Kanban com drag-and-drop e trava humana, stream SSE (`/api/v1/stream`).
  - Validação final registrada: typecheck limpo, 7/7 testes, build com 6 páginas e 9 rotas de API, verificado ao vivo no deploy `zombee-plataforma.vercel.app` (projeto Vercel `sintetica-solutions/zombee-plataforma`, segundo o histórico do Zombee; a pasta `.vercel` está presente). **Não reconferi o deploy agora.**
  - Defeito real corrigido: o chat não mostrava a resposta do bot (um evento = turno inteiro; passou a expandir em até duas bolhas).
- **EM ANDAMENTO:** nada. Última atividade do repositório: 2026-09-28 (23 dias sem commit).
- **PLANO / DEPENDE DO GABRIEL (README):** credenciais reais de Periskope/UAZAPI em `/configuracoes` (nenhuma preenchida), colar a URL de webhook no provedor, autenticação/login do painel (sem login por decisão de escopo).

## Negócio e pessoas

- Dono: Gabriel (Sintetica). GitHub `gabrielsilva-sintetica/zombee-plataforma`.
- Usuário-alvo: a equipe que opera os agentes Zombee (atendentes humanos que assumem transbordo, gestor que acompanha funil e atribuição). Não há cliente nomeado específico nos arquivos do CRM.
- O seed contém contatos e empresas **sintéticos** (inclui o caso de opt-out e uma conversão humana de R$ 8.900,00 em centavos); nada de lead real. Não reproduzidos aqui.
- Requisito de conformidade previsto no desenho: procedência/base legal por contato (`crm_fontes`), `opt_out` que sempre vence (R-007), arquivamento lógico.

## Stack e infraestrutura

- **Next.js 16.3.4 (App Router), React 19.2.8, TypeScript 5, Tailwind 4, TanStack Query 5.** Node >= 20.9.
- Testes com `node --test` (`--experimental-strip-types`); scripts `typecheck`, `lint`, `build`, `seed:check`. Sem dependências de banco no `package.json`.
- Deploy: Vercel. Variáveis (só nomes, ver `.env.example`): `CRM_PUBLIC_URL`, `UAZAPI_BASE_URL`, `UAZAPI_TOKEN`, `PERISKOPE_TOKEN`, `PERISKOPE_PHONE`, `SIM_STUDIO_WEBHOOK_URL`, `CRM_INGESTION_TOKEN`. Existe `.env.local` (não lido; ignorado pelo Git).
- Persistência: **store tipado em memória** (singleton, linhas congeladas). `schema.sql` é a DDL alvo, **ainda não aplicada**. `tenant_config` também em memória (credenciais digitadas em `/configuracoes` somem ao reiniciar).
- Multi-tenant leve: `tenant_id` na URL do webhook e header `x-tenant-id`; tenant `default-tenant`.

## Estrutura do repositório

Pasta: `C:\dev\Zombee-Plataforma`

- `src/app/(painel)/` — páginas `/configuracoes`, `/contatos`, `/contatos/[id]`, `/negocios`; `src/app/api/v1/` — rotas (`admin/config`, `contacts`, `contacts/[id]/send-message`, `.../timeline`, `crm/ingest-event`, `crm/conversion`, `deals/pipeline`, `deals/[id]/move-stage`, `stream`, `webhook/mensageria/[tenant_id]`).
- `src/modules/` — `ingestion` (motor de regras, `crmService.ts`), `mensageria` (adaptadores Periskope/UAZAPI: `extrairDados`, `enviarMensagem`, `webhookService`), `config`, `contacts`, `deals`.
- `src/lib/crm/` — `types.ts`, `store.ts`, `schema.sql`, README.
- `src/components/domain/chat-ficha-contato.tsx` — chat embutido.
- `seed/crm/` — 12 coleções JSON + `generate.ts` e `mock-data.ts` (fixtures sintéticas: 1 deal por estágio, empresa com 2 contatos, opt-out, conversão humana).
- `scripts/` — `validate-crm-schema.ts`, `test-webhook-mensageria.ts`.
- `_referencia/` — material histórico das branches originais (guia de merge apontando para a Máquina de Vendas, patch dos diffs **revertidos** em arquivos preexistentes, log). É histórico, não instrução.

## Como funciona (glossário)

- **Estágios do funil:** `novo`, `qualificando`, `proposta`, `negociacao`, `ganho`, `perdido`, `transbordo_humano`.
- **As 12 coleções:** 4 de telemetria (`zb_eventos` = turno completo com `texto` e `resposta_bot`; `zb_atribuicao` = origem CTWA do anúncio; `zb_lead`; `zb_conversao`) + 8 de CRM (`crm_empresas`, `crm_contatos`, `crm_identidades`, `crm_deals`, `crm_atividades`, `crm_tarefas`, `crm_scores`, `crm_fontes`). Chave de junção: `lead_id` = telefone normalizado.
- **`actor`:** `system | agent | human | rule` (quem fez a ação; base do roxo/branco).
- **Regras determinísticas (`crmService.ts`):** R-001 cria deal em `novo`; R-002 pedido de humano ou `should_handoff` → `transbordo_humano` + tarefa de 30 min; R-003 score cruza 70; R-004 interesse de preço/proposta; R-007 `opt_out` vence tudo (tag `nao-abordar`); R-009 pedido de datas; R-010 sinal de fechamento; R-000 só grava. (R-005, R-006, R-008 não foram localizados no código na leitura rápida: conferir.)
- **Webhook receptor:** payload cru do provedor → `extrairDados` (descarta `from_me`, recibos, grupos `@g.us`, sem ID) → idempotência por `uniqueId` → grava `zb_eventos`/`zb_atribuicao` → resolve contato → abre/atualiza deal. Resposta sempre 200 com `status` (`processed`, `ignored`, `duplicate`).
- **Quem decide e redige é o fluxo do Sim Studio**, não o CRM: o webhook perdeu a auto-resposta herdada do bot de demonstração da Máquina de Vendas.
- **Chat embutido:** mensagem do operador sai pelo provedor ativo e grava com `actor: human`; guarda anti-grupo (`sanitizarDestino`).
- **Kanban:** arrastar entre estágios abertos move direto; "ganho" exige valor + confirmação (passa por `/crm/conversion`); "perdido" exige confirmação.

## Conexões com outros projetos da Sintetica

- **Agente Zombee** (`C:\dev\VELUNA-wt-main\agents\zombee`): fonte do método (`METODO/04`, `06`, `07`) e dos planos; o Sim Studio chama `ingest-event` e o provedor chama o webhook. Ver `zombee-agente.md`.
- **Agente DOIZ-SDR:** ainda **não está ligado** a este CRM (telemetria `zbLog` e aviso ao atendente são pendências do SDR). O CRM seria o destino natural.
- **Máquina de Vendas:** mesma tese (a máquina sugere, a pessoa confirma; roxo = máquina, branco = pessoa; `actor`; mesmo vocabulário de estágios e código de erro `DEAL_STAGE_REQUIRES_HUMAN`; mesmo Next 16.3.4/React 19). A Máquina de Vendas é o produto de inteligência comercial; este CRM é a versão enxuta e independente, sem OSINT, rede ou score de seis componentes. O código foi **reescrito, não copiado**, do motor da Máquina.
- **Veluna-Plataforma e demais plataformas da Sintetica:** afinidade de stack (Next/Vercel), sem dependência declarada.
- **Federação Sintetica:** a Máquina de Vendas prevê sistemas satélites com `/health`, `/events`, `/summary`; **não vi esses endpoints** aqui.

## Ativos reutilizáveis

- Adaptador de mensageria (`extrairDados` + `enviarMensagem`) Periskope/UAZAPI com triagem fail-closed e guarda anti-grupo.
- Motor de regras determinístico com catálogo e trava humana.
- Schema relacional completo em `schema.sql` (Postgres/Supabase) e fixtures de teste.
- Painel de configuração de provedor por tenant e SSE para Kanban em tempo real.
- Script `test-webhook-mensageria.ts` e `validate-crm-schema.ts`.

## Riscos, dívidas e pendências

1. **Sem persistência:** tudo em memória (dados e configuração de provedor somem ao reiniciar/serverless). Migrar para Postgres/Supabase usando `schema.sql`.
2. **Sem autenticação:** painel sem login e, na leitura, `ingest-event` e o webhook **não validam o `CRM_INGESTION_TOKEN`** (a variável só alimenta a configuração padrão). Qualquer um com a URL pode injetar eventos. Corrigir antes de usar com dado real.
3. Credenciais reais de Periskope/UAZAPI não preenchidas; webhook não cadastrado no provedor; nada testado com tráfego real.
4. Armazenar credenciais de provedor digitadas em tela exige cofre/criptografia quando houver banco.
5. Sem integração com DOIZ-SDR nem com os 3 agentes de produção (que usam planilha/CRM próprio da época).
6. Regras R-005, R-006, R-008 do catálogo: conferir se existem.
7. `_referencia/` ainda contém textos que apontam para o repositório errado (Máquina de Vendas); é arquivo morto, risco de confundir um agente.
8. Estado possivelmente desatualizado: sem commits há 23 dias; deploy não reverificado.

## Onde ler mais

- `C:\dev\Zombee-Plataforma\README.md`
- `C:\dev\Zombee-Plataforma\src\modules\mensageria\README.md` e `C:\dev\Zombee-Plataforma\src\lib\crm\README.md`
- `C:\dev\Zombee-Plataforma\seed\crm\README.md`
- `C:\dev\Zombee-Plataforma\src\modules\ingestion\crmService.ts` (regras) e `C:\dev\Zombee-Plataforma\src\lib\crm\schema.sql`
- `C:\dev\VELUNA-wt-main\agents\zombee\PLANOS\EXECUTIVO_crm_plataforma.md`, `00_indice.md` e `PROPOSTA_EXTENSAO_TELEMETRIA_04.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\METODO\04_telemetria_e_atribuicao.md`, `06_abstracao_de_provedor.md`, `07_dashboard_e_notificacao.md`
- `C:\dev\VELUNA-wt-main\agents\zombee\HISTORICO_EXECUCAO.md` (Sessão 3: a correção de repositório)
- `C:\dev\Zombee-Plataforma\_referencia\` (apenas histórico)
