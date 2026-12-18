---
name: aranhas-so-com-log-e-conexao
description: 03/11 — toda aranha (mapa /spider, /universo, galáxia) só existe com log e conexão reais; reorganizado (gerenciados, Atlas, contas do Grok) com estado vivo; teste com dado real e script ao vivo
metadata:
  type: project
---

Ordem do Gabriel (03/11): "toda aranha que aparece tem log, conexão, etc" e "conexão de tudo que reorganizamos com as visualizações". No ar na main (ad7f2939, Vercel READY).

- Código: `apps/painel/features/spider/aranhas/{ligacoes,reorganizado,useBaseDasLigacoes}.ts`. Sem log real OU sem conexão real, a aranha (caso, agente, programa em casa, mestre) não é desenhada. Rotas novas na painel-api: `GET /v1/painel/spider/execucoes` e `/spider/reorganizado` (VPS recompilada e reiniciada).
- Achado: antes, 30 de 31 aranhas de caso paravam no corpo do Vega por omissão (alvo `llm_usage`, `<uuid>` de comando, `papeis.ts#MANAGER`); agora o corpo vem da conexão real (`alvoPelaConexao`). Comandos parados apontam agentes aposentados que não estão na teia (conexão = canal `grok-bot`).
- Estado vivo (`seloVivoDoAgente`): gerenciado dormindo/trabalhando/degradado (conexão `claude-platform`), Atlas pela conexão `atlas`, Grok: conta ativa dos diretores de `painel.contas_ativas`, a outra "sem créditos até <renova>".
- Trava: `tests/unit/spider-ligacoes.test.ts` (fixture real `tests/fixtures/spider-producao-2026-11-03.json`) e `scripts/spider/aranhas-ao-vivo.sh` (roda na VPS).
- Pendente de verdade: `/vms` e `/workers` não foram tocados (outras sessões mexem); tela publicada não vista (login); galáxia com frota real não vista. `registro_tarefas` está vazio (o código mostra "nenhuma aberta").

**Why:** o Gabriel quer que nada apareça nas visualizações sem dado real por trás ([[feedback-sem-texto-nas-visualizacoes]], [[galaxia-posicoes-com-porque]]).
**How to apply:** aranha ou corpo novo nas visualizações = passar por `ligacoes.ts`; rodar a conferência ao vivo depois de mudar a regra. Detalhe: docs/memorias/2026-11-03--claude-code--aranhas-com-log-e-conexao.md.
