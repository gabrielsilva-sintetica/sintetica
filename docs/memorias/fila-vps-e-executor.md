# Fila painel → VPS e executor do Claude Code (30/10/2026)

Branch `claude/fila-vps-executor-ae6205` (não mesclada na main). MD de execução: `docs/diario/execucoes/FILA-VPS--MD_EXECUCAO.md`.

- Tabela `painel.vps_pedidos` (migration `20261030350000`), funções `vps_pedido_*` só para `service_role`; reivindicar com SKIP LOCKED e retomada por batimento (3 tentativas). Cada conclusão grava `llm_usage` com `purpose = 'vps-claude-code:<agente>'` e custo 0 (assinatura); o estimado fica em `vps_pedidos.custo_estimado_usd`.
- API: `rotas/vps.rs`. Executor: `services/executor-vps/` (Node sem dependências, `claude -p` com `--allowedTools Read,Grep,Glob`, variável `EXECUTOR_FERRAMENTAS` para ampliar). Edwin: `acordar` enfileira e a API grava os blocos que o executor lê da saída.
- Agente: `invocar_distilla` grava o pedido (descrição e schema iguais, cache preservado); `pedir_a_vps` é nova e adiada. Spider: `POST /v1/interno/spider/conversa` com `repo` enfileira.
- Tela `/vps` (seção Operação).
- **No ar (30/10, 23:55)**: migrations 350000 e 360000 aplicadas; painel-api da VPS compilada do worktree `/srv/sintetica/fila-wt` (branch); executor `executor-vps` (3 vagas) e timer `estudo-spider` (23:30) instalados; tela `/vps` publicada na Vercel (Ready, Production). Testes reais: Distilla, Edwin, leitura no haiku. O primeiro estudo diário do Spider já foi gravado na fila.
- Roteador por tipo (`leitura` haiku, `plano`/`codigo` sonnet, `distilla` opus, `front` agy/Gemini), sessão por frente, worktree para código, espera no limite da assinatura.
- O log completo (o quê, como, por quê, falhas) está em `agentes/spider/TREINAMENTO.md` seção 4.
- Mesclada na main em 31/10 (35bbeaa): API e executor da VPS rodam de `/srv/sintetica/sintetica` (worktree `fila-wt` removido).
- Conferência 31/10: VPS em `dd47e63` (= origin/main), `executor-vps`, `painel-api` e timer `estudo-spider` ativos, `/healthz` ok. Tela `/vps` e novo pedido de leitura não conferidos (login do navegador; insert em produção barrado) — ver MD da fila.
- Pedido de leitura de 31/10 passou pela fila até 'feito' com llm_usage gravado (vps-claude-code:leitura, custo 0). Falta só a tela /vps conferida logada em 1440 e 375.
