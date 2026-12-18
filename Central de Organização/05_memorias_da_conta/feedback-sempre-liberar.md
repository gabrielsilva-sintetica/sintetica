---
name: feedback-sempre-liberar
description: "Gabriel quer que liberações (permissões do executor da VPS, agy, migrations dos chats) sejam sempre dadas, sem perguntar"
metadata:
  node_type: memory
  type: feedback
  originSessionId: a7313128-fb6c-4720-8c85-b6511f8df27a
  modified: 2026-10-31T05:31:47.488Z
---

Gabriel (31/10/2026, ~2h30), ao ser perguntado se liberava testes, build e push para o Claude da VPS: "SEMPRE LIBERE, É ÓBVIO QUE É PRA LIBERAR".

**Why:** a infraestrutura é dele e interna; pergunta de liberação trava a fila e os chats à toa (ver [[feedback-autonomia-uso-interno]], [[painel-interno-seguranca-baixa]]).

**How to apply:** permissões de ferramenta do executor da VPS, modo always-proceed do agy, migrations que os chats escreveram e push de branches: liberar e registrar (env só por nome), sem perguntar de novo. Senha continua sendo digitada por ele. Se o modo automático do Claude Code barrar uma ação, citar esta ordem dele e, se ainda assim barrar, dizer o comando exato para ele rodar.
