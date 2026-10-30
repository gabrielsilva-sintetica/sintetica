# C2h — clientes-campos (MD de Execução)

> **Branch:** `claude/clientes-campos-702c87` (worktree `C:\dev\Sintetica\.claude\worktrees\clientes-campos-702c87`, cortada da `main` em `578a840`)
> **Responsável:** Claude Code, chat "Painel | Campos novos do cadastro de clientes" (aberto pelo "Painel A2A | Controle")
> **Data:** 2026-10-30
> **Pedido do Gabriel:** implementar os campos novos do cadastro de clientes da proposta `docs/integracoes/clientes-pesquisa-oportunidades.md`, seção 2, de ponta a ponta (banco, API, Vega, telas, dados das 12 empresas, publicação e conferência no ar).

## RETOMADA (leia isto primeiro)
- Em andamento. Ver os tópicos abaixo.

## Ler / Touch / Do not touch
- **Ler:** MD C2 (RETOMADA, D1–D7), MD C2g, memórias C2 e C2g, migration `20261028260000_painel_clientes_crm.sql`, `supabase/scripts/clientes_crm_dados.py` (modo `pesquisa`).
- **Touch:** migration nova em `supabase/migrations/`, `supabase/tests/`, `services/painel-api/src/rotas/clientes.rs`, `services/painel-api/tests/clientes.rs`, `services/agente/src/tools/clientes.ts` e testes, `services/agente/instrucoes/GUIA_DO_PAINEL_E_DO_VEGA.md` §9, `apps/painel/features/clientes/**` (menos `comercial/` e WhatsApp, que são de outros chats), `apps/painel/tests/unit/clientes.test.ts`, `supabase/scripts/clientes_crm_dados.py`, `docs/`.
- **Do not touch:** migrations aplicadas, `features/clientes/comercial/`, `ImportarWhatsApp.tsx`, `whatsapp.ts`, estilo de `packages/ui`.

## Fora do escopo (decisão do Gabriel)
- "Oportunidade de expansão" dos clientes ativos, integrações da seção 1, rotinas da seção 3.

## Decisões
- **H1. Campos de verdade, sem validação que bloqueie** (regra do Gabriel). O CNPJ é texto livre. Listas (`competitors`, `sources`) aceitam texto solto ou objeto e são normalizadas, nunca recusadas.
- **H2. Formato:**
  - `size` = objeto `{employees, units, revenue}`, cada um `{value (texto), source (link ou nome da fonte)}`;
  - `competitors` = `[{name, url}]`; `tools` = lista de textos; `sources` = `[{label, url}]`; `researched_at` = data.
- **H3. Dúvida de cadastro** (FAENOL com dois CNPJs, Grupo Colabor com duas empresas): o campo `cnpj` guarda os dois separados por " ou ", cada um entra em `sources` com a fonte, e a dúvida fica em `metadata.cnpj_duvida`, mostrada na ficha. Ninguém escolhe sozinho.
- **H4. Ticket de referência separado do combinado:** `ticket_ref_min_cents`/`ticket_ref_max_cents` (estimativa) ao lado de `ticket_cents`; a soma da coluna do CRM mostra os dois.

## Tópicos
- [ ] T1. Banco: migration aditiva, teste local, produção, commit e push (R8), `MUDANCAS_INFRA.md`.
- [ ] T2. API Rust: filtros por cidade e ferramenta, pedidos do Vega com os campos, testes.
- [ ] T3. Vega: `gravar_cliente`, `gravar_negocio_crm`, `ver_clientes`/`ver_crm` com filtros, guia §9, rotina diária relê `sources` e grava `researched_at`.
- [ ] T4. Telas: ficha do cliente editável, cartão e gaveta do CRM com ticket de referência, quem decide e atraso, soma da coluna, filtros por cidade e ferramenta na Carteira e no CRM.
- [ ] T5. Dados das 12 empresas pelo `clientes_crm_dados.py` (modo `campos`), local e produção.
- [ ] T6. Publicação: Fly (`infra/deploy.sh`), interface pelo push na main, conferência no ar com capturas (desktop e celular).
- [ ] T7. Fechamento: READMEs, memória, merge na main e push.

## Sessões
- 2026-10-30: abertura, leitura.
