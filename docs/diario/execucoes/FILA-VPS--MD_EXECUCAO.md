# Fila painel → VPS e executor do Claude Code — MD de execução

Branch `claude/fila-vps-executor-ae6205` (chat "Fila e executor da VPS"). Início 2026-10-30. Pedido do Gabriel: Edwin, Distilla e diagnóstico do Spider com repositório rodam como `claude -p` na VPS (assinatura), o painel só grava o pedido. Custo e ambiente: `docs/integracoes/custo-da-api-e-vps.md`, `docs/ambiente/VPS.md` (branch `feat/vps-central`).

## Decisões
- Tabela `painel.vps_pedidos`; funções SQL só para `service_role` (`vps_pedido_*`). Reivindicar usa `FOR UPDATE SKIP LOCKED`; pedido rodando sem batimento volta à fila (retomada).
- Cada conclusão grava `painel.llm_usage` com `purpose = 'vps-claude-code:<agente>'`, `model = 'claude-code-vps'` e `cost_usd = 0` (é assinatura; somar o estimado da API inflaria o gasto real). O estimado do `claude -p` fica em `vps_pedidos.custo_estimado_usd`; a tela mostra execuções e minutos por janela (número visível, sem trava).
- Rotas da VPS (chave interna em `Authorization: Bearer`, como `spider/conversa`): `POST /v1/interno/vps/reivindicar|batimento|concluir`. Rotas da tela: `GET/POST /v1/painel/vps/pedidos`.
- Edwin: o `acordar` da API passa a gravar o pedido na fila (em vez de abrir conversa do Vega); o executor devolve JSON `{summary_md, blocks}` e a API grava os blocos (`edwin_blocks_put`).
- Distilla: `invocar_distilla` mantém nome, descrição e schema (cache); a execução grava o pedido na fila. Ferramenta nova `pedir_a_vps`, adiada (fora do núcleo).
- Spider: `POST /v1/interno/spider/conversa` com `repo` grava na fila em vez de abrir conversa de API.

## Tópicos
- [x] migration `20261030350000_painel_fila_vps.sql` + `supabase/tests/fila_vps.sql` (passa no Docker local, `run_local.sh`; `verifica.sql` atualizado: 55 tabelas, 54 com RLS, 7 funções novas)
- [x] rotas `services/painel-api/src/rotas/vps.rs` (tela, agente e executor), `acordar` do Edwin enfileira, `spider/conversa` com `repo` enfileira
- [x] executor `services/executor-vps/` (6 testes, `node --test`), unit `deploy/executor-vps.service` e `deploy/instalar-vps.sh`
- [x] agente: `invocar_distilla` grava o pedido (nome, descrição e schema iguais: cache), `pedir_a_vps` nova e adiada; 164 testes do agente passam
- [x] tela `/vps` (`apps/painel/features/vps/`, `Seletor` do `packages/ui`) e item "VPS" na seção Operação
- [ ] instalação e teste na VPS (migration remota, API, executor, pedido real do Edwin e do Distilla)

## Achados
- O `claude -p` do executor roda com `--allowedTools Read,Grep,Glob` (variável `EXECUTOR_FERRAMENTAS`): os três agentes só planejam e diagnosticam. O modo `bypassPermissions` num agente sem supervisão foi barrado pelo classificador do Claude Code nesta sessão; para ampliar, o Gabriel muda a variável.
- `/tmp/runlocal.log` e o contêiner `painel-pg16-teste` são compartilhados entre sessões: use `NAME` e log próprios.
