# C2h — clientes-campos (MD de Execução)

> **Branch:** `claude/clientes-campos-702c87` (worktree `C:\dev\Sintetica\.claude\worktrees\clientes-campos-702c87`, cortada da `main` em `578a840`)
> **Responsável:** Claude Code, chat "Painel | Campos novos do cadastro de clientes" (aberto pelo "Painel A2A | Controle")
> **Data:** 2026-10-30
> **Pedido do Gabriel:** implementar os campos novos do cadastro de clientes da proposta `docs/integracoes/clientes-pesquisa-oportunidades.md`, seção 2, de ponta a ponta (banco, API, Vega, telas, dados das 12 empresas, publicação e conferência no ar).

## RETOMADA (leia isto primeiro)
- **C2h CONCLUÍDA em 2026-10-30, conferida no ar com o login do Gabriel** (1440×900 e 375×812). Banco, dados, API no Fly, Vega e telas na Vercel; main com tudo. Capturas em `docs/diario/execucoes/capturas/c2h-no-ar/` (9).
- **Próximo ato (fora desta branch):** o Gabriel confirma os CNPJs; a "Oportunidade de expansão" e as seções 1 e 3 da proposta esperam a escolha dele.
- **Dúvidas para o Gabriel:** CNPJ da FAENOL (dois) e do Grupo Colabor (só um com fonte, de nome parecido). Ver H3 e a memória.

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
- **H3. Dúvida de cadastro:** o campo `cnpj` guarda os candidatos separados por " ou ", cada um entra em `sources` com a fonte, e a dúvida fica em `metadata.cnpj_duvida`, mostrada na ficha. Ninguém escolhe sozinho.
  - FAENOL: 64.269.898/0001-80 (Doc 00 Contexto) ou 12.924.456/0001-27 (cadastro público).
  - Grupo Colabor: só um CNPJ com fonte, 18.191.419/0001-33, de Colabor Consultoria e Treinamento Ltda (nome parecido). O do Grupo não apareceu no site, no Drive nem na busca de 30/10. Fica "a confirmar".
- **H4. Ticket de referência separado do combinado:** `ticket_ref_min_cents`/`ticket_ref_max_cents` (estimativa) ao lado de `ticket_cents`; a soma da coluna do CRM mostra os dois.

## Tópicos
- [x] T1. Banco: `20261030241500_painel_clientes_campos.sql` aplicada (`INFRA-C2h-001`, commit `bbc5d4e` com push). O carimbo `20261030240000` já era do Manual de Bordo no remoto: aplicada por `psql` com a linha em `schema_migrations`. `run_local.sh` passa inteiro de novo (imagem pgvector, schema `extensions`, contagens do `verifica.sql` e do seed atualizadas).
- [x] T2. API: `?city=` e `?tool=` nas listas (tela e Vega); pedidos do Vega com o cadastro, a referência e quem decide; teste `campos_do_cadastro_e_filtros_por_cidade_e_ferramenta`. Suíte inteira passando (Postgres novo `campos-api-pg`, 55434).
- [x] T3. Vega: esquemas e descrições em `tools/clientes.ts`, teste C2h (152/152), guia §9, prompt da `clientes-diario` no banco relê `sources` e grava `researched_at`; `cache:atualizar` rodado.
- [x] T4. Telas: `FichaDaEmpresa.tsx` (nova, abaixo do herói, editável), cidade no herói, painel do negócio com estimativa, quem decide e atraso; CRM com estimativa, quem decide, cidade, atraso e potencial por coluna; gaveta com referência e quem decide; filtros de cidade e ferramenta (`Seletor`) na Carteira e no CRM. Vitest 446/446, typecheck limpo. Conferido no local (edição da ficha e da gaveta gravou no banco; filtro de cidade).
- [x] T5. Dados: modo `campos` do script, validado no local (duas rodadas, idempotente) e aplicado em produção: 12 com cidade ou CNPJ conforme a fonte, fontes em todos, 7 negócios com referência e quem decide, `next_step_at` preenchido nos 7 abertos.
- [x] T6. Publicação (`INFRA-C2h-002`): push na main `8a5e432` (Vercel `dpl_8qfQ…` READY); `bash infra/deploy.sh` da main (máquina `8946ddb6d209d8`, `readyz` 200). No ar: ficha da FAENOL e do Colabor (dúvida de CNPJ visível), painel do negócio, esteira com estimativa, quem decide, cidade e potencial, filtro por ferramenta (Omnibees → Piemonte), gaveta com referência e quem decide, Carteira com filtros; `GET /api/clients?city=Nova Lima` e `/api/crm?tool=Omnibees` respondem filtrado. A sessão de produção não estava salva no navegador do app: o Gabriel entrou e a conferência foi feita em seguida.
- [x] T7. Fechamento: READMEs (features/clientes, painel-api, tools, supabase/scripts, migrations, tests), memória `2026-10-30--claude-code--clientes-campos.md`, `cache:atualizar`. `memoria:indexar` rodou, mas o Gemini recusou o lote de embeddings (0 gravados): fica para a próxima rodada de quem indexar.

## Sessões
- 2026-10-30: abertura, leitura; banco, API, Vega, telas, dados, publicação.
