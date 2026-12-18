# Edwin: cancelar pedido — memória do agente

- **Data:** 2026-11-02 · **Agente:** claude-code (sessão "feat-edwin-cancelar") · **Pedido do Gabriel:** uma gravação de teste do Doiz, clicada e pausada, não podia ser cancelada e ficava guardada à toa.

## Estado em uma tela
- Pedido do Edwin ganha o estado `cancelado`. Botão "cancelar este pedido" no pedido aberto (`/edwin?pedido=…`) e "Descartar" na captura em andamento (gravando, pausada ou com partes já subidas).
- `POST /v1/painel/edwin/{id}/cancelar` → função `painel.edwin_cancel` (banco) + apagar do Storage (`anexos-vega/edwin/<pedido>/…`). Vale para toda gravação futura.
- Limpa: partes do áudio, anexos, texto, transcrição, resumo, blocos propostos/descartados/com erro, planejamento esperando na fila da VPS. Fica: o pedido com a linha do tempo e blocos feito/executando.
- Migration `20261102010000_painel_edwin_cancelar.sql`, aplicada em produção pela VPS (psql) com a linha em `supabase_migrations.schema_migrations`.

## Decisões e o porquê
- Sem confirmação nem trava (R13): é um clique. Cancelar de novo é inofensivo.
- Gatilho `trg_edwin_cancelado_fica`: entrega ou plano atrasado não reabrem um cancelado.
- Storage se apaga pela API (`DELETE /storage/v1/object/anexos-vega` com `prefixes`), nunca pela linha de `storage.objects` (deixaria o arquivo órfão). A função lê `storage.objects` só se o schema existir (o Postgres dos testes não tem).
- Achado: o pedido do Doiz (bbac21f9…, 30/10 22:35, origem crm) estava `gravando` com 0 partes, 0 anexos, 0 blocos e nada no Storage; o "guardado" era o próprio pedido na lista de viagens.

## Testes
- `supabase/tests/edwin.sql`, `services/painel-api/tests/edwin.rs` (Storage falso), `apps/painel/tests/unit/edwin.test.ts`; rodados na VPS (Postgres descartável `pgvector/pgvector:pg16`, worktree `~/build/edwin-cancelar`).
