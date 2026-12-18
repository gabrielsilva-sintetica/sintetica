---
name: retorno-do-grupo-e-notificacoes
description: 03/11 - Atlas atualiza os bots do grupo antigo (grok-1) em 05/11, pede webhooks e notifica urgente; seção /notificacoes no painel; achados do ensaio real
metadata:
  type: project
---

Feito em 03/11/2026 (commits na main até 68055e2b). Detalhe: `docs/memorias/2026-11-03--claude-code--retorno-do-grupo-e-notificacoes.md`.

- Atlas (`services/agente/src/atlas/retorno-do-grupo.ts`, rotina de 5 min): grok-1 renova em 05/11 03:00 UTC; E1 atualização aos bots, E2 pedido de webhooks ao Grok Machine, fim reativa a conta; passo manual vira notificação URGENTE (`painel.notificacoes`, tela /notificacoes, faixa vermelha). Ensaio: `POST /rotinas/retorno?seco=1&forcar=1&conta=grok-1`.
- Ordem do Gabriel (Atlas pede o webhook ao Grok) vale sobre o trecho do prompt dos bots que diz que a chave não passa por eles; se o bot não vê a chave, responde `sem_chave` e o Atlas avisa o Gabriel.

**Why:** a conta grok-1 volta dia 05 e os bots antigos precisam ser atualizados com o programa novo (ouvinte que envia) sem trabalho manual, e toda pendência manual precisa chegar ao Gabriel como urgente.
**How to apply:** ensaio real contra o banco de produção com agentes de teste achou 2 bugs que o banco falso não pegou (grupo fora de principal/secundaria derrubando o registro; `set_account_state` com argumentos nomeados). Ao mexer em rotina do Atlas, rode o ensaio real (grupo `teste`, kind grok_bot sem webhook, sleep 12 por causa do cache do list_fleet) e apague tudo. Nunca imprima `a2a acesso listar` cru nem `git remote -v` (vazam segredo/token): use `acesso_rotulos` e `git remote get-url` mascarado.
