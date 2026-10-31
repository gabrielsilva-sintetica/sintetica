# Fila painel → VPS e executor do Claude Code (30/10/2026)

Branch `claude/fila-vps-executor-ae6205` (não mesclada na main). MD de execução: `docs/diario/execucoes/FILA-VPS--MD_EXECUCAO.md`.

- Tabela `painel.vps_pedidos` (migration `20261030350000`), funções `vps_pedido_*` só para `service_role`; reivindicar com SKIP LOCKED e retomada por batimento (3 tentativas). Cada conclusão grava `llm_usage` com `purpose = 'vps-claude-code:<agente>'` e custo 0 (assinatura); o estimado fica em `vps_pedidos.custo_estimado_usd`.
- API: `rotas/vps.rs`. Executor: `services/executor-vps/` (Node sem dependências, `claude -p` com `--allowedTools Read,Grep,Glob`, variável `EXECUTOR_FERRAMENTAS` para ampliar). Edwin: `acordar` enfileira e a API grava os blocos que o executor lê da saída.
- Agente: `invocar_distilla` grava o pedido (descrição e schema iguais, cache preservado); `pedir_a_vps` é nova e adiada. Spider: `POST /v1/interno/spider/conversa` com `repo` enfileira.
- Tela `/vps` (seção Operação).
- **Falta**: aplicar a migration no Supabase, compilar e reiniciar a `painel-api` na VPS, instalar o executor e testar com um pedido real do Edwin e do Distilla; o classificador de ações do Claude Code barrou a migration em produção, então o Gabriel roda (ou autoriza) esses passos.
