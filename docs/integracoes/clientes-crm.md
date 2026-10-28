# Clientes, CRM e rotinas do Vega (C2)

Seção **Clientes** do painel: **Carteira** (`/clientes`), **Cliente** (`/clientes/<slug>`) e **CRM** (`/clientes/crm`, esteira Entrada → Em contato → Follow-up → Em proposta → Fechado). O Vega mantém tudo atualizado com rotinas diárias que leem o Drive e os repositórios de cada empresa.

## Peças e onde vivem
| Peça | Onde |
|---|---|
| Tabelas e regras | migration `supabase/migrations/20261028260000_painel_clientes_crm.sql`: `clients`, `crm_deals`, `client_activities`, `vega_routines` e `projects.client_id`. Funções `upsert_client`, `list_clients`, `get_client`, `upsert_crm_deal`, `move_crm_deal`, `list_crm`, `upsert_client_activity`, `upsert_vega_routine`, `list_vega_routines` (EXECUTE só para `service_role`) |
| API | `services/painel-api/src/rotas/clientes.rs` (tela: `/v1/painel/*`; Vega: `/v1/interno/*`) e `src/rotinas.rs` (agendador) |
| Vega | `services/agente/src/tools/clientes.ts` (7 ferramentas) e `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` §9 |
| Telas | `apps/painel/features/clientes/` e `apps/painel/app/(painel)/clientes/` |
| Carga inicial | `supabase/scripts/clientes_crm_dados.py` (idempotente; aplicada em produção em 2026-10-28, `INFRA-C2-002`) |
| Pesquisa das 12 empresas (C2g) | mesmo script, modo `pesquisa` (só pesquisa, contexto, dores, oferta, próximo passo e atividades novas; aplicado em produção em 2026-10-28, `INFRA-C2g-001`); proposta de integrações em `clientes-pesquisa-oportunidades.md` |

## Regras de negócio (no SQL)
- **Cliente = empresa; projeto = trabalho.** As tarefas que o Vega executa para um cliente são as `painel.tasks` dos projetos ligados (`projects.client_id`).
- Entrar em **Fechado** sem resultado conta como **ganho**, e o ganho promove o cliente de `prospect` para `active` (aparece na Carteira). Sair de Fechado reabre o negócio.
- `move_crm_deal {id, stage, index}` move o negócio e renumera a coluna de destino.
- **Sem confirmação nem trava** em nenhuma ação (decisão do Gabriel).

## Rotinas do Vega
- `clientes-diario`: todo dia às 07:30 (Brasília). Lê a pasta do Drive e os repositórios de cada cliente ativo e atualiza contexto, escopo, tarefas e atividades.
- `crm-semanal`: segunda às 08:00. Revisa a esteira: pesquisa cada empresa, lê a pasta do lead e atualiza pesquisa, dores, oferta, temperatura e próximo passo.
- Cada execução abre uma conversa no Chat, com nome e descrição da rotina. O botão "Rodar agora" faz o mesmo na hora. `PAINEL_ROTINAS=off` desliga só o agendador.

## Drive
- Padrão de pastas: `SINTETICA SOLUTIONS › Clientes › <EMPRESA>` e `SINTETICA SOLUTIONS › CRM › <EMPRESA>`. Nada existente é movido; os arquivos espalhados entram como atalho.
- Em cada pasta ficam o Doc "00 Contexto <EMPRESA> (gerado pelo agente)" e o Doc "01 Índice de arquivos (gerado pelo agente)", feitos pelo chat "Drive: organizar pastas de clientes e do CRM".
- Os ids das pastas estão em `docs/diario/execucoes/C2-painel-clientes-crm--MD_EXECUCAO.md`.
- Conta: `silva.gab.music539@gmail.com` (conector do Claude Code e OAuth do painel, ver `drive.md`).

## Como testar
- **Banco:** `bash supabase/tests/run_local.sh` (inclui `supabase/tests/clientes_crm.sql`).
- **API:** `PAINEL_DATABASE_URL=postgres://postgres@127.0.0.1:55433/postgres cargo test -p painel-api` (Postgres 16 local com as migrations).
- **Vega:** `npm test -w @sintetica/agente`.
- **Telas:** `npx vitest run tests/unit/clientes.test.ts` em `apps/painel`.
- **No ar:** `GET https://sintetica-painel.fly.dev/v1/interno/clients` com o cabeçalho `x-painel-internal-key` (valor em `PAINEL_INTERNAL_KEY`, só no arquivo local de produção).

## O que quebra se cair
- **Sem a API:** as três telas mostram o estado de erro com "Tentar de novo"; nada de dado de exemplo.
- **Sem o agendador:** as rotinas não rodam, mas os botões "Rodar agora" continuam funcionando enquanto a API estiver no ar.
