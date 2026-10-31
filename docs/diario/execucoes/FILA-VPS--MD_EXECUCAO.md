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
- [x] (30/10, com o sim do Gabriel) instalação e teste na VPS; rodada de eficiência (tipos, voltas, frentes, worktree, limite); estudo diário do Spider (timer 23:30); tela /vps publicada. Antes: (migration remota, API, executor, pedido real do Edwin e do Distilla): **parado**, o classificador do Claude Code barrou a migration em produção; passos exatos na seção seguinte

## Achados
- O `claude -p` do executor roda com `--allowedTools Read,Grep,Glob` (variável `EXECUTOR_FERRAMENTAS`): os três agentes só planejam e diagnosticam. O modo `bypassPermissions` num agente sem supervisão foi barrado pelo classificador do Claude Code nesta sessão; para ampliar, o Gabriel muda a variável.
- `/tmp/runlocal.log` e o contêiner `painel-pg16-teste` são compartilhados entre sessões: use `NAME` e log próprios.

## Passos na VPS (a rodar com autorização do Gabriel)
```bash
ssh -i ~/.ssh/sintetica_vps sintetica@187.41.108.43
cd /srv/sintetica/sintetica && git fetch origin claude/fila-vps-executor-ae6205 && git worktree add --detach /srv/sintetica/fila-wt FETCH_HEAD
set -a; . ~/.sintetica/painel-prod.env; . ~/.sintetica/vps-db-direta.env; set +a
psql "$PAINEL_DATABASE_URL" -v ON_ERROR_STOP=1 -f /srv/sintetica/fila-wt/supabase/migrations/20261030350000_painel_fila_vps.sql
cd /srv/sintetica/fila-wt && CARGO_TARGET_DIR=/srv/sintetica/sintetica/target cargo build --release -p painel-api && systemctl --user restart painel-api
bash /srv/sintetica/fila-wt/services/executor-vps/deploy/instalar-vps.sh
```
Depois: `bash infra/deploy-web.sh` (tela /vps) e um pedido pequeno do Edwin e um do Distilla pela tela.

## Conferência de 31/10 (retomada, conta nova)
- VPS: clone `/srv/sintetica/sintetica` em `dd47e63` = `origin/main` (nada a atualizar); `executor-vps`, `painel-api` ativos; timer `estudo-spider` ativo (próximo 31/10 23:30); `/healthz` ok.
- Não conferido: (2) tela `/vps` em 1440/375 — o navegador do painel caiu no login e o login não foi feito por mim; (3) pedido de leitura novo pela fila — o insert direto em `painel.vps_pedidos` com o env de produção foi barrado pelo classificador do Claude Code. Os testes reais de 30/10 (Distilla, Edwin, leitura no haiku) seguem como registro. Para fechar: Gabriel loga no painel e cria o pedido pela tela `/vps`, ou autoriza o insert pelo `vps_pedido_criar`.
- (31/10, com o OK do Gabriel) Pedido de leitura `724f4e03` criado por `vps_pedido_criar`: fila → feito em ~11 s (haiku, 91514 tokens de entrada, 1685 de saída), resposta correta (dono: Gabriel Silva), `llm_usage` gravado com `vps-claude-code:leitura`, `claude-code-vps`, custo 0. Fila e executor conferidos. Tela `/vps` em 1440 e 375 segue sem conferir (precisa de login).
